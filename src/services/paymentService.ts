import axios from 'axios';
import { loadStripe, Stripe, StripeElements, StripeCardElement } from '@stripe/stripe-js';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:8080/api';
const STRIPE_PUBLISHABLE_KEY = process.env.REACT_APP_STRIPE_PUBLISHABLE_KEY || 'pk_test_...';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000, // Longer timeout for payment operations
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

// Initialize Stripe
let stripePromise: Promise<Stripe | null>;

const getStripe = () => {
  if (!stripePromise) {
    stripePromise = loadStripe(STRIPE_PUBLISHABLE_KEY);
  }
  return stripePromise;
};

export interface PaymentIntent {
  id: string;
  clientSecret: string;
  amount: number;
  currency: string;
  status: 'requires_payment_method' | 'requires_confirmation' | 'requires_action' | 'processing' | 'succeeded' | 'canceled';
  orderId?: string;
  metadata?: Record<string, string>;
}

export interface PaymentMethod {
  id: string;
  type: 'card' | 'upi' | 'wallet' | 'bank_transfer';
  card?: {
    brand: string;
    last4: string;
    expMonth: number;
    expYear: number;
  };
  isDefault: boolean;
  created: string;
}

export interface PaymentHistory {
  id: string;
  amount: number;
  currency: string;
  status: 'pending' | 'succeeded' | 'failed' | 'refunded';
  paymentMethod: string;
  orderId?: string;
  description: string;
  created: string;
  refundAmount?: number;
  failureReason?: string;
}

export const paymentService = {
  // Stripe initialization
  getStripe,

  // Payment Intent management
  createPaymentIntent: async (data: {
    amount: number;
    currency?: string;
    orderId?: string;
    metadata?: Record<string, string>;
    paymentMethodTypes?: string[];
  }): Promise<PaymentIntent> => {
    try {
      const response = await api.post('/payments/create-intent', {
        amount: Math.round(data.amount * 100), // Convert to cents
        currency: data.currency || 'inr',
        orderId: data.orderId,
        metadata: data.metadata,
        payment_method_types: data.paymentMethodTypes || ['card']
      });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to create payment intent');
    }
  },

  confirmPayment: async (
    stripe: Stripe,
    elements: StripeElements,
    clientSecret: string,
    paymentData: {
      paymentMethod?: {
        card: StripeCardElement;
        billing_details?: {
          name?: string;
          email?: string;
          phone?: string;
          address?: {
            line1?: string;
            city?: string;
            state?: string;
            postal_code?: string;
            country?: string;
          };
        };
      };
      return_url?: string;
    }
  ): Promise<{
    paymentIntent?: any;
    error?: any;
  }> => {
    try {
      const result = await stripe.confirmCardPayment(clientSecret, paymentData);
      return result;
    } catch (error) {
      return { error };
    }
  },

  // Get payment intent status
  getPaymentIntent: async (paymentIntentId: string): Promise<PaymentIntent> => {
    try {
      const response = await api.get(`/payments/intent/${paymentIntentId}`);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch payment intent');
    }
  },

  // Saved payment methods
  getPaymentMethods: async (): Promise<PaymentMethod[]> => {
    try {
      const response = await api.get('/payments/payment-methods');
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch payment methods');
    }
  },

  savePaymentMethod: async (paymentMethodId: string, isDefault?: boolean): Promise<PaymentMethod> => {
    try {
      const response = await api.post('/payments/save-payment-method', {
        paymentMethodId,
        isDefault
      });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to save payment method');
    }
  },

  deletePaymentMethod: async (paymentMethodId: string): Promise<void> => {
    try {
      await api.delete(`/payments/payment-methods/${paymentMethodId}`);
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to delete payment method');
    }
  },

  setDefaultPaymentMethod: async (paymentMethodId: string): Promise<void> => {
    try {
      await api.patch(`/payments/payment-methods/${paymentMethodId}/default`);
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to set default payment method');
    }
  },

  // Payment processing for orders
  processOrderPayment: async (orderId: string, paymentData: {
    paymentMethodId?: string;
    savePaymentMethod?: boolean;
    billingDetails?: any;
  }): Promise<{
    success: boolean;
    paymentIntent?: PaymentIntent;
    error?: string;
    requiresAction?: boolean;
    clientSecret?: string;
  }> => {
    try {
      const response = await api.post(`/payments/process-order/${orderId}`, paymentData);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Payment processing failed');
    }
  },

  // Refunds
  createRefund: async (paymentIntentId: string, data: {
    amount?: number; // Partial refund amount in cents
    reason?: 'duplicate' | 'fraudulent' | 'requested_by_customer';
    metadata?: Record<string, string>;
  }): Promise<{
    id: string;
    amount: number;
    status: 'pending' | 'succeeded' | 'failed';
    reason?: string;
  }> => {
    try {
      const response = await api.post(`/payments/refund/${paymentIntentId}`, data);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to process refund');
    }
  },

  // Payment history
  getPaymentHistory: async (filters?: {
    orderId?: string;
    status?: string;
    startDate?: string;
    endDate?: string;
    page?: number;
    size?: number;
  }): Promise<{
    payments: PaymentHistory[];
    totalElements: number;
    totalPages: number;
  }> => {
    try {
      const response = await api.get('/payments/history', { params: filters });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch payment history');
    }
  },

  // Webhooks and events
  handleStripeWebhook: async (event: any): Promise<void> => {
    try {
      await api.post('/payments/webhook/stripe', event);
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to handle webhook');
    }
  },

  // Alternative payment methods (UPI, Wallet, etc.)
  
  // UPI Payment
  initiateUPIPayment: async (data: {
    amount: number;
    orderId: string;
    upiId: string;
    description?: string;
  }): Promise<{
    paymentId: string;
    qrCode?: string;
    deepLink?: string;
    expiresAt: string;
  }> => {
    try {
      const response = await api.post('/payments/upi/initiate', data);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to initiate UPI payment');
    }
  },

  checkUPIPaymentStatus: async (paymentId: string): Promise<{
    status: 'pending' | 'completed' | 'failed' | 'expired';
    transactionId?: string;
  }> => {
    try {
      const response = await api.get(`/payments/upi/status/${paymentId}`);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to check UPI payment status');
    }
  },

  // Wallet Payment
  getWalletBalance: async (): Promise<{
    balance: number;
    currency: string;
    lastUpdated: string;
  }> => {
    try {
      const response = await api.get('/payments/wallet/balance');
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch wallet balance');
    }
  },

  addMoneyToWallet: async (amount: number, paymentMethodId: string): Promise<{
    transactionId: string;
    status: 'pending' | 'completed' | 'failed';
  }> => {
    try {
      const response = await api.post('/payments/wallet/add-money', {
        amount: Math.round(amount * 100), // Convert to cents
        paymentMethodId
      });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to add money to wallet');
    }
  },

  processWalletPayment: async (orderId: string): Promise<{
    success: boolean;
    transactionId?: string;
    remainingBalance: number;
  }> => {
    try {
      const response = await api.post(`/payments/wallet/pay/${orderId}`);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Wallet payment failed');
    }
  },

  // Bank Transfer
  initiateBankTransfer: async (data: {
    amount: number;
    orderId: string;
    bankAccount: {
      accountNumber: string;
      routingNumber: string;
      accountType: 'checking' | 'savings';
    };
  }): Promise<{
    transferId: string;
    estimatedDelivery: string;
    status: 'pending' | 'processing' | 'completed' | 'failed';
  }> => {
    try {
      const response = await api.post('/payments/bank-transfer/initiate', data);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to initiate bank transfer');
    }
  },

  // Cash on Delivery
  confirmCashPayment: async (orderId: string, data: {
    amountReceived: number;
    collectedBy: string; // Delivery agent ID
    customerSignature?: string;
    notes?: string;
  }): Promise<{
    transactionId: string;
    receiptUrl: string;
  }> => {
    try {
      const response = await api.post(`/payments/cash/confirm/${orderId}`, data);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to confirm cash payment');
    }
  },

  // Analytics and reporting (for admin)
  getPaymentAnalytics: async (filters?: {
    startDate?: string;
    endDate?: string;
    paymentMethod?: string;
    status?: string;
  }): Promise<{
    totalRevenue: number;
    totalTransactions: number;
    averageOrderValue: number;
    paymentMethodBreakdown: Record<string, number>;
    dailyRevenue: Array<{ date: string; amount: number; count: number }>;
    refundRate: number;
    failureRate: number;
  }> => {
    try {
      const response = await api.get('/admin/payments/analytics', { params: filters });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch payment analytics');
    }
  },

  // Dispute and chargeback management
  getDisputes: async (filters?: {
    status?: string;
    page?: number;
    size?: number;
  }): Promise<{
    disputes: Array<{
      id: string;
      amount: number;
      currency: string;
      status: 'warning_needs_response' | 'warning_under_review' | 'warning_closed' | 'needs_response' | 'under_review' | 'charge_refunded' | 'won' | 'lost';
      reason: string;
      orderId?: string;
      created: string;
      evidenceDueBy?: string;
    }>;
    totalElements: number;
  }> => {
    try {
      const response = await api.get('/admin/payments/disputes', { params: filters });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch disputes');
    }
  },

  submitDisputeEvidence: async (disputeId: string, evidence: {
    customerCommunication?: string;
    receipt?: string;
    shippingDocumentation?: string;
    refundPolicy?: string;
    additionalDocuments?: File[];
  }): Promise<void> => {
    try {
      const formData = new FormData();
      
      Object.entries(evidence).forEach(([key, value]) => {
        if (key === 'additionalDocuments' && Array.isArray(value)) {
          value.forEach((file) => {
            formData.append('additionalDocuments', file);
          });
        } else if (value) {
          formData.append(key, value as string);
        }
      });

      await api.post(`/admin/payments/disputes/${disputeId}/evidence`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to submit dispute evidence');
    }
  },

  // Utility functions
  formatCurrency: (amount: number, currency: string = 'INR'): string => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: currency.toUpperCase(),
    }).format(amount);
  },

  validateCardNumber: (cardNumber: string): boolean => {
    // Basic Luhn algorithm validation
    const cleanNumber = cardNumber.replace(/\s+/g, '');
    if (!/^\d+$/.test(cleanNumber)) return false;
    
    let sum = 0;
    let isEven = false;
    
    for (let i = cleanNumber.length - 1; i >= 0; i--) {
      let digit = parseInt(cleanNumber[i]);
      
      if (isEven) {
        digit *= 2;
        if (digit > 9) digit -= 9;
      }
      
      sum += digit;
      isEven = !isEven;
    }
    
    return sum % 10 === 0;
  },

  getCardBrand: (cardNumber: string): string => {
    const cleanNumber = cardNumber.replace(/\s+/g, '');
    
    if (/^4/.test(cleanNumber)) return 'visa';
    if (/^5[1-5]/.test(cleanNumber) || /^2[2-7]/.test(cleanNumber)) return 'mastercard';
    if (/^3[47]/.test(cleanNumber)) return 'amex';
    if (/^6011|^65|^4[4-9]/.test(cleanNumber)) return 'discover';
    if (/^35/.test(cleanNumber)) return 'jcb';
    if (/^30[0-5]|^36|^38/.test(cleanNumber)) return 'diners';
    
    return 'unknown';
  },

  // Test card numbers for development
  testCards: {
    visa: '4242424242424242',
    visaDebit: '4000056655665556',
    mastercard: '5555555555554444',
    amex: '378282246310005',
    declined: '4000000000000002',
    insufficientFunds: '4000000000009995',
    requiresAuthentication: '4000002500003155',
  }
};

export default paymentService;
