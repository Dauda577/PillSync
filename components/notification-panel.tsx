import { ScrollView, StyleSheet, Text, TouchableOpacity, View, useColorScheme } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radius, Spacing } from '@/constants/theme';

const NOTIFICATIONS = [
    { id: '1', title: 'Dose Reminder', message: 'Time to take your Amoxicillin.', type: 'info' },
    { id: '2', title: 'Low Stock', message: 'Ibuprofen stock is below 5 pills.', type: 'error' },
    { id: '3', title: 'Sync Complete', message: 'PillSync device synced successfully.', type: 'success' },
];

const palette: Record<string, { icon: string; color: string }> = {
    success: { icon: 'checkmark-circle-outline', color: '#22C55E' },
    error: { icon: 'alert-circle-outline', color: '#EF4444' },
    info: { icon: 'notifications-outline', color: '#3B82F6' },
};

export default function NotificationsPanel({
    visible,
    onClose,
}: {
    visible: boolean;
    onClose: () => void;
}) {
    const scheme = useColorScheme();
    const isDark = scheme === 'dark';
    const C = Colors[isDark ? 'dark' : 'light'];
    const insets = useSafeAreaInsets();

    if (!visible) return null;

    return (
        <View style={styles.overlay}>
            <TouchableOpacity style={styles.backdrop} activeOpacity={1} onPress={onClose} />
            <View style={[styles.panel, { backgroundColor: C.surface, borderColor: C.border, paddingTop: insets.top + 16 }]}>
                <View style={styles.headerRow}>
                    <View>
                        <Text style={[styles.panelTitle, { color: C.text }]}>Notifications</Text>
                        <Text style={[styles.panelSubtitle, { color: C.textSecondary }]}>Recent reminders and alerts</Text>
                    </View>
                    <TouchableOpacity onPress={onClose} style={styles.closeButton} activeOpacity={0.7}>
                        <Ionicons name="close" size={20} color={C.text} />
                    </TouchableOpacity>
                </View>

                <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
                    {NOTIFICATIONS.map((item) => (
                        <View key={item.id} style={[styles.card, { backgroundColor: C.surface, borderColor: C.border }]}>
                            <View style={[styles.iconWrap, { backgroundColor: palette[item.type].color + '22' }]}>
                                <Ionicons name={palette[item.type].icon as any} size={20} color={palette[item.type].color} />
                            </View>
                            <View style={styles.textBlock}>
                                <Text style={[styles.title, { color: C.text }]}>{item.title}</Text>
                                <Text style={[styles.message, { color: C.textSecondary }]}>{item.message}</Text>
                            </View>
                        </View>
                    ))}
                </ScrollView>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    overlay: {
        ...StyleSheet.absoluteFillObject,
        justifyContent: 'flex-end',
        zIndex: 20,
    },
    backdrop: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0,0,0,0.35)',
    },
    panel: {
        maxHeight: '70%',
        borderTopLeftRadius: Radius.xl,
        borderTopRightRadius: Radius.xl,
        borderWidth: 0.5,
        paddingHorizontal: Spacing.md,
        paddingBottom: Spacing.lg,
    },
    headerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: Spacing.md,
    },
    panelTitle: { fontSize: 20, fontWeight: '700' },
    panelSubtitle: { fontSize: 13, lineHeight: 20 },
    closeButton: {
        width: 40,
        height: 40,
        alignItems: 'center',
        justifyContent: 'center',
    },
    list: { gap: Spacing.sm },
    card: {
        flexDirection: 'row',
        gap: 12,
        padding: Spacing.md,
        borderRadius: Radius.lg,
        borderWidth: 0.5,
        alignItems: 'center',
    },
    iconWrap: {
        width: 44,
        height: 44,
        borderRadius: Radius.full,
        alignItems: 'center',
        justifyContent: 'center',
    },
    textBlock: { flex: 1 },
    title: { fontSize: 15, fontWeight: '700', marginBottom: 4 },
    message: { fontSize: 13, lineHeight: 18 },
});
