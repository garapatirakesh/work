# ASK Architect (AI-Powered Diagramming)

A high-fidelity AI-powered diagramming tool featuring "Diagram-as-Code", AI-powered generation, and a modern technical design.

## Features
- **Diagram-as-Code**: Define diagrams using text DSL (e.g., `Node > Node`).
- **AI Generation**: Type natural language prompts to auto-generate diagrams (powered by `gpt-4o`).
- **Unified Workspace**: Full Markdown + Canvas editor in a split-pane layout.
- **Architect Aesthetics**: Pill-shaped technical nodes, Inter font, and polished UI.

## Local Development
1. Clone the repo.
2. `npm install`
3. Create a `.env` file with `VITE_OPENAI_API_KEY=your_key`.
4. `npm run dev`

## Deployment

### Vercel (Recommended)
1. Fork this repository.
2. Import the project into Vercel.
3. Add the **Environment Variable**: `VITE_OPENAI_API_KEY`.
4. Vercel will auto-detect Vite and deploy.
5. (Optional) Check `vercel.json` ensures SPA rewrites.

### Netlify
1. Drag and drop the `dist/` folder manually, or connect via Git.
2. Set Build Command: `npm run build`.
3. Set Publish Directory: `dist`.
4. Add Environment Variable: `VITE_OPENAI_API_KEY`.

### Security Note
Since this is a client-side prototype, the API Key is exposed in the browser bundle. **Do not use your main production key**. Set hard limits on the key usage or move the API call to a backend function (e.g., Vercel Functions) for production.
