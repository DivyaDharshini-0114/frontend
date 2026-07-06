import { io, Socket } from 'socket.io-client';

export interface OrderUpdate {
  orderId: string;
  status: string;
  message: string;
  timestamp: string;
  estimatedDeliveryTime?: string;
  deliveryAgentLocation?: {
    latitude: number;
    longitude: number;
  };
}

export interface NotificationUpdate {
  id: string;
  type: 'ORDER_UPDATE' | 'PROMOTION' | 'SYSTEM_ALERT' | 'MESSAGE';
  title: string;
  message: string;
  timestamp: string;
  data?: any;
}

export interface RestaurantUpdate {
  restaurantId: number;
  type: 'NEW_ORDER' | 'ORDER_CANCELLED' | 'STATUS_CHANGE';
  data: any;
  timestamp: string;
}

class WebSocketService {
  private socket: Socket | null = null;
  private isConnected: boolean = false;
  private reconnectAttempts: number = 0;
  private maxReconnectAttempts: number = 5;
  private reconnectDelay: number = 1000;

  private orderUpdateCallbacks: ((update: OrderUpdate) => void)[] = [];
  private notificationCallbacks: ((notification: NotificationUpdate) => void)[] = [];
  private restaurantUpdateCallbacks: ((update: RestaurantUpdate) => void)[] = [];
  private connectionStatusCallbacks: ((connected: boolean) => void)[] = [];

  connect(userId?: number, userRole?: string) {
    if (this.socket && this.isConnected) {
      return;
    }

    const token = localStorage.getItem('token');
    const socketUrl = process.env.REACT_APP_WEBSOCKET_URL || 'http://localhost:8080';

    this.socket = io(socketUrl, {
      auth: {
        token,
        userId,
        userRole
      },
      reconnection: true,
      reconnectionAttempts: this.maxReconnectAttempts,
      reconnectionDelay: this.reconnectDelay
    });

    this.setupEventListeners();
  }

  private setupEventListeners() {
    if (!this.socket) return;

    this.socket.on('connect', () => {
      console.log('Connected to WebSocket server');
      this.isConnected = true;
      this.reconnectAttempts = 0;
      this.notifyConnectionStatusCallbacks(true);
    });

    this.socket.on('disconnect', (reason) => {
      console.log('Disconnected from WebSocket server:', reason);
      this.isConnected = false;
      this.notifyConnectionStatusCallbacks(false);
    });

    this.socket.on('reconnect_attempt', (attemptNumber) => {
      console.log(`WebSocket reconnection attempt ${attemptNumber}`);
      this.reconnectAttempts = attemptNumber;
    });

    this.socket.on('reconnect_failed', () => {
      console.error('WebSocket reconnection failed');
      this.isConnected = false;
    });

    // Order tracking events
    this.socket.on('order-update', (update: OrderUpdate) => {
      console.log('Received order update:', update);
      this.orderUpdateCallbacks.forEach(callback => callback(update));
    });

    // General notifications
    this.socket.on('notification', (notification: NotificationUpdate) => {
      console.log('Received notification:', notification);
      this.notificationCallbacks.forEach(callback => callback(notification));
    });

    // Restaurant-specific updates
    this.socket.on('restaurant-update', (update: RestaurantUpdate) => {
      console.log('Received restaurant update:', update);
      this.restaurantUpdateCallbacks.forEach(callback => callback(update));
    });

    // Error handling
    this.socket.on('error', (error) => {
      console.error('WebSocket error:', error);
    });
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.isConnected = false;
      this.notifyConnectionStatusCallbacks(false);
    }
  }

  // Order tracking methods
  subscribeToOrderUpdates(callback: (update: OrderUpdate) => void) {
    this.orderUpdateCallbacks.push(callback);
    
    // Return unsubscribe function
    return () => {
      const index = this.orderUpdateCallbacks.indexOf(callback);
      if (index > -1) {
        this.orderUpdateCallbacks.splice(index, 1);
      }
    };
  }

  trackOrder(orderId: string) {
    if (this.socket && this.isConnected) {
      this.socket.emit('track-order', { orderId });
    }
  }

  stopTrackingOrder(orderId: string) {
    if (this.socket && this.isConnected) {
      this.socket.emit('stop-tracking-order', { orderId });
    }
  }

  // Notification methods
  subscribeToNotifications(callback: (notification: NotificationUpdate) => void) {
    this.notificationCallbacks.push(callback);
    
    return () => {
      const index = this.notificationCallbacks.indexOf(callback);
      if (index > -1) {
        this.notificationCallbacks.splice(index, 1);
      }
    };
  }

  markNotificationAsRead(notificationId: string) {
    if (this.socket && this.isConnected) {
      this.socket.emit('notification-read', { notificationId });
    }
  }

  // Restaurant methods (for restaurant owners)
  subscribeToRestaurantUpdates(callback: (update: RestaurantUpdate) => void) {
    this.restaurantUpdateCallbacks.push(callback);
    
    return () => {
      const index = this.restaurantUpdateCallbacks.indexOf(callback);
      if (index > -1) {
        this.restaurantUpdateCallbacks.splice(index, 1);
      }
    };
  }

  joinRestaurantRoom(restaurantId: number) {
    if (this.socket && this.isConnected) {
      this.socket.emit('join-restaurant-room', { restaurantId });
    }
  }

  leaveRestaurantRoom(restaurantId: number) {
    if (this.socket && this.isConnected) {
      this.socket.emit('leave-restaurant-room', { restaurantId });
    }
  }

  updateOrderStatus(orderId: string, status: string) {
    if (this.socket && this.isConnected) {
      this.socket.emit('update-order-status', { orderId, status });
    }
  }

  // Admin methods
  joinAdminRoom() {
    if (this.socket && this.isConnected) {
      this.socket.emit('join-admin-room');
    }
  }

  leaveAdminRoom() {
    if (this.socket && this.isConnected) {
      this.socket.emit('leave-admin-room');
    }
  }

  broadcastNotification(notification: Omit<NotificationUpdate, 'id' | 'timestamp'>) {
    if (this.socket && this.isConnected) {
      this.socket.emit('broadcast-notification', notification);
    }
  }

  // Connection status methods
  subscribeToConnectionStatus(callback: (connected: boolean) => void) {
    this.connectionStatusCallbacks.push(callback);
    
    // Immediately call with current status
    callback(this.isConnected);
    
    return () => {
      const index = this.connectionStatusCallbacks.indexOf(callback);
      if (index > -1) {
        this.connectionStatusCallbacks.splice(index, 1);
      }
    };
  }

  private notifyConnectionStatusCallbacks(connected: boolean) {
    this.connectionStatusCallbacks.forEach(callback => callback(connected));
  }

  // Utility methods
  isSocketConnected(): boolean {
    return this.isConnected && this.socket?.connected === true;
  }

  getConnectionStatus(): {
    connected: boolean;
    reconnectAttempts: number;
    socketId?: string;
  } {
    return {
      connected: this.isConnected,
      reconnectAttempts: this.reconnectAttempts,
      socketId: this.socket?.id
    };
  }

  // Location sharing for delivery tracking
  shareLocation(orderId: string, location: { latitude: number; longitude: number }) {
    if (this.socket && this.isConnected) {
      this.socket.emit('share-location', { orderId, location, timestamp: new Date().toISOString() });
    }
  }

  subscribeToLocationUpdates(orderId: string, callback: (location: { latitude: number; longitude: number; timestamp: string }) => void) {
    if (this.socket && this.isConnected) {
      this.socket.emit('subscribe-location-updates', { orderId });
      
      const eventName = `location-update-${orderId}`;
      this.socket.on(eventName, callback);
      
      return () => {
        if (this.socket) {
          this.socket.off(eventName, callback);
          this.socket.emit('unsubscribe-location-updates', { orderId });
        }
      };
    }
    
    return () => {};
  }

  // Chat/messaging (for customer support)
  sendMessage(conversationId: string, message: string, attachments?: File[]) {
    if (this.socket && this.isConnected) {
      this.socket.emit('send-message', {
        conversationId,
        message,
        attachments: attachments?.map(file => ({
          name: file.name,
          type: file.type,
          size: file.size
        })),
        timestamp: new Date().toISOString()
      });
    }
  }

  subscribeToMessages(conversationId: string, callback: (message: any) => void) {
    if (this.socket && this.isConnected) {
      this.socket.emit('join-conversation', { conversationId });
      
      const eventName = `message-${conversationId}`;
      this.socket.on(eventName, callback);
      
      return () => {
        if (this.socket) {
          this.socket.off(eventName, callback);
          this.socket.emit('leave-conversation', { conversationId });
        }
      };
    }
    
    return () => {};
  }

  // Typing indicators
  sendTypingIndicator(conversationId: string, isTyping: boolean) {
    if (this.socket && this.isConnected) {
      this.socket.emit('typing-indicator', { conversationId, isTyping });
    }
  }

  subscribeToTypingIndicators(conversationId: string, callback: (data: { userId: number; isTyping: boolean }) => void) {
    if (this.socket && this.isConnected) {
      const eventName = `typing-${conversationId}`;
      this.socket.on(eventName, callback);
      
      return () => {
        if (this.socket) {
          this.socket.off(eventName, callback);
        }
      };
    }
    
    return () => {};
  }
}

// Create a singleton instance
const websocketService = new WebSocketService();

export default websocketService;
export { WebSocketService };