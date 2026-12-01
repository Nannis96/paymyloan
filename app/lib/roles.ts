// Rol -> dashboard propio. Unica tabla: la usan el login y el guard de SiteShell.
export const HOME_BY_ROLE: Record<string, string> = {
  ADMIN: "/adminDashboard",
  LENDER: "/lenderDashboard",
  BORROWER: "/borrowerDashboard",
  BOOKKEEPER: "/bookkeeperDashboard",
};

// Rol exigido por una ruta (undefined = cualquier usuario autenticado).
export const roleForPath = (pathname: string | null) =>
  Object.keys(HOME_BY_ROLE).find((r) => pathname?.startsWith(HOME_BY_ROLE[r]));

export const ACTIVE_DASHBOARD_KEY = "pml-active-dashboard";

export const isDualLenderBorrower = (roles: string[]) =>
  roles.includes("LENDER") && roles.includes("BORROWER");

// Panel guardado en esta pestaña, solo si el usuario todavia tiene ese rol.
// Nunca concede un rol: un valor viejo o manipulado se ignora.
export const savedDashboardFor = (roles: string[]) => {
  if (typeof window === "undefined") return null;
  const role = roleForPath(sessionStorage.getItem(ACTIVE_DASHBOARD_KEY));
  return role && roles.includes(role) ? HOME_BY_ROLE[role] : null;
};
