import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    FlatList,
    Image,
    Modal,
    Platform,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Switch,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import { useMenu } from '../../context/MenuContext';

const COLORS = {
    primary: '#FF6B00',
    secondary: '#000000',
    background: '#F5F5F5',
    cardBg: '#FFFFFF',
    text: '#1A1A1A',
    textLight: '#757575',
    danger: '#F44336',
    success: '#4CAF50',
    inputBg: '#F9F9F9',
    border: '#E0E0E0',
    white: '#FFFFFF',
};

export default function MealManagementScreen() {
    const { items, categories, toggleItemStock, addMenuItem, deleteMenuItem } = useMenu();
    const [searchQuery, setSearchQuery] = useState('');
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Form State
    const [name, setName] = useState('');
    const [price, setPrice] = useState('');
    const [description, setDescription] = useState('');
    const [prepTime, setPrepTime] = useState('15-20 min');
    const [category, setCategory] = useState('2'); // Default to Burger
    const [image, setImage] = useState<string | null>(null);

    const filteredItems = items.filter(item =>
        item.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const pickImage = async () => {
        let result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.7,
        });

        if (!result.canceled) {
            setImage(result.assets[0].uri);
        }
    };

    const handleAddMeal = async () => {
        if (!name || !price || !description || !image) {
            Alert.alert('Error', 'Please fill in all fields and select an image');
            return;
        }

        setIsSubmitting(true);
        try {
            const formData = new FormData();
            formData.append('name', name);
            formData.append('price', price);
            formData.append('description', description);
            formData.append('category', category);
            formData.append('prepTime', prepTime);

            const uriParts = image.split('.');
            const fileType = uriParts[uriParts.length - 1];

            formData.append('image', {
                uri: Platform.OS === 'ios' ? image.replace('file://', '') : image,
                name: `photo.${fileType}`,
                type: `image/${fileType}`,
            } as any);

            await addMenuItem(formData);

            setIsModalVisible(false);
            resetForm();
            Alert.alert('Success', 'Meal added successfully');
        } catch (error: any) {
            Alert.alert('Error', error.message || 'Failed to add meal');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDelete = (id: string, name: string) => {
        Alert.alert(
            'Delete Meal',
            `Are you sure you want to delete ${name}?`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: () => deleteMenuItem(id)
                }
            ]
        );
    };

    const resetForm = () => {
        setName('');
        setPrice('');
        setDescription('');
        setPrepTime('15-20 min');
        setCategory('2');
        setImage(null);
    };

    const renderItem = ({ item }: { item: any }) => (
        <View style={styles.card}>
            <Image source={{ uri: item.image }} style={styles.image} />
            <View style={styles.cardContent}>
                <Text style={styles.itemName}>{item.name}</Text>
                <Text style={styles.itemPrice}>R{item.price} • {item.prepTime}</Text>
                <View style={[styles.stockBadge, { backgroundColor: item.inStock ? COLORS.success + '20' : COLORS.danger + '20' }]}>
                    <Text style={[styles.stockText, { color: item.inStock ? COLORS.success : COLORS.danger }]}>
                        {item.inStock ? 'In Stock' : 'Out of Stock'}
                    </Text>
                </View>
            </View>
            <View style={styles.actionColumn}>
                <Switch
                    trackColor={{ false: "#767577", true: COLORS.success }}
                    thumbColor={item.inStock ? "#FFFFFF" : "#f4f3f4"}
                    onValueChange={() => toggleItemStock(item.id)}
                    value={item.inStock}
                />
                <TouchableOpacity onPress={() => handleDelete(item.id, item.name)} style={styles.deleteBtn}>
                    <Ionicons name="trash-outline" size={20} color={COLORS.danger} />
                </TouchableOpacity>
            </View>
        </View>
    );

    return (
        <SafeAreaView style={styles.container}>
            <Stack.Screen options={{ headerShown: false }} />
            <StatusBar style="dark" />

            <View style={styles.header}>
                <Text style={styles.headerTitle}>Menu Management</Text>
                <TouchableOpacity
                    style={styles.addBtn}
                    onPress={() => setIsModalVisible(true)}
                >
                    <Ionicons name="add" size={24} color={COLORS.white} />
                    <Text style={styles.addBtnText}>Add Meal</Text>
                </TouchableOpacity>
            </View>

            <View style={styles.searchContainer}>
                <Ionicons name="search" size={20} color={COLORS.textLight} />
                <TextInput
                    style={styles.searchInput}
                    placeholder="Search menu items..."
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                />
            </View>

            <FlatList
                data={filteredItems}
                renderItem={renderItem}
                keyExtractor={item => item.id}
                contentContainerStyle={styles.list}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Text style={styles.emptyText}>No meals found</Text>
                    </View>
                }
            />

            {/* Add Meal Modal */}
            <Modal
                visible={isModalVisible}
                animationType="slide"
                transparent={true}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContainer}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Add New Meal</Text>
                            <TouchableOpacity onPress={() => setIsModalVisible(false)}>
                                <Ionicons name="close" size={24} color={COLORS.text} />
                            </TouchableOpacity>
                        </View>

                        <ScrollView style={styles.formContent}>
                            <TouchableOpacity style={styles.imagePicker} onPress={pickImage}>
                                {image ? (
                                    <Image source={{ uri: image }} style={styles.pickedImage} />
                                ) : (
                                    <View style={styles.imagePlaceholder}>
                                        <Ionicons name="camera-outline" size={40} color={COLORS.textLight} />
                                        <Text style={styles.imagePlaceholderText}>Pick a Photo</Text>
                                    </View>
                                )}
                            </TouchableOpacity>

                            <View style={styles.inputGroup}>
                                <Text style={styles.label}>Meal Name</Text>
                                <TextInput
                                    style={styles.input}
                                    placeholder="e.g. Double Beef Burger"
                                    value={name}
                                    onChangeText={setName}
                                />
                            </View>

                            <View style={styles.row}>
                                <View style={[styles.inputGroup, { flex: 1, marginRight: 10 }]}>
                                    <Text style={styles.label}>Price (R)</Text>
                                    <TextInput
                                        style={styles.input}
                                        placeholder="e.g. 85.00"
                                        value={price}
                                        onChangeText={setPrice}
                                        keyboardType="numeric"
                                    />
                                </View>
                                <View style={[styles.inputGroup, { flex: 1 }]}>
                                    <Text style={styles.label}>Prep Time</Text>
                                    <TextInput
                                        style={styles.input}
                                        placeholder="e.g. 15-20 min"
                                        value={prepTime}
                                        onChangeText={setPrepTime}
                                    />
                                </View>
                            </View>

                            <View style={styles.inputGroup}>
                                <Text style={styles.label}>Description</Text>
                                <TextInput
                                    style={[styles.input, { height: 80, textAlignVertical: 'top' }]}
                                    placeholder="Briefly describe the meal..."
                                    value={description}
                                    onChangeText={setDescription}
                                    multiline
                                />
                            </View>

                            <View style={styles.inputGroup}>
                                <Text style={styles.label}>Category</Text>
                                <View style={styles.categoryPicker}>
                                    {categories.filter(c => c.id !== '1').map(cat => (
                                        <TouchableOpacity
                                            key={cat.id}
                                            style={[styles.categoryOption, category === cat.id && styles.categoryOptionActive]}
                                            onPress={() => setCategory(cat.id)}
                                        >
                                            <Text style={[styles.categoryOptionText, category === cat.id && styles.categoryOptionTextActive]}>
                                                {cat.name}
                                            </Text>
                                        </TouchableOpacity>
                                    ))}
                                </View>
                            </View>
                        </ScrollView>

                        <TouchableOpacity
                            style={[styles.submitBtn, isSubmitting && { opacity: 0.7 }]}
                            onPress={handleAddMeal}
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? (
                                <ActivityIndicator color={COLORS.white} />
                            ) : (
                                <Text style={styles.submitBtnText}>Create Meal</Text>
                            )}
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>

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
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 20,
        backgroundColor: COLORS.cardBg,
        borderBottomWidth: 1,
        borderBottomColor: '#E0E0E0',
    },
    headerTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        color: COLORS.secondary,
    },
    addBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.primary,
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 8,
    },
    addBtnText: {
        color: COLORS.white,
        fontWeight: '600',
        marginLeft: 4,
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.cardBg,
        margin: 20,
        padding: 10,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#E0E0E0',
    },
    searchInput: {
        flex: 1,
        marginLeft: 10,
        fontSize: 16,
    },
    list: {
        padding: 20,
        paddingBottom: 100,
    },
    card: {
        flexDirection: 'row',
        backgroundColor: COLORS.cardBg,
        borderRadius: 12,
        padding: 12,
        marginBottom: 15,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 2,
    },
    image: {
        width: 70,
        height: 70,
        borderRadius: 8,
    },
    cardContent: {
        flex: 1,
        marginLeft: 15,
    },
    itemName: {
        fontSize: 16,
        fontWeight: 'bold',
        color: COLORS.text,
    },
    itemPrice: {
        fontSize: 14,
        color: COLORS.textLight,
        marginTop: 2,
    },
    stockBadge: {
        alignSelf: 'flex-start',
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 4,
        marginTop: 6,
    },
    stockText: {
        fontSize: 10,
        fontWeight: 'bold',
    },
    actionColumn: {
        alignItems: 'center',
        justifyContent: 'space-between',
        height: 70,
    },
    deleteBtn: {
        padding: 5,
    },
    emptyContainer: {
        alignItems: 'center',
        marginTop: 50,
    },
    emptyText: {
        color: COLORS.textLight,
        fontSize: 16,
    },
    // Modal Styles
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'flex-end',
    },
    modalContainer: {
        backgroundColor: COLORS.cardBg,
        borderTopLeftRadius: 25,
        borderTopRightRadius: 25,
        height: '90%',
        padding: 20,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: COLORS.secondary,
    },
    formContent: {
        flex: 1,
    },
    imagePicker: {
        width: '100%',
        height: 180,
        backgroundColor: COLORS.inputBg,
        borderRadius: 15,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderStyle: 'dashed',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 20,
        overflow: 'hidden',
    },
    pickedImage: {
        width: '100%',
        height: '100%',
    },
    imagePlaceholder: {
        alignItems: 'center',
    },
    imagePlaceholderText: {
        marginTop: 8,
        color: COLORS.textLight,
    },
    inputGroup: {
        marginBottom: 15,
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        color: COLORS.text,
        marginBottom: 8,
    },
    input: {
        backgroundColor: COLORS.inputBg,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 10,
        padding: 12,
        fontSize: 16,
    },
    row: {
        flexDirection: 'row',
    },
    categoryPicker: {
        flexDirection: 'row',
        flexWrap: 'wrap',
    },
    categoryOption: {
        paddingHorizontal: 15,
        paddingVertical: 8,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: COLORS.border,
        marginRight: 8,
        marginBottom: 8,
    },
    categoryOptionActive: {
        backgroundColor: COLORS.primary,
        borderColor: COLORS.primary,
    },
    categoryOptionText: {
        color: COLORS.text,
        fontSize: 13,
    },
    categoryOptionTextActive: {
        color: COLORS.white,
        fontWeight: 'bold',
    },
    submitBtn: {
        backgroundColor: COLORS.secondary,
        padding: 18,
        borderRadius: 15,
        alignItems: 'center',
        marginTop: 20,
        marginBottom: 30,
    },
    submitBtnText: {
        color: COLORS.white,
        fontSize: 18,
        fontWeight: 'bold',
    },
});
