import { Ionicons } from '@expo/vector-icons';
import { Stack, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useState } from 'react';
import {
    Alert,
    Dimensions,
    FlatList,
    Image,
    RefreshControl,
    StatusBar as RNStatusBar,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useCart } from '../../context/CartContext';
import { useMenu } from '../../context/MenuContext';
import { useOrders } from '../../context/OrderContext';
import { useUser } from '../../context/UserContext';

const { width } = Dimensions.get('window');

// Theme Colors
const COLORS = {
    primary: '#FF6B00',
    secondary: '#000000',
    background: '#FFFFFF',
    text: '#1A1A1A',
    textLight: '#757575',
    cardBg: '#F9F9F9',
    white: '#FFFFFF',
    danger: '#F44336',
};

export default function HomeScreen() {
    const router = useRouter();
    const { addItem } = useCart();
    const { user } = useUser();
    const { isStoreOpen } = useOrders();
    const { items, categories, refreshMenu } = useMenu();
    const [activeCategory, setActiveCategory] = useState('1');
    const [refreshing, setRefreshing] = useState(false);

    const displayName = user?.name || 'Guest';
    const displayLocation = user?.address
        ? user.address.split(',')[0]
        : 'Set Location';

    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        try {
            await refreshMenu();
        } catch (error) {
            console.error('Refresh failed:', error);
        } finally {
            setRefreshing(false);
        }
    }, [refreshMenu]);

    const handleAddItem = (item: any) => {
        if (!isStoreOpen) {
            Alert.alert('Store Closed', 'Sorry, we are currently closed. Please check back later!');
            return;
        }

        addItem({
            id: item.id || item.name,
            name: item.name,
            price: parseFloat(item.price),
            quantity: 1,
            image: item.image,
            inStock: item.inStock
        });
        Alert.alert('Added to Cart', `${item.name} has been added to your cart.`);
    };

    const renderCategory = ({ item }: { item: any }) => {
        const isActive = activeCategory === item.id;
        return (
            <TouchableOpacity
                onPress={() => setActiveCategory(item.id)}
                style={[
                    styles.categoryBtn,
                    isActive && styles.categoryBtnActive,
                ]}
            >
                <Ionicons
                    name={item.icon as any}
                    size={20}
                    color={isActive ? COLORS.white : COLORS.secondary}
                />
                <Text style={[
                    styles.categoryText,
                    isActive && styles.categoryTextActive
                ]}>
                    {item.name}
                </Text>
            </TouchableOpacity>
        );
    };

    const renderItem = ({ item, index }: { item: any, index: number }) => {
        return (
            <TouchableOpacity
                key={item.id}
                activeOpacity={0.9}
                onPress={() => router.push({ pathname: '/details/[id]', params: { id: item.id } })}
            >
                <Animated.View
                    entering={FadeInDown.delay(index * 100).duration(600).springify()}
                    style={[styles.card, item.inStock === false && { opacity: 0.8 }]}
                >
                    <View style={{ position: 'relative' }}>
                        <Image source={{ uri: item.image }} style={styles.cardImage} />
                        {item.inStock === false && (
                            <View style={styles.soldOutOverlay}>
                                <Text style={styles.soldOutText}>SOLD OUT</Text>
                            </View>
                        )}
                    </View>
                    <View style={styles.cardContent}>
                        <View style={styles.cardHeader}>
                            <Text style={styles.cardTitle}>{item.name}</Text>
                            <View style={styles.ratingContainer}>
                                <Ionicons name="time-outline" size={14} color={COLORS.textLight} />
                                <Text style={[styles.ratingText, { marginRight: 10 }]}>{item.prepTime}</Text>
                                <Ionicons name="star" size={14} color={COLORS.primary} />
                                <Text style={styles.ratingText}>{item.rating || '4.5'}</Text>
                            </View>
                        </View>
                        <Text style={styles.cardDescription} numberOfLines={2}>
                            {item.description}
                        </Text>
                        <View style={styles.cardFooter}>
                            <Text style={styles.priceText}>R{item.price}</Text>
                            <TouchableOpacity
                                style={[
                                    styles.addButton,
                                    (!isStoreOpen || item.inStock === false) && styles.disabledButton,
                                    item.inStock === false && { backgroundColor: COLORS.textLight }
                                ]}
                                onPress={() => item.inStock !== false && handleAddItem(item)}
                                disabled={!isStoreOpen || item.inStock === false}
                            >
                                <Ionicons
                                    name={item.inStock === false ? "close-circle-outline" : (isStoreOpen ? "add" : "lock-closed")}
                                    size={24}
                                    color={COLORS.white}
                                />
                            </TouchableOpacity>
                        </View>
                    </View>
                </Animated.View>
            </TouchableOpacity >
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            <Stack.Screen options={{ headerShown: false }} />
            <StatusBar style="dark" />

            {/* Store Closed Banner */}
            {!isStoreOpen && (
                <View style={styles.closedBanner}>
                    <Ionicons name="warning" size={20} color={COLORS.white} />
                    <Text style={styles.closedText}>Store is currently closed</Text>
                </View>
            )}

            <View style={styles.header}>
                <View>
                    <Text style={styles.greetingText}>Hello, {displayName.split(' ')[0]}</Text>
                    <TouchableOpacity onPress={() => router.push('/(tabs)/profile')}>
                        <Text style={styles.locationText} numberOfLines={1}>
                            {displayLocation} <Ionicons name="chevron-down" size={14} color={COLORS.primary} />
                        </Text>
                    </TouchableOpacity>
                </View>
                <TouchableOpacity onPress={() => router.push('/(tabs)/profile')} style={styles.profileBtn}>
                    <Image
                        source={{ uri: 'https://images.unsplash.com/photo-1633332755192-727a05c4013d?ixlib=rb-1.2.1&auto=format&fit=crop&w=200&q=60' }}
                        style={styles.profileImage}
                    />
                </TouchableOpacity>
            </View>

            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingBottom: 20 }}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.primary]} />
                }
            >
                {/* Search Bar */}
                <View style={styles.searchContainer}>
                    <Ionicons name="search" size={24} color={COLORS.textLight} />
                    <TextInput
                        placeholder="What are you craving?"
                        placeholderTextColor={COLORS.textLight}
                        style={styles.searchInput}
                    />
                    <TouchableOpacity style={styles.filterBtn}>
                        <Ionicons name="options-outline" size={24} color={COLORS.white} />
                    </TouchableOpacity>
                </View>

                {/* Promo Banner */}
                <View style={styles.promoContainer}>
                    <View style={styles.promoContent}>
                        <Text style={styles.promoTitle}>Special Deal</Text>
                        <Text style={styles.promoSubtitle}>Get 50% OFF</Text>
                        <TouchableOpacity style={styles.promoBtn}>
                            <Text style={styles.promoBtnText}>Order Now</Text>
                        </TouchableOpacity>
                    </View>
                    <Image
                        source={{ uri: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60' }}
                        style={styles.promoImage}
                    />
                </View>

                {/* Categories */}
                <View style={styles.sectionContainer}>
                    <Text style={styles.sectionTitle}>Categories</Text>
                    <FlatList
                        horizontal
                        data={categories}
                        renderItem={renderCategory}
                        keyExtractor={item => item.id}
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.categoriesList}
                    />
                </View>

                {/* Popular Items */}
                <View style={styles.sectionContainer}>
                    <Text style={styles.sectionTitle}>Popular Now</Text>
                    {items
                        .filter((item: any) => activeCategory === '1' || item.categoryId === activeCategory)
                        .map((item: any, index: number) => renderItem({ item, index }))}
                </View>

            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
        paddingTop: RNStatusBar.currentHeight ? RNStatusBar.currentHeight + 10 : 50,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        marginBottom: 20,
    },
    greetingText: {
        fontSize: 16,
        color: COLORS.textLight,
    },
    locationText: {
        fontSize: 20,
        fontWeight: 'bold',
        color: COLORS.secondary,
    },
    profileBtn: {
        width: 40,
        height: 40,
        borderRadius: 20,
        overflow: 'hidden',
    },
    profileImage: {
        width: '100%',
        height: '100%',
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.cardBg,
        marginHorizontal: 20,
        borderRadius: 15,
        paddingHorizontal: 15,
        height: 50,
        marginBottom: 20,
    },
    searchInput: {
        flex: 1,
        marginLeft: 10,
        fontSize: 16,
        color: COLORS.text,
    },
    filterBtn: {
        backgroundColor: COLORS.primary,
        padding: 8,
        borderRadius: 10,
        marginLeft: 10,
    },
    promoContainer: {
        marginHorizontal: 20,
        backgroundColor: COLORS.secondary,
        borderRadius: 20,
        height: 140,
        flexDirection: 'row',
        marginBottom: 25,
        overflow: 'hidden',
        position: 'relative',
    },
    promoContent: {
        flex: 1,
        padding: 20,
        justifyContent: 'center',
        zIndex: 1,
    },
    promoTitle: {
        color: COLORS.primary,
        fontWeight: 'bold',
        fontSize: 14,
        marginBottom: 5,
    },
    promoSubtitle: {
        color: COLORS.white,
        fontSize: 22,
        fontWeight: 'bold',
        marginBottom: 15,
    },
    promoBtn: {
        backgroundColor: COLORS.white,
        paddingHorizontal: 15,
        paddingVertical: 8,
        borderRadius: 20,
        alignSelf: 'flex-start',
    },
    promoBtnText: {
        color: COLORS.secondary,
        fontWeight: 'bold',
        fontSize: 12,
    },
    promoImage: {
        width: '50%',
        height: '100%',
        resizeMode: 'cover',
        position: 'absolute',
        right: 0,
        opacity: 0.8,
    },
    sectionContainer: {
        marginBottom: 20,
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: COLORS.secondary,
        paddingHorizontal: 20,
        marginBottom: 15,
    },
    categoriesList: {
        paddingHorizontal: 20,
        paddingRight: 10,
    },
    categoryBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.cardBg,
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 20,
        marginRight: 10,
        borderWidth: 1,
        borderColor: 'transparent',
    },
    categoryBtnActive: {
        backgroundColor: COLORS.primary,
    },
    categoryText: {
        marginLeft: 8,
        fontWeight: '600',
        color: COLORS.secondary,
    },
    categoryTextActive: {
        color: COLORS.white,
    },
    card: {
        flexDirection: 'row',
        backgroundColor: COLORS.cardBg,
        marginHorizontal: 20,
        marginBottom: 15,
        borderRadius: 15,
        padding: 12,
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },
    cardImage: {
        width: 100,
        height: 100,
        borderRadius: 12,
    },
    cardContent: {
        flex: 1,
        marginLeft: 15,
        justifyContent: 'space-between',
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
    },
    cardTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: COLORS.secondary,
        flex: 1,
        marginRight: 10,
    },
    ratingContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    ratingText: {
        fontSize: 12,
        fontWeight: 'bold',
        color: COLORS.secondary,
        marginLeft: 4,
    },
    cardDescription: {
        fontSize: 12,
        color: COLORS.textLight,
        marginVertical: 4,
    },
    cardFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 5,
    },
    priceText: {
        fontSize: 18,
        fontWeight: 'bold',
        color: COLORS.primary,
    },
    addButton: {
        backgroundColor: COLORS.secondary,
        padding: 8,
        borderRadius: 12,
    },
    disabledButton: {
        backgroundColor: COLORS.textLight,
    },
    closedBanner: {
        backgroundColor: COLORS.danger || 'red',
        padding: 10,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
    closedText: {
        color: COLORS.white,
        fontWeight: 'bold',
        fontSize: 14,
        marginLeft: 8,
    },
    soldOutOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 12,
    },
    soldOutText: {
        color: COLORS.white,
        fontWeight: 'bold',
        fontSize: 14,
        letterSpacing: 1,
    },
});
