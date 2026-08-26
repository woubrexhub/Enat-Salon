import React, { useState } from 'react';
import { useSalon } from '../context/SalonContext';
import { 
  Calendar, Clock, Scissors, User, Award, 
  CheckCircle2, Heart, Sparkles, MessageSquare, Star, Trophy, ThumbsUp, Medal
} from 'lucide-react';
import { calculateStylistAwards } from '../utils/awards';

export default function ClientPortal({ activeTab }) {
  const { 
    services, 
    stylists, 
    users, 
    bookings, 
    addBooking, 
    cancelBooking,
    currentUser, 
    clientProfiles,
    reviews,
    submitReview
  } = useSalon();

  // Selected state for booking
  const [selectedService, setSelectedService] = useState('');
  const [selectedStylist, setSelectedStylist] = useState('');
  const [clientPhone, setClientPhone] = useState(currentUser?.phone_number || '');
  const [bookingDate, setBookingDate] = useState('2026-06-18');
  const [bookingTime, setBookingTime] = useState('09:00');
  const [notes, setNotes] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');

  // Rating input state for completed appointments
  const [ratingStates, setRatingStates] = useState({}); // { [bookingId]: { rating: 5, comment: '' } }
  const [submittingRatingId, setSubmittingRatingId] = useState(null);

  // Awards calculation
  const { empOfWeek, empOfMonth, stylistStats } = calculateStylistAwards(reviews, stylists, users);

  // Find profile details
  const myProfile = clientProfiles.find(p => p.user_id === currentUser.id) || {
    loyalty_points: 0,
    total_spent: 0,
    hair_type: 'Unknown',
    hair_color: 'Unknown',
    allergies: 'None'
  };

  const myBookings = bookings.filter(b => b.client_id === currentUser.id);

  // Get active stylists details
  const stylistDetails = stylists.map(s => {
    const user = users.find(u => u.id === s.user_id) || {};
    const stat = stylistStats.find(st => st.id === s.id || st.userId === s.user_id);
    return { ...s, user, stat };
  });

  const categories = ['all', ...Array.from(new Set(services.filter(s => s.is_active).map(s => s.category)))];

  const filteredServices = categoryFilter === 'all' 
    ? services.filter(s => s.is_active) 
    : services.filter(s => s.category === categoryFilter && s.is_active);

  const handleBook = (e) => {
    e.preventDefault();
    if (!selectedService || !clientPhone.trim()) {
      alert('Please select a service and enter your mandatory phone number.');
      return;
    }

    addBooking({
      client_name: `${currentUser.first_name} ${currentUser.last_name}`,
      client_phone: clientPhone.trim(),
      stylist_id: selectedStylist || '',
      booking_date: bookingDate,
      booking_time: bookingTime,
      notes,
      services: [{ service_id: selectedService }]
    });

    setSuccessMsg('Your appointment request has been submitted!');
    setSelectedService('');
    setNotes('');

    setTimeout(() => setSuccessMsg(''), 8000);
  };

  const handleRatingSubmit = async (bookingId, stylistId) => {
    const currentState = ratingStates[bookingId] || { rating: 5, comment: '' };
    setSubmittingRatingId(bookingId);
    await submitReview(bookingId, stylistId, currentState.rating, currentState.comment);
    setSubmittingRatingId(null);
  };

  const handleStarClick = (bookingId, starCount) => {
    setRatingStates(prev => ({
      ...prev,
      [bookingId]: { ...(prev[bookingId] || { comment: '' }), rating: starCount }
    }));
  };

  const handleCommentChange = (bookingId, commentText) => {
    setRatingStates(prev => ({
      ...prev,
      [bookingId]: { ...(prev[bookingId] || { rating: 5 }), comment: commentText }
    }));
  };

  // Find the active booking for the client tracker
  const activeBooking = myBookings.find(b => 
    b.status === 'pending' || 
    b.status === 'confirmed' || 
    b.status === 'arrived' || 
    b.status === 'in-progress' || 
    b.status === 'completed'
  );

  const getStatusStep = (status) => {
    switch (status) {
      case 'pending':
      case 'confirmed':
        return 1;
      case 'arrived':
        return 2;
      case 'in-progress':
        return 3;
      case 'completed':
        return 4;
      case 'checked-out':
        return 5;
      default:
        return 0;
    }
  };

  const steps = [
    { title: 'Booking Confirmed', desc: 'Your appointment is reserved.' },
    { title: 'Checked In / Waiting Room', desc: 'You have arrived at the salon and are in the queue.' },
    { title: 'In the Chair', desc: 'Your styling specialist is working on your beauty session.' },
    { title: 'Checkout Ready', desc: 'Your session is complete! Please proceed to the cashier.' },
    { title: 'Completed & Paid', desc: 'Thank you for visiting Alef Beauty Salon!' }
  ];

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-12">
      {/* Top Banner: Employee of the Month & Employee of the Week Spotlight */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {empOfMonth && (
          <div className="bg-gradient-to-r from-amber-900/90 via-salon-navy to-salon-navy p-5 rounded-2xl border border-salon-gold/40 shadow-xl text-white flex items-center space-x-4 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-3 text-salon-gold/10 pointer-events-none">
              <Trophy size={96} />
            </div>
            <img 
              src={empOfMonth.info.profile_image} 
              alt={empOfMonth.info.name} 
              className="w-16 h-16 rounded-full object-cover border-2 border-salon-gold shadow-lg"
            />
            <div className="space-y-1 z-10">
              <div className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full bg-salon-gold text-salon-navy text-[10px] font-extrabold uppercase tracking-wider">
                <Trophy size={12} />
                <span>Employee of the Month</span>
              </div>
              <h4 className="font-serif text-base font-bold text-white">{empOfMonth.info.name}</h4>
              <div className="flex items-center space-x-2 text-xs text-salon-gold">
                <div className="flex">
                  {[1, 2, 3, 4, 5].map(star => (
                    <Star key={star} size={13} fill="currentColor" />
                  ))}
                </div>
                <span className="font-bold">{empOfMonth.avgRating} / 5.0 Rating</span>
              </div>
            </div>
          </div>
        )}

        {empOfWeek && (
          <div className="bg-gradient-to-r from-emerald-950 via-salon-navy to-salon-navy p-5 rounded-2xl border border-emerald-500/30 shadow-xl text-white flex items-center space-x-4 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-3 text-emerald-400/10 pointer-events-none">
              <Medal size={96} />
            </div>
            <img 
              src={empOfWeek.info.profile_image} 
              alt={empOfWeek.info.name} 
              className="w-16 h-16 rounded-full object-cover border-2 border-emerald-400 shadow-lg"
            />
            <div className="space-y-1 z-10">
              <div className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full bg-emerald-400 text-salon-navy text-[10px] font-extrabold uppercase tracking-wider">
                <Medal size={12} />
                <span>Employee of the Week</span>
              </div>
              <h4 className="font-serif text-base font-bold text-white">{empOfWeek.info.name}</h4>
              <div className="flex items-center space-x-2 text-xs text-emerald-300">
                <div className="flex">
                  {[1, 2, 3, 4, 5].map(star => (
                    <Star key={star} size={13} fill="currentColor" />
                  ))}
                </div>
                <span className="font-bold">{empOfWeek.avgRating} / 5.0 Rating</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* SUCCESS POPUP */}
      {successMsg && (
        <div className="bg-emerald-50 border border-emerald-300 text-emerald-800 px-6 py-4 rounded-xl flex items-start space-x-3 shadow-lg animate-bounce">
          <CheckCircle2 className="text-emerald-500 shrink-0 mt-0.5" />
          <div>
            <h4 className="font-semibold text-sm">Appointment Scheduled!</h4>
            <p className="text-xs text-emerald-700 mt-0.5">{successMsg}</p>
          </div>
        </div>
      )}

      {activeTab === 'client-book' ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Booking Form */}
          <div className="lg:col-span-1 bg-white rounded-2xl p-6 border border-salon-gold/15 shadow-xl h-fit">
            <div className="flex items-center space-x-2 mb-6">
              <Sparkles className="text-salon-gold" size={20} />
              <h3 className="font-serif text-lg font-bold text-salon-navy">Reserve an Experience</h3>
            </div>
            
            <form onSubmit={handleBook} className="space-y-4">
              {/* Select Service */}
              <div>
                <label className="block text-xs font-semibold uppercase text-gray-500 mb-1.5">Select Service</label>
                <select 
                  value={selectedService} 
                  onChange={(e) => setSelectedService(e.target.value)}
                  className="w-full text-sm rounded-lg border-gray-200 focus:border-salon-gold focus:ring-salon-gold p-3 bg-salon-cream border"
                  required
                >
                  <option value="">Choose a salon service...</option>
                  {services.map(s => (
                    <option key={s.id} value={s.id}>{s.service_name} ({s.base_price} ETB)</option>
                  ))}
                </select>
              </div>

              {/* Optional Preferred Stylist Selection */}
              <div>
                <label className="block text-xs font-semibold uppercase text-gray-500 mb-1.5">Preferred Stylist (Optional)</label>
                <select 
                  value={selectedStylist} 
                  onChange={(e) => setSelectedStylist(e.target.value)}
                  className="w-full text-sm rounded-lg border-gray-200 focus:border-salon-gold focus:ring-salon-gold p-3 bg-salon-cream border"
                >
                  <option value="">Any Available Specialist</option>
                  {stylistDetails.map(st => (
                    <option key={st.id} value={st.id}>
                      {st.user.first_name} {st.user.last_name} {st.stat?.isEmpOfMonth ? '🏆 (Employee of the Month)' : st.stat?.isEmpOfWeek ? '⭐ (Employee of the Week)' : ''}
                    </option>
                  ))}
                </select>
              </div>

              {/* Mandatory Phone Number */}
              <div>
                <label className="block text-xs font-semibold uppercase text-gray-500 mb-1.5">
                  Phone Number (Mandatory) <span className="text-rose-500">*</span>
                </label>
                <input 
                  type="tel" 
                  value={clientPhone} 
                  onChange={(e) => setClientPhone(e.target.value)}
                  placeholder="+1 (555) 000-0000"
                  className="w-full text-sm rounded-lg border-gray-200 focus:border-salon-gold focus:ring-salon-gold p-3 bg-salon-cream border font-semibold text-salon-navy"
                  required
                />
              </div>

              {/* Date & Time */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase text-gray-500 mb-1.5">Date</label>
                  <input 
                    type="date" 
                    value={bookingDate} 
                    onChange={(e) => setBookingDate(e.target.value)}
                    className="w-full text-sm rounded-lg border-gray-200 focus:border-salon-gold focus:ring-salon-gold p-3 bg-salon-cream border"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-gray-500 mb-1.5">Time</label>
                  <input 
                    type="time" 
                    value={bookingTime} 
                    onChange={(e) => setBookingTime(e.target.value)}
                    className="w-full text-sm rounded-lg border-gray-200 focus:border-salon-gold focus:ring-salon-gold p-3 bg-salon-cream border"
                    required
                  />
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-xs font-semibold uppercase text-gray-500 mb-1.5">Styling Preferences / Notes</label>
                <textarea 
                  value={notes} 
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="E.g., Any allergies, preferred hair wash temperature, etc."
                  rows="3"
                  className="w-full text-sm rounded-lg border-gray-200 focus:border-salon-gold focus:ring-salon-gold p-3 bg-salon-cream border"
                ></textarea>
              </div>

              {/* Submit */}
              <button 
                type="submit" 
                className="w-full bg-salon-navy text-white text-sm font-semibold py-3 rounded-xl hover:bg-salon-slate transition-all duration-300 shadow-md flex items-center justify-center space-x-2 hover:gold-glow hover:border-salon-gold border border-transparent"
              >
                <Calendar size={16} className="text-salon-gold" />
                <span>Confirm Booking</span>
              </button>
            </form>
          </div>

          {/* Service Explorer */}
          <div className="lg:col-span-2 space-y-6">
            {/* Filter Pills */}
            <div className="flex items-center space-x-2 overflow-x-auto pb-2 border-b border-salon-gold/15">
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-4 py-1.5 rounded-full text-xs font-semibold tracking-wider uppercase transition-all duration-300 ${
                    categoryFilter === cat 
                      ? 'bg-salon-gold text-salon-navy font-bold shadow-md' 
                      : 'bg-white text-gray-600 hover:bg-salon-goldLight/20 border border-salon-gold/10'
                  }`}
                >
                  {cat === 'all' ? 'All Services' : cat}
                </button>
              ))}
            </div>

            {/* Services Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredServices.map(service => (
                <div key={service.id} className="bg-white rounded-2xl overflow-hidden border border-salon-gold/15 shadow-md hover:shadow-xl transition-all duration-300 flex flex-col group">
                  <div className="relative h-44 overflow-hidden">
                    <img 
                      src={service.image_url} 
                      alt={service.service_name} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-3 right-3 bg-salon-navy/80 text-salon-gold text-xs font-bold px-3 py-1 rounded-full border border-salon-gold/30">
                      {service.base_price} ETB
                    </div>
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                    <div>
                      <h4 className="font-serif font-bold text-salon-navy text-base">{service.service_name}</h4>
                      <p className="text-xs text-gray-500 mt-1 line-clamp-3 leading-relaxed">{service.description}</p>
                    </div>
                    <div className="flex items-center justify-between text-xs text-gray-400 border-t border-gray-100 pt-3">
                      <span className="flex items-center"><Clock size={13} className="mr-1 text-salon-gold" /> {service.duration_minutes} mins</span>
                      <button 
                        onClick={() => setSelectedService(service.id)} 
                        className="text-salon-gold hover:text-salon-goldDark font-semibold transition-colors uppercase tracking-wider text-[10px]"
                      >
                        Select Service
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : activeTab === 'client-queue' ? (
        <div className="max-w-3xl mx-auto space-y-8">
          <div className="text-center space-y-2">
            <h3 className="font-serif text-2xl font-bold text-salon-navy tracking-wide flex items-center justify-center">
              <Clock className="text-salon-gold mr-2" size={24} /> Salon Live Queue Tracker
            </h3>
            <p className="text-xs text-gray-500 max-w-md mx-auto">
              Follow your beauty session journey in real-time. Relax in our waiting room or track your session progress.
            </p>
          </div>

          {activeBooking ? (
            <div className="bg-white rounded-2xl p-8 border border-salon-gold/15 shadow-xl space-y-8">
              {/* Active Booking Summary */}
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-salon-cream/50 rounded-xl p-4 border border-salon-gold/10 text-xs gap-4">
                <div>
                  <span className="text-gray-400 font-bold uppercase tracking-wider text-[10px]">Current Experience</span>
                  <h4 className="text-sm font-bold text-salon-navy mt-1">
                    {activeBooking.services.map(s => {
                      const detail = services.find(x => x.id === s.service_id);
                      return detail ? detail.service_name : 'Custom Service';
                    }).join(', ') || 'Consultation'}
                  </h4>
                </div>
                <div className="text-left md:text-right">
                  <span className="text-gray-400 font-bold uppercase tracking-wider text-[10px]">Estimated Start</span>
                  <p className="text-sm font-bold text-salon-navy mt-1">{activeBooking.booking_date} @ {activeBooking.booking_time}</p>
                </div>
              </div>

              {/* Progress Steps Timeline */}
              <div className="relative pl-8 space-y-8 before:absolute before:left-3 before:top-2 before:bottom-2 before:w-[2px] before:bg-gray-100">
                {steps.map((step, idx) => {
                  const stepNum = idx + 1;
                  const currentStep = getStatusStep(activeBooking.status);
                  const isCompleted = stepNum < currentStep;
                  const isActive = stepNum === currentStep;

                  return (
                    <div key={idx} className={`relative transition-all duration-500 ${
                      isActive ? 'translate-x-1' : ''
                    }`}>
                      {/* Step marker */}
                      <span className={`absolute -left-[29px] top-1 w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold border transition-all duration-300 ${
                        isCompleted ? 'bg-salon-navy border-salon-navy text-salon-gold' :
                        isActive ? 'bg-salon-gold border-salon-gold text-salon-navy shadow-md ring-4 ring-salon-goldLight/30 animate-pulse' :
                        'bg-white border-gray-200 text-gray-400'
                      }`}>
                        {isCompleted ? '✓' : stepNum}
                      </span>

                      {/* Step content */}
                      <div className="space-y-1">
                        <h4 className={`text-xs uppercase font-extrabold tracking-wider transition-colors ${
                          isActive ? 'text-salon-gold' :
                          isCompleted ? 'text-salon-navy' :
                          'text-gray-400'
                        }`}>
                          {step.title}
                        </h4>
                        <p className={`text-xs ${
                          isActive ? 'text-gray-600 font-medium' :
                          isCompleted ? 'text-gray-500' :
                          'text-gray-400'
                        }`}>
                          {step.desc}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Step specific insights */}
              {getStatusStep(activeBooking.status) === 3 && (
                <div className="border-t border-dashed border-salon-gold/20 pt-6 flex flex-col md:flex-row gap-4 items-center bg-salon-cream/30 p-4 rounded-xl border border-salon-gold/5">
                  {(() => {
                    const stylist = stylistDetails.find(s => s.id === activeBooking.stylist_id);
                    if (!stylist) return null;
                    return (
                      <>
                        <img 
                          src={stylist.user.profile_image} 
                          alt={stylist.user.first_name} 
                          className="w-16 h-16 rounded-full object-cover border border-salon-gold" 
                        />
                        <div className="text-xs space-y-1 text-center md:text-left flex-1">
                          <span className="font-bold text-salon-gold uppercase tracking-wider text-[10px]">Stylist in Charge</span>
                          <h5 className="font-bold text-salon-navy text-sm">{stylist.user.first_name} {stylist.user.last_name}</h5>
                          <p className="text-gray-500 italic">"{stylist.bio}"</p>
                        </div>
                      </>
                    );
                  })()}
                </div>
              )}
            </div>
          ) : (
            <div className="bg-white rounded-2xl p-12 text-center border border-salon-gold/15 shadow-md">
              <Clock className="mx-auto text-salon-gold/30 mb-2" size={32} />
              <p className="text-sm text-gray-500 font-serif mb-4">You have no active salon visit right now.</p>
            </div>
          )}
        </div>
      ) : (
        /* Loyalty points and History Tab */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: Loyalty Card */}
          <div className="lg:col-span-1 space-y-6">
            <div className="glass-dark-card rounded-2xl p-6 text-white shadow-xl relative overflow-hidden">
              {/* Background Glow */}
              <div className="absolute right-0 bottom-0 w-32 h-32 bg-salon-gold/10 rounded-full blur-3xl"></div>
              
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="font-serif text-xl font-bold text-salon-gold tracking-wide">Alef Elite</h4>
                  <p className="text-[10px] tracking-widest text-salon-goldLight/70 uppercase">Loyalty Club</p>
                </div>
                <Award className="text-salon-gold" size={32} />
              </div>
              
              <div className="mt-8 mb-4">
                <span className="text-4xl font-extrabold font-serif tracking-tight text-white">{myProfile.loyalty_points}</span>
                <span className="text-xs text-salon-goldLight ml-2">Points Accumulated</span>
              </div>

              <div className="w-full bg-salon-navy rounded-full h-1.5 border border-salon-gold/20 overflow-hidden mb-2">
                <div 
                  className="bg-salon-gold h-full" 
                  style={{ width: `${Math.min(100, (myProfile.loyalty_points % 200) / 2)}%` }}
                ></div>
              </div>
              <p className="text-[10px] text-salon-goldLight/70">
                {200 - (myProfile.loyalty_points % 200)} points remaining for a free luxury treatment coupon.
              </p>
            </div>

            {/* Profile Preferences */}
            <div className="bg-white rounded-2xl p-6 border border-salon-gold/15 shadow-lg space-y-4">
              <h4 className="font-serif font-bold text-salon-navy text-sm border-b border-gray-100 pb-2 flex items-center">
                <Heart size={14} className="text-rose-500 mr-2" /> Hair Preferences
              </h4>
              <div className="space-y-3 text-xs">
                <div className="flex justify-between">
                  <span className="text-gray-500">Hair Type:</span>
                  <span className="font-semibold text-salon-navy capitalize">{myProfile.hair_type}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Hair Color / Style:</span>
                  <span className="font-semibold text-salon-navy">{myProfile.hair_color || 'Natural'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Known Allergies:</span>
                  <span className="font-semibold text-rose-600 bg-rose-50 px-2 py-0.5 rounded">{myProfile.allergies || 'None'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Total Spent:</span>
                  <span className="font-semibold text-salon-navy">{myProfile.total_spent?.toFixed(2) || '0.00'} ETB</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Appointment History & Rating Component */}
          <div className="lg:col-span-2 space-y-6">
            <h3 className="font-serif text-lg font-bold text-salon-navy flex items-center">
              <Calendar size={18} className="text-salon-gold mr-2" /> Appointment History & Ratings
            </h3>
            
            <div className="space-y-4">
              {myBookings.length === 0 ? (
                <div className="bg-white rounded-2xl p-8 text-center border border-dashed border-salon-gold/30">
                  <p className="text-sm text-gray-500">No appointments logged yet. Go ahead and reserve your first experience!</p>
                </div>
              ) : (
                myBookings.map(book => {
                  const stylist = stylistDetails.find(s => s.id === book.stylist_id || s.user_id === book.stylist_id) || { user: { first_name: 'Specialist', last_name: '' } };
                  const bServices = book.services.map(s => {
                    const found = services.find(x => x.id === s.service_id);
                    return found ? found.service_name : 'Custom Service';
                  });

                  const existingReview = reviews.find(r => r.bookingId === book.id);
                  const isCompletedOrCheckedOut = book.status === 'completed' || book.status === 'checked-out';
                  const currentRating = (ratingStates[book.id]?.rating) || 5;
                  const currentComment = (ratingStates[book.id]?.comment) || '';

                  return (
                    <div key={book.id} className="bg-white rounded-2xl p-5 border border-salon-gold/15 shadow-sm hover:shadow-md transition-all duration-300 space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="space-y-1">
                          <div className="flex items-center space-x-2">
                            <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
                              book.status === 'completed' || book.status === 'checked-out' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                              book.status === 'confirmed' ? 'bg-blue-50 text-blue-700 border border-blue-200' :
                              book.status === 'cancelled' ? 'bg-rose-50 text-rose-700 border border-rose-200' :
                              'bg-amber-50 text-amber-700 border border-amber-200'
                            }`}>
                              {book.status}
                            </span>
                            <span className="text-xs text-gray-400">{book.booking_date} @ {book.booking_time}</span>
                          </div>
                          <h4 className="text-sm font-semibold text-salon-navy">{bServices.join(', ') || 'Salon Service'}</h4>
                          <p className="text-xs text-gray-500">Stylist: {stylist.user.first_name} {stylist.user.last_name}</p>
                        </div>
                        
                        {book.status === 'pending' && (
                          <button 
                            onClick={() => cancelBooking(book.id)} 
                            className="text-rose-600 hover:text-rose-800 text-xs font-semibold transition-colors"
                          >
                            Cancel
                          </button>
                        )}
                      </div>

                      {/* STYLIST RATING SECTION FOR COMPLETED APPOINTMENTS */}
                      {isCompletedOrCheckedOut && (
                        <div className="mt-3 border-t border-salon-gold/10 pt-3">
                          {existingReview ? (
                            <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-3 text-xs flex items-center justify-between">
                              <div className="space-y-1">
                                <div className="flex items-center space-x-2">
                                  <div className="flex text-amber-400">
                                    {[1, 2, 3, 4, 5].map(star => (
                                      <Star key={star} size={14} fill={star <= existingReview.rating ? "currentColor" : "none"} />
                                    ))}
                                  </div>
                                  <span className="font-bold text-amber-900">{existingReview.rating}.0 / 5.0 Stars</span>
                                </div>
                                {existingReview.comment && (
                                  <p className="text-gray-600 italic text-[11px]">"{existingReview.comment}"</p>
                                )}
                              </div>
                              <span className="text-[10px] text-emerald-800 font-bold bg-emerald-100 border border-emerald-200 px-2.5 py-1 rounded-full flex items-center space-x-1">
                                <CheckCircle2 size={12} />
                                <span>Rating Submitted</span>
                              </span>
                            </div>
                          ) : (
                            <div className="bg-salon-cream/50 border border-salon-gold/20 rounded-xl p-4 space-y-3">
                              <div className="flex items-center justify-between">
                                <div>
                                  <h5 className="font-serif text-xs font-bold text-salon-navy flex items-center space-x-1">
                                    <Star size={14} className="text-salon-gold fill-salon-gold" />
                                    <span>Rate your Stylist & Nominate for Employee Awards</span>
                                  </h5>
                                  <p className="text-[10px] text-gray-500">Your feedback helps award Employee of the Month!</p>
                                </div>

                                {/* Star Buttons */}
                                <div className="flex space-x-1 text-salon-gold">
                                  {[1, 2, 3, 4, 5].map(star => (
                                    <button
                                      key={star}
                                      type="button"
                                      onClick={() => handleStarClick(book.id, star)}
                                      className="p-1 hover:scale-125 transition-transform"
                                    >
                                      <Star size={18} fill={star <= currentRating ? "currentColor" : "none"} />
                                    </button>
                                  ))}
                                </div>
                              </div>

                              <div className="flex space-x-2">
                                <input
                                  type="text"
                                  placeholder="Write a brief compliment or feedback for your stylist..."
                                  value={currentComment}
                                  onChange={(e) => handleCommentChange(book.id, e.target.value)}
                                  className="flex-1 bg-white border border-gray-200 rounded-lg p-2 text-xs text-salon-navy focus:outline-none focus:border-salon-gold"
                                />
                                <button
                                  type="button"
                                  disabled={submittingRatingId === book.id}
                                  onClick={() => handleRatingSubmit(book.id, book.stylist_id)}
                                  className="px-4 py-2 bg-salon-navy text-salon-gold font-bold text-xs rounded-lg hover:bg-salon-slate transition-all shadow flex items-center space-x-1"
                                >
                                  <ThumbsUp size={13} />
                                  <span>{submittingRatingId === book.id ? 'Submitting...' : 'Submit Rating'}</span>
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
