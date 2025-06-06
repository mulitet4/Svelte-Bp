import { error, redirect } from '@sveltejs/kit';
import type { PageServerLoad } from '../$types';
import { getUserCredits } from '$lib/controllers/credits';
import { PRIVATE_RAZORPAY_KEY_ID } from '$env/static/private';
import { creditPackages } from '../../../../config';

const currencies = [
	'USD',
	'EUR',
	'JPY',
	'GBP',
	'AUD',
	'CAD',
	'CHF',
	'CNY',
	'HKD',
	'SGD',
	'NZD',
	'SEK',
	'NOK',
	'DKK',
	'INR',
	'KRW',
	'ZAR',
	'BRL',
	'MXN',
	'RUB',
	'TRY',
	'AED',
	'SAR',
];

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
	let conversionRates = data.inr;
	conversionRates = Object.fromEntries(
		Object.entries(conversionRates).filter(([key]) =>
			currencies.includes(key.toUpperCase()),
		),
	);

	return {
		creditPackages,
		userCredits,
		PRIVATE_RAZORPAY_KEY_ID,
		email: user.email,
		phone: user.phone,
		user_id: user.id,
		conversionRates,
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
