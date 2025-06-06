<script lang="ts">
	import { creditPackages, WebsiteName } from './../../config';
	import background from '$lib/assets/background.png';
	import screenshot from '$lib/assets/screenshot.png';
	import gdrive from '$lib/assets/gdrive.png';
	import Button from '$lib/components/ui/button/button.svelte';
	import { onMount } from 'svelte';

	// Import icons using unplugin-icons
	import MdiTextBoxEdit from '~icons/mdi/text-box-edit';
	import MdiChatBubble from '~icons/mdi/chat-bubble';
	import MdiFolderGoogleDrive from '~icons/mdi/folder-google-drive';
	import MdiWand from '~icons/mdi/wand';
	import MdiTag from '~icons/mdi/tag';
	import { image } from 'd3';

	// Feature categories state
	let activeFeature: keyof typeof features = 'analyze';
	const features = {
		analyze: {
			title: 'Create Learning Roadmaps',
			description:
				'Generate a learning roadmap to help you understand daunting research papers in a thorough manner.',
			icon: MdiChatBubble,
			image: screenshot,
		},
		chat: {
			title: 'Write Papers (Coming Soon!)',
			description: 'Use our assistant to help write out research papers!',
			icon: MdiTextBoxEdit,
			image: screenshot,
		},
		gdrive: {
			title: 'Google Drive Links',
			description:
				'Use publicly available Google Drive links to access your research papers, no need to reupload them!',
			icon: MdiFolderGoogleDrive,
			image: gdrive,
		},
	};
</script>

<svelte:head>
	<title>{WebsiteName}</title>
</svelte:head>

<div class="flex w-full flex-col">
	<div
		class="flex h-[60vh] w-full items-center justify-center rounded-b-3xl md:h-[90vh] md:rounded-b-[5rem]"
		style="background-image: url({background}); background-size: fit; background-position: center;"
	>
		<div
			class="flex flex-col items-center space-y-6 px-12 md:max-w-xl md:space-y-10"
		>
			<h1 class="text-center text-3xl md:text-5xl">
				AI <i>Research Paper</i> Assistant for you
			</h1>
			<h2 class="text-center text-sm md:px-16">
				Generate a learning roadmap to help you understand daunting research
				papers in a thorough manner.
			</h2>
			<Button
				href="/login"
				class="w-fit bg-foreground text-background ring-4 ring-foreground/40 hover:bg-foreground/85 md:w-fit"
				>Get Started Now!</Button
			>
			<div class="hidden md:block md:h-48"></div>
		</div>
	</div>

	<div
		class="absolute left-1/2 hidden -translate-x-1/2 transform md:block"
		style="bottom: -60px;"
	>
		<img
			class="mx-auto w-full max-w-6xl rounded-lg shadow-xl ring-4 ring-primary"
			src={screenshot}
			alt="Dashboard"
			style="max-height: 50vh;"
		/>
	</div>

	<!-- Spacer div to maintain layout flow -->
	<div id="features" class="hidden h-32 w-full md:block"></div>

	<!-- Features Section -->
	<div
		class="relative mx-auto mt-10 w-full max-w-7xl px-4 py-8 md:mt-20 md:py-16"
	>
		<!-- Circular purple glow -->
		<div
			class="absolute left-1/2 top-1/2 size-3/4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary opacity-20 blur-3xl"
		></div>
		<div class="absolute top-12 z-10 size-12 bg-primary blur-3xl"></div>
		<h2
			class="z-10 mb-8 flex items-center justify-center text-2xl font-bold md:mb-12 md:space-x-4 md:text-4xl"
		>
			<MdiWand />
			<p>Our Features</p>
		</h2>
		<div
			class="z-10 flex flex-row items-center justify-center space-x-4 md:m-auto md:flex-row md:space-y-0"
		>
			{#each Object.entries(features) as [key, { title, description, icon }]}
				<Button
					class="z-10 w-full rounded-full border border-foreground/30 hover:bg-foreground hover:text-background md:w-fit {activeFeature ==
					key
						? 'bg-foreground text-background'
						: 'bg-transparent'}"
					onclick={() => (activeFeature = key as keyof typeof features)}
				>
					<svelte:component this={icon} class="mr-2 h-5 w-5" />
					<span class="hidden md:block">{title}</span>
				</Button>
			{/each}
		</div>
		<div
			class="mt-5 flex flex-col items-center justify-center space-y-6 md:space-y-12"
		>
			<p class="z-10 max-w-lg text-center text-sm md:text-base">
				{features[activeFeature].description}
			</p>
			<img
				class="z-10 mx-auto w-full max-w-sm rounded-lg shadow-xl ring-4 ring-primary md:max-w-2xl"
				src={features[activeFeature].image}
				alt="Dashboard"
			/>
		</div>
	</div>

	<div id="pricing" class="h-16 w-full md:block"></div>

	<!-- Pricing -->
	<div
		class="flex flex-col items-center justify-center bg-primary px-8 py-12 md:py-48"
	>
		<h2
			class="flex items-center justify-center space-x-2 text-2xl font-bold md:space-x-4 md:text-4xl"
		>
			<MdiTag />
			<p>Pricing</p>
		</h2>
		<p class="mt-2 font-semibold">
			Get 20 FREE credits to test out our product when you sign up!
		</p>
		<div
			class="mt-8 flex flex-col items-center space-y-6 md:mt-12 md:flex-row md:space-x-10 md:space-y-0"
		>
			{#each Object.entries(creditPackages) as [pricingName, pricing]}
				<div
					class="w-full max-w-fit rounded-3xl bg-foreground p-4 text-background md:max-w-64"
				>
					<p class="text-left text-lg font-semibold">{pricing.name}</p>
					<p class="text-left font-bold">
						<span class="text-2xl md:text-3xl">₹{pricing.price}</span> for {pricing.credits}
						credits
					</p>
					<p class="mt-4 text-left text-sm text-muted-foreground">
						Use credits when you analyze a page, or if your chat goes above 2000
						tokens of text
					</p>
					<Button href="settings/billing" class="mt-6 w-full rounded-full"
						>Get Started</Button
					>
				</div>
			{/each}
		</div>
	</div>

	<!-- Call to Action Section -->
	<div
		class="flex flex-col items-center justify-center bg-foreground px-4 py-48 text-background"
	>
		<h2 class="mb-6 max-w-xl text-center text-2xl font-bold md:text-3xl">
			Ready to unlock the full potential of your documents?
		</h2>
		<p class="mb-8 max-w-xl text-sm text-muted md:text-base">
			Join us today for your pdf analysis needs.
		</p>
		<Button
			href="/login"
			class="w-fit bg-primary text-foreground ring-4 ring-primary/40 hover:bg-primary/85 md:w-fit"
			>Get Started Now!</Button
		>
	</div>
</div>
