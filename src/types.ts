export interface Service {
  id: string;
  name: string;
  category: 'Haircut' | 'Hair Styling' | 'Bridal Makeup' | 'Facial' | 'Spa' | 'Manicure' | 'Pedicure' | 'Grooming';
  price: number;
  duration: string; // e.g., "30 mins"
  description: string;
}

export interface Review {
  id: string;
  customerName: string;
  rating: number;
  comment: string;
  date: string;
  serviceName?: string;
}

export interface Salon {
  id: string;
  name: string;
  ownerName: string;
  ownerEmail: string;
  area: string; // e.g., "New Mandi", "Civil Lines", "Patel Nagar", "Gandhi Colony", "Sadar Bazar"
  address: string;
  rating: number;
  reviewsCount: number;
  reviews: Review[];
  image: string;
  gallery: string[];
  services: Service[];
  priceRange: '₹' | '₹₹' | '₹₹₹';
  workingHours: string;
  description: string;
  phone: string;
  isFeatured?: boolean;
  latitude?: number;
  longitude?: number;
}

export interface Booking {
  id: string;
  salonId: string;
  salonName: string;
  salonAddress: string;
  salonImage: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  serviceIds: string[];
  selectedServices: Service[];
  date: string;
  time: string;
  totalAmount: number;
  status: 'Pending' | 'Confirmed' | 'Completed' | 'Cancelled';
  createdAt: string;
  notes?: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
}

export interface AIRecommendationRequest {
  occasion: string;
  budget: number;
  preferences: string;
  hairType?: string;
  skinType?: string;
}

export interface AIRecommendationResult {
  explanation: string;
  suggestedSalons: {
    salonId: string;
    whyFits: string;
    suggestedServices: string[];
  }[];
}
