# Project Context

Last updated: 2026-05-06

## Snapshot

This is a Vite + React app for a Notion-like writing workflow.

The app currently has:

- A searchable mock file list on the left.
- Drag-and-drop using `@dnd-kit/core`.
- A file-card registration drop zone.
- A BlockNote editor drop zone.
- Registered file cards with remove buttons.
- Drag preview cards.
- BlockNote code block insertion when dragging a file into the editor.

## Tech Stack

- React 19
- Vite 8
- Tailwind CSS 4
- shadcn/radix-nova style UI components
- Radix UI primitives
- `@dnd-kit/core`
- `lucide-react`
- BlockNote:
  - `@blocknote/core`
  - `@blocknote/react`
  - `@blocknote/mantine`
- Mantine support packages:
  - `@mantine/core`
  - `@mantine/hooks`
  - `@mantine/utils`

Useful commands on this Windows/PowerShell setup:

```bash
npm.cmd run dev
npm.cmd run lint
npm.cmd run build
```

Use `npm.cmd`, not `npm`, because `npm.ps1` can be blocked by PowerShell execution policy.

## Current Git/Workspace State

At the time this document was written, the working tree had uncommitted changes:

- `PROJECT_CONTEXT.md` modified.
- `src/components/editor/BlockEditor.jsx` modified.
- `src/components/editor/block-editor.css` untracked/new.

Earlier work in this repository also introduced BlockNote dependencies and editor/file component structure. Do not assume anything is committed.

## Main Flow

### `src/App.jsx`

Top-level orchestration component.

State:

- `selectedFileId`
- `search`
- `editorDocument`
- `droppedFiles`
- `activeFile`
- `fileInsertRequest`
- `isOverCardZone`
- `isOverEditor`

Important behavior:

- Filters `mockFiles` by `search`.
- Uses `DndContext` with `PointerSensor`.
- Dragging a file over:
  - `editor-dropzone` highlights the file-card area.
  - `editor-textarea` highlights the editor area.
- Dropping on `editor-dropzone` adds the file to `droppedFiles`, with duplicate prevention by `file.id`.
- Dropping on `editor-textarea` increments `fileInsertRequestIdRef` and sets:

```js
{
  id: fileInsertRequestIdRef.current,
  file: draggedFile
}
```

This request is consumed by `BlockEditor`.

The floating button currently displays:

```jsx
작성하기 ({editorDocument.length})
```

PowerShell may display Korean text as mojibake, but Node UTF-8 checks showed the files are stored correctly.

## Editor Components

### `src/components/editor/DroppableEditor.jsx`

Owns the two drop zones:

- `editor-dropzone`: file card registration area.
- `editor-textarea`: BlockNote editor area.

Props:

- `isOverCardZone`
- `isOverEditor`
- `droppedFiles`
- `fileInsertRequest`
- `onEditorChange`
- `onRemoveFile`

It renders:

- Registered file cards using `DroppedFileCard`.
- The BlockNote editor through `BlockEditor`.

### `src/components/editor/BlockEditor.jsx`

Implemented with BlockNote.

Top comment:

```js
// Implemented with the BlockNote editor library.
```

Imports:

- `@blocknote/core/fonts/inter.css`
- `useCreateBlockNote` from `@blocknote/react`
- `BlockNoteView` from `@blocknote/mantine`
- `@blocknote/mantine/style.css`
- local override: `@/components/editor/block-editor.css`

Initial content:

```js
[
  {
    type: "paragraph",
  },
]
```

When `fileInsertRequest` changes, it inserts two blocks after the current block:

1. A BlockNote `codeBlock`.
2. A following empty `paragraph`.

The inserted code block content is:

```text
FileName FileName
+added / -removed
```

Example:

```text
feature-login.md feature-login.md
+7 / -2
```

After insertion:

- The editor is focused.
- The cursor moves to the empty paragraph after the code block.
- `onChange(editor.document)` is called.

### `src/components/editor/block-editor.css`

Local BlockNote CSS override.

Currently overrides code block styling:

```css
.bn-block-content[data-content-type="codeBlock"] {
  background-color: #f4f4f4;
  color: #111827;
}

.bn-block-content[data-content-type="codeBlock"] > div > select {
  color: #111827;
}
```

This exists because BlockNote's default code block is black. The desired code block background is `#f4f4f4`.

## File Components

### `src/components/files/FileListPanel.jsx`

Left-side file list card.

Uses:

- `FolderOpen`
- `Search`
- `Input`
- `ScrollArea`
- `DraggableFileItem`

Receives filtered file list and search handlers from `App.jsx`.

### `src/components/files/DraggableFileItem.jsx`

Wraps each file row with `useDraggable`.

Draggable ID:

```js
`file-${file.id}`
```

Drag data:

```js
{
  type: "file",
  file,
}
```

### `src/components/files/FileCardContent.jsx`

Shared visual content for file cards.

Displays:

- File icon.
- File name.
- Added count in green.
- Removed count in red.
- File type.

### `src/components/files/DroppedFileCard.jsx`

Registered file card shown in the file-card drop zone.

Includes:

- `FileCardContent`
- `X` remove button
- `aria-label={`${file.name} 삭제`}`

### `src/components/files/DragPreviewCard.jsx`

Drag overlay preview for active dragged file.

## Data

### `src/data/mockFiles.js`

Current mock data:

```js
[
  { id: "1", name: "feature-login.md", type: "Markdown", added: 7, removed: 2 },
  { id: "2", name: "api-user-spec.txt", type: "Text", added: 3, removed: 0 },
  { id: "3", name: "notion-summary-draft.md", type: "Markdown", added: 12, removed: 5 },
  { id: "4", name: "devlog-2026-04-17.md", type: "Markdown", added: 1, removed: 1 },
]
```

## Styling

### `src/App.css`

Main Tailwind/shadcn CSS entry.

Imports:

- `tailwindcss`
- `tw-animate-css`
- `shadcn/tailwind.css`
- `@fontsource-variable/geist`

Defines shadcn CSS variables and base layer.

### `src/index.css`

Older template-style CSS remains in the project but is not currently imported.

`src/main.jsx` imports `./App.css` and comments out `./index.css`.

## UI Primitives

Located in `src/components/ui`.

Current UI files:

- `badge.jsx`
- `button.jsx`
- `card.jsx`
- `input.jsx`
- `scroll-area.jsx`
- `separator.jsx`
- `textarea.jsx`

Important note:

- `button.jsx` exports only `Button`.
- `badge.jsx` exports only `Badge`.
- Variant helper exports were removed earlier because the current ESLint Fast Refresh rule complains when files export non-components.

## Validation Status

Latest validation run passed:

```bash
npm.cmd run lint
npm.cmd run build
```

Build note:

- Build succeeds.
- Vite reports chunk size warnings due to BlockNote/Mantine bundle size.
- This warning is expected for now.
- Consider lazy loading/code splitting if bundle size becomes important.

## Browser Testing Note

Previous in-app browser automation failed because the Node REPL browser runtime required a newer Node version:

```text
Node runtime too old for node_repl: found v22.13.1, requires >= v22.22.0
```

Manual browser testing is preferred unless the local browser runtime is upgraded.

## Design Direction

Keep the code organized by responsibility:

- `App.jsx`: state and drag/drop orchestration.
- `src/components/editor`: BlockNote/editor behavior.
- `src/components/files`: file list, draggable items, cards, drag preview.
- `src/components/ui`: reusable shadcn-style primitives.
- `src/data`: mock data.

Prefer BlockNote APIs for editor behavior. Avoid returning to custom manual `contentEditable` logic unless explicitly requested.

## Likely Next Improvements

- Add a custom BlockNote block for the dragged file summary instead of using `codeBlock`.
- Add export/save flow based on `editor.document`.
- Add visual polish for code block summaries.
- Add lazy loading/code splitting for BlockNote.
- Add browser/manual QA steps once local browser testing works.
