# KJV Bible data

Source: https://github.com/thiagobodruk/bible

Pinned revision: `4c8b8a4a7bd75fee381e1b55523b152191d6a1a5`, `json/en_kjv.json`.
The source JSON was split by canonical book order into 66 files without changing verse text. All 1,189 chapters and 31,102 verses are included. `source.json` records the original file checksum. `LICENSE.txt` preserves the upstream repository license. KJV is a public-domain translation; the repository license covers its structure and tooling.

The browser loads these static files from the app's own base path. No Bible content is stored in the Worker or D1 database. The backend stores account reading progress and awards only. Midvash remains the curated daily-verse provider.
