const db = require('../config/db');

const productController = {
  getAllProducts: async (req, res) => {
    try {
      const [results] = await db.query('SELECT * FROM products WHERE is_deleted = 0');
      res.json(results);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  getProductById: async (req, res) => {
    const id = req.params.id;
    try {
      const [results] = await db.query('SELECT * FROM products WHERE id = ? AND is_deleted = 0', [id]);
      if (results.length === 0) return res.status(404).json({ message: 'Product not found' });
      res.json(results[0]);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  searchProducts: async (req, res) => {
    const keyword = `%${req.params.keyword}%`;
    try {
      const [results] = await db.query('SELECT * FROM products WHERE name LIKE ? AND is_deleted = 0', [keyword]);
      res.json(results);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  createProduct: async (req, res) => {
    const { name, price, discount, review_count, image_url } = req.body;
    const query = 'INSERT INTO products (name, price, discount, review_count, image_url) VALUES (?, ?, ?, ?, ?)';
    try {
      const [result] = await db.query(query, [name, price, discount, review_count, image_url]);
      res.status(201).json({ id: result.insertId, message: 'Product created' });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  updateProduct: async (req, res) => {
    const id = req.params.id;
    const { name, price, discount, review_count, image_url } = req.body;
    const query = 'UPDATE products SET name = ?, price = ?, discount = ?, review_count = ?, image_url = ? WHERE id = ?';
    try {
      const [result] = await db.query(query, [name, price, discount, review_count, image_url, id]);
      if (result.affectedRows === 0) return res.status(404).json({ message: 'Product not found' });
      res.json({ message: 'Product updated' });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  softDeleteProduct: async (req, res) => {
    const id = req.params.id;
    const query = 'UPDATE products SET is_deleted = 1 WHERE id = ?';
    try {
      const [result] = await db.query(query, [id]);
      if (result.affectedRows === 0) return res.status(404).json({ message: 'Product not found' });
      res.json({ message: 'Product soft-deleted' });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  restoreProduct: async (req, res) => {
    const id = req.params.id;
    const query = 'UPDATE products SET is_deleted = 0 WHERE id = ?';
    try {
      const [result] = await db.query(query, [id]);
      if (result.affectedRows === 0) return res.status(404).json({ message: 'Product not found or not deleted' });
      res.json({ message: 'Product restored' });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
};

module.exports = productController;
