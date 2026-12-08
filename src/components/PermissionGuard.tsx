import React from 'react';
import { usePermission } from '../hooks/usePermission.js';

interface PermissionGuardProps {
  module: string;
  action: string;
  fallback?: React.ReactNode;
  children: React.ReactNode;
}

export const PermissionGuard: React.FC<PermissionGuardProps> = ({
  module,
  action,
  fallback = null,
  children,
}) => {
  const { can, loading } = usePermission();

  if (loading) {
    return null;
  }

  if (!can(module, action)) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
};

export default PermissionGuard;
