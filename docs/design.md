# Design summary

Agreed on 20 December 2026.

**Purpose.** A website where customers of Greatness IT Complex can see what is sold, ask for a price and arrange repairs. The owner edits everything in Pages CMS.

**Source of truth.** The business flyer and logo. Anything the flyer does not state is left empty or hidden: email, opening hours, prices, specifications, mission, vision, values and testimonials.

**Approaches considered**

| Approach | Trade-off |
| --- | --- |
| Use the hospitality brief as it was written | Does not match the business on the flyer |
| **Use the brief as the blueprint for Greatness IT Complex** (chosen) | Keeps the architecture; Custom Branding becomes Services, and Industries Served becomes Who We Serve |

**Look.** Layout logic from telefonika.com: announcement bar, large hero, promotional mosaic, clean product grid and a large dark footer. The identity comes from the flyer: logo navy, its blue, the orange ring around the hero photo, and the logo's scattered pixels as the one decorative device. Headings use Montserrat to match the logo.

**Constraints.** Static pages only. No backend, database or cart.

**Cart and orders.** Added at the owner's request on 20 December 2026. Checkout opens WhatsApp, and orders are kept in private storage because the repository is public: first Netlify Blobs, then from 21 December 2026 an Upstash Redis database connected in Vercel. The layout was made more compact at the same time: 15px root size, 1220px page width, filters beside the product grid.

**Motion.** Added at the owner's request. Movement either answers an action (cart bump, "Added to cart" message, card lift) or is a single quiet cue (fade up on scroll, WhatsApp ring every 6.5 seconds). All of it is off for people who ask their device for reduced motion.

**Admin page.** Added at the owner's request on 20 December 2026. `/admin` is a static page that edits the same repository files as Pages CMS through the GitHub API, with forms generated from `.pages.yml`.
