"use client";

import { usePathname, useRouter } from "next/navigation";
import { ArrowLeftRight } from "lucide-react";
import { useSite } from "@/app/components/layout/SiteShell";
import { ACTIVE_DASHBOARD_KEY, HOME_BY_ROLE, roleForPath } from "@/app/lib/roles";

export default function DashboardSwitcher({
  className = "",
}: {
  className?: string;
}) {
  const { t, isDualRole } = useSite();
  const pathname = usePathname();
  const router = useRouter();

  if (!isDualRole) return null;

  const currentRole = roleForPath(pathname);
  const isLender = currentRole === "LENDER";
  const isBorrower = currentRole === "BORROWER";
  const ds = t.dashboardSwitcher;

  const handleSwitch = (targetRole: "LENDER" | "BORROWER") => {
    if (currentRole === targetRole) return;
    const targetUrl = HOME_BY_ROLE[targetRole];
    if (!targetUrl) return;
    sessionStorage.setItem(ACTIVE_DASHBOARD_KEY, targetUrl);
    router.push(targetUrl);
  };

  return (
    <div
      role="group"
      aria-label={ds.ariaLabel}
      className={`inline-flex items-center rounded-md border border-rule bg-surface-2 p-0.5 text-[11px] font-bold ${className}`}
    >
      <button
        type="button"
        onClick={() => handleSwitch("LENDER")}
        title={ds.switchToLender}
        className={`flex items-center gap-1 rounded-[4px] px-2.5 py-1 transition-colors ${
          isLender
            ? "bg-accent text-accent-ink shadow-sm"
            : "text-ink-3 hover:text-ink"
        }`}
      >
        <span>{ds.lender}</span>
      </button>

      <ArrowLeftRight size={12} className="mx-1 shrink-0 text-ink-3 opacity-60" aria-hidden />

      <button
        type="button"
        onClick={() => handleSwitch("BORROWER")}
        title={ds.switchToBorrower}
        className={`flex items-center gap-1 rounded-[4px] px-2.5 py-1 transition-colors ${
          isBorrower
            ? "bg-accent text-accent-ink shadow-sm"
            : "text-ink-3 hover:text-ink"
        }`}
      >
        <span>{ds.borrower}</span>
      </button>
    </div>
  );
}