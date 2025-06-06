import type { Provider } from '@supabase/supabase-js';

export const WebsiteName: string = 'Explainr';

// Logo URL for razorpay
export const LogoURL: string = 'https://example.com/your_logo';

/* You'll need to configure your providers in
your Supabase project settings `/supabase/config.toml` */
export const oAuthProviders: Provider[] = [
	'google',
	// 'twitter',
	// 'apple', // Consts $99/year to use Apple OAuth
	// 'facebook',
	// 'github',
];

export const creditPackages = [
	{
		popular: false,
		id: 'small',
		name: 'Small Pack',
		credits: 120,
		price: 50,
		description: 'Get started with our basic credit pack',
	},
	{
		popular: true,
		id: 'medium',
		name: 'Standard Pack',
		credits: 550,
		price: 250,
		description: 'Most popular option with great value',
	},
	{
		popular: false,
		id: 'large',
		name: 'Large Pack',
		credits: 1300,
		price: 600,
		description: 'Best value for power users',
	},
];

export const allowed_pdf_sources = [
	'drive.google.com',
	// 'docs.google.com',
	// 'dl.dropboxusercontent.com',
	// 'dropbox.com',
];
