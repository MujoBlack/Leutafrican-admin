import Stripe from "stripe";

/** Returns null while no Stripe key is configured. */
export const getStripe = () =>
  process.env.STRIPE_SECRET_KEY
    ? new Stripe(process.env.STRIPE_SECRET_KEY)
    : null;
