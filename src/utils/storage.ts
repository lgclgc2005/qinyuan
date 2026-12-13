import type {
  AppView,
  AppointmentBooking,
  ChatMessageItem,
  ConversationStep,
  EntryIntent,
  FamilyProfileData,
  SavedSessionRecord,
  WaterSolutionResult,
} from '../types/water';

const ACTIVE_DRAFT_KEY = 'qinyuan_ai_water_active_draft_v1';
const HISTORY_LIST_KEY = 'qinyuan_ai_water_history_v1';
const BOOKINGS_KEY = 'qinyuan_ai_water_bookings_v1';

export interface ActiveDraftState {
  sessionId: string;
  view: AppView;
  intent: EntryIntent;
  profile: FamilyProfileData;
  messages: ChatMessageItem[];
  currentStep: ConversationStep;
  completedSteps: ConversationStep[];
  solution: WaterSolutionResult | null;
  updatedAt: number;
}

export const EMPTY_PROFILE: FamilyProfileData = {
  familySize: '',
  houseType: '',
  houseArea: '',
  waterNeeds: [],
  existingDevices: [],
  budget: '',
  additionalNeeds: '',
};

export function loadActiveDraft(): ActiveDraftState | null {
  try {
    const raw = window.localStorage.getItem(ACTIVE_DRAFT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ActiveDraftState;
    if (!parsed || typeof parsed !== 'object' || !parsed.profile) return null;
    return {
      ...parsed,
      profile: { ...EMPTY_PROFILE, ...parsed.profile },
      messages: Array.isArray(parsed.messages) ? parsed.messages : [],
      completedSteps: Array.isArray(parsed.completedSteps) ? parsed.completedSteps : [],
    };
  } catch {
    return null;
  }
}

export function saveActiveDraft(state: ActiveDraftState): void {
  try {
    window.localStorage.setItem(ACTIVE_DRAFT_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function clearActiveDraft(): void {
  try {
    window.localStorage.removeItem(ACTIVE_DRAFT_KEY);
  } catch {
    // Ignore
  }
}

export function loadSessionHistory(): SavedSessionRecord[] {
  try {
    const raw = window.localStorage.getItem(HISTORY_LIST_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SavedSessionRecord[]) : [];
  } catch {
    return [];
  }
}

export function upsertSessionHistory(record: SavedSessionRecord): SavedSessionRecord[] {
  const existing = loadSessionHistory().filter((r) => r.id !== record.id);
  const next = [record, ...existing].slice(0, 12);
  try {
    window.localStorage.setItem(HISTORY_LIST_KEY, JSON.stringify(next));
  } catch {
    // Ignore
  }
  return next;
}

export function deleteSessionHistoryItem(id: string): SavedSessionRecord[] {
  const next = loadSessionHistory().filter((r) => r.id !== id);
  try {
    window.localStorage.setItem(HISTORY_LIST_KEY, JSON.stringify(next));
  } catch {
    // Ignore
  }
  return next;
}

export function loadBookings(): AppointmentBooking[] {
  try {
    const raw = window.localStorage.getItem(BOOKINGS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as AppointmentBooking[]) : [];
  } catch {
    return [];
  }
}

export function saveBooking(booking: AppointmentBooking): AppointmentBooking[] {
  const next = [booking, ...loadBookings()].slice(0, 10);
  try {
    window.localStorage.setItem(BOOKINGS_KEY, JSON.stringify(next));
  } catch {
    // Ignore
  }
  return next;
}
