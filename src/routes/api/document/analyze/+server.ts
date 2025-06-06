import { error, json } from '@sveltejs/kit';
import {
	parseGoogleDriveLink,
	extractPdfContent,
	processGoogleDriveFile,
} from '$lib/controllers/documents';
import { generateRoadmap } from '$lib/controllers/ai';
import { useCredits } from '$lib/controllers/credits';

export const POST = async ({
	request,
	locals: { supabase, supabaseServiceRole, safeGetSession },
}) => {
	const { session, user } = await safeGetSession();
	if (!session || !user) {
		throw error(401, 'Unauthorized');
	}

	try {
		// Check and deduct credits before processing
		try {
			await useCredits(supabaseServiceRole, user.id, 1, 'Document analysis');
		} catch (creditError) {
			return json(
				{
					error: true,
					message: 'Insufficient credits to perform this action',
				},
				{ status: 402 }, // 402 Payment Required
			);
		}

		const formData = await request.formData();
		const file = formData.get('document') as File | null;
		const externalUrl = formData.get('url') as string | null;

		let pdfBuffer: ArrayBuffer;
		let title: string;

		if (file) {
			pdfBuffer = await file.arrayBuffer();
			title = file.name;
		} else if (externalUrl) {
			const driveInfo = await parseGoogleDriveLink(externalUrl);
			if (!driveInfo) {
				throw error(400, 'Invalid Google Drive URL');
			}
			const driveFile = await processGoogleDriveFile(driveInfo.fileId);
			pdfBuffer = driveFile.buffer;
			title = driveInfo.title || 'Untitled Document';
		} else {
			throw error(400, 'No file or URL provided');
		}

		// Create analysis record
		const { data: analysis, error: dbError } = await supabase
			.from('user_documents')
			.insert({
				user_id: user.id,
				title,
				url: externalUrl || 'upload',
				status: 'processing',
			})
			.select()
			.single();

		if (dbError) {
			console.error('Database Error:', dbError);
			throw error(500, 'Failed to create analysis record');
		}

		// Extract content and generate roadmap
		const { pages, images } = await extractPdfContent(pdfBuffer);
		const roadmap = await generateRoadmap(pages, images);

		// Update analysis with results
		await supabase
			.from('user_documents')
			.update({
				status: 'completed',
				analysis_results: roadmap,
				total_pages: pages.length,
			})
			.eq('id', analysis.id);

		return json({ success: true, analysisId: analysis.id });
	} catch (err: any) {
		console.error('Analysis error:', err);
		return json({ error: true, message: err.message }, { status: 500 });
	}
};
