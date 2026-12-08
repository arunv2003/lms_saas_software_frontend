import React, { useEffect, useState } from 'react';
import api from '../../services/api.js';
import {
  BookOpen,
  Plus,
  Play,
  FileText,
  Upload,
  Trash2,
  X,
  AlertCircle,
  FolderPlus,
  Video,
  Check,
} from 'lucide-react';
import { FileUpload } from '../../components/common/FileUpload.js';

export const TeacherCoursesPage: React.FC = () => {
  const [courses, setCourses] = useState<any[]>([]);
  const [selectedCourse, setSelectedCourse] = useState<any>(null);
  const [chapters, setChapters] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Chapter Modal
  const [chapterModalOpen, setChapterModalOpen] = useState(false);
  const [chapterTitle, setChapterTitle] = useState('');
  const [chapterOrder, setChapterOrder] = useState(0);

  // Lesson Modal
  const [lessonModalOpen, setLessonModalOpen] = useState(false);
  const [selectedChapterId, setSelectedChapterId] = useState('');
  const [lessonTitle, setLessonTitle] = useState('');
  const [contentType, setContentType] = useState<'VIDEO' | 'DOCUMENT' | 'LINK'>('VIDEO');
  const [videoUrl, setVideoUrl] = useState('');
  const [documentUrl, setDocumentUrl] = useState('');
  const [externalLink, setExternalLink] = useState('');
  const [durationMinutes, setDurationMinutes] = useState(15);
  const [isFreePreview, setIsFreePreview] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [savingLesson, setSavingLesson] = useState(false);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      const res = await api.get('/teacher/courses');
      const list = res.data?.data || [];
      setCourses(list);
      if (list.length > 0 && !selectedCourse) {
        selectCourse(list[0]);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch courses.');
    } finally {
      setLoading(false);
    }
  };

  const selectCourse = async (course: any) => {
    setSelectedCourse(course);
    try {
      const res = await api.get(`/teacher/courses/${course._id}/chapters`);
      const chaps = res.data?.data || [];
      // Fetch lessons for each chapter
      const populated = await Promise.all(
        chaps.map(async (c: any) => {
          const lRes = await api.get(`/teacher/chapters/${c._id}/lessons`);
          return { ...c, lessons: lRes.data?.data || [] };
        })
      );
      setChapters(populated);
    } catch (err: any) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  const handleCreateChapter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chapterTitle.trim() || !selectedCourse) return;
    try {
      await api.post('/teacher/chapters', {
        courseId: selectedCourse._id,
        title: chapterTitle.trim(),
        orderIndex: Number(chapterOrder),
      });
      setChapterModalOpen(false);
      setChapterTitle('');
      await selectCourse(selectedCourse);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to create chapter.');
    }
  };

  const handleDeleteChapter = async (chapterId: string) => {
    if (!window.confirm('Are you sure you want to delete this chapter and all its lessons?')) return;
    try {
      await api.delete(`/teacher/chapters/${chapterId}`);
      await selectCourse(selectedCourse);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to delete chapter.');
    }
  };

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
      const uploadedUrl = res.data?.data?.url;
      if (contentType === 'VIDEO') setVideoUrl(uploadedUrl);
      else setDocumentUrl(uploadedUrl);
      alert('File uploaded successfully!');
    } catch (err: any) {
      alert(err.response?.data?.message || 'File upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleCreateLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lessonTitle.trim() || !selectedChapterId || !selectedCourse) return;

    try {
      setSavingLesson(true);
      await api.post('/teacher/lessons', {
        courseId: selectedCourse._id,
        chapterId: selectedChapterId,
        title: lessonTitle.trim(),
        contentType,
        videoUrl: contentType === 'VIDEO' ? videoUrl : undefined,
        videoDurationSeconds: contentType === 'VIDEO' ? durationMinutes * 60 : undefined,
        documentUrl: contentType === 'DOCUMENT' ? documentUrl : undefined,
        externalLink: contentType === 'LINK' ? externalLink : undefined,
        isFreePreview,
        orderIndex: 0,
      });

      setLessonModalOpen(false);
      setLessonTitle('');
      setVideoUrl('');
      setDocumentUrl('');
      setExternalLink('');
      await selectCourse(selectedCourse);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to add lesson.');
    } finally {
      setSavingLesson(false);
    }
  };

  const handleDeleteLesson = async (lessonId: string) => {
    if (!window.confirm('Delete this lesson?')) return;
    try {
      await api.delete(`/teacher/lessons/${lessonId}`);
      await selectCourse(selectedCourse);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to delete lesson.');
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Course Curriculum Builder</h1>
          <p className="text-sm text-slate-500">
            Structure your assigned course into modules, upload video lectures, and publish study materials.
          </p>
        </div>

        {selectedCourse && (
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setChapterModalOpen(true)}
              className="inline-flex items-center space-x-2 px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl transition shadow-xs"
            >
              <FolderPlus className="w-4 h-4" />
              <span>Add Chapter</span>
            </button>
          </div>
        )}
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

      {!loading && !error && courses.length === 0 && (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-12 text-center text-xs text-slate-400">
          No courses currently assigned to you. Contact your institute admin.
        </div>
      )}

      {!loading && !error && courses.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Left Column: Course Selector (1 col) */}
          <div className="space-y-3">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
              Assigned Courses ({courses.length})
            </span>
            <div className="space-y-2">
              {courses.map((c) => {
                const isSelected = selectedCourse?._id === c._id;
                return (
                  <button
                    key={c._id}
                    onClick={() => selectCourse(c)}
                    className={`w-full text-left p-4 rounded-2xl border transition ${
                      isSelected
                        ? 'bg-emerald-600 text-white border-emerald-600 shadow-md shadow-emerald-600/20'
                        : 'bg-white text-slate-700 border-slate-200/80 hover:bg-slate-50'
                    }`}
                  >
                    <span className={`text-[10px] font-bold uppercase tracking-wider block mb-1 ${
                      isSelected ? 'text-emerald-200' : 'text-slate-400'
                    }`}>
                      {c.level || 'Course'}
                    </span>
                    <span className="font-bold text-sm line-clamp-1">{c.title}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Column: Chapters & Lessons (3 cols) */}
          <div className="lg:col-span-3 space-y-5">
            {chapters.length === 0 ? (
              <div className="bg-white rounded-3xl border border-slate-200/80 p-12 text-center space-y-3">
                <FolderPlus className="w-12 h-12 text-slate-300 mx-auto" />
                <h3 className="font-bold text-slate-800 text-base">Curriculum is Empty</h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Click "Add Chapter" to create your first module and begin publishing video lessons.
                </p>
                <button
                  onClick={() => setChapterModalOpen(true)}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition"
                >
                  Create Module
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {chapters.map((chap, chapIdx) => (
                  <div
                    key={chap._id}
                    className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-4"
                  >
                    <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                      <div>
                        <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                          Module {chapIdx + 1}
                        </span>
                        <h3 className="font-extrabold text-base text-slate-900">{chap.title}</h3>
                      </div>
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => {
                            setSelectedChapterId(chap._id);
                            setLessonModalOpen(true);
                          }}
                          className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-lg text-xs font-bold transition flex items-center space-x-1"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add Lesson</span>
                        </button>
                        <button
                          onClick={() => handleDeleteChapter(chap._id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Lessons list */}
                    {chap.lessons?.length === 0 ? (
                      <div className="text-center py-4 text-xs text-slate-400">
                        No lessons added to this chapter yet.
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {chap.lessons.map((les: any, lesIdx: number) => (
                          <div
                            key={les._id}
                            className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between text-xs font-medium text-slate-800"
                          >
                            <div className="flex items-center space-x-3">
                              {les.contentType === 'VIDEO' ? (
                                <Video className="w-4 h-4 text-indigo-600" />
                              ) : (
                                <FileText className="w-4 h-4 text-emerald-600" />
                              )}
                              <span>
                                {lesIdx + 1}. {les.title}
                              </span>
                              {les.isFreePreview && (
                                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800">
                                  FREE PREVIEW
                                </span>
                              )}
                            </div>
                            <button
                              onClick={() => handleDeleteLesson(les._id)}
                              className="text-slate-400 hover:text-red-600 transition"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Chapter Modal */}
      {chapterModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-extrabold text-base text-slate-900">Add New Chapter / Module</h3>
              <button onClick={() => setChapterModalOpen(false)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            <form onSubmit={handleCreateChapter} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Module Title <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  placeholder="e.g. Module 1: Introduction to React"
                  value={chapterTitle}
                  onChange={(e) => setChapterTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                  required
                />
              </div>
              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setChapterModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 border border-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold"
                >
                  Save Module
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Lesson Modal */}
      {lessonModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-extrabold text-base text-slate-900">Add Lesson to Chapter</h3>
              <button onClick={() => setLessonModalOpen(false)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            <form onSubmit={handleCreateLesson} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Lesson Title <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  placeholder="e.g. Understanding Props & State"
                  value={lessonTitle}
                  onChange={(e) => setLessonTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Content Type</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['VIDEO', 'DOCUMENT', 'LINK'] as const).map((type) => (
                    <button
                      type="button"
                      key={type}
                      onClick={() => setContentType(type)}
                      className={`py-2 rounded-xl border font-bold text-center transition ${
                        contentType === type
                          ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                          : 'bg-white border-slate-200 text-slate-600'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              {/* Upload file */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Upload File from Computer (Video MP4 or PDF Document)
                </label>
                <div className="flex items-center space-x-2">
                  <input
                    type="file"
                    onChange={handleFileUpload}
                    className="file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100 cursor-pointer"
                  />
                  {uploading && (
                    <div className="w-4 h-4 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin" />
                  )}
                </div>
              </div>

              {contentType === 'VIDEO' && (
                <>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Or Video Lecture URL</label>
                    <input
                      type="text"
                      placeholder="https://... or /uploads/..."
                      value={videoUrl}
                      onChange={(e) => setVideoUrl(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Duration (Minutes)</label>
                    <input
                      type="number"
                      value={durationMinutes}
                      onChange={(e) => setDurationMinutes(Number(e.target.value))}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                      min={1}
                    />
                  </div>
                </>
              )}

              {contentType === 'DOCUMENT' && (
                <div>
                  <FileUpload
                    label="Lesson Document / Notes (PDF, Word, etc.)"
                    value={documentUrl}
                    onChange={(url) => setDocumentUrl(url)}
                    category="document"
                    compact={true}
                    helperText="Upload lecture notes, assignment sheets, or reference PDFs"
                  />
                </div>
              )}

              {contentType === 'LINK' && (
                <div>
                  <label className="block font-bold text-slate-700 mb-1">External Resource URL</label>
                  <input
                    type="text"
                    placeholder="https://..."
                    value={externalLink}
                    onChange={(e) => setExternalLink(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                  />
                </div>
              )}

              <div className="flex items-center space-x-2 pt-2">
                <input
                  type="checkbox"
                  id="previewCheckbox"
                  checked={isFreePreview}
                  onChange={(e) => setIsFreePreview(e.target.checked)}
                  className="rounded text-emerald-600 focus:ring-emerald-500"
                />
                <label htmlFor="previewCheckbox" className="font-semibold text-slate-700">
                  Allow Free Preview (accessible without course enrollment)
                </label>
              </div>

              <div className="flex justify-end space-x-2 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setLessonModalOpen(false)}
                  className="px-4 py-2 rounded-xl font-semibold text-slate-600 border border-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingLesson || uploading}
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold transition shadow-xs"
                >
                  {savingLesson ? 'Saving...' : 'Add Lesson'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
