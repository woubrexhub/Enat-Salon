import React, { useState } from 'react';
import { useSalon } from '../context/SalonContext';
import ClientCRM from './ClientCRM';
import { 
  TrendingUp, Scissors, Package, Users, Plus, Phone, Calendar,
  Trash2, Edit, CheckCircle, ShieldAlert, Award, FileText, Trophy, Medal, Star, ThumbsUp 
} from 'lucide-react';
import { calculateStylistAwards } from '../utils/awards';

export default function AdminDashboard({ activeTab }) {
  const { 
    services, 
    products, 
    stylists, 
    users, 
    bookings, 
    transactions, 
    commissions, 
    reviews,
    saveService,
    deleteService,
    saveProduct,
    adjustProductInventory,
    deleteProduct,
    commissionRates,
    updateStylistCommissionRate,
    payStylistCommissions,
    assignStylistToBooking,
    checkInClient,
    cancelBooking,
    registerStylist
  } = useSalon();

  // CRUD MODALS / SUB-STATES
  // Services
  const [editingService, setEditingService] = useState(null);
  const [serviceForm, setServiceForm] = useState({ id: '', service_name: '', description: '', base_price: 0, duration_minutes: 30, category: 'haircut', image_url: '' });
  const [customCategories, setCustomCategories] = useState([]);
  // Products
  const [editingProduct, setEditingProduct] = useState(null);
  const [productForm, setProductForm] = useState({ id: '', product_name: '', description: '', purchase_price: 0, selling_price: 0, quantity_in_stock: 0, unit: 'pcs', category: 'shampoo', barcode: '', expiry_date: '', image_url: '' });
  const [adjustingProductId, setAdjustingProductId] = useState(null);
  const [adjustAmount, setAdjustAmount] = useState(0);
  const [adjustReason, setAdjustReason] = useState('Stock delivery');
  // Stylist commission rates edit
  const [selectedStylistId, setSelectedStylistId] = useState(stylists[0]?.id || '');
  const [selectedServiceId, setSelectedServiceId] = useState(services[0]?.id || '');
  const [rateValue, setRateValue] = useState(30);
  
  // Stylist Registration
  const [registeringStylist, setRegisteringStylist] = useState(false);
  const [stylistForm, setStylistForm] = useState({ first_name: '', last_name: '', username: '', password: '', phone: '', email: '' });

  // Calculate Employee Awards and Stylist Leaderboard
  const { empOfWeek, empOfMonth, stylistStats } = calculateStylistAwards(reviews, stylists, users);

  const allCategories = Array.from(new Set([
    'haircut',
    'coloring',
    'treatment',
    'special',
    ...customCategories,
    ...services.map(s => s.category)
  ]));

  // Compute analytics
  const totalRevenue = transactions.reduce((acc, t) => acc + t.total_amount, 0);
  const totalBookings = bookings.length;
  
  // Total Inventory valuation: sum of selling_price * stock
  const totalInventoryValue = products.reduce((acc, p) => acc + (p.selling_price * p.quantity_in_stock), 0);

  // Count active stylists
  const activeStylistCount = stylists.filter(s => s.is_available).length;

  const stylistDetails = stylists.map(s => {
    const user = users.find(u => u.id === s.user_id) || {};
    return { ...s, user };
  });

  // Category distributions
  const servicePopularity = {};
  bookings.forEach(b => {
    b.services.forEach(s => {
      servicePopularity[s.service_id] = (servicePopularity[s.service_id] || 0) + 1;
    });
  });

  // Top services names/counts
  const topServices = Object.entries(servicePopularity)
    .map(([id, count]) => {
      const serv = services.find(x => x.id === id);
      return {
        name: serv ? serv.service_name : 'Custom Service',
        count
      };
    })
    .sort((a, b) => b.count - a.count)
    .slice(0, 4);

  // Stylist details with ratings/commissions
  const stylistCommsSummary = stylists.map(stylist => {
    const user = users.find(u => u.id === stylist.user_id) || {};
    const stylistCommissions = commissions.filter(c => c.stylist_id === stylist.id);
    const totalEarned = stylistCommissions.reduce((acc, c) => acc + c.commission_amount, 0);
    const pendingPay = stylistCommissions.filter(c => c.payment_status === 'pending').reduce((acc, c) => acc + c.commission_amount, 0);
    
    return {
      ...stylist,
      name: `${user.first_name} ${user.last_name}`,
      totalEarned,
      pendingPay
    };
  });

  // Trigger service save
  const handleServiceSubmit = (e) => {
    e.preventDefault();
    saveService({
      ...serviceForm,
      base_price: parseFloat(serviceForm.base_price),
      duration_minutes: parseInt(serviceForm.duration_minutes)
    });
    setEditingService(null);
    setServiceForm({ id: '', service_name: '', description: '', base_price: 0, duration_minutes: 30, category: 'haircut', image_url: '' });
  };

  // Trigger product save
  const handleProductSubmit = (e) => {
    e.preventDefault();
    saveProduct({
      ...productForm,
      purchase_price: parseFloat(productForm.purchase_price),
      selling_price: parseFloat(productForm.selling_price),
    });
    setEditingProduct(null);
    setProductForm({ id: '', product_name: '', description: '', purchase_price: 0, selling_price: 0, quantity_in_stock: 0, unit: 'pcs', category: 'shampoo', barcode: '', expiry_date: '', image_url: '' });
  };

  const handleAdjustInventorySubmit = (e) => {
    e.preventDefault();
    adjustProductInventory(adjustingProductId, adjustAmount, adjustReason);
    setAdjustingProductId(null);
    setAdjustAmount(0);
  };

  const handleRateSubmit = (e) => {
    e.preventDefault();
    updateStylistCommissionRate(selectedStylistId, selectedServiceId, 'percentage', rateValue);
    alert('Stylist commission rate saved!');
  };

  const handleRegisterStylistSubmit = async (e) => {
    e.preventDefault();
    try {
      await registerStylist(stylistForm);
      setRegisteringStylist(false);
      setStylistForm({ first_name: '', last_name: '', username: '', password: '', phone: '', email: '' });
      alert('Stylist registered successfully!');
    } catch (error) {
      // The error is already alerted from SalonContext.jsx
    }
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-12">
      {/* 1. ANALYTICS DASHBOARD VIEW */}
      {activeTab === 'dashboard' && (
        <div className="space-y-8">
          {/* Card metrics */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {/* Revenue */}
            <div className="bg-white rounded-2xl p-6 border border-salon-gold/15 shadow-sm">
              <div className="flex justify-between items-start text-gray-400">
                <span className="text-xs font-bold uppercase tracking-wider">Total Revenue</span>
                <TrendingUp className="text-emerald-500" size={20} />
              </div>
              <div className="mt-4">
                <h3 className="font-serif text-3xl font-extrabold text-salon-navy">{totalRevenue.toFixed(2)} ETB</h3>
                <p className="text-[10px] text-emerald-600 mt-1 font-semibold">↑ 12.4% from last week</p>
              </div>
            </div>

            {/* Bookings */}
            <div className="bg-white rounded-2xl p-6 border border-salon-gold/15 shadow-sm">
              <div className="flex justify-between items-start text-gray-400">
                <span className="text-xs font-bold uppercase tracking-wider">Bookings Logged</span>
                <TrendingUp className="text-salon-gold" size={20} />
              </div>
              <div className="mt-4">
                <h3 className="font-serif text-3xl font-extrabold text-salon-navy">{totalBookings}</h3>
                <p className="text-[10px] text-gray-500 mt-1">4 pending checkout queue</p>
              </div>
            </div>

            {/* Inventory Valuation */}
            <div className="bg-white rounded-2xl p-6 border border-salon-gold/15 shadow-sm">
              <div className="flex justify-between items-start text-gray-400">
                <span className="text-xs font-bold uppercase tracking-wider">Inventory Value</span>
                <Package className="text-salon-gold" size={20} />
              </div>
              <div className="mt-4">
                <h3 className="font-serif text-3xl font-extrabold text-salon-navy">{totalInventoryValue.toFixed(2)} ETB</h3>
                <p className="text-[10px] text-rose-500 mt-1 font-bold">2 items low stock</p>
              </div>
            </div>

            {/* Active Staff */}
            <div className="bg-white rounded-2xl p-6 border border-salon-gold/15 shadow-sm">
              <div className="flex justify-between items-start text-gray-400">
                <span className="text-xs font-bold uppercase tracking-wider">Active Stylists</span>
                <Users className="text-salon-gold" size={20} />
              </div>
              <div className="mt-4">
                <h3 className="font-serif text-3xl font-extrabold text-salon-navy">{activeStylistCount} / {stylists.length}</h3>
                <p className="text-[10px] text-emerald-600 mt-1 font-semibold">Fully staffed today</p>
              </div>
            </div>
          </div>

          {/* Row 2: Charts and Popularity */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Popularity Visual Bar Chart */}
            <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-salon-gold/15 shadow-md">
              <h4 className="font-serif font-bold text-salon-navy text-sm mb-4 uppercase tracking-wider">Service Popularity Analytics</h4>
              
              <div className="space-y-4">
                {topServices.length === 0 ? (
                  <p className="text-xs text-gray-400 italic">No bookings processed yet to compute popularity.</p>
                ) : (
                  topServices.map((serv, index) => {
                    const percent = Math.min(100, (serv.count / totalBookings) * 100);
                    return (
                      <div key={index} className="space-y-1">
                        <div className="flex justify-between text-xs font-medium">
                          <span className="text-salon-navy">{serv.name}</span>
                          <span className="text-salon-gold">{serv.count} Bookings ({percent.toFixed(0)}%)</span>
                        </div>
                        <div className="w-full bg-salon-cream rounded-full h-2 overflow-hidden border border-salon-gold/10">
                          <div 
                            className="gold-gradient h-full rounded-full" 
                            style={{ width: `${percent}%` }}
                          ></div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Quick Actions Panel */}
            <div className="lg:col-span-1 bg-white rounded-2xl p-6 border border-salon-gold/15 shadow-md flex flex-col justify-between">
              <div>
                <h4 className="font-serif font-bold text-salon-navy text-sm mb-4 uppercase tracking-wider">Quick Admin Tasks</h4>
                <div className="space-y-2.5">
                  <button 
                    onClick={() => {
                      setEditingService(true);
                      setServiceForm({ id: '', service_name: '', description: '', base_price: 0, duration_minutes: 30, category: 'haircut', image_url: 'https://images.unsplash.com/photo-1595476108010-b4d1f102b1b1?q=80&w=800&auto=format&fit=crop' });
                    }} 
                    className="w-full bg-salon-cream hover:bg-salon-goldLight/20 text-salon-navy text-xs font-semibold py-2.5 px-4 rounded-xl border border-salon-gold/10 transition-colors text-left flex items-center space-x-2"
                  >
                    <Plus size={14} className="text-salon-gold" />
                    <span>Create New Service</span>
                  </button>
                  <button 
                    onClick={() => {
                      setEditingProduct(true);
                      setProductForm({ id: '', product_name: '', description: '', purchase_price: 0, selling_price: 0, quantity_in_stock: 0, unit: 'ml', category: 'shampoo', barcode: '', expiry_date: '', image_url: 'https://images.unsplash.com/photo-1535585209827-a15fcdbc4c2d?q=80&w=800&auto=format&fit=crop' });
                    }} 
                    className="w-full bg-salon-cream hover:bg-salon-goldLight/20 text-salon-navy text-xs font-semibold py-2.5 px-4 rounded-xl border border-salon-gold/10 transition-colors text-left flex items-center space-x-2"
                  >
                    <Plus size={14} className="text-salon-gold" />
                    <span>Intake New Retail Product</span>
                  </button>
                </div>
              </div>
              <div className="bg-salon-navy text-white p-4 rounded-xl border border-salon-gold/20 text-[10px] mt-6 leading-relaxed">
                <strong>💡 Quick Tip:</strong> Go to the Stylist Workspace or Client Portal to simulate active workflows. The statistics here will instantly recalculate once bills are processed by the Cashier.
              </div>
            </div>
          </div>

          {/* Row 3: Employee Awards & Client Satisfaction Leaderboard */}
          <div className="bg-white rounded-2xl p-6 border border-salon-gold/15 shadow-md space-y-6">
            <div className="flex items-center justify-between border-b border-gray-100 pb-4">
              <div>
                <h4 className="font-serif font-bold text-salon-navy text-base uppercase tracking-wider flex items-center space-x-2">
                  <Trophy className="text-salon-gold" size={20} />
                  <span>Stylist Recognition & Employee Awards</span>
                </h4>
                <p className="text-xs text-gray-500">Based on client ratings & reviews submitted after completed visits</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Employee of the Month Banner */}
              {empOfMonth ? (
                <div className="bg-gradient-to-br from-amber-900/90 via-salon-navy to-salon-navy rounded-2xl p-5 border border-salon-gold/40 text-white shadow-lg flex items-center space-x-4">
                  <img src={empOfMonth.info.profile_image} alt={empOfMonth.info.name} className="w-16 h-16 rounded-full object-cover border-2 border-salon-gold shadow" />
                  <div>
                    <span className="px-2.5 py-0.5 rounded-full bg-salon-gold text-salon-navy text-[10px] font-extrabold uppercase tracking-wider">🏆 Employee of the Month</span>
                    <h5 className="font-serif font-bold text-lg text-white mt-1">{empOfMonth.info.name}</h5>
                    <div className="flex items-center space-x-2 text-xs text-salon-gold">
                      <div className="flex">
                        {[1, 2, 3, 4, 5].map(star => (
                          <Star key={star} size={13} fill="currentColor" />
                        ))}
                      </div>
                      <span className="font-bold">{empOfMonth.avgRating} / 5.0</span>
                      <span className="text-gray-300">({empOfMonth.count} Client Reviews)</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-salon-cream/50 rounded-2xl p-5 border border-dashed border-salon-gold/20 text-xs text-gray-500 flex items-center justify-center font-medium">
                  No Employee of the Month designated yet (Pending client ratings).
                </div>
              )}

              {/* Employee of the Week Banner */}
              {empOfWeek ? (
                <div className="bg-gradient-to-br from-emerald-950 via-salon-navy to-salon-navy rounded-2xl p-5 border border-emerald-500/30 text-white shadow-lg flex items-center space-x-4">
                  <img src={empOfWeek.info.profile_image} alt={empOfWeek.info.name} className="w-16 h-16 rounded-full object-cover border-2 border-emerald-400 shadow" />
                  <div>
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-400 text-salon-navy text-[10px] font-extrabold uppercase tracking-wider">⭐ Employee of the Week</span>
                    <h5 className="font-serif font-bold text-lg text-white mt-1">{empOfWeek.info.name}</h5>
                    <div className="flex items-center space-x-2 text-xs text-emerald-300">
                      <div className="flex">
                        {[1, 2, 3, 4, 5].map(star => (
                          <Star key={star} size={13} fill="currentColor" />
                        ))}
                      </div>
                      <span className="font-bold">{empOfWeek.avgRating} / 5.0</span>
                      <span className="text-gray-300">({empOfWeek.count} Weekly Reviews)</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-salon-cream/50 rounded-2xl p-5 border border-dashed border-salon-gold/20 text-xs text-gray-500 flex items-center justify-center font-medium">
                  No Employee of the Week designated yet.
                </div>
              )}
            </div>

            {/* Stylist Leaderboard Table */}
            <div className="overflow-x-auto rounded-xl border border-salon-gold/15">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-salon-cream text-salon-navy font-bold uppercase tracking-wider border-b border-salon-gold/20">
                    <th className="p-3">Stylist Specialist</th>
                    <th className="p-3">Average Rating</th>
                    <th className="p-3">Total Client Reviews</th>
                    <th className="p-3">Award Titles</th>
                    <th className="p-3">Latest Client Feedback</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {stylistStats.map(st => (
                    <tr key={st.id} className="hover:bg-salon-cream/30 transition-colors">
                      <td className="p-3 flex items-center space-x-3">
                        <img src={st.profile_image} alt={st.name} className="w-8 h-8 rounded-full object-cover border border-salon-gold" />
                        <span className="font-bold text-salon-navy text-sm">{st.name}</span>
                      </td>
                      <td className="p-3">
                        <div className="flex items-center space-x-1 text-amber-500 font-bold">
                          <Star size={14} fill="currentColor" />
                          <span>{st.avgRating} / 5.0</span>
                        </div>
                      </td>
                      <td className="p-3 text-gray-600 font-semibold">{st.totalReviews} Reviews</td>
                      <td className="p-3 space-x-1">
                        {st.isEmpOfMonth && (
                          <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-300 text-[10px] font-bold">🏆 Employee of the Month</span>
                        )}
                        {st.isEmpOfWeek && (
                          <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-900 border border-emerald-300 text-[10px] font-bold">⭐ Employee of the Week</span>
                        )}
                        {!st.isEmpOfMonth && !st.isEmpOfWeek && (
                          <span className="text-gray-400 text-[11px]">Specialist</span>
                        )}
                      </td>
                      <td className="p-3 text-gray-500 italic">
                        {st.comments.length > 0 ? `"${st.comments[0].comment || 'Wonderful hair session!'}"` : 'No comments written yet'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 1.5 BOOKINGS & ARTIST ASSIGNMENT */}
      {activeTab === 'bookings' && (
        <div className="bg-white rounded-2xl p-6 border border-salon-gold/15 shadow-sm space-y-6">
          <div className="flex justify-between items-center border-b border-gray-100 pb-4">
            <div>
              <h3 className="font-serif text-lg font-bold text-salon-navy">Client Appointments & Artist Assignment</h3>
              <p className="text-xs text-gray-400 mt-0.5">Assign or reassign preferred stylists to client appointments</p>
            </div>
            <span className="bg-salon-gold/20 text-salon-navy text-xs font-bold px-3 py-1 rounded-full">
              {bookings.length} Total Bookings
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-gray-100 text-gray-400 uppercase tracking-wider font-semibold text-[10px]">
                  <th className="pb-3 px-3">Time</th>
                  <th className="pb-3 px-3">Client Name</th>
                  <th className="pb-3 px-3">Contact</th>
                  <th className="pb-3 px-3">Services Requested</th>
                  <th className="pb-3 px-3">Assigned Artist</th>
                  <th className="pb-3 px-3">Status</th>
                  <th className="pb-3 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 font-medium">
                {bookings.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center py-8 text-gray-400 italic">No bookings logged yet.</td>
                  </tr>
                ) : (
                  bookings.map(b => {
                    const client = users.find(u => u.id === b.client_id) || {};
                    const name = b.client_name || `${client.first_name || 'Client'} ${client.last_name || ''}`;
                    const phone = b.client_phone || client.phone_number || 'N/A';
                    const servs = b.services.map(s => {
                      const d = services.find(x => x.id === s.service_id);
                      return d ? d.service_name : 'Service';
                    });

                    return (
                      <tr key={b.id} className="hover:bg-salon-cream/40 transition-colors">
                        <td className="py-4 px-3 font-mono font-bold text-salon-navy">{b.booking_date} {b.booking_time}</td>
                        <td className="py-4 px-3 font-semibold text-salon-navy">{name}</td>
                        <td className="py-4 px-3 text-gray-600 flex items-center space-x-1">
                          <Phone size={12} className="text-salon-gold mr-1 inline" />
                          <span>{phone}</span>
                        </td>
                        <td className="py-4 px-3 text-gray-500">{servs.join(', ')}</td>
                        <td className="py-4 px-3">
                          <select
                            value={b.stylist_id || ''}
                            onChange={(e) => assignStylistToBooking(b.id, e.target.value)}
                            className={`text-xs rounded-lg p-1.5 border font-semibold focus:outline-none focus:border-salon-gold ${
                              !b.stylist_id ? 'bg-amber-50 border-amber-300 text-amber-800' : 'bg-white border-gray-200 text-salon-navy'
                            }`}
                          >
                            <option value="">⚠️ Unassigned</option>
                            {stylistDetails.map(s => (
                              <option key={s.id} value={s.id}>{s.user.first_name} {s.user.last_name}</option>
                            ))}
                          </select>
                        </td>
                        <td className="py-4 px-3">
                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                            b.status === 'arrived' ? 'bg-emerald-100 text-emerald-800' :
                            b.status === 'in-progress' ? 'bg-purple-100 text-purple-800 animate-pulse' :
                            b.status === 'completed' || b.status === 'checked-out' ? 'bg-gray-100 text-gray-600' :
                            b.status === 'cancelled' ? 'bg-rose-100 text-rose-800' :
                            'bg-amber-100 text-amber-800'
                          }`}>
                            {b.status}
                          </span>
                        </td>
                        <td className="py-4 px-3 text-right space-x-2">
                          {(b.status === 'pending' || b.status === 'confirmed') && (
                            <>
                              <button
                                onClick={() => checkInClient(b.id)}
                                className="text-emerald-600 hover:text-emerald-800 font-bold underline"
                              >
                                Check In
                              </button>
                              <button
                                onClick={() => cancelBooking(b.id)}
                                className="text-rose-500 hover:text-rose-700 font-bold ml-2"
                              >
                                Cancel
                              </button>
                            </>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* CLIENT CRM & LOYALTY */}
      {activeTab === 'clients' && <ClientCRM />}

      {/* 2. SERVICES MANAGEMENT */}
      {activeTab === 'services' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="font-serif text-lg font-bold text-salon-navy">Active Service Catalog</h3>
            <button 
              onClick={() => {
                setEditingService(true);
                setServiceForm({ id: '', service_name: '', description: '', base_price: 0, duration_minutes: 30, category: 'haircut', image_url: 'https://images.unsplash.com/photo-1595476108010-b4d1f102b1b1?q=80&w=800&auto=format&fit=crop' });
              }}
              className="bg-salon-navy text-white text-xs font-bold py-2 px-4 rounded-xl hover:bg-salon-slate transition-colors flex items-center space-x-1"
            >
              <Plus size={14} className="text-salon-gold" />
              <span>Create Service</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {services.filter(s => s.is_active).map(service => (
              <div key={service.id} className="bg-white rounded-2xl overflow-hidden border border-salon-gold/15 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col justify-between">
                <div>
                  <div className="h-32 bg-gray-100 relative">
                    <img src={service.image_url} alt={service.service_name} className="w-full h-full object-cover" />
                    <span className="absolute top-2 right-2 bg-salon-navy text-salon-gold text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider">{service.category}</span>
                  </div>
                  <div className="p-4 space-y-2">
                    <h4 className="font-semibold text-salon-navy text-sm">{service.service_name}</h4>
                    <p className="text-xs text-gray-500 line-clamp-2">{service.description}</p>
                    <div className="flex justify-between text-xs font-bold text-salon-navy pt-2">
                      <span>{service.base_price} ETB</span>
                      <span className="text-gray-400 font-medium">{service.duration_minutes} Mins</span>
                    </div>
                  </div>
                </div>
                <div className="p-4 bg-salon-cream/30 border-t border-gray-100 flex justify-end space-x-2">
                  <button 
                    onClick={() => {
                      setEditingService(true);
                      setServiceForm({ ...service });
                    }}
                    className="text-salon-navy hover:text-salon-gold font-semibold text-xs"
                  >
                    Edit
                  </button>
                  <button 
                    onClick={() => {
                      if (confirm(`Deactivate ${service.service_name}?`)) {
                        deleteService(service.id);
                      }
                    }}
                    className="text-rose-600 hover:text-rose-800 font-semibold text-xs"
                  >
                    Deactivate
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. PRODUCTS MANAGEMENT */}
      {activeTab === 'products' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="font-serif text-lg font-bold text-salon-navy">Retail Product Inventory</h3>
            <button 
              onClick={() => {
                setEditingProduct(true);
                setProductForm({ id: '', product_name: '', description: '', purchase_price: 0, selling_price: 0, quantity_in_stock: 0, unit: 'ml', category: 'shampoo', barcode: '', expiry_date: '', image_url: 'https://images.unsplash.com/photo-1535585209827-a15fcdbc4c2d?q=80&w=800&auto=format&fit=crop' });
              }}
              className="bg-salon-navy text-white text-xs font-bold py-2 px-4 rounded-xl hover:bg-salon-slate transition-colors flex items-center space-x-1"
            >
              <Plus size={14} className="text-salon-gold" />
              <span>Add Product</span>
            </button>
          </div>

          <div className="bg-white rounded-2xl border border-salon-gold/15 shadow-md overflow-hidden">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-salon-cream border-b border-salon-gold/10 text-salon-navy font-bold uppercase tracking-wider text-[10px]">
                  <th className="p-4">Product Name</th>
                  <th className="p-4">Category</th>
                  <th className="p-4 text-center">In Stock</th>
                  <th className="p-4">Purchase Cost</th>
                  <th className="p-4">Selling Price</th>
                  <th className="p-4 text-center">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {products.filter(p => p.is_active).map(product => {
                  const isLowStock = product.quantity_in_stock <= 5;
                  return (
                    <tr key={product.id} className="hover:bg-salon-cream/30 transition-colors">
                      <td className="p-4">
                        <div className="flex items-center space-x-3">
                          <img 
                            src={product.image_url || 'https://images.unsplash.com/photo-1535585209827-a15fcdbc4c2d?q=80&w=80&auto=format&fit=crop'} 
                            alt={product.product_name} 
                            className="w-10 h-10 object-cover rounded-lg border border-salon-gold/15 flex-shrink-0"
                          />
                          <div>
                            <span className="font-semibold text-salon-navy block">{product.product_name}</span>
                            <span className="text-[10px] text-gray-400 font-mono">Barcode: {product.barcode || 'N/A'}</span>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 capitalize">{product.category}</td>
                      <td className="p-4 text-center font-semibold">
                        <span className={`px-2 py-0.5 rounded font-mono ${
                          isLowStock ? 'bg-rose-50 text-rose-700 border border-rose-200' : 'text-salon-navy'
                        }`}>
                          {product.quantity_in_stock}
                        </span>
                        {isLowStock && <span className="text-[9px] text-rose-500 font-bold uppercase block mt-1">Low Stock</span>}
                      </td>
                      <td className="p-4 font-mono">{product.purchase_price.toFixed(2)} ETB</td>
                      <td className="p-4 font-mono font-semibold">{product.selling_price.toFixed(2)} ETB</td>
                      <td className="p-4 text-center">
                        <span className={`px-2 py-0.5 rounded-full font-bold uppercase text-[9px] ${
                          product.quantity_in_stock > 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                        }`}>
                          {product.quantity_in_stock > 0 ? 'In Stock' : 'Out of stock'}
                        </span>
                      </td>
                      <td className="p-4 text-right space-x-2">
                        <button 
                          onClick={() => {
                            setAdjustingProductId(product.id);
                            setAdjustAmount(0);
                          }}
                          className="text-salon-gold hover:text-salon-goldDark font-semibold"
                        >
                          Adjust Stock
                        </button>
                        <button 
                          onClick={() => {
                            setEditingProduct(true);
                            setProductForm({ ...product });
                          }}
                          className="text-salon-navy hover:text-salon-gold font-semibold"
                        >
                          Edit
                        </button>
                        <button 
                          onClick={() => {
                            if (confirm(`Remove product ${product.product_name}?`)) {
                              deleteProduct(product.id);
                            }
                          }}
                          className="text-rose-600 hover:text-rose-800 font-semibold"
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 4. STYLIST COMMISSION AND PAYROLL */}
      {activeTab === 'stylists' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="font-serif text-lg font-bold text-salon-navy">Staff Management & Commissions</h3>
            <button 
              onClick={() => {
                setRegisteringStylist(true);
              }}
              className="bg-salon-navy text-white text-xs font-bold py-2 px-4 rounded-xl hover:bg-salon-slate transition-colors flex items-center space-x-1"
            >
              <Plus size={14} className="text-salon-gold" />
              <span>Register New Stylist</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Rate Setup Panel */}
          <div className="lg:col-span-1 bg-white rounded-2xl p-6 border border-salon-gold/15 shadow-xl h-fit">
            <h3 className="font-serif text-base font-bold text-salon-navy mb-4">Set Commission Rate</h3>
            <form onSubmit={handleRateSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-gray-500 mb-1">Select Stylist</label>
                <select 
                  value={selectedStylistId} 
                  onChange={(e) => setSelectedStylistId(e.target.value)}
                  className="w-full text-xs rounded-lg border-gray-200 p-2.5 bg-salon-cream border"
                >
                  {stylists.map(s => {
                    const user = users.find(u => u.id === s.user_id) || {};
                    return (
                      <option key={s.id} value={s.id}>{user.first_name} {user.last_name}</option>
                    );
                  })}
                </select>
              </div>

              <div>
                <label className="block text-gray-500 mb-1">Select Service</label>
                <select 
                  value={selectedServiceId} 
                  onChange={(e) => setSelectedServiceId(e.target.value)}
                  className="w-full text-xs rounded-lg border-gray-200 p-2.5 bg-salon-cream border"
                >
                  {services.filter(s => s.is_active).map(s => (
                    <option key={s.id} value={s.id}>{s.service_name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-gray-500 mb-1">Commission Rate Value (%)</label>
                <input 
                  type="number" 
                  min="0" 
                  max="100" 
                  value={rateValue} 
                  onChange={(e) => setRateValue(parseInt(e.target.value) || 0)}
                  className="w-full text-xs rounded-lg border-gray-200 p-2.5 bg-salon-cream border"
                />
              </div>

              <button 
                type="submit" 
                className="w-full bg-salon-navy text-white text-xs font-bold py-2.5 rounded-lg hover:bg-salon-slate transition-colors"
              >
                Save Commission Rate
              </button>
            </form>
          </div>

          {/* Payroll List Ledger */}
          <div className="lg:col-span-2 space-y-6">
            <h3 className="font-serif text-lg font-bold text-salon-navy">Stylists Commission Payroll Ledger</h3>

            <div className="bg-white rounded-2xl border border-salon-gold/15 shadow-md overflow-hidden">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-salon-cream border-b border-salon-gold/10 text-salon-navy font-bold uppercase tracking-wider text-[10px]">
                    <th className="p-4">Stylist Artist</th>
                    <th className="p-4">Total Earned Commissions</th>
                    <th className="p-4 text-center">Unpaid Payroll</th>
                    <th className="p-4 text-right">Payout Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {stylistCommsSummary.map(summary => (
                    <tr key={summary.id} className="hover:bg-salon-cream/30 transition-colors">
                      <td className="p-4 font-semibold text-salon-navy">{summary.name}</td>
                      <td className="p-4 font-mono font-bold text-gray-600">{summary.totalEarned.toFixed(2)} ETB</td>
                      <td className="p-4 text-center">
                        <span className={`px-2.5 py-0.5 rounded-full font-mono font-bold ${
                          summary.pendingPay > 0 ? 'bg-amber-50 text-amber-700 border border-amber-200' : 'bg-slate-50 text-slate-400'
                        }`}>
                          {summary.pendingPay.toFixed(2)} ETB
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        {summary.pendingPay > 0 ? (
                          <button
                            onClick={() => {
                              if (confirm(`Execute payout of ${summary.pendingPay.toFixed(2)} ETB for ${summary.name}?`)) {
                                payStylistCommissions(summary.id);
                                alert('Payroll processed! Stylist commissions marked as Paid.');
                              }
                            }}
                            className="bg-salon-navy text-white text-[11px] font-bold px-3 py-1.5 rounded-lg hover:bg-salon-slate transition-colors"
                          >
                            Execute Payout
                          </button>
                        ) : (
                          <span className="text-[10px] text-gray-400">All paid</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
      )}

      {/* SERVICE EDIT MODAL */}
      {editingService && (
        <div className="fixed inset-0 bg-salon-navy/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form onSubmit={handleServiceSubmit} className="bg-white rounded-2xl w-full max-w-md p-6 border-2 border-salon-gold/50 shadow-2xl space-y-4">
            <h4 className="font-serif font-bold text-salon-navy text-base">{serviceForm.id ? 'Edit Service Details' : 'Create New Salon Service'}</h4>
            
            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-gray-500 mb-1">Service Name</label>
                <input 
                  type="text" 
                  value={serviceForm.service_name} 
                  onChange={(e) => setServiceForm({ ...serviceForm, service_name: e.target.value })}
                  className="w-full rounded-lg border-gray-200 p-2.5 bg-salon-cream border"
                  required
                />
              </div>

              <div>
                <label className="block text-gray-500 mb-1">Description</label>
                <textarea 
                  value={serviceForm.description} 
                  onChange={(e) => setServiceForm({ ...serviceForm, description: e.target.value })}
                  className="w-full rounded-lg border-gray-200 p-2.5 bg-salon-cream border"
                  rows="2"
                  required
                ></textarea>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-500 mb-1">Base Price (ETB)</label>
                  <input 
                    type="number" 
                    value={serviceForm.base_price} 
                    onChange={(e) => setServiceForm({ ...serviceForm, base_price: e.target.value })}
                    className="w-full rounded-lg border-gray-200 p-2.5 bg-salon-cream border"
                    required
                  />
                </div>
                <div>
                  <label className="block text-gray-500 mb-1">Duration (minutes)</label>
                  <input 
                    type="number" 
                    value={serviceForm.duration_minutes} 
                    onChange={(e) => setServiceForm({ ...serviceForm, duration_minutes: e.target.value })}
                    className="w-full rounded-lg border-gray-200 p-2.5 bg-salon-cream border"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="block text-gray-500">Category</label>
                    <button 
                      type="button"
                      onClick={() => {
                        const newCat = prompt("Enter new category name:");
                        if (newCat && newCat.trim()) {
                          const sanitized = newCat.trim().toLowerCase();
                          if (!customCategories.includes(sanitized)) {
                            setCustomCategories(prev => [...prev, sanitized]);
                          }
                          setServiceForm(prev => ({ ...prev, category: sanitized }));
                        }
                      }}
                      className="text-[10px] text-salon-gold hover:underline font-bold"
                    >
                      + Add New
                    </button>
                  </div>
                  <select 
                    value={serviceForm.category} 
                    onChange={(e) => setServiceForm({ ...serviceForm, category: e.target.value })}
                    className="w-full rounded-lg border-gray-200 p-2.5 bg-salon-cream border capitalize"
                  >
                    {allCategories.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-gray-500 mb-1">Service Image</label>
                  <div className="flex items-center space-x-2 mt-1">
                    {serviceForm.image_url ? (
                      <img 
                        src={serviceForm.image_url} 
                        alt="Preview" 
                        className="w-10 h-10 rounded-lg object-cover border border-salon-gold/30 flex-shrink-0"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-lg border border-dashed border-gray-300 flex items-center justify-center text-gray-400 bg-salon-cream flex-shrink-0 text-[10px]">
                        No Img
                      </div>
                    )}
                    <label className="cursor-pointer bg-salon-navy hover:bg-salon-slate text-white text-[10px] font-bold py-2 px-2.5 rounded-lg transition-colors flex-1 text-center truncate">
                      Upload File
                      <input 
                        type="file" 
                        accept="image/*" 
                        className="hidden" 
                        onChange={(e) => {
                          const file = e.target.files[0];
                          if (file) {
                            const reader = new FileReader();
                            reader.onloadend = () => {
                              setServiceForm({ ...serviceForm, image_url: reader.result });
                            };
                            reader.readAsDataURL(file);
                          }
                        }}
                      />
                    </label>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex space-x-2 pt-4 border-t border-gray-100">
              <button 
                type="submit" 
                className="flex-1 bg-salon-navy text-white text-xs font-bold py-2.5 rounded-lg hover:bg-salon-slate"
              >
                Save Changes
              </button>
              <button 
                type="button" 
                onClick={() => setEditingService(null)} 
                className="bg-gray-100 text-gray-600 text-xs font-bold py-2.5 px-4 rounded-lg hover:bg-gray-200"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* PRODUCT EDIT MODAL */}
      {editingProduct && (
        <div className="fixed inset-0 bg-salon-navy/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form onSubmit={handleProductSubmit} className="bg-white rounded-2xl w-full max-w-md p-6 border-2 border-salon-gold/50 shadow-2xl space-y-4">
            <h4 className="font-serif font-bold text-salon-navy text-base">{productForm.id ? 'Edit Product Details' : 'Intake New Product'}</h4>
            
            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-gray-500 mb-1">Product Name</label>
                <input 
                  type="text" 
                  value={productForm.product_name} 
                  onChange={(e) => setProductForm({ ...productForm, product_name: e.target.value })}
                  className="w-full rounded-lg border-gray-200 p-2.5 bg-salon-cream border"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-500 mb-1">Purchase Price (ETB)</label>
                  <input 
                    type="number" 
                    value={productForm.purchase_price} 
                    onChange={(e) => setProductForm({ ...productForm, purchase_price: e.target.value })}
                    className="w-full rounded-lg border-gray-200 p-2.5 bg-salon-cream border"
                    required
                  />
                </div>
                <div>
                  <label className="block text-gray-500 mb-1">Selling Price (ETB)</label>
                  <input 
                    type="number" 
                    value={productForm.selling_price} 
                    onChange={(e) => setProductForm({ ...productForm, selling_price: e.target.value })}
                    className="w-full rounded-lg border-gray-200 p-2.5 bg-salon-cream border"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-gray-500 mb-1">Stock Level</label>
                  <input 
                    type="number" 
                    value={productForm.quantity_in_stock} 
                    onChange={(e) => setProductForm({ ...productForm, quantity_in_stock: e.target.value })}
                    className="w-full rounded-lg border-gray-200 p-2.5 bg-salon-cream border"
                    required
                    disabled={!!productForm.id} // use adjust flow for existing products
                  />
                </div>
                <div>
                  <label className="block text-gray-500 mb-1">Unit</label>
                  <input 
                    type="text" 
                    value={productForm.unit} 
                    onChange={(e) => setProductForm({ ...productForm, unit: e.target.value })}
                    className="w-full rounded-lg border-gray-200 p-2.5 bg-salon-cream border"
                    required
                  />
                </div>
                <div>
                  <label className="block text-gray-500 mb-1">Category</label>
                  <select 
                    value={productForm.category} 
                    onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}
                    className="w-full rounded-lg border-gray-200 p-2.5 bg-salon-cream border"
                  >
                    <option value="shampoo">Shampoo</option>
                    <option value="conditioner">Conditioner</option>
                    <option value="serum">Serum</option>
                    <option value="styling">Styling</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-500 mb-1">Barcode</label>
                  <input 
                    type="text" 
                    value={productForm.barcode} 
                    onChange={(e) => setProductForm({ ...productForm, barcode: e.target.value })}
                    className="w-full rounded-lg border-gray-200 p-2.5 bg-salon-cream border"
                  />
                </div>
                <div>
                  <label className="block text-gray-500 mb-1">Expiry Date</label>
                  <input 
                    type="date" 
                    value={productForm.expiry_date} 
                    onChange={(e) => setProductForm({ ...productForm, expiry_date: e.target.value })}
                    className="w-full rounded-lg border-gray-200 p-2.5 bg-salon-cream border"
                  />
                </div>
              </div>

              {/* Product Image Upload */}
              <div className="border-t border-gray-100 pt-3">
                <label className="block text-gray-500 mb-1">Product Image</label>
                <div className="flex items-center space-x-2 mt-1">
                  {productForm.image_url ? (
                    <img 
                      src={productForm.image_url} 
                      alt="Preview" 
                      className="w-10 h-10 rounded-lg object-cover border border-salon-gold/30 flex-shrink-0"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-lg border border-dashed border-gray-300 flex items-center justify-center text-gray-400 bg-salon-cream flex-shrink-0 text-[10px]">
                      No Img
                    </div>
                  )}
                  <label className="cursor-pointer bg-salon-navy hover:bg-salon-slate text-white text-[10px] font-bold py-2 px-2.5 rounded-lg transition-colors flex-1 text-center truncate">
                    Upload File
                    <input 
                      type="file" 
                      accept="image/*" 
                      className="hidden" 
                      onChange={(e) => {
                        const file = e.target.files[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onloadend = () => {
                            setProductForm({ ...productForm, image_url: reader.result });
                          };
                          reader.readAsDataURL(file);
                        }
                      }}
                    />
                  </label>
                </div>
              </div>
            </div>

            <div className="flex space-x-2 pt-4 border-t border-gray-100">
              <button 
                type="submit" 
                className="flex-1 bg-salon-navy text-white text-xs font-bold py-2.5 rounded-lg hover:bg-salon-slate"
              >
                Save Product
              </button>
              <button 
                type="button" 
                onClick={() => setEditingProduct(null)} 
                className="bg-gray-100 text-gray-600 text-xs font-bold py-2.5 px-4 rounded-lg hover:bg-gray-200"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ADJUST STOCK MODAL */}
      {adjustingProductId && (
        <div className="fixed inset-0 bg-salon-navy/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form onSubmit={handleAdjustInventorySubmit} className="bg-white rounded-2xl w-full max-w-sm p-6 border-2 border-salon-gold/50 shadow-2xl space-y-4">
            <h4 className="font-serif font-bold text-salon-navy text-base">Adjust Product Stock Levels</h4>
            
            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-gray-500 mb-1">Quantity Change (use negative for deduction)</label>
                <input 
                  type="number" 
                  value={adjustAmount} 
                  onChange={(e) => setAdjustAmount(parseInt(e.target.value) || 0)}
                  className="w-full rounded-lg border-gray-200 p-2.5 bg-salon-cream border"
                  required
                />
              </div>

              <div>
                <label className="block text-gray-500 mb-1">Adjustment Reason</label>
                <select 
                  value={adjustReason} 
                  onChange={(e) => setAdjustReason(e.target.value)}
                  className="w-full rounded-lg border-gray-200 p-2.5 bg-salon-cream border"
                >
                  <option value="Stock delivery">Stock Delivery Intake</option>
                  <option value="In-salon product consumption">Salon Consumption</option>
                  <option value="Damaged / Expired stock clearance">Damaged / Expired Clearance</option>
                  <option value="Manual count audit correction">Audit correction</option>
                </select>
              </div>
            </div>

            <div className="flex space-x-2 pt-4 border-t border-gray-100">
              <button 
                type="submit" 
                className="flex-1 bg-salon-navy text-white text-xs font-bold py-2.5 rounded-lg hover:bg-salon-slate"
              >
                Apply Adjustment
              </button>
              <button 
                type="button" 
                onClick={() => setAdjustingProductId(null)} 
                className="bg-gray-100 text-gray-600 text-xs font-bold py-2.5 px-4 rounded-lg hover:bg-gray-200"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* REGISTER STYLIST MODAL */}
      {registeringStylist && (
        <div className="fixed inset-0 bg-salon-navy/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form onSubmit={handleRegisterStylistSubmit} className="bg-white rounded-2xl w-full max-w-md p-6 border-2 border-salon-gold/50 shadow-2xl space-y-4">
            <h4 className="font-serif font-bold text-salon-navy text-base">Register New Stylist</h4>
            
            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-500 mb-1">First Name *</label>
                  <input type="text" required value={stylistForm.first_name} onChange={e => setStylistForm({...stylistForm, first_name: e.target.value})} className="w-full rounded-lg border-gray-200 p-2.5 bg-salon-cream border" />
                </div>
                <div>
                  <label className="block text-gray-500 mb-1">Last Name *</label>
                  <input type="text" required value={stylistForm.last_name} onChange={e => setStylistForm({...stylistForm, last_name: e.target.value})} className="w-full rounded-lg border-gray-200 p-2.5 bg-salon-cream border" />
                </div>
              </div>

              <div>
                <label className="block text-gray-500 mb-1">Phone Number *</label>
                <input type="tel" required value={stylistForm.phone} onChange={e => setStylistForm({...stylistForm, phone: e.target.value})} className="w-full rounded-lg border-gray-200 p-2.5 bg-salon-cream border font-mono" placeholder="+251 911 000000" />
              </div>

              <div>
                <label className="block text-gray-500 mb-1">Email Address</label>
                <input type="email" value={stylistForm.email} onChange={e => setStylistForm({...stylistForm, email: e.target.value})} className="w-full rounded-lg border-gray-200 p-2.5 bg-salon-cream border" />
              </div>

              <div className="grid grid-cols-2 gap-4 border-t border-gray-100 pt-3 mt-1">
                <div>
                  <label className="block text-gray-500 mb-1">Login Username *</label>
                  <input type="text" required value={stylistForm.username} onChange={e => setStylistForm({...stylistForm, username: e.target.value})} className="w-full rounded-lg border-gray-200 p-2.5 bg-salon-cream border" />
                </div>
                <div>
                  <label className="block text-gray-500 mb-1">Temporary Password *</label>
                  <input type="text" required value={stylistForm.password} onChange={e => setStylistForm({...stylistForm, password: e.target.value})} className="w-full rounded-lg border-gray-200 p-2.5 bg-salon-cream border" />
                </div>
              </div>
            </div>

            <div className="flex space-x-2 pt-4 border-t border-gray-100">
              <button type="submit" className="flex-1 bg-salon-gold text-salon-navy text-xs font-bold py-2.5 rounded-lg hover:bg-salon-goldDark">Create Account</button>
              <button type="button" onClick={() => setRegisteringStylist(false)} className="bg-gray-100 text-gray-600 text-xs font-bold py-2.5 px-4 rounded-lg hover:bg-gray-200">Cancel</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
