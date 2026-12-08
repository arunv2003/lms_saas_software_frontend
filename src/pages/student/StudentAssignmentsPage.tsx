import React, { useEffect, useState } from 'react';
import api from '../../services/api.js';
import {
  FileText,
  Clock,
  CheckCircle2,
  AlertCircle,
  Upload,
  Send,
  X,
  Award,
  Calendar,
  FileCheck,
} from 'lucide-react';

export const StudentAssignmentsPage: React.FC = () => {
  const [assignments, setAssignments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Submit Modal
  const [selectedAssignment, setSelectedAssignment] = useState<any>(null);
  const [fileUrl, setFileUrl] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);

  const fetchAssignments = async () => {
    try {
      setLoading(true);
      const res = await api.get('/student/assignments');
      setAssignments(res.data?.data || []);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch assignments.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAssignments();
  }, []);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    try {
      setUploading(true);
      const res = await api.post('/teacher/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setFileUrl(res.data?.data?.url || '');
    } catch (err: any) {
      alert(err.response?.data?.message || 'File upload failed. Ensure format is PDF, DOC, or ZIP.');
    } finally {
      setUploading(false);
    }
  };

  const handleSaveSubmission = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fileUrl.trim()) {
      alert('Please attach a document or file URL for your submission.');
      return;
    }

    try {
      setSubmitting(true);
      await api.post(`/student/assignments/${selectedAssignment._id}/submit`, {
        submittedFileUrls: [fileUrl.trim()],
        notes: notes.trim(),
      });
      setSelectedAssignment(null);
      setFileUrl('');
      setNotes('');
      await fetchAssignments();
      alert('Assignment submitted successfully!');
    } catch (err: any) {
      alert(err.response?.data?.message || 'Submission failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Assignments & Tasks</h1>
        <p className="text-sm text-slate-500">
          Complete project work, submit homework for review, and receive instructor grades and feedback.
        </p>
      </div>

      {loading && (
        <div className="flex items-center justify-center min-h-[300px]">
          <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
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
          <div className="w-16 h-16 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto">
            <FileText className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h3 className="font-bold text-slate-900 text-base">No assignments assigned</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              You are all caught up! When instructors create new assignments, they will appear here.
            </p>
          </div>
        </div>
      )}

      {!loading && !error && assignments.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {assignments.map((ass) => {
            const sub = ass.submission;
            const isGraded = sub?.status === 'GRADED';
            const isSubmitted = sub?.status === 'SUBMITTED' || isGraded;
            const isPastDue = new Date() > new Date(ass.dueDate);

            return (
              <div
                key={ass._id}
                className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs hover:shadow-md transition flex flex-col justify-between space-y-5"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span
                      className={`px-3 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase ${
                        isGraded
                          ? 'bg-emerald-100 text-emerald-800'
                          : isSubmitted
                          ? 'bg-indigo-100 text-indigo-800'
                          : isPastDue
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {isGraded
                        ? 'GRADED'
                        : isSubmitted
                        ? 'SUBMITTED'
                        : isPastDue
                        ? 'OVERDUE'
                        : 'PENDING'}
                    </span>
                    <span className="text-xs font-semibold text-slate-400">
                      Max Score: {ass.maxScore || 100}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-extrabold text-base text-slate-900 leading-snug">{ass.title}</h3>
                    {ass.course && (
                      <p className="text-xs text-indigo-600 font-medium mt-1">Course: {ass.course.title}</p>
                    )}
                    {ass.description && (
                      <p className="text-xs text-slate-600 mt-2 leading-relaxed line-clamp-3">
                        {ass.description}
                      </p>
                    )}
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center space-x-2 text-xs text-slate-500">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    <span>Due: {new Date(ass.dueDate).toLocaleDateString()}</span>
                  </div>

                  {/* If Graded, Show Teacher Feedback */}
                  {isGraded && (
                    <div className="p-4 bg-emerald-50/70 border border-emerald-100 rounded-2xl space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-emerald-900 flex items-center space-x-1">
                          <Award className="w-4 h-4 text-emerald-600" />
                          <span>Score Awarded:</span>
                        </span>
                        <span className="text-sm font-extrabold text-emerald-700">
                          {sub.marksAwarded} / {ass.maxScore}
                        </span>
                      </div>
                      {sub.feedback && (
                        <p className="text-xs text-emerald-800 italic pt-1">"{sub.feedback}"</p>
                      )}
                    </div>
                  )}
                </div>

                {/* Footer Action */}
                <div className="pt-2">
                  {isGraded ? (
                    <button
                      disabled
                      className="w-full py-2.5 rounded-xl bg-slate-100 text-slate-500 text-xs font-bold cursor-default"
                    >
                      Evaluation Completed
                    </button>
                  ) : isSubmitted ? (
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-indigo-700 font-semibold flex items-center space-x-1">
                        <FileCheck className="w-4 h-4" />
                        <span>Submitted on {new Date(sub.submittedAt).toLocaleDateString()}</span>
                      </span>
                      <button
                        onClick={() => {
                          setSelectedAssignment(ass);
                          setFileUrl(sub.submittedFileUrls?.[0] || '');
                          setNotes(sub.notes || '');
                        }}
                        className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-lg transition"
                      >
                        Update
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => {
                        setSelectedAssignment(ass);
                        setFileUrl('');
                        setNotes('');
                      }}
                      className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition shadow-xs flex items-center justify-center space-x-2 shadow-indigo-600/20"
                    >
                      <Upload className="w-4 h-4" />
                      <span>Submit Solution</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Submission Modal Dialog */}
      {selectedAssignment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-100 space-y-5 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="font-extrabold text-lg text-slate-900">Submit Assignment</h3>
                <p className="text-xs text-slate-500 truncate max-w-xs">{selectedAssignment.title}</p>
              </div>
              <button
                onClick={() => setSelectedAssignment(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveSubmission} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Upload Solution File (PDF, DOCX, ZIP)
                </label>
                <div className="flex items-center space-x-2">
                  <input
                    type="file"
                    onChange={handleFileUpload}
                    className="text-xs text-slate-500 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 cursor-pointer"
                  />
                  {uploading && (
                    <div className="w-4 h-4 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin shrink-0" />
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Or Paste Document / GitHub / Cloud Drive Link
                </label>
                <input
                  type="text"
                  placeholder="https://drive.google.com/... or /uploads/..."
                  value={fileUrl}
                  onChange={(e) => setFileUrl(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Notes for Teacher (Optional)</label>
                <textarea
                  rows={3}
                  placeholder="Add any remarks or execution instructions for the instructor..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                />
              </div>

              <div className="pt-3 flex items-center justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setSelectedAssignment(null)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting || uploading}
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition flex items-center space-x-1.5 shadow-md shadow-indigo-600/20"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{submitting ? 'Submitting...' : 'Confirm Submission'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
