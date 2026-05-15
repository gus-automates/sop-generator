# SOP Generator

## What it does

SOP Generator is a web application that turns a plain-language description of a business process into a fully formatted Standard Operating Procedure document. You paste in how a process works today, click Generate, and the app produces a structured SOP with a title, purpose, scope, roles, numbered steps, notes, and revision history. Once you review the result on screen, you download it as a ready-to-use .docx file.

## Why I built it

Most teams already know how their processes work. The bottleneck is never the knowledge. It is the time and formatting effort required to turn that knowledge into a document someone else can follow. This tool removes that friction. The process description is the hard part. Generating the structured document from it should take seconds, not hours.

## Architecture

```
Browser (React + Vite)
        |
        | POST /api/generate  { description, title, department }
        v
  Express Server (Node.js)
        |
        | Anthropic SDK call
        v
  Claude API  -->  returns structured JSON
        |
        | JSON parsed and validated
        v
  Express sends { sop: sopData } back to browser
        |
        v
  React renders SOP on screen
        |
        | POST /api/download  { sop: sopData }
        v
  Express Server
        |
        | buildDocx() assembles .docx buffer
        v
  Browser saves .docx file
```

## Tech Stack

| Layer        | Technology              |
|--------------|-------------------------|
| Frontend     | React 18, Vite 5        |
| Backend      | Node.js, Express 4      |
| AI           | Anthropic Claude API (model configurable via env var) |
| .docx export | docx npm library        |
| Styling      | Plain CSS               |
| Environment  | dotenv, .env file       |

## How to Run Locally

**Prerequisites:** Node.js 18 or higher installed.

1. Clone the repository and navigate into it:
   ```
   git clone <repo-url>
   cd sop-generator
   ```

2. Copy the environment variable template and add your Anthropic API key:

   Mac/Linux:
   ```
   cp .env.example .env
   ```
   Windows:
   ```
   copy .env.example .env
   ```
   Open `.env` and replace `your_api_key_here` with your actual key from https://console.anthropic.com.

3. Install root dependencies (Express, docx, Anthropic SDK, etc.):
   ```
   npm install
   ```

4. Install client dependencies:
   ```
   npm install --prefix client
   ```

5. Start both the server and the client in development mode:
   ```
   npm run dev
   ```

6. Open your browser to http://localhost:5173

The Express server runs on port 3001. The Vite dev server proxies `/api` requests to it automatically.

## Screenshots

Input form with a process description, title, and department filled in:

![Input form](screenshots/input.png)

Generated SOP rendered in the browser, showing metadata, purpose, scope, roles, and the start of the procedure:

![SOP output - top](screenshots/sop-sample1.png)

Bottom of the rendered SOP, showing general notes and revision history:

![SOP output - bottom](screenshots/sop-sample2.png)

## Design Decisions

- **JSON output from the AI:** Asking Claude to return a strict JSON object rather than freeform text makes the response machine-readable without any parsing heuristics. The schema is included in the prompt, so the model knows exactly what fields to fill in.

- **Server-side .docx generation:** Building the Word document on the server keeps the client bundle small and avoids exposing the Anthropic API key in the browser. The server receives the structured SOP data and uses the `docx` library to assemble a properly formatted file before streaming it back.

- **Vite plus React:** Vite's dev server starts in milliseconds and the proxy config makes local API calls seamless. React's component model maps cleanly onto the distinct sections of the SOP viewer.

- **Plain CSS:** The UI has a fixed, simple layout. A component library or utility framework would add build complexity and bundle weight without any meaningful benefit for a single-page tool of this scope.

- **Separation of generate and download routes:** Splitting generation and download into two POST endpoints lets the frontend render and display the SOP before any download is triggered. The user can review the output and regenerate if needed without downloading a file they do not want.

## Changing the AI Model

The model is controlled by a single environment variable. To switch models, add this line to your `.env` file:

```
AI_MODEL=claude-haiku-4-5-20251001
```

If `AI_MODEL` is not set, the app defaults to `claude-sonnet-4-6`.

Any Anthropic model ID works. Common choices:

| Model | Use case |
|-------|----------|
| `claude-sonnet-4-6` | Default. Good balance of quality and speed. |
| `claude-haiku-4-5-20251001` | Faster and cheaper. Fine for straightforward processes. |
| `claude-opus-4-7` | Highest quality. Best for complex or technical processes. |

This app is built against the Anthropic API. To switch to a different AI provider (OpenAI, Gemini, etc.), update `server/generate.js` to use that provider's SDK and adjust the system prompt as needed. The rest of the app does not depend on which AI service is used.
