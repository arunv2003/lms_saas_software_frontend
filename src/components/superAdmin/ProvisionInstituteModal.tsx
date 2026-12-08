import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  X,
  AlertTriangle,
  Zap,
  Plus,
  Trash2,
  ArrowRight,
  ShieldCheck,
  CreditCard,
  Loader2,
  CheckCircle2,
  Sparkles,
  Save,
  Building2,
  GraduationCap,
  BookOpen,
  Layers,
  Check,
} from 'lucide-react';
import { api } from '../../services/api.js';
import { ImageUpload } from '../common/ImageUpload.js';
import { FileUpload } from '../common/FileUpload.js';

export interface SubscriptionPlanItem {
  _id: string;
  slug: string;
  name: string;
  description?: string;
  priceMonthly: number;
  priceYearly: number;
  features?: string[];
  limits: {
    maxStudents: number;
    maxCourses: number;
    maxStorageGB: number;
  };
  isActive: boolean;
  isPopular?: boolean;
}

export interface DocumentItem {
  documentType: string;
  customCategory?: string;
  documentNumber?: string;
  documentUrl: string;
  verificationStatus?: 'VERIFIED' | 'PENDING' | 'REJECTED';
  uploadedAt?: string;
}

export interface ProvisionInstituteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  instituteToEdit?: any | null;
}

// Fallback plans in case DB connection is loading
const defaultPlans: SubscriptionPlanItem[] = [
  {
    _id: 'default-starter',
    slug: 'starter',
    name: 'Starter Tier',
    priceMonthly: 2499,
    priceYearly: 24990,
    features: ['Standard LMS Portal', 'Basic Assignments', 'Email Support'],
    limits: {
      maxStudents: 250,
      maxCourses: 20,
      maxStorageGB: 10,
    },
    isActive: true,
    isPopular: false,
  },
  {
    _id: 'default-growth',
    slug: 'growth',
    name: 'Professional Scale',
    priceMonthly: 6999,
    priceYearly: 69990,
    features: ['Live Interactive Classes', 'Parent Portal', 'Automated Grading', 'Priority Support'],
    limits: {
      maxStudents: 1500,
      maxCourses: 100,
      maxStorageGB: 50,
    },
    isActive: true,
    isPopular: true,
  },
  {
    _id: 'default-enterprise',
    slug: 'enterprise',
    name: 'Enterprise Custom',
    priceMonthly: 19999,
    priceYearly: 199990,
    features: ['Unlimited Scale', 'Custom Domain & Branding', 'Dedicated Account Manager', '24/7 Phone SLA'],
    limits: {
      maxStudents: 10000,
      maxCourses: 500,
      maxStorageGB: 200,
    },
    isActive: true,
    isPopular: false,
  },
];

const documentCategories = [
  'Certificate of Incorporation / Society Reg.',
  'PAN / GST Registration Certificate',
  'UGC / AICTE / Higher Ed Approval Letter',
  'Board Affiliation (CBSE / ICSE / State / IB)',
  'Fire Safety & Building Safety NOC',
  'Health, Hygiene & Sanitation NOC',
  'Pollution Control Board Clearance',
  'Campus Land Deed / Registered Lease Agreement',
  'Trust Deed / Memorandum of Association (MOA)',
  '12A & 80G Tax Exemption Certificates',
  'Bank Cancelled Cheque / Account Proof',
  'Director / Trustee KYC (Aadhaar / Passport)',
  'ISO / Quality Accreditation Certificate',
  'NAAC / NIRF / NBA Accreditation',
  'Electricity & Municipal Utility Bill',
  'Other / Custom Document Category',
];

export const SCHOOL_TRACK_OPTIONS = [
  'Pre-Primary (Nursery, LKG, UKG)',
  'Primary School (Class 1st - 5th)',
  'Middle School (Class 6th - 8th)',
  'Secondary School (Class 9th - 10th)',
  'Senior Secondary (Class 11th - 12th)',
  'Science (PCM - Physics, Chemistry, Math)',
  'Science (PCB - Physics, Chemistry, Biology)',
  'Commerce with Accounts & Economics',
  'Arts & Humanities',
];

export const COLLEGE_TRACK_OPTIONS = [
  'B.Tech / B.E (Engineering & Technology)',
  'B.Sc / BCA (Computer & Data Sciences)',
  'B.Com / BBA (Commerce & Business Admin)',
  'B.A / LLB / B.Ed (Arts, Law & Humanities)',
  'M.Tech / MCA / M.Sc (Postgraduate Tech & Science)',
  'MBA / M.Com / M.A (Postgraduate Management & Arts)',
  'Diploma / Polytechnic (Technical & Vocational)',
  'Ph.D / Doctorate (Doctoral Research)',
];

export const SCHOOL_BOARD_OPTIONS = [
  'CBSE (Central Board of Secondary Education)',
  'ICSE / CISCE',
  'State Board of Secondary Education',
  'IB (International Baccalaureate)',
  'Cambridge International / IGCSE',
];

export const COLLEGE_AFFILIATION_OPTIONS = [
  'State Government University Affiliated',
  'Central University Affiliated',
  'Autonomous College (UGC Approved)',
  'Deemed-to-be University',
  'Private State University',
  'AICTE / Technical Board Approved',
];

const initialFormData = {
  // Step 1: Identity & Academic Setup
  name: '',
  subdomain: '',
  instituteType: 'SCHOOL',
  academicClassification: 'SCHOOL' as 'SCHOOL' | 'COLLEGE' | 'COACHING' | 'OTHER',
  courseTracks: [
    'Pre-Primary (Nursery, LKG, UKG)',
    'Primary School (Class 1st - 5th)',
    'Middle School (Class 6th - 8th)',
    'Secondary School (Class 9th - 10th)',
    'Senior Secondary (Class 11th - 12th)',
    'Science (PCM - Physics, Chemistry, Math)',
    'Commerce with Accounts & Economics',
    'Arts & Humanities',
  ] as string[],
  affiliatedBoardOrUniversity: 'CBSE (Central Board of Secondary Education)',
  brandColor: '#4f46e5',
  logoUrl: '',
  status: 'ACTIVE',

  // Step 2: Package & Billing
  planSlug: 'growth',
  planName: 'Professional Scale',
  billingCycle: 'MONTHLY' as 'MONTHLY' | 'YEARLY',

  // Step 3: Compliance & Multiple Documents
  registrationNumber: '',
  taxGstNumber: '',
  phone: '',
  contactAddress: '',
  city: '',
  documents: [
    {
      documentType: 'Certificate of Incorporation',
      documentNumber: '',
      documentUrl: '',
    },
    {
      documentType: 'PAN / GST Registration Certificate',
      documentNumber: '',
      documentUrl: '',
    },
  ] as DocumentItem[],

  // Step 4: Admin Credentials / Details
  adminFirstName: '',
  adminLastName: '',
  adminEmail: '',
  adminPassword: '',
};

export const ProvisionInstituteModal: React.FC<ProvisionInstituteModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  instituteToEdit,
}) => {
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3 | 4>(1);
  const [creating, setCreating] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);
  const [formData, setFormData] = useState(initialFormData);
  const [plans, setPlans] = useState<SubscriptionPlanItem[]>(defaultPlans);
  const [loadingPlans, setLoadingPlans] = useState<boolean>(false);
  const [paymentOption, setPaymentOption] = useState<'RAZORPAY' | 'DIRECT'>('RAZORPAY');

  useEffect(() => {
    const fetchDbPlans = async () => {
      try {
        setLoadingPlans(true);
        const res = await api.get('/auth/plans');
        if (res.data?.data?.plans && Array.isArray(res.data.data.plans) && res.data.data.plans.length > 0) {
          setPlans(res.data.data.plans);
          // Set initial plan if not already valid
          const currentPlanExists = res.data.data.plans.some((p: any) => p.slug === formData.planSlug);
          if (!currentPlanExists) {
            setFormData((prev) => ({
              ...prev,
              planSlug: res.data.data.plans[0].slug,
              planName: res.data.data.plans[0].name,
            }));
          }
        }
      } catch (err) {
        console.error('Failed to load plans from database, using defaults:', err);
      } finally {
        setLoadingPlans(false);
      }
    };
    if (isOpen) {
      fetchDbPlans();
    }
  }, [isOpen]);

  useEffect(() => {
    if (instituteToEdit) {
      setFormData({
        name: instituteToEdit.name || '',
        subdomain: instituteToEdit.subdomain || '',
        instituteType: instituteToEdit.instituteType || 'SCHOOL',
        academicClassification:
          instituteToEdit.academicClassification ||
          (instituteToEdit.instituteType === 'COLLEGE' || instituteToEdit.instituteType === 'UNIVERSITY'
            ? 'COLLEGE'
            : 'SCHOOL'),
        courseTracks:
          Array.isArray(instituteToEdit.courseTracks) && instituteToEdit.courseTracks.length > 0
            ? instituteToEdit.courseTracks
            : instituteToEdit.instituteType === 'COLLEGE'
            ? [
                'B.Tech / B.E (Engineering & Technology)',
                'B.Sc / BCA (Computer & Data Sciences)',
                'B.Com / BBA (Commerce & Business Admin)',
              ]
            : [
                'Pre-Primary (Nursery, LKG, UKG)',
                'Primary School (Class 1st - 5th)',
                'Middle School (Class 6th - 8th)',
                'Secondary School (Class 9th - 10th)',
                'Senior Secondary (Class 11th - 12th)',
                'Science (PCM - Physics, Chemistry, Math)',
                'Commerce with Accounts & Economics',
              ],
        affiliatedBoardOrUniversity: instituteToEdit.affiliatedBoardOrUniversity || '',
        brandColor: instituteToEdit.brandColor || '#4f46e5',
        logoUrl: instituteToEdit.logoUrl || '',
        status: instituteToEdit.status || 'ACTIVE',
        planSlug: instituteToEdit.subscription?.planSlug || instituteToEdit.subscription?.plan || 'growth',
        planName: instituteToEdit.subscription?.plan || 'Professional Scale',
        billingCycle: instituteToEdit.subscription?.billingCycle || 'MONTHLY',
        registrationNumber: instituteToEdit.compliance?.registrationNumber || '',
        taxGstNumber: instituteToEdit.compliance?.taxGstNumber || '',
        phone: instituteToEdit.contact?.phone || '',
        contactAddress: instituteToEdit.contact?.address || '',
        city: instituteToEdit.contact?.city || '',
        documents:
          instituteToEdit.compliance?.documents && instituteToEdit.compliance.documents.length > 0
            ? instituteToEdit.compliance.documents.map((d: any) => ({
                documentType: d.documentType || 'Certificate of Incorporation',
                documentNumber: d.documentNumber || '',
                documentUrl: d.documentUrl || '',
              }))
            : (initialFormData.documents as DocumentItem[]),
        adminFirstName: instituteToEdit.contact?.name?.split(' ')[0] || '',
        adminLastName: instituteToEdit.contact?.name?.split(' ').slice(1).join(' ') || '',
        adminEmail: instituteToEdit.contact?.email || '',
        adminPassword: '',
      });
      setCurrentStep(1);
    } else {
      setFormData(initialFormData);
      setCurrentStep(1);
    }
    setModalError(null);
  }, [instituteToEdit, isOpen]);

  if (!isOpen) return null;

  const selectedPlan = plans.find((p) => p.slug === formData.planSlug) || plans[0] || defaultPlans[0];
  const currentPlanPrice = formData.billingCycle === 'YEARLY' ? selectedPlan.priceYearly : selectedPlan.priceMonthly;

  const handleAddDocumentRow = () => {
    setFormData((prev) => ({
      ...prev,
      documents: [
        ...prev.documents,
        {
          documentType: 'Government Accreditation Proof',
          documentNumber: '',
          documentUrl: '',
        },
      ],
    }));
  };

  const handleRemoveDocumentRow = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      documents: prev.documents.filter((_, i) => i !== index),
    }));
  };

  const handleUpdateDocumentField = (index: number, field: string, val: string) => {
    setFormData((prev) => {
      const nextDocs = [...prev.documents];
      nextDocs[index] = { ...nextDocs[index], [field]: val };
      return { ...prev, documents: nextDocs };
    });
  };

  const handleNextStep = () => {
    setModalError(null);
    if (currentStep === 1) {
      if (!formData.name.trim()) return setModalError('Institute name is required.');
      if (!formData.subdomain.trim()) return setModalError('Subdomain slug is required.');
    }
    if (currentStep === 4) {
      if (!instituteToEdit) {
        if (!formData.adminFirstName.trim() || !formData.adminLastName.trim()) {
          return setModalError('Admin first and last names are required.');
        }
        if (!formData.adminEmail.trim()) return setModalError('Admin email address is required.');
        if (!formData.adminPassword || formData.adminPassword.length < 8) {
          return setModalError('Password must be at least 8 characters with numbers & uppercase.');
        }
      } else {
        if (!formData.adminEmail.trim()) return setModalError('Contact email address is required.');
      }
    }
    if (currentStep < 4) {
      setCurrentStep((prev) => (prev + 1) as any);
    }
  };

  const handlePrevStep = () => {
    setModalError(null);
    if (currentStep > 1) {
      setCurrentStep((prev) => (prev - 1) as any);
    }
  };

  const loadRazorpaySDK = (): Promise<boolean> => {
    return new Promise((resolve) => {
      if ((window as any).Razorpay) {
        resolve(true);
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const executeProvision = async (paymentData: {
    razorpayOrderId?: string;
    razorpayPaymentId?: string;
    razorpaySignature?: string;
    paymentMethod?: string;
  } = {}) => {
    setCreating(true);
    setModalError(null);

    const validDocs = formData.documents
      .filter((d) => d.documentUrl.trim() || d.documentNumber?.trim())
      .map((d) => ({
        documentType:
          d.documentType === 'Other / Custom Document Category' && d.customCategory?.trim()
            ? d.customCategory.trim()
            : d.documentType,
        documentNumber: d.documentNumber?.trim() || '',
        documentUrl: d.documentUrl.trim(),
      }));

    // If Edit Mode: Call PUT /super-admin/institutes/:id
    if (instituteToEdit) {
      try {
        const selectedPlan = plans.find((p) => p.slug === formData.planSlug) || defaultPlans[0];
        await api.put(`/super-admin/institutes/${instituteToEdit._id}`, {
          name: formData.name.trim(),
          subdomain: formData.subdomain.toLowerCase().trim(),
          instituteType: formData.instituteType,
          academicClassification: formData.academicClassification,
          courseTracks: formData.courseTracks,
          affiliatedBoardOrUniversity: formData.affiliatedBoardOrUniversity,
          brandColor: formData.brandColor,
          logoUrl: formData.logoUrl,
          status: formData.status,
          contact: {
            email: formData.adminEmail.toLowerCase().trim() || instituteToEdit.contact?.email,
            phone: formData.phone || instituteToEdit.contact?.phone,
            address: formData.contactAddress || instituteToEdit.contact?.address,
            city: formData.city || instituteToEdit.contact?.city,
          },
          subscription: {
            plan: formData.planName,
            planSlug: formData.planSlug,
            billingCycle: formData.billingCycle,
          },
          limits: selectedPlan?.limits || instituteToEdit.limits,
          compliance: {
            registrationNumber: formData.registrationNumber,
            taxGstNumber: formData.taxGstNumber,
            documents: validDocs,
            documentUrl: validDocs[0]?.documentUrl || '',
            documentType: validDocs[0]?.documentType || 'Registration Certificate',
          },
        });

        onSuccess();
        onClose();
      } catch (err: any) {
        setModalError(err.response?.data?.message || 'Failed to update institute details.');
      } finally {
        setCreating(false);
      }
      return;
    }

    // Otherwise: Provision New Institute
    try {
      await api.post('/auth/register-institute', {
        name: formData.name.trim(),
        subdomain: formData.subdomain.toLowerCase().trim(),
        instituteType: formData.instituteType,
        academicClassification: formData.academicClassification,
        courseTracks: formData.courseTracks,
        affiliatedBoardOrUniversity: formData.affiliatedBoardOrUniversity,
        brandColor: formData.brandColor,
        logoUrl: formData.logoUrl,
        planSlug: formData.planSlug,
        planName: formData.planName,
        billingCycle: formData.billingCycle,
        registrationNumber: formData.registrationNumber,
        taxGstNumber: formData.taxGstNumber,
        documents: validDocs,
        documentType: validDocs[0]?.documentType || 'Registration Certificate',
        documentUrl: validDocs[0]?.documentUrl || '',
        adminPhone: formData.phone,
        contactAddress: formData.contactAddress,
        adminFirstName: formData.adminFirstName.trim(),
        adminLastName: formData.adminLastName.trim(),
        adminEmail: formData.adminEmail.toLowerCase().trim(),
        adminPassword: formData.adminPassword,
        ...paymentData,
      });

      setFormData(initialFormData);
      setCurrentStep(1);
      onClose();
      onSuccess();
    } catch (err: any) {
      setModalError(err.response?.data?.message || 'Failed to provision tenant institute.');
    } finally {
      setCreating(false);
    }
  };

  const handleInitiateRazorpayForPlan = (planSlug: string, planName: string) => {
    setModalError(null);
    setFormData((prev) => ({ ...prev, planSlug, planName }));
    if (!formData.name.trim() || !formData.subdomain.trim()) {
      setModalError('Please fill the Institute Name and Subdomain in Step 1 first.');
      setCurrentStep(1);
      return;
    }
    if (!formData.adminFirstName.trim() || !formData.adminEmail.trim() || !formData.adminPassword || formData.adminPassword.length < 8) {
      setCurrentStep(4);
      setModalError('Please provide the Admin Login Credentials below to initiate Razorpay checkout.');
      return;
    }
    handlePayAndProvision();
  };

  const handlePayAndProvision = async () => {
    setModalError(null);
    if (!formData.adminFirstName.trim() || !formData.adminLastName.trim()) {
      return setModalError('Admin first and last names are required.');
    }
    if (!formData.adminEmail.trim()) {
      return setModalError('Admin email address is required.');
    }
    if (!formData.adminPassword || formData.adminPassword.length < 8) {
      return setModalError('Password must be at least 8 characters with numbers & uppercase.');
    }

    try {
      setCreating(true);

      // 1. Create Onboarding Order from backend
      const orderRes = await api.post('/auth/onboarding-order', {
        planSlug: formData.planSlug,
        billingCycle: formData.billingCycle,
        instituteName: formData.name.trim(),
      });

      const orderData = orderRes.data?.data;
      if (!orderData || !orderData.orderId) {
        throw new Error('Failed to generate Razorpay onboarding order.');
      }

      const isSdkReady = await loadRazorpaySDK();
      if (!isSdkReady) {
        setModalError('Failed to load official Razorpay Checkout script (checkout.js). Please check internet connection.');
        setCreating(false);
        return;
      }

      // 2. Open Official Razorpay Checkout Popup
      const options: any = {
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency || 'INR',
        name: 'AS IT SOLUTIONS - LMS',
        description: `Institute License: ${formData.name} (${formData.planName})`,
        prefill: {
          name: `${formData.adminFirstName} ${formData.adminLastName}`.trim(),
          email: formData.adminEmail.trim(),
          contact: formData.phone.trim(),
        },
        theme: {
          color: formData.brandColor || '#4f46e5',
        },
        handler: async function (response: any) {
          // Official Razorpay callback after successful payment
          await executeProvision({
            razorpayOrderId: response.razorpay_order_id || orderData.orderId,
            razorpayPaymentId: response.razorpay_payment_id,
            razorpaySignature: response.razorpay_signature || 'rzp_verified',
            paymentMethod: 'Razorpay Official',
          });
        },
        modal: {
          ondismiss: function () {
            setCreating(false);
          },
        },
      };

      // Only pass order_id if it's a real order created on Razorpay server
      if (orderData.orderId && !orderData.isMock && !orderData.keyId.includes('mock')) {
        options.order_id = orderData.orderId;
      }

      try {
        const rzp = new (window as any).Razorpay(options);
        rzp.on('payment.failed', function (resp: any) {
          setModalError(resp.error?.description || 'Razorpay payment was declined or cancelled.');
          setCreating(false);
        });
        rzp.open();
      } catch (sdkOpenErr: any) {
        setModalError(sdkOpenErr?.message || 'Failed to open Razorpay checkout dialog.');
        setCreating(false);
      }
    } catch (err: any) {
      setModalError(err.response?.data?.message || err.message || 'Payment initiation failed.');
      setCreating(false);
    }
  };

  const handleDirectProvision = async (e: React.FormEvent) => {
    e.preventDefault();
    if (instituteToEdit) {
      await executeProvision();
      return;
    }
    if (paymentOption === 'RAZORPAY') {
      await handlePayAndProvision();
    } else {
      await executeProvision();
    }
  };

  return (
    <>
      {createPortal(
        <div className="fixed inset-0 z-[9999] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-2xl w-full p-5 sm:p-6 shadow-2xl relative animate-scaleUp my-auto max-h-[90vh] flex flex-col">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="space-y-1 mb-4 shrink-0">
          <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full">
            {instituteToEdit ? `Editing Institute • Step ${currentStep} of 4` : `Step ${currentStep} of 4 Onboarding`}
          </span>
          <h3 className="text-xl font-bold text-slate-900 font-heading">
            {currentStep === 1 && '1. Institute Identity & Branding'}
            {currentStep === 2 && '2. Subscription Package & Entitlements'}
            {currentStep === 3 && '3. Compliance & Multiple Important Documents'}
            {currentStep === 4 && (instituteToEdit ? '4. Admin, Contact & License Status' : '4. Primary Administrator Credentials')}
          </h3>
          <p className="text-xs text-slate-500">
            {currentStep === 1 && 'Set name, subdomain, classification, logo, and brand theme.'}
            {currentStep === 2 && 'Configure package tier with student quotas and billing cycle.'}
            {currentStep === 3 && 'Attach required regulatory documents (Incorporation, GST/Tax, Accreditation, NOCs).'}
            {currentStep === 4 && (instituteToEdit ? 'Update primary contact info, address, and license status.' : 'Provision the root admin credentials for tenant LMS sign-in.')}
          </p>
        </div>

        {/* Step Progress Indicators (Clickable in edit mode) */}
        <div className="grid grid-cols-4 gap-2 mb-6 shrink-0">
          {[
            { s: 1, label: 'Identity' },
            { s: 2, label: 'Package' },
            { s: 3, label: 'Documents' },
            { s: 4, label: instituteToEdit ? 'Admin & Status' : 'Admin' },
          ].map((step) => (
            <div
              key={step.s}
              onClick={() => {
                if (instituteToEdit || step.s <= currentStep) {
                  setCurrentStep(step.s as any);
                }
              }}
              className={`space-y-1 ${instituteToEdit || step.s <= currentStep ? 'cursor-pointer hover:opacity-80 transition' : ''}`}
            >
              <div
                className={`h-2 rounded-full transition-all ${
                  currentStep >= step.s ? 'bg-indigo-600' : 'bg-slate-100'
                }`}
              />
              <span
                className={`text-[10px] font-semibold block ${
                  currentStep === step.s ? 'text-indigo-600' : 'text-slate-400'
                }`}
              >
                {step.label}
              </span>
            </div>
          ))}
        </div>

        {modalError && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-xs shrink-0 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{modalError}</span>
          </div>
        )}

        {/* Modal Form Body */}
        <form onSubmit={handleDirectProvision} className="flex-1 overflow-y-auto pr-1 space-y-4 text-xs">
          {/* Step 1: Identity & Branding */}
          {currentStep === 1 && (
            <div className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Official Institute Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Apex Horizon Academy"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:outline-hidden focus:border-indigo-500 focus:bg-white transition"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Tenant Subdomain Slug <span className="text-red-500">*</span>
                </label>
                <div className="flex items-center">
                  <input
                    type="text"
                    required
                    placeholder="apex-horizon"
                    value={formData.subdomain}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        subdomain: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''),
                      })
                    }
                    className="flex-1 px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-l-xl text-xs text-slate-900 placeholder-slate-400 focus:outline-hidden focus:border-indigo-500 focus:bg-white transition font-mono"
                  />
                  <span className="px-3.5 py-2.5 bg-slate-100 border border-l-0 border-slate-200 text-slate-500 text-xs rounded-r-xl font-mono">
                    .lmsplatform.com
                  </span>
                </div>
              </div>

              {/* Academic Admission Classification & Course Track Selector */}
              <div className="space-y-3 pt-1">
                <div>
                  <label className="text-xs font-bold text-slate-800 flex items-center justify-between">
                    <span>Academic Admission Classification <span className="text-red-500">*</span></span>
                    <span className="text-[11px] font-normal text-slate-500">Determines portal modules & features</span>
                  </label>
                  <p className="text-[11px] text-slate-500 mb-2">
                    Select your institution's core model. The LMS portal will dynamically load specialized modules based on your selection.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {/* Option 1: School (LKG to 12th) */}
                    <button
                      type="button"
                      onClick={() => {
                        setFormData({
                          ...formData,
                          academicClassification: 'SCHOOL',
                          instituteType: 'SCHOOL',
                          courseTracks: [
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
                      className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer relative ${
                        formData.academicClassification === 'SCHOOL' || (!formData.academicClassification && formData.instituteType === 'SCHOOL')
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
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-slate-900 block">🏫 School (LKG to 12th)</span>
                            {(formData.academicClassification === 'SCHOOL' || (!formData.academicClassification && formData.instituteType === 'SCHOOL')) && (
                              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                            )}
                          </div>
                          <span className="text-[11px] text-slate-500 mt-0.5 block leading-relaxed">
                            Playgroup, Nursery, LKG-UKG, Classes 1-12 & Senior Secondary Streams.
                          </span>
                          <span className="inline-block mt-2 text-[10px] font-semibold text-emerald-700 bg-emerald-100/80 px-2 py-0.5 rounded-md">
                            Modules: Classes, Sections, Roll-Call, Diary, TC
                          </span>
                        </div>
                      </div>
                    </button>

                    {/* Option 2: College / Degree */}
                    <button
                      type="button"
                      onClick={() => {
                        setFormData({
                          ...formData,
                          academicClassification: 'COLLEGE',
                          instituteType: 'COLLEGE',
                          courseTracks: [
                            'B.Tech / B.E (Engineering & Technology)',
                            'B.Sc / BCA (Computer & Data Sciences)',
                            'B.Com / BBA (Commerce & Business Admin)',
                            'M.Tech / MCA / M.Sc (Postgraduate Tech & Science)',
                            'MBA / M.Com / M.A (Postgraduate Management & Arts)',
                          ],
                          affiliatedBoardOrUniversity: formData.affiliatedBoardOrUniversity || 'State Government University Affiliated',
                        });
                      }}
                      className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer relative ${
                        formData.academicClassification === 'COLLEGE' || (!formData.academicClassification && (formData.instituteType === 'COLLEGE' || formData.instituteType === 'UNIVERSITY'))
                          ? 'border-indigo-600 bg-indigo-50/50 ring-2 ring-indigo-600/20 shadow-xs'
                          : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                          formData.academicClassification === 'COLLEGE' || (formData.instituteType === 'COLLEGE' || formData.instituteType === 'UNIVERSITY')
                            ? 'bg-indigo-600 text-white shadow-xs'
                            : 'bg-slate-100 text-slate-600'
                        }`}>
                          <GraduationCap className="w-5 h-5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-slate-900 block">🎓 College & Degree</span>
                            {(formData.academicClassification === 'COLLEGE' || formData.instituteType === 'COLLEGE' || formData.instituteType === 'UNIVERSITY') && (
                              <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0" />
                            )}
                          </div>
                          <span className="text-[11px] text-slate-500 mt-0.5 block leading-relaxed">
                            Undergraduate, Postgraduate degrees, Diplomas, Semesters & Credits.
                          </span>
                          <span className="inline-block mt-2 text-[10px] font-semibold text-indigo-700 bg-indigo-100/80 px-2 py-0.5 rounded-md">
                            Modules: Degrees, Depts, Semesters, CGPA, Labs
                          </span>
                        </div>
                      </div>
                    </button>
                  </div>
                </div>

                {/* Sub-configuration based on School vs College */}
                {formData.academicClassification === 'SCHOOL' || (!formData.academicClassification && formData.instituteType === 'SCHOOL') ? (
                  <div className="p-3.5 bg-emerald-50/40 rounded-2xl border border-emerald-200/60 space-y-3">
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
                        Offered School Admission Levels & Course Tracks (Click to select all that apply):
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
                  <div className="p-3.5 bg-indigo-50/40 rounded-2xl border border-indigo-200/60 space-y-3">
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
                        className="px-3 py-1.5 bg-white border border-indigo-200 rounded-xl text-xs text-slate-900 font-medium focus:outline-hidden focus:border-indigo-500 shadow-2xs sm:w-72"
                      />
                    </div>

                    <div>
                      <label className="text-[11px] font-bold text-slate-700 block mb-1.5">
                        Offered Degree Programs & Academic Tracks (Click to select all that apply):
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

              {/* Theme Accent Color */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block">Brand Theme Accent Color</label>
                  <span className="text-[11px] text-slate-500">Used for headers, buttons, and active tabs</span>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={formData.brandColor}
                    onChange={(e) => setFormData({ ...formData, brandColor: e.target.value })}
                    className="w-9 h-9 rounded-xl border border-slate-200 cursor-pointer p-0.5 bg-white"
                  />
                  <span className="text-xs font-mono text-slate-600">{formData.brandColor}</span>
                </div>
              </div>

              <div className="pt-1">
                <ImageUpload
                  label="Institute Logo (Optional)"
                  value={formData.logoUrl}
                  onChange={(url) => setFormData({ ...formData, logoUrl: url })}
                  category="logo"
                  aspect="square"
                  helperText="Upload institute logo. Full backend URL will be generated and saved."
                />
              </div>
            </div>
          )}

          {/* Step 2: Package & Billing */}
          {currentStep === 2 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200">
                <div>
                  <span className="font-bold text-slate-900 block">Billing Period & License Validity</span>
                  <span className="text-[11px] text-slate-500">
                    Yearly licenses include 2 months free + 365-day access validity.
                  </span>
                </div>
                <div className="flex items-center bg-slate-200 p-1 rounded-lg">
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, billingCycle: 'MONTHLY' })}
                    className={`px-3 py-1 rounded-md text-xs font-bold transition cursor-pointer ${
                      formData.billingCycle === 'MONTHLY' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                    }`}
                  >
                    Monthly (30 Days)
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, billingCycle: 'YEARLY' })}
                    className={`px-3 py-1 rounded-md text-xs font-bold transition cursor-pointer ${
                      formData.billingCycle === 'YEARLY' ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-600'
                    }`}
                  >
                    Yearly (365 Days)
                  </button>
                </div>
              </div>

              {loadingPlans && (
                <div className="flex items-center justify-center py-4 text-indigo-600 text-xs font-semibold gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Loading dynamic subscription packages from database...</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {plans.map((plan) => {
                  const isSelected = formData.planSlug === plan.slug;
                  const price = formData.billingCycle === 'YEARLY' ? plan.priceYearly : plan.priceMonthly;
                  const maxStudents = plan.limits?.maxStudents ?? (plan as any).students ?? 250;
                  const maxCourses = plan.limits?.maxCourses ?? (plan as any).courses ?? 20;
                  const maxStorageGB = plan.limits?.maxStorageGB ?? 15;
                  const hasLiveClasses = maxStudents > 250 || plan.slug !== 'starter';

                  return (
                    <div
                      key={plan.slug}
                      onClick={() => setFormData({ ...formData, planSlug: plan.slug, planName: plan.name })}
                      className={`p-3.5 sm:p-4 rounded-xl border cursor-pointer transition-all relative flex flex-col justify-between ${
                        isSelected
                          ? 'border-indigo-600 bg-indigo-50/50 shadow-md ring-2 ring-indigo-600/20'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      {plan.isPopular && (
                        <span className="absolute -top-2 right-3 px-2 py-0.5 rounded-full bg-indigo-600 text-white text-[9px] font-extrabold uppercase">
                          Popular
                        </span>
                      )}

                      <div>
                        <div className="font-bold text-slate-900 text-sm mb-1">{plan.name}</div>
                        <div className="text-lg font-extrabold text-indigo-700 font-heading mb-2">
                          ₹{price.toLocaleString('en-IN')}
                          <span className="text-[10px] text-slate-400 font-normal">
                            /{formData.billingCycle === 'YEARLY' ? 'yr' : 'mo'}
                          </span>
                        </div>

                        {/* Allocated Entitlements */}
                        <div className="space-y-1.5 text-[11px] text-slate-600 border-t border-slate-100 pt-2 mb-2">
                          <div className="font-semibold text-slate-800">• Max {maxStudents.toLocaleString('en-IN')} Students</div>
                          <div className="font-semibold text-slate-800">• Max {maxCourses.toLocaleString('en-IN')} Courses</div>
                          <div className="text-slate-500">• {maxStorageGB} GB Cloud Storage</div>
                          <div className="flex items-center gap-1 font-semibold pt-0.5">
                            {hasLiveClasses ? (
                              <span className="text-emerald-700 flex items-center gap-1">
                                <Zap className="w-3 h-3 text-emerald-600" /> Live Classes Included
                              </span>
                            ) : (
                              <span className="text-slate-400">Live Classes: Disabled</span>
                            )}
                          </div>
                        </div>
                      </div>

                      {plan.features && plan.features.length > 0 && (
                        <div className="pt-2 border-t border-slate-100/80">
                          <span className="text-[9px] uppercase tracking-wider font-bold text-slate-400 block mb-1">
                            Key Inclusions:
                          </span>
                          <div className="flex flex-wrap gap-1">
                            {plan.features.slice(0, 3).map((feat, fIdx) => (
                              <span
                                key={fIdx}
                                className="px-1.5 py-0.5 bg-slate-100 text-slate-600 rounded text-[9px] font-medium"
                              >
                                {feat}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleInitiateRazorpayForPlan(plan.slug, plan.name);
                        }}
                        className={`w-full mt-3 py-2 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
                          isSelected
                            ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20 hover:bg-indigo-700'
                            : 'bg-slate-100 hover:bg-indigo-50 hover:text-indigo-600 text-slate-700 border border-slate-200'
                        }`}
                      >
                        <CreditCard className="w-3.5 h-3.5" />
                        <span>{isSelected ? 'Pay with Razorpay' : 'Select & Pay with Razorpay'}</span>
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* Step 2 Bottom Razorpay Bar */}
              <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/70 p-3.5 rounded-xl border border-slate-200/80">
                <div className="text-xs">
                  <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider block">Selected Package:</span>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="font-bold text-slate-900 font-heading text-sm">{formData.planName}</span>
                    <span className="text-xs font-bold text-indigo-700 font-mono bg-indigo-50 px-2 py-0.5 rounded-md border border-indigo-200">
                      ₹{currentPlanPrice.toLocaleString('en-IN')}/{formData.billingCycle === 'YEARLY' ? 'yr' : 'mo'}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleInitiateRazorpayForPlan(formData.planSlug, formData.planName)}
                  className="flex items-center justify-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-600/20 transition cursor-pointer"
                >
                  <CreditCard className="w-4 h-4" />
                  <span>Pay ₹{currentPlanPrice.toLocaleString('en-IN')} via Razorpay</span>
                </button>
              </div>
            </div>
          )}

          {/* Step 3: Compliance & Multiple Documents */}
          {currentStep === 3 && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Incorporation / Society Reg Number
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. REG-IND-2026-99"
                    value={formData.registrationNumber}
                    onChange={(e) => setFormData({ ...formData, registrationNumber: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:outline-hidden focus:border-indigo-500 focus:bg-white transition font-mono"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Tax / GST Number</label>
                  <input
                    type="text"
                    placeholder="e.g. 07AAAAA0000A1Z5"
                    value={formData.taxGstNumber}
                    onChange={(e) => setFormData({ ...formData, taxGstNumber: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:outline-hidden focus:border-indigo-500 focus:bg-white transition font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Official Contact Phone</label>
                  <input
                    type="tel"
                    placeholder="+91 98765 43210"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:outline-hidden focus:border-indigo-500 focus:bg-white transition"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Campus Physical Address</label>
                  <input
                    type="text"
                    placeholder="Knowledge Park III, Greater Noida"
                    value={formData.contactAddress}
                    onChange={(e) => setFormData({ ...formData, contactAddress: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:outline-hidden focus:border-indigo-500 focus:bg-white transition"
                  />
                </div>
              </div>

              {/* Multiple Documents Section */}
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="font-bold text-slate-900 block">Required Compliance & Regulatory Documents</span>
                    <span className="text-[11px] text-slate-500">
                      Attach as many verification documents as required for legal audit.
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleAddDocumentRow}
                    className="flex items-center gap-1 px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold rounded-xl text-xs transition cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Document</span>
                  </button>
                </div>

                <div className="space-y-3">
                  {formData.documents.map((doc, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2 relative group"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-700 text-[11px]">
                          Document #{idx + 1}
                        </span>
                        {formData.documents.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveDocumentRow(idx)}
                            className="text-slate-400 hover:text-red-600 transition p-1 cursor-pointer"
                            title="Remove document"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <div>
                          <label className="text-[10px] font-semibold text-slate-500 block mb-1">
                            Document Category
                          </label>
                          <select
                            value={doc.documentType}
                            onChange={(e) => handleUpdateDocumentField(idx, 'documentType', e.target.value)}
                            className="w-full px-2.5 py-2 bg-white border border-slate-200 rounded-xl text-[11px] text-slate-800 font-semibold focus:outline-hidden focus:border-indigo-500 transition"
                          >
                            {documentCategories.map((cat) => (
                              <option key={cat} value={cat}>
                                {cat}
                              </option>
                            ))}
                          </select>
                          {doc.documentType === 'Other / Custom Document Category' && (
                            <input
                              type="text"
                              placeholder="Type custom category name..."
                              value={doc.customCategory || ''}
                              onChange={(e) => handleUpdateDocumentField(idx, 'customCategory', e.target.value)}
                              className="w-full mt-1.5 px-2.5 py-1.5 bg-amber-50 border border-amber-300 rounded-lg text-[11px] text-slate-800 placeholder-amber-600/70 font-semibold focus:outline-hidden focus:border-amber-500"
                            />
                          )}
                        </div>

                        <div>
                          <label className="text-[10px] font-semibold text-slate-500 block mb-1">
                            Document Reg / ID #
                          </label>
                          <input
                            type="text"
                            placeholder="e.g. DOC-2026-90"
                            value={doc.documentNumber}
                            onChange={(e) => handleUpdateDocumentField(idx, 'documentNumber', e.target.value)}
                            className="w-full px-2.5 py-2 bg-white border border-slate-200 rounded-xl text-[11px] text-slate-800 placeholder-slate-400 focus:outline-hidden focus:border-indigo-500 transition font-mono"
                          />
                        </div>

                        <div>
                          <FileUpload
                            label="Document File (Upload PDF / Image)"
                            value={doc.documentUrl}
                            onChange={(url) => handleUpdateDocumentField(idx, 'documentUrl', url)}
                            category="document"
                            compact={true}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Step 4: Admin Credentials (Creation) OR Organization & License Status (Edit) */}
          {currentStep === 4 && (
            <div className="space-y-4">
              {instituteToEdit ? (
                <>
                  <div className="p-3.5 bg-indigo-50/70 border border-indigo-100 rounded-xl flex items-center justify-between">
                    <div>
                      <span className="font-bold text-slate-900 block text-xs">
                        Editing Organization: {instituteToEdit.name}
                      </span>
                      <span className="text-[11px] text-slate-500 font-mono">
                        Subdomain: {formData.subdomain}.lmsplatform.com
                      </span>
                    </div>
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase bg-white border border-indigo-200 text-indigo-700">
                      Status: {formData.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-semibold text-slate-700 block mb-1">
                        Primary Contact / Admin Email <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="email"
                        required
                        placeholder="admin@institution.edu"
                        value={formData.adminEmail}
                        onChange={(e) => setFormData({ ...formData, adminEmail: e.target.value })}
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:outline-hidden focus:border-indigo-500 focus:bg-white transition"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-slate-700 block mb-1">
                        Contact Phone #
                      </label>
                      <input
                        type="tel"
                        placeholder="+91 98765 43210"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:outline-hidden focus:border-indigo-500 focus:bg-white transition font-mono"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-semibold text-slate-700 block mb-1">
                        City / Region
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Mumbai, Maharashtra"
                        value={formData.city}
                        onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:outline-hidden focus:border-indigo-500 focus:bg-white transition"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-slate-700 block mb-1">
                        License Account Status
                      </label>
                      <select
                        value={formData.status}
                        onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 font-bold focus:outline-hidden focus:border-indigo-500 focus:bg-white transition cursor-pointer"
                      >
                        <option value="ACTIVE">ACTIVE (Operational)</option>
                        <option value="TRIAL">TRIAL (Evaluation Mode)</option>
                        <option value="SUSPENDED">SUSPENDED (Access Locked)</option>
                        <option value="INACTIVE">INACTIVE (Disabled)</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">
                      Campus / Registered Address
                    </label>
                    <textarea
                      rows={2}
                      placeholder="Full street address, campus building, postal code..."
                      value={formData.contactAddress}
                      onChange={(e) => setFormData({ ...formData, contactAddress: e.target.value })}
                      className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:outline-hidden focus:border-indigo-500 focus:bg-white transition"
                    />
                  </div>

                  {/* Allocated Entitlements Review Card */}
                  <div className="p-4 rounded-xl bg-indigo-50/70 border border-indigo-100 text-xs space-y-2">
                    <span className="font-bold text-indigo-950 flex items-center gap-1.5 text-xs">
                      <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                      Allocated Tier: {formData.planName} ({formData.billingCycle})
                    </span>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-slate-700 text-[11px] font-semibold">
                      <span>👥 Max {(selectedPlan.limits?.maxStudents ?? 250).toLocaleString('en-IN')} Students</span>
                      <span>📚 Max {(selectedPlan.limits?.maxCourses ?? 20).toLocaleString('en-IN')} Courses</span>
                      <span>💾 {selectedPlan.limits?.maxStorageGB ?? 15} GB Storage</span>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-semibold text-slate-700 block mb-1">
                        Admin First Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Marcus"
                        value={formData.adminFirstName}
                        onChange={(e) => setFormData({ ...formData, adminFirstName: e.target.value })}
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:outline-hidden focus:border-indigo-500 focus:bg-white transition"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-slate-700 block mb-1">
                        Admin Last Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Vance"
                        value={formData.adminLastName}
                        onChange={(e) => setFormData({ ...formData, adminLastName: e.target.value })}
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:outline-hidden focus:border-indigo-500 focus:bg-white transition"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">
                      Admin Email Address (For Tenant Login) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="admin@apex-horizon.edu"
                      value={formData.adminEmail}
                      onChange={(e) => setFormData({ ...formData, adminEmail: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:outline-hidden focus:border-indigo-500 focus:bg-white transition"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">
                      Initial Secure Password <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="password"
                      required
                      placeholder="ApexSecure@2026"
                      value={formData.adminPassword}
                      onChange={(e) => setFormData({ ...formData, adminPassword: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:outline-hidden focus:border-indigo-500 focus:bg-white transition"
                    />
                    <span className="text-[10px] text-slate-400 mt-1 block">
                      Minimum 8 characters with at least one uppercase letter and one number.
                    </span>
                  </div>

                  {/* Summary & Entitlements Review Card */}
                  <div className="p-4 rounded-xl bg-indigo-50/70 border border-indigo-100 text-xs space-y-3">
                    <div className="flex items-center justify-between border-b border-indigo-100 pb-2">
                      <span className="font-bold text-indigo-950 flex items-center gap-1.5 text-xs">
                        <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                        Onboarding Package & Entitlements
                      </span>
                      <span className="text-xs font-extrabold text-indigo-700 font-heading">
                        ₹{currentPlanPrice.toLocaleString('en-IN')}
                        <span className="text-[10px] text-slate-500 font-normal">
                          /{formData.billingCycle === 'YEARLY' ? 'year' : 'month'}
                        </span>
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-slate-600 text-[11px]">
                      <div>
                        <span className="text-slate-400 block text-[10px]">Institute:</span>
                        <strong className="text-slate-800">{formData.name || 'Not provided'}</strong>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[10px]">Subdomain:</span>
                        <strong className="font-mono text-indigo-700">{formData.subdomain || 'subdomain'}.lmsplatform.com</strong>
                      </div>
                    </div>

                    {/* Dynamic Allocated Entitlements */}
                    <div className="p-2.5 rounded-xl bg-white/80 border border-indigo-100/80 text-[11px] space-y-1">
                      <span className="font-semibold text-slate-700 block text-[10px] uppercase tracking-wider">
                        Allocated Entitlements for {formData.planName}:
                      </span>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-slate-800 font-semibold">
                        <span>👥 Max {(selectedPlan.limits?.maxStudents ?? 250).toLocaleString('en-IN')} Students</span>
                        <span>📚 Max {(selectedPlan.limits?.maxCourses ?? 20).toLocaleString('en-IN')} Courses</span>
                        <span>💾 {selectedPlan.limits?.maxStorageGB ?? 15} GB Storage</span>
                      </div>
                    </div>

                    {/* Provisioning Mode Selector */}
                    <div className="pt-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-1.5">
                        Select Onboarding Payment Mode:
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <div
                          onClick={() => setPaymentOption('RAZORPAY')}
                          className={`p-3 rounded-xl border cursor-pointer transition ${
                            paymentOption === 'RAZORPAY'
                              ? 'border-indigo-600 bg-white ring-2 ring-indigo-600/20 shadow-xs'
                              : 'border-slate-200 bg-slate-50/50 hover:bg-white'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-1">
                            <span className="font-bold text-slate-900 flex items-center gap-1.5 text-xs">
                              <CreditCard className="w-3.5 h-3.5 text-indigo-600" /> Razorpay Payment
                            </span>
                            {paymentOption === 'RAZORPAY' && <CheckCircle2 className="w-4 h-4 text-indigo-600" />}
                          </div>
                          <span className="text-[10px] text-slate-500 block leading-tight">
                            Collect payment now & log into Super Admin Revenue instantly.
                          </span>
                        </div>

                        <div
                          onClick={() => setPaymentOption('DIRECT')}
                          className={`p-3 rounded-xl border cursor-pointer transition ${
                            paymentOption === 'DIRECT'
                              ? 'border-indigo-600 bg-white ring-2 ring-indigo-600/20 shadow-xs'
                              : 'border-slate-200 bg-slate-50/50 hover:bg-white'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-1">
                            <span className="font-bold text-slate-900 flex items-center gap-1.5 text-xs">
                              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> Admin Override
                            </span>
                            {paymentOption === 'DIRECT' && <CheckCircle2 className="w-4 h-4 text-indigo-600" />}
                          </div>
                          <span className="text-[10px] text-slate-500 block leading-tight">
                            Direct complimentary license without transaction (Offline / Trial).
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* Navigation Controls */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-between shrink-0">
            <button
              type="button"
              disabled={currentStep === 1 || creating}
              onClick={handlePrevStep}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition disabled:opacity-30 cursor-pointer"
            >
              Back
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                disabled={creating}
                className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-500 hover:text-slate-800 transition cursor-pointer"
              >
                Cancel
              </button>

              {instituteToEdit ? (
                <>
                  {currentStep < 4 && (
                    <button
                      type="button"
                      onClick={handleNextStep}
                      className="flex items-center gap-1 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition cursor-pointer"
                    >
                      <span>Next Step</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <button
                    type="submit"
                    disabled={creating}
                    className="flex items-center gap-1.5 px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-md shadow-indigo-600/20 transition disabled:opacity-50 cursor-pointer"
                  >
                    {creating ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Updating Institute...</span>
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4" />
                        <span>Save & Update Institute</span>
                      </>
                    )}
                  </button>
                </>
              ) : currentStep < 4 ? (
                <button
                  type="button"
                  onClick={handleNextStep}
                  className="flex items-center gap-1 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-md shadow-indigo-600/20 transition cursor-pointer"
                >
                  <span>Continue</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ) : paymentOption === 'RAZORPAY' ? (
                <button
                  type="submit"
                  disabled={creating}
                  className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-md shadow-indigo-600/20 transition disabled:opacity-50 cursor-pointer"
                >
                  {creating ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Processing Razorpay...</span>
                    </>
                  ) : (
                    <>
                      <CreditCard className="w-4 h-4" />
                      <span>Pay ₹{currentPlanPrice.toLocaleString('en-IN')} & License Institute</span>
                    </>
                  )}
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={creating}
                  className="flex items-center gap-1.5 px-6 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-md transition disabled:opacity-50 cursor-pointer"
                >
                  {creating ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Provisioning...</span>
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="w-4 h-4" />
                      <span>Direct Provision (No Payment)</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </form>
        </div>
      </div>,
      document.body
    )}
  </>
  );
};
