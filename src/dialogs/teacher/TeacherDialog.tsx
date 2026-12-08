import React, { useState, useEffect } from 'react';
import {
  X,
  AlertCircle,
  Upload,
  FileText,
  CheckCircle2,
  Trash2,
  Loader2,
  GraduationCap,
  IndianRupee,
  CreditCard,
  Landmark,
  ShieldCheck,
  ChevronRight,
  ChevronLeft,
  UserCheck,
  Lock,
  BookOpen,
} from 'lucide-react';
import { api } from '../../services/api.js';
import { uploadService } from '../../services/upload.service.js';
import { roleService, type AssignableRole } from '../../services/roleService.js';

export interface TeacherFormData {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  phone: string;
  role?: string;
  roleId?: string;
  subject?: string;
  salary?: string | number;

  // Education
  education?: string;
  degreeUrl?: string;
  degreeFileName?: string;
  education10th?: string;
  education10thDocUrl?: string;
  education12th?: string;
  education12thDocUrl?: string;
  graduation?: string;
  graduationDocUrl?: string;
  postGraduation?: string;
  postGraduationDocUrl?: string;

  // KYC
  aadhaarNumber?: string;
  aadhaarDocUrl?: string;
  panNumber?: string;
  panDocUrl?: string;

  // Bank
  bankName?: string;
  accountNumber?: string;
  ifscCode?: string;
  accountHolderName?: string;
}

export interface TeacherDialogProps {
  isOpen: boolean;
  onClose: () => void;
  formData: TeacherFormData;
  onFormDataChange: (data: TeacherFormData) => void;
  onSubmit: (e: React.FormEvent) => void;
  submitting: boolean;
  error: string | null;
  isEdit?: boolean;
}

// Reusable Document Upload Box
const DocumentUploadBox: React.FC<{
  title: string;
  docUrl?: string;
  placeholderText?: string;
  onUpload: (url: string) => void;
  onRemove: () => void;
}> = ({ title, docUrl, placeholderText = 'Upload Document (PDF/Image)', onUpload, onRemove }) => {
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setUploadError(null);

    try {
      const res = await uploadService.uploadFile(file, 'document');
      onUpload(res.url);
    } catch (err: any) {
      setUploadError(err.response?.data?.message || 'Upload failed.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-1">
      <span className="text-[11px] font-semibold text-slate-700 block">{title}</span>

      {docUrl ? (
        <div className="flex items-center justify-between p-2.5 bg-emerald-50/70 border border-emerald-200 rounded-xl">
          <div className="flex items-center gap-2 overflow-hidden">
            <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
              <FileText className="w-3.5 h-3.5" />
            </div>
            <div className="truncate">
              <p className="text-xs font-semibold text-slate-800 truncate">Document Attached</p>
              <div className="flex items-center gap-1 text-[10px] text-emerald-600 font-medium">
                <CheckCircle2 className="w-3 h-3" />
                <span>Uploaded</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <a
              href={docUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-2 py-1 text-[10px] font-semibold text-indigo-600 hover:text-indigo-800 bg-white border border-indigo-200 rounded-lg shadow-2xs hover:bg-indigo-50 transition"
            >
              View
            </a>
            <button
              type="button"
              onClick={onRemove}
              className="p-1 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer"
              title="Remove document"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      ) : (
        <div>
          <label className="flex items-center justify-center gap-2 p-2.5 border border-dashed border-slate-300 hover:border-indigo-400 hover:bg-indigo-50/20 rounded-xl cursor-pointer bg-slate-50/50 transition">
            {uploading ? (
              <div className="flex items-center gap-1.5 text-xs text-indigo-600 font-semibold py-0.5">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Uploading...</span>
              </div>
            ) : (
              <>
                <Upload className="w-3.5 h-3.5 text-slate-500" />
                <span className="text-xs font-medium text-slate-600">{placeholderText}</span>
              </>
            )}
            <input
              type="file"
              disabled={uploading}
              accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.webp"
              onChange={handleFileChange}
              className="hidden"
            />
          </label>
          {uploadError && <p className="text-[10px] text-red-600 font-medium mt-0.5">{uploadError}</p>}
        </div>
      )}
    </div>
  );
};

export const TeacherDialog: React.FC<TeacherDialogProps> = ({
  isOpen,
  onClose,
  formData,
  onFormDataChange,
  onSubmit,
  submitting,
  error,
  isEdit = false,
}) => {
  const [activeTab, setActiveTab] = useState<'basic' | 'education' | 'kyc_bank'>('basic');
  const [tabError, setTabError] = useState<string | null>(null);
  const [touchedFields, setTouchedFields] = useState<Record<string, boolean>>({});
  const [availableRoles, setAvailableRoles] = useState<AssignableRole[]>([]);
  const [loadingRoles, setLoadingRoles] = useState<boolean>(false);
  const [availableSubjects, setAvailableSubjects] = useState<Array<{ _id: string; name: string; code: string }>>([]);
  const [loadingSubjects, setLoadingSubjects] = useState<boolean>(false);

  useEffect(() => {
    if (isOpen) {
      setActiveTab('basic');
      setTabError(null);
      setTouchedFields({});
      fetchAssignableRoles();
      fetchSubjects();
    }
  }, [isOpen]);

  const fetchSubjects = async () => {
    try {
      setLoadingSubjects(true);
      const res = await api.get('/institute/subjects');
      const list = res.data?.data?.subjects || (Array.isArray(res.data?.data) ? res.data?.data : []);
      setAvailableSubjects(list);
    } catch (err) {
      console.error('Error fetching subjects:', err);
    } finally {
      setLoadingSubjects(false);
    }
  };

  const fetchAssignableRoles = async () => {
    try {
      setLoadingRoles(true);
      const roles = await roleService.getAssignableRoles();
      setAvailableRoles(roles);
      // Auto-select first available role if not selected or invalid (only in create mode)
      if (roles.length > 0 && !isEdit) {
        const exists = roles.some((r) => r.id === formData.role || r.code === formData.role || (formData.roleId && r.roleId === formData.roleId));
        if (!exists) {
          onFormDataChange({
            ...formData,
            role: roles[0].id,
            roleId: roles[0].roleId || '',
          });
        }
      }
    } catch (err) {
      console.error('Error fetching assignable roles:', err);
    } finally {
      setLoadingRoles(false);
    }
  };

  if (!isOpen) return null;

  // Step 1 Validation
  const validateStep1 = () => {
    if (!formData.firstName || !formData.firstName.trim()) {
      return 'First Name is required.';
    }
    if (!formData.lastName || !formData.lastName.trim()) {
      return 'Last Name is required.';
    }
    if (!formData.email || !formData.email.trim()) {
      return 'Email Address is required.';
    }
    if (!/^\S+@\S+\.\S+$/.test(formData.email.trim())) {
      return 'Please enter a valid email address.';
    }
    if (!isEdit && (!formData.password || formData.password.length < 6)) {
      return 'Initial Password must be at least 6 characters.';
    }
    if (isEdit && formData.password && formData.password.length < 6) {
      return 'New Password must be at least 6 characters if provided.';
    }
    return null;
  };

  // Bank Details Validation (Mandatory for teacher creation)
  const validateBankDetails = () => {
    if (!formData.bankName || !formData.bankName.trim()) {
      return 'Bank Name is required.';
    }
    if (!formData.accountHolderName || !formData.accountHolderName.trim()) {
      return 'Account Holder Name is required.';
    }
    if (!formData.accountNumber || !formData.accountNumber.trim()) {
      return 'Bank Account Number is required.';
    }
    if (formData.accountNumber.trim().length < 8) {
      return 'Please enter a valid Account Number (min 8 digits).';
    }
    if (!formData.ifscCode || !formData.ifscCode.trim()) {
      return 'Bank IFSC Code is required.';
    }
    if (formData.ifscCode.trim().length !== 11) {
      return 'IFSC Code must be exactly 11 characters (e.g. SBIN0001234).';
    }
    return null;
  };

  const isStep1Complete = !validateStep1();
  const isBankDetailsComplete = !validateBankDetails();

  const handleTabChange = (targetTab: 'basic' | 'education' | 'kyc_bank') => {
    if (targetTab !== 'basic') {
      const step1Err = validateStep1();
      if (step1Err) {
        setTabError('Pehele Step 1 (Basic Details) ke sabhi required fields fill karein!');
        setTouchedFields((prev) => ({ ...prev, firstName: true, lastName: true, email: true, password: true }));
        return;
      }
    }
    setTabError(null);
    setActiveTab(targetTab);
  };

  const handleNextStep = () => {
    if (activeTab === 'basic') {
      const step1Err = validateStep1();
      if (step1Err) {
        setTabError(step1Err);
        setTouchedFields((prev) => ({
          ...prev,
          firstName: true,
          lastName: true,
          email: true,
          password: true,
        }));
        return;
      }
      setTabError(null);
      setActiveTab('education');
    } else if (activeTab === 'education') {
      setTabError(null);
      setActiveTab('kyc_bank');
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // 1. Verify Step 1
    const step1Err = validateStep1();
    if (step1Err) {
      setActiveTab('basic');
      setTabError(step1Err);
      setTouchedFields((prev) => ({ ...prev, firstName: true, lastName: true, email: true, password: true }));
      return;
    }

    // 2. If not on last page, do not submit - advance step
    if (activeTab !== 'kyc_bank') {
      handleNextStep();
      return;
    }

    // 3. Verify Bank Details on Step 3
    const bankErr = validateBankDetails();
    if (bankErr) {
      setTabError(`Bank Details bharna anivarya hai: ${bankErr}`);
      setTouchedFields((prev) => ({
        ...prev,
        bankName: true,
        accountHolderName: true,
        accountNumber: true,
        ifscCode: true,
      }));
      return;
    }

    setTabError(null);
    onSubmit(e);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl space-y-4 border border-slate-200 my-8 max-h-[92vh] flex flex-col">
        {/* Modal Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 shrink-0">
          <div>
            <h3 className="font-bold text-slate-900 font-heading text-lg">
              {isEdit ? 'Edit Faculty Teacher' : 'Add Faculty Teacher'}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {isEdit
                ? 'Update teacher credentials, subject, education degrees & bank details'
                : 'Add teacher credentials, education degrees, Aadhaar/PAN documents & bank details'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Pills */}
        <div className="flex items-center gap-2 border-b border-slate-100 pb-2.5 shrink-0 overflow-x-auto">
          {/* Step 1 Pill */}
          <button
            type="button"
            onClick={() => handleTabChange('basic')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap ${
              activeTab === 'basic'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <UserCheck className="w-3.5 h-3.5" />
            <span>1. Basic & Salary</span>
            {isStep1Complete && (
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300 ml-0.5" />
            )}
          </button>

          {/* Step 2 Pill */}
          <button
            type="button"
            onClick={() => handleTabChange('education')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition whitespace-nowrap cursor-pointer ${
              activeTab === 'education'
                ? 'bg-indigo-600 text-white shadow-xs'
                : isStep1Complete
                ? 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                : 'bg-slate-100/70 text-slate-400 hover:bg-slate-100'
            }`}
            title={!isStep1Complete ? 'Pehle Step 1 complete karein' : ''}
          >
            {!isStep1Complete ? <Lock className="w-3 h-3 text-slate-400" /> : <GraduationCap className="w-3.5 h-3.5" />}
            <span>2. Education & Degrees (10th/12th/Grad/PG)</span>
          </button>

          {/* Step 3 Pill */}
          <button
            type="button"
            onClick={() => handleTabChange('kyc_bank')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition whitespace-nowrap cursor-pointer ${
              activeTab === 'kyc_bank'
                ? 'bg-indigo-600 text-white shadow-xs'
                : isStep1Complete
                ? 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                : 'bg-slate-100/70 text-slate-400 hover:bg-slate-100'
            }`}
            title={!isStep1Complete ? 'Pehle Step 1 complete karein' : ''}
          >
            {!isStep1Complete ? (
              <Lock className="w-3 h-3 text-slate-400" />
            ) : (
              <ShieldCheck className="w-3.5 h-3.5" />
            )}
            <span>3. KYC & Bank Details</span>
            {isBankDetailsComplete && (
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 ml-0.5" />
            )}
          </button>
        </div>

        {/* Step incomplete notification / error banner */}
        {tabError && (
          <div className="p-3 bg-amber-50 text-amber-800 text-xs rounded-xl border border-amber-200 flex items-center gap-2 shrink-0 animate-fade-in">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
            <span className="font-medium">{tabError}</span>
          </div>
        )}

        {/* Global error banner */}
        {error && (
          <div className="p-3 bg-red-50 text-red-700 text-xs rounded-xl flex items-center gap-2 shrink-0">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Form Container */}
        <form
          onSubmit={handleFormSubmit}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              const target = e.target as HTMLElement;
              if (target.tagName === 'INPUT') {
                e.preventDefault();
                if (activeTab !== 'kyc_bank') {
                  handleNextStep();
                }
              }
            }
          }}
          className="space-y-4 overflow-y-auto pr-1 flex-1"
        >
          {/* TAB 1: BASIC & SALARY */}
          {activeTab === 'basic' && (
            <div className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                {/* First Name */}
                <div>
                  <label className="text-xs font-semibold text-slate-700 flex items-center">
                    <span>First Name</span>
                    <span className="text-red-500 font-bold ml-1 text-sm">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.firstName}
                    onChange={(e) => {
                      onFormDataChange({ ...formData, firstName: e.target.value });
                      if (tabError) setTabError(null);
                    }}
                    className={`w-full mt-1 px-3 py-2 border rounded-xl text-xs focus:outline-hidden transition ${
                      touchedFields.firstName && !formData.firstName.trim()
                        ? 'border-red-400 focus:border-red-500 bg-red-50/20'
                        : 'border-slate-200 focus:border-indigo-500'
                    }`}
                    placeholder="Ratan"
                  />
                  {touchedFields.firstName && !formData.firstName.trim() && (
                    <p className="text-[10px] text-red-500 font-medium mt-0.5">First name is required</p>
                  )}
                </div>

                {/* Last Name */}
                <div>
                  <label className="text-xs font-semibold text-slate-700 flex items-center">
                    <span>Last Name</span>
                    <span className="text-red-500 font-bold ml-1 text-sm">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.lastName}
                    onChange={(e) => {
                      onFormDataChange({ ...formData, lastName: e.target.value });
                      if (tabError) setTabError(null);
                    }}
                    className={`w-full mt-1 px-3 py-2 border rounded-xl text-xs focus:outline-hidden transition ${
                      touchedFields.lastName && !formData.lastName.trim()
                        ? 'border-red-400 focus:border-red-500 bg-red-50/20'
                        : 'border-slate-200 focus:border-indigo-500'
                    }`}
                    placeholder="Verma"
                  />
                  {touchedFields.lastName && !formData.lastName.trim() && (
                    <p className="text-[10px] text-red-500 font-medium mt-0.5">Last name is required</p>
                  )}
                </div>
              </div>

              {/* Email Address */}
              <div>
                <label className="text-xs font-semibold text-slate-700 flex items-center">
                  <span>Email Address</span>
                  <span className="text-red-500 font-bold ml-1 text-sm">*</span>
                </label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => {
                    onFormDataChange({ ...formData, email: e.target.value });
                    if (tabError) setTabError(null);
                  }}
                  className={`w-full mt-1 px-3 py-2 border rounded-xl text-xs focus:outline-hidden transition ${
                    touchedFields.email &&
                    (!formData.email.trim() || !/^\S+@\S+\.\S+$/.test(formData.email.trim()))
                      ? 'border-red-400 focus:border-red-500 bg-red-50/20'
                      : 'border-slate-200 focus:border-indigo-500'
                  }`}
                  placeholder="ratan.verma@example.com"
                />
                {touchedFields.email && !formData.email.trim() && (
                  <p className="text-[10px] text-red-500 font-medium mt-0.5">Email address is required</p>
                )}
                {touchedFields.email && formData.email.trim() && !/^\S+@\S+\.\S+$/.test(formData.email.trim()) && (
                  <p className="text-[10px] text-red-500 font-medium mt-0.5">Please provide a valid email format</p>
                )}
              </div>

              {/* Password & Phone */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 flex items-center">
                    <span>{isEdit ? 'New Password (Optional)' : 'Initial Password'}</span>
                    {!isEdit && <span className="text-red-500 font-bold ml-1 text-sm">*</span>}
                  </label>
                  <input
                    type="password"
                    required={!isEdit}
                    minLength={6}
                    value={formData.password}
                    onChange={(e) => {
                      onFormDataChange({ ...formData, password: e.target.value });
                      if (tabError) setTabError(null);
                    }}
                    className={`w-full mt-1 px-3 py-2 border rounded-xl text-xs focus:outline-hidden transition ${
                      touchedFields.password && !isEdit && (!formData.password || formData.password.length < 6)
                        ? 'border-red-400 focus:border-red-500 bg-red-50/20'
                        : 'border-slate-200 focus:border-indigo-500'
                    }`}
                    placeholder={isEdit ? 'Leave blank to keep existing password' : 'Min 6 characters'}
                  />
                  {touchedFields.password && !isEdit && (!formData.password || formData.password.length < 6) && (
                    <p className="text-[10px] text-red-500 font-medium mt-0.5">Minimum 6 characters required</p>
                  )}
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700">Phone Number</label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => onFormDataChange({ ...formData, phone: e.target.value })}
                    placeholder="+91 98765 43210"
                    className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-hidden focus:border-indigo-500"
                  />
                </div>
              </div>

              {/* Role Selection & Subject */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Select Role (Excluding Student, from backend) */}
                <div>
                  <label className="text-xs font-semibold text-slate-700 flex items-center justify-between">
                    <span className="flex items-center">
                      <span>Select Role</span>
                      <span className="text-red-500 font-bold ml-1 text-sm">*</span>
                    </span>
                    {loadingRoles && (
                      <span className="text-[10px] text-slate-400 flex items-center gap-1 font-normal">
                        <Loader2 className="w-2.5 h-2.5 animate-spin" />
                        <span>Loading roles...</span>
                      </span>
                    )}
                  </label>
                  <div className="relative mt-1">
                    <select
                      value={
                        availableRoles.find(
                          (r) =>
                            r.id === formData.role ||
                            r.code === formData.role ||
                            (formData.roleId && r.roleId === formData.roleId)
                        )?.id || formData.role || (availableRoles[0]?.id ?? '')
                      }
                      onChange={(e) => {
                        const selectedVal = e.target.value;
                        const matchedRole = availableRoles.find((r) => r.id === selectedVal || r.code === selectedVal);
                        onFormDataChange({
                          ...formData,
                          role: matchedRole ? matchedRole.id : selectedVal,
                          roleId: matchedRole?.roleId || '',
                        });
                        if (tabError) setTabError(null);
                      }}
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-hidden focus:border-indigo-500 bg-white font-medium text-slate-800"
                    >
                      {availableRoles.length === 0 ? (
                        <option value="TEACHER">Teacher</option>
                      ) : (
                        availableRoles.map((role) => (
                          <option key={role.id} value={role.id}>
                            {role.name}
                          </option>
                        ))
                      )}
                    </select>
                  </div>
                  {/* Selected Role description */}
                  {Boolean(
                    formData.role &&
                      availableRoles.find((r) => r.id === formData.role || r.code === formData.role)?.description
                  ) && (
                    <p className="text-[10px] text-slate-400 mt-1 truncate">
                      {availableRoles.find((r) => r.id === formData.role || r.code === formData.role)?.description}
                    </p>
                  )}
                </div>

                {/* Teaching Subject / Specialization */}
                <div>
                  <label className="text-xs font-semibold text-slate-700 flex items-center justify-between">
                    <span className="flex items-center gap-1">
                      <BookOpen className="w-3.5 h-3.5 text-indigo-600" />
                      <span>Teaching Subject</span>
                    </span>
                    {loadingSubjects && (
                      <span className="text-[10px] text-slate-400">Loading subjects...</span>
                    )}
                  </label>
                  {availableSubjects.length > 0 ? (
                    <div className="space-y-1.5 mt-1">
                      <select
                        value={
                          availableSubjects.some((s) => s.name === formData.subject)
                            ? formData.subject
                            : formData.subject
                            ? '__custom__'
                            : ''
                        }
                        onChange={(e) => {
                          const val = e.target.value;
                          if (val === '__custom__') {
                            // keep custom
                          } else {
                            onFormDataChange({ ...formData, subject: val });
                          }
                        }}
                        className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-hidden focus:border-indigo-500 bg-white"
                      >
                        <option value="">-- Select Institute Subject --</option>
                        {availableSubjects.map((sub) => (
                          <option key={sub._id || sub.code} value={sub.name}>
                            {sub.name} ({sub.code})
                          </option>
                        ))}
                        <option value="__custom__">✎ Enter Custom Subject...</option>
                      </select>

                      {(!availableSubjects.some((s) => s.name === formData.subject) &&
                        formData.subject) ||
                      formData.subject === '__custom__' ? (
                        <input
                          type="text"
                          value={formData.subject === '__custom__' ? '' : formData.subject}
                          onChange={(e) =>
                            onFormDataChange({ ...formData, subject: e.target.value })
                          }
                          placeholder="Type custom subject name..."
                          className="w-full px-3 py-2 border border-indigo-300 rounded-xl text-xs focus:outline-hidden focus:border-indigo-500 bg-indigo-50/20"
                        />
                      ) : null}
                    </div>
                  ) : (
                    <div className="mt-1">
                      <input
                        type="text"
                        value={formData.subject || ''}
                        onChange={(e) =>
                          onFormDataChange({ ...formData, subject: e.target.value })
                        }
                        placeholder="e.g. Mathematics, Physics, English"
                        className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-hidden focus:border-indigo-500"
                      />
                      <p className="text-[10px] text-slate-400 mt-1">
                        No subjects added yet. You can create subjects from the Academic Subjects menu.
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Monthly Salary */}
              <div>
                <label className="text-xs font-semibold text-slate-700 flex items-center gap-1">
                  <IndianRupee className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Monthly Salary (₹ / Month)</span>
                </label>
                <input
                  type="number"
                  min="0"
                  value={formData.salary ?? ''}
                  onChange={(e) => onFormDataChange({ ...formData, salary: e.target.value })}
                  placeholder="e.g. 50000"
                  className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-hidden focus:border-indigo-500"
                />
              </div>
            </div>
          )}

          {/* TAB 2: EDUCATION & DEGREES */}
          {activeTab === 'education' && (
            <div className="space-y-4">
              <div className="p-3 bg-indigo-50/50 rounded-2xl border border-indigo-100 text-xs text-indigo-900 flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-indigo-600 shrink-0" />
                <span>
                  Enter educational qualifications and upload certificates for Post Graduation, Graduation, 12th & 10th.
                </span>
              </div>

              {/* Post Graduation */}
              <div className="p-3.5 border border-slate-200 rounded-2xl bg-white space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-purple-500"></span>
                    Post Graduation (PG / Masters / Ph.D)
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 items-center">
                  <div>
                    <label className="text-[11px] font-semibold text-slate-600">Degree & University</label>
                    <input
                      type="text"
                      value={formData.postGraduation || ''}
                      onChange={(e) => onFormDataChange({ ...formData, postGraduation: e.target.value })}
                      placeholder="e.g. M.Sc (Mathematics), Delhi University"
                      className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-hidden focus:border-indigo-500"
                    />
                  </div>
                  <DocumentUploadBox
                    title="PG Degree Certificate"
                    docUrl={formData.postGraduationDocUrl}
                    placeholderText="Upload PG Degree (PDF/Image)"
                    onUpload={(url) => onFormDataChange({ ...formData, postGraduationDocUrl: url })}
                    onRemove={() => onFormDataChange({ ...formData, postGraduationDocUrl: '' })}
                  />
                </div>
              </div>

              {/* Graduation */}
              <div className="p-3.5 border border-slate-200 rounded-2xl bg-white space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
                    Graduation (Bachelors / Under Graduate)
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 items-center">
                  <div>
                    <label className="text-[11px] font-semibold text-slate-600">Degree & College</label>
                    <input
                      type="text"
                      value={formData.graduation || ''}
                      onChange={(e) =>
                        onFormDataChange({
                          ...formData,
                          graduation: e.target.value,
                          education: e.target.value,
                        })
                      }
                      placeholder="e.g. B.Sc (Hons), B.Ed, B.Tech"
                      className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-hidden focus:border-indigo-500"
                    />
                  </div>
                  <DocumentUploadBox
                    title="Graduation Degree Certificate"
                    docUrl={formData.graduationDocUrl || formData.degreeUrl}
                    placeholderText="Upload Degree (PDF/Image)"
                    onUpload={(url) =>
                      onFormDataChange({
                        ...formData,
                        graduationDocUrl: url,
                        degreeUrl: url,
                      })
                    }
                    onRemove={() =>
                      onFormDataChange({
                        ...formData,
                        graduationDocUrl: '',
                        degreeUrl: '',
                      })
                    }
                  />
                </div>
              </div>

              {/* 12th / Senior Secondary */}
              <div className="p-3.5 border border-slate-200 rounded-2xl bg-white space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                    12th / Higher Secondary
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 items-center">
                  <div>
                    <label className="text-[11px] font-semibold text-slate-600">Board / Stream / Marks</label>
                    <input
                      type="text"
                      value={formData.education12th || ''}
                      onChange={(e) => onFormDataChange({ ...formData, education12th: e.target.value })}
                      placeholder="e.g. CBSE (Science PCM) - 88%"
                      className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-hidden focus:border-indigo-500"
                    />
                  </div>
                  <DocumentUploadBox
                    title="12th Marksheet / Certificate"
                    docUrl={formData.education12thDocUrl}
                    placeholderText="Upload 12th Marksheet"
                    onUpload={(url) => onFormDataChange({ ...formData, education12thDocUrl: url })}
                    onRemove={() => onFormDataChange({ ...formData, education12thDocUrl: '' })}
                  />
                </div>
              </div>

              {/* 10th / Secondary */}
              <div className="p-3.5 border border-slate-200 rounded-2xl bg-white space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-teal-500"></span>
                    10th / Secondary (Tenth)
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 items-center">
                  <div>
                    <label className="text-[11px] font-semibold text-slate-600">School / Board / Marks</label>
                    <input
                      type="text"
                      value={formData.education10th || ''}
                      onChange={(e) => onFormDataChange({ ...formData, education10th: e.target.value })}
                      placeholder="e.g. ICSE / CBSE - 90%"
                      className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-hidden focus:border-indigo-500"
                    />
                  </div>
                  <DocumentUploadBox
                    title="10th Marksheet / Certificate"
                    docUrl={formData.education10thDocUrl}
                    placeholderText="Upload 10th Marksheet"
                    onUpload={(url) => onFormDataChange({ ...formData, education10thDocUrl: url })}
                    onRemove={() => onFormDataChange({ ...formData, education10thDocUrl: '' })}
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: KYC & BANK DETAILS */}
          {activeTab === 'kyc_bank' && (
            <div className="space-y-4">
              {/* KYC Documents Section */}
              <div className="p-3.5 border border-slate-200 rounded-2xl bg-white space-y-3">
                <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                  <CreditCard className="w-3.5 h-3.5 text-indigo-600" />
                  Government Identity Documents (Aadhaar & PAN)
                </span>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Aadhaar Card */}
                  <div className="space-y-2 p-3 bg-slate-50/70 rounded-xl border border-slate-200/80">
                    <div>
                      <label className="text-[11px] font-semibold text-slate-700">Aadhaar Card Number</label>
                      <input
                        type="text"
                        maxLength={16}
                        value={formData.aadhaarNumber || ''}
                        onChange={(e) => onFormDataChange({ ...formData, aadhaarNumber: e.target.value })}
                        placeholder="12-digit Aadhaar number"
                        className="w-full mt-1 px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs focus:outline-hidden focus:border-indigo-500"
                      />
                    </div>
                    <DocumentUploadBox
                      title="Aadhaar Card Document"
                      docUrl={formData.aadhaarDocUrl}
                      placeholderText="Upload Aadhaar (PDF/JPG/PNG)"
                      onUpload={(url) => onFormDataChange({ ...formData, aadhaarDocUrl: url })}
                      onRemove={() => onFormDataChange({ ...formData, aadhaarDocUrl: '' })}
                    />
                  </div>

                  {/* PAN Card */}
                  <div className="space-y-2 p-3 bg-slate-50/70 rounded-xl border border-slate-200/80">
                    <div>
                      <label className="text-[11px] font-semibold text-slate-700">PAN Card Number</label>
                      <input
                        type="text"
                        maxLength={10}
                        value={formData.panNumber || ''}
                        onChange={(e) => onFormDataChange({ ...formData, panNumber: e.target.value.toUpperCase() })}
                        placeholder="e.g. ABCDE1234F"
                        className="w-full mt-1 px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs focus:outline-hidden focus:border-indigo-500 uppercase"
                      />
                    </div>
                    <DocumentUploadBox
                      title="PAN Card Document"
                      docUrl={formData.panDocUrl}
                      placeholderText="Upload PAN Card (PDF/JPG/PNG)"
                      onUpload={(url) => onFormDataChange({ ...formData, panDocUrl: url })}
                      onRemove={() => onFormDataChange({ ...formData, panDocUrl: '' })}
                    />
                  </div>
                </div>
              </div>

              {/* Bank Details Section */}
              <div className="p-3.5 border border-slate-200 rounded-2xl bg-white space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                    <Landmark className="w-3.5 h-3.5 text-emerald-600" />
                    Bank Account Details (Salary & Disbursement)
                  </span>
                  <span className="text-[10px] font-bold text-red-500 bg-red-50 border border-red-200 px-2 py-0.5 rounded-full">
                    * Mandatory Details
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {/* Bank Name */}
                  <div>
                    <label className="text-[11px] font-semibold text-slate-700 flex items-center">
                      <span>Bank Name</span>
                      <span className="text-red-500 font-bold ml-1 text-xs">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.bankName || ''}
                      onChange={(e) => {
                        onFormDataChange({ ...formData, bankName: e.target.value });
                        if (tabError) setTabError(null);
                      }}
                      placeholder="e.g. State Bank of India, HDFC"
                      className={`w-full mt-1 px-3 py-2 border rounded-xl text-xs focus:outline-hidden transition ${
                        touchedFields.bankName && !formData.bankName?.trim()
                          ? 'border-red-400 focus:border-red-500 bg-red-50/20'
                          : 'border-slate-200 focus:border-indigo-500'
                      }`}
                    />
                    {touchedFields.bankName && !formData.bankName?.trim() && (
                      <p className="text-[10px] text-red-500 font-medium mt-0.5">Bank Name is required</p>
                    )}
                  </div>

                  {/* Account Holder Name */}
                  <div>
                    <label className="text-[11px] font-semibold text-slate-700 flex items-center">
                      <span>Account Holder Name</span>
                      <span className="text-red-500 font-bold ml-1 text-xs">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.accountHolderName || ''}
                      onChange={(e) => {
                        onFormDataChange({ ...formData, accountHolderName: e.target.value });
                        if (tabError) setTabError(null);
                      }}
                      placeholder="As per bank passbook"
                      className={`w-full mt-1 px-3 py-2 border rounded-xl text-xs focus:outline-hidden transition ${
                        touchedFields.accountHolderName && !formData.accountHolderName?.trim()
                          ? 'border-red-400 focus:border-red-500 bg-red-50/20'
                          : 'border-slate-200 focus:border-indigo-500'
                      }`}
                    />
                    {touchedFields.accountHolderName && !formData.accountHolderName?.trim() && (
                      <p className="text-[10px] text-red-500 font-medium mt-0.5">Account Holder Name is required</p>
                    )}
                  </div>

                  {/* Account Number */}
                  <div>
                    <label className="text-[11px] font-semibold text-slate-700 flex items-center">
                      <span>Account Number</span>
                      <span className="text-red-500 font-bold ml-1 text-xs">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.accountNumber || ''}
                      onChange={(e) => {
                        onFormDataChange({ ...formData, accountNumber: e.target.value.replace(/\D/g, '') });
                        if (tabError) setTabError(null);
                      }}
                      placeholder="e.g. 123456789012"
                      className={`w-full mt-1 px-3 py-2 border rounded-xl text-xs focus:outline-hidden transition font-mono ${
                        touchedFields.accountNumber &&
                        (!formData.accountNumber?.trim() || formData.accountNumber.trim().length < 8)
                          ? 'border-red-400 focus:border-red-500 bg-red-50/20'
                          : 'border-slate-200 focus:border-indigo-500'
                      }`}
                    />
                    {touchedFields.accountNumber && !formData.accountNumber?.trim() && (
                      <p className="text-[10px] text-red-500 font-medium mt-0.5">Account Number is required</p>
                    )}
                    {touchedFields.accountNumber &&
                      formData.accountNumber?.trim() &&
                      formData.accountNumber.trim().length < 8 && (
                        <p className="text-[10px] text-red-500 font-medium mt-0.5">
                          Account number must be at least 8 digits
                        </p>
                      )}
                  </div>

                  {/* IFSC Code */}
                  <div>
                    <label className="text-[11px] font-semibold text-slate-700 flex items-center">
                      <span>IFSC Code</span>
                      <span className="text-red-500 font-bold ml-1 text-xs">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={11}
                      value={formData.ifscCode || ''}
                      onChange={(e) => {
                        onFormDataChange({ ...formData, ifscCode: e.target.value.toUpperCase() });
                        if (tabError) setTabError(null);
                      }}
                      placeholder="e.g. SBIN0001234"
                      className={`w-full mt-1 px-3 py-2 border rounded-xl text-xs focus:outline-hidden transition font-mono uppercase ${
                        touchedFields.ifscCode &&
                        (!formData.ifscCode?.trim() || formData.ifscCode.trim().length !== 11)
                          ? 'border-red-400 focus:border-red-500 bg-red-50/20'
                          : 'border-slate-200 focus:border-indigo-500'
                      }`}
                    />
                    {touchedFields.ifscCode && !formData.ifscCode?.trim() && (
                      <p className="text-[10px] text-red-500 font-medium mt-0.5">IFSC Code is required</p>
                    )}
                    {touchedFields.ifscCode &&
                      formData.ifscCode?.trim() &&
                      formData.ifscCode.trim().length !== 11 && (
                        <p className="text-[10px] text-red-500 font-medium mt-0.5">
                          IFSC Code must be exactly 11 characters
                        </p>
                      )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Modal Footer */}
          <div className="flex items-center justify-between pt-3 border-t border-slate-100 shrink-0">
            <div>
              {activeTab !== 'basic' ? (
                <button
                  type="button"
                  onClick={() => {
                    setTabError(null);
                    setActiveTab(activeTab === 'kyc_bank' ? 'education' : 'basic');
                  }}
                  className="px-3.5 py-2 border border-slate-200 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-50 transition cursor-pointer flex items-center gap-1"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>Previous</span>
                </button>
              ) : (
                <div />
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 border border-slate-200 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer transition"
              >
                Cancel
              </button>

              {activeTab !== 'kyc_bank' ? (
                <button
                  type="button"
                  onClick={handleNextStep}
                  className="px-5 py-2 bg-indigo-600 text-white rounded-xl text-xs font-semibold hover:bg-indigo-500 shadow-md shadow-indigo-600/20 cursor-pointer transition flex items-center gap-1.5"
                >
                  <span>{activeTab === 'basic' ? 'Next ' : 'Next'}</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 bg-indigo-600 text-white rounded-xl text-xs font-semibold hover:bg-indigo-500 shadow-md shadow-indigo-600/20 disabled:opacity-50 cursor-pointer transition flex items-center gap-1.5"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>{isEdit ? 'Saving Changes...' : 'Creating Faculty...'}</span>
                    </>
                  ) : (
                    isEdit ? 'Save Changes' : 'Create Teacher'
                  )}
                </button>
              )}
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TeacherDialog;
