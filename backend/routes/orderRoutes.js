const express = require('express');
const router = express.Router();
const Order = require('../models/Order');

const { protect, admin } = require('../middleware/authMiddleware');

// @desc    Create new order
// @route   POST /api/orders
// @access  Private
router.post('/', protect, async (req, res) => {
    try {
        const { items, total, address, paymentMethod, deliveryMethod } = req.body;

        if (items && items.length === 0) {
            return res.status(400).json({ message: 'No order items' });
        }

        const order = new Order({
            items,
            total,
            address,
            paymentMethod,
            deliveryMethod: deliveryMethod || 'delivery',
            user: req.user._id, // Set from auth middleware
        });

        const createdOrder = await order.save();
        res.status(201).json(createdOrder);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
});

// @desc    Get all orders (Admin) or user orders (Customer)
// @route   GET /api/orders
// @access  Private
router.get('/', protect, async (req, res) => {
    try {
        let orders;
        if (req.user.role === 'admin') {
            orders = await Order.find({}).sort({ createdAt: -1 });
        } else {
            orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
        }
        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
});

// @desc    Get user orders
// @route   GET /api/orders/myorders
// @access  Private
router.get('/myorders', protect, async (req, res) => {
    try {
        const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
});

// @desc    Update order status (Admin update or Customer cancellation)
// @route   PATCH /api/orders/:id/status
// @access  Private
router.patch('/:id/status', protect, async (req, res) => {
    try {
        const { status } = req.body;
        const order = await Order.findById(req.params.id);

        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }

        // Admin can update to any status
        if (req.user.role === 'admin') {
            order.status = status;
        }
        // Customer can only cancel their own pending orders
        else if (req.user._id.toString() === order.user.toString()) {
            if (status === 'Cancelled' && order.status === 'Pending') {
                order.status = 'Cancelled';
            } else {
                return res.status(403).json({ message: 'Customers can only cancel pending orders' });
            }
        } else {
            return res.status(403).json({ message: 'Not authorized to update this order' });
        }

        const updatedOrder = await order.save();
        res.json(updatedOrder);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
});

module.exports = router;
