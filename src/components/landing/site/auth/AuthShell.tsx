"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { LayoutGroup, MotionConfig, motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import { KaikaLogo } from "@/components/app/kaika-logo";
import { Button } from "../../m3/Button";
import { MorphShape } from "../../m3/MorphShape";
import { effectsDefault, effectsSlow, spatialDefault, spatialFast, spatialSlow } from "../../m3/motion";
import { ThemeToggle, useLandingTheme } from "../../m3/theme";
import { AutoHeight } from "./AuthKit";

const SWITCH = [
  { href: "/auth/login", label: "Connexion" },
  { href: "/auth/register", label: "Créer un compte" },
];

/**
 * Coque M3 Expressive des pages d'authentification (layout `(auth)`). La carte est
 * dans le layout : elle persiste entre connexion et inscription, sa hauteur suit
 * le contenu en spring et le sélecteur glisse d'un onglet à l'autre.
 */
export function AuthShell({ children }: { children: ReactNode }) {
  const theme = useLandingTheme();
  const pathname = usePathname();
  const showSwitch = SWITCH.some((s) => s.href === pathname);
  // Connexion arrive par la gauche, inscription par la droite, le reste par le bas.
  const enterFrom =
    pathname === "/auth/register" ? { x: 28, y: 0 } : pathname === "/auth/login" ? { x: -28, y: 0 } : { x: 0, y: 20 };

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative flex min-h-screen flex-col">
        {/* Formes décoratives */}
        <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
          <MorphShape
            cycle={["cookie12", "flower", "cookie9"]}
            interval={5200}
            spin={30}
            className="absolute -left-40 -top-32 h-[26rem] w-[26rem] text-m3-primary-container opacity-60"
          />
          <MorphShape
            cycle={["clover4", "puffy", "softBurst"]}
            interval={6100}
            spin={-24}
            className="absolute -bottom-40 -right-36 h-[30rem] w-[30rem] text-m3-secondary-container opacity-50"
          />
        </div>

        <header className="relative z-10 px-3 pt-3 sm:px-6 sm:pt-4">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-2">
            <Link href="/" className="group flex items-center gap-2.5 rounded-full pr-2">
              <motion.span
                className="block h-10 w-10"
                whileHover={{ rotate: -10, scale: 1.06 }}
                whileTap={{ scale: 0.92 }}
                transition={spatialFast}
              >
                <KaikaLogo size={40} className="rounded-m3-l" priority />
              </motion.span>
              <span className="font-serif text-xl tracking-tight text-m3-on-surface">Kaika</span>
            </Link>
            <div className="flex items-center gap-1 sm:gap-2">
              <ThemeToggle theme={theme} />
              <Button href="/" variant="text" size="s" icon={ArrowLeft}>
                <span className="hidden sm:inline">Retour à l&apos;accueil</span>
                <span className="sm:hidden">Accueil</span>
              </Button>
            </div>
          </div>
        </header>

        <main id="contenu" tabIndex={-1} className="relative z-10 flex flex-1 items-start justify-center px-4 pb-10 pt-6 sm:items-center sm:py-10">
          <motion.div
            className="w-full max-w-md"
            initial={{ opacity: 0, y: 40, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ y: spatialSlow, scale: spatialSlow, opacity: effectsSlow }}
          >
            <AutoHeight className="rounded-m3-xxl bg-m3-surface-container-low elev-2">
              <div className="p-6 sm:p-8">
                {showSwitch && (
                  <LayoutGroup id="auth-switch">
                    <nav
                      aria-label="Connexion ou inscription"
                      className="mb-7 grid grid-cols-2 gap-1 rounded-full bg-m3-surface-container-highest p-1"
                    >
                      {SWITCH.map((item) => {
                        const active = pathname === item.href;
                        return (
                          <Link
                            key={item.href}
                            href={item.href}
                            aria-current={active ? "page" : undefined}
                            className={`state-layer relative flex h-11 items-center justify-center rounded-full px-2 type-label-l transition-colors duration-200 ${
                              active ? "text-m3-on-secondary-container" : "text-m3-on-surface-variant"
                            }`}
                          >
                            {active && (
                              <motion.span
                                layoutId="auth-switch-pill"
                                className="absolute inset-0 -z-10 rounded-full bg-m3-secondary-container elev-1"
                                transition={spatialDefault}
                              />
                            )}
                            {item.label}
                          </Link>
                        );
                      })}
                    </nav>
                  </LayoutGroup>
                )}
                <motion.div
                  key={pathname}
                  initial={{ opacity: 0, ...enterFrom }}
                  animate={{ opacity: 1, x: 0, y: 0 }}
                  transition={{ x: spatialDefault, y: spatialDefault, opacity: effectsDefault }}
                >
                  {children}
                </motion.div>
              </div>
            </AutoHeight>
          </motion.div>
        </main>
      </div>
    </MotionConfig>
  );
}
