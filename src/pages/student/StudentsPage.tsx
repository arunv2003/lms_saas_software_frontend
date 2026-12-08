import React, { useEffect, useState } from 'react';
import * as XLSX from 'xlsx';
import { api } from '../../services/api.js';
import { useAppSelector } from '../../store/index.js';
import { StudentsHeader } from '../../components/student/StudentsHeader.js';
import { StudentsTable, type StudentItem } from '../../views/student/StudentsTable.js';
import {
  StudentDialog,
  type StudentFormData,
  SCHOOL_11_12_STREAMS,
} from '../../dialogs/student/StudentDialog.js';
import { CheckCircle2, AlertCircle } from 'lucide-react';

export const getInitialStudentFormData = (isCollege: boolean): StudentFormData => ({
  firstName: '',
  lastName: '',
  email: '',
  password: '',
  phone: '',
  gender: '',
  dateOfBirth: '',
  address: '',
  avatarUrl: '',
  academyTrack: isCollege ? 'COLLEGE' : 'SCHOOL',
  admissionClass: isCollege ? 'B.Tech (Graduation)' : 'Class 12th',
  degreeProgram: isCollege ? 'BTECH' : '',
  academicStream: isCollege ? 'Computer Science Engineering (CSE)' : SCHOOL_11_12_STREAMS[0],
  academicYear: '2026-2027',
  rollNumber: '',
  education10thMarks: '',
  education10thDocUrl: '',
  education12thMarks: '',
  education12thDocUrl: '',
  noDuesDocUrl: '',
  transferCertificateDocUrl: '',
  aadhaarNumber: '',
  aadhaarDocUrl: '',
  panNumber: '',
  panDocUrl: '',
  parentName: '',
  parentRelation: 'Father',
  parentPhone: '',
  parentEmail: '',
  parentAadhaarNumber: '',
  parentAadhaarDocUrl: '',
  parentPanNumber: '',
  parentPanDocUrl: '',
  bankName: '',
  accountHolderName: '',
  accountNumber: '',
  ifscCode: '',
});

export const StudentsPage: React.FC = () => {
  const tenant = useAppSelector((state) => state.auth.tenant);
  const isCollege =
    tenant?.academicClassification === 'COLLEGE' ||
    tenant?.instituteType === 'COLLEGE' ||
    tenant?.instituteType === 'UNIVERSITY';

  const [students, setStudents] = useState<StudentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalStudents, setTotalStudents] = useState<number | undefined>(undefined);

  // Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<StudentItem | null>(null);
  const [createFormData, setCreateFormData] = useState<StudentFormData>(() =>
    getInitialStudentFormData(isCollege)
  );
  const [formError, setFormError] = useState<string | null>(null);
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [importing, setImporting] = useState(false);
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  useEffect(() => {
    if (!editingStudent) {
      setCreateFormData(getInitialStudentFormData(isCollege));
    }
  }, [isCollege, editingStudent]);

  useEffect(() => {
    fetchStudents();
  }, [search, statusFilter, page]);

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const res = await api.get('/institute/students', {
        params: { search, status: statusFilter, page, limit: 10 },
      });
      setStudents(res.data.data.members);
      setTotalPages(res.data.data.pagination.totalPages);
      setTotalStudents(res.data.data.pagination.total);
    } catch (err: any) {
      console.error('Error fetching students:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenCreateModal = () => {
    setEditingStudent(null);
    setCreateFormData(getInitialStudentFormData(isCollege));
    setFormError(null);
    setIsAddModalOpen(true);
  };

  const handleOpenEditModal = (student: StudentItem) => {
    setEditingStudent(student);
    setFormError(null);
    const p = student.profile || {};
    const sDoc = typeof student.studentId === 'object' && student.studentId ? student.studentId : {};

    const getVal = (key: string, fallback = '') => {
      return p[key] ?? sDoc[key] ?? fallback;
    };

    let dob = '';
    const rawDob = p.dateOfBirth || (student as any).dateOfBirth;
    if (rawDob) {
      try {
        dob = new Date(rawDob).toISOString().split('T')[0];
      } catch {
        dob = String(rawDob);
      }
    }

    setCreateFormData({
      firstName: student.firstName || '',
      lastName: student.lastName || '',
      email: student.email || '',
      password: '', // Blank when editing to keep existing password unless provided
      phone: student.phone || '',
      gender: (p.gender || (student as any).gender || '') as any,
      dateOfBirth: dob,
      address: p.address || (student as any).address || '',
      avatarUrl: student.avatarUrl || '',
      academyTrack: (getVal('academyTrack') || (isCollege ? 'COLLEGE' : 'SCHOOL')) as any,
      admissionClass: getVal('admissionClass', isCollege ? 'B.Tech (Graduation)' : 'Class 12th'),
      degreeProgram: (getVal('degreeProgram', isCollege ? 'BTECH' : '')) as any,
      academicStream: getVal(
        'academicStream',
        isCollege ? 'Computer Science Engineering (CSE)' : SCHOOL_11_12_STREAMS[0]
      ),
      academicYear: getVal('academicYear', '2026-2027'),
      rollNumber: getVal('rollNumber') || (typeof student.studentId === 'string' ? student.studentId : ''),
      education10thMarks: getVal('education10thMarks') || getVal('education10th'),
      education10thDocUrl: getVal('education10thDocUrl'),
      education12thMarks: getVal('education12thMarks') || getVal('education12th'),
      education12thDocUrl: getVal('education12thDocUrl'),
      noDuesDocUrl: getVal('noDuesDocUrl'),
      transferCertificateDocUrl: getVal('transferCertificateDocUrl'),
      aadhaarNumber: getVal('aadhaarNumber'),
      aadhaarDocUrl: getVal('aadhaarDocUrl'),
      panNumber: getVal('panNumber'),
      panDocUrl: getVal('panDocUrl'),
      parentName: getVal('parentName'),
      parentRelation: (getVal('parentRelation') || 'Father') as any,
      parentPhone: getVal('parentPhone'),
      parentEmail: getVal('parentEmail'),
      parentAadhaarNumber: getVal('parentAadhaarNumber'),
      parentAadhaarDocUrl: getVal('parentAadhaarDocUrl'),
      parentPanNumber: getVal('parentPanNumber'),
      parentPanDocUrl: getVal('parentPanDocUrl'),
      bankName: getVal('bankName'),
      accountHolderName: getVal('accountHolderName'),
      accountNumber: getVal('accountNumber'),
      ifscCode: getVal('ifscCode'),
    });
    setIsAddModalOpen(true);
  };

  const handleExportCSV = async () => {
    try {
      const response = await api.get('/institute/students/export-csv', {
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'students-roster.csv');
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      console.error('Error exporting CSV:', err);
    }
  };

  // Download Student Admission Excel Format (.xlsx)
  const handleDownloadExcelTemplate = () => {
    const headers = [
      'First Name *',
      'Last Name',
      'Email *',
      'Phone *',
      'Roll Number',
      'Admission Class / Degree',
      'Academic Stream',
      'Gender (MALE / FEMALE)',
      'Parent Name',
      'Parent Phone',
      'Address',
    ];

    const sampleRows = isCollege
      ? [
          [
            'Aman',
            'Verma',
            'aman.verma@college.edu',
            '9876543210',
            'CS202601',
            'B.Tech (Graduation)',
            'Computer Science Engineering (CSE)',
            'MALE',
            'Rajesh Verma',
            '9876543211',
            'Sector 14, Noida, UP',
          ],
          [
            'Priya',
            'Sharma',
            'priya.sharma@college.edu',
            '9876543212',
            'CS202602',
            'B.Tech (Graduation)',
            'Electronics & Communication (ECE)',
            'FEMALE',
            'Sunil Sharma',
            '9876543213',
            'Vasant Kunj, New Delhi',
          ],
        ]
      : [
          [
            'Rahul',
            'Kumar',
            'rahul.kumar@school.edu',
            '9876543210',
            '101',
            'Class 10th',
            'General',
            'MALE',
            'Mukesh Kumar',
            '9876543211',
            'Civil Lines, Kanpur, UP',
          ],
          [
            'Ananya',
            'Singh',
            'ananya.singh@school.edu',
            '9876543212',
            '102',
            'Class 11th',
            'Science (PCM)',
            'FEMALE',
            'Devendra Singh',
            '9876543213',
            'Indira Nagar, Lucknow, UP',
          ],
        ];

    const worksheet = XLSX.utils.aoa_to_sheet([headers, ...sampleRows]);
    worksheet['!cols'] = [
      { wch: 18 }, // First Name
      { wch: 18 }, // Last Name
      { wch: 28 }, // Email
      { wch: 16 }, // Phone
      { wch: 16 }, // Roll Number
      { wch: 26 }, // Admission Class
      { wch: 32 }, // Academic Stream
      { wch: 24 }, // Gender
      { wch: 20 }, // Parent Name
      { wch: 16 }, // Parent Phone
      { wch: 30 }, // Address
    ];

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Students Format');
    XLSX.writeFile(
      workbook,
      isCollege ? 'College_Student_Admissions_Format.xlsx' : 'School_Student_Admissions_Format.xlsx'
    );
  };

  // Bulk Upload Students via Excel / CSV
  const handleUploadExcel = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        setImporting(true);
        setNotification(null);

        const buffer = event.target?.result as ArrayBuffer;
        const workbook = XLSX.read(new Uint8Array(buffer), { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        if (!sheetName) {
          setNotification({ type: 'error', message: 'No sheet found in uploaded Excel file.' });
          setImporting(false);
          return;
        }

        const rows: any[][] = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName], {
          header: 1,
          defval: '',
        });

        if (!rows || rows.length < 2) {
          setNotification({ type: 'error', message: 'The uploaded file is empty or missing student records.' });
          setImporting(false);
          return;
        }

        const headerRow = rows[0].map((h) => String(h || '').trim().toLowerCase());

        const findCol = (keywords: string[], fallbackIdx: number) => {
          const idx = headerRow.findIndex((h) => keywords.some((k) => h.includes(k)));
          return idx !== -1 ? idx : fallbackIdx;
        };

        const fNameIdx = findCol(['first', 'fname'], 0);
        const lNameIdx = findCol(['last', 'lname', 'surname'], 1);
        const emailIdx = findCol(['email', 'mail'], 2);
        const phoneIdx = findCol(['phone', 'mobile', 'contact'], 3);
        const rollIdx = findCol(['roll', 'registration', 'scholar'], 4);
        const classIdx = findCol(['class', 'grade', 'program', 'degree', 'standard'], 5);
        const streamIdx = findCol(['stream', 'branch', 'section'], 6);
        const genderIdx = findCol(['gender', 'sex'], 7);
        const parentNameIdx = findCol(['parent name', 'father', 'guardian'], 8);
        const parentPhoneIdx = findCol(['parent phone', 'father phone', 'guardian phone'], 9);
        const addressIdx = findCol(['address', 'city', 'location'], 10);

        let registeredCount = 0;
        let failedCount = 0;
        const failedDetails: string[] = [];

        for (let i = 1; i < rows.length; i++) {
          const row = rows[i];
          if (!row || row.every((c) => c === '' || c === null || c === undefined)) continue;

          const firstName = String(row[fNameIdx] || '').trim();
          const email = String(row[emailIdx] || '').trim().toLowerCase();
          const phone = String(row[phoneIdx] || '').trim();

          if (!firstName || (!email && !phone)) {
            continue; // Skip invalid or blank row
          }

          const rawGender = String(row[genderIdx] || '').trim().toUpperCase();
          const gender = rawGender.includes('FEMALE') || rawGender === 'F'
            ? 'FEMALE'
            : rawGender.includes('MALE') || rawGender === 'M'
            ? 'MALE'
            : undefined;

          const studentPayload: any = {
            role: 'STUDENT',
            firstName,
            lastName: String(row[lNameIdx] || '').trim(),
            email: email || `${firstName.toLowerCase()}.${Date.now().toString().slice(-4)}@placeholder.lms`,
            phone,
            password: 'Password@123', // Default temporary password
            gender,
            rollNumber: String(row[rollIdx] || '').trim() || undefined,
            admissionClass: String(row[classIdx] || '').trim() || (isCollege ? 'B.Tech (Graduation)' : 'Class 10th'),
            academicStream: String(row[streamIdx] || '').trim() || (isCollege ? 'Computer Science Engineering (CSE)' : SCHOOL_11_12_STREAMS[0]),
            parentName: String(row[parentNameIdx] || '').trim() || undefined,
            parentPhone: String(row[parentPhoneIdx] || '').trim() || undefined,
            address: String(row[addressIdx] || '').trim() || undefined,
            academyTrack: isCollege ? 'COLLEGE' : 'SCHOOL',
          };

          try {
            await api.post('/auth/register-user', studentPayload);
            registeredCount++;
          } catch (err: any) {
            failedCount++;
            failedDetails.push(firstName);
          }
        }

        await fetchStudents();

        if (registeredCount > 0) {
          setNotification({
            type: 'success',
            message: `Successfully enrolled ${registeredCount} student(s) from Excel file! Default password set to 'Password@123'.${
              failedCount > 0 ? ` (${failedCount} row(s) failed: ${failedDetails.slice(0, 3).join(', ')})` : ''
            }`,
          });
        } else {
          setNotification({
            type: 'error',
            message: `Could not register any student. Please check that First Name and Email/Phone are valid.`,
          });
        }
      } catch (err: any) {
        console.error('Error importing students from spreadsheet:', err);
        setNotification({
          type: 'error',
          message: 'Failed to process Excel file. Please use the downloaded template.',
        });
      } finally {
        setImporting(false);
      }
    };
    reader.readAsArrayBuffer(file);
    e.target.value = '';
  };

  const handleSaveStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSubmitting(true);

    try {
      if (editingStudent) {
        const payload: any = {
          firstName: createFormData.firstName.trim(),
          lastName: createFormData.lastName.trim(),
          email: createFormData.email.trim(),
          phone: createFormData.phone?.trim() || '',
          avatarUrl: createFormData.avatarUrl || '',
          gender: createFormData.gender || undefined,
          dateOfBirth: createFormData.dateOfBirth || undefined,
          address: createFormData.address?.trim() || '',
          rollNumber: createFormData.rollNumber?.trim() || undefined,
          admissionClass: createFormData.admissionClass || undefined,
          degreeProgram: createFormData.degreeProgram || undefined,
          academicStream: createFormData.academicStream || undefined,
          academicYear: createFormData.academicYear || undefined,
          education10thMarks: createFormData.education10thMarks || undefined,
          education10thDocUrl: createFormData.education10thDocUrl || undefined,
          education12thMarks: createFormData.education12thMarks || undefined,
          education12thDocUrl: createFormData.education12thDocUrl || undefined,
          noDuesDocUrl: createFormData.noDuesDocUrl || undefined,
          transferCertificateDocUrl: createFormData.transferCertificateDocUrl || undefined,
          aadhaarNumber: createFormData.aadhaarNumber || undefined,
          aadhaarDocUrl: createFormData.aadhaarDocUrl || undefined,
          panNumber: createFormData.panNumber || undefined,
          panDocUrl: createFormData.panDocUrl || undefined,
          parentName: createFormData.parentName?.trim() || undefined,
          parentRelation: createFormData.parentRelation || undefined,
          parentPhone: createFormData.parentPhone?.trim() || undefined,
          parentEmail: createFormData.parentEmail?.trim() || undefined,
          parentAadhaarNumber: createFormData.parentAadhaarNumber || undefined,
          parentAadhaarDocUrl: createFormData.parentAadhaarDocUrl || undefined,
          parentPanNumber: createFormData.parentPanNumber || undefined,
          parentPanDocUrl: createFormData.parentPanDocUrl || undefined,
          bankName: createFormData.bankName || undefined,
          accountHolderName: createFormData.accountHolderName || undefined,
          accountNumber: createFormData.accountNumber || undefined,
          ifscCode: createFormData.ifscCode || undefined,
        };

        if (createFormData.password?.trim()) {
          payload.password = createFormData.password.trim();
        }

        await api.put(`/institute/members/${editingStudent._id}`, payload);
      } else {
        await api.post('/auth/register-user', {
          ...createFormData,
          role: 'STUDENT',
        });
      }

      setIsAddModalOpen(false);
      setEditingStudent(null);
      setCreateFormData(getInitialStudentFormData(isCollege));
      fetchStudents();
    } catch (err: any) {
      setFormError(
        err.response?.data?.message ||
          `Failed to ${editingStudent ? 'update' : 'create'} student account.`
      );
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleDeleteStudent = async (id: string) => {
    if (!window.confirm('Are you sure you want to remove this student account?')) return;
    try {
      await api.delete(`/institute/members/${id}`);
      fetchStudents();
    } catch (err) {
      console.error('Error deleting student:', err);
    }
  };

  return (
    <div className="space-y-6">
      {/* Alert Notification for Excel Import / Bulk Actions */}
      {notification && (
        <div
          className={`p-4 rounded-2xl border flex items-center justify-between gap-3 text-xs sm:text-sm font-medium shadow-xs ${
            notification.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          <div className="flex items-center gap-2.5">
            {notification.type === 'success' ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
            )}
            <span>{notification.message}</span>
          </div>
          <button
            onClick={() => setNotification(null)}
            className="text-slate-400 hover:text-slate-700 font-bold px-2 py-0.5 cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {/* Unified Card Container */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        {/* 1. Header Component */}
        <StudentsHeader
          search={search}
          onSearchChange={(val) => {
            setSearch(val);
            setPage(1);
          }}
          statusFilter={statusFilter}
          onStatusFilterChange={(val) => {
            setStatusFilter(val);
            setPage(1);
          }}
          onExportCSV={handleExportCSV}
          onOpenCreateModal={handleOpenCreateModal}
          onDownloadExcelTemplate={handleDownloadExcelTemplate}
          onUploadExcel={handleUploadExcel}
          importing={importing}
          totalStudents={totalStudents}
        />

        {/* 2. Students Data Table */}
        <StudentsTable
          students={students}
          loading={loading}
          onDeleteStudent={handleDeleteStudent}
          onEditStudent={handleOpenEditModal}
          page={page}
          totalPages={totalPages}
          onPageChange={setPage}
        />
      </div>

      {/* 3. Register / Edit Student Dialog */}
      <StudentDialog
        isOpen={isAddModalOpen}
        onClose={() => {
          setIsAddModalOpen(false);
          setEditingStudent(null);
          setCreateFormData(getInitialStudentFormData(isCollege));
        }}
        formData={createFormData}
        onFormDataChange={setCreateFormData}
        onSubmit={handleSaveStudent}
        submitting={formSubmitting}
        error={formError}
        isEdit={Boolean(editingStudent)}
      />
    </div>
  );
};

export default StudentsPage;
