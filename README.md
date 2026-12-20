# Greatness IT Complex website

A static Next.js site. All content lives in `content/` and is edited with [Pages CMS](https://pagescms.org). There is no server, database or admin panel to run.

## Run it

```bash
npm install
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Runs the site at http://localhost:3000 |
| `npm run build` | Builds every page |
| `npm run lint` and `npm run typecheck` | Checks the code |
| `npm run check:content` | Checks that the content files match the CMS fields |

## Put it online

1. Create a GitHub repository and push this folder to it. `.pages.yml` must be at the top level.
2. In Netlify or Vercel, import the repository. The build command is `npm run build`.
3. Sign in to [app.pagescms.org](https://app.pagescms.org) with GitHub, install the app on the repository and open it.
4. In Pages CMS, open **Site settings > Search and sharing** and enter the website address.

Each save in Pages CMS commits to GitHub, and the host then rebuilds the site.

## Where things are

| To change | Open in Pages CMS |
| --- | --- |
| Products, prices and stock | Products |
| The order of the homepage | Homepage > Homepage sections |
| Telephone, WhatsApp, email and opening hours | Site settings > Contact information |
| Menus | Site settings > Menus |
| Where quote requests go | Site settings > Form connections |

Uploaded pictures are saved in `public/media/`.

## How quote requests are sent

The first option that is set up is used, and WhatsApp is always offered as well:

1. The form service address in **Form connections**
2. The email address in **Contact information**, which opens the visitor's email app
3. WhatsApp
