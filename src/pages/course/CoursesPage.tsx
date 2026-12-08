import React, { useEffect, useState } from 'react';
import { api } from '../../services/api.js';
import { CoursesHeader } from '../../components/course/CoursesHeader.js';
import { CoursesTable, type CourseItem } from '../../views/course/CoursesTable.js';
import { CourseDialog, type CourseFormData } from '../../dialogs/course/CourseDialog.js';

const initialFormData: CourseFormData = {
  title: '',
  slug: '',
  description: '',
  totalSemesters: 6,
  semesters: [],
  subjectId: '',
  subject: '',
  subjectIds: [],
  subjects: [],
  price: '',
  offerPrice: '',
  level: 'BEGINNER',
  status: 'PUBLISHED',
};

export const CoursesPage: React.FC = () => {
  const [courses, setCourses] = useState<CourseItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [formData, setFormData] = useState<CourseFormData>(initialFormData);
  const [formError, setFormError] = useState<string | null>(null);
  const [formSubmitting, setFormSubmitting] = useState(false);

  useEffect(() => {
    fetchCourses();
  }, [search]);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      const res = await api.get('/institute/courses', { params: { search } });
      setCourses(res.data.data.courses);
    } catch (err) {
      console.error('Error fetching courses:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSubmitting(true);

    try {
      const priceNum = formData.price !== '' && formData.price !== undefined ? Number(formData.price) : 0;
      const offerPriceNum =
        formData.offerPrice !== '' && formData.offerPrice !== undefined
          ? Number(formData.offerPrice)
          : priceNum;
      const isFree = priceNum === 0 && offerPriceNum === 0;

      await api.post('/institute/courses', {
        title: formData.title,
        slug: formData.slug,
        description: formData.description,
        totalSemesters: formData.totalSemesters || 1,
        semesters: formData.semesters || [],
        subjectId: formData.subjectId || undefined,
        subject: formData.subject || undefined,
        subjectIds: formData.subjectIds || [],
        subjects: formData.subjects || [],
        level: formData.level || 'BEGINNER',
        status: formData.status || 'PUBLISHED',
        pricing: {
          isFree,
          price: priceNum,
          offerPrice: offerPriceNum,
          currency: 'INR',
        },
      });
      setIsAddModalOpen(false);
      setFormData(initialFormData);
      fetchCourses();
    } catch (err: any) {
      setFormError(err.response?.data?.message || 'Failed to create course.');
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleDeleteCourse = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this course?')) return;
    try {
      await api.delete(`/institute/courses/${id}`);
      fetchCourses();
    } catch (err) {
      console.error('Error deleting course:', err);
    }
  };

  return (
    <div className="space-y-6">
      {/* Unified Card Container */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        {/* 1. Header Component */}
        <CoursesHeader
          search={search}
          onSearchChange={setSearch}
          onOpenCreateModal={() => setIsAddModalOpen(true)}
          totalCourses={courses.length}
        />

        {/* 2. Table / List View */}
        <CoursesTable
          courses={courses}
          loading={loading}
          onDeleteCourse={handleDeleteCourse}
        />
      </div>

      {/* 3. Modal Dialog */}
      <CourseDialog
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        formData={formData}
        onFormDataChange={setFormData}
        onSubmit={handleCreateCourse}
        submitting={formSubmitting}
        error={formError}
      />
    </div>
  );
};

export default CoursesPage;
