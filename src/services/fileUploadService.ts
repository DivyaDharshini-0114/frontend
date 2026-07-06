import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:8080/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000, // Longer timeout for file uploads
  headers: {
    'Content-Type': 'multipart/form-data',
  },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export interface UploadResponse {
  id: string;
  fileName: string;
  originalName: string;
  mimeType: string;
  size: number;
  url: string;
  thumbnailUrl?: string;
  publicId?: string;
  uploadedAt: string;
  metadata?: {
    width?: number;
    height?: number;
    format?: string;
    colorSpace?: string;
  };
}

export interface UploadProgress {
  loaded: number;
  total: number;
  percentage: number;
}

export interface FileValidation {
  isValid: boolean;
  errors: string[];
  warnings?: string[];
}

class FileUploadService {
  // File validation
  validateFile(file: File, options: {
    maxSize?: number; // in MB
    allowedTypes?: string[];
    maxWidth?: number;
    maxHeight?: number;
  } = {}): Promise<FileValidation> {
    return new Promise((resolve) => {
      const errors: string[] = [];
      const warnings: string[] = [];
      
      // Default options
      const {
        maxSize = 10, // 10MB default
        allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
        maxWidth = 4000,
        maxHeight = 4000
      } = options;

      // Size validation
      if (file.size > maxSize * 1024 * 1024) {
        errors.push(`File size must be less than ${maxSize}MB`);
      }

      // Type validation
      if (!allowedTypes.includes(file.type)) {
        errors.push(`File type ${file.type} is not supported. Allowed types: ${allowedTypes.join(', ')}`);
      }

      // For images, validate dimensions
      if (file.type.startsWith('image/')) {
        const img = new Image();
        img.onload = () => {
          if (img.width > maxWidth || img.height > maxHeight) {
            errors.push(`Image dimensions must be less than ${maxWidth}x${maxHeight}px`);
          }
          
          if (img.width < 200 || img.height < 200) {
            warnings.push('Image resolution is quite low. Consider using a higher quality image.');
          }

          resolve({
            isValid: errors.length === 0,
            errors,
            warnings
          });
        };
        
        img.onerror = () => {
          errors.push('Invalid image file');
          resolve({
            isValid: false,
            errors,
            warnings
          });
        };
        
        img.src = URL.createObjectURL(file);
      } else {
        resolve({
          isValid: errors.length === 0,
          errors,
          warnings
        });
      }
    });
  }

  // Resize image before upload
  resizeImage(file: File, options: {
    maxWidth?: number;
    maxHeight?: number;
    quality?: number;
    format?: 'jpeg' | 'png' | 'webp';
  } = {}): Promise<File> {
    return new Promise((resolve, reject) => {
      const {
        maxWidth = 1920,
        maxHeight = 1080,
        quality = 0.8,
        format = 'jpeg'
      } = options;

      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();

      img.onload = () => {
        // Calculate new dimensions
        let { width, height } = img;
        
        if (width > maxWidth) {
          height = (height * maxWidth) / width;
          width = maxWidth;
        }
        
        if (height > maxHeight) {
          width = (width * maxHeight) / height;
          height = maxHeight;
        }

        canvas.width = width;
        canvas.height = height;

        // Draw and compress
        ctx?.drawImage(img, 0, 0, width, height);
        
        canvas.toBlob((blob) => {
          if (blob) {
            const resizedFile = new File([blob], file.name, {
              type: `image/${format}`,
              lastModified: Date.now()
            });
            resolve(resizedFile);
          } else {
            reject(new Error('Failed to resize image'));
          }
        }, `image/${format}`, quality);
      };

      img.onerror = () => reject(new Error('Failed to load image'));
      img.src = URL.createObjectURL(file);
    });
  }

  // Generic file upload
  uploadFile(
    file: File,
    category: 'profile' | 'restaurant' | 'menu' | 'document' | 'other',
    onProgress?: (progress: UploadProgress) => void
  ): Promise<UploadResponse> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('category', category);

    return new Promise((resolve, reject) => {
      api.post('/files/upload', formData, {
        onUploadProgress: (progressEvent) => {
          if (onProgress && progressEvent.total) {
            const progress: UploadProgress = {
              loaded: progressEvent.loaded,
              total: progressEvent.total,
              percentage: Math.round((progressEvent.loaded * 100) / progressEvent.total)
            };
            onProgress(progress);
          }
        }
      })
      .then(response => resolve(response.data))
      .catch(error => reject(new Error(error.response?.data?.message || 'Upload failed')));
    });
  }

  // Profile image upload
  async uploadProfileImage(file: File, onProgress?: (progress: UploadProgress) => void): Promise<UploadResponse> {
    // Validate file
    const validation = await this.validateFile(file, {
      maxSize: 5, // 5MB for profile images
      allowedTypes: ['image/jpeg', 'image/png', 'image/webp'],
      maxWidth: 2000,
      maxHeight: 2000
    });

    if (!validation.isValid) {
      throw new Error(validation.errors.join(', '));
    }

    // Resize if needed
    const resizedFile = await this.resizeImage(file, {
      maxWidth: 800,
      maxHeight: 800,
      quality: 0.9
    });

    return this.uploadFile(resizedFile, 'profile', onProgress);
  }

  // Restaurant image upload
  async uploadRestaurantImage(
    file: File, 
    type: 'logo' | 'cover' | 'gallery',
    onProgress?: (progress: UploadProgress) => void
  ): Promise<UploadResponse> {
    const maxSizes = { logo: 2, cover: 10, gallery: 8 }; // MB
    const maxDimensions = {
      logo: { width: 500, height: 500 },
      cover: { width: 1920, height: 600 },
      gallery: { width: 1200, height: 800 }
    };

    // Validate file
    const validation = await this.validateFile(file, {
      maxSize: maxSizes[type],
      allowedTypes: ['image/jpeg', 'image/png', 'image/webp'],
      maxWidth: maxDimensions[type].width * 2, // Allow 2x for high DPI
      maxHeight: maxDimensions[type].height * 2
    });

    if (!validation.isValid) {
      throw new Error(validation.errors.join(', '));
    }

    // Resize based on type
    const resizedFile = await this.resizeImage(file, {
      maxWidth: maxDimensions[type].width,
      maxHeight: maxDimensions[type].height,
      quality: type === 'cover' ? 0.85 : 0.9
    });

    const formData = new FormData();
    formData.append('file', resizedFile);
    formData.append('category', 'restaurant');
    formData.append('type', type);

    return new Promise((resolve, reject) => {
      api.post('/files/upload/restaurant', formData, {
        onUploadProgress: (progressEvent) => {
          if (onProgress && progressEvent.total) {
            const progress: UploadProgress = {
              loaded: progressEvent.loaded,
              total: progressEvent.total,
              percentage: Math.round((progressEvent.loaded * 100) / progressEvent.total)
            };
            onProgress(progress);
          }
        }
      })
      .then(response => resolve(response.data))
      .catch(error => reject(new Error(error.response?.data?.message || 'Upload failed')));
    });
  }

  // Menu item image upload
  async uploadMenuItemImage(file: File, onProgress?: (progress: UploadProgress) => void): Promise<UploadResponse> {
    // Validate file
    const validation = await this.validateFile(file, {
      maxSize: 5, // 5MB for menu items
      allowedTypes: ['image/jpeg', 'image/png', 'image/webp'],
      maxWidth: 1500,
      maxHeight: 1500
    });

    if (!validation.isValid) {
      throw new Error(validation.errors.join(', '));
    }

    // Resize for menu display
    const resizedFile = await this.resizeImage(file, {
      maxWidth: 600,
      maxHeight: 400,
      quality: 0.85
    });

    return this.uploadFile(resizedFile, 'menu', onProgress);
  }

  // Document upload (PDFs, etc.)
  async uploadDocument(file: File, onProgress?: (progress: UploadProgress) => void): Promise<UploadResponse> {
    // Validate file
    const validation = await this.validateFile(file, {
      maxSize: 20, // 20MB for documents
      allowedTypes: [
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'image/jpeg',
        'image/png'
      ]
    });

    if (!validation.isValid) {
      throw new Error(validation.errors.join(', '));
    }

    return this.uploadFile(file, 'document', onProgress);
  }

  // Multiple file upload
  async uploadMultipleFiles(
    files: File[],
    category: 'profile' | 'restaurant' | 'menu' | 'document' | 'other',
    onProgress?: (fileIndex: number, progress: UploadProgress) => void
  ): Promise<UploadResponse[]> {
    const results: UploadResponse[] = [];
    
    for (let i = 0; i < files.length; i++) {
      try {
        const result = await this.uploadFile(
          files[i], 
          category, 
          onProgress ? (progress) => onProgress(i, progress) : undefined
        );
        results.push(result);
      } catch (error) {
        throw new Error(`Failed to upload file ${files[i].name}: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    }
    
    return results;
  }

  // Delete file
  async deleteFile(fileId: string): Promise<void> {
    try {
      await api.delete(`/files/${fileId}`);
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to delete file');
    }
  }

  // Get file info
  async getFileInfo(fileId: string): Promise<UploadResponse> {
    try {
      const response = await api.get(`/files/${fileId}`);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to get file info');
    }
  }

  // Get user's files
  async getUserFiles(category?: string, page: number = 0, size: number = 20): Promise<{
    files: UploadResponse[];
    totalElements: number;
    totalPages: number;
  }> {
    try {
      const response = await api.get('/files/user', {
        params: { category, page, size }
      });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to get files');
    }
  }

  // Generate thumbnails for existing images
  async generateThumbnail(fileId: string, options: {
    width?: number;
    height?: number;
    quality?: number;
  } = {}): Promise<{ thumbnailUrl: string }> {
    try {
      const response = await api.post(`/files/${fileId}/thumbnail`, options);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to generate thumbnail');
    }
  }

  // Image transformations
  async transformImage(fileId: string, transformations: {
    width?: number;
    height?: number;
    crop?: 'fill' | 'fit' | 'crop' | 'thumb';
    quality?: number;
    format?: 'jpeg' | 'png' | 'webp';
    effects?: Array<'grayscale' | 'blur' | 'sharpen' | 'brightness' | 'contrast'>;
  }): Promise<{ url: string }> {
    try {
      const response = await api.post(`/files/${fileId}/transform`, transformations);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to transform image');
    }
  }

  // Utility functions
  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  getFileExtension(fileName: string): string {
    return fileName.slice((fileName.lastIndexOf('.') - 1 >>> 0) + 2);
  }

  isImage(mimeType: string): boolean {
    return mimeType.startsWith('image/');
  }

  isDocument(mimeType: string): boolean {
    const documentTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/plain',
      'text/csv'
    ];
    return documentTypes.includes(mimeType);
  }

  // Generate optimized URLs for different use cases
  getOptimizedUrl(originalUrl: string, options: {
    width?: number;
    height?: number;
    quality?: number;
    format?: 'auto' | 'webp' | 'jpeg' | 'png';
  } = {}): string {
    const params = new URLSearchParams();
    
    if (options.width) params.append('w', options.width.toString());
    if (options.height) params.append('h', options.height.toString());
    if (options.quality) params.append('q', options.quality.toString());
    if (options.format) params.append('f', options.format);
    
    const separator = originalUrl.includes('?') ? '&' : '?';
    return params.toString() ? `${originalUrl}${separator}${params}` : originalUrl;
  }
}

// Create singleton instance
const fileUploadService = new FileUploadService();

export default fileUploadService;
export { FileUploadService };
