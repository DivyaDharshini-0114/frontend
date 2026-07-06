import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Badge, Alert, Table } from 'react-bootstrap';
import { 
  Store, 
  ShoppingBag, 
  DollarSign, 
  Plus, 
  Edit, 
  Eye,
  Star,
  TrendingUp
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';

interface RestaurantData {
  id: number;
  name: string;
  description: string;
  cuisine: string;
  address: string;
  phone: string;
  email: string;
  isActive: boolean;
  isVerified: boolean;
  rating: number;
  totalOrders: number;
  totalRevenue: number;
}

interface OrderSummary {
  pending: number;
  confirmed: number;
  preparing: number;
  ready: number;
  outForDelivery: number;
  delivered: number;
  cancelled: number;
}

const RestaurantDashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [restaurant, setRestaurant] = useState<RestaurantData | null>(null);
  const [orderSummary, setOrderSummary] = useState<OrderSummary>({
    pending: 0,
    confirmed: 0,
    preparing: 0,
    ready: 0,
    outForDelivery: 0,
    delivered: 0,
    cancelled: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRestaurantData();
  }, []);

  const loadRestaurantData = async () => {
    try {
      setLoading(true);
      // TODO: Replace with actual API call
      // For now, use mock data
      const mockRestaurant: RestaurantData = {
        id: 1,
        name: "Demo Restaurant",
        description: "Authentic cuisine with fresh ingredients",
        cuisine: "Indian, Chinese",
        address: "123 Food Street, City",
        phone: "+1 (555) 123-4567",
        email: "demo@restaurant.com",
        isActive: true,
        isVerified: true,
        rating: 4.5,
        totalOrders: 127,
        totalRevenue: 12500
      };
      
      const mockOrderSummary: OrderSummary = {
        pending: 3,
        confirmed: 2,
        preparing: 5,
        ready: 1,
        outForDelivery: 4,
        delivered: 45,
        cancelled: 2
      };
      
      setRestaurant(mockRestaurant);
      setOrderSummary(mockOrderSummary);
    } catch (error) {
      console.error('Failed to load restaurant data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (user?.role !== 'RESTAURANT') {
    return (
      <Container className="py-5">
        <Alert variant="warning">
          <h5>Access Denied</h5>
          <p>You need to be logged in as a restaurant owner to access this dashboard.</p>
          <Button variant="primary" onClick={() => navigate('/login')}>
            Login as Restaurant Owner
          </Button>
        </Alert>
      </Container>
    );
  }

  if (!restaurant && !loading) {
    return (
      <Container className="py-5">
        <Row className="justify-content-center">
          <Col lg={8}>
            <Card className="border-0 shadow-sm text-center">
              <Card.Body className="p-5">
                <Store size={64} className="text-muted mb-4" />
                <h3 className="fw-bold mb-3">No Restaurant Found</h3>
                <p className="text-muted mb-4">
                  You haven't created a restaurant yet. Create your restaurant profile to start managing orders and menu.
                </p>
                <Button 
                  size="lg" 
                  onClick={() => navigate('/restaurant/profile')}
                  className="px-4"
                >
                  <Plus size={20} className="me-2" />
                  Create Restaurant
                </Button>
              </Card.Body>
            </Card>
          </Col>
        </Row>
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
    <Container className="py-4">
      {/* Header */}
      <Row className="mb-4">
        <Col>
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <h1 className="fw-bold mb-1">Restaurant Dashboard</h1>
              <p className="text-muted mb-0">Welcome back, {user?.username}!</p>
            </div>
            <div className="d-flex gap-2">
              <Button variant="outline-primary" onClick={() => navigate('/restaurant/menu')}>
                <Edit size={16} className="me-2" />
                Manage Menu
              </Button>
              <Button variant="outline-success" onClick={() => navigate('/restaurant/orders')}>
                <ShoppingBag size={16} className="me-2" />
                View Orders
              </Button>
            </div>
          </div>
        </Col>
      </Row>

      {/* Restaurant Info Card */}
      <Row className="mb-4">
        <Col>
          <Card className="border-0 shadow-sm">
            <Card.Body className="p-4">
              <Row className="align-items-center">
                <Col md={8}>
                  <div className="d-flex align-items-center mb-3">
                    <Store size={32} className="text-primary me-3" />
                    <div>
                      <h4 className="fw-bold mb-1">{restaurant?.name}</h4>
                      <p className="text-muted mb-0">{restaurant?.cuisine}</p>
                    </div>
                  </div>
                  <p className="mb-2">{restaurant?.description}</p>
                  <div className="d-flex gap-3 text-sm">
                    <span><strong>Address:</strong> {restaurant?.address}</span>
                    <span><strong>Phone:</strong> {restaurant?.phone}</span>
                  </div>
                </Col>
                <Col md={4} className="text-md-end">
                  <div className="mb-2">
                    <Badge bg={restaurant?.isActive ? 'success' : 'secondary'} className="me-2">
                      {restaurant?.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                    <Badge bg={restaurant?.isVerified ? 'primary' : 'warning'}>
                      {restaurant?.isVerified ? 'Verified' : 'Pending Verification'}
                    </Badge>
                  </div>
                  <div className="d-flex justify-content-md-end align-items-center mb-2">
                    <Star size={16} className="text-warning me-1" fill="currentColor" />
                    <span className="fw-bold">{restaurant?.rating}</span>
                    <span className="text-muted ms-1">rating</span>
                  </div>
                  <Button variant="outline-primary" size="sm">
                    <Edit size={14} className="me-1" />
                    Edit Profile
                  </Button>
                </Col>
              </Row>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Stats Cards */}
      <Row className="mb-4">
        <Col md={4}>
          <Card className="border-0 shadow-sm h-100">
            <Card.Body className="p-4 text-center">
              <DollarSign size={40} className="text-success mb-3" />
              <h3 className="fw-bold text-success">${restaurant?.totalRevenue?.toLocaleString()}</h3>
              <p className="text-muted mb-0">Total Revenue</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="border-0 shadow-sm h-100">
            <Card.Body className="p-4 text-center">
              <ShoppingBag size={40} className="text-primary mb-3" />
              <h3 className="fw-bold text-primary">{restaurant?.totalOrders}</h3>
              <p className="text-muted mb-0">Total Orders</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="border-0 shadow-sm h-100">
            <Card.Body className="p-4 text-center">
              <TrendingUp size={40} className="text-info mb-3" />
              <h3 className="fw-bold text-info">{orderSummary.pending + orderSummary.confirmed + orderSummary.preparing}</h3>
              <p className="text-muted mb-0">Active Orders</p>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Order Status Overview */}
      <Row>
        <Col>
          <Card className="border-0 shadow-sm">
            <Card.Header className="bg-white border-0 py-3">
              <h5 className="fw-bold mb-0">Order Status Overview</h5>
            </Card.Header>
            <Card.Body className="p-0">
              <Table className="mb-0" hover>
                <thead className="table-light">
                  <tr>
                    <th>Status</th>
                    <th>Count</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>
                      <Badge bg="warning" className="me-2">Pending</Badge>
                      New orders waiting for confirmation
                    </td>
                    <td><span className="fw-bold">{orderSummary.pending}</span></td>
                    <td>
                      <Button variant="outline-primary" size="sm" onClick={() => navigate('/restaurant/orders?status=pending')}>
                        <Eye size={14} className="me-1" />
                        View
                      </Button>
                    </td>
                  </tr>
                  <tr>
                    <td>
                      <Badge bg="info" className="me-2">Confirmed</Badge>
                      Orders confirmed and ready to prepare
                    </td>
                    <td><span className="fw-bold">{orderSummary.confirmed}</span></td>
                    <td>
                      <Button variant="outline-primary" size="sm" onClick={() => navigate('/restaurant/orders?status=confirmed')}>
                        <Eye size={14} className="me-1" />
                        View
                      </Button>
                    </td>
                  </tr>
                  <tr>
                    <td>
                      <Badge bg="primary" className="me-2">Preparing</Badge>
                      Orders currently being prepared
                    </td>
                    <td><span className="fw-bold">{orderSummary.preparing}</span></td>
                    <td>
                      <Button variant="outline-primary" size="sm" onClick={() => navigate('/restaurant/orders?status=preparing')}>
                        <Eye size={14} className="me-1" />
                        View
                      </Button>
                    </td>
                  </tr>
                  <tr>
                    <td>
                      <Badge bg="success" className="me-2">Ready</Badge>
                      Orders ready for pickup/delivery
                    </td>
                    <td><span className="fw-bold">{orderSummary.ready}</span></td>
                    <td>
                      <Button variant="outline-primary" size="sm" onClick={() => navigate('/restaurant/orders?status=ready')}>
                        <Eye size={14} className="me-1" />
                        View
                      </Button>
                    </td>
                  </tr>
                </tbody>
              </Table>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Quick Actions */}
      <Row className="mt-4">
        <Col>
          <Card className="border-0 shadow-sm">
            <Card.Header className="bg-white border-0 py-3">
              <h5 className="fw-bold mb-0">Quick Actions</h5>
            </Card.Header>
            <Card.Body className="p-4">
              <Row>
                <Col md={3}>
                  <Button 
                    variant="outline-primary" 
                    className="w-100 py-3"
                    onClick={() => navigate('/restaurant/menu')}
                  >
                    <Edit size={24} className="d-block mx-auto mb-2" />
                    Manage Menu
                  </Button>
                </Col>
                <Col md={3}>
                  <Button 
                    variant="outline-success" 
                    className="w-100 py-3"
                    onClick={() => navigate('/restaurant/orders')}
                  >
                    <ShoppingBag size={24} className="d-block mx-auto mb-2" />
                    View Orders
                  </Button>
                </Col>
                <Col md={3}>
                  <Button 
                    variant="outline-info" 
                    className="w-100 py-3"
                    onClick={() => navigate('/restaurant/analytics')}
                  >
                    <TrendingUp size={24} className="d-block mx-auto mb-2" />
                    View Analytics
                  </Button>
                </Col>
                <Col md={3}>
                  <Button 
                    variant="outline-secondary" 
                    className="w-100 py-3"
                    onClick={() => navigate('/restaurant/profile')}
                  >
                    <Store size={24} className="d-block mx-auto mb-2" />
                    Edit Profile
                  </Button>
                </Col>
              </Row>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default RestaurantDashboard;
