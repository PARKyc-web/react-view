import { FolderOpen, Search } from "lucide-react";

import { DraggableFileItem } from "@/components/files/DraggableFileItem";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";

export function FileListPanel({
  files,
  search,
  selectedFileId,
  onSearchChange,
  onSelectFile,
}) {
  return (
    <Card className="overflow-hidden rounded-2xl border-slate-200 shadow-sm">
      <CardHeader className="gap-3">
        <div className="flex items-center gap-2">
          <FolderOpen className="h-5 w-5 text-slate-700" />
          <CardTitle className="text-lg">파일 목록</CardTitle>
        </div>
        <CardDescription>
          파일을 오른쪽 작성 영역으로 드래그하세요.
        </CardDescription>

        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            type="text"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="파일 검색"
            className="rounded-xl bg-slate-50 pl-9"
          />
        </div>
      </CardHeader>

      <Separator />

      <CardContent className="p-0">
        <ScrollArea className="h-[calc(100vh-210px)]">
          <div className="space-y-2 p-3">
            {files.map((file) => (
              <DraggableFileItem
                key={file.id}
                file={file}
                isSelected={selectedFileId === file.id}
                onClick={() => onSelectFile(file.id)}
              />
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
