/* eslint-disable @typescript-eslint/no-unused-vars */
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '../../DatabaseDefinitions';

/**
 * Add credits to user account
 * @param supabase - Supabase client instance
 * @param userId - The user's ID
 * @param credits - Amount of credits to add
 * @returns The user's new credit balance
 */
export async function addCredits(
	supabase: SupabaseClient<Database>,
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

/**
 * Use (deduct) credits from user account
 * @param supabase - Supabase client instance
 * @param userId - The user's ID
 * @param credits - Amount of credits to use
 * @param description - Optional description of the credit usage
 * @returns The user's new credit balance
 */
export async function useCredits(
	supabase: SupabaseClient<Database>,
	userId: string,
	credits: number,
	description?: string,
): Promise<number> {
	try {
		// Check if user has enough credits
		const { data: userData, error: fetchError } = await supabase
			.from('user_credits')
			.select('credits')
			.eq('user_id', userId)
			.single();

		if (fetchError) {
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
		console.error('Error using credits:', error);
		throw error;
	}
}

/**
 * Get credit transaction history for a user
 * @param supabase - Supabase client instance
 * @param userId - The user's ID
 * @param limit - Maximum number of transactions to return
 * @param offset - Number of transactions to skip (for pagination)
 * @returns Object containing transactions and total count
 */
export async function getCreditHistory(
	supabase: SupabaseClient<Database>,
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

/**
 * Get the current credit balance for a user
 * @param supabase - Supabase client instance
 * @param userId - The user's ID
 * @returns The user's current credit balance
 */
export async function getUserCredits(
	supabase: SupabaseClient<Database>,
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
