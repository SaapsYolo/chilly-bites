import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, ReactNode, useContext, useEffect, useState } from 'react';

export type UserProfile = {
    _id: string;
    name: string;
    email: string;
    phone: string;
    address: string;
    role: 'customer' | 'admin';
    token?: string;
};

type UserContextType = {
    user: UserProfile | null;
    isLoading: boolean;
    login: (email: string, password: string) => Promise<UserProfile>;
    register: (userData: any) => Promise<UserProfile>;
    logout: () => Promise<void>;
    updateProfile: (data: Partial<UserProfile>) => Promise<void>;
};

const UserContext = createContext<UserContextType | undefined>(undefined);

import { API_URL } from '../config/api';

export function UserProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<UserProfile | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    const AUTH_API = `${API_URL}/auth`;

    useEffect(() => {
        loadStoredUser();
    }, []);

    const loadStoredUser = async () => {
        try {
            const storedUser = await AsyncStorage.getItem('user');
            if (storedUser) {
                const userData = JSON.parse(storedUser);
                setUser(userData);
                // Optionally verify token with /api/auth/profile
            }
        } catch (error) {
            console.error('Failed to load user from storage:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const login = async (email: string, password: string): Promise<UserProfile> => {
        try {
            const response = await fetch(`${AUTH_API}/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password }),
            });
            const data = await response.json();

            if (response.ok) {
                setUser(data);
                await AsyncStorage.setItem('user', JSON.stringify(data));
                return data;
            } else {
                throw new Error(data.message || 'Login failed');
            }
        } catch (error: any) {
            throw error;
        }
    };

    const register = async (userData: any): Promise<UserProfile> => {
        try {
            const response = await fetch(`${AUTH_API}/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(userData),
            });
            const data = await response.json();

            if (response.ok) {
                setUser(data);
                await AsyncStorage.setItem('user', JSON.stringify(data));
                return data;
            } else {
                throw new Error(data.message || 'Registration failed');
            }
        } catch (error: any) {
            throw error;
        }
    };

    const logout = async () => {
        setUser(null);
        await AsyncStorage.removeItem('user');
    };

    const updateProfile = async (data: Partial<UserProfile>) => {
        try {
            if (!user?.token) return;

            const response = await fetch(`${AUTH_API}/profile`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${user.token}`,
                },
                body: JSON.stringify(data),
            });
            const updatedData = await response.json();

            if (response.ok) {
                setUser(updatedData);
                await AsyncStorage.setItem('user', JSON.stringify(updatedData));
            } else {
                throw new Error(updatedData.message || 'Update failed');
            }
        } catch (error: any) {
            throw error;
        }
    };

    return (
        <UserContext.Provider value={{ user, isLoading, login, register, logout, updateProfile }}>
            {children}
        </UserContext.Provider>
    );
}

export function useUser() {
    const context = useContext(UserContext);
    if (context === undefined) {
        throw new Error('useUser must be used within a UserProvider');
    }
    return context;
}
