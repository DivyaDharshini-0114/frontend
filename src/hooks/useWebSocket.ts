import { useEffect, useCallback, useRef, useState } from 'react';
import websocketService, { OrderUpdate, NotificationUpdate, RestaurantUpdate } from '../services/websocketService';
import { useAuth } from '../context/AuthContext';

export const useWebSocket = () => {
  const { user, isAuthenticated } = useAuth();
  const [isConnected, setIsConnected] = useState(false);
  const [notifications, setNotifications] = useState<NotificationUpdate[]>([]);
  const unsubscribeConnectionRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (isAuthenticated && user) {
      // Connect to WebSocket
      websocketService.connect(user.id, user.role);
      
      // Subscribe to connection status
      unsubscribeConnectionRef.current = websocketService.subscribeToConnectionStatus(
        (connected) => setIsConnected(connected)
      );

      // Subscribe to notifications
      const unsubscribeNotifications = websocketService.subscribeToNotifications(
        (notification) => {
          setNotifications(prev => [notification, ...prev.slice(0, 49)]); // Keep last 50 notifications
        }
      );

      return () => {
        unsubscribeNotifications();
        if (unsubscribeConnectionRef.current) {
          unsubscribeConnectionRef.current();
        }
      };
    } else {
      websocketService.disconnect();
    }
  }, [isAuthenticated, user]);

  const clearNotifications = useCallback(() => {
    setNotifications([]);
  }, []);

  const markNotificationAsRead = useCallback((notificationId: string) => {
    websocketService.markNotificationAsRead(notificationId);
    setNotifications(prev => 
      prev.filter(notification => notification.id !== notificationId)
    );
  }, []);

  return {
    isConnected,
    notifications,
    clearNotifications,
    markNotificationAsRead,
    websocketService
  };
};

export const useOrderTracking = (orderId?: string) => {
  const [orderUpdates, setOrderUpdates] = useState<OrderUpdate[]>([]);
  const [latestUpdate, setLatestUpdate] = useState<OrderUpdate | null>(null);
  const unsubscribeRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (orderId) {
      // Subscribe to order updates
      unsubscribeRef.current = websocketService.subscribeToOrderUpdates((update) => {
        if (update.orderId === orderId) {
          setLatestUpdate(update);
          setOrderUpdates(prev => [update, ...prev]);
        }
      });

      // Start tracking the order
      websocketService.trackOrder(orderId);

      return () => {
        if (unsubscribeRef.current) {
          unsubscribeRef.current();
        }
        websocketService.stopTrackingOrder(orderId);
      };
    }
  }, [orderId]);

  return {
    orderUpdates,
    latestUpdate,
    trackOrder: websocketService.trackOrder.bind(websocketService),
    stopTrackingOrder: websocketService.stopTrackingOrder.bind(websocketService)
  };
};

export const useRestaurantUpdates = (restaurantId?: number) => {
  const [updates, setUpdates] = useState<RestaurantUpdate[]>([]);
  const [newOrderCount, setNewOrderCount] = useState(0);
  const unsubscribeRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (restaurantId) {
      // Subscribe to restaurant updates
      unsubscribeRef.current = websocketService.subscribeToRestaurantUpdates((update) => {
        if (update.restaurantId === restaurantId) {
          setUpdates(prev => [update, ...prev.slice(0, 49)]); // Keep last 50 updates
          
          if (update.type === 'NEW_ORDER') {
            setNewOrderCount(prev => prev + 1);
          }
        }
      });

      // Join restaurant room
      websocketService.joinRestaurantRoom(restaurantId);

      return () => {
        if (unsubscribeRef.current) {
          unsubscribeRef.current();
        }
        websocketService.leaveRestaurantRoom(restaurantId);
      };
    }
  }, [restaurantId]);

  const clearNewOrderCount = useCallback(() => {
    setNewOrderCount(0);
  }, []);

  const updateOrderStatus = useCallback((orderId: string, status: string) => {
    websocketService.updateOrderStatus(orderId, status);
  }, []);

  return {
    updates,
    newOrderCount,
    clearNewOrderCount,
    updateOrderStatus
  };
};

export const useLocationTracking = (orderId?: string) => {
  const [deliveryLocation, setDeliveryLocation] = useState<{
    latitude: number;
    longitude: number;
    timestamp: string;
  } | null>(null);
  const unsubscribeRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (orderId) {
      unsubscribeRef.current = websocketService.subscribeToLocationUpdates(
        orderId,
        (location) => {
          setDeliveryLocation(location);
        }
      );

      return () => {
        if (unsubscribeRef.current) {
          unsubscribeRef.current();
        }
      };
    }
  }, [orderId]);

  const shareLocation = useCallback((location: { latitude: number; longitude: number }) => {
    if (orderId) {
      websocketService.shareLocation(orderId, location);
    }
  }, [orderId]);

  return {
    deliveryLocation,
    shareLocation
  };
};

export const useChat = (conversationId?: string) => {
  const [messages, setMessages] = useState<any[]>([]);
  const [isTyping, setIsTyping] = useState<{ [userId: number]: boolean }>({});
  const unsubscribeMessagesRef = useRef<(() => void) | null>(null);
  const unsubscribeTypingRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (conversationId) {
      // Subscribe to messages
      unsubscribeMessagesRef.current = websocketService.subscribeToMessages(
        conversationId,
        (message) => {
          setMessages(prev => [...prev, message]);
        }
      );

      // Subscribe to typing indicators
      unsubscribeTypingRef.current = websocketService.subscribeToTypingIndicators(
        conversationId,
        ({ userId, isTyping: typing }) => {
          setIsTyping(prev => ({
            ...prev,
            [userId]: typing
          }));
        }
      );

      return () => {
        if (unsubscribeMessagesRef.current) {
          unsubscribeMessagesRef.current();
        }
        if (unsubscribeTypingRef.current) {
          unsubscribeTypingRef.current();
        }
      };
    }
  }, [conversationId]);

  const sendMessage = useCallback((message: string, attachments?: File[]) => {
    if (conversationId) {
      websocketService.sendMessage(conversationId, message, attachments);
    }
  }, [conversationId]);

  const sendTypingIndicator = useCallback((typing: boolean) => {
    if (conversationId) {
      websocketService.sendTypingIndicator(conversationId, typing);
    }
  }, [conversationId]);

  return {
    messages,
    isTyping,
    sendMessage,
    sendTypingIndicator
  };
};

// Admin-specific hook
export const useAdminWebSocket = () => {
  const { user } = useAuth();
  const [systemAlerts, setSystemAlerts] = useState<NotificationUpdate[]>([]);

  useEffect(() => {
    if (user?.role === 'ADMIN') {
      websocketService.joinAdminRoom();

      const unsubscribe = websocketService.subscribeToNotifications((notification) => {
        if (notification.type === 'SYSTEM_ALERT') {
          setSystemAlerts(prev => [notification, ...prev.slice(0, 19)]); // Keep last 20 alerts
        }
      });

      return () => {
        unsubscribe();
        websocketService.leaveAdminRoom();
      };
    }
  }, [user]);

  const broadcastNotification = useCallback((notification: Omit<NotificationUpdate, 'id' | 'timestamp'>) => {
    websocketService.broadcastNotification(notification);
  }, []);

  return {
    systemAlerts,
    broadcastNotification
  };
};