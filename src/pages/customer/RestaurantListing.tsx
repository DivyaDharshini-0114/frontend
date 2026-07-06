import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Form, Button, Badge, InputGroup, Dropdown, Spinner, Alert } from 'react-bootstrap';
import { Search, Filter, Star, Clock, MapPin, Truck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { restaurantService, Restaurant as ApiRestaurant } from '../../services/restaurantService';

// Use API Restaurant interface but extend it for local state
interface Restaurant extends Omit<ApiRestaurant, 'cuisine' | 'distance'> {
  cuisine: string; // Join array to string for display
  distance: string; // Convert number to string with unit
  deliveryFee?: number; // Optional for compatibility
  tags?: string[];
  promoted?: boolean;
  isOpen?: boolean;
}


const cuisines = ["All Cuisines", "Indian", "Italian", "American", "Japanese", "Mexican", "Mediterranean", "Chinese", "Thai"];

const RestaurantListing: React.FC = () => {
  const navigate = useNavigate();
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [filteredRestaurants, setFilteredRestaurants] = useState<Restaurant[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCuisine, setSelectedCuisine] = useState('All Cuisines');
  const [sortBy, setSortBy] = useState('popularity');
  const [showVegOnly, setShowVegOnly] = useState(false);
  const [showOpenOnly, setShowOpenOnly] = useState(false);
  const [priceRange, setPriceRange] = useState('all');
  const [loading, setLoading] = useState(false);
  const [minRating, setMinRating] = useState(0);

  useEffect(() => {
    const fetchRestaurants = async () => {
      setLoading(true);
      try {
        const apiRestaurants = await restaurantService.getRestaurants();
        // Transform API data to local interface format
        const transformedRestaurants: Restaurant[] = apiRestaurants.map((restaurant: ApiRestaurant) => ({
          ...restaurant,
          cuisine: restaurant.cuisine.join(', '), // Join array to string
          distance: `${restaurant.distance} km`, // Add unit
          deliveryFee: 2.99, // Default delivery fee
          isOpen: true, // Default to open
          tags: ['Popular'], // Default tags
          promoted: restaurant.rating > 4.5 // Mark high-rated as promoted
        }));
        setRestaurants(transformedRestaurants);
        setFilteredRestaurants(transformedRestaurants);
      } catch (error) {
        console.error('Failed to fetch restaurants:', error);
        // Fallback to empty array on error
        setRestaurants([]);
        setFilteredRestaurants([]);
      } finally {
        setLoading(false);
      }
    };
    
    fetchRestaurants();
  }, []);

  useEffect(() => {
    let filtered = restaurants.filter(restaurant => {
      const matchesSearch = restaurant.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           restaurant.cuisine.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCuisine = selectedCuisine === 'All Cuisines' || 
                            restaurant.cuisine.toLowerCase().includes(selectedCuisine.toLowerCase());
      const matchesOpen = !showOpenOnly || restaurant.isOpen;
      const matchesRating = restaurant.rating >= minRating;
      const matchesPrice = priceRange === 'all' ||
                          (priceRange === 'low' && (restaurant.deliveryFee || 0) < 3) ||
                          (priceRange === 'medium' && (restaurant.deliveryFee || 0) >= 3 && (restaurant.deliveryFee || 0) < 5) ||
                          (priceRange === 'high' && (restaurant.deliveryFee || 0) >= 5);
      
      return matchesSearch && matchesCuisine && matchesOpen && matchesRating && matchesPrice;
    });

    // Sort restaurants
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'rating':
          return b.rating - a.rating;
        case 'deliveryTime':
          return parseInt(a.deliveryTime) - parseInt(b.deliveryTime);
        case 'deliveryFee':
          return (a.deliveryFee || 0) - (b.deliveryFee || 0);
        case 'distance':
          return parseFloat(a.distance) - parseFloat(b.distance);
        default: // popularity
          return (b.promoted ? 1 : 0) - (a.promoted ? 1 : 0) || b.rating - a.rating;
      }
    });

    setFilteredRestaurants(filtered);
  }, [restaurants, searchTerm, selectedCuisine, sortBy, showVegOnly, showOpenOnly, priceRange, minRating]);

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedCuisine('All Cuisines');
    setSortBy('popularity');
    setShowVegOnly(false);
    setShowOpenOnly(false);
    setPriceRange('all');
    setMinRating(0);
  };

  if (loading) {
    return (
      <Container className="mt-4 text-center">
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Loading...</span>
        </Spinner>
        <p className="mt-3">Finding the best restaurants for you...</p>
      </Container>
    );
  }

  return (
    <Container className="mt-4">
      {/* Header */}
      <Row className="mb-4">
        <Col>
          <h2>Restaurants</h2>
          <p className="text-muted">Discover and order from local restaurants</p>
        </Col>
      </Row>

      {/* Search and Filters */}
      <Row className="mb-4">
        <Col lg={8}>
          <InputGroup>
            <InputGroup.Text><Search size={20} /></InputGroup.Text>
            <Form.Control
              type="text"
              placeholder="Search for restaurants or cuisines..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </InputGroup>
        </Col>
        <Col lg={4} className="mt-3 mt-lg-0">
          <div className="d-flex gap-2">
            <Dropdown>
              <Dropdown.Toggle variant="outline-primary" size="sm">
                <Filter size={16} className="me-1" />
                Filters
              </Dropdown.Toggle>
              <Dropdown.Menu>
                <div className="p-3" style={{ minWidth: '250px' }}>
                  <h6>Cuisine Type</h6>
                  <Form.Select 
                    size="sm" 
                    value={selectedCuisine} 
                    onChange={(e) => setSelectedCuisine(e.target.value)}
                    className="mb-3"
                  >
                    {cuisines.map(cuisine => (
                      <option key={cuisine} value={cuisine}>{cuisine}</option>
                    ))}
                  </Form.Select>
                  
                  <h6>Price Range</h6>
                  <Form.Select 
                    size="sm" 
                    value={priceRange} 
                    onChange={(e) => setPriceRange(e.target.value)}
                    className="mb-3"
                  >
                    <option value="all">All Prices</option>
                    <option value="low">$ (Under $3)</option>
                    <option value="medium">$$ ($3-$5)</option>
                    <option value="high">$$$ ($5+)</option>
                  </Form.Select>
                  
                  <h6>Minimum Rating</h6>
                  <Form.Range
                    min={0}
                    max={5}
                    step={0.5}
                    value={minRating}
                    onChange={(e) => setMinRating(parseFloat(e.target.value))}
                    className="mb-2"
                  />
                  <small className="text-muted">{minRating}+ stars</small>
                  
                  <hr />
                  <Form.Check 
                    type="checkbox"
                    label="Open now only"
                    checked={showOpenOnly}
                    onChange={(e) => setShowOpenOnly(e.target.checked)}
                    className="mb-2"
                  />
                  <Form.Check 
                    type="checkbox"
                    label="Vegetarian options"
                    checked={showVegOnly}
                    onChange={(e) => setShowVegOnly(e.target.checked)}
                  />
                  
                  <hr />
                  <Button variant="outline-secondary" size="sm" onClick={clearFilters}>
                    Clear All Filters
                  </Button>
                </div>
              </Dropdown.Menu>
            </Dropdown>
            
            <Form.Select 
              size="sm" 
              value={sortBy} 
              onChange={(e) => setSortBy(e.target.value)}
              style={{ maxWidth: '150px' }}
            >
              <option value="popularity">Popular</option>
              <option value="rating">Rating</option>
              <option value="deliveryTime">Delivery Time</option>
              <option value="deliveryFee">Delivery Fee</option>
              <option value="distance">Distance</option>
            </Form.Select>
          </div>
        </Col>
      </Row>

      {/* Results count */}
      <Row className="mb-3">
        <Col>
          <p className="text-muted">
            {filteredRestaurants.length} restaurant{filteredRestaurants.length !== 1 ? 's' : ''} found
            {(searchTerm || selectedCuisine !== 'All Cuisines' || showOpenOnly || minRating > 0) && (
              <span> matching your criteria</span>
            )}
          </p>
        </Col>
      </Row>

      {/* Restaurant Cards */}
      {filteredRestaurants.length === 0 ? (
        <Alert variant="info" className="text-center">
          <h5>No restaurants found</h5>
          <p>Try adjusting your search criteria or filters.</p>
          <Button variant="outline-primary" onClick={clearFilters}>Clear Filters</Button>
        </Alert>
      ) : (
        <Row>
          {filteredRestaurants.map((restaurant) => (
            <Col lg={6} xl={4} key={restaurant.id} className="mb-4">
              <Card 
                className={`h-100 restaurant-card ${restaurant.promoted ? 'border-warning' : ''}`}
                onClick={() => navigate(`/restaurant/${restaurant.id}`)}
                style={{ cursor: 'pointer' }}
              >
                {restaurant.promoted && (
                  <div className="position-absolute top-0 start-0 p-2">
                    <Badge bg="warning" text="dark">Promoted</Badge>
                  </div>
                )}
                
                <div className="position-relative">
                  <Card.Img 
                    variant="top" 
                    src={restaurant.image}
                    style={{ height: '200px', objectFit: 'cover' }}
                    alt={restaurant.name}
                  />
                  {!restaurant.isOpen && (
                    <div className="position-absolute top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center"
                         style={{ backgroundColor: 'rgba(0,0,0,0.6)' }}>
                      <Badge bg="secondary">Closed</Badge>
                    </div>
                  )}
                </div>
                
                <Card.Body>
                  <Card.Title className="d-flex justify-content-between align-items-start">
                    <span className="fw-bold">{restaurant.name}</span>
                    <div className="text-end">
                      <div className="d-flex align-items-center text-warning mb-1">
                        <Star size={16} fill="currentColor" />
                        <span className="ms-1 text-dark">{restaurant.rating}</span>
                      </div>
                    </div>
                  </Card.Title>
                  
                  <Card.Text>
                    <small className="text-muted">{restaurant.cuisine}</small>
                  </Card.Text>
                  
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <div className="d-flex align-items-center text-muted">
                      <Clock size={14} className="me-1" />
                      <small>{restaurant.deliveryTime}</small>
                    </div>
                    <div className="d-flex align-items-center text-muted">
                      <Truck size={14} className="me-1" />
                      <small>${restaurant.deliveryFee}</small>
                    </div>
                  </div>
                  
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <div className="d-flex align-items-center text-muted">
                      <MapPin size={14} className="me-1" />
                      <small>{restaurant.distance}</small>
                    </div>
                  </div>
                  
                  {restaurant.tags && restaurant.tags.length > 0 && (
                    <div className="mt-2">
                      {restaurant.tags.slice(0, 2).map((tag, index) => (
                        <Badge key={index} bg="light" text="dark" className="me-1">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  )}
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      )}
    </Container>
  );
};

export default RestaurantListing;
