import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Badge, Alert, Table, Modal, Form, InputGroup } from 'react-bootstrap';
import { 
  CheckCircle, 
  XCircle, 
  Eye, 
  Search, 
  Filter,
  ArrowLeft,
  User,
  MapPin,
  Phone,
  Package,
  DollarSign,
  Calendar,
  RefreshCw,
  Truck
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate, useSearchParams } from 'react-router-dom';

interface OrderItem {
  id: number;
  menuItemId: number;
  name: string;
  price: number;
  quantity: number;
  specialInstructions?: string;
}

interface Order {
  id: number;
  customerId: number;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  deliveryAddress: string;
  items: OrderItem[];
  totalAmount: number;
  status: 'PENDING' | 'CONFIRMED' | 'PREPARING' | 'READY' | 'OUT_FOR_DELIVERY' | 'DELIVERED' | 'CANCELLED';
  orderType: 'DELIVERY' | 'PICKUP';
  paymentStatus: 'PENDING' | 'PAID' | 'FAILED';
  paymentMethod: 'CARD' | 'CASH' | 'WALLET';
  orderTime: string;
  estimatedDeliveryTime?: string;
  actualDeliveryTime?: string;
  deliveryAgent?: {
    id: number;
    name: string;
    phone: string;
  };
  specialInstructions?: string;
}

const statusColors: Record<Order['status'], string> = {
  'PENDING': 'warning',
  'CONFIRMED': 'info',
  'PREPARING': 'primary',
  'READY': 'success',
  'OUT_FOR_DELIVERY': 'info',
  'DELIVERED': 'success',
  'CANCELLED': 'danger'
};

const statusLabels: Record<Order['status'], string> = {
  'PENDING': 'Pending Confirmation',
  'CONFIRMED': 'Confirmed',
  'PREPARING': 'Preparing',
  'READY': 'Ready for Pickup/Delivery',
  'OUT_FOR_DELIVERY': 'Out for Delivery',
  'DELIVERED': 'Delivered',
  'CANCELLED': 'Cancelled'
};

const OrderManagement: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState(searchParams.get('status') || 'all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    try {
      setLoading(true);
      // TODO: Replace with actual API call
      const mockOrders: Order[] = [
        {
          id: 1001,
          customerId: 1,
          customerName: "John Doe",
          customerPhone: "+1 (555) 123-4567",
          customerEmail: "john@example.com",
          deliveryAddress: "123 Main St, City, State 12345",
          items: [
            { id: 1, menuItemId: 1, name: "Butter Chicken", price: 16.99, quantity: 1 },
            { id: 2, menuItemId: 3, name: "Samosas", price: 6.99, quantity: 2 }
          ],
          totalAmount: 30.97,
          status: 'PENDING',
          orderType: 'DELIVERY',
          paymentStatus: 'PAID',
          paymentMethod: 'CARD',
          orderTime: new Date(Date.now() - 10 * 60000).toISOString(), // 10 minutes ago
          estimatedDeliveryTime: new Date(Date.now() + 30 * 60000).toISOString(), // 30 minutes from now
          specialInstructions: "Please ring doorbell twice"
        },
        {
          id: 1002,
          customerId: 2,
          customerName: "Jane Smith",
          customerPhone: "+1 (555) 987-6543",
          customerEmail: "jane@example.com",
          deliveryAddress: "456 Oak Ave, City, State 12345",
          items: [
            { id: 3, menuItemId: 2, name: "Vegetable Biryani", price: 14.99, quantity: 2 },
            { id: 4, menuItemId: 4, name: "Gulab Jamun", price: 5.99, quantity: 1 }
          ],
          totalAmount: 35.97,
          status: 'PREPARING',
          orderType: 'DELIVERY',
          paymentStatus: 'PAID',
          paymentMethod: 'WALLET',
          orderTime: new Date(Date.now() - 25 * 60000).toISOString(), // 25 minutes ago
          estimatedDeliveryTime: new Date(Date.now() + 15 * 60000).toISOString(), // 15 minutes from now
        },
        {
          id: 1003,
          customerId: 3,
          customerName: "Mike Johnson",
          customerPhone: "+1 (555) 456-7890",
          customerEmail: "mike@example.com",
          deliveryAddress: "Restaurant Pickup",
          items: [
            { id: 5, menuItemId: 1, name: "Butter Chicken", price: 16.99, quantity: 2 },
            { id: 6, menuItemId: 3, name: "Samosas", price: 6.99, quantity: 1, specialInstructions: "Extra spicy" }
          ],
          totalAmount: 40.97,
          status: 'READY',
          orderType: 'PICKUP',
          paymentStatus: 'PAID',
          paymentMethod: 'CARD',
          orderTime: new Date(Date.now() - 35 * 60000).toISOString(), // 35 minutes ago
        },
        {
          id: 1004,
          customerId: 4,
          customerName: "Sarah Wilson",
          customerPhone: "+1 (555) 321-0987",
          customerEmail: "sarah@example.com",
          deliveryAddress: "789 Pine St, City, State 12345",
          items: [
            { id: 7, menuItemId: 2, name: "Vegetable Biryani", price: 14.99, quantity: 1 }
          ],
          totalAmount: 14.99,
          status: 'OUT_FOR_DELIVERY',
          orderType: 'DELIVERY',
          paymentStatus: 'PAID',
          paymentMethod: 'CASH',
          orderTime: new Date(Date.now() - 45 * 60000).toISOString(), // 45 minutes ago
          estimatedDeliveryTime: new Date(Date.now() + 5 * 60000).toISOString(), // 5 minutes from now
          deliveryAgent: {
            id: 1,
            name: "Alex Driver",
            phone: "+1 (555) 111-2222"
          }
        }
      ];
      
      setOrders(mockOrders);
    } catch (error) {
      console.error('Failed to load orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (orderId: number, newStatus: Order['status']) => {
    try {
      setOrders(prev => prev.map(order => 
        order.id === orderId ? { ...order, status: newStatus } : order
      ));
      // TODO: API call to update order status
    } catch (error) {
      console.error('Failed to update order status:', error);
    }
  };

  const handleViewDetails = (order: Order) => {
    setSelectedOrder(order);
    setShowDetailsModal(true);
  };

  const filteredOrders = orders.filter(order => {
    const matchesSearch = 
      order.id.toString().includes(searchTerm) ||
      order.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.customerPhone.includes(searchTerm);
    
    const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const formatTime = (timeString: string) => {
    return new Date(timeString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const formatDate = (timeString: string) => {
    return new Date(timeString).toLocaleDateString();
  };

  const getTimeAgo = (timeString: string) => {
    const now = new Date();
    const orderTime = new Date(timeString);
    const diffMs = now.getTime() - orderTime.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 60) {
      return `${diffMins} min ago`;
    } else {
      const diffHours = Math.floor(diffMins / 60);
      return `${diffHours} hr ago`;
    }
  };

  if (user?.role !== 'RESTAURANT') {
    return (
      <Container className="py-5">
        <Alert variant="warning">
          <h5>Access Denied</h5>
          <p>You need to be logged in as a restaurant owner to manage orders.</p>
          <Button variant="primary" onClick={() => navigate('/login')}>
            Login as Restaurant Owner
          </Button>
        </Alert>
      </Container>
    );
  }

  if (loading) {
    return (
      <Container className="py-5 d-flex justify-content-center">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </Container>
    );
  }

  return (
    <>
      <Container className="py-4">
        {/* Header */}
        <Row className="mb-4">
          <Col>
            <div className="d-flex justify-content-between align-items-center">
              <div className="d-flex align-items-center">
                <Button 
                  variant="outline-secondary" 
                  size="sm" 
                  className="me-3"
                  onClick={() => navigate('/restaurant/dashboard')}
                >
                  <ArrowLeft size={16} />
                </Button>
                <div>
                  <h1 className="fw-bold mb-1">Order Management</h1>
                  <p className="text-muted mb-0">Manage and track your restaurant orders</p>
                </div>
              </div>
              <Button variant="outline-primary" onClick={loadOrders}>
                <RefreshCw size={16} className="me-2" />
                Refresh
              </Button>
            </div>
          </Col>
        </Row>

        {/* Filters */}
        <Row className="mb-4">
          <Col md={6}>
            <InputGroup>
              <InputGroup.Text>
                <Search size={16} />
              </InputGroup.Text>
              <Form.Control
                type="text"
                placeholder="Search by order ID, customer name, or phone..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </InputGroup>
          </Col>
          <Col md={4}>
            <Form.Select 
              value={statusFilter} 
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All Orders</option>
              <option value="PENDING">Pending ({orders.filter(o => o.status === 'PENDING').length})</option>
              <option value="CONFIRMED">Confirmed ({orders.filter(o => o.status === 'CONFIRMED').length})</option>
              <option value="PREPARING">Preparing ({orders.filter(o => o.status === 'PREPARING').length})</option>
              <option value="READY">Ready ({orders.filter(o => o.status === 'READY').length})</option>
              <option value="OUT_FOR_DELIVERY">Out for Delivery ({orders.filter(o => o.status === 'OUT_FOR_DELIVERY').length})</option>
              <option value="DELIVERED">Delivered ({orders.filter(o => o.status === 'DELIVERED').length})</option>
              <option value="CANCELLED">Cancelled ({orders.filter(o => o.status === 'CANCELLED').length})</option>
            </Form.Select>
          </Col>
          <Col md={2}>
            <Button variant="outline-primary" className="w-100">
              <Filter size={16} className="me-2" />
              Filter
            </Button>
          </Col>
        </Row>

        {/* Orders Table */}
        <Row>
          <Col>
            <Card className="border-0 shadow-sm">
              <Card.Body className="p-0">
                <Table className="mb-0" hover responsive>
                  <thead className="table-light">
                    <tr>
                      <th>Order #</th>
                      <th>Customer</th>
                      <th>Items</th>
                      <th>Total</th>
                      <th>Type</th>
                      <th>Status</th>
                      <th>Time</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredOrders.map(order => (
                      <tr key={order.id}>
                        <td className="fw-bold">#{order.id}</td>
                        <td>
                          <div>
                            <div className="fw-bold">{order.customerName}</div>
                            <div className="text-muted small">
                              <Phone size={12} className="me-1" />
                              {order.customerPhone}
                            </div>
                          </div>
                        </td>
                        <td>
                          <div className="text-muted small">
                            {order.items.length} item{order.items.length > 1 ? 's' : ''}
                          </div>
                          <div style={{ maxWidth: '200px' }} className="text-truncate">
                            {order.items.map(item => `${item.quantity}x ${item.name}`).join(', ')}
                          </div>
                        </td>
                        <td className="fw-bold">
                          <DollarSign size={14} className="me-1" />
                          {order.totalAmount.toFixed(2)}
                        </td>
                        <td>
                          <Badge bg={order.orderType === 'DELIVERY' ? 'primary' : 'secondary'}>
                            {order.orderType === 'DELIVERY' ? (
                              <>
                                <Truck size={12} className="me-1" />
                                Delivery
                              </>
                            ) : (
                              <>
                                <Package size={12} className="me-1" />
                                Pickup
                              </>
                            )}
                          </Badge>
                        </td>
                        <td>
                          <Badge bg={statusColors[order.status]} className="w-100">
                            {statusLabels[order.status]}
                          </Badge>
                        </td>
                        <td>
                          <div className="text-muted small">
                            <Calendar size={12} className="me-1" />
                            {formatTime(order.orderTime)}
                          </div>
                          <div className="text-muted small">
                            {getTimeAgo(order.orderTime)}
                          </div>
                        </td>
                        <td>
                          <div className="d-flex gap-1">
                            <Button 
                              variant="outline-primary" 
                              size="sm"
                              onClick={() => handleViewDetails(order)}
                            >
                              <Eye size={14} />
                            </Button>
                            {order.status === 'PENDING' && (
                              <>
                                <Button 
                                  variant="success" 
                                  size="sm"
                                  onClick={() => handleStatusChange(order.id, 'CONFIRMED')}
                                >
                                  <CheckCircle size={14} />
                                </Button>
                                <Button 
                                  variant="danger" 
                                  size="sm"
                                  onClick={() => handleStatusChange(order.id, 'CANCELLED')}
                                >
                                  <XCircle size={14} />
                                </Button>
                              </>
                            )}
                            {order.status === 'CONFIRMED' && (
                              <Button 
                                variant="primary" 
                                size="sm"
                                onClick={() => handleStatusChange(order.id, 'PREPARING')}
                              >
                                Start Preparing
                              </Button>
                            )}
                            {order.status === 'PREPARING' && (
                              <Button 
                                variant="success" 
                                size="sm"
                                onClick={() => handleStatusChange(order.id, 'READY')}
                              >
                                Mark Ready
                              </Button>
                            )}
                            {order.status === 'READY' && order.orderType === 'DELIVERY' && (
                              <Button 
                                variant="info" 
                                size="sm"
                                onClick={() => handleStatusChange(order.id, 'OUT_FOR_DELIVERY')}
                              >
                                Out for Delivery
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
                {filteredOrders.length === 0 && (
                  <div className="text-center py-5">
                    <p className="text-muted">No orders found matching your criteria.</p>
                  </div>
                )}
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* Summary Cards */}
        <Row className="mt-4">
          <Col md={3}>
            <Card className="border-0 shadow-sm">
              <Card.Body className="text-center">
                <h4 className="text-warning">{orders.filter(o => o.status === 'PENDING').length}</h4>
                <p className="text-muted mb-0">Pending Orders</p>
              </Card.Body>
            </Card>
          </Col>
          <Col md={3}>
            <Card className="border-0 shadow-sm">
              <Card.Body className="text-center">
                <h4 className="text-primary">{orders.filter(o => ['CONFIRMED', 'PREPARING'].includes(o.status)).length}</h4>
                <p className="text-muted mb-0">Active Orders</p>
              </Card.Body>
            </Card>
          </Col>
          <Col md={3}>
            <Card className="border-0 shadow-sm">
              <Card.Body className="text-center">
                <h4 className="text-success">{orders.filter(o => o.status === 'DELIVERED').length}</h4>
                <p className="text-muted mb-0">Completed Today</p>
              </Card.Body>
            </Card>
          </Col>
          <Col md={3}>
            <Card className="border-0 shadow-sm">
              <Card.Body className="text-center">
                <h4 className="text-info">
                  ${orders.filter(o => o.status === 'DELIVERED').reduce((sum, order) => sum + order.totalAmount, 0).toFixed(2)}
                </h4>
                <p className="text-muted mb-0">Revenue Today</p>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>

      {/* Order Details Modal */}
      <Modal show={showDetailsModal} onHide={() => setShowDetailsModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Order Details - #{selectedOrder?.id}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedOrder && (
            <>
              {/* Customer Information */}
              <Card className="mb-3">
                <Card.Header>
                  <h6 className="mb-0">Customer Information</h6>
                </Card.Header>
                <Card.Body>
                  <Row>
                    <Col md={6}>
                      <div className="mb-2">
                        <User size={16} className="me-2 text-muted" />
                        <strong>Name:</strong> {selectedOrder.customerName}
                      </div>
                      <div className="mb-2">
                        <Phone size={16} className="me-2 text-muted" />
                        <strong>Phone:</strong> {selectedOrder.customerPhone}
                      </div>
                    </Col>
                    <Col md={6}>
                      <div className="mb-2">
                        <strong>Email:</strong> {selectedOrder.customerEmail}
                      </div>
                      <div className="mb-2">
                        <MapPin size={16} className="me-2 text-muted" />
                        <strong>Address:</strong> {selectedOrder.deliveryAddress}
                      </div>
                    </Col>
                  </Row>
                  {selectedOrder.specialInstructions && (
                    <div className="mt-3 p-3 bg-light rounded">
                      <strong>Special Instructions:</strong> {selectedOrder.specialInstructions}
                    </div>
                  )}
                </Card.Body>
              </Card>

              {/* Order Items */}
              <Card className="mb-3">
                <Card.Header>
                  <h6 className="mb-0">Order Items</h6>
                </Card.Header>
                <Card.Body>
                  <Table className="mb-0">
                    <thead>
                      <tr>
                        <th>Item</th>
                        <th>Quantity</th>
                        <th>Price</th>
                        <th>Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedOrder.items.map(item => (
                        <tr key={item.id}>
                          <td>
                            <div>{item.name}</div>
                            {item.specialInstructions && (
                              <div className="text-muted small">
                                Note: {item.specialInstructions}
                              </div>
                            )}
                          </td>
                          <td>{item.quantity}</td>
                          <td>${item.price.toFixed(2)}</td>
                          <td className="fw-bold">${(item.price * item.quantity).toFixed(2)}</td>
                        </tr>
                      ))}
                      <tr className="table-light">
                        <td colSpan={3} className="fw-bold">Total</td>
                        <td className="fw-bold">${selectedOrder.totalAmount.toFixed(2)}</td>
                      </tr>
                    </tbody>
                  </Table>
                </Card.Body>
              </Card>

              {/* Order Information */}
              <Card>
                <Card.Header>
                  <h6 className="mb-0">Order Information</h6>
                </Card.Header>
                <Card.Body>
                  <Row>
                    <Col md={6}>
                      <div className="mb-2">
                        <strong>Order Time:</strong> {formatTime(selectedOrder.orderTime)} - {formatDate(selectedOrder.orderTime)}
                      </div>
                      <div className="mb-2">
                        <strong>Order Type:</strong> 
                        <Badge bg={selectedOrder.orderType === 'DELIVERY' ? 'primary' : 'secondary'} className="ms-2">
                          {selectedOrder.orderType}
                        </Badge>
                      </div>
                      <div className="mb-2">
                        <strong>Payment Method:</strong> {selectedOrder.paymentMethod}
                      </div>
                    </Col>
                    <Col md={6}>
                      <div className="mb-2">
                        <strong>Status:</strong> 
                        <Badge bg={statusColors[selectedOrder.status]} className="ms-2">
                          {statusLabels[selectedOrder.status]}
                        </Badge>
                      </div>
                      <div className="mb-2">
                        <strong>Payment Status:</strong> 
                        <Badge bg={selectedOrder.paymentStatus === 'PAID' ? 'success' : 'warning'} className="ms-2">
                          {selectedOrder.paymentStatus}
                        </Badge>
                      </div>
                      {selectedOrder.estimatedDeliveryTime && (
                        <div className="mb-2">
                          <strong>Est. Delivery:</strong> {formatTime(selectedOrder.estimatedDeliveryTime)}
                        </div>
                      )}
                    </Col>
                  </Row>

                  {selectedOrder.deliveryAgent && (
                    <div className="mt-3 p-3 bg-light rounded">
                      <strong>Delivery Agent:</strong> {selectedOrder.deliveryAgent.name} 
                      <span className="ms-3">📞 {selectedOrder.deliveryAgent.phone}</span>
                    </div>
                  )}
                </Card.Body>
              </Card>
            </>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDetailsModal(false)}>
            Close
          </Button>
          {selectedOrder && selectedOrder.status === 'PENDING' && (
            <>
              <Button 
                variant="danger" 
                onClick={() => {
                  handleStatusChange(selectedOrder.id, 'CANCELLED');
                  setShowDetailsModal(false);
                }}
              >
                Cancel Order
              </Button>
              <Button 
                variant="success" 
                onClick={() => {
                  handleStatusChange(selectedOrder.id, 'CONFIRMED');
                  setShowDetailsModal(false);
                }}
              >
                Confirm Order
              </Button>
            </>
          )}
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default OrderManagement;
