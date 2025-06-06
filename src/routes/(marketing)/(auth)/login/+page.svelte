<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import * as Card from '$lib/components/ui/card';
	import type { AuthChangeEvent } from '@supabase/supabase-js';
	import { onMount } from 'svelte';
	import { WebsiteName } from '../../../../config';
	import SocialsAuth from '../components/socials-auth.svelte';
	import LoginForm from './login-form.svelte';

	interface Props {
		data: any;
	}

	let { data }: Props = $props();
	// export let form;

	let { supabase } = data;

	onMount(() => {
		supabase.auth.onAuthStateChange((event: AuthChangeEvent) => {
			// Redirect to account after sucessful login
			if (event == 'SIGNED_IN') {
				// Delay needed because order of callback not guaranteed.
				// Give the layout callback priority to update state or
				// we'll just bounch back to login when /dashboard tries to load
				setTimeout(() => {
					goto('/dashboard');
				}, 1);
			}
		});
	});
</script>

<svelte:head>
	<title>Sign in to {WebsiteName}</title>
</svelte:head>

<div class="flex min-h-[90vh] items-center justify-center">
	<Card.Root class="max-w-sm border-foreground/30">
		<Card.Header>
			<Card.Title class="text-2xl">
				Passwordless Log in <span class="sr-only">to {WebsiteName}</span>
			</Card.Title>
		</Card.Header>
		<Card.Content class="flex flex-col gap-4">
			<div class="flex flex-col gap-3">
				<p class="text-sm text-muted-foreground">
					We'll send you a link to your email address. Click the link to log in
					or sign up.
				</p>
				<LoginForm data={data.form} />
				<!-- <div class="mt-4 text-center text-sm">
				Don&apos;t have an account?
				<a href="/register" class="underline">Sign up</a>.
			</div> -->
			</div>
			<!-- <SocialsAuth /> -->
		</Card.Content>
	</Card.Root>
</div>
