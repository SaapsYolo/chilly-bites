import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import {
    Alert,
    FlatList,
    RefreshControl,
    SafeAreaView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { Order, useOrders } from '../../context/OrderContext';

const COLORS = {
    primary: '#FF6B00',
    secondary: '#000000',
    background: '#FFFFFF',
    text: '#1A1A1A',
    textLight: '#757575',
    cardBg: '#F9F9F9',
    white: '#FFFFFF',
    success: '#4CAF50',
    danger: '#F44336',
    warning: '#FF9800',
};

export default function OrdersScreen() {
    const router = useRouter();
    const { orders, cancelOrder, refreshOrders } = useOrders();
    const [refreshing, setRefreshing] = React.useState(false);

    const onRefresh = React.useCallback(async () => {
        setRefreshing(true);
        try {
            await refreshOrders();
        } catch (error) {
            console.error('Refresh failed:', error);
        } finally {
            setRefreshing(false);
        }
    }, [refreshOrders]);

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'Pending': return COLORS.warning;
            case 'Training': return COLORS.primary; // Maybe "Preparing"
            case 'Delivered': return COLORS.success;
            case 'Cancelled': return COLORS.danger;
            default: return COLORS.textLight;
        }
    };

    const renderOrder = ({ item }: { item: Order }) => (
        <View style={styles.orderCard}>
            <View style={styles.orderHeader}>
                <View>
                    <Text style={styles.orderId}>Order #{item.id}</Text>
                    <Text style={styles.orderDate}>{new Date(item.date).toLocaleDateString()} at {new Date(item.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</Text>
                </View>
                <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) + '20' }]}>
                    <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>{item.status}</Text>
                </View>
            </View>

            <View style={styles.divider} />

            <Text style={styles.itemsSummary}>
                {item.items.map(i => `${i.quantity}x ${i.name}`).join(', ')}
            </Text>

            <Text style={styles.orderAddress}>{item.address}</Text>

            <View style={styles.orderFooter}>
                <Text style={styles.orderTotal}>Total: R{item.total.toFixed(2)}</Text>
                {item.status === 'Pending' && (
                    <TouchableOpacity
                        style={styles.cancelBtn}
                        onPress={() => {
                            Alert.alert(
                                'Cancel Order',
                                'Are you sure you want to cancel this order?',
                                [
                                    { text: 'No', style: 'cancel' },
                                    { text: 'Yes, Cancel', style: 'destructive', onPress: () => cancelOrder(item.id) }
                                ]
                            );
                        }}
                    >
                        <Text style={styles.cancelText}>Cancel Order</Text>
                    </TouchableOpacity>
                )}
            </View>
        </View>
    );

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar style="dark" />
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()}>
                    <Ionicons name="arrow-back" size={24} color={COLORS.secondary} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>My Orders</Text>
                <View style={{ width: 24 }} />
            </View>

            {orders.length === 0 ? (
                <View style={styles.emptyContainer}>
                    <Ionicons name="receipt-outline" size={80} color={COLORS.textLight} />
                    <Text style={styles.emptyText}>No orders yet</Text>
                    <TouchableOpacity
                        style={styles.browseBtn}
                        onPress={() => router.replace('/home')}
                    >
                        <Text style={styles.browseBtnText}>Start Ordering</Text>
                    </TouchableOpacity>
                </View>
            ) : (
                <FlatList
                    data={orders}
                    renderItem={renderOrder}
                    keyExtractor={item => item.id}
                    contentContainerStyle={styles.listContainer}
                    refreshControl={
                        <RefreshControl
                            refreshing={refreshing}
                            onRefresh={onRefresh}
                            colors={[COLORS.primary]}
                        />
                    }
                />
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 15,
        borderBottomWidth: 1,
        borderBottomColor: '#F0F0F0',
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: COLORS.secondary,
    },
    listContainer: {
        padding: 20,
    },
    orderCard: {
        backgroundColor: COLORS.cardBg,
        borderRadius: 15,
        padding: 15,
        marginBottom: 20,
        borderWidth: 1,
        borderColor: '#EFEFEF',
    },
    orderHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 10,
    },
    orderId: {
        fontSize: 16,
        fontWeight: 'bold',
        color: COLORS.secondary,
    },
    orderDate: {
        fontSize: 12,
        color: COLORS.textLight,
        marginTop: 2,
    },
    statusBadge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
    },
    statusText: {
        fontSize: 12,
        fontWeight: 'bold',
    },
    divider: {
        height: 1,
        backgroundColor: '#E0E0E0',
        marginVertical: 10,
    },
    itemsSummary: {
        fontSize: 14,
        color: COLORS.text,
        fontStyle: 'italic',
        marginBottom: 10,
    },
    orderAddress: {
        fontSize: 12,
        color: COLORS.textLight,
        marginBottom: 10,
    },
    orderFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 5,
    },
    orderTotal: {
        fontSize: 18,
        fontWeight: 'bold',
        color: COLORS.primary,
    },
    cancelBtn: {
        borderWidth: 1,
        borderColor: COLORS.danger,
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 8,
    },
    cancelText: {
        color: COLORS.danger,
        fontSize: 12,
        fontWeight: 'bold',
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    emptyText: {
        fontSize: 18,
        color: COLORS.textLight,
        marginTop: 20,
        marginBottom: 30,
    },
    browseBtn: {
        backgroundColor: COLORS.secondary,
        paddingHorizontal: 30,
        paddingVertical: 15,
        borderRadius: 25,
    },
    browseBtnText: {
        color: COLORS.white,
        fontWeight: 'bold',
    },
});
