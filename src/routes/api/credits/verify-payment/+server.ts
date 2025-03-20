import { json } from '@sveltejs/kit';
import { verifyPaymentSignature } from '$lib/razorpay/order-utils';
import { addCredits } from '$lib/credits/server-helpers.js';
import { convertCredits } from '$lib/credits/utils.js';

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
		const isValid = await verifyPaymentSignature(
			razorpay_order_id,
			razorpay_payment_id,
			razorpay_signature,
		);

		if (isValid === false) {
			return json(
				{ success: false, error: 'Invalid payment signature' },
				{ status: 400 },
			);
		}

		const order = await razorpay.orders.fetch(razorpay_order_id);
		let credits = 0;
		if (order.notes && order.notes.credits) {
			if (typeof order.notes.credits == 'string')
				credits = parseInt(order.notes.credits);
			else {
				credits = order.notes.credits;
			}
		} else {
			credits = convertCredits(order.amount, 'INR', 100);
		}
		const newBalance = await addCredits(supabaseServiceRole, user.id, credits);

		return json({
			order,
			creditsAdded: credits,
			newBalance,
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
