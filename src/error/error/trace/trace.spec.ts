import { describe, expect, it } from '@jest/globals';

import { error } from '../error';

import { stackTrace, Trace, trace } from './trace';

describe(stackTrace, () => {
    it('parses an error stack into Trace stack', () => {
        const example: Error = error('Failure');
        example.stack = [
            'Error: Failure',
            '    at Object.exception (/error/src/exception/exception.ts:18:12)',
            '    at /node_modules/jest-jasmine2/build/queueRunner.js:47:12',
            '    at new Promise (<anonymous>)',
            '    at mapper (/node_modules/jest-jasmine2/build/queueRunner.js:30:19)',
            '    at <unknown>',
        ].join('\n');

        expect(stackTrace(example))
            .toStrictEqual([
                {
                    class: 'Object',
                    method: 'exception',
                    filename: '/error/src/exception/exception.ts',
                    line: 18,
                    column: 12,
                },
                {
                    filename: '/node_modules/jest-jasmine2/build/queueRunner.js',
                    line: 47,
                    column: 12,
                },
                {
                    class: 'Promise',
                    method: '<anonymous>',
                },
                {
                    method: 'mapper',
                    filename: '/node_modules/jest-jasmine2/build/queueRunner.js',
                    line: 30,
                    column: 19,
                },
                {
                    method: '<unknown>',
                },
            ] as Trace[]);
    });

    it('parses the location of an async frame', async () => {
        const traces: Trace[] = await outer();

        expect(traces.find(line => line.method === 'outer'))
            .toStrictEqual({
                method: 'outer',
                filename: expect.stringMatching(/trace\.spec\.ts$/u),
                line: expect.any(Number),
                column: expect.any(Number),
            });
    });
});

async function inner(): Promise<Error> {
    await Promise.resolve();
    return new Error('example');
}

async function outer(): Promise<Trace[]> {
    const output: Error = await inner();
    return stackTrace(output);
}

describe(trace, () => {
    describe('when given an error trace from an object method caller', () => {
        it('parses out class, method, filename, line, and column properties', () => {
            expect(trace('Object.exception (/error/src/exception/exception.ts:18:12)'))
                .toStrictEqual({
                    class: 'Object',
                    method: 'exception',
                    filename: '/error/src/exception/exception.ts',
                    line: 18,
                    column: 12,
                });
            expect(trace('Suite.<anonymous> (/error/src/chain/chained-error.spec.ts:5:34)'))
                .toStrictEqual({
                    class: 'Suite',
                    method: '<anonymous>',
                    filename: '/error/src/chain/chained-error.spec.ts',
                    line: 5,
                    column: 34,
                });
            expect(trace('Observable.example$ (/node_modules/@example/rxjs.js:42:84)'))
                .toStrictEqual({
                    class: 'Observable',
                    method: 'example$',
                    filename: '/node_modules/@example/rxjs.js',
                    line: 42,
                    column: 84,
                });
            expect(trace('Runtime._execModule (/node_modules/jest-runtime/build/index.js:1217:24)'))
                .toStrictEqual({
                    class: 'Runtime',
                    method: '_execModule',
                    filename: '/node_modules/jest-runtime/build/index.js',
                    line: 1217,
                    column: 24,
                });
            expect(trace('$Class.$method (file.js:1:2)'))
                .toStrictEqual({
                    class: '$Class',
                    method: '$method',
                    filename: 'file.js',
                    line: 1,
                    column: 2,
                });
        });
    });

    describe('when given an error trace from a function caller', () => {
        it('parses out method, filename, line, and column', () => {
            expect(trace('mapper (/node_modules/jest-jasmine2/build/queueRunner.js:30:19)'))
                .toStrictEqual({
                    method: 'mapper',
                    filename: '/node_modules/jest-jasmine2/build/queueRunner.js',
                    line: 30,
                    column: 19,
                });
            expect(trace('jasmine2 (/node_modules/jest-jasmine2/build/index.js:230:13)'))
                .toStrictEqual({
                    method: 'jasmine2',
                    filename: '/node_modules/jest-jasmine2/build/index.js',
                    line: 230,
                    column: 13,
                });
        });

        it('parses out a method name that contains $', () => {
            expect(trace('$foo (file.js:1:2)'))
                .toStrictEqual({
                    method: '$foo',
                    filename: 'file.js',
                    line: 1,
                    column: 2,
                });
            expect(trace('foo$bar (/a/b.js:1:2)'))
                .toStrictEqual({
                    method: 'foo$bar',
                    filename: '/a/b.js',
                    line: 1,
                    column: 2,
                });
            expect(trace('foo$ (file.js:1:2)'))
                .toStrictEqual({
                    method: 'foo$',
                    filename: 'file.js',
                    line: 1,
                    column: 2,
                });
        });
    });

    describe('when given an error trace from a file caller', () => {
        it('parses out filename, line, and column', () => {
            expect(trace('/node_modules/jest-jasmine2/build/queueRunner.js:47:12'))
                .toStrictEqual({
                    filename: '/node_modules/jest-jasmine2/build/queueRunner.js',
                    line: 47,
                    column: 12,
                });
            expect(trace('<anonymous>:1:9'))
                .toStrictEqual({
                    filename: '<anonymous>',
                    line: 1,
                    column: 9,
                });
        });
    });

    describe('when given an error trace from a Promise caller', () => {
        it('parses out class and method', () => {
            expect(trace('new Promise (<anonymous>)'))
                .toStrictEqual({
                    class: 'Promise',
                    method: '<anonymous>',
                });
        });
    });

    describe('when given an error trace with an async prefix', () => {
        it('parses out the trace without the prefix', () => {
            expect(trace('async Object.foo (/error/src/exception/exception.ts:18:12)'))
                .toStrictEqual({
                    class: 'Object',
                    method: 'foo',
                    filename: '/error/src/exception/exception.ts',
                    line: 18,
                    column: 12,
                });
            expect(trace('async foo (file.js:1:2)'))
                .toStrictEqual({
                    method: 'foo',
                    filename: 'file.js',
                    line: 1,
                    column: 2,
                });
            expect(trace('async file.js:1:2'))
                .toStrictEqual({
                    filename: 'file.js',
                    line: 1,
                    column: 2,
                });
        });

        it('parses out class and method from an index location', () => {
            expect(trace('async Promise.all (index 0)'))
                .toStrictEqual({
                    class: 'Promise',
                    method: 'all',
                });
        });
    });

    describe('when given an error trace from a constructor call', () => {
        it('parses out class, filename, line, and column', () => {
            expect(trace('new Foo (/path/file.ts:10:5)'))
                .toStrictEqual({
                    class: 'Foo',
                    filename: '/path/file.ts',
                    line: 10,
                    column: 5,
                });
            expect(trace('new $Foo (file.js:1)'))
                .toStrictEqual({
                    class: '$Foo',
                    filename: 'file.js',
                    line: 1,
                });
        });

        it('parses out class and filename from a location without a line', () => {
            expect(trace('new Foo (<anonymous>)'))
                .toStrictEqual({
                    class: 'Foo',
                    filename: '<anonymous>',
                });
            expect(trace('new Foo (native)'))
                .toStrictEqual({
                    class: 'Foo',
                    filename: 'native',
                });
            expect(trace('new $Foo (<anonymous>)'))
                .toStrictEqual({
                    class: '$Foo',
                    filename: '<anonymous>',
                });
        });
    });

    describe('when given an error trace with an alias', () => {
        it('parses out the trace without the alias', () => {
            expect(trace('Foo.bar [as baz] (file.js:1:2)'))
                .toStrictEqual({
                    class: 'Foo',
                    method: 'bar',
                    filename: 'file.js',
                    line: 1,
                    column: 2,
                });
            expect(trace('foo [as bar] (file.js:1:2)'))
                .toStrictEqual({
                    method: 'foo',
                    filename: 'file.js',
                    line: 1,
                    column: 2,
                });
        });
    });

    describe('when given an error trace without a column', () => {
        it('parses out filename and line', () => {
            expect(trace('fn (/foo.js:10)'))
                .toStrictEqual({
                    method: 'fn',
                    filename: '/foo.js',
                    line: 10,
                });
            expect(trace('Foo.bar (/foo.js:10)'))
                .toStrictEqual({
                    class: 'Foo',
                    method: 'bar',
                    filename: '/foo.js',
                    line: 10,
                });
            expect(trace('/foo.js:10'))
                .toStrictEqual({
                    filename: '/foo.js',
                    line: 10,
                });
        });

        it('keeps a port number in the filename', () => {
            expect(trace('fn (http://localhost:8080/foo.js:10:2)'))
                .toStrictEqual({
                    method: 'fn',
                    filename: 'http://localhost:8080/foo.js',
                    line: 10,
                    column: 2,
                });
            expect(trace('http://localhost:8080/foo.js:10'))
                .toStrictEqual({
                    filename: 'http://localhost:8080/foo.js',
                    line: 10,
                });
        });
    });

    describe('when given an error trace with a location that has no line', () => {
        it('parses out the location as a filename', () => {
            expect(trace('Array.map (<anonymous>)'))
                .toStrictEqual({
                    class: 'Array',
                    method: 'map',
                    filename: '<anonymous>',
                });
            expect(trace('foo (native)'))
                .toStrictEqual({
                    method: 'foo',
                    filename: 'native',
                });
        });
    });

    describe('when given an error trace that cannot be matched', () => {
        it('falls back to the trace output as a method', () => {
            expect(trace('<unknown>'))
                .toStrictEqual({
                    method: '<unknown>',
                });
        });
    });
});
