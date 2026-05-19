const express = require('express');
const db      = require('../config/db');
const auth    = require('../middleware/auth');
const router  = express.Router();

// GET /api/reports/export/csv?type=orders|products|customers
router.get('/export/csv', auth, async (req, res) => {
  try {
    const { type = 'orders' } = req.query;
    const queries = {
      orders:    'SELECT o.id, o.order_date, c.name AS customer, o.region, o.total_amount, o.profit, o.status FROM orders o LEFT JOIN customers c ON o.customer_id = c.id ORDER BY o.order_date DESC',
      products:  'SELECT p.id, p.name, p.category, p.status, p.stock_qty FROM products p ORDER BY p.name',
      customers: 'SELECT c.id, c.name, c.email, c.segment, c.region, c.lifetime_value, c.order_frequency FROM customers c ORDER BY c.lifetime_value DESC',
    };
    const sql = queries[type] || queries.orders;
    const [rows] = await db.query(sql);

    if (!rows.length) return res.status(404).json({ error: 'No data found' });

    const headers = Object.keys(rows[0]).join(',');
    const csvRows = rows.map(r => Object.values(r).map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(','));
    const csv = [headers, ...csvRows].join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="${type}_export_${Date.now()}.csv"`);
    res.send(csv);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/reports/summary
router.get('/summary', auth, async (req, res) => {
  try {
    const [[revenue]]  = await db.query('SELECT ROUND(SUM(total_amount),2) AS total, ROUND(SUM(profit),2) AS profit FROM orders WHERE status != "cancelled"');
    const [[orders]]   = await db.query('SELECT COUNT(*) AS count, ROUND(AVG(total_amount),2) AS aov FROM orders WHERE status != "cancelled"');
    const [[customers]]= await db.query('SELECT COUNT(*) AS count FROM customers');
    const [[products]] = await db.query('SELECT COUNT(*) AS count FROM products');
    res.json({ revenue: revenue.total, profit: revenue.profit, orders: orders.count, aov: orders.aov, customers: customers.count, products: products.count });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
