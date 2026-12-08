import { useState, useEffect, useCallback } from 'react';
import { useAppSelector } from '../store/index.js';
import { roleService, RolePermission } from '../services/roleService.js';

export const usePermission = () => {
  const user = useAppSelector((state) => state.auth.user);
  const [permissions, setPermissions] = useState<RolePermission[]>([]);
  const [customRoleName, setCustomRoleName] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);

  const isSuperAdmin = user?.role === 'SUPER_ADMIN';
  const isInstituteAdmin = user?.role === 'INSTITUTE_ADMIN';

  useEffect(() => {
    let isMounted = true;

    if (!user) {
      setPermissions([]);
      setLoading(false);
      return;
    }

    if (isSuperAdmin || isInstituteAdmin) {
      setPermissions([{ module: '*', actions: ['*'] }]);
      setLoading(false);
      return;
    }

    // Fetch user permissions for staff / faculty / custom roles
    roleService
      .getMyPermissions()
      .then((data) => {
        if (isMounted) {
          setPermissions(data.permissions || []);
          setCustomRoleName(data.customRoleName || '');
          setLoading(false);
        }
      })
      .catch(() => {
        if (isMounted) {
          setPermissions([]);
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [user, isSuperAdmin, isInstituteAdmin]);

  const can = useCallback(
    (moduleName: string, actionName: string): boolean => {
      if (!user) return false;
      if (isSuperAdmin || isInstituteAdmin) return true;

      const mod = moduleName.toLowerCase();
      const act = actionName.toLowerCase();

      return permissions.some((p) => {
        const matchMod = p.module === '*' || p.module.toLowerCase() === mod;
        const matchAct =
          p.actions.includes('*') ||
          p.actions.map((a) => a.toLowerCase()).includes(act);
        return matchMod && matchAct;
      });
    },
    [user, isSuperAdmin, isInstituteAdmin, permissions]
  );

  const canAny = useCallback(
    (moduleName: string, actions: string[]): boolean => {
      return actions.some((act) => can(moduleName, act));
    },
    [can]
  );

  const canAll = useCallback(
    (moduleName: string, actions: string[]): boolean => {
      return actions.every((act) => can(moduleName, act));
    },
    [can]
  );

  const hasRole = useCallback(
    (...roles: string[]): boolean => {
      if (!user?.role) return false;
      return roles.includes(user.role);
    },
    [user]
  );

  return {
    can,
    canAny,
    canAll,
    hasRole,
    isSuperAdmin,
    isInstituteAdmin,
    customRoleName,
    permissions,
    loading,
    user,
  };
};

export default usePermission;
