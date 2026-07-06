import React from 'react';
import { Container, Card } from 'react-bootstrap';

const OrderHistory: React.FC = () => {
  return (
    <Container className="mt-4">
      <Card>
        <Card.Body className="text-center">
          <Card.Title>Order History</Card.Title>
          <Card.Text>
            Order history page implementation coming soon...
          </Card.Text>
        </Card.Body>
      </Card>
    </Container>
  );
};

export default OrderHistory;