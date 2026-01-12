/**
 * DFMS Fleet Pro - Dashboard Screen
 * @author Deon (Mr.Deee)
 * @copyright 2026 DFMS Fleet Pro. All rights reserved.
 * @version 1.0.0
 */
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import * as Location from 'expo-location';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useEffect, useState } from 'react';
import {
    Alert,
    Dimensions,
    Modal,
    Platform,
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import Animated, {
    FadeInDown,
    FadeInUp,
    useAnimatedStyle,
    useSharedValue,
    withRepeat,
    withSequence,
    withTiming,
} from 'react-native-reanimated';

import { HorizontalBar } from '@/components/ui/Charts';
import { GradientCard } from '@/components/ui/GradientCard';
import { ModernButton } from '@/components/ui/ModernButton';
import { StatCard } from '@/components/ui/StatCard';
import {
    ActionColors,
    BorderRadius,
    Colors,
    GradientColors,
    Shadows,
    Spacing,
    Typography,
} from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import {
    AppStats,
    checkStorage,
    DailyCheckEntry,
    initializeDemoData,
    statsStorage,
    VehicleInfo,
    vehicleStorage,
} from '@/utils/storage';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - Spacing.xl * 2 - Spacing.md) / 2;

export default function DashboardScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState<AppStats | null>(null);
  const [vehicle, setVehicle] = useState<VehicleInfo | null>(null);
  const [todayCheck, setTodayCheck] = useState<DailyCheckEntry | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [modalType, setModalType] = useState<'incident' | 'repair' | null>(null);
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(true);

  const pulseValue = useSharedValue(1);

  useEffect(() => {
    loadData();
    
    pulseValue.value = withRepeat(
      withSequence(
        withTiming(1.05, { duration: 1000 }),
        withTiming(1, { duration: 1000 })
      ),
      -1,
      true
    );
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      
      const existingStats = await statsStorage.get();
      if (existingStats.checksCompleted === 0 && existingStats.totalFuelSpent === 0) {
        await initializeDemoData();
      }

      const [statsData, vehicleData, checkData] = await Promise.all([
        statsStorage.recalculate(),
        vehicleStorage.get(),
        checkStorage.getTodayCheck(),
      ]);

      setStats(statsData);
      setVehicle(vehicleData);
      setTodayCheck(checkData);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  }, []);

  const requestRoadsideAssistance = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Required', 'Location permission is needed for roadside assistance.');
        return;
      }

      const location = await Location.getCurrentPositionAsync({});
      const { latitude, longitude } = location.coords;
      
      Alert.alert(
        '🚨 Roadside Assistance',
        `Your location has been shared:\n📍 ${latitude.toFixed(4)}, ${longitude.toFixed(4)}\n\nHelp is on the way!`,
        [{ text: 'OK', style: 'default' }]
      );
    } catch (error) {
      Alert.alert('Error', 'Could not get your location. Please try again.');
    }
  };

  const openModal = (type: 'incident' | 'repair') => {
    setModalType(type);
    setDescription('');
    setModalVisible(true);
  };

  const submitReport = async () => {
    if (!description.trim()) {
      Alert.alert('Error', 'Please provide a description.');
      return;
    }

    const title = modalType === 'incident' ? 'Incident Reported' : 'Repair Requested';
    Alert.alert('✅ ' + title, 'Your report has been submitted successfully.');
    setModalVisible(false);
    setDescription('');
  };

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulseValue.value }],
  }));

  const quickActions = [
    {
      icon: 'flash' as const,
      label: 'Fuel',
      subtitle: 'Log refuel',
      gradient: ActionColors.fuel.gradient as [string, string],
      route: '/fuel' as const,
    },
    {
      icon: 'speedometer' as const,
      label: 'Mileage',
      subtitle: 'Update reading',
      gradient: ActionColors.mileage.gradient as [string, string],
      route: '/mileage' as const,
    },
    {
      icon: 'checkbox' as const,
      label: 'Daily Check',
      subtitle: todayCheck ? 'Completed' : 'Pending',
      gradient: ActionColors.dailyCheck.gradient as [string, string],
      route: '/daily-check' as const,
      badge: todayCheck ? '✓' : '!',
    },
    {
      icon: 'car' as const,
      label: 'Inspection',
      subtitle: 'Vehicle photos',
      gradient: ActionColors.inspection.gradient as [string, string],
      route: '/vehicle-inspection' as const,
    },
  ];

  const emergencyActions = [
    {
      icon: 'warning' as const,
      label: 'Report Incident',
      gradient: ActionColors.incident.gradient as [string, string],
      action: () => openModal('incident'),
    },
    {
      icon: 'construct' as const,
      label: 'Request Repair',
      gradient: ActionColors.repair.gradient as [string, string],
      action: () => openModal('repair'),
    },
  ];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
      
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <LinearGradient
          colors={GradientColors.primary as [string, string]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.header}
        >
          <Animated.View entering={FadeInDown.delay(100).springify()}>
            <Text style={styles.greeting}>Good {getTimeOfDay()}</Text>
            <Text style={styles.title}>DFMS Fleet Pro</Text>
          </Animated.View>
          
          <View style={styles.headerActions}>
            <TouchableOpacity
              style={styles.adminButton}
              onPress={() => router.push('/admin')}
            >
              <Ionicons name="shield" size={24} color="white" />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.profileButton}
              onPress={() => Alert.alert('Profile', 'Profile settings coming soon!')}
            >
              <Ionicons name="person-circle" size={40} color="white" />
            </TouchableOpacity>
          </View>
        </LinearGradient>

        {/* Vehicle Card */}
        {vehicle && (
          <Animated.View entering={FadeInUp.delay(200).springify()} style={styles.vehicleCard}>
            <LinearGradient
              colors={GradientColors.dark as [string, string]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.vehicleGradient}
            >
              <View style={styles.vehicleHeader}>
                <View>
                  <Text style={styles.vehicleName}>{vehicle.name}</Text>
                  <Text style={styles.vehiclePlate}>{vehicle.plate}</Text>
                </View>
                <View style={styles.vehicleStatus}>
                  <View style={styles.statusDot} />
                  <Text style={styles.statusText}>Active</Text>
                </View>
              </View>
              
              <View style={styles.vehicleStats}>
                <View style={styles.vehicleStat}>
                  <Ionicons name="speedometer-outline" size={20} color="rgba(255,255,255,0.7)" />
                  <Text style={styles.vehicleStatValue}>{vehicle.mileage.toLocaleString()} km</Text>
                </View>
                <View style={styles.vehicleStat}>
                  <Ionicons name="car-outline" size={20} color="rgba(255,255,255,0.7)" />
                  <Text style={styles.vehicleStatValue}>{vehicle.make} {vehicle.model}</Text>
                </View>
                <View style={styles.vehicleStat}>
                  <Ionicons name="calendar-outline" size={20} color="rgba(255,255,255,0.7)" />
                  <Text style={styles.vehicleStatValue}>{vehicle.year}</Text>
                </View>
              </View>
            </LinearGradient>
          </Animated.View>
        )}

        {/* Stats Grid */}
        <Animated.View entering={FadeInUp.delay(300).springify()} style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Overview</Text>
          <View style={styles.statsGrid}>
            <StatCard
              title="Fuel Spent"
              value={`R${stats?.totalFuelSpent.toFixed(0) || 0}`}
              icon="flash"
              color={colors.success}
              trend="up"
              trendValue="+12%"
              style={styles.statCard}
              onPress={() => router.push('/fuel')}
            />
            <StatCard
              title="Total Mileage"
              value={`${stats?.totalMileage.toLocaleString() || 0}`}
              subtitle="kilometers"
              icon="speedometer"
              color={colors.info}
              style={styles.statCard}
              onPress={() => router.push('/mileage')}
            />
            <StatCard
              title="Checks Done"
              value={stats?.checksCompleted || 0}
              icon="checkbox"
              color={colors.warning}
              style={styles.statCard}
              onPress={() => router.push('/daily-check')}
            />
            <StatCard
              title="Efficiency"
              value={`${stats?.avgFuelEfficiency || 0}`}
              subtitle="km/L"
              icon="leaf"
              color="#22c55e"
              trend="up"
              trendValue="+5%"
              style={styles.statCard}
              onPress={() => router.push('/fuel')}
            />
          </View>
        </Animated.View>

        {/* Quick Actions */}
        <Animated.View entering={FadeInUp.delay(400).springify()} style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Quick Actions</Text>
          <View style={styles.actionsGrid}>
            {quickActions.map((action) => (
              <GradientCard
                key={action.label}
                title={action.label}
                subtitle={action.subtitle}
                icon={action.icon}
                gradient={action.gradient}
                badge={action.badge}
                onPress={() => router.push(action.route)}
                style={styles.actionCard}
                size="medium"
              />
            ))}
          </View>
        </Animated.View>

        {/* Roadside Assistance */}
        <Animated.View entering={FadeInUp.delay(500).springify()} style={styles.section}>
          <Animated.View style={pulseStyle}>
            <TouchableOpacity onPress={requestRoadsideAssistance} activeOpacity={0.9}>
              <LinearGradient
                colors={ActionColors.roadside.gradient as [string, string]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.emergencyCard}
              >
                <Ionicons name="car-sport" size={32} color="white" />
                <View style={styles.emergencyText}>
                  <Text style={styles.emergencyTitle}>🚨 Roadside Assistance</Text>
                  <Text style={styles.emergencySubtitle}>Tap for immediate help</Text>
                </View>
                <Ionicons name="chevron-forward" size={24} color="white" />
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>
        </Animated.View>

        {/* Emergency Actions */}
        <Animated.View entering={FadeInUp.delay(600).springify()} style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Report & Request</Text>
          <View style={styles.emergencyGrid}>
            {emergencyActions.map((action) => (
              <GradientCard
                key={action.label}
                title={action.label}
                icon={action.icon}
                gradient={action.gradient}
                onPress={action.action}
                style={styles.emergencyActionCard}
                size="small"
              />
            ))}
          </View>
        </Animated.View>

        {/* Today's Progress */}
        <Animated.View entering={FadeInUp.delay(700).springify()} style={styles.section}>
          <View style={[styles.progressCard, { backgroundColor: colors.card }]}>
            <Text style={[styles.progressTitle, { color: colors.text }]}>Today's Progress</Text>
            <HorizontalBar
              value={todayCheck ? 100 : 0}
              maxValue={100}
              label="Daily Check"
              sublabel={todayCheck ? 'Completed' : 'Pending'}
              gradient={todayCheck ? GradientColors.success as [string, string] : GradientColors.warning as [string, string]}
            />
            <HorizontalBar
              value={75}
              maxValue={100}
              label="Fuel Level"
              sublabel="75%"
              gradient={GradientColors.info as [string, string]}
            />
            <HorizontalBar
              value={30}
              maxValue={100}
              label="Today's Route"
              sublabel="30% complete"
              gradient={GradientColors.primary as [string, string]}
            />
          </View>
        </Animated.View>
      </ScrollView>

      {/* Report Modal */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <BlurView intensity={20} style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>
              {modalType === 'incident' ? '⚠️ Report Incident' : '🔧 Request Repair'}
            </Text>
            
            <TextInput
              style={[styles.modalInput, { 
                backgroundColor: colors.backgroundSecondary,
                color: colors.text,
                borderColor: colors.border,
              }]}
              placeholder={modalType === 'incident' 
                ? 'Describe what happened...' 
                : 'Describe the repair needed...'}
              placeholderTextColor={colors.textMuted}
              multiline
              numberOfLines={4}
              value={description}
              onChangeText={setDescription}
              textAlignVertical="top"
            />

            <View style={styles.modalButtons}>
              <ModernButton
                title="Cancel"
                variant="ghost"
                onPress={() => setModalVisible(false)}
                style={styles.modalButton}
              />
              <ModernButton
                title="Submit"
                gradient={modalType === 'incident' 
                  ? GradientColors.danger as [string, string]
                  : GradientColors.primary as [string, string]}
                onPress={submitReport}
                style={styles.modalButton}
              />
            </View>
          </View>
        </BlurView>
      </Modal>
    </View>
  );
}

function getTimeOfDay(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Morning';
  if (hour < 17) return 'Afternoon';
  return 'Evening';
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: Spacing['3xl'],
  },
  header: {
    paddingTop: Platform.OS === 'ios' ? 60 : 50,
    paddingBottom: Spacing['2xl'],
    paddingHorizontal: Spacing.xl,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    borderBottomLeftRadius: BorderRadius['2xl'],
    borderBottomRightRadius: BorderRadius['2xl'],
  },
  greeting: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: Typography.sizes.md,
    fontWeight: Typography.weights.medium,
  },
  title: {
    color: 'white',
    fontSize: Typography.sizes['3xl'],
    fontWeight: Typography.weights.bold,
    marginTop: Spacing.xs,
  },
  creatorTag: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: Typography.sizes.sm,
    fontWeight: Typography.weights.medium,
    marginTop: Spacing.xs,
    fontStyle: 'italic',
  },
  profileButton: {
    marginTop: Spacing.sm,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  adminButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  vehicleCard: {
    marginHorizontal: Spacing.xl,
    marginTop: -Spacing.xl,
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
    ...Shadows.lg,
  },
  vehicleGradient: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.xl,
  },
  vehicleHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.lg,
  },
  vehicleName: {
    color: 'white',
    fontSize: Typography.sizes.xl,
    fontWeight: Typography.weights.bold,
  },
  vehiclePlate: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: Typography.sizes.md,
    marginTop: Spacing.xs,
  },
  vehicleStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(16, 185, 129, 0.2)',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#10b981',
    marginRight: Spacing.xs,
  },
  statusText: {
    color: '#10b981',
    fontSize: Typography.sizes.sm,
    fontWeight: Typography.weights.semibold,
  },
  vehicleStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  vehicleStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  vehicleStatValue: {
    color: 'white',
    fontSize: Typography.sizes.sm,
    fontWeight: Typography.weights.medium,
  },
  section: {
    paddingHorizontal: Spacing.xl,
    marginTop: Spacing.xl,
  },
  sectionTitle: {
    fontSize: Typography.sizes.xl,
    fontWeight: Typography.weights.bold,
    marginBottom: Spacing.md,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
  },
  statCard: {
    width: CARD_WIDTH,
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
  },
  actionCard: {
    width: CARD_WIDTH,
  },
  emergencyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.lg,
    borderRadius: BorderRadius.xl,
    gap: Spacing.md,
  },
  emergencyText: {
    flex: 1,
  },
  emergencyTitle: {
    color: 'white',
    fontSize: Typography.sizes.lg,
    fontWeight: Typography.weights.bold,
  },
  emergencySubtitle: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: Typography.sizes.sm,
    marginTop: Spacing.xs,
  },
  emergencyGrid: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  emergencyActionCard: {
    flex: 1,
  },
  progressCard: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.xl,
    ...Shadows.md,
  },
  progressTitle: {
    fontSize: Typography.sizes.lg,
    fontWeight: Typography.weights.bold,
    marginBottom: Spacing.md,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContent: {
    width: width - Spacing['2xl'] * 2,
    padding: Spacing.xl,
    borderRadius: BorderRadius.xl,
    ...Shadows.xl,
  },
  modalTitle: {
    fontSize: Typography.sizes.xl,
    fontWeight: Typography.weights.bold,
    marginBottom: Spacing.lg,
    textAlign: 'center',
  },
  modalInput: {
    borderWidth: 1,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    minHeight: 120,
    fontSize: Typography.sizes.md,
    marginBottom: Spacing.lg,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  modalButton: {
    flex: 1,
  },
});
