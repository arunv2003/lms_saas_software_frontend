import React, { useEffect, useState } from 'react';
import {
  X,
  AlertCircle,
  CheckCircle2,
  Download,
  Upload,
  Search,
  Award,
  Save,
  Users,
  Check,
  Ban,
  BookOpen,
  FlaskConical,
  UserCheck,
  FileSpreadsheet,
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { api } from '../../services/api.js';

export interface ExamMarksDialogProps {
  isOpen: boolean;
  onClose: () => void;
  exam: {
    _id: string;
    title: string;
    totalMarks: number;
    passingMarks: number;
    hasPractical?: boolean;
    theoryMarks?: number;
    practicalMarks?: number;
    courseId?: { _id: string; title: string };
    batchId?: { _id: string; name: string };
    subjectId?: { _id: string; name: string; code: string };
    createdBy?: { _id: string; firstName: string; lastName: string; role: string };
  } | null;
  onSaved?: () => void;
}

interface StudentMarkRow {
  studentId: string;
  name: string;
  email: string;
  rollNumber: string;
  hasPractical: boolean;
  theoryMarks: number;
  practicalMarks: number;
  totalMarks: number;
  passingMarks: number;
  theoryScore: number | '' | null;
  practicalScore: number | '' | null;
  marksObtained: number | '' | null;
  percentage: number | null;
  passed: boolean | null;
  isAbsent: boolean;
  remarks: string;
  status: string;
  gradedBy?: {
    _id: string;
    name: string;
    email: string;
    role: string;
  } | null;
  gradedAt?: string | null;
}

export const ExamMarksDialog: React.FC<ExamMarksDialogProps> = ({
  isOpen,
  onClose,
  exam,
  onSaved,
}) => {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [students, setStudents] = useState<StudentMarkRow[]>([]);
  const [search, setSearch] = useState('');
  const [examDetails, setExamDetails] = useState<any>(null);

  useEffect(() => {
    if (isOpen && exam?._id) {
      loadMarks();
      setSuccessMsg(null);
      setError(null);
      setSearch('');
    }
  }, [isOpen, exam?._id]);

  const loadMarks = async () => {
    if (!exam?._id) return;
    try {
      setLoading(true);
      setError(null);
      const res = await api.get(`/institute/exams/${exam._id}/marks`);
      const data = res.data?.data;
      const list = data?.students || [];
      const ex = data?.exam || exam;
      setExamDetails(ex);

      const hasPractical = Boolean(ex.hasPractical);
      const totalMarks = ex.totalMarks || 100;
      const practicalMarks = hasPractical ? (ex.practicalMarks || 0) : 0;
      const theoryMarks = hasPractical ? (ex.theoryMarks || (totalMarks - practicalMarks)) : totalMarks;
      const passMarks = ex.passingMarks || 40;

      setStudents(
        list.map((s: any) => ({
          studentId: s.studentId,
          name: s.name,
          email: s.email,
          rollNumber: s.rollNumber || '-',
          hasPractical,
          theoryMarks,
          practicalMarks,
          totalMarks,
          passingMarks: passMarks,
          theoryScore: s.theoryScore !== null && s.theoryScore !== undefined ? s.theoryScore : (s.marksObtained ?? ''),
          practicalScore: s.practicalScore !== null && s.practicalScore !== undefined ? s.practicalScore : '',
          marksObtained: s.marksObtained !== null && s.marksObtained !== undefined ? s.marksObtained : '',
          percentage: s.percentage,
          passed: s.passed,
          isAbsent: Boolean(s.isAbsent),
          remarks: s.remarks || '',
          status: s.status,
          gradedBy: s.gradedBy,
          gradedAt: s.gradedAt,
        }))
      );
    } catch (err: any) {
      console.error('Error fetching exam marks:', err);
      setError(err.response?.data?.message || 'Failed to load student list for marks upload.');
    } finally {
      setLoading(false);
    }
  };

  const hasPractical = Boolean(examDetails?.hasPractical ?? exam?.hasPractical);
  const totalMaxMarks = examDetails?.totalMarks || exam?.totalMarks || 100;
  const practicalMaxMarks = hasPractical ? (examDetails?.practicalMarks ?? exam?.practicalMarks ?? 0) : 0;
  const theoryMaxMarks = hasPractical
    ? (examDetails?.theoryMarks ?? exam?.theoryMarks ?? (totalMaxMarks - practicalMaxMarks))
    : totalMaxMarks;
  const passingMarks = examDetails?.passingMarks || exam?.passingMarks || 40;

  // Handle single marks change (for non-practical exam)
  const handleSingleMarkChange = (studentId: string, val: string) => {
    setStudents((prev) =>
      prev.map((s) => {
        if (s.studentId !== studentId) return s;
        if (val === '') {
          return { ...s, theoryScore: '', marksObtained: '', percentage: null, passed: null };
        }
        const num = Math.min(Math.max(0, Number(val)), totalMaxMarks);
        return {
          ...s,
          marksObtained: num,
          theoryScore: num,
          isAbsent: false,
          percentage: Number(((num / totalMaxMarks) * 100).toFixed(1)),
          passed: num >= passingMarks,
        };
      })
    );
  };

  // Handle Theory change (for practical exams)
  const handleTheoryChange = (studentId: string, val: string) => {
    setStudents((prev) =>
      prev.map((s) => {
        if (s.studentId !== studentId) return s;
        const theoryVal = val === '' ? '' : Math.min(Math.max(0, Number(val)), theoryMaxMarks);
        const practicalVal = s.practicalScore === '' || s.practicalScore === null ? 0 : Number(s.practicalScore);

        if (val === '' && (s.practicalScore === '' || s.practicalScore === null)) {
          return { ...s, theoryScore: '', marksObtained: '', percentage: null, passed: null };
        }

        const totalObtained = (theoryVal === '' ? 0 : theoryVal) + practicalVal;
        return {
          ...s,
          theoryScore: theoryVal,
          marksObtained: totalObtained,
          isAbsent: false,
          percentage: Number(((totalObtained / totalMaxMarks) * 100).toFixed(1)),
          passed: totalObtained >= passingMarks,
        };
      })
    );
  };

  // Handle Practical change
  const handlePracticalChange = (studentId: string, val: string) => {
    setStudents((prev) =>
      prev.map((s) => {
        if (s.studentId !== studentId) return s;
        const practicalVal = val === '' ? '' : Math.min(Math.max(0, Number(val)), practicalMaxMarks);
        const theoryVal = s.theoryScore === '' || s.theoryScore === null ? 0 : Number(s.theoryScore);

        if (val === '' && (s.theoryScore === '' || s.theoryScore === null)) {
          return { ...s, practicalScore: '', marksObtained: '', percentage: null, passed: null };
        }

        const totalObtained = theoryVal + (practicalVal === '' ? 0 : practicalVal);
        return {
          ...s,
          practicalScore: practicalVal,
          marksObtained: totalObtained,
          isAbsent: false,
          percentage: Number(((totalObtained / totalMaxMarks) * 100).toFixed(1)),
          passed: totalObtained >= passingMarks,
        };
      })
    );
  };

  const handleAbsentToggle = (studentId: string) => {
    setStudents((prev) =>
      prev.map((s) => {
        if (s.studentId !== studentId) return s;
        const nextAbsent = !s.isAbsent;
        return {
          ...s,
          isAbsent: nextAbsent,
          theoryScore: nextAbsent ? 0 : '',
          practicalScore: nextAbsent ? 0 : '',
          marksObtained: nextAbsent ? 0 : '',
          percentage: nextAbsent ? 0 : null,
          passed: nextAbsent ? false : null,
        };
      })
    );
  };

  const handleRemarksChange = (studentId: string, remarks: string) => {
    setStudents((prev) =>
      prev.map((s) => (s.studentId === studentId ? { ...s, remarks } : s))
    );
  };

  const handleSaveMarks = async () => {
    if (!exam?._id) return;
    try {
      setSaving(true);
      setError(null);
      setSuccessMsg(null);

      const payload = students
        .filter((s) => s.marksObtained !== '' || s.isAbsent)
        .map((s) => ({
          studentId: s.studentId,
          theoryScore: s.isAbsent ? 0 : Number(s.theoryScore || 0),
          practicalScore: s.isAbsent ? 0 : Number(s.practicalScore || 0),
          marksObtained: s.isAbsent ? 0 : Number(s.marksObtained || 0),
          isAbsent: s.isAbsent,
          remarks: s.remarks,
        }));

      if (payload.length === 0) {
        setError('Please enter marks for at least one student before saving.');
        setSaving(false);
        return;
      }

      await api.post(`/institute/exams/${exam._id}/marks`, { marks: payload });
      setSuccessMsg(`Successfully saved marks for ${payload.length} student(s)!`);
      if (onSaved) onSaved();
      await loadMarks();
    } catch (err: any) {
      console.error('Error saving exam marks:', err);
      setError(err.response?.data?.message || 'Failed to save exam marks.');
    } finally {
      setSaving(false);
    }
  };

  // Excel Template (.xlsx) Download
  const handleDownloadExcel = () => {
    if (!exam) return;
    const subjectIdOrCode = exam.subjectId?.code || exam.subjectId?._id || 'SUB-101';
    const subjectName = exam.subjectId?.name || 'General';

    const headers = hasPractical
      ? [
          'Roll Number',
          'Student Name',
          'Email',
          'Subject ID / Code',
          'Subject Name',
          `Theory Marks (Max ${theoryMaxMarks})`,
          `Practical Marks (Max ${practicalMaxMarks})`,
          'Absent (YES/NO)',
          'Remarks',
        ]
      : [
          'Roll Number',
          'Student Name',
          'Email',
          'Subject ID / Code',
          'Subject Name',
          `Subject Marks (Max ${totalMaxMarks})`,
          'Absent (YES/NO)',
          'Remarks',
        ];

    const rows = students.map((s) => {
      if (hasPractical) {
        return [
          s.rollNumber || '',
          s.name || '',
          s.email || '',
          subjectIdOrCode,
          subjectName,
          s.isAbsent ? 0 : s.theoryScore !== '' && s.theoryScore !== null ? s.theoryScore : '',
          s.isAbsent ? 0 : s.practicalScore !== '' && s.practicalScore !== null ? s.practicalScore : '',
          s.isAbsent ? 'YES' : 'NO',
          s.remarks || '',
        ];
      }
      return [
        s.rollNumber || '',
        s.name || '',
        s.email || '',
        subjectIdOrCode,
        subjectName,
        s.isAbsent ? 0 : s.marksObtained !== '' && s.marksObtained !== null ? s.marksObtained : '',
        s.isAbsent ? 'YES' : 'NO',
        s.remarks || '',
      ];
    });

    const worksheet = XLSX.utils.aoa_to_sheet([headers, ...rows]);
    worksheet['!cols'] = [
      { wch: 18 }, // Roll Number
      { wch: 26 }, // Student Name
      { wch: 30 }, // Email
      { wch: 22 }, // Subject ID / Code
      { wch: 24 }, // Subject Name
      { wch: 28 }, // Theory / Marks
      { wch: 28 }, // Practical
      { wch: 18 }, // Absent
      { wch: 30 }, // Remarks
    ];

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Exam Marks');
    const safeTitle = (exam.title || 'Exam').replace(/[^a-zA-Z0-9_-]/g, '_');
    XLSX.writeFile(workbook, `Exam_Marks_Format_${safeTitle}.xlsx`);
  };

  // CSV Template Download
  const handleDownloadCSV = () => {
    if (!exam) return;
    const subjectIdOrCode = exam.subjectId?.code || exam.subjectId?._id || 'SUB-101';
    const subjectName = exam.subjectId?.name || 'General';

    const headers = hasPractical
      ? ['Roll Number', 'Student Name', 'Email', 'Subject ID / Code', 'Subject Name', `Theory Marks (Max ${theoryMaxMarks})`, `Practical Marks (Max ${practicalMaxMarks})`, 'Absent(YES/NO)', 'Remarks']
      : ['Roll Number', 'Student Name', 'Email', 'Subject ID / Code', 'Subject Name', `Marks Obtained (Max ${totalMaxMarks})`, 'Absent(YES/NO)', 'Remarks'];

    const rows = students.map((s) => {
      if (hasPractical) {
        return [
          `"${s.rollNumber}"`,
          `"${s.name}"`,
          `"${s.email}"`,
          `"${subjectIdOrCode}"`,
          `"${subjectName}"`,
          s.isAbsent ? '0' : s.theoryScore !== '' && s.theoryScore !== null ? s.theoryScore : '',
          s.isAbsent ? '0' : s.practicalScore !== '' && s.practicalScore !== null ? s.practicalScore : '',
          s.isAbsent ? 'YES' : 'NO',
          `"${s.remarks || ''}"`,
        ];
      }
      return [
        `"${s.rollNumber}"`,
        `"${s.name}"`,
        `"${s.email}"`,
        `"${subjectIdOrCode}"`,
        `"${subjectName}"`,
        s.isAbsent ? '0' : s.marksObtained !== '' ? s.marksObtained : '',
        s.isAbsent ? 'YES' : 'NO',
        `"${s.remarks || ''}"`,
      ];
    });

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Exam_Marks_${exam.title.replace(/\s+/g, '_')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Unified Excel (.xlsx, .xls) & CSV Import Parser
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const buffer = event.target?.result as ArrayBuffer;
        const workbook = XLSX.read(new Uint8Array(buffer), { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        if (!sheetName) {
          setError('No sheet found in uploaded Excel file.');
          return;
        }

        const rawRows: any[][] = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName], {
          header: 1,
          defval: '',
        });

        if (!rawRows || rawRows.length < 2) {
          setError('The uploaded Excel/CSV file is empty or missing data rows.');
          return;
        }

        const headerRow = rawRows[0].map((h) => String(h || '').trim().toLowerCase());

        // Dynamic column index discovery
        const findCol = (keywords: string[], fallbackIdx: number) => {
          const idx = headerRow.findIndex((h) => keywords.some((k) => h.includes(k)));
          return idx !== -1 ? idx : fallbackIdx;
        };

        const rollIdx = findCol(['roll'], 0);
        const nameIdx = findCol(['name', 'student'], 1);
        const emailIdx = findCol(['email', 'mail'], 2);
        const theoryIdx = hasPractical ? findCol(['theory'], 3) : -1;
        const practicalIdx = hasPractical ? findCol(['practical', 'lab'], 4) : -1;
        const marksIdx = !hasPractical
          ? findCol(['subject mark', 'subject number', 'subject', 'number', 'mark', 'score', 'obtained'], 3)
          : -1;
        const absentIdx = findCol(['absent'], hasPractical ? 5 : 4);
        const remarksIdx = findCol(['remark', 'note', 'comment'], hasPractical ? 6 : 5);

        const updated = [...students];
        let matchedCount = 0;
        const notFoundIdentifiers: string[] = [];

        for (let i = 1; i < rawRows.length; i++) {
          const row = rawRows[i];
          if (!row || row.every((c) => c === '' || c === null || c === undefined)) continue;

          const roll = String(row[rollIdx] || '').trim();
          const email = String(row[emailIdx] || '').trim().toLowerCase();
          const name = String(row[nameIdx] || '').trim().toLowerCase();

          // Match student by Roll Number, Email, or Name
          const idx = updated.findIndex((s) => {
            if (roll && s.rollNumber && s.rollNumber.toLowerCase() === roll.toLowerCase()) return true;
            if (email && s.email && s.email.toLowerCase() === email) return true;
            if (name && s.name && s.name.toLowerCase() === name) return true;
            return false;
          });

          if (idx === -1) {
            if (roll || email) {
              notFoundIdentifiers.push(roll || email);
            }
            continue;
          }

          matchedCount++;
          const absentVal = String(row[absentIdx] || '').trim().toUpperCase();
          const isAbsent = ['YES', 'Y', 'TRUE', '1', 'ABSENT', 'A'].includes(absentVal);
          const remarksVal = String(row[remarksIdx] || '').trim();

          if (hasPractical) {
            const rawTheory = row[theoryIdx];
            const rawPractical = row[practicalIdx];

            const parsedT =
              rawTheory !== '' && rawTheory !== null && !isNaN(Number(rawTheory))
                ? Math.min(Math.max(0, Number(rawTheory)), theoryMaxMarks)
                : '';
            const parsedP =
              rawPractical !== '' && rawPractical !== null && !isNaN(Number(rawPractical))
                ? Math.min(Math.max(0, Number(rawPractical)), practicalMaxMarks)
                : '';

            const tNum = isAbsent ? 0 : parsedT;
            const pNum = isAbsent ? 0 : parsedP;
            const hasAnyScore = tNum !== '' || pNum !== '';
            const totalObtained = isAbsent ? 0 : (tNum === '' ? 0 : Number(tNum)) + (pNum === '' ? 0 : Number(pNum));

            updated[idx] = {
              ...updated[idx],
              isAbsent,
              theoryScore: tNum,
              practicalScore: pNum,
              marksObtained: isAbsent ? 0 : hasAnyScore ? totalObtained : '',
              remarks: remarksVal || updated[idx].remarks,
              percentage:
                !isAbsent && hasAnyScore
                  ? Number(((totalObtained / totalMaxMarks) * 100).toFixed(1))
                  : isAbsent
                  ? 0
                  : null,
              passed:
                !isAbsent && hasAnyScore
                  ? totalObtained >= passingMarks
                  : isAbsent
                  ? false
                  : null,
            };
          } else {
            const rawMarks = row[marksIdx];
            const parsedM =
              rawMarks !== '' && rawMarks !== null && !isNaN(Number(rawMarks))
                ? Math.min(Math.max(0, Number(rawMarks)), totalMaxMarks)
                : '';

            const mNum = isAbsent ? 0 : parsedM;
            const hasScore = mNum !== '';

            updated[idx] = {
              ...updated[idx],
              isAbsent,
              marksObtained: mNum,
              theoryScore: mNum,
              remarks: remarksVal || updated[idx].remarks,
              percentage:
                !isAbsent && hasScore
                  ? Number(((Number(mNum) / totalMaxMarks) * 100).toFixed(1))
                  : isAbsent
                  ? 0
                  : null,
              passed:
                !isAbsent && hasScore
                  ? Number(mNum) >= passingMarks
                  : isAbsent
                  ? false
                  : null,
            };
          }
        }

        setStudents(updated);

        let msg = `Successfully imported marks for ${matchedCount} student(s) from Excel!`;
        if (notFoundIdentifiers.length > 0) {
          msg += ` (${notFoundIdentifiers.length} row(s) in Excel not matched: ${notFoundIdentifiers.slice(0, 3).join(', ')}${notFoundIdentifiers.length > 3 ? '...' : ''})`;
        }
        msg += ' Review below and click "Save All Marks" to finalize.';

        setSuccessMsg(msg);
        setError(null);
      } catch (err: any) {
        console.error('Error parsing spreadsheet:', err);
        setError('Failed to parse file. Please upload a valid .xlsx, .xls, or .csv file matching the format.');
      }
    };

    reader.readAsArrayBuffer(file);
    e.target.value = '';
  };

  if (!isOpen || !exam) return null;

  const filteredStudents = students.filter((s) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      s.name.toLowerCase().includes(q) ||
      s.email.toLowerCase().includes(q) ||
      s.rollNumber.toLowerCase().includes(q)
    );
  });

  const gradedCount = students.filter((s) => s.marksObtained !== '' || s.isAbsent).length;
  const passedCount = students.filter((s) => s.passed === true).length;
  const failedCount = students.filter((s) => s.passed === false || s.isAbsent).length;
  const avgPercentage =
    gradedCount > 0
      ? (
          students
            .filter((s) => s.percentage !== null && !s.isAbsent)
            .reduce((acc, s) => acc + (s.percentage || 0), 0) /
          Math.max(1, students.filter((s) => s.percentage !== null && !s.isAbsent).length)
        ).toFixed(1)
      : null;

  // Grader & Creator info
  const lastGrader = students.find((s) => s.gradedBy)?.gradedBy;
  const lastGradedAt = students.find((s) => s.gradedAt)?.gradedAt;
  const creatorInfo = examDetails?.createdBy || exam?.createdBy;
  const subjectInfo = examDetails?.subjectId || exam?.subjectId;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-5xl w-full my-auto shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-700 flex items-center justify-center shrink-0">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-lg font-bold text-slate-900 font-heading">
                  Subject Marks Entry & Excel Upload
                </h2>
                {subjectInfo && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 text-xs font-semibold bg-indigo-100 text-indigo-800 rounded-md border border-indigo-200">
                    <BookOpen className="w-3.5 h-3.5 text-indigo-600" />
                    {subjectInfo.name} ({subjectInfo.code})
                  </span>
                )}
                {hasPractical && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-bold bg-amber-100 text-amber-800 rounded-md">
                    <FlaskConical className="w-3 h-3 text-amber-600" />
                    Practical Included
                  </span>
                )}
                <span className="px-2 py-0.5 text-[10px] font-bold bg-slate-200 text-slate-800 rounded-md">
                  {totalMaxMarks} Max Marks (Pass: {passingMarks})
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-500 mt-1 flex-wrap">
                <span>Exam: <strong className="text-slate-800">{exam.title}</strong></span>
                {exam.courseId?.title && <span>• Course: <strong>{exam.courseId.title}</strong></span>}
                {exam.batchId?.name && <span>• Batch: <strong>{exam.batchId.name}</strong></span>}
                {hasPractical && (
                  <span className="text-indigo-600 font-medium">
                    (Theory: {theoryMaxMarks} + Practical: {practicalMaxMarks})
                  </span>
                )}
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Creator & Grader Attribution Banner */}
        <div className="px-5 py-2.5 bg-indigo-50/60 border-b border-indigo-100 flex items-center justify-between gap-3 text-xs flex-wrap">
          <div className="flex items-center gap-4 flex-wrap text-slate-700">
            {creatorInfo && (
              <span className="flex items-center gap-1.5">
                <span className="text-slate-500">Exam Created By:</span>
                <strong className="text-slate-900 font-semibold">{creatorInfo.firstName} {creatorInfo.lastName}</strong>
                <span className="px-1.5 py-0.2 rounded text-[10px] bg-slate-200 text-slate-700 uppercase font-bold">
                  {creatorInfo.role}
                </span>
              </span>
            )}
            {lastGrader ? (
              <span className="flex items-center gap-1.5 border-l border-indigo-200 pl-3 text-indigo-900">
                <UserCheck className="w-3.5 h-3.5 text-indigo-600" />
                <span className="text-slate-500">Marks Uploaded By:</span>
                <strong className="font-semibold text-indigo-950">{lastGrader.name}</strong>
                <span className="px-1.5 py-0.2 rounded text-[10px] bg-indigo-200 text-indigo-800 uppercase font-bold">
                  {lastGrader.role}
                </span>
                {lastGradedAt && (
                  <span className="text-slate-400 text-[11px]">
                    on {new Date(lastGradedAt).toLocaleDateString()}
                  </span>
                )}
              </span>
            ) : (
              <span className="border-l border-indigo-200 pl-3 text-slate-400 italic text-[11px]">
                Marks not yet uploaded
              </span>
            )}
          </div>

          {avgPercentage !== null && (
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] text-slate-500">Class Average:</span>
              <span className="px-2.5 py-0.5 rounded-lg font-bold text-xs bg-emerald-100 text-emerald-800 border border-emerald-200 shadow-2xs">
                Avg: {avgPercentage}%
              </span>
            </div>
          )}
        </div>

        {/* Stats & Quick Actions Toolbar */}
        <div className="p-4 border-b border-slate-100 bg-white flex flex-col sm:flex-row items-center justify-between gap-3">
          {/* Quick Stats */}
          <div className="flex items-center gap-2 text-xs flex-wrap">
            <span className="px-2.5 py-1 bg-slate-100 text-slate-700 rounded-lg font-medium">
              Total Students: <strong>{students.length}</strong>
            </span>
            <span className="px-2.5 py-1 bg-indigo-50 text-indigo-700 rounded-lg font-medium">
              Evaluated: <strong>{gradedCount}</strong>
            </span>
            <span className="px-2.5 py-1 bg-emerald-50 text-emerald-700 rounded-lg font-medium">
              Passed: <strong>{passedCount}</strong>
            </span>
            <span className="px-2.5 py-1 bg-rose-50 text-rose-700 rounded-lg font-medium">
              Failed/Absent: <strong>{failedCount}</strong>
            </span>
            {avgPercentage !== null && (
              <span className="px-2.5 py-1 bg-emerald-50 text-emerald-800 rounded-lg font-bold border border-emerald-200">
                Avg: {avgPercentage}%
              </span>
            )}
          </div>

          {/* Action buttons (Excel & CSV Download & Upload) */}
          <div className="flex items-center gap-2 w-full sm:w-auto justify-end flex-wrap">
            <button
              onClick={handleDownloadExcel}
              type="button"
              className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-xl text-xs font-semibold cursor-pointer transition shadow-xs"
              title="Download Excel format template (.xlsx) with student details"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
              <span>Excel Format</span>
            </button>
            <label className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-xl text-xs font-semibold cursor-pointer transition shadow-xs">
              <Upload className="w-3.5 h-3.5 text-indigo-600" />
              <span>Upload Excel / CSV</span>
              <input
                type="file"
                accept=".xlsx, .xls, .csv"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>
            <button
              onClick={handleDownloadCSV}
              type="button"
              className="flex items-center gap-1 px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl text-xs font-medium cursor-pointer transition"
              title="Download CSV spreadsheet template"
            >
              <Download className="w-3 h-3 text-slate-500" />
              <span>CSV</span>
            </button>
          </div>
        </div>

        {/* Search Bar */}
        <div className="px-4 py-2.5 bg-slate-50/50 border-b border-slate-100 flex items-center justify-between gap-3">
          <div className="relative w-full sm:w-72">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search student by name, roll no, email..."
              className="w-full pl-8 pr-3 py-1 text-xs bg-white rounded-lg border border-slate-200 focus:outline-hidden focus:border-indigo-500 text-slate-700"
            />
          </div>
          <span className="text-[11px] text-slate-400">
            Showing {filteredStudents.length} of {students.length} students
          </span>
        </div>

        {/* Notifications */}
        {error && (
          <div className="mx-4 mt-3 p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}
        {successMsg && (
          <div className="mx-4 mt-3 p-3 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs rounded-xl flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Student Marks Table */}
        <div className="flex-1 overflow-y-auto p-4">
          {loading ? (
            <div className="p-12 text-center text-slate-400 text-xs flex items-center justify-center gap-2">
              <div className="w-4 h-4 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
              <span>Loading student rosters & scores...</span>
            </div>
          ) : students.length === 0 ? (
            <div className="p-12 text-center flex flex-col items-center justify-center">
              <Users className="w-10 h-10 text-slate-300 mb-2" />
              <p className="font-semibold text-slate-700 text-xs">No students found</p>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Ensure students are enrolled in this exam&apos;s batch or course.
              </p>
            </div>
          ) : (
            <div className="border border-slate-200 rounded-2xl overflow-hidden">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-600">
                    <th className="py-2.5 px-3">Roll / ID</th>
                    <th className="py-2.5 px-3">Student Name</th>
                    {hasPractical ? (
                      <>
                        <th className="py-2.5 px-2 text-center w-28">
                          Theory (/{theoryMaxMarks})
                        </th>
                        <th className="py-2.5 px-2 text-center w-28">
                          Practical (/{practicalMaxMarks})
                        </th>
                        <th className="py-2.5 px-2 text-center w-24">
                          Total (/{totalMaxMarks})
                        </th>
                      </>
                    ) : (
                      <th className="py-2.5 px-3 text-center w-36">
                        Subject Marks (/{totalMaxMarks})
                      </th>
                    )}
                    <th className="py-2.5 px-3 text-center w-28">Result & % Score</th>
                    <th className="py-2.5 px-3 text-center w-20">Absent?</th>
                    <th className="py-2.5 px-3 text-center w-28">Uploaded By</th>
                    <th className="py-2.5 px-3">Remarks</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredStudents.map((s) => {
                    const isEvaluated = s.marksObtained !== '' && s.marksObtained !== null;
                    return (
                      <tr
                        key={s.studentId}
                        className={`hover:bg-slate-50/70 transition ${
                          s.isAbsent ? 'bg-slate-50/40 text-slate-400' : ''
                        }`}
                      >
                        {/* Roll */}
                        <td className="py-2.5 px-3 font-mono font-medium text-slate-600">
                          {s.rollNumber}
                        </td>

                        {/* Name & Email */}
                        <td className="py-2.5 px-3">
                          <p className="font-semibold text-slate-900">{s.name}</p>
                          <p className="text-[10px] text-slate-400">{s.email}</p>
                        </td>

                        {/* Practical + Theory or Single Marks */}
                        {hasPractical ? (
                          <>
                            {/* Theory input */}
                            <td className="py-2.5 px-2 text-center">
                              <input
                                type="number"
                                min="0"
                                max={theoryMaxMarks}
                                disabled={s.isAbsent}
                                value={s.isAbsent ? '0' : s.theoryScore !== null && s.theoryScore !== undefined ? s.theoryScore : ''}
                                onChange={(e) => handleTheoryChange(s.studentId, e.target.value)}
                                placeholder="0"
                                className={`w-20 text-center py-1 px-1.5 border rounded-lg text-xs font-bold transition focus:outline-hidden ${
                                  s.isAbsent
                                    ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
                                    : 'border-slate-200 bg-white text-slate-800 focus:border-indigo-500'
                                }`}
                              />
                            </td>

                            {/* Practical input */}
                            <td className="py-2.5 px-2 text-center">
                              <input
                                type="number"
                                min="0"
                                max={practicalMaxMarks}
                                disabled={s.isAbsent}
                                value={s.isAbsent ? '0' : s.practicalScore !== null && s.practicalScore !== undefined ? s.practicalScore : ''}
                                onChange={(e) => handlePracticalChange(s.studentId, e.target.value)}
                                placeholder="0"
                                className={`w-20 text-center py-1 px-1.5 border rounded-lg text-xs font-bold transition focus:outline-hidden ${
                                  s.isAbsent
                                    ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
                                    : 'border-amber-200 bg-amber-50/30 text-amber-900 focus:border-amber-500'
                                }`}
                              />
                            </td>

                            {/* Combined Total */}
                            <td className="py-2.5 px-2 text-center font-bold text-slate-900">
                              {s.isAbsent ? '0' : isEvaluated ? s.marksObtained : '-'}
                            </td>
                          </>
                        ) : (
                          /* Single Marks Input */
                          <td className="py-2.5 px-3 text-center">
                            <input
                              type="number"
                              min="0"
                              max={totalMaxMarks}
                              disabled={s.isAbsent}
                              value={s.isAbsent ? '0' : s.marksObtained !== null && s.marksObtained !== undefined ? s.marksObtained : ''}
                              onChange={(e) => handleSingleMarkChange(s.studentId, e.target.value)}
                              placeholder="0"
                              className={`w-24 text-center py-1 px-2 border rounded-xl text-xs font-bold transition focus:outline-hidden ${
                                s.isAbsent
                                  ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
                                  : isEvaluated
                                  ? s.passed
                                    ? 'border-emerald-300 bg-emerald-50/40 text-emerald-800 focus:border-emerald-500'
                                    : 'border-rose-300 bg-rose-50/40 text-rose-800 focus:border-rose-500'
                                  : 'border-slate-200 bg-white text-slate-800 focus:border-indigo-500'
                              }`}
                            />
                          </td>
                        )}

                        {/* Result Badge */}
                        <td className="py-2.5 px-3 text-center">
                          {s.isAbsent ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600 border border-slate-200">
                              <Ban className="w-2.5 h-2.5" /> Absent
                            </span>
                          ) : isEvaluated ? (
                            s.passed ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                <Check className="w-2.5 h-2.5" /> Pass ({s.percentage}%)
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                                Fail ({s.percentage}%)
                              </span>
                            )
                          ) : (
                            <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-medium bg-amber-50 text-amber-700 border border-amber-200">
                              Pending
                            </span>
                          )}
                        </td>

                        {/* Absent Checkbox */}
                        <td className="py-2.5 px-3 text-center">
                          <input
                            type="checkbox"
                            checked={s.isAbsent}
                            onChange={() => handleAbsentToggle(s.studentId)}
                            className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                            title="Mark student absent"
                          />
                        </td>

                        {/* Uploaded By */}
                        <td className="py-2.5 px-3 text-center">
                          {s.gradedBy ? (
                            <div className="text-[10px]" title={`Graded on: ${s.gradedAt ? new Date(s.gradedAt).toLocaleString() : 'N/A'}`}>
                              <span className="font-semibold text-slate-800 block truncate max-w-[100px] mx-auto">
                                {s.gradedBy.name}
                              </span>
                              <span className="text-[9px] text-slate-400 uppercase">
                                {s.gradedBy.role}
                              </span>
                            </div>
                          ) : (
                            <span className="text-[10px] text-slate-400">-</span>
                          )}
                        </td>

                        {/* Remarks */}
                        <td className="py-2.5 px-3">
                          <input
                            type="text"
                            value={s.remarks}
                            onChange={(e) => handleRemarksChange(s.studentId, e.target.value)}
                            placeholder="Optional note..."
                            className="w-full py-1 px-2.5 border border-slate-200 rounded-xl text-xs bg-white text-slate-700 focus:outline-hidden focus:border-indigo-500"
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Footer with Save Action */}
        <div className="p-4 border-t border-slate-100 bg-slate-50/50 flex items-center justify-between">
          <p className="text-xs text-slate-500">
            Recorded scores reflect on student scorecards & transcripts with your attribution.
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-slate-200 hover:bg-slate-100 text-slate-700 rounded-xl text-xs font-semibold cursor-pointer transition"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSaveMarks}
              disabled={saving || loading || students.length === 0}
              className="flex items-center gap-2 px-5 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl text-xs font-semibold shadow-sm shadow-indigo-600/30 cursor-pointer transition"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{saving ? 'Saving Scores...' : 'Save All Marks'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExamMarksDialog;