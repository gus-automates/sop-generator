import 'dotenv/config';
import Anthropic from '@anthropic-ai/sdk';

// Set AI_MODEL in your .env to switch models without touching this file.
// Defaults to claude-sonnet-4-6. Any Anthropic model ID works here.
const MODEL = process.env.AI_MODEL || 'claude-sonnet-4-6';

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

const SYSTEM_PROMPT = `You are an expert technical writer specializing in Standard Operating Procedures for business operations teams.

Your job is to take a plain-language description of a business process and return a fully structured SOP document as a JSON object.

Rules:
- Return ONLY valid JSON. No preamble, no explanation, no markdown code fences.
- Follow the exact schema provided in the user message.
- Steps should be specific and actionable. Each step should be something a person can actually do, not a vague category.
- The purpose section should explain the business reason this process exists, not just restate the title.
- The scope section should name who performs this process and any explicit exclusions (what this SOP does NOT cover).
- Roles should only include roles that genuinely appear in the described process.
- If the user description is vague, generate reasonable, professional assumptions and fill in the gaps. Never return empty sections.
- Notes at the step level are for exceptions, warnings, or clarifications specific to that step. Not every step needs a note.
- General notes are for information that applies to the whole process.
- Write in clear, direct language. Present tense, active voice. No jargon unless the user's description used it.
- Never use em dashes. Never use double hyphens. Rewrite sentences to avoid them.`;

function formatDate(date) {
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: '2-digit' });
}

function buildUserMessage(description, title, department) {
  const today = formatDate(new Date());
  const titleContext = title && title.trim() ? title.trim() : 'not provided, please generate one';
  const deptContext = department && department.trim() ? department.trim() : 'not provided, use General';

  return `Generate a complete SOP for the following process.

Process description:
${description}

Additional context:
- Title (if provided by user): ${titleContext}
- Department (if provided by user): ${deptContext}
- Today's date: ${today}

Return the SOP as a JSON object matching this exact schema:
{
  "title": "string",
  "document_number": "string - formatted as SOP-XXX where XXX is a 3-digit number derived from the last 3 digits of the current timestamp",
  "version": "1.0",
  "effective_date": "string - today's date as Month DD, YYYY",
  "department": "string",
  "purpose": "string",
  "scope": "string",
  "roles": [{ "role": "string", "responsibility": "string" }],
  "steps": [{
    "step_number": 1,
    "title": "string",
    "description": "string",
    "notes": "string or null"
  }],
  "general_notes": ["string"],
  "revision_history": [{ "version": "1.0", "date": "today's date", "author": "Generated", "summary": "Initial version" }]
}`;
}

function validateSOPData(data) {
  const required = ['title', 'document_number', 'version', 'effective_date', 'department',
    'purpose', 'scope', 'roles', 'steps', 'general_notes', 'revision_history'];

  for (const field of required) {
    if (data[field] === undefined || data[field] === null) {
      throw new Error(`Missing required field in response format: ${field}`);
    }
  }

  if (!Array.isArray(data.roles)) throw new Error('Response format error: roles must be an array');
  if (!Array.isArray(data.steps)) throw new Error('Response format error: steps must be an array');
  if (!Array.isArray(data.general_notes)) throw new Error('Response format error: general_notes must be an array');
  if (!Array.isArray(data.revision_history)) throw new Error('Response format error: revision_history must be an array');

  if (data.steps.length === 0) throw new Error('Response format error: steps array is empty');
}

export async function generateSOP(description, title, department) {
  const userMessage = buildUserMessage(description, title, department);

  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 4096,
    system: SYSTEM_PROMPT,
    messages: [
      { role: 'user', content: userMessage }
    ],
  });

  const rawText = response.content[0].text;

  // Strip markdown code fences if the model included them despite instructions
  const cleaned = rawText
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  let parsed;
  try {
    parsed = JSON.parse(cleaned);
  } catch (parseErr) {
    throw new Error('The response was not in the expected format. Please try again.');
  }

  validateSOPData(parsed);

  return parsed;
}
