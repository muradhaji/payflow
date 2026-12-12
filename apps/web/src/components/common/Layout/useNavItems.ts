import { useLocation } from 'react-router-dom';

export type NavItem = 'dashboard' | 'payments' | 'add';

export const NAV_PATHS: Record<NavItem, string> = {
  dashboard: '/payments',
  payments: '/payments/current',
  add: '/payments/add',
};

// The part of the app the user is in, or null outside the three (e.g. home).
// Details and edit belong to Payments.
export function useActiveNavItem(): NavItem | null {
  const pathname = useLocation().pathname.replace(/\/+$/, '');

  if (pathname === NAV_PATHS.dashboard) return 'dashboard';
  if (pathname === NAV_PATHS.add) return 'add';
  return pathname.startsWith('/payments/') ? 'payments' : null;
}
