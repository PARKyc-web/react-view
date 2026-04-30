import { useDroppable } from "@dnd-kit/core";

import { BlockEditor } from "@/components/editor/BlockEditor";
import { DroppedFileCard } from "@/components/files/DroppedFileCard";
import { Separator } from "@/components/ui/separator";

export function DroppableEditor({
  isOverCardZone,
  isOverEditor,
  droppedFiles,
  fileInsertRequest,
  onEditorChange,
  onRemoveFile,
}) {
  const { setNodeRef: setCardZoneRef } = useDroppable({
    id: "editor-dropzone",
  });

  const { setNodeRef: setEditorDropRef } = useDroppable({
    id: "editor-textarea",
  });

  return (
    <div className="flex h-full flex-col gap-4">
      <div
        ref={setCardZoneRef}
        className={`rounded-2xl border-2 border-dashed p-4 transition ${
          isOverCardZone
            ? "border-blue-400 bg-blue-50"
            : "border-slate-200 bg-white"
        }`}
      >
        <div className="mb-3">
          <h2 className="text-base font-semibold text-slate-900">
            파일 카드 영역
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            파일을 여기로 드래그하면 카드로 추가됩니다.
          </p>
        </div>

        <Separator className="mb-3" />

        <div className="space-y-3">
          {droppedFiles.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-8 text-center text-sm text-slate-400">
              아직 추가된 파일이 없습니다.
            </div>
          ) : (
            droppedFiles.map((file) => (
              <DroppedFileCard
                key={file.id}
                file={file}
                onRemove={() => onRemoveFile(file.id)}
              />
            ))
          )}
        </div>
      </div>

      <div
        ref={setEditorDropRef}
        className={`rounded-2xl border-2 border-dashed p-2 transition ${
          isOverEditor
            ? "border-emerald-400 bg-emerald-50"
            : "border-slate-200 bg-white"
        }`}
      >
        <div className="px-2 pb-2">
          <h3 className="text-sm font-semibold text-slate-900">본문 작성</h3>
          <p className="mt-1 text-xs text-slate-500">
            BlockNote 기반 에디터로 텍스트, 이미지, 파일 블록을 작성합니다.
          </p>
        </div>

        <BlockEditor
          fileInsertRequest={fileInsertRequest}
          onChange={onEditorChange}
        />
      </div>
    </div>
  );
}
