import React, { useEffect, useState } from 'react';
import api from '../../services/api.js';
import {
  GraduationCap,
  Plus,
  Trash2,
  CheckCircle,
  AlertCircle,
  HelpCircle,
  X,
  Filter,
  CheckSquare,
  FileSpreadsheet,
  Upload,
  Download,
  CheckCircle2,
} from 'lucide-react';
import * as XLSX from 'xlsx';

export const TeacherQuestionsPage: React.FC = () => {
  const [questions, setQuestions] = useState<any[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [typeFilter, setTypeFilter] = useState('ALL');

  // Form State
  const [courseId, setCourseId] = useState('');
  const [questionText, setQuestionText] = useState('');
  const [type, setType] = useState<'MCQ' | 'MULTI_SELECT' | 'TRUE_FALSE' | 'SHORT_ANSWER'>('MCQ');
  const [difficulty, setDifficulty] = useState<'EASY' | 'MEDIUM' | 'HARD'>('MEDIUM');
  const [marks, setMarks] = useState(2);
  const [negativeMarks, setNegativeMarks] = useState(0);
  const [explanation, setExplanation] = useState('');
  const [correctBooleanAnswer, setCorrectBooleanAnswer] = useState(true);
  const [options, setOptions] = useState([
    { id: 'opt_1', text: '', isCorrect: true },
    { id: 'opt_2', text: '', isCorrect: false },
    { id: 'opt_3', text: '', isCorrect: false },
    { id: 'opt_4', text: '', isCorrect: false },
  ]);
  const [shortAnswerKeywords, setShortAnswerKeywords] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [importing, setImporting] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const fetchQuestions = async () => {
    try {
      setLoading(true);
      const [qRes, cRes] = await Promise.all([
        api.get('/assessment/questions'),
        api.get('/teacher/assigned-courses'),
      ]);
      setQuestions(qRes.data?.data || []);
      const courseList = cRes.data?.data || [];
      setCourses(courseList);
      if (courseList.length > 0 && !courseId) setCourseId(courseList[0]._id);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load question bank.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuestions();
  }, []);

  const handleOptionTextChange = (index: number, text: string) => {
    const updated = [...options];
    updated[index].text = text;
    setOptions(updated);
  };

  const handleSingleCorrectSelect = (index: number) => {
    const updated = options.map((opt, i) => ({
      ...opt,
      isCorrect: i === index,
    }));
    setOptions(updated);
  };

  const handleMultiCorrectToggle = (index: number) => {
    const updated = [...options];
    updated[index].isCorrect = !updated[index].isCorrect;
    setOptions(updated);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!questionText.trim()) return;

    try {
      setSubmitting(true);
      setError(null);

      const payload: any = {
        courseId: courseId || undefined,
        questionText: questionText.trim(),
        type,
        marks: Number(marks),
        negativeMarks: Number(negativeMarks),
        difficulty,
        explanation: explanation.trim(),
      };

      if (type === 'MCQ' || type === 'MULTI_SELECT') {
        payload.options = options.map((o, idx) => ({
          id: o.id || `opt_${idx + 1}`,
          text: o.text.trim(),
          isCorrect: o.isCorrect,
        }));
      } else if (type === 'TRUE_FALSE') {
        payload.correctBooleanAnswer = correctBooleanAnswer;
        payload.options = [
          { id: 'opt_true', text: 'True', isCorrect: correctBooleanAnswer },
          { id: 'opt_false', text: 'False', isCorrect: !correctBooleanAnswer },
        ];
      } else if (type === 'SHORT_ANSWER') {
        payload.correctShortAnswers = shortAnswerKeywords
          ? shortAnswerKeywords.split(',').map((k) => k.trim()).filter(Boolean)
          : [];
      }

      await api.post('/assessment/questions', payload);

      setShowModal(false);
      setQuestionText('');
      setExplanation('');
      setShortAnswerKeywords('');
      setOptions([
        { id: 'opt_1', text: '', isCorrect: true },
        { id: 'opt_2', text: '', isCorrect: false },
        { id: 'opt_3', text: '', isCorrect: false },
        { id: 'opt_4', text: '', isCorrect: false },
      ]);
      await fetchQuestions();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to save question.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this question?')) return;
    try {
      await api.delete(`/assessment/questions/${id}`);
      setQuestions((prev) => prev.filter((q) => q._id !== id));
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to delete question.');
    }
  };

  // Download Sample Question Format (.xlsx)
  const handleDownloadExcelTemplate = () => {
    const headers = [
      'Question Text',
      'Question Type (MCQ / TRUE_FALSE / SHORT_ANSWER)',
      'Option A',
      'Option B',
      'Option C',
      'Option D',
      'Correct Answer (A/B/C/D or TRUE/FALSE or keywords)',
      'Marks',
      'Negative Marks',
      'Difficulty (EASY / MEDIUM / HARD)',
      'Explanation',
    ];

    const sampleRows = [
      [
        'What is the SI unit of force?',
        'MCQ',
        'Newton',
        'Joule',
        'Pascal',
        'Watt',
        'A',
        2,
        0.5,
        'MEDIUM',
        'Force is measured in Newtons (N = kg*m/s^2).',
      ],
      [
        'Light travels faster in vacuum than in glass.',
        'TRUE_FALSE',
        'True',
        'False',
        '',
        '',
        'TRUE',
        1,
        0,
        'EASY',
        'Speed of light in vacuum is approx 3x10^8 m/s.',
      ],
      [
        'Define photosynthesis briefly with essential inputs.',
        'SHORT_ANSWER',
        '',
        '',
        '',
        '',
        'sunlight, chlorophyll, carbon dioxide, water',
        3,
        0,
        'HARD',
        'Process by which green plants synthesize nutrients using sunlight.',
      ],
    ];

    const worksheet = XLSX.utils.aoa_to_sheet([headers, ...sampleRows]);
    worksheet['!cols'] = [
      { wch: 42 }, // Question Text
      { wch: 28 }, // Type
      { wch: 20 }, // Option A
      { wch: 20 }, // Option B
      { wch: 20 }, // Option C
      { wch: 20 }, // Option D
      { wch: 30 }, // Correct Answer
      { wch: 10 }, // Marks
      { wch: 15 }, // Negative Marks
      { wch: 16 }, // Difficulty
      { wch: 35 }, // Explanation
    ];

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Questions Format');
    XLSX.writeFile(workbook, 'Questions_Bank_Template.xlsx');
  };

  // Upload Questions via Excel / CSV (.xlsx, .xls, .csv)
  const handleUploadExcel = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        setImporting(true);
        setError(null);
        setSuccessMsg(null);

        const buffer = event.target?.result as ArrayBuffer;
        const workbook = XLSX.read(new Uint8Array(buffer), { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        if (!sheetName) {
          setError('No sheet found in uploaded Excel file.');
          setImporting(false);
          return;
        }

        const rows: any[][] = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName], {
          header: 1,
          defval: '',
        });

        if (!rows || rows.length < 2) {
          setError('The uploaded Excel/CSV file is empty or has only headers.');
          setImporting(false);
          return;
        }

        let importedCount = 0;
        let failedCount = 0;

        for (let i = 1; i < rows.length; i++) {
          const row = rows[i];
          if (!row || !String(row[0] || '').trim()) continue;

          const qText = String(row[0] || '').trim();
          const rawType = String(row[1] || 'MCQ').trim().toUpperCase().replace(/[\s-]/g, '_');
          const qType: 'MCQ' | 'MULTI_SELECT' | 'TRUE_FALSE' | 'SHORT_ANSWER' =
            rawType.includes('TRUE') || rawType.includes('FALSE')
              ? 'TRUE_FALSE'
              : rawType.includes('SHORT')
              ? 'SHORT_ANSWER'
              : rawType.includes('MULTI')
              ? 'MULTI_SELECT'
              : 'MCQ';

          const optA = String(row[2] || '').trim();
          const optB = String(row[3] || '').trim();
          const optC = String(row[4] || '').trim();
          const optD = String(row[5] || '').trim();
          const correctRaw = String(row[6] || '').trim().toUpperCase();
          const qMarks = Number(row[7]) || 2;
          const qNeg = Number(row[8]) || 0;
          const rawDiff = String(row[9] || 'MEDIUM').trim().toUpperCase();
          const qDiff: 'EASY' | 'MEDIUM' | 'HARD' =
            rawDiff.includes('EASY') ? 'EASY' : rawDiff.includes('HARD') ? 'HARD' : 'MEDIUM';
          const qExp = String(row[10] || '').trim();

          const payload: any = {
            courseId: courseId || (courses.length > 0 ? courses[0]._id : undefined),
            questionText: qText,
            type: qType,
            marks: qMarks,
            negativeMarks: qNeg,
            difficulty: qDiff,
            explanation: qExp,
          };

          if (qType === 'MCQ' || qType === 'MULTI_SELECT') {
            const rawOpts = [optA, optB, optC, optD].filter(Boolean);
            const optsList = rawOpts.length > 0 ? rawOpts : ['Option 1', 'Option 2', 'Option 3', 'Option 4'];

            payload.options = optsList.map((txt, idx) => {
              const letter = String.fromCharCode(65 + idx); // A, B, C, D
              const num = String(idx + 1);
              const isCorrect =
                correctRaw.includes(letter) ||
                correctRaw.includes(num) ||
                correctRaw.toLowerCase() === txt.toLowerCase() ||
                (idx === 0 && !correctRaw);
              return {
                id: `opt_${idx + 1}`,
                text: txt,
                isCorrect,
              };
            });
          } else if (qType === 'TRUE_FALSE') {
            const isTrue =
              correctRaw === 'TRUE' || correctRaw === 'T' || correctRaw === '1' || correctRaw === 'YES' || correctRaw === 'Y';
            payload.correctBooleanAnswer = isTrue;
            payload.options = [
              { id: 'opt_true', text: 'True', isCorrect: isTrue },
              { id: 'opt_false', text: 'False', isCorrect: !isTrue },
            ];
          } else if (qType === 'SHORT_ANSWER') {
            payload.correctShortAnswers = correctRaw
              ? correctRaw.split(',').map((k) => k.trim()).filter(Boolean)
              : [];
          }

          try {
            await api.post('/assessment/questions', payload);
            importedCount++;
          } catch {
            failedCount++;
          }
        }

        await fetchQuestions();
        setSuccessMsg(
          `Successfully uploaded ${importedCount} question(s) from Excel!${
            failedCount > 0 ? ` (${failedCount} questions had errors).` : ''
          }`
        );
      } catch (err: any) {
        console.error('Error importing questions:', err);
        setError('Failed to import questions from Excel file. Please ensure format matches the template.');
      } finally {
        setImporting(false);
      }
    };
    reader.readAsArrayBuffer(file);
    e.target.value = '';
  };

  const filteredQuestions = questions.filter((q) => {
    if (typeFilter === 'ALL') return true;
    return q.type === typeFilter;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Question Bank & Assessments</h1>
          <p className="text-sm text-slate-500 mt-1">
            Author and store MCQ, Multi-Select, True/False, and Descriptive assessment items.
          </p>
        </div>
        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            onClick={handleDownloadExcelTemplate}
            type="button"
            className="flex items-center space-x-1.5 px-3.5 py-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 font-semibold text-xs transition-colors shadow-xs cursor-pointer"
            title="Download Excel format template for questions"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
            <span>Excel Format</span>
          </button>

          <label className="flex items-center space-x-1.5 px-3.5 py-2.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 font-semibold text-xs transition-colors shadow-xs cursor-pointer">
            <Upload className="w-4 h-4 text-indigo-600" />
            <span>{importing ? 'Importing...' : 'Upload Excel / CSV'}</span>
            <input
              type="file"
              accept=".xlsx, .xls, .csv"
              onChange={handleUploadExcel}
              disabled={importing}
              className="hidden"
            />
          </label>

          <button
            onClick={() => setShowModal(true)}
            className="flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-xs transition-colors shadow-xs cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>New Question</span>
          </button>
        </div>
      </div>

      {successMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-sm flex items-center space-x-2">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm flex items-center space-x-2">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex items-center space-x-2 bg-white p-2 rounded-xl border border-slate-200 overflow-x-auto">
        <span className="text-xs font-semibold text-slate-400 px-3 flex items-center space-x-1">
          <Filter className="w-3.5 h-3.5" />
          <span>Type:</span>
        </span>
        {['ALL', 'MCQ', 'MULTI_SELECT', 'TRUE_FALSE', 'SHORT_ANSWER'].map((tab) => (
          <button
            key={tab}
            onClick={() => setTypeFilter(tab)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              typeFilter === tab
                ? 'bg-emerald-600 text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {tab.replace('_', ' ')}
          </button>
        ))}
      </div>

      {/* Question List */}
      {filteredQuestions.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center max-w-md mx-auto">
          <HelpCircle className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="font-semibold text-slate-800">No Questions Found</h3>
          <p className="text-xs text-slate-500 mt-1">
            {typeFilter === 'ALL'
              ? 'Start creating assessment questions that can be linked to your exams and quizzes.'
              : `No questions match the filter "${typeFilter}".`}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredQuestions.map((q, idx) => (
            <div
              key={q._id}
              className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs hover:border-slate-300 transition-colors"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold text-slate-400">Q{idx + 1}</span>
                    <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      {q.type}
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
                      {q.courseId?.title || 'General Course'}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                        q.difficulty === 'HARD'
                          ? 'bg-red-50 text-red-700 border border-red-200'
                          : q.difficulty === 'MEDIUM'
                          ? 'bg-amber-50 text-amber-700 border border-amber-200'
                          : 'bg-green-50 text-green-700 border border-green-200'
                      }`}
                    >
                      {q.difficulty}
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-600">
                      {q.marks || 1} {q.marks === 1 ? 'Mark' : 'Marks'}
                    </span>
                    {q.negativeMarks > 0 && (
                      <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-700">
                        -{q.negativeMarks} Neg
                      </span>
                    )}
                  </div>
                  <h3 className="text-base font-semibold text-slate-800 leading-snug">{q.questionText}</h3>
                </div>
                <button
                  onClick={() => handleDelete(q._id)}
                  className="p-2 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              {/* Options or Answer Specification */}
              {q.type === 'TRUE_FALSE' ? (
                <div className="mt-4 flex items-center space-x-3 text-xs">
                  <span className="font-semibold text-slate-600">Correct Answer:</span>
                  <span
                    className={`px-3 py-1 rounded-lg font-bold ${
                      q.correctBooleanAnswer ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                    }`}
                  >
                    {q.correctBooleanAnswer ? 'TRUE' : 'FALSE'}
                  </span>
                </div>
              ) : q.type === 'SHORT_ANSWER' ? (
                <div className="mt-4 text-xs bg-slate-50 p-3 rounded-xl border border-slate-200 text-slate-600">
                  <span className="font-semibold text-slate-700">Descriptive Question:</span> Students submit a
                  text explanation or essay. Requires teacher evaluation or keyword rubric match.
                </div>
              ) : (
                <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {q.options?.map((opt: any, oIdx: number) => (
                    <div
                      key={oIdx}
                      className={`flex items-center space-x-2 px-3 py-2 rounded-xl text-xs border ${
                        opt.isCorrect
                          ? 'bg-emerald-50/70 border-emerald-300 text-emerald-900 font-medium'
                          : 'bg-slate-50 border-slate-200 text-slate-700'
                      }`}
                    >
                      <span className="w-5 h-5 rounded-full flex items-center justify-center font-bold bg-white/80 shrink-0 text-slate-500">
                        {String.fromCharCode(65 + oIdx)}
                      </span>
                      <span className="flex-1">{opt.text}</span>
                      {opt.isCorrect && <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />}
                    </div>
                  ))}
                </div>
              )}

              {q.explanation && (
                <div className="mt-3 text-xs text-slate-500 bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <span className="font-semibold text-slate-700">Explanation:</span> {q.explanation}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Create Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 max-w-xl w-full max-h-[90vh] overflow-y-auto shadow-xl">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h3 className="text-lg font-bold text-slate-900">Add New Assessment Question</h3>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="mt-4 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Target Course</label>
                  <select
                    value={courseId}
                    onChange={(e) => setCourseId(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="">General (All Courses)</option>
                    {courses.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Question Type</label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as any)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="MCQ">Multiple-Choice (Single Correct)</option>
                    <option value="MULTI_SELECT">Multiple-Select (Multi Correct)</option>
                    <option value="TRUE_FALSE">True / False</option>
                    <option value="SHORT_ANSWER">Short Answer / Descriptive</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Question Prompt <span className="text-red-500">*</span></label>
                <textarea
                  value={questionText}
                  onChange={(e) => setQuestionText(e.target.value)}
                  placeholder="Enter the question prompt..."
                  rows={3}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  required
                />
              </div>

              {/* Dynamic Options Input based on Question Type */}
              {type === 'MCQ' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-2">
                    Options (Select the single correct radio button)
                  </label>
                  <div className="space-y-2">
                    {options.map((opt, i) => (
                      <div key={i} className="flex items-center space-x-2">
                        <input
                          type="radio"
                          name="correctOption"
                          checked={opt.isCorrect}
                          onChange={() => handleSingleCorrectSelect(i)}
                          className="text-emerald-600 focus:ring-emerald-500"
                        />
                        <span className="text-xs font-bold text-slate-400 w-4">
                          {String.fromCharCode(65 + i)}
                        </span>
                        <input
                          type="text"
                          placeholder={`Option ${String.fromCharCode(65 + i)} text`}
                          value={opt.text}
                          onChange={(e) => handleOptionTextChange(i, e.target.value)}
                          className="flex-1 px-3 py-1.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                          required
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {type === 'MULTI_SELECT' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-2">
                    Options (Check all correct answers)
                  </label>
                  <div className="space-y-2">
                    {options.map((opt, i) => (
                      <div key={i} className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          checked={opt.isCorrect}
                          onChange={() => handleMultiCorrectToggle(i)}
                          className="rounded text-emerald-600 focus:ring-emerald-500"
                        />
                        <span className="text-xs font-bold text-slate-400 w-4">
                          {String.fromCharCode(65 + i)}
                        </span>
                        <input
                          type="text"
                          placeholder={`Option ${String.fromCharCode(65 + i)} text`}
                          value={opt.text}
                          onChange={(e) => handleOptionTextChange(i, e.target.value)}
                          className="flex-1 px-3 py-1.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                          required
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {type === 'TRUE_FALSE' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-2">
                    Select the Correct Statement Truth Value
                  </label>
                  <div className="flex items-center space-x-4">
                    <label className="flex items-center space-x-2 cursor-pointer">
                      <input
                        type="radio"
                        name="booleanTruth"
                        checked={correctBooleanAnswer === true}
                        onChange={() => setCorrectBooleanAnswer(true)}
                        className="text-emerald-600 focus:ring-emerald-500"
                      />
                      <span className="text-sm font-semibold text-emerald-700">True</span>
                    </label>
                    <label className="flex items-center space-x-2 cursor-pointer">
                      <input
                        type="radio"
                        name="booleanTruth"
                        checked={correctBooleanAnswer === false}
                        onChange={() => setCorrectBooleanAnswer(false)}
                        className="text-emerald-600 focus:ring-emerald-500"
                      />
                      <span className="text-sm font-semibold text-red-700">False</span>
                    </label>
                  </div>
                </div>
              )}

              {type === 'SHORT_ANSWER' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Grading Keywords / Accepted Phrases (Comma-separated, optional)
                  </label>
                  <input
                    type="text"
                    value={shortAnswerKeywords}
                    onChange={(e) => setShortAnswerKeywords(e.target.value)}
                    placeholder="e.g. consistency, 2pc, two-phase lock"
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                  <p className="text-[11px] text-slate-400 mt-1">
                    If left blank, questions will be routed directly to the instructor grading queue for manual marks.
                  </p>
                </div>
              )}

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Marks <span className="text-red-500">*</span></label>
                  <input
                    type="number"
                    min={1}
                    value={marks}
                    onChange={(e) => setMarks(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Negative Marks</label>
                  <input
                    type="number"
                    min={0}
                    step={0.25}
                    value={negativeMarks}
                    onChange={(e) => setNegativeMarks(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Difficulty</label>
                  <select
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value as any)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="EASY">Easy</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HARD">Hard</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Answer Explanation (Shown to students only after result publication)
                </label>
                <textarea
                  value={explanation}
                  onChange={(e) => setExplanation(e.target.value)}
                  placeholder="Explain the theoretical concept or step-by-step logic..."
                  rows={2}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 border border-slate-300 text-slate-700 rounded-xl text-sm hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 bg-emerald-600 text-white rounded-xl text-sm font-medium hover:bg-emerald-700 disabled:opacity-50"
                >
                  {submitting ? 'Saving...' : 'Save Question'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
