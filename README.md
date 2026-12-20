# Greatness IT Complex website

A static Next.js site. All content lives in `content/` and can be edited at `/admin` on the website or in [Pages CMS](https://pagescms.org). Both edit the same files in this repository, so a change made in one shows in the other. There is no server or database to run.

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
| `npm test` | Tests the admin page's saving and sign-in |
| `npm run check:content` | Checks that the content files match the CMS fields |

## Put it online

1. Create a GitHub repository and push this folder to it. `.pages.yml` must be at the top level.
2. In Netlify or Vercel, import the repository. The build command is `npm run build`.
3. Sign in to [app.pagescms.org](https://app.pagescms.org) with GitHub, install the app on the repository and open it.
4. In Pages CMS, open **Site settings > Search and sharing** and enter the website address.

Each save in `/admin` or Pages CMS commits to GitHub, and the host then rebuilds the site.

## Where things are

The menus are the same in `/admin` and Pages CMS.

| To change | Open |
| --- | --- |
| Products, prices and stock | Products |
| The order of the homepage | Homepage > Homepage sections |
| Telephone, WhatsApp, email and opening hours | Site settings > Contact information |
| Menus | Site settings > Menus |
| Where quote requests go | Site settings > Form connections |

Uploaded pictures are saved in `public/media/`.

## The admin page

The forms at `/admin` are made from `.pages.yml`. Add a field there and it appears in both places after the next build. `admin/settings.json` says which repository and branch the page edits.

**First sign-in.** Open `/admin` and follow "How to get a GitHub key". The key should only have access to this repository, with **Contents: Read and write**. Then open **Users** and add a username and password for each person at the shop.

**How passwords work.** `admin/users.json` holds a copy of the GitHub key for each user, encrypted with a key made from their password (PBKDF2-SHA256, 600,000 rounds, then AES-GCM). Passwords are never stored. The file is public, so someone could try to guess passwords offline. Use long ones: four random words are strong.

**If a password leaks or someone leaves.** Remove the user, delete the key at <https://github.com/settings/personal-access-tokens>, make a new one, sign in with it and set the other passwords again.

**When the key expires**, staff see a message saying so. Make a new key and set the passwords again.

**If two people edit the same item**, the second save is refused, so nobody's work is overwritten.

## How quote requests are sent

The first option that is set up is used, and WhatsApp is always offered as well:

1. The form service address in **Form connections**
2. The email address in **Contact information**, which opens the visitor's email app
3. WhatsApp
