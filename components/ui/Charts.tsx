import { BorderRadius, Colors, GradientColors, Spacing, Typography } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { StyleSheet, Text, View, ViewStyle } from 'react-native';

interface ProgressRingProps {
  progress: number; // 0-100
  size?: number;
  strokeWidth?: number;
  gradient?: readonly [string, string, ...string[]];
  label?: string;
  sublabel?: string;
  style?: ViewStyle;
}

export function ProgressRing({
  progress,
  size = 120,
  strokeWidth = 10,
  gradient = GradientColors.primary,
  label,
  sublabel,
  style,
}: ProgressRingProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const progressOffset = circumference - (progress / 100) * circumference;
  
  // Create segments for the progress visualization
  const segments = 36;
  const segmentAngle = 360 / segments;
  const filledSegments = Math.round((progress / 100) * segments);

  return (
    <View style={[styles.container, { width: size, height: size }, style]}>
      {/* Background ring */}
      <View
        style={[
          styles.backgroundRing,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            borderWidth: strokeWidth,
            borderColor: colors.border,
          },
        ]}
      />
      
      {/* Progress segments */}
      {Array.from({ length: segments }).map((_, index) => {
        const rotation = index * segmentAngle - 90;
        const isFilled = index < filledSegments;
        
        return (
          <View
            key={index}
            style={[
              styles.segment,
              {
                width: strokeWidth,
                height: strokeWidth * 1.5,
                backgroundColor: isFilled ? gradient[0] : 'transparent',
                transform: [
                  { translateX: -strokeWidth / 2 },
                  { translateY: -size / 2 + strokeWidth / 2 },
                  { rotate: `${rotation}deg` },
                  { translateY: size / 2 - strokeWidth / 2 },
                ],
                top: size / 2,
                left: size / 2,
                borderRadius: strokeWidth / 2,
              },
            ]}
          />
        );
      })}
      
      {/* Center content */}
      <View style={styles.centerContent}>
        <Text style={[styles.progressText, { color: colors.text }]}>
          {Math.round(progress)}%
        </Text>
        {label && (
          <Text style={[styles.label, { color: colors.textSecondary }]}>{label}</Text>
        )}
        {sublabel && (
          <Text style={[styles.sublabel, { color: colors.textMuted }]}>{sublabel}</Text>
        )}
      </View>
    </View>
  );
}

interface MiniChartProps {
  data: number[];
  width?: number;
  height?: number;
  gradient?: readonly [string, string, ...string[]];
  style?: ViewStyle;
}

export function MiniChart({
  data,
  width = 100,
  height = 40,
  gradient = GradientColors.primary,
  style,
}: MiniChartProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  
  const max = Math.max(...data, 1);
  const min = Math.min(...data);
  const range = max - min || 1;

  return (
    <View style={[styles.chartContainer, { width, height }, style]}>
      {data.map((value, index) => {
        const barHeight = ((value - min) / range) * height * 0.8 + height * 0.1;
        const barWidth = (width - (data.length - 1) * 4) / data.length;
        
        return (
          <View
            key={index}
            style={[
              styles.bar,
              {
                width: barWidth,
                height: barHeight,
                backgroundColor: gradient[0],
                opacity: 0.4 + (value / max) * 0.6,
                marginLeft: index > 0 ? 4 : 0,
              },
            ]}
          />
        );
      })}
    </View>
  );
}

interface HorizontalBarProps {
  value: number;
  maxValue: number;
  label: string;
  sublabel?: string;
  gradient?: readonly [string, string, ...string[]];
  height?: number;
  style?: ViewStyle;
}

export function HorizontalBar({
  value,
  maxValue,
  label,
  sublabel,
  gradient = GradientColors.primary,
  height = 8,
  style,
}: HorizontalBarProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const percentage = Math.min((value / maxValue) * 100, 100);

  return (
    <View style={[styles.horizontalBarContainer, style]}>
      <View style={styles.horizontalBarHeader}>
        <Text style={[styles.horizontalBarLabel, { color: colors.text }]}>{label}</Text>
        <Text style={[styles.horizontalBarValue, { color: colors.textSecondary }]}>
          {sublabel || `${value}/${maxValue}`}
        </Text>
      </View>
      <View style={[styles.horizontalBarTrack, { height, backgroundColor: colors.border }]}>
        <LinearGradient
          colors={gradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[styles.horizontalBarFill, { width: `${percentage}%`, height }]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  backgroundRing: {
    position: 'absolute',
  },
  segment: {
    position: 'absolute',
  },
  centerContent: {
    alignItems: 'center',
  },
  progressText: {
    fontSize: Typography.sizes['2xl'],
    fontWeight: Typography.weights.bold,
  },
  label: {
    fontSize: Typography.sizes.sm,
    fontWeight: Typography.weights.medium,
    marginTop: Spacing.xs,
  },
  sublabel: {
    fontSize: Typography.sizes.xs,
  },
  chartContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  bar: {
    borderRadius: BorderRadius.sm,
  },
  horizontalBarContainer: {
    marginVertical: Spacing.sm,
  },
  horizontalBarHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.xs,
  },
  horizontalBarLabel: {
    fontSize: Typography.sizes.sm,
    fontWeight: Typography.weights.medium,
  },
  horizontalBarValue: {
    fontSize: Typography.sizes.sm,
  },
  horizontalBarTrack: {
    borderRadius: BorderRadius.full,
    overflow: 'hidden',
  },
  horizontalBarFill: {
    borderRadius: BorderRadius.full,
  },
});
