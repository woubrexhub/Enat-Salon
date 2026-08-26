const express = require('express');
const router = express.Router();
const prisma = require('../prismaClient');

// Get all users
router.get('/users', async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      include: {
        clientProfile: true,
        stylistProfile: true,
      }
    });
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Login User
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    // VERY BASIC auth for demo purposes (matching the existing frontend)
    const user = await prisma.user.findFirst({
      where: {
        OR: [
          { username: username },
          { email: username }
        ],
        password: password,
        is_active: true
      },
      include: {
        clientProfile: true,
        stylistProfile: true,
      }
    });

    if (user) {
      res.json(user);
    } else {
      res.status(401).json({ error: 'Invalid credentials' });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Register Client
router.post('/register/client', async (req, res) => {
  try {
    const { first_name, last_name, email, phone, username, password, dob, hair_type, hair_color, allergies, preferred_stylist_id } = req.body;
    
    const newUser = await prisma.user.create({
      data: {
        first_name,
        last_name,
        email: email || `${phone}@enat.salon`,
        phone_number: phone,
        username: username || phone,
        password: password || 'password123',
        role: 'client',
        clientProfile: {
          create: {
            date_of_birth: dob,
            hair_type: hair_type || 'Unknown',
            hair_color: hair_color || 'Unknown',
            allergies: allergies || 'None',
            preferred_stylist_id: preferred_stylist_id || null
          }
        }
      },
      include: {
        clientProfile: true
      }
    });
    res.json(newUser);
  } catch (error) {
    if (error.code === 'P2002') {
      res.status(400).json({ error: 'A user with this username or email already exists.' });
    } else {
      res.status(500).json({ error: error.message });
    }
  }
});

// Register Stylist
router.post('/register/stylist', async (req, res) => {
  try {
    const { first_name, last_name, email, username, password, phone } = req.body;
    
    const newStylist = await prisma.user.create({
      data: {
        first_name,
        last_name,
        email: email || `${username}@enat.salon`,
        phone_number: phone,
        username,
        password,
        role: 'stylist',
        stylistProfile: {
          create: {
            specialization: 'General Styling',
            experience_years: 1,
            working_hours_start: '09:00',
            working_hours_end: '18:00',
            days_off: '["Sunday"]',
            is_available: true,
          }
        }
      },
      include: {
        stylistProfile: true
      }
    });
    res.json(newStylist);
  } catch (error) {
    if (error.code === 'P2002') {
      res.status(400).json({ error: 'A user with this username or email already exists.' });
    } else {
      console.error("REGISTER STYLIST ERROR:", error);
      res.status(500).json({ error: error.message });
    }
  }
});

module.exports = router;
