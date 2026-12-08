import React, { useEffect, useState } from 'react';
import {
  Building2,
  Save,
  Palette,
  Mail,
  Phone,
  MapPin,
  CheckCircle2,
  AlertCircle,
  Globe,
  Copy,
  Check,
  Video,
  Users,
  Eye,
  RefreshCw,
  Sparkles,
  ExternalLink,
  Lock,
  UserPlus,
  HelpCircle,
  Laptop,
  GraduationCap,
} from 'lucide-react';
import { api } from '../../services/api.js';
import { useAppDispatch } from '../../store/index.js';
import { updateTenantBranding } from '../../store/authSlice.js';
import { ImageUpload } from '../../components/common/ImageUpload.js';
import {
  SCHOOL_TRACK_OPTIONS,
  COLLEGE_TRACK_OPTIONS,
  SCHOOL_BOARD_OPTIONS,
} from '../../components/superAdmin/ProvisionInstituteModal.js';

const PRESET_COLORS = [
  { name: 'Indigo', hex: '#4f46e5' },
  { name: 'Violet', hex: '#7c3aed' },
  { name: 'Blue', hex: '#2563eb' },
  { name: 'Sky', hex: '#0284c7' },
  { name: 'Emerald', hex: '#059669' },
  { name: 'Amber', hex: '#d97706' },
  { name: 'Rose', hex: '#e11d48' },
  { name: 'Slate', hex: '#334155' },
];

export const ProfileBrandingPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [copiedSubdomain, setCopiedSubdomain] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    subdomain: '',
    brandColor: '#4f46e5',
    logoUrl: '',
    bannerUrl: '',
    contactEmail: '',
    contactPhone: '',
    contactAddress: '',
    contactCity: '',
    contactCountry: '',
    academicClassification: 'SCHOOL' as 'SCHOOL' | 'COLLEGE' | 'COACHING' | 'OTHER',
    courseTracks: [] as string[],
    affiliatedBoardOrUniversity: '',
    enableParentPortal: true,
    enableLiveClass: true,
    allowSelfRegistration: false,
    studentIdPrefix: 'STU',
    staffIdPrefix: 'EMP',
  });

  const [initialData, setInitialData] = useState<typeof formData | null>(null);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      setMessage(null);
      const res = await api.get('/institute/profile');
      const inst = res.data.data.institute;
      const loaded = {
        name: inst.name || '',
        subdomain: inst.subdomain || '',
        brandColor: inst.brandColor || '#4f46e5',
        logoUrl: inst.logoUrl || '',
        bannerUrl: inst.bannerUrl || '',
        contactEmail: inst.contact?.email || '',
        contactPhone: inst.contact?.phone || '',
        contactAddress: inst.contact?.address || '',
        contactCity: inst.contact?.city || '',
        contactCountry: inst.contact?.country || '',
        academicClassification:
          inst.academicClassification ||
          (inst.instituteType === 'COLLEGE' || inst.instituteType === 'UNIVERSITY' ? 'COLLEGE' : 'SCHOOL'),
        courseTracks: Array.isArray(inst.courseTracks) ? inst.courseTracks : [],
        affiliatedBoardOrUniversity: inst.affiliatedBoardOrUniversity || '',
        enableParentPortal: inst.settings?.enableParentPortal ?? true,
        enableLiveClass: inst.settings?.enableLiveClass ?? true,
        allowSelfRegistration: inst.settings?.allowSelfRegistration ?? false,
        studentIdPrefix: inst.settings?.studentIdPrefix || 'STU',
        staffIdPrefix: inst.settings?.staffIdPrefix || 'EMP',
      };
      setFormData(loaded);
      setInitialData(loaded);
    } catch (err: any) {
      console.error('Error loading institute profile:', err);
      setMessage({
        type: 'error',
        text: err.response?.data?.message || 'Failed to load institute profile.',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCopySubdomain = () => {
    const fullUrl = `https://${formData.subdomain || 'academy'}.${window.location.host.split('.').slice(-2).join('.') || 'lms.com'}`;
    navigator.clipboard.writeText(fullUrl);
    setCopiedSubdomain(true);
    setTimeout(() => setCopiedSubdomain(false), 2000);
  };

  const handleSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setSaving(true);
    setMessage(null);

    try {
      const res = await api.put('/institute/profile', {
        name: formData.name,
        brandColor: formData.brandColor,
        logoUrl: formData.logoUrl,
        bannerUrl: formData.bannerUrl,
        academicClassification: formData.academicClassification,
        courseTracks: formData.courseTracks,
        affiliatedBoardOrUniversity: formData.affiliatedBoardOrUniversity,
        instituteType: formData.academicClassification === 'COLLEGE' ? 'COLLEGE' : 'SCHOOL',
        contact: {
          email: formData.contactEmail,
          phone: formData.contactPhone,
          address: formData.contactAddress,
          city: formData.contactCity,
          country: formData.contactCountry,
        },
        settings: {
          enableParentPortal: formData.enableParentPortal,
          enableLiveClass: formData.enableLiveClass,
          allowSelfRegistration: formData.allowSelfRegistration,
          studentIdPrefix: (formData.studentIdPrefix || 'STU').trim().toUpperCase(),
          staffIdPrefix: (formData.staffIdPrefix || 'EMP').trim().toUpperCase(),
        },
      });

      const updated = res.data.data.institute;
      dispatch(
        updateTenantBranding({
          name: updated.name,
          brandColor: updated.brandColor,
          logoUrl: updated.logoUrl,
          academicClassification: updated.academicClassification,
          courseTracks: updated.courseTracks,
          affiliatedBoardOrUniversity: updated.affiliatedBoardOrUniversity,
          instituteType: updated.instituteType,
        })
      );

      setInitialData({ ...formData });
      setMessage({ type: 'success', text: 'Branding and profile settings updated successfully.' });
    } catch (err: any) {
      setMessage({
        type: 'error',
        text: err.response?.data?.message || 'Failed to update institute profile.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    if (initialData) {
      setFormData({ ...initialData });
      setMessage(null);
    } else {
      fetchProfile();
    }
  };

  const hasUnsavedChanges = initialData ? JSON.stringify(formData) !== JSON.stringify(initialData) : false;

  if (loading) {
    return (
      <div className="w-full space-y-6 animate-pulse">
        <div className="h-16 bg-white rounded-2xl border border-slate-200/80 p-4" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 space-y-6">
            <div className="h-96 bg-white rounded-2xl border border-slate-200/80 p-6" />
            <div className="h-64 bg-white rounded-2xl border border-slate-200/80 p-6" />
          </div>
          <div className="lg:col-span-4 space-y-6">
            <div className="h-80 bg-white rounded-2xl border border-slate-200/80 p-6" />
            <div className="h-48 bg-white rounded-2xl border border-slate-200/80 p-6" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full space-y-6 pb-12">
      {/* Top Header & Actions Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/80 shadow-xs">
        <div>
          <div className="flex items-center gap-2 mb-1">
            {hasUnsavedChanges && (
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wider uppercase bg-amber-50 text-amber-700 border border-amber-200">
                Unsaved Changes
              </span>
            )}
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 font-heading">
            Institute Profile & Branding
          </h1>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleCopySubdomain}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-xl text-xs font-semibold transition cursor-pointer"
            title="Copy portal subdomain link"
          >
            {copiedSubdomain ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span className="text-emerald-700">Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-slate-400" />
                <span>Copy Subdomain URL</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleReset}
            disabled={saving || !hasUnsavedChanges}
            className="inline-flex items-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-slate-600 rounded-xl text-xs font-semibold transition cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>

          <button
            type="button"
            onClick={() => handleSave()}
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-sm shadow-indigo-600/30 disabled:opacity-50 transition cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Save Settings'}</span>
          </button>
        </div>
      </div>

      {/* Status Notifications */}
      {message && (
        <div
          className={`p-4 rounded-2xl flex items-center justify-between gap-3 text-xs font-medium animate-fadeIn ${
            message.type === 'success'
              ? 'bg-emerald-50 text-emerald-900 border border-emerald-200'
              : 'bg-rose-50 text-rose-900 border border-rose-200'
          }`}
        >
          <div className="flex items-center gap-2.5">
            {message.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            )}
            <span>{message.text}</span>
          </div>
          <button
            onClick={() => setMessage(null)}
            className="text-slate-400 hover:text-slate-600 text-xs px-2 py-0.5 rounded-lg cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Main Full-Width Form & Grid */}
      <form onSubmit={handleSave} className="w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Main Configuration Panels (Left 7 or 8 Cols) */}
          <div className="lg:col-span-7 xl:col-span-8 space-y-6">
            {/* Visual Branding Section */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                    <Palette className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm font-heading">Visual Identity & Branding</h3>
                    <p className="text-[11px] text-slate-400">Configure your institute's public identity and brand assets</p>
                  </div>
                </div>
              </div>

              {/* Institute Name & Subdomain */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Institute Name <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Building2 className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      required
                      placeholder="e.g. Apex Global Academy"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-hidden focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-semibold text-slate-700">Subdomain (Fixed)</label>
                    <span className="text-[10px] text-slate-400 flex items-center gap-1">
                      <Lock className="w-2.5 h-2.5" /> Tenant Isolated
                    </span>
                  </div>
                  <div className="relative">
                    <Globe className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      disabled
                      value={formData.subdomain}
                      className="w-full pl-9 pr-16 py-2 border border-slate-200 bg-slate-50/80 rounded-xl text-xs font-mono text-slate-600 cursor-not-allowed select-all"
                    />
                    <span className="absolute right-3 top-2.5 text-[11px] font-mono text-slate-400">
                      .lms.com
                    </span>
                  </div>
                </div>
              </div>

              {/* Primary Brand Color Selection */}
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <label className="text-xs font-semibold text-slate-700 block">
                  Primary Brand Accent Color
                  <span className="text-[11px] font-normal text-slate-400 ml-2">
                    Used for navigation, buttons, highlights, and headers
                  </span>
                </label>

                <div className="flex flex-wrap items-center gap-3">
                  {/* Preset Swatches */}
                  <div className="flex items-center gap-1.5 p-1 bg-slate-50 border border-slate-200/80 rounded-xl">
                    {PRESET_COLORS.map((preset) => {
                      const isSelected = formData.brandColor.toLowerCase() === preset.hex.toLowerCase();
                      return (
                        <button
                          key={preset.hex}
                          type="button"
                          onClick={() => setFormData({ ...formData, brandColor: preset.hex })}
                          title={preset.name}
                          className="w-7 h-7 rounded-lg transition-transform hover:scale-110 flex items-center justify-center cursor-pointer relative shadow-2xs"
                          style={{ backgroundColor: preset.hex }}
                        >
                          {isSelected && <Check className="w-3.5 h-3.5 text-white stroke-[3]" />}
                        </button>
                      );
                    })}
                  </div>

                  {/* Custom Hex & Native Color Picker */}
                  <div className="flex items-center gap-2">
                    <div className="relative flex items-center">
                      <input
                        type="color"
                        value={formData.brandColor}
                        onChange={(e) => setFormData({ ...formData, brandColor: e.target.value })}
                        className="w-9 h-9 rounded-xl cursor-pointer border border-slate-200 p-0.5 bg-white shadow-2xs"
                        title="Pick custom color"
                      />
                    </div>
                    <div className="relative">
                      <input
                        type="text"
                        value={formData.brandColor}
                        onChange={(e) => setFormData({ ...formData, brandColor: e.target.value })}
                        className="w-28 px-3 py-2 border border-slate-200 rounded-xl text-xs font-mono uppercase focus:outline-hidden focus:border-indigo-500"
                        placeholder="#4F46E5"
                        maxLength={7}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Media Uploads Grid */}
              <div className="pt-3 border-t border-slate-100">
                <h4 className="text-xs font-bold text-slate-800 mb-3">Branding Media Assets</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="bg-slate-50/60 p-4 rounded-xl border border-slate-200/70">
                    <ImageUpload
                      label="Institute Crest / Logo"
                      value={formData.logoUrl}
                      onChange={(url) => setFormData({ ...formData, logoUrl: url })}
                      category="logo"
                      entityType="institute_logo"
                      aspect="square"
                      helperText="Square format (PNG/SVG transparent recommended, 512x512)"
                    />
                  </div>

                  <div className="bg-slate-50/60 p-4 rounded-xl border border-slate-200/70">
                    <ImageUpload
                      label="Portal Header Banner"
                      value={formData.bannerUrl}
                      onChange={(url) => setFormData({ ...formData, bannerUrl: url })}
                      category="general"
                      aspect="wide"
                      helperText="Wide cover banner (Recommended 1200x300 or 1920x480)"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Academic Admission Classification & Course Tracks Management */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
                    <GraduationCap className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm font-heading">
                      Academic Admission Classification & Course Tracks
                    </h3>
                    <p className="text-[11px] text-slate-400">
                      Switch between K-12 School and Higher Education/Degree. Portal modules and student forms adapt dynamically.
                    </p>
                  </div>
                </div>
              </div>

              {/* Classification Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setFormData({
                      ...formData,
                      academicClassification: 'SCHOOL',
                      courseTracks:
                        formData.courseTracks.length > 0 && formData.academicClassification === 'SCHOOL'
                          ? formData.courseTracks
                          : [
                              'Pre-Primary (Nursery, LKG, UKG)',
                              'Primary School (Class 1st - 5th)',
                              'Middle School (Class 6th - 8th)',
                              'Secondary School (Class 9th - 10th)',
                              'Senior Secondary (Class 11th - 12th)',
                              'Science (PCM - Physics, Chemistry, Math)',
                              'Commerce with Accounts & Economics',
                            ],
                      affiliatedBoardOrUniversity: formData.affiliatedBoardOrUniversity || 'CBSE (Central Board of Secondary Education)',
                    });
                  }}
                  className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                    formData.academicClassification === 'SCHOOL'
                      ? 'border-emerald-500 bg-emerald-50/50 ring-2 ring-emerald-500/20 shadow-xs'
                      : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                      formData.academicClassification === 'SCHOOL' ? 'bg-emerald-600 text-white shadow-xs' : 'bg-slate-100 text-slate-600'
                    }`}>
                      <Building2 className="w-5 h-5" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-900">🏫 School (LKG to 12th)</span>
                        {formData.academicClassification === 'SCHOOL' && (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        )}
                      </div>
                      <span className="text-[11px] text-slate-500 mt-1 block">
                        K-12 School modules: Classes, Sections, Roll-Call, Homework Diary, Term Report Cards, TC.
                      </span>
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setFormData({
                      ...formData,
                      academicClassification: 'COLLEGE',
                      courseTracks:
                        formData.courseTracks.length > 0 && formData.academicClassification === 'COLLEGE'
                          ? formData.courseTracks
                          : [
                              'B.Tech / B.E (Engineering & Technology)',
                              'B.Sc / BCA (Computer & Data Sciences)',
                              'B.Com / BBA (Commerce & Business Admin)',
                              'M.Tech / MCA / M.Sc (Postgraduate Tech & Science)',
                              'MBA / M.Com / M.A (Postgraduate Management & Arts)',
                            ],
                      affiliatedBoardOrUniversity: formData.affiliatedBoardOrUniversity || 'State Government University Affiliated',
                    });
                  }}
                  className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                    formData.academicClassification === 'COLLEGE'
                      ? 'border-indigo-600 bg-indigo-50/50 ring-2 ring-indigo-600/20 shadow-xs'
                      : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                      formData.academicClassification === 'COLLEGE' ? 'bg-indigo-600 text-white shadow-xs' : 'bg-slate-100 text-slate-600'
                    }`}>
                      <GraduationCap className="w-5 h-5" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-900">🎓 College & Degree</span>
                        {formData.academicClassification === 'COLLEGE' && (
                          <CheckCircle2 className="w-4 h-4 text-indigo-600" />
                        )}
                      </div>
                      <span className="text-[11px] text-slate-500 mt-1 block">
                        Higher Ed modules: Degree Programs, Departments & Faculty, Semesters, SGPA/CGPA, Labs.
                      </span>
                    </div>
                  </div>
                </button>
              </div>

              {/* Sub-settings */}
              {formData.academicClassification === 'SCHOOL' ? (
                <div className="p-4 bg-emerald-50/40 rounded-2xl border border-emerald-200/60 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <label className="text-xs font-semibold text-emerald-950 flex items-center gap-1.5">
                      <Building2 className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Affiliated School Board</span>
                    </label>
                    <select
                      value={formData.affiliatedBoardOrUniversity}
                      onChange={(e) => setFormData({ ...formData, affiliatedBoardOrUniversity: e.target.value })}
                      className="px-3 py-1.5 bg-white border border-emerald-200 rounded-xl text-xs text-slate-900 font-medium focus:outline-hidden focus:border-emerald-500 shadow-2xs"
                    >
                      {SCHOOL_BOARD_OPTIONS.map((board) => (
                        <option key={board} value={board}>
                          {board}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-slate-700 block mb-1.5">
                      Active Admission Levels & Course Tracks (Click to toggle):
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {SCHOOL_TRACK_OPTIONS.map((track) => {
                        const isSelected = formData.courseTracks.includes(track);
                        return (
                          <button
                            type="button"
                            key={track}
                            onClick={() => {
                              const newTracks = isSelected
                                ? formData.courseTracks.filter((t) => t !== track)
                                : [...formData.courseTracks, track];
                              setFormData({ ...formData, courseTracks: newTracks });
                            }}
                            className={`px-2.5 py-1 rounded-lg text-xs font-medium transition cursor-pointer flex items-center gap-1 border ${
                              isSelected
                                ? 'bg-emerald-600 text-white border-emerald-600 shadow-2xs'
                                : 'bg-white text-slate-700 border-slate-200 hover:border-emerald-300 hover:bg-emerald-50/50'
                            }`}
                          >
                            {isSelected && <Check className="w-3 h-3" />}
                            <span>{track}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-4 bg-indigo-50/40 rounded-2xl border border-indigo-200/60 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <label className="text-xs font-semibold text-indigo-950 flex items-center gap-1.5">
                      <GraduationCap className="w-3.5 h-3.5 text-indigo-600" />
                      <span>University Affiliation / Authority</span>
                    </label>
                    <input
                      type="text"
                      value={formData.affiliatedBoardOrUniversity}
                      onChange={(e) => setFormData({ ...formData, affiliatedBoardOrUniversity: e.target.value })}
                      placeholder="e.g. State Technical University / UGC Autonomous"
                      className="px-3 py-1.5 bg-white border border-indigo-200 rounded-xl text-xs text-slate-900 font-medium focus:outline-hidden focus:border-indigo-500 shadow-2xs sm:w-80"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-slate-700 block mb-1.5">
                      Active Degree Programs & Academic Tracks (Click to toggle):
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {COLLEGE_TRACK_OPTIONS.map((track) => {
                        const isSelected = formData.courseTracks.includes(track);
                        return (
                          <button
                            type="button"
                            key={track}
                            onClick={() => {
                              const newTracks = isSelected
                                ? formData.courseTracks.filter((t) => t !== track)
                                : [...formData.courseTracks, track];
                              setFormData({ ...formData, courseTracks: newTracks });
                            }}
                            className={`px-2.5 py-1 rounded-lg text-xs font-medium transition cursor-pointer flex items-center gap-1 border ${
                              isSelected
                                ? 'bg-indigo-600 text-white border-indigo-600 shadow-2xs'
                                : 'bg-white text-slate-700 border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/50'
                            }`}
                          >
                            {isSelected && <Check className="w-3 h-3" />}
                            <span>{track}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Contact & Location Section */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
              <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
                <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <Mail className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm font-heading">Contact & Campus Location</h3>
                  <p className="text-[11px] text-slate-400">Official communication and administrative coordinates</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Contact Email <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type="email"
                      required
                      placeholder="admin@institute.edu"
                      value={formData.contactEmail}
                      onChange={(e) => setFormData({ ...formData, contactEmail: e.target.value })}
                      className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-hidden focus:border-indigo-500 transition"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Phone Number</label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      placeholder="+1 (555) 000-0000"
                      value={formData.contactPhone}
                      onChange={(e) => setFormData({ ...formData, contactPhone: e.target.value })}
                      className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-hidden focus:border-indigo-500 transition"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Campus Street Address</label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    placeholder="123 University Blvd, Suite 400"
                    value={formData.contactAddress}
                    onChange={(e) => setFormData({ ...formData, contactAddress: e.target.value })}
                    className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-hidden focus:border-indigo-500 transition"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">City</label>
                  <input
                    type="text"
                    placeholder="e.g. San Francisco"
                    value={formData.contactCity}
                    onChange={(e) => setFormData({ ...formData, contactCity: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-hidden focus:border-indigo-500 transition"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Country</label>
                  <input
                    type="text"
                    placeholder="e.g. United States"
                    value={formData.contactCountry}
                    onChange={(e) => setFormData({ ...formData, contactCountry: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-hidden focus:border-indigo-500 transition"
                  />
                </div>
              </div>
            </div>

            {/* Feature Access & Module Toggles */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
              <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
                <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm font-heading">Portal Modules & Capabilities</h3>
                  <p className="text-[11px] text-slate-400">Control features enabled for faculty, students, and parents</p>
                </div>
              </div>

              <div className="space-y-3">
                {/* Parent Portal */}
                <div className="p-3.5 rounded-xl border border-slate-200/80 hover:border-slate-300 transition flex items-center justify-between gap-4 bg-slate-50/40">
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 mt-0.5">
                      <Users className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-xs font-bold text-slate-900 block">Parent & Guardian Portal</span>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Allow guardians to log in and inspect student attendance, exam report cards, and receipt archives.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={formData.enableParentPortal}
                    onClick={() => setFormData({ ...formData, enableParentPortal: !formData.enableParentPortal })}
                    className={`w-11 h-6 flex items-center rounded-full p-1 transition-colors duration-200 ease-in-out cursor-pointer shrink-0 ${
                      formData.enableParentPortal ? 'bg-indigo-600' : 'bg-slate-200'
                    }`}
                  >
                    <span
                      className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ease-in-out ${
                        formData.enableParentPortal ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                {/* Live Classes */}
                <div className="p-3.5 rounded-xl border border-slate-200/80 hover:border-slate-300 transition flex items-center justify-between gap-4 bg-slate-50/40">
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 mt-0.5">
                      <Video className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-xs font-bold text-slate-900 block">Interactive Live Video Classes</span>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Enable faculty to launch interactive live sessions, screen shares, and webinars for batches.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={formData.enableLiveClass}
                    onClick={() => setFormData({ ...formData, enableLiveClass: !formData.enableLiveClass })}
                    className={`w-11 h-6 flex items-center rounded-full p-1 transition-colors duration-200 ease-in-out cursor-pointer shrink-0 ${
                      formData.enableLiveClass ? 'bg-indigo-600' : 'bg-slate-200'
                    }`}
                  >
                    <span
                      className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ease-in-out ${
                        formData.enableLiveClass ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                {/* Self Registration */}
                <div className="p-3.5 rounded-xl border border-slate-200/80 hover:border-slate-300 transition flex items-center justify-between gap-4 bg-slate-50/40">
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0 mt-0.5">
                      <UserPlus className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-xs font-bold text-slate-900 block">Public Student Self-Registration</span>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Allow prospective learners to register themselves directly via your institute portal link.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={formData.allowSelfRegistration}
                    onClick={() => setFormData({ ...formData, allowSelfRegistration: !formData.allowSelfRegistration })}
                    className={`w-11 h-6 flex items-center rounded-full p-1 transition-colors duration-200 ease-in-out cursor-pointer shrink-0 ${
                      formData.allowSelfRegistration ? 'bg-indigo-600' : 'bg-slate-200'
                    }`}
                  >
                    <span
                      className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ease-in-out ${
                        formData.allowSelfRegistration ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                {/* Unique ID Generation Prefixes */}
                <div className="pt-4 mt-2 border-t border-slate-100">
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                      Auto-Generated ID Prefixes
                    </span>
                    <span className="text-[10px] bg-indigo-50 text-indigo-700 font-bold px-2 py-0.5 rounded-full border border-indigo-200">
                      Unique Roll / Staff IDs
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mb-4">
                    Set institute prefixes to auto-generate unique sequential Student IDs and Staff IDs upon registration.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Student ID Prefix */}
                    <div className="p-3.5 rounded-xl border border-slate-200/80 bg-slate-50/40">
                      <label className="text-xs font-bold text-slate-800 block mb-1">
                        Student ID Prefix
                      </label>
                      <input
                        type="text"
                        value={formData.studentIdPrefix}
                        onChange={(e) =>
                          setFormData({ ...formData, studentIdPrefix: e.target.value.toUpperCase() })
                        }
                        placeholder="e.g. STU, DPS-STU"
                        maxLength={15}
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-mono font-semibold uppercase text-slate-800 focus:outline-hidden focus:border-indigo-500 transition"
                      />
                      <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500">
                        <span>Preview:</span>
                        <span className="font-mono font-bold text-indigo-700 bg-indigo-50 border border-indigo-200 px-2 py-0.5 rounded-md">
                          {(formData.studentIdPrefix || 'STU').trim().replace(/-$/, '')}-0001
                        </span>
                      </div>
                    </div>

                    {/* Staff / Faculty ID Prefix */}
                    <div className="p-3.5 rounded-xl border border-slate-200/80 bg-slate-50/40">
                      <label className="text-xs font-bold text-slate-800 block mb-1">
                        Staff / Faculty ID Prefix
                      </label>
                      <input
                        type="text"
                        value={formData.staffIdPrefix}
                        onChange={(e) =>
                          setFormData({ ...formData, staffIdPrefix: e.target.value.toUpperCase() })
                        }
                        placeholder="e.g. EMP, STAFF, FAC"
                        maxLength={15}
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-mono font-semibold uppercase text-slate-800 focus:outline-hidden focus:border-indigo-500 transition"
                      />
                      <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500">
                        <span>Preview:</span>
                        <span className="font-mono font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">
                          {(formData.staffIdPrefix || 'EMP').trim().replace(/-$/, '')}-0001
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Actions Bar */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <span className="text-xs text-slate-500">
                All branding changes propagate across student and faculty dashboards in real time.
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleReset}
                  disabled={saving || !hasUnsavedChanges}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 disabled:opacity-40 rounded-xl text-xs font-semibold transition cursor-pointer"
                >
                  Discard Changes
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center gap-2 px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-600/20 disabled:opacity-50 transition cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>{saving ? 'Saving...' : 'Save Settings'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Sticky Live Preview Column (Right 4 or 5 Cols) */}
          <div className="lg:col-span-5 xl:col-span-4 space-y-6 lg:sticky lg:top-6">
            {/* Live Portal Mockup Card */}
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
              <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                <div className="flex items-center gap-2">
                  <Eye className="w-4 h-4 text-indigo-600" />
                  <span className="text-xs font-bold text-slate-900 font-heading">Live Portal Preview</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-[10px] font-semibold text-emerald-700">Real-time sync</span>
                </div>
              </div>

              {/* Simulated Browser Window */}
              <div className="p-4 space-y-3">
                {/* Browser Address Bar */}
                <div className="bg-slate-100/80 px-3 py-1.5 rounded-lg flex items-center gap-2 text-[11px] text-slate-500 font-mono">
                  <Lock className="w-3 h-3 text-emerald-600" />
                  <span className="truncate">
                    https://{formData.subdomain || 'demo'}.lms.com
                  </span>
                </div>

                {/* Portal Hero & Header Preview */}
                <div className="rounded-xl border border-slate-200 overflow-hidden shadow-2xs">
                  {/* Banner Area */}
                  <div
                    className="h-28 w-full bg-cover bg-center relative transition-all"
                    style={{
                      backgroundImage: formData.bannerUrl
                        ? `url("${formData.bannerUrl}")`
                        : `linear-gradient(135deg, ${formData.brandColor}dd, #1e1b4b)`,
                    }}
                  >
                    {!formData.bannerUrl && (
                      <div className="absolute inset-0 flex items-center justify-center text-white/40 text-xs font-medium">
                        Header Banner
                      </div>
                    )}
                  </div>

                  {/* Overlapping Identity Bar */}
                  <div className="p-3.5 pt-0 bg-white relative">
                    <div className="flex items-end justify-between -mt-6 mb-2">
                      {/* Logo Avatar */}
                      <div className="w-12 h-12 rounded-xl bg-white border-2 border-white shadow-md overflow-hidden flex items-center justify-center">
                        {formData.logoUrl ? (
                          <img
                            src={formData.logoUrl}
                            alt="Logo preview"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div
                            className="w-full h-full flex items-center justify-center text-white text-xs font-bold"
                            style={{ backgroundColor: formData.brandColor }}
                          >
                            {formData.name ? formData.name.charAt(0).toUpperCase() : <Building2 className="w-5 h-5" />}
                          </div>
                        )}
                      </div>

                      {/* Mock Action Button */}
                      <button
                        type="button"
                        className="px-3 py-1 rounded-lg text-[10px] font-bold text-white shadow-2xs transition"
                        style={{ backgroundColor: formData.brandColor }}
                      >
                        Portal Login
                      </button>
                    </div>

                    {/* Institute Title & Subdomain */}
                    <div>
                      <h4 className="text-xs font-bold text-slate-900 truncate">
                        {formData.name || 'Your Institute Name'}
                      </h4>
                      <p className="text-[10px] text-slate-400 font-mono truncate">
                        {formData.subdomain ? `${formData.subdomain}.lms.com` : 'subdomain.lms.com'}
                      </p>
                    </div>

                    {/* Simulated Navigation Bar */}
                    <div className="mt-3 pt-2 border-t border-slate-100 flex items-center gap-3 text-[10px] font-semibold">
                      <span
                        className="pb-0.5 border-b-2"
                        style={{
                          borderColor: formData.brandColor,
                          color: formData.brandColor,
                        }}
                      >
                        Courses
                      </span>
                      <span className="text-slate-400">Batches</span>
                      <span className="text-slate-400">Exams</span>
                      <span className="text-slate-400">About</span>
                    </div>

                    {/* Active Module Indicators */}
                    <div className="mt-3 pt-2.5 border-t border-slate-100 flex flex-wrap gap-1.5">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                          formData.enableParentPortal
                            ? 'bg-blue-50 text-blue-700 border border-blue-200'
                            : 'bg-slate-100 text-slate-400'
                        }`}
                      >
                        Parent Portal: {formData.enableParentPortal ? 'ON' : 'OFF'}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                          formData.enableLiveClass
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-slate-100 text-slate-400'
                        }`}
                      >
                        Live Classes: {formData.enableLiveClass ? 'ON' : 'OFF'}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                          formData.allowSelfRegistration
                            ? 'bg-purple-50 text-purple-700 border border-purple-200'
                            : 'bg-slate-100 text-slate-400'
                        }`}
                      >
                        Self-Signup: {formData.allowSelfRegistration ? 'ON' : 'OFF'}
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[9px] font-mono font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                        STU: {(formData.studentIdPrefix || 'STU').trim().replace(/-$/, '')}-0001
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[9px] font-mono font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        EMP: {(formData.staffIdPrefix || 'EMP').trim().replace(/-$/, '')}-0001
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Summary & Tips Card */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-500" />
                <h4 className="text-xs font-bold text-slate-900 font-heading">Branding Guidelines</h4>
              </div>
              <ul className="text-[11px] text-slate-500 space-y-2">
                <li className="flex items-start gap-2">
                  <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                  <span>Use high-contrast brand colors to ensure button text remains easily legible.</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                  <span>Logos look best in square aspect ratios with transparent backgrounds (PNG or SVG).</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                  <span>Cover banners should ideally be 1200×300px with centered focal subjects.</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};
