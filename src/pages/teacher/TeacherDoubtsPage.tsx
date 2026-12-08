import React, { useEffect, useState } from 'react';
import api from '../../services/api.js';
import {
  HelpCircle,
  MessageSquare,
  CheckCircle2,
  Clock,
  Send,
  AlertCircle,
  User,
} from 'lucide-react';

export const TeacherDoubtsPage: React.FC = () => {
  const [doubts, setDoubts] = useState<any[]>([]);
  const [selectedDoubt, setSelectedDoubt] = useState<any>(null);
  const [replyMessage, setReplyMessage] = useState('');
  const [markResolved, setMarkResolved] = useState(true);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchDoubts = async () => {
    try {
      setLoading(true);
      const res = await api.get('/teacher/doubts');
      const list = res.data?.data || [];
      setDoubts(list);
      if (list.length > 0 && !selectedDoubt) {
        setSelectedDoubt(list[0]);
      } else if (selectedDoubt) {
        const updated = list.find((d: any) => d._id === selectedDoubt._id);
        if (updated) setSelectedDoubt(updated);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load doubt discussions.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoubts();
  }, []);

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDoubt || !replyMessage.trim()) return;

    try {
      setSubmitting(true);
      const res = await api.post(`/teacher/doubts/${selectedDoubt._id}/reply`, {
        message: replyMessage.trim(),
        markResolved,
      });

      setReplyMessage('');
      await fetchDoubts();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to post reply.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Student Doubts & Inquiries</h1>
        <p className="text-sm text-slate-500 mt-1">
          Review student questions on lectures and provide direct pedagogical guidance.
        </p>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm flex items-center space-x-2">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {doubts.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center max-w-md mx-auto">
          <HelpCircle className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="font-semibold text-slate-800">No Inquiries Found</h3>
          <p className="text-xs text-slate-500 mt-1">
            There are currently no open questions or doubt threads from your students.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-[600px]">
          {/* Doubt List */}
          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col">
            <div className="p-4 border-b border-slate-100 bg-slate-50/50">
              <span className="text-xs font-semibold text-slate-500 uppercase">
                All Inquiries ({doubts.length})
              </span>
            </div>
            <div className="divide-y divide-slate-100 overflow-y-auto flex-1 max-h-[600px]">
              {doubts.map((doubt) => {
                const isSelected = selectedDoubt?._id === doubt._id;
                return (
                  <div
                    key={doubt._id}
                    onClick={() => setSelectedDoubt(doubt)}
                    className={`p-4 cursor-pointer transition-colors ${
                      isSelected ? 'bg-emerald-50/70 border-l-4 border-emerald-600' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                        {doubt.courseId?.title || 'General Course'}
                      </span>
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                          doubt.status === 'RESOLVED'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {doubt.status}
                      </span>
                    </div>

                    <p className="text-sm font-semibold text-slate-800 mt-2 line-clamp-2">
                      {doubt.question}
                    </p>

                    <div className="mt-3 flex items-center justify-between text-xs text-slate-400">
                      <span>
                        By {doubt.studentId?.firstName} {doubt.studentId?.lastName}
                      </span>
                      <div className="flex items-center space-x-1">
                        <MessageSquare className="w-3.5 h-3.5" />
                        <span>{doubt.responses?.length || 0}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Conversation Panel */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 flex flex-col overflow-hidden">
            {selectedDoubt ? (
              <>
                {/* Header */}
                <div className="p-5 border-b border-slate-100 flex items-start justify-between bg-slate-50/50">
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                        {selectedDoubt.courseId?.title || 'Course'}
                      </span>
                      <span
                        className={`text-xs px-2.5 py-0.5 rounded-full font-semibold ${
                          selectedDoubt.status === 'RESOLVED'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {selectedDoubt.status}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-slate-900 mt-2">{selectedDoubt.question}</h3>
                    <p className="text-xs text-slate-500 mt-1">
                      Asked by{' '}
                      <span className="font-semibold text-slate-700">
                        {selectedDoubt.studentId?.firstName} {selectedDoubt.studentId?.lastName}
                      </span>{' '}
                      ({selectedDoubt.studentId?.email})
                    </p>
                  </div>
                </div>

                {/* Messages Feed */}
                <div className="flex-1 p-5 overflow-y-auto space-y-4 max-h-[420px] bg-slate-50/30">
                  {selectedDoubt.responses?.map((r: any, rIdx: number) => {
                    const isTeacher = r.senderRole === 'TEACHER';
                    return (
                      <div
                        key={rIdx}
                        className={`flex flex-col ${isTeacher ? 'items-end' : 'items-start'}`}
                      >
                        <div
                          className={`max-w-[80%] rounded-2xl p-4 text-sm ${
                            isTeacher
                              ? 'bg-emerald-600 text-white rounded-br-none shadow-xs'
                              : 'bg-white border border-slate-200 text-slate-800 rounded-bl-none shadow-xs'
                          }`}
                        >
                          <div
                            className={`text-xs font-semibold mb-1 ${
                              isTeacher ? 'text-emerald-100' : 'text-slate-500'
                            }`}
                          >
                            {isTeacher ? 'You (Teacher)' : 'Student'}
                          </div>
                          <p className="whitespace-pre-wrap">{r.message}</p>
                        </div>
                        <span className="text-[10px] text-slate-400 mt-1 px-1">
                          {new Date(r.createdAt).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* Reply Form */}
                <form onSubmit={handleSendReply} className="p-4 border-t border-slate-200 bg-white space-y-3">
                  <textarea
                    rows={3}
                    value={replyMessage}
                    onChange={(e) => setReplyMessage(e.target.value)}
                    placeholder="Type your response to the student..."
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    required
                  />

                  <div className="flex items-center justify-between">
                    <label className="flex items-center space-x-2 text-xs text-slate-600 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={markResolved}
                        onChange={(e) => setMarkResolved(e.target.checked)}
                        className="rounded text-emerald-600 focus:ring-emerald-500"
                      />
                      <span>Mark question as resolved</span>
                    </label>

                    <button
                      type="submit"
                      disabled={submitting || !replyMessage.trim()}
                      className="flex items-center space-x-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl shadow-xs transition-colors disabled:opacity-50"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>{submitting ? 'Sending...' : 'Send Reply'}</span>
                    </button>
                  </div>
                </form>
              </>
            ) : (
              <div className="flex items-center justify-center h-full text-slate-400 text-sm">
                Select an inquiry to view details
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
