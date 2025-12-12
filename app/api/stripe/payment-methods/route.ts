// Payment Methods API Route - List and manage saved cards
import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
    apiVersion: '2024-11-20.acacia',
});

// GET - List saved payment methods
export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const customerId = searchParams.get('customerId');

        if (!customerId) {
            return NextResponse.json({ success: true, paymentMethods: [] });
        }

        const paymentMethods = await stripe.paymentMethods.list({
            customer: customerId,
            type: 'card',
        });

        const formattedMethods = paymentMethods.data.map((pm) => ({
            id: pm.id,
            brand: pm.card?.brand,
            last4: pm.card?.last4,
            expMonth: pm.card?.exp_month,
            expYear: pm.card?.exp_year,
        }));

        return NextResponse.json({
            success: true,
            paymentMethods: formattedMethods,
        });
    } catch (error: any) {
        console.error('Get payment methods error:', error);
        return NextResponse.json(
            { success: false, error: error.message },
            { status: 400 }
        );
    }
}

// DELETE - Remove a saved payment method
export async function DELETE(request: NextRequest) {
    try {
        const { paymentMethodId } = await request.json();

        await stripe.paymentMethods.detach(paymentMethodId);

        return NextResponse.json({ success: true });
    } catch (error: any) {
        console.error('Delete payment method error:', error);
        return NextResponse.json(
            { success: false, error: error.message },
            { status: 400 }
        );
    }
}
