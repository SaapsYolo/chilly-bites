const mongoose = require('mongoose');

const orderSchema = mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'User',
    },
    items: [
        {
            name: { type: String, required: true },
            quantity: { type: Number, required: true },
            price: { type: Number, required: true },
            id: { type: String }, // optional ref
        }
    ],
    total: { type: Number, required: true },
    address: { type: String, required: true },
    deliveryMethod: { type: String, required: true, enum: ['delivery', 'collection'], default: 'delivery' },
    paymentMethod: { type: String, required: true, enum: ['card', 'cod'] },
    status: {
        type: String,
        required: true,
        default: 'Pending',
        enum: ['Pending', 'Processing', 'Completed', 'Cancelled']
    },
}, {
    timestamps: true,
});

module.exports = mongoose.model('Order', orderSchema);
