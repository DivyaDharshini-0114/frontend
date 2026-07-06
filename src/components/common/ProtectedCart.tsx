import React from 'react';
import { Container, Card, Button, Alert } from 'react-bootstrap';
import { ShoppingCart, LogIn, UserPlus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

interface ProtectedCartProps {
  children: React.ReactNode;
}

const ProtectedCart: React.FC<ProtectedCartProps> = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();
  const navigate = useNavigate();

  if (isLoading) {
    return (
      <Container className="py-5 d-flex justify-content-center">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </Container>
    );
  }

  if (!isAuthenticated) {
    return (
      <Container className="py-5">
        <div className="row justify-content-center">
          <div className="col-lg-6 col-md-8">
            <Card className="border-0 shadow-sm text-center">
              <Card.Body className="p-5">
                <ShoppingCart size={64} className="text-muted mb-4" />
                <h3 className="fw-bold mb-3">Sign In to Continue</h3>
                <p className="text-muted mb-4">
                  Please sign in to your account to add items to cart and place orders.
                </p>
                
                <Alert variant="info" className="mb-4">
                  <small>
                    🛡️ We require authentication to ensure order security and provide 
                    personalized recommendations.
                  </small>
                </Alert>

                <div className="d-grid gap-2 d-md-flex justify-content-md-center">
                  <Button
                    size="lg"
                    className="px-4 me-md-2"
                    onClick={() => navigate('/login')}
                  >
                    <LogIn size={20} className="me-2" />
                    Sign In
                  </Button>
                  <Button
                    variant="outline-primary"
                    size="lg"
                    className="px-4"
                    onClick={() => navigate('/register')}
                  >
                    <UserPlus size={20} className="me-2" />
                    Create Account
                  </Button>
                </div>

                <div className="mt-4">
                  <Button
                    variant="link"
                    className="text-decoration-none"
                    onClick={() => navigate('/restaurants')}
                  >
                    ← Back to Restaurants
                  </Button>
                </div>
              </Card.Body>
            </Card>
          </div>
        </div>
      </Container>
    );
  }

  return <>{children}</>;
};

export default ProtectedCart;