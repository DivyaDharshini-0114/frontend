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

export interface OrderItem {
  menuItemId: number;
  name: string;
  quantity: number;
  price: number;
  specialInstructions?: string;
  customizations?: string[];
}

export interface DeliveryAddress {
  id?: number;
  type: string;
  address: string;
  landmark?: string;
  latitude?: number;
  longitude?: number;
}

export interface Order {
  id: string;
  customerId: number;
  restaurantId: number;
  restaurantName: string;
  customerName: string;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  tax: number;
  total: number;
  status: 'PENDING' | 'CONFIRMED' | 'PREPARING' | 'READY' | 'PICKED_UP' | 'OUT_FOR_DELIVERY' | 'DELIVERED' | 'CANCELLED';
  orderType: 'DELIVERY' | 'PICKUP';
  paymentMethod: string;
  paymentStatus: 'PENDING' | 'COMPLETED' | 'FAILED' | 'REFUNDED';
  deliveryAddress?: DeliveryAddress;
  estimatedDeliveryTime?: string;
  actualDeliveryTime?: string;
  specialInstructions?: string;
  createdAt: string;
  updatedAt: string;
  rating?: number;
  review?: string;
  deliveryAgent?: {
    id: number;
    name: string;
    phone: string;
    rating: number;
    vehicleDetails?: string;
  };
}

export interface CreateOrderRequest {
  restaurantId: number;
  items: OrderItem[];
  orderType: 'DELIVERY' | 'PICKUP';
  paymentMethod: string;
  deliveryAddress?: DeliveryAddress;
  specialInstructions?: string;
}

export interface OrderFilters {
  status?: string;
  startDate?: string;
  endDate?: string;
  restaurantId?: number;
  page?: number;
  size?: number;
  sortBy?: string;
  sortDirection?: 'ASC' | 'DESC';
}

export const orderService = {
  // Create a new order
  createOrder: async (orderData: CreateOrderRequest): Promise<Order> => {
    try {
      const response = await api.post('/orders', orderData);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to create order');
    }
  },

  // Get order by ID
  getOrderById: async (orderId: string): Promise<Order> => {
    try {
      const response = await api.get(`/orders/${orderId}`);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch order details');
    }
  },

  // Get user's orders with filters
  getUserOrders: async (filters?: OrderFilters): Promise<{ orders: Order[], totalElements: number, totalPages: number }> => {
    try {
      const response = await api.get('/orders/user', { params: filters });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch orders');
    }
  },

  // Get restaurant orders (for restaurant owners)
  getRestaurantOrders: async (filters?: OrderFilters): Promise<{ orders: Order[], totalElements: number, totalPages: number }> => {
    try {
      const response = await api.get('/orders/restaurant', { params: filters });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch restaurant orders');
    }
  },

  // Update order status (for restaurant owners and delivery agents)
  updateOrderStatus: async (orderId: string, status: Order['status']): Promise<Order> => {
    try {
      const response = await api.patch(`/orders/${orderId}/status`, { status });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to update order status');
    }
  },

  // Cancel order
  cancelOrder: async (orderId: string, reason?: string): Promise<Order> => {
    try {
      const response = await api.patch(`/orders/${orderId}/cancel`, { reason });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to cancel order');
    }
  },

  // Track order (get real-time status updates)
  trackOrder: async (orderId: string): Promise<{
    order: Order;
    statusHistory: Array<{
      status: string;
      timestamp: string;
      message: string;
    }>;
    estimatedDeliveryTime?: string;
    currentLocation?: {
      latitude: number;
      longitude: number;
    };
  }> => {
    try {
      const response = await api.get(`/orders/${orderId}/track`);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to track order');
    }
  },

  // Rate and review order
  rateOrder: async (orderId: string, rating: number, review?: string): Promise<void> => {
    try {
      await api.post(`/orders/${orderId}/rate`, { rating, review });
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to rate order');
    }
  },

  // Reorder (create new order with same items)
  reorder: async (orderId: string): Promise<Order> => {
    try {
      const response = await api.post(`/orders/${orderId}/reorder`);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to reorder');
    }
  },

  // Get order receipt
  getOrderReceipt: async (orderId: string): Promise<Blob> => {
    try {
      const response = await api.get(`/orders/${orderId}/receipt`, {
        responseType: 'blob'
      });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to get receipt');
    }
  },

  // Admin methods
  getAllOrders: async (filters?: OrderFilters): Promise<{ orders: Order[], totalElements: number, totalPages: number }> => {
    try {
      const response = await api.get('/admin/orders', { params: filters });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch all orders');
    }
  },

  // Get order statistics
  getOrderStats: async (startDate?: string, endDate?: string): Promise<{
    totalOrders: number;
    completedOrders: number;
    cancelledOrders: number;
    totalRevenue: number;
    averageOrderValue: number;
    ordersByStatus: Record<string, number>;
    ordersByDate: Array<{ date: string; count: number; revenue: number }>;
  }> => {
    try {
      const response = await api.get('/orders/stats', {
        params: { startDate, endDate }
      });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch order statistics');
    }
  },

  // Get estimated delivery time
  getEstimatedDeliveryTime: async (restaurantId: number, deliveryAddress: DeliveryAddress): Promise<{
    estimatedTime: number; // in minutes
    distance: number; // in km
    deliveryFee: number;
  }> => {
    try {
      const response = await api.post('/orders/estimate-delivery', {
        restaurantId,
        deliveryAddress
      });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to get delivery estimate');
    }
  },

  // Validate order before placing
  validateOrder: async (orderData: CreateOrderRequest): Promise<{
    isValid: boolean;
    errors?: string[];
    warnings?: string[];
    suggestedChanges?: string[];
  }> => {
    try {
      const response = await api.post('/orders/validate', orderData);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to validate order');
    }
  }
};

export default orderService;