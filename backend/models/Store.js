const mongoose = require('mongoose');

const storeSchema = mongoose.Schema({
    isStoreOpen: { type: Boolean, default: true, required: true },
    fees: { type: Number, default: 15.00 }, // Delivery fee
}, {
    timestamps: true,
});

module.exports = mongoose.model('Store', storeSchema);
