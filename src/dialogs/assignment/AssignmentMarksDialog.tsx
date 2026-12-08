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
  FileText,
  FileSpreadsheet,
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { api } from '../../services/api.js';

export interface AssignmentMarksDialogProps {
  isOpen: boolean;
  onClose: () => void;
  assignment: {
    _id: string;
    title: string;
    maxScore: number;
    dueDate: string;
    courseId?: { _id: string; title: string };
    batchId?: { _id: string; name: string };
  } | null;
  onSaved?: () => void;
}

interface StudentAssignmentRow {
  studentId: string;
  name: string;
  email: string;
  rollNumber: string;
  marksAwarded: number | '' | null;
  maxScore: number;
  feedback: string;
  status: string;
  submittedAt: string | null;
  submissionText: string;
  fileUrls: string[];
}

export const AssignmentMarksDialog: React.FC<AssignmentMarksDialogProps> = ({
  isOpen,
  onClose,
  assignment,
  onSaved,
}) => {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [students, setStudents] = useState<StudentAssignmentRow[]>([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (isOpen && assignment?._id) {
      loadMarks();
      setSuccessMsg(null);
      setError(null);
      setSearch('');
    }
  }, [isOpen, assignment?._id]);

  const loadMarks = async () => {
    if (!assignment?._id) return;
    try {
      setLoading(true);
      setError(null);
      const res = await api.get(`/institute/assignments/${assignment._id}/marks`);
      const list = res.data?.data?.students || [];
      setStudents(
        list.map((s: any) => ({
          studentId: s.studentId,
          name: s.name,
          email: s.email,
          rollNumber: s.rollNumber || '-',
          marksAwarded: s.marksAwarded !== null && s.marksAwarded !== undefined ? s.marksAwarded : '',
          maxScore: s.maxScore || assignment.maxScore,
          feedback: s.feedback || '',
          status: s.status || 'PENDING',
          submittedAt: s.submittedAt,
          submissionText: s.submissionText || '',
          fileUrls: s.fileUrls || [],
        }))
      );
    } catch (err: any) {
      console.error('Error fetching assignment marks:', err);
      setError(err.response?.data?.message || 'Failed to load students for assignment marks.');
    } finally {
      setLoading(false);
    }
  };

  const handleMarkChange = (studentId: string, val: string) => {
    setStudents((prev) =>
      prev.map((s) => {
        if (s.studentId !== studentId) return s;
        if (val === '') {
          return { ...s, marksAwarded: '', status: 'PENDING' };
        }
        const num = Math.min(Math.max(0, Number(val)), assignment?.maxScore || 100);
        return {
          ...s,
          marksAwarded: num,
          status: 'GRADED',
        };
      })
    );
  };

  const handleFeedbackChange = (studentId: string, feedback: string) => {
    setStudents((prev) =>
      prev.map((s) => (s.studentId === studentId ? { ...s, feedback } : s))
    );
  };

  const handleSaveMarks = async () => {
    if (!assignment?._id) return;
    try {
      setSaving(true);
      setError(null);
      setSuccessMsg(null);

      const payload = students
        .filter((s) => s.marksAwarded !== '')
        .map((s) => ({
          studentId: s.studentId,
          marksAwarded: Number(s.marksAwarded || 0),
          feedback: s.feedback,
          status: 'GRADED',
        }));

      if (payload.length === 0) {
        setError('Please enter marks for at least one student before saving.');
        setSaving(false);
        return;
      }

      await api.post(`/institute/assignments/${assignment._id}/marks`, { marks: payload });
      setSuccessMsg(`Successfully saved assignment marks for ${payload.length} student(s)!`);
      if (onSaved) onSaved();
      await loadMarks();
    } catch (err: any) {
      console.error('Error saving assignment marks:', err);
      setError(err.response?.data?.message || 'Failed to save assignment marks.');
    } finally {
      setSaving(false);
    }
  };

  // Excel Format (.xlsx) Download
  const handleDownloadExcel = () => {
    if (!assignment) return;
    const headers = [
      'Roll Number',
      'Student Name',
      'Email',
      `Marks Awarded (Max ${assignment.maxScore})`,
      'Feedback / Comments',
    ];
    const rows = students.map((s) => [
      s.rollNumber || '',
      s.name || '',
      s.email || '',
      s.marksAwarded !== '' && s.marksAwarded !== null ? s.marksAwarded : '',
      s.feedback || '',
    ]);

    const worksheet = XLSX.utils.aoa_to_sheet([headers, ...rows]);
    worksheet['!cols'] = [
      { wch: 18 }, // Roll Number
      { wch: 26 }, // Student Name
      { wch: 30 }, // Email
      { wch: 28 }, // Marks Awarded
      { wch: 35 }, // Feedback
    ];

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Assignment Marks');
    const safeTitle = (assignment.title || 'Assignment').replace(/[^a-zA-Z0-9_-]/g, '_');
    XLSX.writeFile(workbook, `Assignment_Marks_Format_${safeTitle}.xlsx`);
  };

  // CSV Template Download
  const handleDownloadCSV = () => {
    if (!assignment) return;
    const headers = ['Roll Number', 'Student Name', 'Email', 'Marks Awarded', 'Feedback'];
    const rows = students.map((s) => [
      `"${s.rollNumber}"`,
      `"${s.name}"`,
      `"${s.email}"`,
      s.marksAwarded !== '' ? s.marksAwarded : '',
      `"${s.feedback || ''}"`,
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Assignment_Marks_${assignment.title.replace(/\s+/g, '_')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Unified Excel (.xlsx, .xls) & CSV Import Parser
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !assignment) return;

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

        const findCol = (keywords: string[], fallbackIdx: number) => {
          const idx = headerRow.findIndex((h) => keywords.some((k) => h.includes(k)));
          return idx !== -1 ? idx : fallbackIdx;
        };

        const rollIdx = findCol(['roll'], 0);
        const nameIdx = findCol(['name', 'student'], 1);
        const emailIdx = findCol(['email', 'mail'], 2);
        const marksIdx = findCol(['mark', 'score', 'awarded'], 3);
        const feedbackIdx = findCol(['feedback', 'comment', 'remark', 'note'], 4);

        const updated = [...students];
        let matchedCount = 0;
        const notFound: string[] = [];

        for (let i = 1; i < rawRows.length; i++) {
          const row = rawRows[i];
          if (!row || row.every((c) => c === '' || c === null || c === undefined)) continue;

          const roll = String(row[rollIdx] || '').trim();
          const email = String(row[emailIdx] || '').trim().toLowerCase();
          const name = String(row[nameIdx] || '').trim().toLowerCase();

          const idx = updated.findIndex((s) => {
            if (roll && s.rollNumber && s.rollNumber.toLowerCase() === roll.toLowerCase()) return true;
            if (email && s.email && s.email.toLowerCase() === email) return true;
            if (name && s.name && s.name.toLowerCase() === name) return true;
            return false;
          });

          if (idx === -1) {
            if (roll || email) notFound.push(roll || email);
            continue;
          }

          matchedCount++;
          const marksVal = row[marksIdx];
          const feedbackVal = String(row[feedbackIdx] || '').trim();

          const parsed =
            marksVal !== '' && marksVal !== null && !isNaN(Number(marksVal))
              ? Math.min(Math.max(0, Number(marksVal)), assignment.maxScore)
              : '';

          updated[idx] = {
            ...updated[idx],
            marksAwarded: parsed,
            feedback: feedbackVal || updated[idx].feedback,
            status: parsed !== '' ? 'GRADED' : updated[idx].status,
          };
        }

        setStudents(updated);
        let msg = `Imported data for ${matchedCount} student(s) from Excel!`;
        if (notFound.length > 0) {
          msg += ` (${notFound.length} row(s) not matched: ${notFound.slice(0, 3).join(', ')})`;
        }
        msg += ' Click "Save All Marks" to finalize.';

        setSuccessMsg(msg);
        setError(null);
      } catch (err) {
        console.error('Failed to parse spreadsheet:', err);
        setError('Failed to parse Excel file. Please ensure the file format is valid.');
      }
    };
    reader.readAsArrayBuffer(file);
    e.target.value = '';
  };

  if (!isOpen || !assignment) return null;

  const filteredStudents = students.filter((s) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      s.name.toLowerCase().includes(q) ||
      s.email.toLowerCase().includes(q) ||
      s.rollNumber.toLowerCase().includes(q)
    );
  });

  const gradedCount = students.filter((s) => s.marksAwarded !== '').length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-4xl w-full my-auto shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-700 flex items-center justify-center shrink-0">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-slate-900 font-heading">
                  Assignment Marks & Grading Upload
                </h2>
                <span className="px-2 py-0.5 text-[10px] font-bold bg-indigo-100 text-indigo-700 rounded-md">
                  {assignment.maxScore} Max Marks
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                <strong className="text-slate-800">{assignment.title}</strong>
                {assignment.courseId?.title && ` • ${assignment.courseId.title}`}
                {assignment.batchId?.name && ` (${assignment.batchId.name})`}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Stats & Quick Actions Toolbar */}
        <div className="p-4 border-b border-slate-100 bg-white flex flex-col sm:flex-row items-center justify-between gap-3">
          {/* Quick Stats */}
          <div className="flex items-center gap-2 text-xs">
            <span className="px-2.5 py-1 bg-slate-100 text-slate-700 rounded-lg font-medium">
              Total Students: <strong>{students.length}</strong>
            </span>
            <span className="px-2.5 py-1 bg-emerald-50 text-emerald-700 rounded-lg font-medium">
              Graded: <strong>{gradedCount}</strong>
            </span>
            <span className="px-2.5 py-1 bg-amber-50 text-amber-700 rounded-lg font-medium">
              Pending: <strong>{students.length - gradedCount}</strong>
            </span>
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
              <span>Loading student rosters & assignment submissions...</span>
            </div>
          ) : students.length === 0 ? (
            <div className="p-12 text-center flex flex-col items-center justify-center">
              <Users className="w-10 h-10 text-slate-300 mb-2" />
              <p className="font-semibold text-slate-700 text-xs">No students found</p>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Ensure students are enrolled in this assignment&apos;s batch or course.
              </p>
            </div>
          ) : (
            <div className="border border-slate-200 rounded-2xl overflow-hidden">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-600">
                    <th className="py-2.5 px-3">Roll / ID</th>
                    <th className="py-2.5 px-3">Student Name</th>
                    <th className="py-2.5 px-3 text-center w-36">
                      Marks Awarded (/{assignment.maxScore})
                    </th>
                    <th className="py-2.5 px-3 text-center w-28">Status</th>
                    <th className="py-2.5 px-3">Teacher / Admin Feedback</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredStudents.map((s) => {
                    const isGraded = s.marksAwarded !== '';
                    return (
                      <tr key={s.studentId} className="hover:bg-slate-50/70 transition">
                        {/* Roll */}
                        <td className="py-2.5 px-3 font-mono font-medium text-slate-600">
                          {s.rollNumber}
                        </td>

                        {/* Name & Email */}
                        <td className="py-2.5 px-3">
                          <p className="font-semibold text-slate-900">{s.name}</p>
                          <p className="text-[10px] text-slate-400">{s.email}</p>
                        </td>

                        {/* Marks Input */}
                        <td className="py-2.5 px-3 text-center">
                          <input
                            type="number"
                            min="0"
                            max={assignment.maxScore}
                            value={s.marksAwarded !== null && s.marksAwarded !== undefined ? s.marksAwarded : ''}
                            onChange={(e) => handleMarkChange(s.studentId, e.target.value)}
                            placeholder="0"
                            className={`w-24 text-center py-1 px-2 border rounded-xl text-xs font-bold transition focus:outline-hidden ${
                              isGraded
                                ? 'border-emerald-300 bg-emerald-50/40 text-emerald-800 focus:border-emerald-500'
                                : 'border-slate-200 bg-white text-slate-800 focus:border-indigo-500'
                            }`}
                          />
                        </td>

                        {/* Status Badge */}
                        <td className="py-2.5 px-3 text-center">
                          {isGraded ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                              <Check className="w-2.5 h-2.5" /> Graded ({s.marksAwarded}/{assignment.maxScore})
                            </span>
                          ) : (
                            <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-medium bg-amber-50 text-amber-700 border border-amber-200">
                              Pending
                            </span>
                          )}
                        </td>

                        {/* Feedback */}
                        <td className="py-2.5 px-3">
                          <input
                            type="text"
                            value={s.feedback}
                            onChange={(e) => handleFeedbackChange(s.studentId, e.target.value)}
                            placeholder="e.g. Well written, neat work..."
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
            Recorded scores reflect directly on student homework portfolios.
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

export default AssignmentMarksDialog;