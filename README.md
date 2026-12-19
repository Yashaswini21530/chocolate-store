# 🍫 ChocoDelight – MERN Chocolate E-Commerce & Marketing Platform

Customer store + admin dashboard built with **React (Vite) + Tailwind**, **Node/Express**, **MongoDB (Mongoose)**, **JWT**, **Razorpay**, **Cloudinary**, **Nodemailer**.

## Folder structure
```
chocolate-store/
  client/                     React + Vite + Tailwind
    src/
      components/             Navbar, Footer, ProductCard, Pagination, ...
      pages/                  Home, Shop, ProductDetails, Cart, Checkout, Profile, Orders ...
      pages/admin/            Dashboard, Products, Orders, Customers, Coupons, Banners, Admins ...
      layouts/                MainLayout, AdminLayout
      context/                Auth, AdminAuth, Cart, Wishlist (Context API)
      hooks/ services/ utils/ assets/ redux/
      App.jsx  main.jsx
  server/                     Express API
    config/  controllers/  middleware/  models/  routes/  services/  utils/  uploads/
    server.js
  README.md  .gitignore
```

## 1. Requirements (Windows)
1. **Node.js 18+** – https://nodejs.org (LTS). Check: `node -v`
2. **MongoDB Community Server** – https://www.mongodb.com/try/download/community  
   Install with "Run as a service" ticked. (Or use a free MongoDB Atlas URI instead.)
3. (Optional) **MongoDB Compass** to view the data.

## 2. Install & run (step by step)
Open **two** terminals (PowerShell or CMD).

### Terminal 1 – backend
```
cd chocolate-store\server
npm install
copy .env.example .env
```
Open `server\.env` and set at least `JWT_SECRET` to any long random text. Defaults work for MongoDB on your PC.
```
npm run seed        # creates categories, 24 products, coupons, banners, admin + demo user
npm run dev         # API on http://localhost:5000
```

### Terminal 2 – frontend
```
cd chocolate-store\client
npm install
copy .env.example .env
npm run dev         # website on http://localhost:5173
```

### Logins created by the seed
| Who | URL | Email | Password |
|---|---|---|---|
| Super Admin | http://localhost:5173/admin/login | admin@chocodelight.com | Admin@12345 |
| Demo customer | http://localhost:5173/login | demo@chocodelight.com | Demo@12345 |

**Change the admin password** before going live. Create more admins with `npm run create-admin` or from *Admin → Admins*.
Demo coupons: `WELCOME10`, `FLAT100`, `LOVE20`.

## 3. Configure Razorpay (online payments)
1. Sign up at https://dashboard.razorpay.com and stay in **Test Mode**.
2. Settings → API Keys → Generate Test Key.
3. `server/.env`: `RAZORPAY_KEY_ID=rzp_test_xxx` and `RAZORPAY_KEY_SECRET=xxx`
4. `client/.env`: `VITE_RAZORPAY_KEY_ID=rzp_test_xxx` (optional; server also sends the key id)
5. Restart both servers. Test card: `4111 1111 1111 1111`, any future expiry, any CVV; or use UPI `success@razorpay`.

Security: amounts are always calculated on the server; the payment signature (HMAC-SHA256) is verified on the server before an order is marked paid. The secret never reaches the browser. If keys are missing, checkout tells the customer to use Cash on Delivery.

## 4. Configure Cloudinary (product images)
1. Create a free account at https://cloudinary.com → Dashboard.
2. Copy Cloud name, API Key, API Secret into `server/.env` (`CLOUDINARY_*`).
3. Restart the server. New uploads go to Cloudinary.

If Cloudinary is **not** configured, uploads are saved to `server/uploads` and served by the API (fine for local development; use Cloudinary in production because hosts like Render have temporary disks).

## 5. Email (optional)
Fill `SMTP_*` in `server/.env` (for Gmail: `smtp.gmail.com`, port 587, your Gmail + an **App Password**). Set `ADMIN_EMAIL` to receive low-stock alerts. Without SMTP, emails are printed in the server terminal (password reset links appear there too).

## 6. Roles & permissions
| Role | Access |
|---|---|
| Super Admin | Everything, incl. creating/managing admins |
| Product Manager | Dashboard, Products, Categories, inventory |
| Order Manager | Dashboard, Orders, Customers, refunds |
| Marketing Manager | Dashboard, Coupons, Banners, Newsletter |

Super Admin can also grant extra permissions to any admin. Permissions are enforced on the API, and the sidebar hides pages an admin cannot use.

## 7. API overview
`/api/auth` register, login, forgot/reset/change password · `/api/users` profile, addresses · `/api/products` list/filter/search/sort/paginate, details, related, admin CRUD + stock · `/api/categories` · `/api/cart` · `/api/orders` preview, create, my orders, track, cancel, admin list/status/refund · `/api/payments` create-order, verify · `/api/coupons` validate + admin CRUD · `/api/reviews` · `/api/wishlist` · `/api/admin` login, admins, customers · `/api/dashboard` · `/api/newsletter` (also contact form) · `/api/banners`

All responses use `{ success, message, data }`.

## 8. Manual test checklist
1. Browse Home → Shop (search, category, price, sort, pagination).
2. Register → add to cart → apply `WELCOME10` → checkout with **Cash on Delivery** → see order in *My Orders*.
3. Checkout with **Razorpay** test card → order becomes *confirmed/paid*.
4. Admin: change order to *processing → shipped → delivered*; customer sees the timeline update.
5. Admin: add a product with images; reduce stock below 10 → shows in Dashboard "Low stock".
6. Cancel a paid order as admin and process a refund.
7. Create a Product Manager admin and confirm it cannot open Orders.

## 9. Deployment (GitHub -> live site)
Recommended free-to-start stack: **MongoDB Atlas** (database) + **Render** (API) + **Vercel** (website) + **Cloudinary** (images) + **Brevo** (emails) + **Razorpay** (payments).

1. **GitHub:** `git init`, commit, push (the `.gitignore` already excludes `.env` and `node_modules`). Never commit `.env`.
2. **Atlas:** create a free cluster, a database user, allow network access `0.0.0.0/0`, copy the connection string into `MONGO_URI` (add `/chocodelight` before the `?`).
3. **Render (API):** New Web Service -> your repo -> Root Directory `server`, Build `npm install`, Start `npm start`. Add every variable from `server/.env.example`. Set `NODE_ENV=production`, `CLIENT_URL=https://<your-vercel-domain>`, `SERVER_URL=https://<your-render-domain>`.
4. **Vercel (website):** Import repo -> Root Directory `client` -> framework Vite. Add `VITE_API_URL=https://<your-render-domain>/api`. (`vercel.json` already handles page refreshes.)
5. **Seed once:** from your PC put the Atlas URI in `server/.env` and run `npm run seed`. Then log in as admin and change the password.
6. **Email:** the Render free plan blocks SMTP ports. Use Brevo: set `BREVO_API_KEY` and `EMAIL_FROM` (a sender verified in Brevo). SMTP is only for paid hosts or local use.
7. **Payments:** live Razorpay keys need account activation + website verification. In Razorpay -> Settings -> Webhooks add `https://<your-render-domain>/api/payments/webhook`, events `payment.captured` and `order.paid`, choose a secret and put it in `RAZORPAY_WEBHOOK_SECRET`. Then replace test keys with `rzp_live_` keys (server) and the live key id (client) and redeploy.
8. **Free Render sleeps** after inactivity: the first request can take about a minute.

## 10. Notes
- `npm run seed` **wipes** categories, products, coupons, banners and reviews before inserting demo data.
- Seed images are Unsplash links; replace them from Admin → Products. If an image fails to load a 🍫 placeholder is shown.
- State management uses React Context (the `redux/` folder only holds a note).
- Delivery charge (₹60) and free-delivery threshold (₹999) are set in `server/.env`.
