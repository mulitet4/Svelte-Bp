// src/lib/stores/localization.js
import { writable } from 'svelte/store';

// Get browser's locale or default to en-US
function detectLocale() {
	if (typeof window !== 'undefined') {
		return navigator.language || navigator.userLanguage || 'en-US';
	}
	return 'en-US';
}

// Try to get currency based on locale
function getCurrencyFromLocale(locale) {
	const currencyMap = {
		'en-US': 'USD',
		'en-GB': 'GBP',
		'en-CA': 'CAD',
		'en-AU': 'AUD',
		'en-NZ': 'NZD',
		'fr-FR': 'EUR',
		'de-DE': 'EUR',
		'es-ES': 'EUR',
		'it-IT': 'EUR',
		'ja-JP': 'JPY',
		'zh-CN': 'CNY',
		'ru-RU': 'RUB',
		'pt-BR': 'BRL',
		'hi-IN': 'INR',
		// Add more mappings as needed
	};

	// Try to match the full locale
	if (currencyMap[locale]) {
		return currencyMap[locale];
	}

	// Try to match just the language-country part
	const langCountry = locale.split('-')[0] + '-' + locale.split('-')[1];
	if (currencyMap[langCountry]) {
		return currencyMap[langCountry];
	}

	// Default to USD
	return 'USD';
}

// Create the stores with auto-detected values
export const locale = writable(detectLocale());
export const currency = writable(getCurrencyFromLocale(detectLocale()));

// Utility function to format currency
export function formatCurrency(
	amount: number,
	currencyCode: string,
	localeCode: string,
) {
	return new Intl.NumberFormat(localeCode, {
		style: 'currency',
		currency: currencyCode,
	}).format(amount);
}

// List of available currencies
export const availableCurrencies = [
	{ code: 'USD', name: 'US Dollar' },
	{ code: 'EUR', name: 'Euro' },
	{ code: 'GBP', name: 'British Pound' },
	{ code: 'JPY', name: 'Japanese Yen' },
	{ code: 'CAD', name: 'Canadian Dollar' },
	{ code: 'AUD', name: 'Australian Dollar' },
	{ code: 'CNY', name: 'Chinese Yuan' },
	{ code: 'INR', name: 'Indian Rupee' },
	{ code: 'BRL', name: 'Brazilian Real' },
	{ code: 'RUB', name: 'Russian Ruble' },
	// Add more currencies as needed
];

// List of available locales
export const availableLocales = [
	{ code: 'en-US', name: 'English (US)' },
	{ code: 'en-GB', name: 'English (UK)' },
	{ code: 'fr-FR', name: 'French' },
	{ code: 'de-DE', name: 'German' },
	{ code: 'es-ES', name: 'Spanish' },
	{ code: 'it-IT', name: 'Italian' },
	{ code: 'ja-JP', name: 'Japanese' },
	{ code: 'zh-CN', name: 'Chinese (Simplified)' },
	{ code: 'pt-BR', name: 'Portuguese (Brazil)' },
	{ code: 'hi-IN', name: 'Hindi' },
	// Add more locales as needed
];
