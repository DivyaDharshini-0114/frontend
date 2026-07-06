import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Badge, Alert, Table, Modal, Form, InputGroup } from 'react-bootstrap';
import { 
  Plus, 
  Edit, 
  Trash2, 
  Search, 
  IndianRupee,
  Clock,
  Filter,
  ArrowLeft,
  Store,
  DollarSign
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { formatPrice } from '../../utils/currencyUtils';
import { indianRestaurants, indianMenuItems } from '../../data/indianFoodData';

interface MenuItem {
  id: number;
  name: string;
  description: string;
  price: number;
  category: string;
  image: string;
  isAvailable: boolean;
  isVegetarian: boolean;
  isVegan: boolean;
  isGlutenFree: boolean;
  spiceLevel: 'None' | 'Mild' | 'Medium' | 'Hot' | 'Extra Hot';
  preparationTime: number;
  calories?: number;
  ingredients?: string[];
}

interface MenuCategory {
  id: number;
  name: string;
  description: string;
  items: MenuItem[];
}

const MenuManagement: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [categories, setCategories] = useState<MenuCategory[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [loading, setLoading] = useState(true);

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    category: '',
    image: '',
    isAvailable: true,
    isVegetarian: false,
    isVegan: false,
    isGlutenFree: false,
    spiceLevel: 'None' as 'None' | 'Mild' | 'Medium' | 'Hot' | 'Extra Hot',
    preparationTime: '',
    calories: '',
    ingredients: ''
  });

  useEffect(() => {
    loadMenuData();
  }, []);

  const loadMenuData = async () => {
    try {
      setLoading(true);
      // TODO: Replace with actual API call
      const mockMenuItems: MenuItem[] = [
        {
          id: 1,
          name: "Butter Chicken",
          description: "Creamy tomato-based curry with tender chicken pieces",
          price: 16.99,
          category: "Main Course",
          image: "/api/placeholder/300/200",
          isAvailable: true,
          isVegetarian: false,
          isVegan: false,
          isGlutenFree: false,
          spiceLevel: "Medium",
          preparationTime: 25,
          calories: 480,
          ingredients: ["Chicken", "Tomatoes", "Cream", "Butter", "Spices"]
        },
        {
          id: 2,
          name: "Vegetable Biryani",
          description: "Fragrant basmati rice with mixed vegetables and aromatic spices",
          price: 14.99,
          category: "Main Course",
          image: "/api/placeholder/300/200",
          isAvailable: true,
          isVegetarian: true,
          isVegan: false,
          isGlutenFree: true,
          spiceLevel: "Mild",
          preparationTime: 30,
          calories: 420,
          ingredients: ["Basmati Rice", "Mixed Vegetables", "Yogurt", "Spices"]
        },
        {
          id: 3,
          name: "Samosas",
          description: "Crispy pastries filled with spiced potatoes and peas",
          price: 6.99,
          category: "Appetizer",
          image: "/api/placeholder/300/200",
          isAvailable: true,
          isVegetarian: true,
          isVegan: true,
          isGlutenFree: false,
          spiceLevel: "Mild",
          preparationTime: 15,
          calories: 180
        },
        {
          id: 4,
          name: "Gulab Jamun",
          description: "Sweet milk dumplings in sugar syrup",
          price: 5.99,
          category: "Dessert",
          image: "/api/placeholder/300/200",
          isAvailable: false,
          isVegetarian: true,
          isVegan: false,
          isGlutenFree: false,
          spiceLevel: "None",
          preparationTime: 10,
          calories: 250
        }
      ];

      setMenuItems(mockMenuItems);

      // Group items by category
      const groupedCategories = mockMenuItems.reduce((acc, item) => {
        const existingCategory = acc.find(cat => cat.name === item.category);
        if (existingCategory) {
          existingCategory.items.push(item);
        } else {
          acc.push({
            id: acc.length + 1,
            name: item.category,
            description: `${item.category} items`,
            items: [item]
          });
        }
        return acc;
      }, [] as MenuCategory[]);

      setCategories(groupedCategories);
    } catch (error) {
      console.error('Failed to load menu data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddItem = () => {
    setFormData({
      name: '',
      description: '',
      price: '',
      category: '',
      image: '',
      isAvailable: true,
      isVegetarian: false,
      isVegan: false,
      isGlutenFree: false,
      spiceLevel: 'None',
      preparationTime: '',
      calories: '',
      ingredients: ''
    });
    setShowAddModal(true);
  };

  const handleEditItem = (item: MenuItem) => {
    setSelectedItem(item);
    setFormData({
      name: item.name,
      description: item.description,
      price: item.price.toString(),
      category: item.category,
      image: item.image,
      isAvailable: item.isAvailable,
      isVegetarian: item.isVegetarian,
      isVegan: item.isVegan,
      isGlutenFree: item.isGlutenFree,
      spiceLevel: item.spiceLevel,
      preparationTime: item.preparationTime.toString(),
      calories: item.calories?.toString() || '',
      ingredients: item.ingredients?.join(', ') || ''
    });
    setShowEditModal(true);
  };

  const handleDeleteItem = async (itemId: number) => {
    if (window.confirm('Are you sure you want to delete this menu item?')) {
      try {
        // TODO: API call to delete item
        setMenuItems(prev => prev.filter(item => item.id !== itemId));
        // Refresh categories
        loadMenuData();
      } catch (error) {
        console.error('Failed to delete item:', error);
      }
    }
  };

  const handleToggleAvailability = async (itemId: number) => {
    try {
      setMenuItems(prev => prev.map(item => 
        item.id === itemId ? { ...item, isAvailable: !item.isAvailable } : item
      ));
      // TODO: API call to update availability
    } catch (error) {
      console.error('Failed to toggle availability:', error);
    }
  };

  const handleSaveItem = async () => {
    try {
      const itemData: Partial<MenuItem> = {
        name: formData.name,
        description: formData.description,
        price: parseFloat(formData.price),
        category: formData.category,
        image: formData.image || '/api/placeholder/300/200',
        isAvailable: formData.isAvailable,
        isVegetarian: formData.isVegetarian,
        isVegan: formData.isVegan,
        isGlutenFree: formData.isGlutenFree,
        spiceLevel: formData.spiceLevel,
        preparationTime: parseInt(formData.preparationTime),
        calories: formData.calories ? parseInt(formData.calories) : undefined,
        ingredients: formData.ingredients ? formData.ingredients.split(',').map(i => i.trim()) : undefined
      };

      if (selectedItem) {
        // Update existing item
        setMenuItems(prev => prev.map(item => 
          item.id === selectedItem.id ? { ...item, ...itemData } as MenuItem : item
        ));
        setShowEditModal(false);
      } else {
        // Add new item
        const itemDataWithId = {
          ...itemData as MenuItem,
          id: Math.max(...menuItems.map(i => i.id), 0) + 1
        };
        const newItem: MenuItem = itemDataWithId;
        setMenuItems(prev => [...prev, newItem]);
        setShowAddModal(false);
      }
      
      setSelectedItem(null);
      loadMenuData(); // Refresh categories
    } catch (error) {
      console.error('Failed to save item:', error);
    }
  };

  const filteredItems = menuItems.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  if (user?.role !== 'RESTAURANT') {
    return (
      <Container className="py-5">
        <Alert variant="warning">
          <h5>Access Denied</h5>
          <p>You need to be logged in as a restaurant owner to manage menu.</p>
          <Button variant="primary" onClick={() => navigate('/login')}>
            Login as Restaurant Owner
          </Button>
        </Alert>
      </Container>
    );
  }

  if (loading) {
    return (
      <Container className="py-5 d-flex justify-content-center">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </Container>
    );
  }

  return (
    <>
      <Container className="py-4">
        {/* Header */}
        <Row className="mb-4">
          <Col>
            <div className="d-flex justify-content-between align-items-center">
              <div className="d-flex align-items-center">
                <Button 
                  variant="outline-secondary" 
                  size="sm" 
                  className="me-3"
                  onClick={() => navigate('/restaurant/dashboard')}
                >
                  <ArrowLeft size={16} />
                </Button>
                <div>
                  <h1 className="fw-bold mb-1">Menu Management</h1>
                  <p className="text-muted mb-0">Manage your restaurant's menu items</p>
                </div>
              </div>
              <Button variant="primary" onClick={handleAddItem}>
                <Plus size={16} className="me-2" />
                Add Menu Item
              </Button>
            </div>
          </Col>
        </Row>

        {/* Filters */}
        <Row className="mb-4">
          <Col md={6}>
            <InputGroup>
              <InputGroup.Text>
                <Search size={16} />
              </InputGroup.Text>
              <Form.Control
                type="text"
                placeholder="Search menu items..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </InputGroup>
          </Col>
          <Col md={4}>
            <Form.Select 
              value={selectedCategory} 
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              <option value="all">All Categories</option>
              {categories.map(category => (
                <option key={category.id} value={category.name}>
                  {category.name} ({category.items.length})
                </option>
              ))}
            </Form.Select>
          </Col>
          <Col md={2}>
            <Button variant="outline-primary" className="w-100">
              <Filter size={16} className="me-2" />
              Filter
            </Button>
          </Col>
        </Row>

        {/* Menu Items */}
        <Row>
          <Col>
            <Card className="border-0 shadow-sm">
              <Card.Body className="p-0">
                <Table className="mb-0" hover responsive>
                  <thead className="table-light">
                    <tr>
                      <th>Item</th>
                      <th>Category</th>
                      <th>Price</th>
                      <th>Status</th>
                      <th>Dietary</th>
                      <th>Prep Time</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredItems.map(item => (
                      <tr key={item.id}>
                        <td>
                          <div className="d-flex align-items-center">
                            <img 
                              src={item.image} 
                              alt={item.name}
                              className="rounded me-3"
                              style={{ width: '60px', height: '60px', objectFit: 'cover' }}
                            />
                            <div>
                              <div className="fw-bold">{item.name}</div>
                              <div className="text-muted small" style={{ maxWidth: '300px' }}>
                                {item.description}
                              </div>
                              {item.spiceLevel !== 'None' && (
                                <Badge bg="danger" className="mt-1">
                                  {item.spiceLevel} Spice
                                </Badge>
                              )}
                            </div>
                          </div>
                        </td>
                        <td>
                          <Badge bg="secondary">{item.category}</Badge>
                        </td>
                        <td className="fw-bold">
                          <DollarSign size={16} className="me-1" />
                          {item.price.toFixed(2)}
                        </td>
                        <td>
                          <Badge 
                            bg={item.isAvailable ? 'success' : 'secondary'}
                            style={{ cursor: 'pointer' }}
                            onClick={() => handleToggleAvailability(item.id)}
                          >
                            {item.isAvailable ? 'Available' : 'Unavailable'}
                          </Badge>
                        </td>
                        <td>
                          <div className="d-flex gap-1">
                            {item.isVegetarian && (
                              <Badge bg="success" className="small">V</Badge>
                            )}
                            {item.isVegan && (
                              <Badge bg="success" className="small">Vegan</Badge>
                            )}
                            {item.isGlutenFree && (
                              <Badge bg="info" className="small">GF</Badge>
                            )}
                          </div>
                        </td>
                        <td>
                          <Clock size={14} className="me-1" />
                          {item.preparationTime}min
                        </td>
                        <td>
                          <div className="d-flex gap-1">
                            <Button 
                              variant="outline-primary" 
                              size="sm"
                              onClick={() => handleEditItem(item)}
                            >
                              <Edit size={14} />
                            </Button>
                            <Button 
                              variant="outline-danger" 
                              size="sm"
                              onClick={() => handleDeleteItem(item.id)}
                            >
                              <Trash2 size={14} />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
                {filteredItems.length === 0 && (
                  <div className="text-center py-5">
                    <p className="text-muted">No menu items found matching your criteria.</p>
                  </div>
                )}
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* Statistics */}
        <Row className="mt-4">
          <Col md={3}>
            <Card className="border-0 shadow-sm">
              <Card.Body className="text-center">
                <h4 className="text-primary">{menuItems.length}</h4>
                <p className="text-muted mb-0">Total Items</p>
              </Card.Body>
            </Card>
          </Col>
          <Col md={3}>
            <Card className="border-0 shadow-sm">
              <Card.Body className="text-center">
                <h4 className="text-success">{menuItems.filter(i => i.isAvailable).length}</h4>
                <p className="text-muted mb-0">Available Items</p>
              </Card.Body>
            </Card>
          </Col>
          <Col md={3}>
            <Card className="border-0 shadow-sm">
              <Card.Body className="text-center">
                <h4 className="text-info">{categories.length}</h4>
                <p className="text-muted mb-0">Categories</p>
              </Card.Body>
            </Card>
          </Col>
          <Col md={3}>
            <Card className="border-0 shadow-sm">
              <Card.Body className="text-center">
                <h4 className="text-warning">{menuItems.filter(i => i.isVegetarian).length}</h4>
                <p className="text-muted mb-0">Vegetarian Items</p>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>

      {/* Add Item Modal */}
      <Modal show={showAddModal} onHide={() => setShowAddModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Add New Menu Item</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Item Name</Form.Label>
                  <Form.Control
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="Enter item name"
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Category</Form.Label>
                  <Form.Select
                    value={formData.category}
                    onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                  >
                    <option value="">Select Category</option>
                    <option value="Appetizer">Appetizer</option>
                    <option value="Main Course">Main Course</option>
                    <option value="Dessert">Dessert</option>
                    <option value="Beverage">Beverage</option>
                    <option value="Side Dish">Side Dish</option>
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>

            <Form.Group className="mb-3">
              <Form.Label>Description</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Enter item description"
              />
            </Form.Group>

            <Row>
              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Label>Price ($)</Form.Label>
                  <Form.Control
                    type="number"
                    step="0.01"
                    value={formData.price}
                    onChange={(e) => setFormData(prev => ({ ...prev, price: e.target.value }))}
                    placeholder="0.00"
                  />
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Label>Prep Time (minutes)</Form.Label>
                  <Form.Control
                    type="number"
                    value={formData.preparationTime}
                    onChange={(e) => setFormData(prev => ({ ...prev, preparationTime: e.target.value }))}
                    placeholder="15"
                  />
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Label>Calories (optional)</Form.Label>
                  <Form.Control
                    type="number"
                    value={formData.calories}
                    onChange={(e) => setFormData(prev => ({ ...prev, calories: e.target.value }))}
                    placeholder="250"
                  />
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Spice Level</Form.Label>
                  <Form.Select
                    value={formData.spiceLevel}
                    onChange={(e) => setFormData(prev => ({ ...prev, spiceLevel: e.target.value as any }))}
                  >
                    <option value="None">None</option>
                    <option value="Mild">Mild</option>
                    <option value="Medium">Medium</option>
                    <option value="Hot">Hot</option>
                    <option value="Extra Hot">Extra Hot</option>
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Image URL (optional)</Form.Label>
                  <Form.Control
                    type="url"
                    value={formData.image}
                    onChange={(e) => setFormData(prev => ({ ...prev, image: e.target.value }))}
                    placeholder="https://example.com/image.jpg"
                  />
                </Form.Group>
              </Col>
            </Row>

            <Form.Group className="mb-3">
              <Form.Label>Ingredients (comma-separated, optional)</Form.Label>
              <Form.Control
                type="text"
                value={formData.ingredients}
                onChange={(e) => setFormData(prev => ({ ...prev, ingredients: e.target.value }))}
                placeholder="Tomatoes, Onions, Garlic, Spices"
              />
            </Form.Group>

            <Row>
              <Col md={6}>
                <Form.Check
                  type="checkbox"
                  label="Available"
                  checked={formData.isAvailable}
                  onChange={(e) => setFormData(prev => ({ ...prev, isAvailable: e.target.checked }))}
                />
                <Form.Check
                  type="checkbox"
                  label="Vegetarian"
                  checked={formData.isVegetarian}
                  onChange={(e) => setFormData(prev => ({ ...prev, isVegetarian: e.target.checked }))}
                />
              </Col>
              <Col md={6}>
                <Form.Check
                  type="checkbox"
                  label="Vegan"
                  checked={formData.isVegan}
                  onChange={(e) => setFormData(prev => ({ ...prev, isVegan: e.target.checked }))}
                />
                <Form.Check
                  type="checkbox"
                  label="Gluten Free"
                  checked={formData.isGlutenFree}
                  onChange={(e) => setFormData(prev => ({ ...prev, isGlutenFree: e.target.checked }))}
                />
              </Col>
            </Row>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowAddModal(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleSaveItem}>
            Add Item
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Edit Item Modal */}
      <Modal show={showEditModal} onHide={() => setShowEditModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Edit Menu Item</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Item Name</Form.Label>
                  <Form.Control
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="Enter item name"
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Category</Form.Label>
                  <Form.Select
                    value={formData.category}
                    onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                  >
                    <option value="">Select Category</option>
                    <option value="Appetizer">Appetizer</option>
                    <option value="Main Course">Main Course</option>
                    <option value="Dessert">Dessert</option>
                    <option value="Beverage">Beverage</option>
                    <option value="Side Dish">Side Dish</option>
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>

            <Form.Group className="mb-3">
              <Form.Label>Description</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Enter item description"
              />
            </Form.Group>

            <Row>
              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Label>Price ($)</Form.Label>
                  <Form.Control
                    type="number"
                    step="0.01"
                    value={formData.price}
                    onChange={(e) => setFormData(prev => ({ ...prev, price: e.target.value }))}
                    placeholder="0.00"
                  />
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Label>Prep Time (minutes)</Form.Label>
                  <Form.Control
                    type="number"
                    value={formData.preparationTime}
                    onChange={(e) => setFormData(prev => ({ ...prev, preparationTime: e.target.value }))}
                    placeholder="15"
                  />
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Label>Calories (optional)</Form.Label>
                  <Form.Control
                    type="number"
                    value={formData.calories}
                    onChange={(e) => setFormData(prev => ({ ...prev, calories: e.target.value }))}
                    placeholder="250"
                  />
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Spice Level</Form.Label>
                  <Form.Select
                    value={formData.spiceLevel}
                    onChange={(e) => setFormData(prev => ({ ...prev, spiceLevel: e.target.value as any }))}
                  >
                    <option value="None">None</option>
                    <option value="Mild">Mild</option>
                    <option value="Medium">Medium</option>
                    <option value="Hot">Hot</option>
                    <option value="Extra Hot">Extra Hot</option>
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Image URL (optional)</Form.Label>
                  <Form.Control
                    type="url"
                    value={formData.image}
                    onChange={(e) => setFormData(prev => ({ ...prev, image: e.target.value }))}
                    placeholder="https://example.com/image.jpg"
                  />
                </Form.Group>
              </Col>
            </Row>

            <Form.Group className="mb-3">
              <Form.Label>Ingredients (comma-separated, optional)</Form.Label>
              <Form.Control
                type="text"
                value={formData.ingredients}
                onChange={(e) => setFormData(prev => ({ ...prev, ingredients: e.target.value }))}
                placeholder="Tomatoes, Onions, Garlic, Spices"
              />
            </Form.Group>

            <Row>
              <Col md={6}>
                <Form.Check
                  type="checkbox"
                  label="Available"
                  checked={formData.isAvailable}
                  onChange={(e) => setFormData(prev => ({ ...prev, isAvailable: e.target.checked }))}
                />
                <Form.Check
                  type="checkbox"
                  label="Vegetarian"
                  checked={formData.isVegetarian}
                  onChange={(e) => setFormData(prev => ({ ...prev, isVegetarian: e.target.checked }))}
                />
              </Col>
              <Col md={6}>
                <Form.Check
                  type="checkbox"
                  label="Vegan"
                  checked={formData.isVegan}
                  onChange={(e) => setFormData(prev => ({ ...prev, isVegan: e.target.checked }))}
                />
                <Form.Check
                  type="checkbox"
                  label="Gluten Free"
                  checked={formData.isGlutenFree}
                  onChange={(e) => setFormData(prev => ({ ...prev, isGlutenFree: e.target.checked }))}
                />
              </Col>
            </Row>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowEditModal(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleSaveItem}>
            Update Item
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default MenuManagement;
