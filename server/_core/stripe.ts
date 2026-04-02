import Stripe from 'stripe';

const stripeSecretKey = process.env.STRIPE_SECRET_KEY;

export const stripe = stripeSecretKey
    ? new Stripe(stripeSecretKey, {
        apiVersion: '2024-06-20' as any,
    })
    : null;

export async function createCheckoutSession({
    userId,
    userEmail,
    appointmentId,
    appointmentType,
    amount,
}: {
    userId: number;
    userEmail: string;
    appointmentId: number;
    appointmentType: string;
    amount: number;
}) {
    if (!stripe) {
        console.warn('[Stripe] STRIPE_SECRET_KEY not set. Simulate successful redirect.');
        return { url: `${process.env.FRONTEND_URL}/scheduling/success?appointmentId=${appointmentId}` };
    }

    const session = await stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        customer_email: userEmail,
        line_items: [
            {
                price_data: {
                    currency: 'brl',
                    product_data: {
                        name: `Consulta Capilar - ${appointmentType}`,
                        description: 'Pagamento de consulta especializada CapilCare',
                    },
                    unit_amount: amount, // in cents
                },
                quantity: 1,
            },
        ],
        mode: 'payment',
        success_url: `${process.env.FRONTEND_URL}/scheduling/success?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${process.env.FRONTEND_URL}/scheduling?cancelled=true`,
        metadata: {
            userId: userId.toString(),
            appointmentId: appointmentId.toString(),
        },
    });

    return { url: session.url, sessionId: session.id };
}
