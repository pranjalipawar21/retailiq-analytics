const express = require('express');
const db      = require('../config/db');
const auth    = require('../middleware/auth');
const router  = express.Router();

// GET /api/products?category=Electronics&search=mac&sortBy=revenue&order=desc
router.get('/', auth, async (req, res) => {
  try {
    const { category, search, sortBy = 'revenue', order = 'desc', page = 1, limit = 20 } = req.query;
    const validSort = { revenue: 'revenue', units: 'units_sold', margin: 'margin', name: 'p.name', growth: 'growth_pct' };
    const sortCol = validSort[sortBy] || 'revenue';
    const sortDir = order === 'asc' ? 'ASC' : 'DESC';
    const offset  = (parseInt(page) - 1) * parseInt(limit);

    let where = 'WHERE 1=1';
    const params = [];
    if (category) { where += ' AND p.category = ?'; params.push(category); }
    if (search)   { where += ' AND p.name LIKE ?';  params.push(`%${search}%`); }

    const [rows] = await db.query(`
      SELECT
        p.id, p.name, p.category, p.status, p.stock_qty,
        ROUND(SUM(od.quantity * od.unit_price), 2)      AS revenue,
        SUM(od.quantity)                                 AS units_sold,
        ROUND(AVG(od.margin_pct), 1)                    AS margin,
        ROUND((SUM(od.quantity * od.unit_price) -
          LAG(SUM(od.quantity * od.unit_price), 1) OVER (PARTITION BY p.id ORDER BY MONTH(o.order_date)))
          / NULLIF(LAG(SUM(od.quantity * od.unit_price), 1) OVER (PARTITION BY p.id ORDER BY MONTH(o.order_date)), 0) * 100, 1)
          AS growth_pct
      FROM products p
      LEFT JOIN order_details od ON od.product_id = p.id
      LEFT JOIN orders o ON od.order_id = o.id
      ${where}
      GROUP BY p.id, p.name, p.category, p.status, p.stock_qty
      ORDER BY ${sortCol} ${sortDir}
      LIMIT ? OFFSET ?
    `, [...params, parseInt(limit), offset]);

    const [[{ total }]] = await db.query(`SELECT COUNT(DISTINCT p.id) AS total FROM products p ${where}`, params);
    res.json({ data: rows, total, page: parseInt(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/products/:id — single product detail
router.get('/:id', auth, async (req, res) => {
  try {
    const [[product]] = await db.query('SELECT * FROM products WHERE id = ?', [req.params.id]);
    if (!product) return res.status(404).json({ error: 'Product not found' });

    const [monthlyTrend] = await db.query(`
      SELECT DATE_FORMAT(o.order_date, '%Y-%m') AS month,
             SUM(od.quantity) AS units,
             ROUND(SUM(od.quantity * od.unit_price), 2) AS revenue
      FROM order_details od
      JOIN orders o ON od.order_id = o.id
      WHERE od.product_id = ?
      GROUP BY month ORDER BY month DESC LIMIT 12
    `, [req.params.id]);

    res.json({ ...product, monthly_trend: monthlyTrend });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
