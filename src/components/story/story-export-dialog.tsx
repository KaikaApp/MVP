"use client";

import { useMemo } from "react";
import { FileText, Download, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import type { StoryState } from "@/lib/story/types";
import { buildStorySummaryHtml, buildStorySummaryText } from "@/lib/story/summary";
import { downloadTextFile, exportHtmlToPdfViaPrintWindow } from "@/lib/story/export";

export function StoryExportDialog({ state }: { state: StoryState }) {
  const summaryText = useMemo(() => buildStorySummaryText(state), [state]);
  const summaryHtml = useMemo(() => buildStorySummaryHtml(state), [state]);

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <FileText className="w-4 h-4" />
          Synthèse & Export
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Synthèse & Export</DialogTitle>
          <DialogDescription>
            Une synthèse sobre, imprimable, structurée par périodes.
          </DialogDescription>
        </DialogHeader>

        <div className="rounded-xl border border-kaika-slate-200 bg-kaika-slate-50 p-4 max-h-[50vh] overflow-auto">
          <pre className="whitespace-pre-wrap text-sm leading-relaxed text-kaika-slate-800">
            {summaryText}
          </pre>
        </div>

        <div className="flex flex-col sm:flex-row gap-2 sm:justify-end">
          <Button
            variant="secondary"
            onClick={() => downloadTextFile("kaika-story.txt", summaryText)}
          >
            <Download className="w-4 h-4" />
            Télécharger TXT
          </Button>
          <Button
            variant="premium"
            onClick={() =>
              exportHtmlToPdfViaPrintWindow({
                title: "Kaika — Mode Story",
                html: summaryHtml,
              })
            }
          >
            <Printer className="w-4 h-4" />
            Export PDF
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}






