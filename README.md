# Umbryx // J.A.R.V.I.S. portfolio

Open `index.html` (or push the folder to GitHub Pages). No build step needed.

- 13 pages + 404, all linked from the Systems menu (press G)
- Boot intro plays once per session. Skip with Esc. Add `?noboot` to the URL to bypass it.
- Cyan (Jarvis) / red (Combat) mode: M key or the toggle in the nav
- Edit your Discord and GitHub links in `assets/js/site.js` (CONFIG at the top)
- Add a page: create the .html file and add one line to PAGES in `assets/js/site.js`
- Fan-made theme, not affiliated with Marvel or Disney

## v2 additions
- `holo.html`: interactive hologram projector (Zenvyx, Zenvyx AI, Jarvis). Also a mini hologram on the home page.
- `services.html`: pricing tiers + order builder. Edit the `P` array at the bottom of that file to change plans or prices.
- Payment is crypto only. Add your wallets to `crypto` in `assets/js/site.js` (CONFIG) to show them with copy buttons on the pricing page.

## v3 additions
- Holo Projector now uses a custom particle engine (`assets/js/holo3d.js`): thousands of points reform into the Z, a neural sphere or a cube, and react to the mouse.
- Contact form can post straight into a Discord channel: set `webhook` in `assets/js/site.js` (CONFIG). Use a private channel made just for it, because the URL is visible in the page source. Mentions are disabled and there is a 60 second cooldown. Without a webhook it falls back to copy-to-clipboard.
