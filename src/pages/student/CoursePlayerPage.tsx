import React, { useEffect, useState, useRef } from 'react';
import { useParams, NavLink } from 'react-router-dom';
import api from '../../services/api.js';
import {
  Play,
  CheckCircle,
  Lock,
  FileText,
  Video,
  ChevronDown,
  ChevronUp,
  Download,
  Award,
  ArrowLeft,
  MessageSquare,
  Star,
  Send,
  AlertCircle,
  ExternalLink,
  Sparkles,
} from 'lucide-react';

export const CoursePlayerPage: React.FC = () => {
  const { courseId } = useParams<{ courseId: string }>();
  const [data, setData] = useState<any>(null);
  const [currentLesson, setCurrentLesson] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [openChapters, setOpenChapters] = useState<Record<string, boolean>>({});
  const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'DOUBTS' | 'REVIEWS'>('OVERVIEW');
  const [markingComplete, setMarkingComplete] = useState(false);
  const [certificateEarned, setCertificateEarned] = useState(false);

  // Doubt form
  const [doubtTitle, setDoubtTitle] = useState('');
  const [doubtDesc, setDoubtDesc] = useState('');
  const [doubtSubmitting, setDoubtSubmitting] = useState(false);
  const [doubts, setDoubts] = useState<any[]>([]);

  // Review form
  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviews, setReviews] = useState<any[]>([]);

  const videoRef = useRef<HTMLVideoElement>(null);

  const fetchCurriculum = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/student/courses/${courseId}/curriculum`);
      const curriculumData = res.data?.data || null;
      setData(curriculumData);

      // Auto-select first accessible lesson or continue lesson
      if (curriculumData?.curriculum?.length > 0) {
        let firstPlayable: any = null;
        const initialOpenMap: Record<string, boolean> = {};

        for (const chap of curriculumData.curriculum) {
          initialOpenMap[chap._id] = true;
          if (!firstPlayable && chap.lessons?.length > 0) {
            firstPlayable = chap.lessons.find((l: any) => !l.isLocked) || chap.lessons[0];
          }
        }
        setOpenChapters(initialOpenMap);
        if (firstPlayable) {
          selectLesson(firstPlayable._id);
        }
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load course player.');
    } finally {
      setLoading(false);
    }
  };

  const selectLesson = async (lessonId: string) => {
    try {
      const res = await api.get(`/student/lessons/${lessonId}`);
      setCurrentLesson(res.data?.data || null);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load lesson content.');
    }
  };

  const loadDoubtsAndReviews = async () => {
    try {
      const [doubtRes, revRes] = await Promise.all([
        api.get('/student/doubts'),
        api.get(`/student/courses/${courseId}/reviews`),
      ]);
      setDoubts(doubtRes.data?.data || []);
      setReviews(revRes.data?.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (courseId) {
      fetchCurriculum();
      loadDoubtsAndReviews();
    }
  }, [courseId]);

  // Handle Mark as Complete
  const handleMarkAsComplete = async () => {
    if (!currentLesson?.lesson?._id) return;
    try {
      setMarkingComplete(true);
      const res = await api.post(`/student/lessons/${currentLesson.lesson._id}/progress`, {
        completed: true,
      });
      if (res.data?.data?.certificateCreated) {
        setCertificateEarned(true);
      }
      // Refresh curriculum progress
      await fetchCurriculum();
      // Update local lesson state
      if (currentLesson.progress) {
        currentLesson.progress.isCompleted = true;
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to update progress.');
    } finally {
      setMarkingComplete(false);
    }
  };

  // Video progress heartbeat
  const handleTimeUpdate = () => {
    if (videoRef.current && currentLesson?.lesson?._id) {
      const currentSec = Math.floor(videoRef.current.currentTime);
      // Every 15 seconds, ping backend progress
      if (currentSec > 0 && currentSec % 15 === 0) {
        api.post(`/student/lessons/${currentLesson.lesson._id}/progress`, {
          lastWatchedSecond: currentSec,
        }).catch(() => {});
      }
    }
  };

  // Submit Doubt
  const handleSubmitDoubt = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!doubtTitle.trim() || !doubtDesc.trim()) return;
    try {
      setDoubtSubmitting(true);
      await api.post('/student/doubts', {
        courseId,
        title: doubtTitle,
        description: doubtDesc,
      });
      setDoubtTitle('');
      setDoubtDesc('');
      await loadDoubtsAndReviews();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to post inquiry.');
    } finally {
      setDoubtSubmitting(false);
    }
  };

  // Submit Review
  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewText.trim()) return;
    try {
      setReviewSubmitting(true);
      await api.post(`/student/courses/${courseId}/reviews`, {
        rating,
        review: reviewText,
      });
      setReviewText('');
      await loadDoubtsAndReviews();
      alert('Thank you for rating this course!');
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to submit review.');
    } finally {
      setReviewSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[600px]">
        <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 bg-red-50 border border-red-200 rounded-3xl text-red-700 space-y-3 max-w-xl mx-auto my-12 text-center">
        <AlertCircle className="w-10 h-10 mx-auto text-red-500" />
        <h3 className="font-bold text-base">Access Restricted</h3>
        <p className="text-sm">{error}</p>
        <NavLink
          to="/student/courses"
          className="inline-flex items-center space-x-1.5 px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to My Courses</span>
        </NavLink>
      </div>
    );
  }

  const course = data?.course || {};
  const curriculum = data?.curriculum || [];
  const lesson = currentLesson?.lesson;
  const isLessonCompleted = currentLesson?.progress?.isCompleted || false;
  const completionPercentage = data?.completionPercentage || 0;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Breadcrumb & Certificate Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <NavLink
            to="/student/courses"
            className="p-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 transition text-slate-600 shadow-xs"
          >
            <ArrowLeft className="w-4 h-4" />
          </NavLink>
          <div>
            <h1 className="text-xl font-bold text-slate-900 leading-snug">{course.title}</h1>
            <p className="text-xs text-slate-500">
              {lesson ? lesson.title : 'Course Learning Room'}
            </p>
          </div>
        </div>

        {/* Progress Badge */}
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-2 bg-white px-4 py-2 rounded-2xl border border-slate-200 shadow-xs">
            <span className="text-xs text-slate-500 font-medium">Overall Progress:</span>
            <span className="text-sm font-bold text-indigo-600">{completionPercentage}%</span>
            <div className="w-16 bg-slate-100 h-2 rounded-full overflow-hidden">
              <div
                className="bg-indigo-600 h-full rounded-full transition-all"
                style={{ width: `${completionPercentage}%` }}
              />
            </div>
          </div>

          {completionPercentage >= 100 && (
            <NavLink
              to="/student/certificates"
              className="inline-flex items-center space-x-1.5 px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-2xl font-bold text-xs shadow-md transition"
            >
              <Award className="w-4 h-4" />
              <span>Claim Certificate</span>
            </NavLink>
          )}
        </div>
      </div>

      {/* Certificate Alert Banner if just earned */}
      {certificateEarned && (
        <div className="p-4 bg-gradient-to-r from-amber-500 to-amber-600 text-white rounded-2xl shadow-lg flex items-center justify-between animate-in fade-in duration-300">
          <div className="flex items-center space-x-3">
            <Sparkles className="w-6 h-6 text-amber-200" />
            <div>
              <p className="font-bold text-sm">🎉 Congratulations! You have completed 100% of this course!</p>
              <p className="text-xs text-amber-100">Your verified certificate of completion has been issued.</p>
            </div>
          </div>
          <NavLink
            to="/student/certificates"
            className="px-4 py-2 bg-white text-amber-900 rounded-xl text-xs font-bold hover:bg-amber-50 transition shadow-sm shrink-0"
          >
            View Certificate
          </NavLink>
        </div>
      )}

      {/* Main Classroom Layout (Player + Curriculum Sidebar) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Video Player / Material Viewer + Tabs (2 cols) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Media Player Box */}
          <div className="bg-slate-950 rounded-3xl overflow-hidden shadow-xl border border-slate-800">
            {lesson?.contentType === 'VIDEO' ? (
              lesson?.videoUrl ? (
                <div className="relative aspect-video w-full bg-black">
                  <video
                    ref={videoRef}
                    key={lesson.videoUrl}
                    controls
                    autoPlay
                    onTimeUpdate={handleTimeUpdate}
                    className="w-full h-full object-contain"
                  >
                    <source src={lesson.videoUrl} type="video/mp4" />
                    Your browser does not support HTML5 video playback.
                  </video>
                </div>
              ) : (
                <div className="aspect-video flex flex-col items-center justify-center text-slate-400 space-y-2 p-8 text-center">
                  <Video className="w-12 h-12 text-slate-600" />
                  <p className="text-sm font-semibold">Video lecture link not yet uploaded by instructor.</p>
                </div>
              )
            ) : lesson?.contentType === 'DOCUMENT' ? (
              <div className="p-8 sm:p-12 text-center text-white space-y-4">
                <FileText className="w-16 h-16 text-indigo-400 mx-auto" />
                <div className="space-y-1">
                  <h3 className="font-extrabold text-lg">{lesson.title}</h3>
                  <p className="text-xs text-slate-400">Study Guide / PDF Document Material</p>
                </div>
                {lesson.documentUrl && (
                  <a
                    href={lesson.documentUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center space-x-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition shadow-md"
                  >
                    <Download className="w-4 h-4" />
                    <span>Open & Download Document</span>
                  </a>
                )}
              </div>
            ) : (
              <div className="p-8 sm:p-12 text-center text-white space-y-4">
                <ExternalLink className="w-16 h-16 text-indigo-400 mx-auto" />
                <div className="space-y-1">
                  <h3 className="font-extrabold text-lg">{lesson?.title || 'Interactive Lesson'}</h3>
                  <p className="text-xs text-slate-400">External Resource Link</p>
                </div>
                {lesson?.externalLink && (
                  <a
                    href={lesson.externalLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center space-x-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition shadow-md"
                  >
                    <span>Launch Resource</span>
                    <ExternalLink className="w-4 h-4" />
                  </a>
                )}
              </div>
            )}

            {/* Lesson Control Bar */}
            <div className="p-4 bg-slate-900 border-t border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-bold text-white leading-tight">
                  {lesson?.title || 'Select a lesson'}
                </h2>
                <p className="text-xs text-slate-400">
                  {lesson?.contentType} {lesson?.videoDurationSeconds ? `• ${Math.round(lesson.videoDurationSeconds / 60)} mins` : ''}
                </p>
              </div>

              {lesson && (
                <button
                  onClick={handleMarkAsComplete}
                  disabled={markingComplete || isLessonCompleted}
                  className={`inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl font-bold text-xs transition shadow-xs ${
                    isLessonCompleted
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 cursor-default'
                      : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-600/30'
                  }`}
                >
                  <CheckCircle className="w-4 h-4" />
                  <span>
                    {isLessonCompleted
                      ? 'Lesson Completed'
                      : markingComplete
                      ? 'Updating...'
                      : 'Mark as Completed'}
                  </span>
                </button>
              )}
            </div>
          </div>

          {/* Classroom Tabs (Overview, Doubts, Reviews) */}
          <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-6">
            <div className="flex items-center space-x-4 border-b border-slate-100 pb-3">
              <button
                onClick={() => setActiveTab('OVERVIEW')}
                className={`text-sm font-bold pb-2 transition border-b-2 ${
                  activeTab === 'OVERVIEW'
                    ? 'border-indigo-600 text-indigo-600'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                Course Overview
              </button>
              <button
                onClick={() => setActiveTab('DOUBTS')}
                className={`text-sm font-bold pb-2 transition border-b-2 flex items-center space-x-1.5 ${
                  activeTab === 'DOUBTS'
                    ? 'border-indigo-600 text-indigo-600'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <MessageSquare className="w-4 h-4" />
                <span>Discussion & Doubts</span>
              </button>
              <button
                onClick={() => setActiveTab('REVIEWS')}
                className={`text-sm font-bold pb-2 transition border-b-2 flex items-center space-x-1.5 ${
                  activeTab === 'REVIEWS'
                    ? 'border-indigo-600 text-indigo-600'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <Star className="w-4 h-4" />
                <span>Reviews & Ratings</span>
              </button>
            </div>

            {/* TAB 1: Overview */}
            {activeTab === 'OVERVIEW' && (
              <div className="space-y-4 text-slate-700 text-sm leading-relaxed">
                <h4 className="font-bold text-slate-900 text-base">About this Course</h4>
                <p>{course.description || 'Comprehensive curriculum with practical hands-on exercises.'}</p>
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex flex-wrap gap-4 text-xs">
                  <div>
                    <span className="text-slate-400 block font-medium">Difficulty Level</span>
                    <span className="font-bold text-slate-800">{course.level || 'Beginner'}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block font-medium">Total Chapters</span>
                    <span className="font-bold text-slate-800">{curriculum.length} Chapters</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block font-medium">Category</span>
                    <span className="font-bold text-slate-800">{course.categoryId?.name || 'General'}</span>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: Doubts & Forum */}
            {activeTab === 'DOUBTS' && (
              <div className="space-y-6">
                <form onSubmit={handleSubmitDoubt} className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-3">
                  <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider">Ask Your Instructor</h4>
                  <input
                    type="text"
                    placeholder="Short topic or question summary..."
                    value={doubtTitle}
                    onChange={(e) => setDoubtTitle(e.target.value)}
                    className="w-full px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                    required
                  />
                  <textarea
                    rows={3}
                    placeholder="Describe your doubt in detail..."
                    value={doubtDesc}
                    onChange={(e) => setDoubtDesc(e.target.value)}
                    className="w-full px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                    required
                  />
                  <button
                    type="submit"
                    disabled={doubtSubmitting}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition flex items-center space-x-1.5 shadow-xs"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{doubtSubmitting ? 'Posting...' : 'Post Question'}</span>
                  </button>
                </form>

                <div className="space-y-3">
                  {doubts.length === 0 ? (
                    <div className="text-center text-xs text-slate-400 py-6">
                      No questions asked yet. Be the first to ask!
                    </div>
                  ) : (
                    doubts.map((d: any) => (
                      <div key={d._id} className="p-4 rounded-2xl border border-slate-100 bg-white space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-xs text-slate-900">{d.question}</span>
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            d.status === 'RESOLVED' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                          }`}>
                            {d.status}
                          </span>
                        </div>
                        {d.responses?.map((r: any, idx: number) => (
                          <div key={idx} className="mt-2 p-3 bg-indigo-50/50 rounded-xl border border-indigo-100/60 text-xs text-slate-700">
                            <span className="font-bold text-indigo-700 block mb-1">
                              {r.senderRole === 'TEACHER' ? 'Instructor Response' : 'Reply'}:
                            </span>
                            {r.message}
                          </div>
                        ))}
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* TAB 3: Reviews */}
            {activeTab === 'REVIEWS' && (
              <div className="space-y-6">
                <form onSubmit={handleSubmitReview} className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-3">
                  <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider">Leave a Review</h4>
                  <div className="flex items-center space-x-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        type="button"
                        key={star}
                        onClick={() => setRating(star)}
                        className="text-amber-400 hover:scale-110 transition"
                      >
                        <Star className={`w-5 h-5 ${star <= rating ? 'fill-amber-400' : 'text-slate-300'}`} />
                      </button>
                    ))}
                    <span className="text-xs font-bold text-slate-700 ml-2">{rating} / 5 Stars</span>
                  </div>
                  <textarea
                    rows={2}
                    placeholder="Share your experience and thoughts about this course..."
                    value={reviewText}
                    onChange={(e) => setReviewText(e.target.value)}
                    className="w-full px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                    required
                  />
                  <button
                    type="submit"
                    disabled={reviewSubmitting}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition shadow-xs"
                  >
                    {reviewSubmitting ? 'Submitting...' : 'Submit Review'}
                  </button>
                </form>

                <div className="space-y-3">
                  {reviews.length === 0 ? (
                    <div className="text-center text-xs text-slate-400 py-6">
                      No student reviews submitted yet.
                    </div>
                  ) : (
                    reviews.map((rev: any) => (
                      <div key={rev._id} className="p-4 rounded-2xl border border-slate-100 bg-white space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-xs text-slate-900">
                            {rev.studentId?.firstName} {rev.studentId?.lastName}
                          </span>
                          <div className="flex items-center space-x-0.5 text-amber-400">
                            {[...Array(rev.rating || 5)].map((_, i) => (
                              <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                            ))}
                          </div>
                        </div>
                        <p className="text-xs text-slate-600">{rev.review}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Course Curriculum Sidebar (1 col) */}
        <div className="space-y-4">
          <div className="bg-white rounded-3xl border border-slate-200/80 p-5 shadow-xs space-y-4 sticky top-24">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="font-extrabold text-sm text-slate-900">Curriculum Content</h3>
              <span className="text-xs text-slate-500 font-medium">
                {curriculum.reduce((acc: number, c: any) => acc + (c.lessons?.length || 0), 0)} Lessons
              </span>
            </div>

            <div className="space-y-3 max-h-[calc(100vh-220px)] overflow-y-auto pr-1">
              {curriculum.map((chap: any, chapIdx: number) => {
                const isOpen = openChapters[chap._id] !== false;
                return (
                  <div key={chap._id} className="border border-slate-200/60 rounded-2xl overflow-hidden bg-slate-50/50">
                    <button
                      onClick={() => setOpenChapters({ ...openChapters, [chap._id]: !isOpen })}
                      className="w-full px-4 py-3 bg-slate-100/70 hover:bg-slate-100 transition flex items-center justify-between text-left"
                    >
                      <div className="truncate pr-2">
                        <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
                          Module {chapIdx + 1}
                        </span>
                        <span className="text-xs font-bold text-slate-800 truncate block">
                          {chap.title}
                        </span>
                      </div>
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                      )}
                    </button>

                    {isOpen && (
                      <div className="divide-y divide-slate-100 bg-white">
                        {chap.lessons?.map((les: any, lesIdx: number) => {
                          const isCurrent = lesson?._id === les._id;
                          return (
                            <button
                              key={les._id}
                              onClick={() => !les.isLocked && selectLesson(les._id)}
                              disabled={les.isLocked}
                              className={`w-full px-4 py-3 flex items-center justify-between text-left transition ${
                                isCurrent
                                  ? 'bg-indigo-50/80 text-indigo-900 font-bold'
                                  : les.isLocked
                                  ? 'opacity-60 cursor-not-allowed text-slate-400'
                                  : 'hover:bg-slate-50 text-slate-700'
                              }`}
                            >
                              <div className="flex items-center space-x-2.5 truncate pr-2">
                                {les.isCompleted ? (
                                  <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                                ) : les.isLocked ? (
                                  <Lock className="w-4 h-4 text-slate-400 shrink-0" />
                                ) : (
                                  <Play className={`w-4 h-4 ${isCurrent ? 'text-indigo-600' : 'text-slate-400'} shrink-0`} />
                                )}
                                <span className="text-xs truncate">
                                  {lesIdx + 1}. {les.title}
                                </span>
                              </div>
                              <span className="text-[10px] text-slate-400 shrink-0 uppercase font-semibold">
                                {les.contentType === 'VIDEO' ? 'Video' : 'Doc'}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
