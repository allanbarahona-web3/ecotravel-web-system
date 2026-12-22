# Eco Travel R&J

Initial milestone: migrate the existing coming-soon page into this repository without publishing it. The public web application lives in `apps/web`. The private ERP is out of scope for this milestone.

## Run the local preview

From the repository root, run:

```bash
python3 -m http.server 8080 --bind 127.0.0.1 --directory apps/web
```

Open http://127.0.0.1:8080. No dependency installation, API, or database is required. The page now uses the public CDN URLs for both videos. The included MP4s are optional local reference copies and are ignored by Git. Do not force-add them.

## DigitalOcean Spaces cutover

The desktop CDN URL is in `apps/web/index.html` and the phone CDN URL is in `apps/web/teaser.js`. Both endpoints serve byte ranges without credentials. If a URL changes, verify that a ranged request returns HTTP 206 with content type `video/mp4`. Test portrait phones, tablets, desktop, reduced motion, and the WhatsApp link before requesting publication approval. Keep the preview out of search results. Do not change the live Site or its domain during this milestone.
