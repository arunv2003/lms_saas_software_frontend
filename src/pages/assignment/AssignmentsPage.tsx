import React, { useEffect, useState } from 'react';
import * as XLSX from 'xlsx';
import { api } from '../../services/api.js';
import { AssignmentsHeader } from '../../components/assignment/AssignmentsHeader.js';
import { AssignmentsTable, type AssignmentItem } from '../../views/assignment/AssignmentsTable.js';
import { AssignmentDialog } from '../../dialogs/assignment/AssignmentDialog.js';
import { AssignmentMarksDialog } from '../../dialogs/assignment/AssignmentMarksDialog.js';
import { CheckCircle2, AlertCircle } from 'lucide-react';

export const AssignmentsPage: React.FC = () => {
  const [assignments, setAssignments] = useState<AssignmentItem[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [batches, setBatches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [importing, setImporting] = useState(false);
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Filters & Search
  const [search, setSearch] = useState('');
  const [courseFilter, setCourseFilter] = useState('');

  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedAssignmentForMarks, setSelectedAssignmentForMarks] = useState<AssignmentItem | null>(null);

  const [formData, setFormData] = useState({
    title: '',
    courseId: '',
    batchId: '',
    dueDate: '',
    maxScore: 100,
    description: '',
  });
  const [formError, setFormError] = useState<string | null>(null);
  const [formSubmitting, setFormSubmitting] = useState(false);

  useEffect(() => {
    fetchAssignments();
    loadContextData();
  }, []);

  const fetchAssignments = async () => {
    try {
      setLoading(true);
      const res = await api.get('/institute/assignments');
      setAssignments(res.data?.data?.assignments || []);
    } catch (err) {
      console.error('Error fetching assignments:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadContextData = async () => {
    try {
      const [cRes, bRes] = await Promise.all([
        api.get('/institute/courses'),
        api.get('/institute/batches'),
      ]);
      setCourses(cRes.data?.data?.courses || []);
      setBatches(bRes.data?.data?.batches || []);
    } catch (err) {
      console.error('Error loading courses/batches for assignments:', err);
    }
  };

  const handleCreateAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSubmitting(true);

    try {
      await api.post('/institute/assignments', {
        title: formData.title,
        courseId: formData.courseId || undefined,
        batchId: formData.batchId || undefined,
        dueDate: new Date(formData.dueDate).toISOString(),
        maxScore: Number(formData.maxScore),
        description: formData.description,
      });
      setIsAddModalOpen(false);
      setFormData({
        title: '',
        courseId: '',
        batchId: '',
        dueDate: '',
        maxScore: 100,
        description: '',
      });
      fetchAssignments();
    } catch (err: any) {
      setFormError(err.response?.data?.message || 'Failed to create assignment.');
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleDeleteAssignment = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this assignment?')) return;
    try {
      await api.delete(`/institute/assignments/${id}`);
      fetchAssignments();
    } catch (err) {
      console.error('Error deleting assignment:', err);
    }
  };

  // Helper: parse date to ISO string
  const parseDateTime = (val: any, defaultOffsetHours = 72): string => {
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

  // Download Assignment Creation Excel Format (.xlsx)
  const handleDownloadExcelTemplate = () => {
    const headers = [
      'Assignment Title *',
      'Description',
      'Course Name',
      'Batch / Class Name',
      'Max Score (Marks) *',
      'Due Date (YYYY-MM-DD HH:MM) *',
    ];

    const sampleCourse = courses[0]?.title || 'Bachelor Of Arts';
    const sampleBatch = batches[0]?.name || 'Bachelor Of Arts - Semester 1 (Section A)';

    const sampleRows = [
      [
        'Module 1: History Research Paper',
        'Write a 1000-word analytical essay discussing ancient civilisations.',
        sampleCourse,
        sampleBatch,
        100,
        '2026-11-30 23:59',
      ],
      [
        'Practical Exercise 2: Term Project',
        'Submit the laboratory or project analysis sheet in PDF format.',
        sampleCourse,
        sampleBatch,
        50,
        '2026-12-05 18:00',
      ],
    ];

    const worksheet = XLSX.utils.aoa_to_sheet([headers, ...sampleRows]);
    worksheet['!cols'] = [
      { wch: 35 }, // Assignment Title
      { wch: 45 }, // Description
      { wch: 25 }, // Course Name
      { wch: 35 }, // Batch Name
      { wch: 20 }, // Max Score
      { wch: 30 }, // Due Date
    ];

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Assignments');
    XLSX.writeFile(workbook, 'Assignment_Schedule_Template.xlsx');
  };

  // Bulk Upload Assignments via Excel / CSV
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

        const rawRows: any[][] = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName], {
          header: 1,
          defval: '',
        });

        if (!rawRows || rawRows.length < 2) {
          setNotification({ type: 'error', message: 'Excel file is empty or missing assignment rows.' });
          setImporting(false);
          return;
        }

        const headerRow = rawRows[0].map((h) => String(h || '').trim().toLowerCase());

        const findCol = (keywords: string[], fallbackIdx: number) => {
          const idx = headerRow.findIndex((h) => keywords.some((k) => h.includes(k)));
          return idx !== -1 ? idx : fallbackIdx;
        };

        const titleIdx = findCol(['title', 'assignment', 'topic'], 0);
        const descIdx = findCol(['description', 'detail', 'instruction'], 1);
        const courseIdx = findCol(['course'], 2);
        const batchIdx = findCol(['batch', 'class', 'section'], 3);
        const scoreIdx = findCol(['score', 'mark', 'max'], 4);
        const dueIdx = findCol(['due', 'deadline', 'date'], 5);

        let createdCount = 0;
        let failedCount = 0;

        for (let i = 1; i < rawRows.length; i++) {
          const row = rawRows[i];
          if (!row || row.every((c) => c === '' || c === null || c === undefined)) continue;

          const title = String(row[titleIdx] || '').trim();
          if (!title) continue;

          const desc = String(row[descIdx] || '').trim();
          const courseRaw = String(row[courseIdx] || '').trim().toLowerCase();
          const batchRaw = String(row[batchIdx] || '').trim().toLowerCase();

          // Match course
          const matchedCourse = courses.find(
            (c) =>
              c._id === row[courseIdx] ||
              (c.title && c.title.toLowerCase().includes(courseRaw)) ||
              (courseRaw && c.title && courseRaw.includes(c.title.toLowerCase()))
          );

          // Match batch
          const matchedBatch = batches.find(
            (b) =>
              b._id === row[batchIdx] ||
              (b.name && b.name.toLowerCase().includes(batchRaw)) ||
              (batchRaw && b.name && batchRaw.includes(b.name.toLowerCase()))
          );

          const maxScore = Number(row[scoreIdx]) || 100;
          const dueDate = parseDateTime(row[dueIdx], 72);

          const payload = {
            title,
            description: desc || undefined,
            courseId: matchedCourse?._id || (courses[0] ? courses[0]._id : undefined),
            batchId: matchedBatch?._id || (batches[0] ? batches[0]._id : undefined),
            dueDate,
            maxScore,
          };

          try {
            await api.post('/institute/assignments', payload);
            createdCount++;
          } catch (err: any) {
            console.error(`Error creating assignment "${title}":`, err.response?.data || err);
            failedCount++;
          }
        }

        await fetchAssignments();

        if (createdCount > 0) {
          setNotification({
            type: 'success',
            message: `Successfully created ${createdCount} assignment(s) from Excel file!${
              failedCount > 0 ? ` (${failedCount} rows had errors).` : ''
            }`,
          });
        } else {
          setNotification({
            type: 'error',
            message: 'Failed to create assignments. Please ensure the Excel format has required title and valid details.',
          });
        }
      } catch (err: any) {
        console.error('Error importing assignments:', err);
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

  // Filtered assignments by Course & Search Query
  const filteredAssignments = assignments.filter((item) => {
    if (courseFilter && item.courseId?._id !== courseFilter) {
      return false;
    }
    if (search.trim()) {
      const q = search.toLowerCase().trim();
      const matchTitle = item.title.toLowerCase().includes(q);
      const matchCourse = item.courseId?.title?.toLowerCase().includes(q);
      const matchBatch = item.batchId?.name?.toLowerCase().includes(q);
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

      {/* Unified Card Container */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        {/* 1. Header & Controls Component */}
        <AssignmentsHeader
          search={search}
          onSearchChange={setSearch}
          courseFilter={courseFilter}
          onCourseFilterChange={setCourseFilter}
          courses={courses}
          totalAssignments={filteredAssignments.length}
          onOpenCreateModal={() => setIsAddModalOpen(true)}
          onDownloadExcelTemplate={handleDownloadExcelTemplate}
          onUploadExcel={handleUploadExcel}
          importing={importing}
        />

        {/* 2. Table View */}
        <AssignmentsTable
          assignments={filteredAssignments}
          loading={loading}
          onDeleteAssignment={handleDeleteAssignment}
          onOpenCreateModal={() => setIsAddModalOpen(true)}
          onOpenMarksModal={(assignment) => setSelectedAssignmentForMarks(assignment)}
        />
      </div>

      {/* 3. Create Modal Dialog */}
      <AssignmentDialog
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        courses={courses}
        batches={batches}
        formData={formData}
        onFormDataChange={setFormData}
        onSubmit={handleCreateAssignment}
        submitting={formSubmitting}
        error={formError}
      />

      {/* 4. Marks Upload & Grading Dialog */}
      <AssignmentMarksDialog
        isOpen={!!selectedAssignmentForMarks}
        onClose={() => setSelectedAssignmentForMarks(null)}
        assignment={selectedAssignmentForMarks}
        onSaved={fetchAssignments}
      />
    </div>
  );
};

export default AssignmentsPage;
