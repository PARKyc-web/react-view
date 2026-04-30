import { FileCardContent } from "@/components/files/FileCardContent";

export function DragPreviewCard({ file }) {
  if (!file) return null;

  return (
    <div className="w-[280px] rounded-2xl border border-blue-200 bg-white shadow-lg">
      <FileCardContent file={file} />
    </div>
  );
}
