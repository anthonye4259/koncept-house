// Create Payment Intent API Route
import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
    apiVersion: '2024-11-20.acacia',
});

export async function POST(request: NextRequest) {
    try {
        const { amount, customerId, paymentMethodId, saveCard } = await request.json();

        // Create or retrieve customer
        let customer = customerId;
        if (!customer) {
            const newCustomer = await stripe.customers.create();
            customer = newCustomer.id;
        }

        // Create payment intent
        const paymentIntentParams: Stripe.PaymentIntentCreateParams = {
            amount: Math.round(amount * 100), // Convert to cents
            currency: 'usd',
            customer,
            payment_method: paymentMethodId,
            confirm: true,
            automatic_payment_methods: {
                enabled: true,
                allow_redirects: 'never',
            },
            metadata: {
                type: 'rent_payment',
            },
        };

        // If saving card for future use
        if (saveCard) {
            paymentIntentParams.setup_future_usage = 'off_session';
        }

        const paymentIntent = await stripe.paymentIntents.create(paymentIntentParams);

        return NextResponse.json({
            success: true,
            paymentIntentId: paymentIntent.id,
            status: paymentIntent.status,
            customerId: customer,
        });
    } catch (error: any) {
        console.error('Payment error:', error);
        return NextResponse.json(
            { success: false, error: error.message },
            { status: 400 }
        );
    }
}
