import { ProcedureType, Finding } from '../mstData';
export type { ProcedureType };

export interface PatientInfo {
  name: string;
  dateOfBirth?: string;
  age?: string;
  gender: 'Male' | 'Female' | 'Other';
  patientId: string;
  examDate: string;
  signature?: string; // Optional legacy compatibility
  signerRole?: 'physician' | 'patient';
  signedAt?: string;
}

export interface ProcedureInfo {
  type: ProcedureType;
  sedation: 'None' | 'Midazolam' | 'Propofol' | 'Both';
  doctor: string;
  indication: string;
}

export interface ReportData {
  patient: PatientInfo;
  procedure: ProcedureInfo;
  clinicalSummary: string;
  findings: Finding[];
  diagnosis: string;
  recommendation: string;
  aiGeneratedDiagnosis?: string;
  aiGeneratedRecommendation?: string;
  isAiAssisted?: boolean;
}

export interface StoredReport {
  id: string;
  savedAt: string;
  updatedAt: string;
  createdAt?: string;
  patientName: string;
  patientId: string;
  dateOfBirth?: string;
  age?: string;
  gender: 'Male' | 'Female' | 'Other';
  examDate: string;
  procedureType: ProcedureType;
  sedation: string;
  doctor: string;
  indication: string;
  diagnosis: string;
  recommendation: string;
  clinicalSummary: string;
  findingsCount: number;
  biopsyCount: number;
  biopsyBottles: string[];
  findingsSummary: string;
  isAiAssisted?: boolean;
  data: ReportData;
}

export type PatientWorklistStatus = 'waiting' | 'in_progress' | 'completed' | 'cancelled';

export interface PreRegisteredPatient {
  id: string;
  patientId: string; // Chart number (e.g. P-261025-1234)
  name: string;
  gender: 'Male' | 'Female' | 'Other';
  dateOfBirth?: string;
  age?: string;
  scheduledDate: string; // YYYY-MM-DD
  scheduledTime?: string; // HH:mm
  procedureType: ProcedureType;
  sedation: 'None' | 'Midazolam' | 'Propofol' | 'Both';
  indication?: string;
  notes?: string;
  doctor?: string;
  status: PatientWorklistStatus;
  createdAt: string;
  updatedAt: string;
}

