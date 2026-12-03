import { cache } from "react";
import { redirect } from "next/navigation";
import { getSession, type SessionPayload, type UserRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { signClearSessionToken } from "@/lib/clear-session-token";
import { isSessionLoginDayCurrent } from "@/lib/datetime";
import { sessionAccess, sessionClearPath } from "@/lib/session-access";
import type { Tenant, User } from "@prisma/client";

export type PermissionKey =
  | "canViewDashboard"
  | "canManageInvoice"
  | "canManageSuratJalan"
  | "canManageMasterData"
  | "canViewReports";

export type CurrentUser = {
  session: SessionPayload;
  user: User;
  tenant: Tenant | null;
};

/** One user+tenant fetch per RSC request (layout + requirePermission share this). */
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const session = await getSession();
  if (!session) return null;

  if (!isSessionLoginDayCurrent(session.loginDay)) {
    redirect(sessionClearPath("day", await signClearSessionToken("day")));
  }

  const user = await prisma.user.findUnique({
    where: { id: session.sub },
    include: { tenant: true },
  });

  const access = sessionAccess(
    user
      ? {
          isActive: user.isActive,
          sessionVersion: user.sessionVersion,
          tenant: user.tenant ? { isActive: user.tenant.isActive } : null,
        }
      : null,
    session.sessionVersion,
  );
  if (!access.ok) {
    redirect(sessionClearPath(access.reason, await signClearSessionToken(access.reason)));
  }
  if (!user) {
    redirect(sessionClearPath("inactive", await signClearSessionToken("inactive")));
  }

  return {
    session: {
      ...session,
      name: user.name,
      email: user.email,
      role: user.role as UserRole,
      tenantId: user.tenantId,
      sessionVersion: user.sessionVersion,
    },
    user,
    tenant: user.tenant,
  };
});

export async function requireUser(): Promise<CurrentUser> {
  const current = await getCurrentUser();
  if (!current) {
    redirect("/login");
  }
  if (current.user.mustChangePassword) {
    redirect("/change-password");
  }
  return current;
}

export async function requireRoles(roles: UserRole[]): Promise<CurrentUser> {
  const current = await requireUser();
  if (!roles.includes(current.session.role)) {
    redirect("/forbidden");
  }
  return current;
}

export async function requireSuperAdmin() {
  return requireRoles(["SUPER_ADMIN"]);
}

export async function requireTenantUser(): Promise<CurrentUser & { tenant: Tenant }> {
  const current = await requireUser();
  if (current.session.role === "SUPER_ADMIN" || !current.tenant || !current.session.tenantId) {
    redirect("/forbidden");
  }
  return current as CurrentUser & { tenant: Tenant };
}

export function hasPermission(current: CurrentUser, key: PermissionKey) {
  if (current.session.role === "SUPER_ADMIN") return false;
  if (current.session.role === "OWNER") return true;
  return current.user[key];
}

export async function requirePermission(key: PermissionKey) {
  const current = await requireTenantUser();
  if (!hasPermission(current, key)) {
    redirect("/forbidden");
  }
  return current;
}
