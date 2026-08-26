const express = require('express');
const router = express.Router();
const prisma = require('../prismaClient');

// Process Checkout
router.post('/checkout', async (req, res) => {
  try {
    const { bookingId, paymentMethod, discountAmount, notes, cashierId } = req.body;

    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: {
        services: { include: { service: true } },
        products: { include: { product: true } },
        client: { include: { clientProfile: true } }
      }
    });

    if (!booking) return res.status(404).json({ error: 'Booking not found' });

    const subtotal = 
      booking.services.reduce((acc, s) => acc + s.total_price, 0) +
      booking.products.reduce((acc, p) => acc + p.total_price, 0);
    
    const tax_amount = parseFloat(((subtotal - discountAmount) * 0.08).toFixed(2));
    const total_amount = parseFloat((subtotal - discountAmount + tax_amount).toFixed(2));

    // Create Transaction
    const transaction = await prisma.transaction.create({
      data: {
        bookingId,
        subtotal,
        tax_amount,
        discount_amount: discountAmount,
        total_amount,
        payment_method: paymentMethod,
        payment_status: 'completed',
        cashierId,
        notes
      }
    });

    // Calculate Commissions
    const stylistId = booking.stylistId;
    let totalCommissionAmount = 0;

    if (stylistId) {
      // Service commission
      for (const s of booking.services) {
        const rate = await prisma.commissionRate.findFirst({
          where: { stylistId, serviceId: s.serviceId }
        });
        const commissionVal = rate ? rate.commission_value : 30.00; // default 30%
        const type = rate ? rate.commission_type : 'percentage';
        
        if (type === 'percentage') {
          totalCommissionAmount += s.total_price * (commissionVal / 100);
        } else {
          totalCommissionAmount += commissionVal;
        }
      }

      // Product commission (10% profit-sharing)
      for (const p of booking.products) {
        const profit = p.product.selling_price - p.product.purchase_price;
        if (profit > 0) {
          totalCommissionAmount += profit * p.quantity * 0.1;
        }
      }

      await prisma.commission.create({
        data: {
          stylistId,
          bookingId,
          transactionId: transaction.id,
          commission_amount: parseFloat(totalCommissionAmount.toFixed(2)),
          payment_status: 'pending'
        }
      });
    }

    // Update Inventory
    for (const p of booking.products) {
      await prisma.product.update({
        where: { id: p.productId },
        data: { quantity_in_stock: { decrement: p.quantity } }
      });

      await prisma.inventoryLog.create({
        data: {
          productId: p.productId,
          transaction_type: 'out',
          quantity_change: -p.quantity,
          reason: 'Retail checkout sale',
          reference_id: bookingId,
          recorded_by_id: cashierId
        }
      });
    }

    // Update Client Loyalty & Spend
    if (booking.clientId) {
      await prisma.clientProfile.update({
        where: { userId: booking.clientId },
        data: {
          loyalty_points: { increment: Math.floor(total_amount) },
          total_spent: { increment: total_amount },
          last_visit: new Date()
        }
      });
    }

    // Mark Booking as Checked-Out
    await prisma.booking.update({
      where: { id: bookingId },
      data: { status: 'checked-out' }
    });

    res.json(transaction);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
