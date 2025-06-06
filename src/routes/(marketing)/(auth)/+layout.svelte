<script>
	/** @type {{children?: import('svelte').Snippet}} */
	let { children } = $props();
</script>

<div class="mx-auto flex max-w-screen-lg flex-col items-center">
	<div>
		{@render children?.()}
	</div>
</div>
