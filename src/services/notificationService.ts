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

export interface NotificationTemplate {
  id: string;
  name: string;
  type: 'EMAIL' | 'SMS' | 'PUSH' | 'IN_APP';
  category: 'ORDER' | 'MARKETING' | 'SYSTEM' | 'PROMOTIONAL' | 'VERIFICATION';
  subject?: string; // For emails
  content: string;
  variables: string[]; // Available template variables
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationPreferences {
  userId: number;
  emailEnabled: boolean;
  smsEnabled: boolean;
  pushEnabled: boolean;
  categories: {
    orderUpdates: boolean;
    promotions: boolean;
    newsletter: boolean;
    systemAlerts: boolean;
    marketing: boolean;
  };
  quietHours?: {
    enabled: boolean;
    startTime: string; // HH:mm format
    endTime: string;
    timezone: string;
  };
}

export interface NotificationHistory {
  id: string;
  recipientId: number;
  recipientEmail?: string;
  recipientPhone?: string;
  type: 'EMAIL' | 'SMS' | 'PUSH' | 'IN_APP';
  category: string;
  subject?: string;
  content: string;
  status: 'PENDING' | 'SENT' | 'DELIVERED' | 'FAILED' | 'BOUNCED' | 'OPENED' | 'CLICKED';
  sentAt?: string;
  deliveredAt?: string;
  openedAt?: string;
  clickedAt?: string;
  errorMessage?: string;
  metadata?: Record<string, any>;
}

export interface BulkNotificationRequest {
  templateId: string;
  recipients: Array<{
    userId?: number;
    email?: string;
    phone?: string;
    variables?: Record<string, string>;
  }>;
  scheduledAt?: string; // ISO datetime
  priority: 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT';
  metadata?: Record<string, any>;
}

export interface NotificationStats {
  totalSent: number;
  totalDelivered: number;
  totalFailed: number;
  totalOpened: number;
  totalClicked: number;
  deliveryRate: number;
  openRate: number;
  clickRate: number;
  bounceRate: number;
  byType: {
    email: { sent: number; delivered: number; opened: number; clicked: number };
    sms: { sent: number; delivered: number };
    push: { sent: number; delivered: number; opened: number };
  };
  byCategory: Record<string, { sent: number; delivered: number }>;
}

class NotificationService {
  // Email notifications
  async sendEmail(data: {
    to: string | string[];
    subject: string;
    content: string;
    templateId?: string;
    variables?: Record<string, string>;
    attachments?: Array<{
      filename: string;
      content: string; // Base64 encoded
      type: string;
    }>;
    priority?: 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT';
    scheduledAt?: string;
  }): Promise<{ messageId: string; status: string }> {
    try {
      const response = await api.post('/notifications/email/send', data);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to send email');
    }
  }

  async sendOrderConfirmationEmail(orderId: string, customerEmail: string): Promise<void> {
    try {
      await api.post('/notifications/email/order-confirmation', {
        orderId,
        customerEmail
      });
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to send order confirmation email');
    }
  }

  async sendOrderStatusUpdateEmail(orderId: string, status: string, customerEmail: string): Promise<void> {
    try {
      await api.post('/notifications/email/order-status', {
        orderId,
        status,
        customerEmail
      });
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to send order status email');
    }
  }

  async sendWelcomeEmail(userEmail: string, userName: string): Promise<void> {
    try {
      await api.post('/notifications/email/welcome', {
        userEmail,
        userName
      });
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to send welcome email');
    }
  }

  async sendPasswordResetEmail(email: string, resetToken: string): Promise<void> {
    try {
      await api.post('/notifications/email/password-reset', {
        email,
        resetToken
      });
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to send password reset email');
    }
  }

  async sendVerificationEmail(email: string, verificationToken: string): Promise<void> {
    try {
      await api.post('/notifications/email/verification', {
        email,
        verificationToken
      });
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to send verification email');
    }
  }

  // SMS notifications
  async sendSMS(data: {
    to: string | string[];
    content: string;
    templateId?: string;
    variables?: Record<string, string>;
    priority?: 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT';
    scheduledAt?: string;
  }): Promise<{ messageId: string; status: string }> {
    try {
      const response = await api.post('/notifications/sms/send', data);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to send SMS');
    }
  }

  async sendOrderStatusSMS(orderId: string, status: string, customerPhone: string): Promise<void> {
    try {
      await api.post('/notifications/sms/order-status', {
        orderId,
        status,
        customerPhone
      });
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to send order status SMS');
    }
  }

  async sendOTP(phone: string, purpose: 'REGISTRATION' | 'LOGIN' | 'PASSWORD_RESET' | 'VERIFICATION'): Promise<{
    otpId: string;
    expiresIn: number; // seconds
  }> {
    try {
      const response = await api.post('/notifications/sms/otp', {
        phone,
        purpose
      });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to send OTP');
    }
  }

  async verifyOTP(otpId: string, otp: string): Promise<{ isValid: boolean }> {
    try {
      const response = await api.post('/notifications/sms/verify-otp', {
        otpId,
        otp
      });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to verify OTP');
    }
  }

  // Push notifications
  async sendPushNotification(data: {
    userId?: number;
    deviceTokens?: string[];
    title: string;
    body: string;
    data?: Record<string, string>;
    imageUrl?: string;
    actionUrl?: string;
    priority?: 'LOW' | 'NORMAL' | 'HIGH';
    scheduledAt?: string;
  }): Promise<{ messageId: string; status: string }> {
    try {
      const response = await api.post('/notifications/push/send', data);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to send push notification');
    }
  }

  async registerDeviceToken(userId: number, deviceToken: string, deviceType: 'iOS' | 'Android' | 'Web'): Promise<void> {
    try {
      await api.post('/notifications/push/register-device', {
        userId,
        deviceToken,
        deviceType
      });
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to register device token');
    }
  }

  async unregisterDeviceToken(deviceToken: string): Promise<void> {
    try {
      await api.delete(`/notifications/push/device/${deviceToken}`);
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to unregister device token');
    }
  }

  // In-app notifications
  async sendInAppNotification(data: {
    userId: number;
    title: string;
    message: string;
    type: 'INFO' | 'SUCCESS' | 'WARNING' | 'ERROR';
    actionUrl?: string;
    imageUrl?: string;
    metadata?: Record<string, any>;
  }): Promise<{ notificationId: string }> {
    try {
      const response = await api.post('/notifications/in-app/send', data);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to send in-app notification');
    }
  }

  async getInAppNotifications(userId: number, filters?: {
    unreadOnly?: boolean;
    type?: string;
    page?: number;
    size?: number;
  }): Promise<{
    notifications: Array<{
      id: string;
      title: string;
      message: string;
      type: string;
      isRead: boolean;
      createdAt: string;
      actionUrl?: string;
      imageUrl?: string;
    }>;
    totalElements: number;
    unreadCount: number;
  }> {
    try {
      const response = await api.get(`/notifications/in-app/user/${userId}`, {
        params: filters
      });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to get in-app notifications');
    }
  }

  async markInAppNotificationAsRead(notificationId: string): Promise<void> {
    try {
      await api.patch(`/notifications/in-app/${notificationId}/read`);
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to mark notification as read');
    }
  }

  async markAllInAppNotificationsAsRead(userId: number): Promise<void> {
    try {
      await api.patch(`/notifications/in-app/user/${userId}/read-all`);
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to mark all notifications as read');
    }
  }

  // Bulk notifications
  async sendBulkNotifications(request: BulkNotificationRequest): Promise<{
    campaignId: string;
    totalRecipients: number;
    estimatedDeliveryTime: string;
  }> {
    try {
      const response = await api.post('/notifications/bulk/send', request);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to send bulk notifications');
    }
  }

  async getBulkCampaignStatus(campaignId: string): Promise<{
    id: string;
    status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'FAILED' | 'CANCELLED';
    totalRecipients: number;
    sentCount: number;
    deliveredCount: number;
    failedCount: number;
    createdAt: string;
    completedAt?: string;
  }> {
    try {
      const response = await api.get(`/notifications/bulk/campaign/${campaignId}`);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to get campaign status');
    }
  }

  // Templates
  async getNotificationTemplates(filters?: {
    type?: 'EMAIL' | 'SMS' | 'PUSH' | 'IN_APP';
    category?: string;
    isActive?: boolean;
  }): Promise<NotificationTemplate[]> {
    try {
      const response = await api.get('/notifications/templates', { params: filters });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to get notification templates');
    }
  }

  async createNotificationTemplate(template: Omit<NotificationTemplate, 'id' | 'createdAt' | 'updatedAt'>): Promise<NotificationTemplate> {
    try {
      const response = await api.post('/notifications/templates', template);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to create notification template');
    }
  }

  async updateNotificationTemplate(templateId: string, updates: Partial<NotificationTemplate>): Promise<NotificationTemplate> {
    try {
      const response = await api.put(`/notifications/templates/${templateId}`, updates);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to update notification template');
    }
  }

  async deleteNotificationTemplate(templateId: string): Promise<void> {
    try {
      await api.delete(`/notifications/templates/${templateId}`);
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to delete notification template');
    }
  }

  // User preferences
  async getNotificationPreferences(userId: number): Promise<NotificationPreferences> {
    try {
      const response = await api.get(`/notifications/preferences/${userId}`);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to get notification preferences');
    }
  }

  async updateNotificationPreferences(userId: number, preferences: Partial<NotificationPreferences>): Promise<NotificationPreferences> {
    try {
      const response = await api.put(`/notifications/preferences/${userId}`, preferences);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to update notification preferences');
    }
  }

  // Unsubscribe
  async unsubscribeFromEmails(email: string, category?: string): Promise<void> {
    try {
      await api.post('/notifications/email/unsubscribe', { email, category });
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to unsubscribe from emails');
    }
  }

  async unsubscribeFromSMS(phone: string): Promise<void> {
    try {
      await api.post('/notifications/sms/unsubscribe', { phone });
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to unsubscribe from SMS');
    }
  }

  // History and analytics
  async getNotificationHistory(filters?: {
    userId?: number;
    type?: 'EMAIL' | 'SMS' | 'PUSH' | 'IN_APP';
    status?: string;
    startDate?: string;
    endDate?: string;
    page?: number;
    size?: number;
  }): Promise<{
    notifications: NotificationHistory[];
    totalElements: number;
    totalPages: number;
  }> {
    try {
      const response = await api.get('/notifications/history', { params: filters });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to get notification history');
    }
  }

  async getNotificationStats(filters?: {
    startDate?: string;
    endDate?: string;
    type?: 'EMAIL' | 'SMS' | 'PUSH' | 'IN_APP';
    category?: string;
  }): Promise<NotificationStats> {
    try {
      const response = await api.get('/notifications/stats', { params: filters });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to get notification statistics');
    }
  }

  // Webhook handling for delivery status updates
  async handleDeliveryWebhook(provider: 'sendgrid' | 'twilio' | 'firebase', payload: any): Promise<void> {
    try {
      await api.post(`/notifications/webhook/${provider}`, payload);
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to handle delivery webhook');
    }
  }

  // Test notifications (for development)
  async sendTestEmail(to: string): Promise<void> {
    try {
      await api.post('/notifications/test/email', { to });
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to send test email');
    }
  }

  async sendTestSMS(to: string): Promise<void> {
    try {
      await api.post('/notifications/test/sms', { to });
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to send test SMS');
    }
  }

  async sendTestPushNotification(deviceToken: string): Promise<void> {
    try {
      await api.post('/notifications/test/push', { deviceToken });
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to send test push notification');
    }
  }

  // Utility methods
  formatPhoneNumber(phone: string, countryCode: string = '+1'): string {
    // Remove all non-digit characters
    const cleaned = phone.replace(/\D/g, '');
    
    // Add country code if not present
    if (!cleaned.startsWith(countryCode.replace('+', ''))) {
      return `${countryCode}${cleaned}`;
    }
    
    return `+${cleaned}`;
  }

  validateEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  validatePhoneNumber(phone: string): boolean {
    const phoneRegex = /^\+?[\d\s\-\(\)]{10,}$/;
    return phoneRegex.test(phone);
  }

  // Email template variables helper
  renderEmailTemplate(template: string, variables: Record<string, string>): string {
    let rendered = template;
    Object.entries(variables).forEach(([key, value]) => {
      const regex = new RegExp(`{{\\s*${key}\\s*}}`, 'g');
      rendered = rendered.replace(regex, value);
    });
    return rendered;
  }

  // Rate limiting info
  async getRateLimitInfo(type: 'EMAIL' | 'SMS' | 'PUSH'): Promise<{
    limit: number;
    remaining: number;
    resetTime: string;
  }> {
    try {
      const response = await api.get(`/notifications/rate-limit/${type.toLowerCase()}`);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to get rate limit info');
    }
  }
}

// Create singleton instance
const notificationService = new NotificationService();

export default notificationService;
export { NotificationService };
