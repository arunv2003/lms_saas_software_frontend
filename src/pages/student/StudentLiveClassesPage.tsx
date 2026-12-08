import React, { useEffect, useState } from 'react';
import api from '../../services/api.js';
import { useAppSelector } from '../../store/index.js';
import {
  Video,
  Clock,
  Calendar,
  ExternalLink,
  AlertCircle,
  Radio,
  Lock,
} from 'lucide-react';

export const StudentLiveClassesPage: React.FC = () => {
  const tenant = useAppSelector((state) => state.auth.tenant);
  const isLiveDisabled = tenant?.settings?.enableLiveClass === false;

  const [classes, setClasses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchClasses = async () => {
      try {
        setLoading(true);
        const res = await api.get('/student/live-classes');
        setClasses(res.data?.data || []);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Failed to fetch live classes.');
      } finally {
        setLoading(false);
      }
    };
    fetchClasses();
  }, []);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Live Interactive Classes</h1>
        <p className="text-sm text-slate-500">
          Join scheduled video classroom sessions, ask live questions, and collaborate with your instructors.
        </p>
      </div>

      {isLiveDisabled && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 flex items-center gap-3 text-xs animate-fadeIn">
          <div className="p-2.5 rounded-xl bg-amber-100 text-amber-800 shrink-0">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <span className="font-bold text-amber-950 block text-sm">
              Live Classroom Not Available in Current Plan
            </span>
            <span className="text-amber-700">
              Your institute has not activated interactive live classes for this tier. Please contact your institute administration for details.
            </span>
          </div>
        </div>
      )}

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

      {!loading && !error && classes.length === 0 && (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-12 text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-rose-50 text-rose-500 flex items-center justify-center mx-auto">
            <Video className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h3 className="font-bold text-slate-900 text-base">No live classes scheduled</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Check back soon! Your teachers will post scheduled live lecture links for your enrolled batches.
            </p>
          </div>
        </div>
      )}

      {!loading && !error && classes.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {classes.map((lc) => {
            const startTime = new Date(lc.scheduledStartTime);
            const endTime = new Date(lc.scheduledEndTime);
            const isLiveNow = new Date() >= startTime && new Date() <= endTime;

            return (
              <div
                key={lc._id}
                className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs hover:shadow-md transition flex flex-col justify-between space-y-5"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    {isLiveNow ? (
                      <span className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold bg-rose-500 text-white shadow-xs">
                        <Radio className="w-3 h-3 animate-pulse" />
                        <span>HAPPENING NOW</span>
                      </span>
                    ) : (
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700">
                        {lc.platform || 'JITSI'}
                      </span>
                    )}
                    <span className="text-xs font-semibold text-slate-400">
                      {startTime.toLocaleDateString()}
                    </span>
                  </div>

                  <h3 className="font-extrabold text-slate-900 text-base leading-snug">{lc.title}</h3>
                  {lc.description && (
                    <p className="text-xs text-slate-500 line-clamp-2">{lc.description}</p>
                  )}

                  <div className="pt-2 border-t border-slate-100 space-y-1.5 text-xs text-slate-600">
                    <div className="flex items-center space-x-2">
                      <Clock className="w-3.5 h-3.5 text-indigo-500" />
                      <span>
                        {startTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} -{' '}
                        {endTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    {lc.courseId && (
                      <div className="flex items-center space-x-2">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        <span className="font-medium text-slate-700 truncate">
                          Course: {lc.courseId.title}
                        </span>
                      </div>
                    )}
                    {lc.instructorId && (
                      <div className="text-[11px] text-slate-400">
                        Instructor: {lc.instructorId.firstName} {lc.instructorId.lastName}
                      </div>
                    )}
                  </div>
                </div>

                <a
                  href={lc.meetingLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`w-full inline-flex items-center justify-center space-x-2 py-3 rounded-xl font-bold text-xs transition shadow-xs ${
                    isLiveNow
                      ? 'bg-rose-600 hover:bg-rose-700 text-white shadow-rose-600/20'
                      : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-600/20'
                  }`}
                >
                  <span>{isLiveNow ? 'Join Live Room' : 'Open Class Link'}</span>
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
