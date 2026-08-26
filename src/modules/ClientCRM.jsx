import React, { useState } from 'react';
import { useSalon } from '../context/SalonContext';
import { 
  Search, Phone, Award, AlertTriangle, Calendar, 
  ChevronRight, User, DollarSign, Clock, Sparkles, X, History, Plus
} from 'lucide-react';

export default function ClientCRM() {
  const { users, clientProfiles, bookings, services, registerClient } = useSalon();
  const [searchQuery, setSearchQuery] = useState('');
  const [filterSegment, setFilterSegment] = useState('all'); // 'all' | 'best' | 'lost'
  const [selectedClient, setSelectedClient] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newClientData, setNewClientData] = useState({ first_name: '', last_name: '', phone: '', email: '', hair_type: 'normal', allergies: 'none' });

  const handleAddClient = (e) => {
    e.preventDefault();
    if (!newClientData.phone || !newClientData.first_name) {
      alert('Please provide at least a telephone number and first name.');
      return;
    }
    registerClient(newClientData);
    setShowAddModal(false);
    setNewClientData({ first_name: '', last_name: '', phone: '', email: '', hair_type: 'normal', allergies: 'none' });
    alert('✨ New client successfully registered into CRM directory!');
  };

  // Combine client accounts & profiles
  const clientDirectory = users.filter(u => u.role === 'client').map(u => {
    const profile = clientProfiles.find(p => p.user_id === u.id) || {};
    const clientBookings = bookings.filter(b => 
      (b.client_id === u.id || (b.client_phone && b.client_phone === u.phone_number)) && 
      (b.status === 'completed' || b.status === 'checked-out')
    );
    
    // Derive service timeline history
    const visitHistory = profile.visit_history && profile.visit_history.length > 0 
      ? profile.visit_history 
      : clientBookings.map(b => ({
          id: b.id,
          date: b.booking_date,
          services: b.services.map(s => {
            const x = services.find(srv => srv.id === s.service_id);
            return x ? x.service_name : 'Salon Service';
          }),
          amount: b.services.reduce((acc, s) => acc + (s.total_price || 0), 0)
        }));

    const totalSpentVal = profile.total_spent || visitHistory.reduce((acc, h) => acc + (h.amount || 0), 0);
    const visitCountVal = visitHistory.length;
    const lastVisitVal = profile.last_visit || (visitHistory[0] ? visitHistory[0].date : null);

    // Determine if lost (>30 days since last visit or never visited)
    let isLost = false;
    if (!lastVisitVal) {
      isLost = true;
    } else {
      const visitDate = new Date(lastVisitVal);
      const diffDays = Math.floor((new Date() - visitDate) / (1000 * 60 * 60 * 24));
      if (diffDays > 30) isLost = true;
    }

    // Determine if Best Customer (VIP)
    const isVip = totalSpentVal >= 150 || visitCountVal >= 2;

    return {
      id: u.id,
      name: `${u.first_name || 'Client'} ${u.last_name || ''}`.trim(),
      phone: u.phone_number || 'Unregistered Phone',
      email: u.email || '',
      profile_image: u.profile_image || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop',
      loyaltyPoints: profile.loyalty_points || Math.floor(totalSpentVal),
      totalSpent: totalSpentVal,
      visitCount: visitCountVal,
      lastVisit: lastVisitVal || 'Never',
      isLost,
      isVip,
      history: visitHistory
    };
  });

  // Filter clients
  const filteredClients = clientDirectory.filter(c => {
    const query = searchQuery.toLowerCase().trim();
    const matchesQuery = c.phone.toLowerCase().includes(query) || c.name.toLowerCase().includes(query);
    if (!matchesQuery) return false;
    
    if (filterSegment === 'best') return c.isVip || c.totalSpent > 0;
    if (filterSegment === 'lost') return c.isLost;
    return true;
  }).sort((a, b) => {
    if (filterSegment === 'best') return b.totalSpent - a.totalSpent;
    return b.visitCount - a.visitCount;
  });

  const totalVipsCount = clientDirectory.filter(c => c.isVip).length;
  const totalLostCount = clientDirectory.filter(c => c.isLost).length;

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-12 animate-fadeIn">
      {/* Top Banner */}
      <div className="bg-salon-navy text-white rounded-3xl p-8 border border-salon-gold/20 relative overflow-hidden shadow-2xl flex flex-col md:flex-row justify-between items-start md:items-center">
        <div className="absolute -right-12 -top-12 w-64 h-64 bg-salon-gold/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="z-10 space-y-2">
          <div className="flex items-center space-x-2 text-salon-gold uppercase tracking-widest text-xs font-bold">
            <Sparkles size={16} />
            <span>Customer Intelligence & CRM</span>
          </div>
          <h2 className="font-serif text-3xl font-extrabold tracking-wide">Client Directory & Visit Ledger</h2>
          <p className="text-xs text-gray-300 max-w-xl">
            Search clients instantly via telephone number, track lifetime service usage dates, and isolate Top VIPs or At-Risk Churned customers.
          </p>
        </div>

        {/* Quick KPI stats */}
        <div className="grid grid-cols-3 gap-4 mt-6 md:mt-0 z-10 w-full md:w-auto">
          <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/10 text-center">
            <div className="text-[10px] text-gray-300 uppercase font-bold">Total Clients</div>
            <div className="font-serif text-2xl font-bold text-white mt-1">{clientDirectory.length}</div>
          </div>
          <div className="bg-salon-gold/20 backdrop-blur-md p-4 rounded-2xl border border-salon-gold/30 text-center">
            <div className="text-[10px] text-salon-gold uppercase font-bold">🏆 VIP Best</div>
            <div className="font-serif text-2xl font-bold text-salon-gold mt-1">{totalVipsCount}</div>
          </div>
          <div className="bg-rose-500/20 backdrop-blur-md p-4 rounded-2xl border border-rose-500/30 text-center">
            <div className="text-[10px] text-rose-300 uppercase font-bold">⚠️ Churned Lost</div>
            <div className="font-serif text-2xl font-bold text-rose-300 mt-1">{totalLostCount}</div>
          </div>
        </div>
      </div>

      {/* Search Bar and Segment Filters */}
      <div className="bg-white rounded-2xl p-6 border border-salon-gold/15 shadow-sm space-y-6">
        <div className="flex flex-col lg:flex-row justify-between items-center gap-4">
          {/* Search Bar + Add Client Button */}
          <div className="flex items-center space-x-3 w-full lg:w-auto flex-1 max-w-xl">
            <div className="relative flex-1">
              <Phone size={18} className="absolute left-3.5 top-3.5 text-salon-gold" />
              <input 
                type="text" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search telephone number or name..."
                className="w-full pl-11 pr-4 py-3 rounded-xl border border-salon-gold/30 bg-salon-cream/30 text-sm text-salon-navy placeholder-gray-400 focus:outline-none focus:border-salon-gold focus:ring-1 focus:ring-salon-gold font-medium"
              />
              {searchQuery && (
                <button onClick={() => setSearchQuery('')} className="absolute right-3 top-3.5 text-gray-400 hover:text-gray-600">
                  <X size={16} />
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="bg-salon-gold hover:bg-salon-gold-light gold-gradient text-salon-navy px-4 py-3 rounded-xl text-xs font-extrabold shadow-md hover:scale-105 transition-all flex items-center space-x-1.5 whitespace-nowrap"
            >
              <Plus size={16} />
              <span>Add New Client</span>
            </button>
          </div>

          {/* Segment Buttons */}
          <div className="flex bg-salon-cream p-1.5 rounded-xl border border-salon-gold/20 w-full md:w-auto">
            <button
              onClick={() => setFilterSegment('all')}
              className={`flex-1 md:flex-initial px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                filterSegment === 'all' ? 'bg-salon-navy text-white shadow-md' : 'text-gray-600 hover:text-salon-navy'
              }`}
            >
              All Clients ({clientDirectory.length})
            </button>
            <button
              onClick={() => setFilterSegment('best')}
              className={`flex-1 md:flex-initial px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center space-x-1 ${
                filterSegment === 'best' ? 'bg-salon-gold text-salon-navy shadow-md' : 'text-gray-600 hover:text-salon-navy'
              }`}
            >
              <Award size={14} className={filterSegment === 'best' ? 'text-salon-navy' : 'text-salon-gold'} />
              <span>Best Customers</span>
            </button>
            <button
              onClick={() => setFilterSegment('lost')}
              className={`flex-1 md:flex-initial px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center space-x-1 ${
                filterSegment === 'lost' ? 'bg-rose-600 text-white shadow-md' : 'text-gray-600 hover:text-rose-600'
              }`}
            >
              <AlertTriangle size={14} className={filterSegment === 'lost' ? 'text-white' : 'text-rose-500'} />
              <span>Lost Clients (&gt;30d)</span>
            </button>
          </div>
        </div>

        {/* Directory Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-gray-100 text-gray-400 uppercase tracking-wider font-semibold text-[10px]">
                <th className="pb-3 px-4">Client Member</th>
                <th className="pb-3 px-4">Telephone Number</th>
                <th className="pb-3 px-4 text-center">Lifetime Visits</th>
                <th className="pb-3 px-4 text-right">Total Spent</th>
                <th className="pb-3 px-4">Last Visit Date</th>
                <th className="pb-3 px-4">Segment Status</th>
                <th className="pb-3 px-4 text-right">Service Ledger</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 font-medium">
              {filteredClients.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-gray-400 italic">
                    No client profiles found matching "{searchQuery}". Try registering a walk-in booking.
                  </td>
                </tr>
              ) : (
                filteredClients.map(c => (
                  <tr key={c.id} className="hover:bg-salon-cream/50 transition-colors">
                    {/* Member Profile */}
                    <td className="py-4 px-4 flex items-center space-x-3">
                      <img src={c.profile_image} alt={c.name} className="w-9 h-9 rounded-full object-cover border border-salon-gold/40 shadow-sm" />
                      <div>
                        <div className="font-bold text-salon-navy text-sm font-serif">{c.name}</div>
                        <div className="text-[10px] text-gray-400">{c.email}</div>
                      </div>
                    </td>

                    {/* Telephone */}
                    <td className="py-4 px-4 font-mono font-bold text-salon-gold text-sm tracking-wide">
                      {c.phone}
                    </td>

                    {/* Visits */}
                    <td className="py-4 px-4 text-center">
                      <span className="bg-salon-cream px-3 py-1 rounded-full font-bold text-salon-navy border border-salon-gold/20">
                        {c.visitCount} visits
                      </span>
                    </td>

                    {/* Total Spent */}
                    <td className="py-4 px-4 text-right font-bold text-salon-navy text-sm font-mono">
                      {c.totalSpent.toFixed(2)} ETB
                    </td>

                    {/* Last Visit Date */}
                    <td className="py-4 px-4 text-gray-600 font-mono">
                      {c.lastVisit}
                    </td>

                    {/* Badges */}
                    <td className="py-4 px-4">
                      {c.isVip && (
                        <span className="px-2.5 py-1 bg-amber-100 text-amber-800 rounded-full text-[10px] font-bold uppercase tracking-wider inline-flex items-center space-x-1 mr-1.5 border border-amber-300">
                          <span>🌟 VIP Best</span>
                        </span>
                      )}
                      {c.isLost ? (
                        <span className="px-2.5 py-1 bg-rose-100 text-rose-800 rounded-full text-[10px] font-bold uppercase tracking-wider border border-rose-200">
                          ⚠️ Lost / At-Risk
                        </span>
                      ) : (
                        !c.isVip && <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 rounded-full text-[10px] font-bold uppercase tracking-wider">🟢 Active</span>
                      )}
                    </td>

                    {/* View History Action */}
                    <td className="py-4 px-4 text-right">
                      <button
                        onClick={() => setSelectedClient(c)}
                        className="px-3 py-1.5 rounded-xl bg-salon-navy hover:bg-salon-gold hover:text-salon-navy text-white text-[11px] font-bold transition-all inline-flex items-center space-x-1 shadow-sm"
                      >
                        <History size={13} />
                        <span>View Ledger</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Client History Timeline Modal */}
      {selectedClient && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-8 shadow-2xl border border-salon-gold/30 relative overflow-hidden max-h-[90vh] flex flex-col">
            {/* Header */}
            <div className="flex justify-between items-start border-b border-gray-100 pb-5">
              <div className="flex items-center space-x-4">
                <img src={selectedClient.profile_image} alt={selectedClient.name} className="w-14 h-14 rounded-full object-cover border-2 border-salon-gold shadow-md" />
                <div>
                  <h3 className="font-serif text-2xl font-extrabold text-salon-navy">{selectedClient.name}</h3>
                  <div className="flex items-center space-x-3 mt-1 text-xs text-gray-500">
                    <span className="font-mono font-bold text-salon-gold bg-salon-gold/10 px-2 py-0.5 rounded border border-salon-gold/20">
                      📞 {selectedClient.phone}
                    </span>
                    <span>• {selectedClient.visitCount} Lifetime Visits</span>
                  </div>
                </div>
              </div>
              <button onClick={() => setSelectedClient(null)} className="p-2 rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>

            {/* Timeline Body */}
            <div className="py-6 flex-1 overflow-y-auto space-y-4">
              <h4 className="font-serif font-bold text-salon-navy text-sm uppercase tracking-wider flex items-center space-x-2">
                <Calendar size={16} className="text-salon-gold" />
                <span>Service Usage &amp; Visit Date Ledger</span>
              </h4>

              {selectedClient.history.length === 0 ? (
                <div className="bg-salon-cream/50 rounded-2xl p-8 text-center text-gray-400 italic">
                  No service visits logged yet for this telephone number.
                </div>
              ) : (
                <div className="space-y-3 relative border-l-2 border-salon-gold/30 ml-3 pl-6">
                  {selectedClient.history.map((h, i) => (
                    <div key={i} className="bg-salon-cream/40 p-4 rounded-2xl border border-salon-gold/15 relative hover:bg-salon-cream transition-colors">
                      <span className="absolute -left-[31px] top-4 w-3.5 h-3.5 rounded-full bg-salon-gold border-2 border-white shadow"></span>
                      <div className="flex justify-between items-start mb-2">
                        <span className="font-mono font-bold text-xs bg-white px-2.5 py-1 rounded-lg border text-salon-navy shadow-sm">
                          📅 {h.date}
                        </span>
                        <span className="font-mono font-extrabold text-xs text-emerald-600">
                          +{(h.amount || 0).toFixed(2)} ETB
                        </span>
                      </div>
                      <div className="text-xs text-gray-700 font-semibold">
                        Services Used: <span className="text-salon-navy">{Array.isArray(h.services) ? h.services.join(', ') : 'Salon Service'}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="border-t border-gray-100 pt-5 flex justify-between items-center bg-gray-50/50 -mx-8 -mb-8 p-6 px-8 rounded-b-3xl">
              <div className="text-xs text-gray-500">
                Total Lifetime Spend: <strong className="text-salon-navy font-mono text-sm">{selectedClient.totalSpent.toFixed(2)} ETB</strong>
              </div>
              <button onClick={() => setSelectedClient(null)} className="px-6 py-2.5 bg-salon-gold text-salon-navy font-bold rounded-xl text-xs gold-gradient shadow-md">
                Close Timeline
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ADD NEW CLIENT MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 bg-salon-navy/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-lg w-full p-8 border border-salon-gold/20 shadow-2xl relative space-y-6">
            <button 
              onClick={() => setShowAddModal(false)}
              className="absolute right-6 top-6 w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-600"
            >
              <X size={16} />
            </button>

            <div className="flex items-center space-x-3 border-b border-gray-100 pb-4">
              <div className="w-12 h-12 rounded-2xl bg-salon-navy text-salon-gold flex items-center justify-center shadow">
                <User size={24} />
              </div>
              <div>
                <h3 className="font-serif text-2xl font-bold text-salon-navy">Register New Client</h3>
                <p className="text-xs text-gray-500">Create a permanent telephone profile in directory</p>
              </div>
            </div>

            <form onSubmit={handleAddClient} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-salon-navy mb-1">First Name *</label>
                  <input 
                    type="text" required placeholder="E.g. Sarah"
                    value={newClientData.first_name}
                    onChange={(e) => setNewClientData({...newClientData, first_name: e.target.value})}
                    className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:border-salon-gold focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-salon-navy mb-1">Last Name *</label>
                  <input 
                    type="text" required placeholder="E.g. Jenkins"
                    value={newClientData.last_name}
                    onChange={(e) => setNewClientData({...newClientData, last_name: e.target.value})}
                    className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:border-salon-gold focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-extrabold uppercase text-salon-navy mb-1">Telephone Number (Unique Key) *</label>
                <div className="relative">
                  <Phone size={16} className="absolute left-3.5 top-3.5 text-salon-gold" />
                  <input 
                    type="tel" required placeholder="+251 911 234 567"
                    value={newClientData.phone}
                    onChange={(e) => setNewClientData({...newClientData, phone: e.target.value})}
                    className="w-full pl-10 p-3 border-2 border-salon-gold/50 rounded-xl text-sm font-mono font-bold text-salon-navy focus:border-salon-gold focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-salon-navy mb-1">Email (Optional)</label>
                <input 
                  type="email" placeholder="sarah@example.com"
                  value={newClientData.email}
                  onChange={(e) => setNewClientData({...newClientData, email: e.target.value})}
                  className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:border-salon-gold focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="block text-[10px] font-bold uppercase text-gray-500 mb-1">Hair Type</label>
                  <select 
                    value={newClientData.hair_type}
                    onChange={(e) => setNewClientData({...newClientData, hair_type: e.target.value})}
                    className="w-full border border-gray-200 rounded-xl p-2.5 text-xs bg-salon-cream"
                  >
                    <option value="normal">Normal / Wavy</option>
                    <option value="curly">Curly / Coily</option>
                    <option value="straight">Fine Straight</option>
                    <option value="colored">Color Treated</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase text-rose-500 mb-1">Allergies</label>
                  <input 
                    type="text" placeholder="E.g. Bleach, Latex"
                    value={newClientData.allergies}
                    onChange={(e) => setNewClientData({...newClientData, allergies: e.target.value})}
                    className="w-full border border-gray-200 rounded-xl p-2.5 text-xs text-rose-600 font-semibold"
                  />
                </div>
              </div>

              <div className="flex space-x-3 pt-4 border-t border-gray-100">
                <button type="submit" className="flex-1 bg-salon-gold text-salon-navy font-bold py-3 rounded-xl text-xs gold-gradient shadow-md hover:scale-[1.02] transition-all">
                  Register Client Profile
                </button>
                <button type="button" onClick={() => setShowAddModal(false)} className="px-5 py-3 bg-gray-100 text-gray-600 font-bold rounded-xl text-xs hover:bg-gray-200">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
