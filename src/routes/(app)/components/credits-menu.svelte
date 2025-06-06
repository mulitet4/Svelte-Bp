<script>
	import * as DropdownMenu from '$lib/components/ui/dropdown-menu';
	import { Button } from '$lib/components/ui/button';

	const { userCredits } = $props();
</script>

<DropdownMenu.Root>
	<DropdownMenu.Trigger>
		<Button
			variant="ghost"
			class="rounded-xl bg-gradient-to-b from-primary/60 to-primary/25 p-2 transition hover:bg-gradient-to-b hover:from-primary/65 hover:to-primary/25"
		>
			<p class="text-sm text-primary-foreground/70">
				Credits: <span class="font-semibold">{userCredits}</span>
			</p>
		</Button>
	</DropdownMenu.Trigger>

	<DropdownMenu.Content
		class="rounded-xl bg-gradient-to-b from-primary/25 to-primary/0 p-2  backdrop-blur-lg transition-all hover:from-primary/30 hover:to-primary/0"
		align="end"
	>
		<a class="cursor-pointer" href="/settings/billing">
			<DropdownMenu.Item
				class="cursor-pointer data-[highlighted]:bg-transparent"
				>Manage Credits</DropdownMenu.Item
			>
		</a>
	</DropdownMenu.Content>
</DropdownMenu.Root>
