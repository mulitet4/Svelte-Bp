import { json } from '@sveltejs/kit';
import { createOrder } from '$lib/razorpay/order-utils';

export async function POST({
	request,
	locals: { razorpay, safeGetSession },
}: {
	request: Request;
	locals: App.Locals;
}) {
	const { session, user } = await safeGetSession();
	if (!user || !session) {
		return json({ error: 'Unauthorized' }, { status: 401 });
	}
	try {
		const { amount, credits, packageId } = await request.json();
		console.log(credits);
		const orderResult = await createOrder(razorpay, amount, 'INR', {
			userId: user.id,
			credits,
			packageId,
		});

		if (!orderResult.success) {
			return json(
				{ success: false, error: orderResult.error },
				{ status: 400 },
			);
		}

		return json({
			success: true,
			order: orderResult.order,
			credits,
		});
	} catch (error) {
		console.error('Error creating order:', error);
		return json(
			{ success: false, error: 'Failed to create order' },
			{ status: 500 },
		);
	}
}
