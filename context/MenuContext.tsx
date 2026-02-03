import React, { createContext, ReactNode, useContext, useState } from 'react';
import { useUser } from './UserContext';

export type MenuItem = {
    id: string;
    categoryId: string;
    name: string;
    rating: string;
    price: string;
    description: string;
    prepTime: string;
    image: string;
    inStock: boolean;
};

export type Category = {
    id: string;
    name: string;
    icon: string;
};

// Initial Data
const INITIAL_CATEGORIES: Category[] = [
    { id: '1', name: 'All', icon: 'grid' },
    { id: '2', name: 'Burger', icon: 'fast-food' },
    { id: '3', name: 'Pizza', icon: 'pizza' },
    { id: '4', name: 'Asian', icon: 'restaurant' },
    { id: '5', name: 'Dessert', icon: 'ice-cream' },
];

type MenuContextType = {
    items: MenuItem[];
    categories: Category[];
    toggleItemStock: (id: string) => Promise<void>;
    addMenuItem: (formData: FormData) => Promise<void>;
    deleteMenuItem: (id: string) => Promise<void>;
    refreshMenu: () => Promise<void>;
};

const MenuContext = createContext<MenuContextType | undefined>(undefined);

import { API_URL } from '../config/api';

export function MenuProvider({ children }: { children: ReactNode }) {
    const [items, setItems] = useState<MenuItem[]>([]);
    const [categories] = useState<Category[]>(INITIAL_CATEGORIES);
    const [isLoading, setIsLoading] = useState(false);
    const { user } = useUser();

    const MENU_API = `${API_URL}/menu`;

    React.useEffect(() => {
        fetchItems();
    }, []);

    const fetchItems = async () => {
        if (isLoading) return;
        try {
            setIsLoading(true);
            const response = await fetch(MENU_API);
            const data = await response.json();
            const mappedData = data.map((item: any) => ({
                id: item._id,
                name: item.name,
                price: item.price.toString(),
                description: item.description,
                categoryId: item.category, // Map backend 'category' to 'categoryId'
                rating: item.rating,
                prepTime: item.prepTime || '15-20 min',
                image: item.imageUrl,
                inStock: item.inStock !== false // Default to true if missing or non-false
            }));
            setItems(mappedData);
        } catch (error) {
            console.error('Failed to fetch menu items:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const toggleItemStock = async (id: string) => {
        try {
            const response = await fetch(`${MENU_API}/${id}/stock`, {
                method: 'PATCH',
                headers: {
                    'Authorization': `Bearer ${user?.token}`
                }
            });
            if (response.ok) {
                setItems(prev => prev.map(item =>
                    item.id === id ? { ...item, inStock: !item.inStock } : item
                ));
            }
        } catch (error) {
            console.error('Failed to update stock:', error);
        }
    };

    const addMenuItem = async (formData: FormData) => {
        try {
            const response = await fetch(MENU_API, {
                method: 'POST',
                headers: {
                    // Content-Type is set automatically for FormData
                    'Authorization': `Bearer ${user?.token}`
                },
                body: formData,
            });

            if (response.ok) {
                await fetchItems();
            } else {
                const error = await response.json();
                throw new Error(error.message || 'Failed to add item');
            }
        } catch (error) {
            console.error('Add menu item error:', error);
            throw error;
        }
    };

    const deleteMenuItem = async (id: string) => {
        try {
            const response = await fetch(`${MENU_API}/${id}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${user?.token}`
                }
            });

            if (response.ok) {
                setItems(prev => prev.filter(item => item.id !== id));
            } else {
                const error = await response.json();
                throw new Error(error.message || 'Failed to delete item');
            }
        } catch (error) {
            console.error('Delete menu item error:', error);
            throw error;
        }
    };

    return (
        <MenuContext.Provider value={{ items, categories, toggleItemStock, addMenuItem, deleteMenuItem, refreshMenu: fetchItems }}>
            {children}
        </MenuContext.Provider>
    );
}

export function useMenu() {
    const context = useContext(MenuContext);
    if (context === undefined) {
        throw new Error('useMenu must be used within a MenuProvider');
    }
    return context;
}
