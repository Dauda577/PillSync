import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL!;
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: {
        storage: AsyncStorage,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
    },
});

// ── Types ─────────────────────────────────────────────────────────────────────
export type UserProfile = {
    id: string;
    full_name: string;
    email: string;
    age: number | null;
    weight_kg: number | null;
    allergies: string | null;
    avatar_url: string | null;
    created_at: string;
};

// ── Auth helpers ──────────────────────────────────────────────────────────────

/** Sign up with email + password, then insert a profile row */
export async function signUpWithEmail({
    email,
    password,
    fullName,
    age,
    weightKg,
    allergies,
}: {
    email: string;
    password: string;
    fullName: string;
    age: number | null;
    weightKg: number | null;
    allergies: string | null;
}) {
    const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
            data: {
                full_name: fullName,
                age: age,
                weight_kg: weightKg,
                allergies: allergies,
            },
        },
    });
    if (error) throw error;
    return data;
}

/** Sign in with email + password */
export async function signInWithEmail(email: string, password: string) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return data;
}

/** Sign in / sign up with Google OAuth */
export async function signInWithGoogle() {
    const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
            redirectTo: 'pillsync://auth/callback', 
        },
    });
    if (error) throw error;
    return data;
}

/** Fetch the current user's profile */
export async function fetchProfile(userId: string): Promise<UserProfile> {
    const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();
    if (error) throw error;
    return data as UserProfile;
}

/** Update profile fields */
export async function updateProfile(
    userId: string,
    updates: Partial<Omit<UserProfile, 'id' | 'created_at'>>
) {
    const { error } = await supabase
        .from('profiles')
        .update(updates)
        .eq('id', userId);
    if (error) throw error;
}

/** Sign out */
export async function signOut() {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
}