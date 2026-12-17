# OptiLLM (Day 1 + Day 2 merged)

React + TypeScript + Vite frontend and Express + TypeScript backend.

- **Day 1:** landing page, navigation, `/api/health` endpoint.
- **Day 2:** workload intake form (saved in the browser) + optional plain-English AI extraction.

## Project structure
```
optillm/
├─ package.json              root scripts (install:all, dev, build)
├─ .vscode/tasks.json        one-click "run client + server" task
├─ PROMPTS.md                AI extraction prompt notes
├─ BUILD_LOG.md
├─ client/                   React + Vite  (http://localhost:5173)
│  └─ src/
│     ├─ App.tsx             Navbar + Home + Intake + Footer
│     ├─ components/         Navbar.tsx, Footer.tsx
│     ├─ pages/              Home.tsx (Day 1), Intake.tsx + Intake.css (Day 2)
│     ├─ services/intakeApi.ts
│     └─ types/workload.ts
└─ server/                   Express API   (http://localhost:5000)
   ├─ .env / .env.example
   └─ src/server.ts          /, /api/health, /api/intake/parse
```

## Requirements
Node.js 18+ (LTS recommended) and npm.

## Run in VS Code
1. `File > Open Folder…` and choose the `optillm` folder.
2. Open the terminal: `Terminal > New Terminal` (Ctrl + `).
3. Install everything once:
   ```bash
   npm run install:all
   ```
4. Start frontend and backend together:
   ```bash
   npm run dev
   ```
   (Or press `Ctrl+Shift+B` to run the **OptiLLM: run client + server** task.)
5. Open http://localhost:5173 in your browser.
6. Check the API: http://localhost:5000/api/health

To run them separately, use two terminals: `npm run dev:client` and `npm run dev:server`.

## Optional: enable AI extraction
Open `server/.env` and set `OPENAI_API_KEY=your_key`, then restart `npm run dev`.
Never put the key in any `client` file or commit `server/.env`. Without a key, manual entry works normally and the AI button shows a setup message.

## Test checklist
1. Landing page loads; "Get started" scrolls to Workload intake.
2. Add a second workload; change provider, model, task type, quality.
3. Enter repeated-prefix and batch-eligible percentages.
4. Refresh the browser. The workloads should remain.
5. With a key: try the plain-English example. Edited AI-inferred fields lose their marker.
6. Without a key: AI button shows a message; manual entry still works.

## Troubleshooting
- **Port in use:** change `PORT` in `server/.env` (and `VITE_API_URL` if you set one for the client).
- **`concurrently` not found:** run `npm run install:all` from the project root.
- **CORS error:** `CLIENT_ORIGIN` in `server/.env` must match the URL Vite shows (default `http://localhost:5173`).

Model names are editable examples, not a verified live catalogue. Dashboard values on the landing page are illustrative, not live pricing.
