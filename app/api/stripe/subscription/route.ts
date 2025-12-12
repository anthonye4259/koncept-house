// AutoPay Subscription API Route
import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
    apiVersion: '2024-11-20.acacia',
});

// POST - Create or update AutoPay subscription
export async function POST(request: NextRequest) {
    try {
        const { customerId, paymentMethodId, amount, dayOfMonth } = await request.json();

        if (!customerId || !paymentMethodId) {
            return NextResponse.json(
                { success: false, error: 'Customer and payment method required' },
                { status: 400 }
            );
        }

        // Set the default payment method on the customer
        await stripe.customers.update(customerId, {
            invoice_settings: {
                default_payment_method: paymentMethodId,
            },
        });

        // Create or get a product for rent payments
        let product;
        const products = await stripe.products.list({ limit: 1 });
        const existingProduct = products.data.find(p => p.name === 'Monthly Rent');

        if (existingProduct) {
            product = existingProduct;
        } else {
            product = await stripe.products.create({
                name: 'Monthly Rent',
                description: 'Koncept House monthly rent payment',
            });
        }

        // Create a price for this amount
        const price = await stripe.prices.create({
            product: product.id,
            unit_amount: Math.round(amount * 100),
            currency: 'usd',
            recurring: {
                interval: 'month',
            },
        });

        // Calculate billing cycle anchor based on day of month
        const now = new Date();
        let anchorDate = new Date(now.getFullYear(), now.getMonth(), dayOfMonth || 1);
        if (anchorDate <= now) {
            anchorDate = new Date(now.getFullYear(), now.getMonth() + 1, dayOfMonth || 1);
        }

        // Create subscription
        const subscription = await stripe.subscriptions.create({
            customer: customerId,
            items: [{ price: price.id }],
            billing_cycle_anchor: Math.floor(anchorDate.getTime() / 1000),
            proration_behavior: 'none',
            payment_behavior: 'default_incomplete',
            payment_settings: {
                payment_method_types: ['card'],
                save_default_payment_method: 'on_subscription',
            },
            expand: ['latest_invoice.payment_intent'],
        });

        return NextResponse.json({
            success: true,
            subscriptionId: subscription.id,
            status: subscription.status,
            nextPaymentDate: new Date(anchorDate).toISOString(),
        });
    } catch (error: any) {
        console.error('Subscription error:', error);
        return NextResponse.json(
            { success: false, error: error.message },
            { status: 400 }
        );
    }
}

// DELETE - Cancel AutoPay subscription
export async function DELETE(request: NextRequest) {
    try {
        const { subscriptionId } = await request.json();

        const subscription = await stripe.subscriptions.cancel(subscriptionId);

        return NextResponse.json({
            success: true,
            status: subscription.status,
        });
    } catch (error: any) {
        console.error('Cancel subscription error:', error);
        return NextResponse.json(
            { success: false, error: error.message },
            { status: 400 }
        );
    }
}

// GET - Get subscription status
export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const customerId = searchParams.get('customerId');

        if (!customerId) {
            return NextResponse.json({ success: true, subscription: null });
        }

        const subscriptions = await stripe.subscriptions.list({
            customer: customerId,
            status: 'active',
            limit: 1,
        });

        if (subscriptions.data.length === 0) {
            return NextResponse.json({ success: true, subscription: null });
        }

        const sub = subscriptions.data[0];

        return NextResponse.json({
            success: true,
            subscription: {
                id: sub.id,
                status: sub.status,
                currentPeriodEnd: new Date(sub.current_period_end * 1000).toISOString(),
                amount: sub.items.data[0]?.price?.unit_amount ? sub.items.data[0].price.unit_amount / 100 : 0,
            },
        });
    } catch (error: any) {
        console.error('Get subscription error:', error);
        return NextResponse.json(
            { success: false, error: error.message },
            { status: 400 }
        );
    }
}
