# Static Bible translations

KJV, NKJV, ESV, NLT and NIV are sourced from thiagobodruk/bible at revision `4c8b8a4a7bd75fee381e1b55523b152191d6a1a5`. Each translation's `source.json` records its source file and SHA-256. Files are split by canonical book order. Numbering corrections and the NLT Numbers 1-2 table repairs are documented below.

The repository's MIT license covers its structure/tooling, not the underlying Bible translations. KJV is public domain; the modern texts remain copyrighted by their publishers: Thomas Nelson (NKJV), Crossway (ESV), Tyndale House Foundation (NLT), and Biblica (NIV). Availability in this dataset does not grant redistribution permission. Publisher terms apply. The upstream repository license is preserved in `kjv/LICENSE.txt`.

All five translations display verse numbers. The 52 chapters with non-KJV paragraph counts have explicit verse labels verified against published chapters, including combined ranges and omitted verse positions; see `numbering-audit.json` for each source URL and mapping. Other chapters retain sequential numbering. NLT Numbers 1-2 were repaired from their published chapters because the upstream extraction lost table rows and introductory text. No missing modern-translation verse is inserted into its main text. Omitted verse positions open an explanation drawer with an explicitly labeled public-domain KJV comparison.

Numbering and repair sources: https://www.biblegateway.com/ (published ESV/NLT/NIV chapters linked individually in the audit), https://www.esv.org/John+5/ and https://sites.tyndale.com/nlt/faq.
