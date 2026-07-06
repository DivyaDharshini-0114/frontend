import React from 'react';
import { Container, Card } from 'react-bootstrap';

const ProfilePage: React.FC = () => {
  return (
    <Container className="mt-4">
      <Card>
        <Card.Body className="text-center">
          <Card.Title>My Profile</Card.Title>
          <Card.Text>
            Profile page implementation coming soon...
          </Card.Text>
        </Card.Body>
      </Card>
    </Container>
  );
};

export default ProfilePage;