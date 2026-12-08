import React, { useEffect, useState } from 'react';
import api from '../../services/api.js';
import {
  HelpCircle,
  MessageSquare,
  Plus,
  Send,
  X,
  AlertCircle,
  BookOpen,
} from 'lucide-react';

export const StudentDoubtsPage: React.FC = () => {
  const [doubts, setDoubts] = useState<any[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Ask Modal
  const [askModalOpen, setAskModalOpen] = useState(false);
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [doubtRes, courseRes] = await Promise.all([
        api.get('/student/doubts'),
        api.get('/student/courses'),
      ]);
      setDoubts(doubtRes.data?.data || []);
      const enrCourses = courseRes.data?.data || [];
      setCourses(enrCourses);
      if (enrCourses.length > 0 && !selectedCourseId) {
        setSelectedCourseId(enrCourses[0].courseId?._id || '');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch doubt discussions.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handlePostDoubt = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourseId || !title.trim() || !desc.trim()) return;

    try {
      setSubmitting(true);
      await api.post('/student/doubts', {
        courseId: selectedCourseId,
        title: title.trim(),
        description: desc.trim(),
      });
      setAskModalOpen(false);
      setTitle('');
      setDesc('');
      await fetchData();
      alert('Question posted to instructor successfully!');
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to post question.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Doubt-Solving & Forum</h1>
          <p className="text-sm text-slate-500">
            Ask conceptual questions to your teachers, clear bottlenecks, and view detailed explanations.
          </p>
        </div>

        <button
          onClick={() => setAskModalOpen(true)}
          className="inline-flex items-center space-x-2 px-5 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl transition shadow-md shadow-indigo-600/20 shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Ask New Question</span>
        </button>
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

      {!loading && !error && doubts.length === 0 && (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-12 text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto">
            <HelpCircle className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h3 className="font-bold text-slate-900 text-base">No questions asked yet</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Got stuck on a lesson or homework concept? Ask your course teacher and receive guidance!
            </p>
          </div>
          <button
            onClick={() => setAskModalOpen(true)}
            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition"
          >
            Ask Your First Question
          </button>
        </div>
      )}

      {!loading && !error && doubts.length > 0 && (
        <div className="space-y-4">
          {doubts.map((d) => (
            <div
              key={d._id}
              className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center space-x-2">
                  <span className="px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider bg-indigo-50 text-indigo-700">
                    {d.courseId?.title || 'Course Doubt'}
                  </span>
                  <span
                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                      d.status === 'RESOLVED'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {d.status}
                  </span>
                </div>
                <span className="text-xs text-slate-400">
                  {new Date(d.createdAt).toLocaleDateString()}
                </span>
              </div>

              <div className="text-sm font-bold text-slate-900 leading-snug">{d.question}</div>

              {/* Thread Responses */}
              {d.responses && d.responses.length > 0 && (
                <div className="pt-2 space-y-2.5 border-t border-slate-100">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                    Replies ({d.responses.length})
                  </span>
                  {d.responses.map((r: any, rIdx: number) => {
                    const isInstructor = r.senderRole === 'TEACHER';
                    return (
                      <div
                        key={rIdx}
                        className={`p-4 rounded-2xl text-xs space-y-1 ${
                          isInstructor
                            ? 'bg-indigo-50/70 border border-indigo-100 text-slate-800'
                            : 'bg-slate-50 border border-slate-100 text-slate-700'
                        }`}
                      >
                        <div className="flex items-center justify-between font-bold">
                          <span className={isInstructor ? 'text-indigo-700' : 'text-slate-800'}>
                            {isInstructor ? '👨‍🏫 Teacher Answer' : 'Follow-up'}
                          </span>
                          <span className="text-[10px] text-slate-400 font-normal">
                            {new Date(r.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        <p className="leading-relaxed">{r.message}</p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Ask Doubt Modal */}
      {askModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-100 space-y-5 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-extrabold text-lg text-slate-900">Ask Your Instructor</h3>
              <button
                onClick={() => setAskModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handlePostDoubt} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Select Course <span className="text-red-500">*</span></label>
                <select
                  value={selectedCourseId}
                  onChange={(e) => setSelectedCourseId(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                  required
                >
                  {courses.map((enr) => (
                    <option key={enr._id} value={enr.courseId?._id}>
                      {enr.courseId?.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Question Title / Topic <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  placeholder="e.g. Can you explain the difference between Props and State?"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Details & Problem Description <span className="text-red-500">*</span></label>
                <textarea
                  rows={4}
                  placeholder="Provide the code snippet, lesson number or specific error you are experiencing..."
                  value={desc}
                  onChange={(e) => setDesc(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                  required
                />
              </div>

              <div className="pt-3 flex items-center justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setAskModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition flex items-center space-x-1.5 shadow-md shadow-indigo-600/20"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{submitting ? 'Posting...' : 'Post Question'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
