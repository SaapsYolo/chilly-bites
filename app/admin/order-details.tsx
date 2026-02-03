import { Ionicons } from '@expo/vector-icons';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import {
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { OrderStatus, useOrders } from '../../context/OrderContext';

const COLORS = {
    primary: '#FF6B00',
    secondary: '#000000',
    background: '#F5F5F5',
    cardBg: '#FFFFFF',
    text: '#1A1A1A',
    textLight: '#757575',
    border: '#E0E0E0',
    success: '#4CAF50',
    warning: '#FFC107',
    info: '#2196F3',
    danger: '#F44336',
};

export default function AdminOrderDetails() {
    const { id } = useLocalSearchParams();
    const router = useRouter();
    const { orders, updateOrderStatus } = useOrders();

    const order = orders.find((o) => o.id === id);

    if (!order) {
        return (
            <View style={styles.centerContainer}>
                <Text>Order not found</Text>
            </View>
        );
    }

    const handleStatusUpdate = (status: OrderStatus) => {
        Alert.alert(
            'Confirm Update',
            `Change status to ${status}?`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Confirm',
                    onPress: async () => {
                        await updateOrderStatus(order.id, status);
                        router.back();
                    }
                }
            ]
        );
    };

    const getStatusColor = (status: OrderStatus) => {
        switch (status) {
            case 'Pending': return COLORS.warning;
            case 'Processing': return COLORS.info;
            case 'Completed': return COLORS.success;
            case 'Cancelled': return COLORS.danger;
            default: return COLORS.textLight;
        }
    };

    const StatusButton = ({ status, label, color, icon }: { status: OrderStatus, label: string, color: string, icon: any }) => (
        <TouchableOpacity
            style={[styles.statusBtn, { borderColor: color, backgroundColor: order.status === status ? color : 'transparent' }]}
            onPress={() => handleStatusUpdate(status)}
        >
            <Ionicons name={icon} size={20} color={order.status === status ? '#FFF' : color} />
            <Text style={[styles.statusBtnText, { color: order.status === status ? '#FFF' : color }]}>{label}</Text>
        </TouchableOpacity>
    );

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <Stack.Screen options={{ title: `Order Details`, headerTintColor: COLORS.primary }} />
            <StatusBar style="dark" />

            <ScrollView
                style={styles.container}
                contentContainerStyle={{ paddingBottom: 40 }}
            >
                {/* Header Information */}
                <View style={styles.headerSection}>
                    <Text style={styles.orderIdText}>Order #{order.id}</Text>
                    <Text style={styles.dateText}>{new Date(order.date).toLocaleString()}</Text>
                </View>

                {/* 1. Order Details (Meals) - Moved up */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Order Items</Text>
                    {order.items.map((item, index) => (
                        <View key={index} style={styles.itemRow}>
                            <View style={styles.itemInfo}>
                                <Text style={styles.itemName}>{item.quantity}x {item.name}</Text>
                            </View>
                            <Text style={styles.itemPrice}>R{(item.price * item.quantity).toFixed(2)}</Text>
                        </View>
                    ))}
                    <View style={styles.divider} />
                    <View style={styles.totalRow}>
                        <Text style={styles.totalLabel}>Total</Text>
                        <Text style={styles.totalValue}>R{order.total.toFixed(2)}</Text>
                    </View>
                </View>

                {/* 2. Customer Details - Moved up */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Delivery Details</Text>
                    <View style={styles.detailRow}>
                        <Ionicons name="location-outline" size={20} color={COLORS.textLight} />
                        <Text style={styles.detailText}>{order.address}</Text>
                    </View>
                    <View style={styles.detailRow}>
                        <Ionicons
                            name={order.paymentMethod === 'card' ? 'card-outline' : 'cash-outline'}
                            size={20}
                            color={COLORS.textLight}
                        />
                        <Text style={styles.detailText}>
                            {order.paymentMethod === 'card' ? 'Credit Card' : 'Cash on Delivery'}
                        </Text>
                    </View>
                </View>

                {/* 3. Current Status - "Brought down" and made more prominent */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Current Status</Text>
                    <View style={[styles.statusBanner, { backgroundColor: getStatusColor(order.status) + '20' }]}>
                        <Text style={[styles.statusBannerText, { color: getStatusColor(order.status) }]}>
                            {order.status.toUpperCase()}
                        </Text>
                    </View>
                </View>

                {/* 4. Actions - "Brought down" */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Update Status</Text>
                    <View style={styles.actionsGrid}>
                        <StatusButton status="Pending" label="Pending" color={COLORS.warning} icon="time-outline" />
                        <StatusButton status="Processing" label="Processing" color={COLORS.info} icon="restaurant-outline" />
                        <StatusButton status="Completed" label="Complete" color={COLORS.success} icon="checkmark-circle-outline" />
                        <StatusButton status="Cancelled" label="Cancel" color={COLORS.danger} icon="close-circle-outline" />
                    </View>
                </View>

            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    section: {
        backgroundColor: COLORS.cardBg,
        marginBottom: 10,
        padding: 20,
    },
    headerSection: {
        padding: 20,
        backgroundColor: COLORS.cardBg,
        marginBottom: 10,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
    },
    orderIdText: {
        fontSize: 24,
        fontWeight: 'bold',
        color: COLORS.secondary,
    },
    dateText: {
        fontSize: 14,
        color: COLORS.textLight,
        marginTop: 4,
    },
    statusBanner: {
        padding: 15,
        borderRadius: 10,
        alignItems: 'center',
    },
    statusBannerText: {
        fontSize: 18,
        fontWeight: 'bold',
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: COLORS.secondary,
        marginBottom: 15,
    },
    actionsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
    },
    statusBtn: {
        width: '48%',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 12,
        borderRadius: 10,
        borderWidth: 1,
        marginBottom: 10,
    },
    statusBtnText: {
        marginLeft: 8,
        fontWeight: '600',
    },
    itemRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 10,
    },
    itemInfo: {
        flex: 1,
    },
    itemName: {
        fontSize: 14,
        color: COLORS.text,
    },
    itemPrice: {
        fontSize: 14,
        fontWeight: 'bold',
        color: COLORS.text,
    },
    divider: {
        height: 1,
        backgroundColor: '#F0F0F0',
        marginVertical: 10,
    },
    totalRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    totalLabel: {
        fontSize: 16,
        fontWeight: 'bold',
        color: COLORS.text,
    },
    totalValue: {
        fontSize: 18,
        fontWeight: 'bold',
        color: COLORS.primary,
    },
    detailRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 10,
    },
    detailText: {
        marginLeft: 10,
        fontSize: 14,
        color: COLORS.text,
        flex: 1,
    },
});
