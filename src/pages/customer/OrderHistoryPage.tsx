import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Form, Badge, InputGroup, Pagination } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { 
  Calendar, 
  Filter, 
  Search, 
  Clock, 
  MapPin, 
  Star, 
  RefreshCw,
  Receipt,
  Eye
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface Order {
  id: string;
  restaurantName: string;
  restaurantId: string;
  items: Array<{
    name: string;
    quantity: number;
    price: number;
  }>;
  total: number;
  status: 'PENDING' | 'CONFIRMED' | 'PREPARING' | 'READY' | 'PICKED_UP' | 'OUT_FOR_DELIVERY' | 'DELIVERED' | 'CANCELLED';
  orderType: 'DELIVERY' | 'PICKUP';
  orderDate: Date;
  estimatedDeliveryTime?: Date;
  deliveredAt?: Date;
  rating?: number;
  address?: string;
  paymentMethod: string;
}

const OrderHistoryPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [filteredOrders, setFilteredOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [dateFilter, setDateFilter] = useState('ALL');
  const [currentPage, setCurrentPage] = useState(1);
  const ordersPerPage = 5;

  // Mock orders data - in real app, fetch from API
  const mockOrders: Order[] = [
    {
      id: 'ORD202401001',
      restaurantName: 'Italian Bistro',
      restaurantId: 'rest1',
      items: [
        { name: 'Margherita Pizza', quantity: 1, price: 18.99 },
        { name: 'Caesar Salad', quantity: 1, price: 12.99 }
      ],
      total: 34.97,
      status: 'DELIVERED',
      orderType: 'DELIVERY',
      orderDate: new Date('2024-01-15T18:30:00'),
      deliveredAt: new Date('2024-01-15T19:15:00'),
      rating: 5,
      address: '123 Main Street, Apartment 4B',
      paymentMethod: 'Credit Card'
    },
    {
      id: 'ORD202401002',
      restaurantName: 'Burger Palace',
      restaurantId: 'rest2',
      items: [
        { name: 'Classic Cheeseburger', quantity: 2, price: 14.99 },
        { name: 'French Fries', quantity: 1, price: 6.99 }
      ],
      total: 36.97,
      status: 'DELIVERED',
      orderType: 'PICKUP',
      orderDate: new Date('2024-01-14T12:15:00'),
      deliveredAt: new Date('2024-01-14T12:45:00'),
      rating: 4,
      paymentMethod: 'Cash'
    },
    {
      id: 'ORD202401003',
      restaurantName: 'Sushi Express',
      restaurantId: 'rest3',
      items: [
        { name: 'California Roll', quantity: 1, price: 12.99 },
        { name: 'Salmon Nigiri', quantity: 6, price: 18.99 },
        { name: 'Miso Soup', quantity: 1, price: 4.99 }
      ],
      total: 39.97,
      status: 'OUT_FOR_DELIVERY',
      orderType: 'DELIVERY',
      orderDate: new Date('2024-01-16T19:00:00'),
      estimatedDeliveryTime: new Date('2024-01-16T19:45:00'),
      address: '456 Oak Avenue, Unit 2A',
      paymentMethod: 'Credit Card'
    },
    {
      id: 'ORD202401004',
      restaurantName: 'Mexican Cantina',
      restaurantId: 'rest4',
      items: [
        { name: 'Chicken Tacos', quantity: 3, price: 11.99 },
        { name: 'Guacamole & Chips', quantity: 1, price: 7.99 }
      ],
      total: 21.98,
      status: 'CANCELLED',
      orderType: 'DELIVERY',
      orderDate: new Date('2024-01-13T20:30:00'),
      address: '789 Pine Street, Apt 5B',
      paymentMethod: 'Credit Card'
    },
    {
      id: 'ORD202401005',
      restaurantName: 'Thai Garden',
      restaurantId: 'rest5',
      items: [
        { name: 'Pad Thai', quantity: 1, price: 15.99 },
        { name: 'Tom Yum Soup', quantity: 1, price: 9.99 }
      ],
      total: 28.98,
      status: 'DELIVERED',
      orderType: 'DELIVERY',
      orderDate: new Date('2024-01-12T17:45:00'),
      deliveredAt: new Date('2024-01-12T18:30:00'),
      rating: 5,
      address: '123 Main Street, Apartment 4B',
      paymentMethod: 'UPI'
    }
  ];

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login', { state: { returnTo: '/orders' } });
      return;
    }

    // Simulate API call
    const fetchOrders = async () => {
      setLoading(true);
      try {
        // Simulate network delay
        await new Promise(resolve => setTimeout(resolve, 1000));
        setOrders(mockOrders);
        setFilteredOrders(mockOrders);
      } catch (error) {
        console.error('Failed to fetch orders:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    let filtered = orders;

    // Apply search filter
    if (searchQuery) {
      filtered = filtered.filter(order =>
        order.restaurantName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        order.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        order.items.some(item => item.name.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    }

    // Apply status filter
    if (statusFilter !== 'ALL') {
      filtered = filtered.filter(order => order.status === statusFilter);
    }

    // Apply date filter
    if (dateFilter !== 'ALL') {
      const now = new Date();
      const filterDate = new Date();
      
      switch (dateFilter) {
        case 'TODAY':
          filterDate.setHours(0, 0, 0, 0);
          filtered = filtered.filter(order => order.orderDate >= filterDate);
          break;
        case 'WEEK':
          filterDate.setDate(now.getDate() - 7);
          filtered = filtered.filter(order => order.orderDate >= filterDate);
          break;
        case 'MONTH':
          filterDate.setMonth(now.getMonth() - 1);
          filtered = filtered.filter(order => order.orderDate >= filterDate);
          break;
      }
    }

    // Sort by date (newest first)
    filtered.sort((a, b) => b.orderDate.getTime() - a.orderDate.getTime());

    setFilteredOrders(filtered);
    setCurrentPage(1);
  }, [orders, searchQuery, statusFilter, dateFilter]);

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

  const getStatusText = (status: string) => {
    return status.replace('_', ' ');
  };

  const handleViewOrder = (orderId: string) => {
    navigate(`/order/${orderId}`);
  };

  const handleReorder = (order: Order) => {
    // Add order items back to cart and navigate to restaurant
    navigate(`/restaurant/${order.restaurantId}`);
  };

  const handleRateOrder = (orderId: string) => {
    // Open rating modal or navigate to rating page
    console.log('Rating order:', orderId);
  };

  const handleDownloadReceipt = (orderId: string) => {
    // Download receipt functionality
    console.log('Downloading receipt for:', orderId);
  };

  // Pagination
  const indexOfLastOrder = currentPage * ordersPerPage;
  const indexOfFirstOrder = indexOfLastOrder - ordersPerPage;
  const currentOrders = filteredOrders.slice(indexOfFirstOrder, indexOfLastOrder);
  const totalPages = Math.ceil(filteredOrders.length / ordersPerPage);

  const renderPaginationItems = () => {
    const items = [];
    const maxVisiblePages = 5;
    let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

    if (endPage - startPage + 1 < maxVisiblePages) {
      startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }

    for (let i = startPage; i <= endPage; i++) {
      items.push(
        <Pagination.Item
          key={i}
          active={i === currentPage}
          onClick={() => setCurrentPage(i)}
        >
          {i}
        </Pagination.Item>
      );
    }
    return items;
  };

  if (loading) {
    return (
      <Container className="py-5 text-center">
        <div className="spinner-border" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="mt-3">Loading your orders...</p>
      </Container>
    );
  }

  return (
    <Container className="py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Order History</h2>
        <Button variant="outline-primary" size="sm">
          <RefreshCw size={16} className="me-2" />
          Refresh
        </Button>
      </div>

      {/* Filters */}
      <Card className="mb-4">
        <Card.Body>
          <Row>
            <Col md={4}>
              <Form.Group>
                <Form.Label className="small text-muted">Search Orders</Form.Label>
                <InputGroup>
                  <InputGroup.Text>
                    <Search size={16} />
                  </InputGroup.Text>
                  <Form.Control
                    type="text"
                    placeholder="Search by restaurant, order ID, or items..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </InputGroup>
              </Form.Group>
            </Col>
            <Col md={4}>
              <Form.Group>
                <Form.Label className="small text-muted">Status Filter</Form.Label>
                <Form.Select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="ALL">All Statuses</option>
                  <option value="DELIVERED">Delivered</option>
                  <option value="OUT_FOR_DELIVERY">Out for Delivery</option>
                  <option value="PREPARING">Preparing</option>
                  <option value="CONFIRMED">Confirmed</option>
                  <option value="PENDING">Pending</option>
                  <option value="CANCELLED">Cancelled</option>
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={4}>
              <Form.Group>
                <Form.Label className="small text-muted">Date Filter</Form.Label>
                <Form.Select
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                >
                  <option value="ALL">All Time</option>
                  <option value="TODAY">Today</option>
                  <option value="WEEK">Last 7 Days</option>
                  <option value="MONTH">Last 30 Days</option>
                </Form.Select>
              </Form.Group>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* Results Summary */}
      <div className="d-flex justify-content-between align-items-center mb-3">
        <div>
          <span className="text-muted">
            Showing {indexOfFirstOrder + 1}-{Math.min(indexOfLastOrder, filteredOrders.length)} of {filteredOrders.length} orders
          </span>
        </div>
      </div>

      {/* Orders List */}
      {currentOrders.length === 0 ? (
        <Card>
          <Card.Body className="text-center py-5">
            <div className="mb-3">
              <Clock size={48} className="text-muted" />
            </div>
            <h4>No Orders Found</h4>
            <p className="text-muted">
              {orders.length === 0 
                ? "You haven't placed any orders yet."
                : "No orders match your current filters."
              }
            </p>
            {orders.length === 0 && (
              <Button variant="primary" onClick={() => navigate('/restaurants')}>
                Browse Restaurants
              </Button>
            )}
          </Card.Body>
        </Card>
      ) : (
        <>
          {currentOrders.map((order) => (
            <Card key={order.id} className="mb-4">
              <Card.Body>
                <Row>
                  <Col md={8}>
                    {/* Order Header */}
                    <div className="d-flex justify-content-between align-items-start mb-3">
                      <div>
                        <h5 className="mb-1">{order.restaurantName}</h5>
                        <div className="d-flex align-items-center gap-3 text-muted small">
                          <span>Order #{order.id}</span>
                          <span>•</span>
                          <span className="d-flex align-items-center">
                            <Calendar size={14} className="me-1" />
                            {order.orderDate.toLocaleDateString()} at {order.orderDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                          <span>•</span>
                          <span className="text-capitalize">{order.orderType.toLowerCase()}</span>
                        </div>
                      </div>
                      <Badge bg={getStatusColor(order.status)} className="px-3 py-2">
                        {getStatusText(order.status)}
                      </Badge>
                    </div>

                    {/* Order Items */}
                    <div className="mb-3">
                      <div className="small">
                        {order.items.map((item, index) => (
                          <span key={index}>
                            {item.quantity}x {item.name}
                            {index < order.items.length - 1 ? ', ' : ''}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Additional Info */}
                    <div className="d-flex align-items-center gap-4 small text-muted">
                      <span>Total: ${order.total.toFixed(2)}</span>
                      <span>•</span>
                      <span>{order.paymentMethod}</span>
                      {order.address && (
                        <>
                          <span>•</span>
                          <span className="d-flex align-items-center">
                            <MapPin size={14} className="me-1" />
                            {order.address}
                          </span>
                        </>
                      )}
                      {order.deliveredAt && (
                        <>
                          <span>•</span>
                          <span>Delivered at {order.deliveredAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        </>
                      )}
                    </div>

                    {/* Rating */}
                    {order.rating && (
                      <div className="mt-2">
                        <div className="d-flex align-items-center">
                          <span className="small text-muted me-2">Your rating:</span>
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              size={16}
                              className={i < order.rating! ? 'text-warning' : 'text-muted'}
                              fill={i < order.rating! ? 'currentColor' : 'none'}
                            />
                          ))}
                        </div>
                      </div>
                    )}
                  </Col>

                  <Col md={4}>
                    {/* Action Buttons */}
                    <div className="d-grid gap-2">
                      <Button
                        variant="outline-primary"
                        size="sm"
                        onClick={() => handleViewOrder(order.id)}
                      >
                        <Eye size={16} className="me-2" />
                        View Details
                      </Button>
                      
                      <Button
                        variant="outline-secondary"
                        size="sm"
                        onClick={() => handleReorder(order)}
                      >
                        <RefreshCw size={16} className="me-2" />
                        Order Again
                      </Button>

                      {order.status === 'DELIVERED' && !order.rating && (
                        <Button
                          variant="outline-warning"
                          size="sm"
                          onClick={() => handleRateOrder(order.id)}
                        >
                          <Star size={16} className="me-2" />
                          Rate Order
                        </Button>
                      )}

                      {(order.status === 'DELIVERED' || order.status === 'CANCELLED') && (
                        <Button
                          variant="outline-info"
                          size="sm"
                          onClick={() => handleDownloadReceipt(order.id)}
                        >
                          <Receipt size={16} className="me-2" />
                          Receipt
                        </Button>
                      )}
                    </div>
                  </Col>
                </Row>
              </Card.Body>
            </Card>
          ))}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="d-flex justify-content-center">
              <Pagination>
                <Pagination.Prev
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(currentPage - 1)}
                />
                {renderPaginationItems()}
                <Pagination.Next
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage(currentPage + 1)}
                />
              </Pagination>
            </div>
          )}
        </>
      )}
    </Container>
  );
};

export default OrderHistoryPage;