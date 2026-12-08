import React, { useEffect, useState } from 'react';
import api from '../../services/api.js';
import {
  FileText,
  Plus,
  Clock,
  CheckCircle2,
  AlertCircle,
  Award,
  Users,
  Eye,
  X,
  ExternalLink,
  Save,
} from 'lucide-react';

export const TeacherAssignmentsPage: React.FC = () => {
  const [assignments, setAssignments] = useState<any[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [batches, setBatches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Create Assignment Modal
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [courseId, setCourseId] = useState('');
  const [batchId, setBatchId] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [maxScore, setMaxScore] = useState(100);
  const [description, setDescription] = useState('');
  const [creating, setCreating] = useState(false);

  // Submissions Viewer & Grading Modal
  const [selectedAssignment, setSelectedAssignment] = useState<any>(null);
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [loadingSubmissions, setLoadingSubmissions] = useState(false);

  // Grading Form State
  const [gradingSubmissionId, setGradingSubmissionId] = useState<string | null>(null);
  const [marksAwarded, setMarksAwarded] = useState<number>(0);
  const [feedback, setFeedback] = useState<string>('');
  const [savingGrade, setSavingGrade] = useState(false);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [assRes, courseRes, batchRes] = await Promise.all([
        api.get('/teacher/assignments'),
        api.get('/teacher/courses'),
        api.get('/teacher/batches'),
      ]);
      setAssignments(assRes.data?.data || []);
      setCourses(courseRes.data?.data || []);
      setBatches(batchRes.data?.data || []);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch assignments.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !dueDate) return;

    try {
      setCreating(true);
      await api.post('/teacher/assignments', {
        title: title.trim(),
        courseId: courseId || undefined,
        batchId: batchId || undefined,
        dueDate: new Date(dueDate).toISOString(),
        maxScore: Number(maxScore),
        description: description.trim(),
      });
      setCreateModalOpen(false);
      setTitle('');
      setDescription('');
      await fetchData();
      alert('Assignment created successfully!');
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to create assignment.');
    } finally {
      setCreating(false);
    }
  };

  const handleViewSubmissions = async (assignment: any) => {
    setSelectedAssignment(assignment);
    try {
      setLoadingSubmissions(true);
      const res = await api.get(`/teacher/assignments/${assignment._id}/submissions`);
      setSubmissions(res.data?.data || []);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to fetch submissions.');
    } finally {
      setLoadingSubmissions(false);
    }
  };

  const handleSaveGrade = async (submissionId: string) => {
    try {
      setSavingGrade(true);
      await api.post(`/teacher/submissions/${submissionId}/grade`, {
        marksAwarded: Number(marksAwarded),
        feedback: feedback.trim(),
      });
      setGradingSubmissionId(null);
      // Refresh submissions list
      const res = await api.get(`/teacher/assignments/${selectedAssignment._id}/submissions`);
      setSubmissions(res.data?.data || []);
      alert('Submission evaluated and grade saved successfully!');
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to save grade.');
    } finally {
      setSavingGrade(false);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Assignment Management & Grading</h1>
          <p className="text-sm text-slate-500">
            Publish academic tasks, inspect student code/file solutions, and assign score marks and feedback.
          </p>
        </div>

        <button
          onClick={() => setCreateModalOpen(true)}
          className="inline-flex items-center space-x-2 px-5 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl transition shadow-md shadow-emerald-600/20 shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Create Assignment</span>
        </button>
      </div>

      {loading && (
        <div className="flex items-center justify-center min-h-[300px]">
          <div className="w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin" />
        </div>
      )}

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm flex items-center space-x-2">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {!loading && !error && assignments.length === 0 && (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-12 text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
            <FileText className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h3 className="font-bold text-slate-900 text-base">No assignments created yet</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Create homework or lab projects to assess your students' progress.
            </p>
          </div>
        </div>
      )}

      {!loading && !error && assignments.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {assignments.map((ass) => (
            <div
              key={ass._id}
              className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs hover:shadow-md transition flex flex-col justify-between space-y-5"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-700">
                    Max Marks: {ass.maxScore}
                  </span>
                  <span className="text-xs text-slate-400">
                    Due: {new Date(ass.dueDate).toLocaleDateString()}
                  </span>
                </div>

                <h3 className="font-extrabold text-slate-900 text-base leading-snug">{ass.title}</h3>
                {ass.courseId && (
                  <p className="text-xs text-emerald-700 font-medium truncate">
                    Course: {ass.courseId.title}
                  </p>
                )}
                {ass.description && (
                  <p className="text-xs text-slate-500 line-clamp-2">{ass.description}</p>
                )}
              </div>

              <button
                onClick={() => handleViewSubmissions(ass)}
                className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition flex items-center justify-center space-x-2"
              >
                <Eye className="w-4 h-4" />
                <span>View & Grade Submissions</span>
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Submissions Modal */}
      {selectedAssignment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-3xl w-full p-6 sm:p-8 shadow-2xl border border-slate-100 space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                  Student Submissions
                </span>
                <h3 className="font-extrabold text-lg text-slate-900">{selectedAssignment.title}</h3>
              </div>
              <button onClick={() => setSelectedAssignment(null)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            {loadingSubmissions ? (
              <div className="py-12 text-center">
                <div className="w-6 h-6 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto" />
              </div>
            ) : submissions.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-400">
                No students have submitted solutions for this assignment yet.
              </div>
            ) : (
              <div className="space-y-4">
                {submissions.map((sub: any) => {
                  const isGraded = sub.status === 'GRADED';
                  const isCurrentlyGrading = gradingSubmissionId === sub._id;

                  return (
                    <div
                      key={sub._id}
                      className="p-5 rounded-2xl border border-slate-100 bg-slate-50/60 space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="font-bold text-sm text-slate-900 block">
                            {sub.studentId?.firstName} {sub.studentId?.lastName}
                          </span>
                          <span className="text-xs text-slate-400">
                            Submitted on {new Date(sub.submittedAt).toLocaleString()}
                          </span>
                        </div>
                        <span
                          className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                            isGraded ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {isGraded ? `Graded: ${sub.marksAwarded} / ${selectedAssignment.maxScore}` : 'SUBMITTED'}
                        </span>
                      </div>

                      {/* Submitted files */}
                      {sub.fileUrls && sub.fileUrls.length > 0 && (
                        <div className="flex flex-wrap gap-2 pt-1">
                          {sub.fileUrls.map((url: string, idx: number) => (
                            <a
                              key={idx}
                              href={url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center space-x-1.5 px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-indigo-600 hover:bg-indigo-50"
                            >
                              <span>Download Solution File #{idx + 1}</span>
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          ))}
                        </div>
                      )}

                      {sub.submissionText && (
                        <div className="p-3 bg-white rounded-xl border border-slate-100 text-xs text-slate-600 italic">
                          "{sub.submissionText}"
                        </div>
                      )}

                      {/* Grading Interface */}
                      {isCurrentlyGrading ? (
                        <div className="p-4 bg-white rounded-xl border border-emerald-200 space-y-3">
                          <h4 className="font-bold text-xs text-slate-800">Assign Score & Feedback</h4>
                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <label className="block text-[11px] font-bold text-slate-600 mb-1">
                                Score (Max {selectedAssignment.maxScore})
                              </label>
                              <input
                                type="number"
                                value={marksAwarded}
                                onChange={(e) => setMarksAwarded(Number(e.target.value))}
                                max={selectedAssignment.maxScore}
                                min={0}
                                className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-bold"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-bold text-slate-600 mb-1">Feedback</label>
                              <input
                                type="text"
                                placeholder="e.g. Well-implemented logic, clean formatting."
                                value={feedback}
                                onChange={(e) => setFeedback(e.target.value)}
                                className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs"
                              />
                            </div>
                          </div>
                          <div className="flex justify-end space-x-2 pt-1">
                            <button
                              onClick={() => setGradingSubmissionId(null)}
                              className="px-3 py-1.5 text-xs text-slate-500 hover:bg-slate-100 rounded-lg"
                            >
                              Cancel
                            </button>
                            <button
                              onClick={() => handleSaveGrade(sub._id)}
                              disabled={savingGrade}
                              className="px-4 py-1.5 bg-emerald-600 text-white rounded-lg text-xs font-bold hover:bg-emerald-700 flex items-center space-x-1"
                            >
                              <Save className="w-3.5 h-3.5" />
                              <span>{savingGrade ? 'Saving...' : 'Confirm Grade'}</span>
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between pt-1">
                          {isGraded && sub.feedback && (
                            <span className="text-xs text-slate-500 italic">Feedback: "{sub.feedback}"</span>
                          )}
                          <button
                            onClick={() => {
                              setGradingSubmissionId(sub._id);
                              setMarksAwarded(sub.marksAwarded || selectedAssignment.maxScore);
                              setFeedback(sub.feedback || '');
                            }}
                            className="ml-auto px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg transition"
                          >
                            {isGraded ? 'Edit Grade' : 'Grade Submission'}
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Create Modal */}
      {createModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-extrabold text-base text-slate-900">Create New Assignment</h3>
              <button onClick={() => setCreateModalOpen(false)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            <form onSubmit={handleCreateAssignment} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Assignment Title <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  placeholder="e.g. Lab 2: Build an Authentication Middleware"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Course</label>
                  <select
                    value={courseId}
                    onChange={(e) => setCourseId(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                  >
                    <option value="">Select Course</option>
                    {courses.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Batch</label>
                  <select
                    value={batchId}
                    onChange={(e) => setBatchId(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                  >
                    <option value="">Select Batch</option>
                    {batches.map((b) => (
                      <option key={b._id} value={b._id}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Due Date <span className="text-red-500">*</span></label>
                  <input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Max Score <span className="text-red-500">*</span></label>
                  <input
                    type="number"
                    value={maxScore}
                    onChange={(e) => setMaxScore(Number(e.target.value))}
                    min={1}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Description / Instructions</label>
                <textarea
                  rows={3}
                  placeholder="Detail the expectations, grading rubric, and required deliverable formats..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setCreateModalOpen(false)}
                  className="px-4 py-2 rounded-xl font-semibold text-slate-600 border border-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold transition shadow-xs"
                >
                  {creating ? 'Publishing...' : 'Publish Assignment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
