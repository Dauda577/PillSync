import {
    StyleSheet,
    ScrollView,
    View,
    Text,
    TouchableOpacity,
    useColorScheme,
} from 'react-native';
import { useState } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radius, Spacing } from '@/constants/theme';

// ── Types ─────────────────────────────────────────────────────────────────────
type IoniconName = keyof typeof Ionicons.glyphMap;

interface MedDose {
    id: string;
    name: string;
    dose: string;
    time: string;
    timeSort: number; // 24h for sorting
    taken: boolean;
    color: string;
    icon: IoniconName;
}

// ── Sample Data ───────────────────────────────────────────────────────────────
// Key = "YYYY-MM-DD"
const SCHEDULE_DATA: Record<string, MedDose[]> = {
    [fmt(today(0))]: [
        { id: '1', name: 'Amoxicillin', dose: '500mg · 1 capsule', time: '8:00 AM', timeSort: 8, taken: true, color: '#22C55E', icon: 'medical-outline' },
        { id: '2', name: 'Ibuprofen', dose: '400mg · 1 tablet', time: '1:00 PM', timeSort: 13, taken: false, color: '#3B82F6', icon: 'medkit-outline' },
        { id: '3', name: 'Vitamin D3', dose: '1000 IU · 1 softgel', time: '8:00 PM', timeSort: 20, taken: false, color: '#F59E0B', icon: 'sunny-outline' },
    ],
    [fmt(today(-1))]: [
        { id: '4', name: 'Amoxicillin', dose: '500mg · 1 capsule', time: '8:00 AM', timeSort: 8, taken: true, color: '#22C55E', icon: 'medical-outline' },
        { id: '5', name: 'Ibuprofen', dose: '400mg · 1 tablet', time: '1:00 PM', timeSort: 13, taken: true, color: '#3B82F6', icon: 'medkit-outline' },
        { id: '6', name: 'Vitamin D3', dose: '1000 IU · 1 softgel', time: '8:00 PM', timeSort: 20, taken: true, color: '#F59E0B', icon: 'sunny-outline' },
    ],
    [fmt(today(-2))]: [
        { id: '7', name: 'Amoxicillin', dose: '500mg · 1 capsule', time: '8:00 AM', timeSort: 8, taken: true, color: '#22C55E', icon: 'medical-outline' },
        { id: '8', name: 'Ibuprofen', dose: '400mg · 1 tablet', time: '1:00 PM', timeSort: 13, taken: false, color: '#3B82F6', icon: 'medkit-outline' },
        { id: '9', name: 'Vitamin D3', dose: '1000 IU · 1 softgel', time: '8:00 PM', timeSort: 20, taken: true, color: '#F59E0B', icon: 'sunny-outline' },
    ],
    [fmt(today(2))]: [
        { id: '10', name: 'Amoxicillin', dose: '500mg · 1 capsule', time: '8:00 AM', timeSort: 8, taken: false, color: '#22C55E', icon: 'medical-outline' },
        { id: '11', name: 'Vitamin D3', dose: '1000 IU · 1 softgel', time: '8:00 PM', timeSort: 20, taken: false, color: '#F59E0B', icon: 'sunny-outline' },
    ],
    [fmt(today(4))]: [
        { id: '12', name: 'Ibuprofen', dose: '400mg · 1 tablet', time: '1:00 PM', timeSort: 13, taken: false, color: '#3B82F6', icon: 'medkit-outline' },
        { id: '13', name: 'Vitamin D3', dose: '1000 IU · 1 softgel', time: '8:00 PM', timeSort: 20, taken: false, color: '#F59E0B', icon: 'sunny-outline' },
    ],
};

// ── Date Helpers ──────────────────────────────────────────────────────────────
function today(offset = 0): Date {
    const d = new Date();
    d.setDate(d.getDate() + offset);
    return d;
}

function fmt(d: Date): string {
    return d.toISOString().split('T')[0];
}

function getDaysInMonth(year: number, month: number) {
    return new Date(year, month + 1, 0).getDate();
}

function getFirstDayOfMonth(year: number, month: number) {
    return new Date(year, month, 1).getDay();
}

const MONTHS = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
];
const DAY_LABELS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

// ── Dot indicator for calendar cells ─────────────────────────────────────────
function DayDots({ dateKey, C }: { dateKey: string; C: typeof Colors.light }) {
    const doses = SCHEDULE_DATA[dateKey];
    if (!doses) return null;
    const allTaken = doses.every(d => d.taken);
    const anyTaken = doses.some(d => d.taken);
    const dotColor = allTaken ? C.accent : anyTaken ? '#F59E0B' : '#EF4444';
    return (
        <View style={{ width: 5, height: 5, borderRadius: 3, backgroundColor: dotColor, marginTop: 2 }} />
    );
}

// ── Timeline Dose Card ────────────────────────────────────────────────────────
function DoseCard({ dose, C }: { dose: MedDose; C: typeof Colors.light }) {
    return (
        <View style={doseStyles.row}>
            {/* Time label */}
            <View style={doseStyles.timeCol}>
                <Text style={[doseStyles.time, { color: C.textMuted }]}>{dose.time}</Text>
            </View>

            {/* Line + dot */}
            <View style={doseStyles.lineCol}>
                <View style={[doseStyles.dot, { backgroundColor: dose.taken ? dose.color : C.border, borderColor: dose.color }]} />
                <View style={[doseStyles.line, { backgroundColor: C.borderLight }]} />
            </View>

            {/* Card */}
            <View style={[doseStyles.card, { backgroundColor: C.surface, borderColor: C.border }]}>
                <View style={[doseStyles.colorBar, { backgroundColor: dose.color }]} />
                <View style={[doseStyles.iconWrap, { backgroundColor: dose.color + '22' }]}>
                    <Ionicons name={dose.icon} size={18} color={dose.color} />
                </View>
                <View style={doseStyles.info}>
                    <Text style={[doseStyles.name, { color: C.text }]}>{dose.name}</Text>
                    <Text style={[doseStyles.doseText, { color: C.textSecondary }]}>{dose.dose}</Text>
                </View>
                <TouchableOpacity
                    style={[
                        doseStyles.checkBtn,
                        { backgroundColor: dose.taken ? dose.color : C.backgroundAlt },
                    ]}
                >
                    <Ionicons
                        name={dose.taken ? 'checkmark' : 'ellipse-outline'}
                        size={16}
                        color={dose.taken ? '#fff' : C.textMuted}
                    />
                </TouchableOpacity>
            </View>
        </View>
    );
}

const doseStyles = StyleSheet.create({
    row: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 12 },
    timeCol: { width: 58, paddingTop: 14, alignItems: 'flex-end', paddingRight: 8 },
    time: { fontSize: 11, fontWeight: '500' },
    lineCol: { alignItems: 'center', width: 20 },
    dot: {
        width: 12, height: 12, borderRadius: 6,
        borderWidth: 2, marginTop: 10, zIndex: 1,
    },
    line: { width: 2, flex: 1, marginTop: 2 },
    card: {
        flex: 1, flexDirection: 'row', alignItems: 'center',
        borderRadius: Radius.lg, borderWidth: 0.5,
        padding: Spacing.sm, gap: 10, overflow: 'hidden',
        marginLeft: 8,
    },
    colorBar: {
        position: 'absolute', left: 0, top: 0, bottom: 0, width: 3,
        borderTopLeftRadius: Radius.lg, borderBottomLeftRadius: Radius.lg,
    },
    iconWrap: {
        width: 36, height: 36, borderRadius: Radius.md,
        alignItems: 'center', justifyContent: 'center',
    },
    info: { flex: 1 },
    name: { fontSize: 14, fontWeight: '600' },
    doseText: { fontSize: 12, marginTop: 1 },
    checkBtn: {
        width: 32, height: 32, borderRadius: Radius.full,
        alignItems: 'center', justifyContent: 'center',
    },
});

// ── Screen ────────────────────────────────────────────────────────────────────
export default function ScheduleScreen() {
    const scheme = useColorScheme();
    const isDark = scheme === 'dark';
    const C = Colors[isDark ? 'dark' : 'light'];
    const insets = useSafeAreaInsets();

    const now = new Date();
    const [viewYear, setViewYear] = useState(now.getFullYear());
    const [viewMonth, setViewMonth] = useState(now.getMonth());
    const [selected, setSelected] = useState(fmt(now));

    // Calendar grid
    const daysInMonth = getDaysInMonth(viewYear, viewMonth);
    const firstDay = getFirstDayOfMonth(viewYear, viewMonth);
    const cells = Array.from({ length: firstDay + daysInMonth }, (_, i) =>
        i < firstDay ? null : i - firstDay + 1
    );
    // Pad to complete last row
    while (cells.length % 7 !== 0) cells.push(null);

    function prevMonth() {
        if (viewMonth === 0) { setViewYear(y => y - 1); setViewMonth(11); }
        else setViewMonth(m => m - 1);
    }
    function nextMonth() {
        if (viewMonth === 11) { setViewYear(y => y + 1); setViewMonth(0); }
        else setViewMonth(m => m + 1);
    }

    const selectedDoses = (SCHEDULE_DATA[selected] ?? []).sort((a, b) => a.timeSort - b.timeSort);
    const takenCount = selectedDoses.filter(d => d.taken).length;
    const totalCount = selectedDoses.length;

    const selectedDate = new Date(selected + 'T12:00:00');
    const isToday = selected === fmt(now);
    const isPast = selectedDate < now && !isToday;

    return (
        <View style={[{ flex: 1, backgroundColor: C.backgroundAlt }, { paddingTop: insets.top }]}>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.scroll}>

                {/* ── Header ── */}
                <View style={s.header}>
                    <Text style={[s.headerTitle, { color: C.text }]}>Schedule</Text>
                    <TouchableOpacity style={[s.todayBtn, { backgroundColor: C.accentLight }]}
                        onPress={() => { setSelected(fmt(now)); setViewYear(now.getFullYear()); setViewMonth(now.getMonth()); }}
                    >
                        <Text style={[s.todayBtnText, { color: C.accent }]}>Today</Text>
                    </TouchableOpacity>
                </View>

                {/* ── Calendar Card ── */}
                <View style={[s.calCard, { backgroundColor: C.surface, borderColor: C.border }]}>

                    {/* Month nav */}
                    <View style={s.monthNav}>
                        <TouchableOpacity onPress={prevMonth} style={s.navBtn}>
                            <Ionicons name="chevron-back" size={18} color={C.icon} />
                        </TouchableOpacity>
                        <Text style={[s.monthLabel, { color: C.text }]}>
                            {MONTHS[viewMonth]} {viewYear}
                        </Text>
                        <TouchableOpacity onPress={nextMonth} style={s.navBtn}>
                            <Ionicons name="chevron-forward" size={18} color={C.icon} />
                        </TouchableOpacity>
                    </View>

                    {/* Day labels */}
                    <View style={s.dayLabelRow}>
                        {DAY_LABELS.map(d => (
                            <Text key={d} style={[s.dayLabelText, { color: C.textMuted }]}>{d}</Text>
                        ))}
                    </View>

                    {/* Grid */}
                    <View style={s.grid}>
                        {cells.map((day, idx) => {
                            if (!day) return <View key={`empty-${idx}`} style={s.cell} />;

                            const cellDate = fmt(new Date(viewYear, viewMonth, day));
                            const isSelected = cellDate === selected;
                            const isTodayCell = cellDate === fmt(now);
                            const hasDoses = !!SCHEDULE_DATA[cellDate];

                            return (
                                <TouchableOpacity
                                    key={cellDate}
                                    style={[
                                        s.cell,
                                        isSelected && [s.cellSelected, { backgroundColor: C.accent }],
                                        !isSelected && isTodayCell && s.cellToday,
                                        !isSelected && isTodayCell && { borderColor: C.accent },
                                    ]}
                                    onPress={() => setSelected(cellDate)}
                                >
                                    <Text style={[
                                        s.cellText,
                                        { color: isSelected ? '#fff' : isTodayCell ? C.accent : C.text },
                                        isTodayCell && { fontWeight: '700' },
                                    ]}>
                                        {day}
                                    </Text>
                                    {!isSelected && hasDoses && (
                                        <DayDots dateKey={cellDate} C={C} />
                                    )}
                                    {isSelected && hasDoses && (
                                        <View style={{ width: 5, height: 5, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.6)', marginTop: 2 }} />
                                    )}
                                </TouchableOpacity>
                            );
                        })}
                    </View>

                    {/* Legend */}
                    <View style={[s.legend, { borderTopColor: C.borderLight }]}>
                        {[
                            { color: C.accent, label: 'All taken' },
                            { color: '#F59E0B', label: 'Partial' },
                            { color: '#EF4444', label: 'Missed' },
                        ].map(l => (
                            <View key={l.label} style={s.legendItem}>
                                <View style={[s.legendDot, { backgroundColor: l.color }]} />
                                <Text style={[s.legendText, { color: C.textMuted }]}>{l.label}</Text>
                            </View>
                        ))}
                    </View>
                </View>

                {/* ── Selected Day Header ── */}
                <View style={s.dayHeader}>
                    <View>
                        <Text style={[s.dayTitle, { color: C.text }]}>
                            {isToday
                                ? 'Today'
                                : selectedDate.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}
                        </Text>
                        {totalCount > 0 && (
                            <Text style={[s.daySub, { color: C.textSecondary }]}>
                                {takenCount} of {totalCount} doses taken
                            </Text>
                        )}
                    </View>
                    {totalCount > 0 && (
                        <View style={[s.progressPill, { backgroundColor: C.accentLight }]}>
                            <Text style={[s.progressPillText, { color: C.accent }]}>
                                {Math.round((takenCount / totalCount) * 100)}%
                            </Text>
                        </View>
                    )}
                </View>

                {/* ── Timeline ── */}
                {totalCount > 0 ? (
                    <View style={s.timeline}>
                        {selectedDoses.map((dose, i) => (
                            <DoseCard key={dose.id} dose={dose} C={C} />
                        ))}
                    </View>
                ) : (
                    <View style={[s.emptyCard, { backgroundColor: C.surface, borderColor: C.border }]}>
                        <View style={[s.emptyIcon, { backgroundColor: C.accentLight }]}>
                            <Ionicons name="calendar-outline" size={28} color={C.accent} />
                        </View>
                        <Text style={[s.emptyTitle, { color: C.text }]}>No medications scheduled</Text>
                        <Text style={[s.emptySub, { color: C.textSecondary }]}>
                            {isPast
                                ? 'No medications were recorded for this day.'
                                : 'Tap + to add a medication for this day.'}
                        </Text>
                    </View>
                )}

            </ScrollView>

            {/* ── FAB ── */}
            <TouchableOpacity
                style={[s.fab, { bottom: insets.bottom + 72, backgroundColor: C.accent }]}
                activeOpacity={0.85}
            >
                <Ionicons name="add" size={28} color="#fff" />
            </TouchableOpacity>
        </View>
    );
}

// ── Styles ────────────────────────────────────────────────────────────────────
const s = StyleSheet.create({
    scroll: { paddingHorizontal: Spacing.md, paddingBottom: 120 },

    header: {
        flexDirection: 'row', alignItems: 'center',
        justifyContent: 'space-between',
        marginTop: Spacing.md, marginBottom: Spacing.lg,
    },
    headerTitle: { fontSize: 24, fontWeight: '700' },
    todayBtn: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: Radius.full },
    todayBtnText: { fontSize: 13, fontWeight: '600' },

    // Calendar
    calCard: { borderRadius: Radius.xl, borderWidth: 0.5, marginBottom: Spacing.lg, overflow: 'hidden' },

    monthNav: {
        flexDirection: 'row', alignItems: 'center',
        justifyContent: 'space-between', padding: Spacing.md,
    },
    navBtn: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
    monthLabel: { fontSize: 16, fontWeight: '700' },

    dayLabelRow: {
        flexDirection: 'row', paddingHorizontal: Spacing.sm,
        marginBottom: 4,
    },
    dayLabelText: {
        flex: 1, textAlign: 'center', fontSize: 11,
        fontWeight: '600', letterSpacing: 0.3,
    },

    grid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: Spacing.sm, paddingBottom: Spacing.sm },
    cell: {
        width: `${100 / 7}%`, aspectRatio: 1,
        alignItems: 'center', justifyContent: 'center',
        borderRadius: Radius.md, borderWidth: 1, borderColor: 'transparent',
    },
    cellSelected: { borderRadius: Radius.full },
    cellToday: { borderWidth: 1.5, borderRadius: Radius.full },
    cellText: { fontSize: 13, fontWeight: '500' },

    legend: {
        flexDirection: 'row', justifyContent: 'center', gap: 20,
        paddingVertical: 10, borderTopWidth: 0.5,
    },
    legendItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
    legendDot: { width: 7, height: 7, borderRadius: 4 },
    legendText: { fontSize: 11 },

    // Day header
    dayHeader: {
        flexDirection: 'row', alignItems: 'center',
        justifyContent: 'space-between', marginBottom: Spacing.md,
    },
    dayTitle: { fontSize: 17, fontWeight: '700' },
    daySub: { fontSize: 13, marginTop: 2 },
    progressPill: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: Radius.full },
    progressPillText: { fontSize: 14, fontWeight: '700' },

    // Timeline
    timeline: { paddingBottom: 8 },

    // Empty
    emptyCard: {
        borderRadius: Radius.lg, borderWidth: 0.5,
        padding: Spacing.xl, alignItems: 'center', gap: Spacing.sm,
    },
    emptyIcon: {
        width: 60, height: 60, borderRadius: Radius.full,
        alignItems: 'center', justifyContent: 'center', marginBottom: 4,
    },
    emptyTitle: { fontSize: 16, fontWeight: '700', textAlign: 'center' },
    emptySub: { fontSize: 13, textAlign: 'center', lineHeight: 20 },

    // FAB
    fab: {
        position: 'absolute', right: Spacing.lg,
        width: 56, height: 56, borderRadius: Radius.full,
        alignItems: 'center', justifyContent: 'center',
        shadowColor: '#22C55E', shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.4, shadowRadius: 10, elevation: 8,
    },
});