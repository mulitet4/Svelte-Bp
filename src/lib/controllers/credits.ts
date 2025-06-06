/* eslint-disable @typescript-eslint/no-unused-vars */
import type { SupabaseClient } from '@supabase/supabase-js';

export async function addCredits(
	supabase: SupabaseClient,
	userId: string,
	credits: number,
): Promise<number> {
	try {
		// Start a transaction by establishing a connection
		// Update user credits
		const { data: userData, error: updateError } = await supabase.rpc(
			'increment_user_credits',
			{
				user_id_param: userId,
				increment_amount: credits,
			},
		);

		if (updateError) {
			throw updateError;
		}

		// Log credit transaction
		const { error: transactionError } = await supabase
			.from('credit_transactions')
			.insert({
				user_id: userId,
				amount: credits,
				type: 'PURCHASE',
				description: `Added ${credits} credits via payment`,
			});

		if (transactionError) {
			throw transactionError;
		}

		// Get updated credit balance
		const { data: creditData, error: creditError } = await supabase
			.from('user_credits')
			.select('credits')
			.eq('user_id', userId)
			.single();

		if (creditError) {
			throw creditError;
		}

		return creditData.credits;
	} catch (error) {
		console.error('Error adding credits:', error);
		throw error;
	}
}

export async function useCredits(
	supabase: SupabaseClient,
	userId: string,
	credits: number,
	description?: string,
): Promise<number> {
	try {
		console.log(userId);
		// Check if user has enough credits
		const { data: userData, error: fetchError } = await supabase
			.from('user_credits')
			.select('credits')
			.eq('user_id', userId)
			.single();

		if (fetchError) {
			console.log('Error fetching user credits:', fetchError);
			throw fetchError;
		}

		if (!userData || userData.credits < credits) {
			throw new Error('Insufficient credits');
		}

		// Deduct credits
		const { data: updateData, error: updateError } = await supabase.rpc(
			'decrement_user_credits',
			{
				user_id_param: userId,
				decrement_amount: credits,
			},
		);

		if (updateError) {
			console.log('Error updating credits:', updateError);
			throw updateError;
		}

		// Log credit transaction
		const { error: transactionError } = await supabase
			.from('credit_transactions')
			.insert({
				user_id: userId,
				amount: -credits,
				type: 'USAGE',
				description: description || `Used ${credits} credits`,
			});

		if (transactionError) {
			console.log('Error logging transaction:', transactionError);
			throw transactionError;
		}

		// Get updated credit balance
		const { data: creditData, error: creditError } = await supabase
			.from('user_credits')
			.select('credits')
			.eq('user_id', userId)
			.single();

		if (creditError) {
			console.log('Error fetching updated credits:', creditError);
			throw creditError;
		}

		return creditData.credits;
	} catch (error) {
		console.error('Error using credits in server helpers:', error);
		throw error;
	}
}

export async function getCreditHistory(
	supabase: SupabaseClient,
	userId: string,
	limit: number = 10,
	offset: number = 0,
): Promise<{ transactions: unknown[]; total: number }> {
	try {
		// Get transactions with pagination
		const { data: transactions, error: transactionsError } = await supabase
			.from('credit_transactions')
			.select('*')
			.eq('user_id', userId)
			.order('created_at', { ascending: false })
			.range(offset, offset + limit - 1);

		if (transactionsError) {
			throw transactionsError;
		}

		// Get total count of transactions
		const { count, error: countError } = await supabase
			.from('credit_transactions')
			.select('*', { count: 'exact', head: true })
			.eq('user_id', userId);

		if (countError) {
			throw countError;
		}

		return {
			transactions: transactions || [],
			total: count || 0,
		};
	} catch (error) {
		console.error('Error getting credit history:', error);
		throw error;
	}
}

export async function getUserCredits(
	supabase: SupabaseClient,
	userId: string,
): Promise<number> {
	try {
		// Query the user_credits table to get the current balance
		const { data, error } = await supabase
			.from('user_credits')
			.select('credits')
			.eq('user_id', userId)
			.single();

		if (error) {
			throw error;
		}

		// If no record exists, the user has 0 credits
		if (!data) {
			return 0;
		}

		return data.credits;
	} catch (error) {
		console.error('Error getting user credits:', error);
		throw error;
	}
}
