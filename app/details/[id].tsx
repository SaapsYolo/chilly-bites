import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    Dimensions,
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { useCart } from '../../context/CartContext';
import { useMenu } from '../../context/MenuContext';

const { width } = Dimensions.get('window');

const COLORS = {
    primary: '#FF6B00',
    secondary: '#000000',
    background: '#FFFFFF',
    text: '#1A1A1A',
    textLight: '#757575',
    cardBg: '#F9F9F9',
    white: '#FFFFFF',
};

export default function DetailsScreen() {
    const { id } = useLocalSearchParams();
    const router = useRouter();
    const { items } = useMenu();
    const { addItem } = useCart();
    const [quantity, setQuantity] = useState(1);

    const item = items.find(i => i.id === id);

    if (!item) {
        return (
            <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
                <ActivityIndicator size="large" color={COLORS.primary} />
                <Text style={{ marginTop: 10, color: COLORS.textLight }}>Loading meal details...</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <StatusBar style="light" />

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
                {/* Hero Image */}
                <View style={styles.imageContainer}>
                    <Image source={{ uri: item.image }} style={styles.image} />
                    <TouchableOpacity style={styles.closeButton} onPress={() => router.back()}>
                        <Ionicons name="close" size={24} color={COLORS.secondary} />
                    </TouchableOpacity>
                </View>

                <View style={styles.contentContainer}>
                    {/* Header Info */}
                    <View style={styles.headerRow}>
                        <Text style={styles.title}>{item.name}</Text>
                        <View style={styles.ratingContainer}>
                            <Ionicons name="star" size={16} color={COLORS.primary} />
                            <Text style={styles.rating}>{item.rating || '4.5'}</Text>
                        </View>
                    </View>

                    <View style={styles.metaRow}>
                        <View style={styles.metaItem}>
                            <Ionicons name="flame-outline" size={18} color={COLORS.textLight} />
                            <Text style={styles.metaText}>850 kcal</Text>
                        </View>
                        <View style={styles.metaItem}>
                            <Ionicons name="time-outline" size={18} color={COLORS.textLight} />
                            <Text style={styles.metaText}>{item.prepTime || '15-20 min'}</Text>
                        </View>
                    </View>

                    <Text style={styles.price}>R{item.price}</Text>

                    <Text style={styles.sectionTitle}>Description</Text>
                    <Text style={styles.description}>{item.description}</Text>

                    <Text style={styles.sectionTitle}>Quantity</Text>
                    <View style={styles.quantityContainer}>
                        <TouchableOpacity
                            style={styles.quantityBtn}
                            onPress={() => quantity > 1 && setQuantity(quantity - 1)}
                        >
                            <Ionicons name="remove" size={24} color={COLORS.secondary} />
                        </TouchableOpacity>
                        <Text style={styles.quantityText}>{quantity}</Text>
                        <TouchableOpacity
                            style={styles.quantityBtn}
                            onPress={() => setQuantity(quantity + 1)}
                        >
                            <Ionicons name="add" size={24} color={COLORS.secondary} />
                        </TouchableOpacity>
                    </View>

                </View>
            </ScrollView>

            {/* Add to Cart Button */}
            <View style={styles.footer}>
                <TouchableOpacity
                    style={styles.addToCartBtn}
                    onPress={() => {
                        const cartItem = {
                            id: item.id,
                            name: item.name,
                            price: parseFloat(item.price),
                            quantity: quantity,
                            image: item.image
                        };
                        addItem(cartItem);
                        router.back();
                    }}
                >
                    <Text style={styles.addToCartText}>Add to Cart - R{(parseFloat(item.price) * quantity).toFixed(2)}</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    imageContainer: {
        height: 300,
        width: '100%',
        position: 'relative',
    },
    image: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
    },
    closeButton: {
        position: 'absolute',
        top: 20,
        right: 20,
        backgroundColor: COLORS.white,
        padding: 8,
        borderRadius: 20,
        elevation: 5,
    },
    contentContainer: {
        padding: 24,
    },
    headerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: COLORS.secondary,
        flex: 1,
    },
    ratingContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.cardBg,
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
    },
    rating: {
        marginLeft: 4,
        fontWeight: 'bold',
        color: COLORS.secondary,
    },
    metaRow: {
        flexDirection: 'row',
        marginBottom: 16,
    },
    metaItem: {
        flexDirection: 'row',
        alignItems: 'center',
        marginRight: 16,
    },
    metaText: {
        marginLeft: 4,
        color: COLORS.textLight,
        fontSize: 14,
    },
    price: {
        fontSize: 28,
        fontWeight: 'bold',
        color: COLORS.primary,
        marginBottom: 24,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: COLORS.secondary,
        marginBottom: 8,
    },
    description: {
        fontSize: 16,
        color: COLORS.textLight,
        lineHeight: 24,
        marginBottom: 24,
    },
    quantityContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 24,
    },
    quantityBtn: {
        backgroundColor: COLORS.cardBg,
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#E0E0E0',
    },
    quantityText: {
        fontSize: 18,
        fontWeight: 'bold',
        marginHorizontal: 16,
        color: COLORS.secondary,
    },
    footer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        padding: 24,
        backgroundColor: COLORS.white,
        borderTopWidth: 1,
        borderTopColor: '#F0F0F0',
    },
    addToCartBtn: {
        backgroundColor: COLORS.secondary,
        height: 56,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 4,
    },
    addToCartText: {
        color: COLORS.white,
        fontSize: 18,
        fontWeight: 'bold',
    },
});
