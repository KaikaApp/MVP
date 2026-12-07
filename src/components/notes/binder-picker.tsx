"use client";

/**
 * Choix du classeur (ou chapitre) où ranger une note.
 */
import { useEffect, useMemo } from "react";
import { FolderOpen, Check, FolderX } from "lucide-react";
import { useBindersStore } from "@/lib/stores/binders";
import { binderOptions, type BinderOption } from "@/lib/notes/binders";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/m3/ui/dialog";
import { cn } from "@/lib/utils";

/** Classeurs et chapitres de la personne, chargés à la demande. */
export function useBinderOptions(): BinderOption[] {
  const rows = useBindersStore((s) => s.rows);
  const fetchBinders = useBindersStore((s) => s.fetchBinders);
  useEffect(() => {
    if (useBindersStore.getState().rows.length === 0) void fetchBinders();
  }, [fetchBinders]);
  return useMemo(() => binderOptions(rows), [rows]);
}

export function binderLabel(options: BinderOption[], id: string | null | undefined): string | null {
  if (!id) return null;
  return options.find((o) => o.id === id)?.label ?? null;
}

/** Liste déroulante compacte (formulaire d'édition). */
export function BinderSelect({
  value,
  onChange,
  id = "note-binder-select",
}: {
  value: string | null;
  onChange: (binderId: string | null) => void;
  id?: string;
}) {
  const options = useBinderOptions();
  const known = !value || options.some((o) => o.id === value);
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="block type-label-l text-m3-on-surface-variant">
        Classeur
      </label>
      <div className="relative">
        <FolderOpen
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-m3-on-surface-variant"
          aria-hidden="true"
        />
        <select
          id={id}
          value={value ?? ""}
          onChange={(e) => onChange(e.target.value || null)}
          className="h-12 w-full appearance-none rounded-[16px] border border-m3-outline-variant bg-transparent pl-9 pr-4 type-body-m text-m3-on-surface focus:border-m3-primary focus:outline-none"
        >
          <option value="">Aucun classeur</option>
          {!known && value && <option value={value}>Classeur indisponible</option>}
          {options.map((o) => (
            <option key={o.id} value={o.id}>
              {`${"  ".repeat(o.depth)}${o.icon ? `${o.icon} ` : ""}${o.label}`}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

/** Fenêtre « Ranger dans un classeur ». */
export function BinderPickerDialog({
  open,
  onOpenChange,
  value,
  onSelect,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  value: string | null;
  onSelect: (binderId: string | null) => void;
}) {
  const options = useBinderOptions();
  const choose = (id: string | null) => {
    onSelect(id);
    onOpenChange(false);
  };
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Ranger dans un classeur</DialogTitle>
          <DialogDescription>La note reste visible dans « Mes notes ».</DialogDescription>
        </DialogHeader>
        <div className="max-h-[50vh] space-y-1 overflow-y-auto" role="listbox" aria-label="Classeurs">
          <PickerRow
            selected={!value}
            onClick={() => choose(null)}
            icon={<FolderX className="h-4 w-4" aria-hidden="true" />}
            label="Aucun classeur"
            depth={0}
          />
          {options.map((o) => (
            <PickerRow
              key={o.id}
              selected={value === o.id}
              onClick={() => choose(o.id)}
              icon={<span aria-hidden="true">{o.icon ?? "📁"}</span>}
              label={o.depth === 0 ? o.label : o.label.split(" › ").pop() ?? o.label}
              depth={o.depth}
            />
          ))}
          {options.length === 0 && (
            <p className="px-3 py-4 type-body-m text-m3-on-surface-variant">
              Aucun classeur pour l&apos;instant. Crée-en un depuis « Mes classeurs ».
            </p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

function PickerRow({
  selected,
  onClick,
  icon,
  label,
  depth,
}: {
  selected: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
  depth: number;
}) {
  return (
    <button
      type="button"
      role="option"
      aria-selected={selected}
      onClick={onClick}
      style={{ paddingLeft: `${12 + depth * 20}px` }}
      className={cn(
        "state-layer flex h-11 w-full items-center gap-3 rounded-full pr-3 text-left type-body-l",
        selected ? "bg-m3-secondary-container text-m3-on-secondary-container" : "text-m3-on-surface"
      )}
    >
      <span className="flex w-5 justify-center">{icon}</span>
      <span className="min-w-0 flex-1 truncate">{label}</span>
      {selected && <Check className="h-4 w-4" aria-hidden="true" />}
    </button>
  );
}
