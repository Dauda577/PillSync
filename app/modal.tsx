import {
  StyleSheet,
  ScrollView,
  View,
  Text,
  TouchableOpacity,
  useColorScheme,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Switch,
} from 'react-native';
import { useState } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { useNotifications } from '@/components/notifications';

// ── Types ─────────────────────────────────────────────────────────────────────
type IoniconName = keyof typeof Ionicons.glyphMap;

type PillType = 'Capsule' | 'Tablet' | 'Liquid' | 'Injection';
type FreqType = 'Once daily' | 'Twice daily' | '3x daily' | 'Custom';
type DoseUnit = 'mg' | 'ml' | 'IU' | 'mcg';

interface ContainerSlot {
  id: number;
  label: string;
  color: string;
  occupied: boolean;
  currentMed?: string;
}

interface FormState {
  // Step 1
  container: number | null;

  // Step 2
  medName: string;
  dosageAmt: string;
  dosageUnit: DoseUnit;
  pillType: PillType;
  pillCount: string;
  lowAlert: string;

  // Step 3
  frequency: FreqType;
  times: string[];
  startDate: string;
  hasEndDate: boolean;
  endDate: string;
  withFood: boolean;
  notes: string;
}

// ── Static Data ───────────────────────────────────────────────────────────────
const CONTAINERS: ContainerSlot[] = [
  { id: 1, label: 'Container 1', color: '#22C55E', occupied: true, currentMed: 'Amoxicillin' },
  { id: 2, label: 'Container 2', color: '#3B82F6', occupied: true, currentMed: 'Ibuprofen' },
  { id: 3, label: 'Container 3', color: '#F59E0B', occupied: false },
];

const PILL_TYPES: { type: PillType; icon: IoniconName }[] = [
  { type: 'Capsule', icon: 'medical-outline' },
  { type: 'Tablet', icon: 'medkit-outline' },
  { type: 'Liquid', icon: 'water-outline' },
  { type: 'Injection', icon: 'bandage-outline' },
];

const DOSE_UNITS: DoseUnit[] = ['mg', 'ml', 'IU', 'mcg'];
const FREQUENCIES: FreqType[] = ['Once daily', 'Twice daily', '3x daily', 'Custom'];

const DEFAULT_TIMES: Record<FreqType, string[]> = {
  'Once daily': ['8:00 AM'],
  'Twice daily': ['8:00 AM', '8:00 PM'],
  '3x daily': ['8:00 AM', '2:00 PM', '8:00 PM'],
  'Custom': ['8:00 AM'],
};

const STEP_TITLES = [
  'Select Container',
  'Medication Details',
  'Schedule',
  'Review & Save',
];

const STEP_ICONS: IoniconName[] = [
  'cube-outline',
  'medical-outline',
  'calendar-outline',
  'checkmark-circle-outline',
];

function todayStr() {
  return new Date().toISOString().split('T')[0];
}

// ── Progress Bar ──────────────────────────────────────────────────────────────
function StepProgress({ step, total, C }: { step: number; total: number; C: typeof Colors.light }) {
  return (
    <View style={progStyles.wrap}>
      {Array.from({ length: total }).map((_, i) => (
        <View
          key={i}
          style={[
            progStyles.seg,
            { backgroundColor: i < step ? C.accent : C.borderLight },
          ]}
        />
      ))}
    </View>
  );
}
const progStyles = StyleSheet.create({
  wrap: { flexDirection: 'row', gap: 4, marginBottom: Spacing.lg },
  seg: { flex: 1, height: 3, borderRadius: 2 },
});

// ── Section Label ─────────────────────────────────────────────────────────────
function SectionLabel({ text, C }: { text: string; C: typeof Colors.light }) {
  return (
    <Text style={[{ fontSize: 11, fontWeight: '600', letterSpacing: 0.8, color: C.textMuted, marginBottom: 8, marginTop: 4 }]}>
      {text.toUpperCase()}
    </Text>
  );
}

// ── Input Field ───────────────────────────────────────────────────────────────
function Field({
  label, value, onChange, placeholder, keyboardType = 'default', C,
}: {
  label: string; value: string; onChange: (v: string) => void;
  placeholder?: string; keyboardType?: 'default' | 'numeric'; C: typeof Colors.light;
}) {
  return (
    <View style={fieldStyles.wrap}>
      <Text style={[fieldStyles.label, { color: C.textSecondary }]}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={C.textMuted}
        keyboardType={keyboardType}
        style={[fieldStyles.input, { backgroundColor: C.surfaceAlt, borderColor: C.border, color: C.text }]}
      />
    </View>
  );
}

function DatePickerField({
  label, value, onChange, C,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  C: typeof Colors.light;
}) {
  const [pickerVisible, setPickerVisible] = useState(false);

  function parseDate(value: string) {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? new Date() : date;
  }

  function formatDate(date: Date) {
    return date.toISOString().split('T')[0];
  }

  function handleChange(event: DateTimePickerEvent, selectedDate?: Date) {
    if (event.type === 'set') {
      const currentDate = selectedDate ?? parseDate(value);
      onChange(formatDate(currentDate));
    }
    if (event.type === 'set' || event.type === 'dismissed') {
      setPickerVisible(false);
    }
  }

  return (
    <View style={fieldStyles.wrap}>
      <Text style={[fieldStyles.label, { color: C.textSecondary }]}>{label}</Text>
      <TouchableOpacity
        onPress={() => setPickerVisible(true)}
        activeOpacity={0.8}
        style={[fieldStyles.input, { backgroundColor: C.surfaceAlt, borderColor: C.border, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }]}
      >
        <Text style={{ color: value ? C.text : C.textMuted, fontSize: 15 }}>{value || 'YYYY-MM-DD'}</Text>
        <Ionicons name="calendar-outline" size={20} color={C.textMuted} />
      </TouchableOpacity>
      {pickerVisible && (
        <DateTimePicker
          value={parseDate(value)}
          mode="date"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={handleChange}
          style={{ width: '100%' }}
        />
      )}
    </View>
  );
}
const fieldStyles = StyleSheet.create({
  wrap: { marginBottom: Spacing.md },
  label: { fontSize: 13, fontWeight: '500', marginBottom: 6 },
  input: {
    borderRadius: Radius.md, borderWidth: 0.5,
    paddingHorizontal: 14, paddingVertical: 12,
    fontSize: 15,
  },
});

// ── Chip Selector ─────────────────────────────────────────────────────────────
function ChipRow<T extends string>({
  options, selected, onSelect, C,
}: {
  options: T[]; selected: T; onSelect: (v: T) => void; C: typeof Colors.light;
}) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: Spacing.md }}>
      {options.map(o => {
        const active = o === selected;
        return (
          <TouchableOpacity
            key={o}
            onPress={() => onSelect(o)}
            style={[
              chipStyles.chip,
              { backgroundColor: active ? C.accent : C.surfaceAlt, borderColor: active ? C.accent : C.border },
            ]}
          >
            <Text style={[chipStyles.chipText, { color: active ? '#fff' : C.textSecondary }]}>{o}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}
const chipStyles = StyleSheet.create({
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: Radius.full, borderWidth: 1 },
  chipText: { fontSize: 13, fontWeight: '500' },
});

// ── Review Row ────────────────────────────────────────────────────────────────
function ReviewRow({ label, value, color, C }: { label: string; value: string; color?: string; C: typeof Colors.light }) {
  return (
    <View style={reviewStyles.row}>
      <Text style={[reviewStyles.label, { color: C.textSecondary }]}>{label}</Text>
      <Text style={[reviewStyles.value, { color: color ?? C.text }]}>{value}</Text>
    </View>
  );
}
const reviewStyles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10 },
  label: { fontSize: 14 },
  value: { fontSize: 14, fontWeight: '600', maxWidth: '55%', textAlign: 'right' },
});

// ── STEP 1 — Container Selection ──────────────────────────────────────────────
function Step1({ form, setForm, C, isDark }: { form: FormState; setForm: React.Dispatch<React.SetStateAction<FormState>>; C: typeof Colors.light; isDark: boolean }) {
  return (
    <View style={{ gap: 12 }}>
      <Text style={[{ fontSize: 14, color: C.textSecondary, marginBottom: 4, lineHeight: 20 }]}>
        Select which container slot to assign this medication to. Each slot in your PillSync device holds one medication.
      </Text>
      {CONTAINERS.map(c => {
        const selected = form.container === c.id;
        return (
          <TouchableOpacity
            key={c.id}
            onPress={() => setForm(f => ({ ...f, container: c.id }))}
            style={[
              contStyles.card,
              {
                backgroundColor: selected ? c.color + '18' : C.surface,
                borderColor: selected ? c.color : C.border,
                borderWidth: selected ? 1.5 : 0.5,
              },
            ]}
            activeOpacity={0.8}
          >
            {/* Left color strip */}
            <View style={[contStyles.strip, { backgroundColor: c.color }]} />

            {/* Icon */}
            <View style={[contStyles.iconWrap, { backgroundColor: c.color + '22' }]}>
              <Ionicons name="cube-outline" size={24} color={c.color} />
            </View>

            {/* Info */}
            <View style={{ flex: 1 }}>
              <Text style={[contStyles.label, { color: C.text }]}>{c.label}</Text>
              <View style={contStyles.statusRow}>
                <View style={[contStyles.statusDot, { backgroundColor: c.occupied ? '#EF4444' : '#22C55E' }]} />
                <Text style={[contStyles.statusText, { color: C.textSecondary }]}>
                  {c.occupied ? `Occupied · ${c.currentMed}` : 'Empty · Available'}
                </Text>
              </View>
            </View>

            {/* Selected check */}
            {selected ? (
              <View style={[contStyles.checkCircle, { backgroundColor: c.color }]}>
                <Ionicons name="checkmark" size={16} color="#fff" />
              </View>
            ) : (
              <View style={[contStyles.emptyCircle, { borderColor: C.border }]} />
            )}
          </TouchableOpacity>
        );
      })}

      {/* Warning if occupied */}
      {form.container !== null && CONTAINERS.find(c => c.id === form.container)?.occupied && (
        <View style={[contStyles.warning, { backgroundColor: isDark ? '#2E1A10' : '#FFF7ED', borderColor: '#F59E0B44' }]}>
          <Ionicons name="warning-outline" size={16} color="#F59E0B" />
          <Text style={[contStyles.warningText, { color: isDark ? '#FCD34D' : '#92400E' }]}>
            This container is currently occupied. Saving will replace the existing medication.
          </Text>
        </View>
      )}
    </View>
  );
}
const contStyles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', borderRadius: Radius.xl, padding: Spacing.md, gap: 14, overflow: 'hidden' },
  strip: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 4 },
  iconWrap: { width: 52, height: 52, borderRadius: Radius.lg, alignItems: 'center', justifyContent: 'center' },
  label: { fontSize: 16, fontWeight: '700', marginBottom: 4 },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  statusDot: { width: 7, height: 7, borderRadius: 4 },
  statusText: { fontSize: 13 },
  checkCircle: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  emptyCircle: { width: 28, height: 28, borderRadius: 14, borderWidth: 1.5 },
  warning: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, borderRadius: Radius.md, borderWidth: 1, padding: 12 },
  warningText: { flex: 1, fontSize: 13, lineHeight: 18 },
});

// ── STEP 2 — Medication Details ───────────────────────────────────────────────
function Step2({ form, setForm, C }: { form: FormState; setForm: React.Dispatch<React.SetStateAction<FormState>>; C: typeof Colors.light }) {
  return (
    <View>
      <SectionLabel text="Medication" C={C} />
      <Field label="Medication Name" value={form.medName} onChange={v => setForm(f => ({ ...f, medName: v }))} placeholder="e.g. Amoxicillin" C={C} />

      <SectionLabel text="Dosage" C={C} />
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <View style={{ flex: 2 }}>
          <Field label="Amount" value={form.dosageAmt} onChange={v => setForm(f => ({ ...f, dosageAmt: v }))} placeholder="e.g. 500" keyboardType="numeric" C={C} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[fieldStyles.label, { color: C.textSecondary }]}>Unit</Text>
          <View style={{ gap: 4 }}>
            {DOSE_UNITS.map(u => (
              <TouchableOpacity
                key={u}
                onPress={() => setForm(f => ({ ...f, dosageUnit: u }))}
                style={[
                  { paddingVertical: 6, paddingHorizontal: 12, borderRadius: Radius.md, borderWidth: 0.5, alignItems: 'center' },
                  { backgroundColor: form.dosageUnit === u ? C.accent : C.surfaceAlt, borderColor: form.dosageUnit === u ? C.accent : C.border },
                ]}
              >
                <Text style={{ fontSize: 13, fontWeight: '600', color: form.dosageUnit === u ? '#fff' : C.textSecondary }}>{u}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </View>

      <SectionLabel text="Type" C={C} />
      <View style={{ flexDirection: 'row', gap: 8, marginBottom: Spacing.md }}>
        {PILL_TYPES.map(p => {
          const active = form.pillType === p.type;
          return (
            <TouchableOpacity
              key={p.type}
              onPress={() => setForm(f => ({ ...f, pillType: p.type }))}
              style={[
                typeStyles.card,
                { backgroundColor: active ? C.accent : C.surfaceAlt, borderColor: active ? C.accent : C.border },
              ]}
            >
              <Ionicons name={p.icon} size={20} color={active ? '#fff' : C.textSecondary} />
              <Text style={[typeStyles.label, { color: active ? '#fff' : C.textSecondary }]}>{p.type}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <SectionLabel text="Container Stock" C={C} />
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <View style={{ flex: 1 }}>
          <Field label="Pills Loaded" value={form.pillCount} onChange={v => setForm(f => ({ ...f, pillCount: v }))} placeholder="e.g. 30" keyboardType="numeric" C={C} />
        </View>
        <View style={{ flex: 1 }}>
          <Field label="Low Stock Alert" value={form.lowAlert} onChange={v => setForm(f => ({ ...f, lowAlert: v }))} placeholder="e.g. 5" keyboardType="numeric" C={C} />
        </View>
      </View>
    </View>
  );
}
const typeStyles = StyleSheet.create({
  card: { flex: 1, alignItems: 'center', gap: 6, paddingVertical: 12, borderRadius: Radius.lg, borderWidth: 0.5 },
  label: { fontSize: 11, fontWeight: '600' },
});

// ── STEP 3 — Schedule ─────────────────────────────────────────────────────────
function Step3({ form, setForm, C }: { form: FormState; setForm: React.Dispatch<React.SetStateAction<FormState>>; C: typeof Colors.light }) {
  function setFreq(f: FreqType) {
    setForm(prev => ({ ...prev, frequency: f, times: DEFAULT_TIMES[f] }));
  }

  return (
    <View>
      <SectionLabel text="Frequency" C={C} />
      <ChipRow options={FREQUENCIES} selected={form.frequency} onSelect={setFreq} C={C} />

      <SectionLabel text="Dispense Times" C={C} />
      {form.times.map((t, i) => (
        <View key={i} style={[timeStyles.timeRow, { backgroundColor: C.surfaceAlt, borderColor: C.border }]}>
          <View style={[timeStyles.timeIcon, { backgroundColor: C.accentLight }]}>
            <Ionicons name="time-outline" size={16} color={C.accent} />
          </View>
          <Text style={[timeStyles.timeText, { color: C.text }]}>Dose {i + 1}</Text>
          <View style={[timeStyles.timePill, { backgroundColor: C.surface, borderColor: C.border }]}>
            <Text style={[timeStyles.timePillText, { color: C.accent }]}>{t}</Text>
          </View>
        </View>
      ))}
      {form.frequency === 'Custom' && (
        <TouchableOpacity
          style={[timeStyles.addTime, { borderColor: C.accent }]}
          onPress={() => setForm(f => ({ ...f, times: [...f.times, '12:00 PM'] }))}
        >
          <Ionicons name="add" size={16} color={C.accent} />
          <Text style={[{ fontSize: 13, fontWeight: '600', color: C.accent }]}>Add Time</Text>
        </TouchableOpacity>
      )}

      <SectionLabel text="Duration" C={C} />
      <DatePickerField label="Start Date" value={form.startDate} onChange={v => setForm(f => ({ ...f, startDate: v }))} C={C} />

      <View style={[{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: Spacing.md }]}>
        <Text style={{ fontSize: 13, fontWeight: '500', color: C.textSecondary }}>Set End Date</Text>
        <Switch
          value={form.hasEndDate}
          onValueChange={v => setForm(f => ({ ...f, hasEndDate: v }))}
          trackColor={{ false: C.border, true: C.accentMid }}
          thumbColor={C.accent}
        />
      </View>

      {form.hasEndDate && (
        <DatePickerField label="End Date" value={form.endDate} onChange={v => setForm(f => ({ ...f, endDate: v }))} C={C} />
      )}

      <SectionLabel text="Instructions" C={C} />
      <View style={[{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: Spacing.md }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Ionicons name="restaurant-outline" size={16} color={C.textSecondary} />
          <Text style={{ fontSize: 13, fontWeight: '500', color: C.textSecondary }}>Take with food</Text>
        </View>
        <Switch
          value={form.withFood}
          onValueChange={v => setForm(f => ({ ...f, withFood: v }))}
          trackColor={{ false: C.border, true: C.accentMid }}
          thumbColor={C.accent}
        />
      </View>

      <Text style={[fieldStyles.label, { color: C.textSecondary }]}>Additional Notes</Text>
      <TextInput
        value={form.notes}
        onChangeText={v => setForm(f => ({ ...f, notes: v }))}
        placeholder="e.g. Avoid dairy 2 hours before"
        placeholderTextColor={C.textMuted}
        multiline
        numberOfLines={3}
        style={[
          fieldStyles.input,
          { backgroundColor: C.surfaceAlt, borderColor: C.border, color: C.text, height: 80, textAlignVertical: 'top' },
        ]}
      />
    </View>
  );
}
const timeStyles = StyleSheet.create({
  timeRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    borderRadius: Radius.lg, borderWidth: 0.5,
    padding: 12, marginBottom: 8,
  },
  timeIcon: { width: 32, height: 32, borderRadius: Radius.md, alignItems: 'center', justifyContent: 'center' },
  timeText: { flex: 1, fontSize: 14, fontWeight: '500' },
  timePill: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: Radius.full, borderWidth: 0.5 },
  timePillText: { fontSize: 13, fontWeight: '600' },
  addTime: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, borderRadius: Radius.lg, borderWidth: 1.5, borderStyle: 'dashed', paddingVertical: 12, marginBottom: Spacing.md },
});

// ── STEP 4 — Review ───────────────────────────────────────────────────────────
function Step4({ form, C, isDark }: { form: FormState; C: typeof Colors.light; isDark: boolean }) {
  const container = CONTAINERS.find(c => c.id === form.container);

  return (
    <View style={{ gap: 12 }}>
      {/* Container badge */}
      <View style={[revStyles.containerBadge, { backgroundColor: (container?.color ?? C.accent) + '18', borderColor: (container?.color ?? C.accent) + '44' }]}>
        <View style={[revStyles.containerIcon, { backgroundColor: (container?.color ?? C.accent) + '22' }]}>
          <Ionicons name="cube-outline" size={24} color={container?.color ?? C.accent} />
        </View>
        <View>
          <Text style={[{ fontSize: 12, color: C.textMuted }]}>Assigned to</Text>
          <Text style={[{ fontSize: 16, fontWeight: '700', color: container?.color ?? C.accent }]}>{container?.label}</Text>
        </View>
        <View style={[revStyles.slotTag, { backgroundColor: container?.color ?? C.accent }]}>
          <Text style={{ fontSize: 12, fontWeight: '700', color: '#fff' }}>SLOT {form.container}</Text>
        </View>
      </View>

      {/* Med details */}
      <View style={[revStyles.section, { backgroundColor: C.surface, borderColor: C.border }]}>
        <Text style={[revStyles.sectionTitle, { color: C.text }]}>Medication</Text>
        <View style={revStyles.divider} />
        <ReviewRow label="Name" value={form.medName || '—'} C={C} />
        <ReviewRow label="Dosage" value={`${form.dosageAmt || '—'} ${form.dosageUnit}`} C={C} />
        <ReviewRow label="Type" value={form.pillType} C={C} />
        <ReviewRow label="Stock" value={`${form.pillCount || '—'} pills`} C={C} />
        <ReviewRow label="Low Alert" value={`${form.lowAlert || '—'} pills remaining`} C={C} />
      </View>

      {/* Schedule */}
      <View style={[revStyles.section, { backgroundColor: C.surface, borderColor: C.border }]}>
        <Text style={[revStyles.sectionTitle, { color: C.text }]}>Schedule</Text>
        <View style={revStyles.divider} />
        <ReviewRow label="Frequency" value={form.frequency} C={C} />
        <ReviewRow label="Times" value={form.times.join(' · ')} C={C} color={C.accent} />
        <ReviewRow label="Start Date" value={form.startDate || '—'} C={C} />
        {form.hasEndDate && (
          <ReviewRow label="End Date" value={form.endDate || '—'} C={C} />
        )}
        <ReviewRow label="With Food" value={form.withFood ? 'Yes' : 'No'} C={C} />
        {form.notes ? (
          <ReviewRow label="Notes" value={form.notes} C={C} />
        ) : null}
      </View>

      {/* Sync notice */}
      <View style={[revStyles.syncNote, { backgroundColor: isDark ? '#1A2E1F' : '#F0FDF4', borderColor: C.accent + '33' }]}>
        <Ionicons name="wifi-outline" size={18} color={C.accent} />
        <Text style={[{ flex: 1, fontSize: 13, lineHeight: 18, color: C.textSecondary }]}>
          Saving will sync this medication to your PillSync device. Make sure your device is powered on and within range.
        </Text>
      </View>
    </View>
  );
}
const revStyles = StyleSheet.create({
  containerBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    borderRadius: Radius.xl, borderWidth: 1, padding: Spacing.md,
  },
  containerIcon: { width: 48, height: 48, borderRadius: Radius.lg, alignItems: 'center', justifyContent: 'center' },
  slotTag: { marginLeft: 'auto', paddingHorizontal: 10, paddingVertical: 4, borderRadius: Radius.full },
  section: { borderRadius: Radius.lg, borderWidth: 0.5, padding: Spacing.md },
  sectionTitle: { fontSize: 14, fontWeight: '700', marginBottom: 8 },
  divider: { height: 0.5, backgroundColor: '#E2E8F0', marginBottom: 4 },
  syncNote: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, borderRadius: Radius.lg, borderWidth: 1, padding: 14 },
});

// ── SCREEN ────────────────────────────────────────────────────────────────────
const TOTAL_STEPS = 4;

export default function AddMedicineModal() {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  const C = Colors[isDark ? 'dark' : 'light'];
  const insets = useSafeAreaInsets();

  const { showToast, showInApp } = useNotifications();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState<FormState>({
    container: null,
    medName: '',
    dosageAmt: '',
    dosageUnit: 'mg',
    pillType: 'Capsule',
    pillCount: '',
    lowAlert: '',
    frequency: 'Once daily',
    times: ['8:00 AM'],
    startDate: todayStr(),
    hasEndDate: false,
    endDate: '',
    withFood: false,
    notes: '',
  });

  function canAdvance() {
    if (step === 1) return form.container !== null;
    if (step === 2) return form.medName.trim() !== '' && form.dosageAmt.trim() !== '' && form.pillCount.trim() !== '';
    if (step === 3) return form.startDate.trim() !== '';
    return true;
  }

  function handleNext() {
    if (step < TOTAL_STEPS) setStep(s => s + 1);
    else {
      showToast('Medication saved', 'success');
      showInApp('Saved', 'Your medication has been added to PillSync.', 'success');
      router.back();
    }
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: C.backgroundAlt }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      {/* ── Header ── */}
      <View style={[screenStyles.header, { paddingTop: insets.top + 8, backgroundColor: C.surface, borderBottomColor: C.border }]}>
        <TouchableOpacity onPress={() => step > 1 ? setStep(s => s - 1) : router.back()} style={screenStyles.backBtn}>
          <Ionicons name={step > 1 ? 'arrow-back' : 'close'} size={20} color={C.icon} />
        </TouchableOpacity>

        <View style={{ alignItems: 'center' }}>
          <Text style={[screenStyles.headerStep, { color: C.textMuted }]}>Step {step} of {TOTAL_STEPS}</Text>
          <Text style={[screenStyles.headerTitle, { color: C.text }]}>{STEP_TITLES[step - 1]}</Text>
        </View>

        {/* Step icon */}
        <View style={[screenStyles.stepIcon, { backgroundColor: C.accentLight }]}>
          <Ionicons name={STEP_ICONS[step - 1]} size={18} color={C.accent} />
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[screenStyles.scroll, { paddingBottom: insets.bottom + 100 }]}
        keyboardShouldPersistTaps="handled"
      >
        <StepProgress step={step} total={TOTAL_STEPS} C={C} />

        {step === 1 && <Step1 form={form} setForm={setForm} C={C} isDark={isDark} />}
        {step === 2 && <Step2 form={form} setForm={setForm} C={C} />}
        {step === 3 && <Step3 form={form} setForm={setForm} C={C} />}
        {step === 4 && <Step4 form={form} C={C} isDark={isDark} />}
      </ScrollView>

      {/* ── Bottom CTA ── */}
      <View style={[screenStyles.footer, { paddingBottom: insets.bottom + 16, backgroundColor: C.surface, borderTopColor: C.border }]}>
        <TouchableOpacity
          onPress={handleNext}
          disabled={!canAdvance()}
          style={[
            screenStyles.nextBtn,
            { backgroundColor: canAdvance() ? C.accent : C.borderLight },
          ]}
          activeOpacity={0.85}
        >
          <Text style={[screenStyles.nextBtnText, { color: canAdvance() ? '#fff' : C.textMuted }]}>
            {step === TOTAL_STEPS ? 'Save & Sync to Device' : 'Continue'}
          </Text>
          <Ionicons
            name={step === TOTAL_STEPS ? 'wifi-outline' : 'arrow-forward'}
            size={18}
            color={canAdvance() ? '#fff' : C.textMuted}
          />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────
const screenStyles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.md,
    borderBottomWidth: 0.5,
  },
  backBtn: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  headerStep: { fontSize: 11, fontWeight: '600', letterSpacing: 0.5 },
  headerTitle: { fontSize: 16, fontWeight: '700', marginTop: 2 },
  stepIcon: { width: 36, height: 36, borderRadius: Radius.full, alignItems: 'center', justifyContent: 'center' },

  scroll: { paddingHorizontal: Spacing.md, paddingTop: Spacing.lg },

  footer: {
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.md,
    borderTopWidth: 0.5,
  },
  nextBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
    borderRadius: Radius.xl,
  },
  nextBtnText: { fontSize: 16, fontWeight: '700' },
});