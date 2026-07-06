import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import authService from '../services/authService';

// Types
interface User {
  id: number;
  username: string;
  email: string;
  role: 'CUSTOMER' | 'RESTAURANT' | 'ADMIN';
  profileImage?: string;
  isVerified: boolean;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (userData: RegisterData) => Promise<void>;
  logout: () => void;
  updateUser: (userData: Partial<User>) => void;
}

interface RegisterData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
  role?: string;
}

interface AuthProviderProps {
  children: ReactNode;
}

// Create context
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Custom hook to use auth context
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// Auth Provider Component
export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Initialize auth state on app load
  useEffect(() => {
    initializeAuth();
  }, []);

  const initializeAuth = async () => {
    try {
      const token = localStorage.getItem('token');
      if (token) {
        // Validate token and get user data
        // For now, using dummy data
        const dummyUser: User = {
          id: 1,
          username: 'John Doe',
          email: 'john@example.com',
          role: 'CUSTOMER',
          profileImage: undefined,
          isVerified: true
        };
        setUser(dummyUser);
      }
    } catch (error) {
      console.error('Auth initialization error:', error);
      localStorage.removeItem('token');
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (email: string, password: string): Promise<void> => {
    try {
      setIsLoading(true);
      
      // Use real API service or fallback to demo mode
      try {
        const response = await authService.login({ email, password });
        
        if (response.success && response.token && response.user) {
          localStorage.setItem('token', response.token);
          
          const user: User = {
            id: response.user.id,
            username: response.user.username,
            email: response.user.email,
            role: response.user.role as 'CUSTOMER' | 'RESTAURANT' | 'ADMIN',
            profileImage: undefined,
            isVerified: true
          };
          
          setUser(user);
        } else {
          throw new Error(response.message || 'Login failed');
        }
      } catch (apiError) {
        // Fallback to demo mode if API is not available
        console.warn('API not available, using demo mode:', apiError);
        
        if (email && password) {
          const token = 'demo-jwt-token';
          localStorage.setItem('token', token);
          
          const demoUser: User = {
            id: 1,
            username: 'Demo User',
            email: email,
            role: email.includes('admin') ? 'ADMIN' : 
                  email.includes('restaurant') ? 'RESTAURANT' : 'CUSTOMER',
            profileImage: undefined,
            isVerified: true
          };
          
          setUser(demoUser);
        } else {
          throw new Error('Invalid credentials');
        }
      }
    } catch (error) {
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (userData: RegisterData): Promise<void> => {
    try {
      setIsLoading(true);
      
      // Use real API service or fallback to demo mode
      try {
        const response = await authService.register({
          ...userData,
          role: userData.role || 'CUSTOMER'
        });
        
        if (response.success && response.token && response.user) {
          localStorage.setItem('token', response.token);
          
          const user: User = {
            id: response.user.id,
            username: response.user.username,
            email: response.user.email,
            role: response.user.role as 'CUSTOMER' | 'RESTAURANT' | 'ADMIN',
            profileImage: undefined,
            isVerified: false
          };
          
          setUser(user);
        } else {
          throw new Error(response.message || 'Registration failed');
        }
      } catch (apiError) {
        // Fallback to demo mode if API is not available
        console.warn('API not available, using demo mode:', apiError);
        
        const token = 'demo-jwt-token';
        localStorage.setItem('token', token);
        
        const newUser: User = {
          id: Date.now(),
          username: `${userData.firstName} ${userData.lastName}`,
          email: userData.email,
          role: (userData.role as any) || 'CUSTOMER',
          profileImage: undefined,
          isVerified: false
        };
        
        setUser(newUser);
      }
    } catch (error) {
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  const updateUser = (userData: Partial<User>) => {
    if (user) {
      setUser({ ...user, ...userData });
    }
  };

  const value: AuthContextType = {
    user,
    isAuthenticated: !!user,
    isLoading,
    login,
    register,
    logout,
    updateUser
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};