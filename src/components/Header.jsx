import React from 'react';
import { useSalon } from '../context/SalonContext';
import { User, ShieldAlert, Laptop, Eye } from 'lucide-react';

export default function Header({ currentTab, setCurrentTab }) {
  const { currentUser, loginAs, users, arrivalAlerts } = useSalon();

  // Handle switching simulated profile
  const handleRoleChange = (e) => {
    const selectedUserId = e.target.value;
    loginAs(selectedUserId);
    
    // Auto redirect to first tab of that role
    const selectedUser = users.find(u => u.id === selectedUserId);
    if (selectedUser) {
      if (selectedUser.role === 'admin') setCurrentTab('dashboard');
      else if (selectedUser.role === 'stylist') setCurrentTab('stylist-bookings');
      else if (selectedUser.role === 'cashier') setCurrentTab('cashier-checkout');
      else if (selectedUser.role === 'client') setCurrentTab('client-book');
      else if (selectedUser.role === 'frontdesk') setCurrentTab('frontdesk-monitor');
    }
  };

  return (
    <header className="h-20 bg-white border-b border-salon-gold/15 px-8 flex items-center justify-between shadow-sm z-10">
      {/* Title / Tab Name */}
      <div>
        <h2 className="text-xl font-semibold text-salon-navy font-serif capitalize">
          {currentTab.replace('-', ' ')}
        </h2>
        <p className="text-xs text-gray-500">Alef Beauty Salon Control Panel</p>
      </div>

      {/* Simulator Switcher / User Profile info */}
      <div className="flex items-center space-x-6">
        {/* Role Quick Switcher Panel (Available for testing across all roles) */}
        {currentUser && (
          <div className="flex items-center space-x-2 bg-salon-cream py-1.5 px-3 rounded-xl border border-salon-gold/20 shadow-inner">
            <Eye size={15} className="text-salon-gold animate-pulse" />
            <span className="text-[11px] font-bold text-salon-navy uppercase tracking-wider">Simulate Role:</span>
            <select 
              value={currentUser.id} 
              onChange={handleRoleChange}
              className="bg-transparent text-xs font-semibold text-salon-navy focus:outline-none cursor-pointer border-none"
            >
              {users.map(u => (
                <option key={u.id} value={u.id} className="text-salon-navy font-sans font-medium">
                  {u.first_name} {u.last_name} ({u.role})
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Arrival Alerts Badge */}
        {(currentUser?.role === 'frontdesk' || currentUser?.role === 'cashier' || currentUser?.role === 'admin') && arrivalAlerts?.length > 0 && (
          <div className="flex items-center space-x-1.5 px-3 py-1.5 bg-rose-500 text-white rounded-full text-xs font-bold shadow-lg shadow-rose-500/30 animate-pulse">
            <ShieldAlert size={16} />
            <span>{arrivalAlerts.length} Call {arrivalAlerts.length === 1 ? 'Alert' : 'Alerts'}!</span>
          </div>
        )}

        {/* User Card */}
        <div className="flex items-center space-x-3">
          <div className="text-right">
            <div className="text-sm font-semibold text-salon-navy font-serif leading-4">
              {currentUser.first_name} {currentUser.last_name}
            </div>
            <div className="text-[10px] text-salon-gold font-bold tracking-wider uppercase">
              {currentUser.role}
            </div>
          </div>
          <img 
            src={currentUser.profile_image} 
            alt={currentUser.first_name} 
            className="w-10 h-10 rounded-full object-cover border-2 border-salon-gold/50 shadow-md"
          />
        </div>
      </div>
    </header>
  );
}
