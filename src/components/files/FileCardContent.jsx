import { FileText, Minus, Plus } from "lucide-react";

export function FileCardContent({ file }) {
  return (
    <div className="flex items-start gap-3 p-3">
      <div className="rounded-xl bg-slate-100 p-2">
        <FileText className="h-4 w-4 text-slate-700" />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <p className="truncate text-sm font-medium text-slate-900">
            {file.name}
          </p>

          <div className="flex shrink-0 items-center gap-2">
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-green-600">
              <Plus className="h-3 w-3" />
              {file.added}
            </span>

            <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-500">
              <Minus className="h-3 w-3" />
              {file.removed}
            </span>
          </div>
        </div>

        <p className="mt-1 text-xs text-slate-500">{file.type}</p>
      </div>
    </div>
  );
}
