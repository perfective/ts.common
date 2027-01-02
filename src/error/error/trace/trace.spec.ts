import { describe, expect, it } from '@jest/globals';

import { error } from '../error';

import {
    constructorTrace,
    functionTrace,
    location,
    objectTrace,
    position,
    promiseTrace,
    stackFrames,
    stackTrace,
    Trace,
    trace,
    traceFrame,
    traceLine,
} from './trace';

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

    describe('when the stack has CRLF line endings', () => {
        it('parses the lines', () => {
            const example: Error = error('Failure');
            example.stack = [
                'Error: Failure',
                '    at foo (/foo.js:1:2)',
                '    at bar (/bar.js:3:4)',
            ].join('\r\n');

            expect(stackTrace(example))
                .toStrictEqual([
                    {
                        method: 'foo',
                        filename: '/foo.js',
                        line: 1,
                        column: 2,
                    },
                    {
                        method: 'bar',
                        filename: '/bar.js',
                        line: 3,
                        column: 4,
                    },
                ]);
        });
    });

    describe('when the error does not have a stack', () => {
        it('returns the fallback line', () => {
            const example: Error = error('Failure');
            delete example.stack;

            expect(stackTrace(example))
                .toStrictEqual([{ method: '<unknown>' }]);
        });
    });

    it('does not parse the lines of the message', () => {
        const example: Error = error('Failure\n    at fake (/fake.js:1:2)');
        const [first] = stackTrace(example);

        expect(first.method).toBe('error');
        expect(first.filename).toMatch(/error\.ts$/u);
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

describe(stackFrames, () => {
    const frame = '\n    at foo (/foo.js:1:2)';
    const fake = '\n    at fake (/fake.js:1:2)';

    describe('when the message starts on the first line of the stack', () => {
        it('returns the stack after the message', () => {
            expect(stackFrames(`Error: Failure${frame}`, 'Failure'))
                .toBe(frame);
            expect(stackFrames(`Error: Failure${fake}${frame}`, `Failure${fake}`))
                .toBe(frame);
            expect(stackFrames(`Error: ${fake}${frame}`, fake))
                .toBe(frame);
        });
    });

    describe('when the message is not on the first line of the stack', () => {
        it('returns the whole stack', () => {
            expect(stackFrames(`Error: Failure${frame}`, 'Changed'))
                .toBe(`Error: Failure${frame}`);
            expect(stackFrames(`Error: Failure${frame}`, 'foo'))
                .toBe(`Error: Failure${frame}`);
        });
    });
});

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

    describe('when given an error trace from a class member', () => {
        it('parses out a private method, an accessor, or a symbol as the method', () => {
            expect(trace('#method (/foo.js:1:2)'))
                .toStrictEqual({
                    method: '#method',
                    filename: '/foo.js',
                    line: 1,
                    column: 2,
                });
            expect(trace('async #method (/foo.js:1:2)'))
                .toStrictEqual({
                    method: '#method',
                    filename: '/foo.js',
                    line: 1,
                    column: 2,
                });
            expect(trace('get property (/foo.js:1:2)'))
                .toStrictEqual({
                    method: 'get property',
                    filename: '/foo.js',
                    line: 1,
                    column: 2,
                });
            expect(trace('Foo.set property [as property] (/foo.js:1:2)'))
                .toStrictEqual({
                    class: 'Foo',
                    method: 'set property',
                    filename: '/foo.js',
                    line: 1,
                    column: 2,
                });
            expect(trace('[Symbol.iterator] (/foo.js:1:2)'))
                .toStrictEqual({
                    method: '[Symbol.iterator]',
                    filename: '/foo.js',
                    line: 1,
                    column: 2,
                });
        });
    });

    describe('when given an error trace with a dotted name', () => {
        it('parses out the class before the first dot', () => {
            expect(trace('Object..js (node:internal/modules/cjs/loader:2108:10)'))
                .toStrictEqual({
                    class: 'Object',
                    method: '.js',
                    filename: 'node:internal/modules/cjs/loader',
                    line: 2108,
                    column: 10,
                });
            expect(trace('a.b.c (/foo.js:1:2)'))
                .toStrictEqual({
                    class: 'a',
                    method: 'b.c',
                    filename: '/foo.js',
                    line: 1,
                    column: 2,
                });
        });

        it('parses out the whole constructor name as the class', () => {
            expect(trace('new ns.Foo (/foo.js:1:2)'))
                .toStrictEqual({
                    class: 'ns.Foo',
                    filename: '/foo.js',
                    line: 1,
                    column: 2,
                });
            expect(trace('new <anonymous> (/foo.js:1:2)'))
                .toStrictEqual({
                    class: '<anonymous>',
                    filename: '/foo.js',
                    line: 1,
                    column: 2,
                });
        });
    });

    describe('when given an error trace with parentheses in the location', () => {
        it('parses out the name before the first parenthesis', () => {
            expect(trace('foo (/a (b)/c.js:1:2)'))
                .toStrictEqual({
                    method: 'foo',
                    filename: '/a (b)/c.js',
                    line: 1,
                    column: 2,
                });
            expect(trace('Foo.bar (/a (b)/c.js:1:2)'))
                .toStrictEqual({
                    class: 'Foo',
                    method: 'bar',
                    filename: '/a (b)/c.js',
                    line: 1,
                    column: 2,
                });
            expect(trace('new Foo (/a (b)/c.js:1:2)'))
                .toStrictEqual({
                    class: 'Foo',
                    filename: '/a (b)/c.js',
                    line: 1,
                    column: 2,
                });
            expect(trace('/a (b)/c.js:1:2'))
                .toStrictEqual({
                    filename: '/a (b)/c.js',
                    line: 1,
                    column: 2,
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

describe(traceFrame, () => {
    it('removes an async prefix', () => {
        expect(traceFrame('async foo (/foo.js:1:2)'))
            .toBe('foo (/foo.js:1:2)');
        expect(traceFrame('async /foo.js:1:2'))
            .toBe('/foo.js:1:2');
    });

    it('removes an alias before the location', () => {
        expect(traceFrame('Foo.bar [as baz] (/foo.js:1:2)'))
            .toBe('Foo.bar (/foo.js:1:2)');
    });

    describe('when the line does not have a prefix or an alias', () => {
        it('returns the line as is', () => {
            expect(traceFrame('foo (/foo.js:1:2)'))
                .toBe('foo (/foo.js:1:2)');
            expect(traceFrame('asyncFoo (/foo.js:1:2)'))
                .toBe('asyncFoo (/foo.js:1:2)');
            expect(traceFrame('foo (/async files/foo.js:1:2)'))
                .toBe('foo (/async files/foo.js:1:2)');
        });
    });
});

describe(promiseTrace, () => {
    it('parses a new Promise (<anonymous>) line', () => {
        expect(promiseTrace('new Promise (<anonymous>)'))
            .toStrictEqual({
                class: 'Promise',
                method: '<anonymous>',
            });
    });

    describe('when given any other line', () => {
        it('returns null', () => {
            expect(promiseTrace('new Foo (<anonymous>)'))
                .toBeNull();
            expect(promiseTrace('new Promise (native)'))
                .toBeNull();
            expect(promiseTrace('new Promise (/foo.js:1:2)'))
                .toBeNull();
            expect(promiseTrace('at new Promise (<anonymous>)'))
                .toBeNull();
            expect(promiseTrace('new Promise (<anonymous>)/foo.js:1:2'))
                .toBeNull();
        });
    });
});

describe(constructorTrace, () => {
    it('parses a class and a location', () => {
        expect(constructorTrace('new Foo (/foo.js:1:2)'))
            .toStrictEqual({
                class: 'Foo',
                filename: '/foo.js',
                line: 1,
                column: 2,
            });
        expect(constructorTrace('new $Foo (native)'))
            .toStrictEqual({
                class: '$Foo',
                filename: 'native',
            });
    });

    describe('when the line is not a constructor trace', () => {
        it('returns null', () => {
            expect(constructorTrace('Foo (/foo.js:1:2)'))
                .toBeNull();
            expect(constructorTrace('new Foo ()'))
                .toBeNull();
            expect(constructorTrace('at new Foo (/foo.js:1:2)'))
                .toBeNull();
            expect(constructorTrace('new Foo (copy)/foo.js:1:2'))
                .toBeNull();
        });
    });
});

describe(objectTrace, () => {
    it('parses a class, a method, and a location', () => {
        expect(objectTrace('Foo.bar (/foo.js:1:2)'))
            .toStrictEqual({
                class: 'Foo',
                method: 'bar',
                filename: '/foo.js',
                line: 1,
                column: 2,
            });
        expect(objectTrace('Promise.all (index 0)'))
            .toStrictEqual({
                class: 'Promise',
                method: 'all',
            });
    });

    describe('when the line is not an object trace', () => {
        it('returns null', () => {
            expect(objectTrace('foo (/foo.js:1:2)'))
                .toBeNull();
            expect(objectTrace('Foo.bar'))
                .toBeNull();
            expect(objectTrace('Foo.bar (copy)/foo.js:1:2'))
                .toBeNull();
        });
    });
});

describe(functionTrace, () => {
    it('parses a method and a location', () => {
        expect(functionTrace('foo (/foo.js:1:2)'))
            .toStrictEqual({
                method: 'foo',
                filename: '/foo.js',
                line: 1,
                column: 2,
            });
        expect(functionTrace('<anonymous> (/foo.js:1)'))
            .toStrictEqual({
                method: '<anonymous>',
                filename: '/foo.js',
                line: 1,
            });
    });

    describe('when the line is not a function trace', () => {
        it('returns null', () => {
            expect(functionTrace('foo'))
                .toBeNull();
            expect(functionTrace('/foo.js:1:2'))
                .toBeNull();
        });
    });
});

describe(location, () => {
    it('parses a position', () => {
        expect(location('/foo.js:1:2'))
            .toStrictEqual({
                filename: '/foo.js',
                line: 1,
                column: 2,
            });
        expect(location('/foo.js:1'))
            .toStrictEqual({
                filename: '/foo.js',
                line: 1,
            });
    });

    it('omits an index location', () => {
        expect(location('index 0'))
            .toStrictEqual({});
    });

    describe('when the location does not have a line', () => {
        it('returns the location as a filename', () => {
            expect(location('<anonymous>'))
                .toStrictEqual({
                    filename: '<anonymous>',
                });
            expect(location('index'))
                .toStrictEqual({
                    filename: 'index',
                });
            expect(location('/index 0'))
                .toStrictEqual({
                    filename: '/index 0',
                });
            expect(location('index 0.js'))
                .toStrictEqual({
                    filename: 'index 0.js',
                });
        });
    });
});

describe(position, () => {
    it('parses a filename, a line, and a column', () => {
        expect(position('/foo.js:10:20'))
            .toStrictEqual({
                filename: '/foo.js',
                line: 10,
                column: 20,
            });
        expect(position('file:///foo.js:10:20'))
            .toStrictEqual({
                filename: 'file:///foo.js',
                line: 10,
                column: 20,
            });
    });

    it('parses a filename and a line', () => {
        expect(position('/foo.js:10'))
            .toStrictEqual({
                filename: '/foo.js',
                line: 10,
            });
    });

    describe('when the input does not end with a line', () => {
        it('returns null', () => {
            expect(position('/foo.js'))
                .toBeNull();
            expect(position(':10'))
                .toBeNull();
        });
    });
});

describe(traceLine, () => {
    it('returns the trace of a stack line', () => {
        expect(traceLine('    at foo (/foo.js:1:2)'))
            .toBe('foo (/foo.js:1:2)');
    });

    describe('when given a line that is not a trace', () => {
        it('returns null', () => {
            expect(traceLine('Error: Failure'))
                .toBeNull();
            expect(traceLine('  at foo (/foo.js:1:2)'))
                .toBeNull();
            expect(traceLine('Error:    at foo (/foo.js:1:2)'))
                .toBeNull();
        });
    });
});
