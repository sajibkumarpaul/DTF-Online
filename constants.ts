
export const DTF_PRICE_PER_SQ_INCH = 0.40;
export const INCH_TO_METER = 39.37;
export const MAX_PRINT_WIDTH_INCH = 11.3; // 11.3" max print width
export const MAX_PRINT_HEIGHT_INCH = 16.5; // 16.5" max print height

export const APPAREL_DATA = [
  { id: '1', type: 'Regular', gsm: '160-170', basePrice: 115 },
  { id: '2', type: 'Regular Rib', gsm: '130-140', basePrice: 145 },
  { id: '3', type: 'Drop Shoulder', gsm: '180-200', basePrice: 170 },
  { id: '4', type: 'Drop Shoulder', gsm: '220+', basePrice: 190 },
  { id: '5', type: 'Interlock', gsm: '250-270', basePrice: 170 },
];

export const APPAREL_COLORS = [
  { name: 'White', hex: '#FFFFFF' },
  { name: 'Off-White/Cream', hex: '#F4F1EA' },
  { name: 'Jet Black', hex: '#141414' },
  { name: 'Charcoal', hex: '#3D3E42' },
  { name: 'Navy', hex: '#1F2A44' },
  { name: 'Olive Green', hex: '#4F583D' },
  { name: 'Maroon', hex: '#5C1F2B' },
  { name: 'Sand Beige', hex: '#D6C6B2' },
  { name: 'Sage', hex: '#9CAF9C' },
  { name: 'Sky Blue', hex: '#8BB8D9' },
  { name: 'Dusty Rose', hex: '#C9969B' },
  { name: 'Mustard', hex: '#D4A039' },
];

export const PRINTFUL_GARMENT_COLORS = APPAREL_COLORS;

export const GARMENT_STUDIO_BG = '#f6f5f0';

export const APPAREL_SIZES = ['M', 'L', 'XL', 'XXL'];

export const PAYMENT_METHODS = [
  { id: 'bkash', name: 'bKash', logo: 'https://seeklogo.com/images/B/bkash-logo-FBB258B90F-seeklogo.com.png' },
  { id: 'nagad', name: 'Nagad', logo: 'https://seeklogo.com/images/N/nagad-logo-7A70CC6604-seeklogo.com.png' },
  { id: 'ssl', name: 'SSLCommerz', logo: 'https://www.sslcommerz.com/wp-content/uploads/2019/11/footer_logo.png' },
  { id: 'cod', name: 'Cash on Delivery', logo: '' },
];
