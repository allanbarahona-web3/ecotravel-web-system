export type Role = 'SUPER_ADMIN' | 'AGENCY_ADMIN' | 'AGENT';
export type Principal = { id: string; role: Role; organizationId: string | null };

export function canManageOrganization(user: Principal, organizationId: string): boolean {
  if (!organizationId) return false;
  return user.role === 'SUPER_ADMIN' ||
    (user.role === 'AGENCY_ADMIN' && user.organizationId === organizationId);
}
