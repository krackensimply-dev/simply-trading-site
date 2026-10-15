# Simply Trading website

Static website for https://simplytrading.info. GitHub Pages publishes the root of `main`.

## Editing

- Page content and shared HTML: `scripts/build.py`.
- Styles and behavior: `styles.css`, `app.js`, `reviews.css`, `reviews.js`.
- Images and self-hosted fonts: `assets/`.
- Regenerate pages with `python3 scripts/build.py` then `python3 scripts/prepare_domain.py`.
- Commit generated HTML alongside source edits. No package installation is needed.
- Keep `CNAME` set to `simplytrading.info` and keep `.nojekyll`.

## Routes

Home, `/start/`, `/members/`, `/bootcamp/`, `/join/`, `/welcome-back/`, `/privacy/`, and `404.html`.

## October 15 2026 launch

Prepared the approved redesigned site (version 14) for the existing GitHub Pages repository. Publication is pending: the connected GitHub integration rejected writes with HTTP 403. The prior website remains at commit `275cd329d18087fa254f8e73a869596ee6ad0854`. Create the `backup/pre-funnel-launch-2026-10-15` branch from the existing main before uploading. Existing images remain available for older links.

Whop owns course access, memberships, checkout and billing. Bootcamp enrollment is not open. Its inquiry helper prepares an email for the visitor to send; it does not submit leads to a server or enroll visitors.

JavaScript analytics events are prepared in memory only. No analytics collector, CRM, payment attribution integration or marketing pixel has been activated. Do not interpret outbound clicks as purchases.

## Verification

Local route, asset, anchor and metadata checks plus JavaScript syntax and inquiry behavior were verified. Automated browser/mobile visual inspection was not available in the implementation environment; visual device review remains outstanding.

## Upload through GitHub

1. Create a backup branch from the current main, then switch back to main.
2. Extract the launch ZIP. In the repository root choose Add file > Upload files.
3. Upload the extracted files and folders into the root, not the ZIP or an enclosing folder. Preserve the existing CNAME and existing images.
4. Commit to main and wait for the pages build and deployment action to succeed.
5. Check https://simplytrading.info and /start/, /members/, /bootcamp/ on desktop and mobile.

A commit to another branch will not publish until merged into main. The generated HTML must be committed after changes to scripts/build.py; GitHub Pages does not run that Python script. No DNS change is needed.
