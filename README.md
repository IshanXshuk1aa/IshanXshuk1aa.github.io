# Ishan Shukla portfolio

A static React, TypeScript and Vite portfolio with two interactive sample projects. The FORM Footwear checkout and Aurel House reservation run in the browser and do not submit data. The inquiry drawer opens an editable draft in the visitor’s email app.

## Run in VS Code

1. Install Node.js 22.12 or a newer supported LTS release and open this folder in VS Code.
2. Run `npm ci` in the integrated terminal.
3. Run `npm run dev` and follow the URL printed in the terminal.
4. Run `npm run build` to type-check and build. Run `npm run preview` to inspect the production build.

## Publish to a static host

Run `npm ci` followed by `npm run build`. Publish the **contents of `dist/`**. Keep the directory structure, including the nested `work/`, `demo/`, `privacy/` and `terms/` pages and the `.nojekyll` file. The relative asset paths work under a GitHub Pages project URL as well as at a domain root. No server rewrite or runtime environment variables are needed.

For GitHub Pages, choose **Settings → Pages → Deploy from a branch**. Put the built files, including `.nojekyll`, at the root of a dedicated branch such as `gh-pages`, then select that branch and `/ (root)` in Pages settings. On a host with integrated builds, use `npm run build` as the build command and `dist` as the publish directory.

## Edit the content

- Update the verified profile links, case studies, services and résumé entries in `src/content.ts`. Replace `public/ishan-shukla-resume.pdf` when the résumé changes.
- Update page titles and search descriptions in the respective `index.html` files.
- Images are in `public/media/`. The `*-capture.webp` images are screenshots of the corresponding demo pages. The photography-style images were generated for the fictional projects. When the demos change, capture the live pages again and update the screenshots.
- DM Sans and Instrument Serif are bundled locally under the SIL Open Font License. Their license texts are included in the respective Fontsource distributions and under `public/licenses/`.
