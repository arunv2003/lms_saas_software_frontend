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
  CreditCard,
  Landmark,
  ShieldCheck,
  ChevronRight,
  ChevronLeft,
  UserCheck,
  Building2,
  Camera,
  Users,
  School,
  BookOpen,
} from 'lucide-react';
import { uploadService } from '../../services/upload.service.js';
import { api } from '../../services/api.js';
import { useAppSelector } from '../../store/index.js';

export interface StudentFormData {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  phone: string;
  gender?: 'MALE' | 'FEMALE' | 'OTHER' | '';
  dateOfBirth?: string;
  address?: string;
  avatarUrl?: string;

  // Academic Classification & Program
  academyTrack: 'COLLEGE' | 'SCHOOL' | 'COACHING';
  admissionClass?: string;
  degreeProgram?: 'BA' | 'BSC' | 'BTECH' | '';
  academicStream?: string;
  academicYear?: string;
  rollNumber?: string;

  // Marksheets & Academic Documents
  education10thDocUrl?: string;
  education10thMarks?: string;
  education12thDocUrl?: string;
  education12thMarks?: string;
  noDuesDocUrl?: string;
  transferCertificateDocUrl?: string;

  // Student KYC
  aadhaarNumber?: string;
  aadhaarDocUrl?: string;
  panNumber?: string;
  panDocUrl?: string;

  // Integrated Parent / Guardian Details
  parentName?: string;
  parentRelation?: 'Father' | 'Mother' | 'Guardian';
  parentPhone?: string;
  parentEmail?: string;
  parentAadhaarNumber?: string;
  parentAadhaarDocUrl?: string;
  parentPanNumber?: string;
  parentPanDocUrl?: string;

  // Student Bank Details
  bankName?: string;
  accountNumber?: string;
  ifscCode?: string;
  accountHolderName?: string;
}

export interface StudentDialogProps {
  isOpen: boolean;
  onClose: () => void;
  formData: StudentFormData;
  onFormDataChange: (data: StudentFormData) => void;
  onSubmit: (e: React.FormEvent) => void;
  submitting: boolean;
  error: string | null;
  isEdit?: boolean;
}

// Academic Program Subject / Stream Definitions
export const BA_SUBJECTS = [
  'Hindi',
  'English',
  'History',
  'Geography',
  'Political Science',
  'Sociology',
  'Economics',
  'Psychology',
  'Sanskrit',
  'Philosophy',
  'Public Administration',
  'Home Science',
];

export const BSC_STREAMS = [
  'Physics, Chemistry, Mathematics (PCM)',
  'Physics, Chemistry, Biology (PCB)',
  'Physics',
  'Chemistry',
  'Mathematics',
  'Zoology',
  'Botany',
  'Computer Science',
  'Information Technology',
  'Biotechnology',
  'Microbiology',
  'Agriculture',
  'Statistics',
  'Nursing',
];

export const BTECH_BRANCHES = [
  'Computer Science Engineering (CSE)',
  'Information Technology (IT)',
  'Artificial Intelligence (AI)',
  'Data Science',
  'Electronics & Communication (ECE)',
  'Electrical Engineering (EE)',
  'Mechanical Engineering (ME)',
  'Civil Engineering',
  'Chemical Engineering',
  'Automobile Engineering',
  'Aerospace Engineering',
  'Biotechnology Engineering',
  'Cyber Security',
  'Robotics & Automation',
];

export const SCHOOL_CLASSES = [
  'Nursery',
  'LKG',
  'UKG',
  'Class 1st',
  'Class 2nd',
  'Class 3rd',
  'Class 4th',
  'Class 5th',
  'Class 6th',
  'Class 7th',
  'Class 8th',
  'Class 9th',
  'Class 10th',
  'Class 11th',
  'Class 12th',
];

export const SCHOOL_11_12_STREAMS = [
  'Science (PCM - Physics, Chemistry, Math)',
  'Science (PCB - Physics, Chemistry, Biology)',
  'Commerce with Maths',
  'Commerce without Maths',
  'Arts / Humanities',
];

// Document Upload Helper
const DocumentUploadBox: React.FC<{
  title: string;
  docUrl?: string;
  placeholderText?: string;
  required?: boolean;
  onUpload: (url: string) => void;
  onRemove: () => void;
}> = ({ title, docUrl, placeholderText = 'Upload Document (PDF/Image)', required = false, onUpload, onRemove }) => {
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
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-semibold text-slate-700 block">
          {title} {required && <span className="text-red-500 font-bold ml-0.5">*</span>}
        </span>
        {required && !docUrl && (
          <span className="text-[10px] text-amber-600 font-medium bg-amber-50 px-1.5 py-0.2 rounded">Required</span>
        )}
      </div>

      {docUrl ? (
        <div className="flex items-center justify-between p-2 bg-emerald-50/70 border border-emerald-200 rounded-xl">
          <div className="flex items-center gap-2 overflow-hidden">
            <div className="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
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
              className="px-2 py-0.5 text-[10px] font-semibold text-indigo-600 hover:text-indigo-800 bg-white border border-indigo-200 rounded-lg shadow-2xs hover:bg-indigo-50 transition"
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

export const StudentDialog: React.FC<StudentDialogProps> = ({
  isOpen,
  onClose,
  formData,
  onFormDataChange,
  onSubmit,
  submitting,
  error,
  isEdit = false,
}) => {
  const tenant = useAppSelector((state) => state.auth.tenant);
  const [activeTab, setActiveTab] = useState<'basic' | 'documents' | 'parent_bank'>('basic');
  const [tabError, setTabError] = useState<string | null>(null);
  const [touchedFields, setTouchedFields] = useState<Record<string, boolean>>({});
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [detectedInstituteType, setDetectedInstituteType] = useState<string>(
    tenant?.academicClassification ||
      (tenant?.instituteType === 'COLLEGE' || tenant?.instituteType === 'UNIVERSITY' ? 'COLLEGE' : 'SCHOOL')
  );
  const [instituteCourses, setInstituteCourses] = useState<any[]>([]);

  const isCollege =
    tenant?.academicClassification === 'COLLEGE' ||
    tenant?.instituteType === 'COLLEGE' ||
    tenant?.instituteType === 'UNIVERSITY' ||
    detectedInstituteType === 'COLLEGE' ||
    detectedInstituteType === 'UNIVERSITY';

  // Fetch institute profile and courses on open
  useEffect(() => {
    if (isOpen) {
      setActiveTab('basic');
      setTabError(null);
      setTouchedFields({});

      // Immediately synchronize formData according to registered institute classification if creating
      if (!isEdit) {
        if (isCollege) {
          if (formData.academyTrack !== 'COLLEGE' || !formData.degreeProgram) {
            onFormDataChange({
              ...formData,
              academyTrack: 'COLLEGE',
              degreeProgram: formData.degreeProgram || 'BTECH',
              academicStream: '',
              admissionClass: formData.admissionClass?.includes('Graduation')
                ? formData.admissionClass
                : 'B.Tech (Graduation)',
            });
          }
        } else {
          if (formData.academyTrack !== 'SCHOOL' || formData.degreeProgram) {
            onFormDataChange({
              ...formData,
              academyTrack: 'SCHOOL',
              degreeProgram: '',
              admissionClass:
                formData.admissionClass && !formData.admissionClass.includes('Graduation')
                  ? formData.admissionClass
                  : 'Class 12th',
              academicStream: '',
            });
          }
        }
      }

      detectInstituteClassification();
      fetchInstituteCourses();
    }
  }, [isOpen, isCollege, isEdit]);

  const fetchInstituteCourses = async () => {
    try {
      const res = await api.get('/institute/courses');
      const list = res.data?.data?.courses || [];
      setInstituteCourses(list);
    } catch (err) {
      console.warn('Could not load institute courses', err);
    }
  };

  const detectInstituteClassification = async () => {
    try {
      const res = await api.get('/institute/profile');
      const itype = res.data.data?.instituteType || '';
      const aclass =
        res.data.data?.academicClassification ||
        (itype === 'COLLEGE' || itype === 'UNIVERSITY' ? 'COLLEGE' : 'SCHOOL');
      setDetectedInstituteType(aclass);

      if (!isEdit) {
        const isColl = aclass === 'COLLEGE' || itype === 'COLLEGE' || itype === 'UNIVERSITY';
        if (isColl) {
          if (formData.academyTrack !== 'COLLEGE' || !formData.degreeProgram) {
            onFormDataChange({
              ...formData,
              academyTrack: 'COLLEGE',
              degreeProgram: formData.degreeProgram || 'BTECH',
              academicStream: formData.academicStream || BTECH_BRANCHES[0],
              admissionClass: formData.admissionClass?.includes('Graduation')
                ? formData.admissionClass
                : 'B.Tech (Graduation)',
            });
          }
        } else {
          if (formData.academyTrack !== 'SCHOOL' || formData.degreeProgram) {
            onFormDataChange({
              ...formData,
              academyTrack: 'SCHOOL',
              degreeProgram: '',
              admissionClass:
                formData.admissionClass && !formData.admissionClass.includes('Graduation')
                  ? formData.admissionClass
                  : 'Class 12th',
              academicStream: formData.academicStream || SCHOOL_11_12_STREAMS[0],
            });
          }
        }
      }
    } catch (err) {
      console.warn('Could not detect institute classification, using defaults', err);
    }
  };

  if (!isOpen) return null;

  // Determine whether this admission requires 10th marksheet + No dues (Class 12th)
  const isClass12th =
    !isCollege &&
    (formData.admissionClass === 'Class 12th' || formData.admissionClass === 'Class 11th');

  // Determine whether this admission is for Graduation (BA / B.Sc / B.Tech)
  const isGraduation = isCollege;

  // Validation for Step 1: Basic & Academic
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
    if (isCollege && !formData.degreeProgram) {
      return 'Please select a Degree Program (BA, B.Sc., or B.Tech).';
    }
    if (!isCollege && !formData.admissionClass) {
      return 'Please select Admission Class.';
    }
    return null;
  };

  // Validation for Step 2: Documents & Marksheets
  const validateStep2 = () => {
    if (isEdit) return null;

    if (isClass12th) {
      if (!formData.education10thDocUrl) {
        return 'Class 12th admission requires 10th Marksheet document.';
      }
      if (!formData.noDuesDocUrl && !formData.transferCertificateDocUrl) {
        return 'Class 12th admission requires Transfer / No Dues Certificate.';
      }
    }

    if (isGraduation) {
      if (!formData.education12thDocUrl) {
        return 'Graduation admission requires 12th Marksheet document.';
      }
      if (!formData.education10thDocUrl) {
        return 'Graduation admission requires 10th Marksheet document.';
      }
      if (!formData.noDuesDocUrl) {
        return 'Graduation admission requires Migration / No Dues Certificate.';
      }
    }

    return null;
  };

  // Validation for Step 3: Parent details
  const validateStep3 = () => {
    if (!formData.parentName || !formData.parentName.trim()) {
      return 'Parent / Guardian Full Name is required.';
    }
    if (!formData.parentPhone || !formData.parentPhone.trim()) {
      return 'Parent / Guardian Contact Phone Number is required.';
    }
    return null;
  };

  const handleNextStep = () => {
    if (activeTab === 'basic') {
      const err = validateStep1();
      if (err) {
        setTabError(err);
        setTouchedFields((prev) => ({
          ...prev,
          firstName: true,
          lastName: true,
          email: true,
          password: true,
          admissionClass: true,
        }));
        return;
      }
      setTabError(null);
      setActiveTab('documents');
    } else if (activeTab === 'documents') {
      const err = validateStep2();
      if (err) {
        setTabError(err);
        setTouchedFields((prev) => ({
          ...prev,
          education10thDocUrl: true,
          education12thDocUrl: true,
          noDuesDocUrl: true,
        }));
        return;
      }
      setTabError(null);
      setActiveTab('parent_bank');
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const err1 = validateStep1();
    if (err1) {
      setActiveTab('basic');
      setTabError(err1);
      setTouchedFields((prev) => ({ ...prev, firstName: true, lastName: true, email: true, password: true }));
      return;
    }

    if (activeTab === 'basic') {
      setActiveTab('documents');
      return;
    }

    const err2 = validateStep2();
    if (err2) {
      setActiveTab('documents');
      setTabError(err2);
      setTouchedFields((prev) => ({
        ...prev,
        education10thDocUrl: true,
        education12thDocUrl: true,
        noDuesDocUrl: true,
      }));
      return;
    }

    if (activeTab === 'documents') {
      setActiveTab('parent_bank');
      return;
    }

    const err3 = validateStep3();
    if (err3) {
      setTabError(err3);
      setTouchedFields((prev) => ({ ...prev, parentName: true, parentPhone: true }));
      return;
    }

    setTabError(null);
    onSubmit(e);
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingAvatar(true);
    try {
      const res = await uploadService.uploadImage(file, { category: 'avatar' });
      onFormDataChange({ ...formData, avatarUrl: res.url });
    } catch (err: any) {
      setTabError(err.response?.data?.message || 'Failed to upload student photo.');
    } finally {
      setUploadingAvatar(false);
      e.target.value = '';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-3xl w-full p-6 shadow-2xl space-y-4 border border-slate-200 my-6 max-h-[94vh] flex flex-col">
        {/* Modal Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 shrink-0">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-slate-900 font-heading text-lg">
                {isEdit ? 'Edit Student Profile' : 'Student Admission & Enrollment'}
              </h3>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border uppercase tracking-wider ${
                  isCollege
                    ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                    : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                }`}
              >
                {isCollege ? 'COLLEGE' : 'SCHOOL'}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              {isEdit
                ? 'Update student credentials, academic enrollment, documents & parent details'
                : isCollege
                ? 'Register college degree student, academic branch & verified credentials'
                : 'Register K-12 school student, class enrollment & verified credentials'}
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
          <button
            type="button"
            onClick={() => setActiveTab('basic')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap ${activeTab === 'basic'
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
          >
            {isCollege ? <GraduationCap className="w-3.5 h-3.5" /> : <School className="w-3.5 h-3.5" />}
            <span>1. Basic & Academic Admission</span>
          </button>

          <button
            type="button"
            onClick={() => {
              const err = validateStep1();
              if (err) {
                setTabError(err);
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
              setActiveTab('documents');
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition whitespace-nowrap cursor-pointer ${activeTab === 'documents'
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>2. Marksheets & Documents {isClass12th || isGraduation ? '*' : ''}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              const err1 = validateStep1();
              if (err1) {
                setTabError(err1);
                setActiveTab('basic');
                return;
              }
              const err2 = validateStep2();
              if (err2) {
                setTabError(err2);
                setActiveTab('documents');
                return;
              }
              setTabError(null);
              setActiveTab('parent_bank');
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition whitespace-nowrap cursor-pointer ${activeTab === 'parent_bank'
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>3. Parent Details & Bank Details *</span>
          </button>
        </div>

        {/* Error notification banner */}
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
              if (target.tagName === 'INPUT' || target.tagName === 'SELECT') {
                e.preventDefault();
                if (activeTab !== 'parent_bank') {
                  handleNextStep();
                }
              }
            }
          }}
          className="space-y-4 overflow-y-auto pr-1 flex-1"
        >
          {/* TAB 1: BASIC & ACADEMIC ADMISSION */}
          {activeTab === 'basic' && (
            <div className="space-y-4">
              {/* Photo & Primary Bio */}
              <div className="p-3.5 bg-slate-50/70 border border-slate-200 rounded-2xl flex flex-col sm:flex-row items-center gap-4">
                {/* Photo Upload */}
                <div className="relative group shrink-0">
                  <div className="w-20 h-20 rounded-2xl bg-indigo-50 border-2 border-dashed border-indigo-200 flex flex-col items-center justify-center overflow-hidden text-indigo-600 relative">
                    {formData.avatarUrl ? (
                      <img src={formData.avatarUrl} alt="Student" className="w-full h-full object-cover" />
                    ) : (
                      <>
                        <Camera className="w-5 h-5 text-indigo-400" />
                        <span className="text-[10px] font-semibold mt-1 text-slate-500">Student Photo</span>
                      </>
                    )}
                    {uploadingAvatar && (
                      <div className="absolute inset-0 bg-white/80 flex items-center justify-center">
                        <Loader2 className="w-4 h-4 animate-spin text-indigo-600" />
                      </div>
                    )}
                  </div>
                  <label className="absolute -bottom-1 -right-1 px-2 py-0.5 bg-indigo-600 text-white rounded-lg text-[10px] font-medium shadow-xs hover:bg-indigo-500 cursor-pointer">
                    Upload
                    <input type="file" accept="image/*" onChange={handleAvatarChange} className="hidden" />
                  </label>
                </div>

                <div className="flex-1 w-full grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-slate-700 flex items-center">
                      <span>First Name</span>
                      <span className="text-red-500 font-bold ml-1 text-xs">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.firstName}
                      onChange={(e) => {
                        onFormDataChange({ ...formData, firstName: e.target.value });
                        if (tabError) setTabError(null);
                      }}
                      placeholder="e.g. Rahul"
                      className={`w-full mt-1 px-3 py-2 border rounded-xl text-xs focus:outline-hidden transition ${touchedFields.firstName && !formData.firstName.trim()
                        ? 'border-red-400 bg-red-50/20'
                        : 'border-slate-200 focus:border-indigo-500'
                        }`}
                    />
                    {touchedFields.firstName && !formData.firstName.trim() && (
                      <p className="text-[10px] text-red-500 font-medium mt-0.5">First name is required</p>
                    )}
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-700 flex items-center">
                      <span>Last Name</span>
                      <span className="text-red-500 font-bold ml-1 text-xs">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.lastName}
                      onChange={(e) => {
                        onFormDataChange({ ...formData, lastName: e.target.value });
                        if (tabError) setTabError(null);
                      }}
                      placeholder="e.g. Sharma"
                      className={`w-full mt-1 px-3 py-2 border rounded-xl text-xs focus:outline-hidden transition ${touchedFields.lastName && !formData.lastName.trim()
                        ? 'border-red-400 bg-red-50/20'
                        : 'border-slate-200 focus:border-indigo-500'
                        }`}
                    />
                    {touchedFields.lastName && !formData.lastName.trim() && (
                      <p className="text-[10px] text-red-500 font-medium mt-0.5">Last name is required</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Login Credentials & Phone */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-1">
                  <label className="text-xs font-semibold text-slate-700 flex items-center">
                    <span>Email Address</span>
                    <span className="text-red-500 font-bold ml-1 text-xs">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => {
                      onFormDataChange({ ...formData, email: e.target.value });
                      if (tabError) setTabError(null);
                    }}
                    placeholder="student@example.com"
                    className={`w-full mt-1 px-3 py-2 border rounded-xl text-xs focus:outline-hidden transition ${touchedFields.email && (!formData.email.trim() || !/^\S+@\S+\.\S+$/.test(formData.email.trim()))
                      ? 'border-red-400 bg-red-50/20'
                      : 'border-slate-200 focus:border-indigo-500'
                      }`}
                  />
                  {touchedFields.email && !formData.email.trim() && (
                    <p className="text-[10px] text-red-500 font-medium mt-0.5">Email is required</p>
                  )}
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 flex items-center">
                    <span>{isEdit ? 'New Password (Optional)' : 'Initial Password'}</span>
                    {!isEdit && <span className="text-red-500 font-bold ml-1 text-xs">*</span>}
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
                    placeholder={isEdit ? 'Leave blank to keep existing password' : 'Min 6 characters'}
                    className={`w-full mt-1 px-3 py-2 border rounded-xl text-xs focus:outline-hidden transition ${touchedFields.password && !isEdit && (!formData.password || formData.password.length < 6)
                      ? 'border-red-400 bg-red-50/20'
                      : 'border-slate-200 focus:border-indigo-500'
                      }`}
                  />
                  {touchedFields.password && !isEdit && (!formData.password || formData.password.length < 6) && (
                    <p className="text-[10px] text-red-500 font-medium mt-0.5">Min 6 characters</p>
                  )}
                  {isEdit && (
                    <p className="text-[10px] text-slate-400 mt-0.5">Leave blank to keep existing password</p>
                  )}
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700">Student Phone</label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => onFormDataChange({ ...formData, phone: e.target.value })}
                    placeholder="+91 98765 43210"
                    className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-hidden focus:border-indigo-500"
                  />
                </div>
              </div>

              {/* DYNAMIC ACADEMY CLASSIFICATION & ADMISSION STREAM */}
              <div
                className={`p-4 border rounded-2xl space-y-3.5 ${
                  isCollege ? 'border-indigo-100 bg-indigo-50/30' : 'border-emerald-100 bg-emerald-50/30'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200/60 pb-2">
                  <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                    {isCollege ? (
                      <GraduationCap className="w-4 h-4 text-indigo-600" />
                    ) : (
                      <School className="w-4 h-4 text-emerald-600" />
                    )}
                    <span>
                      {isCollege
                        ? 'College Degree Program & Specialization'
                        : 'School Academic Class & Stream Track'}
                    </span>
                  </span>

                  {/* Registered Classification Badge (Locked to Institute Registration) */}
                  <div
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-bold border ${
                      isCollege
                        ? 'bg-indigo-50 text-indigo-700 border-indigo-200 shadow-2xs'
                        : 'bg-emerald-50 text-emerald-700 border-emerald-200 shadow-2xs'
                    }`}
                  >
                    {isCollege ? (
                      <>
                        <GraduationCap className="w-3.5 h-3.5 text-indigo-600" />
                        <span>College / Degree Track</span>
                      </>
                    ) : (
                      <>
                        <School className="w-3.5 h-3.5 text-emerald-600" />
                        <span>School Track (K-12 Classes)</span>
                      </>
                    )}
                  </div>
                </div>

                {/* Case 1: COLLEGE / UNIVERSITY / DEGREE INSTITUTE */}
                {isCollege ? (
                  <div className="space-y-3 bg-white p-3.5 rounded-xl border border-indigo-100 shadow-2xs">
                    <div>
                      <label className="text-xs font-semibold text-slate-700 flex items-center justify-between">
                        <span className="flex items-center">
                          <span>Enrolled Course / Degree Program</span>
                          <span className="text-red-500 font-bold ml-1 text-xs">*</span>
                        </span>
                        {instituteCourses.length > 0 && (
                          <span className="text-[10px] text-indigo-600 font-semibold bg-indigo-50 px-2 py-0.5 rounded-md border border-indigo-200">
                            {instituteCourses.length} Registered Course{instituteCourses.length > 1 ? 's' : ''}
                          </span>
                        )}
                      </label>

                      {instituteCourses.length > 0 ? (
                        <select
                          value={formData.admissionClass || formData.degreeProgram || ''}
                          onChange={(e) => {
                            const val = e.target.value;
                            const foundCourse = instituteCourses.find((c) => c.title === val || c._id === val);
                            onFormDataChange({
                              ...formData,
                              academyTrack: 'COLLEGE',
                              degreeProgram: foundCourse?.title?.toUpperCase().includes('B.TECH')
                                ? 'BTECH'
                                : foundCourse?.title?.toUpperCase().includes('B.SC') || foundCourse?.title?.toUpperCase().includes('BSC')
                                  ? 'BSC'
                                  : foundCourse?.title?.toUpperCase().includes('BA')
                                    ? 'BA'
                                    : 'BTECH',
                              admissionClass: foundCourse ? foundCourse.title : val,
                              academicStream: foundCourse ? foundCourse.title : '',
                            });
                            if (tabError) setTabError(null);
                          }}
                          className="w-full mt-1.5 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-hidden focus:border-indigo-500"
                        >
                          <option value="">-- Select Registered Course --</option>
                          {instituteCourses.map((c) => (
                            <option key={c._id} value={c.title}>
                              {c.title} {c.totalSemesters ? `(${c.totalSemesters} Semesters)` : ''}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <select
                          value={formData.degreeProgram || 'BTECH'}
                          onChange={(e) => {
                            const prog = e.target.value as 'BA' | 'BSC' | 'BTECH';
                            onFormDataChange({
                              ...formData,
                              academyTrack: 'COLLEGE',
                              degreeProgram: prog,
                              admissionClass: `${prog} (Graduation)`,
                              academicStream: '',
                            });
                            if (tabError) setTabError(null);
                          }}
                          className="w-full mt-1.5 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-hidden focus:border-indigo-500"
                        >
                          <option value="BTECH">B.Tech (Bachelor of Technology)</option>
                          <option value="BSC">B.Sc. (Bachelor of Science)</option>
                          <option value="BA">BA (Bachelor of Arts)</option>
                        </select>
                      )}

                      <p className="text-[11px] text-slate-500 mt-2 flex items-center gap-1.5 bg-slate-50 p-2 rounded-lg border border-slate-100">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span>Is Course ke sabhi subjects aur semester modules student ke sath automatically link rahenge. Alag se subject select karne ki zaroorat nahi hai.</span>
                      </p>
                    </div>
                  </div>
                ) : (
                  /* Case 2: SCHOOL / K-12 / COACHING */
                  <div className="space-y-3 bg-white p-3.5 rounded-xl border border-emerald-100 shadow-2xs">
                    <div>
                      <label className="text-xs font-semibold text-slate-700 flex items-center">
                        <span>Admission Class</span>
                        <span className="text-red-500 font-bold ml-1 text-xs">*</span>
                      </label>
                      <select
                        value={formData.admissionClass || 'Class 12th'}
                        onChange={(e) => {
                          const cls = e.target.value;
                          onFormDataChange({
                            ...formData,
                            academyTrack: 'SCHOOL',
                            degreeProgram: '',
                            admissionClass: cls,
                            academicStream: '',
                          });
                          if (tabError) setTabError(null);
                        }}
                        className="w-full mt-1.5 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-hidden focus:border-emerald-500"
                      >
                        {SCHOOL_CLASSES.map((cls) => (
                          <option key={cls} value={cls}>
                            {cls}
                          </option>
                        ))}
                      </select>

                      <p className="text-[11px] text-slate-500 mt-2 flex items-center gap-1.5 bg-slate-50 p-2 rounded-lg border border-slate-100">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span>Is class ke curriculum ke sabhi subjects student ke profile se automatically map ho jayenge.</span>
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: MARKSHEETS & DOCUMENTS */}
          {activeTab === 'documents' && (
            <div className="space-y-4">
              {/* Dynamic Notification */}
              <div className="p-3 bg-indigo-50/50 rounded-2xl border border-indigo-100 text-xs text-indigo-900 flex items-center gap-2">
                <FileText className="w-4 h-4 text-indigo-600 shrink-0" />
                <span>
                  {isGraduation
                    ? 'Graduation Admission: 12th Marksheet, 10th Marksheet & No Dues / Migration Certificate are required.'
                    : isClass12th
                      ? 'Class 12th Admission: 10th Marksheet & Transfer Certificate / No Dues Certificate are required.'
                      : 'Upload previous marksheet & student identity documents.'}
                </span>
              </div>

              {/* 1. Academic Marksheets & Certificates */}
              <div className="p-3.5 border border-slate-200 rounded-2xl bg-white space-y-3">
                <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                  <GraduationCap className="w-4 h-4 text-indigo-600" />
                  Academic Marksheets & No Dues Certificates
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {/* 10th Marksheet (Mandatory for 12th & Graduation) */}
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 space-y-2">
                    <div>
                      <label className="text-[11px] font-semibold text-slate-700">10th Board / Percentage</label>
                      <input
                        type="text"
                        value={formData.education10thMarks || ''}
                        onChange={(e) => onFormDataChange({ ...formData, education10thMarks: e.target.value })}
                        placeholder="e.g. CBSE 85%"
                        className="w-full mt-1 px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs focus:outline-hidden"
                      />
                    </div>
                    <DocumentUploadBox
                      title="10th Marksheet"
                      required={isClass12th || isGraduation}
                      docUrl={formData.education10thDocUrl}
                      placeholderText="Upload 10th Marksheet (PDF/Image)"
                      onUpload={(url) => onFormDataChange({ ...formData, education10thDocUrl: url })}
                      onRemove={() => onFormDataChange({ ...formData, education10thDocUrl: '' })}
                    />
                  </div>

                  {/* 12th Marksheet (Mandatory for Graduation) */}
                  {(isGraduation || isClass12th) && (
                    <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 space-y-2">
                      <div>
                        <label className="text-[11px] font-semibold text-slate-700">12th Board / Percentage</label>
                        <input
                          type="text"
                          value={formData.education12thMarks || ''}
                          onChange={(e) => onFormDataChange({ ...formData, education12thMarks: e.target.value })}
                          placeholder="e.g. CBSE 88%"
                          className="w-full mt-1 px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs focus:outline-hidden"
                        />
                      </div>
                      <DocumentUploadBox
                        title="12th Marksheet"
                        required={isGraduation}
                        docUrl={formData.education12thDocUrl}
                        placeholderText="Upload 12th Marksheet (PDF/Image)"
                        onUpload={(url) => onFormDataChange({ ...formData, education12thDocUrl: url })}
                        onRemove={() => onFormDataChange({ ...formData, education12thDocUrl: '' })}
                      />
                    </div>
                  )}

                  {/* No Dues / TC Certificate (Mandatory for 12th & Graduation) */}
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 space-y-2 sm:col-span-2">
                    <DocumentUploadBox
                      title={
                        isGraduation
                          ? 'No Dues / Migration Certificate'
                          : 'Transfer Certificate (TC) / No Dues Certificate'
                      }
                      required={isClass12th || isGraduation}
                      docUrl={formData.noDuesDocUrl || formData.transferCertificateDocUrl}
                      placeholderText="Upload No Dues / Transfer Certificate (PDF/Image)"
                      onUpload={(url) =>
                        onFormDataChange({
                          ...formData,
                          noDuesDocUrl: url,
                          transferCertificateDocUrl: url,
                        })
                      }
                      onRemove={() =>
                        onFormDataChange({
                          ...formData,
                          noDuesDocUrl: '',
                          transferCertificateDocUrl: '',
                        })
                      }
                    />
                  </div>
                </div>
              </div>

              {/* 2. Student Identity Documents (Aadhaar & PAN) */}
              <div className="p-3.5 border border-slate-200 rounded-2xl bg-white space-y-3">
                <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                  <CreditCard className="w-4 h-4 text-indigo-600" />
                  Student Identity Documents (Aadhaar Card & PAN Card)
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {/* Student Aadhaar */}
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 space-y-2">
                    <div>
                      <label className="text-[11px] font-semibold text-slate-700">Student Aadhaar Number</label>
                      <input
                        type="text"
                        maxLength={16}
                        value={formData.aadhaarNumber || ''}
                        onChange={(e) => onFormDataChange({ ...formData, aadhaarNumber: e.target.value })}
                        placeholder="12-digit Aadhaar number"
                        className="w-full mt-1 px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs focus:outline-hidden"
                      />
                    </div>
                    <DocumentUploadBox
                      title="Student Aadhaar Document"
                      docUrl={formData.aadhaarDocUrl}
                      placeholderText="Upload Aadhaar Card (PDF/Image)"
                      onUpload={(url) => onFormDataChange({ ...formData, aadhaarDocUrl: url })}
                      onRemove={() => onFormDataChange({ ...formData, aadhaarDocUrl: '' })}
                    />
                  </div>

                  {/* Student PAN */}
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 space-y-2">
                    <div>
                      <label className="text-[11px] font-semibold text-slate-700">Student PAN Number</label>
                      <input
                        type="text"
                        maxLength={10}
                        value={formData.panNumber || ''}
                        onChange={(e) => onFormDataChange({ ...formData, panNumber: e.target.value.toUpperCase() })}
                        placeholder="e.g. ABCDE1234F"
                        className="w-full mt-1 px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs focus:outline-hidden uppercase"
                      />
                    </div>
                    <DocumentUploadBox
                      title="Student PAN Document"
                      docUrl={formData.panDocUrl}
                      placeholderText="Upload PAN Card (PDF/Image)"
                      onUpload={(url) => onFormDataChange({ ...formData, panDocUrl: url })}
                      onRemove={() => onFormDataChange({ ...formData, panDocUrl: '' })}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: PARENT / GUARDIAN & BANK DETAILS */}
          {activeTab === 'parent_bank' && (
            <div className="space-y-4">
              {/* Integrated Parent / Guardian Section */}
              <div className="p-3.5 border border-slate-200 rounded-2xl bg-white space-y-3">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-indigo-600" />
                    Parent / Guardian Details
                  </span>
                  <span className="text-[10px] font-bold text-red-500 bg-red-50 border border-red-200 px-2 py-0.5 rounded-full">
                    * Mandatory Parent Info
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-semibold text-slate-700 flex items-center">
                      <span>Parent / Guardian Name</span>
                      <span className="text-red-500 font-bold ml-1 text-xs">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.parentName || ''}
                      onChange={(e) => {
                        onFormDataChange({ ...formData, parentName: e.target.value });
                        if (tabError) setTabError(null);
                      }}
                      placeholder="e.g. Ramesh Sharma"
                      className={`w-full mt-1 px-3 py-2 border rounded-xl text-xs focus:outline-hidden transition ${touchedFields.parentName && !formData.parentName?.trim()
                        ? 'border-red-400 bg-red-50/20'
                        : 'border-slate-200 focus:border-indigo-500'
                        }`}
                    />
                    {touchedFields.parentName && !formData.parentName?.trim() && (
                      <p className="text-[10px] text-red-500 font-medium mt-0.5">Parent name is required</p>
                    )}
                  </div>

                  <div>
                    <label className="text-[11px] font-semibold text-slate-700 flex items-center">
                      <span>Relationship with Student</span>
                      <span className="text-red-500 font-bold ml-1 text-xs">*</span>
                    </label>
                    <select
                      value={formData.parentRelation || 'Father'}
                      onChange={(e) =>
                        onFormDataChange({
                          ...formData,
                          parentRelation: e.target.value as 'Father' | 'Mother' | 'Guardian',
                        })
                      }
                      className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-hidden focus:border-indigo-500 bg-white"
                    >
                      <option value="Father">Father</option>
                      <option value="Mother">Mother</option>
                      <option value="Guardian">Guardian</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[11px] font-semibold text-slate-700 flex items-center">
                      <span>Parent Phone Number</span>
                      <span className="text-red-500 font-bold ml-1 text-xs">*</span>
                    </label>
                    <input
                      type="tel"
                      required
                      value={formData.parentPhone || ''}
                      onChange={(e) => {
                        onFormDataChange({ ...formData, parentPhone: e.target.value });
                        if (tabError) setTabError(null);
                      }}
                      placeholder="+91 98765 43210"
                      className={`w-full mt-1 px-3 py-2 border rounded-xl text-xs focus:outline-hidden transition ${touchedFields.parentPhone && !formData.parentPhone?.trim()
                        ? 'border-red-400 bg-red-50/20'
                        : 'border-slate-200 focus:border-indigo-500'
                        }`}
                    />
                    {touchedFields.parentPhone && !formData.parentPhone?.trim() && (
                      <p className="text-[10px] text-red-500 font-medium mt-0.5">Parent phone is required</p>
                    )}
                  </div>

                  <div>
                    <label className="text-[11px] font-semibold text-slate-700">Parent Email Address</label>
                    <input
                      type="email"
                      value={formData.parentEmail || ''}
                      onChange={(e) => onFormDataChange({ ...formData, parentEmail: e.target.value })}
                      placeholder="parent@example.com"
                      className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-hidden focus:border-indigo-500"
                    />
                  </div>
                </div>

                {/* Parent Aadhaar & PAN */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                    <div>
                      <label className="text-[11px] font-semibold text-slate-700">Parent Aadhaar Number</label>
                      <input
                        type="text"
                        maxLength={16}
                        value={formData.parentAadhaarNumber || ''}
                        onChange={(e) => onFormDataChange({ ...formData, parentAadhaarNumber: e.target.value })}
                        placeholder="12-digit Aadhaar number"
                        className="w-full mt-1 px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs focus:outline-hidden"
                      />
                    </div>
                    <DocumentUploadBox
                      title="Parent Aadhaar Document"
                      docUrl={formData.parentAadhaarDocUrl}
                      placeholderText="Upload Parent Aadhaar (PDF/Image)"
                      onUpload={(url) => onFormDataChange({ ...formData, parentAadhaarDocUrl: url })}
                      onRemove={() => onFormDataChange({ ...formData, parentAadhaarDocUrl: '' })}
                    />
                  </div>

                  <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                    <div>
                      <label className="text-[11px] font-semibold text-slate-700">Parent PAN Number</label>
                      <input
                        type="text"
                        maxLength={10}
                        value={formData.parentPanNumber || ''}
                        onChange={(e) =>
                          onFormDataChange({ ...formData, parentPanNumber: e.target.value.toUpperCase() })
                        }
                        placeholder="e.g. ABCDE1234F"
                        className="w-full mt-1 px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs focus:outline-hidden uppercase"
                      />
                    </div>
                    <DocumentUploadBox
                      title="Parent PAN Document"
                      docUrl={formData.parentPanDocUrl}
                      placeholderText="Upload Parent PAN (PDF/Image)"
                      onUpload={(url) => onFormDataChange({ ...formData, parentPanDocUrl: url })}
                      onRemove={() => onFormDataChange({ ...formData, parentPanDocUrl: '' })}
                    />
                  </div>
                </div>
              </div>

              {/* Bank Details Section */}
              <div className="p-3.5 border border-slate-200 rounded-2xl bg-white space-y-3">
                <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                  <Landmark className="w-4 h-4 text-emerald-600" />
                  Bank Account Details (For Fee Refunds & Scholarships)
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-semibold text-slate-700">Bank Name</label>
                    <input
                      type="text"
                      value={formData.bankName || ''}
                      onChange={(e) => onFormDataChange({ ...formData, bankName: e.target.value })}
                      placeholder="e.g. State Bank of India, HDFC"
                      className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-hidden focus:border-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-semibold text-slate-700">Account Holder Name</label>
                    <input
                      type="text"
                      value={formData.accountHolderName || ''}
                      onChange={(e) => onFormDataChange({ ...formData, accountHolderName: e.target.value })}
                      placeholder="As per bank passbook"
                      className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-hidden focus:border-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-semibold text-slate-700">Account Number</label>
                    <input
                      type="text"
                      value={formData.accountNumber || ''}
                      onChange={(e) =>
                        onFormDataChange({ ...formData, accountNumber: e.target.value.replace(/\D/g, '') })
                      }
                      placeholder="e.g. 123456789012"
                      className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-hidden focus:border-indigo-500 font-mono"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-semibold text-slate-700">IFSC Code</label>
                    <input
                      type="text"
                      maxLength={11}
                      value={formData.ifscCode || ''}
                      onChange={(e) => onFormDataChange({ ...formData, ifscCode: e.target.value.toUpperCase() })}
                      placeholder="e.g. SBIN0001234"
                      className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-hidden focus:border-indigo-500 font-mono uppercase"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Modal Footer Navigation */}
          <div className="flex items-center justify-between pt-3 border-t border-slate-100 shrink-0">
            <div>
              {activeTab !== 'basic' ? (
                <button
                  type="button"
                  onClick={() => {
                    setTabError(null);
                    setActiveTab(activeTab === 'parent_bank' ? 'documents' : 'basic');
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

              {activeTab !== 'parent_bank' ? (
                <button
                  type="button"
                  onClick={handleNextStep}
                  className="px-5 py-2 bg-indigo-600 text-white rounded-xl text-xs font-semibold hover:bg-indigo-500 shadow-md shadow-indigo-600/20 cursor-pointer transition flex items-center gap-1.5"
                >
                  <span>{activeTab === 'basic' ? 'Next' : 'Next'}</span>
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
                      <span>{isEdit ? 'Saving Changes...' : 'Enrolling Student...'}</span>
                    </>
                  ) : (
                    isEdit ? 'Save Changes' : 'Register Student'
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

export default StudentDialog;
