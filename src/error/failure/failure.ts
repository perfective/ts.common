import { errorOutput } from '../error/error';
import { Exception, isException, unchained } from '../exception/exception';
import { ExceptionMessage } from '../exception/exception-message';

/**
 * Failure type should be used to transform Error objects into a plain transferable record.
 *
 * @since v0.3.0
 */
export interface Failure {
    /**
     * The {@linkcode Error.name} of the error.
     */
    readonly name: string;

    /**
     * The message template and tokens of an {@linkcode Exception}.
     * For any other {@linkcode Error}, the template is the {@linkcode Error.message}, and the tokens are empty.
     */
    readonly message: ExceptionMessage;

    /**
     * The outputs of the error itself and of its previous errors, from the most recent error to the original cause.
     */
    readonly chain: string[];
}

/**
 * Creates a {@linkcode Failure} from a given {@linkcode Error}.
 * When given an {@linkcode Exception}, unpacks its chain of previous {@linkcode Error|errors}.
 * Otherwise, {@linkcode Failure.chain} will have only the given `error`.
 *
 * @since v0.3.0
 */
export function failure(error: Error): Failure {
    if (isException(error)) {
        return failureFromException(error);
    }
    return failureFromError(error);
}

/**
 * Creates a {@linkcode Failure} from a given {@linkcode Error}.
 * The {@linkcode Failure.chain} has only the given `error`.
 *
 * @protected
 *
 * @since v0.12.0
 */
export function failureFromError(error: Error): Failure {
    return {
        name: error.name,
        message: {
            template: error.message,
            tokens: {},
        },
        chain: [
            errorOutput(error),
        ],
    };
}

/**
 * Creates a {@linkcode Failure} from a given {@linkcode Exception}, with its message template and tokens.
 * The {@linkcode Failure.chain} has the given `exception` and all its previous errors.
 *
 * @protected
 *
 * @since v0.12.0
 */
export function failureFromException(exception: Exception): Failure {
    return {
        name: exception.name,
        message: {
            template: exception.template,
            tokens: exception.tokens,
        },
        chain: unchained(exception).map(errorOutput),
    };
}
