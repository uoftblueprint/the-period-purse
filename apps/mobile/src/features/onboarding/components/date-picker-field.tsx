import { useState } from 'react';
import { View } from 'react-native';
import { Image } from 'expo-image';
import { Modal, Portal, Surface, Text, TouchableRipple, useTheme } from 'react-native-paper';

import CalendarIcon from '@/assets/icons/calendar-action-button/calendar_icon.svg';
import { MonthCalendar } from '@/components/month-calendar';
import type { AppTheme } from '@/constants/theme';

type Props = {
  value: string | null; // 'YYYY-MM-DD', or null if nothing chosen
  onChange: (date: string) => void;
};

export function DatePickerField({ value, onChange }: Props) {
  const theme = useTheme<AppTheme>();
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* White card with a slight shadow */}
      <Surface
        elevation={2}
        style={{
          alignSelf: 'center',
          width: '60%',
          borderRadius: theme.radii.md,
          backgroundColor: theme.colors.surface,
          overflow: 'hidden',
        }}
      >
        <TouchableRipple
          onPress={() => setOpen(true)}
          accessibilityRole="button"
          accessibilityLabel="Choose date"
        >
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: theme.spacing.three,
              paddingVertical: theme.spacing.three,
              paddingHorizontal: theme.spacing.three,
            }}
          >
            <Text
              variant="bodyLarge"
              style={{
                color: theme.colors.onSurface,
                fontWeight: '600',
                fontSize: 17,
              }}
            >
              {value ?? 'Choose date'}
            </Text>

            <Image
              source={CalendarIcon}
              tintColor={theme.colors.outline}
              contentFit="contain"
              style={{ width: 18, height: 20 }}
            />
          </View>
        </TouchableRipple>
      </Surface>

      {/* Calendar popup */}
      <Portal>
        <Modal
          visible={open}
          onDismiss={() => setOpen(false)}
          contentContainerStyle={{
            margin: theme.spacing.four,
            height: 420,
            borderRadius: theme.radii.lg,
            backgroundColor: theme.colors.surface,
            overflow: 'hidden',
          }}
        >
          <MonthCalendar
            selectedDate={value ?? undefined}
            onDayPress={(date) => {
              onChange(date);
              setOpen(false);
            }}
          />
        </Modal>
      </Portal>
    </>
  );
}