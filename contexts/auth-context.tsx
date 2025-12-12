'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import {
    User,
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    signOut,
    onAuthStateChanged,
    sendPasswordResetEmail,
} from 'firebase/auth';
import { doc, getDoc, setDoc, collection, addDoc, Timestamp } from 'firebase/firestore';
import { auth, db, isFirebaseConfigured } from '@/lib/firebase';
import type { UserProfile, Tenant } from '@/types';

// Admin emails for property managers
const ADMIN_EMAILS = [
    'kai@koncepthouse.com',
    'anthony@koncepthouse.com',
];

interface SignupExtraData {
    buildingId: string;
    unitNumber: string;
    businessName?: string;
}

interface AuthContextType {
    user: User | null;
    userProfile: UserProfile | null;
    tenant: Tenant | null;
    loading: boolean;
    error: string | null;
    isDemo: boolean;
    isAdmin: boolean;
    login: (email: string, password: string) => Promise<void>;
    signup: (email: string, password: string, firstName: string, lastName: string, extraData?: SignupExtraData) => Promise<void>;
    logout: () => Promise<void>;
    resetPassword: (email: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Check if email is admin
function checkIsAdmin(email: string | null | undefined): boolean {
    if (!email) return false;
    const lowerEmail = email.toLowerCase();
    return ADMIN_EMAILS.some(adminEmail => lowerEmail === adminEmail.toLowerCase());
}

// Demo user for when Firebase is not configured
const DEMO_USER: User = {
    uid: 'demo-user-123',
    email: 'demo@koncept.com',
    emailVerified: true,
    displayName: 'Demo User',
    isAnonymous: false,
    metadata: {} as any,
    providerData: [],
    refreshToken: '',
    tenantId: null,
    phoneNumber: null,
    photoURL: null,
    providerId: 'demo',
    delete: async () => { },
    getIdToken: async () => '',
    getIdTokenResult: async () => ({} as any),
    reload: async () => { },
    toJSON: () => ({}),
};

const DEMO_TENANT: Tenant = {
    id: 'demo-tenant-123',
    uid: 'demo-user-123',
    email: 'demo@koncept.com',
    firstName: 'Demo',
    lastName: 'User',
    phone: '(555) 123-4567',
    unitId: 'demo-unit-101',
    unitNumber: '101',
    buildingId: 'capitol-view',
    businessName: 'Demo Business',
    leaseStart: new Date('2024-01-01'),
    leaseEnd: new Date('2025-12-31'),
    balance: 2500,
    autoPayEnabled: false,
    createdAt: new Date(),
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
    const [tenant, setTenant] = useState<Tenant | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const isDemo = !isFirebaseConfigured;
    const isAdmin = checkIsAdmin(user?.email);

    // Listen to auth state changes
    useEffect(() => {
        // If Firebase is not configured, run in demo mode
        if (!isFirebaseConfigured || !auth) {
            console.log('🎭 Running in demo mode - Firebase not configured');
            setLoading(false);
            return;
        }

        const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
            setUser(firebaseUser);

            if (firebaseUser && db) {
                try {
                    // Fetch user profile
                    const profileDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
                    if (profileDoc.exists()) {
                        const profile = profileDoc.data() as UserProfile;
                        setUserProfile(profile);

                        // If user is a tenant, fetch tenant data
                        if (profile.tenantId) {
                            const tenantDoc = await getDoc(doc(db, 'tenants', profile.tenantId));
                            if (tenantDoc.exists()) {
                                setTenant({ id: tenantDoc.id, ...tenantDoc.data() } as Tenant);
                            }
                        }
                    }
                } catch (err) {
                    console.error('Error fetching user profile:', err);
                }
            } else {
                setUserProfile(null);
                setTenant(null);
            }

            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    const login = async (email: string, password: string) => {
        setError(null);

        // Demo mode login
        if (!isFirebaseConfigured || !auth) {
            console.log('🎭 Demo login:', email);
            // Check if logging in as admin
            if (checkIsAdmin(email)) {
                setUser({ ...DEMO_USER, email, uid: 'demo-admin-123' });
                setTenant(null);
            } else {
                setUser({ ...DEMO_USER, email });
                setTenant(DEMO_TENANT);
            }
            return;
        }

        try {
            await signInWithEmailAndPassword(auth, email, password);
        } catch (err: any) {
            const errorMessage = getAuthErrorMessage(err.code);
            setError(errorMessage);
            throw new Error(errorMessage);
        }
    };

    const signup = async (
        email: string,
        password: string,
        firstName: string,
        lastName: string,
        extraData?: SignupExtraData
    ) => {
        setError(null);

        // Demo mode signup
        if (!isFirebaseConfigured || !auth || !db) {
            console.log('🎭 Demo signup:', email, extraData);
            setUser({ ...DEMO_USER, email });
            setTenant({
                ...DEMO_TENANT,
                email,
                firstName,
                lastName,
                buildingId: extraData?.buildingId || 'capitol-view',
                unitNumber: extraData?.unitNumber || '101',
                businessName: extraData?.businessName,
            });
            return;
        }

        try {
            const { user: newUser } = await createUserWithEmailAndPassword(auth, email, password);

            // Create tenant document with building and unit info
            const tenantData: Omit<Tenant, 'id'> = {
                uid: newUser.uid,
                email: email,
                firstName,
                lastName,
                phone: '',
                unitId: `${extraData?.buildingId}-${extraData?.unitNumber}`,
                unitNumber: extraData?.unitNumber || '',
                buildingId: extraData?.buildingId || '',
                businessName: extraData?.businessName,
                leaseStart: new Date(),
                leaseEnd: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 year from now
                balance: 0,
                autoPayEnabled: false,
                createdAt: new Date(),
            };

            const tenantRef = await addDoc(collection(db!, 'tenants'), {
                ...tenantData,
                leaseStart: Timestamp.fromDate(tenantData.leaseStart),
                leaseEnd: Timestamp.fromDate(tenantData.leaseEnd),
                createdAt: Timestamp.now(),
            });

            // Create user profile document linked to tenant
            const newUserProfile: UserProfile = {
                uid: newUser.uid,
                email: email,
                role: 'tenant',
                tenantId: tenantRef.id,
                createdAt: new Date(),
            };

            await setDoc(doc(db!, 'users', newUser.uid), {
                ...newUserProfile,
                createdAt: Timestamp.now(),
            });
        } catch (err: any) {
            const errorMessage = getAuthErrorMessage(err.code);
            setError(errorMessage);
            throw new Error(errorMessage);
        }
    };

    const logout = async () => {
        setError(null);

        // Demo mode logout
        if (!isFirebaseConfigured || !auth) {
            setUser(null);
            setTenant(null);
            setUserProfile(null);
            return;
        }

        try {
            await signOut(auth);
        } catch (err: any) {
            setError('Failed to log out. Please try again.');
            throw err;
        }
    };

    const resetPassword = async (email: string) => {
        setError(null);

        // Demo mode password reset
        if (!isFirebaseConfigured || !auth) {
            console.log('🎭 Demo password reset for:', email);
            return;
        }

        try {
            await sendPasswordResetEmail(auth, email);
        } catch (err: any) {
            const errorMessage = getAuthErrorMessage(err.code);
            setError(errorMessage);
            throw new Error(errorMessage);
        }
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                userProfile,
                tenant,
                loading,
                error,
                isDemo,
                isAdmin,
                login,
                signup,
                logout,
                resetPassword,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}

// Helper function to convert Firebase error codes to user-friendly messages
function getAuthErrorMessage(code: string): string {
    switch (code) {
        case 'auth/invalid-email':
            return 'Invalid email address.';
        case 'auth/user-disabled':
            return 'This account has been disabled.';
        case 'auth/user-not-found':
            return 'No account found with this email.';
        case 'auth/wrong-password':
            return 'Incorrect password.';
        case 'auth/email-already-in-use':
            return 'An account with this email already exists.';
        case 'auth/weak-password':
            return 'Password should be at least 6 characters.';
        case 'auth/too-many-requests':
            return 'Too many failed attempts. Please try again later.';
        case 'auth/invalid-credential':
            return 'Invalid email or password.';
        default:
            return 'An error occurred. Please try again.';
    }
}
