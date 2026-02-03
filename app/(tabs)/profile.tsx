import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Dimensions,
    Image,
    Modal,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import MapView, { Marker, Region } from 'react-native-maps';
import { useUser } from '../../context/UserContext';

const COLORS = {
    primary: '#FF6B00',
    secondary: '#000000',
    background: '#FFFFFF',
    text: '#1A1A1A',
    textLight: '#757575',
    cardBg: '#F9F9F9',
    white: '#FFFFFF',
    inputBorder: '#E0E0E0',
};

const { width, height } = Dimensions.get('window');

export default function ProfileScreen() {
    const router = useRouter();
    const { user, updateProfile, logout } = useUser();

    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState({
        name: user?.name || '',
        email: user?.email || '',
        phone: user?.phone || '',
        address: user?.address || '',
        city: '',
        zip: '',
        cardNumber: '',
        cardExpiry: '',
        cardCVC: ''
    });

    useEffect(() => {
        if (user) {
            setFormData(prev => ({
                ...prev,
                name: user.name,
                email: user.email,
                phone: user.phone || '',
                address: user.address || ''
            }));
        }
    }, [user]);

    // Map & Location State
    const [isMapVisible, setIsMapVisible] = useState(false);
    const [isLoadingLocation, setIsLoadingLocation] = useState(false);
    const [region, setRegion] = useState<Region>({
        latitude: -26.2041, // Johannesburg default
        longitude: 28.0473,
        latitudeDelta: 0.0922,
        longitudeDelta: 0.0421,
    });
    const [markerCoord, setMarkerCoord] = useState<{ latitude: number, longitude: number } | null>(null);

    const handleSave = async () => {
        try {
            await updateProfile(formData);
            setIsEditing(false);
            Alert.alert('Success', 'Profile updated successfully!');
        } catch (error: any) {
            Alert.alert('Error', error.message || 'Update failed');
        }
    };

    const handleCancel = () => {
        if (user) {
            setFormData(prev => ({
                ...prev,
                name: user.name,
                email: user.email,
                phone: user.phone || '',
                address: user.address || ''
            }));
        }
        setIsEditing(false);
    };

    const getCurrentLocation = async () => {
        setIsLoadingLocation(true);
        try {
            let { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== 'granted') {
                Alert.alert('Permission to access location was denied');
                setIsLoadingLocation(false);
                return;
            }

            let location = await Location.getCurrentPositionAsync({});
            const { latitude, longitude } = location.coords;

            let addressResponse = await Location.reverseGeocodeAsync({ latitude, longitude });

            if (addressResponse.length > 0) {
                const addr = addressResponse[0];
                const street = `${addr.streetNumber || ''} ${addr.street || ''}`.trim();
                const city = addr.city || addr.subregion || '';
                const zip = addr.postalCode || '';

                setFormData(prev => ({
                    ...prev,
                    address: street || prev.address,
                    city: city || prev.city,
                    zip: zip || prev.zip
                }));
                Alert.alert('Location Found', `Updated address to: ${street}, ${city}`);
            }
        } catch (error) {
            Alert.alert('Error', 'Could not fetch location');
        } finally {
            setIsLoadingLocation(false);
        }
    };

    const openMap = async () => {
        setIsMapVisible(true);
        try {
            let { status } = await Location.requestForegroundPermissionsAsync();
            if (status === 'granted') {
                let location = await Location.getCurrentPositionAsync({});
                setRegion({
                    latitude: location.coords.latitude,
                    longitude: location.coords.longitude,
                    latitudeDelta: 0.01,
                    longitudeDelta: 0.01,
                });
                setMarkerCoord({
                    latitude: location.coords.latitude,
                    longitude: location.coords.longitude
                });
            }
        } catch (e) {
            // ignore
        }
    };

    const handleMapPress = (e: any) => {
        setMarkerCoord(e.nativeEvent.coordinate);
    };

    const confirmMapSelection = async () => {
        if (markerCoord) {
            try {
                let addressResponse = await Location.reverseGeocodeAsync(markerCoord);
                if (addressResponse.length > 0) {
                    const addr = addressResponse[0];
                    const street = `${addr.streetNumber || ''} ${addr.street || ''}`.trim();
                    const city = addr.city || addr.subregion || '';
                    const zip = addr.postalCode || '';

                    setFormData(prev => ({
                        ...prev,
                        address: street || `Pin at ${markerCoord.latitude.toFixed(4)}, ${markerCoord.longitude.toFixed(4)}`,
                        city: city || prev.city,
                        zip: zip || prev.zip
                    }));
                }
            } catch (e) {
                setFormData(prev => ({
                    ...prev,
                    address: `Pin at ${markerCoord.latitude.toFixed(4)}, ${markerCoord.longitude.toFixed(4)}`
                }));
            }
        }
        setIsMapVisible(false);
    };

    if (!user) {
        return (
            <SafeAreaView style={[styles.container, { justifyContent: 'center', alignItems: 'center', padding: 20 }]}>
                <Ionicons name="person-circle-outline" size={80} color={COLORS.textLight} />
                <Text style={styles.headerTitle}>Guest User</Text>
                <Text style={{ textAlign: 'center', color: COLORS.textLight, marginTop: 10, marginBottom: 20 }}>
                    Log in to track your orders and save your delivery details.
                </Text>
                <TouchableOpacity style={styles.payBtn} onPress={() => router.push('/login')}>
                    <Text style={styles.payBtnText}>Sign In / Register</Text>
                </TouchableOpacity>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar style="dark" />
            <View style={styles.header}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    {isEditing && (
                        <TouchableOpacity onPress={handleCancel} style={{ marginRight: 15 }}>
                            <Text style={[styles.editBtnText, { color: COLORS.textLight, fontWeight: 'normal' }]}>Cancel</Text>
                        </TouchableOpacity>
                    )}
                    <Text style={styles.headerTitle}>My Profile</Text>
                </View>
                <TouchableOpacity onPress={() => isEditing ? handleSave() : setIsEditing(true)}>
                    <Text style={styles.editBtnText}>{isEditing ? 'Save' : 'Edit'}</Text>
                </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={styles.content}>
                <View style={styles.profileHeader}>
                    <View style={styles.imageWrapper}>
                        <Image
                            source={{ uri: 'https://images.unsplash.com/photo-1633332755192-727a05c4013d?ixlib=rb-1.2.1&auto=format&fit=crop&w=200&q=60' }}
                            style={styles.profileImage}
                        />
                        <TouchableOpacity style={styles.cameraBtn}>
                            <Ionicons name="camera" size={16} color={COLORS.white} />
                        </TouchableOpacity>
                    </View>
                    <Text style={styles.profileName}>{user.name}</Text>
                    <Text style={styles.profileEmail}>{user.email}</Text>
                </View>

                <Text style={styles.sectionTitle}>Personal Information</Text>

                <View style={styles.inputGroup}>
                    <Text style={styles.label}>Full Name</Text>
                    <TextInput
                        style={[styles.input, !isEditing && styles.disabledInput]}
                        value={formData.name}
                        onChangeText={(text) => setFormData({ ...formData, name: text })}
                        editable={isEditing}
                    />
                </View>
                <View style={styles.inputGroup}>
                    <Text style={styles.label}>Email</Text>
                    <TextInput
                        style={[styles.input, !isEditing && styles.disabledInput]}
                        value={formData.email}
                        editable={false} // Email typically not editable
                    />
                </View>
                <View style={styles.inputGroup}>
                    <Text style={styles.label}>Phone</Text>
                    <TextInput
                        style={[styles.input, !isEditing && styles.disabledInput]}
                        value={formData.phone}
                        onChangeText={(text) => setFormData({ ...formData, phone: text })}
                        editable={isEditing}
                        keyboardType="phone-pad"
                        placeholder="+27 12 345 6789"
                    />
                </View>

                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 }}>
                    <Text style={[styles.sectionTitle, { marginTop: 0, marginBottom: 0 }]}>Delivery Address</Text>
                    {isEditing && (
                        <View style={{ flexDirection: 'row' }}>
                            <TouchableOpacity onPress={getCurrentLocation} style={styles.iconBtn}>
                                {isLoadingLocation ? <ActivityIndicator size="small" color={COLORS.primary} /> : <Ionicons name="location" size={20} color={COLORS.primary} />}
                            </TouchableOpacity>
                            <TouchableOpacity onPress={openMap} style={[styles.iconBtn, { marginLeft: 10 }]}>
                                <Ionicons name="map" size={20} color={COLORS.primary} />
                            </TouchableOpacity>
                        </View>
                    )}
                </View>
                <View style={{ marginBottom: 15 }} />

                <View style={styles.inputGroup}>
                    <Text style={styles.label}>Street Address</Text>
                    <TextInput
                        style={[styles.input, !isEditing && styles.disabledInput]}
                        value={formData.address}
                        onChangeText={(text) => setFormData({ ...formData, address: text })}
                        editable={isEditing}
                        placeholder="123 Main St"
                    />
                </View>

                <TouchableOpacity
                    style={styles.logoutBtn}
                    onPress={async () => {
                        await logout();
                        router.replace('/login');
                    }}
                >
                    <Text style={styles.logoutText}>Log Out</Text>
                </TouchableOpacity>

                {user.role === 'admin' && (
                    <TouchableOpacity
                        style={[styles.logoutBtn, { marginTop: 20, backgroundColor: '#E0E0E0' }]}
                        onPress={() => router.push('/admin' as any)}
                    >
                        <Text style={[styles.logoutText, { color: '#333' }]}>Admin Dashboard</Text>
                    </TouchableOpacity>
                )}
            </ScrollView>

            <Modal visible={isMapVisible} animationType="slide">
                <View style={styles.mapContainer}>
                    <MapView
                        style={styles.map}
                        region={region}
                        onRegionChangeComplete={setRegion}
                        onPress={handleMapPress}
                    >
                        {markerCoord && (
                            <Marker coordinate={markerCoord} title="Selected Location" />
                        )}
                    </MapView>
                    <View style={styles.mapFooter}>
                        <Text style={styles.mapInstruction}>Tap on map to select location</Text>
                        <View style={styles.mapButtons}>
                            <TouchableOpacity
                                style={[styles.mapBtn, styles.mapCancelBtn]}
                                onPress={() => setIsMapVisible(false)}
                            >
                                <Text style={styles.mapBtnTextCancel}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.mapBtn, styles.mapConfirmBtn]}
                                onPress={confirmMapSelection}
                            >
                                <Text style={styles.mapBtnTextConfirm}>Confirm Location</Text>
                            </TouchableOpacity>
                        </View>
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
    editBtnText: {
        color: COLORS.primary,
        fontSize: 16,
        fontWeight: 'bold',
    },
    content: {
        padding: 20,
        paddingBottom: 50,
    },
    profileHeader: {
        alignItems: 'center',
        marginBottom: 30,
    },
    imageWrapper: {
        position: 'relative',
        marginBottom: 15,
    },
    profileImage: {
        width: 100,
        height: 100,
        borderRadius: 50,
    },
    cameraBtn: {
        position: 'absolute',
        bottom: 0,
        right: 0,
        backgroundColor: COLORS.primary,
        padding: 8,
        borderRadius: 15,
        borderWidth: 2,
        borderColor: COLORS.white,
    },
    profileName: {
        fontSize: 22,
        fontWeight: 'bold',
        color: COLORS.secondary,
    },
    profileEmail: {
        fontSize: 14,
        color: COLORS.textLight,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: COLORS.secondary,
        marginBottom: 15,
        marginTop: 10,
    },
    inputGroup: {
        marginBottom: 15,
    },
    label: {
        fontSize: 12,
        color: COLORS.textLight,
        marginBottom: 5,
    },
    input: {
        backgroundColor: COLORS.cardBg,
        borderRadius: 10,
        padding: 12,
        borderWidth: 1,
        borderColor: COLORS.inputBorder,
        fontSize: 16,
        color: COLORS.text,
    },
    disabledInput: {
        backgroundColor: '#F0F0F0',
        borderColor: 'transparent',
        color: '#555',
    },
    row: {
        flexDirection: 'row',
    },
    logoutBtn: {
        marginTop: 30,
        backgroundColor: '#FEE',
        padding: 15,
        borderRadius: 10,
        alignItems: 'center',
    },
    logoutText: {
        color: '#D32F2F',
        fontWeight: 'bold',
        fontSize: 16,
    },
    iconBtn: {
        padding: 5,
        borderRadius: 5,
        backgroundColor: COLORS.cardBg,
        borderWidth: 1,
        borderColor: COLORS.inputBorder
    },
    mapContainer: {
        flex: 1,
        backgroundColor: COLORS.white,
    },
    map: {
        width: width,
        height: height - 150,
    },
    mapFooter: {
        height: 150,
        padding: 20,
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        marginTop: -20,
        backgroundColor: COLORS.white,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.1,
        shadowRadius: 5,
        elevation: 5,
    },
    mapInstruction: {
        textAlign: 'center',
        marginBottom: 20,
        color: COLORS.textLight,
    },
    mapButtons: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    mapBtn: {
        flex: 1,
        padding: 15,
        borderRadius: 10,
        alignItems: 'center',
        marginHorizontal: 5,
    },
    mapCancelBtn: {
        backgroundColor: '#F0F0F0',
    },
    mapConfirmBtn: {
        backgroundColor: COLORS.primary,
    },
    mapBtnTextCancel: {
        color: COLORS.textLight,
        fontWeight: 'bold',
    },
    mapBtnTextConfirm: {
        color: COLORS.white,
        fontWeight: 'bold',
    },
    payBtn: {
        backgroundColor: COLORS.secondary,
        paddingHorizontal: 30,
        paddingVertical: 15,
        borderRadius: 12,
    },
    payBtnText: {
        color: COLORS.white,
        fontSize: 16,
        fontWeight: 'bold',
    },
});
