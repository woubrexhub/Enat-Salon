import React from 'react';
import { 
  TrendingUp, Scissors, Package, Users, 
  Calendar, ShoppingCart, User, Award, ShieldAlert, LogOut, Clock
} from 'lucide-react';
import { useSalon } from '../context/SalonContext';

export default function Sidebar({ currentTab, setCurrentTab, role }) {
  const { logout } = useSalon();
  const getNavItems = () => {
    switch (role) {
      case 'admin':
        return [
          { id: 'dashboard', label: 'Analytics Dashboard', icon: TrendingUp },
          { id: 'bookings', label: 'Assign Artists & Bookings', icon: Calendar },
          { id: 'clients', label: 'Client CRM & Loyalty', icon: Award },
          { id: 'services', label: 'Manage Services', icon: Scissors },
          { id: 'products', label: 'Product Inventory', icon: Package },
          { id: 'stylists', label: 'Stylist Commissions', icon: Users },
        ];
      case 'stylist':
        return [
          { id: 'stylist-bookings', label: 'Today\'s Bookings', icon: Calendar },
          { id: 'stylist-earnings', label: 'My Earnings', icon: TrendingUp },
        ];
      case 'cashier':
        return [
          { id: 'cashier-checkout', label: 'Checkout Counter', icon: ShoppingCart },
          { id: 'cashier-history', label: 'Transaction Ledger', icon: TrendingUp },
        ];
      case 'frontdesk':
        return [
          { id: 'frontdesk-monitor', label: 'Arrival & Call Alerts', icon: ShieldAlert },
          { id: 'frontdesk-book', label: 'Operator Book Counter', icon: Calendar },
          { id: 'frontdesk-clients', label: 'Client CRM Directory', icon: Users },
        ];
      case 'client':
      default:
        return [
          { id: 'client-book', label: 'Book Appointment', icon: Calendar },
          { id: 'client-queue', label: 'Live Queue Tracker', icon: Clock },
          { id: 'client-loyalty', label: 'My Loyalty & History', icon: Award },
        ];
    }
  };

  const navItems = getNavItems();

  return (
    <div className="w-64 bg-salon-navy text-white flex flex-col h-screen border-r border-salon-gold/20 shadow-2xl z-20">
      {/* Brand Logo */}
      <div className="p-6 border-b border-salon-gold/20 flex flex-col items-center justify-center text-center">
        <h1 className="font-serif text-3xl tracking-widest font-extrabold text-gold-gradient drop-shadow-md">
          ALEF
        </h1>
        <p className="text-[10px] tracking-[0.2em] text-salon-gold/80 mt-1 uppercase font-medium">
          BEAUTY SALON
        </p>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setCurrentTab(item.id)}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-300 ${
                isActive
                  ? 'bg-salon-gold text-salon-navy font-semibold shadow-lg shadow-salon-gold/20 translate-x-1'
                  : 'text-gray-300 hover:bg-salon-slate/50 hover:text-white hover:translate-x-1'
              }`}
            >
              <Icon size={18} className={isActive ? 'text-salon-navy' : 'text-salon-gold'} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Log Out Button */}
      <div className="px-4 py-2 border-t border-salon-gold/10">
        <button
          onClick={logout}
          className="w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-sm font-medium text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 transition-all duration-300 hover:translate-x-1"
        >
          <LogOut size={18} className="text-rose-400" />
          <span>Sign Out</span>
        </button>
      </div>

      {/* Role Indicator Info */}
      <div className="p-4 m-4 rounded-xl bg-salon-slate/60 border border-salon-gold/15 text-center">
        <div className="text-[10px] uppercase tracking-wider text-salon-gold font-semibold mb-1">
          Simulated Interface
        </div>
        <div className="text-xs text-gray-300 flex items-center justify-center space-x-1 font-medium capitalize">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse inline-block mr-1"></span>
          {role} Workspace
        </div>
      </div>
    </div>
  );
}
