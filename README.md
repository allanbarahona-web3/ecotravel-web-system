# Eco Travel R&J

Initial milestone: migrate the existing coming-soon page into this repository without publishing it. The public web application lives in `apps/web`. The private ERP is out of scope for this milestone.

## Run the local preview

From the repository root, run:

```bash
python3 -m http.server 8080 --bind 127.0.0.1 --directory apps/web
```

Open http://127.0.0.1:8080. No dependency installation, API, or database is required. The page now uses the public CDN URLs for both videos. The included MP4s are optional local reference copies and are ignored by Git. Do not force-add them.

## DigitalOcean Spaces cutover

The desktop CDN URL is in `apps/web/index.html` and the phone CDN URL is in `apps/web/teaser.js`. Both endpoints serve byte ranges without credentials. If a URL changes, verify that a ranged request returns HTTP 206 with content type `video/mp4`. Test portrait phones, tablets, desktop, reduced motion, and the WhatsApp link before publication. The landing permits search engine indexing.

## Branches

- `landing`: stable coming-soon site, intended as the Vercel production branch until the complete site is ready.
- `dev`: ongoing development.
- `qa`: testing changes before production.
- `main`: production for the completed site.

Changes to `dev` or `qa` do not update the live landing unless they are merged into `landing` or the Vercel production branch is changed. Configure Vercel's production branch as `landing` for the coming-soon site.
