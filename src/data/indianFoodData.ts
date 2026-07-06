// Indian food data with real images and pricing in INR

export const indianRestaurants = [
  {
    id: 1,
    name: "Sagar Ratna",
    description: "Authentic South Indian Cuisine",
    image: "https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=800&h=600",
    rating: 4.3,
    deliveryTime: "35-45 mins",
    priceRange: [150, 400],
    cuisine: ["South Indian", "North Indian"],
    location: "Connaught Place, Delhi",
    isVeg: true,
    offers: ["20% off on orders above ₹300", "Free delivery"],
    distance: 2.3
  },
  {
    id: 2,
    name: "Haldiram's",
    description: "Traditional Indian Sweets & Snacks",
    image: "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=800&h=600",
    rating: 4.5,
    deliveryTime: "25-35 mins",
    priceRange: [80, 350],
    cuisine: ["Sweets", "Chaat", "North Indian"],
    location: "CP, Delhi",
    isVeg: true,
    offers: ["Buy 2 Get 1 Free on Sweets", "15% off"],
    distance: 1.8
  },
  {
    id: 3,
    name: "Biryani By Kilo",
    description: "Authentic Biryani & Kebabs",
    image: "https://images.unsplash.com/photo-1563379091339-03246963d7d3?w=800&h=600",
    rating: 4.2,
    deliveryTime: "40-50 mins",
    priceRange: [250, 600],
    cuisine: ["Biryani", "Mughlai", "North Indian"],
    location: "Karol Bagh, Delhi",
    isVeg: false,
    offers: ["₹50 off on first order", "Free raita with biryani"],
    distance: 3.1
  },
  {
    id: 4,
    name: "Rajdhani Thali",
    description: "Unlimited Gujarati & Rajasthani Thali",
    image: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=800&h=600",
    rating: 4.4,
    deliveryTime: "30-40 mins",
    priceRange: [220, 450],
    cuisine: ["Gujarati", "Rajasthani", "Thali"],
    location: "Rajouri Garden, Delhi",
    isVeg: true,
    offers: ["Unlimited refills", "20% off weekend special"],
    distance: 4.2
  },
  {
    id: 5,
    name: "Karim's",
    description: "Legendary Mughlai Cuisine Since 1913",
    image: "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=800&h=600",
    rating: 4.6,
    deliveryTime: "45-55 mins",
    priceRange: [300, 800],
    cuisine: ["Mughlai", "Kebab", "North Indian"],
    location: "Jama Masjid, Delhi",
    isVeg: false,
    offers: ["Heritage combo meals", "Free dessert above ₹500"],
    distance: 5.7
  }
];

export const indianFoodCategories = [
  {
    id: 1,
    name: "Biryani",
    image: "https://images.unsplash.com/photo-1563379091339-03246963d7d3?w=400&h=300",
    description: "Aromatic rice dishes"
  },
  {
    id: 2,
    name: "Pizza",
    image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400&h=300",
    description: "Italian favorites"
  },
  {
    id: 3,
    name: "North Indian",
    image: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400&h=300",
    description: "Rich curries & breads"
  },
  {
    id: 4,
    name: "South Indian",
    image: "https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=400&h=300",
    description: "Dosa, idli & more"
  },
  {
    id: 5,
    name: "Chinese",
    image: "https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?w=400&h=300",
    description: "Indo-Chinese fusion"
  },
  {
    id: 6,
    name: "Desserts",
    image: "https://images.unsplash.com/photo-1551024601-bec78aea704b?w=400&h=300",
    description: "Sweet endings"
  },
  {
    id: 7,
    name: "Street Food",
    image: "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=400&h=300",
    description: "Chaat & snacks"
  },
  {
    id: 8,
    name: "Thali",
    image: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=400&h=300",
    description: "Complete meals"
  }
];

export const indianMenuItems = [
  // Biryani Items
  {
    id: 1,
    name: "Chicken Dum Biryani",
    description: "Aromatic basmati rice layered with tender chicken and exotic spices",
    price: 299,
    originalPrice: 349,
    image: "https://images.unsplash.com/photo-1563379091339-03246963d7d3?w=400&h=300",
    category: "Biryani",
    isVeg: false,
    rating: 4.5,
    preparationTime: 35,
    ingredients: ["Basmati Rice", "Chicken", "Yogurt", "Biryani Masala"],
    nutritionalInfo: { calories: 650, protein: 35, carbs: 75, fat: 18 }
  },
  {
    id: 2,
    name: "Mutton Biryani",
    description: "Royal mutton biryani with fragrant spices and saffron",
    price: 399,
    originalPrice: 449,
    image: "https://images.unsplash.com/photo-1563379091339-03246963d7d3?w=400&h=300",
    category: "Biryani",
    isVeg: false,
    rating: 4.6,
    preparationTime: 45,
    ingredients: ["Basmati Rice", "Mutton", "Saffron", "Ghee"],
    nutritionalInfo: { calories: 750, protein: 42, carbs: 68, fat: 25 }
  },
  {
    id: 3,
    name: "Veg Dum Biryani",
    description: "Mixed vegetable biryani with paneer and dry fruits",
    price: 249,
    originalPrice: 279,
    image: "https://images.unsplash.com/photo-1563379091339-03246963d7d3?w=400&h=300",
    category: "Biryani",
    isVeg: true,
    rating: 4.3,
    preparationTime: 30,
    ingredients: ["Basmati Rice", "Mixed Vegetables", "Paneer", "Cashews"],
    nutritionalInfo: { calories: 520, protein: 18, carbs: 85, fat: 12 }
  },
  
  // North Indian Items
  {
    id: 4,
    name: "Butter Chicken",
    description: "Creamy tomato-based curry with tender chicken pieces",
    price: 289,
    originalPrice: 320,
    image: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400&h=300",
    category: "North Indian",
    isVeg: false,
    rating: 4.7,
    preparationTime: 25,
    ingredients: ["Chicken", "Tomato", "Cream", "Butter"],
    nutritionalInfo: { calories: 420, protein: 32, carbs: 15, fat: 28 }
  },
  {
    id: 5,
    name: "Dal Makhani",
    description: "Rich black lentils cooked with butter and cream",
    price: 199,
    originalPrice: 229,
    image: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400&h=300",
    category: "North Indian",
    isVeg: true,
    rating: 4.4,
    preparationTime: 20,
    ingredients: ["Black Lentils", "Cream", "Butter", "Tomatoes"],
    nutritionalInfo: { calories: 280, protein: 14, carbs: 32, fat: 12 }
  },
  {
    id: 6,
    name: "Paneer Tikka Masala",
    description: "Grilled cottage cheese in spicy tomato gravy",
    price: 259,
    originalPrice: 289,
    image: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400&h=300",
    category: "North Indian",
    isVeg: true,
    rating: 4.5,
    preparationTime: 25,
    ingredients: ["Paneer", "Bell Peppers", "Onions", "Tikka Masala"],
    nutritionalInfo: { calories: 350, protein: 20, carbs: 18, fat: 24 }
  },

  // South Indian Items
  {
    id: 7,
    name: "Masala Dosa",
    description: "Crispy fermented crepe with spiced potato filling",
    price: 129,
    originalPrice: 149,
    image: "https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=400&h=300",
    category: "South Indian",
    isVeg: true,
    rating: 4.6,
    preparationTime: 15,
    ingredients: ["Rice Batter", "Potatoes", "Curry Leaves", "Mustard Seeds"],
    nutritionalInfo: { calories: 320, protein: 8, carbs: 58, fat: 8 }
  },
  {
    id: 8,
    name: "Idli Sambar",
    description: "Steamed rice cakes with lentil curry and coconut chutney",
    price: 89,
    originalPrice: 109,
    image: "https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=400&h=300",
    category: "South Indian",
    isVeg: true,
    rating: 4.3,
    preparationTime: 10,
    ingredients: ["Rice", "Urad Dal", "Lentils", "Vegetables"],
    nutritionalInfo: { calories: 180, protein: 6, carbs: 35, fat: 2 }
  },

  // Street Food Items
  {
    id: 9,
    name: "Pav Bhaji",
    description: "Spicy mixed vegetable curry served with buttered bread",
    price: 149,
    originalPrice: 169,
    image: "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=400&h=300",
    category: "Street Food",
    isVeg: true,
    rating: 4.4,
    preparationTime: 15,
    ingredients: ["Mixed Vegetables", "Pav Bread", "Butter", "Onions"],
    nutritionalInfo: { calories: 410, protein: 12, carbs: 65, fat: 14 }
  },
  {
    id: 10,
    name: "Chole Bhature",
    description: "Spicy chickpea curry with deep-fried bread",
    price: 179,
    originalPrice: 199,
    image: "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=400&h=300",
    category: "Street Food",
    isVeg: true,
    rating: 4.5,
    preparationTime: 20,
    ingredients: ["Chickpeas", "Bhature", "Onions", "Pickles"],
    nutritionalInfo: { calories: 520, protein: 18, carbs: 78, fat: 18 }
  },

  // Desserts
  {
    id: 11,
    name: "Gulab Jamun",
    description: "Soft milk dumplings in sugar syrup",
    price: 79,
    originalPrice: 89,
    image: "https://images.unsplash.com/photo-1551024601-bec78aea704b?w=400&h=300",
    category: "Desserts",
    isVeg: true,
    rating: 4.6,
    preparationTime: 5,
    ingredients: ["Khoya", "Sugar", "Rose Water", "Cardamom"],
    nutritionalInfo: { calories: 250, protein: 6, carbs: 45, fat: 8 }
  },
  {
    id: 12,
    name: "Ras Malai",
    description: "Soft cheese dumplings in sweetened milk",
    price: 119,
    originalPrice: 139,
    image: "https://images.unsplash.com/photo-1551024601-bec78aea704b?w=400&h=300",
    category: "Desserts",
    isVeg: true,
    rating: 4.5,
    preparationTime: 10,
    ingredients: ["Paneer", "Milk", "Sugar", "Pistachios"],
    nutritionalInfo: { calories: 280, protein: 12, carbs: 38, fat: 10 }
  }
];

export const indianUserProfiles = [
  {
    id: 1,
    name: "Priya Sharma",
    email: "priya.sharma@email.com",
    phone: "+91 98765 43210",
    avatar: "https://images.unsplash.com/photo-1494790108755-2616b612b3c5?w=200&h=200",
    location: "Connaught Place, Delhi",
    orderHistory: 42,
    totalSpent: 15680,
    favoriteRestaurant: "Sagar Ratna"
  },
  {
    id: 2,
    name: "Rahul Gupta",
    email: "rahul.gupta@email.com",
    phone: "+91 87654 32109",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200",
    location: "Karol Bagh, Delhi",
    orderHistory: 28,
    totalSpent: 9840,
    favoriteRestaurant: "Biryani By Kilo"
  },
  {
    id: 3,
    name: "Ananya Patel",
    email: "ananya.patel@email.com",
    phone: "+91 76543 21098",
    avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200&h=200",
    location: "Rajouri Garden, Delhi",
    orderHistory: 35,
    totalSpent: 12450,
    favoriteRestaurant: "Rajdhani Thali"
  }
];

export const adminStats = {
  totalRevenue: 2847500,
  totalOrders: 15420,
  totalUsers: 8650,
  totalRestaurants: 245,
  averageOrderValue: 185,
  revenueGrowth: 12.5,
  orderGrowth: 8.3,
  userGrowth: 15.7,
  restaurantGrowth: 6.2,
  topSellingItems: [
    { name: "Chicken Dum Biryani", orders: 1245, revenue: 372555 },
    { name: "Butter Chicken", orders: 987, revenue: 285243 },
    { name: "Masala Dosa", orders: 1456, revenue: 187824 },
    { name: "Paneer Tikka Masala", orders: 834, revenue: 216006 }
  ],
  revenueByMonth: [
    { month: "Jan", revenue: 185000 },
    { month: "Feb", revenue: 195000 },
    { month: "Mar", revenue: 220000 },
    { month: "Apr", revenue: 245000 },
    { month: "May", revenue: 285000 },
    { month: "Jun", revenue: 320000 }
  ]
};