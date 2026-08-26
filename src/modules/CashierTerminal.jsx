import React, { useState } from 'react';
import { useSalon } from '../context/SalonContext';
import { 
  ShoppingCart, Tag, CreditCard, Receipt, 
  FileText, History, DollarSign, Printer, CheckCircle,
  UserPlus, Users, Calendar, AlertTriangle
} from 'lucide-react';

export default function CashierTerminal({ activeTab }) {
  const { 
    bookings, 
    services, 
    products, 
    users, 
    transactions, 
    processCheckoutPayment,
    stylists,
    checkStylistBusyStatus,
    checkInClient,
    checkInWalkIn,
    assignStylistToTask
  } = useSalon();

  // Active sub-tab state inside cashier-checkout
  const [cashierSubTab, setCashierSubTab] = useState('checkout'); // assignments or checkout

  // Walk-in form state
  const [walkInName, setWalkInName] = useState('');
  const [walkInPhone, setWalkInPhone] = useState('');
  const [walkInStylistId, setWalkInStylistId] = useState('');
  const [walkInSuccess, setWalkInSuccess] = useState('');

  // Assigned stylists state for arrived clients: { bookingId: stylistId }
  const [assignedStylists, setAssignedStylists] = useState({});

  // Active billing state
  const [selectedBookingId, setSelectedBookingId] = useState('');
  const [discountType, setDiscountType] = useState('fixed'); // fixed, percentage
  const [discountInput, setDiscountInput] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [checkoutNotes, setCheckoutNotes] = useState('');
  const [printedReceipt, setPrintedReceipt] = useState(null); // Receipt preview state

  // Filter completed bookings that do NOT have a transaction yet
  const checkoutQueue = bookings.filter(b => {
    if (b.status !== 'completed') return false;
    const hasTrans = transactions.some(t => t.booking_id === b.id);
    return !hasTrans;
  });

  // Filter check-in queue (pending or confirmed)
  const checkInQueue = bookings.filter(b => b.status === 'pending' || b.status === 'confirmed');

  // Filter arrived queue (waiting room)
  const arrivedQueue = bookings.filter(b => b.status === 'arrived');

  const selectedBooking = bookings.find(b => b.id === selectedBookingId);

  // Compute prices
  let subtotal = 0;
  if (selectedBooking) {
    const serviceSum = selectedBooking.services.reduce((acc, s) => acc + s.total_price, 0);
    const productSum = selectedBooking.products ? selectedBooking.products.reduce((acc, p) => acc + p.total_price, 0) : 0;
    subtotal = serviceSum + productSum;
  }

  // Compute discount
  let computedDiscount = 0;
  if (discountType === 'percentage') {
    computedDiscount = parseFloat((subtotal * (parseFloat(discountInput) / 100)).toFixed(2));
  } else {
    computedDiscount = parseFloat(parseFloat(discountInput).toFixed(2));
  }
  if (computedDiscount > subtotal) computedDiscount = subtotal;

  const tax = parseFloat(((subtotal - computedDiscount) * 0.08).toFixed(2));
  const grandTotal = parseFloat((subtotal - computedDiscount + tax).toFixed(2));

  const handleCheckoutSubmit = (e) => {
    e.preventDefault();
    if (!selectedBookingId) return;

    const transaction = processCheckoutPayment(
      selectedBookingId,
      paymentMethod,
      computedDiscount,
      checkoutNotes
    );

    if (transaction) {
      setPrintedReceipt({
        transaction,
        booking: selectedBooking
      });
      setSelectedBookingId('');
      setDiscountInput(0);
      setCheckoutNotes('');
    }
  };

  const handleWalkInSubmit = (e) => {
    e.preventDefault();
    if (!walkInName.trim() || !walkInPhone.trim()) {
      alert('Please enter client name and phone number.');
      return;
    }

    if (walkInStylistId) {
      const isBusy = checkStylistBusyStatus(walkInStylistId);
      if (isBusy) {
        const confirmAssign = window.confirm(
          `Warning: The selected stylist is currently busy with another client. Do you still want to assign them?`
        );
        if (!confirmAssign) return;
      }
    }

    const newBooking = checkInWalkIn(walkInName, walkInPhone, walkInStylistId || null);
    if (newBooking) {
      setWalkInSuccess(`Walk-in client ${walkInName} checked in successfully!`);
      setWalkInName('');
      setWalkInPhone('');
      setWalkInStylistId('');
      setTimeout(() => setWalkInSuccess(''), 5000);
    }
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-12">
      {activeTab === 'cashier-checkout' ? (
        <div className="space-y-6">
          {/* Sub-tab navigation */}
          <div className="flex border-b border-salon-gold/15 mb-6 space-x-6 text-sm font-medium">
            <button
              type="button"
              onClick={() => setCashierSubTab('assignments')}
              className={`pb-3 transition-colors ${
                cashierSubTab === 'assignments' 
                  ? 'text-salon-gold border-b-2 border-salon-gold font-bold' 
                  : 'text-gray-400 hover:text-salon-navy font-normal'
              }`}
            >
              Arrivals & Stylist Assignments
            </button>
            <button
              type="button"
              onClick={() => setCashierSubTab('checkout')}
              className={`pb-3 transition-colors ${
                cashierSubTab === 'checkout' 
                  ? 'text-salon-gold border-b-2 border-salon-gold font-bold' 
                  : 'text-gray-400 hover:text-salon-navy font-normal'
              }`}
            >
              Billing & Checkout Counter ({checkoutQueue.length})
            </button>
          </div>

          {cashierSubTab === 'assignments' ? (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Left Column: Walk-In Intake Form & Stylist Status Overview */}
              <div className="lg:col-span-1 space-y-6">
                {/* Walk-In Form */}
                <div className="bg-white rounded-2xl p-6 border border-salon-gold/15 shadow-xl">
                  <h3 className="font-serif text-base font-bold text-salon-navy flex items-center mb-4">
                    <UserPlus className="text-salon-gold mr-2" size={18} /> Walk-In Intake
                  </h3>
                  
                  {walkInSuccess && (
                    <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs flex items-center">
                      <CheckCircle size={14} className="mr-2 text-emerald-600 flex-shrink-0" />
                      <span>{walkInSuccess}</span>
                    </div>
                  )}

                  <form onSubmit={handleWalkInSubmit} className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-gray-400 mb-1">Client Name</label>
                      <input 
                        type="text" 
                        required
                        placeholder="E.g., Leyla Abera"
                        value={walkInName}
                        onChange={(e) => setWalkInName(e.target.value)}
                        className="w-full text-xs rounded-lg border-gray-200 bg-salon-cream p-2.5 border"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-400 mb-1">Phone Number</label>
                      <input 
                        type="tel" 
                        required
                        placeholder="E.g., +251 911 234567"
                        value={walkInPhone}
                        onChange={(e) => setWalkInPhone(e.target.value)}
                        className="w-full text-xs rounded-lg border-gray-200 bg-salon-cream p-2.5 border"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-400 mb-1">Assign Stylist (Optional)</label>
                      <select 
                        value={walkInStylistId}
                        onChange={(e) => setWalkInStylistId(e.target.value)}
                        className="w-full text-xs rounded-lg border-gray-200 bg-salon-cream p-2.5 border"
                      >
                        <option value="">-- Let stylist assign later --</option>
                        {stylists.map(stylist => {
                          const userProfile = users.find(u => u.id === stylist.user_id);
                          const isBusy = checkStylistBusyStatus(stylist.id);
                          const stylistName = userProfile ? `${userProfile.first_name} ${userProfile.last_name}` : 'Unknown';
                          return (
                            <option key={stylist.id} value={stylist.id}>
                              {stylistName} ({isBusy ? 'Busy' : 'Available'})
                            </option>
                          );
                        })}
                      </select>
                      {walkInStylistId && checkStylistBusyStatus(walkInStylistId) && (
                        <div className="mt-2 text-[11px] text-amber-600 flex items-center bg-amber-50 p-2 rounded-lg border border-amber-200">
                          <AlertTriangle size={12} className="mr-1 flex-shrink-0" />
                          <span>Selected stylist is currently busy with another client.</span>
                        </div>
                      )}
                    </div>
                    <button
                      type="submit"
                      className="w-full bg-salon-navy text-white text-xs font-bold py-2.5 rounded-xl hover:bg-salon-slate transition-colors shadow flex items-center justify-center space-x-2"
                    >
                      <UserPlus size={15} className="text-salon-gold" />
                      <span>Check In Walk-In</span>
                    </button>
                  </form>
                </div>

                {/* Stylist availability quick overview */}
                <div className="bg-white rounded-2xl p-6 border border-salon-gold/15 shadow-xl">
                  <h4 className="font-serif text-sm font-bold text-salon-navy mb-3">Stylist Roster Status</h4>
                  <div className="space-y-3">
                    {stylists.map(stylist => {
                      const userProfile = users.find(u => u.id === stylist.user_id);
                      const isBusy = checkStylistBusyStatus(stylist.id);
                      const stylistName = userProfile ? `${userProfile.first_name} ${userProfile.last_name}` : 'Unknown';
                      return (
                        <div key={stylist.id} className="flex justify-between items-center text-xs border-b border-gray-50 pb-2">
                          <div className="flex items-center space-x-2">
                            {userProfile?.profile_image && (
                              <img src={userProfile.profile_image} alt={stylistName} className="w-6 h-6 rounded-full object-cover" />
                            )}
                            <span className="font-semibold text-salon-navy">{stylistName}</span>
                          </div>
                          <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                            isBusy ? 'bg-amber-100 text-amber-800 border border-amber-200' : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                          }`}>
                            {isBusy ? 'Busy' : 'Available'}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Right Columns: Bookings Queue & Arrived Queue */}
              <div className="lg:col-span-2 space-y-6">
                {/* Arrived Clients Queue - Needs Stylist Assignment */}
                <div className="bg-white rounded-2xl p-6 border border-salon-gold/15 shadow-xl">
                  <h3 className="font-serif text-base font-bold text-salon-navy flex items-center mb-4">
                    <Users className="text-salon-gold mr-2" size={18} /> Arrived Clients (Waiting Room)
                  </h3>
                  <div className="space-y-4">
                    {arrivedQueue.length === 0 ? (
                      <p className="text-xs text-gray-500 text-center py-8 italic border border-dashed border-salon-gold/30 rounded-xl">
                        No clients waiting in the salon currently. Check in arrived clients from upcoming bookings or create walk-ins.
                      </p>
                    ) : (
                      arrivedQueue.map(booking => {
                        const clientUser = users.find(u => u.id === booking.client_id) || {};
                        const bServices = booking.services.map(s => {
                          const serv = services.find(x => x.id === s.service_id);
                          return serv ? serv.service_name : 'Consultation';
                        });
                        const currentSelectedStylist = assignedStylists[booking.id] || '';

                        return (
                          <div key={booking.id} className="p-4 rounded-xl border border-salon-gold/15 bg-[#FAF8F5] flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                            <div className="space-y-1">
                              <div className="flex items-center space-x-2">
                                <span className="font-serif font-bold text-sm text-salon-navy">{clientUser.first_name} {clientUser.last_name}</span>
                                <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-salon-goldLight/20 text-salon-gold border border-salon-gold/20 uppercase">Arrived</span>
                              </div>
                              <p className="text-xs text-gray-500"><strong>Time Checked In:</strong> {booking.booking_time}</p>
                              {bServices.length > 0 ? (
                                <p className="text-xs text-gray-600"><strong>Services booked:</strong> {bServices.join(', ')}</p>
                              ) : (
                                <p className="text-xs text-gray-500 italic">No services pre-selected (Walk-in)</p>
                              )}
                              {booking.notes && <p className="text-[11px] text-gray-400 italic">Notes: "{booking.notes}"</p>}
                            </div>

                            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full md:w-auto">
                              <select
                                value={currentSelectedStylist}
                                onChange={(e) => setAssignedStylists(prev => ({ ...prev, [booking.id]: e.target.value }))}
                                className="text-xs rounded-lg border-gray-200 bg-white p-2 border"
                              >
                                <option value="">-- Choose Stylist --</option>
                                {stylists.map(stylist => {
                                  const userProfile = users.find(u => u.id === stylist.user_id);
                                  const isBusy = checkStylistBusyStatus(stylist.id);
                                  const stylistName = userProfile ? `${userProfile.first_name} ${userProfile.last_name}` : 'Unknown';
                                  return (
                                    <option key={stylist.id} value={stylist.id}>
                                      {stylistName} ({isBusy ? 'Busy' : 'Available'})
                                    </option>
                                  );
                                })}
                              </select>
                              <button
                                type="button"
                                onClick={() => {
                                  const targetStylistId = currentSelectedStylist;
                                  if (!targetStylistId) {
                                    alert('Please select a stylist first.');
                                    return;
                                  }
                                  const isBusy = checkStylistBusyStatus(targetStylistId);
                                  if (isBusy) {
                                    const confirmAssign = window.confirm(
                                      `Warning: This stylist is currently busy with another client. Do you still want to assign them?`
                                    );
                                    if (!confirmAssign) return;
                                  }
                                  assignStylistToTask(booking.id, targetStylistId);
                                }}
                                className="bg-salon-navy text-white text-xs font-bold py-2 px-4 rounded-lg hover:bg-salon-slate transition-colors shadow flex items-center justify-center space-x-1.5"
                              >
                                <span>Assign Stylist</span>
                              </button>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>

                {/* Upcoming Bookings Queue */}
                <div className="bg-white rounded-2xl p-6 border border-salon-gold/15 shadow-xl">
                  <h3 className="font-serif text-base font-bold text-salon-navy flex items-center mb-4">
                    <Calendar className="text-salon-gold mr-2" size={18} /> Today's Scheduled Bookings
                  </h3>
                  <div className="space-y-3">
                    {checkInQueue.length === 0 ? (
                      <p className="text-xs text-gray-500 text-center py-8 italic border border-dashed border-salon-gold/30 rounded-xl">
                        No upcoming bookings scheduled for today.
                      </p>
                    ) : (
                      checkInQueue.map(booking => {
                        const clientUser = users.find(u => u.id === booking.client_id) || {};
                        const stylist = stylists.find(s => s.id === booking.stylist_id);
                        const stylistUser = stylist ? users.find(u => u.id === stylist.user_id) : null;
                        const bServices = booking.services.map(s => {
                          const serv = services.find(x => x.id === s.service_id);
                          return serv ? serv.service_name : 'Service';
                        });

                        return (
                          <div key={booking.id} className="p-4 rounded-xl border border-gray-100 hover:border-salon-gold/15 transition-all duration-300 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                            <div className="space-y-1">
                              <div className="flex items-center space-x-2">
                                <span className="font-semibold text-salon-navy text-xs">{clientUser.first_name} {clientUser.last_name}</span>
                                <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                                  booking.status === 'confirmed' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-amber-50 text-amber-700 border border-amber-100'
                                }`}>
                                  {booking.status}
                                </span>
                              </div>
                              <p className="text-xs text-gray-500"><strong>Time:</strong> {booking.booking_time}</p>
                              {stylistUser && (
                                <p className="text-xs text-gray-600"><strong>Preferred Stylist:</strong> {stylistUser.first_name} {stylistUser.last_name}</p>
                              )}
                              <p className="text-[11px] text-gray-500 line-clamp-1"><strong>Services:</strong> {bServices.join(', ')}</p>
                            </div>

                            <button
                              type="button"
                              onClick={() => checkInClient(booking.id)}
                              className="bg-salon-gold text-salon-navy text-xs font-bold py-2 px-4 rounded-lg hover:bg-salon-goldLight transition-colors shadow"
                            >
                              Check In Client
                            </button>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Checkout Queue List */}
              <div className="lg:col-span-1 bg-white rounded-2xl p-6 border border-salon-gold/15 shadow-xl h-fit">
                <h3 className="font-serif text-base font-bold text-salon-navy flex items-center mb-4">
                  <ShoppingCart className="text-salon-gold mr-2" size={18} /> Checkout Queue
                </h3>
                
                <div className="space-y-3">
                  {checkoutQueue.length === 0 ? (
                    <p className="text-xs text-gray-500 text-center py-6 italic border border-dashed border-salon-gold/30 rounded-xl">
                      No pending checkouts. Stylists must submit completed appointments first.
                    </p>
                  ) : (
                    checkoutQueue.map(booking => {
                      const clientUser = users.find(u => u.id === booking.client_id) || {};
                      const bServices = booking.services.map(s => {
                        const serv = services.find(x => x.id === s.service_id);
                        return serv ? serv.service_name : 'Service';
                      });
                      const isSelected = selectedBookingId === booking.id;

                      return (
                        <button
                          key={booking.id}
                          type="button"
                          onClick={() => setSelectedBookingId(booking.id)}
                          className={`w-full text-left p-4 rounded-xl border transition-all duration-300 ${
                            isSelected 
                              ? 'border-salon-gold bg-salon-goldLight/20 shadow-md font-medium'
                              : 'border-salon-gold/10 hover:bg-salon-cream/50 bg-white'
                          }`}
                        >
                          <div className="flex justify-between items-center text-xs">
                            <span className="font-semibold text-salon-navy">{clientUser.first_name} {clientUser.last_name}</span>
                            <span className="text-gray-400 font-bold text-[9px] uppercase tracking-wider">{booking.booking_time}</span>
                          </div>
                          <p className="text-[11px] text-gray-500 mt-1 line-clamp-1">{bServices.join(', ')}</p>
                        </button>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Checkout Bill Form */}
              <div className="lg:col-span-2 space-y-6">
                {selectedBooking ? (
                  <form onSubmit={handleCheckoutSubmit} className="bg-white rounded-2xl border border-salon-gold/15 shadow-xl overflow-hidden">
                    <div className="p-6 border-b border-salon-gold/10 bg-salon-cream/50">
                      <h3 className="font-serif text-lg font-bold text-salon-navy">Process Invoice & Payment</h3>
                      <p className="text-xs text-gray-500">Review items, apply discounts, and complete checkout.</p>
                    </div>

                    <div className="p-6 space-y-6">
                      {/* Itemized Lists */}
                      <div className="space-y-3">
                        <h4 className="text-xs font-bold text-salon-gold uppercase tracking-wider">Services Performed</h4>
                        <div className="space-y-2">
                          {selectedBooking.services.map(s => {
                            const sDetail = services.find(x => x.id === s.service_id);
                            return (
                              <div key={s.service_id} className="flex justify-between items-center text-xs border-b border-gray-50 pb-2">
                                <div>
                                  <span className="font-semibold text-salon-navy">{sDetail?.service_name}</span>
                                  <span className="text-gray-400 ml-2">x{s.quantity}</span>
                                </div>
                                <span className="font-semibold text-salon-navy">{s.total_price.toFixed(2)} ETB</span>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {selectedBooking.products && selectedBooking.products.length > 0 && (
                        <div className="space-y-3">
                          <h4 className="text-xs font-bold text-salon-gold uppercase tracking-wider">Products Purchased</h4>
                          <div className="space-y-2">
                            {selectedBooking.products.map(p => {
                              const pDetail = products.find(x => x.id === p.product_id);
                              return (
                                <div key={p.product_id} className="flex justify-between items-center text-xs border-b border-gray-50 pb-2">
                                  <div>
                                    <span className="font-semibold text-salon-navy">{pDetail?.product_name}</span>
                                    <span className="text-gray-400 ml-2">x{p.quantity}</span>
                                  </div>
                                  <span className="font-semibold text-salon-navy">{p.total_price.toFixed(2)} ETB</span>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* Discount Section */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border-t border-gray-100 pt-6">
                        <div>
                          <label className="block text-xs font-semibold text-gray-400 mb-1">Discount Type</label>
                          <select 
                            value={discountType} 
                            onChange={(e) => setDiscountType(e.target.value)}
                            className="w-full text-xs rounded-lg border-gray-200 bg-salon-cream p-2.5 border"
                          >
                            <option value="fixed">Fixed Cash (ETB)</option>
                            <option value="percentage">Percentage (%)</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-gray-400 mb-1">Discount Value</label>
                          <input 
                            type="number" 
                            min="0" 
                            value={discountInput} 
                            onChange={(e) => setDiscountInput(parseFloat(e.target.value) || 0)}
                            className="w-full text-xs rounded-lg border-gray-200 bg-salon-cream p-2.5 border"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-gray-400 mb-1">Payment Method</label>
                          <select 
                            value={paymentMethod} 
                            onChange={(e) => setPaymentMethod(e.target.value)}
                            className="w-full text-xs rounded-lg border-gray-200 bg-salon-cream p-2.5 border"
                          >
                            <option value="card">Credit/Debit Card</option>
                            <option value="cash">Cash Drawer</option>
                            <option value="mobile_money">Mobile Pay</option>
                            <option value="check">Check</option>
                          </select>
                        </div>
                      </div>

                      {/* Checkout Notes */}
                      <div>
                        <label className="block text-xs font-semibold text-gray-400 mb-1">Transaction Notes</label>
                        <input 
                          type="text" 
                          placeholder="E.g., client used birthday coupon, etc."
                          value={checkoutNotes}
                          onChange={(e) => setCheckoutNotes(e.target.value)}
                          className="w-full text-xs rounded-lg border-gray-200 bg-salon-cream p-2.5 border"
                        />
                      </div>

                      {/* Summary Math */}
                      <div className="bg-salon-cream/50 rounded-xl p-4 space-y-2 border border-salon-gold/10 text-xs">
                        <div className="flex justify-between">
                          <span className="text-gray-400">Subtotal:</span>
                          <span className="font-semibold text-salon-navy">{subtotal.toFixed(2)} ETB</span>
                        </div>
                        {computedDiscount > 0 && (
                          <div className="flex justify-between text-rose-600">
                            <span>Discount Applied:</span>
                            <span>-{computedDiscount.toFixed(2)} ETB</span>
                          </div>
                        )}
                        <div className="flex justify-between">
                          <span className="text-gray-400">Tax (8%):</span>
                          <span className="font-semibold text-salon-navy">{tax.toFixed(2)} ETB</span>
                        </div>
                        <div className="flex justify-between border-t border-salon-gold/20 pt-2 text-sm font-bold">
                          <span className="text-salon-navy font-serif">Total Due:</span>
                          <span className="text-gold-gradient">{grandTotal.toFixed(2)} ETB</span>
                        </div>
                      </div>
                    </div>

                    <div className="p-6 bg-salon-cream/30 border-t border-salon-gold/10 flex space-x-2">
                      <button
                        type="submit"
                        className="flex-1 bg-salon-navy text-white text-xs font-bold py-3 rounded-xl hover:bg-salon-slate transition-colors shadow flex items-center justify-center space-x-2"
                      >
                        <CreditCard size={15} className="text-salon-gold" />
                        <span>Process & Checkout</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedBookingId('')}
                        className="bg-white text-gray-500 border border-gray-200 text-xs font-bold py-3 px-6 rounded-xl hover:bg-gray-50 transition-colors"
                      >
                        Clear
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="bg-white rounded-2xl p-12 text-center border border-salon-gold/15 shadow-md">
                    <ShoppingCart className="mx-auto text-salon-gold/30 mb-2" size={32} />
                    <p className="text-sm text-gray-500 font-serif">Select an appointment from the queue to start checking out.</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Transaction History Tab */
        <div className="space-y-6">
          <h3 className="font-serif text-lg font-bold text-salon-navy flex items-center">
            <History className="text-salon-gold mr-2" size={18} /> Transaction History Ledger
          </h3>

          <div className="bg-white rounded-2xl border border-salon-gold/15 shadow-md overflow-hidden">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-salon-cream border-b border-salon-gold/10 text-salon-navy font-bold uppercase tracking-wider text-[10px]">
                  <th className="p-4">Transaction ID</th>
                  <th className="p-4">Date</th>
                  <th className="p-4">Subtotal</th>
                  <th className="p-4">Tax</th>
                  <th className="p-4">Discount</th>
                  <th className="p-4 text-right">Total Amount</th>
                  <th className="p-4 text-center">Payment Method</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {transactions.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="p-6 text-center text-gray-500 italic">No transactions processed.</td>
                  </tr>
                ) : (
                  transactions.map(t => (
                    <tr key={t.id} className="hover:bg-salon-cream/30 transition-colors">
                      <td className="p-4 font-mono font-bold text-salon-navy">{t.id}</td>
                      <td className="p-4 font-medium text-gray-500">{new Date(t.transaction_date).toLocaleString()}</td>
                      <td className="p-4">{t.subtotal.toFixed(2)} ETB</td>
                      <td className="p-4">{t.tax_amount.toFixed(2)} ETB</td>
                      <td className="p-4 text-rose-600">-{t.discount_amount.toFixed(2)} ETB</td>
                      <td className="p-4 text-right font-bold text-salon-navy">{t.total_amount.toFixed(2)} ETB</td>
                      <td className="p-4 text-center">
                        <span className="px-2.5 py-0.5 rounded-full font-bold uppercase text-[9px] bg-slate-100 text-slate-700">
                          {t.payment_method}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* PRINT RECEIPT MODAL PREVIEW */}
      {printedReceipt && (
        <div className="fixed inset-0 bg-salon-navy/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm p-6 border-2 border-salon-gold/50 shadow-2xl relative flex flex-col justify-between" style={{ minHeight: '450px' }}>
            <button 
              onClick={() => setPrintedReceipt(null)}
              className="absolute top-4 right-4 text-gray-400 hover:text-salon-navy text-lg font-bold"
            >
              ✕
            </button>

            {/* Thermal Slip UI layout */}
            <div className="flex-1 space-y-4">
              <div className="text-center pb-4 border-b border-dashed border-salon-gold/30">
                <h4 className="font-serif font-extrabold text-salon-navy text-xl tracking-wider">AURA SALON</h4>
                <p className="text-[9px] uppercase tracking-widest text-salon-gold font-bold">120 Maison Avenue, NY</p>
                <p className="text-[9px] text-gray-400">Tel: +1 (555) 019-2831</p>
              </div>

              <div className="text-[10px] text-gray-500 space-y-1">
                <div className="flex justify-between">
                  <span>Date: {new Date(printedReceipt.transaction.transaction_date).toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>Invoice ID: #{printedReceipt.transaction.id}</span>
                </div>
                <div className="flex justify-between">
                  <span>Cashier: Sophie Turner</span>
                </div>
              </div>

              <div className="border-t border-b border-dashed border-salon-gold/30 py-3 space-y-2">
                <h5 className="text-[10px] uppercase font-bold text-salon-navy">Itemized Receipt</h5>
                {printedReceipt.booking.services.map(s => {
                  const detail = services.find(x => x.id === s.service_id);
                  return (
                    <div key={s.service_id} className="flex justify-between text-[11px] text-gray-700">
                      <span>{detail?.service_name} (x{s.quantity})</span>
                      <span>{s.total_price.toFixed(2)} ETB</span>
                    </div>
                  );
                })}
                {printedReceipt.booking.products && printedReceipt.booking.products.map(p => {
                  const detail = products.find(x => x.id === p.product_id);
                  return (
                    <div key={p.product_id} className="flex justify-between text-[11px] text-gray-700">
                      <span>{detail?.product_name} (x{p.quantity})</span>
                      <span>{p.total_price.toFixed(2)} ETB</span>
                    </div>
                  );
                })}
              </div>

              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between text-[11px] text-gray-500">
                  <span>Subtotal:</span>
                  <span>{printedReceipt.transaction.subtotal.toFixed(2)} ETB</span>
                </div>
                {printedReceipt.transaction.discount_amount > 0 && (
                  <div className="flex justify-between text-[11px] text-rose-600">
                    <span>Discount:</span>
                    <span>-{printedReceipt.transaction.discount_amount.toFixed(2)} ETB</span>
                  </div>
                )}
                <div className="flex justify-between text-[11px] text-gray-500">
                  <span>Tax (8%):</span>
                  <span>{printedReceipt.transaction.tax_amount.toFixed(2)} ETB</span>
                </div>
                <div className="flex justify-between font-serif font-bold text-sm text-salon-navy border-t border-gray-100 pt-2">
                  <span>Paid Total:</span>
                  <span>{printedReceipt.transaction.total_amount.toFixed(2)} ETB</span>
                </div>
                <div className="flex justify-between text-[9px] text-gray-400 capitalize pt-1">
                  <span>Payment Method:</span>
                  <span>{printedReceipt.transaction.payment_method}</span>
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-gray-100 flex space-x-2 mt-4">
              <button
                onClick={() => {
                  alert('Sending print command to luxury thermal receipt printer...');
                  setPrintedReceipt(null);
                }}
                className="flex-1 bg-salon-navy text-white text-xs font-bold py-2 rounded-lg hover:bg-salon-slate transition-colors flex items-center justify-center space-x-2"
              >
                <Printer size={13} className="text-salon-gold" />
                <span>Print Bill</span>
              </button>
              <button
                onClick={() => setPrintedReceipt(null)}
                className="bg-gray-100 text-gray-600 text-xs font-bold py-2 px-4 rounded-lg hover:bg-gray-200 transition-colors"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
