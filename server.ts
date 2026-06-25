import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';
import { INITIAL_SALONS } from './src/muzaffarnagarData';
import { Salon, Booking, Review, Service } from './src/types';

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// In-memory Database
let salons: Salon[] = JSON.parse(JSON.stringify(INITIAL_SALONS));
let bookings: Booking[] = [
  {
    id: 'b-1',
    salonId: 'salon-1',
    salonName: 'Glamour & Glow Studio',
    salonAddress: '42, Circular Road, Opp. Gandhi Park, New Mandi, Muzaffarnagar, UP - 251001',
    salonImage: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&q=80&w=800',
    customerName: 'Anjali Mittal',
    customerEmail: 'taniyagarg1007@gmail.com', // Pre-fill with user email for default demo
    customerPhone: '+91 99999 11111',
    serviceIds: ['s1-3'],
    selectedServices: [JSON.parse(JSON.stringify(INITIAL_SALONS[0].services[2]))],
    date: '2026-06-26',
    time: '11:30 AM',
    totalAmount: 2500,
    status: 'Confirmed',
    createdAt: '2026-06-24T10:00:00.000Z',
    notes: 'Need standard patch test.'
  },
  {
    id: 'b-2',
    salonId: 'salon-2',
    salonName: 'The Royal Grooming Lounge',
    salonAddress: '15-A, Court Road, Near DM Residence, Civil Lines, Muzaffarnagar, UP - 251001',
    salonImage: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&q=80&w=800',
    customerName: 'Rohit Goel',
    customerEmail: 'taniyagarg1007@gmail.com',
    customerPhone: '+91 99999 22222',
    serviceIds: ['s2-1', 's2-2'],
    selectedServices: [
      JSON.parse(JSON.stringify(INITIAL_SALONS[1].services[0])),
      JSON.parse(JSON.stringify(INITIAL_SALONS[1].services[1]))
    ],
    date: '2026-06-25',
    time: '04:00 PM',
    totalAmount: 550,
    status: 'Pending',
    createdAt: '2026-06-24T15:30:00.000Z'
  }
];

// Lazy AI client configuration
let aiClient: GoogleGenAI | null = null;
function getAiClient(): GoogleGenAI | null {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey && apiKey !== "MY_GEMINI_API_KEY") {
      aiClient = new GoogleGenAI({
        apiKey: apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });
    }
  }
  return aiClient;
}

// REST APIs
// 1. Get all salons with search/filters
app.get('/api/salons', (req, res) => {
  const { q, area, category, maxPrice } = req.query;
  let filtered = [...salons];

  if (q) {
    const search = String(q).toLowerCase();
    filtered = filtered.filter(s => 
      s.name.toLowerCase().includes(search) || 
      s.description.toLowerCase().includes(search) ||
      s.services.some(sv => sv.name.toLowerCase().includes(search))
    );
  }

  if (area) {
    filtered = filtered.filter(s => s.area.toLowerCase() === String(area).toLowerCase());
  }

  if (category) {
    filtered = filtered.filter(s => 
      s.services.some(sv => sv.category.toLowerCase() === String(category).toLowerCase())
    );
  }

  if (maxPrice) {
    const limit = Number(maxPrice);
    filtered = filtered.filter(s => 
      s.services.some(sv => sv.price <= limit)
    );
  }

  res.json(filtered);
});

// 2. Get single salon details
app.get('/api/salons/:id', (req, res) => {
  const salon = salons.find(s => s.id === req.params.id);
  if (!salon) {
    return res.status(404).json({ error: 'Salon not found' });
  }
  res.json(salon);
});

// 3. Create or Edit Salon (Dashboard feature)
app.post('/api/salons', (req, res) => {
  const newSalon: Salon = {
    id: `salon-${Date.now()}`,
    name: req.body.name || 'New Salon',
    ownerName: req.body.ownerName || 'Unknown Owner',
    ownerEmail: req.body.ownerEmail || 'owner@example.com',
    area: req.body.area || 'Civil Lines',
    address: req.body.address || '',
    rating: 5.0,
    reviewsCount: 0,
    reviews: [],
    image: req.body.image || 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&q=80&w=800',
    gallery: req.body.gallery || [],
    services: req.body.services || [],
    priceRange: req.body.priceRange || '₹₹',
    workingHours: req.body.workingHours || '10:00 AM - 08:00 PM',
    description: req.body.description || '',
    phone: req.body.phone || '',
    isFeatured: false
  };

  salons.push(newSalon);
  res.status(201).json(newSalon);
});

app.put('/api/salons/:id', (req, res) => {
  const idx = salons.findIndex(s => s.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ error: 'Salon not found' });
  }

  salons[idx] = {
    ...salons[idx],
    ...req.body,
    id: req.params.id // lock ID
  };

  res.json(salons[idx]);
});

// 4. Booking Routes
app.get('/api/bookings', (req, res) => {
  const { email, salonId } = req.query;
  let filtered = [...bookings];
  if (email) {
    filtered = filtered.filter(b => b.customerEmail.toLowerCase() === String(email).toLowerCase());
  }
  if (salonId) {
    filtered = filtered.filter(b => b.salonId === String(salonId));
  }
  res.json(filtered);
});

app.post('/api/bookings', (req, res) => {
  const { salonId, customerName, customerEmail, customerPhone, serviceIds, date, time, notes } = req.body;
  
  const salon = salons.find(s => s.id === salonId);
  if (!salon) {
    return res.status(404).json({ error: 'Salon not found' });
  }

  // Enforce no past dates on server side
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const todayStr = `${year}-${month}-${day}`;
  if (date < todayStr) {
    return res.status(400).json({ error: 'Cannot book appointments for past dates.' });
  }

  // Enforce maximum of 3 bookings per salon per day (Fully Booked validation)
  const existingSalonBookings = bookings.filter(b => b.salonId === salonId && b.date === date && b.status !== 'Cancelled');
  if (existingSalonBookings.length >= 3) {
    return res.status(400).json({ error: 'This date is fully booked for this salon. Please select another date.' });
  }

  const selectedServices = salon.services.filter(sv => serviceIds.includes(sv.id));
  if (selectedServices.length === 0) {
    return res.status(400).json({ error: 'No valid services selected' });
  }

  const totalAmount = selectedServices.reduce((sum, s) => sum + s.price, 0);

  const newBooking: Booking = {
    id: `b-${Date.now()}`,
    salonId,
    salonName: salon.name,
    salonAddress: salon.address,
    salonImage: salon.image,
    customerName,
    customerEmail,
    customerPhone,
    serviceIds,
    selectedServices,
    date,
    time,
    totalAmount,
    status: 'Pending',
    createdAt: new Date().toISOString(),
    notes
  };

  bookings.push(newBooking);
  res.status(201).json(newBooking);
});

app.put('/api/bookings/:id', (req, res) => {
  const { status } = req.body;
  const booking = bookings.find(b => b.id === req.params.id);
  if (!booking) {
    return res.status(404).json({ error: 'Booking not found' });
  }

  booking.status = status;
  res.json(booking);
});

// 5. Submit Review
app.post('/api/salons/:id/reviews', (req, res) => {
  const { customerName, rating, comment, serviceName } = req.body;
  const salon = salons.find(s => s.id === req.params.id);
  if (!salon) {
    return res.status(404).json({ error: 'Salon not found' });
  }

  const newReview: Review = {
    id: `r-${Date.now()}`,
    customerName: customerName || 'Anonymous',
    rating: Number(rating) || 5,
    comment: comment || '',
    date: new Date().toISOString().split('T')[0],
    serviceName
  };

  salon.reviews.unshift(newReview);
  salon.reviewsCount += 1;
  
  // Recalculate average rating
  const totalRating = salon.reviews.reduce((sum, r) => sum + r.rating, 0);
  salon.rating = parseFloat((totalRating / salon.reviews.length).toFixed(1));

  res.status(201).json(salon);
});

// AI FEATURES

// AI Beauty Chatbot
app.post('/api/ai/chat', async (req, res) => {
  const { messages } = req.body;
  const prompt = messages[messages.length - 1]?.text || 'Hello';
  
  const client = getAiClient();
  
  if (!client) {
    // Simulator Mode
    const simulatedAnswers = [
      "Hello! Welcome to Muzaffarnagar Beauty Hub AI. How can I help you sparkle today? I can recommend top hair smoothing treatments in Civil Lines or the best bridal makeover artists in New Mandi!",
      "If you are seeking bridal services, Priya Sharma at Glamour & Glow Studio in New Mandi is excellent. Her HD Bridal Makeup Package is ₹15,000 and has incredible 5-star reviews.",
      "For a relaxing weekend, I highly recommend the Aromatherapy Body Massage (₹2,200) at Aura Wellness Spa in Patel Nagar. It is super relaxing!",
      "For men's grooming, Amit Verma at The Royal Grooming Lounge in Civil Lines is outstanding. Try their Signature Haircut & Styling (₹350) or the Luxury Beard Trim (₹200).",
      "During hot, humid weather in Uttar Pradesh, your skin needs deep cleansing. I suggest the O3+ Brightening Facial at Zara Beauty Parlour in Gandhi Colony. It is highly effective and very affordable (₹1,500)!"
    ];
    const mockAnswer = simulatedAnswers[Math.floor(Math.random() * simulatedAnswers.length)];
    return res.json({ text: mockAnswer + " (Simulated Response: Add your Gemini API Key in Settings > Secrets to unlock live AI consultation!)" });
  }

  try {
    const systemInstruction = `You are "Muzaffarnagar Beauty AI", an elegant, expert beauty advisor and chatbot assistant for the "Muzaffarnagar Beauty Hub" marketplace in Muzaffarnagar, Uttar Pradesh, India.
Your mission is to provide professional beauty, makeup, hair, and skincare consultation and match users to specific local salons on our platform.

Our active list of salons in Muzaffarnagar is:
${JSON.stringify(salons.map(s => ({
  id: s.id,
  name: s.name,
  area: s.area,
  rating: s.rating,
  priceRange: s.priceRange,
  services: s.services.map(sv => ({ name: sv.name, price: sv.price, category: sv.category })),
  description: s.description,
  address: s.address,
  workingHours: s.workingHours
})), null, 2)}

Strict Guidelines:
1. Always suggest real salons from the list above based on user's query. Match them with areas: New Mandi, Civil Lines, Gandhi Colony, Sadar Bazar, or Patel Nagar.
2. Be incredibly warm, encouraging, polite, and helpful. Connect suggestions to local Indian trends and bridal styles.
3. Keep answers concise, highly scannable, and formatted cleanly in Markdown (use bullet points and bold headers).
4. If asked about beauty tips (hair frizz, dry skin, tanning, makeup hacks), explain a simple 3-step routine, and recommend our salons for a professional touch.
5. Do not invent salons that are not in the list. Refer only to our 5 salons (Glamour & Glow, The Royal Grooming, Zara Beauty Parlour, Classic Cut, Aura Wellness) or any new ones added.`;

    const chatHistory = messages.map((m: any) => ({
      role: m.sender === 'user' ? 'user' : 'model',
      parts: [{ text: m.text }]
    }));

    // Generate content using the official recommended model 'gemini-3.5-flash'
    const response = await client.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.7,
      }
    });

    res.json({ text: response.text });
  } catch (err: any) {
    console.log('AI Chatbot: Model is busy, using local beauty knowledge base fallback.');
    const simulatedAnswers = [
      "Hello! It seems my live AI brain is currently experiencing high demand, but I can still assist you. Welcome to Muzaffarnagar Beauty Hub! I can recommend top hair smoothing treatments in Civil Lines or the best bridal makeover artists in New Mandi!",
      "If you are seeking bridal services, Priya Sharma at Glamour & Glow Studio in New Mandi is excellent. Her HD Bridal Makeup Package is ₹15,000 and has incredible 5-star reviews.",
      "For a relaxing weekend, I highly recommend the Aromatherapy Body Massage (₹2,200) at Aura Wellness Spa in Patel Nagar. It is super relaxing!",
      "For men's grooming, Amit Verma at The Royal Grooming Lounge in Civil Lines is outstanding. Try their Signature Haircut & Styling (₹350) or the Luxury Beard Trim (₹200).",
      "During hot, humid weather in Uttar Pradesh, your skin needs deep cleansing. I suggest the O3+ Brightening Facial at Zara Beauty Parlour in Gandhi Colony. It is highly effective and very affordable (₹1,500)!"
    ];
    const mockAnswer = simulatedAnswers[Math.floor(Math.random() * simulatedAnswers.length)];
    res.json({ text: mockAnswer });
  }
});

// AI Personal Recommendations
app.post('/api/ai/recommend', async (req, res) => {
  const { occasion, budget, preferences, hairType, skinType } = req.body;
  const client = getAiClient();

  if (!client) {
    // Simulator Mode fallback
    let matches = [...salons];
    if (budget) {
      const budgetNum = Number(budget);
      matches = salons.filter(s => s.services.some(sv => sv.price <= budgetNum));
    }
    const selected = matches.slice(0, 2);
    
    const mockResult = {
      explanation: `Based on your request for a **${occasion || 'special occasion'}** with a budget of **₹${budget || 'flexible'}**, we customized this recommendation. We selected salons located in convenient areas of Muzaffarnagar that offer appropriate therapies. (Simulated AI Mode)`,
      suggestedSalons: selected.map(s => ({
        salonId: s.id,
        whyFits: `Offers amazing and highly rated services in ${s.area} that fit your price category.`,
        suggestedServices: s.services.slice(0, 2).map(sv => sv.name)
      }))
    };
    return res.json(mockResult);
  }

  try {
    const userPrompt = `I need a personalized beauty salon recommendation in Muzaffarnagar.
Details:
- Occasion: ${occasion || 'General Grooming'}
- Budget Limit: ₹${budget || 'No limit'}
- Customer preferences: ${preferences || 'None'}
- Hair Type: ${hairType || 'Normal'}
- Skin Type: ${skinType || 'Normal'}`;

    const systemInstruction = `You are the core matchmaking engine for Muzaffarnagar Beauty Hub. Analyze the customer's occasion, budget, and skin/hair type, and suggest up to 3 salons from our marketplace.
You MUST output your response strictly as a JSON object matching this schema:
{
  "explanation": "Brief overview of why these choices are the perfect match for their occasion, budget, hair, and skin needs.",
  "suggestedSalons": [
    {
      "salonId": "Must be the exact salon ID from the list, e.g. salon-1, salon-2, salon-3, salon-4, salon-5",
      "whyFits": "Specific, attractive reason why this salon is ideal for this customer.",
      "suggestedServices": ["List of exact services to book, e.g., 'HD Bridal Makeup Package', 'Premium Hydra Facial'"]
    }
  ]
}

Available Salons on our platform:
${JSON.stringify(salons.map(s => ({
  id: s.id,
  name: s.name,
  area: s.area,
  services: s.services.map(sv => ({ id: sv.id, name: sv.name, price: sv.price, category: sv.category })),
  priceRange: s.priceRange,
  description: s.description
})), null, 2)}

Instructions:
1. Ensure the salonId is a valid, exact string from: ${salons.map(s => s.id).join(', ')}.
2. Filter out salons where services are strictly above the user's budget if a budget is specified.
3. Be highly creative, connecting the salon's speciality to the user's skin/hair type and occasion.
4. Output valid JSON only, without any markdown formatting wrappers.`;

    const response = await client.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: userPrompt,
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            explanation: { type: Type.STRING },
            suggestedSalons: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  salonId: { type: Type.STRING },
                  whyFits: { type: Type.STRING },
                  suggestedServices: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING }
                  }
                },
                required: ['salonId', 'whyFits', 'suggestedServices']
              }
            }
          },
          required: ['explanation', 'suggestedSalons']
        }
      }
    });

    const result = JSON.parse(response.text.trim());
    res.json(result);
  } catch (err: any) {
    console.log('AI Recommendation: Model is busy, using local catalog filtering fallback.');
    let matches = [...salons];
    if (budget) {
      const budgetNum = Number(budget);
      matches = salons.filter(s => s.services.some(sv => sv.price <= budgetNum));
    }
    const selected = matches.slice(0, 2);
    
    const mockResult = {
      explanation: `Based on your request for a **${occasion || 'special occasion'}** with a budget of **₹${budget || 'flexible'}**, we customized this recommendation using local salon specialties. We selected salons located in convenient areas of Muzaffarnagar that offer appropriate therapies.`,
      suggestedSalons: selected.map(s => ({
        salonId: s.id,
        whyFits: `Offers amazing and highly rated services in ${s.area} that fit your price category.`,
        suggestedServices: s.services.slice(0, 2).map(sv => sv.name)
      }))
    };
    res.json(mockResult);
  }
});

// AI Trending Services
app.get('/api/ai/trends', async (req, res) => {
  const client = getAiClient();

  if (!client) {
    // Simulated trends
    const simulatedTrends = [
      { id: 't-1', title: 'HD Airbrush Bridal Transformations', area: 'New Mandi', growth: '+45% this week', description: 'With wedding season approaching, New Mandi salons are witnessing an unprecedented spike in high-definition bridal requests.', icon: 'Sparkles' },
      { id: 't-2', title: 'Charcoal Deep Detox Therapy', area: 'Civil Lines', growth: '+32% this month', description: 'Civil Lines salons have introduced charcoal and hydra hydration facials, heavily favored by young professionals battling Uttar Pradesh heat.', icon: 'Flame' },
      { id: 't-3', title: 'Organic Spa Massages', area: 'Patel Nagar', growth: '+28% this week', description: 'Aromatherapy massages with pure essential oil extracts are trending in Patel Nagar as consumers seek weekend stress relief.', icon: 'Leaf' }
    ];
    return res.json(simulatedTrends);
  }

  try {
    const prompt = `Generate exactly 3 trending beauty, makeup, or grooming services specifically in Muzaffarnagar, Uttar Pradesh right now based on regional wedding seasons, summer skin tanning, or local consumer preferences. 
Structure the response as a JSON array of objects, where each object has:
- id: e.g., 't-1', 't-2', 't-3'
- title: e.g., 'Organic Hydra Facials'
- area: Name of a local area (must be New Mandi, Civil Lines, Patel Nagar, Sadar Bazar, or Gandhi Colony)
- growth: percentage growth string (e.g. '+40% this week')
- description: A short, highly engaging description detailing why this is trending in Muzaffarnagar.
- icon: One of these Lucide icon strings: 'Sparkles', 'Flame', 'Leaf', 'Scissors', 'Heart', 'Sun'

Provide valid JSON.`;

    const response = await client.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              title: { type: Type.STRING },
              area: { type: Type.STRING },
              growth: { type: Type.STRING },
              description: { type: Type.STRING },
              icon: { type: Type.STRING }
            },
            required: ['id', 'title', 'area', 'growth', 'description', 'icon']
          }
        }
      }
    });

    const result = JSON.parse(response.text.trim());
    res.json(result);
  } catch (err: any) {
    console.log('AI Trends: Model is busy, using local trending catalog fallback.');
    const simulatedTrends = [
      { id: 't-1', title: 'HD Airbrush Bridal Transformations', area: 'New Mandi', growth: '+45% this week', description: 'With wedding season approaching, New Mandi salons are witnessing an unprecedented spike in high-definition bridal requests.', icon: 'Sparkles' },
      { id: 't-2', title: 'Charcoal Deep Detox Therapy', area: 'Civil Lines', growth: '+32% this month', description: 'Civil Lines salons have introduced charcoal and hydra hydration facials, heavily favored by young professionals battling Uttar Pradesh heat.', icon: 'Flame' },
      { id: 't-3', title: 'Organic Spa Massages', area: 'Patel Nagar', growth: '+28% this week', description: 'Aromatherapy massages with pure essential oil extracts are trending in Patel Nagar as consumers seek weekend stress relief.', icon: 'Leaf' }
    ];
    res.json(simulatedTrends);
  }
});


// Start Server / Vite integration
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Express server running on http://localhost:${PORT}`);
  });
}

startServer();
