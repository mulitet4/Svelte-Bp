<script lang="ts">
	import Button from '$lib/components/ui/button/button.svelte';
	import * as Card from '$lib/components/ui/card';
</script>

<svelte:head>
	<title>Contact Aaryanbuilds</title>
</svelte:head>

<Card.Root class="mx-auto mt-[6rem] max-w-lg rounded-2xl border-foreground/30">
	<Card.Header>
		<Card.Title class="text-2xl">Contact Us</Card.Title>
		<Card.Description>Let us know how we can help you.</Card.Description>
	</Card.Header>
	<Card.Content>
		Write an email to: <Button
			class="h-fit bg-transparent p-0 px-1 text-base underline hover:bg-foreground hover:text-background"
			>aaryan@aaryanbuilds.com</Button
		>
		<br />
		Dm me on Twitter:
		<a
			referrerpolicy="no-referrer"
			target="_blank"
			class="text-base underline"
			href="https://twitter.com/mulitet4">Aaryan Dongre</a
		>
	</Card.Content>
</Card.Root>
