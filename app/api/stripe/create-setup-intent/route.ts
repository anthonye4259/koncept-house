// Setup Intent API Route - For saving payment methods
import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
    apiVersion: '2024-11-20.acacia',
});

export async function POST(request: NextRequest) {
    try {
        const { customerId, email } = await request.json();

        // Create or retrieve customer
        let customer = customerId;
        if (!customer && email) {
            const newCustomer = await stripe.customers.create({ email });
            customer = newCustomer.id;
        }

        // Create setup intent for saving payment method
        const setupIntent = await stripe.setupIntents.create({
            customer,
            payment_method_types: ['card'],
            usage: 'off_session',
        });

        return NextResponse.json({
            success: true,
            clientSecret: setupIntent.client_secret,
            customerId: customer,
        });
    } catch (error: any) {
        console.error('Setup intent error:', error);
        return NextResponse.json(
            { success: false, error: error.message },
            { status: 400 }
        );
    }
}
