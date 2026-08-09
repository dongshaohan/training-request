export type LearningMode = 'online' | 'offline';
export type ApplicationStatus = 'confirmed' | 'cancelled';

export interface DynamicField {
  id: string;
  label: string;
  type: 'text' | 'textarea' | 'select' | 'radio' | 'checkbox';
  required?: boolean;
  options?: string[];
  placeholder?: string;
}

export interface Location {
  id: string;
  name: string;
  address: string;
  room: string;
  capacity: number;
  enrolled: number;
}

export interface Session {
  id: string;
  startAt: string;
  endAt: string;
  meetingUrl?: string;
  locations?: Location[];
}

export interface Course {
  id: string;
  code: string;
  title: string;
  category: string;
  description: string;
  objectives: string[];
  audience: string;
  prerequisites: string[];
  instructor: string;
  durationHours: number;
  mode: LearningMode;
  registrationDeadline: string;
  sessions: Session[];
  extraFields?: DynamicField[];
}

export interface Applicant {
  fullName: string;
  employeeId: string;
  department: string;
  email: string;
  phone: string;
  address: string;
  emergencyContact: string;
  emergencyPhone: string;
  jobTitle?: string;
  workLocation?: string;
  manager?: string;
  accessibilityNeeds?: string;
  notes?: string;
}

export interface ApplicationDraft {
  courseId: string;
  sessionId: string;
  locationId?: string;
  applicant: Applicant;
  extraAnswers: Record<string, string | string[]>;
}

export interface Application extends ApplicationDraft {
  id: string;
  status: ApplicationStatus;
  submittedAt: string;
}
