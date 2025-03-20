import { json } from '@sveltejs/kit';
import { verifyPaymentSignature } from '$lib/razorpay/order-utils';
import { addCredits } from '$lib/credits/server-helpers.js';

export async function POST({
	request,
	locals: { razorpay, safeGetSession, supabaseServiceRole },
}) {
	const { session, user } = await safeGetSession();
	if (!user || !session) {
		return json({ error: 'Unauthorized' }, { status: 401 });
	}
	try {
		const { razorpay_order_id, razorpay_payment_id, razorpay_signature } =
			await request.json();

		// Verify payment signature
		const isValid = verifyPaymentSignature(
			razorpay_order_id,
			razorpay_payment_id,
			razorpay_signature,
		);

		if (!isValid) {
			return json(
				{ success: false, error: 'Invalid payment signature' },
				{ status: 400 },
			);
		}

		return json({
			success: true,
			message: 'Payment verified successfully',
		});
	} catch (error) {
		console.error('Error verifying payment:', error);
		return json(
			{ success: false, error: 'Failed to verify payment' },
			{ status: 500 },
		);
	}
}
