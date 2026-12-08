import React, { useEffect, useState } from 'react';
import api from '../../services/api.js';
import {
  GraduationCap,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Play,
  RotateCcw,
  Check,
  Award,
  ChevronRight,
  ShieldAlert,
  FileText,
  Upload,
  Paperclip,
} from 'lucide-react';

export const StudentExamsPage: React.FC = () => {
  const [exams, setExams] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Active Exam Room
  const [activeExam, setActiveExam] = useState<any>(null);
  const [activeAttempt, setActiveAttempt] = useState<any>(null);
  const [examQuestions, setExamQuestions] = useState<any[]>([]);
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [timeLeftSeconds, setTimeLeftSeconds] = useState<number>(0);
  const [submittingExam, setSubmittingExam] = useState(false);

  // Exam Result Modal / View
  const [examResult, setExamResult] = useState<any>(null);

  const fetchExams = async () => {
    try {
      setLoading(true);
      const res = await api.get('/student/exams');
      setExams(res.data?.data || []);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch examinations.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExams();
  }, []);

  // Timer countdown
  useEffect(() => {
    if (!activeExam || timeLeftSeconds <= 0) return;

    const interval = setInterval(() => {
      setTimeLeftSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          handleSubmitExam(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [activeExam, timeLeftSeconds]);

  const handleStartExam = async (exam: any) => {
    try {
      setLoading(true);
      const res = await api.post(`/assessment/exams/${exam._id}/start`);
      const data = res.data?.data;

      setActiveExam(data.exam);
      setActiveAttempt(data.attempt);
      setExamQuestions(data.questions || []);

      // Calculate remaining seconds from deadline
      const deadlineMs = new Date(data.attempt.deadline).getTime();
      const remainingSeconds = Math.max(0, Math.floor((deadlineMs - Date.now()) / 1000));
      setTimeLeftSeconds(remainingSeconds);

      // Pre-fill existing answers if resuming attempt
      const initialMap: Record<string, any> = {};
      data.attempt.answers?.forEach((ans: any) => {
        initialMap[ans.questionId] = {
          selectedOptionIds: ans.selectedOptionIds || [],
          booleanAnswer: ans.booleanAnswer,
          textAnswer: ans.textAnswer || '',
        };
      });
      setAnswers(initialMap);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to enter exam room.');
    } finally {
      setLoading(false);
    }
  };

  // Option selection handlers
  const handleSingleSelect = (questionId: string, optionId: string) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: {
        ...prev[questionId],
        selectedOptionIds: [optionId],
      },
    }));
  };

  const handleMultiSelectToggle = (questionId: string, optionId: string) => {
    setAnswers((prev) => {
      const currentList: string[] = prev[questionId]?.selectedOptionIds || [];
      const updated = currentList.includes(optionId)
        ? currentList.filter((id) => id !== optionId)
        : [...currentList, optionId];

      return {
        ...prev,
        [questionId]: {
          ...prev[questionId],
          selectedOptionIds: updated,
        },
      };
    });
  };

  const handleBooleanSelect = (questionId: string, val: boolean) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: {
        ...prev[questionId],
        booleanAnswer: val,
      },
    }));
  };

  const handleTextAnswerChange = (questionId: string, text: string) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: {
        ...prev[questionId],
        textAnswer: text,
      },
    }));
  };

  const handleSubmitExam = async (isAutoSubmit = false) => {
    if (!activeAttempt?._id) return;

    if (!isAutoSubmit && !window.confirm('Are you ready to submit your exam? You cannot change your answers after submission.')) {
      return;
    }

    try {
      setSubmittingExam(true);

      const formattedAnswers = Object.entries(answers).map(([qId, val]) => ({
        questionId: qId,
        selectedOptionIds: val.selectedOptionIds,
        booleanAnswer: val.booleanAnswer,
        textAnswer: val.textAnswer,
      }));

      const res = await api.post(`/assessment/attempts/${activeAttempt._id}/submit`, {
        answers: formattedAnswers,
      });

      const submissionData = res.data?.data;
      setActiveExam(null);
      setActiveAttempt(null);
      await fetchExams();

      // Show scorecard
      await handleViewResult(submissionData.submissionId);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to submit exam.');
    } finally {
      setSubmittingExam(false);
    }
  };

  const handleViewResult = async (submissionId: string) => {
    try {
      const res = await api.get(`/assessment/attempts/${submissionId}/result`);
      setExamResult(res.data?.data || null);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to load exam scorecard.');
    }
  };

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* If Inside Active Exam Room */}
      {activeExam ? (
        <div className="space-y-6">
          {/* Sticky Header with Timer */}
          <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 sticky top-4 z-40 shadow-2xl border border-slate-800">
            <div>
              <span className="text-[10px] uppercase font-bold text-indigo-400 tracking-wider">
                Active Assessment Session
              </span>
              <h2 className="text-xl sm:text-2xl font-extrabold text-white">{activeExam.title}</h2>
              <p className="text-xs text-slate-400 mt-1">
                Total Marks: {activeExam.totalMarks} • Passing: {activeExam.passingMarks}
              </p>
            </div>

            <div className="flex items-center space-x-4">
              <div
                className={`flex items-center space-x-2 px-5 py-2.5 rounded-2xl font-mono text-lg font-bold border ${
                  timeLeftSeconds < 180
                    ? 'bg-red-500/20 text-red-400 border-red-500/40 animate-pulse'
                    : 'bg-slate-800 text-emerald-400 border-slate-700'
                }`}
              >
                <Clock className="w-5 h-5 shrink-0" />
                <span>{formatTimer(timeLeftSeconds)}</span>
              </div>

              <button
                onClick={() => handleSubmitExam(false)}
                disabled={submittingExam}
                className="px-6 py-2.5 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white rounded-2xl text-sm font-bold shadow-lg transition-transform active:scale-95 disabled:opacity-50"
              >
                {submittingExam ? 'Submitting...' : 'Turn In Exam'}
              </button>
            </div>
          </div>

          {/* Exam Questions List */}
          <div className="space-y-6">
            {examQuestions.map((q, qIndex) => {
              const currentAns = answers[q._id] || {};
              return (
                <div
                  key={q._id}
                  className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-4"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center space-x-3">
                      <span className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-700 font-extrabold text-sm flex items-center justify-center shrink-0">
                        {qIndex + 1}
                      </span>
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          {q.type?.replace('_', ' ')} • {q.marks} {q.marks === 1 ? 'Mark' : 'Marks'}
                        </span>
                        <h3 className="text-base sm:text-lg font-bold text-slate-900 mt-0.5">
                          {q.questionText}
                        </h3>
                      </div>
                    </div>
                  </div>

                  {/* Render based on Question Type */}
                  {q.type === 'MCQ' && (
                    <div className="space-y-2 pt-2">
                      {q.options?.map((opt: any) => {
                        const isSelected = currentAns.selectedOptionIds?.[0] === opt.id;
                        return (
                          <div
                            key={opt.id}
                            onClick={() => handleSingleSelect(q._id, opt.id)}
                            className={`p-4 rounded-2xl border text-sm flex items-center space-x-3 cursor-pointer transition-all ${
                              isSelected
                                ? 'bg-indigo-50/70 border-indigo-400 text-indigo-900 font-semibold shadow-xs'
                                : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100/70'
                            }`}
                          >
                            <div
                              className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                                isSelected ? 'border-indigo-600 bg-indigo-600' : 'border-slate-300'
                              }`}
                            >
                              {isSelected && <div className="w-2 h-2 rounded-full bg-white" />}
                            </div>
                            <span className="flex-1">{opt.text}</span>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {q.type === 'MULTI_SELECT' && (
                    <div className="space-y-2 pt-2">
                      <p className="text-xs text-indigo-600 font-semibold">
                        Select all options that apply:
                      </p>
                      {q.options?.map((opt: any) => {
                        const isChecked = currentAns.selectedOptionIds?.includes(opt.id);
                        return (
                          <div
                            key={opt.id}
                            onClick={() => handleMultiSelectToggle(q._id, opt.id)}
                            className={`p-4 rounded-2xl border text-sm flex items-center space-x-3 cursor-pointer transition-all ${
                              isChecked
                                ? 'bg-indigo-50/70 border-indigo-400 text-indigo-900 font-semibold shadow-xs'
                                : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100/70'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => {}}
                              className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500"
                            />
                            <span className="flex-1">{opt.text}</span>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {q.type === 'TRUE_FALSE' && (
                    <div className="grid grid-cols-2 gap-4 pt-2">
                      {[
                        { label: 'True', val: true },
                        { label: 'False', val: false },
                      ].map((item) => {
                        const isChosen = currentAns.booleanAnswer === item.val;
                        return (
                          <button
                            key={item.label}
                            type="button"
                            onClick={() => handleBooleanSelect(q._id, item.val)}
                            className={`p-4 rounded-2xl border text-sm font-bold flex items-center justify-center space-x-2 transition-all ${
                              isChosen
                                ? 'bg-indigo-600 text-white border-indigo-600 shadow-md'
                                : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                            }`}
                          >
                            <span>{item.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {q.type === 'SHORT_ANSWER' && (
                    <div className="space-y-3 pt-2">
                      <textarea
                        rows={4}
                        placeholder="Write your explanation or detailed response here..."
                        value={currentAns.textAnswer || ''}
                        onChange={(e) => handleTextAnswerChange(q._id, e.target.value)}
                        className="w-full p-4 border border-slate-300 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-slate-50"
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Bottom Turn-in bar */}
          <div className="p-6 bg-white rounded-3xl border border-slate-200 flex items-center justify-between shadow-xs">
            <span className="text-sm text-slate-500">
              Answered {Object.keys(answers).length} of {examQuestions.length} questions
            </span>
            <button
              onClick={() => handleSubmitExam(false)}
              disabled={submittingExam}
              className="px-8 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl text-sm font-bold shadow-md transition-colors disabled:opacity-50"
            >
              {submittingExam ? 'Submitting...' : 'Finish & Submit Exam'}
            </button>
          </div>
        </div>
      ) : (
        /* Regular Exam Hub View */
        <div className="space-y-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Examinations & Quizzes</h1>
            <p className="text-sm text-slate-500 mt-1">
              Participate in scheduled course evaluations, timed exams, and inspect graded scorecards.
            </p>
          </div>

          {error && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-2xl text-red-700 text-sm flex items-center space-x-2">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {exams.length === 0 ? (
            <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center max-w-md mx-auto">
              <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto mb-3">
                <GraduationCap className="w-6 h-6" />
              </div>
              <h3 className="font-semibold text-slate-800">No Scheduled Exams</h3>
              <p className="text-xs text-slate-500 mt-1">
                There are currently no active or upcoming assessments for your courses.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {exams.map((exam) => (
                <div
                  key={exam._id}
                  className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                        {exam.courseId?.title || 'General Exam'}
                      </span>
                      <span className="text-xs text-slate-400 font-mono">
                        {exam.durationMinutes} mins
                      </span>
                    </div>

                    <div>
                      <h3 className="text-lg font-bold text-slate-900 leading-snug">{exam.title}</h3>
                      <p className="text-xs text-slate-500 line-clamp-2 mt-1">
                        {exam.description || 'Comprehensive evaluation covering course objectives.'}
                      </p>
                    </div>

                    {exam.attempt ? (
                      <div className="p-3 bg-indigo-50/70 rounded-2xl border border-indigo-100 flex items-center justify-between text-xs">
                        <div>
                          <p className="text-[10px] text-slate-500 font-medium">Marks Obtained</p>
                          <p className="text-base font-bold text-slate-900">
                            {exam.attempt.totalScore}{' '}
                            <span className="text-xs font-normal text-slate-400">/ {exam.totalMarks}</span>
                          </p>
                        </div>
                        <div className="text-right">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold ${
                              exam.attempt.passed
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-rose-100 text-rose-800'
                            }`}
                          >
                            {exam.attempt.passed ? 'PASSED' : 'FAILED'} ({exam.attempt.percentage}%)
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100 flex items-center justify-between text-xs font-medium text-slate-600">
                        <span>Total Marks: {exam.totalMarks}</span>
                        <span>Pass Mark: {exam.passingMarks}</span>
                      </div>
                    )}
                  </div>

                  <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                    {exam.attempt ? (
                      <div className="w-full flex items-center justify-center gap-1.5 py-2 px-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-bold">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        <span>Scorecard Issued • {exam.attempt.percentage}%</span>
                      </div>
                    ) : (
                      <button
                        onClick={() => handleStartExam(exam)}
                        className="w-full flex items-center justify-center space-x-2 py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-colors shadow-xs"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>Start Assessment</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Scorecard Modal */}
      {examResult && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border border-slate-100 space-y-6 animate-in fade-in zoom-in-95 duration-150 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <span className="font-bold text-sm text-slate-900">Official Exam Scorecard</span>
              <button
                onClick={() => setExamResult(null)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold"
              >
                Close
              </button>
            </div>

            {!examResult.isResultsReleased ? (
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 text-center space-y-2">
                <ShieldAlert className="w-10 h-10 text-amber-600 mx-auto" />
                <h3 className="font-bold text-amber-900">Results Pending Publication</h3>
                <p className="text-xs text-amber-700 max-w-md mx-auto">
                  Your exam has been submitted and registered. The instructor has configured manual
                  result publication or descriptive evaluation. Marks and correct answers will be
                  released shortly.
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Result Hero Banner */}
                <div
                  className={`p-6 rounded-3xl text-center space-y-2 ${
                    examResult.passed
                      ? 'bg-emerald-50 text-emerald-900 border border-emerald-200'
                      : 'bg-red-50 text-red-900 border border-red-200'
                  }`}
                >
                  <div className="w-12 h-12 rounded-full flex items-center justify-center mx-auto bg-white/80">
                    {examResult.passed ? (
                      <CheckCircle2 className="w-7 h-7 text-emerald-600" />
                    ) : (
                      <XCircle className="w-7 h-7 text-red-600" />
                    )}
                  </div>
                  <h3 className="text-2xl font-black">
                    {examResult.totalScore} / {examResult.maxScore} Marks
                  </h3>
                  <p className="text-xs font-semibold">
                    {examResult.passed ? 'PASSED • CONGRATULATIONS' : 'DID NOT PASS • RETRY AVAILABLE LATER'} (
                    {examResult.percentage}%)
                  </p>
                </div>

                {/* Answers Breakdown */}
                {examResult.answers?.length > 0 && (
                  <div className="space-y-3">
                    <h4 className="font-bold text-xs uppercase text-slate-400 tracking-wider">
                      Question by Question Evaluation
                    </h4>
                    {examResult.answers.map((ans: any, idx: number) => (
                      <div
                        key={idx}
                        className="p-4 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-2 text-xs"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-700">Question {idx + 1}</span>
                          <span
                            className={`font-bold px-2 py-0.5 rounded-full ${
                              ans.marksAwarded > 0
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-red-100 text-red-800'
                            }`}
                          >
                            {ans.marksAwarded} Marks Awarded
                          </span>
                        </div>
                        {ans.teacherFeedback && (
                          <div className="p-2 bg-indigo-50 border border-indigo-200 rounded-xl text-indigo-900">
                            <span className="font-semibold">Instructor Feedback:</span> {ans.teacherFeedback}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
