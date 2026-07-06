import React, { useState } from 'react';
import { Navbar, Nav, NavDropdown, Container, Badge, Button } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, User, Search, Menu as MenuIcon, Home, Settings, BarChart3 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';

const Navigation: React.FC = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const { itemCount } = useCart();
  const navigate = useNavigate();
  const [expanded, setExpanded] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setExpanded(false);
  };

  const closeNavbar = () => setExpanded(false);

  return (
    <Navbar expand="lg" className="navbar-custom" expanded={expanded} onToggle={setExpanded} fixed="top">
      <Container>
        <Navbar.Brand as={Link} to="/" className="navbar-brand-custom" onClick={closeNavbar}>
           FoodDelivery
        </Navbar.Brand>

        <Navbar.Toggle aria-controls="basic-navbar-nav">
          <MenuIcon size={24} />
        </Navbar.Toggle>

        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="me-auto">
            <Nav.Link as={Link} to="/" onClick={closeNavbar}>
              <Home size={18} className="me-1" />
              Home
            </Nav.Link>
            
            <Nav.Link as={Link} to="/restaurants" onClick={closeNavbar}>
              <Search size={18} className="me-1" />
              Restaurants
            </Nav.Link>

            {/* Restaurant Owner Links */}
            {user?.role === 'RESTAURANT' && (
              <>
                <Nav.Link as={Link} to="/restaurant/dashboard" onClick={closeNavbar}>
                  <BarChart3 size={18} className="me-1" />
                  Dashboard
                </Nav.Link>
                
                <NavDropdown title="Restaurant" id="restaurant-dropdown">
                  <NavDropdown.Item as={Link} to="/restaurant/menu" onClick={closeNavbar}>Menu Management</NavDropdown.Item>
                  <NavDropdown.Item as={Link} to="/restaurant/orders" onClick={closeNavbar}>Order Management</NavDropdown.Item>
                  <NavDropdown.Item as={Link} to="/restaurant/analytics" onClick={closeNavbar}>Analytics</NavDropdown.Item>
                  <NavDropdown.Item as={Link} to="/restaurant/profile" onClick={closeNavbar}>Restaurant Profile</NavDropdown.Item>
                </NavDropdown>
              </>
            )}

            {/* Admin Links */}
            {user?.role === 'ADMIN' && (
              <NavDropdown title="Admin" id="admin-dropdown">
                <NavDropdown.Item as={Link} to="/admin" onClick={closeNavbar}>Dashboard</NavDropdown.Item>
                <NavDropdown.Item as={Link} to="/admin/users" onClick={closeNavbar}>User Management</NavDropdown.Item>
                <NavDropdown.Item as={Link} to="/admin/restaurants" onClick={closeNavbar}>Restaurant Management</NavDropdown.Item>
                <NavDropdown.Item as={Link} to="/admin/analytics" onClick={closeNavbar}>Analytics</NavDropdown.Item>
              </NavDropdown>
            )}
          </Nav>

          <Nav className="ms-auto">
            {/* Cart - Only for customers */}
            {(!user || user.role === 'CUSTOMER') && (
              <Nav.Link as={Link} to="/cart" className="position-relative me-3" onClick={closeNavbar}>
                <ShoppingCart size={20} />
                {itemCount > 0 && (
                  <Badge 
                    bg="danger" 
                    pill 
                    className="position-absolute top-0 start-100 translate-middle"
                    style={{ fontSize: '0.7rem' }}
                  >
                    {itemCount}
                  </Badge>
                )}
              </Nav.Link>
            )}

            {isAuthenticated ? (
              <NavDropdown 
                title={
                  <span className="d-flex align-items-center">
                    <User size={18} className="me-2" />
                    {user?.username || 'User'}
                  </span>
                } 
                id="user-dropdown"
                align="end"
              >
                {user?.role === 'CUSTOMER' && (
                  <>
                    <NavDropdown.Item as={Link} to="/profile" onClick={closeNavbar}>
                      <User size={16} className="me-2" />
                      Profile
                    </NavDropdown.Item>
                    <NavDropdown.Item as={Link} to="/orders" onClick={closeNavbar}>
                      <Settings size={16} className="me-2" />
                      Order History
                    </NavDropdown.Item>
                    <NavDropdown.Divider />
                  </>
                )}
                
                <NavDropdown.Item onClick={handleLogout}>
                  Logout
                </NavDropdown.Item>
              </NavDropdown>
            ) : (
              <div className="d-flex gap-2">
                <Button 
                  variant="primary" 
                  size="sm" 
                  className="btn-primary-custom"
                  onClick={() => { navigate('/login'); closeNavbar(); }}
                >
                  Login
                </Button>
                <Button 
                  variant="primary" 
                  size="sm" 
                  className="btn-primary-custom"
                  onClick={() => { navigate('/register'); closeNavbar(); }}
                >
                  Sign Up
                </Button>
              </div>
            )}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};

export default Navigation;