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

export interface SystemStats {
  totalUsers: number;
  totalRestaurants: number;
  totalOrders: number;
  totalRevenue: number;
  activeUsers: number;
  activeRestaurants: number;
  pendingOrders: number;
  completedOrders: number;
  cancelledOrders: number;
  averageOrderValue: number;
  dailyStats: Array<{
    date: string;
    orders: number;
    revenue: number;
    newUsers: number;
  }>;
}

export interface RestaurantForAdmin {
  id: number;
  name: string;
  email: string;
  phone: string;
  address: string;
  cuisineTypes: string[];
  status: 'ACTIVE' | 'INACTIVE' | 'PENDING' | 'SUSPENDED';
  rating: number;
  totalOrders: number;
  totalRevenue: number;
  createdAt: string;
  isVerified: boolean;
  documents?: Array<{
    type: string;
    url: string;
    status: 'PENDING' | 'APPROVED' | 'REJECTED';
  }>;
}

export interface UserForAdmin {
  id: number;
  username: string;
  email: string;
  phone?: string;
  role: 'CUSTOMER' | 'RESTAURANT' | 'ADMIN';
  status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
  isVerified: boolean;
  totalOrders?: number;
  totalSpent?: number;
  createdAt: string;
  lastLoginAt?: string;
}

export interface AdminFilters {
  page?: number;
  size?: number;
  sortBy?: string;
  sortDirection?: 'ASC' | 'DESC';
  search?: string;
  status?: string;
  dateFrom?: string;
  dateTo?: string;
}

export const adminService = {
  // Dashboard and Statistics
  getSystemStats: async (period: string = '7'): Promise<SystemStats> => {
    try {
      const response = await api.get('/admin/stats', {
        params: { period }
      });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch system statistics');
    }
  },

  getAnalyticsData: async (type: string, startDate?: string, endDate?: string): Promise<any> => {
    try {
      const response = await api.get(`/admin/analytics/${type}`, {
        params: { startDate, endDate }
      });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch analytics data');
    }
  },

  // User Management
  getAllUsers: async (filters?: AdminFilters): Promise<{
    users: UserForAdmin[];
    totalElements: number;
    totalPages: number;
    currentPage: number;
  }> => {
    try {
      const response = await api.get('/admin/users', { params: filters });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch users');
    }
  },

  getUserById: async (userId: number): Promise<UserForAdmin> => {
    try {
      const response = await api.get(`/admin/users/${userId}`);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch user');
    }
  },

  updateUserStatus: async (userId: number, status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED'): Promise<UserForAdmin> => {
    try {
      const response = await api.patch(`/admin/users/${userId}/status`, { status });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to update user status');
    }
  },

  deleteUser: async (userId: number): Promise<void> => {
    try {
      await api.delete(`/admin/users/${userId}`);
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to delete user');
    }
  },

  verifyUser: async (userId: number): Promise<UserForAdmin> => {
    try {
      const response = await api.patch(`/admin/users/${userId}/verify`);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to verify user');
    }
  },

  // Restaurant Management
  getAllRestaurants: async (filters?: AdminFilters): Promise<{
    restaurants: RestaurantForAdmin[];
    totalElements: number;
    totalPages: number;
    currentPage: number;
  }> => {
    try {
      const response = await api.get('/admin/restaurants', { params: filters });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch restaurants');
    }
  },

  getRestaurantById: async (restaurantId: number): Promise<RestaurantForAdmin> => {
    try {
      const response = await api.get(`/admin/restaurants/${restaurantId}`);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch restaurant');
    }
  },

  updateRestaurantStatus: async (restaurantId: number, status: 'ACTIVE' | 'INACTIVE' | 'PENDING' | 'SUSPENDED'): Promise<RestaurantForAdmin> => {
    try {
      const response = await api.patch(`/admin/restaurants/${restaurantId}/status`, { status });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to update restaurant status');
    }
  },

  approveRestaurant: async (restaurantId: number): Promise<RestaurantForAdmin> => {
    try {
      const response = await api.patch(`/admin/restaurants/${restaurantId}/approve`);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to approve restaurant');
    }
  },

  rejectRestaurant: async (restaurantId: number, reason: string): Promise<RestaurantForAdmin> => {
    try {
      const response = await api.patch(`/admin/restaurants/${restaurantId}/reject`, { reason });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to reject restaurant');
    }
  },

  deleteRestaurant: async (restaurantId: number): Promise<void> => {
    try {
      await api.delete(`/admin/restaurants/${restaurantId}`);
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to delete restaurant');
    }
  },

  // Order Management
  getAllOrders: async (filters?: AdminFilters): Promise<{
    orders: any[];
    totalElements: number;
    totalPages: number;
    currentPage: number;
  }> => {
    try {
      const response = await api.get('/admin/orders', { params: filters });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch orders');
    }
  },

  getOrderById: async (orderId: string): Promise<any> => {
    try {
      const response = await api.get(`/admin/orders/${orderId}`);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch order');
    }
  },

  updateOrderStatus: async (orderId: string, status: string): Promise<any> => {
    try {
      const response = await api.patch(`/admin/orders/${orderId}/status`, { status });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to update order status');
    }
  },

  refundOrder: async (orderId: string, amount?: number, reason?: string): Promise<any> => {
    try {
      const response = await api.post(`/admin/orders/${orderId}/refund`, { amount, reason });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to process refund');
    }
  },

  // Content Management
  updateSystemSettings: async (settings: Record<string, any>): Promise<void> => {
    try {
      await api.put('/admin/settings', settings);
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to update settings');
    }
  },

  getSystemSettings: async (): Promise<Record<string, any>> => {
    try {
      const response = await api.get('/admin/settings');
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch settings');
    }
  },

  // Notifications and Communications
  sendBulkNotification: async (notification: {
    title: string;
    message: string;
    type: 'INFO' | 'WARNING' | 'PROMOTION' | 'ALERT';
    targetAudience: 'ALL' | 'CUSTOMERS' | 'RESTAURANTS' | 'DELIVERY_AGENTS';
    scheduledAt?: string;
  }): Promise<void> => {
    try {
      await api.post('/admin/notifications/broadcast', notification);
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to send notification');
    }
  },

  getNotificationHistory: async (filters?: AdminFilters): Promise<{
    notifications: any[];
    totalElements: number;
    totalPages: number;
  }> => {
    try {
      const response = await api.get('/admin/notifications/history', { params: filters });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch notification history');
    }
  },

  // Reports and Export
  generateReport: async (reportType: string, filters: any): Promise<Blob> => {
    try {
      const response = await api.post(`/admin/reports/${reportType}`, filters, {
        responseType: 'blob'
      });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to generate report');
    }
  },

  exportData: async (dataType: string, format: 'CSV' | 'EXCEL' | 'PDF', filters?: any): Promise<Blob> => {
    try {
      const response = await api.post(`/admin/export/${dataType}`, 
        { format, ...filters }, 
        { responseType: 'blob' }
      );
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to export data');
    }
  },

  // System Health and Monitoring
  getSystemHealth: async (): Promise<{
    status: 'HEALTHY' | 'WARNING' | 'CRITICAL';
    services: Array<{
      name: string;
      status: 'UP' | 'DOWN' | 'DEGRADED';
      responseTime?: number;
      lastChecked: string;
    }>;
    metrics: {
      cpuUsage: number;
      memoryUsage: number;
      diskUsage: number;
      activeConnections: number;
    };
  }> => {
    try {
      const response = await api.get('/admin/system/health');
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch system health');
    }
  },

  getSystemLogs: async (filters?: {
    level?: 'ERROR' | 'WARN' | 'INFO' | 'DEBUG';
    service?: string;
    startDate?: string;
    endDate?: string;
    page?: number;
    size?: number;
  }): Promise<{
    logs: Array<{
      timestamp: string;
      level: string;
      service: string;
      message: string;
      metadata?: any;
    }>;
    totalElements: number;
  }> => {
    try {
      const response = await api.get('/admin/system/logs', { params: filters });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch system logs');
    }
  },

  // Fraud Detection and Security
  getFraudAlerts: async (filters?: AdminFilters): Promise<{
    alerts: Array<{
      id: string;
      type: 'SUSPICIOUS_ORDER' | 'ACCOUNT_TAKEOVER' | 'PAYMENT_FRAUD' | 'FAKE_REVIEW';
      severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
      description: string;
      entityId: string;
      entityType: 'USER' | 'RESTAURANT' | 'ORDER';
      createdAt: string;
      status: 'OPEN' | 'INVESTIGATING' | 'RESOLVED' | 'FALSE_POSITIVE';
    }>;
    totalElements: number;
  }> => {
    try {
      const response = await api.get('/admin/security/fraud-alerts', { params: filters });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch fraud alerts');
    }
  },

  updateFraudAlert: async (alertId: string, status: string, notes?: string): Promise<void> => {
    try {
      await api.patch(`/admin/security/fraud-alerts/${alertId}`, { status, notes });
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to update fraud alert');
    }
  },

  // Promotion and Campaign Management
  createPromotion: async (promotion: {
    name: string;
    description: string;
    type: 'PERCENTAGE' | 'FIXED_AMOUNT' | 'FREE_DELIVERY';
    value: number;
    minOrderValue?: number;
    maxDiscount?: number;
    startDate: string;
    endDate: string;
    targetAudience: 'ALL' | 'NEW_USERS' | 'RETURNING_USERS';
    restaurantIds?: number[];
  }): Promise<any> => {
    try {
      const response = await api.post('/admin/promotions', promotion);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to create promotion');
    }
  },

  getPromotions: async (filters?: AdminFilters): Promise<{
    promotions: any[];
    totalElements: number;
    totalPages: number;
  }> => {
    try {
      const response = await api.get('/admin/promotions', { params: filters });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch promotions');
    }
  },

  updatePromotion: async (promotionId: number, updates: any): Promise<any> => {
    try {
      const response = await api.put(`/admin/promotions/${promotionId}`, updates);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to update promotion');
    }
  },

  deletePromotion: async (promotionId: number): Promise<void> => {
    try {
      await api.delete(`/admin/promotions/${promotionId}`);
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to delete promotion');
    }
  }
};

export default adminService;