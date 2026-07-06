// Currency utility functions for Indian Rupees
export const formatCurrency = (amount: number, currency: string = 'INR'): string => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: currency.toUpperCase(),
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
};

// Format price with rupee symbol
export const formatPrice = (price: number): string => {
  return `₹${price.toLocaleString('en-IN')}`;
};

// Convert string price to number
export const parsePrice = (priceStr: string): number => {
  return parseFloat(priceStr.replace(/[₹,]/g, ''));
};

// Format price range
export const formatPriceRange = (min: number, max: number): string => {
  return `₹${min.toLocaleString('en-IN')} - ₹${max.toLocaleString('en-IN')}`;
};

// Calculate delivery fee based on distance and amount
export const calculateDeliveryFee = (distance: number, orderAmount: number): number => {
  const baseFee = 25; // Base delivery fee in INR
  const perKmFee = 8; // Per km fee in INR
  const freeDeliveryThreshold = 300; // Free delivery above this amount
  
  if (orderAmount >= freeDeliveryThreshold) {
    return 0;
  }
  
  return baseFee + (Math.ceil(distance) * perKmFee);
};

// Calculate platform fee
export const calculatePlatformFee = (orderAmount: number): number => {
  const platformFeePercent = 0.02; // 2% platform fee
  const minPlatformFee = 5; // Minimum platform fee
  const maxPlatformFee = 25; // Maximum platform fee
  
  const calculatedFee = orderAmount * platformFeePercent;
  return Math.min(Math.max(calculatedFee, minPlatformFee), maxPlatformFee);
};

// Calculate GST (Goods and Services Tax)
export const calculateGST = (orderAmount: number): number => {
  const gstPercent = 0.05; // 5% GST for food delivery
  return orderAmount * gstPercent;
};

// Calculate total order amount including all fees and taxes
export const calculateOrderTotal = (
  itemTotal: number,
  distance: number = 2,
  couponDiscount: number = 0
): {
  itemTotal: number;
  deliveryFee: number;
  platformFee: number;
  gst: number;
  discount: number;
  grandTotal: number;
} => {
  const deliveryFee = calculateDeliveryFee(distance, itemTotal);
  const platformFee = calculatePlatformFee(itemTotal);
  const subtotal = itemTotal + deliveryFee + platformFee;
  const gst = calculateGST(subtotal);
  const grandTotal = subtotal + gst - couponDiscount;
  
  return {
    itemTotal,
    deliveryFee,
    platformFee,
    gst,
    discount: couponDiscount,
    grandTotal: Math.max(grandTotal, 0) // Ensure total is not negative
  };
};