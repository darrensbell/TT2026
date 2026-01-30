# MIGRATION PROTOCOL: Preview to Firebase Production

**Status:** Ready for Deployment  
**Target:** Firebase Hosting  
**Engine:** Vite / React / TypeScript

Follow these steps exactly to move the application from the AI Studio sandbox to your production environment.

---

## 1. Environment Variable Configuration

Firebase Hosting serves static assets. Since there is no runtime server to read `process.env`, Vite injects variables at **build time**.

1.  Create a file named `.env.production` in the project root.
2.  Add the following variables (ensure you use the `VITE_` prefix):

```env
VITE_SUPABASE_URL=https://peebofuxrdjjhlvhglmy.supabase.co
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
VITE_GEMINI_API_KEY=your_gemini_api_key
```

_Note: The app logic in `src/supabaseClient/client.ts` and `ai/core/client.ts` is already configured to prioritize these variables._

---

## 2. Configuration File Fixes (CommonJS Conflict)

Ensure your build tool configuration files use the `.cjs` extension to avoid the `ReferenceError: module is not defined` error in ESM projects:

1. Rename `postcss.config.js` to `postcss.config.cjs`.
2. Rename `tailwind.config.js` to `tailwind.config.cjs`.

The content remains the same, but the extension tells Node.js to treat them as CommonJS modules.

---

## 3. Dependencies & Build

1.  Open your terminal in the project folder.
2.  Install all required packages:
    ```bash
    npm install
    ```
3.  Execute the production build:
    ```bash
    npm run build
    ```
    This command runs `tsc` and `vite build`. It creates a `dist/` folder. **This folder contains the actual website to be uploaded.**

---

## 4. Firebase Initialization

If you haven't initialized Firebase in this folder:

1.  Install Firebase CLI: `npm install -g firebase-tools`
2.  Login: `firebase login`
3.  Initialize: `firebase init hosting`
    - **Public directory:** `dist`
    - **Configure as single-page app:** Yes
    - **GitHub Action deploys:** No
    - **Overwrite index.html:** No

---

## 5. Deployment

Run the deployment command:

```bash
firebase deploy --only hosting
```

---

## 6. Post-Migration Verification

- **White Screen:** If you see a white screen, check the browser console. If it says `404 Not Found` for `/src/index.tsx`, your `index.html` is likely the sandbox version. Ensure you are using the production-ready `index.html` that points to the bundled assets.
- **API Key Errors:** If Supabase or AI features fail, verify that the `.env.production` file was present _during_ the `npm run build` step. If you change keys, you must rebuild.
- **Routing:** Deep links (e.g., `/event/Hamilton`) require the `rewrites` section in `firebase.json` to point to `/index.html`.
