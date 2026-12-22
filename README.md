# Sashi

![Sashi logo](.github/logo.svg)

Sashi is a public shelf on [masseater.dev](https://masseater.dev/sashi/) where its owner keeps links to works and a few words of their own about each, to point at when what they want to make is hard to put into words. This repository builds the shelf into static pages.

## Usage

You need [Node.js](https://nodejs.org) 26.15.1 and [Vite+](https://viteplus.dev), which runs every task of this repository. The pages are built with [Effect](https://effect.website) and deployed to [Cloudflare Workers](https://developers.cloudflare.com/workers/) with [Alchemy](https://alchemy.run).

```sh
vp install
cd apps/*
node bin/write-site.ts
```

The pages are written to `dist/`: one page with every reference and one page for each kind of work. `vp run verify` runs every check of the repository except the tests.

## Adding a reference

In the same directory, a reference is one JSON file in `content/`, named after its `slug`. The fields and their limits are in the README of the site under [apps](apps).

```sh
cat > content/example-domain.json <<'EOF'
{
  "slug": "example-domain",
  "title": "Example Domain",
  "kind": "site",
  "url": "https://example.com/",
  "note": "A page with nothing on it, which is how I want a landing page to feel.",
  "date": "2026-12-20"
}
EOF
node bin/write-site.ts
```

The reference now stands first on the front page and on the page of its kind.
