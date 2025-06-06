<script lang="ts">
	import { page } from '$app/state';
	import * as Form from '$lib/components/ui/form';
	import { Input } from '$lib/components/ui/input';
	import { Alert, AlertDescription } from '$lib/components/ui/alert';
	import {
		superForm,
		type Infer,
		type SuperValidated,
	} from 'sveltekit-superforms';
	import { zodClient } from 'sveltekit-superforms/adapters';
	import LoaderCircle from '~icons/lucide/loader-circle';
	import { formSchema, type FormSchema } from './schema';
	import { toast } from 'svelte-sonner';

	interface Props {
		data: SuperValidated<Infer<FormSchema>>;
	}

	let { data }: Props = $props();

	const form = superForm(data, {
		validators: zodClient(formSchema),
		// Handle successful submission
		onResult: ({ result }) => {
			if (result.type === 'success') {
				toast.success('Login link sent successfully!');
			} else if (result.type === 'failure') {
				toast.error(result.data?.error || 'Something went wrong');
			}
			return;
		},
	});

	const { form: formData, enhance, submitting, errors, message } = form;
</script>

<form
	method="POST"
	action="?redirectTo={encodeURIComponent(
		`${page.url.origin}/auth/callback${page.url.search}`,
	)}"
	use:enhance
	class="grid gap-4"
>
	<!-- Display general form error -->
	{#if $errors._errors?.length}
		<Alert variant="destructive">
			<AlertDescription>
				{$errors._errors[0]}
			</AlertDescription>
		</Alert>
	{/if}

	<!-- Display general message -->
	{#if $message}
		<Alert
			variant={$errors._errors?.length ? 'destructive' : 'default'}
			class={$errors._errors?.length ? '' : 'border-green-200 bg-green-50'}
		>
			<AlertDescription>
				{$message}
			</AlertDescription>
		</Alert>
	{/if}

	<Form.Field {form} name="email">
		<Form.Control>
			{#snippet children({ attrs }: { attrs: any })}
				<Form.Label class="mb-2">Email</Form.Label>
				<Input
					{...attrs}
					class="border-foreground/30"
					type="email"
					placeholder="name@example.com"
					required
					bind:value={$formData.email}
				/>
			{/snippet}
		</Form.Control>
		<Form.FieldErrors />
	</Form.Field>

	<Form.Button class="w-full" disabled={$submitting}>
		{#if $submitting}
			<LoaderCircle class="mr-2 h-4 w-4 animate-spin" />
			Sending login link to your email…
		{:else}
			Send login link
		{/if}
	</Form.Button>
</form>
