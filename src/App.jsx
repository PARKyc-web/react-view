import { useMemo, useState } from "react";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";

import { DroppableEditor } from "@/components/editor/DroppableEditor";
import { DragPreviewCard } from "@/components/files/DragPreviewCard";
import { FileListPanel } from "@/components/files/FileListPanel";
import { Button } from "@/components/ui/button";
import { mockFiles } from "@/data/mockFiles";

export default function App() {
  const [selectedFileId, setSelectedFileId] = useState(mockFiles[0].id);
  const [search, setSearch] = useState("");
  const [content, setContent] = useState("");
  const [droppedFiles, setDroppedFiles] = useState([]);
  const [activeFile, setActiveFile] = useState(null);
  const [isOverCardZone, setIsOverCardZone] = useState(false);
  const [isOverTextarea, setIsOverTextarea] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 6,
      },
    })
  );

  const filteredFiles = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    if (!keyword) return mockFiles;

    return mockFiles.filter((file) =>
      file.name.toLowerCase().includes(keyword)
    );
  }, [search]);

  const handleDragStart = (event) => {
    const file = event.active.data.current?.file;
    setActiveFile(file || null);
  };

  const handleDragOver = (event) => {
    const overId = event.over?.id;

    setIsOverCardZone(overId === "editor-dropzone");
    setIsOverTextarea(overId === "editor-textarea");
  };

  const handleDragEnd = (event) => {
    const draggedFile = event.active.data.current?.file;
    const overId = event.over?.id;

    if (draggedFile && overId === "editor-dropzone") {
      setDroppedFiles((prev) => {
        const exists = prev.some((item) => item.id === draggedFile.id);
        if (exists) return prev;
        return [...prev, draggedFile];
      });
    }

    if (draggedFile && overId === "editor-textarea") {
      setContent((prev) => {
        const fileHtml = createFileEmbedHtml(draggedFile);
        const prefix = prev.trim() ? `${prev}<p><br></p>` : "";
        return `${prefix}${fileHtml}`;
      });
    }

    resetDragState();
  };

  const handleRemoveDroppedFile = (fileId) => {
    setDroppedFiles((prev) => prev.filter((file) => file.id !== fileId));
  };

  const resetDragState = () => {
    setActiveFile(null);
    setIsOverCardZone(false);
    setIsOverTextarea(false);
  };

  return (
    <div className="h-screen bg-slate-50 p-4 md:p-6">
      <DndContext
        sensors={sensors}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
        onDragCancel={resetDragState}
      >
        <div className="grid h-full grid-cols-1 gap-4 md:grid-cols-[340px_1fr]">
          <FileListPanel
            files={filteredFiles}
            search={search}
            selectedFileId={selectedFileId}
            onSearchChange={setSearch}
            onSelectFile={setSelectedFileId}
          />

          <div className="relative flex h-full flex-col">
            <DroppableEditor
              isOverCardZone={isOverCardZone}
              isOverTextarea={isOverTextarea}
              droppedFiles={droppedFiles}
              content={content}
              onContentChange={setContent}
              onRemoveFile={handleRemoveDroppedFile}
            />

            <div className="pointer-events-none absolute bottom-5 right-5">
              <Button className="pointer-events-auto rounded-xl bg-blue-600 px-6 py-6 text-base shadow-md hover:bg-blue-700">
                작성하기
              </Button>
            </div>
          </div>
        </div>

        <DragOverlay>
          <DragPreviewCard file={activeFile} />
        </DragOverlay>
      </DndContext>
    </div>
  );
}

function createFileEmbedHtml(file) {
  return `
    <article contenteditable="false" data-notion-block="file" data-file-id="${escapeHtml(file.id)}" style="width: 25%; max-width: 100%; border: 1px solid #94a3b8; border-radius: 12px; padding: 12px; margin: 8px 0; background: #ffffff;">
      <strong>${escapeHtml(file.name)}</strong>
      <div style="margin-top: 4px; color: #64748b; font-size: 13px;">${escapeHtml(file.type)}</div>
      <div style="margin-top: 8px; font-size: 13px;">
        <span style="color: #16a34a; font-weight: 600;">+${file.added}</span>
        <span style="color: #ef4444; font-weight: 600; margin-left: 8px;">-${file.removed}</span>
      </div>
    </article>
    <p><br></p>
  `;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
