import { Ionicons } from '@expo/vector-icons';
import { Stack, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import {
    Alert,
    FlatList,
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useCart } from '../../context/CartContext';
import { useMenu } from '../../context/MenuContext';
import { useOrders } from '../../context/OrderContext';

const COLORS = {
    primary: '#FF6B00',
    secondary: '#000000',
    background: '#F5F5F5',
    cardBg: '#FFFFFF',
    text: '#1A1A1A',
    textLight: '#757575',
    success: '#4CAF50',
    danger: '#F44336',
    white: '#FFFFFF',
};

export default function POSScreen() {
    const router = useRouter();
    const { items } = useMenu();
    const { addItem, total, items: cartItems, clearCart, removeItem, updateQuantity } = useCart();
    const { addOrder } = useOrders();

    // Filter out unavailable items if desired, or show them as disabled. 
    // Admin might want to override stock? Let's assume stock is hard constraint for now.
    const availableItems = items;

    const handleAddToCart = (item: any) => {
        if (!item.inStock) {
            Alert.alert('Out of Stock', 'Cannot add out of stock item.');
            return;
        }
        addItem({
            id: item.id || item.name,
            name: item.name,
            price: parseFloat(item.price),
            quantity: 1,
            image: item.image,
            inStock: true
        });
    };

    const handleCompleteOrder = (method: 'card' | 'cod') => {
        if (cartItems.length === 0) {
            Alert.alert('Empty Cart', 'Add items to cart first.');
            return;
        }

        Alert.alert(
            'Confirm Order',
            `Complete order of R${total.toFixed(2)} via ${method === 'card' ? 'Card' : 'Cash'}?`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Confirm',
                    onPress: () => {
                        addOrder(cartItems, total, 'Walk-in Customer', method, 'collection');
                        clearCart();
                        Alert.alert('Success', 'Order processed successfully.');
                    }
                }
            ]
        );
    };

    const renderItem = ({ item }: { item: any }) => (
        <TouchableOpacity
            style={[styles.card, !item.inStock && { opacity: 0.6 }]}
            onPress={() => handleAddToCart(item)}
            disabled={!item.inStock}
        >
            <Image source={{ uri: item.image }} style={styles.image} />
            <View style={styles.cardContent}>
                <Text style={styles.itemName}>{item.name}</Text>
                <Text style={styles.itemPrice}>R{item.price}</Text>
            </View>
            <Ionicons name="add-circle" size={32} color={item.inStock ? COLORS.primary : COLORS.textLight} />
        </TouchableOpacity>
    );

    const renderCartItem = (item: any) => (
        <View key={item.id} style={styles.cartItemRow}>
            <View style={{ flex: 1 }}>
                <Text style={styles.cartItemName}>{item.name}</Text>
                <Text style={styles.cartItemPrice}>R{(item.price || 0).toFixed(2)}</Text>
            </View>

            <View style={styles.quantityControls}>
                <TouchableOpacity
                    onPress={() => updateQuantity(item.id, -1)}
                    style={styles.qtyBtn}
                >
                    <Ionicons name="remove-circle-outline" size={24} color={COLORS.text} />
                </TouchableOpacity>
                <Text style={styles.qtyText}>{item.quantity}</Text>
                <TouchableOpacity
                    onPress={() => updateQuantity(item.id, 1)}
                    style={styles.qtyBtn}
                >
                    <Ionicons name="add-circle-outline" size={24} color={COLORS.text} />
                </TouchableOpacity>
            </View>

            <View style={{ width: 80, alignItems: 'flex-end', marginLeft: 10 }}>
                <Text style={styles.itemSubtotal}>R{((item.price || 0) * item.quantity).toFixed(2)}</Text>
            </View>

            <TouchableOpacity
                onPress={() => removeItem(item.id)}
                style={{ marginLeft: 15 }}
            >
                <Ionicons name="trash-outline" size={20} color={COLORS.danger} />
            </TouchableOpacity>
        </View>
    );

    return (
        <SafeAreaView style={styles.container}>
            <Stack.Screen options={{ headerShown: false }} />
            <StatusBar style="dark" />

            <View style={styles.header}>
                <Text style={styles.headerTitle}>Point of Sale</Text>
                <Text style={styles.headerSubtitle}>Walk-in Orders</Text>
            </View>

            <View style={styles.content}>
                <View style={styles.menuSection}>
                    <Text style={styles.sectionTitle}>Menu</Text>
                    <FlatList
                        data={availableItems}
                        renderItem={renderItem}
                        keyExtractor={item => item.id}
                        contentContainerStyle={styles.list}
                        showsVerticalScrollIndicator={false}
                    />
                </View>

                <View style={styles.cartSection}>
                    <View style={styles.summaryHeader}>
                        <Text style={styles.sectionTitle}>Order Summary</Text>
                        <Text style={styles.cartCount}>{cartItems.length} Items</Text>
                    </View>

                    {cartItems.length > 0 ? (
                        <ScrollView
                            style={styles.cartList}
                            showsVerticalScrollIndicator={true}
                        >
                            {cartItems.map(item => renderCartItem(item))}
                        </ScrollView>
                    ) : (
                        <View style={styles.emptyCartContainer}>
                            <Ionicons name="cart-outline" size={48} color={COLORS.textLight} />
                            <Text style={styles.emptyCartText}>No items added yet</Text>
                        </View>
                    )}

                    <View style={styles.totalSection}>
                        <View style={styles.totalRow}>
                            <Text style={styles.totalLabel}>Total Amount</Text>
                            <Text style={styles.cartTotal}>R{total.toFixed(2)}</Text>
                        </View>

                        <View style={styles.actionButtons}>
                            <TouchableOpacity
                                style={[styles.payBtn, { backgroundColor: COLORS.success, flex: 1, marginRight: 10 }]}
                                onPress={() => handleCompleteOrder('cod')}
                            >
                                <Ionicons name="cash-outline" size={24} color={COLORS.white} />
                                <Text style={styles.payBtnText}>Cash</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={[styles.payBtn, { backgroundColor: COLORS.primary, flex: 1 }]}
                                onPress={() => handleCompleteOrder('card')}
                            >
                                <Ionicons name="card-outline" size={24} color={COLORS.white} />
                                <Text style={styles.payBtnText}>Card</Text>
                            </TouchableOpacity>
                        </View>

                        <TouchableOpacity
                            style={[styles.clearBtn]}
                            onPress={clearCart}
                        >
                            <Text style={styles.clearBtnText}>Clear Order</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
        paddingTop: 30,
    },
    header: {
        padding: 20,
        backgroundColor: COLORS.cardBg,
        borderBottomWidth: 1,
        borderBottomColor: '#E0E0E0',
    },
    headerTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: COLORS.secondary,
    },
    headerSubtitle: {
        color: COLORS.textLight,
        fontSize: 14,
    },
    content: {
        flex: 1,
        flexDirection: 'column',
    },
    menuSection: {
        flex: 1,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: COLORS.secondary,
        marginHorizontal: 20,
        marginTop: 15,
        marginBottom: 10,
    },
    list: {
        paddingHorizontal: 20,
        paddingBottom: 20,
    },
    card: {
        flexDirection: 'row',
        backgroundColor: COLORS.cardBg,
        borderRadius: 12,
        padding: 10,
        marginBottom: 10,
        alignItems: 'center',
        elevation: 1,
    },
    image: {
        width: 50,
        height: 50,
        borderRadius: 8,
    },
    cardContent: {
        flex: 1,
        marginLeft: 12,
    },
    itemName: {
        fontSize: 14,
        fontWeight: 'bold',
        color: COLORS.text,
    },
    itemPrice: {
        fontSize: 14,
        color: COLORS.textLight,
    },
    cartSection: {
        backgroundColor: COLORS.white,
        borderTopLeftRadius: 25,
        borderTopRightRadius: 25,
        padding: 20,
        flex: 1.5, // Use flex instead of fixed % height for better adaptation
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -3 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
        elevation: 20,
    },
    summaryHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 10,
    },
    cartList: {
        flex: 1,
    },
    cartItemRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#F0F0F0',
    },
    cartItemName: {
        fontSize: 14,
        fontWeight: 'bold',
        color: COLORS.text,
    },
    cartItemPrice: {
        fontSize: 12,
        color: COLORS.textLight,
    },
    quantityControls: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F5F5F5',
        borderRadius: 20,
        paddingHorizontal: 5,
    },
    qtyBtn: {
        padding: 5,
    },
    qtyText: {
        fontSize: 16,
        fontWeight: 'bold',
        minWidth: 25,
        textAlign: 'center',
    },
    itemSubtotal: {
        fontSize: 14,
        fontWeight: 'bold',
        color: COLORS.text,
    },
    totalSection: {
        marginTop: 15,
        paddingTop: 15,
        borderTopWidth: 2,
        borderTopColor: '#F0F0F0',
    },
    totalRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 15,
    },
    totalLabel: {
        fontSize: 16,
        color: COLORS.textLight,
        fontWeight: '600',
    },
    cartSummary: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    cartCount: {
        fontSize: 14,
        color: COLORS.textLight,
        fontWeight: '600',
    },
    cartTotal: {
        fontSize: 28,
        fontWeight: 'bold',
        color: COLORS.primary,
    },
    emptyCartContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        opacity: 0.5,
    },
    emptyCartText: {
        marginTop: 10,
        fontSize: 16,
        color: COLORS.textLight,
    },
    actionButtons: {
        flexDirection: 'row',
        marginBottom: 10,
    },
    payBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        borderRadius: 15,
    },
    payBtnText: {
        color: COLORS.white,
        fontWeight: 'bold',
        fontSize: 18,
        marginLeft: 8,
    },
    clearBtn: {
        alignItems: 'center',
        padding: 5,
    },
    clearBtnText: {
        color: COLORS.danger,
        fontWeight: '600',
    },
});
