const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const INITIAL_USERS = [
  { first_name: 'Genevieve', last_name: 'Duval', email: 'admin@alefbeautysalon.com', username: 'admin', password: 'admin123', phone_number: '+1 (555) 019-2831', role: 'admin', is_active: true, profile_image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=200&auto=format&fit=crop' },
  { first_name: 'Elena', last_name: 'Rostova', email: 'elena@alefbeautysalon.com', username: 'elena', password: 'elena123', phone_number: '+1 (555) 014-9844', role: 'stylist', is_active: true, profile_image: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?q=80&w=200&auto=format&fit=crop' },
  { first_name: 'Chloe', last_name: 'Mercer', email: 'chloe@alefbeautysalon.com', username: 'chloe', password: 'chloe123', phone_number: '+1 (555) 012-3294', role: 'stylist', is_active: true, profile_image: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=200&auto=format&fit=crop' },
  { first_name: 'Maya', last_name: 'Lin', email: 'maya@alefbeautysalon.com', username: 'maya', password: 'maya123', phone_number: '+1 (555) 011-8722', role: 'stylist', is_active: true, profile_image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop' },
  { first_name: 'Sophie', last_name: 'Turner', email: 'sophie@alefbeautysalon.com', username: 'sophie', password: 'sophie123', phone_number: '+1 (555) 016-7281', role: 'cashier', is_active: true, profile_image: 'https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?q=80&w=200&auto=format&fit=crop' },
  { first_name: 'Rachel', last_name: 'Green', email: 'rachel@alefbeautysalon.com', username: 'frontdesk', password: 'frontdesk123', phone_number: '+1 (555) 019-8811', role: 'frontdesk', is_active: true, profile_image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=200&auto=format&fit=crop' }
];

const INITIAL_SERVICES = [
  { service_name: 'Signature Balayage & Blowout', description: 'Hand-painted highlights for natural dimension combined with luxury blowout', base_price: 3500, duration_minutes: 120, category: 'coloring', is_active: true, image_url: 'https://images.unsplash.com/photo-1562322140-8baeececf3df?q=80&w=800&auto=format&fit=crop' },
  { service_name: "Haute Couture Haircut & Styling", description: 'Custom precision hair trim and luxury finish by top master stylist', base_price: 1800, duration_minutes: 60, category: 'haircut', is_active: true, image_url: 'https://images.unsplash.com/photo-1595476108010-b4d1f102b1b1?q=80&w=800&auto=format&fit=crop' },
  { service_name: 'Keratin Deep Scalp Treatment', description: 'Deep hair repair therapy restoring shine, strength, and softness', base_price: 2400, duration_minutes: 90, category: 'treatment', is_active: true, image_url: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?q=80&w=800&auto=format&fit=crop' },
  { service_name: 'Royal Bridal & Gala Updo', description: 'Exquisite bridal updo hairstyle crafted for formal elegance', base_price: 4500, duration_minutes: 90, category: 'special', is_active: true, image_url: 'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?q=80&w=800&auto=format&fit=crop' }
];

const INITIAL_PRODUCTS = [
  { product_name: 'Moroccan Argan Hair Elixir', description: 'Nourishing organic oil for brilliant shine and silkiness', purchase_price: 800, selling_price: 1450, quantity_in_stock: 24, unit: 'bottle', category: 'shampoo', barcode: '890123456789', expiry_date: '2027-12-31', is_active: true, image_url: 'https://images.unsplash.com/photo-1535585209827-a15fcdbc4c2d?q=80&w=800&auto=format&fit=crop' },
  { product_name: 'Keratin Repair Hair Mask', description: 'Intense reconstructive mask for damaged or colored hair', purchase_price: 1100, selling_price: 1950, quantity_in_stock: 18, unit: 'jar', category: 'treatment', barcode: '890987654321', expiry_date: '2028-06-30', is_active: true, image_url: 'https://images.unsplash.com/photo-1608248597261-833258657640?q=80&w=800&auto=format&fit=crop' }
];

async function main() {
  console.log('Seeding MongoDB Atlas Database...');

  // Seed Users
  for (const u of INITIAL_USERS) {
    const existing = await prisma.user.findFirst({ where: { username: u.username } });
    if (!existing) {
      const newUser = await prisma.user.create({ data: u });
      if (u.role === 'stylist') {
        await prisma.stylistProfile.create({
          data: {
            userId: newUser.id,
            specialization: 'Balayage & Couture Styling',
            experience_years: 5,
            bio: 'Passionate senior hairstylist with international certification.',
            working_hours_start: '09:00',
            working_hours_end: '18:00',
            days_off: '["Sunday"]',
            is_available: true,
            rating: 5.0,
            total_reviews: 0
          }
        });
      }
    }
  }

  // Seed Services
  for (const s of INITIAL_SERVICES) {
    const existing = await prisma.service.findFirst({ where: { service_name: s.service_name } });
    if (!existing) {
      await prisma.service.create({ data: s });
    }
  }

  // Seed Products
  for (const p of INITIAL_PRODUCTS) {
    const existing = await prisma.product.findFirst({ where: { product_name: p.product_name } });
    if (!existing) {
      await prisma.product.create({ data: p });
    }
  }

  console.log('MongoDB Atlas Database seeded successfully!');
}

main()
  .catch(e => console.error(e))
  .finally(async () => {
    await prisma.$disconnect();
  });
