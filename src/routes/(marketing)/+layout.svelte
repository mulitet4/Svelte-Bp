<script>
	import { onNavigate } from '$app/navigation';
	import Button from '$lib/components/ui/button/button.svelte';
	import '../../app.css';
	import { WebsiteName } from '../../config';
	import HomeButton from './components/HomeButton.svelte';
	import DashboardLoginButton from './components/DashboardLoginButton.svelte';

	const menuItems = {
		'/': 'Home',
		'/#features': 'Features',
		'/#pricing': 'Pricing',
		'/contact': 'Contact',
	};

	/** @type {{data: any, children?: import('svelte').Snippet}} */
	let { data, children } = $props();
</script>

<header class="fixed top-0 z-50 w-full bg-card bg-transparent py-4">
	<div
		class="container grid grid-cols-2 flex-nowrap items-center justify-between sm:grid-cols-[auto,auto,auto]"
	>
		<HomeButton />
		<nav class="hidden sm:block">
			<ul
				class="hidden flex-wrap rounded-2xl border border-foreground/30 bg-foreground/5 text-lg font-bold backdrop-blur-xl sm:flex"
			>
				{#each Object.entries(menuItems) as [href, text]}
					<li class="md:p-1">
						<Button
							{href}
							class="rounded-xl bg-transparent text-sm text-foreground shadow-none hover:bg-foreground/10"
						>
							{text}
						</Button>
					</li>
				{/each}
			</ul>
		</nav>
		<div class="justify-self-end sm:flex sm:gap-4">
			{#if data.user}
				<DashboardLoginButton href="/dashboard">Dashboard</DashboardLoginButton>
			{:else}
				<DashboardLoginButton href="/login"
					>Get Started Now</DashboardLoginButton
				>
			{/if}
		</div>
	</div>
</header>

<main class="">
	{#if children}
		{@render children()}
	{/if}
</main>

<!-- Spacer grows so the footer can be at bottom on short pages -->
<div class="flex-grow"></div>

<footer class="bg-card py-6">
	<p class="max-w-prose place-self-center text-center text-sm leading-6">
		&copy; {new Date().getFullYear()}
		{WebsiteName} created by <Button
			variant="link"
			href="https://aaryan-dongre.vercel.app/"
			target="_blank"
			class="h-auto p-0 text-primary underline hover:no-underline"
			>Aaryan Dongre</Button
		>
	</p>
</footer>

<style>
	:root {
		scroll-behavior: smooth;
	}
</style>
