import api from './api.js';

export interface ModuleAction {
  id: string;
  label: string;
  description: string;
}

export interface ModuleDefinition {
  id: string;
  name: string;
  description: string;
  category: 'Academics' | 'People' | 'Operations' | 'Finance' | 'Administration';
  actions: ModuleAction[];
}

export interface RolePermission {
  module: string;
  actions: string[];
}

export interface RoleItem {
  _id: string;
  instituteId: string;
  name: string;
  slug: string;
  description: string;
  isSystemRole: boolean;
  status: 'ACTIVE' | 'INACTIVE';
  permissions: RolePermission[];
  assignedUsersCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface RoleTemplate {
  name: string;
  slug: string;
  description: string;
  permissions: RolePermission[];
}

export interface StaffMember {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  role: string;
  roleId?: {
    _id: string;
    name: string;
    slug: string;
    permissions: RolePermission[];
    status: string;
  } | null;
  customRoleTitle?: string;
  status: string;
  avatarUrl?: string;
  createdAt: string;
}

export interface UserEffectivePermissions {
  role: string;
  customRoleName?: string;
  isSuperAdmin: boolean;
  isInstituteAdmin: boolean;
  permissions: RolePermission[];
}

export interface AssignableRole {
  id: string;
  code: string;
  name: string;
  description?: string;
  roleId?: string;
  isSystem: boolean;
}

export const roleService = {
  // 1. Get assignable roles (All roles except Student)
  async getAssignableRoles(): Promise<AssignableRole[]> {
    const res = await api.get('/roles/assignable');
    return res.data.data.roles;
  },

  // 1b. Get module catalog
  async getCatalog(): Promise<ModuleDefinition[]> {
    const res = await api.get('/roles/catalog');
    return res.data.data.catalog;
  },

  // 2. Get predefined templates
  async getTemplates(): Promise<RoleTemplate[]> {
    const res = await api.get('/roles/templates');
    return res.data.data.templates;
  },

  // 3. List all roles
  async getRoles(): Promise<RoleItem[]> {
    const res = await api.get('/roles');
    return res.data.data.roles;
  },

  // 4. Get role by id
  async getRoleById(id: string): Promise<RoleItem> {
    const res = await api.get(`/roles/${id}`);
    return res.data.data.role;
  },

  // 5. Create role
  async createRole(data: {
    name: string;
    description?: string;
    status?: 'ACTIVE' | 'INACTIVE';
    permissions: RolePermission[];
  }): Promise<RoleItem> {
    const res = await api.post('/roles', data);
    return res.data.data.role;
  },

  // 6. Update role
  async updateRole(
    id: string,
    data: {
      name?: string;
      description?: string;
      status?: 'ACTIVE' | 'INACTIVE';
      permissions?: RolePermission[];
    }
  ): Promise<RoleItem> {
    const res = await api.put(`/roles/${id}`, data);
    return res.data.data.role;
  },

  // 7. Delete role
  async deleteRole(id: string): Promise<void> {
    await api.delete(`/roles/${id}`);
  },

  // 8. Get staff directory
  async getStaff(): Promise<StaffMember[]> {
    const res = await api.get('/roles/staff');
    return res.data.data.staff;
  },

  // 9. Assign role
  async assignRole(data: {
    userId: string;
    roleId?: string | null;
    customRoleTitle?: string;
  }): Promise<void> {
    await api.post('/roles/assign', data);
  },

  // 10. Get logged-in user permissions
  async getMyPermissions(): Promise<UserEffectivePermissions> {
    const res = await api.get('/roles/my-permissions');
    return res.data.data;
  },
};
