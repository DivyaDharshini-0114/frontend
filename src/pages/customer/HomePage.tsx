import React from 'react';
import { Container, Row, Col, Button, Card } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { Search, MapPin, Clock, Star } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { formatPriceRange } from '../../utils/currencyUtils';
import { indianRestaurants, indianFoodCategories } from '../../data/indianFoodData';

const HomePage: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const featuredRestaurants = indianRestaurants.slice(0, 3).map(restaurant => ({
    id: restaurant.id,
    name: restaurant.name,
    image: restaurant.image,
    rating: restaurant.rating,
    cuisines: restaurant.cuisine.join(', '),
    deliveryTime: restaurant.deliveryTime,
    costForTwo: formatPriceRange(restaurant.priceRange[0], restaurant.priceRange[1])
  }));

  const popularCuisines = indianFoodCategories.slice(0, 6);

  return (
    <div className="fade-in">
      {/* Hero Section */}
      <section className="hero-section" style={{ 
        background: 'linear-gradient(135deg, #E23744 0%, #FF6B6B 100%)',
        color: 'white',
        padding: '100px 0 80px'
      }}>
        <Container>
          <Row className="align-items-center">
            <Col lg={6} className="mb-4 mb-lg-0">
              <h1 className="display-4 fw-bold mb-4">
                Delicious Food, Delivered Fast
              </h1>
              <p className="lead mb-4">
                Order from your favorite restaurants and get fresh, hot food delivered to your doorstep in minutes.
              </p>
              <div className="d-flex gap-3 flex-wrap">
                <Button 
                  size="lg" 
                  variant="light" 
                  className="px-4"
                  onClick={() => navigate('/restaurants')}
                >
                  <Search className="me-2" size={20} />
                  Order Now
                </Button>
                {!isAuthenticated && (
                  <Button 
                    size="lg" 
                    variant="outline-light" 
                    className="px-4"
                    onClick={() => navigate('/register')}
                  >
                    Sign Up
                  </Button>
                )}
              </div>
            </Col>
            <Col lg={6}>
              <div className="text-center">
                <img 
                  src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=600&h=400&fit=crop" 
                  alt="Food Delivery"
                  className="img-fluid rounded shadow-lg"
                  style={{ maxWidth: '100%', height: 'auto' }}
                />
              </div>
            </Col>
          </Row>
        </Container>
      </section>

      {/* Features Section */}
      <section className="py-5">
        <Container>
          <Row className="text-center">
            <Col md={4} className="mb-4">
              <div className="p-4">
                <MapPin size={48} className="text-primary mb-3" />
                <h4>Wide Coverage</h4>
                <p className="text-muted">
                  We deliver to all major areas in your city with thousands of partner restaurants.
                </p>
              </div>
            </Col>
            <Col md={4} className="mb-4">
              <div className="p-4">
                <Clock size={48} className="text-primary mb-3" />
                <h4>Fast Delivery</h4>
                <p className="text-muted">
                  Get your food delivered hot and fresh in 30 minutes or less, guaranteed.
                </p>
              </div>
            </Col>
            <Col md={4} className="mb-4">
              <div className="p-4">
                <Star size={48} className="text-primary mb-3" />
                <h4>Top Quality</h4>
                <p className="text-muted">
                  Only the best restaurants with highest ratings and quality food standards.
                </p>
              </div>
            </Col>
          </Row>
        </Container>
      </section>

      {/* Popular Cuisines */}
      <section className="py-5 bg-light">
        <Container>
          <h2 className="text-center mb-5">Popular Cuisines</h2>
          <Row>
            {popularCuisines.map((cuisine, index) => (
              <Col xs={6} md={4} lg={2} key={index} className="mb-4">
                <Card 
                  className="card-custom text-center h-100" 
                  style={{ cursor: 'pointer' }}
                  onClick={() => navigate(`/restaurants?cuisine=${cuisine.name.toLowerCase()}`)}
                >
                  <Card.Body className="d-flex flex-column justify-content-center">
                    <div className="mb-2">
                      <img 
                        src={cuisine.image} 
                        alt={cuisine.name}
                        className="rounded-circle"
                        style={{ width: '60px', height: '60px', objectFit: 'cover' }}
                      />
                    </div>
                    <h6 className="mb-0">{cuisine.name}</h6>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>
        </Container>
      </section>

      {/* Featured Restaurants */}
      <section className="py-5">
        <Container>
          <div className="d-flex justify-content-between align-items-center mb-5">
            <h2>Featured Restaurants</h2>
            <Link to="/restaurants" className="btn btn-outline-primary">
              View All
            </Link>
          </div>
          
          <Row>
            {featuredRestaurants.map((restaurant) => (
              <Col lg={4} md={6} key={restaurant.id} className="mb-4">
                <Card 
                  className="card-custom restaurant-card h-100"
                  onClick={() => navigate(`/restaurant/${restaurant.id}`)}
                >
                  <Card.Img 
                    variant="top" 
                    src={restaurant.image}
                    className="restaurant-image"
                    alt={restaurant.name}
                  />
                  <Card.Body>
                    <div className="d-flex justify-content-between align-items-start mb-2">
                      <h5 className="restaurant-name mb-0">{restaurant.name}</h5>
                      <div className="restaurant-rating">
                        <Star size={16} className="rating-star" />
                        <span className="ms-1">{restaurant.rating}</span>
                      </div>
                    </div>
                    <p className="restaurant-cuisines">{restaurant.cuisines}</p>
                    <div className="delivery-info">
                      <span>{restaurant.deliveryTime}</span>
                      <span>{restaurant.costForTwo} for two</span>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>
        </Container>
      </section>

      {/* Call to Action */}
      {/* <section className="py-5 bg-secondary text-white">
        <Container>
          <Row className="text-center">
            <Col lg={8} className="mx-auto">
              <h2 className="mb-3">Ready to get started?</h2>
              <p className="lead mb-4">
                Join thousands of satisfied customers and enjoy delicious food delivered to your door.
              </p>
              {!isAuthenticated ? (
                <div className="d-flex gap-3 justify-content-center flex-wrap">
                  <Button 
                    size="lg" 
                    variant="light"
                    onClick={() => navigate('/register')}
                  >
                    Sign Up Now
                  </Button>
                  <Button 
                    size="lg" 
                    variant="outline-light"
                    onClick={() => navigate('/restaurants')}
                  >
                    Browse Restaurants
                  </Button>
                </div>
              ) : (
                <Button 
                  size="lg" 
                  variant="light"
                  onClick={() => navigate('/restaurants')}
                >
                  Start Ordering
                </Button>
              )}
            </Col>
          </Row>
        </Container>
      </section> */}
    </div>
  );
};

export default HomePage;