# Sashi reference

The shape of a reference on Sashi, shared by the site that shows references and the tools that write them. It reads a reference from JSON, and it writes one back as the file that the site expects.

```ts
import { ReferenceInput, referenceContent } from "@masseater.dev/sashi";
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
  return yield* referenceContent({ date: "2026-12-20", input });
});
```

`file` yields the JSON text to save as `quiet-site.json` in the content directory of the site. The fields are in the README of the site under [apps](../../apps).
