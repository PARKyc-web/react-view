import { lazy, Suspense } from "react";
import { useDroppable } from "@dnd-kit/core";

const BlockEditor = lazy(() =>
  import("@/components/editor/BlockEditor").then((module) => ({
    default: module.BlockEditor,
  }))
);

export function DroppableEditor({
  isOverEditor,
  fileInsertRequest,
  onEditorChange,
}) {
  const { setNodeRef: setEditorDropRef } = useDroppable({
    id: "editor-textarea",
  });

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden">
      <div
        ref={setEditorDropRef}
        className={`flex h-full min-h-0 flex-col rounded-2xl border-2 border-dashed p-2 transition ${
          isOverEditor
            ? "border-emerald-400 bg-emerald-50"
            : "border-slate-200 bg-white"
        }`}
      >
        <div className="px-2 pb-2">
          <h3 className="text-sm font-semibold text-slate-900">본문 작성</h3>
          <p className="mt-1 text-xs text-slate-500">
            파일을 드롭하면 문서에 파일 요약 블록이 추가됩니다.
          </p>
        </div>

        <div className="min-h-0 flex-1 overflow-hidden">
          <Suspense fallback={<EditorLoadingFallback />}>
            <BlockEditor
              fileInsertRequest={fileInsertRequest}
              onChange={onEditorChange}
            />
          </Suspense>
        </div>
      </div>
    </div>
  );
}

function EditorLoadingFallback() {
  return (
    <div className="h-full min-h-[320px] rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-400">
      Loading editor...
    </div>
  );
}
