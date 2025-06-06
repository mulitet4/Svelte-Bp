import { redirect } from '@sveltejs/kit';
import type { LayoutServerLoad } from './$types';
import { getUserCredits } from '$lib/controllers/credits';

export const load: LayoutServerLoad = async ({
	depends,
	locals: { safeGetSession, supabaseServiceRole },
}) => {
	depends('app:credits');
	const { session, user } = await safeGetSession();
	if (!session || !user) {
		redirect(303, '/login');
	}
	const userCredits = await getUserCredits(supabaseServiceRole, user.id);
	return { userCredits };
};
