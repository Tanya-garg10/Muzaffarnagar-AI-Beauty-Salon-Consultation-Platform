import React, { useState, useEffect } from 'react';
import { 
  Search, MapPin, Star, Clock, Phone, Mail, Calendar, User, 
  Send, Sparkles, Flame, Leaf, Scissors, Heart, Sun, Moon, ChevronRight, 
  Check, Plus, Trash2, Edit, AlertCircle, RefreshCw, BarChart2, 
  ShieldCheck, HelpCircle, X, ChevronDown, Award, Share2, Twitter, Facebook, MessageCircle, Printer
} from 'lucide-react';
import { Salon, Booking, Review, Service, ChatMessage, AIRecommendationRequest, AIRecommendationResult } from './types';
import { SalonMap } from './components/SalonMap';

export default function App() {
  // Navigation & UI State
  const [activeTab, setActiveTab] = useState<'home' | 'explore' | 'ai-advisor' | 'customer' | 'owner' | 'about-contact'>('home');
  const [selectedSalonId, setSelectedSalonId] = useState<string | null>(null);
  const [selectedGalleryImage, setSelectedGalleryImage] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const renderFormattedText = (text: string, highlightColor: string = "text-amber-400 dark:text-amber-300") => {
    if (!text) return null;
    const parts = text.split(/\*\*([\s\S]*?)\*\*/g);
    return parts.map((part, i) => {
      if (i % 2 === 1) {
        return <strong key={i} className={`font-black ${highlightColor}`}>{part}</strong>;
      }
      return part;
    });
  };

  const [darkMode, setDarkMode] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('theme');
      if (saved) return saved === 'dark';
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  });

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [darkMode]);

  // App Data State
  const [salons, setSalons] = useState<Salon[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [trends, setTrends] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // Search & Filters State
  const [searchQuery, setSearchQuery] = useState('');
  const [filterArea, setFilterArea] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [filterPrice, setFilterPrice] = useState<number>(16000);

  // AI Chat Bot State
  const [chatOpen, setChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    { id: '1', sender: 'assistant', text: 'Namaste! I am GlamBot, your Muzaffarnagar Beauty Hub AI. Looking for premium bridal makeup in New Mandi or haircut trends in Civil Lines? Tell me what you need!', timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);

  // AI Recommendation State
  const [recRequest, setRecRequest] = useState<AIRecommendationRequest>({
    occasion: 'Bridal Reception',
    budget: 3000,
    preferences: 'Looking for premium organic skincare and professional hair styling',
    hairType: 'Frizzy/Wavy',
    skinType: 'Oily'
  });
  const [recResult, setRecResult] = useState<AIRecommendationResult | null>(null);
  const [recLoading, setRecLoading] = useState(false);

  // Booking Form State
  const [bookingForm, setBookingForm] = useState({
    customerName: 'Anjali Mittal',
    customerEmail: 'taniyagarg1007@gmail.com',
    customerPhone: '+91 99999 54321',
    date: '2026-06-27',
    time: '11:00 AM',
    notes: '',
    selectedServices: [] as string[]
  });

  // New Review Form State
  const [reviewForm, setReviewForm] = useState({
    customerName: '',
    rating: 5,
    comment: '',
    serviceName: ''
  });

  // Salon Owner Dashboard State
  const [ownerEmail, setOwnerEmail] = useState('priya@glamourglow.com'); // default owner login demo
  const [editingSalon, setEditingSalon] = useState<Salon | null>(null);
  const [newService, setNewService] = useState<Partial<Service>>({
    name: '',
    category: 'Haircut',
    price: 300,
    duration: '30 mins',
    description: ''
  });

  // State for selected salon's bookings to find fully booked dates
  const [salonBookings, setSalonBookings] = useState<Booking[]>([]);
  const [printingBooking, setPrintingBooking] = useState<Booking | null>(null);

  // Helper to get today's date in local YYYY-MM-DD
  const getTodayString = () => {
    const d = new Date();
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  // Memoized fully booked dates (>= 3 active bookings per day)
  const fullyBookedDates = React.useMemo(() => {
    const counts: Record<string, number> = {};
    salonBookings.forEach(b => {
      if (b.status !== 'Cancelled') {
        counts[b.date] = (counts[b.date] || 0) + 1;
      }
    });
    return Object.keys(counts).filter(date => counts[date] >= 3);
  }, [salonBookings]);

  // Fetch selected salon bookings to compute fully booked days
  useEffect(() => {
    if (selectedSalonId) {
      const fetchSalonBookings = async () => {
        try {
          const res = await fetch(`/api/bookings?salonId=${selectedSalonId}`);
          if (res.ok) {
            const data = await res.json();
            setSalonBookings(data);
          }
        } catch (err) {
          console.error('Error fetching salon bookings:', err);
        }
      };
      fetchSalonBookings();
    } else {
      setSalonBookings([]);
    }
  }, [selectedSalonId]);

  // Toast Helper
  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  // Fetch initial data
  const fetchData = async () => {
    try {
      setLoading(true);
      const resSalons = await fetch('/api/salons');
      const dataSalons = await resSalons.json();
      setSalons(dataSalons);

      const resBookings = await fetch(`/api/bookings?email=${bookingForm.customerEmail}`);
      const dataBookings = await resBookings.json();
      setBookings(dataBookings);

      const resTrends = await fetch('/api/ai/trends');
      const dataTrends = await resTrends.json();
      if (Array.isArray(dataTrends)) {
        setTrends(dataTrends);
      } else {
        console.warn('AI trends response is not an array, falling back to local simulated trends:', dataTrends);
        setTrends([
          { id: 't-1', title: 'HD Airbrush Bridal Transformations', area: 'New Mandi', growth: '+45% this week', description: 'With wedding season approaching, New Mandi salons are witnessing an unprecedented spike in high-definition bridal requests.', icon: 'Sparkles' },
          { id: 't-2', title: 'Charcoal Deep Detox Therapy', area: 'Civil Lines', growth: '+32% this month', description: 'Civil Lines salons have introduced charcoal and hydra hydration facials, heavily favored by young professionals battling Uttar Pradesh heat.', icon: 'Flame' },
          { id: 't-3', title: 'Organic Spa Massages', area: 'Patel Nagar', growth: '+28% this week', description: 'Aromatherapy massages with pure essential oil extracts are trending in Patel Nagar as consumers seek weekend stress relief.', icon: 'Leaf' }
        ]);
      }
    } catch (err) {
      console.error('Error fetching data:', err);
      showToast('Failed to connect to marketplace database.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Fetch updated bookings for selected user email
  const refreshUserBookings = async (email: string) => {
    try {
      const res = await fetch(`/api/bookings?email=${email}`);
      const data = await res.json();
      setBookings(data);
    } catch (err) {
      console.error(err);
    }
  };

  // Handle Search & Filter submit
  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    try {
      setLoading(true);
      let url = `/api/salons?q=${encodeURIComponent(searchQuery)}`;
      if (filterArea) url += `&area=${encodeURIComponent(filterArea)}`;
      if (filterCategory) url += `&category=${encodeURIComponent(filterCategory)}`;
      if (filterPrice < 16000) url += `&maxPrice=${filterPrice}`;

      const res = await fetch(url);
      const data = await res.json();
      setSalons(data);
      setActiveTab('explore');
      setSelectedSalonId(null);
    } catch (err) {
      console.error(err);
      showToast('Search query failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Handle Chat message submit
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || chatLoading) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text: chatInput,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setChatMessages(prev => [...prev, userMsg]);
    setChatInput('');
    setChatLoading(true);

    try {
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: [...chatMessages, userMsg] })
      });
      const data = await response.json();
      
      setChatMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        sender: 'assistant',
        text: data.text,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    } catch (err) {
      console.error(err);
      showToast('AI Chatbot is currently offline.', 'error');
    } finally {
      setChatLoading(false);
    }
  };

  // Handle AI Recommendation submission
  const handleGetRecommendation = async (e: React.FormEvent) => {
    e.preventDefault();
    setRecLoading(true);
    setRecResult(null);
    try {
      const response = await fetch('/api/ai/recommend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(recRequest)
      });
      const data = await response.json();
      setRecResult(data);
      showToast('Custom recommendations ready!', 'success');
    } catch (err) {
      console.error(err);
      showToast('AI Matchmaker failed to reply.', 'error');
    } finally {
      setRecLoading(false);
    }
  };

  // Handle Salon Booking submission
  const handleBookAppointment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (bookingForm.selectedServices.length === 0) {
      showToast('Please select at least one beauty service to book.', 'error');
      return;
    }
    if (!selectedSalonId) return;

    // Client-side past date check
    const todayStr = getTodayString();
    if (bookingForm.date < todayStr) {
      showToast('Cannot book appointments for past dates.', 'error');
      return;
    }

    // Client-side fully booked date check
    if (fullyBookedDates.includes(bookingForm.date)) {
      showToast('This date is fully booked. Please select another date.', 'error');
      return;
    }

    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          salonId: selectedSalonId,
          customerName: bookingForm.customerName,
          customerEmail: bookingForm.customerEmail,
          customerPhone: bookingForm.customerPhone,
          serviceIds: bookingForm.selectedServices,
          date: bookingForm.date,
          time: bookingForm.time,
          notes: bookingForm.notes
        })
      });

      if (response.ok) {
        showToast('Appointment booked successfully! Pending salon confirmation.', 'success');
        refreshUserBookings(bookingForm.customerEmail);
        setBookingForm(prev => ({ ...prev, selectedServices: [], notes: '' }));
        setActiveTab('customer');
        setSelectedSalonId(null);
      } else {
        const err = await response.json();
        showToast(err.error || 'Failed to place booking.', 'error');
      }
    } catch (err) {
      console.error(err);
      showToast('Server connection failed.', 'error');
    }
  };

  // Submit Salon Review
  const handleSubmitReview = async (e: React.FormEvent, salonId: string) => {
    e.preventDefault();
    if (!reviewForm.customerName || !reviewForm.comment) {
      showToast('Please fill out your name and write a review.', 'error');
      return;
    }

    try {
      const response = await fetch(`/api/salons/${salonId}/reviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(reviewForm)
      });

      if (response.ok) {
        showToast('Thank you for sharing your genuine experience!', 'success');
        setReviewForm({ customerName: '', rating: 5, comment: '', serviceName: '' });
        // reload salons to show new review
        const resSalons = await fetch('/api/salons');
        const dataSalons = await resSalons.json();
        setSalons(dataSalons);
      } else {
        showToast('Failed to submit review.', 'error');
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Owner Actions: Manage Salon
  const activeOwnerSalon = salons.find(s => s.ownerEmail.toLowerCase() === ownerEmail.toLowerCase());

  const handleUpdateSalonProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSalon) return;

    try {
      const response = await fetch(`/api/salons/${editingSalon.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingSalon)
      });

      if (response.ok) {
        showToast('Salon profile updated successfully!', 'success');
        // Refresh salons
        const resSalons = await fetch('/api/salons');
        const dataSalons = await resSalons.json();
        setSalons(dataSalons);
        setEditingSalon(null);
      }
    } catch (err) {
      console.error(err);
      showToast('Failed to update profile.', 'error');
    }
  };

  const handleAddService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeOwnerSalon || !newService.name || !newService.price) return;

    const updatedServices = [...activeOwnerSalon.services, {
      id: `s-added-${Date.now()}`,
      name: newService.name,
      category: newService.category as any,
      price: Number(newService.price),
      duration: newService.duration || '30 mins',
      description: newService.description || ''
    }];

    try {
      const response = await fetch(`/api/salons/${activeOwnerSalon.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ services: updatedServices })
      });

      if (response.ok) {
        showToast('New beauty service listed successfully!', 'success');
        setNewService({ name: '', category: 'Haircut', price: 300, duration: '30 mins', description: '' });
        // Refresh salons
        const resSalons = await fetch('/api/salons');
        const dataSalons = await resSalons.json();
        setSalons(dataSalons);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteService = async (serviceId: string) => {
    if (!activeOwnerSalon) return;
    const filteredServices = activeOwnerSalon.services.filter(s => s.id !== serviceId);

    try {
      const response = await fetch(`/api/salons/${activeOwnerSalon.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ services: filteredServices })
      });

      if (response.ok) {
        showToast('Service removed from catalog.', 'success');
        // Refresh salons
        const resSalons = await fetch('/api/salons');
        const dataSalons = await resSalons.json();
        setSalons(dataSalons);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateBookingStatus = async (bookingId: string, status: 'Confirmed' | 'Completed' | 'Cancelled') => {
    try {
      const response = await fetch(`/api/bookings/${bookingId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });

      if (response.ok) {
        showToast(`Booking marked as ${status}!`, 'success');
        // refresh bookings
        refreshUserBookings(bookingForm.customerEmail);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Helper categories
  const categories = ['Haircut', 'Hair Styling', 'Bridal Makeup', 'Facial', 'Spa', 'Manicure', 'Pedicure', 'Grooming'];
  const areas = ['New Mandi', 'Civil Lines', 'Patel Nagar', 'Gandhi Colony', 'Sadar Bazar'];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 font-sans flex flex-col selection:bg-rose-200 selection:dark:bg-rose-900 transition-colors duration-300">
      
      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-3 border border-slate-800 animate-slide-up">
          <div className={`w-3 h-3 rounded-full ${toast.type === 'success' ? 'bg-emerald-500' : 'bg-rose-500'}`} />
          <p className="text-sm font-semibold">{toast.message}</p>
        </div>
      )}

      {/* Modern Sleek Navbar */}
      <nav className="sticky top-0 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-100 dark:border-slate-800 shadow-sm z-40 h-16 transition-all duration-300">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => { setActiveTab('home'); setSelectedSalonId(null); }}>
            <div className="w-10 h-10 bg-gradient-to-tr from-rose-500 to-amber-500 rounded-xl flex items-center justify-center text-white font-black text-xl shadow-md shadow-rose-500/20">
              M
            </div>
            <div>
              <span className="text-xl font-black bg-gradient-to-r from-rose-600 to-amber-600 bg-clip-text text-transparent">
                Muzaffarnagar Beauty Hub
              </span>
              <p className="text-[10px] text-slate-400 tracking-wider font-semibold uppercase -mt-1">UP's Elite Salon Platform</p>
            </div>
          </div>

          {/* Desktop Links */}
          <div className="hidden md:flex items-center gap-6 text-sm font-bold text-slate-600 dark:text-slate-300">
            <button 
              onClick={() => { setActiveTab('home'); setSelectedSalonId(null); }}
              className={`pb-1 border-b-2 hover:text-rose-600 dark:hover:text-rose-400 transition-colors ${activeTab === 'home' ? 'text-rose-600 border-rose-600 dark:text-rose-400 dark:border-rose-400' : 'border-transparent'}`}
            >
              Home
            </button>
            <button 
              onClick={() => { setActiveTab('explore'); setSelectedSalonId(null); }}
              className={`pb-1 border-b-2 hover:text-rose-600 dark:hover:text-rose-400 transition-colors ${activeTab === 'explore' ? 'text-rose-600 border-rose-600 dark:text-rose-400 dark:border-rose-400' : 'border-transparent'}`}
            >
              Explore Salons
            </button>
            <button 
              onClick={() => { setActiveTab('ai-advisor'); setSelectedSalonId(null); }}
              className={`pb-1 border-b-2 hover:text-rose-600 dark:hover:text-rose-400 transition-colors ${activeTab === 'ai-advisor' ? 'text-rose-600 border-rose-600 dark:text-rose-400 dark:border-rose-400' : 'border-transparent'}`}
            >
              AI Recommendation
            </button>
            <button 
              onClick={() => { setActiveTab('customer'); setSelectedSalonId(null); }}
              className={`pb-1 border-b-2 hover:text-rose-600 dark:hover:text-rose-400 transition-colors ${activeTab === 'customer' ? 'text-rose-600 border-rose-600 dark:text-rose-400 dark:border-rose-400' : 'border-transparent'}`}
            >
              My Bookings
            </button>
            <button 
              onClick={() => { setActiveTab('owner'); setSelectedSalonId(null); }}
              className={`pb-1 border-b-2 hover:text-rose-600 dark:hover:text-rose-400 transition-colors ${activeTab === 'owner' ? 'text-rose-600 border-rose-600 dark:text-rose-400 dark:border-rose-400' : 'border-transparent'}`}
            >
              Salon Owner Panel
            </button>
            <button 
              onClick={() => { setActiveTab('about-contact'); setSelectedSalonId(null); }}
              className={`pb-1 border-b-2 hover:text-rose-600 dark:hover:text-rose-400 transition-colors ${activeTab === 'about-contact' ? 'text-rose-600 border-rose-600 dark:text-rose-400 dark:border-rose-400' : 'border-transparent'}`}
            >
              About & Support
            </button>
          </div>

          <div className="flex items-center gap-3">
            <button 
              onClick={() => setDarkMode(!darkMode)}
              className="p-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-full transition-all duration-300 shadow-sm flex items-center justify-center"
              title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
            >
              {darkMode ? (
                <Sun className="w-5 h-5 text-amber-500" />
              ) : (
                <Moon className="w-5 h-5 text-slate-600" />
              )}
            </button>
            <button 
              onClick={() => setChatOpen(true)}
              className="relative p-2.5 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/50 dark:hover:bg-rose-900/50 text-rose-600 dark:text-rose-400 rounded-full transition-all duration-300 shadow-sm"
              title="Open GlamBot AI Assistant"
            >
              <Sparkles className="w-5 h-5 animate-pulse" />
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-rose-500 rounded-full border-2 border-white dark:border-slate-900" />
            </button>
            <button 
              onClick={() => { setActiveTab('owner'); }}
              className="hidden lg:inline-flex px-5 py-2.5 bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:hover:bg-slate-200 text-white dark:text-slate-900 rounded-full text-xs font-extrabold transition-all tracking-wider uppercase shadow-md shadow-slate-900/10 hover:shadow-lg hover:-translate-y-0.5"
            >
              List Your Salon
            </button>
          </div>
        </div>
      </nav>

      {/* Main Container */}
      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        
        {/* TAB 1: HOME PAGE */}
        {activeTab === 'home' && !selectedSalonId && (
          <div className="space-y-12">
            
            {/* Elegant Hero Section with integrated Search */}
            <section className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-rose-100 via-amber-50 to-white p-8 sm:p-12 border border-rose-200/50 shadow-xl shadow-rose-900/5">
              <div className="max-w-2xl">
                <span className="px-3 py-1 bg-rose-500/10 text-rose-600 text-xs font-black rounded-full uppercase tracking-widest mb-4 inline-block">
                  ✨ The Beauty Revolution in Muzaffarnagar
                </span>
                <h1 className="text-4xl sm:text-5xl font-black text-slate-900 leading-tight tracking-tight mb-4">
                  Premium Grooming, <br className="hidden sm:inline"/>Curated for Muzaffarnagar.
                </h1>
                <p className="text-slate-600 text-sm sm:text-base mb-8 leading-relaxed">
                  Discover elite bridal makeover artists, high-definition facials, and grooming lounges in New Mandi, Gandhi Colony, Civil Lines, and more. Backed by expert AI styling recommendations.
                </p>

                {/* Main Integrated Search Form */}
                <form onSubmit={handleSearch} className="bg-white p-2.5 rounded-2xl shadow-xl shadow-slate-900/5 border border-slate-100 flex flex-col md:flex-row gap-3">
                  <div className="flex-1 flex items-center gap-2 px-3 border-r-0 md:border-r border-slate-100">
                    <Search className="w-5 h-5 text-slate-400 shrink-0" />
                    <input 
                      type="text" 
                      placeholder="Search Haircut, Bridal Makeup, Spa, Facial..." 
                      className="w-full bg-transparent text-sm font-semibold outline-none text-slate-800 placeholder:text-slate-400 h-10"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>
                  <div className="flex items-center gap-2 px-3 shrink-0 h-10 border-r-0 md:border-r border-slate-100">
                    <MapPin className="w-5 h-5 text-rose-500 shrink-0" />
                    <select 
                      className="bg-transparent text-sm font-bold text-slate-700 outline-none cursor-pointer pr-4"
                      value={filterArea}
                      onChange={(e) => setFilterArea(e.target.value)}
                    >
                      <option value="">All Areas</option>
                      {areas.map(a => <option key={a} value={a}>{a}</option>)}
                    </select>
                  </div>
                  <button 
                    type="submit" 
                    className="bg-gradient-to-r from-rose-600 to-amber-600 hover:from-rose-500 hover:to-amber-500 text-white font-extrabold text-sm px-8 py-3 rounded-xl transition-all duration-300 shadow-md shadow-rose-600/15"
                  >
                    Find Salons
                  </button>
                </form>
              </div>

              {/* Decorative graphic element */}
              <div className="absolute right-12 bottom-1/2 translate-y-1/2 w-72 h-72 opacity-20 pointer-events-none hidden lg:block">
                <svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" className="w-full h-full text-rose-500">
                  <path fill="currentColor" d="M44.7,-76.4C58.8,-69.2,71.8,-59.1,79.6,-45.8C87.4,-32.5,90,-16.3,88.5,-0.9C87,14.5,81.4,29,73.1,41.4C64.8,53.8,53.7,64.1,40.8,71.4C27.9,78.7,14,83,0.3,82.5C-13.4,82,-26.8,76.7,-38.7,69.1C-50.6,61.4,-61,51.4,-69,39.6C-77,27.8,-82.7,14.3,-83.4,-0.4C-84.1,-15.1,-79.8,-31.1,-71.4,-44.1C-63,-57.1,-50.5,-67.2,-37,-74.8C-23.5,-82.4,-11.7,-87.5,1.9,-90.7C15.4,-93.9,30.7,-83.6,44.7,-76.4Z" transform="translate(100 100)" />
                </svg>
              </div>
            </section>

            {/* AI Trending Services Grid - Loaded live */}
            <section className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-xl shadow-slate-100">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-2">
                <div>
                  <span className="text-[10px] uppercase font-black tracking-widest text-rose-600 bg-rose-50 px-2 py-1 rounded">Live Analysis</span>
                  <h2 className="text-xl font-extrabold text-slate-900 mt-1">Muzaffarnagar Beauty Trends</h2>
                </div>
                <p className="text-xs font-semibold text-slate-500">Updated dynamically based on wedding seasons and local bookings</p>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {trends.map((t, idx) => (
                  <div key={t.id || idx} className="p-5 rounded-2xl bg-slate-50 border border-slate-100 hover:border-rose-200 transition-all group relative overflow-hidden">
                    <div className="flex items-center justify-between mb-3">
                      <span className="px-2.5 py-1 bg-emerald-50 text-emerald-700 text-xs font-extrabold rounded-lg flex items-center gap-1">
                        <Flame className="w-3.5 h-3.5 fill-current" /> {t.growth || '+40% this week'}
                      </span>
                      <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{t.area || 'New Mandi'}</span>
                    </div>
                    <h3 className="font-extrabold text-slate-900 text-base mb-2 group-hover:text-rose-600 transition-colors">{t.title}</h3>
                    <p className="text-slate-600 text-xs leading-relaxed">{t.description}</p>
                    <div className="absolute top-0 right-0 w-12 h-12 bg-rose-500/5 rounded-bl-3xl flex items-center justify-center text-rose-600 text-lg font-bold">
                      {idx + 1}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Browse Categories Slider */}
            <section>
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-black text-slate-950">Browse Beauty Categories</h2>
                  <p className="text-slate-500 text-xs">Instantly filter salons matching your grooming requirements</p>
                </div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
                {categories.map((cat, idx) => {
                  const iconsMap: Record<string, string> = {
                    'Haircut': '✂️',
                    'Hair Styling': '💇',
                    'Bridal Makeup': '💄',
                    'Facial': '🧖‍♀️',
                    'Spa': '🌿',
                    'Manicure': '💅',
                    'Pedicure': '🦶',
                    'Grooming': '💈'
                  };
                  return (
                    <button
                      key={cat}
                      onClick={() => {
                        setFilterCategory(cat);
                        handleSearch();
                      }}
                      className="bg-white p-4 rounded-2xl border border-slate-200 hover:border-rose-300 hover:shadow-md transition-all flex flex-col items-center justify-center text-center gap-2 group cursor-pointer"
                    >
                      <span className="text-2xl group-hover:scale-110 transition-transform duration-300">{iconsMap[cat] || '✨'}</span>
                      <p className="text-xs font-extrabold text-slate-900 group-hover:text-rose-600 transition-colors">{cat}</p>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Recommended Salons & Interactive AI Callout Box */}
            <section className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              
              {/* Featured Salons Grid (2/3 columns) */}
              <div className="lg:col-span-2 space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl font-black text-slate-950">Top Curated Salons</h2>
                    <p className="text-slate-500 text-xs">Handpicked premium partners with verified reviews</p>
                  </div>
                  <button 
                    onClick={() => { setActiveTab('explore'); setSelectedSalonId(null); }}
                    className="text-xs font-bold text-rose-600 hover:text-rose-700 tracking-wider uppercase flex items-center gap-1"
                  >
                    View All <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {salons.slice(0, 4).map((salon) => (
                    <div 
                      key={salon.id}
                      onClick={() => setSelectedSalonId(salon.id)}
                      className="bg-white rounded-3xl overflow-hidden border border-slate-200 hover:border-rose-300 hover:shadow-xl transition-all duration-300 cursor-pointer group flex flex-col h-full"
                    >
                      <div className="relative aspect-video bg-slate-100 overflow-hidden shrink-0">
                        <img 
                          src={salon.image} 
                          alt={salon.name} 
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm px-2.5 py-1 rounded-xl text-xs font-extrabold text-slate-900 flex items-center gap-1 shadow-sm border border-slate-100">
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400 shrink-0" /> {salon.rating}
                        </div>
                        {salon.isFeatured && (
                          <div className="absolute top-3 left-3 bg-gradient-to-r from-rose-500 to-amber-500 text-white text-[10px] font-black px-2.5 py-1 rounded-lg uppercase tracking-wider shadow-sm">
                            Featured
                          </div>
                        )}
                        <div className="absolute bottom-3 left-3 bg-slate-950/60 backdrop-blur-sm text-white text-xs font-semibold px-2.5 py-1 rounded-lg">
                          {salon.workingHours}
                        </div>
                      </div>

                      <div className="p-5 flex flex-col flex-grow justify-between">
                        <div>
                          <h3 className="font-extrabold text-lg text-slate-900 group-hover:text-rose-600 transition-colors mb-1">{salon.name}</h3>
                          <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium mb-3">
                            <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                            <span>{salon.area} • {salon.address.split(',')[1] || salon.address}</span>
                          </div>
                          <p className="text-slate-600 text-xs line-clamp-2 leading-relaxed mb-4">{salon.description}</p>
                        </div>

                        <div>
                          <div className="flex flex-wrap gap-1 mb-4">
                            {salon.services.slice(0, 3).map(s => (
                              <span key={s.id} className="px-2 py-0.5 bg-slate-100 text-slate-700 rounded text-[10px] font-bold">
                                {s.name}
                              </span>
                            ))}
                            {salon.services.length > 3 && (
                              <span className="px-2 py-0.5 bg-rose-50 text-rose-600 rounded text-[10px] font-bold">
                                +{salon.services.length - 3} more
                              </span>
                            )}
                          </div>

                          <div className="border-t border-slate-100 pt-4 flex items-center justify-between">
                            <div>
                              <p className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wide">Starting from</p>
                              <p className="text-base font-black text-rose-600">₹{Math.min(...salon.services.map(s => s.price))}</p>
                            </div>
                            <span className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-all">
                              Book Now
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Sidebar AI Assistant Callout Panel */}
              <div className="space-y-6">
                <div className="bg-slate-900 rounded-3xl p-6 text-white shadow-2xl relative overflow-hidden flex flex-col justify-between h-[450px]">
                  <div className="absolute top-0 right-0 w-40 h-40 bg-rose-500/10 rounded-full blur-3xl -mr-16 -mt-16" />
                  
                  <div>
                    <div className="flex items-center gap-2 mb-4">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-rose-500 to-amber-400 flex items-center justify-center text-xs font-black animate-pulse">
                        AI
                      </div>
                      <div>
                        <h3 className="font-extrabold text-sm text-white">GlamBot AI Stylist</h3>
                        <p className="text-[10px] text-emerald-400 font-bold">● Active Beauty Consultant</p>
                      </div>
                    </div>

                    <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10 space-y-3">
                      <p className="text-xs leading-relaxed text-slate-200">
                        "Welcome to Muzaffarnagar's smart marketplace! I am analyzed on local styles and wedding seasons. I can suggest customized makeup, spa, and haircut services in seconds."
                      </p>
                      <div className="border-t border-white/5 pt-3">
                        <span className="text-[9px] text-slate-400 uppercase font-black tracking-widest">Ask me things like:</span>
                        <ul className="text-[11px] text-slate-200 list-disc pl-4 space-y-1 mt-1 font-medium">
                          <li>"Suggest best bridal packages in New Mandi"</li>
                          <li>"I have frizzy hair, what is a good fix?"</li>
                          <li>"Budget friendly pedicure options"</li>
                        </ul>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2 mt-4 z-10">
                    <button 
                      onClick={() => { setActiveTab('ai-advisor'); }}
                      className="w-full py-3 bg-gradient-to-r from-rose-500 to-amber-500 hover:from-rose-400 hover:to-amber-400 text-white rounded-xl text-xs font-extrabold transition-all duration-300 shadow-md shadow-rose-600/20"
                    >
                      Get Personalized Match
                    </button>
                    <button 
                      onClick={() => setChatOpen(true)}
                      className="w-full py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-xs font-bold text-white transition-all"
                    >
                      Start Free AI Chat
                    </button>
                  </div>
                </div>

                {/* Local Stats snapshot */}
                <div className="bg-white rounded-3xl p-6 border border-slate-200 space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest">Local Snapshot</h4>
                    <span className="text-[9px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-extrabold">Live</span>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 text-center">
                      <p className="text-[9px] text-slate-400 font-extrabold uppercase">Total Bookings</p>
                      <p className="text-xl font-black text-slate-900">482</p>
                      <span className="text-[9px] text-emerald-600 font-extrabold">↑ 14% this month</span>
                    </div>
                    <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 text-center">
                      <p className="text-[9px] text-slate-400 font-extrabold uppercase">Top Category</p>
                      <p className="text-xl font-black text-rose-600">Bridal</p>
                      <span className="text-[9px] text-slate-500 font-bold">Peak Season</span>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </div>
        )}

        {/* TAB 2: EXPLORE SALONS PAGE */}
        {activeTab === 'explore' && !selectedSalonId && (
          <div className="space-y-8">
            <div className="bg-white rounded-3xl p-6 border border-slate-200/60 shadow-sm">
              <h1 className="text-2xl font-black text-slate-950 mb-2">Explore Salons in Muzaffarnagar</h1>
              <p className="text-slate-500 text-xs mb-6">Filter by location, category, budget, and search queries for the perfect match.</p>

              {/* Advanced Search & Filtering Controls */}
              <form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="flex items-center gap-2 px-3 bg-slate-50 rounded-xl border border-slate-100">
                  <Search className="w-4 h-4 text-slate-400 shrink-0" />
                  <input 
                    type="text" 
                    placeholder="Search Salon name or services..." 
                    className="w-full bg-transparent text-xs font-semibold py-3 outline-none text-slate-800"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>

                <div className="flex items-center gap-2 px-3 bg-slate-50 rounded-xl border border-slate-100">
                  <MapPin className="w-4 h-4 text-rose-500 shrink-0" />
                  <select 
                    className="w-full bg-transparent text-xs font-bold text-slate-700 py-3 outline-none cursor-pointer"
                    value={filterArea}
                    onChange={(e) => setFilterArea(e.target.value)}
                  >
                    <option value="">All Areas</option>
                    {areas.map(a => <option key={a} value={a}>{a}</option>)}
                  </select>
                </div>

                <div className="flex items-center gap-2 px-3 bg-slate-50 rounded-xl border border-slate-100">
                  <Scissors className="w-4 h-4 text-rose-500 shrink-0" />
                  <select 
                    className="w-full bg-transparent text-xs font-bold text-slate-700 py-3 outline-none cursor-pointer"
                    value={filterCategory}
                    onChange={(e) => setFilterCategory(e.target.value)}
                  >
                    <option value="">All Categories</option>
                    {categories.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>

                <div className="flex items-center gap-3">
                  <button 
                    type="submit"
                    className="flex-1 py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-all"
                  >
                    Filter List
                  </button>
                  <button 
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setFilterArea('');
                      setFilterCategory('');
                      setFilterPrice(16000);
                      fetchData();
                    }}
                    className="p-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition-all"
                    title="Reset Filters"
                  >
                    <RefreshCw className="w-4 h-4" />
                  </button>
                </div>
              </form>

              {/* Price Range Slider */}
              <div className="mt-4 pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-start sm:items-center gap-4">
                <span className="text-xs font-extrabold text-slate-400 uppercase tracking-widest shrink-0">Filter by Max Price:</span>
                <div className="flex-grow flex items-center gap-3 w-full">
                  <input 
                    type="range" 
                    min="100" 
                    max="15000" 
                    step="100"
                    className="w-full accent-rose-600 cursor-pointer"
                    value={filterPrice}
                    onChange={(e) => setFilterPrice(Number(e.target.value))}
                  />
                  <span className="text-xs font-bold bg-rose-50 text-rose-600 px-2.5 py-1 rounded shrink-0">
                    {filterPrice >= 15000 ? 'Any budget' : `Under ₹${filterPrice}`}
                  </span>
                </div>
              </div>
            </div>

            {/* Salons list rendering */}
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[1, 2, 3].map(i => (
                  <div key={i} className="bg-white rounded-3xl h-96 border border-slate-200 animate-pulse" />
                ))}
              </div>
            ) : salons.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-3xl border border-slate-200 space-y-4">
                <div className="w-16 h-16 bg-rose-50 text-rose-600 rounded-full flex items-center justify-center mx-auto">
                  <AlertCircle className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">No Salons Match Your Filters</h3>
                  <p className="text-slate-500 text-xs">Try resetting filters or changing area parameters to explore nearby options.</p>
                </div>
                <button 
                  onClick={() => {
                    setSearchQuery('');
                    setFilterArea('');
                    setFilterCategory('');
                    setFilterPrice(16000);
                    fetchData();
                  }}
                  className="px-6 py-2.5 bg-slate-900 text-white rounded-xl text-xs font-bold"
                >
                  Clear All Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* Left Column: Salon Cards List */}
                <div className="lg:col-span-7 space-y-6 lg:max-h-[750px] lg:overflow-y-auto pr-2 custom-scrollbar">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {salons.map((salon) => (
                      <div 
                        key={salon.id}
                        onClick={() => setSelectedSalonId(salon.id)}
                        className="bg-white dark:bg-slate-900 rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 hover:border-rose-300 dark:hover:border-rose-700 hover:shadow-2xl hover:scale-[1.02] transform transition-all duration-300 cursor-pointer group flex flex-col h-full"
                      >
                        <div className="relative aspect-video bg-slate-100 dark:bg-slate-800 overflow-hidden shrink-0">
                          <img src={salon.image} alt={salon.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                          <div className="absolute top-3 right-3 bg-white/90 dark:bg-slate-900/90 backdrop-blur-sm px-2.5 py-1 rounded-xl text-xs font-extrabold text-slate-900 dark:text-slate-100 flex items-center gap-1 shadow-sm">
                            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400 shrink-0" /> {salon.rating}
                          </div>
                          <div className="absolute bottom-3 left-3 bg-slate-950/60 backdrop-blur-sm text-white text-[11px] font-bold px-2.5 py-1 rounded-lg">
                            {salon.workingHours}
                          </div>
                        </div>

                        <div className="p-5 flex flex-col flex-grow justify-between bg-white dark:bg-slate-900">
                          <div>
                            <h3 className="font-extrabold text-lg text-slate-900 dark:text-slate-100 group-hover:text-rose-600 transition-colors mb-1">{salon.name}</h3>
                            <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 font-medium mb-3">
                              <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                              <span>{salon.area} • {salon.address.split(',')[1] || salon.address}</span>
                            </div>
                            <p className="text-slate-600 dark:text-slate-300 text-xs line-clamp-2 leading-relaxed mb-4">{salon.description}</p>
                          </div>

                          <div>
                            <div className="flex flex-wrap gap-1 mb-4">
                              {salon.services.slice(0, 3).map(s => (
                                <span key={s.id} className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded text-[10px] font-bold">
                                  {s.name}
                                </span>
                              ))}
                              {salon.services.length > 3 && (
                                <span className="px-2 py-0.5 bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 rounded text-[10px] font-bold">
                                  +{salon.services.length - 3} more
                                </span>
                              )}
                            </div>

                            <div className="border-t border-slate-100 dark:border-slate-800 pt-4 flex items-center justify-between">
                              <div>
                                <p className="text-[10px] text-slate-400 dark:text-slate-500 font-extrabold uppercase tracking-wide">Price range</p>
                                <p className="text-base font-black text-rose-600 dark:text-rose-400">{salon.priceRange} ({salon.services.length} services)</p>
                              </div>
                              <span className="px-4 py-2 bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white rounded-xl text-xs font-bold transition-all">
                                Details & Book
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Right Column: Sticky Map Container */}
                <div className="lg:col-span-5 w-full h-[450px] lg:h-[750px] lg:sticky lg:top-6 z-20">
                  <SalonMap 
                    salons={salons}
                    selectedSalonId={selectedSalonId}
                    onSelectSalon={(id) => setSelectedSalonId(id)}
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: AI RECOMMENDATION SYSTEM */}
        {activeTab === 'ai-advisor' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Form Left Side */}
            <div className="lg:col-span-5 bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
              <div>
                <span className="px-2.5 py-1 bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 text-[10px] font-black rounded uppercase tracking-widest">
                  AI Consultation Engine
                </span>
                <h1 className="text-2xl font-black text-slate-900 dark:text-white mt-2">Get Personalized Matches</h1>
                <p className="text-slate-500 dark:text-slate-400 text-xs mt-1">Our AI analyzes skin, hair, and specific events to suggest exact services in Muzaffarnagar.</p>
              </div>

              <form onSubmit={handleGetRecommendation} className="space-y-4">
                <div>
                  <label className="block text-[11px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1.5">Occasion / Event</label>
                  <select 
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 text-slate-800 dark:text-slate-100 rounded-xl px-4 py-3 text-xs font-semibold outline-none focus:border-rose-300 transition-colors"
                    value={recRequest.occasion}
                    onChange={(e) => setRecRequest(prev => ({ ...prev, occasion: e.target.value }))}
                  >
                    <option value="Bridal Reception" className="bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100">Bridal Makeup / Reception</option>
                    <option value="Sangeet / Mehendi Party" className="bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100">Sangeet / Mehendi Ceremony</option>
                    <option value="Festival Glow (Diwali / Eid)" className="bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100">Festival Makeover (Diwali / Eid)</option>
                    <option value="Weekend Spa Relaxation" className="bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100">Weekend Stress Relief Spa</option>
                    <option value="Casual Grooming & Haircut" className="bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100">Casual Haircut & Grooming</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1.5">Budget Limit (₹)</label>
                  <div className="flex items-center gap-3 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl px-4 py-2 transition-colors">
                    <input 
                      type="range" 
                      min="200" 
                      max="16000" 
                      step="200"
                      className="w-full accent-rose-600 cursor-pointer"
                      value={recRequest.budget}
                      onChange={(e) => setRecRequest(prev => ({ ...prev, budget: Number(e.target.value) }))}
                    />
                    <span className="text-xs font-black bg-rose-100 text-rose-700 px-2.5 py-1 rounded shrink-0">
                      ₹{recRequest.budget}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1.5">Hair Texture / Type</label>
                    <select 
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 text-slate-800 dark:text-slate-100 rounded-xl px-4 py-3 text-xs font-semibold outline-none focus:border-rose-300 transition-colors"
                      value={recRequest.hairType || 'Normal'}
                      onChange={(e) => setRecRequest(prev => ({ ...prev, hairType: e.target.value }))}
                    >
                      <option value="Normal" className="bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100">Normal</option>
                      <option value="Dry / Damaged" className="bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100">Dry & Damaged</option>
                      <option value="Frizzy / Wavy" className="bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100">Frizzy or Wavy</option>
                      <option value="Thin / Fine" className="bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100">Thin or Fine</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1.5">Skin Type</label>
                    <select 
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 text-slate-800 dark:text-slate-100 rounded-xl px-4 py-3 text-xs font-semibold outline-none focus:border-rose-300 transition-colors"
                      value={recRequest.skinType || 'Normal'}
                      onChange={(e) => setRecRequest(prev => ({ ...prev, skinType: e.target.value }))}
                    >
                      <option value="Normal" className="bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100">Normal</option>
                      <option value="Sensitive" className="bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100">Sensitive</option>
                      <option value="Oily / Acne Prone" className="bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100">Oily or Acne Prone</option>
                      <option value="Dry / Dehydrated" className="bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100">Dry & Dull</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1.5">Specific Needs or Preferences</label>
                  <textarea 
                    rows={3}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 text-slate-800 dark:text-slate-100 rounded-xl px-4 py-3 text-xs font-semibold outline-none focus:border-rose-300 resize-none placeholder-slate-400 dark:placeholder-slate-500 transition-colors"
                    placeholder="Specify like organic products, razor beard trims, specific timing or budget rules..."
                    value={recRequest.preferences}
                    onChange={(e) => setRecRequest(prev => ({ ...prev, preferences: e.target.value }))}
                  />
                </div>

                <button 
                  type="submit"
                  disabled={recLoading}
                  className="w-full py-3.5 bg-slate-900 hover:bg-slate-800 disabled:bg-slate-500 dark:bg-slate-100 dark:hover:bg-slate-200 dark:text-slate-900 text-white rounded-xl text-xs font-extrabold tracking-widest uppercase transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md"
                >
                  {recLoading ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      AI Analysis in progress...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 text-rose-500 dark:text-rose-600 animate-pulse" />
                      Get AI Recommendation
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* Recommendation Output right side */}
            <div className="lg:col-span-7 space-y-6">
              {!recResult && !recLoading && (
                <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 border border-slate-200/60 dark:border-slate-800 text-center space-y-4 h-full flex flex-col items-center justify-center min-h-[400px]">
                  <div className="w-16 h-16 bg-rose-50 dark:bg-rose-950/40 text-rose-500 dark:text-rose-400 rounded-full flex items-center justify-center">
                    <Sparkles className="w-8 h-8" />
                  </div>
                  <div>
                    <h3 className="text-lg font-extrabold text-slate-900 dark:text-slate-100">Your custom matches will appear here</h3>
                    <p className="text-slate-500 dark:text-slate-400 text-xs max-w-sm mx-auto mt-1">Configure your beauty criteria on the left and start our AI matcher. Powered by Google Gemini.</p>
                  </div>
                </div>
              )}

              {recLoading && (
                <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 border border-slate-200/60 dark:border-slate-800 text-center space-y-4 h-full flex flex-col items-center justify-center min-h-[400px] animate-pulse">
                  <div className="w-12 h-12 bg-rose-100 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 rounded-full flex items-center justify-center animate-spin">
                    <RefreshCw className="w-6 h-6" />
                  </div>
                  <h3 className="text-base font-extrabold text-slate-700 dark:text-slate-300">Analysing catalogs from New Mandi, Civil Lines & Gandhi Colony...</h3>
                  <p className="text-slate-400 dark:text-slate-500 text-xs">Matching salon packages with your skin/hair profiles...</p>
                </div>
              )}

              {recResult && (
                <div className="space-y-6">
                  {/* Explanation card */}
                  <div className="bg-gradient-to-tr from-rose-900 to-slate-900 text-white p-6 rounded-3xl shadow-xl space-y-3 border border-rose-850">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-5 h-5 text-amber-400" />
                      <h2 className="text-sm font-extrabold uppercase tracking-widest text-amber-400">AI Consultation Analysis</h2>
                    </div>
                    <p className="text-xs sm:text-sm leading-relaxed text-slate-200 font-medium">
                      {renderFormattedText(recResult.explanation)}
                    </p>
                  </div>

                  {/* Recommended salons cards */}
                  <h3 className="text-base font-black text-slate-900 dark:text-slate-100">Recommended Salons Based On Analysis:</h3>
                  
                  <div className="space-y-4">
                    {recResult.suggestedSalons?.map((rec, idx) => {
                      const sObj = salons.find(s => s.id === rec.salonId);
                      if (!sObj) return null;
                      return (
                        <div 
                          key={rec.salonId || idx}
                          className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-rose-300 dark:hover:border-rose-700 transition-all flex flex-col sm:flex-row gap-5 shadow-sm"
                        >
                          <img 
                            src={sObj.image} 
                            alt={sObj.name} 
                            className="w-full sm:w-36 h-28 object-cover rounded-xl shrink-0 bg-slate-100 dark:bg-slate-800"
                          />
                          <div className="flex-grow flex flex-col justify-between">
                            <div>
                              <div className="flex items-center justify-between mb-1">
                                <h4 className="font-extrabold text-base text-slate-950 dark:text-slate-50 hover:text-rose-600 dark:hover:text-rose-400 cursor-pointer" onClick={() => setSelectedSalonId(sObj.id)}>{sObj.name}</h4>
                                <span className="bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 text-[10px] font-black px-2 py-0.5 rounded uppercase">Match #{idx + 1}</span>
                              </div>
                              <p className="text-xs text-rose-600 dark:text-rose-400 font-bold mb-2">{sObj.area} • {rec.whyFits}</p>
                              
                              <div className="flex flex-wrap gap-1.5 mt-2">
                                {rec.suggestedServices?.map((ser, sIdx) => (
                                  <span key={sIdx} className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded text-[10px] font-extrabold">
                                    ✓ {ser}
                                  </span>
                                ))}
                              </div>
                            </div>

                            <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                              <span className="text-xs text-slate-400 dark:text-slate-500 font-semibold">{sObj.workingHours}</span>
                              <button 
                                onClick={() => setSelectedSalonId(sObj.id)}
                                className="px-4 py-1.5 bg-slate-950 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white rounded-xl text-xs font-bold transition-all cursor-pointer"
                              >
                                View Salon Details
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 4: MY BOOKINGS (CUSTOMER DASHBOARD) */}
        {activeTab === 'customer' && (
          <div className="space-y-8">
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/70 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-black text-slate-950">Customer Appointment Panel</h1>
                <p className="text-slate-500 text-xs">Verify your upcoming appointments, track salon statuses, and submit your verified ratings.</p>
              </div>
              <div className="flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-100">
                <span className="text-xs text-slate-400 font-extrabold uppercase">Login Email:</span>
                <input 
                  type="email" 
                  className="bg-transparent text-xs font-bold text-slate-700 outline-none w-48"
                  value={bookingForm.customerEmail}
                  onChange={(e) => {
                    setBookingForm(prev => ({ ...prev, customerEmail: e.target.value }));
                    refreshUserBookings(e.target.value);
                  }}
                  placeholder="taniyagarg1007@gmail.com"
                />
              </div>
            </div>

            {/* List of customer bookings */}
            {bookings.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-3xl border border-slate-200/60 space-y-4">
                <div className="w-16 h-16 bg-slate-50 text-slate-400 rounded-full flex items-center justify-center mx-auto">
                  <Calendar className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">No active appointments listed</h3>
                  <p className="text-slate-500 text-xs max-w-xs mx-auto">Appointments booked using '{bookingForm.customerEmail}' will render in real time.</p>
                </div>
                <button 
                  onClick={() => setActiveTab('explore')}
                  className="px-6 py-2.5 bg-slate-900 text-white rounded-xl text-xs font-bold"
                >
                  Browse Beauty Salons
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {bookings.map((b) => (
                  <div key={b.id} className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm flex flex-col justify-between">
                    <div className="p-6 space-y-4">
                      
                      {/* Top status */}
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] text-slate-400 font-extrabold uppercase">BOOKING ID: {b.id}</span>
                        <span className={`px-2.5 py-1 text-[10px] font-black rounded uppercase ${
                          b.status === 'Confirmed' ? 'bg-emerald-50 text-emerald-700' :
                          b.status === 'Completed' ? 'bg-indigo-50 text-indigo-700' :
                          b.status === 'Cancelled' ? 'bg-rose-50 text-rose-700' :
                          'bg-amber-50 text-amber-700'
                        }`}>
                          {b.status}
                        </span>
                      </div>

                      {/* Salon brief info */}
                      <div className="flex gap-4">
                        <img src={b.salonImage} alt={b.salonName} className="w-16 h-16 object-cover rounded-xl bg-slate-100 shrink-0" />
                        <div>
                          <h3 className="font-extrabold text-base text-slate-950">{b.salonName}</h3>
                          <p className="text-[11px] text-slate-500 line-clamp-1">{b.salonAddress}</p>
                          <div className="flex items-center gap-3 text-xs font-bold text-rose-600 mt-1">
                            <span>Date: {b.date}</span>
                            <span>•</span>
                            <span>Time: {b.time}</span>
                          </div>
                        </div>
                      </div>

                      {/* Services listed */}
                      <div className="border-t border-b border-slate-100 py-3 space-y-1.5">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Booked Services</p>
                        {b.selectedServices?.map(s => (
                          <div key={s.id} className="flex justify-between items-center text-xs">
                            <span className="font-semibold text-slate-700">{s.name} ({s.duration})</span>
                            <span className="font-black text-slate-900">₹{s.price}</span>
                          </div>
                        ))}
                      </div>

                      {b.notes && (
                        <p className="text-xs text-slate-500 italic bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                          " {b.notes} "
                        </p>
                      )}
                    </div>

                    {/* Footer - action to cancel or write a review */}
                    <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
                      <p className="text-sm font-black text-slate-900">Total Amount: <span className="text-rose-600 font-extrabold">₹{b.totalAmount}</span></p>
                      
                      <div className="flex items-center gap-2">
                        <button 
                          onClick={() => setPrintingBooking(b)}
                          className="flex items-center gap-1.5 px-3 py-2 bg-white hover:bg-slate-100 text-slate-700 hover:text-slate-900 border border-slate-200 rounded-xl text-xs font-bold transition-all"
                          title="Print Receipt"
                        >
                          <Printer className="w-3.5 h-3.5 shrink-0 text-slate-500" />
                          <span>Receipt</span>
                        </button>

                        {b.status === 'Pending' && (
                          <button 
                            onClick={() => handleUpdateBookingStatus(b.id, 'Cancelled')}
                            className="px-4 py-2 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl text-xs font-bold transition-all"
                          >
                            Cancel Booking
                          </button>
                        )}

                        {b.status === 'Completed' && (
                          <button 
                            onClick={() => {
                              setSelectedSalonId(b.salonId);
                              setActiveTab('explore');
                            }}
                            className="px-4 py-2 bg-gradient-to-r from-rose-500 to-amber-500 text-white rounded-xl text-xs font-bold"
                          >
                            Write Verified Review
                          </button>
                        )}

                        {b.status === 'Confirmed' && (
                          <span className="text-xs font-bold text-slate-500 flex items-center gap-1">
                            <Check className="w-4 h-4 text-emerald-500" /> Confirmed
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 5: SALON OWNER DASHBOARD */}
        {activeTab === 'owner' && (
          <div className="space-y-8">
            
            {/* Salon Login Snapshot */}
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/70 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-black text-slate-950">Salon Owner Administration</h1>
                <p className="text-slate-500 text-xs">Manage your beauty listings, service packages, pricing catalog, and customer booking logs.</p>
              </div>
              
              <div className="flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-100">
                <span className="text-xs text-slate-400 font-extrabold uppercase">Owner Email:</span>
                <select 
                  className="bg-transparent text-xs font-bold text-slate-700 outline-none cursor-pointer pr-4"
                  value={ownerEmail}
                  onChange={(e) => setOwnerEmail(e.target.value)}
                >
                  <option value="priya@glamourglow.com">Priya Sharma (Glamour & Glow)</option>
                  <option value="amit@royalgrooming.com">Amit Verma (Royal Grooming Lounge)</option>
                  <option value="zara@zarabeauty.com">Zara Khan (Zara Beauty Parlour)</option>
                  <option value="rahul@classiccut.com">Rahul Sen (Classic Cut Hair Studio)</option>
                  <option value="manisha@auraspa.com">Manisha Goel (Aura Wellness Spa)</option>
                </select>
              </div>
            </div>

            {/* Check if owner has a listed salon */}
            {!activeOwnerSalon ? (
              <div className="text-center py-16 bg-white rounded-3xl border border-slate-200 space-y-4">
                <div className="w-16 h-16 bg-amber-50 text-amber-500 rounded-full flex items-center justify-center mx-auto">
                  <AlertCircle className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">No Salon Linked with this Email</h3>
                  <p className="text-slate-500 text-xs">Register your beauty salon below to start accepting bookings instantly.</p>
                </div>
                {/* Form to list brand new salon */}
                <button 
                  onClick={() => {
                    const sample: Salon = {
                      id: `salon-${Date.now()}`,
                      name: 'Muzaffarnagar Elite Studio',
                      ownerName: 'Your Name',
                      ownerEmail: ownerEmail,
                      area: 'Civil Lines',
                      address: '12, Court Road, Civil Lines, Muzaffarnagar, UP',
                      rating: 5,
                      reviewsCount: 0,
                      reviews: [],
                      image: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&q=80&w=400',
                      gallery: [],
                      services: [
                        { id: 's-initial-1', name: 'Signature Haircut', category: 'Haircut', price: 400, duration: '30 mins', description: 'Exclusive modern cut.' }
                      ],
                      priceRange: '₹₹',
                      workingHours: '10:00 AM - 08:00 PM',
                      description: 'Elite beauty lounge offering premier services.',
                      phone: '+91 99999 00000'
                    };
                    fetch('/api/salons', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify(sample)
                    }).then(() => {
                      showToast('Muzaffarnagar Elite Studio listed successfully!', 'success');
                      fetchData();
                    });
                  }}
                  className="px-6 py-2.5 bg-slate-900 text-white rounded-xl text-xs font-bold"
                >
                  Create Fast Salon Profile
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                
                {/* Profile Edit & Services Management (Left side) */}
                <div className="lg:col-span-7 space-y-6">
                  
                  {/* Edit profile */}
                  <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
                    <div className="flex justify-between items-center pb-3 border-b border-slate-100">
                      <h2 className="font-extrabold text-base text-slate-900">Manage Salon Profile</h2>
                      <span className="text-[10px] bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded font-extrabold uppercase">Active Listing</span>
                    </div>

                    {editingSalon ? (
                      <form onSubmit={handleUpdateSalonProfile} className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Salon Name</label>
                            <input 
                              type="text" 
                              className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-xs font-semibold outline-none"
                              value={editingSalon.name}
                              onChange={(e) => setEditingSalon(prev => prev ? ({ ...prev, name: e.target.value }) : null)}
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Area Location</label>
                            <select 
                              className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-xs font-semibold outline-none text-slate-700"
                              value={editingSalon.area}
                              onChange={(e) => setEditingSalon(prev => prev ? ({ ...prev, area: e.target.value }) : null)}
                            >
                              {areas.map(a => <option key={a} value={a}>{a}</option>)}
                            </select>
                          </div>
                        </div>

                        <div>
                          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Complete Address</label>
                          <input 
                            type="text" 
                            className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-xs font-semibold outline-none"
                            value={editingSalon.address}
                            onChange={(e) => setEditingSalon(prev => prev ? ({ ...prev, address: e.target.value }) : null)}
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Working Hours</label>
                            <input 
                              type="text" 
                              className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-xs font-semibold outline-none"
                              value={editingSalon.workingHours}
                              onChange={(e) => setEditingSalon(prev => prev ? ({ ...prev, workingHours: e.target.value }) : null)}
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Phone Number</label>
                            <input 
                              type="text" 
                              className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-xs font-semibold outline-none"
                              value={editingSalon.phone}
                              onChange={(e) => setEditingSalon(prev => prev ? ({ ...prev, phone: e.target.value }) : null)}
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Short Description</label>
                          <textarea 
                            rows={3}
                            className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-xs font-semibold outline-none resize-none"
                            value={editingSalon.description}
                            onChange={(e) => setEditingSalon(prev => prev ? ({ ...prev, description: e.target.value }) : null)}
                          />
                        </div>

                        <div className="flex gap-2 justify-end">
                          <button 
                            type="button" 
                            onClick={() => setEditingSalon(null)}
                            className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold"
                          >
                            Cancel
                          </button>
                          <button 
                            type="submit" 
                            className="px-5 py-2 bg-slate-900 text-white rounded-xl text-xs font-extrabold"
                          >
                            Save Changes
                          </button>
                        </div>
                      </form>
                    ) : (
                      <div className="space-y-3">
                        <div className="flex justify-between items-start">
                          <div>
                            <h3 className="text-lg font-black text-slate-900">{activeOwnerSalon.name}</h3>
                            <p className="text-xs text-rose-600 font-bold">{activeOwnerSalon.area} • {activeOwnerSalon.address}</p>
                          </div>
                          <button 
                            onClick={() => setEditingSalon({ ...activeOwnerSalon })}
                            className="p-2 bg-slate-50 hover:bg-slate-100 rounded-xl border border-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1.5"
                          >
                            <Edit className="w-3.5 h-3.5" /> Edit Profile
                          </button>
                        </div>
                        <p className="text-slate-600 text-xs leading-relaxed">{activeOwnerSalon.description}</p>
                        <div className="grid grid-cols-2 gap-4 text-xs font-bold text-slate-500 pt-2 border-t border-slate-100">
                          <div className="flex items-center gap-1.5">
                            <Clock className="w-4 h-4 text-rose-500" />
                            <span>{activeOwnerSalon.workingHours}</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <Phone className="w-4 h-4 text-rose-500" />
                            <span>{activeOwnerSalon.phone}</span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Services listing catalog */}
                  <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
                    <h2 className="font-extrabold text-base text-slate-900 pb-3 border-b border-slate-100">Manage Beauty Services Catalog</h2>
                    
                    {/* Catalog list */}
                    <div className="space-y-3">
                      {activeOwnerSalon.services.map(s => (
                        <div key={s.id} className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between gap-4">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-extrabold text-xs text-slate-900">{s.name}</span>
                              <span className="px-2 py-0.5 bg-rose-50 text-rose-600 text-[9px] font-bold rounded">{s.category}</span>
                            </div>
                            <p className="text-[11px] text-slate-500 mt-0.5">{s.description || 'Professional beauty grooming session.'}</p>
                            <span className="text-[10px] text-slate-400 font-semibold">{s.duration} duration</span>
                          </div>
                          
                          <div className="flex items-center gap-4 shrink-0">
                            <span className="font-black text-rose-600 text-sm">₹{s.price}</span>
                            <button 
                              onClick={() => handleDeleteService(s.id)}
                              className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg transition-all"
                              title="Delete Service"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Form to add a service */}
                    <form onSubmit={handleAddService} className="border-t border-slate-100 pt-4 space-y-4">
                      <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Add New Beauty Service</p>
                      
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Service Title</label>
                          <input 
                            type="text" 
                            placeholder="e.g. 24K Gold Glowing Facial"
                            className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-xs font-semibold outline-none"
                            value={newService.name}
                            onChange={(e) => setNewService(prev => ({ ...prev, name: e.target.value }))}
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Category</label>
                          <select 
                            className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-xs font-semibold outline-none text-slate-700"
                            value={newService.category}
                            onChange={(e) => setNewService(prev => ({ ...prev, category: e.target.value as any }))}
                          >
                            {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Pricing (INR)</label>
                          <input 
                            type="number" 
                            placeholder="₹"
                            className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-xs font-semibold outline-none"
                            value={newService.price || ''}
                            onChange={(e) => setNewService(prev => ({ ...prev, price: Number(e.target.value) }))}
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Duration</label>
                          <input 
                            type="text" 
                            placeholder="e.g. 45 mins"
                            className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-xs font-semibold outline-none"
                            value={newService.duration}
                            onChange={(e) => setNewService(prev => ({ ...prev, duration: e.target.value }))}
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Brief Description</label>
                        <input 
                          type="text" 
                          placeholder="What is included in this service?"
                          className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-xs font-semibold outline-none"
                          value={newService.description}
                          onChange={(e) => setNewService(prev => ({ ...prev, description: e.target.value }))}
                        />
                      </div>

                      <button 
                        type="submit"
                        className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-extrabold tracking-widest uppercase transition-all"
                      >
                        List Service in Catalog
                      </button>
                    </form>
                  </div>
                </div>

                {/* Bookings log requests (Right side) */}
                <div className="lg:col-span-5 space-y-6">
                  
                  {/* Analytic Snapshot */}
                  <div className="bg-gradient-to-tr from-slate-900 via-rose-950 to-amber-950 text-white p-6 rounded-3xl shadow-xl space-y-4">
                    <h3 className="text-xs font-extrabold uppercase tracking-widest text-amber-400">Salon Revenue & Trend Overview</h3>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-[10px] text-slate-400 font-extrabold uppercase">Total Revenue</p>
                        <p className="text-2xl font-black text-white">₹18,450</p>
                        <span className="text-[9px] text-emerald-400 font-bold">↑ 22% vs last month</span>
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-400 font-extrabold uppercase">Active Customers</p>
                        <p className="text-2xl font-black text-white">34</p>
                        <span className="text-[9px] text-emerald-400 font-bold">↑ 8% this week</span>
                      </div>
                    </div>

                    {/* Simple Custom SVG chart bar representation */}
                    <div className="pt-3 border-t border-white/5 space-y-1.5">
                      <p className="text-[10px] text-slate-400 font-bold uppercase">Weekly Booking Distribution</p>
                      <div className="flex items-end justify-between h-20 pt-4 px-2">
                        {[
                          { day: 'Mon', h: '30%', count: 4 },
                          { day: 'Tue', h: '45%', count: 6 },
                          { day: 'Wed', h: '70%', count: 10 },
                          { day: 'Thu', h: '55%', count: 8 },
                          { day: 'Fri', h: '90%', count: 13 },
                          { day: 'Sat', h: '100%', count: 15 },
                          { day: 'Sun', h: '80%', count: 12 },
                        ].map((bar, bIdx) => (
                          <div key={bIdx} className="flex flex-col items-center gap-1 flex-1">
                            <span className="text-[9px] text-slate-300 font-bold">{bar.count}</span>
                            <div className="w-3 bg-gradient-to-t from-rose-500 to-amber-400 rounded-t" style={{ height: bar.h }} />
                            <span className="text-[9px] text-slate-400 font-semibold">{bar.day}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Incoming requests log */}
                  <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
                    <h2 className="font-extrabold text-base text-slate-900 pb-3 border-b border-slate-100">Booking Requests</h2>

                    <div className="space-y-4">
                      {bookings.filter(b => b.salonId === activeOwnerSalon.id).length === 0 ? (
                        <p className="text-xs text-slate-400 text-center py-6 font-semibold">No booking requests found for this salon.</p>
                      ) : (
                        bookings.filter(b => b.salonId === activeOwnerSalon.id).map(b => (
                          <div key={b.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-3">
                            <div className="flex items-start justify-between">
                              <div>
                                <h4 className="font-extrabold text-sm text-slate-950">{b.customerName}</h4>
                                <p className="text-[11px] text-slate-500">{b.customerEmail} • {b.customerPhone}</p>
                              </div>
                              <span className={`px-2 py-0.5 text-[9px] font-black rounded uppercase ${
                                b.status === 'Confirmed' ? 'bg-emerald-50 text-emerald-700' :
                                b.status === 'Completed' ? 'bg-indigo-50 text-indigo-700' :
                                b.status === 'Cancelled' ? 'bg-rose-50 text-rose-700' :
                                'bg-amber-50 text-amber-700'
                              }`}>
                                {b.status}
                              </span>
                            </div>

                            <div className="border-t border-slate-100 pt-2 flex justify-between text-xs">
                              <span className="font-bold text-rose-600">{b.date} at {b.time}</span>
                              <span className="font-black text-slate-900">₹{b.totalAmount}</span>
                            </div>

                            {/* Booking notes */}
                            {b.notes && (
                              <p className="text-[11px] text-slate-400 italic bg-white p-2 rounded border border-slate-100">
                                " {b.notes} "
                              </p>
                            )}

                            {/* Action Buttons */}
                            {b.status === 'Pending' && (
                              <div className="flex gap-2 pt-2">
                                <button 
                                  onClick={() => handleUpdateBookingStatus(b.id, 'Cancelled')}
                                  className="flex-1 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg text-[10px] font-extrabold transition-all"
                                >
                                  Decline
                                </button>
                                <button 
                                  onClick={() => handleUpdateBookingStatus(b.id, 'Confirmed')}
                                  className="flex-1 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-[10px] font-extrabold transition-all"
                                >
                                  Confirm Booking
                                </button>
                              </div>
                            )}

                            {b.status === 'Confirmed' && (
                              <button 
                                onClick={() => handleUpdateBookingStatus(b.id, 'Completed')}
                                className="w-full py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-[10px] font-extrabold transition-all"
                              >
                                Mark as Session Completed
                              </button>
                            )}
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 6: ABOUT US & CONTACT SUPPORT */}
        {activeTab === 'about-contact' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 bg-white p-8 rounded-3xl border border-slate-200/70 shadow-sm space-y-6">
              <div>
                <span className="px-3 py-1 bg-rose-500/10 text-rose-600 text-xs font-black rounded-full uppercase tracking-wider">
                  Our Mission & Story
                </span>
                <h1 className="text-3xl font-black text-slate-950 mt-4 leading-tight">
                  Empowering Beauty & Grooming Artistry in Muzaffarnagar.
                </h1>
                <p className="text-slate-600 text-sm mt-4 leading-relaxed">
                  Muzaffarnagar Beauty Hub is a custom-engineered beauty and grooming marketplace matching elite beauty salons with clients across Muzaffarnagar. By providing a smart digital pipeline, salon owners gain unprecedented booking visibility and client trends, while clients experience a simplified, premium booking journey powered by Google Gemini AI styling recommendations.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-100">
                <div className="space-y-2">
                  <h3 className="font-extrabold text-slate-900 text-sm">For Salon Clients:</h3>
                  <p className="text-slate-500 text-xs leading-relaxed">
                    Access transparent pricing, real-time calendars, genuine client reviews, and custom skincare / haircore consultations from our dedicated GlamBot AI.
                  </p>
                </div>
                <div className="space-y-2">
                  <h3 className="font-extrabold text-slate-900 text-sm">For Salon Owners:</h3>
                  <p className="text-slate-500 text-xs leading-relaxed">
                    Build a professional online profile, showcase bridal catalogs, manage client schedules seamlessly, and capture data analytics tracking peak weekly revenues.
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 bg-white p-8 rounded-3xl border border-slate-200/70 shadow-sm space-y-6">
              <div>
                <h2 className="text-xl font-extrabold text-slate-950">Contact Platform Support</h2>
                <p className="text-slate-500 text-xs mt-1">Have queries regarding a booking or listing? Get in touch instantly.</p>
              </div>

              <form onSubmit={(e) => { e.preventDefault(); showToast('Thank you for contacting us! Our representative will respond shortly.', 'success'); }} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Your Full Name</label>
                  <input 
                    type="text" 
                    required
                    placeholder="Enter name"
                    className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-xs font-semibold outline-none focus:border-rose-300"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Your Email Address</label>
                  <input 
                    type="email" 
                    required
                    placeholder="Enter email"
                    className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-xs font-semibold outline-none focus:border-rose-300"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Message Description</label>
                  <textarea 
                    rows={4}
                    required
                    placeholder="Briefly explain your query (e.g., Booking ID correction, new salon registration issues...)"
                    className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-xs font-semibold outline-none focus:border-rose-300 resize-none"
                  />
                </div>
                <button 
                  type="submit"
                  className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-extrabold tracking-widest uppercase transition-all"
                >
                  Send Inquiry Message
                </button>
              </form>
            </div>
          </div>
        )}

        {/* SINGLE SALON DETAILS VIEW (OVERLAY OR DIRECT SCREEN REPLACE) */}
        {selectedSalonId && (
          (() => {
            const salon = salons.find(s => s.id === selectedSalonId);
            if (!salon) return null;
            return (
              <div className="space-y-8 animate-fade-in">
                
                {/* Back button */}
                <button 
                  onClick={() => setSelectedSalonId(null)}
                  className="px-4 py-2 bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-all inline-flex items-center gap-1.5"
                >
                  ← Back to Listings
                </button>

                {/* Hero banner for salon details */}
                <div className="relative rounded-3xl overflow-hidden h-64 sm:h-80 bg-slate-100">
                  <img src={salon.image} alt={salon.name} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/45 to-transparent" />
                  
                  <div className="absolute bottom-6 left-6 right-6 text-white flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                    <div className="space-y-1.5">
                      <span className="px-2.5 py-1 bg-rose-600 text-white text-[10px] font-black rounded uppercase tracking-wider">
                        {salon.area}
                      </span>
                      <h1 className="text-2xl sm:text-3xl font-black tracking-tight">{salon.name}</h1>
                      <div className="flex items-center gap-2 text-xs text-slate-200">
                        <MapPin className="w-4 h-4 text-rose-500" />
                        <span>{salon.address}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 shrink-0">
                      <div className="bg-white/10 backdrop-blur-md border border-white/10 p-3 rounded-2xl text-center">
                        <p className="text-[9px] text-slate-300 font-extrabold uppercase">Rating</p>
                        <p className="text-xl font-black text-white flex items-center justify-center gap-1">
                          <Star className="w-4 h-4 fill-amber-400 text-amber-400" /> {salon.rating}
                        </p>
                      </div>
                      <div className="bg-white/10 backdrop-blur-md border border-white/10 p-3 rounded-2xl text-center">
                        <p className="text-[9px] text-slate-300 font-extrabold uppercase">Reviews</p>
                        <p className="text-xl font-black text-white">{salon.reviewsCount} verified</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Main detail grid */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                  
                  {/* Left Column: Services, Gallery & Reviews */}
                  <div className="lg:col-span-7 space-y-6">
                    
                    {/* About section */}
                    <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
                      <h2 className="font-extrabold text-base text-slate-900 dark:text-white pb-2 border-b border-slate-100 dark:border-slate-800">About Salon</h2>
                      <p className="text-slate-600 dark:text-slate-300 text-xs sm:text-sm leading-relaxed">{salon.description}</p>
                      <div className="grid grid-cols-2 gap-4 pt-3 text-xs font-bold text-slate-500 dark:text-slate-400">
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4 text-rose-500" />
                          <span>Timings: {salon.workingHours}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Phone className="w-4 h-4 text-rose-500" />
                          <span>Contact: {salon.phone}</span>
                        </div>
                      </div>
                    </div>

                    {/* Salon Gallery Showcase */}
                    {salon.gallery && salon.gallery.length > 0 && (
                      <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                        <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                          <div>
                            <h2 className="font-extrabold text-base text-slate-900 dark:text-white">Salon Showcase & Past Work</h2>
                            <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5">Real interior shots & verified client transformations</p>
                          </div>
                          <span className="text-[10px] font-black text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 px-2.5 py-1 rounded uppercase tracking-wider shrink-0">
                            {salon.gallery.length} photos
                          </span>
                        </div>
                        
                        <div className="flex gap-4 overflow-x-auto pb-3 snap-x scrollbar-thin scrollbar-thumb-slate-200 dark:scrollbar-thumb-slate-800">
                          {salon.gallery.map((imgUrl, imgIdx) => (
                            <div 
                              key={imgIdx} 
                              className="relative min-w-[220px] sm:min-w-[280px] h-36 sm:h-44 rounded-2xl overflow-hidden group cursor-pointer snap-start bg-slate-100 dark:bg-slate-800 border border-slate-100 dark:border-slate-800 shadow-sm hover:shadow-md transition-all duration-300"
                              onClick={() => setSelectedGalleryImage(imgUrl)}
                            >
                              <img 
                                src={imgUrl} 
                                alt={`Showcase ${imgIdx + 1}`} 
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                                referrerPolicy="no-referrer"
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-slate-950/0 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-3">
                                <span className="text-[10px] text-white font-black uppercase tracking-wider bg-slate-950/60 backdrop-blur-sm px-2.5 py-1 rounded-lg">
                                  Click to Expand
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Services Catalog / List */}
                    <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
                      <h2 className="font-extrabold text-base text-slate-900 pb-2 border-b border-slate-100">Available Beauty Services</h2>
                      
                      <div className="space-y-3">
                        {salon.services.map(s => {
                          const isSelected = bookingForm.selectedServices.includes(s.id);
                          return (
                            <div 
                              key={s.id} 
                              onClick={() => {
                                setBookingForm(prev => {
                                  const current = prev.selectedServices;
                                  const next = current.includes(s.id) 
                                    ? current.filter(id => id !== s.id) 
                                    : [...current, s.id];
                                  return { ...prev, selectedServices: next };
                                });
                              }}
                              className={`p-4 rounded-2xl border transition-all cursor-pointer flex justify-between items-start gap-4 ${
                                isSelected 
                                  ? 'bg-rose-50/50 border-rose-300 shadow-sm' 
                                  : 'bg-slate-50 border-slate-100 hover:border-slate-200'
                              }`}
                            >
                              <div className="flex-grow">
                                <div className="flex items-center gap-2">
                                  <div className={`w-4 h-4 rounded border flex items-center justify-center transition-all ${isSelected ? 'bg-rose-600 border-rose-600 text-white' : 'border-slate-300 bg-white'}`}>
                                    {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                                  </div>
                                  <span className="font-extrabold text-sm text-slate-900">{s.name}</span>
                                  <span className="px-2 py-0.5 bg-slate-100 text-slate-500 text-[9px] font-bold rounded">{s.category}</span>
                                </div>
                                <p className="text-xs text-slate-500 mt-1 leading-relaxed">{s.description}</p>
                                <span className="text-[10px] text-slate-400 font-bold mt-2 inline-block">Duration: {s.duration}</span>
                              </div>

                              <span className="font-black text-rose-600 text-base shrink-0">₹{s.price}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Review Board */}
                    <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-6">
                      <h2 className="font-extrabold text-base text-slate-900 pb-2 border-b border-slate-100">Reviews & Experiences</h2>
                      
                      {/* Write a Review section */}
                      <form onSubmit={(e) => handleSubmitReview(e, salon.id)} className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-3">
                        <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Share Your Experience</p>
                        
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Your Name</label>
                            <input 
                              type="text" 
                              required
                              placeholder="Anjali Garg"
                              className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold outline-none"
                              value={reviewForm.customerName}
                              onChange={(e) => setReviewForm(prev => ({ ...prev, customerName: e.target.value }))}
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Rating (1 - 5 ★)</label>
                            <select 
                              className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold outline-none text-slate-700"
                              value={reviewForm.rating}
                              onChange={(e) => setReviewForm(prev => ({ ...prev, rating: Number(e.target.value) }))}
                            >
                              <option value="5">5 Star - Perfect</option>
                              <option value="4">4 Star - Very Good</option>
                              <option value="3">3 Star - Average</option>
                              <option value="2">2 Star - Poor</option>
                              <option value="1">1 Star - Very Bad</option>
                            </select>
                          </div>
                        </div>

                        <div>
                          <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Service availed (Optional)</label>
                          <input 
                            type="text" 
                            placeholder="e.g. O3+ Facial"
                            className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold outline-none"
                            value={reviewForm.serviceName}
                            onChange={(e) => setReviewForm(prev => ({ ...prev, serviceName: e.target.value }))}
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Detailed Comment</label>
                          <textarea 
                            rows={3}
                            required
                            placeholder="How was the environment? Friendly service?"
                            className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold outline-none resize-none"
                            value={reviewForm.comment}
                            onChange={(e) => setReviewForm(prev => ({ ...prev, comment: e.target.value }))}
                          />
                        </div>

                        <button 
                          type="submit"
                          className="w-full py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-extrabold tracking-widest uppercase transition-all"
                        >
                          Submit Verified Review
                        </button>
                      </form>

                      {/* Display reviews list */}
                      <div className="space-y-4">
                        {salon.reviews.map((r) => (
                          <div key={r.id} className="p-4 bg-slate-50/50 rounded-2xl border border-slate-100 space-y-2">
                            <div className="flex items-center justify-between">
                              <h4 className="font-extrabold text-xs text-slate-950">{r.customerName}</h4>
                              <span className="text-[10px] text-slate-400 font-semibold">{r.date}</span>
                            </div>
                            
                            <div className="flex items-center gap-1 text-amber-400">
                              {Array.from({ length: 5 }).map((_, i) => (
                                <Star 
                                  key={i} 
                                  className={`w-3 h-3 ${i < r.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200'}`} 
                                />
                              ))}
                              {r.serviceName && (
                                <span className="text-[10px] bg-white text-rose-600 font-extrabold px-1.5 py-0.5 rounded border border-rose-100 ml-2">
                                  {r.serviceName}
                                </span>
                              )}
                            </div>

                            <p className="text-xs text-slate-600 leading-relaxed italic">
                              " {r.comment} "
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Dynamic Booking Form */}
                  <div className="lg:col-span-5">
                    <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xl sticky top-24 space-y-6">
                      <div>
                        <span className="text-[9px] uppercase font-black tracking-widest text-rose-600 bg-rose-50 px-2 py-1 rounded">Secure checkout</span>
                        <h2 className="text-xl font-black text-slate-900 mt-2">Book Appointment</h2>
                        <p className="text-slate-500 text-xs mt-1">Select beauty services on the left to start checkout configuration.</p>
                      </div>

                      <form onSubmit={handleBookAppointment} className="space-y-4">
                        <div>
                          <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Your Full Name</label>
                          <input 
                            type="text" 
                            required
                            className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-2.5 text-xs font-semibold outline-none"
                            value={bookingForm.customerName}
                            onChange={(e) => setBookingForm(prev => ({ ...prev, customerName: e.target.value }))}
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Your Email (For confirmations)</label>
                          <input 
                            type="email" 
                            required
                            className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-2.5 text-xs font-semibold outline-none"
                            value={bookingForm.customerEmail}
                            onChange={(e) => setBookingForm(prev => ({ ...prev, customerEmail: e.target.value }))}
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">WhatsApp / Phone Number</label>
                          <input 
                            type="text" 
                            required
                            className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-2.5 text-xs font-semibold outline-none"
                            value={bookingForm.customerPhone}
                            onChange={(e) => setBookingForm(prev => ({ ...prev, customerPhone: e.target.value }))}
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Appointment Date</label>
                            <input 
                              type="date" 
                              required
                              min={getTodayString()}
                              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 text-slate-800 dark:text-slate-100 rounded-xl px-3 py-2.5 text-xs font-semibold outline-none focus:border-rose-300"
                              value={bookingForm.date}
                              onChange={(e) => {
                                const val = e.target.value;
                                if (fullyBookedDates.includes(val)) {
                                  showToast('This date is fully booked. Please select another date.', 'error');
                                  setBookingForm(prev => ({ ...prev, date: '' }));
                                } else {
                                  setBookingForm(prev => ({ ...prev, date: val }));
                                }
                              }}
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Select Time Slot</label>
                            <select 
                              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl px-3 py-2.5 text-xs font-semibold outline-none text-slate-700 dark:text-slate-200"
                              value={bookingForm.time}
                              onChange={(e) => setBookingForm(prev => ({ ...prev, time: e.target.value }))}
                            >
                              <option value="10:00 AM">10:00 AM</option>
                              <option value="11:00 AM">11:00 AM</option>
                              <option value="12:00 PM">12:00 PM</option>
                              <option value="01:00 PM">01:00 PM</option>
                              <option value="02:30 PM">02:30 PM</option>
                              <option value="04:00 PM">04:00 PM</option>
                              <option value="05:30 PM">05:30 PM</option>
                              <option value="07:00 PM">07:00 PM</option>
                            </select>
                          </div>
                        </div>

                        {fullyBookedDates.length > 0 && (
                          <div className="p-3 bg-rose-50/60 dark:bg-rose-950/20 border border-rose-100/60 dark:border-rose-900/30 rounded-2xl">
                            <p className="text-[10px] text-rose-600 dark:text-rose-400 font-extrabold flex items-center gap-1.5 leading-relaxed">
                              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                              <span>
                                Fully Booked Dates: {fullyBookedDates.map(d => {
                                  try {
                                    const options = { month: 'short', day: 'numeric', year: 'numeric' } as const;
                                    return new Date(d).toLocaleDateString('en-US', options);
                                  } catch {
                                    return d;
                                  }
                                }).join(', ')} (Select a different date)
                              </span>
                            </p>
                          </div>
                        )}

                        <div>
                          <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Add Notes or Requests</label>
                          <input 
                            type="text" 
                            placeholder="Specific stylist, organic products only..."
                            className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-2.5 text-xs font-semibold outline-none"
                            value={bookingForm.notes}
                            onChange={(e) => setBookingForm(prev => ({ ...prev, notes: e.target.value }))}
                          />
                        </div>

                        {/* Booking cost preview */}
                        {bookingForm.selectedServices.length > 0 && (
                          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-2">
                            <span className="text-[9px] font-extrabold text-slate-400 uppercase tracking-widest">Pricing Checkout Summary</span>
                            {bookingForm.selectedServices.map(id => {
                              const s = salon.services.find(ser => ser.id === id);
                              if (!s) return null;
                              return (
                                <div key={s.id} className="flex justify-between text-xs font-bold text-slate-700">
                                  <span>{s.name}</span>
                                  <span>₹{s.price}</span>
                                </div>
                              );
                            })}
                            <div className="border-t border-slate-200/60 pt-2 flex justify-between items-center text-sm font-black text-slate-900">
                              <span>Total to Pay:</span>
                              <span className="text-rose-600 font-extrabold">
                                ₹{bookingForm.selectedServices.reduce((sum, id) => sum + (salon.services.find(ser => ser.id === id)?.price || 0), 0)}
                              </span>
                            </div>
                          </div>
                        )}

                        <button 
                          type="submit"
                          className="w-full py-3.5 bg-gradient-to-r from-rose-600 to-amber-600 hover:from-rose-500 hover:to-amber-500 text-white rounded-xl text-xs font-extrabold tracking-widest uppercase transition-all shadow-md shadow-rose-600/10 hover:-translate-y-0.5"
                        >
                          Book Grooming Slot
                        </button>
                      </form>

                      {/* Social Sharing Section */}
                      <div className="border-t border-slate-100 dark:border-slate-800 pt-5 space-y-3">
                        <div className="flex items-center gap-2">
                          <Share2 className="w-4 h-4 text-rose-500" />
                          <h3 className="font-extrabold text-xs text-slate-900 dark:text-slate-100 uppercase tracking-widest">Recommend to Friends</h3>
                        </div>
                        <p className="text-slate-500 dark:text-slate-400 text-[11px] leading-relaxed">
                          Loved {salon.name}? Share this elite salon page with your friends and family in Muzaffarnagar!
                        </p>
                        
                        <div className="grid grid-cols-2 gap-2 pt-1">
                          {/* WhatsApp */}
                          <a 
                            href={`https://api.whatsapp.com/send?text=${encodeURIComponent(
                              `Hey! Check out *${salon.name}* in ${salon.area}, Muzaffarnagar. They have a stellar rating of ${salon.rating}★ and offer premium grooming services! Book here: ` + window.location.href
                            )}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center justify-center gap-2 px-3 py-2 bg-emerald-50 dark:bg-emerald-950/20 hover:bg-emerald-100 dark:hover:bg-emerald-900/35 text-emerald-600 dark:text-emerald-400 text-xs font-bold rounded-xl transition-all border border-emerald-100 dark:border-emerald-900/30"
                          >
                            <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                            <span>WhatsApp</span>
                          </a>

                          {/* Twitter / X */}
                          <a 
                            href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(
                              `Check out ${salon.name} in ${salon.area}, Muzaffarnagar! Rated ${salon.rating}★ on Muzaffarnagar Beauty Hub.`
                            )}&url=${encodeURIComponent(window.location.href)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center justify-center gap-2 px-3 py-2 bg-sky-50 dark:bg-sky-950/20 hover:bg-sky-100 dark:hover:bg-sky-900/35 text-sky-600 dark:text-sky-400 text-xs font-bold rounded-xl transition-all border border-sky-100 dark:border-sky-900/30"
                          >
                            <Twitter className="w-3.5 h-3.5 shrink-0" />
                            <span>Twitter</span>
                          </a>

                          {/* Facebook */}
                          <a 
                            href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center justify-center gap-2 px-3 py-2 bg-blue-50 dark:bg-blue-950/20 hover:bg-blue-100 dark:hover:bg-blue-900/35 text-blue-600 dark:text-blue-400 text-xs font-bold rounded-xl transition-all border border-blue-100 dark:border-blue-900/30"
                          >
                            <Facebook className="w-3.5 h-3.5 shrink-0" />
                            <span>Facebook</span>
                          </a>

                          {/* Copy Link */}
                          <button 
                            type="button"
                            onClick={() => {
                              navigator.clipboard.writeText(window.location.href);
                              showToast('Salon link copied to clipboard!', 'success');
                            }}
                            className="flex items-center justify-center gap-2 px-3 py-2 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold rounded-xl transition-all border border-slate-200 dark:border-slate-700"
                          >
                            <Check className="w-3.5 h-3.5 shrink-0" />
                            <span>Copy Link</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                </div>

              </div>
            );
          })()
        )}

      </main>

      {/* Floating GlamBot AI Chat Drawer */}
      {chatOpen && (
        <div className="fixed inset-y-0 right-0 w-full sm:w-[420px] bg-white dark:bg-slate-900 shadow-2xl z-50 flex flex-col justify-between border-l border-slate-200 dark:border-slate-800 animate-slide-left">
          
          {/* Header */}
          <div className="p-4 bg-slate-900 dark:bg-slate-950 text-white flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-rose-500 to-amber-400 flex items-center justify-center text-xs font-black">
                AI
              </div>
              <div>
                <h3 className="font-extrabold text-xs">GlamBot AI Assistant</h3>
                <p className="text-[10px] text-emerald-400 font-bold">● Live Consultation</p>
              </div>
            </div>
            <button 
              onClick={() => setChatOpen(false)}
              className="p-1.5 hover:bg-white/10 rounded-full text-slate-400 hover:text-white transition-all"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Messages screen */}
          <div className="flex-grow p-4 overflow-y-auto space-y-4 bg-slate-50 dark:bg-slate-950">
            {chatMessages.map((m) => (
              <div 
                key={m.id} 
                className={`flex flex-col max-w-[80%] ${m.sender === 'user' ? 'ml-auto items-end' : 'mr-auto items-start'}`}
              >
                <div className={`p-3.5 rounded-2xl text-xs leading-relaxed ${
                  m.sender === 'user' 
                    ? 'bg-rose-600 text-white rounded-tr-none' 
                    : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-tl-none shadow-sm'
                }`}>
                  {renderFormattedText(m.text, m.sender === 'user' ? 'text-amber-200' : 'text-rose-600 dark:text-rose-400')}
                </div>
                <span className="text-[9px] text-slate-400 dark:text-slate-500 mt-1 font-bold">{m.timestamp}</span>
              </div>
            ))}

            {chatLoading && (
              <div className="flex items-center gap-2 text-xs text-slate-500 italic bg-white dark:bg-slate-800 p-3 rounded-2xl border border-slate-100 dark:border-slate-700 max-w-[80%]">
                <RefreshCw className="w-4 h-4 animate-spin text-rose-500" />
                <span>GlamBot is analyzing Muzaffarnagar catalogs...</span>
              </div>
            )}
          </div>

          {/* Message input field */}
          <form onSubmit={handleSendMessage} className="p-3 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 flex gap-2">
            <input 
              type="text" 
              placeholder="Ask about bridal package pricing, spa locations..."
              className="flex-grow bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 text-slate-800 dark:text-slate-100 rounded-xl px-4 py-2.5 text-xs font-semibold outline-none focus:border-rose-300"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              disabled={chatLoading}
            />
            <button 
              type="submit"
              disabled={chatLoading}
              className="p-2.5 bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:hover:bg-slate-200 text-white dark:text-slate-900 rounded-xl transition-all disabled:bg-slate-400 shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* Modern Startup Footer */}
      <footer className="bg-slate-950 text-slate-400 text-xs py-12 border-t border-slate-900 mt-12 shrink-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-tr from-rose-500 to-amber-500 rounded-lg flex items-center justify-center text-white font-black text-base">
                M
              </div>
              <span className="font-extrabold text-sm text-white">Muzaffarnagar Beauty Hub</span>
            </div>
            <p className="text-[11px] leading-relaxed text-slate-500">
              {"Muzaffarnagar's supreme, AI-powered beauty salon marketplace. Get curated matches with premium services in Uttar Pradesh."}
            </p>
          </div>

          <div className="space-y-2">
            <h4 className="font-black text-white text-xs uppercase tracking-widest">Marketplace Areas</h4>
            <ul className="space-y-1.5 text-slate-500 font-medium">
              <li className="hover:text-rose-500 cursor-pointer">New Mandi</li>
              <li className="hover:text-rose-500 cursor-pointer">Civil Lines</li>
              <li className="hover:text-rose-500 cursor-pointer">Gandhi Colony</li>
              <li className="hover:text-rose-500 cursor-pointer">Patel Nagar</li>
              <li className="hover:text-rose-500 cursor-pointer">Sadar Bazar</li>
            </ul>
          </div>

          <div className="space-y-2">
            <h4 className="font-black text-white text-xs uppercase tracking-widest">Our Core Categories</h4>
            <ul className="space-y-1.5 text-slate-500 font-medium">
              <li className="hover:text-rose-500 cursor-pointer">Bridal Transformations</li>
              <li className="hover:text-rose-500 cursor-pointer">Hair smoothing & Keratin</li>
              <li className="hover:text-rose-500 cursor-pointer">Deep Hydra Skincare</li>
              <li className="hover:text-rose-500 cursor-pointer">Wellness & Spa Massages</li>
            </ul>
          </div>

          <div className="space-y-2">
            <h4 className="font-black text-white text-xs uppercase tracking-widest">Connect with Us</h4>
            <p className="text-slate-500">For partnership and listing query, contact:</p>
            <p className="text-white font-bold">taniyagarg1007@gmail.com</p>
            <p className="text-slate-500">Muzaffarnagar, Uttar Pradesh, India - 251001</p>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 pt-6 border-t border-slate-900 text-center text-[10px] text-slate-600 font-bold flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© 2026 Muzaffarnagar Beauty Hub Marketplace. All Rights Reserved. Crafted for premium digital grooming experiences.</p>
          <div className="flex gap-4">
            <span className="hover:text-slate-400 cursor-pointer">Terms of Service</span>
            <span>•</span>
            <span className="hover:text-slate-400 cursor-pointer">Privacy Policy</span>
          </div>
        </div>
      </footer>

      {/* Printable Receipt Modal */}
      {printingBooking && (
        <div id="printable-receipt-modal" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto no-print">
          <style dangerouslySetInnerHTML={{ __html: `
            @media print {
              /* Hide everything else on the page */
              body > *:not(#printable-receipt-modal) {
                display: none !important;
                visibility: hidden !important;
              }
              #printable-receipt-modal {
                position: absolute !important;
                left: 0 !important;
                top: 0 !important;
                width: 100% !important;
                height: auto !important;
                background: white !important;
                color: black !important;
                z-index: 99999 !important;
                display: block !important;
                overflow: visible !important;
                padding: 0 !important;
                margin: 0 !important;
              }
              .no-print {
                display: none !important;
              }
              .print-border {
                border: 2px solid #000 !important;
                border-radius: 0 !important;
              }
            }
          `}} />
          
          <div className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden print-border flex flex-col my-8">
            {/* Header / Brand */}
            <div className="bg-gradient-to-r from-rose-500 to-amber-500 p-6 text-white text-center no-print">
              <h2 className="text-xl font-black uppercase tracking-wider">Muzaffarnagar Beauty Hub</h2>
              <p className="text-[10px] uppercase font-bold tracking-widest opacity-90 mt-0.5">Official Booking Receipt</p>
            </div>

            {/* Print-only brand header */}
            <div className="hidden print:block p-6 text-center border-b-2 border-dashed border-slate-900 text-slate-950">
              <h1 className="text-2xl font-black uppercase tracking-widest">MUZAFFARNAGAR BEAUTY HUB</h1>
              <p className="text-xs uppercase font-extrabold tracking-widest mt-1">Grooming & Salon Appointment Receipt</p>
              <p className="text-[10px] mt-0.5 text-slate-500">Booked via: https://muzaffarnagar-beauty-hub.in</p>
            </div>

            <div className="p-6 space-y-6 text-slate-800 dark:text-slate-100 bg-white dark:bg-slate-900">
              
              {/* Receipt Metadata */}
              <div className="grid grid-cols-2 gap-4 text-xs border-b border-dashed border-slate-200 dark:border-slate-800 pb-4">
                <div>
                  <p className="text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-wider">Booking Identifier</p>
                  <p className="font-mono font-black text-slate-900 dark:text-slate-100">{printingBooking.id}</p>
                </div>
                <div className="text-right">
                  <p className="text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-wider">Receipt Issue Date</p>
                  <p className="font-bold text-slate-700 dark:text-slate-300">{new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}</p>
                </div>
              </div>

              {/* Salon Details */}
              <div className="space-y-1">
                <p className="text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-wider">Beauty Salon / Studio</p>
                <h3 className="text-lg font-black text-slate-900 dark:text-slate-100">{printingBooking.salonName}</h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{printingBooking.salonAddress}</p>
                <div className="flex gap-4 pt-1.5 text-xs text-rose-600 dark:text-rose-400 font-bold">
                  <span>Date: {printingBooking.date}</span>
                  <span>Time: {printingBooking.time}</span>
                </div>
              </div>

              {/* Customer Details */}
              <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-800/40 space-y-1">
                <p className="text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-wider">Customer Information</p>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-slate-400">Name: </span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">{printingBooking.customerName}</span>
                  </div>
                  <div>
                    <span className="text-slate-400">Email: </span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">{printingBooking.customerEmail}</span>
                  </div>
                </div>
              </div>

              {/* Booked Services Table */}
              <div className="space-y-2">
                <p className="text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-wider">Services Breakdown</p>
                <div className="border border-slate-100 dark:border-slate-800 rounded-2xl overflow-hidden">
                  <table className="w-full text-xs text-left">
                    <thead>
                      <tr className="bg-slate-50 dark:bg-slate-800/30 text-slate-400 dark:text-slate-500 text-[10px] font-black uppercase tracking-wider border-b border-slate-100 dark:border-slate-800">
                        <th className="px-4 py-2.5">Service Details</th>
                        <th className="px-4 py-2.5 text-right">Price</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {printingBooking.selectedServices?.map((srv) => (
                        <tr key={srv.id}>
                          <td className="px-4 py-3">
                            <p className="font-bold text-slate-800 dark:text-slate-200">{srv.name}</p>
                            <p className="text-[10px] text-slate-400 dark:text-slate-500">Duration: {srv.duration}</p>
                          </td>
                          <td className="px-4 py-3 text-right font-black text-slate-900 dark:text-slate-100">
                            ₹{srv.price}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Booking Notes */}
              {printingBooking.notes && (
                <div className="p-3 bg-slate-50 dark:bg-slate-800/30 rounded-2xl border border-slate-100 dark:border-slate-800/40">
                  <p className="text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1">Customer Special Requests</p>
                  <p className="text-xs text-slate-600 dark:text-slate-400 italic">"{printingBooking.notes}"</p>
                </div>
              )}

              {/* Total Calculation */}
              <div className="border-t border-slate-200 dark:border-slate-800 pt-4 space-y-1.5 text-xs text-right">
                <div className="flex justify-between font-medium text-slate-500 dark:text-slate-400">
                  <span>Subtotal</span>
                  <span>₹{printingBooking.totalAmount}</span>
                </div>
                <div className="flex justify-between font-medium text-slate-500 dark:text-slate-400">
                  <span>Convenience & Booking Fee</span>
                  <span className="text-emerald-600 dark:text-emerald-400 font-extrabold">FREE</span>
                </div>
                <div className="flex justify-between text-sm font-black text-slate-900 dark:text-slate-100 pt-1.5 border-t border-dashed border-slate-200 dark:border-slate-800">
                  <span>Grand Total (Pay at Salon)</span>
                  <span className="text-base text-rose-600 dark:text-rose-400">₹{printingBooking.totalAmount}</span>
                </div>
              </div>

              {/* Terms / Info */}
              <div className="text-center space-y-1 text-[10px] text-slate-400 dark:text-slate-500 pt-4 border-t border-slate-100 dark:border-slate-800 leading-relaxed">
                <p className="font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Important Instructions</p>
                <p>Please present this digital or printed receipt at the salon counter 10 minutes prior to your booking slot.</p>
                <p>No prepayment is required online. All payments are settled directly with the salon in Muzaffarnagar.</p>
              </div>

            </div>

            {/* Action Buttons (no-print) */}
            <div className="bg-slate-50 dark:bg-slate-800/50 px-6 py-4 border-t border-slate-100 dark:border-slate-800/60 flex items-center justify-end gap-3 no-print">
              <button
                type="button"
                onClick={() => setPrintingBooking(null)}
                className="px-4 py-2 bg-slate-200 hover:bg-slate-300 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-200 text-xs font-bold rounded-xl transition-all"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-rose-500 to-amber-500 hover:from-rose-600 hover:to-amber-600 text-white text-xs font-bold rounded-xl transition-all shadow-md shadow-rose-500/10"
              >
                <Printer className="w-3.5 h-3.5 shrink-0" />
                <span>Print Invoice</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Lightbox Gallery Modal */}
      {selectedGalleryImage && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in cursor-zoom-out"
          onClick={() => setSelectedGalleryImage(null)}
        >
          <div className="relative max-w-4xl max-h-[85vh] overflow-hidden rounded-3xl border border-slate-800 shadow-2xl bg-slate-950 cursor-default" onClick={(e) => e.stopPropagation()}>
            <img 
              src={selectedGalleryImage} 
              alt="Expanded Showcase" 
              className="w-full h-auto max-h-[80vh] object-contain"
              referrerPolicy="no-referrer"
            />
            <button 
              onClick={() => setSelectedGalleryImage(null)}
              className="absolute top-4 right-4 p-2 bg-slate-900/60 hover:bg-slate-900/90 text-white rounded-full transition-all border border-white/10 flex items-center justify-center shadow-lg cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
