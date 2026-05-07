import React, { useRef, useState, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Dimensions,
    TouchableOpacity,
    FlatList,
    StatusBar,
    Animated,
} from 'react-native';
import type { ViewToken } from 'react-native';
import { router } from 'expo-router';
import {
    useFonts,
    DMSans_400Regular,
    DMSans_500Medium,
} from '@expo-google-fonts/dm-sans';
import {
    DMSerifDisplay_400Regular,
    DMSerifDisplay_400Regular_Italic,
} from '@expo-google-fonts/dm-serif-display';
import { LinearGradient } from 'expo-linear-gradient';
import { Svg, Circle, Rect, Path } from 'react-native-svg';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width: W, height: H } = Dimensions.get('window');

const COLORS = {
    bg: '#0D0D14',
    card: '#1a1a2e',
    border: '#2e2e50',
    indigo: '#6C6CFF',
    mint: '#4DFFB4',
    text: '#F2F2F8',
    muted: '#888896',
    dim: '#555568',
};

type Slide = {
    id: string;
    label: string;
    titlePlain: string;
    titleAccent: string;
    titleAfter?: string;
    desc: string;
    accentColor: string;
};

const SLIDES: Slide[] = [
    {
        id: 'welcome',
        label: 'Welcome to PillSync',
        titlePlain: 'Never miss a ',
        titleAccent: 'dose',
        titleAfter: ' again.',
        desc: 'Smart medication reminders that adapt to your routine — so staying on track feels effortless.',
        accentColor: COLORS.indigo,
    },
    {
        id: 'schedule',
        label: 'Smart Scheduling',
        titlePlain: 'Your meds, your ',
        titleAccent: 'schedule.',
        desc: 'Add all your medications once. PillSync handles the reminders at the right time, every time.',
        accentColor: COLORS.mint,
    },
    {
        id: 'streak',
        label: 'Track Progress',
        titlePlain: 'Build healthy ',
        titleAccent: 'habits.',
        desc: 'Watch your adherence streak grow. Share reports with your doctor straight from the app.',
        accentColor: '#FFB86C',
    },
];

// ─── Illustrations ────────────────────────────────────────────────────────────

const IllustrationWelcome = () => (
    <View style={styles.illustrationContainer}>
        <View style={[styles.blob, { width: 200, height: 200, backgroundColor: COLORS.indigo, top: 20, left: W * 0.15 }]} />
        <View style={[styles.blob, { width: 150, height: 150, backgroundColor: COLORS.mint, bottom: 10, right: W * 0.1 }]} />
        <View style={[styles.ring, { width: 180, height: 180 }]} />
        <View style={[styles.ring, { width: 230, height: 230, opacity: 0.08 }]} />
        <View style={styles.iconCard}>
            <Svg width={60} height={60} viewBox="0 0 60 60">
                <Rect x="10" y="22" width="14" height="14" rx="7" fill={COLORS.indigo} opacity={0.9} />
                <Rect x="10" y="22" width="7" height="14" rx="7" fill="#4D4DCC" />
                <Rect x="28" y="16" width="22" height="12" rx="6" fill={COLORS.mint} opacity={0.85} />
                <Rect x="28" y="16" width="11" height="12" rx="6" fill="#2ECCA0" />
                <Rect x="10" y="42" width="38" height="8" rx="4" fill={COLORS.border} />
                <Rect x="10" y="42" width="22" height="8" rx="4" fill={COLORS.indigo} opacity={0.6} />
            </Svg>
        </View>
        <View style={[styles.floatingBadge, { top: 30, right: 30 }]}>
            <View style={[styles.badgeDot, { backgroundColor: COLORS.mint }]} />
            <View>
                <Text style={styles.badgeLabel}>Daily streak</Text>
                <Text style={[styles.badgeSub, { color: COLORS.mint }]}>21 days 🔥</Text>
            </View>
        </View>
    </View>
);

const IllustrationSchedule = () => {
    const rows = [
        { time: '8:00 AM', name: 'Metformin', dose: '500mg · With food', checked: true, color: COLORS.mint },
        { time: '1:00 PM', name: 'Vitamin D3', dose: '1000 IU · After lunch', checked: true, color: COLORS.indigo },
        { time: '9:00 PM', name: 'Lisinopril', dose: '10mg · Before bed', checked: false, color: COLORS.dim },
    ];
    return (
        <View style={styles.illustrationContainer}>
            <View style={[styles.blob, { width: 200, height: 200, backgroundColor: COLORS.mint, top: 0, right: 20 }]} />
            <View style={{ width: W - 48, gap: 10 }}>
                {rows.map((r, i) => (
                    <View key={i} style={[styles.schedRow, { opacity: r.checked ? 1 : 0.45 }]}>
                        <Text style={[styles.schedTime, { color: r.color }]}>{r.time}</Text>
                        <View style={{ flex: 1 }}>
                            <Text style={styles.schedName}>{r.name}</Text>
                            <Text style={styles.schedDose}>{r.dose}</Text>
                        </View>
                        <View style={[styles.checkCircle, {
                            borderColor: r.color,
                            backgroundColor: r.checked ? r.color + '20' : 'transparent',
                        }]}>
                            {r.checked && (
                                <Svg width={10} height={10} viewBox="0 0 10 10">
                                    <Path d="M2 5l2.5 2.5L8 3" stroke={r.color} strokeWidth={1.5} strokeLinecap="round" fill="none" />
                                </Svg>
                            )}
                        </View>
                    </View>
                ))}
            </View>
        </View>
    );
};

const IllustrationStreak = () => {
    const SIZE = 180;
    const R = 70;
    const CIRC = 2 * Math.PI * R;
    return (
        <View style={styles.illustrationContainer}>
            <View style={[styles.blob, { width: 200, height: 200, backgroundColor: '#FFB86C', top: 0, left: W * 0.2 }]} />
            <Svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`}>
                <Circle cx={SIZE / 2} cy={SIZE / 2} r={R} fill="none" stroke={COLORS.border} strokeWidth={12} />
                <Circle
                    cx={SIZE / 2} cy={SIZE / 2} r={R} fill="none"
                    stroke={COLORS.indigo} strokeWidth={12} strokeLinecap="round"
                    strokeDasharray={CIRC} strokeDashoffset={CIRC * 0.2}
                    transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}
                />
                <Circle
                    cx={SIZE / 2} cy={SIZE / 2} r={R} fill="none"
                    stroke={COLORS.mint} strokeWidth={12} strokeLinecap="round"
                    strokeDasharray={CIRC} strokeDashoffset={CIRC * 0.85}
                    transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}
                    opacity={0.6}
                />
            </Svg>
            <View style={styles.streakCenter}>
                <Text style={styles.streakNum}>21</Text>
                <Text style={styles.streakUnit}>DAY STREAK</Text>
            </View>
            <View style={styles.miniCards}>
                <View style={styles.miniCard}>
                    <Text style={[styles.miniVal, { color: COLORS.mint }]}>98%</Text>
                    <Text style={styles.miniLbl}>Adherence</Text>
                </View>
                <View style={styles.miniCard}>
                    <Text style={styles.miniVal}>147</Text>
                    <Text style={styles.miniLbl}>Doses taken</Text>
                </View>
            </View>
        </View>
    );
};

const ILLUSTRATIONS = [IllustrationWelcome, IllustrationSchedule, IllustrationStreak];

// ─── Dot Indicator ────────────────────────────────────────────────────────────

const DotIndicator = ({ count, scrollX }: { count: number; scrollX: Animated.Value }) => (
    <View style={styles.dotsRow}>
        {Array.from({ length: count }).map((_, i) => {
            const inputRange = [(i - 1) * W, i * W, (i + 1) * W];
            const dotWidth = scrollX.interpolate({ inputRange, outputRange: [6, 22, 6], extrapolate: 'clamp' });
            const opacity = scrollX.interpolate({ inputRange, outputRange: [0.3, 1, 0.3], extrapolate: 'clamp' });
            return <Animated.View key={i} style={[styles.dot, { width: dotWidth, opacity }]} />;
        })}
    </View>
);

// ─── Slide Item ───────────────────────────────────────────────────────────────

const SlideItem = ({ item, index, scrollX }: { item: Slide; index: number; scrollX: Animated.Value }) => {
    const Illustration = ILLUSTRATIONS[index];
    const inputRange = [(index - 1) * W, index * W, (index + 1) * W];
    const translateY = scrollX.interpolate({ inputRange, outputRange: [40, 0, 40], extrapolate: 'clamp' });
    const opacity = scrollX.interpolate({ inputRange, outputRange: [0, 1, 0], extrapolate: 'clamp' });

    return (
        <View style={{ width: W }}>
            <Illustration />
            <Animated.View style={[styles.slideContent, { opacity, transform: [{ translateY }] }]}>
                <Text style={styles.slideLabel}>{item.label}</Text>
                <Text style={styles.slideTitle}>
                    <Text style={{ color: COLORS.text }}>{item.titlePlain}</Text>
                    <Text style={[styles.slideTitleAccent, { color: item.accentColor }]}>{item.titleAccent}</Text>
                    {item.titleAfter ? <Text style={{ color: COLORS.text }}>{item.titleAfter}</Text> : null}
                </Text>
                <Text style={styles.slideDesc}>{item.desc}</Text>
            </Animated.View>
        </View>
    );
};

// ─── Main Screen ──────────────────────────────────────────────────────────────

export default function OnboardingScreen() {
    const [activeIndex, setActiveIndex] = useState(0);
    const scrollX = useRef(new Animated.Value(0)).current;
    const flatListRef = useRef<FlatList>(null);

    const [fontsLoaded] = useFonts({
        DMSans_400Regular,
        DMSans_500Medium,
        DMSerifDisplay_400Regular,
        DMSerifDisplay_400Regular_Italic,
    });

    const onViewableItemsChanged = useCallback(
        ({ viewableItems }: { viewableItems: ViewToken[] }) => {
            if (viewableItems.length > 0 && viewableItems[0].index !== null) {
                setActiveIndex(viewableItems[0].index!);
            }
        },
        []
    );

    const viewabilityConfig = { viewAreaCoveragePercentThreshold: 50 };

    // Mark seen → go to auth screen
    // Onboarding is pre-auth — user still needs to sign up or log in after this
    const handleFinish = async () => {
        await AsyncStorage.setItem('hasSeenOnboarding', 'true');
        router.replace('/screens/AuthScreen');
    };

    const handleNext = () => {
        if (activeIndex < SLIDES.length - 1) {
            flatListRef.current?.scrollToIndex({ index: activeIndex + 1, animated: true });
        } else {
            handleFinish();
        }
    };

    const isLast = activeIndex === SLIDES.length - 1;

    if (!fontsLoaded) return null;

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor={COLORS.bg} />

            <FlatList
                ref={flatListRef}
                data={SLIDES}
                keyExtractor={(item) => item.id}
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                bounces={false}
                onScroll={Animated.event(
                    [{ nativeEvent: { contentOffset: { x: scrollX } } }],
                    { useNativeDriver: false }
                )}
                scrollEventThrottle={16}
                onViewableItemsChanged={onViewableItemsChanged}
                viewabilityConfig={viewabilityConfig}
                renderItem={({ item, index }) => (
                    <SlideItem item={item} index={index} scrollX={scrollX} />
                )}
                style={{ flex: 1 }}
            />

            <View style={styles.bottomArea}>
                <DotIndicator count={SLIDES.length} scrollX={scrollX} />

                <TouchableOpacity style={styles.btnPrimary} onPress={handleNext} activeOpacity={0.85}>
                    <LinearGradient
                        colors={['#6C6CFF', '#4D4DCC']}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={styles.btnGradient}
                    >
                        <Text style={styles.btnPrimaryText}>
                            {activeIndex === 0 ? 'Get Started' : isLast ? "Let's go" : 'Next'}
                        </Text>
                    </LinearGradient>
                </TouchableOpacity>

                <TouchableOpacity onPress={handleFinish} activeOpacity={0.7} style={styles.btnGhost}>
                    <Text style={styles.btnGhostText}>Skip</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.bg },

    illustrationContainer: {
        height: H * 0.42,
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        position: 'relative',
    },
    blob: { position: 'absolute', borderRadius: 999, opacity: 0.15 },
    ring: {
        position: 'absolute', borderRadius: 999,
        borderWidth: 1, borderColor: COLORS.indigo, opacity: 0.12,
    },
    iconCard: {
        width: 110, height: 110, borderRadius: 28,
        backgroundColor: COLORS.card, borderWidth: 1, borderColor: COLORS.border,
        alignItems: 'center', justifyContent: 'center', zIndex: 2,
    },
    floatingBadge: {
        position: 'absolute', flexDirection: 'row', alignItems: 'center', gap: 8,
        backgroundColor: COLORS.card, borderWidth: 1, borderColor: COLORS.border,
        borderRadius: 14, paddingHorizontal: 12, paddingVertical: 8, zIndex: 5,
    },
    badgeDot: { width: 8, height: 8, borderRadius: 4 },
    badgeLabel: { fontSize: 12, fontFamily: 'DMSans_500Medium', color: COLORS.muted },
    badgeSub: { fontSize: 11, fontFamily: 'DMSans_400Regular' },

    schedRow: {
        flexDirection: 'row', alignItems: 'center', gap: 12,
        backgroundColor: COLORS.card, borderWidth: 1, borderColor: COLORS.border,
        borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10,
    },
    schedTime: { fontSize: 11, fontFamily: 'DMSans_500Medium', minWidth: 52 },
    schedName: { fontSize: 13, fontFamily: 'DMSans_500Medium', color: '#c2c2d8' },
    schedDose: { fontSize: 11, fontFamily: 'DMSans_400Regular', color: COLORS.dim },
    checkCircle: {
        width: 22, height: 22, borderRadius: 11, borderWidth: 1.5,
        alignItems: 'center', justifyContent: 'center',
    },

    streakCenter: { position: 'absolute', alignItems: 'center' },
    streakNum: { fontSize: 52, fontFamily: 'DMSerifDisplay_400Regular', color: COLORS.text, lineHeight: 56 },
    streakUnit: { fontSize: 10, fontFamily: 'DMSans_500Medium', color: COLORS.muted, letterSpacing: 2.5, marginTop: 4 },
    miniCards: { position: 'absolute', bottom: 12, flexDirection: 'row', gap: 10, width: W - 48 },
    miniCard: {
        flex: 1, backgroundColor: COLORS.card, borderWidth: 1,
        borderColor: COLORS.border, borderRadius: 10, padding: 10,
    },
    miniVal: { fontSize: 20, fontFamily: 'DMSans_500Medium', color: COLORS.text },
    miniLbl: { fontSize: 11, fontFamily: 'DMSans_400Regular', color: COLORS.dim, marginTop: 2 },

    slideContent: { paddingHorizontal: 28, paddingTop: 8 },
    slideLabel: {
        fontSize: 11, fontFamily: 'DMSans_500Medium',
        letterSpacing: 2.5, textTransform: 'uppercase',
        color: COLORS.indigo, marginBottom: 10,
    },
    slideTitle: { fontSize: 30, lineHeight: 38, fontFamily: 'DMSerifDisplay_400Regular', marginBottom: 12 },
    slideTitleAccent: { fontFamily: 'DMSerifDisplay_400Regular_Italic' },
    slideDesc: { fontSize: 15, lineHeight: 24, fontFamily: 'DMSans_400Regular', color: COLORS.muted },

    bottomArea: { paddingHorizontal: 24, paddingBottom: 40, paddingTop: 8 },
    dotsRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 6, marginBottom: 20 },
    dot: { height: 5, borderRadius: 3, backgroundColor: COLORS.indigo },
    btnPrimary: { borderRadius: 14, overflow: 'hidden', marginBottom: 10 },
    btnGradient: { height: 52, alignItems: 'center', justifyContent: 'center', borderRadius: 14 },
    btnPrimaryText: { fontSize: 16, fontFamily: 'DMSans_500Medium', color: '#fff', letterSpacing: 0.3 },
    btnGhost: { height: 38, alignItems: 'center', justifyContent: 'center' },
    btnGhostText: { fontSize: 14, fontFamily: 'DMSans_400Regular', color: COLORS.dim },
});