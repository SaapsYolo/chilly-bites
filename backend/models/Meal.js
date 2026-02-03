const mongoose = require('mongoose');

const mealSchema = mongoose.Schema({
    name: { type: String, required: true },
    price: { type: Number, required: true },
    description: { type: String, required: true },
    category: { type: String, required: true },
    prepTime: { type: String, default: '15-20 min' },
    rating: { type: String, default: '4.5' },
    inStock: { type: Boolean, default: true },
    image: { type: Buffer, required: true }, // Store image as buffer
    imageType: { type: String, required: true }, // Mime type e.g. image/jpeg
}, {
    timestamps: true,
});

// Virtual field to get image as data URL
mealSchema.virtual('imageUrl').get(function () {
    if (this.image != null && this.imageType != null) {
        return `data:${this.imageType};base64,${this.image.toString('base64')}`;
    }
});

// Ensure virtuals are included toJSON
mealSchema.set('toJSON', { virtuals: true });
mealSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Meal', mealSchema);
