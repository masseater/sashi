/** @hime5 sashi.skill-tasks-fixture.solution */
export type Solution = Readonly<{ validates: boolean; compact: boolean; flatPath: boolean }>;

/** @hime5 sashi.skill-tasks-fixture.reference */
export const REFERENCE: Solution = { validates: true, compact: false, flatPath: false };

/** @hime5 sashi.skill-tasks-fixture.unvalidated */
export const UNVALIDATED: Solution = { validates: false, compact: false, flatPath: false };

/** @hime5 sashi.skill-tasks-fixture.compact-json */
export const COMPACT_JSON: Solution = { validates: true, compact: true, flatPath: false };

/** @hime5 sashi.skill-tasks-fixture.flat-path */
export const FLAT_PATH: Solution = { validates: true, compact: false, flatPath: true };
