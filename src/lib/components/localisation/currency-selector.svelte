<!-- src/lib/components/CurrencySelector.svelte -->
<script>
	import { currency, availableCurrencies } from '$lib/stores/localisation';

	function handleCurrencyChange(event) {
		currency.set(event.target.value);
		// Optionally save to localStorage
		if (typeof window !== 'undefined') {
			localStorage.setItem('preferredCurrency', event.target.value);
		}
	}
</script>

<div class="currency-selector">
	<label for="currency-select">Currency:</label>
	<select
		id="currency-select"
		value={$currency}
		on:change={handleCurrencyChange}
	>
		{#each availableCurrencies as currencyOption}
			<option value={currencyOption.code}>
				{currencyOption.name} ({currencyOption.code})
			</option>
		{/each}
	</select>
</div>

<style>
	.currency-selector {
		margin: 1rem 0;
	}

	select {
		padding: 0.5rem;
		border-radius: 4px;
		border: 1px solid #ccc;
	}
</style>
