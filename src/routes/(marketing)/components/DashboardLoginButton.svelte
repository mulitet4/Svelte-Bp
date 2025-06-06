<script>
	import Button from '$lib/components/ui/button/button.svelte';
	const props = $props();
</script>

<Button
	class="rounded-2xl border border-foreground/30 bg-white/10 p-3 text-foreground backdrop-blur-xl hover:bg-white/15 md:p-5"
	{...props}
>
	{@render props.children()}
</Button>
