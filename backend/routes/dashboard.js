const router = require('express').Router();
const Crop = require('../models/Crop');
const Expense = require('../models/Expense');
const Fertilizer = require('../models/Fertilizer');
const Market = require('../models/Market');
const auth = require('../middleware/auth');

router.get('/', auth, async (req, res) => {
  try {
    const uid = req.user.id;

    const [crops, expenses, fertilizers, market] = await Promise.all([
      Crop.find({ user: uid }),
      Expense.find({ user: uid }),
      Fertilizer.find({ user: uid }),
      Market.find({ user: uid }).sort({ updatedDate: -1 }).limit(5)
    ]);

    const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0) + 
                          fertilizers.reduce((sum, f) => sum + (f.cost || 0), 0);
    const activeCrops = crops.filter(c => c.status !== 'harvested' && c.status !== 'failed').length;

    // Category breakdown
    const categoryBreakdown = {};
    expenses.forEach(e => {
      categoryBreakdown[e.category] = (categoryBreakdown[e.category] || 0) + e.amount;
    });

    // Monthly expenses (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    const monthlyExpenses = {};
    expenses
      .filter(e => new Date(e.date) >= sixMonthsAgo)
      .forEach(e => {
        const month = new Date(e.date).toLocaleString('default', { month: 'short', year: '2-digit' });
        monthlyExpenses[month] = (monthlyExpenses[month] || 0) + e.amount;
      });

    res.json({
      summary: {
        totalCrops: crops.length,
        activeCrops,
        totalExpenses,
        totalFertilizerRecords: fertilizers.length,
        totalMarketPrices: market.length
      },
      categoryBreakdown,
      monthlyExpenses,
      latestMarket: market,
      recentCrops: crops.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5)
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;
