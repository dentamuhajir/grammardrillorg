# Grammar Drill

![Grammar Drill — Free English Grammar Practice](public/og-image.png)

A calm, interactive web app for understanding how English grammar fits together—through connected sentence patterns, live tense comparisons, real-life playbooks, and contextual reading.

**[www.grammardrill.org](https://www.grammardrill.org)** · **[About](https://www.grammardrill.org/about)** · **[Changelog](CHANGELOG.md)** · **[Support on Ko-fi](https://ko-fi.com/X2A02C00D2)**

---

## Core Modes

- **Practice** — Build complete sentences from word cues or drill **28 grammar topics** across fill-in and sentence-building exercises, complete with word-level feedback, voice input, audio playback, and optional **Try it yourself** AI prompts.
- **12 Tenses** — Compare all 12 English tenses side by side across verbal, nominal, and passive forms with interactive timelines, signal words, and common pitfalls.
- **Playbooks** — Map practical grammar patterns to real-life situations (job interviews, meetings, progress updates, travel), generate custom scenarios, and practice 3-turn guided AI conversations.
- **Reading Lab** — Paste an English passage (up to 5,000 characters) to analyze key grammar constructions in context and practice identifying tags sentence by sentence.

## Highlights

- **Bilingual Learning (EN / ID)** — Full interface and explanations in English (`https://www.grammardrill.org`) and Indonesian (`https://www.grammardrill.org/id`).
- **Offline-Ready PWA** — Installable on desktop and mobile home screens. Core grammar exercises, 12 Tenses, and built-in Playbooks work offline.
- **Quiet, Customizable UI** — System, Light, and Dark modes paired with four calm accent palettes (*Teal*, *Orange*, *Indigo*, and *Rose*).
- **Free & Ad-Free** — A personal, non-commercial learning project shared freely with other English learners.

---

## Local Development

Built with **React 18**, **TypeScript**, and **Vite** (Node.js 20+).

```bash
npm install
npm run dev
```

### Optional AI Environment

Core grammar drills, Tenses Explorer, and built-in Playbooks run 100% locally in the browser without API keys. To enable AI features locally (*Try it yourself*, *Playbook AI Practice*, and *Reading Lab AI analysis*), create a `.env.local` file:

```dotenv
GROQ_API_KEY=your_groq_api_key
GEMINI_API_KEY=your_gemini_api_key
```

### Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start the local development server |
| `npm test` | Run the grammar, routing, i18n, and UI test suite |
| `npm run typecheck` | Run TypeScript type checking |
| `npm run build` | Build the production bundle and prerendered static routes into `dist/` |

---

## Project Structure

```text
src/
  grammar/   # Sentence generators, answer checkers, 28 topic guides, 12 tenses & playbooks
  i18n/      # English & Indonesian locale context
  ui/        # Practice, Tenses, Playbooks, Reading Lab & theme components
api/         # Serverless AI endpoints (Reading Lab & guided tutor)
scripts/     # Static route prerendering, sitemap, PWA & SEO metadata generators
tests/       # Automated unit and interaction tests
```

---

## Author

Created by **[Denta Muhajir](https://www.grammardrill.org/about)** · [grammardrill.org](https://www.grammardrill.org)
