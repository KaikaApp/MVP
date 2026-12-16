"use client";

/**
 * Profil public `/u/[id]` : ce que la RPC `public_profile_cards` laisse voir
 * à tout utilisateur connecté (prénom, avatar, date d'arrivée).
 *
 * Le propriétaire voit en plus son « portrait » (sa propre ligne `profiles`,
 * que la RLS ne montre qu'à lui) et un lien vers les réglages. Le reste du
 * profil ne sort jamais de sa ligne, comme sur le mobile.
 */
import { useEffect, useState } from "react";
import Link from "next/link";
import { CalendarDays, Copy, Settings, UserRound } from "lucide-react";
import { toast } from "sonner";
import { QRCodeSVG } from "qrcode.react";
import { AnimatedPage } from "@/components/app/animated-page";
import { Button } from "@/components/m3/ui/button";
import { PageHeader, Skeleton } from "@/components/m3";
import { createClient } from "@/lib/supabase/client";
import { useAuthStore } from "@/lib/stores/auth";
import { useAvatarUrl } from "@/lib/profile/avatar";
import { fetchProfile, fetchPublicProfile, type ProfileData, type PublicProfile } from "@/lib/profile/profile";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type LoadState =
  | { status: "loading" }
  | { status: "missing" }
  | { status: "ready"; card: PublicProfile; own: ProfileData | null };

function formatSince(iso: string | null): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString("fr-FR", { month: "long", year: "numeric" });
}

export function PublicProfileView({ userId }: { userId: string }) {
  const user = useAuthStore((s) => s.user);
  const isOwner = !!user && user.id === userId;
  const [state, setState] = useState<LoadState>({ status: "loading" });

  useEffect(() => {
    if (!UUID_RE.test(userId)) {
      setState({ status: "missing" });
      return;
    }
    let cancelled = false;
    const supabase = createClient();
    (async () => {
      const card = await fetchPublicProfile(supabase, userId);
      const own = isOwner && user ? await fetchProfile(supabase, user).catch(() => null) : null;
      if (cancelled) return;
      if (!card && !own) {
        setState({ status: "missing" });
        return;
      }
      setState({
        status: "ready",
        card: card ?? { id: userId, firstName: own?.firstName || null, avatarUrl: own?.avatarUrl || null, createdAt: user?.created_at ?? null },
        own,
      });
    })().catch(() => {
      if (!cancelled) setState({ status: "missing" });
    });
    return () => {
      cancelled = true;
    };
  }, [userId, isOwner, user]);

  const avatarValue = state.status === "ready" ? state.own?.avatarUrl || state.card.avatarUrl : null;
  const avatarSrc = useAvatarUrl(avatarValue);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Lien copié");
    } catch {
      toast.error("Copie impossible");
    }
  };

  if (state.status === "loading") {
    return (
      <AnimatedPage>
        <div className="mx-auto max-w-xl space-y-4">
          <Skeleton className="h-40 w-full rounded-[28px]" />
          <Skeleton className="h-24 w-full rounded-[28px]" />
        </div>
      </AnimatedPage>
    );
  }

  if (state.status === "missing") {
    return (
      <AnimatedPage>
        <PageHeader title="Profil introuvable" icon={<UserRound className="h-6 w-6" aria-hidden="true" />} backHref="/dashboard" />
        <p className="type-body-l text-m3-on-surface-variant">Ce profil n&apos;existe pas ou n&apos;est plus disponible.</p>
      </AnimatedPage>
    );
  }

  const { card, own } = state;
  const name = card.firstName || own?.displayName || "Une plume Kaika";
  const since = formatSince(card.createdAt);
  const portrait = own
    ? ([
        ["Ma taille", own.height],
        ["Mes racines", own.roots],
        ["Ma vérité", own.truth],
        ["Mon refuge", own.refuge],
        ["Mes péchés mignons", own.guiltyPleasures],
      ] as const).filter(([, value]) => value.trim().length > 0)
    : [];

  return (
    <AnimatedPage>
      <PageHeader
        title={isOwner ? "Mon profil public" : "Profil"}
        subtitle={isOwner ? "Ce que les autres voient de toi" : undefined}
        icon={<UserRound className="h-6 w-6" aria-hidden="true" />}
        shape="cookie9"
        tone="secondary"
        actions={
          <Button variant="outline" size="sm" onClick={copyLink}>
            <Copy aria-hidden="true" />
            Copier le lien
          </Button>
        }
      />

      <div className="mx-auto max-w-xl space-y-4">
        <section className="flex flex-col items-center gap-4 rounded-[28px] bg-m3-surface-container-low p-8 text-center">
          <div className="flex h-28 w-28 items-center justify-center overflow-hidden rounded-[40px] bg-m3-primary-container text-m3-on-primary-container">
            {avatarSrc ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={avatarSrc} alt="" className="h-full w-full object-cover" />
            ) : (
              <span className="type-display-s" aria-hidden="true">
                {name[0]?.toUpperCase() ?? "?"}
              </span>
            )}
          </div>
          <div>
            <h2 className="type-headline-m text-m3-on-surface">{name}</h2>
            {since && (
              <p className="mt-1 inline-flex items-center gap-1.5 type-body-m text-m3-on-surface-variant">
                <CalendarDays className="h-4 w-4" aria-hidden="true" />
                Sur Kaika depuis {since}
              </p>
            )}
          </div>
        </section>

        {isOwner && (
          <section className="rounded-[28px] bg-m3-surface-container p-6" aria-labelledby="portrait-title">
            <h3 id="portrait-title" className="type-title-m text-m3-on-surface">Mon portrait</h3>
            <p className="mb-4 type-body-s text-m3-on-surface-variant">Visible par toi seul·e.</p>
            {portrait.length > 0 ? (
              <dl className="space-y-3">
                {portrait.map(([label, value]) => (
                  <div key={label}>
                    <dt className="type-label-l text-m3-on-surface-variant">{label}</dt>
                    <dd className="type-body-l text-m3-on-surface">{value}</dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p className="type-body-m text-m3-on-surface-variant">Ton portrait est encore vide.</p>
            )}
            <Button asChild className="mt-5">
              <Link href="/settings">
                <Settings aria-hidden="true" />
                Modifier mon profil
              </Link>
            </Button>
          </section>
        )}

        {isOwner && (
          <section
            className="flex flex-col items-center gap-4 rounded-[28px] bg-m3-surface-container p-6 text-center"
            aria-labelledby="qr-title"
          >
            {/* Fond blanc fixe : un QR code doit rester lisible quel que soit le thème. */}
            <div className="rounded-[20px] bg-white p-4">
              <QRCodeSVG
                value={`${window.location.origin}/u/${userId}`}
                size={176}
                marginSize={0}
                title={`QR code du profil de ${name}`}
              />
            </div>
            <h3 id="qr-title" className="type-title-m text-m3-on-surface">Scannez pour voir mon profil</h3>
            <Button variant="outline" size="sm" onClick={copyLink}>
              <Copy aria-hidden="true" />
              Copier le lien
            </Button>
          </section>
        )}
      </div>
    </AnimatedPage>
  );
}
