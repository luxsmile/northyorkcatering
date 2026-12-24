# North York Catering: how the site is put together

Plain HTML, JavaScript and CSS. No build step. Styling uses Tailwind (loaded from the web).

## Pages
| Page | What it is |
| --- | --- |
| `index.html` | The opening page of the web address: the Catering shop (same as `catering.html`) |
| `home.html` | Home: fast slideshow, two ways to dine, guest favourites, bespoke order form, event space, questions |
| `catering.html` | Catering shop: browse the collections, then "the full collection" |
| `takeout.html` | Signature Lunch shop (individually presented lunches) |
| `category.html` | One collection (e.g. Platters & Meze), split into sections, with a filter sidebar (Vegan, Vegetarian, Gluten-free, Dairy-free, Nut-free) |
| `product.html` | One item: serving sizes, extras (fruit cups, drinks), what's included, dietary and allergen details, serving guide |
| `build.html` | Build Your Menu: choose an occasion |
| `build-breakfast.html`, `build-lunch.html`, `build-party.html`, `build-full.html` | Separate pages where customers pick their own dishes step by step, then add the whole menu to the cart |
| `cart.html` | The cart |
| `checkout.html` | Demonstration checkout (no real payment) |
| `login.html` | Demonstration login, account and past orders |
| `locations.html` | Where we deliver, contact details, delivery area check |

## Where to change things
- **Menu, photos, prices:** `js/data.js`. Each item says how it is sold: `each(9.99)`, `bottle(2.49)`, `perPerson(6.99)`, `one(name, note, price, minimum)`, or the shared `SALAD` (individual, or bowl for 10, 15, 20) and `PASTA` (tray for 10) lists. A price of `null` shows just "$". Items with a "single" size also appear in Signature Lunch. A minimum (coffee thermos: 20) is enforced on the item page, builder and cart.
- **Photos:** `images/`. Replace a file with your own photo using the same name.
- **Header, footer, cart, login logic:** `js/app.js`
- **Menu builders (steps and which dishes appear in each):** `js/builder.js`. Edit the item lists at the top to change what customers can choose.
- **Shop page behaviour:** `js/pages.js`
- **Colours and fonts:** `js/tw.js` and `css/site.css`. The look is white pages and black ink, with green and dark orange used only as accents.
- **Dietary labels, serving sizes and "What's included":** also in `js/data.js` (`diet`, the size note, `includes`). These are best guesses and need checking before the site goes live.

## Decisions
- **Same header and footer on every page** are written once in `js/app.js`.
- **Cart, login and past orders are saved in the visitor's own browser** (not a server). They are for demonstration.
- **Checkout is simulated.** It never stores or sends card details. Real payment needs a payment provider account (for example Square or Stripe) and a small secure back end; this is a later step.
- **Sales tax:** 13% HST is shown in the cart and checkout.
- **Photos are free stock photos** (Unsplash) and are placeholders until replaced with real photos. See `CREDITS.md`.
- **Wording and layout** follow the structure of a lively catering site (slideshow, two ways to order, shop by category) with original wording, photos and colours.

- **Customers compose their own menus.** The old request form is gone. Each builder page lets guests pick dishes, sizes and quantities; the choices go into the cart with the guest count, date and notes, and the checkout pre-fills the guest count and date.

- **Cache stamp:** every page loads its scripts and styles with a version tag (for example `js/app.js?v=20261118b`). When the code changes, change that tag on every page so visitors get the newest version at once instead of an old saved copy.

- **The web address opens on Catering** (owner request, 25 Nov 2026). Keep `index.html` and `catering.html` identical.
- **Menu replaced 25 Nov 2026** with the owner's list and prices. Pasta tray price is waiting for confirmation.
- **Bank account details** are never put on the site or in these files.
- **Delivery fee** (owner, 25 Nov 2026): replaced 23 Dec 2026: flat $35, free when food is $650 or more before HST; North York and Toronto; delivery minimum $150 (Dec 23); pickup free. HST is charged on food plus delivery. Rates are at the top of `js/app.js`.
- **Order rules** (owner, 25 Nov 2026): delivery minimum $150 on food (none for pickup); 48 hours notice (date and time window at checkout; changed 24 Dec 2026). No cancellation within 4 days. No opening hours shown; cancellation free 4 or more days before, 30% within 4 days; 13% HST added to prices. Settings and wording are at the top of `js/app.js`; the same wording is repeated in the questions on `home.html`.
- **Photos** (owner, 29 Nov 2026): no photo may appear on two menu items; an item without its own photo shows none.
- **Headers** (owner, 29 Nov 2026): every page uses the small header strip; no large banners or numbered steps.
- **30 Nov 2026:** owner added a Chicken & Avocado Wrap ($13.99, same as the other wraps). The Chicken & Avocado Sandwich has no photo until the owner supplies one.
- **30 Nov 2026 (later):** owner chose a stock photo for the Chicken & Avocado Sandwich again, until their own photo is ready.
- **30 Nov 2026 (hot food):** owner asked for Italian, French and Mediterranean hot dishes. Nine tray dishes added with prices left as "$" until the owner confirms which dishes they serve and the prices.
- **30 Nov 2026 (hot food, later):** owner removed risotto, eggplant parmigiana, beef bourguignon, ratatouille, souvlaki and moussaka; kept chicken parmigiana, quiche (new photo) and falafel.
- **30 Nov 2026 (drinks):** all drinks, hot drinks and basil lemonade included, now show on Signature Lunch as well as Catering (owner thought they had disappeared).
- **Hot food** (owner, 30 Nov 2026): pizza, wings and burgers with fries are main dishes and are listed first. Burgers had been dropped by the 25 Nov menu update and were restored; price still to be given. Do not drop an existing dish just because a new menu list leaves it out: ask first.
- **Online payment (23 Dec 2026, being set up):** `worker/pay.js` runs on Cloudflare Workers and opens a Square payment page. It uses a separate free Square account named North York Catering (not Piazza Manna). Prices come from `prices.json`; **run `python tools/make_prices.py` after any menu or price change**. The secret Square key lives only in Cloudflare.
- Checkout payment step (23 Dec 2026): in js/pages.js, hidden from customers (PAY_ON = false). checkout.html?pay=test turns it on in one browser, ?pay=off turns it off; thanks.html is where Square sends the customer back and it empties the cart. To go live: set PAY_ON = true and Cloudflare SQUARE_ENV = production with the live location ID and token.
