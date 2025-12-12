// Stripe configuration for client-side
import { loadStripe } from '@stripe/stripe-js';

const stripePublishableKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;

if (!stripePublishableKey) {
    console.warn('⚠️ Stripe publishable key not found. Payment features will not work.');
}

export const stripePromise = stripePublishableKey ? loadStripe(stripePublishableKey) : null;
