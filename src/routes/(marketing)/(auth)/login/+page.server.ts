export const ssr = false;

import { fail, redirect, type Actions } from '@sveltejs/kit';

import type { Provider } from '@supabase/supabase-js';
import { setError, superValidate } from 'sveltekit-superforms';
import { zod } from 'sveltekit-superforms/adapters';
import type { PageServerLoad } from './$types.js';
import { formSchema } from './schema';

export const load: PageServerLoad = async () => {
	return {
		form: await superValidate(zod(formSchema)),
	};
};

export const actions: Actions = {
	default: async (event) => {
		const provider = event.url.searchParams.get('provider') as Provider;
		const searchParams = event.url.searchParams;
		const redirectTo = searchParams.get('redirectTo');
		searchParams.set('next', searchParams.get('next') || '/dashboard');

		// Handle OAuth providers (like Google)
		if (provider) {
			if (!redirectTo) return fail(400, { error: 'No redirect URL provided' });

			const { data, error } = await event.locals.supabase.auth.signInWithOAuth({
				provider,
				options: {
					redirectTo,
					queryParams: {
						access_type: 'offline',
						prompt: 'consent',
					},
				},
			});

			if (error) {
				console.error(error);
				return fail(400, { error: error.message });
			}

			redirect(303, data.url);
		}

		// Handle magic link authentication
		const supabase = event.locals.supabase;
		const form = await superValidate(event, zod(formSchema));

		if (!form.valid) {
			return fail(400, {
				form,
			});
		}

		const { email } = form.data;

		// Send magic link
		const { error } = await supabase.auth.signInWithOtp({
			email,
			options: {
				shouldCreateUser: true,
				emailRedirectTo: `${event.url.origin}/auth/callback?next=/dashboard`,
			},
		});

		if (error) {
			console.error(error);
			return fail(500, {
				message: 'Failed to send magic link. Please try again.',
			});
		}

		return {
			form,
			success: true,
			message: 'Check your email for the magic link!',
		};
	},
};
