import React, { createContext, ReactNode, useContext, useEffect, useRef, useState } from 'react';
import { CartItem } from './CartContext';
import { useUser } from './UserContext';

export type OrderStatus = 'Pending' | 'Processing' | 'Completed' | 'Cancelled';

export type Order = {
    id: string;
    date: string;
    items: CartItem[];
    total: number;
    status: OrderStatus;
    address: string;
    paymentMethod: 'card' | 'cod';
    deliveryMethod: 'delivery' | 'collection';
};

type OrderContextType = {
    orders: Order[];
    addOrder: (items: CartItem[], total: number, address: string, paymentMethod: 'card' | 'cod', deliveryMethod: 'delivery' | 'collection') => Promise<void>;
    cancelOrder: (id: string) => Promise<void>;
    updateOrderStatus: (id: string, status: OrderStatus) => Promise<void>;
    isStoreOpen: boolean;
    toggleStoreStatus: () => Promise<void>;
    refreshOrders: () => Promise<void>;
};

const OrderContext = createContext<OrderContextType | undefined>(undefined);

import { API_URL } from '../config/api';
import { sendLocalNotification } from '../utils/notifications';

export function OrderProvider({ children }: { children: ReactNode }) {
    const [orders, setOrders] = useState<Order[]>([]);
    const [isStoreOpen, setIsStoreOpen] = useState(true);
    const { user } = useUser();
    const notifiedEventsRef = useRef<Set<string>>(new Set());

    useEffect(() => {
        // Clear notified events when user logs out or changes
        notifiedEventsRef.current.clear();
    }, [user?._id]);

    useEffect(() => {
        if (!user?.token) return;

        fetchOrders();
        fetchStoreStatus();

        const interval = setInterval(() => {
            fetchOrders();
            fetchStoreStatus();
        }, 10000);
        return () => clearInterval(interval);
    }, [user?.token, user?.role]);

    const [isFetchingOrders, setIsFetchingOrders] = useState(false);

    const fetchOrders = async () => {
        if (isFetchingOrders) return;
        try {
            if (!user?.token) return;
            setIsFetchingOrders(true);

            const res = await fetch(`${API_URL}/orders`, {
                headers: {
                    'Authorization': `Bearer ${user.token}`
                }
            });
            const data = await res.json();
            const mappedOrders: Order[] = data.map((o: any) => ({
                ...o,
                id: o._id,
                date: o.createdAt // Map backend createdAt to frontend date
            }));

            setOrders(mappedOrders);
        } catch (err) {
            console.error('Error fetching orders:', err);
        } finally {
            setIsFetchingOrders(false);
        }
    };

    // Dedicated effect for notifications to avoid stale closures in intervals
    const prevOrdersRef = useRef<Order[]>([]);

    useEffect(() => {
        if (!user?.token || orders.length === 0) {
            prevOrdersRef.current = orders;
            return;
        }

        const prevOrders = prevOrdersRef.current;

        // Detect New Orders
        const newOrders = orders.filter(
            newOrder => !prevOrders.some(oldOrder => oldOrder.id === newOrder.id)
        );

        if (newOrders.length > 0 && user?.role === 'admin') {
            for (const latestOrder of newOrders) {
                const eventId = `new_order_${latestOrder.id}`;
                if (!notifiedEventsRef.current.has(eventId)) {
                    sendLocalNotification(
                        'New Order Received! 🆕',
                        `Order #${latestOrder.id.slice(-6)} - R${latestOrder.total.toFixed(2)}`,
                        { orderId: latestOrder.id },
                        eventId
                    );
                    notifiedEventsRef.current.add(eventId);
                }
            }
        }

        // Detect Status Changes
        if (user?.role === 'customer') {
            for (const newOrder of orders) {
                const oldOrder = prevOrders.find(o => o.id === newOrder.id);
                if (oldOrder && oldOrder.status !== newOrder.status) {
                    const eventId = `status_update_${newOrder.id}_${newOrder.status}`;
                    if (!notifiedEventsRef.current.has(eventId)) {
                        let title = 'Order Status Updated! 📦';
                        let body = `Your order #${newOrder.id.slice(-6)} is now ${newOrder.status}`;

                        if (newOrder.status === 'Completed') {
                            title = 'Order Finished! 🎉';
                            body = `Your order #${newOrder.id.slice(-6)} is ready for pickup/delivery!`;
                        }

                        sendLocalNotification(title, body, { orderId: newOrder.id }, eventId);
                        notifiedEventsRef.current.add(eventId);
                    }
                }
            }
        }

        prevOrdersRef.current = orders;
    }, [orders, user?.role, user?.token]);

    const fetchStoreStatus = async () => {
        try {
            const res = await fetch(`${API_URL}/store`);
            const data = await res.json();
            setIsStoreOpen(data.isStoreOpen);
        } catch (err) {
            console.error('Error fetching store:', err);
        }
    };

    const toggleStoreStatus = async () => {
        try {
            if (!user?.token) return;
            const res = await fetch(`${API_URL}/store/toggle`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${user.token}`
                }
            });
            const data = await res.json();
            setIsStoreOpen(data.isStoreOpen);
        } catch (err) {
            console.error('Error toggling store:', err);
        }
    };

    const addOrder = async (items: CartItem[], total: number, address: string, paymentMethod: 'card' | 'cod', deliveryMethod: 'delivery' | 'collection') => {
        try {
            if (!user?.token) {
                alert('Please login to place an order');
                return;
            }

            const newOrder = {
                items: items.map(item => ({
                    name: item.name,
                    quantity: item.quantity,
                    price: parseFloat(item.price as any),
                })),
                total,
                address,
                paymentMethod,
                deliveryMethod,
            };

            const res = await fetch(`${API_URL}/orders`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${user.token}`
                },
                body: JSON.stringify(newOrder),
            });

            if (res.ok) {
                fetchOrders();
            } else {
                const error = await res.json();
                throw new Error(error.message || 'Failed to place order');
            }
        } catch (err: any) {
            console.error('Error adding order:', err);
            alert(err.message);
        }
    };

    const cancelOrder = async (id: string) => {
        await updateOrderStatus(id, 'Cancelled');
    };

    const updateOrderStatus = async (id: string, status: OrderStatus) => {
        try {
            if (!user?.token) return;

            const res = await fetch(`${API_URL}/orders/${id}/status`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${user.token}`
                },
                body: JSON.stringify({ status }),
            });

            if (res.ok) {
                fetchOrders();
            }
        } catch (err) {
            console.error('Error updating status:', err);
        }
    };

    return (
        <OrderContext.Provider value={{ orders, addOrder, cancelOrder, updateOrderStatus, isStoreOpen, toggleStoreStatus, refreshOrders: fetchOrders }}>
            {children}
        </OrderContext.Provider>
    );
}

export function useOrders() {
    const context = useContext(OrderContext);
    if (context === undefined) {
        throw new Error('useOrders must be used within a OrderProvider');
    }
    return context;
}
