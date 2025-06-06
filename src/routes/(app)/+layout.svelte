<script lang="ts">
	import Home from '~icons/lucide/home';
	import PanelLeft from '~icons/lucide/panel-left';
	import Settings from '~icons/lucide/settings';
	import LucideLogOut from '~icons/lucide/log-out';
	import LucideCoins from '~icons/lucide/coins';
	import Logo from '$lib/components/Logo.svelte';
	import { Button } from '$lib/components/ui/button';
	import * as Sheet from '$lib/components/ui/sheet';
	import NavLink from './components/nav-link.svelte';
	import { WebsiteName } from '../../config';
	import {
		DropdownMenu,
		DropdownMenuTrigger,
		DropdownMenuContent,
	} from '$lib/components/ui/dropdown-menu';

	let { data, children } = $props();
</script>

<div class="flex min-h-screen w-full flex-col bg-background">
	<aside
		class={`fixed inset-y-0 left-0 hidden w-[250px] border-r border-foreground/35 bg-background py-4 sm:flex`}
	>
		<nav class="flex w-full flex-col space-y-1 px-2">
			<DropdownMenu>
				<DropdownMenuTrigger
					class="flex w-full flex-row items-center gap-2 rounded-md px-2 py-[.4rem] text-muted-foreground transition-all hover:bg-foreground/10 hover:text-accent-foreground"
				>
					<div
						class="flex size-8 items-center justify-center rounded-md bg-gradient-to-b from-primary/50 to-primary/15 p-1 font-semibold text-foreground"
					>
						<span>
							{data.user?.email?.charAt(0).toUpperCase()}
						</span>
					</div>
					<span class="text-base">{data.user?.email?.split('@')[0]}</span>
				</DropdownMenuTrigger>
				<DropdownMenuContent
					side="bottom"
					sideOffset={-5}
					class="mt-2 w-[230px] border-foreground/35 p-2"
				>
					<a
						class="flex cursor-pointer flex-row items-center space-x-2 rounded-sm px-2 py-[.4rem] hover:bg-accent"
						href="/log-out"
					>
						<LucideLogOut class="mt-[2px] size-4" />
						<p class="text-sm">Log out</p>
					</a></DropdownMenuContent
				>
			</DropdownMenu>

			<div class="h-4"></div>

			{#each [{ icon: Home, name: 'Dashboard', url: '/dashboard' }, { icon: Settings, name: 'Settings', url: '/settings' }, { icon: LucideCoins, name: 'Credits: ' + data.userCredits, url: '/settings/billing' }] as item}
				<NavLink
					href={item.url}
					class="flex items-center gap-2 rounded-md px-2 py-[.4rem] text-muted-foreground hover:bg-foreground/10 hover:text-accent-foreground"
					activeClass="bg-foreground/10 text-accent-foreground"
				>
					<item.icon class="size-4" />
					<span class="text-sm">{item.name}</span>
				</NavLink>
			{/each}
		</nav>
	</aside>

	<div class={`flex flex-1 flex-col sm:pl-[250px]`}>
		<header
			class="sticky top-0 z-40 flex h-14 items-center border-b border-foreground/35 bg-background/95 px-4 backdrop-blur-sm sm:hidden"
		>
			hello
			<Sheet.Root>
				<Sheet.Trigger>
					<Button variant="ghost" size="icon" class="sm:hidden">
						<PanelLeft class="h-5 w-5" />
						<span class="sr-only">Toggle Menu</span>
					</Button>
				</Sheet.Trigger>
				<Sheet.Content
					side="left"
					class="bg-transparent backdrop-blur-3xl sm:max-w-xs"
				>
					<nav class="grid gap-6 text-lg font-medium">
						<a
							href="/dashboard"
							class="group flex h-10 w-10 shrink-0 items-center justify-center gap-2 rounded-full bg-primary text-lg font-semibold text-primary-foreground md:text-base"
						>
							<Logo />
							<span class="sr-only">{WebsiteName}</span>
						</a>
						<a
							href="/dashboard"
							class="flex items-center gap-4 px-2.5 text-muted-foreground hover:text-foreground"
						>
							<Home class="h-5 w-5" />
							Dashboard
						</a>
					</nav>
				</Sheet.Content>
			</Sheet.Root>
		</header>

		<main class="flex-1">
			{@render children?.()}
		</main>
	</div>
</div>
