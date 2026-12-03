# The Party Wheel (thepartywheel.com)

Static HTML/CSS/JS site served by GitHub Pages from `main`. Everything in this repo is public and served on the live site.

## Rules
- **Never commit internal docs here.** Decisions, finance, security, strategy, analytics and agent instructions live in the owner's private HQ repo. `.gitignore` blocks the old paths.
- Meet WCAG 2.2 AA. Pages must work on phones and desktops, in light and dark mode, with no console errors.
- Plain, friendly language. No AI-sounding filler.
- Follow each affiliate program's link and disclosure rules (see `/affiliate-disclosure/`).
- Shared header and footer are repeated in each page, so change all pages together.

## Working data (safe to be public)
- `docs/bookshop/`: Bookshop.org ISBN candidate lists, written by `scripts/bookshop-candidates.mjs` and the weekly workflow.
- `docs/marketing/monthly-picks.json` and `docs/marketing/pins/`: monthly book club pick history and pin images.
