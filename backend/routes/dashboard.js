const express = require('express');
const db      = require('../config/db');
const auth    = require('../middleware/auth');
const router  = express.Router();

// GET /api/dashboard/kpis?period=6months
router.get('/kpis', auth, async (req, res) => {
  try {
    const { period = '6months' } = req.query;
    const dateMap = { '30days': 30, '3months': 90, '6months': 180, '1year': 365 };
    const days = dateMap[period] || 180;

    const [[kpis]] = await db.query(`
      SELECT
        ROUND(SUM(total_amount), 2)                                            AS total_revenue,
        COUNT(id)                                                              AS total_orders,
        ROUND(AVG(total_amount), 2)                                            AS avg_order_value,
        ROUND(SUM(profit) / SUM(total_amount) * 100, 1)                       AS profit_margin
      FROM orders
      WHERE order_date >= DATE_SUB(CURDATE(), INTERVAL ? DAY)
        AND status != 'cancelled'
    `, [days]);

    const [[prev]] = await db.query(`
      SELECT ROUND(SUM(total_amount), 2) AS prev_revenue, COUNT(id) AS prev_orders
      FROM orders
      WHERE order_date BETWEEN DATE_SUB(CURDATE(), INTERVAL ? DAY) AND DATE_SUB(CURDATE(), INTERVAL ? DAY)
        AND status != 'cancelled'
    `, [days * 2, days]);

    const revenueGrowth = prev.prev_revenue
      ? ((kpis.total_revenue - prev.prev_revenue) / prev.prev_revenue * 100).toFixed(1)
      : 0;

    res.json({ ...kpis, revenue_growth: parseFloat(revenueGrowth) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/dashboard/revenue-trend
router.get('/revenue-trend', auth, async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT
        DATE_FORMAT(order_date, '%Y-%m') AS month,
        DATE_FORMAT(order_date, '%b')    AS label,
        ROUND(SUM(total_amount), 2)      AS revenue,
        ROUND(SUM(profit), 2)            AS profit,
        COUNT(id)                        AS orders
      FROM orders
      WHERE order_date >= DATE_SUB(CURDATE(), INTERVAL 12 MONTH)
        AND status != 'cancelled'
      GROUP BY DATE_FORMAT(order_date, '%Y-%m')
      ORDER BY month ASC
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/dashboard/category-breakdown
router.get('/category-breakdown', auth, async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT
        p.category,
        ROUND(SUM(od.quantity * od.unit_price), 2) AS revenue,
        ROUND(SUM(od.quantity * od.unit_price) /
          (SELECT SUM(od2.quantity * od2.unit_price) FROM order_details od2) * 100, 1) AS percentage
      FROM order_details od
      JOIN products p ON od.product_id = p.id
      GROUP BY p.category
      ORDER BY revenue DESC
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/dashboard/top-products
router.get('/top-products', auth, async (req, res) => {
  try {
    const { limit = 5 } = req.query;
    const [rows] = await db.query(`
      SELECT
        p.id, p.name, p.category,
        SUM(od.quantity)                           AS units_sold,
        ROUND(SUM(od.quantity * od.unit_price), 2) AS revenue,
        ROUND(AVG(od.margin_pct), 1)               AS margin
      FROM order_details od
      JOIN products p ON od.product_id = p.id
      GROUP BY p.id, p.name, p.category
      ORDER BY revenue DESC
      LIMIT ?
    `, [parseInt(limit)]);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/dashboard/region-breakdown
router.get('/region-breakdown', auth, async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT
        o.region,
        ROUND(SUM(o.total_amount), 2) AS revenue,
        COUNT(o.id)                   AS orders,
        ROUND(COUNT(o.id) / (SELECT COUNT(*) FROM orders) * 100, 1) AS percentage
      FROM orders o
      GROUP BY o.region
      ORDER BY revenue DESC
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
