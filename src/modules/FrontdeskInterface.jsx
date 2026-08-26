import React, { useState } from 'react';
import { useSalon } from '../context/SalonContext';
import ClientCRM from './ClientCRM';
import { 
  PhoneCall, Calendar, Clock, User, ShieldAlert, 
  CheckCircle2, Sparkles, Scissors, Users, AlertTriangle, Phone, CheckCircle
} from 'lucide-react';

export default function FrontdeskInterface({ activeTab }) {
  const { 
    services, 
    stylists, 
    users, 
    bookings, 
    addBooking, 
    checkInClient, 
    arrivalAlerts,
    cancelBooking,
    assignStylistToBooking
  } = useSalon();

  // Booking Form State
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [selectedService, setSelectedService] = useState('');
  const [selectedStylist, setSelectedStylist] = useState('');
  const [bookingDate, setBookingDate] = useState(new Date().toISOString().split('T')[0]);
  const [bookingTime, setBookingTime] = useState('14:00');
  const [notes, setNotes] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Active stylists details
  const stylistDetails = stylists.map(s => {
    const user = users.find(u => u.id === s.user_id) || {};
    return { ...s, user };
  });

  const activeServices = services.filter(s => s.is_active);

  const handleOperatorBook = (e) => {
    e.preventDefault();
    if (!clientName.trim() || !clientPhone.trim() || !selectedService || !selectedStylist) {
      alert('Please fill in all mandatory fields, including the Client Name and Phone Number.');
      return;
    }

    addBooking({
      client_name: clientName.trim(),
      client_phone: clientPhone.trim(),
      stylist_id: selectedStylist,
      booking_date: bookingDate,
      booking_time: bookingTime,
      notes: `Booked via Frontdesk Operator. ${notes}`,
      status: 'confirmed',
      services: [{ service_id: selectedService }]
    });

    setSuccessMsg(`Booking confirmed for ${clientName}! If they do not arrive 20 minutes before ${bookingTime}, the system will trigger a red call alert.`);
    setClientName('');
    setClientPhone('');
    setSelectedService('');
    setSelectedStylist('');
    setNotes('');

    setTimeout(() => setSuccessMsg(''), 8000);
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-16">
      {/* SUCCESS BANNER */}
      {successMsg && (
        <div className="bg-emerald-50 border border-emerald-300 text-emerald-800 px-6 py-4 rounded-2xl flex items-start space-x-3 shadow-lg animate-bounce">
          <CheckCircle2 className="text-emerald-500 shrink-0 mt-0.5" />
          <div>
            <h4 className="font-semibold text-sm">Appointment Reserved!</h4>
            <p className="text-xs text-emerald-700 mt-0.5">{successMsg}</p>
          </div>
        </div>
      )}

      {activeTab === 'frontdesk-monitor' ? (
        <div className="space-y-8">
          {/* URGENT CALL ALERTS SECTION */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <AlertTriangle className="text-rose-500 animate-pulse" size={24} />
              <h3 className="font-serif text-xl font-bold text-salon-navy tracking-wide">
                Urgent Arrival & Call Alerts (20-Minute Window)
              </h3>
            </div>

            {arrivalAlerts.length === 0 ? (
              <div className="bg-white rounded-2xl p-8 text-center border border-emerald-500/20 shadow-sm flex flex-col items-center">
                <div className="w-12 h-12 rounded-full bg-emerald-500/10 text-emerald-600 flex items-center justify-center mb-3">
                  <CheckCircle size={24} />
                </div>
                <h4 className="text-sm font-bold text-salon-navy">All Clear! No Late Clients</h4>
                <p className="text-xs text-gray-500 mt-1 max-w-md">
                  There are currently no scheduled clients approaching their 20-minute arrival window who haven't checked in.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {arrivalAlerts.map(alertBook => {
                  const client = users.find(u => u.id === alertBook.client_id) || {};
                  const name = alertBook.client_name || `${client.first_name || 'Client'} ${client.last_name || ''}`;
                  const phone = alertBook.client_phone || client.phone_number || 'Mandatory Phone Missing';
                  const sList = alertBook.services.map(s => {
                    const sDetail = services.find(x => x.id === s.service_id);
                    return sDetail ? sDetail.service_name : 'Salon Service';
                  });

                  return (
                    <div key={alertBook.id} className="bg-rose-950/90 text-white rounded-2xl p-6 border-2 border-rose-500 shadow-2xl relative overflow-hidden flex flex-col justify-between group animate-pulse">
                      <div className="absolute -right-6 -top-6 w-32 h-32 bg-rose-500/20 rounded-full blur-2xl pointer-events-none"></div>
                      
                      <div className="space-y-3 z-10">
                        <div className="flex justify-between items-start">
                          <span className="px-3 py-1 rounded-full text-[10px] font-extrabold bg-rose-500 uppercase tracking-widest text-white shadow-md flex items-center">
                            <ShieldAlert size={12} className="mr-1" /> Call Operator Alert
                          </span>
                          <span className="text-xs font-mono font-bold bg-black/40 px-3 py-1 rounded-lg text-rose-300">
                            {alertBook.booking_date} @ {alertBook.booking_time}
                          </span>
                        </div>

                        <div>
                          <h4 className="font-serif text-2xl font-bold text-salon-gold drop-shadow">{name}</h4>
                          <p className="text-xs text-rose-200 mt-1">{sList.join(', ')}</p>
                          <p className="text-[11px] text-gray-300 mt-2 italic">Notes: "{alertBook.notes || 'None'}"</p>
                        </div>
                      </div>

                      <div className="mt-6 pt-4 border-t border-rose-500/30 flex items-center justify-between gap-3 z-10">
                        <a 
                          href={`tel:${phone}`}
                          className="flex-1 bg-salon-gold hover:bg-salon-gold-light text-salon-navy font-bold py-3 px-4 rounded-xl text-center text-xs flex items-center justify-center space-x-2 transition-all shadow-lg hover:scale-[1.02]"
                        >
                          <PhoneCall size={16} />
                          <span>Call {phone}</span>
                        </a>

                        <button
                          onClick={() => checkInClient(alertBook.id)}
                          className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 px-4 rounded-xl text-xs transition-all shadow-md hover:scale-[1.02] flex items-center space-x-1"
                        >
                          <CheckCircle size={16} />
                          <span>Mark Arrived</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* ALL SCHEDULED APPOINTMENTS LEDGER */}
          <div className="bg-white rounded-2xl p-6 border border-salon-gold/15 shadow-xl space-y-6">
            <div className="flex items-center justify-between border-b border-gray-100 pb-4">
              <div>
                <h3 className="font-serif text-lg font-bold text-salon-navy">Today's Appointment Schedule</h3>
                <p className="text-xs text-gray-400">Monitor client check-ins and queue status</p>
              </div>
              <span className="text-xs font-bold text-salon-gold bg-salon-navy/5 px-3 py-1 rounded-full">
                {bookings.length} Total Bookings
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-gray-100 text-gray-400 uppercase tracking-wider font-semibold text-[10px]">
                    <th className="pb-3 px-3">Time</th>
                    <th className="pb-3 px-3">Client Name</th>
                    <th className="pb-3 px-3">Phone (Mandatory)</th>
                    <th className="pb-3 px-3">Service</th>
                    <th className="pb-3 px-3">Assigned Artist</th>
                    <th className="pb-3 px-3">Status</th>
                    <th className="pb-3 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 font-medium">
                  {bookings.map(b => {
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
                          {b.status === 'arrived' && (
                            !b.stylist_id ? (
                              <span className="text-[10px] bg-amber-100 border border-amber-300 text-amber-900 px-2 py-1 rounded-lg font-bold animate-pulse inline-block">
                                👈 Assign Stylist
                              </span>
                            ) : (
                              <span className="text-[10px] bg-emerald-100 border border-emerald-300 text-emerald-900 px-2 py-1 rounded-lg font-bold inline-block">
                                ✓ Dispatched to Stylist
                              </span>
                            )
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : activeTab === 'frontdesk-clients' ? (
        <ClientCRM />
      ) : (
        /* OPERATOR BOOKING COUNTER FORM */
        <div className="max-w-2xl mx-auto bg-white rounded-2xl p-8 border border-salon-gold/20 shadow-2xl space-y-6">
          <div className="flex items-center space-x-3 border-b border-salon-gold/10 pb-4">
            <div className="w-12 h-12 rounded-xl bg-salon-navy text-salon-gold flex items-center justify-center shadow-md">
              <PhoneCall size={24} />
            </div>
            <div>
              <h3 className="font-serif text-xl font-bold text-salon-navy">Frontdesk Operator Booking Counter</h3>
              <p className="text-xs text-gray-500">Book appointments for clients calling on the phone or walking in</p>
            </div>
          </div>

          <form onSubmit={handleOperatorBook} className="space-y-5">
            {/* MANDATORY PHONE NUMBER (PUT FIRST FOR INSTANT CRM POPULATION) */}
            <div className="bg-amber-500/5 p-4 rounded-xl border border-amber-500/20 shadow-sm">
              <label className="block text-xs font-extrabold uppercase tracking-wider text-salon-navy mb-1 flex items-center justify-between">
                <span>1. Client Telephone Number <span className="text-rose-500">*</span></span>
                <span className="text-[10px] text-amber-700 font-semibold bg-amber-100 px-2 py-0.5 rounded">Auto-populates Client Name</span>
              </label>
              <p className="text-[11px] text-gray-500 mb-2">
                Type the client's phone number to instantly populate their registered profile and attach service history.
              </p>
              <div className="relative">
                <Phone size={16} className="absolute left-3.5 top-3.5 text-salon-gold" />
                <input
                  type="tel"
                  required
                  placeholder="E.g., +1 (555) 019-2831 or 0911..."
                  value={clientPhone}
                  onChange={(e) => {
                    const val = e.target.value;
                    setClientPhone(val);
                    const clean = val.replace(/\D/g, '');
                    if (clean.length >= 3) {
                      const existingUser = users.find(u => u.role === 'client' && u.phone_number && u.phone_number.replace(/\D/g, '').includes(clean));
                      if (existingUser) {
                        setClientName(`${existingUser.first_name || ''} ${existingUser.last_name || ''}`.trim());
                      } else {
                        const existingBooking = bookings.find(b => b.client_phone && b.client_phone.replace(/\D/g, '').includes(clean));
                        if (existingBooking && existingBooking.client_name) {
                          setClientName(existingBooking.client_name);
                        }
                      }
                    }
                  }}
                  className="w-full bg-white border-2 border-salon-gold/60 rounded-xl py-3 pl-10 pr-4 text-sm font-semibold text-salon-navy placeholder-gray-400 focus:outline-none focus:border-salon-gold focus:ring-1 focus:ring-salon-gold shadow-inner font-mono text-base"
                />
              </div>
            </div>

            {/* Client Name (Auto-populated) */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-salon-navy mb-2 flex items-center justify-between">
                <span>2. Client Full Name <span className="text-rose-500">*</span></span>
                {clientName && <span className="text-[10px] text-emerald-700 font-bold bg-emerald-100 px-2 py-0.5 rounded flex items-center"><CheckCircle size={10} className="mr-1"/> Populated from Directory</span>}
              </label>
              <div className="relative">
                <User size={16} className="absolute left-3.5 top-3.5 text-gray-400" />
                <input
                  type="text"
                  required
                  placeholder="E.g., Samantha Wright"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  className="w-full bg-salon-cream/50 border border-gray-200 rounded-xl py-3 pl-10 pr-4 text-sm font-bold text-salon-navy placeholder-gray-400 focus:outline-none focus:border-salon-gold focus:ring-1 focus:ring-salon-gold transition-colors"
                />
              </div>
            </div>

            {/* Select Service */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-salon-navy mb-2">
                Select Service <span className="text-rose-500">*</span>
              </label>
              <select
                required
                value={selectedService}
                onChange={(e) => setSelectedService(e.target.value)}
                className="w-full bg-salon-cream/50 border border-gray-200 rounded-xl py-3 px-4 text-sm text-salon-navy focus:outline-none focus:border-salon-gold focus:ring-1 focus:ring-salon-gold"
              >
                <option value="">Choose a salon service...</option>
                {activeServices.map(s => (
                  <option key={s.id} value={s.id}>{s.service_name} ({s.base_price} ETB - {s.duration_minutes} mins)</option>
                ))}
              </select>
            </div>

            {/* Select Artist */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-salon-navy mb-2">
                Assign Stylist / Specialist <span className="text-rose-500">*</span>
              </label>
              <select
                required
                value={selectedStylist}
                onChange={(e) => setSelectedStylist(e.target.value)}
                className="w-full bg-salon-cream/50 border border-gray-200 rounded-xl py-3 px-4 text-sm text-salon-navy focus:outline-none focus:border-salon-gold focus:ring-1 focus:ring-salon-gold"
              >
                <option value="">Choose preferred stylist...</option>
                {stylistDetails.map(s => (
                  <option key={s.id} value={s.id}>{s.user.first_name} {s.user.last_name} ({s.rating} ★)</option>
                ))}
              </select>
            </div>

            {/* Date & Time */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-salon-navy mb-2">
                  Date <span className="text-rose-500">*</span>
                </label>
                <input
                  type="date"
                  required
                  value={bookingDate}
                  onChange={(e) => setBookingDate(e.target.value)}
                  className="w-full bg-salon-cream/50 border border-gray-200 rounded-xl py-3 px-4 text-sm text-salon-navy focus:outline-none focus:border-salon-gold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-salon-navy mb-2">
                  Time <span className="text-rose-500">*</span>
                </label>
                <input
                  type="time"
                  required
                  value={bookingTime}
                  onChange={(e) => setBookingTime(e.target.value)}
                  className="w-full bg-salon-cream/50 border border-gray-200 rounded-xl py-3 px-4 text-sm text-salon-navy focus:outline-none focus:border-salon-gold"
                />
              </div>
            </div>

            {/* Notes */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-salon-navy mb-2">
                Special Instructions / Caller Requests
              </label>
              <textarea
                rows="3"
                placeholder="E.g., Caller mentioned running 5 minutes late, wants complimentary tea."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full bg-salon-cream/50 border border-gray-200 rounded-xl py-3 px-4 text-sm text-salon-navy focus:outline-none focus:border-salon-gold"
              ></textarea>
            </div>

            {/* Submit */}
            <button
              type="submit"
              className="w-full py-4 bg-salon-gold hover:bg-salon-gold-light text-salon-navy font-extrabold rounded-xl text-sm transition-all shadow-lg hover:scale-[1.01] uppercase tracking-wider gold-gradient"
            >
              Confirm Operator Appointment
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
