const express = require('express');
const db      = require('../config/db');
const auth    = require('../middleware/auth');
const router  = express.Router();

// GET /api/sales/monthly
router.get('/monthly', auth, async (req, res) => {
  try {
    const { year = new Date().getFullYear() } = req.query;
    const [rows] = await db.query(`
      SELECT
        DATE_FORMAT(order_date, '%Y-%m') AS month,
        DATE_FORMAT(order_date, '%b %Y') AS label,
        ROUND(SUM(total_amount), 2)      AS revenue,
        ROUND(SUM(profit), 2)            AS profit,
        COUNT(id)                        AS orders,
        ROUND(AVG(total_amount), 2)      AS avg_order_value,
        ROUND(SUM(profit)/SUM(total_amount)*100, 1) AS margin_pct
      FROM orders
      WHERE YEAR(order_date) = ? AND status != 'cancelled'
      GROUP BY DATE_FORMAT(order_date, '%Y-%m')
      ORDER BY month
    `, [year]);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/sales/by-category
router.get('/by-category', auth, async (req, res) => {
  try {
    const { period = 180, category } = req.query;
    let query = `
      SELECT
        p.category,
        DATE_FORMAT(o.order_date, '%Y-%m') AS month,
        ROUND(SUM(od.quantity * od.unit_price), 2) AS revenue,
        SUM(od.quantity) AS units
      FROM order_details od
      JOIN orders o ON od.order_id = o.id
      JOIN products p ON od.product_id = p.id
      WHERE o.order_date >= DATE_SUB(CURDATE(), INTERVAL ? DAY)
    `;
    const params = [parseInt(period)];
    if (category) { query += ' AND p.category = ?'; params.push(category); }
    query += ' GROUP BY p.category, month ORDER BY month, revenue DESC';
    const [rows] = await db.query(query, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/sales/heatmap
router.get('/heatmap', auth, async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT
        DAYNAME(order_date) AS day_name,
        DAYOFWEEK(order_date) AS day_num,
        HOUR(created_at) AS hour,
        ROUND(SUM(total_amount), 2) AS revenue,
        COUNT(id) AS orders
      FROM orders
      WHERE order_date >= DATE_SUB(CURDATE(), INTERVAL 90 DAY)
      GROUP BY day_num, hour
      ORDER BY day_num, hour
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/sales/growth
router.get('/growth', auth, async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT
        cur.month,
        cur.revenue AS current_revenue,
        prev.revenue AS prev_revenue,
        ROUND((cur.revenue - prev.revenue) / prev.revenue * 100, 1) AS growth_pct
      FROM (
        SELECT DATE_FORMAT(order_date,'%Y-%m') AS month, SUM(total_amount) AS revenue
        FROM orders GROUP BY month
      ) cur
      LEFT JOIN (
        SELECT DATE_FORMAT(DATE_ADD(order_date, INTERVAL 1 MONTH),'%Y-%m') AS month,
               SUM(total_amount) AS revenue
        FROM orders GROUP BY DATE_FORMAT(order_date,'%Y-%m')
      ) prev ON cur.month = prev.month
      ORDER BY cur.month DESC
      LIMIT 12
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
