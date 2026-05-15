# SOP Generator — Claude Code Project Guide

This file is the single source of truth for Claude Code when working on this project.
Read it fully before writing any code, creating any file, or making any structural decision.

---

## What This Project Is

A web application that takes a plain-language description of a business process and
returns a fully structured, professional Standard Operating Procedure (SOP) document.

The user types (or pastes) a description of how something works today. The app sends
that to the Claude API, which returns a properly structured SOP. The SOP renders on
screen so the user can review it. When they are satisfied, they download it as a .docx
file.

**Why it exists:** Most teams skip documentation because writing SOPs from scratch is
slow and tedious. This tool removes that friction. The process description is the hardest
part — generating the formatted document from it should take seconds.

---

## File Structure

```
sop-generator/
├── CLAUDE.md                      <- This file. Read before touching anything.
├── README.md                      <- GitHub-facing documentation (see section below)
├── .env.example                   <- Template for environment variables (no real keys)
├── .gitignore
├── package.json                   <- Root-level (scripts to run client + server together)
│
├── server/
│   ├── index.js                   <- Express server entry point, routes
│   ├── generate.js                <- Claude API call + response parsing
│   └── buildDocx.js               <- .docx assembly from structured SOP data
│
└── client/
    ├── package.json
    └── src/
        ├── main.jsx
        ├── App.jsx                <- Top-level state: input, loading, sopData, error
        ├── components/
        │   ├── InputForm.jsx      <- Textarea + optional metadata fields + Submit
        │   ├── SOPViewer.jsx      <- Renders the structured SOP on screen
        │   └── DownloadButton.jsx <- Calls /api/download, triggers file save
        └── styles/
            └── main.css
```

---

## Tech Stack

| Layer        | Technology                          | Notes                                      |
|--------------|-------------------------------------|--------------------------------------------|
| Frontend     | React (Vite)                        | Functional components with hooks only      |
| Backend      | Node.js + Express                   | Two routes: /api/generate and /api/download|
| AI           | Anthropic Claude API                | Model: claude-sonnet-4-20250514            |
| .docx export | `docx` npm library                  | See docx rules below                       |
| Styling      | Plain CSS                           | No Tailwind, no component library          |
| Environment  | .env file with ANTHROPIC_API_KEY    | Never commit real keys                     |

---

## Architecture: How the Pieces Connect

```
User types process description
        |
        v
  InputForm.jsx  (React)
        |
        | POST /api/generate  { description, title, department }
        v
  server/generate.js
        |
        | calls Anthropic API with structured system prompt
        v
  Claude returns JSON  { title, purpose, scope, roles, steps, notes, version }
        |
        | Express sends parsed JSON back to frontend
        v
  SOPViewer.jsx renders the SOP on screen
        |
        | User reviews, edits title if needed, clicks Download
        v
  POST /api/download  { sopData }
        |
        | server/buildDocx.js assembles .docx using docx library
        | Express sends the file as application/octet-stream
        v
  Browser saves the .docx file
```

---

## Core User Journey

1. User lands on the app. They see a single textarea with a clear prompt
   (example: "Describe the process you want to document...") and an optional
   Title and Department field.

2. User fills in the description and clicks Generate.

3. A loading state shows while the API call runs. The button is disabled.
   Show a message like "Generating your SOP..." not a spinner alone.

4. The SOP renders on screen in a clean, readable layout. Each section is
   visually distinct. The user can see: Title, Purpose, Scope, Roles,
   Step-by-step procedure, Notes, and Version metadata.

5. User reviews. If they want to regenerate with a different description,
   they edit and resubmit. There is no inline editing of the rendered SOP.

6. When satisfied, the user clicks Download as .docx. The file downloads
   immediately. No page reload.

7. Error states are handled: API failure, empty input, malformed response.
   Show a clear message, never a raw error object.

---

## SOP Output Structure

The Claude API must return a JSON object with exactly this shape.
No extra fields. No missing fields. The server validates this before
sending it to the frontend.

```json
{
  "title": "string — the SOP title",
  "document_number": "string — auto-generated as SOP-001, SOP-002 etc. based on timestamp",
  "version": "string — always '1.0' for a newly generated SOP",
  "effective_date": "string — today's date formatted as Month DD, YYYY",
  "department": "string — from user input, or 'General' if not provided",
  "purpose": "string — one paragraph explaining why this process exists",
  "scope": "string — one paragraph defining who this applies to and what is included or excluded",
  "roles": [
    { "role": "string", "responsibility": "string" }
  ],
  "steps": [
    {
      "step_number": 1,
      "title": "string — short title for the step",
      "description": "string — full instruction for this step",
      "notes": "string or null — optional note, warning, or exception for this step"
    }
  ],
  "general_notes": ["string", "string"],
  "revision_history": [
    { "version": "1.0", "date": "today's date", "author": "Generated", "summary": "Initial version" }
  ]
}
```

---

## Claude API System Prompt (in generate.js)

Use this system prompt verbatim. Do not paraphrase or shorten it.

```
You are an expert technical writer specializing in Standard Operating Procedures for
business operations teams.

Your job is to take a plain-language description of a business process and return a
fully structured SOP document as a JSON object.

Rules:
- Return ONLY valid JSON. No preamble, no explanation, no markdown code fences.
- Follow the exact schema provided in the user message.
- Steps should be specific and actionable. Each step should be something a person
  can actually do, not a vague category.
- The purpose section should explain the business reason this process exists,
  not just restate the title.
- The scope section should name who performs this process and any explicit
  exclusions (what this SOP does NOT cover).
- Roles should only include roles that genuinely appear in the described process.
- If the user description is vague, generate reasonable, professional assumptions
  and fill in the gaps. Never return empty sections.
- Notes at the step level are for exceptions, warnings, or clarifications specific
  to that step. Not every step needs a note.
- General notes are for information that applies to the whole process.
- Write in clear, direct language. Present tense, active voice. No jargon unless
  the user's description used it.
- Never use em dashes. Never use double hyphens. Rewrite sentences to avoid them.
```

The user message sent to the API should be structured like this:

```
Generate a complete SOP for the following process.

Process description:
{{userDescription}}

Additional context:
- Title (if provided by user): {{title or "not provided, please generate one"}}
- Department (if provided by user): {{department or "not provided, use General"}}
- Today's date: {{today's date}}

Return the SOP as a JSON object matching this exact schema:
{{paste the full JSON schema from the section above}}
```

---

## .docx Generation Rules (server/buildDocx.js)

Use the `docx` npm library. These rules are non-negotiable.

**Page setup:**
- US Letter size: width 12240 DXA, height 15840 DXA
- Margins: 1440 DXA (1 inch) on all sides
- Font: Calibri throughout
- Default size: 22 (11pt)

**Colors:**
- Section headings: #1F3864 (navy)
- Body text: #000000
- Metadata table background: #D5E8F0
- Step number accent: #1F3864

**Document structure in order:**
1. Title (bold, 28pt, navy, centered)
2. Metadata table (Document Number, Version, Date, Department) with light blue background
3. Horizontal rule (paragraph with bottom border)
4. PURPOSE heading + paragraph
5. SCOPE heading + paragraph
6. ROLES AND RESPONSIBILITIES heading + table (Role column, Responsibility column)
7. PROCEDURE heading + numbered steps
   - Each step: bold step number + title on one line, description below, italic note if present
8. GENERAL NOTES heading + bullet list
9. REVISION HISTORY heading + table

**Numbered steps:**
Use the docx numbering config with LevelFormat.DECIMAL, not unicode characters.

**Never:**
- Use unicode bullet characters directly
- Use WidthType.PERCENTAGE on tables (breaks in Google Docs)
- Use ShadingType.SOLID on table cells (causes black backgrounds)
- Insert newlines with \n inside TextRun (use separate Paragraph elements)
- Use em dashes or double hyphens in any generated text

**Always:**
- Set columnWidths on the table AND width on each cell, both in DXA
- Use ShadingType.CLEAR for shaded cells
- Add cell margins: top 80, bottom 80, left 120, right 120
- Validate the file after generation using the docx library's Packer

---

## API Routes

### POST /api/generate
Request body:
```json
{ "description": "string", "title": "string (optional)", "department": "string (optional)" }
```
Response:
```json
{ "sop": { ...sopData } }
```
On error:
```json
{ "error": "string describing what went wrong" }
```

### POST /api/download
Request body:
```json
{ "sop": { ...sopData } }
```
Response: The .docx file as a binary stream.
Headers:
```
Content-Type: application/octet-stream
Content-Disposition: attachment; filename="SOP-{title-slugified}.docx"
```

---

## Error Handling

Never show raw error objects to the user. Every error state has a human-readable message.

| Scenario                              | Message to show                                                  |
|---------------------------------------|------------------------------------------------------------------|
| Empty description submitted           | "Please describe the process before generating."                 |
| API call fails (network or 5xx)       | "Something went wrong generating the SOP. Please try again."     |
| API returns malformed JSON            | "The response was not in the expected format. Please try again." |
| Download fails                        | "The download failed. Please try again."                         |

---

## Environment Variables

Only one required: `ANTHROPIC_API_KEY`

The .env.example file should contain:
```
ANTHROPIC_API_KEY=your_api_key_here
```

The real .env file is in .gitignore and is never committed.

---

## README.md Requirements

The README is a portfolio artifact. It must include:

1. **What it does** — one clear paragraph, no jargon.
2. **Why I built it** — short explanation connecting it to real operational pain.
3. **Architecture diagram** — a simple text diagram (ASCII or Mermaid) showing
   frontend, backend, Claude API, and .docx output.
4. **Tech stack** — listed clearly.
5. **How to run locally** — step-by-step. Assume the reader has Node installed
   but nothing else. Include the .env setup step.
6. **Example output** — a screenshot of the SOP rendered in the UI, and a
   screenshot of the downloaded .docx open in Word.
7. **Design decisions** — 3 to 5 short bullets explaining non-obvious choices
   (why JSON output from the API, why server-side .docx generation, etc.)

Write the README in plain, direct language. No filler phrases.
No em dashes. No double hyphens.

---

## General Coding Rules

- Functional React components only. No class components.
- All API calls go through the Express backend. The Anthropic API key is never
  exposed to the frontend.
- Comments in code should explain WHY, not restate WHAT the code does.
- Keep components focused. If a component is doing more than one job, split it.
- No console.log left in production code. Use it during development, remove before commit.
- The app should work on Chrome, Firefox, and Safari. No bleeding-edge browser APIs.

---

## Writing Rules (apply to all generated text, comments, and documentation)

- Never use em dashes (the character —)
- Never use double hyphens (--)
- Rewrite sentences to avoid both rather than replacing them with something else
- Active voice, present tense wherever possible
- Short sentences over long ones
