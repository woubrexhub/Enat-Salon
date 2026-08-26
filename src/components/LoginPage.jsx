import React, { useState } from 'react';
import { useSalon } from '../context/SalonContext';
import { Lock, User, Eye, EyeOff, ShieldAlert, Sparkles, Phone, UserPlus } from 'lucide-react';

export default function LoginPage() {
  const { login, loginError, resetData, registerClient } = useSalon();
  const [showRegister, setShowRegister] = useState(false);
  const [regData, setRegData] = useState({ first_name: '', last_name: '', phone: '', email: '' });

  const handleRegisterSubmit = (e) => {
    e.preventDefault();
    if (!regData.first_name || !regData.phone) return;
    registerClient(regData);
  };
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showDemoCredentials, setShowDemoCredentials] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) return;

    setLoading(true);
    // Simulate brief network delay for premium feel
    setTimeout(() => {
      login(username, password);
      setLoading(false);
    }, 800);
  };

  const handleQuickLogin = (user, pass) => {
    setUsername(user);
    setPassword(pass);
    login(user, pass);
  };

  return (
    <div className="min-screen flex items-center justify-center bg-salon-navy relative overflow-hidden px-4" style={{ minHeight: '100vh' }}>
      {/* Decorative luxury circles */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-salon-gold/5 blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-salon-gold/5 blur-[120px] pointer-events-none"></div>

      <div className="w-full max-w-md z-10 flex flex-col items-center">
        {/* Logo and Brand */}
        <div className="text-center mb-8 flex flex-col items-center">
          <div className="w-16 h-16 rounded-full border border-salon-gold/40 flex items-center justify-center mb-4 bg-salon-navy/60 shadow-lg gold-glow">
            <Sparkles size={28} className="text-salon-gold" />
          </div>
          <h1 className="font-serif text-4xl tracking-widest font-extrabold text-gold-gradient drop-shadow-md">
            ALEF
          </h1>
          <p className="text-xs tracking-[0.25em] text-salon-gold/80 mt-1.5 uppercase font-medium">
            BEAUTY SALON
          </p>
        </div>

        {/* Login Card */}
        <div className="w-full glass-dark-card rounded-2xl p-8 shadow-2xl relative overflow-hidden border border-salon-gold/20">
          <div className="mb-6 text-center">
            <h2 className="text-lg font-serif font-bold text-white tracking-wide">Welcome to the Control Panel</h2>
            <p className="text-xs text-gray-400 mt-1">Please enter your credentials to authenticate</p>
          </div>

          {loginError && (
            <div className="mb-5 py-3 px-4 bg-rose-500/10 border border-rose-500/30 rounded-xl flex items-center space-x-2 text-rose-200 text-xs animate-shake">
              <ShieldAlert size={16} className="text-rose-400 flex-shrink-0" />
              <span>{loginError}</span>
            </div>
          )}

          {showRegister ? (
            <form onSubmit={handleRegisterSubmit} className="space-y-4 text-left animate-fadeIn">
              <div className="text-center mb-4 border-b border-salon-gold/15 pb-3">
                <h3 className="font-serif font-bold text-white text-base">Client Membership Registration</h3>
                <p className="text-[11px] text-salon-gold">Register with telephone number for instant check-in</p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">First Name *</label>
                  <input type="text" required value={regData.first_name} onChange={e => setRegData({...regData, first_name: e.target.value})} className="w-full bg-salon-navy/40 border border-salon-gold/20 rounded-xl p-2.5 text-xs text-white" placeholder="First name" />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Last Name</label>
                  <input type="text" value={regData.last_name} onChange={e => setRegData({...regData, last_name: e.target.value})} className="w-full bg-salon-navy/40 border border-salon-gold/20 rounded-xl p-2.5 text-xs text-white" placeholder="Last name" />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-salon-gold uppercase mb-1">Telephone Number (Mandatory) *</label>
                <div className="relative">
                  <Phone size={14} className="absolute left-3 top-3 text-salon-gold" />
                  <input type="tel" required value={regData.phone} onChange={e => setRegData({...regData, phone: e.target.value})} className="w-full bg-salon-navy/40 border border-salon-gold/40 rounded-xl py-2.5 pl-9 pr-3 text-xs text-white font-mono font-bold" placeholder="+251 911 000000" />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Email Address (Optional)</label>
                <input type="email" value={regData.email} onChange={e => setRegData({...regData, email: e.target.value})} className="w-full bg-salon-navy/40 border border-salon-gold/20 rounded-xl p-2.5 text-xs text-white" placeholder="client@example.com" />
              </div>

              <div className="flex space-x-2 pt-2">
                <button type="button" onClick={() => setShowRegister(false)} className="flex-1 py-2.5 bg-gray-700 hover:bg-gray-600 text-white text-xs font-semibold rounded-xl">Cancel</button>
                <button type="submit" className="flex-1 py-2.5 bg-salon-gold text-salon-navy text-xs font-bold rounded-xl gold-gradient">Complete Sign Up</button>
              </div>
            </form>
          ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Username/Email Input */}
            <div>
              <label className="block text-[11px] font-bold text-salon-gold/90 uppercase tracking-wider mb-2">
                Username or Email
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-400">
                  <User size={16} className="text-salon-gold/60" />
                </span>
                <input
                  type="text"
                  required
                  placeholder="Enter username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full bg-salon-navy/40 border border-salon-gold/20 rounded-xl py-3 pl-10 pr-4 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-salon-gold transition-colors focus:ring-1 focus:ring-salon-gold"
                />
              </div>
            </div>

            {/* Password Input */}
            <div>
              <label className="block text-[11px] font-bold text-salon-gold/90 uppercase tracking-wider mb-2">
                Password
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-400">
                  <Lock size={16} className="text-salon-gold/60" />
                </span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="Enter password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-salon-navy/40 border border-salon-gold/20 rounded-xl py-3 pl-10 pr-10 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-salon-gold transition-colors focus:ring-1 focus:ring-salon-gold"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-gray-400 hover:text-salon-gold transition-colors"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className={`w-full py-3.5 rounded-xl text-sm font-semibold text-salon-navy transition-all duration-300 shadow-md ${
                loading
                  ? 'bg-salon-gold/50 cursor-not-allowed text-salon-navy/70'
                  : 'bg-salon-gold hover:bg-salon-gold-light gold-gradient hover:gold-gradient-hover hover:scale-[1.01] hover:shadow-lg hover:shadow-salon-gold/15 active:scale-[0.99]'
              }`}
            >
              {loading ? (
                <div className="flex items-center justify-center space-x-2">
                  <span className="w-4 h-4 border-2 border-salon-navy border-t-transparent rounded-full animate-spin"></span>
                  <span>Authenticating...</span>
                </div>
              ) : (
                <span>Access Dashboard</span>
              )}
            </button>
          </form>
          )}

          {/* Quick Simulated Accounts Panel */}
          <div className="mt-8 border-t border-salon-gold/10 pt-4 flex flex-col items-center space-y-2.5">
            {!showRegister && (
              <button
                type="button"
                onClick={() => setShowRegister(true)}
                className="text-xs text-emerald-400 font-bold hover:underline mb-1 flex items-center space-x-1"
              >
                <UserPlus size={14} />
                <span>New Client? Sign Up with Phone Number</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setShowDemoCredentials(!showDemoCredentials)}
              className="text-xs text-salon-gold hover:underline flex items-center justify-center space-x-1"
            >
              <span>{showDemoCredentials ? 'Hide' : 'Show'} Demo Accounts List</span>
            </button>

            <button
              type="button"
              onClick={resetData}
              className="text-[10px] text-gray-500 hover:text-rose-400 transition-colors hover:underline"
            >
              Reset App Data (Restore Defaults)
            </button>

            {showDemoCredentials && (
              <div className="mt-3 bg-salon-navy/80 rounded-xl p-3 border border-salon-gold/10 grid grid-cols-2 gap-2 text-[10px] text-gray-300 font-medium">
                <button 
                  onClick={() => handleQuickLogin('admin', 'admin123')}
                  className="p-2 border border-salon-gold/15 rounded-lg bg-salon-navy/40 hover:bg-salon-gold/10 hover:border-salon-gold/30 text-left transition-all"
                >
                  <div className="font-semibold text-salon-gold">Genevieve (Admin)</div>
                  <div className="text-gray-400 mt-0.5">User: admin</div>
                  <div className="text-gray-400">Pass: admin123</div>
                </button>

                <button 
                  onClick={() => handleQuickLogin('elena', 'elena123')}
                  className="p-2 border border-salon-gold/15 rounded-lg bg-salon-navy/40 hover:bg-salon-gold/10 hover:border-salon-gold/30 text-left transition-all"
                >
                  <div className="font-semibold text-salon-gold">Elena (Stylist)</div>
                  <div className="text-gray-400 mt-0.5">User: elena</div>
                  <div className="text-gray-400">Pass: elena123</div>
                </button>

                <button 
                  onClick={() => handleQuickLogin('chloe', 'chloe123')}
                  className="p-2 border border-salon-gold/15 rounded-lg bg-salon-navy/40 hover:bg-salon-gold/10 hover:border-salon-gold/30 text-left transition-all"
                >
                  <div className="font-semibold text-salon-gold">Chloe (Stylist)</div>
                  <div className="text-gray-400 mt-0.5">User: chloe</div>
                  <div className="text-gray-400">Pass: chloe123</div>
                </button>

                <button 
                  onClick={() => handleQuickLogin('sophie', 'sophie123')}
                  className="p-2 border border-salon-gold/15 rounded-lg bg-salon-navy/40 hover:bg-salon-gold/10 hover:border-salon-gold/30 text-left transition-all"
                >
                  <div className="font-semibold text-salon-gold">Sophie (Cashier)</div>
                  <div className="text-gray-400 mt-0.5">User: sophie</div>
                  <div className="text-gray-400">Pass: sophie123</div>
                </button>

                <button 
                  onClick={() => handleQuickLogin('frontdesk', 'frontdesk123')}
                  className="p-2 border border-salon-gold/15 rounded-lg bg-salon-navy/40 hover:bg-salon-gold/10 hover:border-salon-gold/30 text-left transition-all col-span-2"
                >
                  <div className="font-semibold text-salon-gold">Rachel (Frontdesk Operator)</div>
                  <div className="text-gray-400 mt-0.5">User: frontdesk</div>
                  <div className="text-gray-400">Pass: frontdesk123</div>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
