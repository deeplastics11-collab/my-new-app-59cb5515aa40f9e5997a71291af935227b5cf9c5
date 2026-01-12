/**
 * DFMS Fleet Pro - Daily Vehicle Check Screen
 * @author Deon (Mr.Deee)
 * @copyright 2026 DFMS Fleet Pro. All rights reserved.
 * @version 1.0.0
 */
import { Ionicons } from '@expo/vector-icons';
import { format } from 'date-fns';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useState } from 'react';
import {
    Alert,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import Animated, {
    FadeIn,
    FadeInDown,
    FadeInUp,
    useAnimatedStyle,
    useSharedValue,
    withSpring,
} from 'react-native-reanimated';

import { HorizontalBar } from '@/components/ui/Charts';
import { ModernButton } from '@/components/ui/ModernButton';
import {
    BorderRadius,
    Colors,
    GradientColors,
    Shadows,
    Spacing,
    Typography,
} from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { checkStorage } from '@/utils/storage';
import { router } from 'expo-router';

type CheckKey = 'brakes' | 'lights' | 'tires' | 'fluids' | 'mirrors' | 'wipers' | 'horn' | 'seatbelts';

interface CheckItem {
  key: CheckKey;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  description: string;
}

const checkItems: CheckItem[] = [
  { key: 'brakes', label: 'Brakes', icon: 'disc', description: 'Test brake response and pedal feel' },
  { key: 'lights', label: 'Lights', icon: 'bulb', description: 'Check all lights and indicators' },
  { key: 'tires', label: 'Tires', icon: 'ellipse', description: 'Check pressure and tread depth' },
  { key: 'fluids', label: 'Fluids', icon: 'water', description: 'Oil, coolant, brake fluid levels' },
  { key: 'mirrors', label: 'Mirrors', icon: 'eye', description: 'Check visibility and cleanliness' },
  { key: 'wipers', label: 'Wipers', icon: 'rainy', description: 'Test wiper function and condition' },
  { key: 'horn', label: 'Horn', icon: 'volume-high', description: 'Test horn sound and response' },
  { key: 'seatbelts', label: 'Seatbelts', icon: 'ribbon', description: 'Check all seatbelt mechanisms' },
];

export default function DailyCheckScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  
  const [checks, setChecks] = useState<Record<CheckKey, boolean | null>>({
    brakes: null,
    lights: null,
    tires: null,
    fluids: null,
    mirrors: null,
    wipers: null,
    horn: null,
    seatbelts: null,
  });
  const [notes, setNotes] = useState<Record<CheckKey, string>>({
    brakes: '',
    lights: '',
    tires: '',
    fluids: '',
    mirrors: '',
    wipers: '',
    horn: '',
    seatbelts: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [completedToday, setCompletedToday] = useState(false);

  useEffect(() => {
    loadTodayCheck();
  }, []);

  const loadTodayCheck = async () => {
    const todayCheck = await checkStorage.getTodayCheck();
    if (todayCheck) {
      setChecks(todayCheck.checks);
      setNotes(todayCheck.notes as Record<CheckKey, string>);
      setCompletedToday(true);
    }
  };

  const updateCheck = (key: CheckKey, value: boolean) => {
    setChecks(prev => ({ ...prev, [key]: value }));
    if (value === true) {
      setNotes(prev => ({ ...prev, [key]: '' }));
    }
  };

  const updateNote = (key: CheckKey, text: string) => {
    setNotes(prev => ({ ...prev, [key]: text }));
  };

  const getCompletedCount = () => {
    return Object.values(checks).filter(v => v !== null).length;
  };

  const getPassedCount = () => {
    return Object.values(checks).filter(v => v === true).length;
  };

  const submitCheck = async () => {
    const incompleteChecks = Object.entries(checks).filter(([_, v]) => v === null);
    if (incompleteChecks.length > 0) {
      Alert.alert('Incomplete', 'Please complete all checks before submitting.');
      return;
    }

    const failedChecks = Object.entries(checks).filter(([key, value]) => value === false);
    const missingNotes = failedChecks.filter(([key]) => !notes[key as CheckKey]?.trim());
    
    if (missingNotes.length > 0) {
      Alert.alert('Notes Required', 'Please provide notes for all failed checks.');
      return;
    }

    setSubmitting(true);

    try {
      const overallStatus = failedChecks.length > 0 ? 'fail' : 'pass';
      
      await checkStorage.add({
        date: new Date().toISOString().split('T')[0],
        checks,
        notes: Object.fromEntries(
          Object.entries(notes).filter(([_, v]) => v.trim())
        ),
        overallStatus,
      });

      Alert.alert(
        overallStatus === 'pass' ? '✅ All Checks Passed!' : '⚠️ Check Submitted',
        overallStatus === 'pass' 
          ? 'Your vehicle is ready for the road.' 
          : 'Issues have been recorded. Please address them soon.',
        [{ text: 'OK', onPress: () => router.back() }]
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to submit check. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const progress = (getCompletedCount() / checkItems.length) * 100;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <LinearGradient
          colors={GradientColors.warning as [string, string]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.header}
        >
          <Animated.View entering={FadeInDown.delay(100).springify()}>
            <View style={styles.headerTop}>
              <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                <Ionicons name="arrow-back" size={24} color="white" />
              </TouchableOpacity>
              <Text style={styles.headerTitle}>📋 Daily Check</Text>
            </View>
            <Text style={styles.headerSubtitle}>
              {format(new Date(), 'EEEE, MMMM d, yyyy')}
            </Text>
          </Animated.View>
        </LinearGradient>

        {/* Progress Card */}
        <Animated.View 
          entering={FadeInUp.delay(200).springify()} 
          style={[styles.progressCard, { backgroundColor: colors.card }]}
        >
          <View style={styles.progressHeader}>
            <View>
              <Text style={[styles.progressTitle, { color: colors.text }]}>Check Progress</Text>
              <Text style={[styles.progressSubtitle, { color: colors.textSecondary }]}>
                {getCompletedCount()} of {checkItems.length} completed
              </Text>
            </View>
            <View style={styles.progressCircle}>
              <Text style={[styles.progressPercent, { color: colors.text }]}>
                {Math.round(progress)}%
              </Text>
            </View>
          </View>
          <HorizontalBar
            value={getCompletedCount()}
            maxValue={checkItems.length}
            label=""
            gradient={GradientColors.warning as [string, string]}
            height={8}
          />
          <View style={styles.progressStats}>
            <View style={styles.progressStat}>
              <View style={[styles.statDot, { backgroundColor: colors.success }]} />
              <Text style={[styles.statText, { color: colors.textSecondary }]}>
                {getPassedCount()} Passed
              </Text>
            </View>
            <View style={styles.progressStat}>
              <View style={[styles.statDot, { backgroundColor: colors.danger }]} />
              <Text style={[styles.statText, { color: colors.textSecondary }]}>
                {getCompletedCount() - getPassedCount()} Failed
              </Text>
            </View>
          </View>
        </Animated.View>

        {/* Check Items */}
        <View style={styles.checkList}>
          {checkItems.map((item, index) => (
            <CheckItemCard
              key={item.key}
              item={item}
              value={checks[item.key]}
              note={notes[item.key]}
              onCheck={(v) => updateCheck(item.key, v)}
              onNoteChange={(t) => updateNote(item.key, t)}
              colors={colors}
              index={index}
            />
          ))}
        </View>

        {/* Submit Button */}
        <Animated.View entering={FadeInUp.delay(800).springify()} style={styles.submitSection}>
          <ModernButton
            title={submitting ? 'Submitting...' : 'Submit Daily Check'}
            icon="checkmark-circle"
            onPress={submitCheck}
            loading={submitting}
            disabled={submitting || completedToday}
            fullWidth
            size="lg"
            gradient={GradientColors.success as [string, string]}
          />
          {completedToday && (
            <Text style={[styles.completedText, { color: colors.success }]}>
              ✓ Today's check already completed
            </Text>
          )}
        </Animated.View>

        <View style={styles.bottomPadding} />
      </ScrollView>
    </View>
  );
}

interface CheckItemCardProps {
  item: CheckItem;
  value: boolean | null;
  note: string;
  onCheck: (v: boolean) => void;
  onNoteChange: (t: string) => void;
  colors: typeof Colors.light;
  index: number;
}

function CheckItemCard({ item, value, note, onCheck, onNoteChange, colors, index }: CheckItemCardProps) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePress = (passed: boolean) => {
    scale.value = withSpring(0.95, {}, () => {
      scale.value = withSpring(1);
    });
    onCheck(passed);
  };

  return (
    <Animated.View 
      entering={FadeInUp.delay(200 + index * 50).springify()}
      style={[animatedStyle]}
    >
      <View style={[styles.checkCard, { backgroundColor: colors.card }]}>
        <View style={styles.checkHeader}>
          <View style={[
            styles.checkIcon, 
            { 
              backgroundColor: value === true 
                ? colors.successLight 
                : value === false 
                  ? colors.dangerLight 
                  : colors.backgroundSecondary 
            }
          ]}>
            <Ionicons 
              name={item.icon} 
              size={24} 
              color={
                value === true 
                  ? colors.success 
                  : value === false 
                    ? colors.danger 
                    : colors.textMuted
              } 
            />
          </View>
          <View style={styles.checkInfo}>
            <Text style={[styles.checkLabel, { color: colors.text }]}>{item.label}</Text>
            <Text style={[styles.checkDescription, { color: colors.textSecondary }]}>
              {item.description}
            </Text>
          </View>
        </View>

        <View style={styles.checkButtons}>
          <TouchableOpacity
            style={[
              styles.checkButton,
              styles.passButton,
              value === true && styles.passButtonActive,
            ]}
            onPress={() => handlePress(true)}
          >
            <Ionicons 
              name="checkmark" 
              size={20} 
              color={value === true ? 'white' : '#10b981'} 
            />
            <Text style={[
              styles.checkButtonText,
              { color: value === true ? 'white' : '#10b981' }
            ]}>
              Pass
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.checkButton,
              styles.failButton,
              value === false && styles.failButtonActive,
            ]}
            onPress={() => handlePress(false)}
          >
            <Ionicons 
              name="close" 
              size={20} 
              color={value === false ? 'white' : '#ef4444'} 
            />
            <Text style={[
              styles.checkButtonText,
              { color: value === false ? 'white' : '#ef4444' }
            ]}>
              Fail
            </Text>
          </TouchableOpacity>
        </View>

        {value === false && (
          <Animated.View entering={FadeIn.duration(200)} style={styles.noteSection}>
            <TextInput
              style={[styles.noteInput, { 
                backgroundColor: colors.backgroundSecondary,
                color: colors.text,
                borderColor: colors.border,
              }]}
              placeholder="Describe the issue..."
              placeholderTextColor={colors.textMuted}
              multiline
              value={note}
              onChangeText={onNoteChange}
            />
          </Animated.View>
        )}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingTop: Platform.OS === 'ios' ? 60 : 50,
    paddingBottom: Spacing['2xl'],
    paddingHorizontal: Spacing.xl,
    borderBottomLeftRadius: BorderRadius['2xl'],
    borderBottomRightRadius: BorderRadius['2xl'],
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.full,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    color: 'white',
    fontSize: Typography.sizes['2xl'],
    fontWeight: Typography.weights.bold,
  },
  headerSubtitle: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: Typography.sizes.md,
    marginTop: Spacing.sm,
    marginLeft: 52,
  },
  creatorTag: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: Typography.sizes.xs,
    fontWeight: Typography.weights.medium,
    marginTop: Spacing.sm,
    marginLeft: 52,
    fontStyle: 'italic',
  },
  progressCard: {
    marginHorizontal: Spacing.xl,
    marginTop: -Spacing.xl,
    padding: Spacing.lg,
    borderRadius: BorderRadius.xl,
    ...Shadows.md,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  progressTitle: {
    fontSize: Typography.sizes.lg,
    fontWeight: Typography.weights.bold,
  },
  progressSubtitle: {
    fontSize: Typography.sizes.sm,
    marginTop: Spacing.xs,
  },
  progressCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#FEF3C7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressPercent: {
    fontSize: Typography.sizes.md,
    fontWeight: Typography.weights.bold,
  },
  progressStats: {
    flexDirection: 'row',
    gap: Spacing.xl,
    marginTop: Spacing.md,
  },
  progressStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  statDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statText: {
    fontSize: Typography.sizes.sm,
  },
  checkList: {
    paddingHorizontal: Spacing.xl,
    marginTop: Spacing.xl,
    gap: Spacing.md,
  },
  checkCard: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.xl,
    ...Shadows.sm,
  },
  checkHeader: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginBottom: Spacing.md,
  },
  checkIcon: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkInfo: {
    flex: 1,
  },
  checkLabel: {
    fontSize: Typography.sizes.md,
    fontWeight: Typography.weights.semibold,
  },
  checkDescription: {
    fontSize: Typography.sizes.sm,
    marginTop: 2,
  },
  checkButtons: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  checkButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    gap: Spacing.xs,
  },
  passButton: {
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.3)',
  },
  passButtonActive: {
    backgroundColor: '#10b981',
    borderColor: '#10b981',
  },
  failButton: {
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.3)',
  },
  failButtonActive: {
    backgroundColor: '#ef4444',
    borderColor: '#ef4444',
  },
  checkButtonText: {
    fontSize: Typography.sizes.sm,
    fontWeight: Typography.weights.semibold,
  },
  noteSection: {
    marginTop: Spacing.md,
  },
  noteInput: {
    borderWidth: 1,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    minHeight: 80,
    fontSize: Typography.sizes.sm,
    textAlignVertical: 'top',
  },
  submitSection: {
    paddingHorizontal: Spacing.xl,
    marginTop: Spacing['2xl'],
  },
  completedText: {
    textAlign: 'center',
    marginTop: Spacing.md,
    fontSize: Typography.sizes.md,
    fontWeight: Typography.weights.medium,
  },
  bottomPadding: {
    height: 100,
  },
});
