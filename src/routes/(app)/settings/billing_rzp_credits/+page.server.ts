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

	const ccurl = `https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/inr.json`;
	const response = await fetch(ccurl);
	const data = await response.json();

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
		conversionRates: data.inr,
	};
};

// TODO implement this
// export const actions = {
// 	convertCurrency: async (request) => {
// 		const currencyConverter = new Currency({
// 			from: 'INR',
// 			to: 'USD',
// 			amount: 100,
// 		});
// 		return currencyConverter.convert().then((response) => {
// 			console.log(response);
// 		});
// 	},
// };
