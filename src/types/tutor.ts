/**
 * Shared types for the tutor activation flow.
 * Mirrors what the DB will hold once migration 00005_activation_flow.sql is applied.
 */

export type TutorActivationStatus =
  | 'new'
  | 'profile_incomplete'
  | 'awaiting_payment'
  | 'active'
  | 'suspended';

export type ProficiencyLevel = 'beginner' | 'intermediate' | 'advanced';

export interface AvailabilitySlot {
  /** 0=Sunday, 1=Monday, ..., 6=Saturday */
  dayOfWeek: number;
  /** HH:mm, 24-hour */
  startTime: string;
  /** HH:mm, 24-hour */
  endTime: string;
}

export interface TutorProfileFields {
  headline: string | null;
  bio: string | null;
  languagesSpoken: string[];
  teachingExperienceYears: number | null;
  education: string | null;
  certifications: string[];
  hourlyRateKsh: number | null;
  availability: AvailabilitySlot[];
  profilePhotoUrl: string | null;
  introVideoUrl: string | null;
}

export interface ActivationStatusInfo {
  status: TutorActivationStatus;
  activatedAt: string | null;
  profileCompletionPct: number;
}

export interface StudentRequest {
  id: string;
  studentName: string;
  country: string;
  learningGoal: string;
  currentLevel: ProficiencyLevel;
  preferredSchedule: string;
}

export interface ActivationPaymentRecord {
  paynectaReference: string;
  merchantRequestId: string | null;
  checkoutRequestId: string | null;
  amount: number;
  status: 'pending' | 'completed' | 'failed';
  mpesaReceipt: string | null;
  phone: string;
  completedAt: string | null;
}
