"use client";

import { useMemo } from "react";
import { FileText, Download, Printer } from "lucide-react";
import { Button } from "@/components/m3/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/m3/ui/dialog";
import type { StoryState } from "@/lib/story/types";
import { buildStorySummaryHtml, buildStorySummaryText } from "@/lib/story/summary";
import { downloadTextFile, exportHtmlToPdfViaPrintWindow } from "@/lib/story/export";

export function StoryExportDialog({ state }: { state: StoryState }) {
  const summaryText = useMemo(() => buildStorySummaryText(state), [state]);
  const summaryHtml = useMemo(() => buildStorySummaryHtml(state), [state]);

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="border-m3-on-night/20 text-m3-on-night hover:bg-m3-on-night/5"
        >
          <FileText aria-hidden="true" />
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

        <div
          className="max-h-[50vh] overflow-auto rounded-[20px] bg-m3-surface-container-lowest p-5"
          tabIndex={0}
          role="region"
          aria-label="Aperçu de la synthèse"
        >
          <pre className="whitespace-pre-wrap font-sans type-body-m text-m3-on-surface">
            {summaryText}
          </pre>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
          <Button
            variant="secondary"
            onClick={() => downloadTextFile("kaika-story.txt", summaryText)}
          >
            <Download aria-hidden="true" />
            Télécharger TXT
          </Button>
          <Button
            variant="default"
            onClick={() =>
              exportHtmlToPdfViaPrintWindow({
                title: "Kaika — Mode Story",
                html: summaryHtml,
              })
            }
          >
            <Printer aria-hidden="true" />
            Export PDF
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}






