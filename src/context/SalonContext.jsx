import React, { createContext, useContext, useState, useEffect } from 'react';

const SalonContext = createContext();

// Helper for temporary IDs
const uuid = () => Math.random().toString(36).substring(2, 11);

export const SalonProvider = ({ children }) => {
  const [services, setServices] = useState([]);
  const [products, setProducts] = useState([]);
  const [stylists, setStylists] = useState([]);
  const [users, setUsers] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [arrivalAlerts, setArrivalAlerts] = useState([]);
  const [commissionRates, setCommissionRates] = useState([]);
  const [inventoryLogs, setInventoryLogs] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [commissions, setCommissions] = useState([]);
  const [reviews, setReviews] = useState([]);

  const [isAuthenticated, setIsAuthenticated] = useState(() => localStorage.getItem('salon_isAuthenticated') === 'true');
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('currentUser');
    return saved ? JSON.parse(saved) : null;
  });
  const [loginError, setLoginError] = useState(null);

  // FETCH DATA FROM MYSQL BACKEND
  const fetchData = async () => {
    try {
      const [usersRes, servicesRes, productsRes, bookingsRes, reviewsRes] = await Promise.all([
        fetch('/api/auth/users'),
        fetch('/api/catalog/services'),
        fetch('/api/catalog/products'),
        fetch('/api/bookings'),
        fetch('/api/reviews')
      ]);

      if (usersRes.ok) setUsers(await usersRes.json());
      if (servicesRes.ok) setServices(await servicesRes.json());
      if (productsRes.ok) setProducts(await productsRes.json());
      if (bookingsRes.ok) setBookings(await bookingsRes.json());
      if (reviewsRes.ok) setReviews(await reviewsRes.json());

      // Filter stylists from users
      if (usersRes.ok) {
        const allUsers = await usersRes.json();
        setStylists(allUsers.filter(u => u.role === 'stylist'));
      }
    } catch (err) {
      console.error('Failed to fetch data from backend:', err);
    }
  };

  useEffect(() => {
    if (isAuthenticated) fetchData();
  }, [isAuthenticated]);

  useEffect(() => {
    if (currentUser) localStorage.setItem('currentUser', JSON.stringify(currentUser));
    else localStorage.removeItem('currentUser');
    localStorage.setItem('salon_isAuthenticated', isAuthenticated);
  }, [currentUser, isAuthenticated]);

  // Arrival Monitor
  useEffect(() => {
    const interval = setInterval(() => {
      const alerts = bookings.filter(b => {
        if (['arrived', 'in-progress', 'completed', 'checked-out', 'cancelled'].includes(b.status)) return false;
        try {
          const now = new Date();
          const target = new Date(`${b.booking_date}T${b.booking_time}:00`);
          const diffMins = Math.floor((target - now) / 60000);
          return diffMins <= 20 && diffMins >= -120;
        } catch(e) { return false; }
      });
      setArrivalAlerts(alerts);
    }, 15000);
    return () => clearInterval(interval);
  }, [bookings]);

  // AUTHENTICATION
  const login = async (username, password) => {
    try {
      setLoginError(null);
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      if (res.ok) {
        const user = await res.json();
        setCurrentUser(user);
        setIsAuthenticated(true);
        return true;
      } else {
        const err = await res.json();
        setLoginError(err.error || 'Invalid credentials');
        return false;
      }
    } catch (err) {
      setLoginError('Server error');
      return false;
    }
  };

  const loginAs = (userId) => {
    const user = users.find(u => u.id === userId);
    if (user) {
      setCurrentUser(user);
      setIsAuthenticated(true);
    }
  };

  const logout = () => {
    setCurrentUser(null);
    setIsAuthenticated(false);
  };

  // BOOKING
  const addBooking = async (bookingData) => {
    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bookingData)
      });
      if (res.ok) {
        await fetchData(); // Refresh
        return await res.json();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const cancelBooking = async (id) => {
    await fetch(`/api/bookings/${id}/status`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'cancelled' })
    });
    fetchData();
  };

  const checkInClient = async (id) => {
    await fetch(`/api/bookings/${id}/status`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'arrived' })
    });
    fetchData();
  };

  const assignStylistToBooking = async (id, stylist_id) => {
    await fetch(`/api/bookings/${id}/status`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ stylist_id, status: stylist_id ? 'in-progress' : 'pending' })
    });
    fetchData();
  };

  const acceptStylistTask = async (id) => {
    await fetch(`/api/bookings/${id}/status`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'in-progress' })
    });
    fetchData();
  };

  const saveStylistSessionDetails = async (bookingId, serviceList, productList) => {
    await fetch(`/api/bookings/${bookingId}/session`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ services: serviceList, products: productList })
    });
    fetchData();
  };

  // POS / CHECKOUT
  const processCheckoutPayment = async (bookingId, paymentMethod, discountAmount = 0, notes = '') => {
    try {
      const res = await fetch('/api/pos/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bookingId, paymentMethod, discountAmount, notes, cashierId: currentUser.id })
      });
      if (res.ok) {
        fetchData();
        return await res.json();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // CATALOG CRUD
  const saveService = async (data) => {
    await fetch('/api/catalog/services', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    fetchData();
  };

  const deleteService = async (id) => {
    await fetch(`/api/catalog/services/${id}`, { method: 'DELETE' });
    fetchData();
  };

  const saveProduct = async (data) => {
    await fetch('/api/catalog/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    fetchData();
  };

  const adjustProductInventory = async (id, changeAmount, reason) => {
    // Basic implementation; fully robust API would have a specific stock adjust endpoint
    fetchData();
  };

  const deleteProduct = async (id) => {
    await fetch(`/api/catalog/products/${id}`, { method: 'DELETE' });
    fetchData();
  };

  // NOTIFICATIONS (Local for demo)
  const addNotification = (stylistId, message) => {
    setNotifications(prev => [{ id: uuid(), stylist_id: stylistId, message, created_at: new Date().toISOString() }, ...prev]);
  };
  const clearNotifications = (stylistId) => {
    setNotifications(prev => prev.filter(n => n.stylist_id !== stylistId));
  };
  const checkStylistBusyStatus = (stylistId) => bookings.some(b => b.stylistId === stylistId && b.status === 'in-progress');

  // STUBS FOR WALK IN AND COMMISSION
  const checkInWalkIn = () => {};
  const assignStylistToTask = () => {};
  const registerClient = async (data) => {
    const res = await fetch('/api/auth/register/client', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    fetchData();
    return await res.json();
  };
  const registerStylist = async (data) => {
    try {
      const res = await fetch('/api/auth/register/stylist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || 'Server error');
      }
      
      fetchData();
      return await res.json();
    } catch (err) {
      alert("Registration failed: " + err.message);
      throw err;
    }
  };
  const submitReview = async (bookingId, stylistId, rating, comment) => {
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookingId,
          clientId: currentUser?.id,
          stylistId,
          rating,
          comment
        })
      });
      if (res.ok) {
        await fetchData();
        return await res.json();
      } else {
        const err = await res.json();
        alert(err.error || 'Failed to submit review');
      }
    } catch (e) {
      console.error('Submit review error:', e);
    }
  };

  const updateStylistCommissionRate = () => {};
  const payStylistCommissions = () => {};
  const resetData = () => {};

  return (
    <SalonContext.Provider value={{
      services, products, stylists, users, clientProfiles: [], bookings, transactions, commissions, inventoryLogs, reviews,
      currentUser, isAuthenticated, loginError, loginAs, login, logout,
      notifications, arrivalAlerts, addNotification, clearNotifications,
      checkStylistBusyStatus, checkInClient, checkInWalkIn, assignStylistToTask, assignStylistToBooking,
      acceptStylistTask, registerClient, registerStylist, addBooking, cancelBooking, saveStylistSessionDetails, processCheckoutPayment,
      saveService, deleteService, saveProduct, adjustProductInventory, deleteProduct, submitReview,
      updateStylistCommissionRate, payStylistCommissions, resetData
    }}>
      {children}
    </SalonContext.Provider>
  );
};

export const useSalon = () => useContext(SalonContext);
