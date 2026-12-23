## Lumen Hub
 
One app for five tools: Projects, Clients, Finance, Hiring and Sales. They share one menu and one look, so switching between them doesn't feel like switching apps.
 
It runs fully in the browser, with no server, no database, no login and no build step. The data is made up for an imaginary agency.
 
## Running it
 
Open index.html in a browser. Or run "npx serve ." in this folder.
 
## Deploying
 
For GitHub Pages, push the folder to a repo, then go to Settings, Pages, deploy from the main branch and the root folder. Netlify and Vercel work too. Vercel needs no build command.
 
## Files
 
index.html is the frame: sidebar, top bar, role menu and theme switch.
 
styles.css is the design system. Colours, sizes, spacing and the dark theme are set once at the top, and the components are below.
 
data.js holds the sample data and settings, including the demo date (22 December 2026), the roles and the clients.
 
core.js has the shared helpers, components and router.
 
pages.js has each page: Home, the five modules, the client call brief and the design system page.
 
## What it does
 
Every open item is tagged "waiting on us" or "waiting on client". Home shows both lists. Each client page opens with the client's last message at the top, followed by the two waiting lists.
 
## Roles
 
Admin sees everything. Editor sees Projects and Clients. Recruiter sees Clients and Hiring. Switch roles in the top bar. Your role and theme choice are saved in the browser.
 

## AI Assistance

AI tools were used in a limited way during development of this project. They helped mainly with CSS styling, some non-logical code, and generating most of the demo data used to test the interface. The core logic, including the backend, authentication flow, and role-based access, was written by me.