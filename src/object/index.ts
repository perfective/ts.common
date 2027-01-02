// ./enum
export {
    Enum,
    Member,
    members,
} from './enum/enum';

// ./input
export {
    arrayInput,
    booleanInput,
    Input,
    input,
    InputArray,
    InputObject,
    InputPrimitive,
    nullInput,
    numberInput,
    objectInput,
    stringInput,
} from './input/input';

// ./object
export {
    ArrayCopy,
    // eslint-disable-next-line @typescript-eslint/no-deprecated -- kept for compatibility until its removal.
    clone,
    // eslint-disable-next-line @typescript-eslint/no-deprecated -- kept for compatibility until its removal.
    copy,
    deepCopy,
    fastShallowCopy,
    hasMethod,
    hasNoMethod,
    ShallowCopy,
    shallowCopy,
    shallowCopyOf,
    ShallowCopyOptions,
    shallowCopyWith,
} from './object/object';
export {
    isEmpty,
    isObject,
    isRecord,
} from './object/predicate';
export {
    assigned,
    Entry,
    filter,
    FilteredValue,
    omit,
    pick,
    recordFiltered,
    recordFromArray,
    recordFromEntries,
    recordWithAssigned,
    recordWithOmitted,
    recordWithPicked,
    toRecordFromEntries,
} from './object/record';
export {
    RecursivePartial,
    RecursivePartialMember,
} from './object/recursive-partial';

// ./property
export {
    by,
    hasAbsentProperty,
    hasDefinedProperty,
    hasNotNullProperty,
    hasNullProperty,
    hasPresentProperty,
    hasUndefinedProperty,
    ObjectWithAbsent,
    ObjectWithDefined,
    ObjectWithNotNull,
    ObjectWithNull,
    ObjectWithPresent,
    ObjectWithPropertiesThat,
    ObjectWithUndefined,
    property,
    PropertyCondition,
} from './property/property';
