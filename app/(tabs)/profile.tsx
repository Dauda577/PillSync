import React, { useEffect, useState, useCallback } from 'react';
import {
    StyleSheet,
    ScrollView,
    View,
    Text,
    TouchableOpacity,
    useColorScheme,
    Switch,
    ActivityIndicator,
    Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

import { Colors, Radius, Spacing } from '@/constants/theme';
import { supabase, fetchProfile, signOut, type UserProfile } from '@/lib/supabase';

// ── Types ─────────────────────────────────────────────────────────────────────
type IoniconName = keyof typeof Ionicons.glyphMap;

// ── Helpers ───────────────────────────────────────────────────────────────────
function getInitials(name: string): string {
    return name
        .split(' ')
        .map(w => w[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);
}

// ── Section Row ───────────────────────────────────────────────────────────────
function SettingRow({
    icon,
    label,
    sublabel,
    iconBg,
    iconColor,
    onPress,
    showChevron = true,
    right,
    C,
    isLast = false,
}: {
    icon: IoniconName;
    label: string;
    sublabel?: string;
    iconBg: string;
    iconColor: string;
    onPress?: () => void;
    showChevron?: boolean;
    right?: React.ReactNode;
    C: typeof Colors.light;
    isLast?: boolean;
}) {
    return (
        <TouchableOpacity
            onPress={onPress}
            activeOpacity={0.7}
            style={[
                styles.row,
                { borderBottomColor: C.borderLight },
                isLast && styles.rowLast,
            ]}
        >
            <View style={[styles.rowIcon, { backgroundColor: iconBg }]}>
                <Ionicons name={icon} size={17} color={iconColor} />
            </View>
            <View style={styles.rowText}>
                <Text style={[styles.rowLabel, { color: C.text }]}>{label}</Text>
                {sublabel && (
                    <Text style={[styles.rowSublabel, { color: C.textMuted }]}>{sublabel}</Text>
                )}
            </View>
            {right ?? (showChevron && (
                <Ionicons name="chevron-forward" size={16} color={C.textMuted} />
            ))}
        </TouchableOpacity>
    );
}

// ── Section Card ──────────────────────────────────────────────────────────────
function SectionCard({
    title,
    children,
    C,
}: {
    title: string;
    children: React.ReactNode;
    C: typeof Colors.light;
}) {
    return (
        <View style={styles.sectionWrap}>
            <Text style={[styles.sectionTitle, { color: C.textSecondary }]}>{title}</Text>
            <View style={[styles.sectionCard, { backgroundColor: C.surface, borderColor: C.border }]}>
                {children}
            </View>
        </View>
    );
}

// ── Screen ────────────────────────────────────────────────────────────────────
export default function ProfileScreen() {
    const scheme = useColorScheme();
    const isDark = scheme === 'dark';
    const C = Colors[isDark ? 'dark' : 'light'];
    const insets = useSafeAreaInsets();
    const router = useRouter();

    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [loading, setLoading] = useState(true);

    // Notification prefs (local state — wire to DB if you want persistence)
    const [pushEnabled, setPushEnabled] = useState(true);
    const [soundEnabled, setSoundEnabled] = useState(true);

    // ── Load profile ──────────────────────────────────────────────────────────
    const loadProfile = useCallback(async () => {
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) {
                router.replace('/auth'); // not logged in → back to auth
                return;
            }
            const data = await fetchProfile(user.id);
            setProfile(data);
        } catch (e: any) {
            Alert.alert('Error', e.message);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadProfile();
    }, [loadProfile]);

    // ── Sign out ──────────────────────────────────────────────────────────────
    async function handleSignOut() {
        Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Sign Out',
                style: 'destructive',
                onPress: async () => {
                    await signOut();
                    router.replace('/auth');
                },
            },
        ]);
    }

    // ── Loading state ─────────────────────────────────────────────────────────
    if (loading) {
        return (
            <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: C.backgroundAlt }}>
                <ActivityIndicator color={C.accent} size="large" />
            </View>
        );
    }

    const initials = profile?.full_name ? getInitials(profile.full_name) : '??';
    const displayName = profile?.full_name ?? 'Unknown';
    const displayEmail = profile?.email ?? '';
    const ageText = profile?.age ? `${profile.age} years` : 'Not set';
    const weightText = profile?.weight_kg ? `${profile.weight_kg} kg` : 'Not set';
    const allergiesText = profile?.allergies || 'None recorded';

    return (
        <View style={[{ flex: 1, backgroundColor: C.backgroundAlt }, { paddingTop: insets.top }]}>
            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingHorizontal: Spacing.md, paddingBottom: 40 }}
            >
                {/* ── Header ── */}
                <View style={styles.header}>
                    <Text style={[styles.headerTitle, { color: C.text }]}>Profile</Text>
                    <TouchableOpacity
                        style={[styles.editBtn, { backgroundColor: C.accentLight }]}
                        onPress={() => router.push('/edit-profile')} // create this screen if needed
                    >
                        <Ionicons name="pencil-outline" size={15} color={C.accent} />
                        <Text style={[styles.editBtnText, { color: C.accent }]}>Edit</Text>
                    </TouchableOpacity>
                </View>

                {/* ── Avatar + Name ── */}
                <View style={[styles.avatarCard, { backgroundColor: C.surface, borderColor: C.border }]}>
                    <View style={[styles.avatarCircle, { backgroundColor: C.accentLight }]}>
                        <Text style={[styles.avatarInitials, { color: C.accent }]}>{initials}</Text>
                    </View>
                    <Text style={[styles.userName, { color: C.text }]}>{displayName}</Text>
                    <Text style={[styles.userEmail, { color: C.textSecondary }]}>{displayEmail}</Text>

                    {/* Stats strip — wire medication count / streak from your own tables */}
                    <View style={[styles.statStrip, { borderTopColor: C.borderLight }]}>
                        {[
                            { label: 'Medications', value: '3' },
                            { label: 'Streak', value: '7d' },
                            { label: 'Taken', value: '94%' },
                        ].map((item, i, arr) => (
                            <View
                                key={item.label}
                                style={[
                                    styles.statItem,
                                    i < arr.length - 1 && {
                                        borderRightWidth: 0.5,
                                        borderRightColor: C.borderLight,
                                    },
                                ]}
                            >
                                <Text style={[styles.statValue, { color: C.accent }]}>{item.value}</Text>
                                <Text style={[styles.statLabel, { color: C.textMuted }]}>{item.label}</Text>
                            </View>
                        ))}
                    </View>
                </View>

                {/* ── Health Info ── */}
                <SectionCard title="HEALTH INFO" C={C}>
                    <SettingRow
                        icon="person-outline"
                        label="Age"
                        sublabel={ageText}
                        iconBg={isDark ? '#1A2E1F' : '#F0FDF4'}
                        iconColor={C.accent}
                        onPress={() => { }}
                        C={C}
                    />
                    <SettingRow
                        icon="barbell-outline"
                        label="Weight"
                        sublabel={weightText}
                        iconBg={isDark ? '#101A2E' : '#EFF6FF'}
                        iconColor="#3B82F6"
                        onPress={() => { }}
                        C={C}
                    />
                    <SettingRow
                        icon="alert-circle-outline"
                        label="Allergies"
                        sublabel={allergiesText}
                        iconBg={isDark ? '#2A2010' : '#FFFBEB'}
                        iconColor="#F59E0B"
                        onPress={() => { }}
                        C={C}
                        isLast
                    />
                </SectionCard>

                {/* ── Reminders ── */}
                <SectionCard title="REMINDERS" C={C}>
                    <SettingRow
                        icon="notifications-outline"
                        label="Push Notifications"
                        iconBg={isDark ? '#1A2E1F' : '#F0FDF4'}
                        iconColor={C.accent}
                        showChevron={false}
                        right={
                            <Switch
                                value={pushEnabled}
                                onValueChange={setPushEnabled}
                                trackColor={{ false: C.border, true: C.accentMid }}
                                thumbColor={C.accent}
                            />
                        }
                        C={C}
                    />
                    <SettingRow
                        icon="volume-high-outline"
                        label="Sound Alerts"
                        iconBg={isDark ? '#101A2E' : '#EFF6FF'}
                        iconColor="#3B82F6"
                        showChevron={false}
                        right={
                            <Switch
                                value={soundEnabled}
                                onValueChange={setSoundEnabled}
                                trackColor={{ false: C.border, true: '#BFDBFE' }}
                                thumbColor="#3B82F6"
                            />
                        }
                        C={C}
                    />
                    <SettingRow
                        icon="moon-outline"
                        label="Do Not Disturb"
                        sublabel="11:00 PM – 7:00 AM"
                        iconBg={isDark ? '#2A2010' : '#FFFBEB'}
                        iconColor="#F59E0B"
                        onPress={() => { }}
                        C={C}
                        isLast
                    />
                </SectionCard>

                {/* ── Account ── */}
                <SectionCard title="ACCOUNT" C={C}>
                    <SettingRow
                        icon="shield-checkmark-outline"
                        label="Privacy & Security"
                        iconBg={isDark ? '#1A2E1F' : '#F0FDF4'}
                        iconColor={C.accent}
                        onPress={() => { }}
                        C={C}
                    />
                    <SettingRow
                        icon="download-outline"
                        label="Export Health Data"
                        iconBg={isDark ? '#101A2E' : '#EFF6FF'}
                        iconColor="#3B82F6"
                        onPress={() => { }}
                        C={C}
                    />
                    <SettingRow
                        icon="help-circle-outline"
                        label="Help & Support"
                        iconBg={isDark ? '#2A2010' : '#FFFBEB'}
                        iconColor="#F59E0B"
                        onPress={() => { }}
                        C={C}
                        isLast
                    />
                </SectionCard>

                {/* ── Sign Out ── */}
                <TouchableOpacity
                    style={[styles.signOutBtn, { backgroundColor: isDark ? '#2E1010' : '#FEF2F2', borderColor: '#FCA5A5' }]}
                    activeOpacity={0.8}
                    onPress={handleSignOut}
                >
                    <Ionicons name="log-out-outline" size={18} color="#EF4444" />
                    <Text style={styles.signOutText}>Sign Out</Text>
                </TouchableOpacity>

                <Text style={[styles.version, { color: C.textMuted }]}>PillSync v1.0.0</Text>
            </ScrollView>
        </View>
    );
}

// ── Styles (unchanged from original) ─────────────────────────────────────────
const styles = StyleSheet.create({
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginTop: Spacing.md,
        marginBottom: Spacing.lg,
    },
    headerTitle: { fontSize: 24, fontWeight: '700' },
    editBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: Radius.full,
    },
    editBtnText: { fontSize: 13, fontWeight: '600' },
    avatarCard: {
        borderRadius: Radius.xl,
        borderWidth: 0.5,
        alignItems: 'center',
        paddingTop: Spacing.xl,
        marginBottom: Spacing.lg,
        overflow: 'hidden',
    },
    avatarCircle: {
        width: 80,
        height: 80,
        borderRadius: Radius.full,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: Spacing.sm,
    },
    avatarInitials: { fontSize: 28, fontWeight: '700' },
    userName: { fontSize: 20, fontWeight: '700', marginBottom: 2 },
    userEmail: { fontSize: 13, marginBottom: Spacing.lg },
    statStrip: { flexDirection: 'row', width: '100%', borderTopWidth: 0.5 },
    statItem: { flex: 1, alignItems: 'center', paddingVertical: Spacing.md, gap: 2 },
    statValue: { fontSize: 18, fontWeight: '700' },
    statLabel: { fontSize: 11, fontWeight: '500' },
    sectionWrap: { marginBottom: Spacing.md },
    sectionTitle: {
        fontSize: 11,
        fontWeight: '600',
        letterSpacing: 0.8,
        marginBottom: Spacing.xs,
        marginLeft: 4,
    },
    sectionCard: { borderRadius: Radius.lg, borderWidth: 0.5, overflow: 'hidden' },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 14,
        paddingHorizontal: Spacing.md,
        borderBottomWidth: 0.5,
        gap: 12,
    },
    rowLast: { borderBottomWidth: 0 },
    rowIcon: {
        width: 36,
        height: 36,
        borderRadius: Radius.md,
        alignItems: 'center',
        justifyContent: 'center',
    },
    rowText: { flex: 1 },
    rowLabel: { fontSize: 15, fontWeight: '500' },
    rowSublabel: { fontSize: 12, marginTop: 1 },
    signOutBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        paddingVertical: 14,
        borderRadius: Radius.lg,
        borderWidth: 0.5,
        marginBottom: Spacing.md,
        marginTop: Spacing.xs,
    },
    signOutText: { fontSize: 15, fontWeight: '600', color: '#EF4444' },
    version: { textAlign: 'center', fontSize: 12, marginBottom: Spacing.sm },
});