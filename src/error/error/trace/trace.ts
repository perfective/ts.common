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
    class?: string;

    /**
     * Present in object, function, and promise traces.
     */
    method?: string;

    /**
     * Present in object, function, constructor, and file traces that have a location.
     */
    filename?: string;

    /**
     * Present in object, function, constructor, and file traces that have a location line.
     */
    line?: number;

    /**
     * Present in object, function, constructor, and file traces that have a location column.
     */
    column?: number;
}

/**
 * Parses an {@linkcode Error} input and returns its stack trace as a list of parsed {@linkcode Trace} lines.
 *
 * @since v0.2.0
 */
export function stackTrace(error: Error): Trace[] {
    return stack(error)
        .split('\n')
        .map(traceLine)
        .filter(isNotNull)
        .map(trace);
}

type Tracer = (line: string) => Trace | null;

const tracers: Tracer[] = [
    promiseTrace,
    constructorTrace,
    objectTrace,
    functionTrace,
    position,
];

/**
 * Creates a {@linkcode Trace} by parsing a given `line` with a promise, constructor, object, function, or file tracer.
 * Ignores an `async` prefix and an `[as alias]` suffix.
 * If a line cannot be parsed, returns the same line set as a {@linkcode Trace.method}.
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

function traceFrame(line: string): string {
    return line
        .replace(asyncPrefixPattern, '')
        .replace(aliasPattern, '');
}

const promiseTracePattern: RegExp = /^new (Promise) \((<anonymous>)\)$/u;

function promiseTrace(line: string): Trace | null {
    const matches: RegExpExecArray | null = promiseTracePattern.exec(line);
    if (matches !== null) {
        return {
            class: matches[1],
            method: matches[2],
        };
    }
    return null;
}

const constructorTracePattern: RegExp = /^new ([\w$]+) \((.+)\)$/u;

function constructorTrace(line: string): Trace | null {
    const matches: RegExpExecArray | null = constructorTracePattern.exec(line);
    if (matches !== null) {
        return {
            class: matches[1],
            ...location(matches[2]),
        };
    }
    return null;
}

const objectTracePattern: RegExp = /^([\w$]+)\.([\w$<>]+) \((.+)\)$/u;

function objectTrace(line: string): Trace | null {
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

const functionTracePattern: RegExp = /^([\w$<>]+) \((.+)\)$/u;

function functionTrace(line: string): Trace | null {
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
 */
function location(input: string): Trace {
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
 */
function position(input: string): Trace | null {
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

function traceLine(line: string): string | null {
    const trace: RegExpExecArray | null = traceLinePattern.exec(line);
    if (trace !== null) {
        return trace[1];
    }
    return null;
}
