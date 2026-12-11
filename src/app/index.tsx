import { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  getMyShifts,
  getSignUpState,
  getStatus,
  signUp,
  type Assignments,
  type Profile,
  type Shift,
} from '../lib/rules';

const profiles: Profile[] = [
  {
    id: 'coordinator',
    role: 'Coordinator',
    medicationTrained: false,
    canSignUp: false,
  },
  {
    id: 'student',
    role: 'Student volunteer',
    medicationTrained: true,
    canSignUp: true,
  },
  {
    id: 'retired',
    role: 'Retired volunteer',
    medicationTrained: true,
    canSignUp: true,
  },
  {
    id: 'driver',
    role: 'Volunteer driver',
    medicationTrained: false,
    canSignUp: true,
  },
  {
    id: 'new',
    role: 'New volunteer',
    medicationTrained: false,
    canSignUp: true,
  },
];

// Fixed dates and fictional trip information for evaluation.
const shifts: Shift[] = [
  {
    id: 'tuesday',
    task: 'Morning feeding and cleaning',
    date: 'Tuesday, 24 November 2026',
    time: '07:00',
    medication: false,
  },
  {
    id: 'wednesday',
    task: 'Evening feeding',
    date: 'Wednesday, 25 November 2026',
    time: '17:00',
    medication: true,
  },
  {
    id: 'thursday',
    task: 'Evening feeding',
    date: 'Thursday, 26 November 2026',
    time: '17:00',
    medication: false,
  },
  {
    id: 'friday',
    task: 'Vet trip',
    date: 'Friday, 27 November 2026',
    time: '14:00',
    medication: false,
    trip: {
      cat: 'Miro',
      carrier: 'Blue hard-shell carrier',
      address: '12 Example Street, Kuopio',
    },
  },
];

const initialAssignments: Assignments = {
  tuesday: 'retired',
  wednesday: null,
  thursday: null,
  friday: 'driver',
};

type Booking = {
  assignments: Assignments;
  message: string;
};

type ListScreen = 'schedule' | 'my-shifts';

export default function ShelterShifts() {
  const [showProfiles, setShowProfiles] = useState(false);
  const [profile, setProfile] = useState<Profile>(profiles[0]);
  const [screen, setScreen] = useState<ListScreen>('schedule');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [booking, setBooking] = useState<Booking>({
    assignments: { ...initialAssignments },
    message: '',
  });

  // Store the selected ID so details always use the latest assignments.
  const selectedShift = shifts.find((shift) => shift.id === selectedId);
  const visibleShifts =
    screen === 'schedule'
      ? shifts
      : getMyShifts(shifts, profile, booking.assignments);

  const signUpState = selectedShift
    ? getSignUpState(selectedShift, profile, booking.assignments)
    : null;

  function openList(nextScreen: ListScreen) {
    setScreen(nextScreen);
    setSelectedId(null);
    setBooking((current) => ({ ...current, message: '' }));
  }

  function openShift(shift: Shift) {
    setSelectedId(shift.id);
    setBooking((current) => ({ ...current, message: '' }));
  }

  function chooseProfile(nextProfile: Profile) {
    setProfile(nextProfile);
    setSelectedId(null);
    setBooking((current) => ({ ...current, message: '' }));
  }

  function handleSignUp(shift: Shift) {
    // Use current state so consecutive requests recheck the latest booking.
    setBooking((current) => {
      const result = signUp(shift, profile, current.assignments);

      return {
        assignments: result.assignments,
        message: result.ok
          ? `Sign-up confirmed: ${shift.task}, ${shift.date} at ${shift.time}.`
          : result.state.message,
      };
    });
  }

  function resetSampleData() {
    setBooking({
      assignments: { ...initialAssignments },
      message: '',
    });
    setSelectedId(null);
    setScreen('schedule');
  }

  return (
    <SafeAreaView style={styles.page}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.appName}>Cat Shelter Shifts</Text>

        {/* UI-14 · F1, F2 · R1, R3 */}
        <View style={styles.row}>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{
              selected: !selectedShift && screen === 'schedule',
            }}
            onPress={() => openList('schedule')}
            style={[
              styles.tab,
              !selectedShift && screen === 'schedule' && styles.activeTab,
            ]}
          >
            <Text
              style={[
                styles.tabText,
                !selectedShift && screen === 'schedule' && styles.activeText,
              ]}
            >
              Schedule
            </Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityState={{
              selected: !selectedShift && screen === 'my-shifts',
            }}
            onPress={() => openList('my-shifts')}
            style={[
              styles.tab,
              !selectedShift && screen === 'my-shifts' && styles.activeTab,
            ]}
          >
            <Text
              style={[
                styles.tabText,
                !selectedShift && screen === 'my-shifts' && styles.activeText,
              ]}
            >
              My Shifts
            </Text>
          </Pressable>
        </View>

        {selectedShift && signUpState ? (
          <>
            <Pressable
              accessibilityRole="button"
              onPress={() => openList(screen)}
              style={styles.backButton}
            >
              <Text style={styles.link}>
                {screen === 'schedule'
                  ? 'Back to Schedule'
                  : 'Back to My Shifts'}
              </Text>
            </Pressable>

            <Text accessibilityRole="header" style={styles.heading}>
              Shift Details
            </Text>

            <Text style={styles.body}>{profile.role}</Text>

            {/* UI-6, UI-7 · F3 · R5, R6, R14 */}
            <View style={styles.card}>
              <Text style={styles.task}>{selectedShift.task}</Text>
              <Text style={styles.body}>{selectedShift.date}</Text>
              <Text style={styles.body}>
                Start time: {selectedShift.time}
              </Text>
              <Text style={styles.status}>
                {getStatus(selectedShift, booking.assignments)}
              </Text>
            </View>

            {/* UI-8 · F3 · R7 */}
            {selectedShift.trip && (
              <View style={styles.tripCard}>
                <Text accessibilityRole="header" style={styles.task}>
                  Before you leave
                </Text>
                <Text style={styles.body}>
                  Cat: {selectedShift.trip.cat}
                </Text>
                <Text style={styles.body}>
                  Carrier: {selectedShift.trip.carrier}
                </Text>
                <Text style={styles.body}>
                  Clinic address: {selectedShift.trip.address}
                </Text>
              </View>
            )}

            <View style={styles.card}>
              {/* UI-9 · F4 · R9 */}
              {selectedShift.medication && (
                <Text style={styles.training}>
                  Medication training required
                </Text>
              )}

              {/* UI-13 · F6 · R13 */}
              {booking.message !== '' && (
                <Text
                  accessibilityLiveRegion="polite"
                  style={styles.confirmation}
                >
                  {booking.message}
                </Text>
              )}

              {/* UI-10, UI-11 · F5 · R10, R11 */}
              {signUpState.message !== '' && (
                <Text style={styles.body}>{signUpState.message}</Text>
              )}

              {/* UI-12 · F6 · R12 */}
              <Pressable
                accessibilityRole="button"
                accessibilityState={{
                  disabled: !signUpState.canSignUp,
                }}
                disabled={!signUpState.canSignUp}
                onPress={() => handleSignUp(selectedShift)}
                style={[
                  styles.action,
                  !signUpState.canSignUp && styles.disabledAction,
                ]}
              >
                <Text style={styles.actionText}>Sign up</Text>
              </Pressable>
            </View>
          </>
        ) : (
          <>
            <Text accessibilityRole="header" style={styles.heading}>
              {screen === 'schedule' ? 'Schedule' : 'My Shifts'}
            </Text>

            {/* Prototype testing controls: collapsible to leave more room for shifts. */}
<View style={styles.testingPanel}>
  <Text style={styles.label}>Sample profile: {profile.role}</Text>

  <Pressable
    accessibilityRole="button"
    accessibilityState={{ expanded: showProfiles }}
    onPress={() => setShowProfiles((current) => !current)}
    style={styles.resetButton}
  >
    <Text style={styles.link}>
      {showProfiles ? 'Hide testing controls' : 'Show testing controls'}
    </Text>
  </Pressable>

  {showProfiles && (
    <>
      <View style={styles.row}>
        {profiles.map((item) => {
          const active = item.id === profile.id;

          return (
            <Pressable
              key={item.id}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              onPress={() => {
                chooseProfile(item);
                setShowProfiles(false);
              }}
              style={[
                styles.profileButton,
                active && styles.activeTab,
              ]}
            >
              <Text
                style={[
                  styles.tabText,
                  active && styles.activeText,
                ]}
              >
                {item.role}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityHint="Restores the original sample assignments"
        onPress={() => {
          resetSampleData();
          setShowProfiles(false);
        }}
        style={styles.resetButton}
      >
        <Text style={styles.link}>Reset sample bookings</Text>
      </Pressable>
    </>
  )}
</View>

            {/* UI-5 · F2 · R4 */}
            {visibleShifts.length === 0 && (
              <View style={styles.card}>
                <Text style={styles.body}>
                  No shifts assigned to this profile yet.
                </Text>
              </View>
            )}

            {/* UI-4 · F2 · R3: My Shifts uses the filtered list. */}
            {visibleShifts.map((shift) => (
              <Pressable
                key={shift.id}
                accessibilityRole="button"
                accessibilityHint="Opens shift details"
                onPress={() => openShift(shift)}
                style={styles.card}
              >
                {/* UI-1 · F1 · R1, R14 */}
                <Text style={styles.task}>{shift.task}</Text>
                <Text style={styles.body}>{shift.date}</Text>
                <Text style={styles.body}>
                  Start time: {shift.time}
                </Text>

                {/* UI-2 · F1 · R2 */}
                <Text style={styles.status}>
                  {getStatus(shift, booking.assignments)}
                </Text>

                {/* UI-3 · F4 · R8 */}
                {shift.medication && (
                  <Text style={styles.training}>
                    Medication training required
                  </Text>
                )}
              </Pressable>
            ))}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: '#F6F5F0',
  },
  content: {
    padding: 20,
    paddingBottom: 32,
    gap: 14,
  },
  appName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#41534C',
  },
  heading: {
    fontSize: 30,
    fontWeight: '700',
    color: '#16372E',
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tab: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: '#E3ECE6',
    maxWidth: '100%',
  },
  profileButton: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    maxWidth: '100%',
  },
  activeTab: {
    backgroundColor: '#16372E',
  },
  tabText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#16372E',
  },
  activeText: {
    color: '#FFFFFF',
  },
  testingPanel: {
    padding: 14,
    gap: 10,
    borderRadius: 14,
    backgroundColor: '#E3ECE6',
  },
  label: {
    fontSize: 16,
    fontWeight: '700',
    color: '#16372E',
  },
  card: {
    padding: 16,
    gap: 8,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
  },
  tripCard: {
    padding: 16,
    gap: 10,
    borderRadius: 14,
    backgroundColor: '#E3ECE6',
  },
  task: {
    fontSize: 20,
    fontWeight: '700',
    color: '#16372E',
  },
  body: {
    fontSize: 16,
    color: '#41534C',
  },
  status: {
    fontSize: 16,
    fontWeight: '700',
    color: '#16372E',
  },
  training: {
    fontSize: 16,
    fontWeight: '700',
    color: '#754600',
  },
  confirmation: {
    fontSize: 17,
    fontWeight: '700',
    color: '#16372E',
  },
  action: {
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#16372E',
  },
  disabledAction: {
    backgroundColor: '#526059',
  },
  actionText: {
    fontSize: 17,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  backButton: {
    alignSelf: 'flex-start',
    paddingVertical: 10,
  },
  resetButton: {
    alignSelf: 'flex-start',
    paddingVertical: 10,
  },
  link: {
    fontSize: 16,
    fontWeight: '700',
    color: '#16372E',
    textDecorationLine: 'underline',
  },
});