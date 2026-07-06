import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Form, Badge, Modal, Alert, Tab, Tabs } from 'react-bootstrap';
import { 
  User, 
  MapPin, 
  CreditCard, 
  Bell, 
  Shield, 
  Settings, 
  Edit2, 
  Plus, 
  Trash2,
  Check,
  X,
  Phone,
  Mail,
  Calendar
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface Address {
  id: number;
  type: string;
  address: string;
  landmark?: string;
  isDefault: boolean;
}

interface PaymentMethod {
  id: string;
  type: 'CARD' | 'UPI' | 'WALLET';
  name: string;
  details: string;
  isDefault: boolean;
  lastUsed?: Date;
}

interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  dateOfBirth?: Date;
  profileImage?: string;
}

interface NotificationPreferences {
  orderUpdates: boolean;
  promotions: boolean;
  newsletter: boolean;
  sms: boolean;
  email: boolean;
}

const UserProfilePage: React.FC = () => {
  const { user, isAuthenticated, updateUser } = useAuth();
  const [activeTab, setActiveTab] = useState('profile');
  const [loading, setLoading] = useState(false);
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [editingAddress, setEditingAddress] = useState<Address | null>(null);
  const [editingProfile, setEditingProfile] = useState(false);
  const [alert, setAlert] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Profile state
  const [profile, setProfile] = useState<UserProfile>({
    id: user?.id?.toString() || '1',
    name: user?.username || 'John Doe',
    email: user?.email || 'john.doe@example.com',
    phone: '+1 (555) 123-4567',
    dateOfBirth: new Date('1990-01-01')
  });

  const [addresses, setAddresses] = useState<Address[]>([
    {
      id: 1,
      type: 'Home',
      address: '123 Main Street, Apartment 4B, New York, NY 10001',
      landmark: 'Near Central Park',
      isDefault: true
    },
    {
      id: 2,
      type: 'Work',
      address: '456 Business Ave, Suite 200, New York, NY 10002',
      landmark: 'Next to Starbucks',
      isDefault: false
    }
  ]);

  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([
    {
      id: 'card1',
      type: 'CARD',
      name: 'Credit Card',
      details: '**** **** **** 1234',
      isDefault: true,
      lastUsed: new Date('2024-01-15')
    },
    {
      id: 'upi1',
      type: 'UPI',
      name: 'UPI',
      details: 'john.doe@bank',
      isDefault: false,
      lastUsed: new Date('2024-01-10')
    }
  ]);

  const [notifications, setNotifications] = useState<NotificationPreferences>({
    orderUpdates: true,
    promotions: true,
    newsletter: false,
    sms: true,
    email: true
  });

  const [newAddress, setNewAddress] = useState({
    type: 'Home',
    address: '',
    landmark: ''
  });

  const [newPayment, setNewPayment] = useState({
    type: 'CARD' as 'CARD' | 'UPI' | 'WALLET',
    name: '',
    details: '',
    isDefault: false
  });

  useEffect(() => {
    if (!isAuthenticated) {
      // Redirect to login if not authenticated
      window.location.href = '/login';
    }
  }, [isAuthenticated]);

  const showAlert = (type: 'success' | 'error', message: string) => {
    setAlert({ type, message });
    setTimeout(() => setAlert(null), 5000);
  };

  const handleUpdateProfile = async () => {
    setLoading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Update auth context if needed
      if (updateUser) {
        updateUser({
          ...user,
          username: profile.name,
          email: profile.email
        });
      }
      
      showAlert('success', 'Profile updated successfully!');
      setEditingProfile(false);
    } catch (error) {
      showAlert('error', 'Failed to update profile. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleAddAddress = async () => {
    if (!newAddress.address.trim()) {
      showAlert('error', 'Please enter a valid address');
      return;
    }

    setLoading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const address: Address = {
        id: Math.max(...addresses.map(a => a.id)) + 1,
        type: newAddress.type,
        address: newAddress.address,
        landmark: newAddress.landmark,
        isDefault: addresses.length === 0
      };
      
      setAddresses([...addresses, address]);
      setNewAddress({ type: 'Home', address: '', landmark: '' });
      setShowAddressModal(false);
      showAlert('success', 'Address added successfully!');
    } catch (error) {
      showAlert('error', 'Failed to add address. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateAddress = async () => {
    if (!editingAddress) return;

    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      
      setAddresses(addresses.map(addr =>
        addr.id === editingAddress.id ? editingAddress : addr
      ));
      
      setEditingAddress(null);
      setShowAddressModal(false);
      showAlert('success', 'Address updated successfully!');
    } catch (error) {
      showAlert('error', 'Failed to update address. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAddress = async (addressId: number) => {
    if (!window.confirm('Are you sure you want to delete this address?')) return;

    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const newAddresses = addresses.filter(addr => addr.id !== addressId);
      
      // If deleted address was default, make first remaining address default
      if (newAddresses.length > 0 && !newAddresses.some(addr => addr.isDefault)) {
        newAddresses[0].isDefault = true;
      }
      
      setAddresses(newAddresses);
      showAlert('success', 'Address deleted successfully!');
    } catch (error) {
      showAlert('error', 'Failed to delete address. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSetDefaultAddress = async (addressId: number) => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      
      setAddresses(addresses.map(addr => ({
        ...addr,
        isDefault: addr.id === addressId
      })));
      
      showAlert('success', 'Default address updated!');
    } catch (error) {
      showAlert('error', 'Failed to update default address.');
    } finally {
      setLoading(false);
    }
  };

  const handleAddPaymentMethod = async () => {
    if (!newPayment.name.trim() || !newPayment.details.trim()) {
      showAlert('error', 'Please fill in all payment details');
      return;
    }

    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const paymentMethod: PaymentMethod = {
        id: `payment${Date.now()}`,
        type: newPayment.type,
        name: newPayment.name,
        details: newPayment.details,
        isDefault: newPayment.isDefault || paymentMethods.length === 0
      };
      
      // If setting as default, remove default from others
      let updatedMethods = paymentMethods;
      if (paymentMethod.isDefault) {
        updatedMethods = paymentMethods.map(pm => ({ ...pm, isDefault: false }));
      }
      
      setPaymentMethods([...updatedMethods, paymentMethod]);
      setNewPayment({ type: 'CARD', name: '', details: '', isDefault: false });
      setShowPaymentModal(false);
      showAlert('success', 'Payment method added successfully!');
    } catch (error) {
      showAlert('error', 'Failed to add payment method. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeletePaymentMethod = async (paymentId: string) => {
    if (!window.confirm('Are you sure you want to delete this payment method?')) return;

    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const newPaymentMethods = paymentMethods.filter(pm => pm.id !== paymentId);
      
      // If deleted payment was default, make first remaining payment default
      if (newPaymentMethods.length > 0 && !newPaymentMethods.some(pm => pm.isDefault)) {
        newPaymentMethods[0].isDefault = true;
      }
      
      setPaymentMethods(newPaymentMethods);
      showAlert('success', 'Payment method deleted successfully!');
    } catch (error) {
      showAlert('error', 'Failed to delete payment method. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateNotifications = async () => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      showAlert('success', 'Notification preferences updated!');
    } catch (error) {
      showAlert('error', 'Failed to update preferences. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <Container className="py-5 text-center">
        <h3>Access Denied</h3>
        <p>Please log in to view your profile.</p>
      </Container>
    );
  }

  return (
    <Container className="py-4">
      {alert && (
        <Alert variant={alert.type} dismissible onClose={() => setAlert(null)} className="mb-4">
          {alert.message}
        </Alert>
      )}

      <div className="d-flex align-items-center mb-4">
        <div className="bg-primary rounded-circle text-white d-flex align-items-center justify-content-center me-3"
             style={{ width: '60px', height: '60px', fontSize: '24px' }}>
          {profile.name.charAt(0).toUpperCase()}
        </div>
        <div>
          <h2 className="mb-0">{profile.name}</h2>
          <p className="text-muted mb-0">{profile.email}</p>
        </div>
      </div>

      <Tabs
        activeKey={activeTab}
        onSelect={(k) => setActiveTab(k || 'profile')}
        className="mb-4"
      >
        {/* Profile Tab */}
        <Tab eventKey="profile" title={
          <span><User size={16} className="me-2" />Profile</span>
        }>
          <Card>
            <Card.Header>
              <div className="d-flex justify-content-between align-items-center">
                <h5 className="mb-0">Personal Information</h5>
                <Button 
                  variant={editingProfile ? "success" : "outline-primary"} 
                  size="sm"
                  onClick={editingProfile ? handleUpdateProfile : () => setEditingProfile(true)}
                  disabled={loading}
                >
                  {editingProfile ? <Check size={16} /> : <Edit2 size={16} />}
                  <span className="ms-2">{editingProfile ? 'Save' : 'Edit'}</span>
                </Button>
              </div>
            </Card.Header>
            <Card.Body>
              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Full Name</Form.Label>
                    <Form.Control
                      type="text"
                      value={profile.name}
                      onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                      disabled={!editingProfile}
                    />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Email Address</Form.Label>
                    <Form.Control
                      type="email"
                      value={profile.email}
                      onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                      disabled={!editingProfile}
                    />
                  </Form.Group>
                </Col>
              </Row>
              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Phone Number</Form.Label>
                    <Form.Control
                      type="tel"
                      value={profile.phone}
                      onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                      disabled={!editingProfile}
                    />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Date of Birth</Form.Label>
                    <Form.Control
                      type="date"
                      value={profile.dateOfBirth?.toISOString().split('T')[0]}
                      onChange={(e) => setProfile({ 
                        ...profile, 
                        dateOfBirth: new Date(e.target.value) 
                      })}
                      disabled={!editingProfile}
                    />
                  </Form.Group>
                </Col>
              </Row>
              {editingProfile && (
                <div className="d-flex gap-2">
                  <Button 
                    variant="outline-secondary" 
                    size="sm"
                    onClick={() => setEditingProfile(false)}
                  >
                    <X size={16} className="me-1" />
                    Cancel
                  </Button>
                </div>
              )}
            </Card.Body>
          </Card>
        </Tab>

        {/* Addresses Tab */}
        <Tab eventKey="addresses" title={
          <span><MapPin size={16} className="me-2" />Addresses</span>
        }>
          <Card>
            <Card.Header>
              <div className="d-flex justify-content-between align-items-center">
                <h5 className="mb-0">Delivery Addresses</h5>
                <Button 
                  variant="primary" 
                  size="sm"
                  onClick={() => {
                    setEditingAddress(null);
                    setShowAddressModal(true);
                  }}
                >
                  <Plus size={16} className="me-1" />
                  Add Address
                </Button>
              </div>
            </Card.Header>
            <Card.Body>
              {addresses.length === 0 ? (
                <div className="text-center py-4">
                  <MapPin size={48} className="text-muted mb-3" />
                  <h5>No addresses added</h5>
                  <p className="text-muted">Add your delivery addresses to make ordering easier.</p>
                </div>
              ) : (
                <Row>
                  {addresses.map((address) => (
                    <Col md={6} key={address.id} className="mb-3">
                      <div className="border rounded p-3">
                        <div className="d-flex justify-content-between align-items-start mb-2">
                          <div>
                            <Badge bg="secondary" className="me-2">{address.type}</Badge>
                            {address.isDefault && <Badge bg="success">Default</Badge>}
                          </div>
                          <div className="dropdown">
                            <Button variant="outline-secondary" size="sm" className="dropdown-toggle">
                              Actions
                            </Button>
                          </div>
                        </div>
                        <p className="mb-1">{address.address}</p>
                        {address.landmark && (
                          <p className="text-muted mb-2 small">{address.landmark}</p>
                        )}
                        <div className="d-flex gap-2">
                          <Button 
                            variant="outline-primary" 
                            size="sm"
                            onClick={() => {
                              setEditingAddress(address);
                              setShowAddressModal(true);
                            }}
                          >
                            <Edit2 size={14} />
                          </Button>
                          {!address.isDefault && (
                            <Button 
                              variant="outline-success" 
                              size="sm"
                              onClick={() => handleSetDefaultAddress(address.id)}
                            >
                              Set Default
                            </Button>
                          )}
                          <Button 
                            variant="outline-danger" 
                            size="sm"
                            onClick={() => handleDeleteAddress(address.id)}
                            disabled={addresses.length === 1}
                          >
                            <Trash2 size={14} />
                          </Button>
                        </div>
                      </div>
                    </Col>
                  ))}
                </Row>
              )}
            </Card.Body>
          </Card>
        </Tab>

        {/* Payment Methods Tab */}
        <Tab eventKey="payments" title={
          <span><CreditCard size={16} className="me-2" />Payment Methods</span>
        }>
          <Card>
            <Card.Header>
              <div className="d-flex justify-content-between align-items-center">
                <h5 className="mb-0">Payment Methods</h5>
                <Button 
                  variant="primary" 
                  size="sm"
                  onClick={() => setShowPaymentModal(true)}
                >
                  <Plus size={16} className="me-1" />
                  Add Payment Method
                </Button>
              </div>
            </Card.Header>
            <Card.Body>
              {paymentMethods.length === 0 ? (
                <div className="text-center py-4">
                  <CreditCard size={48} className="text-muted mb-3" />
                  <h5>No payment methods added</h5>
                  <p className="text-muted">Add your preferred payment methods for quick checkout.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {paymentMethods.map((payment) => (
                    <div key={payment.id} className="border rounded p-3 mb-3">
                      <div className="d-flex justify-content-between align-items-start">
                        <div>
                          <div className="d-flex align-items-center mb-2">
                            <h6 className="mb-0 me-2">{payment.name}</h6>
                            {payment.isDefault && <Badge bg="success">Default</Badge>}
                          </div>
                          <p className="mb-1">{payment.details}</p>
                          {payment.lastUsed && (
                            <p className="text-muted mb-0 small">
                              Last used: {payment.lastUsed.toLocaleDateString()}
                            </p>
                          )}
                        </div>
                        <Button 
                          variant="outline-danger" 
                          size="sm"
                          onClick={() => handleDeletePaymentMethod(payment.id)}
                          disabled={paymentMethods.length === 1}
                        >
                          <Trash2 size={14} />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card.Body>
          </Card>
        </Tab>

        {/* Notifications Tab */}
        <Tab eventKey="notifications" title={
          <span><Bell size={16} className="me-2" />Notifications</span>
        }>
          <Card>
            <Card.Header>
              <h5 className="mb-0">Notification Preferences</h5>
            </Card.Header>
            <Card.Body>
              <div className="mb-4">
                <h6>Order Updates</h6>
                <Form.Check
                  type="switch"
                  id="order-updates"
                  label="Receive notifications about order status changes"
                  checked={notifications.orderUpdates}
                  onChange={(e) => setNotifications({
                    ...notifications,
                    orderUpdates: e.target.checked
                  })}
                />
              </div>

              <div className="mb-4">
                <h6>Marketing</h6>
                <Form.Check
                  type="switch"
                  id="promotions"
                  label="Receive promotional offers and deals"
                  checked={notifications.promotions}
                  onChange={(e) => setNotifications({
                    ...notifications,
                    promotions: e.target.checked
                  })}
                  className="mb-2"
                />
                <Form.Check
                  type="switch"
                  id="newsletter"
                  label="Subscribe to newsletter"
                  checked={notifications.newsletter}
                  onChange={(e) => setNotifications({
                    ...notifications,
                    newsletter: e.target.checked
                  })}
                />
              </div>

              <div className="mb-4">
                <h6>Delivery Methods</h6>
                <Form.Check
                  type="switch"
                  id="email-notifications"
                  label="Email notifications"
                  checked={notifications.email}
                  onChange={(e) => setNotifications({
                    ...notifications,
                    email: e.target.checked
                  })}
                  className="mb-2"
                />
                <Form.Check
                  type="switch"
                  id="sms-notifications"
                  label="SMS notifications"
                  checked={notifications.sms}
                  onChange={(e) => setNotifications({
                    ...notifications,
                    sms: e.target.checked
                  })}
                />
              </div>

              <Button 
                variant="primary" 
                onClick={handleUpdateNotifications}
                disabled={loading}
              >
                Save Preferences
              </Button>
            </Card.Body>
          </Card>
        </Tab>
      </Tabs>

      {/* Add/Edit Address Modal */}
      <Modal show={showAddressModal} onHide={() => setShowAddressModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>
            {editingAddress ? 'Edit Address' : 'Add New Address'}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Address Type</Form.Label>
              <Form.Select
                value={editingAddress?.type || newAddress.type}
                onChange={(e) => {
                  if (editingAddress) {
                    setEditingAddress({ ...editingAddress, type: e.target.value });
                  } else {
                    setNewAddress({ ...newAddress, type: e.target.value });
                  }
                }}
              >
                <option>Home</option>
                <option>Work</option>
                <option>Other</option>
              </Form.Select>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Full Address</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                placeholder="Enter complete address"
                value={editingAddress?.address || newAddress.address}
                onChange={(e) => {
                  if (editingAddress) {
                    setEditingAddress({ ...editingAddress, address: e.target.value });
                  } else {
                    setNewAddress({ ...newAddress, address: e.target.value });
                  }
                }}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Landmark (Optional)</Form.Label>
              <Form.Control
                type="text"
                placeholder="Near..."
                value={editingAddress?.landmark || newAddress.landmark}
                onChange={(e) => {
                  if (editingAddress) {
                    setEditingAddress({ ...editingAddress, landmark: e.target.value });
                  } else {
                    setNewAddress({ ...newAddress, landmark: e.target.value });
                  }
                }}
              />
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowAddressModal(false)}>
            Cancel
          </Button>
          <Button 
            variant="primary" 
            onClick={editingAddress ? handleUpdateAddress : handleAddAddress}
            disabled={loading}
          >
            {editingAddress ? 'Update' : 'Add'} Address
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Add Payment Method Modal */}
      <Modal show={showPaymentModal} onHide={() => setShowPaymentModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Add Payment Method</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Payment Type</Form.Label>
              <Form.Select
                value={newPayment.type}
                onChange={(e) => setNewPayment({ 
                  ...newPayment, 
                  type: e.target.value as 'CARD' | 'UPI' | 'WALLET'
                })}
              >
                <option value="CARD">Credit/Debit Card</option>
                <option value="UPI">UPI</option>
                <option value="WALLET">Wallet</option>
              </Form.Select>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Name</Form.Label>
              <Form.Control
                type="text"
                placeholder="e.g., My Credit Card"
                value={newPayment.name}
                onChange={(e) => setNewPayment({ ...newPayment, name: e.target.value })}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Details</Form.Label>
              <Form.Control
                type="text"
                placeholder={
                  newPayment.type === 'CARD' 
                    ? '**** **** **** 1234'
                    : newPayment.type === 'UPI'
                    ? 'your-upi@bank'
                    : 'Wallet details'
                }
                value={newPayment.details}
                onChange={(e) => setNewPayment({ ...newPayment, details: e.target.value })}
              />
            </Form.Group>
            <Form.Check
              type="checkbox"
              id="set-default-payment"
              label="Set as default payment method"
              checked={newPayment.isDefault}
              onChange={(e) => setNewPayment({ ...newPayment, isDefault: e.target.checked })}
            />
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowPaymentModal(false)}>
            Cancel
          </Button>
          <Button 
            variant="primary" 
            onClick={handleAddPaymentMethod}
            disabled={loading}
          >
            Add Payment Method
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default UserProfilePage;