import React, { useEffect, useState } from 'react';
import api from '../../services/api.js';
import { Users, Calendar, Clock, AlertCircle, BookOpen } from 'lucide-react';

export const TeacherBatchesPage: React.FC = () => {
  const [batches, setBatches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchBatches = async () => {
      try {
        setLoading(true);
        const res = await api.get('/teacher/batches');
        setBatches(res.data?.data || []);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Failed to fetch assigned batches.');
      } finally {
        setLoading(false);
      }
    };
    fetchBatches();
  }, []);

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
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Assigned Batches</h1>
        <p className="text-sm text-slate-500 mt-1">View your assigned classroom cohorts and academic schedules.</p>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm flex items-center space-x-2">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {batches.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center max-w-md mx-auto">
          <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3">
            <Users className="w-6 h-6" />
          </div>
          <h3 className="font-semibold text-slate-800">No Batches Assigned</h3>
          <p className="text-xs text-slate-500 mt-1">
            You do not currently have any student batches linked to your instructor profile.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {batches.map((batch) => (
            <div
              key={batch._id}
              className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between">
                  <div>
                    <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 mb-2">
                      {batch.status || 'ACTIVE'}
                    </span>
                    <h3 className="text-lg font-bold text-slate-900 leading-snug">{batch.name}</h3>
                    <p className="text-xs text-slate-500 font-mono mt-0.5">Code: {batch.code || 'N/A'}</p>
                  </div>
                </div>

                <div className="mt-4 space-y-2 text-xs text-slate-600">
                  <div className="flex items-center space-x-2">
                    <Calendar className="w-4 h-4 text-slate-400" />
                    <span>
                      {batch.startDate ? new Date(batch.startDate).toLocaleDateString() : 'TBD'} –{' '}
                      {batch.endDate ? new Date(batch.endDate).toLocaleDateString() : 'Ongoing'}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Clock className="w-4 h-4 text-slate-400" />
                    <span>Capacity: {batch.capacity || 50} students</span>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-500">Cohort ID</span>
                <span className="font-mono text-slate-700">{batch._id.slice(-6).toUpperCase()}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
