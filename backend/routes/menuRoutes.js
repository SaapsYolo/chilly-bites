const express = require('express');
const router = express.Router();
const multer = require('multer');
const Meal = require('../models/Meal');

// Configure Multer for memory storage (buffer)
const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

// @desc    Fetch all meals
// @route   GET /api/menu
// @access  Public
router.get('/', async (req, res) => {
    try {
        const meals = await Meal.find({});
        res.json(meals);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
});

// @desc    Add a new meal
// @route   POST /api/menu
// @access  Private/Admin
router.post('/', upload.single('image'), async (req, res) => {
    try {
        const { name, price, description, category, rating, prepTime } = req.body;

        if (!req.file) {
            return res.status(400).json({ message: 'Please upload an image' });
        }

        const meal = new Meal({
            name,
            price,
            description,
            category,
            prepTime: prepTime || '15-20 min',
            rating: rating || '4.5',
            image: req.file.buffer,
            imageType: req.file.mimetype,
        });

        const createdMeal = await meal.save();
        res.status(201).json(createdMeal);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
});

// @desc    Toggle stock status
// @route   PATCH /api/menu/:id/stock
// @access  Private/Admin
router.patch('/:id/stock', async (req, res) => {
    try {
        const meal = await Meal.findById(req.params.id);

        if (meal) {
            meal.inStock = !meal.inStock;
            const updatedMeal = await meal.save();
            res.json(updatedMeal);
        } else {
            res.status(404).json({ message: 'Meal not found' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
});

// @desc    Delete a meal
// @route   DELETE /api/menu/:id
// @access  Private/Admin
router.delete('/:id', async (req, res) => {
    try {
        const meal = await Meal.findById(req.params.id);

        if (meal) {
            await meal.deleteOne();
            res.json({ message: 'Meal removed' });
        } else {
            res.status(404).json({ message: 'Meal not found' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
});

module.exports = router;
