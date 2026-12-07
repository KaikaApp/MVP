"use client";

/**
 * Réglages d'Emma (emma_preferences) : ton de la conversation et sujets
 * qu'elle n'amènera pas d'elle-même. L'edge function emma-chat les lit à
 * chaque réponse, sur le web comme sur mobile.
 */
import { useEffect, useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import { Check, Plus, SlidersHorizontal, X } from "lucide-react";
import { toast } from "sonner";
import { PageHeader, Skeleton, enterUp } from "@/components/m3";
import { Button } from "@/components/m3/ui/button";
import { Input } from "@/components/m3/ui/input";
import { useEmmaStore } from "@/lib/stores/emma";
import {
  EMMA_MAX_AVOIDED_TOPICS,
  EMMA_TONES,
  EMMA_TOPIC_MAX_LENGTH,
  type EmmaPreferences,
  type EmmaTone,
} from "@/lib/emma/types";
import { cn } from "@/lib/utils";

export default function EmmaSettingsPage() {
  const preferences = useEmmaStore((s) => s.preferences);
  const loaded = useEmmaStore((s) => s.preferencesLoaded);
  const loadPreferences = useEmmaStore((s) => s.loadPreferences);
  const savePreferences = useEmmaStore((s) => s.savePreferences);

  const [draft, setDraft] = useState<EmmaPreferences | null>(null);
  const [topic, setTopic] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    void loadPreferences();
  }, [loadPreferences]);

  const value = draft ?? preferences;
  const full = value.avoidedTopics.length >= EMMA_MAX_AVOIDED_TOPICS;
  const dirty =
    draft !== null &&
    (draft.tone !== preferences.tone || draft.avoidedTopics.join("\u0000") !== preferences.avoidedTopics.join("\u0000"));

  const setTone = (tone: EmmaTone) => setDraft({ ...value, tone });

  const addTopic = (e: FormEvent) => {
    e.preventDefault();
    const clean = topic.trim().slice(0, EMMA_TOPIC_MAX_LENGTH);
    if (!clean || full) return;
    if (value.avoidedTopics.some((t) => t.toLowerCase() === clean.toLowerCase())) {
      setTopic("");
      return;
    }
    setDraft({ ...value, avoidedTopics: [...value.avoidedTopics, clean] });
    setTopic("");
  };

  const removeTopic = (t: string) => setDraft({ ...value, avoidedTopics: value.avoidedTopics.filter((x) => x !== t) });

  const handleSave = async () => {
    setSaving(true);
    const error = await savePreferences(value);
    setSaving(false);
    if (error) {
      toast.error(error);
      return;
    }
    setDraft(null);
    toast.success("Réglages enregistrés.");
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader
        backHref="/emma"
        backLabel="Retour à Emma"
        icon={<SlidersHorizontal className="h-6 w-6" aria-hidden="true" />}
        shape="cookie6"
        tone="tertiary"
        title="Comment Emma vous parle"
        subtitle="Ces réglages infléchissent sa façon de s'exprimer. Ils ne changent rien à ce qu'elle fait en cas de détresse : elle oriente toujours vers les secours."
      />

      {!loaded ? (
        <div className="space-y-3" role="status" aria-label="Chargement des réglages">
          <Skeleton className="h-16 w-full rounded-[20px]" />
          <Skeleton className="h-16 w-full rounded-[20px]" />
          <Skeleton className="h-32 w-full rounded-[20px]" />
        </div>
      ) : (
        <>
          <motion.section
            {...enterUp(0)}
            className="rounded-[28px] bg-m3-surface-container-low p-6"
            aria-labelledby="emma-tone-title"
          >
            <h2 id="emma-tone-title" className="mb-4 type-title-l text-m3-on-surface">
              Ton de la conversation
            </h2>
            <div role="radiogroup" aria-labelledby="emma-tone-title" className="grid gap-2 sm:grid-cols-2">
              {EMMA_TONES.map((tone) => {
                const selected = value.tone === tone.key;
                return (
                  <button
                    key={tone.key}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setTone(tone.key)}
                    className={cn(
                      "state-layer flex items-start gap-3 rounded-[20px] border p-4 text-left",
                      selected
                        ? "border-transparent bg-m3-secondary-container text-m3-on-secondary-container"
                        : "border-m3-outline-variant text-m3-on-surface"
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2",
                        selected ? "border-m3-primary bg-m3-primary text-m3-on-primary" : "border-m3-outline"
                      )}
                    >
                      {selected && <Check className="h-3 w-3" />}
                    </span>
                    <span>
                      <span className="block type-title-s">{tone.label}</span>
                      <span className="block type-body-s opacity-80">{tone.description}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </motion.section>

          <motion.section
            {...enterUp(0.05)}
            className="rounded-[28px] bg-m3-surface-container-low p-6"
            aria-labelledby="emma-topics-title"
          >
            <h2 id="emma-topics-title" className="type-title-l text-m3-on-surface">
              Sujets à laisser de côté
            </h2>
            <p className="mb-4 mt-1 type-body-m text-m3-on-surface-variant">
              Emma ne les abordera jamais d&apos;elle-même. Si vous en parlez, elle vous écoutera normalement : c&apos;est
              votre choix, pas un interdit.
            </p>

            <form onSubmit={addTopic} className="flex gap-2">
              <Input
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="Un sujet, par exemple « le travail »"
                aria-label="Nouveau sujet à laisser de côté"
                maxLength={EMMA_TOPIC_MAX_LENGTH}
                disabled={full}
              />
              <Button type="submit" variant="secondary" disabled={!topic.trim() || full}>
                <Plus aria-hidden="true" />
                Ajouter
              </Button>
            </form>

            {value.avoidedTopics.length > 0 && (
              <ul className="mt-4 flex flex-wrap gap-2" aria-label="Sujets laissés de côté">
                {value.avoidedTopics.map((t) => (
                  <li
                    key={t}
                    className="inline-flex h-8 items-center gap-1 rounded-[8px] border border-m3-outline-variant pl-3 pr-1 type-label-l text-m3-on-surface"
                  >
                    {t}
                    <button
                      type="button"
                      onClick={() => removeTopic(t)}
                      aria-label={`Retirer « ${t} »`}
                      className="state-layer inline-flex h-6 w-6 items-center justify-center rounded-full text-m3-on-surface-variant"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <p className="mt-4 type-body-s text-m3-on-surface-variant">
              {value.avoidedTopics.length} / {EMMA_MAX_AVOIDED_TOPICS}. Dix sujets au maximum : au-delà, la consigne se
              dilue et Emma la suit moins bien.
            </p>
          </motion.section>

          <div className="flex justify-end gap-2">
            {dirty && (
              <Button variant="ghost" onClick={() => setDraft(null)} disabled={saving}>
                Annuler
              </Button>
            )}
            <Button onClick={handleSave} loading={saving} disabled={!dirty || saving}>
              <Check aria-hidden="true" />
              Enregistrer
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
