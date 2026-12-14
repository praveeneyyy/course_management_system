# Performance Report — FSD-23

## Measured Frontend Bundle (`npm run build`)
- **HTML:** `0.42 kB` (gzip: `0.28 kB`)
- **CSS:** `3.82 kB` (gzip: `1.19 kB`)
- **JS:** `283.43 kB` (gzip: `88.43 kB`)
- **Build Time:** `2.26s`

## Lighthouse & Load Testing
- **Lighthouse (Performance / Accessibility / Best Practices):** **BLOCKED** (requires running frontend + backend + headless Chrome/Lighthouse CLI).
- **k6 / Artillery Load Testing:** **BLOCKED** (requires running Spring Boot + MongoDB).
