/**
 * DFMS Fleet Pro - Vehicle Inspection Screen
 * @author Deon (Mr.Deee)
 * @copyright 2026 DFMS Fleet Pro. All rights reserved.
 * @version 1.0.0
 */
import { Ionicons } from '@expo/vector-icons';
import { format } from 'date-fns';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useState } from 'react';
import {
    Alert,
    Dimensions,
    Image,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import Animated, {
    FadeIn,
    FadeInDown,
    FadeInUp,
    Layout,
} from 'react-native-reanimated';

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
import { inspectionStorage } from '@/utils/storage';

const { width } = Dimensions.get('window');

interface Photo {
  id: string;
  uri: string;
  area: string;
}

const vehicleAreas = [
  { key: 'front', label: 'Front View', icon: 'car-sport' as const },
  { key: 'rear', label: 'Rear View', icon: 'car' as const },
  { key: 'left', label: 'Left Side', icon: 'arrow-back' as const },
  { key: 'right', label: 'Right Side', icon: 'arrow-forward' as const },
  { key: 'interior', label: 'Interior', icon: 'person' as const },
  { key: 'dashboard', label: 'Dashboard', icon: 'speedometer' as const },
  { key: 'tires', label: 'Tires', icon: 'ellipse' as const },
  { key: 'damage', label: 'Damage/Issues', icon: 'warning' as const },
];

export default function VehicleInspectionScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [selectedArea, setSelectedArea] = useState<string | null>(null);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const takePhoto = async (area: string) => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Camera permission is required.');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      quality: 0.8,
    });

    if (!result.canceled && result.assets?.length) {
      const newPhoto: Photo = {
        id: Date.now().toString(),
        uri: result.assets[0].uri,
        area,
      };
      setPhotos(prev => [...prev, newPhoto]);
    }
  };

  const pickImage = async (area: string) => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Gallery permission is required.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.8,
    });

    if (!result.canceled && result.assets?.length) {
      const newPhoto: Photo = {
        id: Date.now().toString(),
        uri: result.assets[0].uri,
        area,
      };
      setPhotos(prev => [...prev, newPhoto]);
    }
  };

  const removePhoto = (id: string) => {
    setPhotos(prev => prev.filter(p => p.id !== id));
  };

  const getPhotoCountForArea = (area: string) => {
    return photos.filter(p => p.area === area).length;
  };

  const handleAreaPress = (area: string) => {
    Alert.alert(
      `Add ${vehicleAreas.find(a => a.key === area)?.label} Photo`,
      'Choose photo source',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Camera', onPress: () => takePhoto(area) },
        { text: 'Gallery', onPress: () => pickImage(area) },
      ]
    );
  };

  const submitInspection = async () => {
    if (photos.length < 4) {
      Alert.alert('More Photos Needed', 'Please add at least 4 photos for a complete inspection.');
      return;
    }

    setSubmitting(true);

    try {
      await inspectionStorage.add({
        date: new Date().toISOString().split('T')[0],
        photos: photos.map(p => ({ id: p.id, uri: p.uri, area: p.area })),
        notes,
        status: 'pending',
      });

      Alert.alert(
        '✅ Inspection Submitted',
        'Your vehicle inspection photos have been uploaded successfully.',
        [{ text: 'OK', onPress: () => router.back() }]
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to submit inspection. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <LinearGradient
          colors={GradientColors.ocean as [string, string]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.header}
        >
          <Animated.View entering={FadeInDown.delay(100).springify()}>
            <View style={styles.headerTop}>
              <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                <Ionicons name="arrow-back" size={24} color="white" />
              </TouchableOpacity>
              <Text style={styles.headerTitle}>🚗 Vehicle Inspection</Text>
            </View>
            <Text style={styles.headerSubtitle}>
              {format(new Date(), 'EEEE, MMMM d, yyyy')}
            </Text>
          </Animated.View>
        </LinearGradient>

        {/* Progress Summary */}
        <Animated.View 
          entering={FadeInUp.delay(200).springify()} 
          style={[styles.summaryCard, { backgroundColor: colors.card }]}
        >
          <View style={styles.summaryHeader}>
            <View>
              <Text style={[styles.summaryTitle, { color: colors.text }]}>
                Photos Added
              </Text>
              <Text style={[styles.summarySubtitle, { color: colors.textSecondary }]}>
                Minimum 4 required
              </Text>
            </View>
            <View style={[styles.photoBadge, { 
              backgroundColor: photos.length >= 4 ? colors.successLight : colors.warningLight 
            }]}>
              <Text style={[styles.photoBadgeText, { 
                color: photos.length >= 4 ? colors.success : colors.warning 
              }]}>
                {photos.length}
              </Text>
            </View>
          </View>
        </Animated.View>

        {/* Vehicle Areas Grid */}
        <Animated.View entering={FadeInUp.delay(300).springify()} style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Select Area to Photograph
          </Text>
          <View style={styles.areasGrid}>
            {vehicleAreas.map((area, index) => {
              const count = getPhotoCountForArea(area.key);
              return (
                <TouchableOpacity
                  key={area.key}
                  style={[
                    styles.areaCard,
                    { backgroundColor: colors.card },
                    count > 0 && styles.areaCardActive,
                  ]}
                  onPress={() => handleAreaPress(area.key)}
                >
                  <View style={[
                    styles.areaIconContainer,
                    { backgroundColor: count > 0 ? colors.successLight : colors.backgroundSecondary }
                  ]}>
                    <Ionicons 
                      name={area.icon} 
                      size={24} 
                      color={count > 0 ? colors.success : colors.textMuted} 
                    />
                  </View>
                  <Text style={[styles.areaLabel, { color: colors.text }]}>
                    {area.label}
                  </Text>
                  {count > 0 && (
                    <View style={[styles.countBadge, { backgroundColor: colors.success }]}>
                      <Text style={styles.countBadgeText}>{count}</Text>
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        </Animated.View>

        {/* Photos Gallery */}
        {photos.length > 0 && (
          <Animated.View entering={FadeInUp.delay(400).springify()} style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Captured Photos ({photos.length})
            </Text>
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.photosScroll}
            >
              {photos.map((photo, index) => (
                <Animated.View 
                  key={photo.id}
                  entering={FadeIn.delay(index * 100)}
                  layout={Layout.springify()}
                  style={styles.photoContainer}
                >
                  <Image source={{ uri: photo.uri }} style={styles.photoThumbnail} />
                  <View style={styles.photoOverlay}>
                    <Text style={styles.photoLabel}>
                      {vehicleAreas.find(a => a.key === photo.area)?.label}
                    </Text>
                  </View>
                  <TouchableOpacity
                    style={styles.removePhotoButton}
                    onPress={() => removePhoto(photo.id)}
                  >
                    <Ionicons name="close-circle" size={24} color="#ef4444" />
                  </TouchableOpacity>
                </Animated.View>
              ))}
            </ScrollView>
          </Animated.View>
        )}

        {/* Quick Add Buttons */}
        <Animated.View entering={FadeInUp.delay(500).springify()} style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Quick Add</Text>
          <View style={styles.quickActions}>
            <ModernButton
              title="Take Photo"
              icon="camera"
              variant="secondary"
              onPress={() => handleAreaPress('front')}
              style={styles.quickButton}
            />
            <ModernButton
              title="From Gallery"
              icon="images"
              variant="secondary"
              onPress={() => pickImage('front')}
              style={styles.quickButton}
            />
          </View>
        </Animated.View>

        {/* Tips Card */}
        <Animated.View entering={FadeInUp.delay(600).springify()} style={styles.section}>
          <View style={[styles.tipsCard, { backgroundColor: colors.infoLight }]}>
            <Ionicons name="information-circle" size={24} color={colors.info} />
            <View style={styles.tipsContent}>
              <Text style={[styles.tipsTitle, { color: colors.info }]}>Inspection Tips</Text>
              <Text style={[styles.tipsText, { color: colors.textSecondary }]}>
                • Capture all 4 sides of the vehicle{'\n'}
                • Include any existing damage{'\n'}
                • Photograph odometer reading{'\n'}
                • Ensure good lighting
              </Text>
            </View>
          </View>
        </Animated.View>

        {/* Submit Button */}
        <Animated.View entering={FadeInUp.delay(700).springify()} style={styles.submitSection}>
          <ModernButton
            title={submitting ? 'Submitting...' : 'Submit Inspection'}
            icon="checkmark-circle"
            onPress={submitInspection}
            loading={submitting}
            disabled={submitting || photos.length < 4}
            fullWidth
            size="lg"
            gradient={photos.length >= 4 ? GradientColors.success as [string, string] : undefined}
          />
          {photos.length < 4 && (
            <Text style={[styles.minPhotosHint, { color: colors.textMuted }]}>
              Add {4 - photos.length} more photo{4 - photos.length !== 1 ? 's' : ''} to submit
            </Text>
          )}
        </Animated.View>

        <View style={styles.bottomPadding} />
      </ScrollView>
    </View>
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
  summaryCard: {
    marginHorizontal: Spacing.xl,
    marginTop: -Spacing.xl,
    padding: Spacing.lg,
    borderRadius: BorderRadius.xl,
    ...Shadows.md,
  },
  summaryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryTitle: {
    fontSize: Typography.sizes.lg,
    fontWeight: Typography.weights.bold,
  },
  summarySubtitle: {
    fontSize: Typography.sizes.sm,
    marginTop: Spacing.xs,
  },
  photoBadge: {
    width: 50,
    height: 50,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoBadgeText: {
    fontSize: Typography.sizes['2xl'],
    fontWeight: Typography.weights.bold,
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
  areasGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
  },
  areaCard: {
    width: (width - Spacing.xl * 2 - Spacing.md * 3) / 4,
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: BorderRadius.lg,
    padding: Spacing.sm,
    ...Shadows.sm,
  },
  areaCardActive: {
    borderWidth: 2,
    borderColor: '#10b981',
  },
  areaIconContainer: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xs,
  },
  areaLabel: {
    fontSize: Typography.sizes.xs,
    fontWeight: Typography.weights.medium,
    textAlign: 'center',
  },
  countBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countBadgeText: {
    color: 'white',
    fontSize: 10,
    fontWeight: Typography.weights.bold,
  },
  photosScroll: {
    paddingRight: Spacing.xl,
  },
  photoContainer: {
    position: 'relative',
    marginRight: Spacing.md,
  },
  photoThumbnail: {
    width: 140,
    height: 105,
    borderRadius: BorderRadius.lg,
  },
  photoOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    padding: Spacing.xs,
    borderBottomLeftRadius: BorderRadius.lg,
    borderBottomRightRadius: BorderRadius.lg,
  },
  photoLabel: {
    color: 'white',
    fontSize: Typography.sizes.xs,
    textAlign: 'center',
  },
  removePhotoButton: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: 'white',
    borderRadius: BorderRadius.full,
  },
  quickActions: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  quickButton: {
    flex: 1,
  },
  tipsCard: {
    flexDirection: 'row',
    padding: Spacing.lg,
    borderRadius: BorderRadius.xl,
    gap: Spacing.md,
  },
  tipsContent: {
    flex: 1,
  },
  tipsTitle: {
    fontSize: Typography.sizes.md,
    fontWeight: Typography.weights.semibold,
    marginBottom: Spacing.xs,
  },
  tipsText: {
    fontSize: Typography.sizes.sm,
    lineHeight: 20,
  },
  submitSection: {
    paddingHorizontal: Spacing.xl,
    marginTop: Spacing['2xl'],
  },
  minPhotosHint: {
    textAlign: 'center',
    marginTop: Spacing.md,
    fontSize: Typography.sizes.sm,
  },
  bottomPadding: {
    height: 100,
  },
});
