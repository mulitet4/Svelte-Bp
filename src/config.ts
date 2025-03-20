import type { Provider } from '@supabase/supabase-js';

export const WebsiteName: string = 'Template';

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

/**
 * List of Stripe Product IDs to display in the billing settings page.
 * If set to `null`, all active products will be displayed.
 */
export const stripeProductIds: null | string[] = null;

// 1 Rupee to X credit conversion rate
export const conversionRate = 2;
