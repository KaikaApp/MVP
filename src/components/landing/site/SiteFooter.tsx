import Link from "next/link";
import { KaikaLogo } from "@/components/app/kaika-logo";
import { StoreButtons } from "./StoreButtons";

// Liens absolus (`/#…`) : le footer est aussi affiché sur les pages légales et contact.
const footerLinks = {
  product: [
    { label: "Fonctionnalités", href: "/#writing" },
    { label: "Tarifs", href: "/auth/register" },
    { label: "Témoignages", href: "/#why-kaika" },
  ],
  legal: [
    { label: "Mentions légales", href: "/legal" },
    { label: "Confidentialité", href: "/privacy" },
    { label: "CGU", href: "/terms" },
    { label: "Contact", href: "/contact" },
  ],
};

const linkClass =
  "state-layer -mx-2 inline-flex rounded-m3-s px-2 py-1.5 type-body-m text-m3-on-surface-variant hover:text-m3-primary";

export function SiteFooter() {
  return (
    <footer className="px-2 pb-2 sm:px-4 sm:pb-4">
      <div className="rounded-m3-xxl bg-m3-surface-container px-5 py-14 sm:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="mb-12 flex flex-col items-start justify-between gap-12 md:flex-row">
            <div className="max-w-xs">
              <Link href="/" className="mb-4 flex items-center gap-2.5">
                <KaikaLogo size={40} className="rounded-m3-l" />
                <span className="font-serif text-xl text-m3-on-surface">Kaika</span>
              </Link>
              <p className="type-body-m text-m3-on-surface-variant">
                L&apos;application d&apos;écriture émotionnelle pour explorer votre monde intérieur
                avec douceur et bienveillance.
              </p>
              <StoreButtons size="s" align="start" className="mt-6" />
            </div>

            <div className="flex gap-16">
              <div>
                <h4 className="type-title-s mb-4 text-m3-on-surface">Produit</h4>
                <ul className="space-y-1">
                  {footerLinks.product.map((link) => (
                    <li key={link.label}>
                      <Link href={link.href} className={linkClass}>
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="type-title-s mb-4 text-m3-on-surface">Légal</h4>
                <ul className="space-y-1">
                  {footerLinks.legal.map((link) => (
                    <li key={link.label}>
                      <Link href={link.href} className={linkClass}>
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-center justify-between gap-4 border-t border-m3-outline-variant pt-8 sm:flex-row">
            <p className="type-body-s text-m3-on-surface-variant">
              © {new Date().getFullYear()} Kaika. Tous droits réservés.
            </p>
            <p className="font-serif italic text-m3-primary">Écrire pour se révéler</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
