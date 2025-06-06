/* eslint-disable @typescript-eslint/no-explicit-any */
import { json } from '@sveltejs/kit';
import { useCredits } from '$lib/controllers/credits';

export async function POST({
	request,
	locals: { razorpay, safeGetSession, supabaseServiceRole },
}) {
	const { session, user } = await safeGetSession();
	if (!user || !session) {
		return json({ error: 'Unauthorized' }, { status: 401 });
	}
	try {
		const { amount, description } = await request.json();
		if (!amount || amount <= 0) {
			return json(
				{ success: false, error: 'Invalid credit amount' },
				{ status: 400 },
			);
		}

		const newBalance = await useCredits(
			supabaseServiceRole,
			user.id,
			amount,
			description,
		);

		return json({
			success: true,
			message: `Used ${amount} credits successfully`,
			newBalance,
		});
	} catch (error: any) {
		console.error('Error using credits:', error);

		if (error.message === 'Insufficient credits') {
			return json(
				{
					success: false,
					error: 'Insufficient credits',
					code: 'INSUFFICIENT_CREDITS',
				},
				{ status: 400 },
			);
		}

		return json(
			{ success: false, error: 'Failed to use credits' },
			{ status: 500 },
		);
	}
}
