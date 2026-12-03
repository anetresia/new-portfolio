# Anetresia Patrick — Developer Portfolio

A frontend-only portfolio built with React, Vite, Bootstrap and custom CSS. The hero scene uses Three.js, React Three Fiber and Drei. Motion and GSAP ScrollTrigger handle entrance and scroll effects.

## Local development

Use Node.js 22.12 or newer.

```sh
npm ci
npm run dev
npm run build
npm run preview
```

The production build goes to `dist/`. Preview serves that build locally.

## Content and assets

- Update personal information, social links and the portrait and CV paths in `src/data/profile.js`. Leave the phone empty to hide it. If the public name or title changes, update the static title and social metadata in `index.html` as well.
- Add a project object to `src/data/projects.js` with a unique `id`, `title`, `category`, `description`, live `url` and optional `image`, `teamSize` and `repo`. Set `featured: true` on the project you want featured.
- Edit skills in `src/data/skills.js` and timeline entries in `src/data/journey.js`.
- Add real certifications in `src/data/certifications.js` with a `title` and optional `issuer` and `url`. The section appears when the array contains entries.

| Asset | Path |
| --- | --- |
| Portrait | `public/images/profile.webp` |
| MindSpring | `public/images/projects/mindspring.webp` |
| PlantCare AI | `public/images/projects/plantcare.webp` |
| Sudoku Application | `public/images/projects/sudoku.webp` |
| CakeTechic Solutions | `public/images/projects/caketechic.webp` |
| Spotify Clone | `public/images/projects/spotify.webp` |
| BagNest | `public/images/projects/bagnest.webp` |
| CV | `public/resume/Anetresia-Patrick-CV.pdf` |

The site uses placeholders until the images are available and shows the CV link when its file exists. Restart Vite after adding assets during development. Rebuild to include them in production. Asset paths in the data are relative to `public/`.

## GitHub Pages

The Vite base is `/new-portfolio/`. The expected Pages URL is `https://anetresia.github.io/new-portfolio/`.

From a Git checkout whose `origin` points to `https://github.com/anetresia/new-portfolio.git`, run these commands when you are ready to publish.

```sh
npm ci
npm run deploy
```

`predeploy` builds the site and `deploy` publishes `dist/` to the `gh-pages` branch on `origin`.

After the branch exists, select **Deploy from a branch** under **Settings → Pages**, choose **gh-pages** and **/(root)**, then save. The **Verify portfolio build** workflow can be run manually to check compilation.

