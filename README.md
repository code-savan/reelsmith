# Reelsmith sales page

Static sales page for Reelsmith (index.html, styles.css, main.js). No build step.

Deploys to Vercel from the `main` branch of this repo.

## Counting clicks

`stats.js` runs on all four pages and counts with Vercel Web Analytics (project `reelsmith`). There are no custom events on
the free plan, so each count is a made-up page you can see under Pages:

- `/clicked/<page>/<name>`: a button or link. `<name>` is its `data-track`. Every button needs one, different from the others on the page.
- `/reached/<page>/<section>`: people who stayed a second on a section. The section is marked with `data-reach`.
- `/buy-button-clicked`: every buy click on every page. `/buy-after-quiz`: the ones from people who opened the quiz.
- `/scene-shown`, `/scene-finished`, `/scene-buy-clicked`: the quiz at `/launch-film/scene`.

`<page>` is `home`, `launch-film`, `scene` or `terms`. Buy links also get a label on the way to Whop (`utm_medium` = page,
`utm_content` = button, `utm_campaign` = `after-quiz` or `no-quiz`), which Whop keeps with the sale.

The free plan stops at 50,000 counts a month. Each visitor uses about five.
