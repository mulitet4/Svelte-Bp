import { conversionRate } from '../../config';

// TODO Add currency as a factor here
export function convertCredits(
	amount: number | string,
	currency: string = 'INR',
	reduce: number = 1,
): number {
	if (typeof amount == 'string') amount = parseInt(amount);
	return (amount * conversionRate) / reduce;
}
