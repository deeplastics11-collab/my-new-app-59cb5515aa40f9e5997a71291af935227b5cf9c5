import { BorderRadius, Colors, Shadows, Spacing, Typography } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import {
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    ViewStyle,
} from 'react-native';
import {
    Easing,
    useSharedValue,
    withRepeat,
    withTiming
} from 'react-native-reanimated';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: keyof typeof Ionicons.glyphMap;
  trend?: 'up' | 'down' | 'neutral';
  trendValue?: string;
  color?: string;
  gradient?: readonly [string, string, ...string[]];
  style?: ViewStyle;
  loading?: boolean;
  onPress?: () => void;
}

export function StatCard({
  title,
  value,
  subtitle,
  icon,
  trend,
  trendValue,
  color,
  gradient,
  style,
  loading = false,
  onPress,
}: StatCardProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  
  const shimmerPosition = useSharedValue(0);

  React.useEffect(() => {
    if (loading) {
      shimmerPosition.value = withRepeat(
        withTiming(1, { duration: 1500, easing: Easing.linear }),
        -1,
        false
      );
    }
  }, [loading]);

  const getTrendIcon = () => {
    switch (trend) {
      case 'up':
        return 'trending-up';
      case 'down':
        return 'trending-down';
      default:
        return 'remove';
    }
  };

  const getTrendColor = () => {
    switch (trend) {
      case 'up':
        return colors.success;
      case 'down':
        return colors.danger;
      default:
        return colors.textMuted;
    }
  };

  if (gradient) {
    const content = (
      <View style={[styles.container, style]}>
        <LinearGradient
          colors={gradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.gradientContent}
        >
          <View style={styles.header}>
            {icon && (
              <View style={[styles.iconContainer, { backgroundColor: 'rgba(255,255,255,0.2)' }]}>
                <Ionicons name={icon} size={20} color="white" />
              </View>
            )}
            <Text style={[styles.title, { color: 'rgba(255,255,255,0.9)' }]}>{title}</Text>
          </View>
          <Text style={[styles.value, { color: 'white' }]}>{value}</Text>
          {subtitle && <Text style={[styles.subtitle, { color: 'rgba(255,255,255,0.7)' }]}>{subtitle}</Text>}
          {trend && (
            <View style={styles.trendContainer}>
              <Ionicons name={getTrendIcon()} size={16} color="white" />
              {trendValue && <Text style={[styles.trendText, { color: 'white' }]}>{trendValue}</Text>}
            </View>
          )}
        </LinearGradient>
      </View>
    );
    
    return onPress ? (
      <TouchableOpacity onPress={onPress} activeOpacity={0.8}>
        {content}
      </TouchableOpacity>
    ) : content;
  }

  const cardContent = (
    <View style={[styles.container, { backgroundColor: colors.card }, style]}>
      <View style={styles.content}>
        <View style={styles.header}>
          {icon && (
            <View style={[styles.iconContainer, { backgroundColor: color ? `${color}20` : colors.infoLight }]}>
              <Ionicons name={icon} size={20} color={color || colors.info} />
            </View>
          )}
          <Text style={[styles.title, { color: colors.textSecondary }]}>{title}</Text>
        </View>
        <Text style={[styles.value, { color: colors.text }]}>{value}</Text>
        {subtitle && <Text style={[styles.subtitle, { color: colors.textMuted }]}>{subtitle}</Text>}
        {trend && (
          <View style={styles.trendContainer}>
            <Ionicons name={getTrendIcon()} size={16} color={getTrendColor()} />
            {trendValue && (
              <Text style={[styles.trendText, { color: getTrendColor() }]}>{trendValue}</Text>
            )}
          </View>
        )}
      </View>
    </View>
  );

  return onPress ? (
    <TouchableOpacity onPress={onPress} activeOpacity={0.8}>
      {cardContent}
    </TouchableOpacity>
  ) : cardContent;
}

const styles = StyleSheet.create({
  container: {
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
    ...Shadows.md,
  },
  content: {
    padding: Spacing.lg,
  },
  gradientContent: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.xl,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.sm,
  },
  title: {
    fontSize: Typography.sizes.sm,
    fontWeight: Typography.weights.medium,
    flex: 1,
  },
  value: {
    fontSize: Typography.sizes['3xl'],
    fontWeight: Typography.weights.bold,
    marginBottom: Spacing.xs,
  },
  subtitle: {
    fontSize: Typography.sizes.sm,
  },
  trendContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: Spacing.sm,
  },
  trendText: {
    fontSize: Typography.sizes.sm,
    fontWeight: Typography.weights.medium,
    marginLeft: Spacing.xs,
  },
});
