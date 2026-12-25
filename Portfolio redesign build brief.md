# Portfolio redesign: build brief

Self-contained handoff for a new session. Prepared 24 December 2026.

## Instructions for the assistant

You are helping me rebuild my portfolio website. Read this whole brief first. Then inspect the repository, report anything that no longer matches this brief, and start with Phase 0. Work one phase at a time, and stop after each so I can review it.

- Do not invent experience, metrics, project results or testimonials. Ask me, or leave a clearly marked TODO.
- Do not copy the reference site’s code, images, wording or branding.
- Keep secrets out of the repository and the browser bundle.
- Check current official documentation before choosing package versions or configuration.
- Ask before anything destructive, including deleting Firebase data, rewriting git history or deploying over the live site.

## Goal

Turn my current one-page portfolio into a personal, visual site inspired by the structure of [astapable.com](https://astapable.com/), adapted for a software engineer.

- Live site: [abecus.github.io/portfolio](https://abecus.github.io/portfolio/)
- Repository: [github.com/abecus/portfolio](https://github.com/abecus/portfolio)

Success means a visitor learns who I am and what I build within seconds, can open a few strong case studies, and can get my resume or contact me easily.

## Current state

Based on the `main` branch source. The live rendering was not checked, and the repository also has `gh-pages`, `multipage` and `test` branches.

- React 17, Create React App (react-scripts 4), SCSS and CSS, styled-components, Material UI 4, react-icons, react-markdown.
- One page: Home (typed headline), About with job history, Projects, Blogs, Contact, Footer. The resume is a Google Drive link in `src/data.js`.
- Projects, jobs and blogs load from Firebase Firestore. `src/firebase.js` is imported but is not in the repository, so ask me for the configuration or a data export.
- Deployment uses the `gh-pages` package (`npm run deploy`).

Content fields the components read:

| Collection | Fields |
| --- | --- |
| projects | id, name, description, html\_url |
| jobs | id, title, company, employment\_type, place, start\_date, end\_date, desc (Markdown) |
| blogs | id, title, desc, link, img |

Job dates are Firestore timestamps. An end date in July 1998 is a placeholder meaning “Present”.

## Content inventory

Projects in the `src/data.js` seed list, which may differ from the live database:

- Typing-Bolt-Hack: Python typing automation using OCR and PyAutoGUI.
- AI-Chess-Engine: Minimax chess engine with a pygame interface.
- LCTestSuit: command-line generator for LeetCode solution files.
- DIP: image processing algorithms with OpenCV.
- React-Django-AI-TicTacToe: description is only a URL and needs writing.
- DS-and-Algorithms: data structures and algorithms in Python.
- Pong-GoDot: Pong in GDScript.
- connect-4: multithreaded client and server game.
- Django-React-Digit-Recognizer: canvas drawing classified by a Keras CNN.
- Artificial-Intelligence: AI algorithms in Python.

Background from the site: Engineering Physics at Delhi Technological University (Electronics major, Robotics minor). The seed data lists Expedia Group (Software Development Engineer 1, from February 2021), League11 (intern) and Career Launcher (machine learning intern). Treat job history as possibly out of date and confirm it with me.

## Reference site

These notes come from the page text only, so look at the site in a browser or ask me for screenshots before designing.

- A hero with a looping video, a one-line introduction and a play/pause control.
- Featured work as tagged cards, several linking to case study pages.
- A section of live apps and tools.
- Separate Playground and About pages.
- An “Ask Ev” AI chatbot.
- Resume, email and call booking links, plus a footer with a version, update date and clock.

## Target site

| Route | Contents |
| --- | --- |
| `/` | Hero, 3–4 featured projects, live demos, short contact section |
| `/work/<slug>` | One case study per featured project |
| `/playground` | Smaller projects and experiments, filterable by tag if useful |
| `/about` | Story, experience, education, skills, resume |
| `/blog` | List of existing posts linking to their current homes |
| `/404` | Friendly page with a way home |

The header links to Work, Playground, About and Resume. Contact is reachable from every page.

## Technical decisions (proposed)

- **Framework:** Astro with static output and TypeScript. Use React only for interactive parts.
- **Content:** Markdown or MDX content collections with validated schemas, stored in the repository. This replaces Firestore at runtime.
- **Styling:** plain CSS with design tokens as custom properties. Drop Material UI and styled-components.
- **Hosting:** GitHub Pages under the `/portfolio` base path, deployed by GitHub Actions. All links and assets must respect that base path.
- **Branching:** build on a new branch. The live site stays as it is until I approve the switch.

## Design direction

- Mobile first, with light and dark themes.
- One display typeface and one body typeface at most, one accent colour, generous spacing.
- Large project cards with a screenshot or diagram, a one-line outcome and tags.
- Subtle motion only. Respect reduced-motion settings, and never autoplay sound.
- Show me two or three home page directions before building the rest.

## Case study template

1. One-sentence summary, my role, year, stack, links to code and demo.
2. Problem and constraints.
3. Approach, with an architecture diagram.
4. Hardest decision and the alternatives considered.
5. Results, using only numbers I can back up.
6. What I would change now.

Suggested featured candidates: Digit Recognizer, AI Chess Engine, connect-4 and one recent or professional project. Ask me to confirm. Professional work must contain nothing confidential.

## Phases

### Phase 0: Secure and back up

- Review `src/components/mail.js`. It sends a key and a recipient address from the browser to a PythonAnywhere endpoint. If the server trusts them, it can be abused to send email to anyone.
- Fix the server: hardcode the recipient, validate input, add rate limiting, and change any real credential. Removing a key from the current code leaves it in git history.
- Check that Firestore rules block public writes.
- Export all Firestore collections to JSON as a backup.

**Done when:** the endpoint cannot send to arbitrary recipients and the data export is verified.

### Phase 1: Content

- Convert the export to content collections, converting timestamps and the “Present” placeholder.
- Confirm job history, choose featured projects and draft case studies with me.
- Collect screenshots, short GIFs, a photo and the resume PDF.

**Done when:** every page has real content or a visible TODO.

### Phase 2: Foundation and design

- Set up Astro, the base path, content schemas, tokens, layout, header and footer.
- Build the home page directions for review.

**Done when:** I have picked a direction and the project builds cleanly.

### Phase 3: Pages

- Build home, case studies, playground, about, blog and 404.
- Make the contact method work, using the secured endpoint, a form service or an email link. Show clear success and failure messages.

**Done when:** all routes work on phone and desktop with the base path.

### Phase 4: Polish and launch

- Add page titles, descriptions, social preview images, sitemap and favicon.
- Check keyboard navigation, contrast, alt text and broken links.
- Aim for Lighthouse scores of 90 or higher on mobile.
- Set up the GitHub Actions deployment, preview locally, then switch over after my approval. Keep a way to roll back.

**Done when:** the new site is live and checked.

### Phase 5: Optional extras

- An “Ask me” chat that answers only from my published content. It needs a small serverless backend holding the API key, with rate limits, a spending cap and a notice about logging and AI mistakes.
- One playful element, such as an in-browser demo or a game on the 404 page.

## Questions to ask me

1. What role or audience is this site for?
2. Which 3–4 projects should be featured, and is there newer work to add?
3. Is my job history current?
4. Should the Firebase setup be retired after migration?
5. Do I want a custom domain?
