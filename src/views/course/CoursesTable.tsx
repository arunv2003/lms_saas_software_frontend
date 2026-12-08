import React, { useState } from 'react';
import { BookOpen, Trash2, Layers, X, Check, GraduationCap, Eye } from 'lucide-react';

export interface CourseSemesterItem {
  semesterNumber: number;
  title?: string;
  subjectIds?: Array<{
    _id: string;
    name: string;
    code: string;
    department?: string;
  }>;
}

export interface CourseItem {
  _id: string;
  title: string;
  slug: string;
  description: string;
  totalSemesters?: number;
  semesters?: CourseSemesterItem[];
  subject?: string;
  subjects?: string[];
  subjectId?: {
    _id: string;
    name: string;
    code: string;
    department?: string;
  };
  subjectIds?: Array<{
    _id: string;
    name: string;
    code: string;
    department?: string;
  }>;
  level: string;
  status: string;
  pricing: {
    isFree: boolean;
    price: number;
    offerPrice?: number;
    currency: string;
  };
  createdAt?: string;
}

export interface CoursesTableProps {
  courses: CourseItem[];
  loading: boolean;
  onDeleteCourse: (id: string) => void;
}

export const CoursesTable: React.FC<CoursesTableProps> = ({
  courses,
  loading,
  onDeleteCourse,
}) => {
  const [selectedCurriculumCourse, setSelectedCurriculumCourse] = useState<CourseItem | null>(null);

  if (loading) {
    return (
      <div className="p-12 text-center text-slate-400 text-sm">
        Loading degree courses...
      </div>
    );
  }

  if (courses.length === 0) {
    return (
      <div className="py-12 flex flex-col items-center justify-center text-center p-4">
        <BookOpen className="w-12 h-12 text-slate-300 mb-3" />
        <p className="text-base font-semibold text-slate-700">No courses published yet</p>
        <p className="text-xs text-slate-400 mt-1 max-w-sm">
          Create your first academy degree program to configure semesters and curriculum subjects.
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/75 border-b border-slate-200 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
              <th className="py-3.5 px-5 min-w-[240px]">Program & Semesters</th>
              <th className="py-3.5 px-5 min-w-[280px]">Curriculum & Subjects</th>
              <th className="py-3.5 px-5 min-w-[180px]">Pricing & Offer</th>
              <th className="py-3.5 px-5 min-w-[110px]">Status</th>
              <th className="py-3.5 px-5 min-w-[110px]">Created Date</th>
              <th className="py-3.5 px-5 text-right min-w-[90px]">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs">
            {courses.map((course) => {
              const hasOffer =
                course.pricing.offerPrice !== undefined &&
                course.pricing.offerPrice !== null &&
                course.pricing.offerPrice < course.pricing.price &&
                course.pricing.offerPrice > 0;

              const isFree =
                course.pricing.isFree ||
                (!course.pricing.price && !course.pricing.offerPrice);

              const discountPercent = hasOffer
                ? Math.round(
                    ((course.pricing.price - (course.pricing.offerPrice || 0)) /
                      course.pricing.price) *
                      100
                  )
                : 0;

              // Extract subject names across semesters or flat subjectIds
              const allSubjectNames: string[] = [];
              if (course.semesters && course.semesters.length > 0) {
                course.semesters.forEach((sem) => {
                  sem.subjectIds?.forEach((sub: any) => {
                    const name = sub?.name || sub;
                    if (name && !allSubjectNames.includes(name)) {
                      allSubjectNames.push(name);
                    }
                  });
                });
              }
              if (allSubjectNames.length === 0 && course.subjectIds) {
                course.subjectIds.forEach((sub: any) => {
                  const name = sub?.name || sub;
                  if (name && !allSubjectNames.includes(name)) {
                    allSubjectNames.push(name);
                  }
                });
              }
              if (allSubjectNames.length === 0 && course.subjects) {
                course.subjects.forEach((name) => {
                  if (name && !allSubjectNames.includes(name)) {
                    allSubjectNames.push(name);
                  }
                });
              }

              const totalSemesters = course.totalSemesters || 1;
              const activeSemestersWithSubs =
                course.semesters?.filter((s) => s.subjectIds && s.subjectIds.length > 0) || [];

              return (
                <tr key={course._id} className="hover:bg-slate-50/60 transition group">
                  {/* Column 1: Program Title, Slug & Duration Badge */}
                  <td className="py-4 px-5 align-middle">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 transition">
                        <BookOpen className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-slate-900 text-sm font-heading whitespace-nowrap">
                            {course.title}
                          </span>
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200 shrink-0">
                            {totalSemesters} {totalSemesters === 1 ? 'Semester' : 'Semesters'}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <span className="font-mono text-[11px] text-slate-400">
                            /{course.slug}
                          </span>
                        </div>
                        {course.description && (
                          <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5 max-w-xs">
                            {course.description}
                          </p>
                        )}
                      </div>
                    </div>
                  </td>

                  {/* Column 2: Semester-wise Curriculum Badges & Subject Preview */}
                  <td className="py-4 px-5 align-middle">
                    {activeSemestersWithSubs.length > 0 ? (
                      <div className="space-y-1.5 max-w-md">
                        {/* Semester Pills Row */}
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {activeSemestersWithSubs.map((sem) => (
                            <button
                              key={sem.semesterNumber}
                              type="button"
                              onClick={() => setSelectedCurriculumCourse(course)}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-indigo-50/80 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 transition cursor-pointer"
                              title={`Click to view Semester ${sem.semesterNumber} curriculum`}
                            >
                              <span>Sem {sem.semesterNumber}:</span>
                              <span className="font-bold text-indigo-950">
                                {sem.subjectIds?.length} {sem.subjectIds?.length === 1 ? 'sub' : 'subs'}
                              </span>
                            </button>
                          ))}
                          <button
                            type="button"
                            onClick={() => setSelectedCurriculumCourse(course)}
                            className="text-[10px] text-indigo-600 hover:text-indigo-800 font-semibold underline underline-offset-2 ml-1 cursor-pointer"
                          >
                            View Details
                          </button>
                        </div>

                        {/* Subject Names Preview Line */}
                        <p className="text-[11px] text-slate-500 truncate max-w-sm" title={allSubjectNames.join(', ')}>
                          <span className="text-slate-400 font-medium">Subjects: </span>
                          <span className="font-medium text-slate-700">
                            {allSubjectNames.slice(0, 3).join(', ')}
                          </span>
                          {allSubjectNames.length > 3 && (
                            <span className="text-slate-400 font-normal">
                              {' '}
                              +{allSubjectNames.length - 3} more
                            </span>
                          )}
                        </p>
                      </div>
                    ) : allSubjectNames.length > 0 ? (
                      <div className="space-y-1">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100">
                          <Layers className="w-3 h-3 text-indigo-500" />
                          <span>{allSubjectNames.length} Subjects Total</span>
                        </span>
                        <p className="text-[11px] text-slate-500 truncate max-w-xs">
                          {allSubjectNames.slice(0, 3).join(', ')}
                        </p>
                      </div>
                    ) : (
                      <span className="text-slate-400 text-xs italic">
                        No subjects mapped yet
                      </span>
                    )}
                  </td>

                  {/* Column 3: Pricing & Offer */}
                  <td className="py-4 px-5 align-middle whitespace-nowrap">
                    {isFree ? (
                      <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-200">
                        Free Access
                      </span>
                    ) : hasOffer ? (
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-slate-900 font-heading">
                          ₹{course.pricing.offerPrice?.toLocaleString('en-IN')}
                        </span>
                        <span className="text-xs text-slate-400 line-through">
                          ₹{course.pricing.price.toLocaleString('en-IN')}
                        </span>
                        <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded-md">
                          {discountPercent}% OFF
                        </span>
                      </div>
                    ) : (
                      <span className="text-sm font-bold text-slate-900 font-heading">
                        ₹{(course.pricing.offerPrice || course.pricing.price || 0).toLocaleString('en-IN')}
                      </span>
                    )}
                  </td>

                  {/* Column 4: Status */}
                  <td className="py-4 px-5 align-middle whitespace-nowrap">
                    <span
                      className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        course.status === 'PUBLISHED'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-amber-50 text-amber-700 border border-amber-200'
                      }`}
                    >
                      {course.status || 'PUBLISHED'}
                    </span>
                  </td>

                  {/* Column 5: Created Date */}
                  <td className="py-4 px-5 align-middle whitespace-nowrap text-slate-500 text-xs">
                    {course.createdAt
                      ? new Date(course.createdAt).toLocaleDateString()
                      : '-'}
                  </td>

                  {/* Column 6: Actions */}
                  <td className="py-4 px-5 align-middle text-right whitespace-nowrap">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => setSelectedCurriculumCourse(course)}
                        className="p-2 text-indigo-600 hover:text-indigo-800 hover:bg-indigo-50 rounded-xl transition cursor-pointer"
                        title="View Full Curriculum Modal"
                      >
                        <Layers className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onDeleteCourse(course._id)}
                        className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition cursor-pointer"
                        title="Delete Course"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* MODAL: Full Semester Curriculum View */}
      {selectedCurriculumCourse && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl space-y-4 border border-slate-200 my-8 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3.5 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 shadow-2xs shrink-0">
                  <GraduationCap className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 font-heading text-lg leading-tight">
                    {selectedCurriculumCourse.title}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {selectedCurriculumCourse.totalSemesters || 1} Semesters • Complete Syllabus Structure
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedCurriculumCourse(null)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Semesters Grid */}
            <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-1">
              {Array.from(
                { length: selectedCurriculumCourse.totalSemesters || 1 },
                (_, i) => i + 1
              ).map((semNum) => {
                const semData = selectedCurriculumCourse.semesters?.find(
                  (s) => s.semesterNumber === semNum
                );
                const subjects = semData?.subjectIds || [];

                return (
                  <div
                    key={semNum}
                    className="p-3.5 bg-slate-50/80 border border-slate-200 rounded-2xl space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-slate-900 flex items-center gap-1.5">
                        <span className="w-5 h-5 rounded-md bg-indigo-600 text-white flex items-center justify-center text-[10px] font-bold">
                          {semNum}
                        </span>
                        <span>Semester {semNum}</span>
                      </span>
                      <span className="text-[11px] font-semibold text-slate-500">
                        {subjects.length} {subjects.length === 1 ? 'Subject' : 'Subjects'}
                      </span>
                    </div>

                    {subjects.length > 0 ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                        {subjects.map((sub: any) => (
                          <div
                            key={sub._id || sub}
                            className="p-2.5 bg-white border border-slate-200/90 rounded-xl flex items-center justify-between shadow-2xs"
                          >
                            <div className="flex items-center gap-2 min-w-0 pr-2">
                              <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                              <span className="text-xs font-semibold text-slate-800 truncate">
                                {sub.name || sub}
                              </span>
                            </div>
                            {sub.code && (
                              <span className="font-mono text-[10px] font-bold text-indigo-600 bg-indigo-50 border border-indigo-100 px-1.5 py-0.5 rounded-md uppercase shrink-0">
                                {sub.code}
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-400 italic">
                        No subjects mapped to Semester {semNum}.
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="flex items-center justify-end pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setSelectedCurriculumCourse(null)}
                className="px-5 py-2 bg-indigo-600 text-white rounded-xl text-xs font-semibold hover:bg-indigo-700 transition cursor-pointer shadow-sm shadow-indigo-600/30"
              >
                Close View
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default CoursesTable;
