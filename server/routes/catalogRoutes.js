const express = require('express');
const router = express.Router();
const prisma = require('../prismaClient');

// Get all services
router.get('/services', async (req, res) => {
  try {
    const services = await prisma.service.findMany({
      where: { is_active: true }
    });
    res.json(services);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create or update a service
router.post('/services', async (req, res) => {
  try {
    const { id, service_name, description, base_price, duration_minutes, category, image_url, is_active } = req.body;
    let service;
    if (id) {
       service = await prisma.service.upsert({
         where: { id: id },
         update: { service_name, description, base_price, duration_minutes, category, image_url, is_active },
         create: { id, service_name, description, base_price, duration_minutes, category, image_url, is_active: true }
       });
    } else {
       service = await prisma.service.create({
         data: { service_name, description, base_price, duration_minutes, category, image_url, is_active: true }
       });
    }
    res.json(service);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all products
router.get('/products', async (req, res) => {
  try {
    const products = await prisma.product.findMany({
      where: { is_active: true }
    });
    res.json(products);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create or update a product
router.post('/products', async (req, res) => {
  try {
    const { id, product_name, description, purchase_price, selling_price, quantity_in_stock, unit, category, barcode, expiry_date, image_url, is_active } = req.body;
    let product;
    
    // Parse quantity to integer to satisfy Prisma schema
    const qty = parseInt(quantity_in_stock, 10) || 0;

    if (id) {
       product = await prisma.product.upsert({
         where: { id: id },
         update: { product_name, description, purchase_price, selling_price, quantity_in_stock: qty, unit, category, barcode, expiry_date, image_url, is_active },
         create: { id, product_name, description, purchase_price, selling_price, quantity_in_stock: qty, unit, category, barcode, expiry_date, image_url, is_active: true }
       });
    } else {
       product = await prisma.product.create({
         data: { product_name, description, purchase_price, selling_price, quantity_in_stock: qty, unit, category, barcode, expiry_date, image_url, is_active: true }
       });
       
       // Fallback to finding an admin user for the required foreign key if userId is not provided
       let userId = req.body.userId;
       if (!userId) {
         const admin = await prisma.user.findFirst({ where: { role: 'admin' } });
         userId = admin ? admin.id : null;
       }

       // Log initial intake only if we have a valid userId
       if (userId) {
         await prisma.inventoryLog.create({
           data: {
             productId: product.id,
             transaction_type: 'in',
             quantity_change: qty,
             reason: 'Initial stock intake',
             reference_id: 'manual',
             recorded_by_id: userId
           }
         });
       }
    }
    res.json(product);
  } catch (error) {
    console.error("PRODUCT SAVE ERROR:", error);
    res.status(500).json({ error: error.message });
  }
});

// Delete (soft delete) service
router.delete('/services/:id', async (req, res) => {
  try {
    const service = await prisma.service.update({
      where: { id: req.params.id },
      data: { is_active: false }
    });
    res.json(service);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete (soft delete) product
router.delete('/products/:id', async (req, res) => {
  try {
    const product = await prisma.product.update({
      where: { id: req.params.id },
      data: { is_active: false }
    });
    res.json(product);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
