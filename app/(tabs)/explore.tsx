import {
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

const { width: SCREEN_W } = Dimensions.get('window');
const CHART_W = SCREEN_W - Spacing.md * 2 - 32; // card padding

// ── Types ─────────────────────────────────────────────────────────────────────
type IoniconName = keyof typeof Ionicons.glyphMap;

// ── Sample Data ───────────────────────────────────────────────────────────────
const WEEKLY_DATA = [
  { day: 'Mon', taken: 3, total: 3 },
  { day: 'Tue', taken: 2, total: 3 },
  { day: 'Wed', taken: 3, total: 3 },
  { day: 'Thu', taken: 1, total: 3 },
  { day: 'Fri', taken: 3, total: 3 },
  { day: 'Sat', taken: 2, total: 3 },
  { day: 'Sun', taken: 2, total: 3 },
];

const MONTHLY_DATA = [
  { week: 'W1', pct: 95 },
  { week: 'W2', pct: 80 },
  { week: 'W3', pct: 100 },
  { week: 'W4', pct: 73 },
];

const MED_BREAKDOWN = [
  { name: 'Amoxicillin', dose: '500mg', pct: 96, color: '#22C55E', icon: 'medical-outline' as IoniconName },
  { name: 'Ibuprofen', dose: '400mg', pct: 78, color: '#3B82F6', icon: 'medkit-outline' as IoniconName },
  { name: 'Vitamin D3', dose: '1000 IU', pct: 88, color: '#F59E0B', icon: 'sunny-outline' as IoniconName },
];

const STREAK = { current: 7, longest: 21, thisMonth: 24, totalDays: 30 };

// ── Helpers ───────────────────────────────────────────────────────────────────
function periodLabel(p: 'week' | 'month') {
  const now = new Date();
  if (p === 'week') {
    const start = new Date(now); start.setDate(now.getDate() - 6);
    return `${start.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })} – ${now.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}`;
  }
  return now.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
}

// ── Summary Card ──────────────────────────────────────────────────────────────
function SummaryCard({
  icon, label, value, sub, iconBg, iconColor, C,
}: {
  icon: IoniconName; label: string; value: string; sub?: string;
  iconBg: string; iconColor: string; C: typeof Colors.light;
}) {
  return (
    <View style={[sumStyles.card, { backgroundColor: C.surface, borderColor: C.border }]}>
      <View style={[sumStyles.iconWrap, { backgroundColor: iconBg }]}>
        <Ionicons name={icon} size={18} color={iconColor} />
      </View>
      <Text style={[sumStyles.value, { color: C.text }]}>{value}</Text>
      <Text style={[sumStyles.label, { color: C.textSecondary }]}>{label}</Text>
      {sub && <Text style={[sumStyles.sub, { color: C.textMuted }]}>{sub}</Text>}
    </View>
  );
}
const sumStyles = StyleSheet.create({
  card: {
    flex: 1, borderRadius: Radius.lg, borderWidth: 0.5,
    padding: Spacing.md, gap: 4, minWidth: 0,
  },
  iconWrap: {
    width: 34, height: 34, borderRadius: Radius.md,
    alignItems: 'center', justifyContent: 'center', marginBottom: 4,
  },
  value: { fontSize: 22, fontWeight: '800' },
  label: { fontSize: 12, fontWeight: '500' },
  sub: { fontSize: 11 },
});

// ── Bar Chart (Weekly) ────────────────────────────────────────────────────────
function WeeklyBarChart({
  data, C, isDark,
}: {
  data: typeof WEEKLY_DATA; C: typeof Colors.light; isDark: boolean;
}) {
  const maxH = 80;
  return (
    <View style={barStyles.wrap}>
      {data.map((d) => {
        const pct = d.taken / d.total;
        const fillH = Math.max(6, pct * maxH);
        const missed = d.total - d.taken;
        const isGood = pct === 1;
        const barColor = isGood ? C.accent : pct >= 0.66 ? '#F59E0B' : '#EF4444';

        return (
          <View key={d.day} style={barStyles.col}>
            {/* Missed badge */}
            {missed > 0 && (
              <Text style={barStyles.missedBadge}>-{missed}</Text>
            )}
            {/* Bar bg */}
            <View style={[barStyles.barBg, { height: maxH, backgroundColor: isDark ? '#1E2E25' : '#F1F5F9' }]}>
              <View style={[barStyles.barFill, { height: fillH, backgroundColor: barColor }]} />
            </View>
            <Text style={[barStyles.dayLabel, { color: C.textMuted }]}>{d.day}</Text>
            <Text style={[barStyles.takenLabel, { color: C.textSecondary }]}>
              {d.taken}/{d.total}
            </Text>
          </View>
        );
      })}
    </View>
  );
}
const barStyles = StyleSheet.create({
  wrap: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', paddingTop: 16 },
  col: { alignItems: 'center', gap: 4, flex: 1 },
  barBg: {
    width: '70%', borderRadius: Radius.sm, overflow: 'hidden',
    justifyContent: 'flex-end',
  },
  barFill: { width: '100%', borderRadius: Radius.sm },
  dayLabel: { fontSize: 11, fontWeight: '500' },
  takenLabel: { fontSize: 10 },
  missedBadge: { fontSize: 10, color: '#EF4444', fontWeight: '600' },
});

// ── Monthly Chart ─────────────────────────────────────────────────────────────
function MonthlyChart({
  data, C, isDark,
}: {
  data: typeof MONTHLY_DATA; C: typeof Colors.light; isDark: boolean;
}) {
  const maxH = 70;
  return (
    <View style={[barStyles.wrap, { paddingTop: 16 }]}>
      {data.map((d) => {
        const fillH = Math.max(6, (d.pct / 100) * maxH);
        const barColor = d.pct >= 90 ? C.accent : d.pct >= 70 ? '#F59E0B' : '#EF4444';
        return (
          <View key={d.week} style={[barStyles.col, { flex: 1 }]}>
            <Text style={[barStyles.takenLabel, { color: C.textSecondary }]}>{d.pct}%</Text>
            <View style={[barStyles.barBg, { height: maxH, backgroundColor: isDark ? '#1E2E25' : '#F1F5F9', width: '60%' }]}>
              <View style={[barStyles.barFill, { height: fillH, backgroundColor: barColor }]} />
            </View>
            <Text style={[barStyles.dayLabel, { color: C.textMuted }]}>{d.week}</Text>
          </View>
        );
      })}
    </View>
  );
}

// ── Streak Flame Card ─────────────────────────────────────────────────────────
function StreakCard({ C, isDark }: { C: typeof Colors.light; isDark: boolean }) {
  return (
    <View style={[streakStyles.card, { backgroundColor: C.surface, borderColor: C.border }]}>
      {/* Current streak hero */}
      <View style={[streakStyles.hero, { backgroundColor: isDark ? '#1A2E1F' : '#F0FDF4' }]}>
        <View style={streakStyles.heroLeft}>
          <Text style={[streakStyles.heroNum, { color: C.accent }]}>{STREAK.current}</Text>
          <Text style={[streakStyles.heroDays, { color: C.accent }]}>day streak</Text>
          <Text style={[streakStyles.heroSub, { color: C.textSecondary }]}>Keep it up! Don't break the chain.</Text>
        </View>
        <View style={[streakStyles.flameCircle, { backgroundColor: C.accentLight }]}>
          <Ionicons name="flame" size={36} color={C.accent} />
        </View>
      </View>

      {/* Stats row */}
      <View style={streakStyles.statsRow}>
        {[
          { label: 'Longest Streak', value: `${STREAK.longest}d`, icon: 'trophy-outline' as IoniconName, color: '#F59E0B' },
          { label: 'This Month', value: `${STREAK.thisMonth}/${STREAK.totalDays}`, icon: 'calendar-outline' as IoniconName, color: '#3B82F6' },
          { label: 'Adherence', value: `${Math.round((STREAK.thisMonth / STREAK.totalDays) * 100)}%`, icon: 'stats-chart-outline' as IoniconName, color: C.accent },
        ].map((item, i, arr) => (
          <View
            key={item.label}
            style={[
              streakStyles.statItem,
              i < arr.length - 1 && { borderRightWidth: 0.5, borderRightColor: C.borderLight },
            ]}
          >
            <Ionicons name={item.icon} size={16} color={item.color} />
            <Text style={[streakStyles.statVal, { color: C.text }]}>{item.value}</Text>
            <Text style={[streakStyles.statLbl, { color: C.textMuted }]}>{item.label}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}
const streakStyles = StyleSheet.create({
  card: { borderRadius: Radius.xl, borderWidth: 0.5, overflow: 'hidden' },
  hero: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: Spacing.lg },
  heroLeft: { gap: 4 },
  heroNum: { fontSize: 48, fontWeight: '800', lineHeight: 52 },
  heroDays: { fontSize: 16, fontWeight: '600' },
  heroSub: { fontSize: 12, marginTop: 4 },
  flameCircle: { width: 72, height: 72, borderRadius: Radius.full, alignItems: 'center', justifyContent: 'center' },
  statsRow: { flexDirection: 'row' },
  statItem: { flex: 1, alignItems: 'center', paddingVertical: Spacing.md, gap: 4 },
  statVal: { fontSize: 16, fontWeight: '700' },
  statLbl: { fontSize: 11, textAlign: 'center' },
});

// ── Per-Med Breakdown ─────────────────────────────────────────────────────────
function MedBreakdownCard({ med, C }: { med: typeof MED_BREAKDOWN[0]; C: typeof Colors.light }) {
  return (
    <View style={[medBStyles.card, { backgroundColor: C.surface, borderColor: C.border }]}>
      <View style={[medBStyles.iconWrap, { backgroundColor: med.color + '22' }]}>
        <Ionicons name={med.icon} size={18} color={med.color} />
      </View>
      <View style={medBStyles.info}>
        <View style={medBStyles.topRow}>
          <Text style={[medBStyles.name, { color: C.text }]}>{med.name}</Text>
          <Text style={[medBStyles.pct, { color: med.color }]}>{med.pct}%</Text>
        </View>
        <Text style={[medBStyles.dose, { color: C.textMuted }]}>{med.dose}</Text>
        {/* Progress bar */}
        <View style={[medBStyles.barBg, { backgroundColor: med.color + '22' }]}>
          <View style={[medBStyles.barFill, { width: `${med.pct}%`, backgroundColor: med.color }]} />
        </View>
        {/* Adherence label */}
        <Text style={[medBStyles.adLabel, { color: C.textSecondary }]}>
          {med.pct >= 90 ? 'Excellent adherence' : med.pct >= 70 ? 'Good adherence' : 'Needs improvement'}
        </Text>
      </View>
    </View>
  );
}
const medBStyles = StyleSheet.create({
  card: {
    flexDirection: 'row', alignItems: 'flex-start',
    borderRadius: Radius.lg, borderWidth: 0.5,
    padding: Spacing.md, gap: 12, marginBottom: 10,
  },
  iconWrap: { width: 40, height: 40, borderRadius: Radius.md, alignItems: 'center', justifyContent: 'center', marginTop: 2 },
  info: { flex: 1, gap: 4 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  name: { fontSize: 15, fontWeight: '600' },
  pct: { fontSize: 15, fontWeight: '700' },
  dose: { fontSize: 12 },
  barBg: { height: 6, borderRadius: Radius.full, overflow: 'hidden', marginTop: 2 },
  barFill: { height: 6, borderRadius: Radius.full },
  adLabel: { fontSize: 11, marginTop: 2 },
});

// ── Screen ────────────────────────────────────────────────────────────────────
export default function StatsScreen() {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  const C = Colors[isDark ? 'dark' : 'light'];
  const insets = useSafeAreaInsets();

  // Overall stats
  const totalTaken = WEEKLY_DATA.reduce((a, d) => a + d.taken, 0);
  const totalDoses = WEEKLY_DATA.reduce((a, d) => a + d.total, 0);
  const totalMissed = totalDoses - totalTaken;
  const overallPct = Math.round((totalTaken / totalDoses) * 100);

  return (
    <View style={[{ flex: 1, backgroundColor: C.backgroundAlt }, { paddingTop: insets.top }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: Spacing.md, paddingBottom: 40 }}
      >

        {/* ── Header ── */}
        <View style={styles.header}>
          <View>
            <Text style={[styles.headerTitle, { color: C.text }]}>Statistics</Text>
            <Text style={[styles.headerSub, { color: C.textSecondary }]}>{periodLabel('week')}</Text>
          </View>
          <TouchableOpacity style={[styles.periodBtn, { backgroundColor: C.accentLight }]}>
            <Ionicons name="calendar-outline" size={14} color={C.accent} />
            <Text style={[styles.periodBtnText, { color: C.accent }]}>This Week</Text>
          </TouchableOpacity>
        </View>

        {/* ── Overview Cards ── */}
        <View style={styles.cardRow}>
          <SummaryCard
            icon="checkmark-circle-outline"
            label="Taken"
            value={`${totalTaken}`}
            sub="this week"
            iconBg={isDark ? '#1A2E1F' : '#F0FDF4'}
            iconColor={C.accent}
            C={C}
          />
          <SummaryCard
            icon="close-circle-outline"
            label="Missed"
            value={`${totalMissed}`}
            sub="this week"
            iconBg={isDark ? '#2E1010' : '#FEF2F2'}
            iconColor="#EF4444"
            C={C}
          />
          <SummaryCard
            icon="stats-chart-outline"
            label="Rate"
            value={`${overallPct}%`}
            sub="adherence"
            iconBg={isDark ? '#101A2E' : '#EFF6FF'}
            iconColor="#3B82F6"
            C={C}
          />
        </View>

        {/* ── Streak ── */}
        <Text style={[styles.sectionTitle, { color: C.text }]}>Current Streak</Text>
        <StreakCard C={C} isDark={isDark} />

        {/* ── Weekly Chart ── */}
        <View style={[styles.chartCard, { backgroundColor: C.surface, borderColor: C.border }]}>
          <View style={styles.chartHeader}>
            <View>
              <Text style={[styles.chartTitle, { color: C.text }]}>Weekly Overview</Text>
              <Text style={[styles.chartSub, { color: C.textMuted }]}>Doses taken per day</Text>
            </View>
            <View style={styles.legend}>
              {[
                { color: C.accent, label: 'Full' },
                { color: '#F59E0B', label: 'Partial' },
                { color: '#EF4444', label: 'Missed' },
              ].map(l => (
                <View key={l.label} style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: l.color }]} />
                  <Text style={[styles.legendText, { color: C.textMuted }]}>{l.label}</Text>
                </View>
              ))}
            </View>
          </View>
          <WeeklyBarChart data={WEEKLY_DATA} C={C} isDark={isDark} />
        </View>

        {/* ── Monthly Chart ── */}
        <View style={[styles.chartCard, { backgroundColor: C.surface, borderColor: C.border }]}>
          <View style={styles.chartHeader}>
            <View>
              <Text style={[styles.chartTitle, { color: C.text }]}>Monthly Trend</Text>
              <Text style={[styles.chartSub, { color: C.textMuted }]}>Adherence by week</Text>
            </View>
            <View style={[styles.badgePill, { backgroundColor: C.accentLight }]}>
              <Text style={[styles.badgePillText, { color: C.accent }]}>{periodLabel('month')}</Text>
            </View>
          </View>
          <MonthlyChart data={MONTHLY_DATA} C={C} isDark={isDark} />
        </View>

        {/* ── Per-Med Breakdown ── */}
        <Text style={[styles.sectionTitle, { color: C.text }]}>Per Medication</Text>
        {MED_BREAKDOWN.map(med => (
          <MedBreakdownCard key={med.name} med={med} C={C} />
        ))}

        {/* ── Best / Worst day callout ── */}
        <View style={styles.calloutRow}>
          <View style={[styles.callout, { backgroundColor: isDark ? '#1A2E1F' : '#F0FDF4', borderColor: C.accent + '44' }]}>
            <Ionicons name="trending-up-outline" size={18} color={C.accent} />
            <Text style={[styles.calloutVal, { color: C.accent }]}>Wed & Fri</Text>
            <Text style={[styles.calloutLbl, { color: C.textSecondary }]}>Best days</Text>
          </View>
          <View style={[styles.callout, { backgroundColor: isDark ? '#2E1010' : '#FEF2F2', borderColor: '#EF444444' }]}>
            <Ionicons name="trending-down-outline" size={18} color="#EF4444" />
            <Text style={[styles.calloutVal, { color: '#EF4444' }]}>Thursday</Text>
            <Text style={[styles.calloutLbl, { color: C.textSecondary }]}>Needs attention</Text>
          </View>
        </View>

      </ScrollView>
    </View>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  header: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: Spacing.md, marginBottom: Spacing.lg,
  },
  headerTitle: { fontSize: 24, fontWeight: '700' },
  headerSub: { fontSize: 13, marginTop: 2 },
  periodBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    paddingHorizontal: 12, paddingVertical: 8, borderRadius: Radius.full,
  },
  periodBtnText: { fontSize: 12, fontWeight: '600' },

  cardRow: { flexDirection: 'row', gap: 10, marginBottom: Spacing.lg },

  sectionTitle: { fontSize: 17, fontWeight: '700', marginBottom: Spacing.sm, marginTop: Spacing.xs },

  chartCard: {
    borderRadius: Radius.lg, borderWidth: 0.5,
    padding: Spacing.md, marginBottom: Spacing.md,
  },
  chartHeader: {
    flexDirection: 'row', alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  chartTitle: { fontSize: 15, fontWeight: '700' },
  chartSub: { fontSize: 12, marginTop: 2 },

  legend: { flexDirection: 'column', gap: 4, alignItems: 'flex-end' },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  legendDot: { width: 7, height: 7, borderRadius: 4 },
  legendText: { fontSize: 10 },

  badgePill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: Radius.full },
  badgePillText: { fontSize: 11, fontWeight: '600' },

  calloutRow: { flexDirection: 'row', gap: 12, marginTop: Spacing.xs },
  callout: {
    flex: 1, borderRadius: Radius.lg, borderWidth: 0.5,
    padding: Spacing.md, alignItems: 'center', gap: 4,
  },
  calloutVal: { fontSize: 15, fontWeight: '700' },
  calloutLbl: { fontSize: 12 },
});