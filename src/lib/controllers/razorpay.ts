import type Razorpay from 'razorpay';
import { createHmac } from 'crypto';
import { PRIVATE_RAZORPAY_SECRET } from '$env/static/private';

export async function createOrder(
	razorpay: Razorpay,
	amount: number,
	currency: string,
	notes = {},
) {
	try {
		const options = {
			amount: amount * 100,
			currency,
			receipt: `receipt_${Date.now()}`,
			notes,
		};
		const order = await razorpay.orders.create(options);
		return { success: true, order };
	} catch (error) {
		console.error('Error creating order: ', error);
		return { success: false, error: error };
	}
}

export async function verifyPaymentSignature(
	order_id: string,
	rzp_payment_id: string,
	signature: string,
) {
	try {
		const generated_signature = createHmac('sha256', PRIVATE_RAZORPAY_SECRET)
			.update(order_id + '|' + rzp_payment_id)
			.digest('hex');
		return generated_signature === signature;
	} catch (error) {
		console.log('Error verifying signature: ', error);
		return false;
	}
}
