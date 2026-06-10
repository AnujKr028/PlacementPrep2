// ============================================================
// COHERE API SERVICE
// Handles all communication with Cohere's text generation API
// to create fresh, interview-level MCQ questions.
// ============================================================

import { CohereClientV2 } from 'cohere-ai';
import type { Question, Category } from '../types';

// Initialize Cohere client with API key
const cohere = new CohereClientV2({
  token: 'cohere_T84vLcrgaF45fS55MWxzoRlnFSlyv5bFZ3WEdxEN4dhR6r',
});

// Full subject names for the AI prompt
const SUBJECT_NAMES: Record<string, string> = {
  OS: 'Operating Systems (process scheduling, memory management, deadlocks, file systems, synchronization)',
  DBMS: 'Database Management Systems (SQL, normalization, transactions, indexing, ER diagrams, ACID properties)',
  CN: 'Computer Networks (OSI model, TCP/IP, routing protocols, DNS, HTTP, subnetting, network security)',
  CA: 'Computer Architecture (CPU pipeline, cache memory, instruction sets, RISC vs CISC, memory hierarchy, buses)',
};

/**
 * Generates a simple hash/ID from question text to detect duplicates
 */
function generateQuestionId(questionText: string): string {
  let hash = 0;
  for (let i = 0; i < questionText.length; i++) {
    const char = questionText.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return Math.abs(hash).toString(36);
}

/**
 * Picks random categories for Mixed mode
 */
function getCategories(category: Category): string[] {
  if (category === 'Mixed') {
    return ['OS', 'DBMS', 'CN', 'CA'];
  }
  return [category];
}

/**
 * Builds the AI prompt for generating MCQs.
 * Includes previously seen questions to avoid repetition.
 */
function buildPrompt(category: Category, count: number, previousQuestions: string[]): string {
  const categories = getCategories(category);
  const subjects = categories.map(c => SUBJECT_NAMES[c]).join('\n- ');

  const avoidSection = previousQuestions.length > 0
    ? `\nIMPORTANT: Do NOT repeat or rephrase any of these previously used questions:\n${previousQuestions.slice(-30).map((q, i) => `${i + 1}. ${q}`).join('\n')}\n`
    : '';

  return `You are an expert computer science professor creating placement interview MCQ questions.

Generate exactly ${count} unique, high-quality multiple choice questions on the following topic(s):
- ${subjects}
${avoidSection}
Requirements:
- Questions must be at interview/competitive exam difficulty level
- Each question must have exactly 4 options labeled A, B, C, D
- One and only one option must be correct
- Include a concise but informative explanation (2-3 sentences)
- Questions should test conceptual understanding, NOT just definitions
- Mix different types: numerical problems, concept-based, application-based
${category === 'Mixed' ? '- Distribute questions across all 4 subjects (OS, DBMS, CN, CA)' : ''}

CRITICAL: Respond with ONLY a valid JSON array. No markdown, no code blocks, no extra text.

Output format (JSON array):
[
  {
    "question": "Question text here?",
    "options": ["Option A text", "Option B text", "Option C text", "Option D text"],
    "correctAnswer": 0,
    "explanation": "Explanation why option A is correct...",
    "category": "${category === 'Mixed' ? 'OS|DBMS|CN|CA' : category}"
  }
]

Where correctAnswer is the 0-based index of the correct option (0=A, 1=B, 2=C, 3=D).
${category === 'Mixed' ? 'For Mixed mode, set the category field to the actual subject of each question (OS, DBMS, CN, or CA).' : ''}

Generate ${count} questions now:`;
}

/**
 * Attempts to parse JSON from Cohere's response.
 * Handles cases where the model wraps JSON in markdown code blocks.
 */
function parseQuestionsFromResponse(responseText: string): Question[] {
  // Remove markdown code fences if present
  let cleaned = responseText.trim();
  cleaned = cleaned.replace(/^```(?:json)?\s*/i, '').replace(/\s*```\s*$/, '');
  cleaned = cleaned.trim();

  // Find the JSON array boundaries
  const startIdx = cleaned.indexOf('[');
  const endIdx = cleaned.lastIndexOf(']');

  if (startIdx === -1 || endIdx === -1) {
    throw new Error('No JSON array found in response');
  }

  const jsonStr = cleaned.slice(startIdx, endIdx + 1);
  const parsed = JSON.parse(jsonStr);

  if (!Array.isArray(parsed)) {
    throw new Error('Response is not a JSON array');
  }

  const now = new Date().toISOString();
  const questions: Question[] = [];

  for (const item of parsed) {
    // Validate required fields
    if (
      typeof item.question !== 'string' ||
      !Array.isArray(item.options) ||
      item.options.length !== 4 ||
      typeof item.correctAnswer !== 'number' ||
      typeof item.explanation !== 'string'
    ) {
      console.warn('Skipping malformed question:', item);
      continue;
    }

    // Normalize category field
    let cat = (item.category as string)?.toUpperCase?.() || 'OS';
    if (!['OS', 'DBMS', 'CN', 'CA'].includes(cat)) cat = 'OS';

    questions.push({
      id: generateQuestionId(item.question),
      question: item.question.trim(),
      options: item.options.map((o: unknown) => String(o).trim()),
      correctAnswer: Math.min(3, Math.max(0, Math.floor(item.correctAnswer))),
      explanation: item.explanation.trim(),
      category: cat as Category,
      dateGenerated: now,
    });
  }

  return questions;
}

/**
 * Main function: Generate MCQs using Cohere API
 *
 * @param category - Subject category or Mixed
 * @param count - Number of questions to generate (10-20)
 * @param previousQuestions - Already-seen question texts to avoid repetition
 * @returns Array of Question objects
 */
export async function generateMCQs(
  category: Category,
  count: number = 10,
  previousQuestions: string[] = []
): Promise<Question[]> {
  const prompt = buildPrompt(category, count, previousQuestions);

  console.log(`[Cohere] Generating ${count} MCQs for category: ${category}`);

  const response = await cohere.chat({
    model: 'command-a-03-2025', // Latest Cohere model
    messages: [
      {
        role: 'user',
        content: prompt,
      },
    ],
  });

  // Extract text content from response
  const content = response.message?.content;
  if (!content || !Array.isArray(content) || content.length === 0) {
    throw new Error('Empty response from Cohere API');
  }

  const textContent = content.find((c: { type: string }) => c.type === 'text');
  if (!textContent || textContent.type !== 'text') {
    throw new Error('No text content in Cohere response');
  }

  const responseText = (textContent as { type: 'text'; text: string }).text;
  console.log('[Cohere] Raw response length:', responseText.length);

  const questions = parseQuestionsFromResponse(responseText);
  console.log(`[Cohere] Successfully parsed ${questions.length} questions`);

  if (questions.length === 0) {
    throw new Error('No valid questions could be parsed from the response');
  }

  return questions;
}
