import { Salon } from './types';

export const INITIAL_SALONS: Salon[] = [
  {
    id: 'salon-1',
    name: 'Glamour & Glow Studio',
    ownerName: 'Priya Sharma',
    ownerEmail: 'priya@glamourglow.com',
    area: 'New Mandi',
    address: '42, Circular Road, Opp. Gandhi Park, New Mandi, Muzaffarnagar, UP - 251001',
    rating: 4.8,
    reviewsCount: 142,
    priceRange: '₹₹₹',
    workingHours: '10:00 AM - 08:00 PM',
    image: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&q=80&w=800',
    description: 'Muzaffarnagar\'s leading premium beauty sanctuary, Glamour & Glow is headed by elite makeup artist Priya Sharma. We specialize in high-definition bridal makeup, trending hair treatments, and organic skincare remedies using international brands.',
    phone: '+91 98765 43210',
    isFeatured: true,
    latitude: 29.4715,
    longitude: 77.7210,
    gallery: [
      'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&q=80&w=400',
      'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?auto=format&fit=crop&q=80&w=400',
      'https://images.unsplash.com/photo-1596178065887-1198b6148b2b?auto=format&fit=crop&q=80&w=400',
      'https://images.unsplash.com/photo-1519699047748-de8e457a634e?auto=format&fit=crop&q=80&w=400'
    ],
    services: [
      { id: 's1-1', name: 'HD Bridal Makeup Package', category: 'Bridal Makeup', price: 15000, duration: '180 mins', description: 'Complete bridal makeup with HD photography finish, hair styling, draping, and premium lashes.' },
      { id: 's1-2', name: 'Engagement / Party Makeup', category: 'Bridal Makeup', price: 4500, duration: '90 mins', description: 'Elegant and glamorous look tailored for party, engagement, or sangeet ceremony.' },
      { id: 's1-3', name: 'Premium Hydra Facial', category: 'Facial', price: 2500, duration: '60 mins', description: 'Advanced deep hydration facial that leaves your skin plump, clear, and glowing instantly.' },
      { id: 's1-4', name: 'Global Hair Coloring & Highlights', category: 'Hair Styling', price: 3500, duration: '120 mins', description: 'Personalized full hair color change with nourishing L\'Oreal professional color and gloss booster.' },
      { id: 's1-5', name: 'Keratin Hair Smoothing', category: 'Hair Styling', price: 5000, duration: '150 mins', description: 'Intensive keratin therapy to tame frizz and provide ultra-silky, shiny straight hair.' }
    ],
    reviews: [
      { id: 'r1-1', customerName: 'Riya Garg', rating: 5, comment: 'Priya did my bridal makeup and she exceeded all my expectations! Got endless compliments.', date: '2026-06-15', serviceName: 'HD Bridal Makeup Package' },
      { id: 'r1-2', customerName: 'Mehak Goel', rating: 4, comment: 'Amazing Hydra Facial. Very clean atmosphere and well-trained staff.', date: '2026-06-18', serviceName: 'Premium Hydra Facial' },
      { id: 'r1-3', customerName: 'Aishwarya', rating: 5, comment: 'Superb global highlights. They know their colors perfectly!', date: '2026-06-22', serviceName: 'Global Hair Coloring & Highlights' }
    ]
  },
  {
    id: 'salon-2',
    name: 'The Royal Grooming Lounge',
    ownerName: 'Amit Verma',
    ownerEmail: 'amit@royalgrooming.com',
    area: 'Civil Lines',
    address: '15-A, Court Road, Near DM Residence, Civil Lines, Muzaffarnagar, UP - 251001',
    rating: 4.7,
    reviewsCount: 118,
    priceRange: '₹₹',
    workingHours: '09:00 AM - 08:30 PM',
    image: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&q=80&w=800',
    description: 'Welcome to Civil Lines\' premium grooming salon. The Royal Grooming Lounge delivers high-end barbershop services, beard artistry, therapeutic spa treatments, and modern hair designs for men and women.',
    phone: '+91 98765 01234',
    isFeatured: true,
    latitude: 29.4755,
    longitude: 77.7015,
    gallery: [
      'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?auto=format&fit=crop&q=80&w=400',
      'https://images.unsplash.com/photo-1621605815971-fbc98d665033?auto=format&fit=crop&q=80&w=400',
      'https://images.unsplash.com/photo-1605497746444-ac9dbd39f4a5?auto=format&fit=crop&q=80&w=400',
      'https://images.unsplash.com/photo-1512496015851-a90fb38ba796?auto=format&fit=crop&q=80&w=400'
    ],
    services: [
      { id: 's2-1', name: 'Signature Haircut & Styling', category: 'Haircut', price: 350, duration: '40 mins', description: 'Custom styled haircut based on face structure, complete with wash, blow-dry, and styling gel.' },
      { id: 's2-2', name: 'Luxury Beard Trim & Styling', category: 'Grooming', price: 200, duration: '25 mins', description: 'Beard line definition with straight razor, hot towel treatment, and premium beard oil application.' },
      { id: 's2-3', name: 'Swedish Body Massage', category: 'Spa', price: 1800, duration: '60 mins', description: 'Stress-busting full body oil massage to release tension and improve blood circulation.' },
      { id: 's2-4', name: 'Detoxifying Facial for Men', category: 'Facial', price: 1200, duration: '45 mins', description: 'Deep cleansing treatment specifically designed for tough skin, removing blackheads and environmental dirt.' },
      { id: 's2-5', name: 'Premium Pedicure & Foot Spa', category: 'Pedicure', price: 600, duration: '50 mins', description: 'Complete exfoliating treatment with sea salt scrub, massage, and nail grooming.' }
    ],
    reviews: [
      { id: 'r2-1', customerName: 'Siddharth Jain', rating: 5, comment: 'Best haircut experience in Muzaffarnagar. The staff is polite and highly skilled.', date: '2026-06-10', serviceName: 'Signature Haircut & Styling' },
      { id: 'r2-2', customerName: 'Rajesh Tyagi', rating: 4.5, comment: 'Incredible beard trim and amazing hot towel service. Pure luxury.', date: '2026-06-12', serviceName: 'Luxury Beard Trim & Styling' },
      { id: 'r2-3', customerName: 'Vikas Bansal', rating: 5, comment: 'Highly recommend the Swedish massage. Extremely relaxing and professional.', date: '2026-06-20', serviceName: 'Swedish Body Massage' }
    ]
  },
  {
    id: 'salon-3',
    name: 'Zara Beauty Parlour & Spa',
    ownerName: 'Zara Khan',
    ownerEmail: 'zara@zarabeauty.com',
    area: 'Gandhi Colony',
    address: '88, Gandhi Colony Main Road, Near Janta Sweet House, Muzaffarnagar, UP - 251001',
    rating: 4.5,
    reviewsCount: 95,
    priceRange: '₹',
    workingHours: '10:00 AM - 07:30 PM',
    image: 'https://images.unsplash.com/photo-1621605815971-fbc98d665033?auto=format&fit=crop&q=80&w=800',
    description: 'Zara Beauty Parlour provides affordable yet exquisite beauty and spa treatments for the modern woman. From haircuts to advanced facials and manicures, we offer high-quality salon services at community-friendly rates.',
    phone: '+91 98765 88888',
    latitude: 29.4835,
    longitude: 77.7125,
    gallery: [
      'https://images.unsplash.com/photo-1596178065887-1198b6148b2b?auto=format&fit=crop&q=80&w=400',
      'https://images.unsplash.com/photo-1519699047748-de8e457a634e?auto=format&fit=crop&q=80&w=400',
      'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?auto=format&fit=crop&q=80&w=400'
    ],
    services: [
      { id: 's3-1', name: 'Fringe/Layer Haircut', category: 'Haircut', price: 250, duration: '30 mins', description: 'Trendy layered haircuts customized to match your hair density and texture.' },
      { id: 's3-2', name: 'O3+ Brightening Facial', category: 'Facial', price: 1500, duration: '60 mins', description: 'Authentic O3+ whitening and glow treatment to tackle tan, dullness, and dark spots.' },
      { id: 's3-3', name: 'Spa Manicure & Pedicure Combo', category: 'Manicure', price: 800, duration: '75 mins', description: 'Refreshing nail cleaning, gentle scrub, mask, and nail lacquer for both hands and feet.' },
      { id: 's3-4', name: 'Gold Bleach & Facial', category: 'Facial', price: 1100, duration: '50 mins', description: 'Shahnaz Husain Gold facial combined with standard skin-matching bleach.' },
      { id: 's3-5', name: 'Hair Spa Deep Conditioning', category: 'Spa', price: 700, duration: '45 mins', description: 'L\'Oreal deep conditioning cream massage with steam therapy to treat dry, damaged hair.' }
    ],
    reviews: [
      { id: 'r3-1', customerName: 'Neha Garg', rating: 5, comment: 'O3+ facial did wonders to my skin! Zara is very gentle and sweet.', date: '2026-06-11', serviceName: 'O3+ Brightening Facial' },
      { id: 'r3-2', customerName: 'Suman Singh', rating: 4, comment: 'Great manicure and pedicure at this price. Clean tools.', date: '2026-06-14', serviceName: 'Spa Manicure & Pedicure Combo' }
    ]
  },
  {
    id: 'salon-4',
    name: 'Classic Cut Hair Studio',
    ownerName: 'Rahul Sen',
    ownerEmail: 'rahul@classiccut.com',
    area: 'Sadar Bazar',
    address: 'Shop No. 12, Main Market Road, Sadar Bazar, Muzaffarnagar, UP - 251001',
    rating: 4.4,
    reviewsCount: 76,
    priceRange: '₹',
    workingHours: '09:00 AM - 08:30 PM',
    image: 'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?auto=format&fit=crop&q=80&w=800',
    description: 'Classic Cut in Sadar Bazar is Muzaffarnagar\'s favorite high-speed hair shop. Specializing in affordable haircuts, beard styling, and regular hair spa treatments for young professionals and families.',
    phone: '+91 98765 55555',
    latitude: 29.4655,
    longitude: 77.7035,
    gallery: [
      'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&q=80&w=400',
      'https://images.unsplash.com/photo-1605497746444-ac9dbd39f4a5?auto=format&fit=crop&q=80&w=400'
    ],
    services: [
      { id: 's4-1', name: 'Standard Haircut', category: 'Haircut', price: 150, duration: '20 mins', description: 'Classic haircut with neck shave and dry blow-dry.' },
      { id: 's4-2', name: 'Beard Trim & Clean Shave', category: 'Grooming', price: 100, duration: '15 mins', description: 'Smooth straight razor shave or machine beard trim.' },
      { id: 's4-3', name: 'De-Tan Face Pack', category: 'Facial', price: 200, duration: '20 mins', description: 'Fruit-extract de-tan pack to soothe sunburns and pollution.' },
      { id: 's4-4', name: 'Hair Spa Nourishing', category: 'Spa', price: 500, duration: '30 mins', description: 'Matrix spa therapy cream massage with relaxing head massage.' }
    ],
    reviews: [
      { id: 'r4-1', customerName: 'Arun Kumar', rating: 5, comment: 'Fast, clean, and cheap. Rahul is very professional and friendly.', date: '2026-06-05', serviceName: 'Standard Haircut' },
      { id: 'r4-2', customerName: 'Tushar', rating: 4, comment: 'Nice de-tan pack and head massage. Totally worth 200 rupees.', date: '2026-06-09', serviceName: 'De-Tan Face Pack' }
    ]
  },
  {
    id: 'salon-5',
    name: 'Aura Wellness Spa & Salon',
    ownerName: 'Manisha Goel',
    ownerEmail: 'manisha@auraspa.com',
    area: 'Patel Nagar',
    address: '102, Patel Nagar West, Behind DAV College, Muzaffarnagar, UP - 251001',
    rating: 4.6,
    reviewsCount: 84,
    priceRange: '₹₹',
    workingHours: '10:00 AM - 08:00 PM',
    image: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&q=80&w=800',
    description: 'Escape the daily hustle of Muzaffarnagar in Patel Nagar\'s calm oasis. Aura Wellness specializes in Aromatherapy massage, intensive facials, luxury manicures, and complete body polishing treatments designed to revive your soul.',
    phone: '+91 98765 22222',
    latitude: 29.4605,
    longitude: 77.6975,
    gallery: [
      'https://images.unsplash.com/photo-1519699047748-de8e457a634e?auto=format&fit=crop&q=80&w=400',
      'https://images.unsplash.com/photo-1596178065887-1198b6148b2b?auto=format&fit=crop&q=80&w=400',
      'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&q=80&w=400'
    ],
    services: [
      { id: 's5-1', name: 'Aromatherapy Body Massage', category: 'Spa', price: 2200, duration: '60 mins', description: 'Full body relaxing massage using pure lavender and rosemary essential oils.' },
      { id: 's5-2', name: 'Deep Cleanse Facial & Charcoal Mask', category: 'Facial', price: 1400, duration: '50 mins', description: 'Gentle exfoliation followed by peel-off charcoal mask for pore tightening.' },
      { id: 's5-3', name: 'Luxury Gel Manicure & Nail Art', category: 'Manicure', price: 1200, duration: '60 mins', description: 'Nail extensions or standard gel polish with creative hand-painted floral nail art.' },
      { id: 's5-4', name: 'Full Body Exfoliating Polishing', category: 'Spa', price: 3000, duration: '90 mins', description: 'Premium coconut-coffee body scrub followed by a deep hydration wrap.' }
    ],
    reviews: [
      { id: 'r5-1', customerName: 'Shalini Sharma', rating: 5, comment: 'Incredible aromatherapy. The scent is soothing and the spa room is soundproofed perfectly!', date: '2026-06-19', serviceName: 'Aromatherapy Body Massage' },
      { id: 'r5-2', customerName: 'Jyoti Singhal', rating: 4.5, comment: 'Loved my gel nails! Beautiful artwork done with high precision.', date: '2026-06-23', serviceName: 'Luxury Gel Manicure & Nail Art' }
    ]
  }
];
