import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Badge, Modal, Form, InputGroup, Alert, Spinner, Toast, ToastContainer, Tabs, Tab } from 'react-bootstrap';
import { Star, Clock, MapPin, Plus, Minus, ShoppingCart, Heart, ArrowLeft, LogIn, Truck } from 'lucide-react';
import { useParams, useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';

interface Restaurant {
  id: number;
  name: string;
  cuisine: string;
  rating: number;
  reviewCount: number;
  deliveryTime: string;
  deliveryFee: number;
  minimumOrder: number;
  image: string;
  coverImage: string;
  isOpen: boolean;
  distance: string;
  address: string;
  phone: string;
  description: string;
  tags: string[];
  openingHours: string;
}

interface MenuItem {
  id: number;
  name: string;
  description: string;
  price: number;
  image: string;
  isAvailable: boolean;
  isVeg: boolean;
  isBestseller: boolean;
  rating: number;
  totalOrders: number;
  preparationTime: string;
  spiceLevel: string;
}

// Mock data
const mockRestaurant: Restaurant = {
  id: 1,
  name: "Spice Garden Indian Restaurant",
  cuisine: "Indian, North Indian",
  rating: 4.5,
  reviewCount: 324,
  deliveryTime: "30-45 min",
  deliveryFee: 2.99,
  minimumOrder: 15.00,
  image: "https://via.placeholder.com/800x400?text=Spice+Garden",
  coverImage: "https://via.placeholder.com/1200x300?text=Restaurant+Cover",
  isOpen: true,
  distance: "1.2 km",
  address: "123 Food Street, Downtown, City 12345",
  phone: "+1 (555) 123-4567",
  description: "Authentic Indian cuisine with traditional recipes passed down through generations. We use the finest spices and freshest ingredients to bring you the true taste of India.",
  tags: ["Vegetarian Friendly", "Popular", "Authentic", "Family Restaurant"],
  openingHours: "11:00 AM - 10:00 PM"
};

const mockMenuItems: MenuItem[] = [
  {
    id: 1,
    name: "Butter Chicken",
    description: "Creamy tomato-based curry with tender chicken pieces, served with basmati rice",
    price: 12.99,
    image: "https://via.placeholder.com/200x150?text=Butter+Chicken",
    isAvailable: true,
    isVeg: false,
    isBestseller: true,
    rating: 4.6,
    totalOrders: 120,
    preparationTime: "15-20 min",
    spiceLevel: "Medium"
  },
  {
    id: 2,
    name: "Biryani Special",
    description: "Aromatic basmati rice with marinated chicken and traditional spices",
    price: 14.99,
    image: "https://via.placeholder.com/200x150?text=Biryani",
    isAvailable: true,
    isVeg: false,
    isBestseller: false,
    rating: 4.8,
    totalOrders: 200,
    preparationTime: "25-30 min",
    spiceLevel: "Mild"
  },
  {
    id: 3,
    name: "Paneer Tikka",
    description: "Grilled cottage cheese with bell peppers and onions, served with mint chutney",
    price: 10.99,
    image: "https://via.placeholder.com/200x150?text=Paneer+Tikka",
    isAvailable: true,
    isVeg: true,
    isBestseller: false,
    rating: 4.4,
    totalOrders: 85,
    preparationTime: "12-15 min",
    spiceLevel: "Medium"
  },
  {
    id: 4,
    name: "Naan Bread",
    description: "Fresh baked Indian bread, perfect with curries",
    price: 3.99,
    image: "https://via.placeholder.com/200x150?text=Naan",
    isAvailable: true,
    isVeg: true,
    isBestseller: false,
    rating: 4.2,
    totalOrders: 50,
    preparationTime: "8-10 min",
    spiceLevel: "None"
  }
];

const RestaurantDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addToCart, items: cartItems } = useCart();
  const { isAuthenticated } = useAuth();
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showItemModal, setShowItemModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [specialInstructions, setSpecialInstructions] = useState('');
  const [activeTab, setActiveTab] = useState('menu');

  useEffect(() => {
    // Simulate API call
    setLoading(true);
    setTimeout(() => {
      setRestaurant(mockRestaurant);
      setMenuItems(mockMenuItems);
      setLoading(false);
    }, 1000);
  }, [id]);

  const handleAddToCart = (item: MenuItem, qty: number = 1, instructions: string = '') => {
    if (!isAuthenticated) {
      // Show login prompt instead of adding to cart
      const shouldLogin = window.confirm(
        'Please sign in to add items to your cart. Would you like to go to the login page?'
      );
      if (shouldLogin) {
        navigate('/login', { state: { returnTo: `/restaurant/${id}` } });
      }
      return;
    }

    addToCart({
      menuItemId: item.id,
      name: item.name,
      price: item.price,
      quantity: qty,
      restaurantId: restaurant?.id || 0,
      restaurantName: restaurant?.name || '',
      image: item.image,
      specialInstructions: instructions
    });
    setShowItemModal(false);
    setQuantity(1);
    setSpecialInstructions('');
  };

  const openItemModal = (item: MenuItem) => {
    if (!isAuthenticated) {
      const shouldLogin = window.confirm(
        'Please sign in to view item details and add to cart. Would you like to go to the login page?'
      );
      if (shouldLogin) {
        navigate('/login', { state: { returnTo: `/restaurant/${id}` } });
      }
      return;
    }
    setSelectedItem(item);
    setShowItemModal(true);
  };

  const getItemQuantityInCart = (itemId: number) => {
    const cartItem = cartItems.find(item => item.menuItemId === itemId);
    return cartItem ? cartItem.quantity : 0;
  };

  if (loading) {
    return (
      <Container className="mt-4 text-center">
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Loading...</span>
        </Spinner>
        <p className="mt-3">Loading restaurant details...</p>
      </Container>
    );
  }

  if (!restaurant) {
    return (
      <Container className="mt-4">
        <Alert variant="danger">
          <h5>Restaurant not found</h5>
          <p>The restaurant you're looking for doesn't exist or may have been removed.</p>
        </Alert>
      </Container>
    );
  }

  return (
    <>
      <Container fluid className="p-0">
        {/* Cover Image */}
        <div className="position-relative">
          <img 
            src={restaurant.coverImage} 
            alt={restaurant.name}
            className="w-100"
            style={{ height: '300px', objectFit: 'cover' }}
          />
          {!restaurant.isOpen && (
            <div className="position-absolute top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center"
                 style={{ backgroundColor: 'rgba(0,0,0,0.6)' }}>
              <Badge bg="secondary" className="fs-5">Currently Closed</Badge>
            </div>
          )}
        </div>
      </Container>

      <Container className="mt-4">
        {/* Restaurant Header */}
        <Row>
          <Col lg={8}>
            <h1 className="fw-bold">{restaurant.name}</h1>
            <p className="text-muted fs-5">{restaurant.cuisine}</p>
            <p className="mb-3">{restaurant.description}</p>
            
            <div className="d-flex flex-wrap gap-2 mb-3">
              {restaurant.tags.map((tag, index) => (
                <Badge key={index} bg="light" text="dark" className="p-2">
                  {tag}
                </Badge>
              ))}
            </div>

            <div className="d-flex flex-wrap gap-4 mb-4">
              <div className="d-flex align-items-center">
                <Star size={20} className="text-warning me-1" fill="currentColor" />
                <strong className="me-1">{restaurant.rating}</strong>
                <span className="text-muted">({restaurant.reviewCount} reviews)</span>
              </div>
              <div className="d-flex align-items-center text-muted">
                <Clock size={20} className="me-1" />
                <span>{restaurant.deliveryTime}</span>
              </div>
              <div className="d-flex align-items-center text-muted">
                <MapPin size={20} className="me-1" />
                <span>{restaurant.distance}</span>
              </div>
              <div className="d-flex align-items-center text-muted">
                <Truck size={20} className="me-1" />
                <span>${restaurant.deliveryFee} delivery</span>
              </div>
            </div>
          </Col>
          <Col lg={4}>
            <Card className="sticky-top" style={{ top: '100px' }}>
              <Card.Body>
                <h5>Restaurant Info</h5>
                <hr />
                <div className="mb-2">
                  <strong>Address:</strong>
                  <p className="text-muted mb-1">{restaurant.address}</p>
                </div>
                <div className="mb-2">
                  <strong>Phone:</strong>
                  <p className="text-muted mb-1">{restaurant.phone}</p>
                </div>
                <div className="mb-2">
                  <strong>Hours:</strong>
                  <p className="text-muted mb-1">{restaurant.openingHours}</p>
                </div>
                <div className="mb-3">
                  <strong>Minimum Order:</strong>
                  <p className="text-muted mb-0">${restaurant.minimumOrder}</p>
                </div>
                
                {restaurant.isOpen ? (
                  <Badge bg="success" className="w-100 p-2">Open Now</Badge>
                ) : (
                  <Badge bg="secondary" className="w-100 p-2">Closed</Badge>
                )}
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* Content Tabs */}
        <Row className="mt-5">
          <Col>
            <Tabs activeKey={activeTab} onSelect={(k: string | null) => setActiveTab(k || 'menu')} className="mb-4">
              <Tab eventKey="menu" title="Menu">
                <Row>
                  {menuItems.map((item) => {
                    const cartQty = getItemQuantityInCart(item.id);
                    return (
                      <Col lg={6} key={item.id} className="mb-4">
                        <Card className="h-100">
                          <Row className="g-0 h-100">
                            <Col md={4}>
                              <img 
                                src={item.image} 
                                alt={item.name}
                                className="w-100 h-100"
                                style={{ objectFit: 'cover' }}
                              />
                            </Col>
                            <Col md={8}>
                              <Card.Body className="d-flex flex-column h-100">
                                <div className="flex-grow-1">
                                  <div className="d-flex justify-content-between align-items-start mb-2">
                                    <Card.Title className="mb-1">
                                      {item.name}
                                      {item.isBestseller && (
                                        <Badge bg="warning" text="dark" className="ms-2">Bestseller</Badge>
                                      )}
                                    </Card.Title>
                                    <span className={`badge ${item.isVeg ? 'bg-success' : 'bg-danger'}`}>
                                      {item.isVeg ? 'VEG' : 'NON-VEG'}
                                    </span>
                                  </div>
                                  
                                  <p className="text-muted small mb-2">{item.description}</p>
                                  
                                  <div className="d-flex align-items-center mb-2">
                                    <Star size={14} className="text-warning me-1" fill="currentColor" />
                                    <small className="text-muted">{item.rating} ({item.totalOrders} orders)</small>
                                    <span className="mx-2">•</span>
                                    <small className="text-muted">{item.preparationTime}</small>
                                    {item.spiceLevel !== 'None' && (
                                      <>
                                        <span className="mx-2">•</span>
                                        <small className="text-muted">{item.spiceLevel}</small>
                                      </>
                                    )}
                                  </div>
                                </div>
                                
                                <div className="d-flex justify-content-between align-items-center">
                                  <h5 className="mb-0 text-primary">${item.price}</h5>
                                  
                                  {item.isAvailable ? (
                                    <div className="d-flex align-items-center gap-2">
                                      {cartQty > 0 && (
                                        <Badge bg="primary" className="me-2">
                                          {cartQty} in cart
                                        </Badge>
                                      )}
                                      <Button 
                                        size="sm" 
                                        onClick={() => openItemModal(item)}
                                        disabled={!restaurant.isOpen}
                                      >
                                        <Plus size={16} className="me-1" />
                                        Add
                                      </Button>
                                    </div>
                                  ) : (
                                    <Badge bg="secondary">Not Available</Badge>
                                  )}
                                </div>
                              </Card.Body>
                            </Col>
                          </Row>
                        </Card>
                      </Col>
                    );
                  })}
                </Row>
              </Tab>
              
              <Tab eventKey="reviews" title="Reviews">
                <div className="text-center py-5">
                  <h5>Reviews</h5>
                  <p className="text-muted">Customer reviews and ratings will be displayed here.</p>
                </div>
              </Tab>
              
              <Tab eventKey="info" title="Info">
                <Row>
                  <Col md={6}>
                    <h5>About {restaurant.name}</h5>
                    <p>{restaurant.description}</p>
                    <h6>Contact Information</h6>
                    <p><strong>Address:</strong> {restaurant.address}</p>
                    <p><strong>Phone:</strong> {restaurant.phone}</p>
                    <p><strong>Hours:</strong> {restaurant.openingHours}</p>
                  </Col>
                  <Col md={6}>
                    <h6>Delivery Information</h6>
                    <p><strong>Delivery Fee:</strong> ${restaurant.deliveryFee}</p>
                    <p><strong>Minimum Order:</strong> ${restaurant.minimumOrder}</p>
                    <p><strong>Delivery Time:</strong> {restaurant.deliveryTime}</p>
                    <p><strong>Distance:</strong> {restaurant.distance}</p>
                  </Col>
                </Row>
              </Tab>
            </Tabs>
          </Col>
        </Row>
      </Container>

      {/* Add Item Modal */}
      <Modal show={showItemModal} onHide={() => setShowItemModal(false)} centered>
        {selectedItem && (
          <>
            <Modal.Header closeButton>
              <Modal.Title>{selectedItem.name}</Modal.Title>
            </Modal.Header>
            <Modal.Body>
              <div className="text-center mb-3">
                <img 
                  src={selectedItem.image} 
                  alt={selectedItem.name}
                  className="img-fluid rounded"
                  style={{ maxHeight: '200px', objectFit: 'cover' }}
                />
              </div>
              
              <p className="text-muted">{selectedItem.description}</p>
              
              <div className="d-flex justify-content-between align-items-center mb-3">
                <span className="fw-bold fs-5">${selectedItem.price}</span>
                <div className="d-flex align-items-center gap-2">
                  <Button 
                    variant="outline-primary" 
                    size="sm"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  >
                    <Minus size={16} />
                  </Button>
                  <span className="mx-3 fw-bold">{quantity}</span>
                  <Button 
                    variant="outline-primary" 
                    size="sm"
                    onClick={() => setQuantity(quantity + 1)}
                  >
                    <Plus size={16} />
                  </Button>
                </div>
              </div>
              
              <Form.Group className="mb-3">
                <Form.Label>Special Instructions (Optional)</Form.Label>
                <Form.Control 
                  as="textarea" 
                  rows={3}
                  placeholder="Any specific requests for this item..."
                  value={specialInstructions}
                  onChange={(e) => setSpecialInstructions(e.target.value)}
                />
              </Form.Group>
              
              <div className="text-center">
                <strong>Total: ${(selectedItem.price * quantity).toFixed(2)}</strong>
              </div>
            </Modal.Body>
            <Modal.Footer>
              <Button variant="secondary" onClick={() => setShowItemModal(false)}>
                Cancel
              </Button>
              <Button 
                variant="primary" 
                onClick={() => handleAddToCart(selectedItem, quantity, specialInstructions)}
              >
                <ShoppingCart size={16} className="me-2" />
                Add to Cart
              </Button>
            </Modal.Footer>
          </>
        )}
      </Modal>
    </>
  );
};

export default RestaurantDetails;
