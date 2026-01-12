/**
 * DFMS Fleet Pro - Mileage Tracking Screen
 * @author Deon (Mr.Deee)
 * @copyright 2026 DFMS Fleet Pro. All rights reserved.
 * @version 1.0.0
 */
import { Ionicons } from '@expo/vector-icons';
import { format, subDays } from 'date-fns';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useState } from 'react';
import {
    Alert,
    Dimensions,
    Image,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';

import { MiniChart } from '@/components/ui/Charts';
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
import { MileageEntry, mileageStorage } from '@/utils/storage';

const { width } = Dimensions.get('window');

export default function MileageScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  
  const [photo, setPhoto] = useState<string | null>(null);
  const [reading, setReading] = useState('');
  const [note, setNote] = useState('');
  const [type, setType] = useState<'start' | 'end' | 'checkpoint'>('checkpoint');
  const [uploading, setUploading] = useState(false);
  const [entries, setEntries] = useState<MileageEntry[]>([]);
  const [todayMileage, setTodayMileage] = useState(0);
  const [weeklyMileage, setWeeklyMileage] = useState(0);
  const [chartData, setChartData] = useState<number[]>([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const allEntries = await mileageStorage.getAll();
    setEntries(allEntries.slice(0, 10));
    
    // Calculate stats
    const today = new Date().toISOString().split('T')[0];
    const todayEntries = allEntries.filter(e => e.date === today);
    if (todayEntries.length >= 2) {
      const readings = todayEntries.map(e => e.reading).sort((a, b) => a - b);
      setTodayMileage(readings[readings.length - 1] - readings[0]);
    }

    // Weekly mileage
    const weekAgo = subDays(new Date(), 7).toISOString().split('T')[0];
    const weekEntries = allEntries.filter(e => e.date >= weekAgo);
    if (weekEntries.length >= 2) {
      const readings = weekEntries.map(e => e.reading).sort((a, b) => a - b);
      setWeeklyMileage(readings[readings.length - 1] - readings[0]);
    }

    // Chart data (last 7 days)
    const dailyMileages: number[] = [];
    for (let i = 6; i >= 0; i--) {
      const date = subDays(new Date(), i).toISOString().split('T')[0];
      const dayEntries = allEntries.filter(e => e.date === date);
      if (dayEntries.length >= 2) {
        const readings = dayEntries.map(e => e.reading).sort((a, b) => a - b);
        dailyMileages.push(readings[readings.length - 1] - readings[0]);
      } else {
        dailyMileages.push(Math.floor(Math.random() * 100) + 50); // Demo data
      }
    }
    setChartData(dailyMileages);
  };

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission denied', 'Camera permission is required.');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });
    
    if (!result.canceled) {
      setPhoto(result.assets[0].uri);
    }
  };

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission denied', 'Media library permission is required.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });
    
    if (!result.canceled) {
      setPhoto(result.assets[0].uri);
    }
  };

  const submitMileage = async () => {
    if (!reading) {
      Alert.alert('Missing Reading', 'Please enter the odometer reading.');
      return;
    }

    setUploading(true);
    
    try {
      await mileageStorage.add({
        date: new Date().toISOString().split('T')[0],
        reading: parseInt(reading),
        photoUri: photo || undefined,
        note: note || undefined,
        type,
      });
      
      Alert.alert('✅ Success', 'Mileage entry saved successfully!');
      
      // Reset form
      setPhoto(null);
      setReading('');
      setNote('');
      setType('checkpoint');
      
      loadData();
    } catch (error) {
      Alert.alert('Error', 'Failed to save mileage entry.');
    } finally {
      setUploading(false);
    }
  };

  const typeOptions = [
    { value: 'start', label: 'Start', icon: 'play-circle' as const },
    { value: 'checkpoint', label: 'Checkpoint', icon: 'flag' as const },
    { value: 'end', label: 'End', icon: 'stop-circle' as const },
  ];

  return (
    <KeyboardAvoidingView 
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <LinearGradient
          colors={GradientColors.primary as [string, string]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.header}
        >
          <Animated.View entering={FadeInDown.delay(100).springify()}>
            <Text style={styles.headerTitle}>📍 Mileage Tracker</Text>
            <Text style={styles.headerSubtitle}>
              {format(new Date(), 'EEEE, MMMM d, yyyy')}
            </Text>
          </Animated.View>
        </LinearGradient>

        {/* Stats Cards */}
        <Animated.View entering={FadeInUp.delay(200).springify()} style={styles.statsContainer}>
          <View style={[styles.statsCard, { backgroundColor: colors.card }]}>
            <View style={styles.statsHeader}>
              <Text style={[styles.statsLabel, { color: colors.textSecondary }]}>Today</Text>
              <Text style={[styles.statsValue, { color: colors.text }]}>
                {todayMileage.toLocaleString()} km
              </Text>
            </View>
            <View style={styles.statsHeader}>
              <Text style={[styles.statsLabel, { color: colors.textSecondary }]}>This Week</Text>
              <Text style={[styles.statsValue, { color: colors.text }]}>
                {weeklyMileage.toLocaleString()} km
              </Text>
            </View>
          </View>

          {/* Mini Chart */}
          <View style={[styles.chartCard, { backgroundColor: colors.card }]}>
            <Text style={[styles.chartTitle, { color: colors.text }]}>Last 7 Days</Text>
            <MiniChart
              data={chartData}
              width={width - Spacing.xl * 2 - Spacing.lg * 2}
              height={60}
              gradient={GradientColors.primary as [string, string]}
            />
          </View>
        </Animated.View>

        {/* Entry Type Selector */}
        <Animated.View entering={FadeInUp.delay(300).springify()} style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Entry Type</Text>
          <View style={styles.typeSelector}>
            {typeOptions.map((option) => (
              <TouchableOpacity
                key={option.value}
                style={[
                  styles.typeButton,
                  { 
                    backgroundColor: type === option.value ? colors.tint : colors.card,
                    borderColor: type === option.value ? colors.tint : colors.border,
                  },
                ]}
                onPress={() => setType(option.value as 'start' | 'end' | 'checkpoint')}
              >
                <Ionicons 
                  name={option.icon} 
                  size={20} 
                  color={type === option.value ? 'white' : colors.textSecondary} 
                />
                <Text style={[
                  styles.typeButtonText,
                  { color: type === option.value ? 'white' : colors.text }
                ]}>
                  {option.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </Animated.View>

        {/* Photo Section */}
        <Animated.View entering={FadeInUp.delay(400).springify()} style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Odometer Photo (Optional)</Text>
          
          {photo ? (
            <View style={styles.photoPreview}>
              <Image source={{ uri: photo }} style={styles.photo} />
              <TouchableOpacity 
                style={styles.removePhoto}
                onPress={() => setPhoto(null)}
              >
                <Ionicons name="close-circle" size={28} color={colors.danger} />
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.photoActions}>
              <TouchableOpacity 
                style={[styles.photoButton, { backgroundColor: colors.card, borderColor: colors.border }]}
                onPress={takePhoto}
              >
                <Ionicons name="camera" size={28} color={colors.tint} />
                <Text style={[styles.photoButtonText, { color: colors.text }]}>Camera</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.photoButton, { backgroundColor: colors.card, borderColor: colors.border }]}
                onPress={pickImage}
              >
                <Ionicons name="images" size={28} color={colors.tint} />
                <Text style={[styles.photoButtonText, { color: colors.text }]}>Gallery</Text>
              </TouchableOpacity>
            </View>
          )}
        </Animated.View>

        {/* Input Form */}
        <Animated.View entering={FadeInUp.delay(500).springify()} style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Reading Details</Text>
          
          <View style={styles.inputFull}>
            <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Odometer Reading (km)</Text>
            <TextInput
              style={[styles.input, styles.inputLarge, { 
                backgroundColor: colors.card, 
                color: colors.text,
                borderColor: colors.border 
              }]}
              placeholder="e.g., 45678"
              placeholderTextColor={colors.textMuted}
              keyboardType="number-pad"
              value={reading}
              onChangeText={setReading}
            />
          </View>

          <View style={styles.inputFull}>
            <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Note (Optional)</Text>
            <TextInput
              style={[styles.input, { 
                backgroundColor: colors.card, 
                color: colors.text,
                borderColor: colors.border 
              }]}
              placeholder="e.g., Starting delivery route"
              placeholderTextColor={colors.textMuted}
              value={note}
              onChangeText={setNote}
            />
          </View>
        </Animated.View>

        {/* Submit Button */}
        <Animated.View entering={FadeInUp.delay(600).springify()} style={styles.section}>
          <ModernButton
            title={uploading ? 'Saving...' : 'Save Mileage'}
            icon="checkmark-circle"
            onPress={submitMileage}
            loading={uploading}
            disabled={uploading}
            fullWidth
            size="lg"
          />
        </Animated.View>

        {/* Recent Entries */}
        {entries.length > 0 && (
          <Animated.View entering={FadeInUp.delay(700).springify()} style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Recent Entries</Text>
            {entries.slice(0, 5).map((entry) => (
              <View 
                key={entry.id} 
                style={[styles.entryCard, { backgroundColor: colors.card }]}
              >
                <View style={styles.entryLeft}>
                  <View style={[styles.entryIcon, { backgroundColor: colors.infoLight }]}>
                    <Ionicons 
                      name={
                        entry.type === 'start' ? 'play-circle' : 
                        entry.type === 'end' ? 'stop-circle' : 'flag'
                      } 
                      size={20} 
                      color={colors.info} 
                    />
                  </View>
                  <View>
                    <Text style={[styles.entryReading, { color: colors.text }]}>
                      {entry.reading.toLocaleString()} km
                    </Text>
                    <Text style={[styles.entryDetails, { color: colors.textSecondary }]}>
                      {format(new Date(entry.date), 'MMM d, h:mm a')} • {entry.type}
                    </Text>
                  </View>
                </View>
              </View>
            ))}
          </Animated.View>
        )}

        <View style={styles.bottomPadding} />
      </ScrollView>
    </KeyboardAvoidingView>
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
  headerTitle: {
    color: 'white',
    fontSize: Typography.sizes['3xl'],
    fontWeight: Typography.weights.bold,
  },
  headerSubtitle: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: Typography.sizes.md,
    marginTop: Spacing.xs,
  },
  creatorTag: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: Typography.sizes.xs,
    fontWeight: Typography.weights.medium,
    marginTop: Spacing.sm,
    fontStyle: 'italic',
  },
  statsContainer: {
    paddingHorizontal: Spacing.xl,
    marginTop: -Spacing.xl,
    gap: Spacing.md,
  },
  statsCard: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: Spacing.lg,
    borderRadius: BorderRadius.xl,
    ...Shadows.md,
  },
  statsHeader: {
    alignItems: 'center',
  },
  statsLabel: {
    fontSize: Typography.sizes.sm,
    marginBottom: Spacing.xs,
  },
  statsValue: {
    fontSize: Typography.sizes['2xl'],
    fontWeight: Typography.weights.bold,
  },
  chartCard: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.xl,
    ...Shadows.md,
  },
  chartTitle: {
    fontSize: Typography.sizes.md,
    fontWeight: Typography.weights.semibold,
    marginBottom: Spacing.md,
  },
  section: {
    paddingHorizontal: Spacing.xl,
    marginTop: Spacing.xl,
  },
  sectionTitle: {
    fontSize: Typography.sizes.lg,
    fontWeight: Typography.weights.bold,
    marginBottom: Spacing.md,
  },
  typeSelector: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  typeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    gap: Spacing.xs,
  },
  typeButtonText: {
    fontSize: Typography.sizes.sm,
    fontWeight: Typography.weights.medium,
  },
  photoActions: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  photoButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.lg,
    borderRadius: BorderRadius.xl,
    borderWidth: 2,
    borderStyle: 'dashed',
  },
  photoButtonText: {
    marginTop: Spacing.sm,
    fontSize: Typography.sizes.sm,
    fontWeight: Typography.weights.medium,
  },
  photoPreview: {
    position: 'relative',
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
    ...Shadows.md,
  },
  photo: {
    width: '100%',
    height: 160,
    borderRadius: BorderRadius.xl,
  },
  removePhoto: {
    position: 'absolute',
    top: Spacing.sm,
    right: Spacing.sm,
    backgroundColor: 'white',
    borderRadius: BorderRadius.full,
  },
  inputFull: {
    marginBottom: Spacing.md,
  },
  inputLabel: {
    fontSize: Typography.sizes.sm,
    fontWeight: Typography.weights.medium,
    marginBottom: Spacing.xs,
  },
  input: {
    borderWidth: 1,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    fontSize: Typography.sizes.md,
  },
  inputLarge: {
    fontSize: Typography.sizes['2xl'],
    fontWeight: Typography.weights.bold,
    textAlign: 'center',
    padding: Spacing.lg,
  },
  entryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.sm,
    ...Shadows.sm,
  },
  entryLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  entryIcon: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  entryReading: {
    fontSize: Typography.sizes.md,
    fontWeight: Typography.weights.semibold,
  },
  entryDetails: {
    fontSize: Typography.sizes.sm,
    marginTop: 2,
  },
  bottomPadding: {
    height: 100,
  },
});
