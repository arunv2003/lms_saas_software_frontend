import React, { useEffect, useState } from 'react';
import api from '../../services/api.js';
import { useAppSelector } from '../../store/index.js';
import {
  Video,
  Plus,
  Clock,
  Calendar,
  ExternalLink,
  Trash2,
  X,
  AlertCircle,
  Radio,
  Lock,
} from 'lucide-react';

export const TeacherLiveClassesPage: React.FC = () => {
  const tenant = useAppSelector((state) => state.auth.tenant);
  const isLiveDisabled = tenant?.settings?.enableLiveClass === false;

  const [classes, setClasses] = useState<any[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [batches, setBatches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [courseId, setCourseId] = useState('');
  const [batchId, setBatchId] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [meetingLink, setMeetingLink] = useState('');
  const [platform, setPlatform] = useState<'JITSI' | 'ZOOM' | 'GOOGLE_MEET' | 'CUSTOM'>('JITSI');
  const [submitting, setSubmitting] = useState(false);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [classRes, courseRes, batchRes] = await Promise.all([
        api.get('/teacher/live-classes'),
        api.get('/teacher/courses'),
        api.get('/teacher/batches'),
      ]);
      setClasses(classRes.data?.data || []);
      setCourses(courseRes.data?.data || []);
      setBatches(batchRes.data?.data || []);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch live classes.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateLiveClass = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !startTime || !endTime || !meetingLink.trim()) return;

    try {
      setSubmitting(true);
      await api.post('/teacher/live-classes', {
        title: title.trim(),
        courseId: courseId || undefined,
        batchId: batchId || undefined,
        scheduledStartTime: new Date(startTime).toISOString(),
        scheduledEndTime: new Date(endTime).toISOString(),
        meetingLink: meetingLink.trim(),
        platform,
      });

      setModalOpen(false);
      setTitle('');
      setMeetingLink('');
      await fetchData();
      alert('Live class scheduled successfully!');
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to schedule live class.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteClass = async (id: string) => {
    if (!window.confirm('Delete this scheduled live class?')) return;
    try {
      await api.delete(`/teacher/live-classes/${id}`);
      await fetchData();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to delete class.');
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Live Class Sessions</h1>
          <p className="text-sm text-slate-500">
            Schedule live interactive video sessions, launch real-time video rooms, and interact with your batches.
          </p>
        </div>

        <button
          onClick={() => {
            if (isLiveDisabled) {
              alert('Live classes are disabled in your institute subscription package. Please contact your administrator.');
              return;
            }
            setModalOpen(true);
            setMeetingLink(`https://meet.jit.si/LMS_Class_${Date.now()}`);
          }}
          disabled={isLiveDisabled}
          className={`inline-flex items-center space-x-2 px-5 py-3 font-bold text-xs rounded-xl transition shrink-0 ${
            isLiveDisabled
              ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
              : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-md shadow-emerald-600/20'
          }`}
        >
          {isLiveDisabled ? <Lock className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          <span>{isLiveDisabled ? 'Live Classes Disabled' : 'Schedule Live Class'}</span>
        </button>
      </div>

      {isLiveDisabled && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 flex items-center gap-3 text-xs animate-fadeIn">
          <div className="p-2.5 rounded-xl bg-amber-100 text-amber-800 shrink-0">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <span className="font-bold text-amber-950 block text-sm">
              Live Classes Module Restricted by Package
            </span>
            <span className="text-amber-700">
              Your institute's active package (e.g. Starter Tier) does not include interactive video live streaming. Contact your institute administration to upgrade to Growth or Enterprise tier.
            </span>
          </div>
        </div>
      )}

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

      {!loading && !error && classes.length === 0 && (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-12 text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-rose-50 text-rose-500 flex items-center justify-center mx-auto">
            <Video className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h3 className="font-bold text-slate-900 text-base">No live classes scheduled</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Schedule a session using Jitsi, Zoom, or Google Meet to conduct live lectures with your students.
            </p>
          </div>
        </div>
      )}

      {!loading && !error && classes.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {classes.map((lc) => {
            const start = new Date(lc.scheduledStartTime);
            const end = new Date(lc.scheduledEndTime);
            const isLive = new Date() >= start && new Date() <= end;

            return (
              <div
                key={lc._id}
                className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs hover:shadow-md transition flex flex-col justify-between space-y-5"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    {isLive ? (
                      <span className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold bg-rose-500 text-white shadow-xs">
                        <Radio className="w-3 h-3 animate-pulse" />
                        <span>HAPPENING NOW</span>
                      </span>
                    ) : (
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700">
                        {lc.platform || 'JITSI'}
                      </span>
                    )}
                    <button
                      onClick={() => handleDeleteClass(lc._id)}
                      className="p-1 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <h3 className="font-extrabold text-slate-900 text-base leading-snug">{lc.title}</h3>

                  <div className="pt-2 border-t border-slate-100 space-y-1.5 text-xs text-slate-600">
                    <div className="flex items-center space-x-2">
                      <Clock className="w-3.5 h-3.5 text-emerald-600" />
                      <span>
                        {start.toLocaleDateString()} • {start.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    {lc.courseId && (
                      <div className="text-slate-500 truncate">Course: {lc.courseId.title}</div>
                    )}
                    {lc.batchId && (
                      <div className="text-slate-500 truncate">Batch: {lc.batchId.name}</div>
                    )}
                  </div>
                </div>

                <a
                  href={lc.meetingLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center space-x-2 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition shadow-xs shadow-emerald-600/20"
                >
                  <span>Launch Meeting</span>
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            );
          })}
        </div>
      )}

      {/* Schedule Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-extrabold text-base text-slate-900">Schedule Live Class</h3>
              <button onClick={() => setModalOpen(false)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            <form onSubmit={handleCreateLiveClass} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Class Title <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  placeholder="e.g. Weekly Live Q&A and Architecture Review"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Course (Optional)</label>
                  <select
                    value={courseId}
                    onChange={(e) => setCourseId(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                  >
                    <option value="">All Students in Batch</option>
                    {courses.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Batch (Optional)</label>
                  <select
                    value={batchId}
                    onChange={(e) => setBatchId(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                  >
                    <option value="">All Batches</option>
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
                  <label className="block font-bold text-slate-700 mb-1">Start Time <span className="text-red-500">*</span></label>
                  <input
                    type="datetime-local"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">End Time <span className="text-red-500">*</span></label>
                  <input
                    type="datetime-local"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Meeting Link (Jitsi / Zoom) <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  value={meetingLink}
                  onChange={(e) => setMeetingLink(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                  required
                />
              </div>

              <div className="flex justify-end space-x-2 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl font-semibold text-slate-600 border border-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold transition shadow-xs"
                >
                  {submitting ? 'Scheduling...' : 'Confirm Schedule'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
