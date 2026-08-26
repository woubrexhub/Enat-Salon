const express = require('express');
const router = express.Router();
const prisma = require('../prismaClient');

// Get all bookings
router.get('/', async (req, res) => {
  try {
    const bookings = await prisma.booking.findMany({
      include: {
        services: true,
        products: true,
        client: true,
        stylist: true
      },
      orderBy: { booking_date: 'desc' }
    });
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create a booking
router.post('/', async (req, res) => {
  try {
    const { client_id, stylist_id, booking_date, booking_time, status, notes, services } = req.body;
    
    const newBooking = await prisma.booking.create({
      data: {
        clientId: client_id,
        stylistId: stylist_id || null,
        booking_date,
        booking_time,
        status: status || 'pending',
        notes: notes || '',
        services: {
          create: services.map(s => ({
            serviceId: s.service_id,
            quantity: s.quantity || 1,
            unit_price: s.unit_price,
            total_price: s.unit_price * (s.quantity || 1)
          }))
        }
      },
      include: {
        services: true,
        client: true,
        stylist: true
      }
    });
    res.json(newBooking);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update booking status
router.put('/:id/status', async (req, res) => {
  try {
    const { status, stylist_id } = req.body;
    const updateData = { status };
    if (stylist_id !== undefined) {
      updateData.stylistId = stylist_id;
    }

    const updatedBooking = await prisma.booking.update({
      where: { id: req.params.id },
      data: updateData,
      include: {
        client: true,
        stylist: true
      }
    });
    res.json(updatedBooking);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Stylist session update (adding services/products before checkout)
router.put('/:id/session', async (req, res) => {
  try {
    const { services, products } = req.body;
    
    // First, delete existing relation data
    await prisma.bookingService.deleteMany({ where: { bookingId: req.params.id } });
    await prisma.bookingProduct.deleteMany({ where: { bookingId: req.params.id } });

    // Then update
    const updatedBooking = await prisma.booking.update({
      where: { id: req.params.id },
      data: {
        status: 'completed', // Ready for cashier
        services: {
          create: services.map(s => ({
            serviceId: s.service_id,
            quantity: s.quantity || 1,
            unit_price: s.unit_price,
            discount_percentage: s.discount_percentage || 0,
            total_price: s.total_price
          }))
        },
        products: {
          create: products.map(p => ({
            productId: p.product_id,
            quantity: p.quantity,
            unit_price: p.unit_price,
            total_price: p.total_price
          }))
        }
      },
      include: {
        services: true,
        products: true
      }
    });

    res.json(updatedBooking);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
