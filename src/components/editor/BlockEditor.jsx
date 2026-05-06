// Implemented with the BlockNote editor library.
import { useEffect } from "react";
import "@blocknote/core/fonts/inter.css";
import { BlockNoteSchema, defaultBlockSpecs } from "@blocknote/core";
import { createReactBlockSpec, useCreateBlockNote } from "@blocknote/react";
import { BlockNoteView } from "@blocknote/mantine";
import "@blocknote/mantine/style.css";
import "@/components/editor/block-editor.css";

const FileSummaryBlock = createReactBlockSpec(
  {
    type: "fileSummary",
    propSchema: {
      name: {
        default: "",
      },
      path: {
        default: "",
      },
      added: {
        default: 0,
      },
      removed: {
        default: 0,
      },
      status: {
        default: "modified",
      },
    },
    content: "none",
  },
  {
    render: ({ block }) => (
      <div className="file-summary-block">
        <div className="file-summary-name">📄 {block.props.name}</div>
        <div className="file-summary-path">- {block.props.path}</div>
        <div className="file-summary-meta">
          <span className="file-summary-added">+{block.props.added}</span>
          <span className="file-summary-removed">-{block.props.removed}</span>
          <span className="file-summary-status">{block.props.status}</span>
        </div>
      </div>
    ),
  }
);

const schema = BlockNoteSchema.create({
  blockSpecs: {
    ...defaultBlockSpecs,
    fileSummary: FileSummaryBlock(),
  },
});

export function BlockEditor({ fileInsertRequest, onChange }) {
  const editor = useCreateBlockNote({
    schema,
    initialContent: [
      {
        type: "paragraph",
      },
    ],
  });

  useEffect(() => {
    if (!fileInsertRequest) return;

    const summaryBlockId = `file-summary-${fileInsertRequest.file.id}-${fileInsertRequest.id}`;
    const nextBlockId = `after-file-${fileInsertRequest.file.id}-${fileInsertRequest.id}`;
    const referenceBlock = getCurrentBlock(editor);

    editor.transact(() => {
      editor.insertBlocks(
        [
          {
            id: summaryBlockId,
            type: "fileSummary",
            props: {
              name: fileInsertRequest.file.name,
              path: fileInsertRequest.file.path || fileInsertRequest.file.name,
              added: fileInsertRequest.file.added,
              removed: fileInsertRequest.file.removed,
              status: fileInsertRequest.file.status || "modified",
            },
          },
          {
            id: nextBlockId,
            type: "paragraph",
          },
        ],
        referenceBlock,
        "after"
      );
    });

    editor.focus();
    editor.setTextCursorPosition(nextBlockId, "start");
    onChange(editor.document);
  }, [editor, fileInsertRequest, onChange]);

  return (
    <div className="block-editor-shell h-full min-h-[320px] overflow-hidden rounded-2xl border border-slate-200 bg-white text-left">
      <BlockNoteView
        editor={editor}
        onChange={() => onChange(editor.document)}
        theme="light"
      />
    </div>
  );
}

function getCurrentBlock(editor) {
  try {
    return editor.getTextCursorPosition().block;
  } catch {
    return editor.document.at(-1) || editor.document[0];
  }
}
