import { useMemo } from 'react';
import { authService } from '../api/authService';

/**
 * useAuth — Central hook for role-based access control.
 *
 * Usage:
 *   const { user, isAdmin, isUser, can } = useAuth();
 *
 *   isAdmin  → true only for ROLE_ADMIN (Superuser / Ajay)
 *   isUser   → true for ROLE_USER (Operator / Staff)
 *   can('delete') → true only if ADMIN
 *   can('edit')   → true for both ADMIN and USER
 *   can('view')   → true for everyone
 */
const useAuth = () => {
  const user = authService.getCurrentUser();

  const isAdmin = useMemo(() => user?.role === 'ROLE_ADMIN', [user]);
  const isUser  = useMemo(() => user?.role === 'ROLE_USER',  [user]);

  /**
   * Permission matrix:
   * | Action         | ADMIN | USER |
   * |----------------|-------|------|
   * | view           |  ✅   |  ✅  |
   * | edit           |  ✅   |  ✅  |
   * | add            |  ✅   |  ✅  |
   * | delete         |  ✅   |  ❌  |
   * | restore        |  ✅   |  ❌  |
   * | manageUsers    |  ✅   |  ❌  |
   * | viewAuditLog   |  ✅   |  ❌  |
   * | viewFinancials |  ✅   |  ❌  |
   * | exportPdf      |  ✅   |  ❌  |
   * | importCsv      |  ✅   |  ✅  |
   */
  const can = (action) => {
    if (!user) return false;
    if (isAdmin) return true; // Admin can do everything

    // USER (operator) allowed actions
    const userAllowed = ['view', 'edit', 'add', 'importCsv'];
    return userAllowed.includes(action);
  };

  return { user, isAdmin, isUser, can };
};

export default useAuth;
