import React from 'react';
import { Container, Card } from 'react-bootstrap';

const RestaurantProfile: React.FC = () => {
  return (
    <Container className="mt-4">
      <Card>
        <Card.Body className="text-center">
          <Card.Title>Restaurant Profile</Card.Title>
          <Card.Text>
            Restaurant profile implementation coming soon...
          </Card.Text>
        </Card.Body>
      </Card>
    </Container>
  );
};

export default RestaurantProfile;