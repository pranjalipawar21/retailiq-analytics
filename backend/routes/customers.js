const express = require('express');
const db      = require('../config/db');
const auth    = require('../middleware/auth');
const router  = express.Router();

// GET /api/customers/kpis
router.get('/kpis', auth, async (req, res) => {
  try {
    const [[kpis]] = await db.query(`
      SELECT
        COUNT(DISTINCT id)                                      AS total_customers,
        COUNT(DISTINCT CASE WHEN order_count > 1 THEN id END)  AS returning_customers,
        ROUND(AVG(lifetime_value), 2)                          AS avg_clv,
        ROUND(COUNT(DISTINCT CASE WHEN churned = 1 THEN id END) / COUNT(DISTINCT id) * 100, 1) AS churn_rate
      FROM (
        SELECT c.id, c.churned,
          COUNT(o.id) AS order_count,
          SUM(o.total_amount) AS lifetime_value
        FROM customers c
        LEFT JOIN orders o ON o.customer_id = c.id
        GROUP BY c.id, c.churned
      ) t
    `);
    res.json(kpis);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/customers/segments
router.get('/segments', auth, async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT
        segment,
        COUNT(id) AS count,
        ROUND(AVG(lifetime_value), 2) AS avg_clv,
        ROUND(AVG(order_frequency), 1) AS avg_frequency,
        ROUND(SUM(lifetime_value), 2) AS total_revenue
      FROM customers
      GROUP BY segment
      ORDER BY avg_clv DESC
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/customers/acquisition-trend
router.get('/acquisition-trend', auth, async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT
        DATE_FORMAT(created_at, '%Y-%m') AS month,
        DATE_FORMAT(created_at, '%b')    AS label,
        COUNT(id)                        AS new_customers
      FROM customers
      WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 12 MONTH)
      GROUP BY month
      ORDER BY month
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/customers — paginated list
router.get('/', auth, async (req, res) => {
  try {
    const { search, segment, page = 1, limit = 20 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    let where = 'WHERE 1=1';
    const params = [];
    if (search)  { where += ' AND (c.name LIKE ? OR c.email LIKE ?)'; params.push(`%${search}%`, `%${search}%`); }
    if (segment) { where += ' AND c.segment = ?'; params.push(segment); }

    const [rows] = await db.query(`
      SELECT c.id, c.name, c.email, c.segment, c.region,
             c.lifetime_value, c.order_frequency, c.churned,
             c.created_at, COUNT(o.id) AS total_orders
      FROM customers c
      LEFT JOIN orders o ON o.customer_id = c.id
      ${where}
      GROUP BY c.id
      ORDER BY c.lifetime_value DESC
      LIMIT ? OFFSET ?
    `, [...params, parseInt(limit), offset]);

    const [[{ total }]] = await db.query(`SELECT COUNT(*) AS total FROM customers c ${where}`, params);
    res.json({ data: rows, total, page: parseInt(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
