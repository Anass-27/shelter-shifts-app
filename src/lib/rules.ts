export type Profile = {
  id: string;
  role: string;
  medicationTrained: boolean;
  canSignUp: boolean;
};

export type Shift = {
  id: string;
  task: string;
  date: string;
  time: string;
  medication: boolean;
  trip?: {
    cat: string;
    carrier: string;
    address: string;
  };
};

export type Assignments = Record<string, string | null>;

export const OPEN = 'Open';
export const FILLED = 'Filled';

// F1 · R2 · UI-2
export function getStatus(shift: Shift, assignments: Assignments) {
  return assignments[shift.id] ? FILLED : OPEN;
}

// F5 · R10, R11 · UI-10, UI-11
// A1: one volunteer per shift.
// A3: supervised medication shifts are outside the prototype.
export function getSignUpState(
  shift: Shift,
  profile: Profile,
  assignments: Assignments,
) {
  const holder = assignments[shift.id];

  if (holder === profile.id) {
    return {
      canSignUp: false,
      message: 'You are signed up for this shift.',
    };
  }

  if (holder) {
    return {
      canSignUp: false,
      message: 'This shift is already filled.',
    };
  }

  // The coordinator profile is used to review the schedule.
  if (!profile.canSignUp) {
    return {
      canSignUp: false,
      message: 'The coordinator profile can view the schedule.',
    };
  }

  if (shift.medication && !profile.medicationTrained) {
    return {
      canSignUp: false,
      message:
        'Sign-up unavailable: this shift requires medication training, and this profile does not have it yet.',
    };
  }

  return { canSignUp: true, message: '' };
}

// F6 · R12
// Recheck the rules before changing an assignment.
export function signUp(
  shift: Shift,
  profile: Profile,
  assignments: Assignments,
) {
  const state = getSignUpState(shift, profile, assignments);

  if (!state.canSignUp) {
    return { ok: false, assignments, state };
  }

  return {
    ok: true,
    assignments: { ...assignments, [shift.id]: profile.id },
    state,
  };
}

// F2 · R3 · UI-4
export function getMyShifts(
  shifts: Shift[],
  profile: Profile,
  assignments: Assignments,
) {
  return shifts.filter((shift) => assignments[shift.id] === profile.id);
}