import React, { useEffect, useState } from 'react';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import { api } from '../../services/api.js';
import {
  AttendanceHeader,
  type StudentOption,
  type StaffOption,
} from '../../components/attendance/AttendanceHeader.js';
import { AttendanceTable, type StudentAttendanceRecord } from '../../views/attendance/AttendanceTable.js';
import { EnrollStudentsDialog } from '../../dialogs/attendance/EnrollStudentsDialog.js';
import { BatchDialog, type BatchFormData } from '../../dialogs/batch/BatchDialog.js';
import { StudentAttendanceReportDialog } from '../../dialogs/attendance/StudentAttendanceReportDialog.js';
import { StaffAttendanceReportDialog } from '../../dialogs/attendance/StaffAttendanceReportDialog.js';

interface Batch {
  _id: string;
  name: string;
  code: string;
  courseId?: any;
  academicYear?: string;
}

interface CourseOption {
  _id: string;
  title: string;
}

const initialBatchFormData: BatchFormData = {
  name: '',
  code: '',
  courseId: '',
  semester: 1,
  academicYear: '',
  section: 'A',
  startDate: new Date().toISOString().split('T')[0],
  endDate: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  maxStudents: 60,
};

export const AttendancePage: React.FC = () => {
  // Mode: Student vs Staff Attendance
  const [attendanceType, setAttendanceType] = useState<'STUDENT' | 'STAFF'>('STUDENT');

  // Shared date state
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);

  // Student Filter States
  const [batches, setBatches] = useState<Batch[]>([]);
  const [courses, setCourses] = useState<CourseOption[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState<string>('');
  const [selectedSession, setSelectedSession] = useState<string>('');
  const [selectedBatchId, setSelectedBatchId] = useState<string>('');
  const [selectedStudentId, setSelectedStudentId] = useState<string>('');

  // Staff Filter States
  const [allStaff, setAllStaff] = useState<StaffOption[]>([]);
  const [selectedStaffId, setSelectedStaffId] = useState<string>('');
  const [selectedSubject, setSelectedSubject] = useState<string>('');

  // Search & General Table State
  const [records, setRecords] = useState<StudentAttendanceRecord[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Date range for reports/history
  const [fromDate, setFromDate] = useState<string>(
    new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  );
  const [toDate, setToDate] = useState<string>(new Date().toISOString().split('T')[0]);

  // Modal states
  const [isEnrollModalOpen, setIsEnrollModalOpen] = useState(false);
  const [isCreateBatchModalOpen, setIsCreateBatchModalOpen] = useState(false);
  const [batchFormData, setBatchFormData] = useState<BatchFormData>(initialBatchFormData);
  const [batchSubmitting, setBatchSubmitting] = useState(false);
  const [batchError, setBatchError] = useState<string | null>(null);

  // Student & Staff Attendance Report Modals
  const [selectedStudentForReport, setSelectedStudentForReport] = useState<any | null>(null);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [selectedStaffForReport, setSelectedStaffForReport] = useState<any | null>(null);
  const [isStaffReportModalOpen, setIsStaffReportModalOpen] = useState(false);

  useEffect(() => {
    fetchBatches();
    fetchCourses();
    fetchStaffList();
  }, []);

  const fetchCourses = async () => {
    try {
      const res = await api.get('/institute/courses');
      const list = res.data?.data?.courses || [];
      setCourses(list.map((c: any) => ({ _id: c._id, title: c.title })));
    } catch (err) {
      console.error('Error fetching courses:', err);
    }
  };

  const fetchBatches = async () => {
    try {
      const res = await api.get('/institute/batches');
      const list = res.data?.data?.batches || [];
      setBatches(list);
      if (list.length > 0) {
        setSelectedBatchId((prev) => (prev && list.some((b: any) => b._id === prev) ? prev : list[0]._id));
      }
    } catch (err) {
      console.error('Error fetching batches:', err);
    }
  };

  const fetchStaffList = async () => {
    try {
      const res = await api.get('/institute/members', { params: { role: 'TEACHER', limit: 100 } });
      const members = res.data?.data?.members || [];
      const formatted: StaffOption[] = members.map((m: any) => ({
        _id: m._id,
        name: `${m.firstName || ''} ${m.lastName || ''}`.trim() || 'Staff Member',
        staffIdCode: (typeof m.teacherId === 'object' && m.teacherId?.teacherId) || m.profile?.teacherId || '',
        subject: (typeof m.teacherId === 'object' && m.teacherId?.subject) || m.profile?.subject || '',
      }));
      setAllStaff(formatted);
    } catch (err) {
      console.error('Error fetching staff list:', err);
    }
  };

  // Filter batches based on Course and Session
  const filteredBatches = batches.filter((b) => {
    const matchCourse =
      !selectedCourseId ||
      (typeof b.courseId === 'object' ? b.courseId?._id === selectedCourseId : b.courseId === selectedCourseId);
    const matchSession = !selectedSession || b.academicYear === selectedSession;
    return matchCourse && matchSession;
  });

  // Extract unique sessions from batches
  const availableSessions = Array.from(
    new Set(batches.map((b) => b.academicYear).filter(Boolean))
  ) as string[];

  // Extract unique subjects from staff
  const availableSubjects = Array.from(
    new Set(allStaff.map((s) => s.subject).filter(Boolean))
  ) as string[];

  // Keep selectedBatchId valid when filters change
  useEffect(() => {
    if (attendanceType === 'STUDENT') {
      if (filteredBatches.length > 0) {
        if (!filteredBatches.some((b) => b._id === selectedBatchId)) {
          setSelectedBatchId(filteredBatches[0]._id);
        }
      } else {
        setSelectedBatchId('');
      }
    }
  }, [selectedCourseId, selectedSession, batches, attendanceType]);

  // Load attendance when relevant filters change
  useEffect(() => {
    if (attendanceType === 'STUDENT') {
      if (selectedBatchId) {
        loadBatchAttendance();
      } else {
        setRecords([]);
      }
    } else {
      loadStaffAttendance();
    }
  }, [attendanceType, selectedBatchId, selectedDate]);

  // 1. Load Student Attendance for selected Batch & Date
  const loadBatchAttendance = async () => {
    if (!selectedBatchId) return;
    try {
      setLoading(true);
      setMessage(null);

      const [enrollRes, attRes] = await Promise.all([
        api.get('/institute/enrollments', { params: { batchId: selectedBatchId } }),
        api.get('/institute/attendance', { params: { batchId: selectedBatchId, date: selectedDate } }),
      ]);

      const enrollments = enrollRes.data?.data?.enrollments || [];
      const existingRecord = attRes.data?.data?.attendance;

      const merged: StudentAttendanceRecord[] = enrollments.map((e: any) => {
        const student = e.studentId;
        const studentDoc = student?.studentId;
        const studentIdCode =
          (typeof studentDoc === 'object' && studentDoc?.studentId) ||
          (typeof studentDoc === 'string' && studentDoc) ||
          '';
        const rollNumber = (typeof studentDoc === 'object' && studentDoc?.rollNumber) || '';

        const recorded = existingRecord?.records?.find(
          (r: any) => r.studentId?._id?.toString() === student?._id?.toString()
        );

        return {
          studentId: student?._id,
          name: `${student?.firstName || ''} ${student?.lastName || ''}`.trim() || 'Unknown Student',
          email: student?.email || '',
          studentIdCode,
          rollNumber,
          status: recorded?.status || 'ABSENT',
          remarks: recorded?.remarks || '',
        };
      });

      setRecords(merged);
    } catch (err) {
      console.error('Error loading student attendance:', err);
    } finally {
      setLoading(false);
    }
  };

  // 2. Load Staff Attendance for selected Date
  const loadStaffAttendance = async () => {
    try {
      setLoading(true);
      setMessage(null);

      const res = await api.get('/institute/attendance/staff', {
        params: { date: selectedDate },
      });
      const data = res.data?.data?.records || [];

      const staffRecords: StudentAttendanceRecord[] = data.map((d: any) => ({
        studentId: d.staffUserId,
        name: d.name,
        email: d.email,
        studentIdCode: d.staffIdCode,
        subject: d.subject,
        status: d.status || 'ABSENT',
        remarks: d.remarks || '',
      }));

      setRecords(staffRecords);
    } catch (err) {
      console.error('Error loading staff attendance:', err);
    } finally {
      setLoading(false);
    }
  };

  // Instant teacher/staff override with auto-save to backend
  const handleStatusChange = async (
    memberId: string,
    status: 'PRESENT' | 'ABSENT' | 'LATE' | 'EXCUSED'
  ) => {
    const updatedRecords = records.map((r) =>
      r.studentId === memberId
        ? {
            ...r,
            status,
            remarks:
              r.remarks ||
              (attendanceType === 'STAFF' ? 'Admin manual override' : 'Instructor manual update'),
          }
        : r
    );
    setRecords(updatedRecords);

    try {
      if (attendanceType === 'STAFF') {
        await api.post('/institute/attendance/staff', {
          date: selectedDate,
          records: updatedRecords.map((r) => ({
            staffUserId: r.studentId,
            status: r.status,
            remarks: r.remarks,
          })),
        });
        setMessage({ type: 'success', text: 'Staff attendance updated successfully.' });
      } else {
        await api.post('/institute/attendance', {
          batchId: selectedBatchId,
          date: selectedDate,
          records: updatedRecords.map((r) => ({
            studentId: r.studentId,
            status: r.status,
            remarks: r.remarks,
          })),
        });
        setMessage({ type: 'success', text: 'Student attendance updated successfully.' });
      }
      setTimeout(() => setMessage(null), 3000);
    } catch (err: any) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Failed to update attendance.' });
    }
  };

  const handleCreateBatch = async (e: React.FormEvent) => {
    e.preventDefault();
    setBatchError(null);
    setBatchSubmitting(true);

    try {
      const res = await api.post('/institute/batches', {
        name: batchFormData.name,
        code: batchFormData.code.toUpperCase(),
        courseId: batchFormData.courseId || undefined,
        semester: Number(batchFormData.semester) || 1,
        academicYear: batchFormData.academicYear || undefined,
        section: batchFormData.section || undefined,
        startDate: new Date(batchFormData.startDate).toISOString(),
        endDate: new Date(batchFormData.endDate).toISOString(),
        maxStudents: Number(batchFormData.maxStudents),
      });

      const newBatch = res.data?.data?.batch;
      setIsCreateBatchModalOpen(false);
      setBatchFormData(initialBatchFormData);
      await fetchBatches();
      if (newBatch?._id) {
        setSelectedBatchId(newBatch._id);
      }
    } catch (err: any) {
      setBatchError(err.response?.data?.message || 'Failed to create batch.');
    } finally {
      setBatchSubmitting(false);
    }
  };

  // Student options for the dropdown
  const studentsOptions: StudentOption[] = records.map((r) => ({
    _id: r.studentId,
    name: r.name,
    studentIdCode: r.studentIdCode,
    rollNumber: r.rollNumber,
  }));

  // Filtering records: text search + dropdown selection
  const filteredRecords = records.filter((r) => {
    // 1. Text Search
    if (search.trim()) {
      const q = search.toLowerCase().trim();
      const matchText =
        r.name.toLowerCase().includes(q) ||
        r.email.toLowerCase().includes(q) ||
        (r.studentIdCode && r.studentIdCode.toLowerCase().includes(q)) ||
        (r.rollNumber && r.rollNumber.toLowerCase().includes(q)) ||
        (r.subject && r.subject.toLowerCase().includes(q));
      if (!matchText) return false;
    }

    // 2. Specific Dropdown Selection
    if (attendanceType === 'STUDENT') {
      if (selectedStudentId && r.studentId !== selectedStudentId) {
        return false;
      }
    } else {
      if (selectedStaffId && r.studentId !== selectedStaffId) {
        return false;
      }
      if (selectedSubject && r.subject !== selectedSubject) {
        return false;
      }
    }

    return true;
  });

  const handleOpenReport = (record: StudentAttendanceRecord) => {
    if (attendanceType === 'STAFF') {
      setSelectedStaffForReport({
        staffUserId: record.studentId,
        name: record.name,
        email: record.email,
        staffIdCode: record.studentIdCode,
        subject: record.subject,
      });
      setIsStaffReportModalOpen(true);
    } else {
      setSelectedStudentForReport({
        studentId: record.studentId,
        name: record.name,
        email: record.email,
        studentIdCode: record.studentIdCode,
        rollNumber: record.rollNumber,
      });
      setIsReportModalOpen(true);
    }
  };

  const handleRefresh = () => {
    if (attendanceType === 'STUDENT') {
      loadBatchAttendance();
    } else {
      loadStaffAttendance();
    }
  };

  const activeBatch = batches.find((b) => b._id === selectedBatchId) || null;
  const presentCount = records.filter((r) => r.status === 'PRESENT').length;
  const absentCount = records.filter((r) => r.status === 'ABSENT').length;

  return (
    <div className="space-y-6">
      {/* Alert Notification */}
      {message && (
        <div
          className={`p-4 rounded-2xl flex items-center gap-3 text-xs font-semibold ${
            message.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
              : 'bg-red-50 text-red-800 border border-red-200'
          }`}
        >
          {message.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{message.text}</span>
        </div>
      )}

      {/* Unified Card Container */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        {/* 1. Header with Student/Staff Toggle, Live Stats, and Dynamic Dropdowns */}
        <AttendanceHeader
          attendanceType={attendanceType}
          onAttendanceTypeChange={(type) => {
            setAttendanceType(type);
            setSearch('');
            setSelectedStudentId('');
            setSelectedStaffId('');
            setSelectedSubject('');
          }}
          courses={courses}
          selectedCourseId={selectedCourseId}
          onCourseChange={setSelectedCourseId}
          sessions={availableSessions}
          selectedSession={selectedSession}
          onSessionChange={setSelectedSession}
          batches={filteredBatches}
          selectedBatchId={selectedBatchId}
          onBatchChange={setSelectedBatchId}
          selectedDate={selectedDate}
          onDateChange={setSelectedDate}
          totalCount={records.length}
          presentCount={presentCount}
          absentCount={absentCount}
          onRefresh={handleRefresh}
          refreshing={loading}
          search={search}
          onSearchChange={setSearch}
          // Student options
          studentsList={studentsOptions}
          selectedStudentId={selectedStudentId}
          onStudentSelectChange={setSelectedStudentId}
          // Staff options
          staffList={allStaff}
          selectedStaffId={selectedStaffId}
          onStaffSelectChange={setSelectedStaffId}
          subjectsList={availableSubjects}
          selectedSubject={selectedSubject}
          onSubjectChange={setSelectedSubject}
        />

        {/* 2. Ledger Data Table showing Student / Staff IDs, Status & History button */}
        <AttendanceTable
          records={filteredRecords}
          loading={loading}
          attendanceType={attendanceType}
          onStatusChange={handleStatusChange}
          onOpenEnrollModal={() => setIsEnrollModalOpen(true)}
          onViewHistory={handleOpenReport}
        />
      </div>

      {/* 3. Detailed Student Attendance Report & History Modal */}
      <StudentAttendanceReportDialog
        isOpen={isReportModalOpen}
        onClose={() => {
          setIsReportModalOpen(false);
          setSelectedStudentForReport(null);
        }}
        student={selectedStudentForReport}
        courseId={selectedCourseId}
        batchId={selectedBatchId}
        session={selectedSession}
        defaultFromDate={fromDate}
        defaultToDate={toDate}
      />

      {/* 4. Detailed Staff Attendance Report & History Modal */}
      <StaffAttendanceReportDialog
        isOpen={isStaffReportModalOpen}
        onClose={() => {
          setIsStaffReportModalOpen(false);
          setSelectedStaffForReport(null);
        }}
        staff={selectedStaffForReport}
        defaultFromDate={fromDate}
        defaultToDate={toDate}
      />

      {/* 5. Enroll Students Dialog */}
      <EnrollStudentsDialog
        isOpen={isEnrollModalOpen}
        onClose={() => setIsEnrollModalOpen(false)}
        batch={activeBatch}
        alreadyEnrolledIds={records.map((r) => r.studentId)}
        onSuccess={() => {
          loadBatchAttendance();
          setMessage({ type: 'success', text: 'Students enrolled into batch successfully!' });
          setTimeout(() => setMessage(null), 3000);
        }}
      />

      {/* 6. Quick Create Batch Dialog */}
      <BatchDialog
        isOpen={isCreateBatchModalOpen}
        onClose={() => setIsCreateBatchModalOpen(false)}
        formData={batchFormData}
        onFormDataChange={setBatchFormData}
        onSubmit={handleCreateBatch}
        submitting={batchSubmitting}
        error={batchError}
      />
    </div>
  );
};

export default AttendancePage;
