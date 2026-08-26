import React, { useState } from 'react';
import { useSalon } from '../context/SalonContext';
import { 
  Calendar, Scissors, Package, CheckSquare, Plus, Trash2, 
  User, ShieldAlert, Award, DollarSign, ListOrdered, CheckCircle, Trophy, Star, Medal
} from 'lucide-react';
import { calculateStylistAwards } from '../utils/awards';

export default function StylistInterface({ activeTab }) {
  const { 
    bookings, 
    services, 
    products, 
    stylists, 
    users, 
    clientProfiles,
    saveStylistSessionDetails,
    currentUser,
    commissions,
    transactions,
    notifications,
    clearNotifications,
    acceptStylistTask,
    reviews
  } = useSalon();

  // Find this user's stylist ID
  const myStylistRecord = stylists.find(s => s.user_id === currentUser.id);
  const myStylistId = myStylistRecord ? myStylistRecord.id : null;

  // Active Session Editor states
  const [editingBookingId, setEditingBookingId] = useState(null);
  const [activeServices, setActiveServices] = useState([]);
  const [activeProducts, setActiveProducts] = useState([]);
  const [selectedServiceId, setSelectedServiceId] = useState('');
  const [selectedProductId, setSelectedProductId] = useState('');
  const [productQuantity, setProductQuantity] = useState(1);

  if (!myStylistId) {
    return (
      <div className="bg-amber-50 border border-amber-300 text-amber-800 p-6 rounded-2xl max-w-lg mx-auto text-center shadow">
        <ShieldAlert className="mx-auto text-amber-500 mb-2" size={32} />
        <h4 className="font-serif font-bold text-base">Profile Setup Required</h4>
        <p className="text-xs text-amber-700 mt-1">
          This user profile is not mapped to a Stylist Record. Please select Elena Rostova from the "Simulate Role" dropdown in the header to view the stylist dashboard.
        </p>
      </div>
    );
  }

  // Filter bookings assigned to this stylist
  const myBookings = bookings.filter(b => b.stylist_id === myStylistId && b.status !== 'cancelled');

  // Split bookings by status
  const activeTasks = myBookings.filter(b => b.status === 'in-progress' || b.status === 'arrived' || b.status === 'assigned' || b.status === 'confirmed');
  const upcomingBookings = myBookings.filter(b => b.status === 'pending');
  const completedTasks = myBookings.filter(b => b.status === 'completed' || b.status === 'checked-out');

  // Filter pending notifications for this stylist
  const myNotifications = notifications.filter(n => n.stylist_id === myStylistId);

  // Find earnings
  const myCommissions = commissions.filter(c => c.stylist_id === myStylistId);
  const totalEarnings = myCommissions.reduce((acc, c) => acc + c.commission_amount, 0);

  // Awards & Ratings for this stylist
  const { stylistStats } = calculateStylistAwards(reviews, stylists, users);
  const myStat = stylistStats.find(s => s.id === myStylistId || s.userId === currentUser.id) || {
    avgRating: 5.0,
    totalReviews: 0,
    isEmpOfWeek: false,
    isEmpOfMonth: false,
    comments: []
  };
  const myReviews = reviews.filter(r => r.stylistId === myStylistId || r.stylistId === currentUser.id);

  const startSessionEdit = (booking) => {
    setEditingBookingId(booking.id);
    setActiveServices(booking.services.map(s => ({ ...s })));
    setActiveProducts(booking.products ? booking.products.map(p => ({ ...p })) : []);
  };

  const addServiceToSession = () => {
    if (!selectedServiceId) return;
    const serv = services.find(s => s.id === selectedServiceId);
    if (!serv) return;

    // Check if already in list
    if (activeServices.find(s => s.service_id === selectedServiceId)) {
      alert('Service already added to session.');
      return;
    }

    setActiveServices([...activeServices, {
      service_id: selectedServiceId,
      quantity: 1,
      unit_price: serv.base_price,
      discount_percentage: 0,
      total_price: serv.base_price
    }]);
    setSelectedServiceId('');
  };

  const addProductToSession = () => {
    if (!selectedProductId) return;
    const prod = products.find(p => p.id === selectedProductId);
    if (!prod) return;

    const existing = activeProducts.find(p => p.product_id === selectedProductId);
    if (existing) {
      setActiveProducts(activeProducts.map(p => p.product_id === selectedProductId 
        ? { ...p, quantity: p.quantity + parseInt(productQuantity) } 
        : p
      ));
    } else {
      setActiveProducts([...activeProducts, {
        product_id: selectedProductId,
        quantity: parseInt(productQuantity),
        unit_price: prod.selling_price,
        total_price: prod.selling_price * parseInt(productQuantity)
      }]);
    }
    setSelectedProductId('');
    setProductQuantity(1);
  };

  const removeService = (serviceId) => {
    setActiveServices(activeServices.filter(s => s.service_id !== serviceId));
  };

  const removeProduct = (productId) => {
    setActiveProducts(activeProducts.filter(p => p.product_id !== productId));
  };

  const submitToCheckout = () => {
    if (activeServices.length === 0) {
      alert('You must add at least one service to complete the session.');
      return;
    }

    saveStylistSessionDetails(editingBookingId, activeServices, activeProducts);
    setEditingBookingId(null);
    alert('Session logged! The booking has been sent to Cashier Checkout queue.');
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-12">
      {activeTab === 'stylist-bookings' ? (
        <div className="space-y-6">
          {/* Toast Notification Banner */}
          {myNotifications.length > 0 && (
            <div className="bg-salon-navy border border-salon-gold/50 text-white p-4 rounded-xl flex justify-between items-center animate-pulse shadow-lg">
              <div className="flex items-center space-x-3">
                <span className="w-2.5 h-2.5 rounded-full bg-salon-gold animate-ping"></span>
                <div className="text-xs">
                  <span className="font-bold text-salon-gold uppercase tracking-wider block">New Task Assignment</span>
                  <span className="text-gray-300 font-medium">{myNotifications[0].message}</span>
                </div>
              </div>
              <button 
                type="button"
                onClick={() => clearNotifications(myStylistId)}
                className="text-[10px] font-bold text-salon-gold hover:text-white border border-salon-gold/30 px-3 py-1.5 rounded-lg transition-colors"
              >
                Dismiss
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Bookings Queue Column */}
            <div className="lg:col-span-2 space-y-8">
              {/* My Active Tasks (In the Chair) */}
              <div className="space-y-4">
                <h3 className="font-serif text-lg font-bold text-salon-navy flex items-center">
                  <Scissors className="text-salon-gold mr-2" size={18} /> My Active Tasks (In the Chair)
                </h3>
                {activeTasks.length === 0 ? (
                  <div className="bg-white rounded-2xl p-8 text-center border border-dashed border-salon-gold/30 text-xs text-gray-500">
                    No active clients in progress. When a cashier or frontdesk operator assigns a client to you, they will appear here.
                  </div>
                ) : (
                  activeTasks.map(booking => {
                    const clientUser = users.find(u => u.id === booking.client_id) || {};
                    const clientProfile = clientProfiles.find(p => p.user_id === booking.client_id) || {};
                    const bServices = booking.services.map(s => {
                      const serv = services.find(x => x.id === s.service_id);
                      return serv ? serv.service_name : 'Custom Service';
                    });

                    const isDispatched = booking.status !== 'in-progress';

                    return (
                      <div key={booking.id} className={`bg-white rounded-2xl p-6 border-2 shadow-md transition-all ${isDispatched ? 'border-amber-500 bg-amber-50/10 ring-2 ring-amber-400/30' : 'border-salon-gold/30'}`}>
                        <div className="flex flex-wrap justify-between items-center gap-4 mb-4">
                          <div className="flex items-center space-x-3">
                            <img 
                              src={clientUser.profile_image || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop'} 
                              alt={clientUser.first_name} 
                              className="w-12 h-12 rounded-full object-cover border border-salon-gold/30"
                            />
                            <div>
                              <h4 className="font-semibold text-salon-navy text-sm">
                                {booking.client_name || `${clientUser.first_name || 'Client'} ${clientUser.last_name || ''}`.trim()}
                              </h4>
                              <div className="flex items-center space-x-2 mt-0.5">
                                <span className="text-[10px] text-gray-400">Time: {booking.booking_time}</span>
                                {isDispatched ? (
                                  <span className="text-[9px] font-extrabold uppercase px-2.5 py-0.5 rounded bg-rose-500 text-white shadow-sm animate-pulse">
                                    🛎️ Newly Dispatched Task
                                  </span>
                                ) : (
                                  <span className="text-[9px] font-extrabold uppercase px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 border border-emerald-300">
                                    In the Chair
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          {editingBookingId !== booking.id && (
                            isDispatched ? (
                              <button
                                type="button"
                                onClick={() => {
                                  acceptStylistTask(booking.id);
                                  startSessionEdit(booking);
                                }}
                                className="bg-salon-gold hover:bg-salon-gold-light gold-gradient text-salon-navy font-extrabold text-xs px-5 py-2.5 rounded-xl shadow-md hover:scale-105 transition-all flex items-center space-x-1.5"
                              >
                                <Scissors size={14} />
                                <span>Accept Task &amp; Start Service</span>
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => startSessionEdit(booking)}
                                className="bg-salon-navy hover:bg-salon-slate text-white text-[11px] font-bold px-4 py-2 rounded-xl transition-all shadow-sm"
                              >
                                Manage Session Details
                              </button>
                            )
                          )}
                        </div>

                        {/* Client Card info */}
                        <div className="bg-salon-cream/60 rounded-xl p-4 text-xs space-y-2 border border-salon-gold/5 mb-4">
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <span className="text-gray-400 uppercase tracking-wider text-[9px] font-bold font-serif">Hair Profile:</span>
                              <p className="font-medium text-salon-navy mt-0.5 capitalize">{clientProfile.hair_type || 'Unknown'} | {clientProfile.hair_color || 'Unknown'}</p>
                            </div>
                            <div>
                              <span className="text-gray-400 uppercase tracking-wider text-[9px] font-bold font-serif text-rose-500">Allergies:</span>
                              <p className="font-medium text-rose-600 mt-0.5">{clientProfile.allergies || 'None'}</p>
                            </div>
                          </div>
                          {booking.notes && (
                            <div>
                              <span className="text-gray-400 uppercase tracking-wider text-[9px] font-bold font-serif">Client Notes:</span>
                              <p className="text-gray-600 mt-0.5 italic">"{booking.notes}"</p>
                            </div>
                          )}
                          <div>
                            <span className="text-gray-400 uppercase tracking-wider text-[9px] font-bold font-serif">Services Selection:</span>
                            <p className="font-medium text-salon-navy mt-0.5">{bServices.join(', ') || 'No services pre-selected (Walk-in)'}</p>
                          </div>
                        </div>

                        {/* Editing Block inside Card */}
                        {editingBookingId === booking.id && (
                          <div className="border-t border-dashed border-salon-gold/25 pt-4 mt-4 space-y-6">
                            <h5 className="font-serif font-bold text-salon-navy text-xs uppercase tracking-wider flex items-center">
                              <Scissors size={14} className="text-salon-gold mr-1.5" /> Session Builder
                            </h5>

                            {/* Services Selector */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                              <select 
                                value={selectedServiceId} 
                                onChange={(e) => setSelectedServiceId(e.target.value)}
                                className="md:col-span-2 text-xs rounded-lg border-gray-200 p-2.5 bg-salon-cream border"
                              >
                                <option value="">Add service performed...</option>
                                {services.filter(s => s.is_active).map(s => (
                                  <option key={s.id} value={s.id}>{s.service_name} ({s.base_price} ETB)</option>
                                ))}
                              </select>
                              <button 
                                type="button" 
                                onClick={addServiceToSession}
                                className="bg-salon-navy text-white text-xs font-semibold py-2 px-4 rounded-lg hover:bg-salon-slate transition-colors"
                              >
                                Add Service
                              </button>
                            </div>

                            {/* Products Selector */}
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-2">
                              <select 
                                value={selectedProductId} 
                                onChange={(e) => setSelectedProductId(e.target.value)}
                                className="md:col-span-2 text-xs rounded-lg border-gray-200 p-2.5 bg-salon-cream border"
                              >
                                <option value="">Add retail product used/sold...</option>
                                {products.filter(p => p.is_active).map(p => (
                                  <option key={p.id} value={p.id}>{p.product_name} ({p.selling_price} ETB)</option>
                                ))}
                              </select>
                              <input 
                                type="number" 
                                min="1" 
                                value={productQuantity} 
                                onChange={(e) => setProductQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                                className="text-xs rounded-lg border-gray-200 p-2.5 bg-salon-cream border text-center"
                              />
                              <button 
                                type="button" 
                                onClick={addProductToSession}
                                className="bg-salon-navy text-white text-xs font-semibold py-2 px-4 rounded-lg hover:bg-salon-slate transition-colors"
                              >
                                Add Product
                              </button>
                            </div>

                            {/* Session Items Summary */}
                            <div className="space-y-2">
                              <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Services list</span>
                              {activeServices.length === 0 ? (
                                <p className="text-xs text-gray-400 italic">No services added.</p>
                              ) : (
                                activeServices.map(s => {
                                  const detail = services.find(x => x.id === s.service_id);
                                  return (
                                    <div key={s.service_id} className="flex justify-between items-center bg-salon-cream/40 p-2 rounded-lg text-xs">
                                      <span className="font-semibold text-salon-navy">{detail?.service_name}</span>
                                      <div className="flex items-center space-x-3">
                                        <span className="font-medium text-gray-500">{s.unit_price} ETB</span>
                                        <button onClick={() => removeService(s.service_id)} className="text-rose-500 hover:text-rose-700">
                                          <Trash2 size={14} />
                                        </button>
                                      </div>
                                    </div>
                                  );
                                })
                              )}
                            </div>

                            <div className="space-y-2">
                              <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Products list</span>
                              {activeProducts.length === 0 ? (
                                <p className="text-xs text-gray-400 italic">No products added.</p>
                              ) : (
                                activeProducts.map(p => {
                                  const detail = products.find(x => x.id === p.product_id);
                                  return (
                                    <div key={p.product_id} className="flex justify-between items-center bg-salon-cream/40 p-2 rounded-lg text-xs">
                                      <span className="font-semibold text-salon-navy">{detail?.product_name} <span className="text-gray-400">(x{p.quantity})</span></span>
                                      <div className="flex items-center space-x-3">
                                        <span className="font-medium text-gray-500">{p.total_price} ETB</span>
                                        <button onClick={() => removeProduct(p.product_id)} className="text-rose-500 hover:text-rose-700">
                                          <Trash2 size={14} />
                                        </button>
                                      </div>
                                    </div>
                                  );
                                })
                              )}
                            </div>

                            <div className="flex space-x-2 pt-2 border-t border-gray-100">
                              <button
                                onClick={submitToCheckout}
                                className="flex-1 bg-salon-gold text-salon-navy text-xs font-extrabold py-3 rounded-xl hover:scale-[1.01] transition-all text-center gold-gradient shadow-md flex items-center justify-center space-x-2"
                              >
                                <CheckCircle size={16} />
                                <span>Finish Job &amp; Send Task to Cashier for Billing</span>
                              </button>
                              <button
                                onClick={() => setEditingBookingId(null)}
                                className="bg-gray-100 text-gray-600 text-xs font-bold py-2.5 px-4 rounded-xl hover:bg-gray-200 transition-colors"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>

              {/* Upcoming Schedule (Confirmed / Pending / Arrived) */}
              <div className="space-y-4">
                <h3 className="font-serif text-lg font-bold text-salon-navy flex items-center">
                  <Calendar className="text-salon-gold mr-2" size={18} /> Today's Scheduled & Arrived Queue
                </h3>
                {upcomingBookings.length === 0 ? (
                  <div className="bg-white rounded-2xl p-8 text-center border border-dashed border-salon-gold/30 text-xs text-gray-500">
                    No upcoming appointments scheduled or waiting.
                  </div>
                ) : (
                  upcomingBookings.map(booking => {
                    const clientUser = users.find(u => u.id === booking.client_id) || {};
                    const bServices = booking.services.map(s => {
                      const serv = services.find(x => x.id === s.service_id);
                      return serv ? serv.service_name : 'Custom Service';
                    });

                    return (
                      <div key={booking.id} className="bg-white rounded-2xl p-4 border border-salon-gold/10 shadow-sm flex justify-between items-center text-xs">
                        <div>
                          <div className="flex items-center space-x-2">
                            <span className="font-semibold text-salon-navy">{clientUser.first_name} {clientUser.last_name}</span>
                            <span className={`px-2 py-0.5 rounded text-[8px] font-bold uppercase ${
                              booking.status === 'arrived' ? 'bg-amber-100 text-amber-800 border border-amber-200' :
                              booking.status === 'confirmed' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' :
                              'bg-slate-100 text-slate-700 border border-slate-200'
                            }`}>
                              {booking.status}
                            </span>
                          </div>
                          <p className="text-gray-400 mt-0.5">{booking.booking_time}</p>
                          <p className="text-gray-500 mt-1 line-clamp-1">Services: {bServices.join(', ')}</p>
                        </div>
                        <div className="flex items-center space-x-3">
                          <span className="text-gray-400 italic text-[10px] hidden sm:inline">
                            {booking.status === 'arrived' ? 'Waiting in salon...' : 'Assigned to you'}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              acceptStylistTask(booking.id);
                              startSessionEdit(booking);
                            }}
                            className="bg-salon-gold hover:bg-salon-gold-light gold-gradient text-salon-navy px-4 py-2.5 rounded-xl text-xs font-extrabold shadow-md hover:scale-105 transition-all flex items-center space-x-1.5"
                          >
                            <Scissors size={14} />
                            <span>Accept Task &amp; Start Service</span>
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* My Completed Tasks (Completed / Checked Out) */}
              <div className="space-y-4">
                <h3 className="font-serif text-lg font-bold text-salon-navy flex items-center">
                  <CheckSquare className="text-salon-gold mr-2" size={18} /> Today's Completed Tasks
                </h3>
                {completedTasks.length === 0 ? (
                  <div className="bg-white rounded-2xl p-8 text-center border border-dashed border-salon-gold/30 text-xs text-gray-500">
                    No completed tasks logged today.
                  </div>
                ) : (
                  completedTasks.map(booking => {
                    const clientUser = users.find(u => u.id === booking.client_id) || {};
                    const bServices = booking.services.map(s => {
                      const serv = services.find(x => x.id === s.service_id);
                      return serv ? serv.service_name : 'Custom Service';
                    });

                    return (
                      <div key={booking.id} className="bg-white rounded-2xl p-4 border border-emerald-100 bg-emerald-50/10 shadow-sm flex justify-between items-center text-xs">
                        <div>
                          <div className="flex items-center space-x-2">
                            <span className="font-semibold text-salon-navy">{clientUser.first_name} {clientUser.last_name}</span>
                            <span className={`px-2 py-0.5 rounded text-[8px] uppercase font-bold ${
                              booking.status === 'checked-out' ? 'bg-emerald-100 text-emerald-800' : 'bg-blue-100 text-blue-800'
                            }`}>
                              {booking.status === 'checked-out' ? 'Checked Out / Paid' : 'Session Completed'}
                            </span>
                          </div>
                          <p className="text-gray-400 mt-0.5">{booking.booking_time}</p>
                          <p className="text-gray-500 mt-1 line-clamp-1">Services: {bServices.join(', ')}</p>
                        </div>
                        <div className="flex items-center text-emerald-600 font-bold space-x-1">
                          <CheckCircle size={14} />
                          <span className="text-[10px] uppercase">Done</span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Right Column: Stylist Info and Bio */}
            <div className="lg:col-span-1 space-y-6">
              <div className="bg-white rounded-2xl p-6 border border-salon-gold/15 shadow-xl text-center space-y-4">
                <img 
                  src={currentUser.profile_image} 
                  alt={currentUser.first_name} 
                  className="w-20 h-20 rounded-full mx-auto object-cover border-2 border-salon-gold/50 shadow"
                />
                <div>
                  <h4 className="font-serif font-bold text-salon-navy text-base">{currentUser.first_name} {currentUser.last_name}</h4>
                  <p className="text-[10px] text-salon-gold font-bold uppercase tracking-wider mt-0.5">Styling Specialist</p>
                </div>

                {/* AWARD BADGES */}
                <div className="space-y-1.5 pt-1">
                  {myStat.isEmpOfMonth && (
                    <div className="bg-gradient-to-r from-amber-500 to-amber-600 text-salon-navy text-[11px] font-extrabold px-3 py-1.5 rounded-xl shadow flex items-center justify-center space-x-1">
                      <Trophy size={14} />
                      <span>🏆 Employee of the Month Winner!</span>
                    </div>
                  )}
                  {myStat.isEmpOfWeek && (
                    <div className="bg-gradient-to-r from-emerald-500 to-emerald-600 text-white text-[11px] font-extrabold px-3 py-1.5 rounded-xl shadow flex items-center justify-center space-x-1">
                      <Medal size={14} />
                      <span>⭐ Employee of the Week Winner!</span>
                    </div>
                  )}
                </div>

                <p className="text-xs text-gray-500 italic leading-relaxed">
                  "{myStylistRecord.bio}"
                </p>

                <div className="bg-salon-cream py-3 px-4 rounded-xl text-xs text-left space-y-2 border border-salon-gold/10">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Experience:</span>
                    <span className="font-bold text-salon-navy">{myStylistRecord.experience_years} Years</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">Client Rating:</span>
                    <span className="font-bold text-amber-600 flex items-center space-x-1">
                      <Star size={14} fill="currentColor" />
                      <span>{myStat.avgRating} ({myStat.totalReviews} reviews)</span>
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Shift Hours:</span>
                    <span className="font-bold text-salon-navy">{myStylistRecord.working_hours_start} - {myStylistRecord.working_hours_end}</span>
                  </div>
                </div>

                {/* RECENT CLIENT FEEDBACK */}
                <div className="border-t border-gray-100 pt-3 text-left space-y-2">
                  <h5 className="font-serif text-xs font-bold text-salon-navy uppercase tracking-wider flex items-center justify-between">
                    <span>Recent Client Reviews</span>
                    <Star size={13} className="text-salon-gold fill-salon-gold" />
                  </h5>
                  {myReviews.length === 0 ? (
                    <p className="text-[11px] text-gray-400 italic">No client reviews logged yet.</p>
                  ) : (
                    <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
                      {myReviews.map(r => (
                        <div key={r.id} className="bg-salon-cream/50 p-2.5 rounded-lg border border-salon-gold/10 text-[11px] space-y-1">
                          <div className="flex justify-between items-center text-amber-500 font-bold">
                            <div className="flex">
                              {[1, 2, 3, 4, 5].map(star => (
                                <Star key={star} size={11} fill={star <= r.rating ? "currentColor" : "none"} />
                              ))}
                            </div>
                            <span className="text-gray-400 text-[9px]">{new Date(r.createdAt || r.created_at).toLocaleDateString()}</span>
                          </div>
                          {r.comment && <p className="text-gray-600 italic">"{r.comment}"</p>}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Stylist Earnings Tab */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Summary Card */}
          <div className="lg:col-span-1">
            <div className="glass-dark-card rounded-2xl p-6 text-white shadow-xl">
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="font-serif text-lg text-salon-gold font-bold tracking-wide">Personal Earnings</h4>
                  <p className="text-[10px] tracking-widest text-salon-goldLight/70 uppercase">Stylist Payroll</p>
                </div>
                <DollarSign className="text-salon-gold" size={28} />
              </div>
              
              <div className="mt-8">
                <span className="text-4xl font-extrabold font-serif tracking-tight text-white">{totalEarnings.toFixed(2)} ETB</span>
                <span className="text-xs text-salon-goldLight ml-2">Total Commissions</span>
              </div>

              <div className="bg-salon-navy/60 p-4 rounded-xl border border-salon-gold/15 mt-6 text-xs space-y-2">
                <div className="flex justify-between text-gray-300">
                  <span>Pending Payroll:</span>
                  <span className="font-semibold text-salon-gold">{myCommissions.filter(c => c.payment_status === 'pending').reduce((acc, c) => acc + c.commission_amount, 0).toFixed(2)} ETB</span>
                </div>
                <div className="flex justify-between text-gray-300">
                  <span>Paid Commissions:</span>
                  <span className="font-semibold text-emerald-400">{myCommissions.filter(c => c.payment_status === 'paid').reduce((acc, c) => acc + c.commission_amount, 0).toFixed(2)} ETB</span>
                </div>
              </div>
            </div>
          </div>

          {/* Earnings ledger table */}
          <div className="lg:col-span-2 space-y-6">
            <h3 className="font-serif text-lg font-bold text-salon-navy flex items-center">
              <ListOrdered className="text-salon-gold mr-2" size={18} /> Commissions Breakdown
            </h3>

            <div className="bg-white rounded-2xl border border-salon-gold/15 shadow-md overflow-hidden">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-salon-cream border-b border-salon-gold/10 text-salon-navy font-bold uppercase tracking-wider text-[10px]">
                    <th className="p-4">Transaction Date</th>
                    <th className="p-4">Appointment details</th>
                    <th className="p-4 text-right">Commission Amount</th>
                    <th className="p-4 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {myCommissions.length === 0 ? (
                    <tr>
                      <td colSpan="4" className="p-6 text-center text-gray-500 italic">No commissions logged yet. Check out completed bookings to earn.</td>
                    </tr>
                  ) : (
                    myCommissions.map(comm => {
                      const transaction = transactions.find(t => t.id === comm.transaction_id) || {};
                      const booking = bookings.find(b => b.id === comm.booking_id) || { services: [] };
                      const bServs = booking.services.map(s => {
                        const found = services.find(x => x.id === s.service_id);
                        return found ? found.service_name : 'Service';
                      });

                      return (
                        <tr key={comm.id} className="hover:bg-salon-cream/30 transition-colors">
                          <td className="p-4 font-medium text-gray-500">
                            {transaction.transaction_date ? new Date(transaction.transaction_date).toLocaleDateString() : 'Pending'}
                          </td>
                          <td className="p-4">
                            <span className="font-semibold text-salon-navy">{bServs.join(', ')}</span>
                          </td>
                          <td className="p-4 text-right font-semibold text-salon-navy">
                            {comm.commission_amount.toFixed(2)} ETB
                          </td>
                          <td className="p-4 text-center">
                            <span className={`px-2 py-0.5 rounded-full font-bold uppercase text-[9px] ${
                              comm.payment_status === 'paid' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-amber-50 text-amber-700 border border-amber-100'
                            }`}>
                              {comm.payment_status}
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
