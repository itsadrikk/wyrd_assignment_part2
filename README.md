# Lumen Hub

One app for Projects, Clients, Finance, Hiring and Sales, built on one small design system.

## Run it
Open `index.html` in a browser, or run `npx serve .` in this folder.

## Structure
- `index.html`: app shell (sidebar, top bar, view outlet)
- `styles.css`: design tokens (colour, type, spacing) and components
- `data.js`: sample data for five modules, plus roles
- `core.js`: helpers, component functions, navigation, router
- `pages.js`: Home, module pages, client call brief, design system page

## Decisions
- Hash routing (`#/clients/harbor-health`) so the app works on GitHub Pages without rewrites.
- Every open item carries `waitingOn: 'us' | 'client'`. Every row shows that tag, so the split is visible everywhere.
- Roles limit the sidebar, Home and the client brief. Switch roles in the top bar to see the Editor view (Projects and Clients only).
- The client brief puts the last thing the client said at the top, above the fold.

## Deploy
- GitHub Pages: Settings, Pages, deploy from the `main` branch, root folder.
- Netlify: drag this folder onto app.netlify.com/drop.
- Vercel: import the repo, framework preset "Other", no build command.
- Light and dark themes: the Light/Dark switch sits in the top right. The choice is saved in the browser and defaults to the system setting.
