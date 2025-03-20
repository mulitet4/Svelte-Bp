<!-- src/lib/components/PriceDisplay.svelte -->
<script>
	import { onMount } from 'svelte';
	import { locale, currency, formatCurrency } from '$lib/stores/localisation';

	export let price = 0;
	export let showSelectors = false;

	import CurrencySelector from './currency-selector.svelte';
	import LocaleSelector from './locale-selector.svelte';

	// Load user preferences from localStorage on mount
	onMount(() => {
		if (typeof window !== 'undefined') {
			const savedCurrency = localStorage.getItem('preferredCurrency');
			const savedLocale = localStorage.getItem('preferredLocale');

			if (savedCurrency) {
				currency.set(savedCurrency);
			}

			if (savedLocale) {
				locale.set(savedLocale);
			}
		}
	});
</script>

<div class="price-container">
	<div class="price">{formatCurrency(price, $currency, $locale)}</div>

	{#if showSelectors}
		<div class="selectors">
			<CurrencySelector />
			<LocaleSelector />
		</div>
	{/if}
</div>

<style>
	.price-container {
		font-family: system-ui, sans-serif;
	}

	.price {
		font-size: 1.5rem;
		font-weight: bold;
		margin-bottom: 0.5rem;
	}

	.selectors {
		display: flex;
		gap: 1rem;
		flex-wrap: wrap;
	}
</style>
