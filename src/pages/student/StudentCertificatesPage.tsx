import React, { useEffect, useState } from 'react';
import api from '../../services/api.js';
import {
  Award,
  Download,
  Printer,
  ShieldCheck,
  Calendar,
  AlertCircle,
  Sparkles,
  X,
} from 'lucide-react';
import { useAppSelector } from '../../store/index.js';

export const StudentCertificatesPage: React.FC = () => {
  const { user, tenant } = useAppSelector((state) => state.auth);
  const [certs, setCerts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCert, setSelectedCert] = useState<any>(null);

  useEffect(() => {
    const fetchCertificates = async () => {
      try {
        setLoading(true);
        const res = await api.get('/student/certificates');
        setCerts(res.data?.data || []);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Failed to fetch certificates.');
      } finally {
        setLoading(false);
      }
    };
    fetchCertificates();
  }, []);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Accredited Certificates</h1>
        <p className="text-sm text-slate-500">
          Official verified course completion credentials earned by completing 100% of curriculum requirements.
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

      {!loading && !error && certs.length === 0 && (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-12 text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-amber-50 text-amber-500 flex items-center justify-center mx-auto">
            <Award className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h3 className="font-bold text-slate-900 text-base">No certificates earned yet</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Complete 100% of all video lectures, tasks, and quizzes in an enrolled course to unlock your official verified certificate!
            </p>
          </div>
        </div>
      )}

      {!loading && !error && certs.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {certs.map((c) => (
            <div
              key={c._id}
              className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs hover:shadow-md transition flex flex-col justify-between space-y-5 group"
            >
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-500 to-amber-600 text-white flex items-center justify-center shadow-md">
                  <Award className="w-6 h-6" />
                </div>

                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                    Official Credential
                  </span>
                  <h3 className="font-extrabold text-base text-slate-900 leading-snug group-hover:text-indigo-600 transition">
                    {c.courseId?.title || 'Course Certificate'}
                  </h3>
                </div>

                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-1 text-xs">
                  <div className="flex items-center justify-between text-slate-500">
                    <span>Credential ID:</span>
                    <span className="font-mono font-bold text-slate-700">{c.certificateNumber}</span>
                  </div>
                  <div className="flex items-center justify-between text-slate-500">
                    <span>Issue Date:</span>
                    <span className="font-medium text-slate-700">
                      {new Date(c.issueDate).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </div>

              <button
                onClick={() => setSelectedCert(c)}
                className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition flex items-center justify-center space-x-2 shadow-xs"
              >
                <Award className="w-4 h-4 text-amber-400" />
                <span>View & Print Certificate</span>
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Printable Certificate Modal */}
      {selectedCert && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-3xl w-full p-6 sm:p-10 shadow-2xl border border-slate-100 space-y-6 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <span className="font-bold text-sm text-slate-900">Certificate Preview</span>
              <div className="flex items-center space-x-2">
                <button
                  onClick={handlePrint}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center space-x-1.5 shadow-xs"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print Certificate</span>
                </button>
                <button
                  onClick={() => setSelectedCert(null)}
                  className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Certificate Canvas / Frame */}
            <div className="border-8 border-double border-slate-900 p-8 sm:p-12 text-center bg-radial from-amber-50/40 to-white rounded-2xl relative space-y-6 shadow-inner print:m-0 print:border-4">
              <div className="w-16 h-16 rounded-full bg-amber-500/10 border-2 border-amber-500 text-amber-600 flex items-center justify-center mx-auto shadow-sm">
                <Award className="w-8 h-8" />
              </div>

              <div className="space-y-1">
                <h2 className="font-serif text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-wide uppercase">
                  Certificate of Completion
                </h2>
                <p className="text-xs text-slate-500 uppercase tracking-widest font-semibold">
                  This is proudly presented to
                </p>
              </div>

              <div className="text-2xl sm:text-3xl font-serif font-black text-indigo-950 border-b-2 border-slate-300 pb-2 inline-block px-8">
                {user?.firstName} {user?.lastName}
              </div>

              <p className="text-sm text-slate-600 max-w-lg mx-auto leading-relaxed">
                For successfully fulfilling and completing 100% of the rigorous curriculum, practical assignments, and assessments for the course:
              </p>

              <div className="text-lg sm:text-xl font-bold text-slate-900">
                "{selectedCert.courseId?.title}"
              </div>

              <div className="pt-8 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
                <div className="text-left">
                  <span className="block font-bold text-slate-800">
                    {tenant?.name || 'Academic Faculty'}
                  </span>
                  <span>Authorized Signature</span>
                </div>

                <div className="flex items-center space-x-1.5 text-emerald-700 font-semibold bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-200">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Verified Credential: {selectedCert.certificateNumber}</span>
                </div>

                <div className="text-right">
                  <span className="block font-bold text-slate-800">
                    {new Date(selectedCert.issueDate).toLocaleDateString()}
                  </span>
                  <span>Date of Issue</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
