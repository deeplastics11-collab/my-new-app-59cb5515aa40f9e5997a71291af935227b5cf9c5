/**
 * DFMS Fleet Pro - Fuel Tracking Screen
 * @author Deon (Mr.Deee)
 * @copyright 2026 DFMS Fleet Pro. All rights reserved.
 * @version 1.0.0
 */
import { Ionicons } from '@expo/vector-icons';
import { format } from 'date-fns';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useState } from 'react';
import {
    Alert,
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

import { ModernButton } from '@/components/ui/ModernButton';
import { StatCard } from '@/components/ui/StatCard';
import {
    BorderRadius,
    Colors,
    GradientColors,
    Shadows,
    Spacing,
    Typography,
} from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { FuelEntry, fuelStorage, statsStorage } from '@/utils/storage';

export default function FuelScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  
  const [photo, setPhoto] = useState<string | null>(null);
  const [liters, setLiters] = useState('');
  const [cost, setCost] = useState('');
  const [mileage, setMileage] = useState('');
  const [station, setStation] = useState('');
  const [uploading, setUploading] = useState(false);
  const [recentEntries, setRecentEntries] = useState<FuelEntry[]>([]);
  const [totalSpent, setTotalSpent] = useState(0);
  const [avgCostPerLiter, setAvgCostPerLiter] = useState(0);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const entries = await fuelStorage.getAll();
    setRecentEntries(entries.slice(0, 5));
    
    const total = entries.reduce((sum, e) => sum + (e.cost || 0), 0);
    const totalLiters = entries.reduce((sum, e) => sum + (e.liters || 0), 0);
    setTotalSpent(total);
    setAvgCostPerLiter(totalLiters > 0 ? total / totalLiters : 0);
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

  const submitFuelEntry = async () => {
    if (!photo) {
      Alert.alert('Missing Photo', 'Please add a photo of the fuel receipt.');
      return;
    }

    if (!liters || !cost) {
      Alert.alert('Missing Info', 'Please enter liters and cost.');
      return;
    }

    setUploading(true);
    
    try {
      await fuelStorage.add({
        date: new Date().toISOString().split('T')[0],
        liters: parseFloat(liters),
        cost: parseFloat(cost),
        mileage: mileage ? parseInt(mileage) : 0,
        station: station || undefined,
        photoUri: photo,
      });

      await statsStorage.recalculate();
      
      Alert.alert('✅ Success', 'Fuel entry saved successfully!');
      
      // Reset form
      setPhoto(null);
      setLiters('');
      setCost('');
      setMileage('');
      setStation('');
      
      loadData();
    } catch (error) {
      Alert.alert('Error', 'Failed to save fuel entry.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <LinearGradient
          colors={GradientColors.success as [string, string]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.header}
        >
          <Animated.View entering={FadeInDown.delay(100).springify()}>
            <Text style={styles.headerTitle}>⛽ Fuel Log</Text>
            <Text style={styles.headerSubtitle}>
              {format(new Date(), 'EEEE, MMMM d, yyyy')}
            </Text>
          </Animated.View>
        </LinearGradient>

        {/* Stats Row */}
        <Animated.View entering={FadeInUp.delay(200).springify()} style={styles.statsRow}>
          <StatCard
            title="Total Spent"
            value={`R${totalSpent.toFixed(0)}`}
            icon="wallet"
            color={colors.success}
            style={styles.statCardHalf}
          />
          <StatCard
            title="Avg R/Liter"
            value={`R${avgCostPerLiter.toFixed(2)}`}
            icon="trending-up"
            color={colors.info}
            style={styles.statCardHalf}
          />
        </Animated.View>

        {/* Photo Section */}
        <Animated.View entering={FadeInUp.delay(300).springify()} style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Receipt Photo</Text>
          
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
                <Ionicons name="camera" size={32} color={colors.tint} />
                <Text style={[styles.photoButtonText, { color: colors.text }]}>Camera</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.photoButton, { backgroundColor: colors.card, borderColor: colors.border }]}
                onPress={pickImage}
              >
                <Ionicons name="images" size={32} color={colors.tint} />
                <Text style={[styles.photoButtonText, { color: colors.text }]}>Gallery</Text>
              </TouchableOpacity>
            </View>
          )}
        </Animated.View>

        {/* Input Form */}
        <Animated.View entering={FadeInUp.delay(400).springify()} style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Fuel Details</Text>
          
          <View style={styles.inputRow}>
            <View style={styles.inputHalf}>
              <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Liters</Text>
              <TextInput
                style={[styles.input, { 
                  backgroundColor: colors.card, 
                  color: colors.text,
                  borderColor: colors.border 
                }]}
                placeholder="0.00"
                placeholderTextColor={colors.textMuted}
                keyboardType="decimal-pad"
                value={liters}
                onChangeText={setLiters}
              />
            </View>
            <View style={styles.inputHalf}>
              <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Cost ($)</Text>
              <TextInput
                style={[styles.input, { 
                  backgroundColor: colors.card, 
                  color: colors.text,
                  borderColor: colors.border 
                }]}
                placeholder="0.00"
                placeholderTextColor={colors.textMuted}
                keyboardType="decimal-pad"
                value={cost}
                onChangeText={setCost}
              />
            </View>
          </View>

          <View style={styles.inputFull}>
            <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Current Mileage (optional)</Text>
            <TextInput
              style={[styles.input, { 
                backgroundColor: colors.card, 
                color: colors.text,
                borderColor: colors.border 
              }]}
              placeholder="e.g., 45000"
              placeholderTextColor={colors.textMuted}
              keyboardType="number-pad"
              value={mileage}
              onChangeText={setMileage}
            />
          </View>

          <View style={styles.inputFull}>
            <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Gas Station (optional)</Text>
            <TextInput
              style={[styles.input, { 
                backgroundColor: colors.card, 
                color: colors.text,
                borderColor: colors.border 
              }]}
              placeholder="e.g., Shell, BP"
              placeholderTextColor={colors.textMuted}
              value={station}
              onChangeText={setStation}
            />
          </View>
        </Animated.View>

        {/* Submit Button */}
        <Animated.View entering={FadeInUp.delay(500).springify()} style={styles.section}>
          <ModernButton
            title={uploading ? 'Saving...' : 'Save Fuel Entry'}
            icon="checkmark-circle"
            onPress={submitFuelEntry}
            loading={uploading}
            disabled={uploading}
            fullWidth
            size="lg"
            gradient={GradientColors.success as [string, string]}
          />
        </Animated.View>

        {/* Recent Entries */}
        {recentEntries.length > 0 && (
          <Animated.View entering={FadeInUp.delay(600).springify()} style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Recent Entries</Text>
            {recentEntries.map((entry) => (
              <View 
                key={entry.id} 
                style={[styles.entryCard, { backgroundColor: colors.card }]}
              >
                <View style={styles.entryLeft}>
                  <View style={[styles.entryIcon, { backgroundColor: colors.successLight }]}>
                    <Ionicons name="flash" size={20} color={colors.success} />
                  </View>
                  <View>
                    <Text style={[styles.entryDate, { color: colors.text }]}>
                      {format(new Date(entry.date), 'MMM d, yyyy')}
                    </Text>
                    <Text style={[styles.entryDetails, { color: colors.textSecondary }]}>
                      {entry.liters.toFixed(1)}L • {entry.station || 'Unknown station'}
                    </Text>
                  </View>
                </View>
                <Text style={[styles.entryCost, { color: colors.success }]}>
                  R{entry.cost.toFixed(2)}
                </Text>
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
  statsRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.xl,
    marginTop: -Spacing.xl,
    gap: Spacing.md,
  },
  statCardHalf: {
    flex: 1,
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
  photoActions: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  photoButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xl,
    borderRadius: BorderRadius.xl,
    borderWidth: 2,
    borderStyle: 'dashed',
  },
  photoButtonText: {
    marginTop: Spacing.sm,
    fontSize: Typography.sizes.md,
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
    height: 200,
    borderRadius: BorderRadius.xl,
  },
  removePhoto: {
    position: 'absolute',
    top: Spacing.sm,
    right: Spacing.sm,
    backgroundColor: 'white',
    borderRadius: BorderRadius.full,
  },
  inputRow: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginBottom: Spacing.md,
  },
  inputHalf: {
    flex: 1,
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
  entryDate: {
    fontSize: Typography.sizes.md,
    fontWeight: Typography.weights.semibold,
  },
  entryDetails: {
    fontSize: Typography.sizes.sm,
    marginTop: 2,
  },
  entryCost: {
    fontSize: Typography.sizes.lg,
    fontWeight: Typography.weights.bold,
  },
  bottomPadding: {
    height: 100,
  },
});
