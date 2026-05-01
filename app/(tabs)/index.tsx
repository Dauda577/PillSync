import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  StyleSheet,
  ScrollView,
  View,
  Text,
  TouchableOpacity,
  useColorScheme,
  Dimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { router } from 'expo-router';
import NotificationsPanel from '@/components/notification-panel';

const { width: SCREEN_W } = Dimensions.get('window');
const PROGRESS_BAR_WIDTH = SCREEN_W - Spacing.md * 4 - 72 - 16;

// ── Helpers ───────────────────────────────────────────────────────────────────
function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

function getGreetingIcon(): keyof typeof Ionicons.glyphMap {
  const h = new Date().getHours();
  if (h < 12) return 'sunny-outline';
  if (h < 17) return 'partly-sunny-outline';
  return 'moon-outline';
}

function getWeekDays() {
  const today = new Date();
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today);
    d.setDate(today.getDate() - 3 + i);
    return { day: days[d.getDay()], date: d.getDate(), isToday: i === 3 };
  });
}

function formatDate() {
  return new Date().toLocaleDateString('en-GB', {
    weekday: 'long', day: 'numeric', month: 'long',
  });
}

// ── Stat Card ─────────────────────────────────────────────────────────────────
function StatCard({
  icon, label, value, color, bg,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string; value: string; color: string; bg: string;
}) {
  return (
    <View style={[statStyles.card, { backgroundColor: bg }]}>
      <View style={[statStyles.iconWrap, { backgroundColor: color + '22' }]}>
        <Ionicons name={icon} size={18} color={color} />
      </View>
      <Text style={[statStyles.value, { color }]}>{value}</Text>
      <Text style={statStyles.label}>{label}</Text>
    </View>
  );
}
const statStyles = StyleSheet.create({
  card: {
    flex: 1, borderRadius: Radius.lg, padding: Spacing.md, gap: 6,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1, shadowRadius: 8, elevation: 4,
  },
  iconWrap: {
    width: 34, height: 34, borderRadius: Radius.md,
    alignItems: 'center', justifyContent: 'center', marginBottom: 2,
  },
  value: { fontSize: 22, fontWeight: '700' },
  label: { fontSize: 12, color: '#94A3B8', fontWeight: '500' },
});

// ── Med Card ──────────────────────────────────────────────────────────────────
function MedCard({
  name, dose, time, taken, color, C,
}: {
  name: string; dose: string; time: string;
  taken: boolean; color: string; C: typeof Colors.light;
}) {
  const [isChecked, setIsChecked] = useState(taken);
  return (
    <View style={[medStyles.card, { backgroundColor: C.surface, borderColor: C.border }]}>
      <View style={[medStyles.colorBar, { backgroundColor: color }]} />
      <View style={[medStyles.iconWrap, { backgroundColor: color + '22' }]}>
        <Ionicons name={isChecked ? 'medkit' : 'medkit-outline'} size={20} color={color} />
      </View>
      <View style={medStyles.info}>
        <Text style={[medStyles.name, { color: C.text }]}>{name}</Text>
        <Text style={[medStyles.dose, { color: C.textSecondary }]}>{dose}</Text>
      </View>
      <View style={medStyles.right}>
        <View style={[medStyles.timePill, { backgroundColor: C.backgroundAlt }]}>
          <Ionicons name="time-outline" size={11} color={C.textMuted} />
          <Text style={[medStyles.timeText, { color: C.textMuted }]}>{time}</Text>
        </View>
        <TouchableOpacity onPress={() => setIsChecked(v => !v)} activeOpacity={0.7}>
          <View style={[medStyles.checkBtn, { backgroundColor: isChecked ? color : C.backgroundAlt }]}>
            <Ionicons name={isChecked ? 'checkmark' : 'checkmark-outline'} size={14} color={isChecked ? '#fff' : C.textMuted} />
          </View>
        </TouchableOpacity>
      </View>
    </View>
  );
}
const medStyles = StyleSheet.create({
  card: {
    flexDirection: 'row', alignItems: 'center', borderRadius: Radius.lg,
    borderWidth: 0.5, padding: Spacing.md, marginBottom: 10, gap: 12,
    overflow: 'hidden', shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05, shadowRadius: 8, elevation: 3,
  },
  colorBar: {
    position: 'absolute', left: 0, top: 0, bottom: 0, width: 3,
    borderTopLeftRadius: Radius.lg, borderBottomLeftRadius: Radius.lg,
  },
  iconWrap: { width: 40, height: 40, borderRadius: Radius.md, alignItems: 'center', justifyContent: 'center' },
  info: { flex: 1 },
  name: { fontSize: 15, fontWeight: '600', marginBottom: 2 },
  dose: { fontSize: 13 },
  right: { alignItems: 'flex-end', gap: 8 },
  timePill: { flexDirection: 'row', alignItems: 'center', gap: 3, paddingHorizontal: 8, paddingVertical: 3, borderRadius: Radius.full },
  timeText: { fontSize: 11, fontWeight: '500' },
  checkBtn: { width: 28, height: 28, borderRadius: Radius.full, alignItems: 'center', justifyContent: 'center' },
});

// ── Empty State ───────────────────────────────────────────────────────────────
function EmptyState({ C }: { C: typeof Colors.light }) {
  return (
    <View style={[emptyStyles.wrap, { backgroundColor: C.surface, borderColor: C.border }]}>
      <View style={[emptyStyles.iconCircle, { backgroundColor: C.accentLight }]}>
        <Ionicons name="calendar-outline" size={32} color={C.accent} />
      </View>
      <Text style={[emptyStyles.title, { color: C.text }]}>No medicines scheduled</Text>
      <Text style={[emptyStyles.sub, { color: C.textSecondary }]}>
        Tap the + button to add your first medication reminder
      </Text>
    </View>
  );
}
const emptyStyles = StyleSheet.create({
  wrap: { borderRadius: Radius.lg, borderWidth: 0.5, padding: Spacing.xl, alignItems: 'center', gap: Spacing.sm },
  iconCircle: { width: 72, height: 72, borderRadius: Radius.full, alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.sm },
  title: { fontSize: 16, fontWeight: '700', textAlign: 'center' },
  sub: { fontSize: 13, textAlign: 'center', lineHeight: 20 },
});

// ── Sample Data ───────────────────────────────────────────────────────────────
const SAMPLE_MEDS = [
  { id: '1', name: 'Amoxicillin', dose: '500mg · 1 capsule', time: '8:00 AM', taken: true, color: '#22C55E' },
  { id: '2', name: 'Ibuprofen', dose: '400mg · 1 tablet', time: '1:00 PM', taken: false, color: '#3B82F6' },
  { id: '3', name: 'Vitamin D3', dose: '1000 IU · 1 softgel', time: '8:00 PM', taken: false, color: '#F59E0B' },
];
const HAS_MEDS = true;

// ── Screen ────────────────────────────────────────────────────────────────────
export default function HomeScreen() {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  const C = Colors[isDark ? 'dark' : 'light'];
  const insets = useSafeAreaInsets();
  const s = makeStyles(C);
  const week = getWeekDays();

  const [meds, setMeds] = useState(SAMPLE_MEDS);
  const [showNotifications, setShowNotifications] = useState(false);
  const [unreadCount, setUnreadCount] = useState(3);
  const fabWidthAnim = useRef(new Animated.Value(0)).current; // Start as circle

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.delay(2000), // Wait before expanding
        Animated.timing(fabWidthAnim, {
          toValue: 1,
          duration: 400,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: false,
        }),
        Animated.delay(3000), // Show label for 3 seconds
        Animated.timing(fabWidthAnim, {
          toValue: 0,
          duration: 400,
          easing: Easing.in(Easing.cubic),
          useNativeDriver: false,
        }),
      ]),
    );

    animation.start();
    return () => animation.stop();
  }, [fabWidthAnim]);

  const taken = meds.filter(m => m.taken).length;
  const total = meds.length;
  const pct = total > 0 ? Math.round((taken / total) * 100) : 0;

  return (
    <View style={[s.root, { paddingTop: insets.top }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.scroll}>

        {/* ── Header ── */}
        <View style={s.header}>
          <View style={s.headerLeft}>
            <View style={s.greetingRow}>
              <Ionicons name={getGreetingIcon()} size={16} color={C.textSecondary} />
              <Text style={s.greeting}>{getGreeting()}</Text>
            </View>
            <Text style={s.userName}>Dauda</Text>
          </View>
          <TouchableOpacity
            style={s.notifBtn}
            activeOpacity={0.7}
            onPress={() => setShowNotifications(true)}
          >
            <Ionicons name="notifications-outline" size={20} color={C.icon} />
            {unreadCount > 0 && (
              <View style={s.notifBadge}>
                <Text style={s.notifBadgeText}>{unreadCount}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        {/* ── Hero Banner ── */}
        <View style={s.heroBanner}>
          {/* Decorative circles */}
          <View style={s.heroPattern}>
            {[...Array(5)].map((_, i) => (
              <View
                key={i}
                style={[s.heroCircle_bg, {
                  width: 40 + i * 20, height: 40 + i * 20,
                  borderRadius: (40 + i * 20) / 2,
                  top: -10 + i * 15, right: -10 + i * 15,
                }]}
              />
            ))}
          </View>
          <View style={s.heroLeft}>
            <View style={s.heroDateWrap}>
              <Ionicons name="calendar" size={14} color="rgba(255,255,255,0.9)" />
              <Text style={s.heroDate}>{formatDate()}</Text>
            </View>
            <Text style={s.heroStat}>
              {HAS_MEDS ? `${taken} of ${total} taken` : 'No meds today'}
            </Text>
            {HAS_MEDS && (
              <View style={s.progressBarBg}>
                <View style={[s.progressBarFill, { width: `${pct}%` }]} />
              </View>
            )}
            <Text style={s.heroSubtext}>
              {HAS_MEDS
                ? pct === 100
                  ? 'All done! Great job today.'
                  : `${total - taken} remaining for today`
                : 'Add your first medication'}
            </Text>
          </View>
          <View style={s.heroCircle}>
            <Text style={s.heroCirclePct}>{HAS_MEDS ? `${pct}%` : '--'}</Text>
            <Text style={s.heroCircleLabel}>done</Text>
          </View>
        </View>

        {/* ── Stats Row ── */}
        <View style={s.statsRow}>
          <StatCard icon="checkmark-circle-outline" label="Taken" value={HAS_MEDS ? `${taken}` : '0'} color="#22C55E" bg={isDark ? '#1A2E1F' : '#F0FDF4'} />
          <StatCard icon="time-outline" label="Pending" value={HAS_MEDS ? `${total - taken}` : '0'} color="#F59E0B" bg={isDark ? '#2A2010' : '#FFFBEB'} />
          <StatCard icon="medical-outline" label="Total" value={HAS_MEDS ? `${total}` : '0'} color="#3B82F6" bg={isDark ? '#101A2E' : '#EFF6FF'} />
        </View>

        {/* ── Weekly Calendar ── */}
        <View style={s.calCard}>
          {week.map((d) => (
            <TouchableOpacity key={d.date + d.day} style={[s.dayCol, d.isToday && s.dayColActive]} activeOpacity={0.7}>
              <Text style={[s.dayLabel, d.isToday && s.dayLabelActive]}>{d.day}</Text>
              <View style={[s.dateBubble, d.isToday && s.dateBubbleActive]}>
                <Text style={[s.dateNum, d.isToday && s.dateNumActive]}>{d.date}</Text>
              </View>
              {d.isToday && (
                <View style={s.activeDot}>
                  <View style={s.activeDotPulse} />
                </View>
              )}
            </TouchableOpacity>
          ))}
        </View>

        {/* ── Section Header ── */}
        <View style={s.sectionHeader}>
          <Text style={s.sectionTitle}>Today's Schedule</Text>
          <TouchableOpacity style={s.seeAllBtn} activeOpacity={0.7}>
            <Text style={s.seeAllText}>See all</Text>
            <Ionicons name="chevron-forward" size={14} color={C.accent} />
          </TouchableOpacity>
        </View>

        {HAS_MEDS
          ? meds.map(m => <MedCard key={m.id} {...m} C={C} />)
          : <EmptyState C={C} />}

      </ScrollView>

      {/* ── Notifications Panel ── */}
      <NotificationsPanel
        visible={showNotifications}
        onClose={() => { setShowNotifications(false); setUnreadCount(0); }}
      />

      {/* ── FAB ── */}
      <Animated.View
        style={[
          s.fab,
          {
            bottom: insets.bottom + 76,
            width: fabWidthAnim.interpolate({
              inputRange: [0, 1],
              outputRange: [48, 208],
            }),
          },
        ]}
      >
        <TouchableOpacity
          style={s.fabTouchable}
          activeOpacity={0.85}
          onPress={() => router.push('/modal')}
        >
          <View style={s.fabIconWrap}>
            <Ionicons name="add" size={22} color="#fff" />
          </View>

          <Animated.View
            style={[
              s.fabExpandable,
              {
                // Drive width, not scaleX — clips properly with overflow hidden
                width: fabWidthAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0, 160], // 208 total - 48 icon = 160
                }),
                opacity: fabWidthAnim.interpolate({
                  inputRange: [0, 0.3, 1],
                  outputRange: [0, 0, 1], // Fade in only after width is mostly open
                }),
              },
            ]}
          >
            <View style={s.fabDivider} />
            <Text style={s.fabLabel} numberOfLines={1}>Add Medication</Text>
          </Animated.View>
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────
function makeStyles(C: typeof Colors.light) {
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: C.backgroundAlt },
    scroll: { paddingHorizontal: Spacing.md, paddingBottom: 140 },

    // Header
    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: Spacing.md, marginBottom: Spacing.lg },
    headerLeft: { flex: 1 },
    greetingRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    greeting: { fontSize: 13, color: C.textSecondary, fontWeight: '500' },
    userName: { fontSize: 24, fontWeight: '700', color: C.text, marginTop: 2 },
    notifBtn: {
      width: 42, height: 42, borderRadius: Radius.full,
      backgroundColor: C.surface, borderWidth: 0.5, borderColor: C.border,
      alignItems: 'center', justifyContent: 'center',
      shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1, shadowRadius: 4, elevation: 3,
    },
    notifBadge: {
      position: 'absolute', top: 6, right: 6,
      minWidth: 18, height: 18, borderRadius: 9,
      backgroundColor: '#EF4444', alignItems: 'center',
      justifyContent: 'center', paddingHorizontal: 5,
    },
    notifBadgeText: { color: '#fff', fontSize: 10, fontWeight: '700', lineHeight: 12 },

    // Hero
    heroBanner: {
      backgroundColor: C.accent, borderRadius: Radius.xl,
      padding: Spacing.lg, flexDirection: 'row',
      alignItems: 'center', justifyContent: 'space-between',
      marginBottom: Spacing.md, overflow: 'hidden', position: 'relative',
    },
    heroPattern: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
    heroCircle_bg: { position: 'absolute', backgroundColor: 'rgba(255,255,255,0.1)' },
    heroLeft: { flex: 1, gap: 6 },
    heroDateWrap: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    heroDate: { fontSize: 12, color: 'rgba(255,255,255,0.9)', fontWeight: '500' },
    heroStat: { fontSize: 20, fontWeight: '700', color: '#fff' },
    progressBarBg: { height: 6, backgroundColor: 'rgba(255,255,255,0.3)', borderRadius: Radius.full, overflow: 'hidden', width: PROGRESS_BAR_WIDTH },
    progressBarFill: { height: 6, backgroundColor: '#fff', borderRadius: Radius.full },
    heroSubtext: { fontSize: 12, color: 'rgba(255,255,255,0.9)', fontWeight: '500' },
    heroCircle: {
      width: 72, height: 72, borderRadius: Radius.full,
      backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center',
      justifyContent: 'center', marginLeft: Spacing.md,
      borderWidth: 2, borderColor: 'rgba(255,255,255,0.3)',
    },
    heroCirclePct: { fontSize: 20, fontWeight: '800', color: '#fff' },
    heroCircleLabel: { fontSize: 11, color: 'rgba(255,255,255,0.8)', textTransform: 'uppercase', fontWeight: '600' },

    // Stats
    statsRow: { flexDirection: 'row', gap: 10, marginBottom: Spacing.md },

    // Calendar
    calCard: {
      flexDirection: 'row', backgroundColor: C.surface,
      borderRadius: Radius.lg, borderWidth: 0.5, borderColor: C.border,
      padding: Spacing.sm, justifyContent: 'space-between', marginBottom: Spacing.lg,
      shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.05, shadowRadius: 8, elevation: 3,
    },
    dayCol: { flex: 1, alignItems: 'center', paddingVertical: 6, gap: 4 },
    dayColActive: {},
    dayLabel: { fontSize: 11, color: C.textMuted, fontWeight: '500' },
    dayLabelActive: { color: C.accent, fontWeight: '600' },
    dateBubble: { width: 30, height: 30, borderRadius: Radius.full, alignItems: 'center', justifyContent: 'center' },
    dateBubbleActive: { backgroundColor: C.accent },
    dateNum: { fontSize: 13, fontWeight: '600', color: C.textSecondary },
    dateNumActive: { color: '#fff' },
    activeDot: { width: 4, height: 4, borderRadius: 2, backgroundColor: C.accent },
    activeDotPulse: { width: 8, height: 8, borderRadius: 4, backgroundColor: C.accent, opacity: 0.3, position: 'absolute', top: -2, left: -2 },

    // Section header
    sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: Spacing.sm },
    sectionTitle: { fontSize: 17, fontWeight: '700', color: C.text },
    seeAllBtn: { flexDirection: 'row', alignItems: 'center', gap: 2 },
    seeAllText: { fontSize: 13, color: C.accent, fontWeight: '500' },

    // FAB — combined pill
    fab: {
      position: 'absolute',
      right: Spacing.lg,
      height: 48,
      backgroundColor: C.accent,
      borderRadius: Radius.full,
      shadowColor: C.accent,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.4,
      shadowRadius: 12,
      elevation: 8,
      overflow: 'hidden',
    },
    fabTouchable: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      overflow: 'hidden', // ← critical: clips the expanding child
    },
    fabIconWrap: {
      width: 48,
      height: 48,
      alignItems: 'center',
      justifyContent: 'center',
    },
    fabDivider: {
      width: 1,
      height: 24,
      backgroundColor: 'rgba(255,255,255,0.3)',
    },
    fabLabel: {
      fontSize: 14,
      fontWeight: '700',
      color: '#fff',
      paddingHorizontal: 16,
    },
    fabExpandable: {
      flexDirection: 'row',
      alignItems: 'center',
      overflow: 'hidden', // ← clips text during width animation
    },
  });
}