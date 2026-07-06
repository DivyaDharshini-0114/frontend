import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:8080/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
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

export interface User {
  id: number;
  username: string;
  email: string;
  phone?: string;
  firstName?: string;
  lastName?: string;
  dateOfBirth?: string;
  role: 'CUSTOMER' | 'RESTAURANT' | 'ADMIN';
  profileImage?: string;
  isVerified: boolean;
  createdAt: string;
  lastLoginAt?: string;
}

export interface Address {
  id?: number;
  type: 'HOME' | 'WORK' | 'OTHER';
  address: string;
  landmark?: string;
  latitude?: number;
  longitude?: number;
  isDefault: boolean;
}

export interface PaymentMethod {
  id?: number;
  type: 'CARD' | 'UPI' | 'WALLET' | 'CASH';
  name: string;
  details: string;
  isDefault: boolean;
  lastUsed?: string;
}

export interface NotificationPreferences {
  orderUpdates: boolean;
  promotions: boolean;
  newsletter: boolean;
  sms: boolean;
  email: boolean;
}

export interface UpdateProfileRequest {
  username?: string;
  email?: string;
  phone?: string;
  firstName?: string;
  lastName?: string;
  dateOfBirth?: string;
}

export const userService = {
  // Get user profile
  getProfile: async (): Promise<User> => {
    try {
      const response = await api.get('/users/profile');
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch profile');
    }
  },

  // Update user profile
  updateProfile: async (profileData: UpdateProfileRequest): Promise<User> => {
    try {
      const response = await api.put('/users/profile', profileData);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to update profile');
    }
  },

  // Upload profile image
  uploadProfileImage: async (imageFile: File): Promise<{ imageUrl: string }> => {
    try {
      const formData = new FormData();
      formData.append('image', imageFile);
      
      const response = await api.post('/users/profile/image', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to upload image');
    }
  },

  // Change password
  changePassword: async (currentPassword: string, newPassword: string): Promise<void> => {
    try {
      await api.post('/users/change-password', {
        currentPassword,
        newPassword,
      });
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to change password');
    }
  },

  // Delete account
  deleteAccount: async (password: string): Promise<void> => {
    try {
      await api.delete('/users/account', {
        data: { password },
      });
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to delete account');
    }
  },

  // Address management
  getAddresses: async (): Promise<Address[]> => {
    try {
      const response = await api.get('/users/addresses');
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch addresses');
    }
  },

  addAddress: async (address: Omit<Address, 'id'>): Promise<Address> => {
    try {
      const response = await api.post('/users/addresses', address);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to add address');
    }
  },

  updateAddress: async (addressId: number, address: Partial<Address>): Promise<Address> => {
    try {
      const response = await api.put(`/users/addresses/${addressId}`, address);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to update address');
    }
  },

  deleteAddress: async (addressId: number): Promise<void> => {
    try {
      await api.delete(`/users/addresses/${addressId}`);
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to delete address');
    }
  },

  setDefaultAddress: async (addressId: number): Promise<void> => {
    try {
      await api.patch(`/users/addresses/${addressId}/default`);
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to set default address');
    }
  },

  // Payment methods management
  getPaymentMethods: async (): Promise<PaymentMethod[]> => {
    try {
      const response = await api.get('/users/payment-methods');
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch payment methods');
    }
  },

  addPaymentMethod: async (paymentMethod: Omit<PaymentMethod, 'id' | 'lastUsed'>): Promise<PaymentMethod> => {
    try {
      const response = await api.post('/users/payment-methods', paymentMethod);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to add payment method');
    }
  },

  updatePaymentMethod: async (paymentMethodId: number, paymentMethod: Partial<PaymentMethod>): Promise<PaymentMethod> => {
    try {
      const response = await api.put(`/users/payment-methods/${paymentMethodId}`, paymentMethod);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to update payment method');
    }
  },

  deletePaymentMethod: async (paymentMethodId: number): Promise<void> => {
    try {
      await api.delete(`/users/payment-methods/${paymentMethodId}`);
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to delete payment method');
    }
  },

  setDefaultPaymentMethod: async (paymentMethodId: number): Promise<void> => {
    try {
      await api.patch(`/users/payment-methods/${paymentMethodId}/default`);
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to set default payment method');
    }
  },

  // Notification preferences
  getNotificationPreferences: async (): Promise<NotificationPreferences> => {
    try {
      const response = await api.get('/users/notifications/preferences');
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch notification preferences');
    }
  },

  updateNotificationPreferences: async (preferences: NotificationPreferences): Promise<NotificationPreferences> => {
    try {
      const response = await api.put('/users/notifications/preferences', preferences);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to update notification preferences');
    }
  },

  // Get user statistics
  getUserStats: async (): Promise<{
    totalOrders: number;
    totalSpent: number;
    favoriteRestaurants: number;
    averageOrderValue: number;
    loyaltyPoints: number;
    memberSince: string;
  }> => {
    try {
      const response = await api.get('/users/stats');
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch user statistics');
    }
  },

  // Admin methods
  getAllUsers: async (filters?: {
    role?: string;
    status?: string;
    search?: string;
    page?: number;
    size?: number;
    sortBy?: string;
    sortDirection?: 'ASC' | 'DESC';
  }): Promise<{ users: User[], totalElements: number, totalPages: number }> => {
    try {
      const response = await api.get('/admin/users', { params: filters });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch users');
    }
  },

  getUserById: async (userId: number): Promise<User> => {
    try {
      const response = await api.get(`/admin/users/${userId}`);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch user');
    }
  },

  updateUserStatus: async (userId: number, status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED'): Promise<User> => {
    try {
      const response = await api.patch(`/admin/users/${userId}/status`, { status });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to update user status');
    }
  },

  promoteToAdmin: async (userId: number): Promise<User> => {
    try {
      const response = await api.patch(`/admin/users/${userId}/promote`);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to promote user');
    }
  },

  // Verification
  sendVerificationEmail: async (): Promise<void> => {
    try {
      await api.post('/users/send-verification');
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to send verification email');
    }
  },

  verifyEmail: async (token: string): Promise<void> => {
    try {
      await api.post('/users/verify-email', { token });
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to verify email');
    }
  },

  // Two-factor authentication
  enableTwoFactorAuth: async (): Promise<{ qrCode: string; secret: string }> => {
    try {
      const response = await api.post('/users/2fa/enable');
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to enable 2FA');
    }
  },

  disableTwoFactorAuth: async (password: string): Promise<void> => {
    try {
      await api.post('/users/2fa/disable', { password });
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to disable 2FA');
    }
  },
};

export default userService;