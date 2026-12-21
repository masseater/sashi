# @r_masseater/sashi

The shape of a reference on Sashi, the public shelf where its owner keeps links to works and a few words about each. The schema of a reference is shared by the site that shows the shelf and the tools that write to it: it reads a reference from JSON, and it writes one back as the file that the site expects.

```sh
vp add @r_masseater/sashi effect
```

## Write a reference

Decode the fields of a reference with `ReferenceInput`, which holds every limit, and turn them into the file text with `referenceContent`.

```ts
import { ReferenceInput, referenceContent, referencePath } from "@r_masseater/sashi";
import { Effect, Schema } from "effect";

const decodeInput = Schema.decodeEffect(ReferenceInput);

export const file = Effect.gen(function* () {
  const input = yield* decodeInput({
    slug: "quiet-site",
    title: "A quiet site",
    kind: "site",
    url: "https://example.com/",
    note: "Wide margins.",
  });
  const content = yield* referenceContent({ date: "2026-12-20", input });
  return { path: referencePath(input.slug), content };
});
```

`file` yields the JSON text and `apps/sashi/content/quiet-site.json`, the path to save it at from the root of the repository that holds the site. A reference has these fields:

| Field   | What it holds                                                                         |
| ------- | ------------------------------------------------------------------------------------- |
| `slug`  | The English name in kebab-case. A file with an existing slug replaces that reference. |
| `title` | The work, page or term as it is called, up to 80 characters.                          |
| `kind`  | One of `site`, `ui`, `video`, `music`, `image` and `concept`.                         |
| `url`   | The link to the work, `http://` or `https://`. Left out for a concept.                |
| `image` | The `https://` address of the preview image, shown by linking to it and never copied. |
| `at`    | The part of a video or a song that matters, such as `1:02-1:14`.                      |
| `note`  | Why the owner points at the work, in the owner's own words, up to 200 characters.     |
| `date`  | The day it was added, `YYYY-MM-DD`. It is not part of `ReferenceInput`.               |

## Read the shelf

`referencesOf` takes the parsed JSON of the files, checks each one against `ReferenceSchema`, and yields the references newest first. It fails with a `SchemaError` at the first file that is not a reference.

```ts
import { referencesOf } from "@r_masseater/sashi";

export const shelf = referencesOf({
  "quiet-site.json": {
    slug: "quiet-site",
    title: "A quiet site",
    kind: "site",
    url: "https://example.com/",
    note: "Wide margins.",
    date: "2026-12-20",
  },
});
```

`KINDS` lists the kinds, and `kindLabels` holds the label that the site shows for each of them.

## Agent skills

The package ships the agent skill `write-sashi-references`. Add `permissions: { "@r_masseater/sashi": { skills: true } }` to `pnpm-workspace.yaml` and `vp install` links it into the skill directories of your agents.

## License

[MIT](LICENSE)
