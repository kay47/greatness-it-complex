# Greatness IT Complex website

The shop's website and its admin page. Everything lives in this GitHub repository: the pages, the product list, and every product photo and video. GitHub Pages hosts it for free.

| What | Where |
| --- | --- |
| Shop website | `index.html`, `js/store.js`, `js/art.js` |
| Admin page for the owner | `admin/index.html` (open `/admin/` on the live site) |
| Products | `data/products.json` |
| Blog articles | `data/posts.json` |
| Shop details, brands, categories, FAQ | `data/site.json` |
| Uploaded photos and videos | `media/products/`, `media/videos/`, `media/blog/` |

## One-time setup

1. **Turn on GitHub Pages.** In this repository go to **Settings → Pages**. Under *Build and deployment*, set *Source* to **Deploy from a branch**, choose **main** and **/(root)**, and save. After a minute the site is live at `https://<your-username>.github.io/<repository-name>/`.
2. **Create an access key for the admin page.** Open <https://github.com/settings/personal-access-tokens/new> and:
   - name it "Shop admin" and pick an expiry date;
   - under **Repository access**, choose **Only select repositories** and pick this repository;
   - under **Repository permissions**, set **Contents** to **Read and write**;
   - generate it and copy the key.
3. **Sign in to the admin page** at `https://<your-username>.github.io/<repository-name>/admin/`. Your username and the repository name are filled in for you. Paste the key and sign in.

## Using the admin page

- **Products:** add, edit or delete products; set price, old price (shows it as a deal), label, stock, and whether it shows on the homepage. Tick or untick *In stock* straight from the list.
- **Photos:** add several per product, drag them in, pick the cover, and reorder them. They are resized (to 1600 px, WebP) before upload so the site stays fast.
- **Video:** one per product, MP4 or WebM, under 50 MB. On iPhone, set *Settings → Camera → Formats* to **Most Compatible** so videos play on Android and Windows too.
- **Blog:** write articles with a cover photo.
- **Shop info:** phone numbers, WhatsApp, address, social links, announcement bar, homepage text, brands, categories and FAQ.

Every save is a commit to this repository, so GitHub keeps a full history and any mistake can be undone from the commit list. The live site updates about a minute after a save.

## Limits to know

- GitHub refuses single files over 100 MB; the admin page stops videos at 50 MB.
- Keep the whole repository under about 1 GB (GitHub's recommended size). Photos are small after resizing; videos are what fill it, so keep them short.
- GitHub Pages only hosts a **private** repository on a paid plan (GitHub Pro, Team or Enterprise). On a free account, make the repository public in **Settings → General → Danger Zone → Change visibility**. A public repository is fine here: the product list, photos and videos are on the website anyway. Never put the access key in a file here.
- The access key only works on this repository. If a phone with the key saved is lost, delete the key at <https://github.com/settings/personal-access-tokens> and make a new one.

## Orders and forms

There is no payment system. The cart, repair booking and contact form open WhatsApp with the message filled in, to the number set in *Shop info*. The email sign-up box is not connected to anything yet.
