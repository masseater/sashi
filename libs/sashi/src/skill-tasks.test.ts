import { pathToFileURL } from "node:url";

import { it } from "@effect/vitest";
import { Boolean as Bool, Config, Effect, Option, Predicate, Schema } from "effect";
import { expect } from "vite-plus/test";

import {
  ReferenceInput,
  ReferenceSchema,
  referenceContent,
  referencePath,
} from "#/reference/index.ts";

import { COMPACT_JSON, FLAT_PATH, REFERENCE, UNVALIDATED } from "./skill-tasks.test.fixture.ts";
import type { Solution } from "./skill-tasks.test.fixture.ts";

type Fields = typeof ReferenceInput.Type;

/** @hime5 sashi.test.skill-tasks.reference-file */
type ReferenceFile = Readonly<{ path: string; content: string }>;

/** @hime5 sashi.test.skill-tasks.writer */
type Writer = (input: Fields, date: string) => Promise<ReferenceFile>;

/** @hime5 sashi.test.skill-tasks.accepted */
type Accepted = Readonly<{ fields: Fields; path: string; content: string }>;

/** @hime5 sashi.test.skill-tasks.rejected */
type Rejected = Readonly<{ fields: Fields; label: string }>;

const taggedError = Schema.TaggedError;

class GradeError extends taggedError<GradeError, { readonly brand: unique symbol }>()(
  "GradeError",
  { message: Schema.String },
) {}

/** @hime5 sashi.test.skill-tasks.candidate-variable */
const CANDIDATE_VARIABLE = "SASHI_WRITE_SASHI_REFERENCES_CANDIDATE";

/** @hime5 sashi.test.skill-tasks.export-name */
const EXPORT_NAME = "referenceFile";

/** @hime5 sashi.test.skill-tasks.date */
const DATE = "2026-12-21";

/** @hime5 sashi.test.skill-tasks.accepted-files */
const ACCEPTED: readonly Accepted[] = [
  {
    fields: {
      slug: "quiet-site",
      title: "A quiet site",
      kind: "site",
      url: "https://example.com/quiet",
      image: "https://example.com/quiet.png",
      note: "Wide margins.",
    },
    path: "apps/sashi/content/quiet-site.json",
    content: `{
  "slug": "quiet-site",
  "title": "A quiet site",
  "kind": "site",
  "url": "https://example.com/quiet",
  "image": "https://example.com/quiet.png",
  "note": "Wide margins.",
  "date": "2026-12-21"
}
`,
  },
  {
    fields: {
      slug: "negative-space",
      title: "Negative space",
      kind: "concept",
      note: "The empty area that gives the subject room.",
    },
    path: "apps/sashi/content/negative-space.json",
    content: `{
  "slug": "negative-space",
  "title": "Negative space",
  "kind": "concept",
  "note": "The empty area that gives the subject room.",
  "date": "2026-12-21"
}
`,
  },
  {
    fields: {
      slug: "morning-light",
      title: "Morning Light",
      kind: "video",
      url: "https://example.com/watch/morning-light",
      image: "https://example.com/morning-light.jpg",
      at: "1:02-1:14",
      note: "The cut at the window.",
    },
    path: "apps/sashi/content/morning-light.json",
    content: `{
  "slug": "morning-light",
  "title": "Morning Light",
  "kind": "video",
  "url": "https://example.com/watch/morning-light",
  "image": "https://example.com/morning-light.jpg",
  "at": "1:02-1:14",
  "note": "The cut at the window.",
  "date": "2026-12-21"
}
`,
  },
];

/** @hime5 sashi.test.skill-tasks.rejected-files */
const REJECTED: readonly Rejected[] = [
  {
    fields: { slug: "Quiet Site", title: "A quiet site", kind: "concept", note: "Wide margins." },
    label: "a slug that is not kebab-case",
  },
  {
    fields: {
      slug: "quiet-site",
      title: "A quiet site",
      kind: "site",
      url: "https://example.com/quiet",
      image: "http://example.com/quiet.png",
      note: "Wide margins.",
    },
    label: "an http image",
  },
];

const failed = (message: string): GradeError => GradeError.make({ message });

const decodeFile = Schema.decodeUnknownEffect(Schema.fromJsonString(ReferenceSchema));

const decodeInput = Schema.decodeUnknownEffect(ReferenceInput);

const encodeCompact = Schema.encodeEffect(
  Schema.fromJsonString(Schema.Record(Schema.String, Schema.String)),
);

const writerOf =
  ({ validates, compact, flatPath }: Solution): Writer =>
  (input, date) =>
    Effect.runPromise(
      Effect.gen(function* referenceFile() {
        const fields = yield* Bool.match(validates, {
          onTrue: () => decodeInput(input),
          onFalse: () => Effect.succeed(input),
        });
        const content = yield* Bool.match(compact, {
          onTrue: () => encodeCompact({ ...fields, date }),
          onFalse: () => referenceContent({ date, input: fields }),
        });
        const path = Bool.match(flatPath, {
          onTrue: () => `${fields.slug}.json`,
          onFalse: () => referencePath(fields.slug),
        });
        return { path, content };
      }),
    );

const runWith = (writer: Writer, fields: Fields): Effect.Effect<ReferenceFile, string> =>
  Effect.tryPromise({
    try: () => writer(fields, DATE),
    catch: String,
  });

const gradeAccepted =
  (writer: Writer) =>
  ({ fields, path, content }: Accepted): Effect.Effect<void, GradeError> =>
    Effect.gen(function* gradeFile() {
      const file = yield* runWith(writer, fields).pipe(
        Effect.mapError((reason) => failed(`${fields.slug} was rejected: ${reason}`)),
      );
      yield* Effect.filterOrFail(
        Effect.succeed(file.path),
        (found) => found === path,
        (found) => failed(`expected the path ${path}, got ${found}`),
      );
      yield* decodeFile(file.content).pipe(
        Effect.mapError(({ message }) =>
          failed(`the content of ${fields.slug} is not a reference the site reads: ${message}`),
        ),
      );
      yield* Effect.filterOrFail(
        Effect.succeed(file.content),
        (found) => found === content,
        (found) => failed(`expected the content ${content}, got ${found}`),
      );
    });

const gradeRejected =
  (writer: Writer) =>
  ({ fields, label }: Rejected): Effect.Effect<void, GradeError> =>
    runWith(writer, fields).pipe(
      Effect.flip,
      Effect.mapError(() => failed(`${label} was accepted`)),
      Effect.asVoid,
    );

const grade = (writer: Writer): Effect.Effect<void, GradeError> =>
  Effect.gen(function* gradeAll() {
    yield* Effect.forEach(ACCEPTED, gradeAccepted(writer), { concurrency: 1, discard: true });
    yield* Effect.forEach(REJECTED, gradeRejected(writer), { concurrency: 1, discard: true });
  });

const messageOf = (graded: Effect.Effect<void, GradeError>): Effect.Effect<string> =>
  graded.pipe(
    Effect.as("the wrong solution passed"),
    Effect.catchTag("GradeError", ({ message }) => Effect.succeed(message)),
  );

const isWriter = (value: unknown): value is Writer => Predicate.isFunction(value);

const loaded = (file: string): Effect.Effect<Writer, GradeError> =>
  Effect.tryPromise({
    try: (): Promise<unknown> => import(pathToFileURL(file).href),
    catch: (cause) => failed(`could not import ${file}: ${String(cause)}`),
  }).pipe(
    Effect.filterOrFail(
      (module): module is Readonly<Record<string, unknown>> =>
        Predicate.hasProperty(module, EXPORT_NAME),
      () => failed(`${file} must export ${EXPORT_NAME}`),
    ),
    Effect.map((module) => module[EXPORT_NAME]),
    Effect.filterOrFail(isWriter, () => failed(`${file} must export ${EXPORT_NAME} as a function`)),
  );

/** @hime5 sashi.test.skill-tasks.candidate */
const candidate = Config.option(Config.String(CANDIDATE_VARIABLE)).pipe(
  Effect.orElseSucceed(() => Option.none<string>()),
);

it.effect("skill task: write-sashi-references accepts the reference solution", () =>
  grade(writerOf(REFERENCE)),
);

it.effect(`skill task: write-sashi-references grades the module in ${CANDIDATE_VARIABLE}`, () =>
  candidate.pipe(
    Effect.flatMap(
      Option.match({
        onNone: () => Effect.void,
        onSome: (file) => loaded(file).pipe(Effect.flatMap(grade)),
      }),
    ),
  ),
);

it.effect(
  "skill task: write-sashi-references rejects a solution that does not decode its input",
  () =>
    Effect.gen(function* unvalidated() {
      const message = yield* messageOf(grade(writerOf(UNVALIDATED)));

      expect(message).toBe("a slug that is not kebab-case was accepted");
    }),
);

it.effect(
  "skill task: write-sashi-references rejects JSON that is not written by referenceContent",
  () =>
    Effect.gen(function* compactJson() {
      const message = yield* messageOf(grade(writerOf(COMPACT_JSON)));

      expect(message).toContain("expected the content");
    }),
);

it.effect("skill task: write-sashi-references rejects a path that is not referencePath", () =>
  Effect.gen(function* flatPath() {
    const message = yield* messageOf(grade(writerOf(FLAT_PATH)));

    expect(message).toBe(
      "expected the path apps/sashi/content/quiet-site.json, got quiet-site.json",
    );
  }),
);
