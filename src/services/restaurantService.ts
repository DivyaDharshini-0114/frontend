import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:8081/api';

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

export interface Restaurant {
  id: number;
  name: string;
  description: string;
  cuisine: string[];
  rating: number;
  reviewCount?: number;
  deliveryTime: string;
  deliveryFee?: number;
  minimumOrder?: number;
  image: string;
  coverImage?: string;
  isOpen?: boolean;
  distance: number;
  location: string;
  address?: string;
  phone?: string;
  tags?: string[];
  openingHours?: string;
  isVeg: boolean;
  priceRange: number[];
}

export interface MenuItem {
  id: number;
  name: string;
  description: string;
  price: number;
  image: string;
  isAvailable?: boolean;
  isVeg: boolean;
  isBestseller?: boolean;
  rating: number;
  totalOrders?: number;
  preparationTime: number;
  spiceLevel?: string;
  category: string;
}

export interface RestaurantFilters {
  search?: string;
  cuisine?: string;
  minRating?: number;
  maxDeliveryFee?: number;
  isVegOnly?: boolean;
  sortBy?: 'rating' | 'deliveryTime' | 'deliveryFee' | 'distance';
  latitude?: number;
  longitude?: number;
}

export const restaurantService = {
  // Get all restaurants with optional filters
  getRestaurants: async (filters?: RestaurantFilters) => {
    try {
      const response = await api.get('/restaurants', { params: filters });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch restaurants');
    }
  },

  // Get restaurant by ID
  getRestaurantById: async (id: number): Promise<Restaurant> => {
    try {
      const response = await api.get(`/restaurants/${id}`);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch restaurant details');
    }
  },

  // Get restaurant menu
  getRestaurantMenu: async (restaurantId: number): Promise<MenuItem[]> => {
    try {
      const response = await api.get(`/restaurants/${restaurantId}/menu`);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch menu');
    }
  },

  // Get nearby restaurants
  getNearbyRestaurants: async (latitude: number, longitude: number, radius = 10) => {
    try {
      const response = await api.get('/restaurants/nearby', {
        params: { latitude, longitude, radius }
      });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch nearby restaurants');
    }
  },

  // Search restaurants
  searchRestaurants: async (query: string) => {
    try {
      const response = await api.get('/restaurants/search', {
        params: { q: query }
      });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Search failed');
    }
  },

  // Get restaurant reviews
  getRestaurantReviews: async (restaurantId: number) => {
    try {
      const response = await api.get(`/restaurants/${restaurantId}/reviews`);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch reviews');
    }
  },

  // Add restaurant to favorites
  addToFavorites: async (restaurantId: number) => {
    try {
      const response = await api.post(`/restaurants/${restaurantId}/favorite`);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to add to favorites');
    }
  },

  // Remove restaurant from favorites
  removeFromFavorites: async (restaurantId: number) => {
    try {
      const response = await api.delete(`/restaurants/${restaurantId}/favorite`);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to remove from favorites');
    }
  },

  // Get user's favorite restaurants
  getFavoriteRestaurants: async () => {
    try {
      const response = await api.get('/restaurants/favorites');
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch favorites');
    }
  },

  // Get cuisines list
  getCuisines: async () => {
    try {
      const response = await api.get('/restaurants/cuisines');
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch cuisines');
    }
  },
};

export default restaurantService;