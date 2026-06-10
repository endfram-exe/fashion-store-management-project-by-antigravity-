const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');

const Product = require('./models/Product');
const Purchase = require('./models/Purchase');
const Sale = require('./models/Sale');

const app = express();

app.use(cors());
app.use(express.json());

// Connect to MongoDB
mongoose.connect('mongodb://127.0.0.1:27017/fashionstore')
    .then(() => console.log('MongoDB connected'))
    .catch(err => console.log(err));

// -------------------------
// ADD PRODUCT
// -------------------------
app.post('/api/products', async (req, res) => {
    try {
        const { productId, name, brand, productFor, season, rate } = req.body;
        const newProduct = new Product({
            productId, name, brand, productFor, season, rate, inStock: 0, status: 'No'
        });
        await newProduct.save();
        res.status(201).json({ message: 'Product added successfully', product: newProduct });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// -------------------------
// VIEW PRODUCT
// -------------------------
app.get('/api/products', async (req, res) => {
    try {
        const products = await Product.find();
        res.status(200).json(products);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// -------------------------
// DELETE PRODUCT
// -------------------------
app.delete('/api/products/:id', async (req, res) => {
    try {
        const { id } = req.params;
        await Product.findByIdAndDelete(id);
        await Purchase.deleteMany({ product: id });
        await Sale.deleteMany({ product: id });
        res.status(200).json({ message: 'Product and associated records deleted' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// -------------------------
// PURCHASE PRODUCT
// -------------------------
app.post('/api/purchases', async (req, res) => {
    try {
        const { productId, quantity, date } = req.body;
        
        const product = await Product.findById(productId);
        if (!product) return res.status(404).json({ message: 'Product not found' });

        const amount = product.rate * quantity;
        const purchaseId = 'P' + uuidv4().replace(/-/g, '').substring(0, 8).toUpperCase();

        const newPurchase = new Purchase({
            purchaseId,
            product: productId,
            quantity,
            amount,
            date: date ? new Date(date) : new Date()
        });

        await newPurchase.save();

        product.inStock += quantity;
        product.status = 'Yes';
        await product.save();

        res.status(201).json({ message: 'Purchase added successfully', purchase: newPurchase });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// -------------------------
// SALE PRODUCT
// -------------------------
app.post('/api/sales', async (req, res) => {
    try {
        const { productId, quantity, discount, date } = req.body;

        const product = await Product.findById(productId);
        if (!product) return res.status(404).json({ message: 'Product not found' });

        if (quantity > product.inStock) {
            return res.status(400).json({ message: 'Not enough stock' });
        }

        const saleRate = product.rate - (product.rate * (discount || 0) / 100);
        const amount = saleRate * quantity;
        const saleId = 'S' + uuidv4().replace(/-/g, '').substring(0, 8).toUpperCase();

        const newSale = new Sale({
            saleId,
            product: productId,
            quantity,
            discount: discount || 0,
            saleRate,
            amount,
            date: date ? new Date(date) : new Date()
        });

        await newSale.save();

        product.inStock -= quantity;
        if (product.inStock <= 0) {
            product.status = 'No';
        }
        await product.save();

        res.status(201).json({ message: 'Sale completed', sale: newSale });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// -------------------------
// VIEW STOCK
// -------------------------
app.get('/api/stock', async (req, res) => {
    try {
        const products = await Product.find().select('productId name inStock status');
        res.status(200).json(products);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// -------------------------
// VIEW SALES
// -------------------------
app.get('/api/sales', async (req, res) => {
    try {
        const sales = await Sale.find().populate('product', 'productId name');
        res.status(200).json(sales);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// -------------------------
// VIEW PURCHASES
// -------------------------
app.get('/api/purchases', async (req, res) => {
    try {
        const purchases = await Purchase.find().populate('product', 'productId name');
        res.status(200).json(purchases);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// -------------------------
// DASHBOARD STATS
// -------------------------
app.get('/api/dashboard', async (req, res) => {
    try {
        const totalProducts = await Product.countDocuments();
        
        const products = await Product.find();
        let inStockItems = 0;
        let lowStockAlerts = [];
        
        products.forEach(p => {
            inStockItems += p.inStock;
            if (p.inStock < 10 && p.inStock > 0) { // simple threshold for low stock
                lowStockAlerts.push(p);
            } else if (p.inStock === 0) {
                lowStockAlerts.push(p);
            }
        });

        const sales = await Sale.find();
        const totalSalesAmount = sales.reduce((acc, sale) => acc + sale.amount, 0);

        const purchases = await Purchase.find();
        const totalPurchaseAmount = purchases.reduce((acc, purchase) => acc + purchase.amount, 0);

        const recentSales = await Sale.find().sort({ date: -1 }).limit(5).populate('product', 'productId name');

        res.status(200).json({
            totalProducts,
            inStockItems,
            totalSalesAmount,
            totalPurchaseAmount,
            recentSales,
            lowStockAlerts
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
