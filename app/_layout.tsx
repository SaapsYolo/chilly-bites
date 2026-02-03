import { Stack } from "expo-router";
import React, { useEffect } from "react";
import { CartProvider } from "../context/CartContext";
import { MenuProvider } from "../context/MenuContext";
import { OrderProvider } from "../context/OrderContext";
import { UserProvider } from "../context/UserContext";
import { registerForPushNotificationsAsync } from "../utils/notifications";

export default function RootLayout() {
  useEffect(() => {
    registerForPushNotificationsAsync();
  }, []);

  return (
    <UserProvider>
      <CartProvider>
        <OrderProvider>
          <MenuProvider>
            <Stack>
              <Stack.Screen name="index" options={{ headerShown: false }} />
              <Stack.Screen name="login" options={{ headerShown: false }} />
              <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
              <Stack.Screen
                name="details/[id]"
                options={{
                  presentation: 'modal',
                  sheetAllowedDetents: [0.5, 1],
                  sheetGrabberVisible: true,
                  sheetCornerRadius: 20,
                  headerShown: false,
                }}
              />
              <Stack.Screen name="checkout" options={{ headerShown: false }} />
              <Stack.Screen name="admin" options={{ headerShown: false }} />
            </Stack>
          </MenuProvider>
        </OrderProvider>
      </CartProvider>
    </UserProvider>
  );
}
