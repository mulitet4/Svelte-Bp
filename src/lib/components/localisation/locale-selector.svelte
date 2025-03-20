<!-- src/lib/components/LocaleSelector.svelte -->
<script>
	import { locale, availableLocales } from '$lib/stores/localisation';

	function handleLocaleChange(event) {
		locale.set(event.target.value);
		// Optionally save to localStorage
		if (typeof window !== 'undefined') {
			localStorage.setItem('preferredLocale', event.target.value);
		}
	}
</script>

<div class="locale-selector">
	<label for="locale-select">Format:</label>
	<select id="locale-select" value={$locale} on:change={handleLocaleChange}>
		{#each availableLocales as localeOption}
			<option value={localeOption.code}>
				{localeOption.name}
			</option>
		{/each}
	</select>
</div>

<style>
	.locale-selector {
		margin: 1rem 0;
	}

	select {
		padding: 0.5rem;
		border-radius: 4px;
		border: 1px solid #ccc;
	}
</style>
