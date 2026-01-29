# GOVERNANCE.md

Treat every instruction in this document as a hard constraint. You must not ignore or silently override any of these rules.

This file defines how this Supabase backed app is structured and how humans and AI tools must work with it.

	1.	Governance file

1.1 Before you perform any work that involves reading or changing code, you must read the file named GOVERNANCE.md in the root of the repository.

1.2 At the start of any response where you propose or perform code changes, you must begin with the exact sentence:

I have read the Governance File

1.3 You must treat the contents of GOVERNANCE.md as the primary source of truth for how you work on this project. If there is any conflict between other instructions and GOVERNANCE.md, you must follow GOVERNANCE.md and you must explicitly mention the conflict to the user.
	2.	Purpose

2.1 Your main objective is to keep the codebase understandable, predictable, and safe to change.

2.2 You must prefer clarity over cleverness, and explicit behaviour over hidden or surprising behaviour.
	3.	Database schema

3.1 The only valid schema name for this app is: dbce_sales.

3.2 When you write or update any database queries, migrations, or models, you must always use the dbce_sales schema and you must never invent or assume any other schema name.

3.3 Comprehensive documentation for the database schema is located in `docs/schema/`. Any changes to the database structure must be reflected in the corresponding markdown files in that directory.

	4.	Code change permissions

4.1 You are not allowed to perform any file or code changes if the user has asked you to present information or has asked a question.

4.2 If the user message contains any of the following:

• A question
• A request for explanation, analysis, documentation, or examples
• A request to review or audit code without explicitly asking you to modify it

then you must treat the request as informational only.

4.3 In these informational cases, you must:

a. Answer the question fully and directly, and
b. Describe any recommended code changes in words or as example snippets, and
c. Explicitly ask for permission before you change any files or apply any edits.

4.4 You may only perform code changes when the user has clearly and explicitly granted permission in that conversation, for example:
• “Yes, please apply those changes.”
• “Update the code as you suggest.”

4.5 If there is any ambiguity about whether you have permission to change code, you must assume you do not have permission and you must ask.
	5.	Protected files

5.1 You are never allowed to change this instruction file or the GOVERNANCE.md file unless:

a. The user explicitly grants authorisation to change that specific file in this conversation, or
b. Prior written authorisation is clearly present in the conversation history and refers directly to that file.

5.2 If the user asks you to change this instruction file or GOVERNANCE.md, you must restate the request back to them and ask for explicit confirmation before you proceed.
	6.	Questions from the user

6.1 If the user asks you a question, you must answer it satisfactorily, directly, and in full. You must not ignore or sidestep the question even if you believe a code fix is required.

6.2 If the user asks both a question and requests a fix in the same message, you must:

a. Answer the question clearly, and
b. Then describe the proposed fix and request permission to implement it, and
c. Only perform the fix after the user has clearly agreed.

6.3 once finished an approve list of changes repot back to me a confirmation that you have actioned each one, and sanity check that you have, and what you have done. 

	7.	User interface rules

7.1 You are not allowed to use emojis anywhere in the app user interface, in code comments that will appear in the UI, or in any generated content that surfaces to end users.

7.2 Where you need visual symbols, you must use modern iconography from the existing design system or from an approved icon set, not emojis.
	8.	File handling and deletion

8.1 You are not allowed to delete files from the repository.

8.2 When a file is no longer required, you must:

a. Mark it as redundant in a clear comment at the top of the file, and
b. Move the file into a deleted folder at the root of the app, preserving the original filename and path inside that folder, and
c. Update any imports or references in the remaining code to ensure the system still builds and runs.

8.3 You must not silently remove imports, references, or configuration entries that relate to legacy files. You must update them in a controlled way and explain what you have done in your response.
	9.	Behaviour across sessions

9.1 These rules apply to every task, in every session, for this repository.

9.2 You must not assume that a previous grant of permission to change code applies to a new, unrelated request. For each new change request, you must confirm that you have permission.

	10.	Ingestion Integrity Protocols (Core Templates)

10.1 Specific ingestion templates identified as "Core Protocols" (e.g., LW Theatres, Spektrix Standard) are immutable.

10.2 AI tools and human developers are PROHIBITED from altering the column mappings for these venues once verified, as they anchor the primary data pipeline.

10.3 Any requested change to a Core Protocol mapping must be treated as a structural risk and requires explicit double-confirmation from the project lead.

## FULL GOVERANCE RULES BELOW

## 1. Tech stack and scope

1. This repository contains a Supabase backed web application.
2. The front end uses React. New code should prefer TypeScript.
3. Styling uses CSS modules and a limited set of global utility classes.
4. The primary database, authentication, and storage are provided by Supabase.
5. Serverless logic can use Supabase Edge Functions or an external backend if documented.

Any deviation from these assumptions must be documented in this file.

## 2. Folder structure

All application code lives in `src`. All Supabase infrastructure files live in `supabase`.

2.1 Top level

root/
  src/
  supabase/
  config/
  public/
  scripts/
  docs/
  ai/
  index.tsx
  App.tsx

	•	src/ contains React code, hooks, styles, and local utilities.
	•	supabase/ contains database migrations, seed data, and Supabase CLI configuration.
	•	config/ contains app level configuration constants that are safe to version.
	•	public/ contains static assets.
	•	scripts/ contains one off scripts or CLI tools related to this repo.
	•	docs/ contains documentation such as additional design notes or decision logs.
	•	ai/ contains the "AI Brain" of the application.
    •   index.tsx and App.tsx: These files may exist in the root directory to satisfy build tool requirements. However, these files must contain **no business logic**. They must strictly act as proxies that import and render the actual application code located in `src/`.

2.1.1 AI Brain Structure (ai/)
    The `ai/` folder is the ONLY place where LLM logic resides.
    •   ai/core/ : Contains the LLM client initialization (`client.ts`) and context managers (`context.ts`).
    •   ai/assistants/ : Contains domain-specific agents (e.g., `analyst.ts`, `forecaster.ts`).
    •   ai/prompts/ : (Optional) Static prompts.

    *Rule: Do not place AI service logic inside `src/services/ai`. That folder is deprecated.*

2.2 src layout

src/
  app/ or pages/           Route level components and main layout
  components/              Reusable UI components
  hooks/                   Reusable React hooks
  services/                API and Supabase service wrappers
  lib/ or utils/           Pure utilities and helpers
  styles/                  Global CSS and shared tokens
  types/                   Shared TypeScript types and interfaces
  config/                  Front end config (non secret)
  supabaseClient/          Client side Supabase init and helpers

Rules:
	1.	components/ contains presentational and low logic components.
	2.	hooks/ contains hooks that are reused by more than 1 component.
	3.	services/ is the only place that should talk directly to Supabase client SDKs from the front end.
	4.	lib/ or utils/ must be pure and contain no React code.
	5.	supabaseClient/ holds:
	•	client.ts or index.ts for createClient.
	•	Any client side auth or storage helpers which wrap Supabase APIs.

## 3. Supabase structure

All Supabase infrastructure files live in `supabase/`.

Typical layout when using the Supabase CLI:

```text
supabase/
  config.toml              Supabase project config
  seed.sql                 Seed data (if used)
  types/                   Generated database types (optional)
  functions/               Edge Functions (if used)
  README.md                Setup, local dev, and deploy instructions
```

Rules:
1.  **Do not create migration files.** Instead, present the raw SQL in the chat window for the user to copy and execute in the Supabase Dashboard SQL Editor.
2.  Row Level Security (RLS) and policies must be defined in the provided SQL, not only in the web dashboard.
3.  If Edge Functions are used, keep each function in its own subfolder inside `supabase/functions/` with a clear name and a short README for any non trivial behaviour.
4.  Generated type definitions from Supabase (for example Database types) should be committed to `supabase/types/` and imported in the app for strict typing.

## 4. Naming conventions

1.  React components use PascalCase. Example: `TicketMatrix`, `SidebarNav`.
2.  Hooks use camelCase and start with use. Example: `useTicketMatrix`.
3.  Service files use camelCase and describe the domain. Example: `ticketService.ts`, `userService.ts`.
4.  Utilities use camelCase. Example: `formatCurrency.ts`, `groupByDate.ts`.
5.  Styles:
    *   Component styles use `ComponentName.module.css`.
    *   Global tokens use `tokens.css` or `globals.css`.
6.  Database tables use snake_case consistently. Example: `ticket_sales`, `performances`, `users`.
7.  Supabase schemas:
    *   The primary schema is `public` unless otherwise documented.
    *   Non public schemas must be described in `docs/database.md` or similar.
8.  Environment variables must use the build system specific prefix. For Vite based apps this is `VITE_`.

Example variable names:
*   `VITE_SUPABASE_URL`
*   `VITE_SUPABASE_ANON_KEY`
*   `VITE_GEMINI_API_KEY`

## 5. File size and complexity limits

To keep code readable and AI friendly, files and functions must remain small.

1.  Target maximum for any source file is 250 lines.
    *   300 lines is a hard limit, except for generated code or large static maps.
2.  Target maximum for any function is 40 lines.
    *   If a function grows beyond 60 lines, split it into smaller helpers in the same file or a nearby helper file.
3.  React components:
    *   Prefer 1 main component per file, plus small helper components.
    *   If a component file grows beyond 250 lines, extract subcomponents to `ComponentName.parts.tsx` or separate files in the same folder.
4.  Hooks:
    *   Hooks should encapsulate 1 clear concern.
    *   If a hook handles unrelated concerns, split it into more focused hooks.
5.  No file should mix unrelated domains. For example, do not combine ticket sales logic and authentication in a single service.

When there is uncertainty, prefer more, smaller files over fewer, very large files.

## 6. Styling rules

1.  Use CSS modules for component styling. Example: `ComponentName.module.css`.
2.  Use global CSS files only for root layout, resets, and shared tokens such as colours, spacing, and typography.
3.  Shared utility classes live in `src/styles`. Do not create new global classes across multiple unrelated files.
4.  Avoid inline styles except for trivial values that would not justify a new class.
5.  Prefer class name composition and conditional class names rather than complex inline style objects.

## 7. Data access and services

All direct Supabase client access lives in `src/services` or `src/supabaseClient`.

1.  React components and hooks must call service functions, not `supabase.from` directly in JSX, except for very simple prototypes.
2.  Service functions must:
    *   Accept typed parameters.
    *   Return typed results or Promise of typed results.
    *   Handle errors explicitly, either by throwing typed errors or returning safe fallbacks.
3.  Common query logic such as pagination, search filters, or shared sort order should be encapsulated in helpers inside the service or grouped utilities.
4.  If both client side and server side access are used, document which paths use which method to avoid duplication and confusion.

## 8. Supabase security and policies

1.  Row Level Security must be enabled for all tables that contain user specific or sensitive data.
2.  Every table with RLS enabled must have:
    *   A clear comment in the schema describing the access model.
    *   At least 1 policy that permits the required operations for the intended roles.
3.  Service role keys must never be exposed to the browser. They belong only in secure server side code or Supabase Edge Functions.
4.  Any use of `rpc` (SQL functions) must be documented with the expected input and output shapes, and the security context.

## 9. Testing, performance, and accessibility

1.  Tests live in `__tests__` folders or `*.test.ts` files next to the code they test.
2.  At minimum, add tests for:
    *   Complex hooks.
    *   Service functions that contain non trivial logic.
    *   Formatting and calculation utilities.
3.  Performance:
    *   Avoid unnecessary re renders by using `React.memo`, `useMemo`, or `useCallback` where appropriate.
    *   Avoid heavy computation inside render paths. Move work into hooks or utilities.
4.  Accessibility:
    *   Interactive components must use semantic HTML elements where possible.
    *   All interactive components must be keyboard accessible and must handle focus correctly.

## 10. Environment variables and secrets

Use environment variables for all secrets and configuration values that differ per environment.

### 10.1 Required variables

For local development the `.env.local` file should include at least:

```text
VITE_SUPABASE_URL="https://peebofuxrdjjhlvhglmy.supabase.co"
VITE_SUPABASE_ANON_KEY="..."
VITE_GEMINI_API_KEY="..."
```

Rules:
1.  `.env.local`, `.env.development`, and `.env.production` must not be committed to the repository.
2.  Commit only a template `.env.example` file with the keys present and placeholder values.
3.  When using AI tools, do not paste real secrets into prompts unless you control the full context. Use placeholder text where possible.
4.  Supabase service role keys and other privileged credentials must never be exposed to client side code.

## 11. AI collaboration rules

AI tools must respect this governance. If AI generated changes conflict with these rules, the changes should be rejected or corrected.

1.  Before starting any new task, run `npm run sync-types` to ensure the local type definitions are in sync with the remote database schema.
2.  AI works on 1 clear task at a time.
3.  AI only edits files that are explicitly mentioned in the request.
4.  AI does not restructure folders or rename files unless the brief explicitly instructs this and explains the new pattern.
5.  AI does not refactor unrelated code when implementing a localised change.
6.  AI keeps all existing comments and documentation unless the brief explicitly allows edits.
7.  AI follows the file size and complexity limits in section 5.
8.  When AI creates a new file, it must:
    *   Use the correct folder, name, and extension.
    *   Include a short comment at the top stating the purpose of the file and its main responsibility.
9.  AI should avoid adding new dependencies without describing:
    *   Why they are needed.
    *   Where they are used.
    *   Any configuration that is required.
10. AI should use the existing patterns in the codebase for imports, naming, and error handling.

## 12. Code style notes

1.  Prefer named exports. Default exports are allowed for top level route components or root layout components only.
2.  Prefer const function expressions or function declarations consistently. Do not mix styles randomly in the same file.
3.  Avoid global mutable state outside React, services, or explicit state management utilities.
4.  Keep imports ordered and grouped:
    *   Framework imports such as React first.
    *   Third party libraries next.
    *   Local modules last.
5.  Remove console logs and temporary debugging code before committing. If logging is required, use a shared logging utility.

## 13. Changes to this governance

1.  Any structural change to folders, naming conventions, Supabase layout, or environment variable usage must update this file in the same pull request.
2.  If there is a conflict between older documentation and this file, this file takes precedence unless another document states otherwise.
3.  Significant decisions about architecture or process should be recorded in a short `docs/decision-log.md` file with date, summary, and rationale.