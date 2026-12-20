# Sashi site

The static site of Sashi, published at [masseater.dev/sashi](https://masseater.dev/sashi/). What it needs and how to build it are in the [README of the repository](../../README.md).

The front page lists every reference, newest first, and each kind of work has a page of its own: sites, UIs, videos, music, images, and concepts and terms.

## Fields

Each file in `content/` holds one reference and is named after its `slug` with `.json` added. `slug` is the English name of the reference in kebab-case, and a file with an existing slug replaces that reference. `title` is the work, page or term as it is called, up to 80 characters. `kind` is one of `site`, `ui`, `video`, `music`, `image` and `concept`.

`url` links to the work and is left out for a concept. `image` is the https address of the preview image of the work, such as its `og:image`; the site shows it as the thumbnail by linking to the original, never by saving a copy. `at` names the part that matters in a video or a song, such as `1:02-1:14`. `note` is why the owner points at the work, in the owner's own words, up to 200 characters, and `date` is the day it was added, written `YYYY-MM-DD`.

The site quotes other people's works, so the owner's words are its main part, the quoted part is marked as quoted, and the link shows the source.
