import type { SupabaseClient } from '@supabase/supabase-js';
import { PRIVATE_GDRIVE_API_KEY } from '$env/static/private';
import PDFParser from 'pdf2json';
import { PDFDocument } from 'pdf-lib';

export async function deleteDocument(
	supabase: SupabaseClient,
	user_id: string,
	document_id: string,
) {
	const { error } = await supabase
		.from('user_documents')
		.delete()
		.eq('id', document_id)
		.eq('user_id', user_id);

	return { success: !error, error };
}

export async function renameDocument(
	supabase: SupabaseClient,
	user_id: string,
	document_id: string,
	new_title: string,
) {
	try {
		if (!new_title || new_title.trim() === '') {
			return { success: false, error: 'Title cannot be empty' };
		}

		// Check if the document exists and belongs to the user
		const { data: documentExists, error: checkError } = await supabase
			.from('user_document')
			.select('id')
			.eq('user_id', user_id)
			.eq('id', document_id)
			.single();

		if (checkError || !documentExists) {
			return { success: false, error: 'Document not found or access denied' };
		}

		// Update the filename
		const { data, error } = await supabase
			.from('user_documents')
			.update({ title: new_title })
			.eq('id', document_id)
			.eq('user_id', user_id)
			.select()
			.single();

		if (error) {
			console.error('Error renaming document:', error);
			return { success: false, error: 'Failed to rename document' };
		}

		return { success: true, data, error: null };
	} catch (err) {
		console.error('Error during document rename:', err);
		return { success: false, error: 'Internal server error' };
	}
}

export async function getUserDocuments(
	supabase: SupabaseClient,
	user_id: string,
) {
	return await supabase
		.from('user_documents')
		.select('id, title, created_at, analysis_results')
		.eq('user_id', user_id);
}

export async function getDocumentByID(
	supabase: SupabaseClient,
	user_id: string,
	document_id: string,
) {
	const { data, error } = await supabase
		.from('user_documents')
		.select('*')
		.eq('user_id', user_id)
		.eq('id', document_id)
		.single();

	if (error) {
		console.log('Supabase Fetch Error: ', error);
		return { data: null, error };
	}

	return {
		data: {
			...data,
		},
		error: null,
	};
}

export async function parseGoogleDriveLink(
	driveUrl: string,
){
	try {
		if (!driveUrl.includes('drive.google.com')) {
			return null;
		}

		const fileIdMatch = driveUrl.match(/[-\w]{25,}/);
		if (!fileIdMatch || !fileIdMatch[0]) {
			return null;
		}

		const fileId = fileIdMatch[0];
		const downloadUrl = `https://drive.google.com/uc?export=download&id=${fileId}`;
		let title: string | null = null;

		try {
			const response = await fetch(driveUrl);
			if (response.ok) {
				const html = await response.text();

				const titleMatch = html.match(/<title>(.*?)<\/title>/);
				if (titleMatch && titleMatch[1]) {
					title = titleMatch[1].replace(' - Google Drive', '');
				}

				const metaMatch = html.match(
					/<meta\s+property="og:title"\s+content="([^"]+)"/,
				);
				if (metaMatch && metaMatch[1]) {
					title = metaMatch[1].replace(' - Google Drive', '');
				}
			}
		} catch (error) {
			console.error('Error fetching Google Drive metadata:', error);
		}

		if (title && !title.toLowerCase().endsWith('.pdf')) {
			title += '.pdf';
		}

		return {
			downloadUrl,
			fileId,
			title: title || `google-drive-${fileId}.pdf`,
			source: 'drive',
		};
	} catch (error) {
		console.error('Error parsing Google Drive link:', error);
		return null;
	}
}

export function isValidUrl(url: string): boolean {
	try {
		new URL(url);
		return true;
	} catch (e) {
		return false;
	}
}

export async function processGoogleDriveFile(fileId?: string) {
	if (!fileId) {
		throw new Error('File ID is required to process Google Drive file');
	}

	const response = await fetch(
		`https://www.googleapis.com/drive/v3/files/${fileId}?alt=media&key=${PRIVATE_GDRIVE_API_KEY}`,
	);

	if (!response.ok) {
		throw new Error('Failed to fetch file from Google Drive');
	}

	const buffer = await response.arrayBuffer();
	return { buffer };
}

export async function extractPdfContent(fileArrayBuffer: ArrayBuffer): Promise<{
	pages: string[];
	images: { pageNum: number; image: string }[];
}> {
	// Create a new parser instance
	const pdfParser = new PDFParser();

	// Convert ArrayBuffer to Buffer
	const buffer = Buffer.from(fileArrayBuffer);

	// Parse text content
	const pages = await new Promise<string[]>((resolve, reject) => {
		pdfParser.on('pdfParser_dataReady', (pdfData) => {
			const pages = pdfData.Pages.map((page) => {
				const texts = page.Texts.map((text) => decodeURIComponent(text.R[0].T));
				return texts.join(' ');
			});
			resolve(pages);
		});

		pdfParser.on('pdfParser_dataError', reject);

		pdfParser.parseBuffer(buffer);
	});

	// Extract images using pdf-lib
	const pdfDoc = await PDFDocument.load(buffer);
	const images: { pageNum: number; image: string }[] = [];

	const pdfPages = pdfDoc.getPages();
	for (let i = 0; i < pdfPages.length; i++) {
		const page = pdfPages[i];
		const dict = page.node.Resources()?.get('XObject');
		if (!dict) continue;

		for (const [name, xObject] of dict.entries()) {
			const subtype = xObject.get('Subtype')?.toString();
			const filter = xObject.get('Filter')?.toString();

			if (subtype === '/Image') {
				const imageBytes = xObject.get('Data')?.getBytes();
				if (imageBytes) {
					const base64 = Buffer.from(imageBytes).toString('base64');
					const format = filter === '/DCTDecode' ? 'jpeg' : 'png';
					images.push({
						pageNum: i + 1,
						image: `data:image/${format};base64,${base64}`,
					});
				}
			}
		}
	}

	return { pages, images };
}
