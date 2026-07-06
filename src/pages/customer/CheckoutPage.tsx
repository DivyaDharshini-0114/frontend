import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Form, Alert, Spinner, Badge, ListGroup } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { MapPin, CreditCard, Clock, Plus, Edit2, Trash2, ArrowLeft } from 'lucide-react';
import { useCart } from '../../context/CartContext';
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
  type: 'CARD' | 'UPI' | 'WALLET' | 'CASH';
  name: string;
  details?: string;
  isDefault?: boolean;
}

const CheckoutPage: React.FC = () => {
  const navigate = useNavigate();
  const { items, getCartTotal, clearCart } = useCart();
  const { user, isAuthenticated } = useAuth();
  const [loading, setLoading] = useState(false);
  const [selectedAddress, setSelectedAddress] = useState<Address | null>(null);
  const [selectedPayment, setSelectedPayment] = useState<PaymentMethod | null>(null);
  const [orderType, setOrderType] = useState<'DELIVERY' | 'PICKUP'>('DELIVERY');
  const [specialInstructions, setSpecialInstructions] = useState('');
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [newAddress, setNewAddress] = useState({ type: 'Home', address: '', landmark: '' });

  // Mock addresses - in real app, fetch from backend
  const [addresses] = useState<Address[]>([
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

  // Payment methods
  const paymentMethods: PaymentMethod[] = [
    { id: 'card', type: 'CARD', name: 'Credit/Debit Card', details: 'Visa, Mastercard, Amex', isDefault: true },
    { id: 'upi', type: 'UPI', name: 'UPI', details: 'Pay using any UPI app' },
    { id: 'wallet', type: 'WALLET', name: 'Wallet', details: 'Pay from your wallet balance' },
    { id: 'cash', type: 'CASH', name: 'Cash on Delivery', details: 'Pay when your order arrives' }
  ];

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login', { state: { returnTo: '/checkout' } });
      return;
    }

    if (items.length === 0) {
      navigate('/restaurants');
      return;
    }

    // Set default address and payment method
    const defaultAddress = addresses.find(addr => addr.isDefault) || addresses[0];
    const defaultPayment = paymentMethods.find(pm => pm.isDefault) || paymentMethods[0];
    
    setSelectedAddress(defaultAddress);
    setSelectedPayment(defaultPayment);
  }, [isAuthenticated, items.length, navigate, addresses]);

  const subtotal = getCartTotal();
  const deliveryFee = orderType === 'DELIVERY' ? 2.99 : 0;
  const tax = subtotal * 0.08; // 8% tax
  const total = subtotal + deliveryFee + tax;

  const handlePlaceOrder = async () => {
    if (!selectedAddress || !selectedPayment) {
      alert('Please select delivery address and payment method');
      return;
    }

    setLoading(true);
    try {
      // Simulate order placement
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const orderId = 'ORD' + Date.now();
      
      // Clear cart after successful order
      clearCart();
      
      // Navigate to order confirmation
      navigate(`/order/${orderId}`, { 
        state: { 
          orderDetails: {
            id: orderId,
            items: items,
            total: total,
            address: selectedAddress,
            paymentMethod: selectedPayment,
            orderType: orderType,
            specialInstructions: specialInstructions
          }
        } 
      });
    } catch (error) {
      console.error('Order placement failed:', error);
      alert('Failed to place order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleAddAddress = () => {
    // In real app, make API call to save address
    console.log('Adding new address:', newAddress);
    setShowAddressForm(false);
    setNewAddress({ type: 'Home', address: '', landmark: '' });
  };

  if (items.length === 0) {
    return (
      <Container className="py-5 text-center">
        <h3>Your cart is empty</h3>
        <p className="text-muted">Add some items to your cart before checkout</p>
        <Button variant="primary" onClick={() => navigate('/restaurants')}>
          Browse Restaurants
        </Button>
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
          onClick={() => navigate('/cart')}
        >
          <ArrowLeft size={16} />
        </Button>
        <h2 className="mb-0">Checkout</h2>
      </div>

      <Row>
        <Col lg={8}>
          {/* Order Type Selection */}
          <Card className="mb-4">
            <Card.Header>
              <h5 className="mb-0">Order Type</h5>
            </Card.Header>
            <Card.Body>
              <div className="d-flex gap-3">
                <Form.Check
                  type="radio"
                  id="delivery"
                  name="orderType"
                  label="Delivery"
                  checked={orderType === 'DELIVERY'}
                  onChange={() => setOrderType('DELIVERY')}
                />
                <Form.Check
                  type="radio"
                  id="pickup"
                  name="orderType"
                  label="Pickup"
                  checked={orderType === 'PICKUP'}
                  onChange={() => setOrderType('PICKUP')}
                />
              </div>
            </Card.Body>
          </Card>

          {/* Delivery Address */}
          {orderType === 'DELIVERY' && (
            <Card className="mb-4">
              <Card.Header>
                <div className="d-flex justify-content-between align-items-center">
                  <h5 className="mb-0">
                    <MapPin size={20} className="me-2" />
                    Delivery Address
                  </h5>
                  <Button 
                    variant="outline-primary" 
                    size="sm"
                    onClick={() => setShowAddressForm(true)}
                  >
                    <Plus size={16} className="me-1" />
                    Add New
                  </Button>
                </div>
              </Card.Header>
              <Card.Body>
                {showAddressForm && (
                  <div className="mb-4 p-3 bg-light rounded">
                    <h6>Add New Address</h6>
                    <Form>
                      <Row>
                        <Col md={6}>
                          <Form.Group className="mb-3">
                            <Form.Label>Address Type</Form.Label>
                            <Form.Select
                              value={newAddress.type}
                              onChange={(e) => setNewAddress({...newAddress, type: e.target.value})}
                            >
                              <option>Home</option>
                              <option>Work</option>
                              <option>Other</option>
                            </Form.Select>
                          </Form.Group>
                        </Col>
                        <Col md={6}>
                          <Form.Group className="mb-3">
                            <Form.Label>Landmark (Optional)</Form.Label>
                            <Form.Control
                              type="text"
                              placeholder="Near..."
                              value={newAddress.landmark}
                              onChange={(e) => setNewAddress({...newAddress, landmark: e.target.value})}
                            />
                          </Form.Group>
                        </Col>
                      </Row>
                      <Form.Group className="mb-3">
                        <Form.Label>Full Address</Form.Label>
                        <Form.Control
                          as="textarea"
                          rows={2}
                          placeholder="Enter complete address"
                          value={newAddress.address}
                          onChange={(e) => setNewAddress({...newAddress, address: e.target.value})}
                        />
                      </Form.Group>
                      <div className="d-flex gap-2">
                        <Button size="sm" onClick={handleAddAddress}>Save Address</Button>
                        <Button 
                          variant="outline-secondary" 
                          size="sm" 
                          onClick={() => setShowAddressForm(false)}
                        >
                          Cancel
                        </Button>
                      </div>
                    </Form>
                  </div>
                )}

                <div className="row">
                  {addresses.map((address) => (
                    <div key={address.id} className="col-md-6 mb-3">
                      <div 
                        className={`p-3 border rounded cursor-pointer ${
                          selectedAddress?.id === address.id ? 'border-primary bg-primary bg-opacity-10' : ''
                        }`}
                        onClick={() => setSelectedAddress(address)}
                      >
                        <div className="d-flex justify-content-between align-items-start mb-2">
                          <Badge bg="secondary">{address.type}</Badge>
                          {address.isDefault && <Badge bg="success">Default</Badge>}
                        </div>
                        <p className="mb-1">{address.address}</p>
                        {address.landmark && (
                          <p className="text-muted mb-0 small">{address.landmark}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </Card.Body>
            </Card>
          )}

          {/* Payment Method */}
          <Card className="mb-4">
            <Card.Header>
              <h5 className="mb-0">
                <CreditCard size={20} className="me-2" />
                Payment Method
              </h5>
            </Card.Header>
            <Card.Body>
              <div className="row">
                {paymentMethods.map((method) => (
                  <div key={method.id} className="col-md-6 mb-3">
                    <div 
                      className={`p-3 border rounded cursor-pointer ${
                        selectedPayment?.id === method.id ? 'border-primary bg-primary bg-opacity-10' : ''
                      }`}
                      onClick={() => setSelectedPayment(method)}
                    >
                      <div className="d-flex align-items-center mb-2">
                        <strong>{method.name}</strong>
                        {method.isDefault && <Badge bg="success" className="ms-2">Recommended</Badge>}
                      </div>
                      {method.details && (
                        <p className="text-muted mb-0 small">{method.details}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </Card.Body>
          </Card>

          {/* Special Instructions */}
          <Card className="mb-4">
            <Card.Header>
              <h5 className="mb-0">Special Instructions (Optional)</h5>
            </Card.Header>
            <Card.Body>
              <Form.Control
                as="textarea"
                rows={3}
                placeholder="Any special instructions for the restaurant or delivery agent..."
                value={specialInstructions}
                onChange={(e) => setSpecialInstructions(e.target.value)}
              />
            </Card.Body>
          </Card>
        </Col>

        <Col lg={4}>
          {/* Order Summary */}
          <Card className="sticky-top" style={{ top: '100px' }}>
            <Card.Header>
              <h5 className="mb-0">Order Summary</h5>
            </Card.Header>
            <Card.Body>
              <ListGroup variant="flush">
                {items.map((item) => (
                  <ListGroup.Item key={`${item.menuItemId}-${item.restaurantId}`} className="px-0">
                    <div className="d-flex justify-content-between align-items-start">
                      <div className="flex-grow-1">
                        <h6 className="mb-1">{item.name}</h6>
                        <small className="text-muted">{item.restaurantName}</small>
                        {item.specialInstructions && (
                          <div className="small text-muted mt-1">
                            Note: {item.specialInstructions}
                          </div>
                        )}
                      </div>
                      <div className="text-end">
                        <div>Qty: {item.quantity}</div>
                        <strong>${(item.price * item.quantity).toFixed(2)}</strong>
                      </div>
                    </div>
                  </ListGroup.Item>
                ))}
              </ListGroup>

              <hr />
              
              <div className="d-flex justify-content-between mb-2">
                <span>Subtotal</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              
              {orderType === 'DELIVERY' && (
                <div className="d-flex justify-content-between mb-2">
                  <span>Delivery Fee</span>
                  <span>${deliveryFee.toFixed(2)}</span>
                </div>
              )}
              
              <div className="d-flex justify-content-between mb-2">
                <span>Tax</span>
                <span>${tax.toFixed(2)}</span>
              </div>
              
              <hr />
              
              <div className="d-flex justify-content-between mb-4">
                <strong>Total</strong>
                <strong>${total.toFixed(2)}</strong>
              </div>

              {selectedAddress && orderType === 'DELIVERY' && (
                <div className="mb-3">
                  <small className="text-muted d-block mb-1">Delivering to:</small>
                  <div className="small">
                    <Badge bg="secondary" className="me-2">{selectedAddress.type}</Badge>
                    {selectedAddress.address.substring(0, 50)}...
                  </div>
                </div>
              )}

              {selectedPayment && (
                <div className="mb-4">
                  <small className="text-muted d-block mb-1">Payment via:</small>
                  <div className="small">
                    <CreditCard size={16} className="me-2" />
                    {selectedPayment.name}
                  </div>
                </div>
              )}

              <div className="d-flex align-items-center mb-3">
                <Clock size={16} className="me-2 text-muted" />
                <small className="text-muted">Estimated delivery: 30-45 min</small>
              </div>

              <Button 
                variant="primary" 
                size="lg" 
                className="w-100"
                onClick={handlePlaceOrder}
                disabled={loading || !selectedAddress || !selectedPayment}
              >
                {loading ? (
                  <>
                    <Spinner animation="border" size="sm" className="me-2" />
                    Placing Order...
                  </>
                ) : (
                  `Place Order • $${total.toFixed(2)}`
                )}
              </Button>
              
              <div className="text-center mt-3">
                <small className="text-muted">
                  By placing your order, you agree to our terms of service
                </small>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default CheckoutPage;
