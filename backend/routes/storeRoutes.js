const express = require('express');
const router = express.Router();
const Store = require('../models/Store');

// @desc    Get store status (Initialize if not exists)
// @route   GET /api/store
// @access  Public
router.get('/', async (req, res) => {
    try {
        let store = await Store.findOne();

        if (!store) {
            // Create default store config if none exists
            store = await Store.create({ isStoreOpen: true });
        }

        res.json(store);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
});

// @desc    Toggle store status
// @route   POST /api/store/toggle
// @access  Private/Admin
router.post('/toggle', async (req, res) => {
    try {
        let store = await Store.findOne();

        if (store) {
            store.isStoreOpen = !store.isStoreOpen;
            const updatedStore = await store.save();
            res.json(updatedStore);
        } else {
            // Should not happen if GET is called first, but handle safe
            store = await Store.create({ isStoreOpen: false });
            res.json(store);
        }
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
});

module.exports = router;
