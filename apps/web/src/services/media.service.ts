import axios from 'axios';
import { MediaFile, UploadOptions, FileType, Visibility } from '../types/media';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'x-client-id': import.meta.env.VITE_CLIENT_ID ?? '',
  },
});

export const mediaService = {
  async upload(file: File, options: UploadOptions = {}): Promise<MediaFile> {
    const formData = new FormData();
    formData.append('file', file);
    if (options.visibility) formData.append('visibility', options.visibility);
    if (options.alt) formData.append('alt', options.alt);
    if (options.description) formData.append('description', options.description);

    const { data } = await api.post<MediaFile>('/media/upload', formData);
    return data;
  },

  async getAll(type?: FileType, visibility?: Visibility): Promise<MediaFile[]> {
    const params: Record<string, string> = {};
    if (type) params.type = type;
    if (visibility) params.visibility = visibility;

    const { data } = await api.get<MediaFile[]>('/media', { params });
    return data;
  },

  async getOne(id: string): Promise<MediaFile> {
    const { data } = await api.get<MediaFile>(`/media/${id}`);
    return data;
  },

  async update(id: string, updates: Partial<UploadOptions>): Promise<MediaFile> {
    const { data } = await api.patch<MediaFile>(`/media/${id}`, updates);
    return data;
  },

  async delete(id: string): Promise<void> {
    await api.delete(`/media/${id}`);
  },

  async uploadBatch(
    files: File[],
    options: UploadOptions = {},
    onProgress?: (pct: number) => void,
  ): Promise<MediaFile[]> {
    const formData = new FormData();
    files.forEach((file) => formData.append('files', file));
    if (options.visibility) formData.append('visibility', options.visibility);
    if (options.alt) formData.append('alt', options.alt);
    if (options.description) formData.append('description', options.description);

    const { data } = await api.post<MediaFile[]>('/media/upload/batch', formData, {
      onUploadProgress: (e) => {
        if (onProgress && e.total) {
          onProgress(Math.round((e.loaded * 100) / e.total));
        }
      },
    });
    return data;
  },

  async replace(id: string, file: File, options: UploadOptions = {}): Promise<MediaFile> {
    const formData = new FormData();
    formData.append('file', file);
    if (options.visibility) formData.append('visibility', options.visibility);
    if (options.alt) formData.append('alt', options.alt);

    const { data } = await api.put<MediaFile>(`/media/${id}/replace`, formData);
    return data;
  },

  formatSize(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  },
};
