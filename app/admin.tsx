/**
 * DFMS Fleet Pro - Admin Dashboard
 * @author Deon (Mr.Deee)
 * @copyright 2026 DFMS Fleet Pro. All rights reserved.
 * @version 1.0.0
 */
import { Ionicons } from '@expo/vector-icons';
import { format } from 'date-fns';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import {
    Alert,
    Dimensions,
    Platform,
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';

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
import {
    AppStats,
    checkStorage,
    clearAllData,
    DailyCheckEntry,
    FuelEntry,
    fuelStorage,
    IncidentReport,
    incidentStorage,
    inspectionStorage,
    MileageEntry,
    mileageStorage,
    statsStorage,
    VehicleInfo,
    VehicleInspection,
    vehicleStorage,
} from '@/utils/storage';

const { width } = Dimensions.get('window');

export default function AdminDashboard() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState<AppStats | null>(null);
  const [vehicle, setVehicle] = useState<VehicleInfo | null>(null);
  const [fuelEntries, setFuelEntries] = useState<FuelEntry[]>([]);
  const [mileageEntries, setMileageEntries] = useState<MileageEntry[]>([]);
  const [checkEntries, setCheckEntries] = useState<DailyCheckEntry[]>([]);
  const [incidents, setIncidents] = useState<IncidentReport[]>([]);
  const [inspections, setInspections] = useState<VehicleInspection[]>([]);
  const [activeTab, setActiveTab] = useState<'overview' | 'fuel' | 'mileage' | 'checks' | 'incidents'>('overview');

  useEffect(() => {
    loadAllData();
  }, []);

  const loadAllData = async () => {
    try {
      const [statsData, vehicleData, fuel, mileage, checks, incidentData, inspectionData] = await Promise.all([
        statsStorage.recalculate(),
        vehicleStorage.get(),
        fuelStorage.getAll(),
        mileageStorage.getAll(),
        checkStorage.getAll(),
        incidentStorage.getAll(),
        inspectionStorage.getAll(),
      ]);

      setStats(statsData);
      setVehicle(vehicleData);
      setFuelEntries(fuel);
      setMileageEntries(mileage);
      setCheckEntries(checks);
      setIncidents(incidentData);
      setInspections(inspectionData);
    } catch (error) {
      console.error('Error loading admin data:', error);
    }
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadAllData();
    setRefreshing(false);
  }, []);

  const handleClearAllData = () => {
    Alert.alert(
      '⚠️ Clear All Data',
      'This will permanently delete all stored data. Are you sure?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: async () => {
            await clearAllData();
            await loadAllData();
            Alert.alert('✅ Done', 'All data has been cleared.');
          },
        },
      ]
    );
  };

  const handleExportData = () => {
    const exportData = {
      exportDate: new Date().toISOString(),
      vehicle,
      stats,
      fuelEntries,
      mileageEntries,
      checkEntries,
      incidents,
      inspections,
    };
    
    // In a real app, this would upload to a server or share
    Alert.alert(
      '📤 Export Data',
      `Data ready for sync:\n\n• ${fuelEntries.length} fuel entries\n• ${mileageEntries.length} mileage records\n• ${checkEntries.length} daily checks\n• ${incidents.length} incidents\n• ${inspections.length} inspections`,
      [{ text: 'OK' }]
    );
    
    console.log('ADMIN_EXPORT_DATA:', JSON.stringify(exportData, null, 2));
  };

  const tabs = [
    { key: 'overview', label: 'Overview', icon: 'grid' as const },
    { key: 'fuel', label: 'Fuel', icon: 'flash' as const },
    { key: 'mileage', label: 'Mileage', icon: 'speedometer' as const },
    { key: 'checks', label: 'Checks', icon: 'checkbox' as const },
    { key: 'incidents', label: 'Incidents', icon: 'warning' as const },
  ];

  const renderTabContent = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <Animated.View entering={FadeInUp.delay(100).springify()}>
            <View style={styles.statsGrid}>
              <StatCard
                title="Total Fuel Spent"
                value={`R${stats?.totalFuelSpent.toFixed(2) || 0}`}
                icon="flash"
                color={colors.success}
                style={styles.statCard}
              />
              <StatCard
                title="Total Mileage"
                value={`${stats?.totalMileage.toLocaleString() || 0} km`}
                icon="speedometer"
                color={colors.info}
                style={styles.statCard}
              />
              <StatCard
                title="Checks Completed"
                value={stats?.checksCompleted || 0}
                icon="checkbox"
                color={colors.warning}
                style={styles.statCard}
              />
              <StatCard
                title="Incidents Reported"
                value={stats?.incidentsReported || 0}
                icon="warning"
                color={colors.danger}
                style={styles.statCard}
              />
              <StatCard
                title="Fuel Efficiency"
                value={`${stats?.avgFuelEfficiency || 0} km/L`}
                icon="leaf"
                color="#22c55e"
                style={styles.statCard}
              />
              <StatCard
                title="Inspections"
                value={inspections.length}
                icon="car"
                color={colors.info}
                style={styles.statCard}
              />
            </View>

            {vehicle && (
              <View style={[styles.vehicleCard, { backgroundColor: colors.card }]}>
                <Text style={[styles.cardTitle, { color: colors.text }]}>Vehicle Info</Text>
                <View style={styles.vehicleInfo}>
                  <Text style={[styles.vehicleName, { color: colors.text }]}>{vehicle.name}</Text>
                  <Text style={[styles.vehiclePlate, { color: colors.textSecondary }]}>{vehicle.plate}</Text>
                  <Text style={[styles.vehicleDetails, { color: colors.textSecondary }]}>
                    {vehicle.make} {vehicle.model} ({vehicle.year})
                  </Text>
                  <Text style={[styles.vehicleDetails, { color: colors.textSecondary }]}>
                    Odometer: {vehicle.mileage?.toLocaleString() || 0} km
                  </Text>
                </View>
              </View>
            )}
          </Animated.View>
        );

      case 'fuel':
        return (
          <Animated.View entering={FadeInUp.delay(100).springify()}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Fuel Entries ({fuelEntries.length})
            </Text>
            {fuelEntries.length === 0 ? (
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>No fuel entries yet</Text>
            ) : (
              fuelEntries.map((entry, index) => (
                <View key={entry.id} style={[styles.entryCard, { backgroundColor: colors.card }]}>
                  <View style={styles.entryHeader}>
                    <Ionicons name="flash" size={20} color={colors.success} />
                    <Text style={[styles.entryDate, { color: colors.text }]}>
                      {format(new Date(entry.date), 'MMM d, yyyy')}
                    </Text>
                  </View>
                  <View style={styles.entryDetails}>
                    <Text style={[styles.entryValue, { color: colors.text }]}>
                      {entry.liters?.toFixed(1)}L @ R{entry.cost?.toFixed(2)}
                    </Text>
                    <Text style={[styles.entrySubtext, { color: colors.textSecondary }]}>
                      {entry.station || 'Unknown station'} • {entry.mileage?.toLocaleString()} km
                    </Text>
                  </View>
                </View>
              ))
            )}
          </Animated.View>
        );

      case 'mileage':
        return (
          <Animated.View entering={FadeInUp.delay(100).springify()}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Mileage Records ({mileageEntries.length})
            </Text>
            {mileageEntries.length === 0 ? (
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>No mileage records yet</Text>
            ) : (
              mileageEntries.map((entry) => (
                <View key={entry.id} style={[styles.entryCard, { backgroundColor: colors.card }]}>
                  <View style={styles.entryHeader}>
                    <Ionicons name="speedometer" size={20} color={colors.info} />
                    <Text style={[styles.entryDate, { color: colors.text }]}>
                      {format(new Date(entry.date), 'MMM d, yyyy')}
                    </Text>
                    <View style={[styles.typeBadge, { backgroundColor: colors.infoLight }]}>
                      <Text style={[styles.typeText, { color: colors.info }]}>{entry.type}</Text>
                    </View>
                  </View>
                  <View style={styles.entryDetails}>
                    <Text style={[styles.entryValue, { color: colors.text }]}>
                      {entry.reading?.toLocaleString()} km
                    </Text>
                    {entry.note && (
                      <Text style={[styles.entrySubtext, { color: colors.textSecondary }]}>
                        {entry.note}
                      </Text>
                    )}
                  </View>
                </View>
              ))
            )}
          </Animated.View>
        );

      case 'checks':
        return (
          <Animated.View entering={FadeInUp.delay(100).springify()}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Daily Checks ({checkEntries.length})
            </Text>
            {checkEntries.length === 0 ? (
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>No daily checks yet</Text>
            ) : (
              checkEntries.map((entry) => (
                <View key={entry.id} style={[styles.entryCard, { backgroundColor: colors.card }]}>
                  <View style={styles.entryHeader}>
                    <Ionicons 
                      name={entry.overallStatus === 'pass' ? 'checkmark-circle' : 'alert-circle'} 
                      size={20} 
                      color={entry.overallStatus === 'pass' ? colors.success : colors.danger} 
                    />
                    <Text style={[styles.entryDate, { color: colors.text }]}>
                      {format(new Date(entry.date), 'MMM d, yyyy')}
                    </Text>
                    <View style={[
                      styles.statusBadge, 
                      { backgroundColor: entry.overallStatus === 'pass' ? colors.successLight : colors.dangerLight }
                    ]}>
                      <Text style={[
                        styles.statusText, 
                        { color: entry.overallStatus === 'pass' ? colors.success : colors.danger }
                      ]}>
                        {entry.overallStatus?.toUpperCase()}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.checksGrid}>
                    {Object.entries(entry.checks).map(([key, value]) => (
                      <View key={key} style={styles.checkItem}>
                        <Ionicons 
                          name={value ? 'checkmark' : 'close'} 
                          size={14} 
                          color={value ? colors.success : colors.danger} 
                        />
                        <Text style={[styles.checkLabel, { color: colors.textSecondary }]}>
                          {key}
                        </Text>
                      </View>
                    ))}
                  </View>
                </View>
              ))
            )}
          </Animated.View>
        );

      case 'incidents':
        return (
          <Animated.View entering={FadeInUp.delay(100).springify()}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Incidents ({incidents.length})
            </Text>
            {incidents.length === 0 ? (
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>No incidents reported</Text>
            ) : (
              incidents.map((incident) => (
                <View key={incident.id} style={[styles.entryCard, { backgroundColor: colors.card }]}>
                  <View style={styles.entryHeader}>
                    <Ionicons name="warning" size={20} color={colors.danger} />
                    <Text style={[styles.entryDate, { color: colors.text }]}>
                      {format(new Date(incident.date), 'MMM d, yyyy HH:mm')}
                    </Text>
                    <View style={[styles.statusBadge, { backgroundColor: colors.warningLight }]}>
                      <Text style={[styles.statusText, { color: colors.warning }]}>
                        {incident.status?.toUpperCase()}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.entryDetails}>
                    <Text style={[styles.entryValue, { color: colors.text }]}>
                      {incident.type}
                    </Text>
                    <Text style={[styles.entrySubtext, { color: colors.textSecondary }]}>
                      {incident.description}
                    </Text>
                  </View>
                </View>
              ))
            )}
          </Animated.View>
        );

      default:
        return null;
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <LinearGradient
          colors={GradientColors.dark as [string, string]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.header}
        >
          <Animated.View entering={FadeInDown.delay(100).springify()}>
            <View style={styles.headerTop}>
              <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                <Ionicons name="arrow-back" size={24} color="white" />
              </TouchableOpacity>
              <Text style={styles.headerTitle}>🔐 Admin Dashboard</Text>
            </View>
            <Text style={styles.headerSubtitle}>
              Fleet Management Backend
            </Text>
            <Text style={styles.lastSync}>
              Last sync: {stats?.lastUpdated ? format(new Date(stats.lastUpdated), 'MMM d, HH:mm') : 'Never'}
            </Text>
          </Animated.View>
        </LinearGradient>

        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          <TouchableOpacity 
            style={[styles.actionBtn, { backgroundColor: colors.info }]}
            onPress={handleExportData}
          >
            <Ionicons name="cloud-upload" size={20} color="white" />
            <Text style={styles.actionBtnText}>Sync Data</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.actionBtn, { backgroundColor: colors.danger }]}
            onPress={handleClearAllData}
          >
            <Ionicons name="trash" size={20} color="white" />
            <Text style={styles.actionBtnText}>Clear All</Text>
          </TouchableOpacity>
        </View>

        {/* Tabs */}
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          style={styles.tabContainer}
          contentContainerStyle={styles.tabContent}
        >
          {tabs.map((tab) => (
            <TouchableOpacity
              key={tab.key}
              style={[
                styles.tab,
                activeTab === tab.key && { backgroundColor: colors.tint },
                activeTab !== tab.key && { backgroundColor: colors.card },
              ]}
              onPress={() => setActiveTab(tab.key as typeof activeTab)}
            >
              <Ionicons 
                name={tab.icon} 
                size={18} 
                color={activeTab === tab.key ? 'white' : colors.textSecondary} 
              />
              <Text style={[
                styles.tabText,
                { color: activeTab === tab.key ? 'white' : colors.textSecondary }
              ]}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Tab Content */}
        <View style={styles.content}>
          {renderTabContent()}
        </View>

        <View style={styles.bottomPadding} />
      </ScrollView>
    </View>
  );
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
    paddingBottom: Spacing.xl,
    paddingHorizontal: Spacing.xl,
    borderBottomLeftRadius: BorderRadius['2xl'],
    borderBottomRightRadius: BorderRadius['2xl'],
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  backButton: {
    marginRight: Spacing.md,
  },
  headerTitle: {
    color: 'white',
    fontSize: Typography.sizes['2xl'],
    fontWeight: Typography.weights.bold,
  },
  headerSubtitle: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: Typography.sizes.md,
    marginTop: Spacing.xs,
  },
  lastSync: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: Typography.sizes.sm,
    marginTop: Spacing.sm,
  },
  actionButtons: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.xl,
    marginTop: Spacing.lg,
    gap: Spacing.md,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    gap: Spacing.sm,
  },
  actionBtnText: {
    color: 'white',
    fontWeight: Typography.weights.semibold,
    fontSize: Typography.sizes.sm,
  },
  tabContainer: {
    marginTop: Spacing.lg,
  },
  tabContent: {
    paddingHorizontal: Spacing.xl,
    gap: Spacing.sm,
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    marginRight: Spacing.sm,
    gap: Spacing.xs,
  },
  tabText: {
    fontSize: Typography.sizes.sm,
    fontWeight: Typography.weights.medium,
  },
  content: {
    paddingHorizontal: Spacing.xl,
    marginTop: Spacing.xl,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
  },
  statCard: {
    width: (width - Spacing.xl * 2 - Spacing.md) / 2,
  },
  vehicleCard: {
    marginTop: Spacing.xl,
    padding: Spacing.lg,
    borderRadius: BorderRadius.xl,
    ...Shadows.md,
  },
  cardTitle: {
    fontSize: Typography.sizes.lg,
    fontWeight: Typography.weights.bold,
    marginBottom: Spacing.md,
  },
  vehicleInfo: {},
  vehicleName: {
    fontSize: Typography.sizes.xl,
    fontWeight: Typography.weights.bold,
  },
  vehiclePlate: {
    fontSize: Typography.sizes.lg,
    marginTop: Spacing.xs,
  },
  vehicleDetails: {
    fontSize: Typography.sizes.sm,
    marginTop: Spacing.xs,
  },
  sectionTitle: {
    fontSize: Typography.sizes.lg,
    fontWeight: Typography.weights.bold,
    marginBottom: Spacing.md,
  },
  emptyText: {
    textAlign: 'center',
    paddingVertical: Spacing.xl,
    fontSize: Typography.sizes.md,
  },
  entryCard: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.xl,
    marginBottom: Spacing.md,
    ...Shadows.sm,
  },
  entryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  entryDate: {
    fontSize: Typography.sizes.md,
    fontWeight: Typography.weights.semibold,
    flex: 1,
  },
  typeBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
  },
  typeText: {
    fontSize: Typography.sizes.xs,
    fontWeight: Typography.weights.semibold,
    textTransform: 'uppercase',
  },
  statusBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
  },
  statusText: {
    fontSize: Typography.sizes.xs,
    fontWeight: Typography.weights.semibold,
  },
  entryDetails: {},
  entryValue: {
    fontSize: Typography.sizes.lg,
    fontWeight: Typography.weights.semibold,
  },
  entrySubtext: {
    fontSize: Typography.sizes.sm,
    marginTop: Spacing.xs,
  },
  checksGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginTop: Spacing.sm,
  },
  checkItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  checkLabel: {
    fontSize: Typography.sizes.xs,
    textTransform: 'capitalize',
  },
  bottomPadding: {
    height: 50,
  },
});
