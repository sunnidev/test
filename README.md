# AmSha — Bags Collection

A responsive, dependency-free storefront preview built with HTML, CSS, and vanilla JavaScript. Open `index.html` in a browser or serve this folder with any static web server. The supplied AmSha logo is in `assets/amsha-logo.jpeg`; product photos and web fonts are loaded from Unsplash and Google Fonts.

## What works in this preview

- Browse eight editable sample products in PKR; filter by category, search, and sort.
- Add/remove items, change quantities within sample stock, and save a wishlist.
- Apply the illustrative `WELCOME10` coupon for 10% off; a sample Rs. 350 delivery charge is waived at Rs. 10,000.
- Complete a validated checkout form and look up its demo order reference in the same browser.
- Cart, wishlist, coupon, and demo orders persist in browser local storage.
- Responsive navigation, product structured data, and informational pages are included.

## Important launch limitations

This is a front-end preview, **not a live or production-ready e-commerce system**. It has no server, database, secure customer authentication, real inventory reservation, admin authorization, order transmission, carrier integration, or payment processing. Local storage can be edited by a customer and must never be treated as authoritative. The checkout records a clearly labeled local demo order only; it does not transmit an order, charge a customer, book delivery, or confirm payment.

Before launch:

1. Select and deploy a backend and database; move products, stock, carts, customers, coupons, and orders to server-managed records with server-side validation and inventory transactions.
2. Add secure customer and staff authentication, role-based admin authorization, CSRF/session protections, rate limits, and privacy-conscious logging. Never store passwords or payment credentials in browser storage.
3. Configure Pakistan delivery coverage, carrier rates and tracking, final dispatch/returns policies, business contact details, and production product photography.
4. COD can be enabled only after a real order API and fulfillment workflow are connected. Bank transfer, Easypaisa, JazzCash, and card payments are intentionally marked **not connected**. Integrate the relevant merchant/provider services and verify signed server-side callbacks or settlement before marking any payment successful. Never rely on a browser redirect as proof of payment.
5. Connect newsletter consent and delivery to an email service, add verified customer reviews, and configure analytics only with suitable privacy controls and consent.
6. Replace preview policy language with final terms, privacy, shipping, and returns policies reviewed for the business and applicable Pakistani requirements. Confirm PKR pricing, tax treatment, discount rules, and delivery fees.

The sample prices, stock numbers, coupon, delivery fee, and products are illustrative and can be edited in `app.js`. Social links, support contact, and delivery settings should be replaced with AmSha's live details.
