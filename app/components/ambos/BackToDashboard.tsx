"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useSite } from "@/app/components/layout/SiteShell";

import { ACTIVE_DASHBOARD_KEY, HOME_BY_ROLE } from "@/app/lib/roles";

export default function BackToDashboard() {
  const { t } = useSite();
  const [dashboardUrl, setDashboardUrl] = useState("/");

  useEffect(() => {
    // Si el usuario tiene un dashboard activo guardado (cuentas duales), volver ahi
    const saved = sessionStorage.getItem(ACTIVE_DASHBOARD_KEY);
    if (saved) {
      setDashboardUrl(saved);
      return;
    }

    // Fallback: decodificar el token para saber a donde regresar
    const token = localStorage.getItem("accessToken");
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split(".")[1]));
        if (payload.role && HOME_BY_ROLE[payload.role]) {
          setDashboardUrl(HOME_BY_ROLE[payload.role]);
        }
      } catch (e) {
        console.error("Error al decodificar token", e);
      }
    }
  }, []);

  return (
    <Link
      href={dashboardUrl}
      className="mb-8 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-ink-3 transition-colors hover:text-accent"
    >
      <span>&larr;</span> {t.nav.backToDashboard}
    </Link>
  );
}