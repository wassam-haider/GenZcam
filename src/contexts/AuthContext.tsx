import React, { createContext, useState, useEffect, useContext, ReactNode } from 'react';
import { User, onAuthStateChanged } from 'firebase/auth';
import { auth } from '../../firebase.config';
import { checkAuthToken, logoutUser } from '../services/authService';
import { updateLastActive } from '../services/userService';

interface AuthContextType {
    user: User | null;
    loading: boolean;
    isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType>({
    user: null,
    loading: true,
    isAuthenticated: false,
});

export const useAuth = () => useContext(AuthContext);

interface AuthProviderProps {
    children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Safety timeout in case Firebase hangs
        const timeoutId = setTimeout(() => {
            console.warn('AuthContext: Loading timed out, forcing loading false');
            setLoading(false);
        }, 15000);

        // Check for persisted token first (optimistic check)
        const initAuth = async () => {
            const token = await checkAuthToken();
            if (!token) {
                // If no token, we might still be waiting for Firebase to initialize
                // but we can set loading to false earlier if we wanted to show login screen immediately
                // However, onAuthStateChanged is the source of truth
            }
        };

        if (auth) {
            initAuth();

            // Listen for auth state changes
            const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
                clearTimeout(timeoutId); // Clear timeout on successful auth response
                setUser(firebaseUser);

                if (firebaseUser) {
                    // Update last active status when user comes online/opens app
                    try {
                        await updateLastActive(firebaseUser.uid);
                    } catch (error) {
                        console.error('Failed to update last active:', error);
                    }
                }

                setLoading(false);
            });

            return () => {
                clearTimeout(timeoutId);
                unsubscribe();
            };
        } else {
            console.error("AuthContext: Auth instance is undefined!");
            setLoading(false);
            return () => clearTimeout(timeoutId);
        }
    }, []);

    const value = {
        user,
        loading,
        isAuthenticated: !!user,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
