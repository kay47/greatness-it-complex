# Greatness IT Complex website

A static Next.js site. All content lives in `content/` and can be edited at `/admin` on the website or in [Pages CMS](https://pagescms.org). Both edit the same files in this repository, so a change made in one shows in the other. Orders from the cart are the one thing kept outside the repository (see "Orders").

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
2. In Netlify or Vercel, import the repository. The build command is `npm run build`. On Vercel, also connect a Redis database so orders are saved (see **Orders** below).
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

## Pictures

`npm run dev` and `npm run build` first make a tiny blurred copy of each picture (`scripts/make-blurs.mjs`, saved in `.blurs.json`, which Git ignores). It shows while the real picture loads.

## Prices, sizes and colours

Open a product in `/admin` or Pages CMS.

- **Price** is what customers see. Leave it empty to show "Price on request".
- **Sizes** are for products sold in more than one, such as 256GB and 512GB. Each can have its own price and SKU. One without a price uses the main price. The product list then shows the range.
- **Colours** appear as dots. Give a colour its own picture and it shows when a customer picks it.
- **Condition** is New, UK used or Refurbished. It shows on the product, in the cart and in the order, and customers can filter by it once products have different ones. Leave it empty to show nothing.
- Untick **In stock** on a size or colour to show it crossed out.

## Orders

Customers add products to the cart, give their name and phone number, and press **Order on WhatsApp**. The order is saved first, then WhatsApp opens with it written out. No payment is taken on the website.

- **Where they are kept.** This repository is public, so orders are never saved in it. On Vercel they go into a private Upstash Redis database (see below). On Netlify without one, they go into Netlify Blobs. On your own computer (`npm run dev`) they go into `.data/orders`, which Git ignores.
- **Who can read them.** The website asks GitHub whether the person's admin sign-in can change this repository. Anyone else is refused.
- **Prices** are read from `content/products` when the order arrives, so they cannot be changed in the browser. A product without a price is ordered as "price to be confirmed".
- **If saving fails**, WhatsApp still opens with the whole order, and the customer is told that the shop only sees it if they send the message.
- **Connecting the database on Vercel.** Open the project, then **Storage** > **Create Database** > **Upstash for Redis**, choose the free plan and a region near Ghana (Europe), and connect it to the project. Vercel adds `KV_REST_API_URL` and `KV_REST_API_TOKEN` by itself. Then redeploy. Without it, orders still open in WhatsApp, but none are saved and the customer is told so.
- **Another host.** Set `KV_REST_API_URL` and `KV_REST_API_TOKEN` from any Upstash Redis database, or change `lib/server/order-store.ts`.

## Customer reviews

Add one under **Customer reviews** in `/admin` or Pages CMS. It shows on the homepage, and also on the product's page if you choose the product. With no reviews, the section is hidden.

To collect them, set an order to **Completed** and press **Ask for a review**. WhatsApp opens with a message that also asks permission to publish the reply. Only publish real reviews from customers who agreed.

## The admin page

The forms at `/admin` are made from `.pages.yml`. Add a field there and it appears in both places after the next build. `admin/settings.json` says which repository and branch the page edits.

**First sign-in.** Open `/admin` and follow "How to get a GitHub key". The key should only have access to this repository, with **Contents: Read and write**. Then open **Users** and add a username and password for each person at the shop.

**How passwords work.** `admin/users.json` holds a copy of the GitHub key for each user, encrypted with a key made from their password (PBKDF2-SHA256, 600,000 rounds, then AES-GCM). Passwords are never stored. The file is public, so someone could try to guess passwords offline. Use long ones: four random words are strong.

**Changing a password.** Sign in and open **My password**. Someone who forgot theirs asks the owner, who signs in with the GitHub key and uses **Users** > **Change password**.

**If a password leaks or someone leaves.** Remove the user, delete the key at <https://github.com/settings/personal-access-tokens>, make a new one, sign in with it and set the other passwords again. Changing the password alone is not enough: this repository's history is public and keeps the old `users.json`, which the old password still opens until the key is deleted.

**When the key expires**, staff see a message saying so. Make a new key and set the passwords again.

**If two people edit the same item**, the second save is refused, so nobody's work is overwritten.

## How quote requests are sent

The first option that is set up is used, and WhatsApp is always offered as well:

1. The form service address in **Form connections**
2. The email address in **Contact information**, which opens the visitor's email app
3. WhatsApp
