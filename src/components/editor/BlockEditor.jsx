// Implemented with the BlockNote editor library.
import { useEffect } from "react";
import "@blocknote/core/fonts/inter.css";
import { useCreateBlockNote } from "@blocknote/react";
import { BlockNoteView } from "@blocknote/mantine";
import "@blocknote/mantine/style.css";

export function BlockEditor({ fileInsertRequest, onChange }) {
  const editor = useCreateBlockNote({
    initialContent: [
      {
        type: "paragraph",
      },
    ],
  });

  useEffect(() => {
    if (!fileInsertRequest) return;

    const fileBlockId = `file-${fileInsertRequest.file.id}-${fileInsertRequest.id}`;
    const nextBlockId = `after-file-${fileInsertRequest.file.id}-${fileInsertRequest.id}`;
    const referenceBlock = getCurrentBlock(editor);

    editor.transact(() => {
      editor.insertBlocks(
        [
          {
            id: fileBlockId,
            type: "file",
            props: {
              name: fileInsertRequest.file.name,
              url: "",
              caption: `${fileInsertRequest.file.type} | +${fileInsertRequest.file.added} / -${fileInsertRequest.file.removed}`,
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
    <div className="min-h-[320px] overflow-hidden rounded-2xl border border-slate-200 bg-white text-left">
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
