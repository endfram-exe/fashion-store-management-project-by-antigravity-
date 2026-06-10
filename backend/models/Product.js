const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
    productId: {
        type: String,
        required: true,
        unique: true
    },
    name: {
        type: String,
        required: true
    },
    brand: {
        type: String,
        required: true
    },
    productFor: {
        type: String,
        required: true,
        enum: ['Men', 'Women', 'Unisex', 'Kids']
    },
    season: {
        type: String,
        required: true
    },
    rate: {
        type: Number,
        required: true
    },
    inStock: {
        type: Number,
        default: 0
    },
    status: {
        type: String,
        enum: ['Yes', 'No'],
        default: 'No'
    }
}, { timestamps: true });

module.exports = mongoose.model('Product', productSchema);
