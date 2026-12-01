"use client";

import Link from "next/link";
import { useSite } from "@/app/components/layout/SiteShell";

import { HOME_BY_ROLE, savedDashboardFor } from "@/app/lib/roles";

export default function BackToDashboard() {
  const { t, userRoles } = useSite();
  // Volver al panel en el que estaba el usuario (si aun tiene ese rol); si no, al de su
  // primer rol activo. Los roles salen de /auth/me (SiteShell), no del JWT, que solo trae uno.
  // Se calcula en el render: SiteShell solo pinta esto en el cliente, tras verificar la sesion.
  const dashboardUrl = savedDashboardFor(userRoles) ?? HOME_BY_ROLE[userRoles[0]] ?? "/";

  return (
    <Link
      href={dashboardUrl}
      className="mb-8 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-ink-3 transition-colors hover:text-accent"
    >
      <span>&larr;</span> {t.nav.backToDashboard}
    </Link>
  );
}