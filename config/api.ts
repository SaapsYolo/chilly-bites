import Constants from 'expo-constants';
import { Platform } from 'react-native';

/**
 * API CONFIGURATION
 * 
 * For development:
 * - Physical device: Use your computer's IP address (run 'hostname -I')
 * - Android Emulator: Use '10.0.2.2'
 * - iOS Simulator: Use 'localhost'
 */

const LAN_IP = '146.141.180.95';
const ANDROID_EMULATOR_IP = '10.0.2.2';
const IOS_SIMULATOR_IP = 'localhost';

const getBaseUrl = () => {
    // If we're not in development, use the production URL
    if (!__DEV__) {
        return `http://${LAN_IP}:5000`; // Replace with actual production URL when ready
    }

    // Attempt to get the IP from Expo's hostUri
    // This is the most reliable way as it's set by the Expo CLI
    const hostUri = Constants.expoConfig?.hostUri;

    if (hostUri) {
        // hostUri is usually something like "192.168.x.x:8081"
        const ip = hostUri.split(':')[0];
        return `http://${ip}:5000`;
    }

    // Fallback for Android emulator if hostUri is not available
    if (Platform.OS === 'android' && !Constants.isDevice) {
        return `http://${ANDROID_EMULATOR_IP}:5000`;
    }

    // Final fallback to the hardcoded LAN IP
    return `http://${LAN_IP}:5000`;
};

export const BASE_URL = getBaseUrl();
export const API_URL = `${BASE_URL}/api`;
