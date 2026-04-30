import { FileCardContent } from "@/components/files/FileCardContent";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";

export function DroppedFileCard({ file, onRemove }) {
  return (
    <div className="group relative rounded-2xl border border-slate-200 bg-white pr-11 shadow-sm">
      <FileCardContent file={file} />
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        onClick={onRemove}
        aria-label={`${file.name} 삭제`}
        className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:bg-red-50 hover:text-red-600"
      >
        <X className="h-4 w-4" />
      </Button>
    </div>
  );
}
