import api from './api.js';

export interface UploadResponse {
  id: string;
  url: string;
  relativePath: string;
  filename: string;
  originalName: string;
  mimetype: string;
  size: number;
  category?: string;
}

export const uploadService = {
  /**
   * Upload an image file, generate backend-combined full URL, and store in DB
   */
  uploadImage: async (
    file: File,
    options?: {
      category?: 'avatar' | 'logo' | 'course_thumbnail' | 'document' | 'general';
      entityType?: 'user_avatar' | 'institute_logo' | 'course_thumbnail';
      entityId?: string;
    }
  ): Promise<UploadResponse> => {
    const formData = new FormData();
    formData.append('image', file);

    if (options?.category) formData.append('category', options.category);
    if (options?.entityType) formData.append('entityType', options.entityType);
    if (options?.entityId) formData.append('entityId', options.entityId);

    const response = await api.post('/upload/image', formData);
    return response.data.data;
  },

  /**
   * Upload multiple images
   */
  uploadImages: async (files: File[], category: string = 'general') => {
    const formData = new FormData();
    files.forEach((file) => formData.append('images', file));
    formData.append('category', category);

    const response = await api.post('/upload/images', formData);
    return response.data.data;
  },

  /**
   * Upload general document or file
   */
  uploadFile: async (file: File, category: string = 'document') => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('category', category);

    const response = await api.post('/upload/file', formData);
    return response.data.data;
  },

  /**
   * Delete uploaded file
   */
  deleteUpload: async (id: string) => {
    const response = await api.delete(`/upload/${id}`);
    return response.data;
  },
};
