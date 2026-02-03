import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import Constants from 'expo-constants';

// Configure how notifications should be handled when the app is in the foreground
Notifications.setNotificationHandler({
    handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: true,
        shouldShowBanner: true,
        shouldShowList: true,
    }),
});

export async function registerForPushNotificationsAsync() {
    let token;

    if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync('orders', {
            name: 'Order Notifications',
            importance: Notifications.AndroidImportance.MAX,
            vibrationPattern: [0, 250, 250, 250],
            lightColor: '#FF6B00',
        });
    }

    if (Device.isDevice) {
        const { status: existingStatus } = await Notifications.getPermissionsAsync();
        let finalStatus = existingStatus;
        if (existingStatus !== 'granted') {
            const { status } = await Notifications.requestPermissionsAsync();
            finalStatus = status;
        }
        if (finalStatus !== 'granted') {
            console.warn('Failed to get notifications permissions!');
            return;
        }

        try {
            const projectId = Constants.expoConfig?.extra?.eas?.projectId || Constants.easConfig?.projectId;
            if (!projectId) {
                console.log('No projectId found for push notifications. Using local notifications only.');
            } else {
                token = (await Notifications.getExpoPushTokenAsync({ projectId })).data;
                console.log('Push Token:', token);
            }
        } catch (e) {
            console.log('Failed to fetch push token. This is normal if EAS is not configured. Falling back to local alerts.');
        }
    } else {
        console.log('Must use physical device for remote push notifications. Local alerts will still work on emulator.');
    }

    return token;
}

export async function sendLocalNotification(title: string, body: string, data?: any, identifier?: string) {
    await Notifications.scheduleNotificationAsync({
        identifier: identifier,
        content: {
            title,
            body,
            data: data || {},
            sound: true,
            priority: Notifications.AndroidNotificationPriority.HIGH,
        },
        trigger: null, // trigger immediately
    });
}
