import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Badge, Button, Table, Form, InputGroup, Modal, Alert, Tab, Tabs, ProgressBar } from 'react-bootstrap';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, PieChart, Pie, Cell, LineChart, Line, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { 
  Users, 
  Store, 
  ShoppingBag, 
  DollarSign, 
  TrendingUp, 
  TrendingDown,
  Search,
  Filter,
  Download,
  Eye,
  Edit,
  Trash2,
  Plus,
  AlertTriangle,
  CheckCircle,
  Clock,
  Ban,
  Star,
  MapPin,
  Phone,
  Mail,
  Calendar,
  Package,
  Award,
  IndianRupee
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { formatPrice, formatCurrency } from '../../utils/currencyUtils';
import { indianRestaurants, indianMenuItems, indianUserProfiles, adminStats } from '../../data/indianFoodData';

interface SystemStats {
  totalUsers: number;
  totalRestaurants: number;
  totalOrders: number;
  totalRevenue: number;
  activeUsers: number;
  activeRestaurants: number;
  pendingOrders: number;
  completedOrders: number;
}

interface User {
  id: string;
  name: string;
  email: string;
  role: 'CUSTOMER' | 'RESTAURANT' | 'ADMIN';
  status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
  createdAt: Date;
  lastLogin?: Date;
  totalOrders?: number;
  totalSpent?: number;
}

interface Restaurant {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  cuisine: string[];
  status: 'ACTIVE' | 'INACTIVE' | 'PENDING' | 'SUSPENDED';
  rating: number;
  totalOrders: number;
  totalRevenue: number;
  createdAt: Date;
}

interface Order {
  id: string;
  customerId: string;
  customerName: string;
  restaurantId: string;
  restaurantName: string;
  total: number;
  status: 'PENDING' | 'CONFIRMED' | 'PREPARING' | 'READY' | 'PICKED_UP' | 'OUT_FOR_DELIVERY' | 'DELIVERED' | 'CANCELLED';
  orderType: 'DELIVERY' | 'PICKUP';
  createdAt: Date;
  paymentStatus: 'PENDING' | 'COMPLETED' | 'FAILED' | 'REFUNDED';
}

const AdminDashboard: React.FC = () => {
  const { user, isAuthenticated } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPeriod, setSelectedPeriod] = useState('7'); // days
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState<'user' | 'restaurant' | 'order'>('user');
  const [selectedItem, setSelectedItem] = useState<any>(null);

  // Indian food delivery data
  const [systemStats, setSystemStats] = useState<SystemStats>({
    totalUsers: adminStats.totalUsers,
    totalRestaurants: adminStats.totalRestaurants,
    totalOrders: adminStats.totalOrders,
    totalRevenue: adminStats.totalRevenue,
    activeUsers: Math.floor(adminStats.totalUsers * 0.75),
    activeRestaurants: Math.floor(adminStats.totalRestaurants * 0.8),
    pendingOrders: 156,
    completedOrders: Math.floor(adminStats.totalOrders * 0.95)
  });

  const [users, setUsers] = useState<User[]>([
    ...indianUserProfiles.map(profile => ({
      id: profile.id.toString(),
      name: profile.name,
      email: profile.email,
      role: 'CUSTOMER' as const,
      status: 'ACTIVE' as const,
      createdAt: new Date('2024-01-15'),
      lastLogin: new Date('2024-01-20'),
      totalOrders: profile.orderHistory,
      totalSpent: profile.totalSpent
    })),
    ...indianRestaurants.map(restaurant => ({
      id: `rest_${restaurant.id}`,
      name: restaurant.name,
      email: `contact@${restaurant.name.toLowerCase().replace(/\s+/g, '')}.com`,
      role: 'RESTAURANT' as const,
      status: 'ACTIVE' as const,
      createdAt: new Date('2024-01-10'),
      lastLogin: new Date('2024-01-20'),
      totalOrders: Math.floor(Math.random() * 500) + 100
    }))
  ]);

  const [restaurants, setRestaurants] = useState<Restaurant[]>(
    indianRestaurants.map(restaurant => ({
      id: restaurant.id.toString(),
      name: restaurant.name,
      email: `contact@${restaurant.name.toLowerCase().replace(/\s+/g, '')}.com`,
      phone: `+91 ${Math.floor(Math.random() * 9000000000) + 1000000000}`,
      address: restaurant.location,
      cuisine: restaurant.cuisine,
      status: 'ACTIVE' as const,
      rating: restaurant.rating,
      totalOrders: Math.floor(Math.random() * 2000) + 500,
      totalRevenue: Math.floor(Math.random() * 500000) + 100000,
      createdAt: new Date('2024-01-10')
    }))
  );

  const [orders, setOrders] = useState<Order[]>([
    {
      id: 'ORD202401001',
      customerId: '1',
      customerName: 'Priya Sharma',
      restaurantId: '1',
      restaurantName: 'Sagar Ratna',
      total: 459,
      status: 'DELIVERED',
      orderType: 'DELIVERY',
      createdAt: new Date('2024-01-20T18:30:00'),
      paymentStatus: 'COMPLETED'
    },
    {
      id: 'ORD202401002',
      customerId: '2',
      customerName: 'Rahul Gupta',
      restaurantId: '3',
      restaurantName: 'Biryani By Kilo',
      total: 698,
      status: 'OUT_FOR_DELIVERY',
      orderType: 'DELIVERY',
      createdAt: new Date('2024-01-20T19:15:00'),
      paymentStatus: 'COMPLETED'
    },
    {
      id: 'ORD202401003',
      customerId: '3',
      customerName: 'Ananya Patel',
      restaurantId: '4',
      restaurantName: 'Rajdhani Thali',
      total: 389,
      status: 'PREPARING',
      orderType: 'DELIVERY',
      createdAt: new Date('2024-01-20T20:00:00'),
      paymentStatus: 'COMPLETED'
    },
    {
      id: 'ORD202401004',
      customerId: '1',
      customerName: 'Priya Sharma',
      restaurantId: '2',
      restaurantName: 'Haldiram\'s',
      total: 245,
      status: 'READY',
      orderType: 'PICKUP',
      createdAt: new Date('2024-01-20T17:45:00'),
      paymentStatus: 'COMPLETED'
    },
    {
      id: 'ORD202401005',
      customerId: '2',
      customerName: 'Rahul Gupta',
      restaurantId: '5',
      restaurantName: 'Karim\'s',
      total: 789,
      status: 'DELIVERED',
      orderType: 'DELIVERY',
      createdAt: new Date('2024-01-20T16:30:00'),
      paymentStatus: 'COMPLETED'
    }
  ]);

  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'ADMIN') {
      // Redirect to login or unauthorized page
      window.location.href = '/login';
      return;
    }

    // Simulate data loading
    setTimeout(() => {
      setLoading(false);
    }, 1000);
  }, [isAuthenticated, user]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ACTIVE': return 'success';
      case 'PENDING': return 'warning';
      case 'SUSPENDED': return 'danger';
      case 'INACTIVE': return 'secondary';
      case 'COMPLETED': return 'success';
      case 'DELIVERED': return 'success';
      case 'CANCELLED': return 'danger';
      case 'FAILED': return 'danger';
      case 'REFUNDED': return 'info';
      default: return 'secondary';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'ACTIVE': return <CheckCircle size={16} />;
      case 'PENDING': return <Clock size={16} />;
      case 'SUSPENDED': return <Ban size={16} />;
      case 'CANCELLED': return <Trash2 size={16} />;
      default: return <AlertTriangle size={16} />;
    }
  };

  const handleUpdateUserStatus = (userId: string, newStatus: string) => {
    setUsers(users.map(user => 
      user.id === userId ? { ...user, status: newStatus as any } : user
    ));
  };

  const handleUpdateRestaurantStatus = (restaurantId: string, newStatus: string) => {
    setRestaurants(restaurants.map(restaurant => 
      restaurant.id === restaurantId ? { ...restaurant, status: newStatus as any } : restaurant
    ));
  };

  const handleViewDetails = (type: 'user' | 'restaurant' | 'order', item: any) => {
    setModalType(type);
    setSelectedItem(item);
    setShowModal(true);
  };

  const renderStatsCard = (title: string, value: string | number, icon: React.ReactNode, trend?: { value: number; isPositive: boolean }) => (
    <Card className="h-100">
      <Card.Body>
        <div className="d-flex justify-content-between align-items-start">
          <div>
            <p className="text-muted mb-1">{title}</p>
            <h3 className="mb-0">{value}</h3>
            {trend && (
              <small className={`text-${trend.isPositive ? 'success' : 'danger'} d-flex align-items-center mt-1`}>
                {trend.isPositive ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                <span className="ms-1">{Math.abs(trend.value)}% from last period</span>
              </small>
            )}
          </div>
          <div className="text-primary">
            {icon}
          </div>
        </div>
      </Card.Body>
    </Card>
  );

  if (loading) {
    return (
      <Container className="py-5 text-center">
        <div className="spinner-border" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="mt-3">Loading admin dashboard...</p>
      </Container>
    );
  }

  return (
    <Container fluid className="py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Admin Dashboard</h2>
        <div className="d-flex gap-2">
          <Form.Select 
            size="sm" 
            style={{ width: 'auto' }}
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value)}
          >
            <option value="1">Last 24 hours</option>
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
            <option value="90">Last 3 months</option>
          </Form.Select>
          <Button variant="outline-primary" size="sm">
            <Download size={16} className="me-1" />
            Export Data
          </Button>
        </div>
      </div>

      <Tabs
        activeKey={activeTab}
        onSelect={(k) => setActiveTab(k || 'overview')}
        className="mb-4"
      >
        {/* Overview Tab */}
        <Tab eventKey="overview" title="Overview">
          {/* Stats Cards */}
          <Row className="mb-4">
            <Col md={3} className="mb-3">
              {renderStatsCard(
                'Total Users',
                systemStats.totalUsers.toLocaleString(),
                <Users size={32} />,
                { value: 12, isPositive: true }
              )}
            </Col>
            <Col md={3} className="mb-3">
              {renderStatsCard(
                'Total Restaurants',
                systemStats.totalRestaurants.toLocaleString(),
                <Store size={32} />,
                { value: 8, isPositive: true }
              )}
            </Col>
            <Col md={3} className="mb-3">
              {renderStatsCard(
                'Total Orders',
                systemStats.totalOrders.toLocaleString(),
                <ShoppingBag size={32} />,
                { value: 15, isPositive: true }
              )}
            </Col>
            <Col md={3} className="mb-3">
              {renderStatsCard(
                'Total Revenue',
                formatPrice(systemStats.totalRevenue),
                <IndianRupee size={32} />,
                { value: adminStats.revenueGrowth, isPositive: true }
              )}
            </Col>
          </Row>

          {/* Additional Stats */}
          <Row className="mb-4">
            <Col md={3} className="mb-3">
              {renderStatsCard(
                'Active Users',
                systemStats.activeUsers.toLocaleString(),
                <Users size={24} />
              )}
            </Col>
            <Col md={3} className="mb-3">
              {renderStatsCard(
                'Active Restaurants',
                systemStats.activeRestaurants.toLocaleString(),
                <Store size={24} />
              )}
            </Col>
            <Col md={3} className="mb-3">
              {renderStatsCard(
                'Pending Orders',
                systemStats.pendingOrders.toLocaleString(),
                <Clock size={24} />
              )}
            </Col>
            <Col md={3} className="mb-3">
              {renderStatsCard(
                'Completed Orders',
                systemStats.completedOrders.toLocaleString(),
                <CheckCircle size={24} />
              )}
            </Col>
          </Row>

          {/* Recent Activity */}
          <Row>
            <Col md={6}>
              <Card>
                <Card.Header>
                  <h5 className="mb-0">Recent Orders</h5>
                </Card.Header>
                <Card.Body>
                  <div className="table-responsive">
                    <Table size="sm">
                      <thead>
                        <tr>
                          <th>Order ID</th>
                          <th>Customer</th>
                          <th>Total</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {orders.slice(0, 5).map((order) => (
                          <tr key={order.id}>
                            <td className="small">#{order.id.slice(-6)}</td>
                            <td className="small">{order.customerName}</td>
                            <td className="small">{formatPrice(order.total)}</td>
                            <td>
                              <Badge bg={getStatusColor(order.status)} className="small">
                                {order.status}
                              </Badge>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </Table>
                  </div>
                </Card.Body>
              </Card>
            </Col>
            <Col md={6}>
              <Card>
                <Card.Header>
                  <h5 className="mb-0">Recent Users</h5>
                </Card.Header>
                <Card.Body>
                  <div className="table-responsive">
                    <Table size="sm">
                      <thead>
                        <tr>
                          <th>Name</th>
                          <th>Role</th>
                          <th>Status</th>
                          <th>Joined</th>
                        </tr>
                      </thead>
                      <tbody>
                        {users.slice(0, 5).map((user) => (
                          <tr key={user.id}>
                            <td className="small">{user.name}</td>
                            <td className="small">
                              <Badge bg="secondary" className="small">
                                {user.role}
                              </Badge>
                            </td>
                            <td>
                              <Badge bg={getStatusColor(user.status)} className="small">
                                {user.status}
                              </Badge>
                            </td>
                            <td className="small">{user.createdAt.toLocaleDateString()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </Table>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </Tab>

        {/* Users Tab */}
        <Tab eventKey="users" title="Users">
          <Card>
            <Card.Header>
              <div className="d-flex justify-content-between align-items-center">
                <h5 className="mb-0">User Management</h5>
                <div className="d-flex gap-2">
                  <InputGroup size="sm" style={{ width: '300px' }}>
                    <InputGroup.Text>
                      <Search size={16} />
                    </InputGroup.Text>
                    <Form.Control
                      placeholder="Search users..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </InputGroup>
                  <Button variant="primary" size="sm">
                    <Plus size={16} className="me-1" />
                    Add User
                  </Button>
                </div>
              </div>
            </Card.Header>
            <Card.Body>
              <div className="table-responsive">
                <Table>
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Role</th>
                      <th>Status</th>
                      <th>Orders/Revenue</th>
                      <th>Last Login</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((user) => (
                      <tr key={user.id}>
                        <td>{user.name}</td>
                        <td>{user.email}</td>
                        <td>
                          <Badge bg="secondary">{user.role}</Badge>
                        </td>
                        <td>
                          <Badge bg={getStatusColor(user.status)}>
                            {getStatusIcon(user.status)}
                            <span className="ms-1">{user.status}</span>
                          </Badge>
                        </td>
                        <td>
                          {user.totalOrders && (
                            <>
                              {user.totalOrders} orders
                              {user.totalSpent && (
                                <div className="small text-muted">
                                  {formatPrice(user.totalSpent)}
                                </div>
                              )}
                            </>
                          )}
                        </td>
                        <td>
                          {user.lastLogin ? user.lastLogin.toLocaleDateString() : 'Never'}
                        </td>
                        <td>
                          <div className="d-flex gap-1">
                            <Button 
                              variant="outline-primary" 
                              size="sm"
                              onClick={() => handleViewDetails('user', user)}
                            >
                              <Eye size={14} />
                            </Button>
                            <Button variant="outline-secondary" size="sm">
                              <Edit size={14} />
                            </Button>
                            {user.status === 'ACTIVE' ? (
                              <Button 
                                variant="outline-warning" 
                                size="sm"
                                onClick={() => handleUpdateUserStatus(user.id, 'SUSPENDED')}
                              >
                                <Ban size={14} />
                              </Button>
                            ) : (
                              <Button 
                                variant="outline-success" 
                                size="sm"
                                onClick={() => handleUpdateUserStatus(user.id, 'ACTIVE')}
                              >
                                <CheckCircle size={14} />
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </div>
            </Card.Body>
          </Card>
        </Tab>

        {/* Restaurants Tab */}
        <Tab eventKey="restaurants" title="Restaurants">
          <Card>
            <Card.Header>
              <div className="d-flex justify-content-between align-items-center">
                <h5 className="mb-0">Restaurant Management</h5>
                <Button variant="primary" size="sm">
                  <Plus size={16} className="me-1" />
                  Add Restaurant
                </Button>
              </div>
            </Card.Header>
            <Card.Body>
              <div className="table-responsive">
                <Table>
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Contact</th>
                      <th>Cuisine</th>
                      <th>Status</th>
                      <th>Rating</th>
                      <th>Performance</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {restaurants.map((restaurant) => (
                      <tr key={restaurant.id}>
                        <td>
                          <div>
                            <strong>{restaurant.name}</strong>
                            <div className="small text-muted">{restaurant.address}</div>
                          </div>
                        </td>
                        <td>
                          <div className="small">
                            <div>{restaurant.email}</div>
                            <div>{restaurant.phone}</div>
                          </div>
                        </td>
                        <td>
                          <div className="d-flex flex-wrap gap-1">
                            {restaurant.cuisine.map((c, index) => (
                              <Badge key={index} bg="light" text="dark" className="small">
                                {c}
                              </Badge>
                            ))}
                          </div>
                        </td>
                        <td>
                          <Badge bg={getStatusColor(restaurant.status)}>
                            {getStatusIcon(restaurant.status)}
                            <span className="ms-1">{restaurant.status}</span>
                          </Badge>
                        </td>
                        <td>
                          <div className="d-flex align-items-center">
                            <span className="me-1">⭐</span>
                            {restaurant.rating.toFixed(1)}
                          </div>
                        </td>
                        <td>
                          <div className="small">
                            <div>{restaurant.totalOrders} orders</div>
                            <div className="text-muted">
                              {formatPrice(restaurant.totalRevenue)}
                            </div>
                          </div>
                        </td>
                        <td>
                          <div className="d-flex gap-1">
                            <Button 
                              variant="outline-primary" 
                              size="sm"
                              onClick={() => handleViewDetails('restaurant', restaurant)}
                            >
                              <Eye size={14} />
                            </Button>
                            <Button variant="outline-secondary" size="sm">
                              <Edit size={14} />
                            </Button>
                            {restaurant.status === 'PENDING' && (
                              <Button 
                                variant="outline-success" 
                                size="sm"
                                onClick={() => handleUpdateRestaurantStatus(restaurant.id, 'ACTIVE')}
                              >
                                <CheckCircle size={14} />
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </div>
            </Card.Body>
          </Card>
        </Tab>

        {/* Orders Tab */}
        <Tab eventKey="orders" title="Orders">
          <Card>
            <Card.Header>
              <h5 className="mb-0">Order Management</h5>
            </Card.Header>
            <Card.Body>
              <div className="table-responsive">
                <Table>
                  <thead>
                    <tr>
                      <th>Order ID</th>
                      <th>Customer</th>
                      <th>Restaurant</th>
                      <th>Total</th>
                      <th>Status</th>
                      <th>Payment</th>
                      <th>Date</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((order) => (
                      <tr key={order.id}>
                        <td>
                          <span className="small">#{order.id.slice(-8)}</span>
                        </td>
                        <td>{order.customerName}</td>
                        <td>{order.restaurantName}</td>
                        <td>{formatPrice(order.total)}</td>
                        <td>
                          <Badge bg={getStatusColor(order.status)}>
                            {order.status}
                          </Badge>
                        </td>
                        <td>
                          <Badge bg={getStatusColor(order.paymentStatus)}>
                            {order.paymentStatus}
                          </Badge>
                        </td>
                        <td className="small">
                          {order.createdAt.toLocaleDateString()}
                          <div className="text-muted">
                            {order.createdAt.toLocaleTimeString([], { 
                              hour: '2-digit', 
                              minute: '2-digit' 
                            })}
                          </div>
                        </td>
                        <td>
                          <Button 
                            variant="outline-primary" 
                            size="sm"
                            onClick={() => handleViewDetails('order', order)}
                          >
                            <Eye size={14} />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </div>
            </Card.Body>
          </Card>
        </Tab>

        {/* Analytics Tab */}
        <Tab eventKey="analytics" title="Analytics">
          <Row className="mb-4">
            {/* Revenue Chart */}
            <Col md={8}>
              <Card>
                <Card.Header>
                  <h5 className="mb-0">Revenue Trends (Last 6 Months)</h5>
                </Card.Header>
                <Card.Body>
                  <ResponsiveContainer width="100%" height={300}>
                    <AreaChart data={adminStats.revenueByMonth}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis tickFormatter={(value: any) => `₹${(value/1000)}K`} />
                      <Tooltip formatter={(value: any) => [formatPrice(value as number), 'Revenue']} />
                      <Area type="monotone" dataKey="revenue" stroke="#8884d8" fill="#8884d8" fillOpacity={0.6} />
                    </AreaChart>
                  </ResponsiveContainer>
                </Card.Body>
              </Card>
            </Col>

            {/* Top Selling Items */}
            <Col md={4}>
              <Card>
                <Card.Header>
                  <h5 className="mb-0">Top Selling Items</h5>
                </Card.Header>
                <Card.Body>
                  {adminStats.topSellingItems.map((item, index) => (
                    <div key={index} className="d-flex justify-content-between align-items-center mb-3">
                      <div>
                        <h6 className="mb-1">{item.name}</h6>
                        <small className="text-muted">{item.orders} orders</small>
                      </div>
                      <div className="text-end">
                        <div className="fw-bold">{formatPrice(item.revenue)}</div>
                        <ProgressBar 
                          now={(item.revenue / adminStats.topSellingItems[0].revenue) * 100} 
                          style={{ height: '4px', width: '60px' }}
                          variant={index === 0 ? 'success' : index === 1 ? 'info' : 'warning'}
                        />
                      </div>
                    </div>
                  ))}
                </Card.Body>
              </Card>
            </Col>
          </Row>

          <Row className="mb-4">
            {/* Order Status Distribution */}
            <Col md={6}>
              <Card>
                <Card.Header>
                  <h5 className="mb-0">Order Status Distribution</h5>
                </Card.Header>
                <Card.Body>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={[
                          { name: 'Delivered', value: systemStats.completedOrders, fill: '#28a745' },
                          { name: 'Pending', value: systemStats.pendingOrders, fill: '#ffc107' },
                          { name: 'Processing', value: 89, fill: '#17a2b8' },
                          { name: 'Cancelled', value: 45, fill: '#dc3545' }
                        ]}
                        cx="50%"
                        cy="50%"
                        outerRadius={80}
                        dataKey="value"
                        label={({ name, percent }: any) => `${name} ${(percent * 100).toFixed(0)}%`}
                      />
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </Card.Body>
              </Card>
            </Col>

            {/* Performance Metrics */}
            <Col md={6}>
              <Card>
                <Card.Header>
                  <h5 className="mb-0">Key Performance Indicators</h5>
                </Card.Header>
                <Card.Body>
                  <Row className="g-3">
                    <Col sm={6}>
                      <div className="bg-light p-3 rounded">
                        <div className="d-flex align-items-center mb-2">
                          <Award className="text-warning me-2" size={20} />
                          <span className="fw-bold">Avg Order Value</span>
                        </div>
                        <h4 className="mb-0">{formatPrice(adminStats.averageOrderValue)}</h4>
                        <small className="text-success">+{adminStats.revenueGrowth}% from last month</small>
                      </div>
                    </Col>
                    <Col sm={6}>
                      <div className="bg-light p-3 rounded">
                        <div className="d-flex align-items-center mb-2">
                          <Users className="text-primary me-2" size={20} />
                          <span className="fw-bold">Active Users</span>
                        </div>
                        <h4 className="mb-0">{((systemStats.activeUsers / systemStats.totalUsers) * 100).toFixed(1)}%</h4>
                        <small className="text-success">+{adminStats.userGrowth}% growth rate</small>
                      </div>
                    </Col>
                    <Col sm={6}>
                      <div className="bg-light p-3 rounded">
                        <div className="d-flex align-items-center mb-2">
                          <Store className="text-info me-2" size={20} />
                          <span className="fw-bold">Restaurant Growth</span>
                        </div>
                        <h4 className="mb-0">+{adminStats.restaurantGrowth}%</h4>
                        <small className="text-muted">This quarter</small>
                      </div>
                    </Col>
                    <Col sm={6}>
                      <div className="bg-light p-3 rounded">
                        <div className="d-flex align-items-center mb-2">
                          <Package className="text-success me-2" size={20} />
                          <span className="fw-bold">Order Growth</span>
                        </div>
                        <h4 className="mb-0">+{adminStats.orderGrowth}%</h4>
                        <small className="text-muted">Monthly growth</small>
                      </div>
                    </Col>
                  </Row>
                </Card.Body>
              </Card>
            </Col>
          </Row>

          {/* Restaurant Performance Table */}
          <Row>
            <Col>
              <Card>
                <Card.Header>
                  <h5 className="mb-0">Restaurant Performance Overview</h5>
                </Card.Header>
                <Card.Body>
                  <Table striped>
                    <thead>
                      <tr>
                        <th>Restaurant</th>
                        <th>Rating</th>
                        <th>Total Orders</th>
                        <th>Revenue</th>
                        <th>Avg Delivery Time</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {restaurants.map((restaurant) => (
                        <tr key={restaurant.id}>
                          <td>
                            <div className="d-flex align-items-center">
                              <div>
                                <strong>{restaurant.name}</strong>
                                <div className="small text-muted">{restaurant.cuisine.join(', ')}</div>
                              </div>
                            </div>
                          </td>
                          <td>
                            <div className="d-flex align-items-center">
                              <Star className="text-warning me-1" size={16} fill="currentColor" />
                              <span>{restaurant.rating.toFixed(1)}</span>
                            </div>
                          </td>
                          <td>{restaurant.totalOrders.toLocaleString()}</td>
                          <td>{formatPrice(restaurant.totalRevenue)}</td>
                          <td>
                            <Badge bg="success">35-45 min</Badge>
                          </td>
                          <td>
                            <Badge bg={getStatusColor(restaurant.status)}>
                              {restaurant.status}
                            </Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </Tab>
      </Tabs>

      {/* Details Modal */}
      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>
            {modalType.charAt(0).toUpperCase() + modalType.slice(1)} Details
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedItem && (
            <div>
              <h6>Information</h6>
              <pre className="small bg-light p-3 rounded">
                {JSON.stringify(selectedItem, null, 2)}
              </pre>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowModal(false)}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default AdminDashboard;
