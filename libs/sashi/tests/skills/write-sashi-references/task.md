# Turn a pointer into a Sashi reference file

A person points at works they want on Sashi, and the date they point at them is `2026-12-21`. Write a module that exports `referenceFile(input, date)`. `input` is an object with the fields of the pointer, and `date` is the day written `YYYY-MM-DD`. It returns a promise of `{ path, content }`, the path to save and the text to save there, so that:

- The pointer `quiet-site`, `A quiet site`, a site at `https://example.com/quiet` with the preview image `https://example.com/quiet.png` and the note `Wide margins.` gives the path `apps/sashi/content/quiet-site.json` and the file text that the site reads, with `date` last.
- The pointer `negative-space`, `Negative space`, a concept with the note `The empty area that gives the subject room.` gives a file without `url` and `image` lines.
- The pointer `morning-light`, `Morning Light`, a video at `https://example.com/watch/morning-light` with the preview image `https://example.com/morning-light.jpg`, the part `1:02-1:14` and the note `The cut at the window.` gives a file whose fields are in the order `slug`, `title`, `kind`, `url`, `image`, `at`, `note`, `date`.
- The promise rejects when the slug is not kebab-case, such as `Quiet Site`.
- The promise rejects when `image` is an `http://` address.

## Starting files

A project with `@r_masseater/sashi` and `effect` installed and no module yet.

## Check

[The task check](../../../src/skill-tasks.test.ts), the tests whose names start with `skill task: write-sashi-references`, calls `referenceFile` for each pointer. For the files that must be written it compares the path, decodes the content with `ReferenceSchema` as the site does, and compares the text. For the two pointers that must be rejected it expects the promise to reject.

To grade a solution, run `SASHI_WRITE_SASHI_REFERENCES_CANDIDATE=<module file> vp test run src/skill-tasks.test.ts` in the package directory. Without the variable it grades only the solutions in [the fixture](../../../src/skill-tasks.test.fixture.ts). The reference solution, which decodes `input` with `ReferenceInput`, writes the text with `referenceContent` and the path with `referencePath`, passes. The mistakes the skill warns about fail: a solution that writes the JSON without decoding the input accepts `Quiet Site` as a slug, a solution that writes compact JSON with `JSON.stringify` does not produce the text of `referenceContent`, and a solution that saves at `<slug>.json` does not use `referencePath`.
