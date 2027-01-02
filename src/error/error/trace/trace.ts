import { isNotNull } from '../../../value/value';
import { stack } from '../error';

/**
 * One line of a stack trace.
 *
 * @since v0.2.0
 */
export interface Trace {
    /**
     * Present only in object, constructor, and promise traces.
     */
    readonly class?: string;

    /**
     * Present in object, function, and promise traces.
     * For a line that cannot be parsed, has the whole line, and the other properties are absent.
     */
    readonly method?: string;

    /**
     * Present in object, function, constructor, and file traces that have a location.
     */
    readonly filename?: string;

    /**
     * Present in object, function, constructor, and file traces that have a location line.
     */
    readonly line?: number;

    /**
     * Present in object, function, constructor, and file traces that have a location column.
     */
    readonly column?: number;
}

/**
 * Parses an {@linkcode Error} input and returns its stack trace as a list of parsed {@linkcode Trace} lines.
 * Supports only the stack format of V8 (Node.js and Chromium), and returns an empty list for other formats.
 * Skips the {@linkcode Error.message} at the start of the stack, so its lines are not read as stack frames.
 *
 * @since v0.2.0
 */
export function stackTrace(error: Error): Trace[] {
    return stackFrames(stack(error), error.message)
        .split(/\r?\n/u)
        .map(traceLine)
        .filter(isNotNull)
        .map(trace);
}

/**
 * Returns the part of a given `stack` after the error `message`.
 * Returns the whole `stack` when its first line does not have the start of the `message`
 * (for example, when the message was changed after the stack was created).
 *
 * @protected
 */
export function stackFrames(stack: string, message: string): string {
    const start: number = stack.indexOf(message);
    if (start === -1 || stack.slice(0, start).includes('\n')) {
        return stack;
    }
    return stack.slice(start + message.length);
}

/**
 * A function that parses a trace `line`, or returns `null` when the `line` has a different format.
 */
type Tracer = (line: string) => Trace | null;

/**
 * The list of tracers in the order of priority: {@linkcode trace} uses the first match.
 */
const tracers: Tracer[] = [
    promiseTrace,
    constructorTrace,
    objectTrace,
    functionTrace,
    position,
];

/**
 * Creates a {@linkcode Trace} by parsing a given `line` with a promise, constructor, object, function, or file tracer.
 * The `line` is a V8 stack line without the leading `at` (for example, `foo (/foo.js:1:2)`).
 * Ignores an `async` prefix and an `[as alias]` suffix.
 * If a line cannot be parsed, returns the original `line` (with its `async` prefix) as the {@linkcode Trace.method}.
 *
 * @since v0.2.0
 */
export function trace(line: string): Trace {
    const frame: string = traceFrame(line);
    const traces: Trace[] = tracers
        .map(tracer => tracer(frame))
        .filter(isNotNull);
    if (traces.length > 0) {
        return traces[0];
    }
    return {
        method: line,
    };
}

const asyncPrefixPattern: RegExp = /^async /u;
const aliasPattern: RegExp = / \[as [^\]]+\](?= \()/u;

/**
 * Returns a given trace `line` without an `async` prefix and without an `[as alias]` suffix.
 *
 * @protected
 */
export function traceFrame(line: string): string {
    return line
        .replace(asyncPrefixPattern, '')
        .replace(aliasPattern, '');
}

const promiseTracePattern: RegExp = /^new (Promise) \((<anonymous>)\)$/u;

/**
 * Parses a `new Promise (<anonymous>)` trace `line` into a {@linkcode Trace}
 * with the `Promise` class and the `<anonymous>` method.
 * Returns `null` for any other line.
 *
 * @protected
 */
export function promiseTrace(line: string): Trace | null {
    const matches: RegExpExecArray | null = promiseTracePattern.exec(line);
    if (matches !== null) {
        return {
            class: matches[1],
            method: matches[2],
        };
    }
    return null;
}

const constructorTracePattern: RegExp = /^new (.+?) \((.+)\)$/u;

/**
 * Parses a `new Name (location)` trace `line` into a {@linkcode Trace}
 * with the `Name` class and the parsed location.
 * Returns `null` when the line is not a constructor trace.
 *
 * @protected
 */
export function constructorTrace(line: string): Trace | null {
    const matches: RegExpExecArray | null = constructorTracePattern.exec(line);
    if (matches !== null) {
        return {
            class: matches[1],
            ...location(matches[2]),
        };
    }
    return null;
}

const objectTracePattern: RegExp = /^([^\s().[\]]+)\.(.+?) \((.+)\)$/u;

/**
 * Parses a `Class.method (location)` trace `line` into a {@linkcode Trace}
 * with the class, the method, and the parsed location.
 * The class is the part before the first dot, and the method is the rest
 * (for example, `Object` and `.js` for `Object..js`, or `a` and `b.c` for `a.b.c`).
 * Returns `null` when the line is not an object trace.
 *
 * @protected
 */
export function objectTrace(line: string): Trace | null {
    const matches: RegExpExecArray | null = objectTracePattern.exec(line);
    if (matches !== null) {
        return {
            class: matches[1],
            method: matches[2],
            ...location(matches[3]),
        };
    }
    return null;
}

const functionTracePattern: RegExp = /^(.+?) \((.+)\)$/u;

/**
 * Parses a `method (location)` trace `line` into a {@linkcode Trace}
 * with the method and the parsed location.
 * The method can be any name, for example, `#method`, `get property`, or `[Symbol.iterator]`.
 * Constructor and object traces also match, so their tracers must run first.
 * Returns `null` when the line does not have a name and a location in parentheses.
 *
 * @protected
 */
export function functionTrace(line: string): Trace | null {
    const matches: RegExpExecArray | null = functionTracePattern.exec(line);
    if (matches !== null) {
        return {
            method: matches[1],
            ...location(matches[2]),
        };
    }
    return null;
}

const indexPattern: RegExp = /^index \d+$/u;

/**
 * Parses a location inside the parentheses of a trace.
 * A location without a line is a filename, except an `index N` location, which is omitted.
 *
 * @protected
 */
export function location(input: string): Trace {
    const trace: Trace | null = position(input);
    if (trace !== null) {
        return trace;
    }
    if (indexPattern.test(input)) {
        return {};
    }
    return {
        filename: input,
    };
}

const positionPattern: RegExp = /^(.+):(\d+)$/u;

/**
 * Parses a `filename:line:column` or a `filename:line` position.
 * Returns `null` when the input does not end with a line.
 *
 * @protected
 */
export function position(input: string): Trace | null {
    const last: RegExpExecArray | null = positionPattern.exec(input);
    if (last === null) {
        return null;
    }
    const first: RegExpExecArray | null = positionPattern.exec(last[1]);
    if (first === null) {
        return {
            filename: last[1],
            line: Number(last[2]),
        };
    }
    return {
        filename: first[1],
        line: Number(first[2]),
        column: Number(last[2]),
    };
}

const traceLinePattern: RegExp = /^ {4}at (.*)$/u;

/**
 * Returns the trace of a given stack `line` that starts with four spaces and `at `.
 * Returns `null` for any other line (for example, the error message).
 *
 * @protected
 */
export function traceLine(line: string): string | null {
    const trace: RegExpExecArray | null = traceLinePattern.exec(line);
    if (trace !== null) {
        return trace[1];
    }
    return null;
}
