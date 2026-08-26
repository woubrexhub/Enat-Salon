import React, { useState, useEffect } from 'react';
import { SalonProvider, useSalon } from './context/SalonContext';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import LoginPage from './components/LoginPage';
import ClientPortal from './modules/ClientPortal';
import StylistInterface from './modules/StylistInterface';
import CashierTerminal from './modules/CashierTerminal';
import AdminDashboard from './modules/AdminDashboard';
import FrontdeskInterface from './modules/FrontdeskInterface';

function SalonAppContent() {
  const { currentUser, isAuthenticated } = useSalon();
  
  // Set default tab based on the simulated role
  const getDefaultTab = (role) => {
    switch (role) {
      case 'admin': return 'dashboard';
      case 'stylist': return 'stylist-bookings';
      case 'cashier': return 'cashier-checkout';
      case 'frontdesk': return 'frontdesk-monitor';
      case 'client':
      default:
        return 'client-book';
    }
  };

  const [currentTab, setCurrentTab] = useState('dashboard');

  // Sync tab when currentUser changes
  useEffect(() => {
    if (currentUser) {
      setCurrentTab(getDefaultTab(currentUser.role));
    }
  }, [currentUser]);

  if (!isAuthenticated || !currentUser) {
    return <LoginPage />;
  }

  const role = currentUser.role;

  const renderActiveModule = () => {
    switch (role) {
      case 'admin':
        return <AdminDashboard activeTab={currentTab} />;
      case 'stylist':
        return <StylistInterface activeTab={currentTab} />;
      case 'cashier':
        return <CashierTerminal activeTab={currentTab} />;
      case 'frontdesk':
        return <FrontdeskInterface activeTab={currentTab} />;
      case 'client':
      default:
        return <ClientPortal activeTab={currentTab} />;
    }
  };

  return (
    <div className="flex h-screen overflow-hidden bg-salon-cream">
      {/* Sidebar Navigation */}
      <Sidebar currentTab={currentTab} setCurrentTab={setCurrentTab} role={role} />

      {/* Main Container */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header Bar */}
        <Header currentTab={currentTab} setCurrentTab={setCurrentTab} />

        {/* Dynamic content scrollable area */}
        <main className="flex-1 overflow-y-auto p-8 bg-[#FAF8F5]">
          {renderActiveModule()}
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <SalonProvider>
      <SalonAppContent />
    </SalonProvider>
  );
}
