---
title: 'Kleinerer First Load'
category: 'feinschliff'
note: 'Drei Sätze, die alles enthalten: was gemessen wird, wie es besser wird, wie man prüft, dass nichts kaputtgeht, und wie berichtet wird.'
source:
  name: 'Pontus Abrahamsson'
  url: 'https://x.com/pontusab/status/2128231120923967979'
added: '2026-12-15'
---

Do a production build and record the gzipped initial JS and LCP. Find the biggest dependencies and routes, then lazy-load anything not needed on first paint and prefetch it on hover. Verify nothing breaks, then show a before/after table.
