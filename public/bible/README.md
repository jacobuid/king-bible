# Static Bible translations

KJV, NKJV, ESV, NLT and NIV are sourced from thiagobodruk/bible at revision `4c8b8a4a7bd75fee381e1b55523b152191d6a1a5`. Each translation's `source.json` records its source file and SHA-256. Files are split by canonical book order without modifying Scripture text.

The repository's MIT license covers its structure/tooling, not the underlying Bible translations. KJV is public domain; the modern texts remain copyrighted by their publishers: Thomas Nelson (NKJV), Crossway (ESV), Tyndale House Foundation (NLT), and Biblica (NIV). Availability in this dataset does not grant redistribution permission. Publisher terms apply. The upstream repository license is preserved in `kjv/LICENSE.txt`.

The upstream modern datasets omit or combine some verses but assign sequential array indices. To avoid displaying incorrect references, ESV/NLT/NIV are shown as chapter paragraphs without verse numbers. KJV/NKJV retain numbered verses. No missing verses are fabricated or filled from another translation.
