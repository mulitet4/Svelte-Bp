<!-- TODO Get currency dynamically -->
<!-- TODO Shift fetch requests to server side forms -->
<script lang="ts">
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import {
		Card,
		CardContent,
		CardDescription,
		CardFooter,
		CardHeader,
		CardTitle,
	} from '$lib/components/ui/card';
	import { toast } from 'svelte-sonner';
	import { Label } from '$lib/components/ui/label';
	import { convertCredits } from '$lib/credits/utils.js';
	import { conversionRate, LogoURL } from '../../../../config.js';
	import { userPrefersMode } from 'mode-watcher';
	import PriceDisplay from '$lib/components/localisation/price-display.svelte';

	export let data;

	let amount = 10;
	let loading = false;
	let userCreditBalance = data.userCredits;
	let creditPackages = data.creditPackages;
	let selectedIndex = 0;
	$: credits = amount * conversionRate;

	async function startPayment() {
		const order_id = await createOrder();
		if (!order_id) return;
		const options = {
			key: data.PRIVATE_RAZORPAY_KEY_ID, // Replace with your actual key
			amount: creditPackages[selectedIndex].price,
			currency: 'INR',
			name: creditPackages[selectedIndex].name,
			description: 'PURCHASE CREDITS',
			image: LogoURL,
			order_id: order_id,
			handler: verifyPayment,
			prefill: {
				email: data.email,
				contact: data.phone,
			},
			notes: {
				user_id: data.user_id,
				credits: creditPackages[selectedIndex].credits,
			},
			theme: {
				color: '#000000',
			},
		};

		let rzp = new Razorpay(options);
		rzp.on('payment.failed', function (response) {
			console.log(response.error, response);
			toast.error(
				`While completing your payment an error occurred. ${response.error.description}, ${response.error.reason}`,
			);
		});
		rzp.open();
	}

	async function createOrder() {
		try {
			const response = await fetch('/api/rzp/create-order', {
				method: 'POST',
				body: JSON.stringify({
					amount: creditPackages[selectedIndex].price,
					credits: creditPackages[selectedIndex].credits,
					packageId: creditPackages[selectedIndex].id,
				}),
			});
			const data = await response.json();
			return data.order.id;
		} catch (error) {
			console.log('Error: ', error);
			toast.error("Couldn't create order, please try again.");
			return null;
		}
	}

	async function verifyPayment(razorpay_response: {
		razorpay_payment_id: string;
		razorpay_order_id: string;
		razorpay_signature: string;
	}) {
		loading = true;
		try {
			const response = await fetch('/api/credits/verify-payment', {
				method: 'POST',
				body: JSON.stringify({ ...razorpay_response }),
			});

			const data = await response.json();

			if (response.ok) {
				toast('Success', {
					description: `Added ${data.creditsAdded} credits to your account`,
				});

				// Refresh credits
				userCreditBalance = data.newBalance;
			} else {
				toast('Error', {
					description: data.message || 'Failed to verify payment',
				});
			}
		} catch (error) {
			toast('Error', {
				description: 'Something went wrong. Please try again.',
			});
		} finally {
			loading = false;
		}
	}
</script>

<svelte:head>
	<script src="https://checkout.razorpay.com/v1/checkout.js"></script>
</svelte:head>
<h2 class="text-xl font-semibold">Billing</h2>

<Card>
	<CardHeader>
		<CardTitle>Your Credits</CardTitle>
		<CardDescription>You can use these on the dashboard.</CardDescription>
	</CardHeader>
	<CardContent>
		<div class="flex items-center justify-between">
			<div>
				<div id="current-credits">
					<span class="text-2xl font-bold">{userCreditBalance}</span>
					<span class="ml-1 text-xs opacity-60">credits left.</span>
				</div>
			</div>
		</div></CardContent
	>
</Card>

<Card>
	<CardHeader>
		<CardTitle>Buy Credits</CardTitle>
		<CardDescription>Buy and add credits to your account.</CardDescription>
	</CardHeader>
	<CardContent>
		<div class="flex w-full flex-row space-x-4">
			{#each creditPackages as creditPackage, i}
				<Card class="flex-1">
					<CardHeader>
						<CardTitle>{creditPackage.name}</CardTitle>
					</CardHeader>
					<CardContent>
						<div class="space-y-4">
							<div class="space-y-2">
								<span class="bold text-3xl">{creditPackage.credits}</span>
								<span> Credits.</span>
							</div>
						</div>
					</CardContent>
					<CardFooter>
						<Button
							on:click={() => {
								selectedIndex = i;
							}}
							class="w-full"
							disabled={selectedIndex == i}
						>
							{#if selectedIndex == i}
								Selected
							{:else}
								Select
							{/if}
						</Button>
					</CardFooter>
				</Card>
			{/each}
		</div>
	</CardContent>
	<CardFooter>
		<PriceDisplay
			price={creditPackages[selectedIndex].price}
			showSelectors={true}
		/>
		<Button on:click={startPayment} class="w-full" disabled={loading}>
			{#if !loading}
				Pay {creditPackages[selectedIndex].price} INR
			{:else}
				Buying..
			{/if}
		</Button>
	</CardFooter>
</Card>
