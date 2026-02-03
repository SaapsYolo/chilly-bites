import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import { useCart } from '../context/CartContext';
import { useMenu } from '../context/MenuContext';
import { useOrders } from '../context/OrderContext';
import { useUser } from '../context/UserContext';

const COLORS = {
    primary: '#FF6B00',
    secondary: '#000000',
    background: '#FFFFFF',
    text: '#1A1A1A',
    textLight: '#757575',
    cardBg: '#F9F9F9',
    white: '#FFFFFF',
    inputBorder: '#E0E0E0',
    danger: '#F44336',
};

export default function CheckoutScreen() {
    const router = useRouter();
    const { total, clearCart, items: cartItems, removeItem } = useCart();
    const { items: menuItems } = useMenu();
    const { addOrder, isStoreOpen } = useOrders();
    const { user, isLoading } = useUser();

    const [address, setAddress] = useState('');
    const [paymentMethod, setPaymentMethod] = useState('card'); // 'card' or 'cod'
    const [deliveryMethod, setDeliveryMethod] = useState<'delivery' | 'collection'>('delivery');
    const [isProcessing, setIsProcessing] = useState(false);

    useEffect(() => {
        if (user) {
            setAddress(user.address || '');
        }
    }, [user]);

    const deliveryFee = deliveryMethod === 'delivery' ? 15 : 0;

    // Sync cart items with latest menu data to get current inStock status
    const items = cartItems.map(cartItem => {
        const menuItem = menuItems.find(mi => mi.id === cartItem.id);
        return {
            ...cartItem,
            inStock: menuItem ? menuItem.inStock : cartItem.inStock
        };
    });

    const finalTotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0) + deliveryFee;

    const outOfStockItems = items.filter(item => item.inStock === false);

    const handleOrder = async () => {
        if (!isStoreOpen) {
            Alert.alert('Store Closed', 'Sorry, the store is currently closed. Orders cannot be placed.');
            return;
        }

        if (outOfStockItems.length > 0) {
            Alert.alert(
                'Out of Stock',
                `Some items in your cart are currently out of stock: ${outOfStockItems.map(i => i.name).join(', ')}. Please remove them to proceed.`
            );
            return;
        }

        if (deliveryMethod === 'delivery' && !address) {
            Alert.alert('Missing Info', 'Please fill in your delivery address.');
            return;
        }

        setIsProcessing(true);
        try {
            // Use the mapped items which have the latest inStock status
            await addOrder(items, finalTotal, deliveryMethod === 'delivery' ? address : 'Store Pickup (Collection)', paymentMethod as 'card' | 'cod', deliveryMethod);

            Alert.alert(
                'Order Placed!',
                deliveryMethod === 'delivery'
                    ? 'Your food is on the way. Thank you for ordering with Chilly Bites!'
                    : 'Your order is being prepared for collection. We will notify you when it is ready!',
                [
                    {
                        text: 'OK',
                        onPress: () => {
                            clearCart();
                            router.replace('/(tabs)/home');
                        }
                    }
                ]
            );
        } catch (error: any) {
            // Error handled in context
        } finally {
            setIsProcessing(false);
        }
    };

    if (isLoading) {
        return (
            <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
                <ActivityIndicator size="large" color={COLORS.primary} />
            </View>
        );
    }

    if (!user) {
        return (
            <View style={[styles.container, { justifyContent: 'center', alignItems: 'center', padding: 20 }]}>
                <Ionicons name="lock-closed-outline" size={64} color={COLORS.textLight} />
                <Text style={styles.sectionTitle}>Please Login</Text>
                <Text style={{ textAlign: 'center', color: COLORS.textLight, marginBottom: 20 }}>
                    You need to be logged in to proceed to checkout.
                </Text>
                <TouchableOpacity style={styles.payBtn} onPress={() => router.push('/login')}>
                    <Text style={styles.payBtnText}>Go to Login</Text>
                </TouchableOpacity>
            </View>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar style="dark" />
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()}>
                    <Ionicons name="arrow-back" size={24} color={COLORS.secondary} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Checkout</Text>
                <View style={{ width: 24 }} />
            </View>

            <ScrollView contentContainerStyle={styles.content}>

                {/* Delivery Method Selection */}
                <Text style={styles.sectionTitle}>Delivery Method</Text>
                <View style={styles.paymentContainer}>
                    <TouchableOpacity
                        style={[styles.paymentOption, deliveryMethod === 'delivery' && styles.paymentOptionActive]}
                        onPress={() => setDeliveryMethod('delivery')}
                    >
                        <Ionicons name="bicycle-outline" size={24} color={deliveryMethod === 'delivery' ? COLORS.primary : COLORS.textLight} />
                        <Text style={[styles.paymentText, deliveryMethod === 'delivery' && styles.paymentTextActive]}>Delivery (R15)</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.paymentOption, deliveryMethod === 'collection' && styles.paymentOptionActive]}
                        onPress={() => setDeliveryMethod('collection')}
                    >
                        <Ionicons name="walk-outline" size={24} color={deliveryMethod === 'collection' ? COLORS.primary : COLORS.textLight} />
                        <Text style={[styles.paymentText, deliveryMethod === 'collection' && styles.paymentTextActive]}>Collection (Free)</Text>
                    </TouchableOpacity>
                </View>

                {/* Stock Warning */}
                {outOfStockItems.length > 0 && (
                    <View style={styles.warningContainer}>
                        <Ionicons name="warning-outline" size={20} color={COLORS.white} />
                        <Text style={styles.warningText}>
                            {outOfStockItems.length} item(s) in your cart are out of stock. Please remove them to place your order.
                        </Text>
                    </View>
                )}

                {/* Cart Items Summary */}
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 }}>
                    <Text style={[styles.sectionTitle, { marginBottom: 0 }]}>Your Items</Text>
                    <TouchableOpacity onPress={() => router.push('/(tabs)/cart')}>
                        <Text style={{ color: COLORS.primary, fontWeight: '600' }}>Edit Cart</Text>
                    </TouchableOpacity>
                </View>

                {items.map((item) => (
                    <View key={item.id} style={[styles.itemRow, item.inStock === false && styles.outOfStockItem]}>
                        <View style={{ flex: 1 }}>
                            <Text style={[styles.itemName, item.inStock === false && { color: COLORS.textLight }]}>
                                {item.name} x {item.quantity}
                            </Text>
                            {item.inStock === false && <Text style={styles.outOfStockText}>Out of Stock</Text>}
                        </View>
                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                            <Text style={[styles.itemPrice, item.inStock === false && { textDecorationLine: 'line-through' }, { marginRight: 10 }]}>
                                R{(item.price * item.quantity).toFixed(2)}
                            </Text>
                            <TouchableOpacity onPress={() => removeItem(item.id)} style={{ padding: 5 }}>
                                <Ionicons name="trash-outline" size={20} color={COLORS.danger || '#F44336'} />
                            </TouchableOpacity>
                        </View>
                    </View>
                ))}

                {/* Address Section - Only for delivery */}
                {deliveryMethod === 'delivery' && (
                    <>
                        <Text style={styles.sectionTitle}>Delivery Address</Text>
                        <View style={styles.inputGroup}>
                            <TextInput
                                placeholder="Street Address, City, ZIP"
                                style={[styles.input, { height: 100, textAlignVertical: 'top' }]}
                                value={address}
                                onChangeText={setAddress}
                                multiline
                            />
                        </View>
                    </>
                )}

                {/* Payment Method Section */}
                <Text style={styles.sectionTitle}>Payment Method</Text>
                <View style={styles.paymentContainer}>
                    <TouchableOpacity
                        style={[styles.paymentOption, paymentMethod === 'card' && styles.paymentOptionActive]}
                        onPress={() => setPaymentMethod('card')}
                    >
                        <Ionicons name="card-outline" size={24} color={paymentMethod === 'card' ? COLORS.primary : COLORS.textLight} />
                        <Text style={[styles.paymentText, paymentMethod === 'card' && styles.paymentTextActive]}>Credit Card</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.paymentOption, paymentMethod === 'cod' && styles.paymentOptionActive]}
                        onPress={() => setPaymentMethod('cod')}
                    >
                        <Ionicons name="cash-outline" size={24} color={paymentMethod === 'cod' ? COLORS.primary : COLORS.textLight} />
                        <Text style={[styles.paymentText, paymentMethod === 'cod' && styles.paymentTextActive]}>Cash on Delivery</Text>
                    </TouchableOpacity>
                </View>

                {/* Summary */}
                <View style={styles.summaryContainer}>
                    <Text style={styles.summaryTitle}>Order Summary</Text>
                    <View style={styles.summaryRow}>
                        <Text style={styles.summaryLabel}>Subtotal</Text>
                        <Text style={styles.summaryValue}>R{total.toFixed(2)}</Text>
                    </View>
                    <View style={styles.summaryRow}>
                        <Text style={styles.summaryLabel}>Delivery Fee</Text>
                        <Text style={styles.summaryValue}>R{deliveryFee.toFixed(2)}</Text>
                    </View>
                    <View style={[styles.summaryRow, styles.totalRow]}>
                        <Text style={styles.totalLabel}>Total</Text>
                        <Text style={styles.totalAmount}>R{finalTotal.toFixed(2)}</Text>
                    </View>
                </View>

            </ScrollView>

            <View style={styles.footer}>
                {outOfStockItems.length > 0 && (
                    <View style={styles.warningContainer}>
                        <Ionicons name="warning" size={16} color={COLORS.white} />
                        <Text style={styles.warningText}>Remove out-of-stock items to proceed</Text>
                    </View>
                )}
                <TouchableOpacity
                    style={[
                        styles.payBtn,
                        (isProcessing || outOfStockItems.length > 0) && { opacity: 0.7, backgroundColor: COLORS.textLight }
                    ]}
                    onPress={handleOrder}
                    disabled={isProcessing || outOfStockItems.length > 0}
                >
                    <Text style={styles.payBtnText}>{isProcessing ? 'Processing...' : 'Pay & Order'}</Text>
                </TouchableOpacity>
            </View>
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
    content: {
        padding: 20,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: COLORS.secondary,
        marginBottom: 15,
        marginTop: 10,
    },
    inputGroup: {
        marginBottom: 20,
    },
    input: {
        backgroundColor: COLORS.cardBg,
        borderRadius: 10,
        padding: 15,
        marginBottom: 10,
        borderWidth: 1,
        borderColor: COLORS.inputBorder,
    },
    paymentContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 30,
    },
    paymentOption: {
        flex: 1,
        backgroundColor: COLORS.cardBg,
        padding: 15,
        borderRadius: 10,
        alignItems: 'center',
        borderWidth: 2,
        borderColor: 'transparent',
        marginHorizontal: 5,
    },
    paymentOptionActive: {
        borderColor: COLORS.primary,
        backgroundColor: '#FFF0E0',
    },
    paymentText: {
        marginTop: 5,
        fontWeight: '600',
        color: COLORS.textLight,
    },
    paymentTextActive: {
        color: COLORS.primary,
    },
    summaryContainer: {
        backgroundColor: COLORS.cardBg,
        borderRadius: 15,
        padding: 20,
    },
    summaryTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 15,
    },
    summaryRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 10,
    },
    summaryLabel: {
        color: COLORS.textLight,
    },
    summaryValue: {
        fontWeight: '600',
    },
    totalRow: {
        marginTop: 10,
        paddingTop: 10,
        borderTopWidth: 1,
        borderTopColor: '#E0E0E0',
    },
    totalLabel: {
        fontSize: 18,
        fontWeight: 'bold',
        color: COLORS.secondary,
    },
    totalAmount: {
        fontSize: 18,
        fontWeight: 'bold',
        color: COLORS.primary,
    },
    footer: {
        padding: 20,
        borderTopWidth: 1,
        borderTopColor: '#F0F0F0',
    },
    payBtn: {
        backgroundColor: COLORS.secondary,
        padding: 18,
        borderRadius: 15,
        alignItems: 'center',
    },
    payBtnText: {
        color: COLORS.white,
        fontSize: 18,
        fontWeight: 'bold',
    },
    warningContainer: {
        backgroundColor: '#F44336',
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
        borderRadius: 10,
        marginBottom: 20,
    },
    warningText: {
        color: '#FFFFFF',
        marginLeft: 8,
        flex: 1,
        fontSize: 13,
        fontWeight: '600',
    },
    itemRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderBottomColor: '#F0F0F0',
    },
    itemName: {
        fontSize: 14,
        fontWeight: '500',
        color: COLORS.text,
    },
    itemPrice: {
        fontSize: 14,
        fontWeight: '600',
        color: COLORS.text,
    },
    outOfStockItem: {
        opacity: 0.6,
    },
    outOfStockText: {
        color: '#F44336',
        fontSize: 12,
        fontWeight: '600',
        marginTop: 2,
    },
});
