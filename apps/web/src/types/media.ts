export type FileType = 'IMAGE' | 'DOCUMENT';
export type Visibility = 'PUBLIC' | 'PRIVATE';

export interface MediaFile {
  id: string;
  originalName: string;
  fileName: string;
  mimeType: string;
  extension: string;
  size: number;
  url: string;
  path: string;
  type: FileType;
  visibility: Visibility;
  alt?: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
}

export interface UploadOptions {
  visibility?: Visibility;
  alt?: string;
  description?: string;
}
