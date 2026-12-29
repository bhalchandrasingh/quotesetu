# QuoteSetu — GST Quotation, Tax Invoice & UPI QR Studio

A zero-dependency, offline-ready web tool & public sales site built for Indian freelancers, agencies, solar/interior contractors, clinics, and SMEs.

## Files
- **`index.html` + `landing.css`** — Public landing & pricing page (`₹0 Free`, `₹2,499 Pro White-Label`, `₹22,000 Done-For-You Setup`) with a live scannable UPI QR hero preview, industry demo links, and FAQ.
- **`app.html` + `styles.css` + `app.js`** — Full GST Quotation, Proforma Invoice, Tax Invoice & Bill of Supply studio with live A4 PDF export, 36 Indian States/UTs auto `CGST+SGST` / `IGST`, Rupees in words, WhatsApp follow-up studio, KPI ledger, GSTR-1 CSV export, JSON backup/restore, and 1-click industry demo presets (`?preset=solar|interiors|agency|wedding|clinic`).
- **`qr.js`** — Pure JavaScript ISO/IEC 18004 QR code encoder (Byte mode, EC Level M, Versions 1–10) for real offline `upi://pay` QR codes.
- **`config.js`** — Edit this single file with your WhatsApp number, email, UPI ID, and Razorpay Payment Page links to start collecting orders & setup inquiries.

## Quick Customization (2 minutes)
Open `config.js` and fill in:
```js
window.QUOTESETU_CONFIG = {
  brandName: 'QuoteSetu',
  ownerName: 'Your Name',
  whatsappNumber: '919820012345',
  email: 'hello@yourdomain.in',
  upiId: 'yourname@okhdfcbank',
  licensePaymentUrl: 'https://rzp.io/l/your-2499-link',
  setupPaymentUrl: 'https://rzp.io/l/your-22000-link'
};
```
Commit and push to GitHub — GitHub Pages updates automatically in ~60 seconds.

## Run Locally
```bash
python3 -m http.server 8080
```
Open `http://localhost:8080` (landing page) or `http://localhost:8080/app.html` (studio).
