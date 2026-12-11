# Workspace Toolkit for Google

<!-- markdownlint-disable MD033 -->
<p align="center">
  <img src="assets/icon.png" width="128" height="128" alt="Workspace Toolkit for Google icon">
</p>
<!-- markdownlint-enable MD033 -->

A Chrome side panel for Google Drive, Docs, Sheets and Slides: one click links and downloads, table conversion, and Markdown with math and diagrams. In Vietnamese and English.

![Manifest V3](https://img.shields.io/badge/manifest-v3-blue.svg?style=flat-square)
[![License: Apache 2.0](https://img.shields.io/badge/License-Apache_2.0-blue.svg?style=flat-square)](LICENSE)
![Vite](https://img.shields.io/badge/Bundler-Vite-646CFF.svg?style=flat-square)
![TypeScript](https://img.shields.io/badge/Language-TypeScript-3178C6.svg?style=flat-square)

---

## Features

**Side panel**

- **This file**: copy a clean link, a Markdown link, a "make a copy" link or a direct download link; download as PDF, Word, Excel, CSV or PowerPoint; send the open doc or sheet into the panel.
- **Tables**: paste cells from Sheets, Markdown, CSV or JSON and copy the table in any of those formats.
- **Write**: Markdown editor with math and Mermaid preview, and a copy button that keeps formatting when pasted into Docs.

**On the page**

**Auto preview** (switch at the top of the panel): selecting Markdown in Docs, or a Markdown cell in Sheets, shows a small preview card without a click; Markdown files in Drive open rendered.

**Google Drive** — Preview `.md`, `.markdown`, and `.txt` files with full Markdown rendering, and dark/light themes.

**Google Docs** — Select any Markdown text in a document and click the floating button to preview it in a side panel. Requires Screen Reader support to be enabled once in Docs (Tools → Accessibility settings).

**Google Sheets** — When a cell contains Markdown content, a preview button appears. Click it to render the cell in a modal overlay. Wrapping content in a ` ```markdown ``` ` block gives the best detection results.

All rendering runs locally: `markdown-it` for parsing, `highlight.js` for syntax, `katex` for math, and `mermaid` for diagrams. No server, no tracking.

---

## Local Setup

You need [Node.js](https://nodejs.org) v22 or later.

```bash
npm install
npm run dev      # watch mode, recompiles on save
```

Then in Chrome:

1. Go to `chrome://extensions`
2. Enable **Developer mode**
3. Click **Load unpacked** and select the `dist/` folder

> The `dist/` folder is what Chrome loads — not the project root.

**Lint and format:**

```bash
npm run lint
npm run format
npm test
```

**Build for release** — normally handled by CI on tag push, but you can run locally:

```bash
npm run build
```

---

## License

Licensed under the [Apache License 2.0](LICENSE). You may use, change and share the code; keep the copyright and the [NOTICE](NOTICE) file, and say which files you changed. The name "Workspace Toolkit for Google" and its logo are not covered: a fork must use its own.
