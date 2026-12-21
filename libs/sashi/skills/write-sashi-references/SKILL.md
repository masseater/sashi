---
name: write-sashi-references
description: >
  Use when a person points at a work they want on Sashi, such as a link with a few words about why
  they like it, and the pointer must become a reference file that the site reads. Covers
  ReferenceInput, referenceContent, referencePath and referencesOf of @r_masseater/sashi, and the
  limits of a reference: a kebab-case slug, a title of at most 80 characters, a note of at most 200
  characters, an https image and an http or https url.
---

# write-sashi-references

This skill exists to let an AI turn a person's pointer to a work into one valid Sashi reference file, so that the site that reads the shelf never meets a file it rejects.

Sashi is a shelf of references, one JSON file for each, named after its slug. The site decodes every file with `ReferenceSchema`, so one file that does not decode stops the whole shelf from being read. A file holds the fields the person gave and the date it was added, in the order that `referenceContent` writes.

## Setup

```sh
vp add @r_masseater/sashi effect
```

## Core patterns

### Fill the fields from the pointer

Take each field from what the person said, and ask for what is missing instead of inventing it.

| Field   | What it holds                                                                                                                     |
| ------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `slug`  | The English name of the reference in kebab-case: lowercase letters and digits joined by single hyphens, such as `quiet-site`.     |
| `title` | The work, page or term as it is called. Not empty, at most 80 characters.                                                         |
| `kind`  | One of `site`, `ui`, `video`, `music`, `image` and `concept`, which `KINDS` lists.                                                |
| `url`   | The link to the work, starting with `http://` or `https://`. Leave it out for a concept.                                          |
| `image` | The address of the preview image of the work, such as its `og:image`, starting with `https://`. Leave it out when there is none.  |
| `at`    | The part of a video or a song that matters, such as `1:02-1:14`. Not empty.                                                       |
| `note`  | Why the person points at the work, in the person's own words. Not empty, at most 200 characters.                                  |
| `date`  | The day the reference is added, written `YYYY-MM-DD`. It is not part of `ReferenceInput`; `referenceContent` takes it on its own. |

Lengths count the characters of the JavaScript string, so an emoji counts as two. The site shows `image` as the thumbnail by linking to the original, so never download the image or copy it into the repository.

### Decode the fields before anything else

`ReferenceInput` holds every limit above except the date. Decode the fields the person gave with `Schema.decodeUnknownEffect`; the failure names the field that broke its limit, so fix that field and decode again.

```ts
import { ReferenceInput } from "@r_masseater/sashi";
import { Schema } from "effect";

export const decodeInput = Schema.decodeUnknownEffect(ReferenceInput);
```

A key the schema does not know is dropped. An optional field that the person did not give is left out of the object: `url: undefined` and `url: ""` fail, because the key is optional, not nullable.

### Write the file text and its path

`referenceContent({ date, input })` takes the decoded input and the date and yields the text to save: JSON with a two-space indent, the fields in the order `slug`, `title`, `kind`, `url`, `image`, `at`, `note`, `date`, the fields that were left out skipped, and a newline at the end. `referencePath(slug)` gives `apps/sashi/content/<slug>.json`, the path from the root of the repository that holds the site.

```ts
import { ReferenceInput, referenceContent, referencePath } from "@r_masseater/sashi";
import { Effect, Schema } from "effect";

const decodeInput = Schema.decodeUnknownEffect(ReferenceInput);

export const referenceFile = Effect.fn(function* referenceFile(input: unknown, date: string) {
  const decoded = yield* decodeInput(input);
  const content = yield* referenceContent({ date, input: decoded });
  return { path: referencePath(decoded.slug), content };
});
```

Save `content` at `path` as it is. Code that does not run Effect takes the result with `Effect.runPromise(referenceFile(input, date))`.

A slug that exists already is a reference that exists already: saving under it rewrites that reference, which is how a reference is edited. List the content directory before choosing a slug, and reuse the existing one only when the person means to change that reference.

### Read the shelf back

`referencesOf` takes an object whose values are the parsed JSON of the files, and yields the references newest first, with references of the same day in the order of their slugs. It fails with a `SchemaError` at the first value that is not a reference, including a `date` that is not a real `YYYY-MM-DD` day. Run the new file through it before reporting it as done.

```ts
import { referencesOf } from "@r_masseater/sashi";
import { Effect, Schema } from "effect";

const decodeJson = Schema.decodeUnknownEffect(Schema.fromJsonString(Schema.Unknown));

export const shelfWith = Effect.fn(function* shelfWith(
  file: Readonly<{ path: string; content: string }>,
) {
  const parsed = yield* decodeJson(file.content);
  return yield* referencesOf({ [file.path]: parsed });
});
```

## Common mistakes

### HIGH: Writing the JSON by hand

Wrong:

```ts
const content = JSON.stringify({ ...fields, date });
```

Correct:

```ts
const content = yield * referenceContent({ date, input: yield * decodeInput(fields) });
```

`JSON.stringify` writes one line in the order of the object and checks nothing, so the file differs from every other reference and a field outside its limits reaches the site. Decode first, then let `referenceContent` write.

### HIGH: Skipping the decode

`referenceContent` trusts its argument, and the TypeScript type of the input is `string` for the slug, the image and the note. Only `ReferenceInput` rejects `Quiet Site`, an `http://` image or a note of 201 characters, so a file written without the decode passes the type check and fails when the site reads it.

### HIGH: A slug that is not kebab-case

`Quiet Site`, `quiet_site`, `quiet--site`, `quiet-` and a Japanese title used as the slug are all rejected. Translate the name into English and join its words with hyphens.

### MEDIUM: An http image or a copied image

`image` accepts only `https://`. Use the https address of the preview image, or leave `image` out; never switch the scheme of an address the work does not serve over https, and never save the image next to the file.

### MEDIUM: Filling absent fields with empty values

Leave `url`, `image` and `at` out of the object when there is nothing to put there. `url: ""` and `image: ""` fail, and `url: undefined` fails too.

### MEDIUM: Saving under a path built by hand

`content/${slug}.json` is not the path the site reads. Save at `referencePath(slug)` of the decoded input.

### MEDIUM: Inventing the note or the date

The note is the person's own words, so ask for it when the pointer has none. The date is the day the reference is added: `referenceContent` writes whatever string it gets, and `2026/12/21` makes `referencesOf` fail when the site reads the file.

### LOW: A url on a concept

The schema accepts a `url` on a concept, but the description of the field says to leave it out for a concept.
