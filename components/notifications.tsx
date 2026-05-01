import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from 'react';
import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export type NotificationType = 'success' | 'error' | 'info';

interface ToastItem {
    id: string;
    message: string;
    type: NotificationType;
}

interface BannerItem {
    id: string;
    title: string;
    message: string;
    type: NotificationType;
}

interface NotificationContextValue {
    showToast: (message: string, type?: NotificationType) => void;
    showInApp: (title: string, message: string, type?: NotificationType) => void;
}

const NotificationContext = createContext<NotificationContextValue>({
    showToast: () => undefined,
    showInApp: () => undefined,
});

const palette: Record<NotificationType, { background: string; accent: string }> = {
    success: { background: '#22c55e', accent: '#ffffff' },
    error: { background: '#ef4444', accent: '#ffffff' },
    info: { background: '#2563eb', accent: '#ffffff' },
};

export function NotificationProvider({ children }: { children: ReactNode }) {
    const [toast, setToast] = useState<ToastItem | null>(null);
    const [banner, setBanner] = useState<BannerItem | null>(null);

    useEffect(() => {
        if (!toast) return undefined;
        const timeout = setTimeout(() => setToast(null), 3200);
        return () => clearTimeout(timeout);
    }, [toast]);

    useEffect(() => {
        if (!banner) return undefined;
        const timeout = setTimeout(() => setBanner(null), 5200);
        return () => clearTimeout(timeout);
    }, [banner]);

    const showToast = useCallback((message: string, type: NotificationType = 'info') => {
        setToast({ id: String(Date.now()), message, type });
    }, []);

    const showInApp = useCallback((title: string, message: string, type: NotificationType = 'info') => {
        setBanner({ id: String(Date.now()), title, message, type });
    }, []);

    return (
        <NotificationContext.Provider value={{ showToast, showInApp }}>
            <View style={styles.host}>
                {children}
                <View pointerEvents="box-none" style={styles.overlay}>
                    {banner ? (
                        <View style={[styles.banner, { backgroundColor: palette[banner.type].background }]}>
                            <View style={styles.bannerBody}>
                                <Text style={[styles.bannerTitle, { color: palette[banner.type].accent }]}>{banner.title}</Text>
                                <Text style={[styles.bannerMessage, { color: palette[banner.type].accent }]}>{banner.message}</Text>
                            </View>
                            <TouchableOpacity onPress={() => setBanner(null)} style={styles.closeButton}>
                                <Text style={[styles.closeText, { color: palette[banner.type].accent }]}>Dismiss</Text>
                            </TouchableOpacity>
                        </View>
                    ) : null}

                    {toast ? (
                        <View style={[styles.toast, { backgroundColor: palette[toast.type].background }]}>
                            <Text style={[styles.toastText, { color: palette[toast.type].accent }]}>{toast.message}</Text>
                        </View>
                    ) : null}
                </View>
            </View>
        </NotificationContext.Provider>
    );
}

export function useNotifications() {
    return useContext(NotificationContext);
}

const styles = StyleSheet.create({
    host: { flex: 1 },
    overlay: {
        ...StyleSheet.absoluteFillObject,
        justifyContent: 'space-between',
        pointerEvents: 'box-none',
    },
    banner: {
        marginTop: Platform.OS === 'ios' ? 50 : 26,
        marginHorizontal: 16,
        borderRadius: 16,
        padding: 14,
        shadowColor: '#000',
        shadowOpacity: 0.12,
        shadowRadius: 16,
        shadowOffset: { width: 0, height: 4 },
        elevation: 8,
    },
    bannerBody: { marginBottom: 10 },
    bannerTitle: { fontSize: 15, fontWeight: '700', marginBottom: 4 },
    bannerMessage: { fontSize: 13, lineHeight: 18 },
    closeButton: { alignSelf: 'flex-start', paddingVertical: 6, paddingHorizontal: 10, borderRadius: 999, borderWidth: 1, borderColor: 'rgba(255,255,255,0.55)' },
    closeText: { fontSize: 12, fontWeight: '700' },
    toast: {
        marginHorizontal: 16,
        marginBottom: 20,
        borderRadius: 16,
        paddingHorizontal: 16,
        paddingVertical: 12,
        shadowColor: '#000',
        shadowOpacity: 0.14,
        shadowRadius: 14,
        shadowOffset: { width: 0, height: 4 },
        elevation: 10,
    },
    toastText: { fontSize: 14, fontWeight: '600' },
});
