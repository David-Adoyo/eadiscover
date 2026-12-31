/**
 * Least-privilege staff roles (masterplan v2, section 15). Pure, so it can be tested.
 * A person is staff when their profile role is admin or editor; staff_role narrows what they may do.
 * With no staff_role set, an admin is a super administrator and an editor is a content editor,
 * which is how the site behaved before roles existed.
 */
export const STAFF_ROLES = [
  ['super', 'Super administrator'], ['operations', 'Operations'], ['verification', 'Partner verification'],
  ['content', 'Content editor'], ['finance', 'Finance'], ['support', 'Customer support'],
] as const;
export type StaffRole = (typeof STAFF_ROLES)[number][0];

export type Perm = 'overview' | 'partners' | 'evidence' | 'listings' | 'bookings' | 'refunds' | 'inbox' | 'moments' | 'commission' | 'finance' | 'users' | 'audit' | 'settings' | 'reviews';

const GRANTS: Record<StaffRole, Perm[] | '*'> = {
  super: '*',
  operations: ['overview', 'partners', 'listings', 'bookings', 'inbox', 'moments', 'reviews', 'audit'],
  verification: ['overview', 'partners', 'evidence', 'listings'],
  content: ['overview', 'listings', 'moments', 'reviews'],
  finance: ['overview', 'bookings', 'refunds', 'commission', 'finance', 'audit'],
  support: ['overview', 'bookings', 'inbox', 'moments', 'reviews'],
};

export function effectiveStaffRole(role: string, staffRole: string | null | undefined): StaffRole | null {
  if (role !== 'admin' && role !== 'editor') return null;
  if (staffRole && STAFF_ROLES.some(([k]) => k === staffRole)) return staffRole as StaffRole;
  return role === 'admin' ? 'super' : 'content';
}

export function can(role: string, staffRole: string | null | undefined, perm: Perm) {
  const r = effectiveStaffRole(role, staffRole);
  if (!r) return false;
  const g = GRANTS[r];
  return g === '*' || g.includes(perm);
}

/** Admin menu entries and the permission each needs. */
export const ADMIN_PAGES: { href: string; label: string; perm: Perm }[] = [
  { href: '/admin', label: 'Overview', perm: 'overview' }, { href: '/admin/partners', label: 'Partners', perm: 'partners' },
  { href: '/admin/listings', label: 'Listings', perm: 'listings' }, { href: '/admin/bookings', label: 'Bookings', perm: 'bookings' },
  { href: '/admin/inbox', label: 'Inbox', perm: 'inbox' }, { href: '/admin/moments', label: 'Moments', perm: 'moments' }, { href: '/admin/reviews', label: 'Reviews', perm: 'reviews' },
  { href: '/admin/commission', label: 'Commission', perm: 'commission' }, { href: '/admin/settlements', label: 'Settlements', perm: 'finance' }, { href: '/admin/analytics', label: 'Analytics', perm: 'finance' }, { href: '/admin/finance', label: 'Finance', perm: 'finance' },
  { href: '/admin/users', label: 'Users', perm: 'users' }, { href: '/admin/audit', label: 'Audit log', perm: 'audit' },
];
