import React, { useState } from 'react';
import { Container, Row, Col, Card, Button, ListGroup, Form, Alert, InputGroup } from 'react-bootstrap';
import { Plus, Minus, Trash2, ShoppingBag, ArrowRight, MapPin, Clock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import ProtectedCart from '../../components/common/ProtectedCart';
import { formatPrice, calculateOrderTotal } from '../../utils/currencyUtils';

const CartPage: React.FC = () => {
  const navigate = useNavigate();
  const { items: cartItems, updateQuantity, removeFromCart, clearCart, getCartTotal, itemCount } = useCart();
  const [promoCode, setPromoCode] = useState('');
  const [discount, setDiscount] = useState(0);

  const subtotal = getCartTotal();
  const orderDetails = calculateOrderTotal(subtotal, 2.5, discount); // 2.5km distance

  const handleQuantityChange = (itemId: number, newQuantity: number) => {
    if (newQuantity <= 0) {
      removeFromCart(itemId);
    } else {
      updateQuantity(itemId, newQuantity);
    }
  };

  const applyPromoCode = () => {
    // Mock promo code logic
    if (promoCode.toLowerCase() === 'save10') {
      setDiscount(subtotal * 0.1); // 10% discount
    } else if (promoCode.toLowerCase() === 'flat50') {
      setDiscount(50); // ₹50 off
    } else if (promoCode.toLowerCase() === 'welcome20') {
      setDiscount(subtotal * 0.2); // 20% discount for new users
    } else {
      setDiscount(0);
      alert('Invalid promo code');
    }
  };

  if (cartItems.length === 0) {
    return (
      <Container className="py-5">
        <Row className="justify-content-center">
          <Col lg={8} className="text-center">
            <Card className="border-0 shadow-sm py-5">
              <Card.Body>
                <ShoppingBag size={64} className="text-muted mb-4" />
                <h3>Your cart is empty</h3>
                <p className="text-muted mb-4">Looks like you haven't added any items to your cart yet.</p>
                <Button 
                  size="lg" 
                  onClick={() => navigate('/restaurants')}
                  className="px-4"
                >
                  Start Shopping
                </Button>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    );
  }

  return (
    <ProtectedCart>
      <Container className="py-4">
      {/* Header */}
      <Row className="mb-4">
        <Col>
          <h1 className="fw-bold">Shopping Cart</h1>
          <p className="text-muted">Review your items and proceed to checkout</p>
        </Col>
      </Row>

      <Row>
        {/* Cart Items */}
        <Col lg={8}>
          {/* Delivery Info */}
          <Card className="mb-4 border-0 shadow-sm">
            <Card.Body className="p-4">
              <div className="d-flex align-items-center justify-content-between">
                <div className="d-flex align-items-center">
                  <MapPin size={20} className="text-primary me-2" />
                  <div>
                    <strong>Delivering to:</strong>
                    <p className="mb-0 text-muted">A-42 Sector 18, Noida, UP 201301</p>
                  </div>
                </div>
                <div className="d-flex align-items-center text-muted">
                  <Clock size={16} className="me-1" />
                  <span>25-35 min</span>
                </div>
              </div>
            </Card.Body>
          </Card>

          {/* Cart Items List */}
          {Object.entries(
            cartItems.reduce((acc: Record<number, { restaurantName: string; items: typeof cartItems }>, item) => {
              if (!acc[item.restaurantId]) {
                acc[item.restaurantId] = {
                  restaurantName: item.restaurantName,
                  items: []
                };
              }
              acc[item.restaurantId].items.push(item);
              return acc;
            }, {} as Record<number, { restaurantName: string; items: typeof cartItems }>)
          ).map(([restaurantId, { restaurantName, items }]: [string, { restaurantName: string; items: typeof cartItems }]) => (
            <Card key={restaurantId} className="mb-4 border-0 shadow-sm">
              <Card.Header className="bg-white border-0 px-4 py-3">
                <h5 className="mb-0">{restaurantName}</h5>
              </Card.Header>
              <Card.Body className="p-0">
                {items.map((item: any, index: number) => (
                  <div key={`${item.id}-${index}`} className="p-4 border-bottom">
                    <Row className="align-items-center">
                      <Col md={2}>
                        <img
                          src={item.image}
                          alt={item.name}
                          className="img-fluid rounded"
                          style={{ width: '80px', height: '80px', objectFit: 'cover' }}
                        />
                      </Col>
                      <Col md={4}>
                        <h6 className="mb-1">{item.name}</h6>
                        <p className="text-muted small mb-1">{formatPrice(item.price)} each</p>
                        {item.specialInstructions && (
                          <p className="text-muted small mb-0">
                            <em>Note: {item.specialInstructions}</em>
                          </p>
                        )}
                      </Col>
                      <Col md={3}>
                        <div className="d-flex align-items-center justify-content-center">
                          <Button
                            variant="outline-secondary"
                            size="sm"
                            onClick={() => handleQuantityChange(item.id, item.quantity - 1)}
                          >
                            <Minus size={14} />
                          </Button>
                          <span className="mx-3 fw-bold">{item.quantity}</span>
                          <Button
                            variant="outline-secondary"
                            size="sm"
                            onClick={() => handleQuantityChange(item.id, item.quantity + 1)}
                          >
                            <Plus size={14} />
                          </Button>
                        </div>
                      </Col>
                      <Col md={2} className="text-end">
                        <p className="fw-bold mb-1">{formatPrice(item.price * item.quantity)}</p>
                      </Col>
                      <Col md={1} className="text-end">
                        <Button
                          variant="outline-danger"
                          size="sm"
                          onClick={() => removeFromCart(item.id)}
                        >
                          <Trash2 size={16} />
                        </Button>
                      </Col>
                    </Row>
                  </div>
                ))}
              </Card.Body>
            </Card>
          ))}

          {/* Clear Cart */}
          <div className="d-flex justify-content-between align-items-center mb-4">
            <Button variant="outline-danger" onClick={clearCart}>
              <Trash2 size={16} className="me-2" />
              Clear Cart
            </Button>
            <Button 
              variant="outline-primary" 
              onClick={() => navigate('/restaurants')}
            >
              Add More Items
            </Button>
          </div>
        </Col>

        {/* Order Summary */}
        <Col lg={4}>
          <Card className="border-0 shadow-sm sticky-top" style={{ top: '100px' }}>
            <Card.Header className="bg-white border-0 px-4 py-3">
              <h5 className="mb-0">Order Summary</h5>
            </Card.Header>
            <Card.Body className="p-4">
              <div className="d-flex justify-content-between mb-2">
                <span>Items ({itemCount})</span>
                <span>{formatPrice(orderDetails.itemTotal)}</span>
              </div>
              <div className="d-flex justify-content-between mb-2">
                <span>Delivery Fee</span>
                <span>{orderDetails.deliveryFee === 0 ? 'FREE' : formatPrice(orderDetails.deliveryFee)}</span>
              </div>
              <div className="d-flex justify-content-between mb-2">
                <span>Platform Fee</span>
                <span>{formatPrice(orderDetails.platformFee)}</span>
              </div>
              <div className="d-flex justify-content-between mb-2">
                <span>GST (5%)</span>
                <span>{formatPrice(orderDetails.gst)}</span>
              </div>
              {orderDetails.discount > 0 && (
                <div className="d-flex justify-content-between mb-2 text-success">
                  <span>Discount</span>
                  <span>-{formatPrice(orderDetails.discount)}</span>
                </div>
              )}
              <hr />
              <div className="d-flex justify-content-between mb-3">
                <strong>Total</strong>
                <strong>{formatPrice(orderDetails.grandTotal)}</strong>
              </div>

              {/* Promo Code */}
              <div className="mb-3">
                <InputGroup size="sm">
                  <Form.Control
                    type="text"
                    placeholder="Enter promo code"
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value)}
                  />
                  <Button variant="outline-primary" onClick={applyPromoCode}>
                    Apply
                  </Button>
                </InputGroup>
                <small className="text-muted">Try: SAVE10, FLAT50, or WELCOME20</small>
              </div>

              {/* Checkout Button */}
              <Button
                size="lg"
                className="w-100 mb-3"
                onClick={() => navigate('/checkout')}
              >
                Proceed to Checkout
                <ArrowRight size={20} className="ms-2" />
              </Button>

              {/* Delivery Estimate */}
              <Alert variant="info" className="small mb-0">
                <div className="d-flex align-items-center">
                  <Clock size={16} className="me-2" />
                  <span>Estimated delivery: 25-35 minutes</span>
                </div>
              </Alert>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
    </ProtectedCart>
  );
};

export default CartPage;
