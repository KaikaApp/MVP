import { Metadata } from "next";
import "@/components/landing/m3/tokens.css";
import { M3Root } from "@/components/landing/m3/M3Root";
import { AuthShell } from "@/components/landing/site/auth/AuthShell";

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
  },
};

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <M3Root>
      <AuthShell>{children}</AuthShell>
    </M3Root>
  );
}
