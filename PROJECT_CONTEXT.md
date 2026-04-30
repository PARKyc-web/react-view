# Project Context

Last updated: 2026-04-30

## Project Summary

This is a Vite + React project for a Notion-like writing interface.

The current app lets a user:

- Browse a mock file list.
- Drag files into a file-card registration area.
- Remove registered file cards.
- Drag files into the body editor as BlockNote `file` blocks.
- Write content in a BlockNote editor.
- Use BlockNote's built-in block editing UI and slash-style editing experience.

## Tech Stack

- React 19
- Vite 8
- Tailwind CSS 4
- shadcn/radix-nova style UI components
- Radix UI primitives
- `@dnd-kit/core` for drag and drop
- `lucide-react` for icons
- BlockNote:
  - `@blocknote/core`
  - `@blocknote/react`
  - `@blocknote/mantine`
  - `@mantine/core`
  - `@mantine/hooks`
  - `@mantine/utils`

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
  - Sends dragged files to the BlockNote editor as file insert requests.
  - Stores the current BlockNote document snapshot in `editorDocument`.

Editor:

- `src/components/editor/DroppableEditor.jsx`
  - Owns the two drop zones:
    - file-card zone: registered cards
    - editor zone: BlockNote body editor
  - Passes file insert requests and document change events to `BlockEditor`.

- `src/components/editor/BlockEditor.jsx`
  - Implemented with the BlockNote editor library.
  - Uses `useCreateBlockNote` from `@blocknote/react`.
  - Renders `BlockNoteView` from `@blocknote/mantine`.
  - Imports BlockNote/Mantine editor styles directly.
  - Receives file insert requests from `App.jsx` and inserts BlockNote `file` blocks.
  - Has this top-of-file comment:

```js
// Implemented with the BlockNote editor library.
```

Removed editor implementation:

- `src/components/editor/RichHtmlEditor.jsx`
  - Removed and replaced by `BlockEditor.jsx`.
  - Do not reintroduce manual `contentEditable` editor logic unless explicitly requested.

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

Dragging a file onto `editor-textarea` creates a file insert request in `App.jsx`.

`BlockEditor.jsx` consumes that request and inserts:

- A BlockNote `file` block.
- A following empty paragraph block.

After insertion, the cursor is moved to the following paragraph.

### BlockNote Editor

The body editor is BlockNote-based.

`App.jsx` stores the current BlockNote document snapshot in `editorDocument`.

The floating `작성하기` button currently displays `editorDocument.length`.

The previous custom `contentEditable` implementation was removed.

## Validation Status

The latest checks passed:

```bash
npm.cmd run lint
npm.cmd run build
```

Build output was successful with Vite.

Known build note:

- BlockNote increases bundle size.
- Vite reports chunk size warnings after BlockNote was added.
- This is not a build failure.
- Consider lazy loading/code splitting if bundle size becomes a concern.

## Browser Testing Note

An earlier attempt to use the Codex in-app browser failed because the Node REPL browser runtime could not start:

```text
Node runtime too old for node_repl: found v22.13.1, requires >= v22.22.0
```

Because of that, browser automation could not be used from this environment. Manual browser testing should be done by opening the running Vite server and refreshing the page.

## Current Git Working Tree Notes

At the time this context was written, the project had uncommitted changes.

Known modified/added areas:

- `PROJECT_CONTEXT.md`
- `package.json`
- `package-lock.json`
- `src/App.jsx`
- `src/components/editor/`
- `src/components/files/`
- `src/components/ui/`
- `src/data/`

Known deleted/replaced file:

- `src/components/editor/RichHtmlEditor.jsx`

Do not assume these changes have been committed.

## Design Direction

The app is now using BlockNote for the Notion-like editor:

- Keep `App.jsx` focused on state orchestration.
- Keep editor behavior in `src/components/editor`.
- Keep file/card behavior in `src/components/files`.
- Avoid putting new feature logic back into one large `App.jsx`.
- Prefer BlockNote APIs for editor changes instead of manual DOM/contenteditable logic.

## Likely Next Improvements

- Add a custom BlockNote schema/block for richer project file cards if the built-in `file` block is not enough.
- Add save/export flow based on `editor.document`.
- Add lazy loading/code splitting for BlockNote if bundle size becomes a concern.
- Add manual browser QA once the browser runtime or local testing environment is available.
