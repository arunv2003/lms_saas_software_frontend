import React, { useState, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import {
  ShieldCheck,
  Plus,
  Search,
  Users,
  CheckCircle2,
  XCircle,
  Edit2,
  Trash2,
  UserCheck,
  Layers,
  Sparkles,
  Info,
  Check,
  X,
  FileSpreadsheet,
  AlertCircle,
  Copy,
} from 'lucide-react';
import {
  roleService,
  RoleItem,
  ModuleDefinition,
  RoleTemplate,
  StaffMember,
  RolePermission,
} from '../../services/roleService.js';

export const RolesPage: React.FC = () => {
  // State
  const [roles, setRoles] = useState<RoleItem[]>([]);
  const [catalog, setCatalog] = useState<ModuleDefinition[]>([]);
  const [templates, setTemplates] = useState<RoleTemplate[]>([]);
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'roles' | 'staff' | 'matrix'>('roles');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingRoleId, setEditingRoleId] = useState<string | null>(null);
  const [modalRoleName, setModalRoleName] = useState<string>('');
  const [modalDescription, setModalDescription] = useState<string>('');
  const [modalStatus, setModalStatus] = useState<'ACTIVE' | 'INACTIVE'>('ACTIVE');
  const [selectedPermissions, setSelectedPermissions] = useState<Record<string, string[]>>({});
  const [modalModuleSearch, setModalModuleSearch] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // Assign Modal State
  const [isAssignModalOpen, setIsAssignModalOpen] = useState<boolean>(false);
  const [selectedStaffUser, setSelectedStaffUser] = useState<StaffMember | null>(null);
  const [assignRoleId, setAssignRoleId] = useState<string>('');
  const [isAssigning, setIsAssigning] = useState<boolean>(false);

  // Load Initial Data
  const loadData = async () => {
    try {
      setLoading(true);
      setErrorMsg(null);
      const [fetchedRoles, fetchedCatalog, fetchedTemplates, fetchedStaff] = await Promise.all([
        roleService.getRoles(),
        roleService.getCatalog(),
        roleService.getTemplates(),
        roleService.getStaff(),
      ]);
      setRoles(fetchedRoles);
      setCatalog(fetchedCatalog);
      setTemplates(fetchedTemplates);
      setStaff(fetchedStaff);
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || 'Failed to load role and permission data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Filtered Roles
  const filteredRoles = useMemo(() => {
    if (!searchQuery.trim()) return roles;
    const q = searchQuery.toLowerCase();
    return roles.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q) ||
        r.permissions.some((p) => p.module.toLowerCase().includes(q))
    );
  }, [roles, searchQuery]);

  // Open Create Role Modal
  const handleOpenCreateModal = () => {
    setEditingRoleId(null);
    setModalRoleName('');
    setModalDescription('');
    setModalStatus('ACTIVE');
    setSelectedPermissions({});
    setModalModuleSearch('');
    setErrorMsg(null);
    setIsModalOpen(true);
  };

  // Open Edit Role Modal
  const handleOpenEditModal = (role: RoleItem) => {
    setEditingRoleId(role._id);
    setModalRoleName(role.name);
    setModalDescription(role.description || '');
    setModalStatus(role.status);
    setModalModuleSearch('');
    setErrorMsg(null);

    const permMap: Record<string, string[]> = {};
    (role.permissions || []).forEach((p) => {
      permMap[p.module] = Array.isArray(p.actions) ? [...p.actions] : [];
    });
    setSelectedPermissions(permMap);
    setIsModalOpen(true);
  };

  // Duplicate Role
  const handleDuplicateRole = (role: RoleItem) => {
    setEditingRoleId(null);
    setModalRoleName(`${role.name} (Copy)`);
    setModalDescription(role.description || '');
    setModalStatus('ACTIVE');
    setModalModuleSearch('');
    setErrorMsg(null);

    const permMap: Record<string, string[]> = {};
    (role.permissions || []).forEach((p) => {
      permMap[p.module] = Array.isArray(p.actions) ? [...p.actions] : [];
    });
    setSelectedPermissions(permMap);
    setIsModalOpen(true);
  };

  // Apply Predefined Template
  const handleApplyTemplate = (templateSlug: string) => {
    const tmpl = templates.find((t) => t.slug === templateSlug);
    if (!tmpl) return;

    if (!modalRoleName.trim()) {
      setModalRoleName(tmpl.name);
    }
    if (!modalDescription.trim()) {
      setModalDescription(tmpl.description);
    }

    const permMap: Record<string, string[]> = {};
    (tmpl.permissions || []).forEach((p) => {
      permMap[p.module] = Array.isArray(p.actions) ? [...p.actions] : [];
    });
    setSelectedPermissions(permMap);
  };

  // Toggle Action Permission
  const handleToggleAction = (moduleId: string, actionId: string) => {
    setSelectedPermissions((prev) => {
      const currentActions = prev[moduleId] || [];
      let updatedActions: string[];

      if (currentActions.includes(actionId)) {
        updatedActions = currentActions.filter((a) => a !== actionId);
      } else {
        updatedActions = [...currentActions, actionId];
      }

      if (updatedActions.length === 0) {
        const { [moduleId]: _, ...rest } = prev;
        return rest;
      }

      return {
        ...prev,
        [moduleId]: updatedActions,
      };
    });
  };

  // Toggle All Actions for a specific Module
  const handleToggleModuleAll = (moduleId: string, allActionIds: string[]) => {
    setSelectedPermissions((prev) => {
      const currentActions = prev[moduleId] || [];
      const hasAll = allActionIds.every((act) => currentActions.includes(act));

      if (hasAll) {
        // Deselect all
        const { [moduleId]: _, ...rest } = prev;
        return rest;
      } else {
        // Select all
        return {
          ...prev,
          [moduleId]: [...allActionIds],
        };
      }
    });
  };

  // Global Select All / Clear All
  const handleGlobalSelectAll = () => {
    const permMap: Record<string, string[]> = {};
    catalog.forEach((mod) => {
      permMap[mod.id] = mod.actions.map((a) => a.id);
    });
    setSelectedPermissions(permMap);
  };

  const handleGlobalClearAll = () => {
    setSelectedPermissions({});
  };

  // Save Role
  const handleSaveRole = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!modalRoleName.trim()) {
      setErrorMsg('Role name is required.');
      return;
    }

    // Convert map to array
    const permissionsArray: RolePermission[] = Object.entries(selectedPermissions).map(
      ([module, actions]) => ({
        module,
        actions,
      })
    );

    try {
      setIsSubmitting(true);
      setErrorMsg(null);

      if (editingRoleId) {
        await roleService.updateRole(editingRoleId, {
          name: modalRoleName.trim(),
          description: modalDescription.trim(),
          status: modalStatus,
          permissions: permissionsArray,
        });
        setSuccessMsg(`Role '${modalRoleName}' updated successfully!`);
      } else {
        await roleService.createRole({
          name: modalRoleName.trim(),
          description: modalDescription.trim(),
          status: modalStatus,
          permissions: permissionsArray,
        });
        setSuccessMsg(`Role '${modalRoleName}' created successfully!`);
      }

      setIsModalOpen(false);
      loadData();
      setTimeout(() => setSuccessMsg(null), 4000);
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || 'Failed to save role.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Delete Role
  const handleDeleteRole = async (role: RoleItem) => {
    if (
      !window.confirm(
        `Are you sure you want to delete role '${role.name}'? This action cannot be undone.`
      )
    ) {
      return;
    }

    try {
      setErrorMsg(null);
      await roleService.deleteRole(role._id);
      setSuccessMsg(`Role '${role.name}' deleted.`);
      loadData();
      setTimeout(() => setSuccessMsg(null), 4000);
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || 'Failed to delete role.');
    }
  };

  // Open Assign Role Modal
  const handleOpenAssignModal = (member?: StaffMember) => {
    if (member) {
      setSelectedStaffUser(member);
      setAssignRoleId(member.roleId?._id || '');
    } else {
      setSelectedStaffUser(staff[0] || null);
      setAssignRoleId('');
    }
    setIsAssignModalOpen(true);
  };

  // Save Assignment
  const handleSaveAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStaffUser) return;

    try {
      setIsAssigning(true);
      setErrorMsg(null);

      await roleService.assignRole({
        userId: selectedStaffUser._id,
        roleId: assignRoleId || null,
      });

      setSuccessMsg(
        `Role assigned to ${selectedStaffUser.firstName} ${selectedStaffUser.lastName} successfully!`
      );
      setIsAssignModalOpen(false);
      loadData();
      setTimeout(() => setSuccessMsg(null), 4000);
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || 'Failed to assign role.');
    } finally {
      setIsAssigning(false);
    }
  };

  // Categorized Modules (supports filtering in modal)
  const groupedModules = useMemo(() => {
    const groups: Record<string, ModuleDefinition[]> = {};
    const query = modalModuleSearch.trim().toLowerCase();

    catalog.forEach((mod) => {
      if (query) {
        const matchesName = mod.name.toLowerCase().includes(query);
        const matchesCategory = (mod.category || '').toLowerCase().includes(query);
        const matchesAction = (mod.actions || []).some(
          (a) => a.label.toLowerCase().includes(query) || a.description.toLowerCase().includes(query)
        );
        if (!matchesName && !matchesCategory && !matchesAction) {
          return;
        }
      }
      const cat = mod.category || 'General';
      if (!groups[cat]) groups[cat] = [];
      groups[cat].push(mod);
    });
    return groups;
  }, [catalog, modalModuleSearch]);

  // Total Granted Actions Count
  const totalGrantedActions = useMemo(() => {
    return Object.values(selectedPermissions).reduce(
      (acc, acts) => acc + (acts?.length || 0),
      0
    );
  }, [selectedPermissions]);

  return (
    <div className="space-y-6">
      {/* Top Banner Alert / Notifications */}
      {successMsg && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-center justify-between shadow-xs animate-fadeIn">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <span className="text-sm font-medium">{successMsg}</span>
          </div>
          <button onClick={() => setSuccessMsg(null)} className="text-emerald-600 hover:text-emerald-800">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 flex items-center justify-between shadow-xs animate-fadeIn">
          <div className="flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
            <span className="text-sm font-medium">{errorMsg}</span>
          </div>
          <button onClick={() => setErrorMsg(null)} className="text-rose-600 hover:text-rose-800">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

     

      {/* Unified Card Container */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        {/* Attached Header: Title & Action */}
        <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 font-heading">
                Roles & Permissions
              </h1>
             
            </div>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Manage custom roles, staff assignments, and module-level permission controls.
            </p>
          </div>

          <button
            onClick={handleOpenCreateModal}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-sm shadow-indigo-600/30 transition self-start sm:self-auto cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Create Custom Role</span>
          </button>
        </div>

        {/* Tabs & Controls */}
        <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50/50">
          {/* Tab Selector */}
          <div className="flex items-center gap-1 bg-slate-200/60 p-1 rounded-xl">
            <button
              onClick={() => setActiveTab('roles')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${activeTab === 'roles'
                ? 'bg-white text-indigo-600 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
                }`}
            >
              Institute Roles ({roles.length})
            </button>
            <button
              onClick={() => setActiveTab('staff')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${activeTab === 'staff'
                ? 'bg-white text-indigo-600 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
                }`}
            >
              Staff Assignment ({staff.length})
            </button>
            <button
              onClick={() => setActiveTab('matrix')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${activeTab === 'matrix'
                ? 'bg-white text-indigo-600 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
                }`}
            >
              Permissions Matrix
            </button>
          </div>

          {/* Search Box */}
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search roles or permissions..."
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-white rounded-xl border border-slate-200 focus:outline-hidden focus:border-indigo-500 transition"
            />
          </div>
        </div>

        {/* Tab 1: Roles Table View */}
        {activeTab === 'roles' && (
          <div>
            {loading ? (
              <div className="py-12 text-center text-slate-400 text-xs">Loading roles...</div>
            ) : filteredRoles.length === 0 ? (
              <div className="py-12 text-center p-6">
                <ShieldCheck className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <h3 className="text-sm font-semibold text-slate-700">No roles found</h3>
                <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                  Create your first custom role to manage granular staff access across all modules.
                </p>
                <button
                  onClick={handleOpenCreateModal}
                  className="mt-4 px-4 py-2 bg-indigo-600 text-white text-xs font-semibold rounded-xl hover:bg-indigo-700 transition cursor-pointer"
                >
                  Create Custom Role
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      <th className="px-6 py-3.5">Role</th>
                      <th className="px-6 py-3.5">Status</th>
                      <th className="px-6 py-3.5">Configured Permissions</th>
                      <th className="px-6 py-3.5">Assigned Staff</th>
                      <th className="px-6 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {filteredRoles.map((role) => (
                      <tr key={role._id} className="hover:bg-slate-50/80 transition">
                        {/* Role Name, Slug & Description */}
                        <td className="px-6 py-4 max-w-xs">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-slate-900 text-sm">{role.name}</span>
                            {role.isSystemRole && (
                              <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-600">
                                System
                              </span>
                            )}
                          </div>
                          <span className="text-[11px] font-mono text-slate-400 block mt-0.5">
                            slug: {role.slug}
                          </span>
                          {role.description && (
                            <p className="text-xs text-slate-500 mt-1 line-clamp-1">
                              {role.description}
                            </p>
                          )}
                        </td>

                        {/* Status */}
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span
                            className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                              role.status === 'ACTIVE'
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : 'bg-slate-100 text-slate-500'
                            }`}
                          >
                            {role.status}
                          </span>
                        </td>

                        {/* Permissions Summary Badges */}
                        <td className="px-6 py-4 max-w-md">
                          <div className="flex items-center gap-1.5 mb-1.5">
                            <span className="text-[11px] font-bold text-indigo-700 bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded-md">
                              {role.permissions.length} modules
                            </span>
                          </div>
                          <div className="flex flex-wrap gap-1 max-h-16 overflow-y-auto">
                            {role.permissions.map((p, idx) => (
                              <span
                                key={idx}
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[10px] font-medium"
                              >
                                <span className="capitalize">{p.module}</span>
                                <span className="w-1 h-1 rounded-full bg-slate-400" />
                                <span className="text-indigo-600 font-bold">{p.actions.length} acts</span>
                              </span>
                            ))}
                          </div>
                        </td>

                        {/* Assigned Staff */}
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-1.5 text-slate-600">
                            <Users className="w-3.5 h-3.5 text-slate-400" />
                            <span className="font-semibold text-slate-800">
                              {role.assignedUsersCount || 0}
                            </span>
                            <span className="text-slate-400">staff assigned</span>
                          </div>
                        </td>

                        {/* Actions */}
                        <td className="px-6 py-4 text-right whitespace-nowrap">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => handleOpenEditModal(role)}
                              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-50 hover:bg-indigo-100 text-indigo-600 transition cursor-pointer flex items-center gap-1.5"
                              title="Configure Access"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                              <span>Configure Access</span>
                            </button>
                            {!role.isSystemRole && (
                              <button
                                onClick={() => handleDeleteRole(role)}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                                title="Delete Role"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Staff Assignment */}
        {activeTab === 'staff' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="px-6 py-3.5">Staff Member</th>
                  <th className="px-6 py-3.5">Role</th>
                  <th className="px-6 py-3.5">Contact Details</th>
                  <th className="px-6 py-3.5">Account Status</th>
                  <th className="px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {staff.map((member) => (
                  <tr key={member._id} className="hover:bg-slate-50/80 transition">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-xs shrink-0">
                          {member.firstName.charAt(0)}
                        </div>
                        <div>
                          <span className="font-bold text-slate-900 block">
                            {member.firstName} {member.lastName}
                          </span>
                          <span className="text-[11px] text-slate-400 block">{member.email}</span>
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      {member.roleId ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                          <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" />
                          {member.roleId.name}
                        </span>
                      ) : member.role === 'INSTITUTE_ADMIN' ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-purple-50 text-purple-700 border border-purple-200">
                          Institute Admin
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-slate-100 text-slate-700">
                          {member.role ? member.role.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase()) : 'Staff'}
                        </span>
                      )}
                    </td>

                    <td className="px-6 py-4 text-slate-500">
                      <div>{member.email}</div>
                      {member.phone && <div className="text-[11px] text-slate-400">{member.phone}</div>}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${member.status === 'ACTIVE'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-amber-50 text-amber-700'
                          }`}
                      >
                        {member.status}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => handleOpenAssignModal(member)}
                        className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-50 hover:bg-indigo-100 text-indigo-600 transition cursor-pointer"
                      >
                        Change Role
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 3: Permissions Matrix */}
        {activeTab === 'matrix' && (
          <div className="p-6 overflow-x-auto">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Cross-Role Permission Matrix
                </h3>
                <p className="text-xs text-slate-500">
                  Quick visual overview of which role has access to which modules and actions.
                </p>
              </div>
            </div>

            <table className="min-w-full text-left border-collapse border border-slate-200 rounded-xl overflow-hidden">
              <thead>
                <tr className="bg-slate-100 text-[11px] font-bold uppercase tracking-wider text-slate-600">
                  <th className="px-4 py-3 border border-slate-200 bg-slate-100 sticky left-0 z-10 w-56">
                    Module
                  </th>
                  {roles.map((r) => (
                    <th key={r._id} className="px-4 py-3 border border-slate-200 text-center">
                      <div className="font-bold text-slate-900">{r.name}</div>
                      <div className="text-[10px] font-normal text-slate-400 lowercase">
                        {r.permissions.length} modules granted
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-xs">
                {catalog.map((mod) => (
                  <tr key={mod.id} className="hover:bg-slate-50/50">
                    <td className="px-4 py-3 border border-slate-200 bg-white sticky left-0 z-10">
                      <div className="font-semibold text-slate-900">{mod.name}</div>
                      <div className="text-[10px] text-slate-400">{mod.category}</div>
                    </td>

                    {roles.map((r) => {
                      const perm = r.permissions.find(
                        (p) => p.module === '*' || p.module === mod.id
                      );
                      const hasAll = perm && (perm.actions.includes('*') || perm.actions.length === mod.actions.length);

                      return (
                        <td
                          key={r._id}
                          className="px-4 py-3 border border-slate-200 text-center align-middle"
                        >
                          {perm ? (
                            <div className="inline-flex flex-col items-center">
                              {hasAll ? (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                                  <Check className="w-3 h-3 text-emerald-600" /> Full Access
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700">
                                  {perm.actions.length} / {mod.actions.length} acts
                                </span>
                              )}
                              <span className="text-[9px] text-slate-400 mt-1">
                                {perm.actions.join(', ')}
                              </span>
                            </div>
                          ) : (
                            <span className="text-slate-300 font-bold">—</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal 1: Create / Edit Role Modal */}
      {isModalOpen &&
        createPortal(
          <div className="fixed inset-0 z-[9999] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-hidden">
            <div
              onScroll={(e) => { e.currentTarget.scrollTop = 0; }}
              className="bg-white rounded-3xl max-w-4xl w-full shadow-2xl border border-slate-100 flex flex-col overflow-hidden animate-scaleUp my-auto"
              style={{ height: '88vh', maxHeight: '88vh' }}
            >
              <form
                onSubmit={handleSaveRole}
                onScroll={(e) => { e.currentTarget.scrollTop = 0; }}
                className="flex flex-col h-full min-h-0 w-full overflow-hidden"
              >
                {/* Modal Header (Fixed at top) */}
                <div className="p-5 sm:p-6 border-b border-slate-200 bg-slate-50 flex items-center justify-between shrink-0">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900 font-heading">
                      {editingRoleId ? 'Edit Role & Module Permissions' : 'Create Custom Institute Role'}
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Set permissions per module. Only granted actions will be allowed for staff assigned this role.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Modal Body (Scrolls smoothly without overlapping) */}
                <div
                  className="flex-1 min-h-0 overflow-y-auto p-5 sm:p-6 space-y-6"
                  style={{ flex: '1 1 auto', minHeight: 0 }}
                >
                  {/* Error Banner inside Modal */}
                  {errorMsg && (
                    <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 flex items-center justify-between text-xs animate-fadeIn">
                      <div className="flex items-center gap-2.5">
                        <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                        <span className="font-medium">{errorMsg}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setErrorMsg(null)}
                        className="text-rose-500 hover:text-rose-700 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}

                  {/* Basic Role Info */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="md:col-span-2 space-y-1.5">
                      <label className="text-xs font-bold text-slate-700">Role Name <span className="text-red-500">*</span></label>
                      <input
                        type="text"
                        value={modalRoleName}
                        onChange={(e) => setModalRoleName(e.target.value)}
                        placeholder="e.g. Accountant, Academic Coordinator, Front Desk"
                        className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 focus:outline-hidden focus:border-indigo-500 transition"
                        required
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700">Status</label>
                      <select
                        value={modalStatus}
                        onChange={(e) => setModalStatus(e.target.value as any)}
                        className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 focus:outline-hidden focus:border-indigo-500 transition bg-white"
                      >
                        <option value="ACTIVE">ACTIVE</option>
                        <option value="INACTIVE">INACTIVE</option>
                      </select>
                    </div>

                    <div className="md:col-span-3 space-y-1.5">
                      <label className="text-xs font-bold text-slate-700">Role Description</label>
                      <input
                        type="text"
                        value={modalDescription}
                        onChange={(e) => setModalDescription(e.target.value)}
                        placeholder="Brief description of duties and authorization scope"
                        className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 focus:outline-hidden focus:border-indigo-500 transition"
                      />
                    </div>
                  </div>

                  {/* Instant Template Selector */}
                  <div className="p-4 rounded-2xl bg-indigo-50/60 border border-indigo-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-indigo-600 shrink-0" />
                      <span className="text-xs font-semibold text-indigo-950">
                        Quick Template Fill (1-Click Preset):
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 flex-wrap">
                      {templates.map((tmpl) => (
                        <button
                          key={tmpl.slug}
                          type="button"
                          onClick={() => handleApplyTemplate(tmpl.slug)}
                          className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-white text-indigo-700 border border-indigo-200 hover:bg-indigo-600 hover:text-white transition cursor-pointer shadow-2xs"
                        >
                          {tmpl.name}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Search & Global Checklist Actions */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-slate-100">
                    <div>
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                        Module Access & Action Matrix
                      </h3>
                      <span className="text-[11px] text-slate-400">
                        Configure which modules this role can access and which actions they can perform.
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="relative">
                        <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2" />
                        <input
                          type="text"
                          value={modalModuleSearch}
                          onChange={(e) => setModalModuleSearch(e.target.value)}
                          placeholder="Filter modules..."
                          className="pl-8 pr-2.5 py-1 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:border-indigo-500 w-40 sm:w-48"
                        />
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={handleGlobalSelectAll}
                          className="text-[11px] font-bold text-indigo-600 hover:text-indigo-800 transition cursor-pointer"
                        >
                          Select All
                        </button>
                        <span className="text-slate-300">|</span>
                        <button
                          type="button"
                          onClick={handleGlobalClearAll}
                          className="text-[11px] font-bold text-slate-500 hover:text-slate-700 transition cursor-pointer"
                        >
                          Clear All
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Grouped Modules */}
                  {Object.keys(groupedModules).length === 0 ? (
                    <div className="py-8 text-center text-xs text-slate-400">
                      No modules match '{modalModuleSearch}'.
                      <button
                        type="button"
                        onClick={() => setModalModuleSearch('')}
                        className="ml-2 font-bold text-indigo-600 hover:underline cursor-pointer"
                      >
                        Reset search
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-6">
                      {Object.entries(groupedModules).map(([category, modules]) => (
                        <div key={category} className="space-y-3">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-md">
                              {category}
                            </span>
                            <div className="h-px bg-slate-200 flex-1" />
                          </div>

                          <div className="grid grid-cols-1 gap-3">
                            {modules.map((mod) => {
                              const activeActions = selectedPermissions[mod.id] || [];
                              const actionsList = mod.actions || [];
                              const allActionIds = actionsList.map((a) => a.id);
                              const isAllSelected =
                                allActionIds.length > 0 &&
                                allActionIds.every((act) => activeActions.includes(act));

                              return (
                                <div
                                  key={mod.id}
                                  className={`p-3.5 rounded-2xl border transition ${activeActions.length > 0
                                    ? 'border-indigo-200 bg-indigo-50/20 shadow-2xs'
                                    : 'border-slate-200 bg-white hover:border-slate-300'
                                    }`}
                                >
                                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2.5">
                                    <div>
                                      <span className="text-xs font-bold text-slate-900">
                                        {mod.name}
                                      </span>
                                      <p className="text-[11px] text-slate-500">{mod.description}</p>
                                    </div>

                                    <button
                                      type="button"
                                      onClick={() => handleToggleModuleAll(mod.id, allActionIds)}
                                      className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition shrink-0 cursor-pointer ${isAllSelected
                                        ? 'bg-indigo-600 text-white shadow-2xs'
                                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                        }`}
                                    >
                                      {isAllSelected ? 'Full Access Granted' : 'Grant All Actions'}
                                    </button>
                                  </div>

                                  {/* Action Buttons */}
                                  <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
                                    {actionsList.map((act) => {
                                      const isChecked = activeActions.includes(act.id);
                                      return (
                                        <button
                                          key={act.id}
                                          type="button"
                                          onClick={() => handleToggleAction(mod.id, act.id)}
                                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border cursor-pointer select-none transition ${isChecked
                                            ? 'bg-indigo-600 text-white border-indigo-600 shadow-2xs'
                                            : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                                            }`}
                                        >
                                          <span
                                            className={`w-3.5 h-3.5 rounded-sm flex items-center justify-center border text-[9px] ${isChecked
                                              ? 'border-white bg-white text-indigo-600'
                                              : 'border-slate-300 bg-white'
                                              }`}
                                          >
                                            {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                                          </span>
                                          <span>{act.label}</span>
                                        </button>
                                      );
                                    })}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Modal Dedicated Fixed Footer (Always pinned at bottom with mt-auto) */}
                <div className="p-4 sm:p-5 border-t border-slate-200 bg-slate-50 flex items-center justify-between gap-3 shrink-0 mt-auto">
                  <div className="text-xs text-slate-500 hidden sm:block">
                    <span className="font-semibold text-slate-800">
                      {Object.keys(selectedPermissions).length}
                    </span>{' '}
                    modules •{' '}
                    <span className="font-semibold text-indigo-600">
                      {totalGrantedActions}
                    </span>{' '}
                    actions granted
                  </div>

                  <div className="flex items-center gap-3 ml-auto">
                    <button
                      type="button"
                      onClick={() => setIsModalOpen(false)}
                      className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-200 transition cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="px-5 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm transition disabled:opacity-50 cursor-pointer"
                    >
                      {isSubmitting
                        ? 'Saving Role...'
                        : editingRoleId
                          ? 'Update Role Permissions'
                          : 'Create Role'}
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>,
          document.body
        )}

      {/* Modal 2: Assign Staff Role Modal */}
      {isAssignModalOpen &&
        createPortal(
          <div className="fixed inset-0 z-[9999] overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-slate-100 overflow-hidden animate-scaleUp my-auto">
              <div className="p-5 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">Assign Role to Staff Member</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Select a faculty or staff member and link them to an active role.
                  </p>
                </div>
                <button
                  onClick={() => setIsAssignModalOpen(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSaveAssignment} className="p-6 space-y-4">
                {/* Pick User */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">Select Staff Member <span className="text-red-500">*</span></label>
                  <select
                    value={selectedStaffUser?._id || ''}
                    onChange={(e) => {
                      const found = staff.find((s) => s._id === e.target.value);
                      setSelectedStaffUser(found || null);
                      setAssignRoleId(found?.roleId?._id || '');
                    }}
                    className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 focus:outline-hidden focus:border-indigo-500 bg-white"
                    required
                  >
                    <option value="">Select staff user...</option>
                    {staff.map((m) => (
                      <option key={m._id} value={m._id}>
                        {m.firstName} {m.lastName} ({m.email})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Pick Role */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">Assigned Role <span className="text-red-500">*</span></label>
                  <select
                    value={assignRoleId}
                    onChange={(e) => setAssignRoleId(e.target.value)}
                    className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 focus:outline-hidden focus:border-indigo-500 bg-white"
                  >
                    <option value="">-- Standard Role (Default Permissions) --</option>
                    {roles.map((r) => (
                      <option key={r._id} value={r._id}>
                        {r.name} ({r.permissions.length} modules granted)
                      </option>
                    ))}
                  </select>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setIsAssignModalOpen(false)}
                    className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isAssigning || !selectedStaffUser}
                    className="px-4 py-2 text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-sm transition disabled:opacity-50 cursor-pointer"
                  >
                    {isAssigning ? 'Assigning...' : 'Confirm Assignment'}
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};

export default RolesPage;
