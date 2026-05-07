import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    ScrollView,
    KeyboardAvoidingView,
    Platform,
    ActivityIndicator,
    useColorScheme,
    Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

import { Colors, Radius, Spacing } from '@/constants/theme';
import {
    signUpWithEmail,
    signInWithEmail,
    signInWithGoogle,
} from '@/lib/supabase';

// ── Tab type ──────────────────────────────────────────────────────────────────
type Tab = 'login' | 'signup';

// ── Input Row ─────────────────────────────────────────────────────────────────
function Field({
    icon,
    placeholder,
    value,
    onChangeText,
    secureTextEntry,
    keyboardType,
    C,
}: {
    icon: keyof typeof Ionicons.glyphMap;
    placeholder: string;
    value: string;
    onChangeText: (v: string) => void;
    secureTextEntry?: boolean;
    keyboardType?: 'default' | 'email-address' | 'numeric';
    C: typeof Colors.light;
}) {
    const [secure, setSecure] = useState(secureTextEntry ?? false);

    return (
        <View style={[styles.field, { backgroundColor: C.surface, borderColor: C.border }]}>
            <Ionicons name={icon} size={18} color={C.textMuted} style={styles.fieldIcon} />
            <TextInput
                style={[styles.fieldInput, { color: C.text }]}
                placeholder={placeholder}
                placeholderTextColor={C.textMuted}
                value={value}
                onChangeText={onChangeText}
                secureTextEntry={secureTextEntry ? secure : false}
                autoCorrect={false}
                textContentType={secureTextEntry ? 'password' : 'none'}
                keyboardType={keyboardType ?? 'default'}
                autoCapitalize="none"
            />
            {secureTextEntry && (
                <TouchableOpacity onPress={() => setSecure(p => !p)}>
                    <Ionicons
                        name={secure ? 'eye-off-outline' : 'eye-outline'}
                        size={18}
                        color={C.textMuted}
                    />
                </TouchableOpacity>
            )}
        </View>
    );
}

// ── Screen ────────────────────────────────────────────────────────────────────
export default function AuthScreen() {
    const scheme = useColorScheme();
    const isDark = scheme === 'dark';
    const C = Colors[isDark ? 'dark' : 'light'];
    const insets = useSafeAreaInsets();
    const router = useRouter();

    const [tab, setTab] = useState<Tab>('login');
    const [loading, setLoading] = useState(false);

    // Login fields
    const [loginEmail, setLoginEmail] = useState('');
    const [loginPassword, setLoginPassword] = useState('');

    // Signup fields
    const [fullName, setFullName] = useState('');
    const [signupEmail, setSignupEmail] = useState('');
    const [signupPassword, setSignupPassword] = useState('');
    const [age, setAge] = useState('');
    const [weight, setWeight] = useState('');
    const [allergies, setAllergies] = useState('');

    // ── Handlers ──────────────────────────────────────────────────────────────

    async function handleLogin() {
        if (!loginEmail || !loginPassword) {
            Alert.alert('Missing fields', 'Please enter your email and password.');
            return;
        }
        try {
            setLoading(true);
            await signInWithEmail(loginEmail.trim(), loginPassword);
            router.replace('/(tabs)');
        } catch (e: any) {
            Alert.alert('Login failed', e.message);
        } finally {
            setLoading(false);
        }
    }

    async function handleSignup() {
        if (!fullName || !signupEmail || !signupPassword) {
            Alert.alert('Missing fields', 'Name, email, and password are required.');
            return;
        }
        try {
            setLoading(true);
            await signUpWithEmail({
                email: signupEmail.trim(),
                password: signupPassword,
                fullName: fullName.trim(),
                age: age ? parseInt(age, 10) : null,
                weightKg: weight ? parseFloat(weight) : null,
                allergies: allergies.trim() || null,
            });
            router.replace('/(tabs)');
        } catch (e: any) {
            Alert.alert('Sign up failed', e.message);
        } finally {
            setLoading(false);
        }
    }

    async function handleGoogle() {
        try {
            setLoading(true);
            await signInWithGoogle();
            // OAuth opens a browser; session is picked up via deep link
        } catch (e: any) {
            Alert.alert('Google sign-in failed', e.message);
        } finally {
            setLoading(false);
        }
    }

    // ── Render ────────────────────────────────────────────────────────────────
    return (
        <KeyboardAvoidingView
            style={{ flex: 1, backgroundColor: C.backgroundAlt }}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
        >
            <ScrollView
                contentContainerStyle={[
                    styles.scroll,
                    { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 60, flexGrow: 1 },
                ]}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
                bounces={false}
            >
                {/* ── Logo / Brand ── */}
                <View style={styles.brand}>
                    <View style={[styles.logoCircle, { backgroundColor: C.accentLight }]}>
                        <Ionicons name="medical" size={28} color={C.accent} />
                    </View>
                    <Text style={[styles.appName, { color: C.text }]}>PillSync</Text>
                    <Text style={[styles.tagline, { color: C.textSecondary }]}>
                        Your personal medication companion
                    </Text>
                </View>

                {/* ── Tab toggle ── */}
                <View style={[styles.tabWrap, { backgroundColor: C.surface, borderColor: C.border }]}>
                    {(['login', 'signup'] as Tab[]).map(t => (
                        <TouchableOpacity
                            key={t}
                            style={[
                                styles.tabBtn,
                                tab === t && { backgroundColor: C.accent },
                            ]}
                            onPress={() => setTab(t)}
                            activeOpacity={0.8}
                        >
                            <Text
                                style={[
                                    styles.tabText,
                                    { color: tab === t ? '#fff' : C.textSecondary },
                                ]}
                            >
                                {t === 'login' ? 'Log In' : 'Sign Up'}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>

                {/* ── Form ── */}
                <View style={[styles.card, { backgroundColor: C.surface, borderColor: C.border }]}>
                    {tab === 'login' ? (
                        <>
                            <Field
                                icon="mail-outline"
                                placeholder="Email"
                                value={loginEmail}
                                onChangeText={setLoginEmail}
                                keyboardType="email-address"
                                C={C}
                            />
                            <Field
                                icon="lock-closed-outline"
                                placeholder="Password"
                                value={loginPassword}
                                onChangeText={setLoginPassword}
                                secureTextEntry
                                C={C}
                            />
                            <TouchableOpacity style={styles.forgotWrap}>
                                <Text style={[styles.forgotText, { color: C.accent }]}>
                                    Forgot password?
                                </Text>
                            </TouchableOpacity>
                        </>
                    ) : (
                        <>
                            <Field
                                icon="person-outline"
                                placeholder="Full Name"
                                value={fullName}
                                onChangeText={setFullName}
                                C={C}
                            />
                            <Field
                                icon="mail-outline"
                                placeholder="Email"
                                value={signupEmail}
                                onChangeText={setSignupEmail}
                                keyboardType="email-address"
                                C={C}
                            />
                            <Field
                                icon="lock-closed-outline"
                                placeholder="Password"
                                value={signupPassword}
                                onChangeText={setSignupPassword}
                                secureTextEntry
                                C={C}
                            />
                            <Field
                                icon="calendar-outline"
                                placeholder="Age"
                                value={age}
                                onChangeText={setAge}
                                keyboardType="numeric"
                                C={C}
                            />
                            <Field
                                icon="barbell-outline"
                                placeholder="Weight (kg)"
                                value={weight}
                                onChangeText={setWeight}
                                keyboardType="numeric"
                                C={C}
                            />
                            <Field
                                icon="alert-circle-outline"
                                placeholder="Allergies (optional)"
                                value={allergies}
                                onChangeText={setAllergies}
                                C={C}
                            />
                        </>
                    )}

                    {/* Primary CTA */}
                    <TouchableOpacity
                        style={[styles.primaryBtn, { backgroundColor: C.accent }]}
                        onPress={tab === 'login' ? handleLogin : handleSignup}
                        activeOpacity={0.85}
                        disabled={loading}
                    >
                        {loading ? (
                            <ActivityIndicator color="#fff" />
                        ) : (
                            <Text style={styles.primaryBtnText}>
                                {tab === 'login' ? 'Log In' : 'Create Account'}
                            </Text>
                        )}
                    </TouchableOpacity>

                    {/* Divider */}
                    <View style={styles.divider}>
                        <View style={[styles.dividerLine, { backgroundColor: C.border }]} />
                        <Text style={[styles.dividerText, { color: C.textMuted }]}>or</Text>
                        <View style={[styles.dividerLine, { backgroundColor: C.border }]} />
                    </View>

                    {/* Google */}
                    <TouchableOpacity
                        style={[styles.googleBtn, { borderColor: C.border, backgroundColor: C.backgroundAlt }]}
                        onPress={handleGoogle}
                        activeOpacity={0.85}
                        disabled={loading}
                    >
                        {/* Simple "G" text since we can't import SVG here */}
                        <Text style={styles.googleG}>G</Text>
                        <Text style={[styles.googleBtnText, { color: C.text }]}>
                            Continue with Google
                        </Text>
                    </TouchableOpacity>
                </View>

                {/* ── Footer switch ── */}
                <View style={styles.switchRow}>
                    <Text style={[styles.switchText, { color: C.textSecondary }]}>
                        {tab === 'login' ? "Don't have an account?" : 'Already have an account?'}
                    </Text>
                    <TouchableOpacity onPress={() => setTab(tab === 'login' ? 'signup' : 'login')}>
                        <Text style={[styles.switchLink, { color: C.accent }]}>
                            {tab === 'login' ? ' Sign Up' : ' Log In'}
                        </Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

// ── Styles ────────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
    scroll: {
        paddingHorizontal: Spacing.md,
    },

    // Brand
    brand: {
        alignItems: 'center',
        marginBottom: Spacing.xl,
    },
    logoCircle: {
        width: 64,
        height: 64,
        borderRadius: Radius.full,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: Spacing.sm,
    },
    appName: {
        fontSize: 28,
        fontWeight: '800',
        letterSpacing: -0.5,
    },
    tagline: {
        fontSize: 14,
        marginTop: 4,
    },

    // Tab
    tabWrap: {
        flexDirection: 'row',
        borderRadius: Radius.full,
        borderWidth: 0.5,
        padding: 3,
        marginBottom: Spacing.md,
    },
    tabBtn: {
        flex: 1,
        paddingVertical: 10,
        borderRadius: Radius.full,
        alignItems: 'center',
    },
    tabText: {
        fontSize: 14,
        fontWeight: '600',
    },

    // Card
    card: {
        borderRadius: Radius.xl,
        borderWidth: 0.5,
        padding: Spacing.md,
        gap: 12,
        marginBottom: Spacing.md,
    },

    // Field
    field: {
        flexDirection: 'row',
        alignItems: 'center',
        borderRadius: Radius.lg,
        borderWidth: 0.5,
        paddingHorizontal: 14,
        paddingVertical: 13,
        gap: 10,
    },
    fieldIcon: {
        width: 20,
    },
    fieldInput: {
        flex: 1,
        fontSize: 15,
    },

    // Forgot
    forgotWrap: { alignSelf: 'flex-end', marginTop: -4 },
    forgotText: { fontSize: 13, fontWeight: '500' },

    // Primary button
    primaryBtn: {
        borderRadius: Radius.lg,
        paddingVertical: 15,
        alignItems: 'center',
        marginTop: 4,
    },
    primaryBtnText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '700',
    },

    // Divider
    divider: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    dividerLine: {
        flex: 1,
        height: 0.5,
    },
    dividerText: {
        fontSize: 13,
    },

    // Google button
    googleBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: Radius.lg,
        borderWidth: 0.5,
        paddingVertical: 13,
        gap: 10,
    },
    googleG: {
        fontSize: 18,
        fontWeight: '800',
        color: '#4285F4',
    },
    googleBtnText: {
        fontSize: 15,
        fontWeight: '600',
    },

    // Switch
    switchRow: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginTop: Spacing.sm,
    },
    switchText: { fontSize: 14 },
    switchLink: { fontSize: 14, fontWeight: '600' },
});