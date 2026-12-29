# Leutafrican-admin

Dashboard to manage products, collections, orders and customers for LeutAfrican.

## Try it with sample data

Needs [Node.js](https://nodejs.org) 20.9 or newer. No accounts or keys.

```
npm install
npm run dev:demo
```

Open http://localhost:3000. Changes last until you stop the server.

## Run it for real

1. Copy `.env.example` to `.env` and fill in the Clerk, MongoDB, Cloudinary and Stripe values.
2. In Clerk, restrict who can sign up. Everyone with an account can manage the shop.
3. `npm run dev`, or `npm run build` and `npm start`.
