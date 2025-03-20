import { error, redirect } from '@sveltejs/kit';
import type { PageServerLoad } from '../$types';
import { getUserCredits } from '$lib/credits/server-helpers';
import { PRIVATE_RAZORPAY_KEY_ID } from '$env/static/private';

export const load: PageServerLoad = async ({
	params,
	url,
	locals: { safeGetSession, supabaseServiceRole, stripe },
}) => {
	const { session, user } = await safeGetSession();
	if (!session || !user) {
		const search = new URLSearchParams(url.search);
		search.set('next', url.pathname);
		return redirect(303, `/register?${search.toString()}`);
	}

	const userCredits = await getUserCredits(supabaseServiceRole, user.id);

	const creditPackages = [
		{
			id: 'small',
			name: 'Small Pack',
			credits: 100,
			price: 499,
			description: 'Get started with our basic credit pack',
		},
		{
			id: 'medium',
			name: 'Standard Pack',
			credits: 500,
			price: 1999,
			description: 'Most popular option with great value',
		},
		{
			id: 'large',
			name: 'Large Pack',
			credits: 1200,
			price: 3999,
			description: 'Best value for power users',
		},
	];

	return {
		creditPackages,
		userCredits,
		PRIVATE_RAZORPAY_KEY_ID,
		email: user.email,
		phone: user.phone,
		user_id: user.id,
	};
};

// TODO implement this
// export const actions = {
// 	createOrder: async (event) => {
// 		try {
// 			const response = await fetch('/api/rzp/create-order', {
// 				method: 'POST',
// 				body: JSON.stringify({
// 					amount: creditPackages[selectedIndex].price,
// 					credits: creditPackages[selectedIndex].credits,
// 					packageId: creditPackages[selectedIndex].id,
// 				}),
// 			});
// 			const data = await response.json();
// 			return data.order.id;
// 		} catch (error) {
// 			console.log('Error: ', error);
// 			toast.error("Couldn't create order, please try again.");
// 			return null;
// 		}
// 	},
// 	verifyPayment: async (event) => {
// 		try {
// 			const response = await fetch('/api/credits/verify-payment', {
// 				method: 'POST',
// 				body: JSON.stringify({ ...razorpay_response }),
// 			});

// 			const data = await response.json();

// 			if (response.ok) {
// 				toast('Success', {
// 					description: `Added ${data.creditsAdded} credits to your account`,
// 				});

// 				// Refresh credits
// 				userCreditBalance = data.newBalance;
// 			} else {
// 				toast('Error', {
// 					description: data.message || 'Failed to verify payment',
// 				});
// 			}
// 		} catch (error) {
// 			toast('Error', {
// 				description: 'Something went wrong. Please try again.',
// 			});
// 		} finally {
// 			loading = false;
// 		}
// 	}
// };
