const express = require('express');
const router = express.Router();
const prisma = require('../prismaClient');

// Get all reviews
router.get('/', async (req, res) => {
  try {
    const reviews = await prisma.review.findMany({
      include: {
        booking: {
          include: {
            services: { include: { service: true } }
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
    res.json(reviews);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Submit a review for a booking
router.post('/', async (req, res) => {
  try {
    const { bookingId, clientId, stylistId, rating, comment } = req.body;

    if (!bookingId || !stylistId || !rating) {
      return res.status(400).json({ error: 'bookingId, stylistId, and rating are required.' });
    }

    const numRating = parseFloat(rating);
    if (isNaN(numRating) || numRating < 1 || numRating > 5) {
      return res.status(400).json({ error: 'Rating must be a number between 1 and 5.' });
    }

    // Check if review already exists for this booking
    const existingReview = await prisma.review.findUnique({
      where: { bookingId }
    });

    if (existingReview) {
      return res.status(400).json({ error: 'A review has already been submitted for this appointment.' });
    }

    // Create the review
    const newReview = await prisma.review.create({
      data: {
        bookingId,
        clientId,
        stylistId,
        rating: numRating,
        comment: comment || ''
      }
    });

    // Update Stylist Profile average rating & total review count
    // Get all reviews for this stylist
    const stylistReviews = await prisma.review.findMany({
      where: { stylistId }
    });

    const totalCount = stylistReviews.length;
    const avgRating = stylistReviews.reduce((sum, r) => sum + r.rating, 0) / totalCount;

    // Find Stylist Profile
    // stylistId can be User ID or StylistProfile ID
    let profile = await prisma.stylistProfile.findFirst({
      where: {
        OR: [
          { id: stylistId },
          { userId: stylistId }
        ]
      }
    });

    if (profile) {
      await prisma.stylistProfile.update({
        where: { id: profile.id },
        data: {
          rating: parseFloat(avgRating.toFixed(2)),
          total_reviews: totalCount
        }
      });
    }

    res.json(newReview);
  } catch (error) {
    console.error('Submit review error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get Employee Awards (Employee of the Week, Employee of the Month, Top Rated)
router.get('/awards', async (req, res) => {
  try {
    const allReviews = await prisma.review.findMany({
      include: {
        booking: true
      }
    });

    const now = new Date();
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const calcLeaderboard = (reviewsList) => {
      const stats = {};
      reviewsList.forEach(r => {
        if (!stats[r.stylistId]) {
          stats[r.stylistId] = { stylistId: r.stylistId, sum: 0, count: 0, comments: [] };
        }
        stats[r.stylistId].sum += r.rating;
        stats[r.stylistId].count += 1;
        if (r.comment) stats[r.stylistId].comments.push(r.comment);
      });

      const list = Object.values(stats).map(s => ({
        stylistId: s.stylistId,
        avgRating: parseFloat((s.sum / s.count).toFixed(2)),
        reviewCount: s.count,
        comments: s.comments
      }));

      list.sort((a, b) => b.avgRating - a.avgRating || b.reviewCount - a.reviewCount);
      return list;
    };

    const weekReviews = allReviews.filter(r => new Date(r.createdAt) >= sevenDaysAgo);
    const monthReviews = allReviews.filter(r => new Date(r.createdAt) >= thirtyDaysAgo);

    const employeeOfWeek = calcLeaderboard(weekReviews)[0] || null;
    const employeeOfMonth = calcLeaderboard(monthReviews)[0] || null;
    const overallLeaderboard = calcLeaderboard(allReviews);

    res.json({
      employeeOfWeek,
      employeeOfMonth,
      leaderboard: overallLeaderboard
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
