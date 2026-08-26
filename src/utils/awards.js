/**
 * Helper to calculate Stylist Ratings & Award Titles
 * (Employee of the Week, Employee of the Month, Top Rated Specialist)
 */

export function calculateStylistAwards(reviews = [], stylists = [], users = []) {
  const now = new Date();
  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

  // Helper to map stylist info
  const getStylistInfo = (stylistId) => {
    const s = stylists.find(st => st.id === stylistId || st.user_id === stylistId);
    if (!s) return { name: 'Unknown Stylist', profile_image: '' };
    const user = users.find(u => u.id === (s.user_id || s.userId)) || s;
    return {
      stylistRecord: s,
      userRecord: user,
      id: s.id,
      name: `${user.first_name || ''} ${user.last_name || ''}`.trim() || 'Stylist',
      profile_image: user.profile_image || s.profile_image
    };
  };

  // Process ratings for a list of reviews
  const getTopStylistForReviews = (reviewList) => {
    const map = {};
    reviewList.forEach(r => {
      const sId = r.stylistId;
      if (!map[sId]) {
        map[sId] = { stylistId: sId, sum: 0, count: 0, comments: [] };
      }
      map[sId].sum += r.rating;
      map[sId].count += 1;
      if (r.comment) map[sId].comments.push(r.comment);
    });

    const ranked = Object.values(map).map(item => ({
      ...item,
      avgRating: parseFloat((item.sum / item.count).toFixed(2)),
      info: getStylistInfo(item.stylistId)
    }));

    ranked.sort((a, b) => b.avgRating - a.avgRating || b.count - a.count);
    return ranked[0] || null;
  };

  // Calculate week and month winners
  const weekReviews = reviews.filter(r => new Date(r.createdAt || r.created_at) >= sevenDaysAgo);
  const monthReviews = reviews.filter(r => new Date(r.createdAt || r.created_at) >= thirtyDaysAgo);

  const empOfWeek = getTopStylistForReviews(weekReviews);
  const empOfMonth = getTopStylistForReviews(monthReviews);

  // Overall ratings per stylist
  const stylistStats = stylists.map(s => {
    const sReviews = reviews.filter(r => r.stylistId === s.id || r.stylistId === s.user_id);
    const user = users.find(u => u.id === s.user_id) || {};
    const count = sReviews.length;
    const avg = count > 0 ? (sReviews.reduce((sum, r) => sum + r.rating, 0) / count).toFixed(2) : (s.rating || 5.0).toFixed(1);

    const isEmpOfWeek = empOfWeek?.stylistId === s.id || empOfWeek?.stylistId === s.user_id;
    const isEmpOfMonth = empOfMonth?.stylistId === s.id || empOfMonth?.stylistId === s.user_id;

    return {
      id: s.id,
      userId: s.user_id,
      name: `${user.first_name || ''} ${user.last_name || ''}`.trim() || 'Stylist',
      profile_image: user.profile_image,
      avgRating: parseFloat(avg),
      totalReviews: count,
      isEmpOfWeek,
      isEmpOfMonth,
      comments: sReviews.map(r => ({ rating: r.rating, comment: r.comment, date: r.createdAt }))
    };
  });

  return {
    empOfWeek,
    empOfMonth,
    stylistStats
  };
}
