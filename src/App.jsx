import { useMemo, useRef, useState } from "react";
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
  const [editorDocument, setEditorDocument] = useState([]);
  const [droppedFiles, setDroppedFiles] = useState([]);
  const [activeFile, setActiveFile] = useState(null);
  const [fileInsertRequest, setFileInsertRequest] = useState(null);
  const [isOverCardZone, setIsOverCardZone] = useState(false);
  const [isOverEditor, setIsOverEditor] = useState(false);
  const fileInsertRequestIdRef = useRef(0);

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
    setIsOverEditor(overId === "editor-textarea");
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
      fileInsertRequestIdRef.current += 1;
      setFileInsertRequest({
        id: fileInsertRequestIdRef.current,
        file: draggedFile,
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
    setIsOverEditor(false);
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
              isOverEditor={isOverEditor}
              droppedFiles={droppedFiles}
              fileInsertRequest={fileInsertRequest}
              onEditorChange={setEditorDocument}
              onRemoveFile={handleRemoveDroppedFile}
            />

            <div className="pointer-events-none absolute bottom-5 right-5">
              <Button className="pointer-events-auto rounded-xl bg-blue-600 px-6 py-6 text-base shadow-md hover:bg-blue-700">
                작성하기 ({editorDocument.length})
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
