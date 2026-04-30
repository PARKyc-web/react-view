# Project Context

Last updated: 2026-04-30

## Project Summary

This is a Vite + React project for a Notion-like writing interface.

The current app lets a user:

- Browse a mock file list.
- Drag files into a file-card registration area.
- Remove registered file cards.
- Drag files into the body editor as non-editable file blocks.
- Write rich HTML content with a Notion-style block editor.
- Insert images into the body editor.
- Use several Notion-like markdown shortcuts while typing.

## Tech Stack

- React 19
- Vite 8
- Tailwind CSS 4
- shadcn/radix-nova style UI components
- Radix UI primitives
- `@dnd-kit/core` for drag and drop
- `lucide-react` for icons

Important commands:

```bash
npm.cmd run dev
npm.cmd run lint
npm.cmd run build
```

On this Windows/PowerShell setup, `npm run ...` can fail because `npm.ps1` is blocked by execution policy. Use `npm.cmd run ...`.

## Current File Structure

Main app:

- `src/App.jsx`
  - Holds app-level state and drag/drop orchestration.
  - Filters mock files.
  - Adds files to the card registration area.
  - Inserts dragged files into the rich body editor as HTML file blocks.

Editor:

- `src/components/editor/DroppableEditor.jsx`
  - Owns the two drop zones:
    - file-card zone: registered cards
    - editor zone: rich HTML body editor
  - Passes body HTML into `RichHtmlEditor`.

- `src/components/editor/RichHtmlEditor.jsx`
  - `contentEditable`-based HTML editor.
  - Supports toolbar buttons for:
    - H1, H2, H3
    - bold, italic
    - bulleted list, numbered list
    - todo checkbox
    - quote
    - divider
    - image insert
  - Supports image paste/drop.
  - Handles Notion-like shortcuts.
  - Handles deleting non-editable file cards with `Backspace`/`Delete`.

File components:

- `src/components/files/FileListPanel.jsx`
  - Left-side file list and search input.

- `src/components/files/DraggableFileItem.jsx`
  - Draggable file row using `useDraggable`.

- `src/components/files/FileCardContent.jsx`
  - Shared file card content UI.

- `src/components/files/DroppedFileCard.jsx`
  - Registered file-card area item.
  - Includes an `X` remove button.

- `src/components/files/DragPreviewCard.jsx`
  - Drag overlay preview.

Data:

- `src/data/mockFiles.js`
  - Mock files used by the UI.

UI primitives:

- `src/components/ui/button.jsx`
- `src/components/ui/badge.jsx`
- `src/components/ui/card.jsx`
- `src/components/ui/input.jsx`
- `src/components/ui/scroll-area.jsx`
- `src/components/ui/separator.jsx`
- `src/components/ui/textarea.jsx`

Note: `button.jsx` and `badge.jsx` export only their components, not variant helpers, because the current ESLint Fast Refresh rule complains when a file exports non-components.

## Important Behaviors

### Dragging Into File Card Area

Dragging a file onto `editor-dropzone` adds it to `droppedFiles`.

Duplicate file registration is prevented by checking `file.id`.

Registered cards can be removed via the `X` button in `DroppedFileCard`.

### Dragging Into Body Editor

Dragging a file onto `editor-textarea` appends an HTML file block into `content`.

The inserted file block:

- Is an `<article>`.
- Has `contenteditable="false"`.
- Has `data-notion-block="file"`.
- Has `data-file-id`.
- Uses `width: 25%`.
- Uses border color `#94a3b8`.
- Is followed by `<p><br></p>` so the cursor can move under the card.

The file block content is intentionally non-editable.

### Rich Editor

The body editor stores HTML in React state as `content`.

`RichHtmlEditor` syncs external `html` into the contenteditable element and moves the caret to the end after external inserts.

Images are inserted as:

```html
<figure>
  <img ... />
</figure>
<p><br></p>
```

### Deleting File Blocks

Inside the rich editor:

- Pressing `Backspace` directly after an inserted file block deletes that file block.
- Pressing `Delete` directly before an inserted file block deletes that file block.

This logic is implemented in `RichHtmlEditor.jsx` via DOM range inspection.

### Notion-like Shortcuts

Shortcuts are triggered on `input` inside the rich editor.

Currently supported:

- `# ` -> empty H1 block
- `#Title` -> H1 containing `Title`
- `## ` -> empty H2 block
- `##Title` -> H2 containing `Title`
- `### ` -> empty H3 block
- `###Title` -> H3 containing `Title`
- `---` -> divider
- `- ` -> bulleted list
- `1. ` -> numbered list
- `> ` -> quote
- `[ ] ` or `[] ` -> todo checkbox

Important implementation note:

The shortcut code handles two browser DOM cases:

- text inside a normal block node, such as `<p>`.
- text directly under the editor root, which happens when typing into an empty `contentEditable`.

This fix was added because shortcuts appeared not to work when the editor was initially empty.

## Validation Status

The latest checks passed:

```bash
npm.cmd run lint
npm.cmd run build
```

Build output was successful with Vite.

## Browser Testing Note

An attempt was made to use the Codex in-app browser, but the Node REPL browser runtime could not start because the available Node version was too old:

```text
Node runtime too old for node_repl: found v22.13.1, requires >= v22.22.0
```

Because of that, browser automation could not be used from this environment. Manual browser testing should be done by opening the running Vite server and refreshing the page.

## Current Git Working Tree Notes

At the time this context was written, the project had uncommitted changes.

Known modified/added areas:

- `index.html`
- `src/App.jsx`
- `src/components/editor/`
- `src/components/files/`
- `src/components/ui/`
- `src/data/`

Do not assume these changes have been committed.

## Design Direction

The app is evolving toward a Notion-like block editor:

- Keep `App.jsx` focused on state orchestration.
- Keep editor behavior in `src/components/editor`.
- Keep file/card behavior in `src/components/files`.
- Prefer block metadata like `data-notion-block` for export or serialization later.
- Avoid putting new feature logic back into one large `App.jsx`.

## Likely Next Improvements

- Add visual slash command menu (`/heading`, `/todo`, `/image`, etc.).
- Add an HTML preview/export panel.
- Normalize/sanitize editor HTML before saving.
- Replace `document.execCommand` with a dedicated editor library if the feature surface grows.
- Add automated editor tests for shortcut transformations.
- Add manual browser QA once the browser runtime or local testing environment is available.
