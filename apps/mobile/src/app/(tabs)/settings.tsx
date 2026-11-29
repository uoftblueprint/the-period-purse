import { useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { Divider, List, Switch, Text, useTheme } from "react-native-paper";
import { SymbolView } from "expo-symbols";
import type { AppTheme } from "@/constants/theme";
import { DeleteDataItem } from "@/features/settings/components/delete-data-item";
import { TrackingSwitches } from "@/features/settings/components/tracking-switches";

export default function SettingsScreen() {
  const theme = useTheme<AppTheme>();
  const [remindSymptoms, setRemindSymptoms] = useState(true);
  const renderChevron = () => (
    <View
      style={[
        styles.chevronCircle,
        {
          backgroundColor: theme.colors.surface,
          borderRadius: theme.radii.full,
        },
      ]}
    >
      <SymbolView
        name="chevron.right"
        size={14}
        tintColor={theme.colors.futurePeriodDate}
      />
    </View>
  );

  const rowTitleStyle = [
    theme.fonts.bodyMedium,
    { color: theme.colors.onBackground, fontSize: 15 },
  ];

  const rowDescriptionStyle = [
    theme.fonts.bodySmall,
    { color: theme.colors.outlineVariant, fontSize: 12 },
  ];

  const sectionHeaderStyle = [
    theme.fonts.bodyLarge,
    { color: theme.colors.onBackground },
  ];

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: theme.colors.background }]}
      contentContainerStyle={{
        paddingHorizontal: theme.spacing.three,
        paddingTop: theme.spacing.five,
        paddingBottom: theme.spacing.four,
      }}
    >
      {/* Tracking: which symptoms the daily form shows */}
      <List.Section style={{ marginTop: 0 }}>
        <Text
          style={[sectionHeaderStyle, { marginBottom: theme.spacing.one }]}
          accessibilityRole="header"
        >
          Tracking
        </Text>
        <TrackingSwitches />
      </List.Section>

      {/* Notifications */}
      <List.Section style={{ marginTop: theme.spacing.three }}>
        <Text
          style={[sectionHeaderStyle, { marginBottom: theme.spacing.one }]}
        >
          Notifications
        </Text>
        <List.Item
          title="Remind me to log symptoms"
          description="Everyday at 10pm"
          titleStyle={rowTitleStyle}
          descriptionStyle={rowDescriptionStyle}
          accessibilityLabel="Remind me to log symptoms, everyday at 10pm"
          accessibilityRole="switch"
          style={styles.row}
          right={() => (
            <Switch
              value={remindSymptoms}
              onValueChange={setRemindSymptoms}
              color={theme.colors.primary}
            />
          )}
        />
        <Divider style={{ backgroundColor: theme.colors.outlineVariant }} />
        <List.Item
          title="Customize Notifications"
          titleStyle={rowTitleStyle}
          accessibilityLabel="Customize Notifications"
          accessibilityRole="button"
          style={styles.row}
          onPress={() => {}}
          right={renderChevron}
        />
        <Divider style={{ backgroundColor: theme.colors.outlineVariant }} />
      </List.Section>

      {/* Account Settings */}
      <List.Section style={{ marginTop: theme.spacing.three }}>
        <Text
          style={[sectionHeaderStyle, { marginBottom: theme.spacing.one }]}
        >
          Account Settings
        </Text>
        <List.Item
          title="Privacy & Security"
          titleStyle={rowTitleStyle}
          accessibilityLabel="Privacy & Security"
          accessibilityRole="button"
          style={styles.row}
          onPress={() => {}}
          right={renderChevron}
        />
        <Divider style={{ backgroundColor: theme.colors.outlineVariant }} />
        <List.Item
          title="Backup Account"
          titleStyle={rowTitleStyle}
          accessibilityLabel="Backup Account"
          accessibilityRole="button"
          style={styles.row}
          onPress={() => {}}
          right={renderChevron}
        />
        <Divider style={{ backgroundColor: theme.colors.outlineVariant }} />
        <DeleteDataItem />
      </List.Section>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  row: {
    paddingHorizontal: 0,
  },
  chevronCircle: {
    width: 28,
    height: 28,
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
  },
});