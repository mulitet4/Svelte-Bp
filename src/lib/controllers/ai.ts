import { PRIVATE_GROQ_API_KEY, PRIVATE_GROQ_MODEL } from '$env/static/private';
import { Groq } from 'groq-sdk';
import type { ChatCompletionMessageParam } from 'groq-sdk/resources/chat.mjs';

export async function generateRoadmap(
	pages: string[],
	images: { pageNum: number; image: string }[],
) {
	const ai = new Groq({ apiKey: PRIVATE_GROQ_API_KEY });
	
	// Combine all pages into a single text
	const fullContent = pages.join('\n\n');

	const messages: ChatCompletionMessageParam[] = [
		{
			role: 'user',
			content: [
				{
					type: 'text',
					text: `Output ONLY in json format WITHOUT ANY EXTRA CHARACTERS. You are a research paper helper that guides the person by creating a roadmap of topics to understand the paper. Output only json in the following format without any extra text or characters:

					{
					"name": "suitable name for the research paper",
					"summary": "concise summary of the research paper",
					"topics": ["topics in the research paper"],
					"prerequisites": {"topic": ["prerequisites for the topic"]},
					"learningPath": ["sequential way of learning all the topics + prerequisites"],
					"estimatedTime": "estimated learning time in hours"
					}
					
					Here is the content of the research paper: ${fullContent}
					`,
				},
			],
		},
	];

	// Add all images if available
	if (images.length > 0) {
		images.forEach((img) => {
			(messages[0].content as any).push({
				type: 'image_url',
				image_url: { url: img.image },
			});
		});
	}

	const result = await ai.chat.completions.create({
		messages,
		model: PRIVATE_GROQ_MODEL,
		temperature: 0.7,
	});

	console.log("Processing complete document");
	console.log(result.choices[0].message.content);

	// Parse and return the analysis
	const analysis = JSON.parse(result.choices[0].message.content?.replaceAll('`', '') || '{}');
	return {
		topics: analysis.topics || [],
		prerequisites: analysis.prerequisites || {},
		learningPath: analysis.learningPath || [],
		estimatedTime: analysis.estimatedTime || 0,
		name: analysis.name || 'Untitled Document',
		summary: analysis.summary || ''
	};
}
