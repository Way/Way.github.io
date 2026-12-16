---
title: 'Schnellere Webfonts'
category: 'feinschliff'
note: 'Damit ist Inter in Shu Dings Blog von 337,5 KB auf 47,8 KB geschrumpft. Die lange Fassung im Originalpost kennt auch die Fallen der Font-Tools und lohnt sich, wenn Fonts einen großen Teil der Seite ausmachen.'
source:
  name: 'Shu Ding'
  url: 'https://x.com/shuding/status/2115855028737200211'
added: '2026-12-15'
---

Make this site's web fonts load faster without changing how anything looks. Don't touch font-display or the fallback fonts.

Measure first: the size of each font file and the font bytes each page loads. Then find out what the site actually uses, which characters, weights, axis ranges and OpenType features, and cut each font down to that.

Split each font into two files: a small core that gets preloaded, and an extended file behind unicode-range that only downloads when a page needs it.

Pixel-diff the pages before and after and explain every visible difference. When you're done, tell me the bytes before and after, per font and per page.
