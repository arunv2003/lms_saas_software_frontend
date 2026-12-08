import React, { useEffect, useState } from 'react';
import * as XLSX from 'xlsx';
import { api } from '../../services/api.js';
import { ExamsHeader } from '../../components/exam/ExamsHeader.js';
import { ExamsTable, type ExamItem } from '../../views/exam/ExamsTable.js';
import { ExamDialog } from '../../dialogs/exam/ExamDialog.js';
import { ExamMarksDialog } from '../../dialogs/exam/ExamMarksDialog.js';
import { CheckCircle2, AlertCircle } from 'lucide-react';

export const ExamsPage: React.FC = () => {
  const [exams, setExams] = useState<ExamItem[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [batches, setBatches] = useState<any[]>([]);
  const [subjects, setSubjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [importing, setImporting] = useState(false);
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Filters & Search
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [courseFilter, setCourseFilter] = useState('');

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedExamForMarks, setSelectedExamForMarks] = useState<ExamItem | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    courseId: '',
    batchId: '',
    semester: '1',
    subjectId: '',
    scheduleAllSubjects: false,
    spreadConsecutiveDays: false,
    hasPractical: false,
    theoryMarks: 70,
    practicalMarks: 30,
    durationMinutes: 60,
    totalMarks: 100,
    passingMarks: 40,
    startDateTime: '',
    endDateTime: '',
    status: 'SCHEDULED',
  });
  const [formError, setFormError] = useState<string | null>(null);
  const [formSubmitting, setFormSubmitting] = useState(false);

  useEffect(() => {
    fetchExams();
    loadContextData();
  }, []);

  const fetchExams = async () => {
    try {
      setLoading(true);
      const res = await api.get('/institute/exams');
      setExams(res.data?.data?.exams || []);
    } catch (err) {
      console.error('Error fetching exams:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadContextData = async () => {
    try {
      const [cRes, bRes, sRes] = await Promise.all([
        api.get('/institute/courses'),
        api.get('/institute/batches'),
        api.get('/institute/subjects'),
      ]);
      setCourses(cRes.data?.data?.courses || []);
      setBatches(bRes.data?.data?.batches || []);
      setSubjects(sRes.data?.data?.subjects || []);
    } catch (err) {
      console.error('Error loading courses/batches/subjects for exams:', err);
    }
  };

  const handleCreateExam = async (e: React.FormEvent, customSubjects?: any[]) => {
    e.preventDefault();
    setFormError(null);
    setFormSubmitting(true);

    try {
      if (formData.scheduleAllSubjects && customSubjects && customSubjects.length > 0) {
        const baseTitle = formData.title.trim() || 'Semester Examination';
        const baseStartDate = new Date(formData.startDateTime);
        const baseEndDate = new Date(formData.endDateTime);

        const promises = customSubjects.map((subj, index) => {
          const start = new Date(baseStartDate);
          const end = new Date(baseEndDate);
          if (formData.spreadConsecutiveDays) {
            start.setDate(start.getDate() + index);
            end.setDate(end.getDate() + index);
          }

          const examTitle = `${baseTitle} - ${subj.name}`;
          return api.post('/institute/exams', {
            title: examTitle,
            courseId: formData.courseId || undefined,
            batchId: formData.batchId || undefined,
            subjectId: subj._id,
            hasPractical: formData.hasPractical,
            theoryMarks: formData.hasPractical ? Number(formData.theoryMarks) : Number(formData.totalMarks),
            practicalMarks: formData.hasPractical ? Number(formData.practicalMarks) : 0,
            durationMinutes: Number(formData.durationMinutes),
            totalMarks: Number(formData.totalMarks),
            passingMarks: Number(formData.passingMarks),
            startDateTime: start.toISOString(),
            endDateTime: end.toISOString(),
            status: formData.status,
          });
        });

        await Promise.all(promises);
        setNotification({
          type: 'success',
          message: `Successfully scheduled all ${customSubjects.length} subject exams for Semester ${formData.semester || 1}! 🎉`,
        });
      } else {
        await api.post('/institute/exams', {
          title: formData.title,
          courseId: formData.courseId || undefined,
          batchId: formData.batchId || undefined,
          subjectId: formData.subjectId || undefined,
          hasPractical: formData.hasPractical,
          theoryMarks: formData.hasPractical ? Number(formData.theoryMarks) : Number(formData.totalMarks),
          practicalMarks: formData.hasPractical ? Number(formData.practicalMarks) : 0,
          durationMinutes: Number(formData.durationMinutes),
          totalMarks: Number(formData.totalMarks),
          passingMarks: Number(formData.passingMarks),
          startDateTime: new Date(formData.startDateTime).toISOString(),
          endDateTime: new Date(formData.endDateTime).toISOString(),
          status: formData.status,
        });
        setNotification({
          type: 'success',
          message: 'Exam scheduled successfully!',
        });
      }

      setIsAddModalOpen(false);
      setFormData({
        title: '',
        courseId: '',
        batchId: '',
        semester: '1',
        subjectId: '',
        scheduleAllSubjects: false,
        spreadConsecutiveDays: false,
        hasPractical: false,
        theoryMarks: 70,
        practicalMarks: 30,
        durationMinutes: 60,
        totalMarks: 100,
        passingMarks: 40,
        startDateTime: '',
        endDateTime: '',
        status: 'SCHEDULED',
      });
      fetchExams();
    } catch (err: any) {
      setFormError(err.response?.data?.message || 'Failed to schedule exam.');
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleDeleteExam = async (id: string) => {
    if (!window.confirm('Are you sure you want to cancel this exam?')) return;
    try {
      await api.delete(`/institute/exams/${id}`);
      fetchExams();
    } catch (err) {
      console.error('Error deleting exam:', err);
    }
  };

  // Helper: parse date to ISO string
  const parseDateTime = (val: any, defaultOffsetHours = 24): string => {
    if (!val) {
      const d = new Date();
      d.setHours(d.getHours() + defaultOffsetHours);
      return d.toISOString();
    }
    if (val instanceof Date && !isNaN(val.getTime())) {
      return val.toISOString();
    }
    if (typeof val === 'number') {
      const date = new Date(Math.round((val - 25569) * 86400 * 1000));
      if (!isNaN(date.getTime())) return date.toISOString();
    }
    const parsed = new Date(String(val).trim());
    if (!isNaN(parsed.getTime())) {
      return parsed.toISOString();
    }
    const d = new Date();
    d.setHours(d.getHours() + defaultOffsetHours);
    return d.toISOString();
  };

  // Download Student Subject Marks Excel Format (.xlsx) with Student Details
  const handleDownloadStudentMarksTemplate = async (targetExam?: ExamItem) => {
    try {
      const exam = targetExam || (exams.length > 0 ? exams[0] : null);
      let enrolledStudents: any[] = [];

      if (exam?._id) {
        try {
          const res = await api.get(`/institute/exams/${exam._id}/marks`);
          enrolledStudents = res.data?.data?.students || [];
        } catch (e) {
          console.error('Error fetching enrolled students for marks template:', e);
        }
      }

      const targetSubject = exam?.subjectId || subjects.find((s) => s._id === exam?.subjectId) || subjects[0];
      const subjectIdOrCode = targetSubject?.code || targetSubject?._id || 'SUB-101';
      const subjectName = targetSubject?.name || exam?.courseId?.title || 'General';
      const examTitle = exam?.title || '1st Sessional Examination';

      const headers = [
        'Roll Number *',
        'Student Name *',
        'Email',
        'Subject ID / Code *',
        'Subject Name',
        'Exam Title',
        `Subject Marks Obtained (Max ${exam?.totalMarks || 100}) *`,
        'Total Marks',
        'Passing Marks',
        'Absent (YES/NO)',
        'Remarks',
      ];

      let rows: any[][] = [];

      if (enrolledStudents.length > 0) {
        // Pre-fill with actual enrolled students of the selected exam/batch
        rows = enrolledStudents.map((s) => [
          s.rollNumber || '',
          s.name || '',
          s.email || '',
          subjectIdOrCode,
          subjectName,
          examTitle,
          s.marksObtained !== null && s.marksObtained !== undefined ? s.marksObtained : '',
          exam?.totalMarks || 100,
          exam?.passingMarks || 40,
          s.isAbsent ? 'YES' : 'NO',
          s.remarks || '',
        ]);
      } else {
        // Sample rows showing clear format with student details
        const sampleTotalMarks = exam?.totalMarks || 100;
        const samplePassingMarks = exam?.passingMarks || 40;

        rows = [
          [
            'STD-101',
            'Rahul Sharma',
            'rahul.student@example.com',
            subjectIdOrCode,
            subjectName,
            examTitle,
            78,
            sampleTotalMarks,
            samplePassingMarks,
            'NO',
            'Good conceptual clarity',
          ],
          [
            'STD-102',
            'Priya Patel',
            'priya.student@example.com',
            subjectIdOrCode,
            subjectName,
            examTitle,
            85,
            sampleTotalMarks,
            samplePassingMarks,
            'NO',
            'Excellent performance',
          ],
          [
            'STD-103',
            'Amit Verma',
            'amit.student@example.com',
            subjectIdOrCode,
            subjectName,
            examTitle,
            0,
            sampleTotalMarks,
            samplePassingMarks,
            'YES',
            'Absent on medical grounds',
          ],
        ];
      }

      const worksheet = XLSX.utils.aoa_to_sheet([headers, ...rows]);
      worksheet['!cols'] = [
        { wch: 18 }, // Roll Number
        { wch: 25 }, // Student Name
        { wch: 28 }, // Email
        { wch: 22 }, // Subject ID / Code
        { wch: 24 }, // Subject Name
        { wch: 28 }, // Exam Title
        { wch: 32 }, // Subject Marks Obtained
        { wch: 14 }, // Total Marks
        { wch: 14 }, // Passing Marks
        { wch: 18 }, // Absent (YES/NO)
        { wch: 30 }, // Remarks
      ];

      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Student Marks');
      const safeTitle = (exam?.title || 'Template').replace(/[^a-zA-Z0-9_-]/g, '_');
      XLSX.writeFile(workbook, `Student_Marks_${safeTitle}.xlsx`);
    } catch (err: any) {
      console.error('Error generating student marks template:', err);
      setNotification({
        type: 'error',
        message: 'Failed to download student marks Excel template. Please try again.',
      });
    }
  };

  // Upload Student Subject Marks via Excel / CSV
  const handleUploadStudentMarks = async (file: File, specificExam?: ExamItem) => {
    if (!file) return;

    try {
      setImporting(true);
      setNotification(null);

      const buffer = await file.arrayBuffer();
      const workbook = XLSX.read(new Uint8Array(buffer), { type: 'array' });
      const sheetName = workbook.SheetNames[0];
      if (!sheetName) {
        setNotification({ type: 'error', message: 'No sheet found in uploaded Excel file.' });
        setImporting(false);
        return;
      }

      const rawRows: any[][] = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName], {
        header: 1,
        defval: '',
      });

      if (!rawRows || rawRows.length < 2) {
        setNotification({ type: 'error', message: 'Excel file is empty or missing student marks rows.' });
        setImporting(false);
        return;
      }

      const headerRow = rawRows[0].map((h) => String(h || '').trim().toLowerCase());

      const findCol = (keywords: string[], fallbackIdx: number) => {
        const idx = headerRow.findIndex((h) => keywords.some((k) => h.includes(k)));
        return idx !== -1 ? idx : fallbackIdx;
      };

      const rollIdx = findCol(['roll', 'reg', 'admission', 'std id', 'enrollment'], 0);
      const nameIdx = findCol(['student', 'name'], 1);
      const emailIdx = findCol(['email', 'mail'], 2);
      const subjectIdIdx = findCol(['subject id', 'subject code', 'sub id', 'sub code'], 3);
      const subjectNameIdx = findCol(['subject name', 'subject'], 4);
      const examTitleIdx = findCol(['exam title', 'exam', 'title'], 5);
      const marksIdx = findCol(['obtained', 'marks', 'score', 'theory', 'number'], 6);
      const totalMarksIdx = findCol(['total mark', 'max mark'], 7);
      const absentIdx = findCol(['absent', 'att'], 9);
      const remarksIdx = findCol(['remark', 'note', 'comment', 'feedback'], 10);

      // Determine target exam:
      // 1. Direct exam from table row
      // 2. Or matched by Subject Code / ID
      // 3. Or matched by Subject Name
      // 4. Or matched by Exam Title
      // 5. Or first available exam in state
      let targetExam = specificExam;
      if (!targetExam) {
        const fileSubjectId = String(rawRows[1]?.[subjectIdIdx] || '').trim().toLowerCase();
        const fileSubjectName = String(rawRows[1]?.[subjectNameIdx] || '').trim().toLowerCase();
        const fileExamTitle = String(rawRows[1]?.[examTitleIdx] || '').trim().toLowerCase();

        // 1. Match by Subject Code / ID
        if (fileSubjectId) {
          targetExam = exams.find((e) => {
            const code = String(e.subjectId?.code || '').toLowerCase();
            const id = String(e.subjectId?._id || '').toLowerCase();
            return (code && (code === fileSubjectId || fileSubjectId.includes(code))) || (id && id === fileSubjectId);
          });
        }

        // 2. Match by Subject Name
        if (!targetExam && fileSubjectName) {
          targetExam = exams.find((e) => {
            const sName = String(e.subjectId?.name || '').toLowerCase();
            return sName && (sName.includes(fileSubjectName) || fileSubjectName.includes(sName));
          });
        }

        // 3. Match by Exam Title
        if (!targetExam && fileExamTitle) {
          targetExam = exams.find(
            (e) =>
              e.title.toLowerCase().includes(fileExamTitle) ||
              fileExamTitle.includes(e.title.toLowerCase())
          );
        }

        if (!targetExam && exams.length > 0) {
          targetExam = exams[0];
        }
      }

      if (!targetExam) {
        setNotification({
          type: 'error',
          message: 'Please schedule an exam first before uploading student marks.',
        });
        setImporting(false);
        return;
      }

      // Fetch student enrollments for this exam from backend
      const marksRes = await api.get(`/institute/exams/${targetExam._id}/marks`);
      const enrolledStudents: any[] = marksRes.data?.data?.students || [];

      if (enrolledStudents.length === 0) {
        setNotification({
          type: 'error',
          message: `No enrolled students found in batch for "${targetExam.title}".`,
        });
        setImporting(false);
        return;
      }

      const totalExamMarks = targetExam.totalMarks || 100;
      const marksPayload: any[] = [];
      let matchedCount = 0;

      // Match rows to enrolled students
      for (const student of enrolledStudents) {
        const sRoll = String(student.rollNumber || '').trim().toLowerCase();
        const sEmail = String(student.email || '').trim().toLowerCase();
        const sName = String(student.name || '').trim().toLowerCase();

        // Search in uploaded Excel rows
        let matchedRow: any[] | null = null;
        for (let i = 1; i < rawRows.length; i++) {
          const row = rawRows[i];
          if (!row || row.every((c) => c === '' || c === null || c === undefined)) continue;

          const rowRoll = String(row[rollIdx] || '').trim().toLowerCase();
          const rowEmail = String(row[emailIdx] || '').trim().toLowerCase();
          const rowName = String(row[nameIdx] || '').trim().toLowerCase();

          if (
            (sRoll && rowRoll && (sRoll === rowRoll || rowRoll.includes(sRoll) || sRoll.includes(rowRoll))) ||
            (sEmail && rowEmail && sEmail === rowEmail) ||
            (sName && rowName && (sName === rowName || rowName.includes(sName) || sName.includes(rowName)))
          ) {
            matchedRow = row;
            break;
          }
        }

        if (matchedRow) {
          matchedCount++;
          const absentVal = String(matchedRow[absentIdx] || '').trim().toUpperCase();
          const isAbsent = ['YES', 'Y', 'TRUE', '1', 'A'].includes(absentVal);

          const rawScore = matchedRow[marksIdx];
          const numScore = isAbsent ? 0 : Number(rawScore !== '' && rawScore !== null && !isNaN(Number(rawScore)) ? rawScore : 0);
          const score = Math.max(0, Math.min(numScore, totalExamMarks));
          const remarks = String(matchedRow[remarksIdx] || '').trim();

          marksPayload.push({
            studentId: student.studentId,
            theoryScore: score,
            practicalScore: 0,
            marksObtained: score,
            isAbsent,
            remarks: remarks || (isAbsent ? 'Absent' : `Score: ${score}/${totalExamMarks}`),
          });
        }
      }

      if (marksPayload.length === 0) {
        setNotification({
          type: 'error',
          message: `Could not match any students from Excel. Please verify that Roll Numbers or Names in the Excel sheet match the students of "${targetExam.title}".`,
        });
        setImporting(false);
        return;
      }

      // Submit marks to backend
      await api.post(`/institute/exams/${targetExam._id}/marks`, { marks: marksPayload });
      await fetchExams();

      const passCount = marksPayload.filter(
        (m) => !m.isAbsent && m.marksObtained >= targetExam.passingMarks
      ).length;
      const avgPercentage = (
        (marksPayload.reduce((sum, m) => sum + (m.marksObtained || 0), 0) /
          (marksPayload.length * totalExamMarks)) *
        100
      ).toFixed(1);

      setNotification({
        type: 'success',
        message: `Successfully uploaded subject marks for ${marksPayload.length} student(s) in "${targetExam.title}"! (Pass: ${passCount}, Class Avg: ${avgPercentage}%). Results & creator updated.`,
      });
    } catch (err: any) {
      console.error('Error uploading student marks:', err);
      setNotification({
        type: 'error',
        message: err.response?.data?.message || 'Failed to upload marks from Excel. Please use the downloaded template.',
      });
    } finally {
      setImporting(false);
    }
  };

  const handleHeaderFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleUploadStudentMarks(file);
      e.target.value = '';
    }
  };

  // Filtered exams by Status, Course & Search Query
  const filteredExams = exams.filter((exam) => {
    if (statusFilter !== 'ALL' && exam.status !== statusFilter) {
      return false;
    }
    if (courseFilter && exam.courseId?._id !== courseFilter) {
      return false;
    }
    if (search.trim()) {
      const q = search.toLowerCase().trim();
      const matchTitle = exam.title.toLowerCase().includes(q);
      const matchCourse = exam.courseId?.title?.toLowerCase().includes(q);
      const matchBatch = exam.batchId?.name?.toLowerCase().includes(q);
      if (!matchTitle && !matchCourse && !matchBatch) return false;
    }
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Alert Notification for Excel Import */}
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

      {/* Unified Card Container (Matching StudentsPage exactly) */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        {/* 1. Header & Controls Component */}
        <ExamsHeader
          search={search}
          onSearchChange={setSearch}
          statusFilter={statusFilter}
          onStatusFilterChange={setStatusFilter}
          courseFilter={courseFilter}
          onCourseFilterChange={setCourseFilter}
          courses={courses}
          totalExams={filteredExams.length}
          onOpenCreateModal={() => setIsAddModalOpen(true)}
          onDownloadExcelTemplate={() => handleDownloadStudentMarksTemplate()}
          onUploadExcel={handleHeaderFileUpload}
          importing={importing}
        />

        {/* 2. Table View */}
        <ExamsTable
          exams={filteredExams}
          loading={loading}
          onDeleteExam={handleDeleteExam}
          onOpenCreateModal={() => setIsAddModalOpen(true)}
          onOpenMarksModal={(exam) => setSelectedExamForMarks(exam)}
          onDownloadMarksExcel={(exam) => handleDownloadStudentMarksTemplate(exam)}
          onUploadMarksExcel={(exam, file) => handleUploadStudentMarks(file, exam)}
        />
      </div>

      {/* 3. Modal Dialog */}
      <ExamDialog
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        courses={courses}
        batches={batches}
        subjects={subjects}
        formData={formData}
        onFormDataChange={setFormData}
        onSubmit={handleCreateExam}
        submitting={formSubmitting}
        error={formError}
      />

      {/* 4. Marks & Results Upload Dialog */}
      <ExamMarksDialog
        isOpen={!!selectedExamForMarks}
        onClose={() => setSelectedExamForMarks(null)}
        exam={selectedExamForMarks}
        onSaved={fetchExams}
      />
    </div>
  );
};

export default ExamsPage;
