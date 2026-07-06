import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Badge, Button, Alert } from 'react-bootstrap';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { 
  CheckCircle, 
  Clock, 
  Truck, 
  MapPin, 
  Phone, 
  MessageSquare, 
  Receipt, 
  ArrowLeft,
  Star,
  Navigation
} from 'lucide-react';

interface OrderStatus {
  id: string;
  status: 'PENDING' | 'CONFIRMED' | 'PREPARING' | 'READY' | 'PICKED_UP' | 'OUT_FOR_DELIVERY' | 'DELIVERED' | 'CANCELLED';
  timestamp: Date;
  message: string;
}

interface DeliveryAgent {
  id: string;
  name: string;
  phone: string;
  rating: number;
  vehicleDetails: string;
  currentLocation?: {
    lat: number;
    lng: number;
  };
}

interface OrderDetails {
  id: string;
  restaurantName: string;
  restaurantPhone?: string;
  items: any[];
  total: number;
  orderType: 'DELIVERY' | 'PICKUP';
  address?: any;
  paymentMethod?: any;
  specialInstructions?: string;
  estimatedDeliveryTime?: Date;
  deliveryAgent?: DeliveryAgent;
}

const OrderTrackingPage: React.FC = () => {
  const { orderId } = useParams<{ orderId: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const [order, setOrder] = useState<OrderDetails | null>(null);
  const [orderStatuses, setOrderStatuses] = useState<OrderStatus[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if order details were passed from checkout
    if (location.state?.orderDetails) {
      const orderDetails = location.state.orderDetails;
      setOrder({
        ...orderDetails,
        restaurantName: orderDetails.items[0]?.restaurantName || 'Restaurant',
        restaurantPhone: '+1 (555) 123-4567',
        estimatedDeliveryTime: new Date(Date.now() + 45 * 60 * 1000), // 45 minutes from now
        deliveryAgent: orderDetails.orderType === 'DELIVERY' ? {
          id: 'da1',
          name: 'John Smith',
          phone: '+1 (555) 987-6543',
          rating: 4.8,
          vehicleDetails: 'Honda Civic - ABC 123'
        } : undefined
      });

      // Initialize order status tracking
      const initialStatuses: OrderStatus[] = [
        {
          id: '1',
          status: 'PENDING',
          timestamp: new Date(),
          message: 'Order placed successfully'
        },
        {
          id: '2',
          status: 'CONFIRMED',
          timestamp: new Date(Date.now() + 2 * 60 * 1000),
          message: 'Order confirmed by restaurant'
        }
      ];

      setOrderStatuses(initialStatuses);
      
      // Simulate real-time updates
      const statusUpdates = [
        { status: 'PREPARING', delay: 5000, message: 'Restaurant is preparing your order' },
        { status: 'READY', delay: 15000, message: 'Your order is ready for pickup' },
        { status: 'PICKED_UP', delay: 20000, message: 'Order picked up by delivery agent' },
        { status: 'OUT_FOR_DELIVERY', delay: 25000, message: 'Order is out for delivery' }
      ];

      statusUpdates.forEach((update, index) => {
        setTimeout(() => {
          setOrderStatuses(prev => [...prev, {
            id: (prev.length + 1).toString(),
            status: update.status as any,
            timestamp: new Date(),
            message: update.message
          }]);
        }, update.delay);
      });
      
      setLoading(false);
    } else {
      // Simulate loading order from API
      setTimeout(() => {
        // Mock order data for when accessed directly
        setOrder({
          id: orderId || 'ORD123456789',
          restaurantName: 'Italian Bistro',
          restaurantPhone: '+1 (555) 123-4567',
          items: [
            { name: 'Margherita Pizza', quantity: 1, price: 18.99 },
            { name: 'Caesar Salad', quantity: 1, price: 12.99 }
          ],
          total: 34.97,
          orderType: 'DELIVERY',
          address: {
            type: 'Home',
            address: '123 Main Street, Apartment 4B, New York, NY 10001'
          },
          paymentMethod: { name: 'Credit Card' },
          specialInstructions: 'Ring the doorbell',
          estimatedDeliveryTime: new Date(Date.now() + 30 * 60 * 1000),
          deliveryAgent: {
            id: 'da1',
            name: 'John Smith',
            phone: '+1 (555) 987-6543',
            rating: 4.8,
            vehicleDetails: 'Honda Civic - ABC 123'
          }
        });

        setOrderStatuses([
          {
            id: '1',
            status: 'PENDING',
            timestamp: new Date(Date.now() - 10 * 60 * 1000),
            message: 'Order placed successfully'
          },
          {
            id: '2',
            status: 'CONFIRMED',
            timestamp: new Date(Date.now() - 8 * 60 * 1000),
            message: 'Order confirmed by restaurant'
          },
          {
            id: '3',
            status: 'PREPARING',
            timestamp: new Date(Date.now() - 5 * 60 * 1000),
            message: 'Restaurant is preparing your order'
          },
          {
            id: '4',
            status: 'OUT_FOR_DELIVERY',
            timestamp: new Date(Date.now() - 2 * 60 * 1000),
            message: 'Order is out for delivery'
          }
        ]);
        
        setLoading(false);
      }, 1500);
    }
  }, [orderId, location.state]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING': return 'warning';
      case 'CONFIRMED': return 'info';
      case 'PREPARING': return 'primary';
      case 'READY': return 'success';
      case 'PICKED_UP': return 'success';
      case 'OUT_FOR_DELIVERY': return 'primary';
      case 'DELIVERED': return 'success';
      case 'CANCELLED': return 'danger';
      default: return 'secondary';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'PENDING': return <Clock size={20} />;
      case 'CONFIRMED': return <CheckCircle size={20} />;
      case 'PREPARING': return <Clock size={20} />;
      case 'READY': return <CheckCircle size={20} />;
      case 'PICKED_UP': return <Truck size={20} />;
      case 'OUT_FOR_DELIVERY': return <Truck size={20} />;
      case 'DELIVERED': return <CheckCircle size={20} />;
      default: return <Clock size={20} />;
    }
  };

  const currentStatus = orderStatuses[orderStatuses.length - 1]?.status;
  const isDelivered = currentStatus === 'DELIVERED';
  const estimatedTime = order?.estimatedDeliveryTime;

  if (loading) {
    return (
      <Container className="py-5 text-center">
        <div className="spinner-border" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="mt-3">Loading order details...</p>
      </Container>
    );
  }

  if (!order) {
    return (
      <Container className="py-5 text-center">
        <Alert variant="danger">
          <h4>Order Not Found</h4>
          <p>We couldn't find the order you're looking for.</p>
          <Button variant="primary" onClick={() => navigate('/orders')}>
            View All Orders
          </Button>
        </Alert>
      </Container>
    );
  }

  return (
    <Container className="py-4">
      <div className="d-flex align-items-center mb-4">
        <Button 
          variant="outline-secondary" 
          size="sm" 
          className="me-3"
          onClick={() => navigate(-1)}
        >
          <ArrowLeft size={16} />
        </Button>
        <div>
          <h2 className="mb-0">Order #{order.id}</h2>
          <p className="text-muted mb-0">{order.restaurantName}</p>
        </div>
      </div>

      <Row>
        <Col lg={8}>
          {/* Order Status Timeline */}
          <Card className="mb-4">
            <Card.Header>
              <div className="d-flex justify-content-between align-items-center">
                <h5 className="mb-0">Order Status</h5>
                <Badge bg={getStatusColor(currentStatus)} className="px-3 py-2">
                  {currentStatus?.replace('_', ' ')}
                </Badge>
              </div>
            </Card.Header>
            <Card.Body>
              {!isDelivered && estimatedTime && (
                <Alert variant="info" className="mb-4">
                  <Clock size={16} className="me-2" />
                  Estimated {order.orderType === 'DELIVERY' ? 'delivery' : 'pickup'} time: {' '}
                  <strong>{estimatedTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</strong>
                </Alert>
              )}

              <div className="timeline">
                {orderStatuses.map((status, index) => (
                  <div key={status.id} className="timeline-item d-flex align-items-start mb-4">
                    <div className={`timeline-marker bg-${getStatusColor(status.status)} rounded-circle p-2 me-3 d-flex align-items-center justify-content-center`} style={{ minWidth: '40px', height: '40px' }}>
                      <div className="text-white">
                        {getStatusIcon(status.status)}
                      </div>
                    </div>
                    <div className="timeline-content flex-grow-1">
                      <h6 className="mb-1">{status.message}</h6>
                      <p className="text-muted mb-0 small">
                        {status.timestamp.toLocaleString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </Card.Body>
          </Card>

          {/* Delivery Agent Info */}
          {order.deliveryAgent && order.orderType === 'DELIVERY' && (
            <Card className="mb-4">
              <Card.Header>
                <h5 className="mb-0">Delivery Agent</h5>
              </Card.Header>
              <Card.Body>
                <Row className="align-items-center">
                  <Col md={6}>
                    <div className="d-flex align-items-center mb-3">
                      <div className="bg-primary rounded-circle text-white d-flex align-items-center justify-content-center me-3" 
                           style={{ width: '50px', height: '50px', fontSize: '20px' }}>
                        {order.deliveryAgent.name.charAt(0)}
                      </div>
                      <div>
                        <h6 className="mb-1">{order.deliveryAgent.name}</h6>
                        <div className="d-flex align-items-center text-muted small">
                          <Star size={14} className="me-1 text-warning" />
                          {order.deliveryAgent.rating}
                        </div>
                      </div>
                    </div>
                    <p className="small text-muted mb-0">{order.deliveryAgent.vehicleDetails}</p>
                  </Col>
                  <Col md={6}>
                    <div className="d-flex gap-2">
                      <Button variant="outline-primary" size="sm" className="flex-fill">
                        <Phone size={16} className="me-2" />
                        Call
                      </Button>
                      <Button variant="outline-primary" size="sm" className="flex-fill">
                        <MessageSquare size={16} className="me-2" />
                        Message
                      </Button>
                      <Button variant="outline-primary" size="sm">
                        <Navigation size={16} />
                      </Button>
                    </div>
                  </Col>
                </Row>
              </Card.Body>
            </Card>
          )}

          {/* Restaurant Contact */}
          <Card className="mb-4">
            <Card.Header>
              <h5 className="mb-0">Restaurant Contact</h5>
            </Card.Header>
            <Card.Body>
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="mb-1">{order.restaurantName}</h6>
                  {order.restaurantPhone && (
                    <p className="text-muted mb-0">{order.restaurantPhone}</p>
                  )}
                </div>
                <Button variant="outline-primary" size="sm">
                  <Phone size={16} className="me-2" />
                  Call Restaurant
                </Button>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col lg={4}>
          {/* Order Summary */}
          <Card className="mb-4">
            <Card.Header>
              <h5 className="mb-0">Order Summary</h5>
            </Card.Header>
            <Card.Body>
              {order.items.map((item, index) => (
                <div key={index} className="d-flex justify-content-between align-items-center mb-2">
                  <span>{item.quantity}x {item.name}</span>
                  <span>${(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
              <hr />
              <div className="d-flex justify-content-between">
                <strong>Total</strong>
                <strong>${order.total.toFixed(2)}</strong>
              </div>
            </Card.Body>
          </Card>

          {/* Delivery Address */}
          {order.address && (
            <Card className="mb-4">
              <Card.Header>
                <h5 className="mb-0">
                  <MapPin size={16} className="me-2" />
                  Delivery Address
                </h5>
              </Card.Header>
              <Card.Body>
                <Badge bg="secondary" className="mb-2">{order.address.type}</Badge>
                <p className="mb-0">{order.address.address}</p>
              </Card.Body>
            </Card>
          )}

          {/* Payment Method */}
          {order.paymentMethod && (
            <Card className="mb-4">
              <Card.Header>
                <h5 className="mb-0">Payment Method</h5>
              </Card.Header>
              <Card.Body>
                <p className="mb-0">{order.paymentMethod.name}</p>
              </Card.Body>
            </Card>
          )}

          {/* Special Instructions */}
          {order.specialInstructions && (
            <Card className="mb-4">
              <Card.Header>
                <h5 className="mb-0">Special Instructions</h5>
              </Card.Header>
              <Card.Body>
                <p className="mb-0">{order.specialInstructions}</p>
              </Card.Body>
            </Card>
          )}

          {/* Actions */}
          <Card>
            <Card.Body>
              <div className="d-grid gap-2">
                <Button variant="outline-primary">
                  <Receipt size={16} className="me-2" />
                  Download Receipt
                </Button>
                {isDelivered && (
                  <Button variant="outline-warning">
                    <Star size={16} className="me-2" />
                    Rate Order
                  </Button>
                )}
                <Button variant="outline-secondary">
                  Order Again
                </Button>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default OrderTrackingPage;