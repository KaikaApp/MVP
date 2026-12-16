"use client";

/**
 * Chiffres clés en tête de /admin/utilisateurs (RPC admin_stats, migration
 * 20261216140000_admin_stats.sql). Rien de nominatif : des totaux.
 */
import { useEffect, useState } from "react";
import Link from "next/link";
import { Activity, Crown, Flag, UserPlus, Users } from "lucide-react";
import { Skeleton, StatTile } from "@/components/m3";
import { createClient } from "@/lib/supabase/client";

interface Stats {
  accounts: number;
  active_7d: number;
  active_30d: number;
  new_7d: number;
  premium: number;
  to_moderate: number;
  suspended: number;
}

const plural = (n: number, one: string, many: string) => (n > 1 ? many : one);

export function AdminStats({
  refreshKey,
  onShowPremium,
}: {
  /** Change de valeur pour recharger les chiffres (Actualiser, décision prise). */
  refreshKey: number;
  onShowPremium: () => void;
}) {
  const [stats, setStats] = useState<Stats | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data, error } = await createClient().rpc("admin_stats");
      if (cancelled) return;
      if (error) {
        // La liste signale déjà les erreurs : ici on retire simplement la ligne.
        console.error("admin_stats", error);
        setFailed(true);
        return;
      }
      const row = (Array.isArray(data) ? data[0] : data) as Stats | undefined;
      if (row) setStats(row);
    })();
    return () => {
      cancelled = true;
    };
  }, [refreshKey]);

  if (failed && !stats) return null;

  if (!stats) {
    return (
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5" role="status" aria-label="Chargement des chiffres">
        {[1, 2, 3, 4, 5].map((i) => (
          <Skeleton key={i} className="h-[88px] rounded-[24px]" />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
      <StatTile
        icon={<Users className="h-5 w-5" aria-hidden="true" />}
        label="Comptes"
        value={stats.accounts}
        tone="primary"
        shape="cookie9"
      >
        {stats.suspended > 0 && (
          <p className="type-label-s text-m3-on-surface-variant">
            dont {stats.suspended} {plural(stats.suspended, "suspendu", "suspendus")}
          </p>
        )}
      </StatTile>

      <StatTile
        icon={<Activity className="h-5 w-5" aria-hidden="true" />}
        label="Actifs"
        value={stats.active_7d}
        unit="sur 7 j"
        tone="secondary"
        shape="clover4"
      >
        <p className="type-label-s text-m3-on-surface-variant">{stats.active_30d} sur 30 jours</p>
      </StatTile>

      <StatTile
        icon={<UserPlus className="h-5 w-5" aria-hidden="true" />}
        label={plural(stats.new_7d, "Nouveau", "Nouveaux")}
        value={stats.new_7d}
        unit="sur 7 j"
        tone="success"
        shape="sunny"
      />

      <button
        type="button"
        onClick={onShowPremium}
        className="state-layer rounded-[24px] text-left"
        aria-label={`${stats.premium} ${plural(stats.premium, "abonné", "abonnés")} Kaika+ : afficher la liste`}
      >
        <StatTile
          icon={<Crown className="h-5 w-5" aria-hidden="true" />}
          label="Kaika+"
          value={stats.premium}
          unit={plural(stats.premium, "abonné", "abonnés")}
          tone="tertiary"
          shape="gem"
          className="h-full"
        />
      </button>

      <Link
        href="/admin/moderation"
        className="state-layer col-span-2 rounded-[24px] sm:col-span-1"
        aria-label={`${stats.to_moderate} ${plural(stats.to_moderate, "contenu", "contenus")} à modérer : ouvrir la modération`}
      >
        <StatTile
          icon={<Flag className="h-5 w-5" aria-hidden="true" />}
          label="À modérer"
          value={stats.to_moderate}
          unit={plural(stats.to_moderate, "contenu", "contenus")}
          tone={stats.to_moderate > 0 ? "tertiary" : "success"}
          shape="burst"
          className="h-full"
        />
      </Link>
    </div>
  );
}
