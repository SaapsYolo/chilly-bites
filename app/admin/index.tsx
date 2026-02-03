import { Ionicons } from '@expo/vector-icons';
import { Stack, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import {
    Alert,
    FlatList,
    StyleSheet,
    Switch,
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
    white: '#FFFFFF',
};

export default function AdminDashboard() {
    const router = useRouter();
    const { orders, isStoreOpen, toggleStoreStatus } = useOrders();
    // In a real app we might want to use the logout function if available in context
    // const { logout } = useUser(); 

    const handleLogout = () => {
        Alert.alert(
            'Logout',
            'Are you sure you want to logout?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Logout',
                    style: 'destructive',
                    onPress: () => {
                        // perform logout logic if needed
                        router.replace('/login');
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

    const renderOrderItem = ({ item }: { item: any }) => {
        const isPending = item.status === 'Pending';

        return (
            <TouchableOpacity
                style={[
                    styles.card,
                    isPending && styles.pendingCard
                ]}
                onPress={() => router.push({ pathname: '/admin/order-details', params: { id: item.id } })}
            >
                <View style={styles.cardHeaderArea}>
                    <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) + '20', alignSelf: 'flex-start', marginBottom: 8 }]}>
                        <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>{item.status.toUpperCase()}</Text>
                    </View>
                    <View style={styles.cardHeader}>
                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                            <Text style={styles.orderId}>Order #{item.id}</Text>
                            {/* Payment Method Icon */}
                            <View style={[styles.methodBadge, { marginLeft: 8 }]}>
                                <Ionicons
                                    name={item.paymentMethod === 'card' ? 'card-outline' : 'cash-outline'}
                                    size={14}
                                    color={COLORS.textLight}
                                />
                            </View>
                        </View>
                    </View>
                </View>
                <View style={styles.cardBody}>
                    <Text style={styles.customerInfo} numberOfLines={1}>{item.address}</Text>
                    <Text style={styles.orderDate}>{new Date(item.date).toLocaleString()}</Text>
                </View>
                <View style={styles.cardFooter}>
                    <Text style={styles.itemCount}>{item.items.length} items</Text>
                    <Text style={styles.totalPrice}>R{item.total.toFixed(2)}</Text>
                </View>
            </TouchableOpacity>
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            <Stack.Screen options={{ headerShown: false }} />
            <StatusBar style="dark" />

            {/* Header with Logout */}
            <View style={styles.header}>
                <View style={styles.headerTop}>
                    <Text style={styles.headerTitle}>Admin Dashboard</Text>
                    <TouchableOpacity onPress={handleLogout} style={styles.logoutBtn}>
                        <Ionicons name="log-out-outline" size={24} color={COLORS.danger} />
                    </TouchableOpacity>
                </View>
                <Text style={styles.headerSubtitle}>{orders.length} Total Orders</Text>
            </View>

            {/* Store Status Control */}
            <View style={styles.controlPanel}>
                <View style={styles.statusRow}>
                    <View>
                        <Text style={styles.controlTitle}>Store Status</Text>
                        <Text style={[
                            styles.controlStatus,
                            { color: isStoreOpen ? COLORS.success : COLORS.danger }
                        ]}>
                            {isStoreOpen ? 'Open for Business' : 'Currently Closed'}
                        </Text>
                    </View>
                    <Switch
                        trackColor={{ false: "#767577", true: COLORS.success }}
                        thumbColor={isStoreOpen ? COLORS.white : "#f4f3f4"}
                        ios_backgroundColor="#3e3e3e"
                        onValueChange={toggleStoreStatus}
                        value={isStoreOpen}
                    />
                </View>
            </View>

            <FlatList
                data={orders}
                renderItem={renderOrderItem}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.listContent}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Ionicons name="clipboard-outline" size={64} color={COLORS.textLight} />
                        <Text style={styles.emptyText}>No orders yet.</Text>
                    </View>
                }
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
        paddingTop: 30, // Safe area padding
    },
    header: {
        padding: 20,
        backgroundColor: COLORS.cardBg,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
    },
    headerTop: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    logoutBtn: {
        padding: 5,
    },
    headerTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: COLORS.secondary,
    },
    headerSubtitle: {
        fontSize: 14,
        color: COLORS.textLight,
        marginTop: 5,
    },
    controlPanel: {
        marginTop: 15,
        marginHorizontal: 20,
        backgroundColor: COLORS.cardBg,
        padding: 15,
        borderRadius: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 2,
    },
    statusRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    controlTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: COLORS.secondary,
    },
    controlStatus: {
        fontSize: 14,
        marginTop: 2,
        fontWeight: '500',
    },
    listContent: {
        padding: 20,
    },
    card: {
        backgroundColor: COLORS.cardBg,
        borderRadius: 12,
        padding: 15,
        marginBottom: 15,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    cardHeaderArea: {
        marginBottom: 10,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    pendingCard: {
        borderLeftWidth: 5,
        borderLeftColor: COLORS.warning,
        backgroundColor: COLORS.cardBg,
        // Add a subtle glow for pending orders
        shadowColor: COLORS.warning,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 6,
    },
    orderId: {
        fontSize: 16,
        fontWeight: 'bold',
        color: COLORS.text,
    },
    methodBadge: {
        backgroundColor: '#F0F0F0',
        padding: 4,
        borderRadius: 4,
    },
    statusBadge: {
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
    },
    statusText: {
        fontSize: 12,
        fontWeight: 'bold',
    },
    cardBody: {
        marginBottom: 10,
    },
    customerInfo: {
        fontSize: 14,
        color: COLORS.text,
        marginBottom: 4,
    },
    orderDate: {
        fontSize: 12,
        color: COLORS.textLight,
    },
    cardFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderTopWidth: 1,
        borderTopColor: '#F0F0F0',
        paddingTop: 10,
    },
    itemCount: {
        fontSize: 14,
        color: COLORS.textLight,
    },
    totalPrice: {
        fontSize: 16,
        fontWeight: 'bold',
        color: COLORS.primary,
    },
    emptyContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingTop: 50,
    },
    emptyText: {
        marginTop: 10,
        fontSize: 16,
        color: COLORS.textLight,
    },
});
