import React from 'react';
import { Container, Row, Col } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, Facebook, Twitter, Instagram } from 'lucide-react';

const Footer: React.FC = () => {
  return (
    <footer className="footer">
      <Container>
        <Row>
          <Col lg={3} md={6} className="mb-4">
            <h5>FoodDelivery</h5>
            <p className="mb-3">
              Your favorite food delivered fresh and fast. Order from the best restaurants in your city.
            </p>
            <div className="d-flex gap-3">
              <Facebook size={20} className="text-muted" style={{ cursor: 'pointer' }} />
              <Twitter size={20} className="text-muted" style={{ cursor: 'pointer' }} />
              <Instagram size={20} className="text-muted" style={{ cursor: 'pointer' }} />
            </div>
          </Col>

          <Col lg={2} md={6} className="mb-4">
            <h5>Company</h5>
            <ul className="list-unstyled">
              <li><Link to="/about">About Us</Link></li>
              <li><Link to="/careers">Careers</Link></li>
              <li><Link to="/blog">Blog</Link></li>
              <li><Link to="/press">Press</Link></li>
            </ul>
          </Col>

          <Col lg={2} md={6} className="mb-4">
            <h5>For You</h5>
            <ul className="list-unstyled">
              <li><Link to="/restaurants">Restaurants</Link></li>
              <li><Link to="/offers">Offers</Link></li>
              <li><Link to="/help">Help & Support</Link></li>
              <li><Link to="/privacy">Privacy Policy</Link></li>
            </ul>
          </Col>

          <Col lg={2} md={6} className="mb-4">
            <h5>For Business</h5>
            <ul className="list-unstyled">
              <li><Link to="/partner">Partner with us</Link></li>
              <li><Link to="/delivery">Delivery Partner</Link></li>
              <li><Link to="/business">Business Solutions</Link></li>
              <li><Link to="/advertise">Advertise</Link></li>
            </ul>
          </Col>

          <Col lg={3} md={6} className="mb-4">
            <h5>Contact Us</h5>
            <div className="d-flex align-items-center mb-2">
              <MapPin size={16} className="me-2" />
              <span>123 Food Street, City, State 12345</span>
            </div>
            <div className="d-flex align-items-center mb-2">
              <Phone size={16} className="me-2" />
              <span>+1 (555) 123-4567</span>
            </div>
            <div className="d-flex align-items-center mb-2">
              <Mail size={16} className="me-2" />
              <span>support@fooddelivery.com</span>
            </div>
          </Col>
        </Row>

        <hr className="my-4" />
        
        <Row className="align-items-center">
          <Col md={6}>
            <p className="mb-0">&copy; 2024 FoodDelivery. All rights reserved.</p>
          </Col>
          <Col md={6} className="text-md-end">
            <span className="me-3">
              <Link to="/terms">Terms of Service</Link>
            </span>
            <span className="me-3">
              <Link to="/privacy">Privacy Policy</Link>
            </span>
            <span>
              <Link to="/cookies">Cookie Policy</Link>
            </span>
          </Col>
        </Row>
      </Container>
    </footer>
  );
};

export default Footer;