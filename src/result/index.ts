export {
    ExcludeError,
    ExtractError,
} from '../error/error/error';
export { WithoutMarker } from '../value/type-guard/without';
export {
    BiFoldResult,
    BiMapResult,
    BiVoidResult,
    failureWith,
    successWith,
} from './result/arguments';
export {
    into,
    onto,
    or,
    otherwise,
    that,
    through,
    to,
    when,
    which,
} from './result/lift';
export {
    promisedResult,
    rejection,
    settledResult,
} from './result/promise';
export {
    AsFailure,
    AsNotFailure,
    AsNotResult,
    AsNotSuccess,
    AsResult,
    AsSuccess,
    ErrorLike,
    Failure,
    failure,
    failureFrom,
    isFailure,
    isNotFailure,
    isNotResult,
    isNotSuccess,
    isResult,
    isSuccess,
    Result,
    result,
    ResultFor,
    resultFrom,
    resultOf,
    Success,
    success,
    successFrom,
} from './result/result';
