/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import QRCode from 'qrcode';
import { 
  ClipboardList, 
  User, 
  Stethoscope, 
  FileText, 
  Printer, 
  PlusCircle, 
  Trash2, 
  CheckCircle2, 
  AlertCircle, 
  RotateCcw,
  Sparkles, 
  Loader2,
  Tag,
  SlidersHorizontal,
  Layers,
  ChevronDown,
  Scissors,
  Minus,
  Plus,
  Save,
  FolderOpen,
  Clock,
  Check,
  X,
  FileSpreadsheet,
  Download,
  QrCode,
  Copy,
  Smartphone,
  ListOrdered,
  ArrowUp,
  ArrowDown,
  Hash,
  RefreshCw,
  BookmarkCheck,
  FileDown,
  FileCheck2,
  PieChart as PieChartIcon,
  BarChart3,
  Settings2,
  UserPlus,
  ListPlus,
  Table,
  Eye,
  Bookmark,
  Star,
  ClipboardPaste,
  ClipboardCheck,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ProcedureType,
  Finding,
  FindingAttributes,
  BiopsyIntervention,
  BIOPSY_INTERVENTION_TYPES,
  BIOPSY_SITES_PRESETS,
  MST_LOCATIONS,
  MST_FINDINGS_BY_PROCEDURE,
  MST_FINDINGS_CATALOG,
  INITIAL_FINDINGS_BY_PROCEDURE,
  getFindingTypesForProcedure,
  getFindingConfig,
  composeMstDescription,
  deriveDiagnosesFromFindings,
} from './mstData.ts';
import { FindingsDashboard } from './components/FindingsDashboard';
import { PdfExportModal } from './components/PdfExportModal';
import { MstIndicationSelector } from './components/MstIndicationSelector';
import { SavedReportsTable } from './components/SavedReportsTable';
import { PatientWorklistView } from './components/PatientWorklistView';
import { PreRegisterPatientModal } from './components/PreRegisterPatientModal';
import { SignaturePad } from './components/SignaturePad';
import { HeaderUserProfile } from './components/HeaderUserProfile';
import { ReportCompletionBar } from './components/ReportCompletionBar';
import { FinalResultModal } from './components/FinalResultModal';
import { PrototypePresetModal } from './components/PrototypePresetModal';
import { 
  FindingPrototype, 
  getDefaultPrototypeForFinding, 
  saveFindingAsDefaultPrototype 
} from './utils/prototypeStorage';
import { exportReportToPdf } from './utils/pdfGenerator';
import {
  PatientInfo,
  ProcedureInfo,
  ReportData,
  StoredReport,
  PreRegisteredPatient,
  PatientWorklistStatus,
} from './types/report';
import {
  getStoredReportsList,
  saveReportToRegistry,
  deleteReportFromRegistry,
  deleteMultipleReportsFromRegistry,
  exportReportsListToCSV,
  generateNewPatientChartNumber,
} from './utils/reportStorage';
import {
  getStoredWorklist,
  saveWorklistItem,
  updateWorklistStatus,
  deleteWorklistItem,
  deleteMultipleWorklistItems,
  exportWorklistToCSV,
} from './utils/worklistStorage';
import {
  getStoredDefaultSignature,
  saveStoredDefaultSignature,
  removeStoredDefaultSignature,
} from './utils/signatureStorage';
import {
  getStoredDoctorProfile,
  formatDoctorDisplayName,
  DoctorProfile,
} from './utils/doctorProfileStorage';

export const calculateAgeFromDOB = (dobString?: string, refDateString?: string): string => {
  if (!dobString) return '';
  const dob = new Date(dobString);
  if (isNaN(dob.getTime())) return '';

  const refDate = refDateString ? new Date(refDateString) : new Date();
  if (isNaN(refDate.getTime())) return '';

  let age = refDate.getFullYear() - dob.getFullYear();
  const monthDiff = refDate.getMonth() - dob.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && refDate.getDate() < dob.getDate())) {
    age--;
  }

  return age >= 0 ? String(age) : '0';
};

export interface SavedDraft {
  id: string;
  savedAt: string;
  patientName: string;
  patientId: string;
  procedureType: string;
  examDate: string;
  findingsCount: number;
  data: ReportData;
  hasAiContent?: boolean;
}

const DRAFT_STORAGE_KEY = 'endoreport_saved_drafts_v1';
const AUTO_SAVE_STORAGE_KEY = 'endoreport_auto_save_v1';

export interface AutoSavePayload {
  savedAt: string;
  timeStr: string;
  data: ReportData;
}

const getStoredAutoSave = (): AutoSavePayload | null => {
  try {
    const raw = localStorage.getItem(AUTO_SAVE_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch (e) {
    console.error('Failed to parse auto-save from localStorage:', e);
    return null;
  }
};

const getStoredDrafts = (): SavedDraft[] => {
  try {
    const raw = localStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch (e) {
    console.error('Failed to parse drafts from localStorage:', e);
    return [];
  }
};

export const composeClinicalSummaryParagraph = (
  findings: Finding[],
  procedureType: string
): string => {
  if (!findings || findings.length === 0) {
    return 'Endoscopic examination completed without documented findings.';
  }

  const normalSites = findings.filter(f => f.findingType === 'Normal');
  const abnormalSites = findings.filter(f => f.findingType !== 'Normal');
  const biopsySites = findings.filter(f => f.biopsy?.performed);

  const sentences: string[] = [];

  const examOrgan = procedureType === 'EGD' 
    ? 'upper gastrointestinal tract (esophagus, stomach, and duodenum)' 
    : procedureType === 'Colonoscopy'
    ? 'colorectal tract from cecum to rectum'
    : 'rectum and sigmoid colon';

  if (abnormalSites.length === 0) {
    sentences.push(
      `Endoscopic examination of the ${examOrgan} revealed normal mucosal integrity and vascular architecture throughout, with no evidence of erosion, active ulceration, bleeding, or mucosal malignancy.`
    );
  } else {
    const abnormalDescriptions = abnormalSites.map(f => `${f.location}: ${f.description}`);
    sentences.push(
      `Endoscopic examination of the ${examOrgan} demonstrated notable findings: ${abnormalDescriptions.join('; ')}.`
    );

    if (normalSites.length > 0) {
      const normalLocList = normalSites.map(f => f.location).join(', ');
      sentences.push(
        `The remaining visualized anatomical segments (${normalLocList}) appeared unremarkable with intact mucosa and preserved vascular pattern.`
      );
    }
  }

  if (biopsySites.length > 0) {
    const biopsyDetails = biopsySites.map(f => {
      const b = f.biopsy!;
      const countStr = b.sampleCount ? ` (${b.sampleCount} piece${b.sampleCount > 1 ? 's' : ''})` : '';
      const bottleStr = b.bottleLabel ? ` [Specimen ${b.bottleLabel}]` : '';
      return `${b.interventionType || 'Biopsy'} was performed at ${f.location} - ${b.targetSite || 'lesion'}${countStr}${bottleStr}`;
    });
    sentences.push(
      `Intervention/Tissue sampling: ${biopsyDetails.join('; ')}.`
    );
  }

  return sentences.join(' ');
};

export const composeNaturalClinicalSummary = (
  findings: Finding[],
  procedureType: string,
  indication?: string
): { summary: string; sentences: string[] } => {
  const sentences: string[] = [];

  const examOrgan = procedureType === 'EGD' 
    ? 'upper gastrointestinal tract (esophagus, stomach, and proximal duodenum)' 
    : procedureType === 'Colonoscopy'
    ? 'colorectal tract from cecum to rectum'
    : 'rectum and sigmoid colon';

  const normalSites = findings.filter(f => f.findingType === 'Normal');
  const abnormalSites = findings.filter(f => f.findingType !== 'Normal');
  const biopsySites = findings.filter(f => f.biopsy?.performed);

  // 1. Examination Scope & Clinical Context
  const indicationPart = indication && indication.trim() ? ` indicated for ${indication.trim()}` : '';
  sentences.push(
    `An endoscopic examination of the ${examOrgan}${indicationPart} was performed under conscious sedation.`
  );

  // 2. Notable Pathological & Endoscopic Findings
  if (abnormalSites.length === 0) {
    sentences.push(
      `Thorough endoscopic visualization demonstrated intact mucosal architecture and preserved vascular networks throughout, with no evidence of erosion, ulceration, significant bleeding, or neoplasia.`
    );
  } else {
    const detailedDescriptions = abnormalSites.map(f => {
      let desc = `${f.location}: ${f.description || f.findingType}`;
      if (f.attributes && Object.keys(f.attributes).length > 0) {
        const attrDetails = Object.entries(f.attributes)
          .filter(([_, v]) => Boolean(v))
          .map(([k, v]) => `${k}: ${v}`)
          .slice(0, 2)
          .join(', ');
        if (attrDetails) desc += ` (${attrDetails})`;
      }
      return desc;
    });
    sentences.push(
      `Notable endoscopic findings were identified as follows: ${detailedDescriptions.join('; ')}.`
    );
  }

  // 3. Status of Visually Normal Segments
  if (normalSites.length > 0 && abnormalSites.length > 0) {
    const normalLocList = normalSites.map(f => f.location).join(', ');
    sentences.push(
      `The remaining visualized anatomical segments (${normalLocList}) appeared unremarkable with intact mucosa and preserved vascular pattern.`
    );
  }

  // 4. Tissue Sampling and Intervention
  if (biopsySites.length > 0) {
    const biopsySummaries = biopsySites.map((f, idx) => {
      const b = f.biopsy!;
      const countStr = b.sampleCount ? ` (${b.sampleCount} piece${b.sampleCount > 1 ? 's' : ''})` : '';
      const bottleStr = b.bottleLabel ? ` assigned to bottle [${b.bottleLabel}]` : ` [Bottle #${b.sequenceNumber || idx + 1}]`;
      return `${b.interventionType || 'Biopsy'} was performed at ${f.location} - ${b.targetSite || 'target lesion'}${countStr}${bottleStr}`;
    });
    sentences.push(
      `Endoscopic tissue sampling/intervention was performed: ${biopsySummaries.join('; ')}.`
    );
  }

  return {
    summary: sentences.join(' '),
    sentences,
  };
};

const escapeCsvCell = (value: string | number | boolean | null | undefined): string => {
  if (value === null || value === undefined) return '""';
  const str = String(value);
  return `"${str.replace(/"/g, '""')}"`;
};

// Generates and downloads CSV for the current active endoscopy report
export const exportReportToCSV = (data: ReportData) => {
  const p = data.patient;
  const proc = data.procedure;
  const rows: string[][] = [];

  // Section 1: Report Metadata
  rows.push(['[내시경 검사 결과 보고서 데이터 (Endoscopy Report Data)]', '', '', '', '', '', '', '', '', '']);
  rows.push(['환자성명', p.name || '미기입', '등록번호(Chart No.)', p.patientId || '미기입', '생년월일(DOB)', p.dateOfBirth || '미기입', '나이', p.age ? `${p.age}세` : '미기입', '성별', p.gender]);
  rows.push(['검사일자', p.examDate || '', '검사종류', proc.type, '진정방법', proc.sedation, '시행의사', proc.doctor || '미기입', '전자서명', p.signature ? `완료 (${p.signerRole === 'patient' ? '환자' : '시행의사'})` : '미서명']);
  rows.push(['임상적응증(Indication)', proc.indication || '', '', '', '', '', '', '', '', '']);
  rows.push(['Clinical Summary (종합소견요약)', data.clinicalSummary || '', '', '', '', '', '', '', '', '']);
  rows.push(['최종내시경진단(Endoscopic Diagnosis)', data.diagnosis || '', '', '', '', '', '', '', '', '']);
  rows.push(['임상권고사항(Recommendations)', data.recommendation || '', '', '', '', '', '', '', '', '']);
  rows.push([]);

  // Section 2: Anatomical Findings & Biopsy Specifications Table
  rows.push(['[해부학적 관찰 소견 및 조직생검 상세 목록]', '', '', '', '', '', '', '', '', '']);
  rows.push([
    '번호(No.)',
    '관찰부위(Location)',
    '소견분류(Finding Type)',
    '상세기술문(Description)',
    'MST 세부속성(Attributes)',
    '조직생검(Biopsy)',
    '검체병순번(Bottle #)',
    '용기라벨(Bottle Label)',
    '생검목표부위(Target Site)',
    '채취검체수(Sample Count)',
    '시술명(Intervention Type)'
  ]);

  data.findings.forEach((finding, index) => {
    const attrSummary = Object.entries(finding.attributes || {})
      .filter(([_, v]) => v)
      .map(([k, v]) => `${k}: ${v}`)
      .join('; ');

    const biopsy = finding.biopsy;
    rows.push([
      String(index + 1),
      finding.location,
      finding.findingType,
      finding.description,
      attrSummary,
      biopsy?.performed ? '시행 (Yes)' : '미시행 (No)',
      biopsy?.performed ? (biopsy.sequenceNumber ? `#${biopsy.sequenceNumber}` : '') : '',
      biopsy?.performed ? (biopsy.bottleLabel || '') : '',
      biopsy?.performed ? (biopsy.targetSite || '') : '',
      biopsy?.performed ? String(biopsy.sampleCount || 1) : '',
      biopsy?.performed ? (biopsy.interventionType || '') : ''
    ]);
  });

  const csvContent = '\uFEFF' + rows.map(row => row.map(escapeCsvCell).join(',')).join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const safeName = (p.name || '환자').replace(/[^a-zA-Z0-9가-힣_-]/g, '');
  const safeId = (p.patientId || 'NOID').replace(/[^a-zA-Z0-9_-]/g, '');
  const dateStr = p.examDate || new Date().toISOString().split('T')[0];
  link.href = url;
  link.setAttribute('download', `내시경결과지_${safeName}_${safeId}_${proc.type}_${dateStr}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

// Generates and downloads CSV for all stored drafts in localStorage
export const exportDraftsListToCSV = (drafts: SavedDraft[]) => {
  const rows: string[][] = [];
  rows.push([
    '저장일시',
    '환자명',
    '등록번호(차트번호)',
    '생년월일(DOB)',
    '나이',
    '성별',
    '검사일자',
    '검사종류',
    '진정마취',
    '시행의사',
    '관찰부위수',
    '비정상소견요약',
    '생검시행여부',
    'Clinical Summary',
    '최종진단',
    '권고사항'
  ]);

  drafts.forEach(draft => {
    const d = draft.data;
    const abnormalFindings = d.findings
      .filter(f => f.findingType !== 'Normal')
      .map(f => `${f.location}: ${f.findingType}`)
      .join(' | ');
    const hasBiopsy = d.findings.some(f => f.biopsy?.performed) ? '시행' : '미시행';

    rows.push([
      new Date(draft.savedAt).toLocaleString('ko-KR'),
      d.patient.name,
      d.patient.patientId,
      d.patient.dateOfBirth || '',
      d.patient.age ? `${d.patient.age}세` : '',
      d.patient.gender,
      d.patient.examDate,
      d.procedure.type,
      d.procedure.sedation,
      d.procedure.doctor,
      String(d.findings.length),
      abnormalFindings || 'Normal mucosa only',
      hasBiopsy,
      d.clinicalSummary || '',
      d.diagnosis || '',
      d.recommendation || ''
    ]);
  });

  const csvContent = '\uFEFF' + rows.map(row => row.map(escapeCsvCell).join(',')).join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const dateStr = new Date().toISOString().split('T')[0];
  link.href = url;
  link.setAttribute('download', `내시경_결과지_임시보관목록_${dateStr}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export const generateReportQRText = (report: ReportData, mode: 'summary' | 'json'): string => {
  if (mode === 'json') {
    const compactPayload = {
      patient: report.patient,
      procedure: report.procedure,
      diagnosis: report.diagnosis,
      findingsSummary: report.findings.map(f => ({
        location: f.location,
        type: f.findingType,
        desc: f.description,
        biopsy: f.biopsy?.performed ? `${f.biopsy.targetSite || ''} (${f.biopsy.sampleCount || 1}p)` : null
      })),
      recommendation: report.recommendation,
      issuedAt: new Date().toISOString()
    };
    return JSON.stringify(compactPayload);
  }

  // Human-readable summary for mobile device camera scan
  const p = report.patient;
  const proc = report.procedure;
  const biopsyList = report.findings
    .filter(f => f.biopsy?.performed)
    .map(f => `${f.location}: ${f.biopsy?.targetSite || '생검'} (${f.biopsy?.sampleCount || 1}ea)`)
    .join(', ');

  const abnormalFindings = report.findings
    .filter(f => f.findingType !== 'Normal')
    .map(f => `• [${f.location}] ${f.findingType}`)
    .join('\n');

  return `[내시경 검사 결과 보고서]
환자성명: ${p.name || '미입력'} (${p.patientId || 'ID없음'})
생년월일: ${p.dateOfBirth || '-'} (${p.age ? `${p.age}세` : '-'}, ${p.gender === 'Male' ? '남성' : p.gender === 'Female' ? '여성' : '기타'})
검사종류: ${proc.type} (${proc.sedation})
검사일자: ${p.examDate || '-'}
시행의사: ${proc.doctor || '미기재'}
최종진단: ${report.diagnosis || '상세 소견 참조'}
${abnormalFindings ? `주요소견:\n${abnormalFindings}\n` : ''}${biopsyList ? `조직생검: ${biopsyList}\n` : ''}권고사항: ${report.recommendation || '-'}`;
};

const initialFindings: Finding[] = INITIAL_FINDINGS_BY_PROCEDURE.EGD;

const initialData: ReportData = {
  patient: {
    name: '',
    dateOfBirth: '',
    age: '',
    gender: 'Male',
    patientId: '',
    examDate: new Date().toISOString().split('T')[0],
  },
  procedure: {
    type: 'EGD',
    sedation: 'Propofol',
    doctor: '',
    indication: '',
  },
  clinicalSummary: composeClinicalSummaryParagraph(initialFindings, 'EGD'),
  findings: initialFindings,
  diagnosis: '',
  recommendation: '',
};

const getCategoryColor = (findingType: string) => {
  switch (findingType) {
    case 'Normal':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    case 'Peptic Ulcer':
    case 'Ulcer':
    case 'Colorectal Cancer / Mass':
    case 'Gastric / Esophageal Neoplasm':
    case 'Rectal / Sigmoid Mass':
    case 'Tumor / Mass':
    case 'Solitary Rectal Ulcer Syndrome':
      return 'bg-rose-50 text-rose-700 border-rose-200';
    case 'Colon Polyp / Adenoma':
    case 'Sigmoid / Rectal Polyp':
    case 'Gastric / Esophageal Polyp':
    case 'Polyp':
    case 'Esophagogastric Varices':
    case 'Varices':
    case 'Hemorrhoids / Anal Canal Lesion':
    case 'Hemorrhoids / Anal Disease':
      return 'bg-amber-50 text-amber-700 border-amber-200';
    case 'Reflux Esophagitis':
    case 'Gastritis / Mucosal Change':
    case 'Colitis / Inflammatory Bowel Disease':
    case 'Colitis / IBD':
    case 'Proctitis / Distal Colitis':
    case 'Duodenitis / Duodenal Lesion':
      return 'bg-indigo-50 text-indigo-700 border-indigo-200';
    case 'Colon Diverticulum':
    case 'Sigmoid Diverticulum':
    case 'Diverticulum':
    case 'Melanosis Coli':
    case 'Subepithelial Tumor':
      return 'bg-purple-50 text-purple-700 border-purple-200';
    case 'Bowel Preparation Quality':
    case 'Bowel Preparation':
      return 'bg-teal-50 text-teal-700 border-teal-200';
    case 'Vascular Ectasia / GAVE':
    case 'Vascular Ectasia / Angiodysplasia':
    case 'Vascular Ectasia':
      return 'bg-pink-50 text-pink-700 border-pink-200';
    default:
      return 'bg-slate-50 text-slate-700 border-slate-200';
  }
};

export default function App() {
  const [hasDefaultSignature, setHasDefaultSignature] = useState<boolean>(() => {
    return Boolean(getStoredDefaultSignature()?.signature);
  });

  const [data, setData] = useState<ReportData>(() => {
    const defaultSig = getStoredDefaultSignature();
    const storedProfile = getStoredDoctorProfile();
    const profileDoctorName = formatDoctorDisplayName(storedProfile);
    const todayStr = new Date().toLocaleDateString('ko-KR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
    const freshChartId = generateNewPatientChartNumber();

    if (defaultSig && defaultSig.signature) {
      return {
        ...initialData,
        patient: {
          ...initialData.patient,
          patientId: freshChartId,
          signature: defaultSig.signature,
          signerRole: 'physician',
          signedAt: todayStr,
        },
        procedure: {
          ...initialData.procedure,
          doctor: defaultSig.doctorName || profileDoctorName || initialData.procedure.doctor || '전호 전문의',
        },
      };
    }

    return {
      ...initialData,
      patient: {
        ...initialData.patient,
        patientId: freshChartId,
      },
      procedure: {
        ...initialData.procedure,
        doctor: profileDoctorName || initialData.procedure.doctor || '전호 전문의',
      },
    };
  });
  const [activeReportId, setActiveReportId] = useState<string | undefined>(undefined);
  const [savedReports, setSavedReports] = useState<StoredReport[]>(() => getStoredReportsList());
  const [activeTab, setActiveTab] = useState<'edit' | 'preview' | 'records' | 'dashboard'>('edit');
  const [recordsSubTab, setRecordsSubTab] = useState<'worklist' | 'saved_reports'>('worklist');
  const [worklist, setWorklist] = useState<PreRegisteredPatient[]>(() => getStoredWorklist());
  const [isPreRegisterModalOpen, setIsPreRegisterModalOpen] = useState(false);
  const [editingWorklistPatient, setEditingWorklistPatient] = useState<PreRegisteredPatient | null>(null);
  const [isQuickWorklistPickerOpen, setIsQuickWorklistPickerOpen] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  // LocalStorage Draft Management States
  const [savedDrafts, setSavedDrafts] = useState<SavedDraft[]>(() => getStoredDrafts());
  const [isDraftModalOpen, setIsDraftModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [lastSavedTime, setLastSavedTime] = useState<string | null>(null);
  const [showResumeNotice, setShowResumeNotice] = useState<boolean>(() => {
    const drafts = getStoredDrafts();
    return drafts.length > 0;
  });

  // QR Code States
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  const [qrMode, setQrMode] = useState<'summary' | 'json'>('summary');
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string>('');
  const [includeQrOnReport, setIncludeQrOnReport] = useState<boolean>(true);
  const [isCopied, setIsCopied] = useState<boolean>(false);

  // PDF Export States
  const [isPdfModalOpen, setIsPdfModalOpen] = useState<boolean>(false);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState<boolean>(false);

  // Final Result Modal State
  const [isFinalResultModalOpen, setIsFinalResultModalOpen] = useState<boolean>(false);

  // Attribute Copy & Paste Clipboard State
  const [copiedAttributes, setCopiedAttributes] = useState<{
    findingType: string;
    procedureType: ProcedureType;
    attributes: FindingAttributes;
    location?: string;
    copiedAt: string;
  } | null>(null);

  // Prototype Preset Modal State
  const [isPrototypeModalOpen, setIsPrototypeModalOpen] = useState<boolean>(false);

  // Smooth jump to incomplete report section in editor
  const handleJumpToSection = (sectionId: string) => {
    setActiveTab('edit');
    setTimeout(() => {
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        el.classList.add('ring-4', 'ring-indigo-400', 'transition-all');
        setTimeout(() => {
          el.classList.remove('ring-4', 'ring-indigo-400');
        }, 2200);
      }
    }, 120);
  };

  useEffect(() => {
    let isMounted = true;
    const textToEncode = generateReportQRText(data, qrMode);
    QRCode.toDataURL(textToEncode, {
      width: 480,
      margin: 2,
      color: {
        dark: '#0f172a',
        light: '#ffffff'
      },
      errorCorrectionLevel: 'M'
    })
      .then(url => {
        if (isMounted) setQrCodeDataUrl(url);
      })
      .catch(err => {
        console.error('Failed to generate QR code:', err);
      });

    return () => {
      isMounted = false;
    };
  }, [data, qrMode]);

  // Auto-Save States (1-minute periodic auto-save)
  const [isAutoSaveEnabled, setIsAutoSaveEnabled] = useState<boolean>(true);
  const [lastAutoSavedTime, setLastAutoSavedTime] = useState<string | null>(() => {
    const stored = getStoredAutoSave();
    return stored ? stored.timeStr : null;
  });
  const [isAutoSavingNow, setIsAutoSavingNow] = useState<boolean>(false);

  // Keep latest data in ref for interval timer without closure capture bugs
  const dataRef = useRef(data);
  useEffect(() => {
    dataRef.current = data;
  }, [data]);

  // Real-time synchronization of Clinical Summary when examination data (findings or procedure type) changes
  const [isSummaryAutoSync, setIsSummaryAutoSync] = useState<boolean>(true);
  const [isGeneratingSummary, setIsGeneratingSummary] = useState<boolean>(false);
  const [aiSummarySentences, setAiSummarySentences] = useState<string[] | null>(null);
  const [isAiSummaryExpanded, setIsAiSummaryExpanded] = useState<boolean>(true);

  // Automatically update Clinical Summary in real time whenever examination data changes
  useEffect(() => {
    if (!isSummaryAutoSync) return;
    const newSummary = composeClinicalSummaryParagraph(data.findings, data.procedure.type);
    setData(prev => {
      if (prev.clinicalSummary === newSummary) return prev;
      return {
        ...prev,
        clinicalSummary: newSummary,
      };
    });
  }, [data.findings, data.procedure.type, isSummaryAutoSync]);

  // Periodic Auto-Save every 60 seconds (1 minute)
  useEffect(() => {
    if (!isAutoSaveEnabled) return;

    const interval = setInterval(() => {
      const currentData = dataRef.current;
      // Only auto-save if user entered meaningful data
      const hasContent = Boolean(
        currentData.patient.name.trim() ||
        currentData.patient.patientId.trim() ||
        currentData.patient.dateOfBirth ||
        currentData.procedure.doctor.trim() ||
        currentData.diagnosis.trim() ||
        currentData.recommendation.trim() ||
        currentData.patient.signature ||
        currentData.findings.some(f => f.findingType !== 'Normal' || f.biopsy?.performed)
      );

      if (!hasContent) return;

      setIsAutoSavingNow(true);
      const now = new Date();
      const timeStr = now.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

      try {
        const payload: AutoSavePayload = {
          savedAt: now.toISOString(),
          timeStr,
          data: JSON.parse(JSON.stringify(currentData)),
        };
        localStorage.setItem(AUTO_SAVE_STORAGE_KEY, JSON.stringify(payload));
        setLastAutoSavedTime(timeStr);

        // Also sync into savedDrafts list with an auto-save identifier
        const patientName = currentData.patient.name.trim() || '이름 미기입';
        const patientId = currentData.patient.patientId.trim() || 'ID 미기입';
        const autoDraft: SavedDraft = {
          id: 'draft-autosave-current',
          savedAt: now.toISOString(),
          patientName: `${patientName} [자동저장]`,
          patientId,
          procedureType: currentData.procedure.type,
          examDate: currentData.patient.examDate || now.toISOString().split('T')[0],
          findingsCount: currentData.findings.length,
          data: JSON.parse(JSON.stringify(currentData)),
        };

        setSavedDrafts(prev => {
          const filtered = prev.filter(d => d.id !== 'draft-autosave-current');
          const updated = [autoDraft, ...filtered].slice(0, 20);
          localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(updated));
          return updated;
        });
      } catch (err) {
        console.error('Auto-save error:', err);
      } finally {
        setTimeout(() => setIsAutoSavingNow(false), 1200);
      }
    }, 60000); // 1 minute (60,000 ms)

    return () => clearInterval(interval);
  }, [isAutoSaveEnabled]);

  const generateAIDiagnosis = async () => {
    setIsGenerating(true);
    setAiError(null);
    try {
      const response = await fetch('/api/ai/diagnose', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ findings: data.findings, procedureType: data.procedure.type }),
      });

      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || `서버 오류 (${response.status})`);
      }

      const generatedDiagnosis = result.diagnosis || data.diagnosis;
      const generatedRecommendation = result.recommendation || data.recommendation;

      const updatedData: ReportData = {
        ...data,
        diagnosis: generatedDiagnosis,
        recommendation: generatedRecommendation,
        aiGeneratedDiagnosis: generatedDiagnosis,
        aiGeneratedRecommendation: generatedRecommendation,
        isAiAssisted: true,
      };

      setData(updatedData);

      // Immediately sync AI-generated diagnosis & recommendation to localStorage
      try {
        const now = new Date();
        const timeStr = now.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        const payload: AutoSavePayload = {
          savedAt: now.toISOString(),
          timeStr,
          data: JSON.parse(JSON.stringify(updatedData)),
        };
        localStorage.setItem(AUTO_SAVE_STORAGE_KEY, JSON.stringify(payload));
        setLastAutoSavedTime(timeStr);

        const patientName = updatedData.patient.name.trim() || '이름 미기입';
        const patientId = updatedData.patient.patientId.trim() || 'ID 미기입';
        const autoDraft: SavedDraft = {
          id: 'draft-autosave-current',
          savedAt: now.toISOString(),
          patientName: `${patientName} [자동저장]`,
          patientId,
          procedureType: updatedData.procedure.type,
          examDate: updatedData.patient.examDate || now.toISOString().split('T')[0],
          findingsCount: updatedData.findings.length,
          data: JSON.parse(JSON.stringify(updatedData)),
          hasAiContent: true,
        };

        setSavedDrafts(prev => {
          const filtered = prev.filter(d => d.id !== 'draft-autosave-current');
          const updated = [autoDraft, ...filtered].slice(0, 20);
          localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(updated));
          return updated;
        });
      } catch (saveErr) {
        console.warn('Auto-save after AI generation failed:', saveErr);
      }

      showToast('AI 최종 진단명 및 권고사항이 생성되어 로컬 스토리지에 자동 저장되었습니다.');
    } catch (error: any) {
      console.error("AI Generation failed:", error);
      setAiError(error.message || 'AI 진단 보조 생성에 실패했습니다.');
    } finally {
      setIsGenerating(false);
    }
  };

  // AI-powered Clinical Summary generation synthesizing findings sentence-by-sentence
  const handleGenerateAIClinicalSummary = async () => {
    setIsGeneratingSummary(true);
    try {
      const response = await fetch('/api/ai/summarize-clinical', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          procedureType: data.procedure.type,
          indication: data.procedure.indication,
          findings: data.findings,
        }),
      });

      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || `서버 응답 오류 (${response.status})`);
      }

      if (result.summary) {
        const summaryText = result.summary.trim();
        const sentences = Array.isArray(result.sentences) && result.sentences.length > 0
          ? result.sentences
          : summaryText.split(/(?<=[.!?])\s+/).filter(Boolean);

        setAiSummarySentences(sentences);
        setIsSummaryAutoSync(false); // Pause auto-sync so the AI-generated synthesized summary is preserved

        const updatedData: ReportData = {
          ...data,
          clinicalSummary: summaryText,
          isAiAssisted: true,
        };
        setData(updatedData);

        // Immediately auto-save to draft storage
        try {
          const now = new Date();
          const timeStr = now.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
          const payload: AutoSavePayload = {
            savedAt: now.toISOString(),
            timeStr,
            data: JSON.parse(JSON.stringify(updatedData)),
          };
          localStorage.setItem(AUTO_SAVE_STORAGE_KEY, JSON.stringify(payload));
          setLastAutoSavedTime(timeStr);
        } catch (saveErr) {
          console.warn('Auto-save after AI clinical summary failed:', saveErr);
        }

        showToast(`AI가 현재 검사(${data.procedure.type})와 ${data.findings.length}개 소견을 한 문장씩 자연스럽게 병합하여 종합 소견(Clinical Summary)을 작성했습니다.`);
      } else {
        throw new Error('요약 결과가 비어 있습니다.');
      }
    } catch (err: any) {
      console.warn('AI Summary generation API call failed, using intelligent rule-based sentence merger fallback:', err);
      // Fallback: rule-based natural sentence merger
      const fallback = composeNaturalClinicalSummary(data.findings, data.procedure.type, data.procedure.indication);
      setAiSummarySentences(fallback.sentences);
      setIsSummaryAutoSync(false);

      const updatedData: ReportData = {
        ...data,
        clinicalSummary: fallback.summary,
        isAiAssisted: true,
      };
      setData(updatedData);

      showToast(`임상 종합 소견(${fallback.sentences.length}개 문장)이 자연스럽게 병합 작성되었습니다.`);
    } finally {
      setIsGeneratingSummary(false);
    }
  };

  const handlePatientChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setData(prev => {
      const updatedPatient = { ...prev.patient, [name]: value };

      if (name === 'dateOfBirth') {
        updatedPatient.age = calculateAgeFromDOB(value, updatedPatient.examDate);
      } else if (name === 'examDate' && updatedPatient.dateOfBirth) {
        updatedPatient.age = calculateAgeFromDOB(updatedPatient.dateOfBirth, value);
      }

      return {
        ...prev,
        patient: updatedPatient,
      };
    });
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(prev => (prev === msg ? null : prev));
    }, 3200);
  };

  const handleProcedureChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    if (name === 'type') {
      const newType = value as ProcedureType;
      const newFindings = INITIAL_FINDINGS_BY_PROCEDURE[newType] || INITIAL_FINDINGS_BY_PROCEDURE.EGD;
      const newSummary = composeClinicalSummaryParagraph(newFindings, newType);
      setData(prev => ({
        ...prev,
        procedure: { ...prev.procedure, type: newType },
        findings: newFindings,
        clinicalSummary: newSummary,
      }));
      const label = newType === 'EGD' ? '위내시경 (EGD)' : newType === 'Colonoscopy' ? '대장내시경 (Colonoscopy)' : '구불결장경 (Sigmoidoscopy)';
      showToast(`${label} 전용 MST 3.0 소견 및 표준 부위로 전환되었습니다.`);
      return;
    }
    setData(prev => ({
      ...prev,
      procedure: { ...prev.procedure, [name]: value }
    }));
  };

  const handleFindingTypeChange = (index: number, newType: string) => {
    const catalogItem = getFindingConfig(data.procedure.type, newType);
    const newAttrs: FindingAttributes = { ...(catalogItem.defaultAttributes || {}) };

    setData(prev => {
      const updated = [...prev.findings];
      const target = updated[index];
      const newDescription = composeMstDescription(newType, newAttrs, target.biopsy);
      updated[index] = {
        ...target,
        findingType: newType,
        attributes: newAttrs,
        description: newDescription,
      };
      return { ...prev, findings: updated };
    });
  };

  const handleAttributeChange = (
    index: number,
    attrKey: keyof FindingAttributes,
    value: string
  ) => {
    setData(prev => {
      const updated = [...prev.findings];
      const target = updated[index];
      const updatedAttrs = {
        ...target.attributes,
        [attrKey]: value,
      };
      const updatedDesc = composeMstDescription(target.findingType, updatedAttrs, target.biopsy);
      updated[index] = {
        ...target,
        attributes: updatedAttrs,
        description: updatedDesc,
      };
      return { ...prev, findings: updated };
    });
  };

  const handleBiopsyToggle = (index: number) => {
    setData(prev => {
      const updated = [...prev.findings];
      const target = updated[index];
      const currentBiopsy = target.biopsy || {
        performed: false,
        interventionType: 'Endoscopic forceps biopsy',
        targetSite: 'Lesion margin',
        sampleCount: 1,
        bottleLabel: '',
        sequenceNumber: 1,
      };

      const willBePerformed = !currentBiopsy.performed;
      let nextSeq = currentBiopsy.sequenceNumber || 1;
      let nextBottleLabel = currentBiopsy.bottleLabel || '';

      if (willBePerformed) {
        // Calculate next sequential bottle number among active biopsies
        const activeBiopsies = updated.filter((f, i) => i !== index && f.biopsy?.performed);
        nextSeq = activeBiopsies.length + 1;
        if (!nextBottleLabel) {
          nextBottleLabel = `#${nextSeq}`;
        }
      }

      const updatedBiopsy: BiopsyIntervention = {
        ...currentBiopsy,
        performed: willBePerformed,
        sequenceNumber: nextSeq,
        bottleLabel: nextBottleLabel,
      };

      const updatedDesc = composeMstDescription(
        target.findingType,
        target.attributes,
        updatedBiopsy
      );

      updated[index] = {
        ...target,
        biopsy: updatedBiopsy,
        description: updatedDesc,
      };

      // If turning off, re-number remaining active biopsies sequentially
      if (!willBePerformed) {
        let runningSeq = 1;
        for (let i = 0; i < updated.length; i++) {
          if (updated[i].biopsy?.performed) {
            const b = updated[i].biopsy!;
            const wasAutoPattern = !b.bottleLabel || /^#\d+/.test(b.bottleLabel) || /^Bottle #\d+/.test(b.bottleLabel);
            const newLabel = wasAutoPattern ? `#${runningSeq}` : b.bottleLabel;
            const newB: BiopsyIntervention = {
              ...b,
              sequenceNumber: runningSeq,
              bottleLabel: newLabel,
            };
            updated[i] = {
              ...updated[i],
              biopsy: newB,
              description: composeMstDescription(updated[i].findingType, updated[i].attributes, newB),
            };
            runningSeq++;
          }
        }
      }

      return { ...prev, findings: updated };
    });
  };

  const handleBiopsyFieldChange = (
    index: number,
    field: keyof BiopsyIntervention,
    value: any
  ) => {
    setData(prev => {
      const updated = [...prev.findings];
      const target = updated[index];
      const currentBiopsy = target.biopsy || {
        performed: true,
        interventionType: 'Endoscopic forceps biopsy',
        targetSite: 'Lesion margin',
        sampleCount: 1,
        bottleLabel: '',
        sequenceNumber: 1,
      };

      const updatedBiopsy: BiopsyIntervention = {
        ...currentBiopsy,
        [field]: value,
      };

      const updatedDesc = composeMstDescription(
        target.findingType,
        target.attributes,
        updatedBiopsy
      );

      updated[index] = {
        ...target,
        biopsy: updatedBiopsy,
        description: updatedDesc,
      };
      return { ...prev, findings: updated };
    });
  };

  // Re-number all active biopsy bottles sequentially 1, 2, 3...
  const handleAutoSequenceBiopsies = (formatStyle: 'hash' | 'bottle' | 'site' = 'hash') => {
    setData(prev => {
      let seq = 1;
      const updated = prev.findings.map(f => {
        if (!f.biopsy?.performed) return f;
        const curSeq = seq++;
        let label = `#${curSeq}`;
        if (formatStyle === 'bottle') {
          label = `Bottle #${curSeq}`;
        } else if (formatStyle === 'site') {
          label = `#${curSeq} (${f.location})`;
        }
        const updatedBiopsy: BiopsyIntervention = {
          ...f.biopsy,
          sequenceNumber: curSeq,
          bottleLabel: label,
        };
        return {
          ...f,
          biopsy: updatedBiopsy,
          description: composeMstDescription(f.findingType, f.attributes, updatedBiopsy)
        };
      });
      return { ...prev, findings: updated };
    });
    showToast('생검 검체 병 번호가 1, 2, 3 순차적으로 자동 부여되었습니다.');
  };

  // Set sequence number for a biopsy and swap if needed
  const handleSetBiopsySequence = (findingIndex: number, newSeq: number) => {
    setData(prev => {
      const updated = [...prev.findings];
      const currentTarget = updated[findingIndex];
      if (!currentTarget?.biopsy?.performed) return prev;

      const oldSeq = currentTarget.biopsy.sequenceNumber || 1;
      if (oldSeq === newSeq) return prev;

      const otherIndex = updated.findIndex((f, idx) => idx !== findingIndex && f.biopsy?.performed && f.biopsy.sequenceNumber === newSeq);

      const targetLabel = currentTarget.biopsy.bottleLabel && /^#\d+/.test(currentTarget.biopsy.bottleLabel)
        ? `#${newSeq}`
        : currentTarget.biopsy.bottleLabel && /^Bottle #\d+/.test(currentTarget.biopsy.bottleLabel)
        ? `Bottle #${newSeq}`
        : currentTarget.biopsy.bottleLabel || `#${newSeq}`;

      const updatedTargetBiopsy: BiopsyIntervention = {
        ...currentTarget.biopsy,
        sequenceNumber: newSeq,
        bottleLabel: targetLabel,
      };
      updated[findingIndex] = {
        ...currentTarget,
        biopsy: updatedTargetBiopsy,
        description: composeMstDescription(currentTarget.findingType, currentTarget.attributes, updatedTargetBiopsy)
      };

      if (otherIndex !== -1) {
        const otherTarget = updated[otherIndex];
        const otherLabel = otherTarget.biopsy!.bottleLabel && /^#\d+/.test(otherTarget.biopsy!.bottleLabel)
          ? `#${oldSeq}`
          : otherTarget.biopsy!.bottleLabel && /^Bottle #\d+/.test(otherTarget.biopsy!.bottleLabel)
          ? `Bottle #${oldSeq}`
          : otherTarget.biopsy!.bottleLabel || `#${oldSeq}`;

        const updatedOtherBiopsy: BiopsyIntervention = {
          ...otherTarget.biopsy!,
          sequenceNumber: oldSeq,
          bottleLabel: otherLabel,
        };
        updated[otherIndex] = {
          ...otherTarget,
          biopsy: updatedOtherBiopsy,
          description: composeMstDescription(otherTarget.findingType, otherTarget.attributes, updatedOtherBiopsy)
        };
      }

      return { ...prev, findings: updated };
    });
    showToast(`검체 순번이 #${newSeq}번으로 지정되었습니다.`);
  };

  // Move biopsy sequence up or down
  const handleMoveBiopsySequence = (findingIndex: number, direction: 'up' | 'down') => {
    const finding = data.findings[findingIndex];
    if (!finding?.biopsy?.performed) return;
    const currentSeq = finding.biopsy.sequenceNumber || 1;
    const activeBiopsies = data.findings.filter(f => f.biopsy?.performed);
    const maxSeq = activeBiopsies.length;
    const targetSeq = direction === 'up' ? currentSeq - 1 : currentSeq + 1;
    if (targetSeq < 1 || targetSeq > maxSeq) return;
    handleSetBiopsySequence(findingIndex, targetSeq);
  };

  // Quick apply bottle label template
  const handleApplyBottleTemplate = (findingIndex: number, template: 'hash' | 'bottle' | 'site') => {
    setData(prev => {
      const updated = [...prev.findings];
      const target = updated[findingIndex];
      if (!target?.biopsy?.performed) return prev;
      const seq = target.biopsy.sequenceNumber || 1;
      let label = `#${seq}`;
      if (template === 'bottle') label = `Bottle #${seq}`;
      else if (template === 'site') label = `#${seq} (${target.location})`;

      const updatedBiopsy: BiopsyIntervention = {
        ...target.biopsy,
        bottleLabel: label,
      };
      updated[findingIndex] = {
        ...target,
        biopsy: updatedBiopsy,
        description: composeMstDescription(target.findingType, target.attributes, updatedBiopsy)
      };
      return { ...prev, findings: updated };
    });
  };

  const handleDescriptionManualChange = (index: number, text: string) => {
    setData(prev => {
      const updated = [...prev.findings];
      updated[index] = {
        ...updated[index],
        description: text,
      };
      return { ...prev, findings: updated };
    });
  };

  const handleLocationChange = (index: number, loc: string) => {
    setData(prev => {
      const updated = [...prev.findings];
      updated[index] = {
        ...updated[index],
        location: loc,
      };
      return { ...prev, findings: updated };
    });
  };

  const handleSyncDescription = (index: number) => {
    setData(prev => {
      const updated = [...prev.findings];
      const target = updated[index];
      const newDesc = composeMstDescription(target.findingType, target.attributes, target.biopsy);
      updated[index] = {
        ...target,
        description: newDesc,
      };
      return { ...prev, findings: updated };
    });
  };

  const addFinding = () => {
    const procType = data.procedure.type;
    const availableLocs = MST_LOCATIONS[procType] || ['Unknown site'];
    const defaultLoc = availableLocs[0] || 'Unknown site';
    const normalCfg = getFindingConfig(procType, 'Normal');
    const defaultAttrs = { ...normalCfg.defaultAttributes };
    const defaultDesc = composeMstDescription('Normal', defaultAttrs);

    const newFinding: Finding = {
      id: `f-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      location: defaultLoc,
      findingType: 'Normal',
      attributes: { ...defaultAttrs },
      biopsy: {
        performed: false,
        interventionType: 'Endoscopic forceps biopsy',
        targetSite: 'Lesion margin',
        sampleCount: 1,
        bottleLabel: '',
      },
      description: defaultDesc,
    };

    setData(prev => ({
      ...prev,
      findings: [...prev.findings, newFinding],
    }));
  };

  const removeFinding = (index: number) => {
    setData(prev => ({
      ...prev,
      findings: prev.findings.filter((_, i) => i !== index),
    }));
  };

  const resetToStandard = () => {
    const procType = data.procedure.type;
    const standardLocs = MST_LOCATIONS[procType] || [];
    const normalCfg = getFindingConfig(procType, 'Normal');
    const defaultAttrs = { ...normalCfg.defaultAttributes };
    const defaultDesc = composeMstDescription('Normal', defaultAttrs);

    const newFindings: Finding[] = standardLocs.map((loc, idx) => ({
      id: `f-${procType.toLowerCase()}-${Date.now()}-${idx}`,
      location: loc,
      findingType: 'Normal',
      attributes: { ...defaultAttrs },
      biopsy: {
        performed: false,
        interventionType: 'Endoscopic forceps biopsy',
        targetSite: 'Random flat mucosa',
        sampleCount: 1,
        bottleLabel: '',
      },
      description: defaultDesc,
    }));

    setData(prev => ({
      ...prev,
      findings: newFindings,
      clinicalSummary: composeClinicalSummaryParagraph(newFindings, procType),
    }));
    const label = procType === 'EGD' ? '위내시경' : procType === 'Colonoscopy' ? '대장내시경' : '구불결장경';
    showToast(`${label} 표준 검사 부위 (${standardLocs.length}개소)가 일괄 생성되었습니다.`);
  };

  // Copy finding's full MST attributes to clipboard
  const handleCopyFindingAttributes = (index: number) => {
    const target = data.findings[index];
    if (!target) return;
    const payload = {
      findingType: target.findingType,
      procedureType: data.procedure.type,
      attributes: JSON.parse(JSON.stringify(target.attributes)),
      location: target.location,
      copiedAt: new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
    };
    setCopiedAttributes(payload);
    const attrCount = Object.keys(target.attributes || {}).length;
    showToast(`[${target.location} - ${target.findingType}]의 MST 속성값(${attrCount}개)이 복사되었습니다.`);
  };

  // Paste copied MST attributes to target finding
  const handlePasteFindingAttributes = (index: number) => {
    if (!copiedAttributes) {
      showToast('먼저 복사할 소견의 [속성 복사]를 눌러주세요.');
      return;
    }
    const target = data.findings[index];
    if (!target) return;

    if (target.findingType === copiedAttributes.findingType) {
      setData(prev => {
        const updated = [...prev.findings];
        const updatedAttrs = JSON.parse(JSON.stringify(copiedAttributes.attributes));
        const updatedDesc = composeMstDescription(target.findingType, updatedAttrs, target.biopsy);
        updated[index] = {
          ...target,
          attributes: updatedAttrs,
          description: updatedDesc,
        };
        return { ...prev, findings: updated };
      });
      showToast(`[${target.location}]에 복사된 ${copiedAttributes.findingType} 속성이 붙여넣어졌습니다.`);
      return;
    }

    // Different finding category: prompt user to convert
    const confirmConvert = window.confirm(
      `현재 소견은 '${target.findingType}'이며, 복사된 속성은 '${copiedAttributes.findingType}'입니다.\n\n이 소견을 '${copiedAttributes.findingType}'(으)로 변경하고 속성을 붙여넣으시겠습니까?`
    );
    if (confirmConvert) {
      setData(prev => {
        const updated = [...prev.findings];
        const updatedAttrs = JSON.parse(JSON.stringify(copiedAttributes.attributes));
        const updatedDesc = composeMstDescription(copiedAttributes.findingType, updatedAttrs, target.biopsy);
        updated[index] = {
          ...target,
          findingType: copiedAttributes.findingType,
          attributes: updatedAttrs,
          description: updatedDesc,
        };
        return { ...prev, findings: updated };
      });
      showToast(`[${target.location}]이(가) ${copiedAttributes.findingType}(으)로 변경되고 속성이 적용되었습니다.`);
    }
  };

  // Apply default prototype to finding
  const handleApplyPrototypeDefault = (index: number) => {
    const target = data.findings[index];
    if (!target) return;
    const defProto = getDefaultPrototypeForFinding(data.procedure.type, target.findingType);
    if (!defProto) {
      showToast(`[${target.findingType}]의 등록된 기본 프로토타입이 없습니다. '프로토타입 기본값 설정'에서 생성할 수 있습니다.`);
      return;
    }
    setData(prev => {
      const updated = [...prev.findings];
      const newAttrs = { ...defProto.attributes };
      let newBiopsy = target.biopsy;
      if (defProto.biopsy?.performed) {
        newBiopsy = {
          performed: true,
          interventionType: defProto.biopsy.interventionType || target.biopsy?.interventionType || 'Endoscopic forceps biopsy',
          targetSite: defProto.biopsy.targetSite || target.location,
          sampleCount: defProto.biopsy.sampleCount || 1,
          bottleLabel: target.biopsy?.bottleLabel || '',
          sequenceNumber: target.biopsy?.sequenceNumber || 1,
        };
      }
      const newDesc = composeMstDescription(target.findingType, newAttrs, newBiopsy);
      updated[index] = {
        ...target,
        attributes: newAttrs,
        biopsy: newBiopsy,
        description: newDesc,
      };
      return { ...prev, findings: updated };
    });
    showToast(`[${target.findingType}] 기본 프로토타입 '${defProto.name}' 설정이 적용되었습니다.`);
  };

  // Save current finding attributes as new default prototype
  const handleSaveCurrentAsDefaultPrototype = (index: number) => {
    const target = data.findings[index];
    if (!target) return;
    saveFindingAsDefaultPrototype(
      data.procedure.type,
      target.findingType,
      target.attributes,
      target.biopsy,
      `${target.findingType} 사용자 기본값 (${target.location})`
    );
    showToast(`[${target.findingType}]의 현재 속성이 새로운 대표 기본값(프로토타입)으로 저장되었습니다.`);
  };

  // Insert prototype directly into report as a new finding
  const handleApplyPrototypeToReport = (proto: FindingPrototype) => {
    const availableLocs = MST_LOCATIONS[proto.procedureType] || ['Unknown site'];
    const defaultLoc = availableLocs[0] || 'Unknown site';
    const newBiopsy: BiopsyIntervention = {
      performed: Boolean(proto.biopsy?.performed),
      interventionType: proto.biopsy?.interventionType || 'Endoscopic forceps biopsy',
      targetSite: proto.biopsy?.targetSite || defaultLoc,
      sampleCount: proto.biopsy?.sampleCount || 1,
      bottleLabel: '',
    };
    const newDesc = composeMstDescription(proto.findingType, proto.attributes, newBiopsy);
    const newFinding: Finding = {
      id: `f-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      location: defaultLoc,
      findingType: proto.findingType,
      attributes: { ...proto.attributes },
      biopsy: newBiopsy,
      description: newDesc,
    };
    setData(prev => ({
      ...prev,
      findings: [...prev.findings, newFinding],
    }));
    showToast(`[${proto.name}] 프로토타입 소견이 결과지에 추가되었습니다.`);
  };

  // Enhanced print handler that ensures report preview is active and handles iframe environment
  const handlePrint = async () => {
    try {
      if (activeTab !== 'preview') {
        setActiveTab('preview');
        await new Promise(resolve => setTimeout(resolve, 150));
      }
      
      let printed = false;
      try {
        window.print();
        printed = true;
      } catch (printErr) {
        console.warn('window.print failed (likely due to iframe sandbox):', printErr);
      }

      if (printed) {
        showToast('A4 규격 PDF 출력 및 인쇄 대화상자가 실행되었습니다.');
      } else {
        showToast('브라우저 환경 제약으로 A4 PDF 다운로드를 바로 실행합니다.');
        await handleDownloadPdfDirect();
      }
    } catch (e: any) {
      console.warn('Print handler fallback triggered:', e);
      await handleDownloadPdfDirect();
    }
  };

  // Direct A4 PDF file generation and download using sanitized html2canvas & jsPDF
  const handleDownloadPdfDirect = async (customFileName?: string) => {
    setIsGeneratingPdf(true);
    try {
      if (activeTab !== 'preview') {
        setActiveTab('preview');
        await new Promise(resolve => setTimeout(resolve, 150));
      }

      const reportEl = document.getElementById('report-print-area');
      if (!reportEl) {
        throw new Error('결과지 영역을 찾을 수 없습니다.');
      }

      await exportReportToPdf(reportEl, {
        fileName: customFileName,
        patientName: data.patient.name,
        examDate: data.patient.examDate,
        procedureType: data.procedure.type,
      });

      showToast('A4 규격 PDF 결과지가 성공적으로 다운로드되었습니다.');
    } catch (err: any) {
      console.error('PDF export failed:', err);
      showToast(err.message || 'PDF 생성에 실패했습니다. 다시 시도해 주세요.');
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  // Automatically derive structured endoscopic diagnosis from findings and MST attributes
  const handleExtractDiagnosisFromFindings = () => {
    const derived = deriveDiagnosesFromFindings(data.findings, data.procedure.type);
    setData(prev => ({
      ...prev,
      diagnosis: derived,
    }));
    showToast('소견 및 속성 데이터를 기반으로 최종 진단명이 자동 추출되었습니다.');
  };

  // Handle selecting an indication from the MST indication dropdown
  const handleSelectMstIndication = (indicationText: string, mode: 'append' | 'replace') => {
    setData(prev => {
      let nextIndication = prev.procedure.indication;
      if (mode === 'replace' || !nextIndication.trim()) {
        nextIndication = indicationText;
      } else {
        nextIndication = `${nextIndication.trim()}, ${indicationText}`;
      }
      return {
        ...prev,
        procedure: {
          ...prev.procedure,
          indication: nextIndication,
        },
      };
    });
    showToast('MST 표준 적응증이 입력되었습니다.');
  };

  const handleSaveDraft = () => {
    try {
      const patientName = data.patient.name.trim() || '이름 미기입';
      const patientId = data.patient.patientId.trim() || 'ID 미기입';
      const now = new Date();
      const timeStr = now.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

      const newDraft: SavedDraft = {
        id: `draft-${Date.now()}`,
        savedAt: now.toISOString(),
        patientName,
        patientId,
        procedureType: data.procedure.type,
        examDate: data.patient.examDate || now.toISOString().split('T')[0],
        findingsCount: data.findings.length,
        data: JSON.parse(JSON.stringify(data)),
        hasAiContent: Boolean(data.diagnosis || data.recommendation || data.isAiAssisted),
      };

      // Keep recent 20 drafts
      const updated = [newDraft, ...savedDrafts.filter(d => d.id !== newDraft.id)].slice(0, 20);
      setSavedDrafts(updated);
      localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(updated));
      setLastSavedTime(timeStr);
      showToast(`결과지(진단 및 권고사항 포함)가 로컬 스토리지에 임시 저장되었습니다 (${timeStr})`);
    } catch (err) {
      console.error('Failed to save draft:', err);
      showToast('임시 저장에 실패했습니다. 브라우저 저장 공간을 확인해주세요.');
    }
  };

  const handleLoadDraft = (draft: SavedDraft) => {
    try {
      const draftData = JSON.parse(JSON.stringify(draft.data));
      if (!draftData.clinicalSummary) {
        draftData.clinicalSummary = composeClinicalSummaryParagraph(
          draftData.findings || [],
          draftData.procedure?.type || 'EGD'
        );
      }
      if (draftData.patient?.dateOfBirth && (!draftData.patient.age || draftData.patient.age === '')) {
        draftData.patient.age = calculateAgeFromDOB(draftData.patient.dateOfBirth, draftData.patient.examDate);
      }

      // Explicitly guarantee diagnosis and recommendation are properly loaded
      draftData.diagnosis = draftData.diagnosis || draftData.aiGeneratedDiagnosis || '';
      draftData.recommendation = draftData.recommendation || draftData.aiGeneratedRecommendation || '';
      if (draft.hasAiContent || draftData.aiGeneratedDiagnosis || draftData.isAiAssisted) {
        draftData.isAiAssisted = true;
      }

      // If loaded summary differs from freshly synthesized summary, user had a custom summary -> pause auto-sync so it's not wiped
      const synth = composeClinicalSummaryParagraph(draftData.findings || [], draftData.procedure?.type || 'EGD');
      if (draftData.clinicalSummary && draftData.clinicalSummary.trim() !== synth.trim()) {
        setIsSummaryAutoSync(false);
      } else {
        setIsSummaryAutoSync(true);
      }

      setData(draftData);
      setIsDraftModalOpen(false);
      setShowResumeNotice(false);
      const savedDate = new Date(draft.savedAt).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' });
      const hasAiInfo = Boolean(draftData.diagnosis || draftData.recommendation);
      showToast(
        hasAiInfo 
          ? `[${draft.patientName}] 저장된 결과지를 불러왔습니다. (진단명 및 권고사항 복원 완료 - ${savedDate})`
          : `[${draft.patientName}] 저장된 결과지를 불러왔습니다 (${savedDate})`
      );
    } catch (err) {
      console.error('Failed to load draft:', err);
      showToast('결과지를 불러오는 중 오류가 발생했습니다.');
    }
  };

  const handleClinicalSummaryChange = (text: string) => {
    setIsSummaryAutoSync(false);
    setData(prev => ({
      ...prev,
      clinicalSummary: text,
    }));
  };

  const handleToggleSummaryAutoSync = () => {
    setIsSummaryAutoSync(prev => {
      const nextState = !prev;
      if (nextState) {
        const summary = composeClinicalSummaryParagraph(data.findings, data.procedure.type);
        setData(d => ({ ...d, clinicalSummary: summary }));
        showToast('Clinical Summary 실시간 자동 동기화가 활성화되었습니다.');
      } else {
        showToast('실시간 자동 동기화가 일시 중지되었습니다. 자유롭게 직접 편집할 수 있습니다.');
      }
      return nextState;
    });
  };

  const handleGenerateClinicalSummary = () => {
    const summary = composeClinicalSummaryParagraph(data.findings, data.procedure.type);
    setData(prev => ({
      ...prev,
      clinicalSummary: summary,
    }));
    setIsSummaryAutoSync(true);
    showToast('전체 검사 소견을 바탕으로 Clinical Summary가 실시간 동기화되었습니다.');
  };

  const handleDeleteDraft = (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    const updated = savedDrafts.filter(d => d.id !== id);
    setSavedDrafts(updated);
    localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(updated));
    showToast('선택한 임시 저장 결과지가 삭제되었습니다.');
  };

  const handleClearAllDrafts = () => {
    if (window.confirm('보관함에 저장된 모든 임시 결과지를 삭제하시겠습니까?')) {
      setSavedDrafts([]);
      localStorage.removeItem(DRAFT_STORAGE_KEY);
      setShowResumeNotice(false);
      showToast('모든 임시 저장 결과지가 삭제되었습니다.');
    }
  };

  const handleResetForm = () => {
    if (window.confirm('작성 중인 내용을 초기화하시겠습니까? (저장되지 않은 변경사항은 삭제됩니다)')) {
      const freshChartId = generateNewPatientChartNumber();
      const preservedDoctor = data.procedure.doctor;
      const defaultSig = getStoredDefaultSignature();
      const todayStr = new Date().toLocaleDateString('ko-KR', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      });

      const storedProfile = getStoredDoctorProfile();
      const profileDoctorName = formatDoctorDisplayName(storedProfile);
      setData({
        ...initialData,
        patient: {
          ...initialData.patient,
          patientId: freshChartId,
          signature: defaultSig ? defaultSig.signature : '',
          signerRole: 'physician',
          signedAt: defaultSig ? todayStr : '',
        },
        procedure: {
          ...initialData.procedure,
          doctor: preservedDoctor || defaultSig?.doctorName || profileDoctorName || '전호 전문의',
        },
      });
      setActiveReportId(undefined);
      showToast('결과지 작성 서식이 초기화되었습니다.');
    }
  };

  // Add new patient report with fresh chart ID, preserving doctor name and applying default signature
  const handleNewPatientReport = () => {
    const freshChartId = generateNewPatientChartNumber();
    const preservedDoctor = data.procedure.doctor;
    const procType = data.procedure.type;
    const freshFindings = INITIAL_FINDINGS_BY_PROCEDURE[procType] || INITIAL_FINDINGS_BY_PROCEDURE.EGD;
    const defaultSig = getStoredDefaultSignature();
    const storedProfile = getStoredDoctorProfile();
    const profileDoctorName = formatDoctorDisplayName(storedProfile);
    const todayStr = new Date().toLocaleDateString('ko-KR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
    
    setData({
      patient: {
        name: '',
        dateOfBirth: '',
        age: '',
        gender: 'Male',
        patientId: freshChartId,
        examDate: new Date().toISOString().split('T')[0],
        signature: defaultSig ? defaultSig.signature : '',
        signerRole: 'physician',
        signedAt: defaultSig ? todayStr : '',
      },
      procedure: {
        type: procType,
        sedation: 'Propofol',
        doctor: preservedDoctor || defaultSig?.doctorName || profileDoctorName || '전호 전문의',
        indication: '',
      },
      clinicalSummary: composeClinicalSummaryParagraph(freshFindings, procType),
      findings: freshFindings,
      diagnosis: '',
      recommendation: '',
    });
    setActiveReportId(undefined);
    setIsSummaryAutoSync(true);
    setActiveTab('edit');
    showToast(`새로운 환자 결과지 작성 화면이 열렸습니다. (새 차트번호: ${freshChartId})`);
  };

  // Signature Pad Handlers
  const handleSaveSignature = (dataUrl: string, role: 'physician' | 'patient') => {
    const timeStr = new Date().toLocaleDateString('ko-KR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
    setData(prev => ({
      ...prev,
      patient: {
        ...prev.patient,
        signature: dataUrl,
        signerRole: role,
        signedAt: timeStr,
      }
    }));
    showToast(`${role === 'physician' ? '시행의사' : '수검자(환자)'} 서명이 결과지에 저장되었습니다.`);
  };

  const handleSaveAsDefaultSignature = (dataUrl: string) => {
    if (!dataUrl) {
      showToast('먼저 캔버스에 서명을 작성하거나 전자 직인을 생성해 주세요.');
      return;
    }
    saveStoredDefaultSignature(dataUrl, data.procedure.doctor);
    setHasDefaultSignature(true);
    showToast('시행의사 서명이 기본 서명으로 등록되었습니다. 새 환자 결과지 작성 시 자동으로 적용됩니다.');
  };

  const handleLoadDefaultSignature = () => {
    const stored = getStoredDefaultSignature();
    if (!stored || !stored.signature) {
      showToast('저장된 시행의사 기본 서명이 없습니다.');
      return;
    }
    const todayStr = new Date().toLocaleDateString('ko-KR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
    setData(prev => ({
      ...prev,
      patient: {
        ...prev.patient,
        signature: stored.signature,
        signerRole: 'physician',
        signedAt: todayStr,
      },
      procedure: {
        ...prev.procedure,
        doctor: prev.procedure.doctor || stored.doctorName || '전호 전문의',
      }
    }));
    showToast('등록된 시행의사 기본 서명을 불러왔습니다.');
  };

  const handleRemoveDefaultSignature = () => {
    if (window.confirm('등록된 시행의사 기본 서명을 삭제하시겠습니까?')) {
      removeStoredDefaultSignature();
      setHasDefaultSignature(false);
      showToast('시행의사 기본 서명이 삭제되었습니다.');
    }
  };

  const handleDoctorProfileChange = (newProfile: DoctorProfile, displayName: string) => {
    setData(prev => ({
      ...prev,
      procedure: {
        ...prev.procedure,
        doctor: displayName,
      }
    }));
    // Synchronize default signature doctor name if a default signature exists
    const defaultSig = getStoredDefaultSignature();
    if (defaultSig && defaultSig.signature) {
      saveStoredDefaultSignature(defaultSig.signature, displayName);
    }
  };

  const handleClearSignature = () => {
    setData(prev => ({
      ...prev,
      patient: {
        ...prev.patient,
        signature: '',
        signedAt: '',
      }
    }));
    showToast('서명이 초기화되었습니다.');
  };

  const handleSignerRoleChange = (role: 'physician' | 'patient') => {
    setData(prev => ({
      ...prev,
      patient: {
        ...prev.patient,
        signerRole: role,
      }
    }));
  };

  // Save current report to the persistent registry table
  const handleSaveReportToRegistry = () => {
    try {
      const res = saveReportToRegistry(data, activeReportId);
      setSavedReports(res.allReports);
      setActiveReportId(res.report.id);

      // If patient was in the worklist, automatically mark their status as completed
      const matchingWorklistItem = worklist.find(
        w => w.patientId === res.report.patientId || (w.name === res.report.patientName && w.scheduledDate === res.report.examDate)
      );
      if (matchingWorklistItem && matchingWorklistItem.status !== 'completed') {
        const updatedWl = updateWorklistStatus(matchingWorklistItem.id, 'completed');
        setWorklist(updatedWl);
      }

      showToast(`[${res.report.patientName} (${res.report.patientId})] 내시경 결과지가 '저장 목록' 테이블에 저장되었습니다.`);
    } catch (e) {
      console.error('Failed to save report to registry:', e);
      showToast('결과지 저장 중 오류가 발생했습니다.');
    }
  };

  // Load report from registry into editor
  const handleSelectReportFromRegistry = (report: StoredReport) => {
    try {
      const reportData = JSON.parse(JSON.stringify(report.data));
      if (!reportData.clinicalSummary) {
        reportData.clinicalSummary = composeClinicalSummaryParagraph(reportData.findings || [], reportData.procedure?.type || 'EGD');
      }
      if (reportData.patient?.dateOfBirth && (!reportData.patient.age || reportData.patient.age === '')) {
        reportData.patient.age = calculateAgeFromDOB(reportData.patient.dateOfBirth, reportData.patient.examDate);
      }
      reportData.diagnosis = reportData.diagnosis || report.diagnosis || '';
      reportData.recommendation = reportData.recommendation || report.recommendation || '';
      
      const synth = composeClinicalSummaryParagraph(reportData.findings || [], reportData.procedure?.type || 'EGD');
      if (reportData.clinicalSummary && reportData.clinicalSummary.trim() !== synth.trim()) {
        setIsSummaryAutoSync(false);
      } else {
        setIsSummaryAutoSync(true);
      }

      setData(reportData);
      setActiveReportId(report.id);
      setActiveTab('edit');
      showToast(`[${report.patientName}] 환자 내시경 결과지를 불러왔습니다.`);
    } catch (e) {
      console.error('Failed to select report:', e);
      showToast('결과지를 불러오는데 실패했습니다.');
    }
  };

  // Preview report from registry
  const handlePreviewReportFromRegistry = (report: StoredReport) => {
    handleSelectReportFromRegistry(report);
    setActiveTab('preview');
  };

  // Download PDF directly from registry
  const handleDownloadPdfForReport = async (report: StoredReport) => {
    handleSelectReportFromRegistry(report);
    setActiveTab('preview');
    await new Promise(r => setTimeout(r, 200));
    await handleDownloadPdfDirect();
  };

  // Delete report from registry
  const handleDeleteReportFromRegistry = (id: string, patientName: string) => {
    const updated = deleteReportFromRegistry(id);
    setSavedReports(updated);
    if (activeReportId === id) {
      setActiveReportId(undefined);
    }
    showToast(`[${patientName}] 환자의 결과지가 저장 목록에서 삭제되었습니다.`);
  };

  // Delete multiple reports from registry (Batch deletion)
  const handleDeleteMultipleReportsFromRegistry = (ids: string[]) => {
    const updated = deleteMultipleReportsFromRegistry(ids);
    setSavedReports(updated);
    if (activeReportId && ids.includes(activeReportId)) {
      setActiveReportId(undefined);
    }
    showToast(`선택한 결과지 ${ids.length}건이 저장 목록에서 삭제되었습니다.`);
  };

  // Worklist Handlers (Pre-registering scheduled patients before procedure)
  const handleSaveWorklistPatient = (
    patientData: Partial<PreRegisteredPatient> & { name: string },
    startImmediately = false
  ) => {
    const { item, allItems } = saveWorklistItem(patientData, editingWorklistPatient?.id);
    setWorklist(allItems);
    setEditingWorklistPatient(null);

    if (startImmediately) {
      handleStartProcedureFromWorklist(item);
    } else {
      showToast(`[${item.name} (${item.patientId})] 환자가 검사 대기 명단에 등록되었습니다.`);
    }
  };

  const handleSaveBulkWorklistPatients = (
    patients: Array<Partial<PreRegisteredPatient> & { name: string }>
  ) => {
    let latestList = worklist;
    patients.forEach(p => {
      const res = saveWorklistItem(p);
      latestList = res.allItems;
    });
    setWorklist(latestList);
    showToast(`당일 검사 예정 환자 ${patients.length}명이 대기 명단에 일괄 등록되었습니다.`);
  };

  const handleStartProcedureFromWorklist = (patient: PreRegisteredPatient) => {
    // Mark patient status as 'in_progress'
    const updatedWorklist = updateWorklistStatus(patient.id, 'in_progress');
    setWorklist(updatedWorklist);

    const procType = patient.procedureType || 'EGD';
    const freshFindings = INITIAL_FINDINGS_BY_PROCEDURE[procType] || INITIAL_FINDINGS_BY_PROCEDURE.EGD;
    const defaultSig = getStoredDefaultSignature();
    const storedProfile = getStoredDoctorProfile();
    const profileDoctorName = formatDoctorDisplayName(storedProfile);
    const todayStr = new Date().toLocaleDateString('ko-KR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });

    setData({
      patient: {
        name: patient.name,
        patientId: patient.patientId,
        gender: patient.gender,
        dateOfBirth: patient.dateOfBirth || '',
        age: patient.age || (patient.dateOfBirth ? calculateAgeFromDOB(patient.dateOfBirth, patient.scheduledDate) : ''),
        examDate: patient.scheduledDate || new Date().toISOString().split('T')[0],
        signature: defaultSig ? defaultSig.signature : '',
        signerRole: 'physician',
        signedAt: defaultSig ? todayStr : '',
      },
      procedure: {
        type: procType,
        sedation: patient.sedation || 'Propofol',
        doctor: patient.doctor || data.procedure.doctor || profileDoctorName || '전호 전문의',
        indication: patient.indication || '',
      },
      clinicalSummary: composeClinicalSummaryParagraph(freshFindings, procType),
      findings: freshFindings,
      diagnosis: '',
      recommendation: '',
    });

    setActiveReportId(undefined);
    setIsSummaryAutoSync(true);
    setActiveTab('edit');
    setIsQuickWorklistPickerOpen(false);
    showToast(`[${patient.name} (${patient.patientId})] 환자의 검사 결과지 작성을 시작합니다.`);
  };

  const handleEditWorklistPatient = (patient: PreRegisteredPatient) => {
    setEditingWorklistPatient(patient);
    setIsPreRegisterModalOpen(true);
  };

  const handleDeleteWorklistPatient = (id: string, name: string) => {
    const updated = deleteWorklistItem(id);
    setWorklist(updated);
    showToast(`[${name}] 환자가 검사 대기 명단에서 삭제되었습니다.`);
  };

  const handleDeleteMultipleWorklistPatients = (ids: string[]) => {
    const updated = deleteMultipleWorklistItems(ids);
    setWorklist(updated);
    showToast(`선택한 대기 환자 ${ids.length}명이 삭제되었습니다.`);
  };

  const handleWorklistStatusChange = (id: string, status: PatientWorklistStatus) => {
    const updated = updateWorklistStatus(id, status);
    setWorklist(updated);
    const label = status === 'waiting' ? '대기중' : status === 'in_progress' ? '검사중' : status === 'completed' ? '완료' : '취소';
    showToast(`환자 상태가 [${label}]으로 변경되었습니다.`);
  };

  // Export all saved reports to CSV
  const handleExportAllReportsCSV = () => {
    if (savedReports.length === 0) {
      showToast('저장 테이블에 등록된 환자 결과가 없습니다.');
      return;
    }
    exportReportsListToCSV(savedReports);
    showToast(`저장된 환자 결과 ${savedReports.length}건이 CSV 파일로 다운로드되었습니다.`);
  };

  const handleDownloadCSV = () => {
    try {
      exportReportToCSV(data);
      showToast('내시경 결과지 CSV 파일이 다운로드되었습니다.');
    } catch (err) {
      console.error('CSV export failed:', err);
      showToast('CSV 다운로드 중 오류가 발생했습니다.');
    }
  };

  const handleDownloadAllDraftsCSV = () => {
    try {
      if (savedDrafts.length === 0) {
        showToast('저장된 임시 결과지가 없습니다.');
        return;
      }
      exportDraftsListToCSV(savedDrafts);
      showToast(`저장된 결과지 ${savedDrafts.length}건이 CSV 파일로 다운로드되었습니다.`);
    } catch (err) {
      console.error('All drafts CSV export failed:', err);
      showToast('CSV 다운로드 중 오류가 발생했습니다.');
    }
  };

  const handleCopyQrText = () => {
    const text = generateReportQRText(data, qrMode);
    navigator.clipboard.writeText(text).then(() => {
      setIsCopied(true);
      showToast('QR 코드 메타데이터 텍스트가 클립보드에 복사되었습니다.');
      setTimeout(() => setIsCopied(false), 2200);
    }).catch(err => {
      console.error('Copy failed:', err);
      showToast('클립보드 복사에 실패했습니다.');
    });
  };

  const handleDownloadQrImage = () => {
    if (!qrCodeDataUrl) return;
    const link = document.createElement('a');
    const safeName = (data.patient.name || '환자').replace(/[^a-zA-Z0-9가-힣_-]/g, '');
    const dateStr = data.patient.examDate || new Date().toISOString().split('T')[0];
    link.href = qrCodeDataUrl;
    link.download = `QR_내시경결과지_${safeName}_${data.procedure.type}_${dateStr}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('QR 코드 이미지가 다운로드되었습니다.');
  };

  const availableLocations = MST_LOCATIONS[data.procedure.type] || [];

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 font-sans pb-16">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-20 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 min-h-16 py-2 flex flex-wrap xl:flex-nowrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="bg-indigo-600 p-2 rounded-xl text-white shadow-xs">
                <ClipboardList className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-lg font-bold tracking-tight text-slate-900 leading-none">EndoReport</h1>
                <span className="text-[11px] font-semibold text-indigo-600 tracking-wide">MST 3.0 Standard Reporting</span>
              </div>
            </div>

            <div className="hidden sm:block h-7 w-px bg-slate-200" />

            {/* Header User Name / Medical Staff Profile Area (Click to edit directly inline) */}
            <HeaderUserProfile
              onProfileChange={handleDoctorProfileChange}
              showToast={showToast}
            />
          </div>
          
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl shrink-0">
            <button 
              onClick={() => setActiveTab('edit')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${activeTab === 'edit' ? 'bg-white shadow-xs text-indigo-600' : 'text-slate-500 hover:text-slate-800'}`}
            >
              작성 (Editor)
            </button>
            <button 
              onClick={() => setActiveTab('preview')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${activeTab === 'preview' ? 'bg-white shadow-xs text-indigo-600' : 'text-slate-500 hover:text-slate-800'}`}
            >
              미리보기 (Preview)
            </button>
            <button 
              onClick={() => setActiveTab('records')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${activeTab === 'records' ? 'bg-white shadow-xs text-indigo-600' : 'text-slate-500 hover:text-slate-800'}`}
              title="검사 대기 명단 및 저장된 환자 결과 목록을 확인합니다"
            >
              <Table className="w-3.5 h-3.5 text-emerald-600" />
              <span>환자 리스트</span>
              <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-1.5 py-0.2 rounded-full" title="대기 환자 수">
                대기 {worklist.filter(w => w.status === 'waiting').length}
              </span>
              {savedReports.length > 0 && (
                <span className="bg-indigo-100 text-indigo-700 text-[10px] font-bold px-1.5 py-0.2 rounded-full" title="저장된 결과지 수">
                  저장 {savedReports.length}
                </span>
              )}
            </button>
            <button 
              onClick={() => setActiveTab('dashboard')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${activeTab === 'dashboard' ? 'bg-white shadow-xs text-indigo-600' : 'text-slate-500 hover:text-slate-800'}`}
            >
              <PieChartIcon className="w-3.5 h-3.5 text-indigo-500" />
              <span>통계</span>
            </button>
          </div>

          {/* Completion Progress Bar & Final Result Button */}
          <ReportCompletionBar
            data={data}
            onJumpToSection={handleJumpToSection}
            onOpenFinalResult={() => setIsFinalResultModalOpen(true)}
            className="shrink-0"
          />

          <div className="flex items-center gap-2">
            {/* 1-Minute Auto-Save Indicator */}
            <div 
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs transition-all ${
                isAutoSavingNow 
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-700 shadow-xs' 
                  : 'bg-slate-50/90 border-slate-200/90 text-slate-600'
              }`}
              title={lastAutoSavedTime ? `1분 주기 자동 저장 중 (마지막 저장 시각: ${lastAutoSavedTime})` : '1분 주기로 결과지 작성 내용이 로컬 스토리지에 자동 저장됩니다.'}
            >
              <span className="relative flex h-2 w-2">
                {isAutoSavingNow ? (
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                ) : (
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                )}
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span className="text-[11px] font-medium hidden md:inline">
                {isAutoSavingNow ? (
                  <strong className="text-emerald-700 font-bold">자동 저장 중...</strong>
                ) : lastAutoSavedTime ? (
                  <>
                    <span className="text-slate-400">자동 저장:</span>{' '}
                    <span className="font-semibold text-slate-800 font-mono">{lastAutoSavedTime}</span>
                  </>
                ) : (
                  <span className="text-slate-400">자동 저장 <span className="font-mono text-[10px]">(1분 주기)</span></span>
                )}
              </span>
              <span className="text-[10px] font-mono font-bold text-slate-700 md:hidden">
                {isAutoSavingNow ? '저장중' : (lastAutoSavedTime || '자동')}
              </span>
            </div>

            {lastSavedTime && (
              <span className="hidden xl:flex items-center gap-1 text-[11px] font-medium text-slate-500 mr-0.5">
                <Clock className="w-3 h-3 text-indigo-500" />
                <span className="text-slate-400">수동저장:</span> {lastSavedTime}
              </span>
            )}

            {/* Quick Pre-register Patient First Button */}
            <button
              onClick={() => { setEditingWorklistPatient(null); setIsPreRegisterModalOpen(true); }}
              className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1.5 rounded-lg text-xs font-bold transition-all shadow-xs active:scale-98 cursor-pointer"
              title="당일 검사 예정 환자 명단을 먼저 등록합니다 (사전 등록)"
            >
              <ListPlus className="w-3.5 h-3.5" />
              <span>+ 환자 먼저 등록</span>
            </button>

            <button
              onClick={handleNewPatientReport}
              className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded-lg text-xs font-bold transition-all shadow-xs active:scale-98 cursor-pointer"
              title="새로운 환자 결과지를 즉시 작성합니다 (차트 번호 자동 생성)"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>+ 새 환자</span>
            </button>

            <button
              onClick={handleSaveReportToRegistry}
              className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1.5 rounded-lg text-xs font-bold transition-all shadow-xs active:scale-98 cursor-pointer"
              title="현재 결과지를 환자 결과물 저장 테이블에 영구 저장합니다"
            >
              <Save className="w-3.5 h-3.5" />
              <span>결과지 저장</span>
            </button>

            <button 
              onClick={handleSaveDraft}
              className="flex items-center gap-1.5 bg-white hover:bg-slate-50 text-slate-700 hover:text-indigo-600 border border-slate-200 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all shadow-xs active:scale-98"
              title="현재 작성 중인 결과지를 로컬 스토리지에 임시 저장합니다"
            >
              <Save className="w-3.5 h-3.5 text-indigo-600" />
              <span className="hidden sm:inline">임시 저장</span>
            </button>

            <button 
              onClick={() => setIsDraftModalOpen(true)}
              className="relative flex items-center gap-1.5 bg-white hover:bg-slate-50 text-slate-700 hover:text-amber-700 border border-slate-200 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all shadow-xs active:scale-98"
              title="임시 저장된 결과지 목록을 열어 불러옵니다"
            >
              <FolderOpen className="w-3.5 h-3.5 text-amber-600" />
              <span className="hidden sm:inline">불러오기</span>
              {savedDrafts.length > 0 && (
                <span className="bg-indigo-600 text-white text-[10px] font-bold px-1.5 py-0.2 rounded-full min-w-4 text-center">
                  {savedDrafts.length}
                </span>
              )}
            </button>

            <button 
              onClick={handleDownloadCSV}
              className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded-lg text-xs font-semibold transition-all shadow-xs active:scale-98"
              title="현재 결과지 데이터를 CSV(엑셀/차트 연동용) 파일로 다운로드합니다"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">CSV 다운로드</span>
            </button>

            <button
              onClick={handleResetForm}
              className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
              title="작성 서식 초기화"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>

            {/* Direct Execution of PDF Print / Save as PDF */}
            <button 
              onClick={handlePrint}
              className="flex items-center gap-1.5 bg-rose-600 hover:bg-rose-700 text-white px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all shadow-xs active:scale-98"
              title="A4 표준 규격 PDF 출력 및 브라우저 인쇄를 즉시 실행합니다 (PDF로 저장)"
            >
              <FileDown className="w-3.5 h-3.5" />
              <span className="font-bold">PDF 출력</span>
            </button>

            {/* Direct A4 .PDF file download */}
            <button 
              onClick={() => handleDownloadPdfDirect()}
              disabled={isGeneratingPdf}
              className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-900 text-white px-3 py-1.5 rounded-lg text-xs font-semibold transition-all shadow-xs active:scale-98 disabled:opacity-50"
              title="A4 규격 .pdf 파일로 즉시 다운로드합니다"
            >
              {isGeneratingPdf ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Download className="w-3.5 h-3.5" />
              )}
              <span className="hidden sm:inline">.PDF 저장</span>
            </button>

            {/* PDF export modal settings */}
            <button 
              onClick={() => setIsPdfModalOpen(true)}
              className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
              title="PDF 출력 세부 설정 (파일명 변경 등)"
            >
              <Settings2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8">
        <div id="editor-container" className={activeTab === 'edit' ? 'block' : 'hidden print:hidden'}>
          <div className="space-y-8">
              {/* Saved Draft Resume Notification Banner */}
              {showResumeNotice && savedDrafts.length > 0 && (
                <div className="bg-gradient-to-r from-indigo-50/90 to-violet-50/90 border border-indigo-200/90 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs shadow-xs">
                  <div className="flex items-center gap-3">
                    <div className="bg-indigo-600 text-white p-2.5 rounded-xl shadow-xs shrink-0">
                      <FolderOpen className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="font-bold text-slate-900 text-sm flex items-center gap-2">
                        이전에 저장된 결과지가 보관되어 있습니다 ({savedDrafts.length}건)
                        {savedDrafts[0].id.includes('autosave') && (
                          <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full border border-emerald-200">
                            1분 자동 저장본
                          </span>
                        )}
                        {(savedDrafts[0].hasAiContent || savedDrafts[0].data?.isAiAssisted || savedDrafts[0].data?.diagnosis) && (
                          <span className="bg-purple-100 text-purple-800 text-[10px] font-bold px-2 py-0.5 rounded-full border border-purple-200 inline-flex items-center gap-1">
                            <Sparkles className="w-2.5 h-2.5 text-purple-600" />
                            AI 진단/권고 포함
                          </span>
                        )}
                      </p>
                      <p className="text-slate-600 text-xs mt-0.5">
                        최근 저장: <span className="font-semibold text-slate-800">{savedDrafts[0].patientName}</span> ({savedDrafts[0].procedureType}, {new Date(savedDrafts[0].savedAt).toLocaleString('ko-KR')})
                        {savedDrafts[0].data?.diagnosis && (
                          <span className="text-slate-500 ml-1.5 truncate inline-block max-w-[280px] align-bottom">
                            • 진단: {savedDrafts[0].data.diagnosis.split('\n')[0]}
                          </span>
                        )}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
                    <button
                      onClick={() => handleLoadDraft(savedDrafts[0])}
                      className="bg-indigo-600 hover:bg-indigo-700 text-white px-3.5 py-1.5 rounded-lg font-bold shadow-xs transition-colors flex items-center gap-1.5"
                    >
                      <Check className="w-3.5 h-3.5" />
                      최근 저장분 불러오기
                    </button>
                    <button
                      onClick={() => setIsDraftModalOpen(true)}
                      className="bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 px-3 py-1.5 rounded-lg font-bold transition-colors"
                    >
                      목록 보기
                    </button>
                    <button
                      onClick={() => setShowResumeNotice(false)}
                      className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg"
                      title="닫기"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
              {/* Active Patient Chart & Quick Save Action Bar */}
              <div className="bg-white border border-slate-200/90 rounded-2xl p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 shrink-0">
                    <User className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-bold text-slate-400">현재 작성 차트:</span>
                      <strong className="text-sm font-bold text-slate-900">
                        {data.patient.name ? data.patient.name : '환자명 미입력'}
                      </strong>
                      <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700">
                        {data.patient.patientId}
                      </span>
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200">
                        {data.procedure.type}
                      </span>
                      {activeReportId ? (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                          환자 리스트 저장됨
                        </span>
                      ) : (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                          신규 작성중 (미저장)
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      검사일: {data.patient.examDate} • 시행의: {data.procedure.doctor || '전호 전문의'} • 관찰 소견 {data.findings.length}개소
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
                  <button
                    type="button"
                    onClick={() => setActiveTab('records')}
                    className="flex items-center gap-1.5 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 px-3 py-2 rounded-xl text-xs font-bold transition-all active:scale-98 cursor-pointer"
                    title="저장된 환자 리스트를 확인하고 다른 환자를 불러옵니다"
                  >
                    <Table className="w-3.5 h-3.5 text-emerald-600" />
                    <span>환자 리스트 열기</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleNewPatientReport}
                    className="flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-2 rounded-xl text-xs font-bold transition-all active:scale-98 cursor-pointer"
                    title="새로운 환자 결과지를 초기화합니다"
                  >
                    <UserPlus className="w-3.5 h-3.5 text-slate-600" />
                    <span>+ 새 환자</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleSaveReportToRegistry}
                    className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-2 rounded-xl text-xs font-bold transition-all shadow-xs active:scale-98 cursor-pointer"
                    title="현재 작성된 환자 결과지를 환자 리스트에 영구 보관합니다"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>환자 결과 저장</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsFinalResultModalOpen(true)}
                    className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white px-3.5 py-2 rounded-xl text-xs font-bold transition-all shadow-xs active:scale-98 cursor-pointer"
                    title="작성 중인 결과지의 필수 항목(4가지) 입력 완성도를 검증하고 최종 결과를 확인합니다"
                  >
                    <FileCheck2 className="w-3.5 h-3.5" />
                    <span>최종 결과 확인</span>
                  </button>
                </div>
              </div>

              {/* Patient Section */}
              <section id="section-patient-info" className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden scroll-mt-20">
                <div className="bg-slate-50/80 px-6 py-3.5 border-b border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4 text-indigo-600" />
                    <h2 className="font-bold text-sm text-slate-800">환자 정보 (Patient Demographics)</h2>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    {/* Quick load from waiting list */}
                    {worklist.filter(w => w.status === 'waiting').length > 0 && (
                      <button
                        type="button"
                        onClick={() => setIsQuickWorklistPickerOpen(prev => !prev)}
                        className={`flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-lg transition-colors cursor-pointer border ${
                          isQuickWorklistPickerOpen
                            ? 'bg-amber-100 text-amber-900 border-amber-300'
                            : 'bg-amber-50 hover:bg-amber-100 text-amber-800 border-amber-200'
                        }`}
                        title="사전 등록된 당일 대기 환자 목록을 열어 차트를 즉시 불러옵니다"
                      >
                        <Clock className="w-3.5 h-3.5 text-amber-600" />
                        <span>대기 환자 호출 ({worklist.filter(w => w.status === 'waiting').length}명)</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => { setEditingWorklistPatient(null); setIsPreRegisterModalOpen(true); }}
                      className="flex items-center gap-1.5 text-xs font-bold text-indigo-700 hover:text-indigo-800 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
                      title="검사 전 환자 명단을 먼저 등록합니다 (사전 등록)"
                    >
                      <ListPlus className="w-3.5 h-3.5" />
                      <span>+ 환자 먼저 등록</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleNewPatientReport}
                      className="flex items-center gap-1.5 text-xs font-bold text-emerald-700 hover:text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
                      title="새로운 환자 결과지를 초기화하여 작성합니다"
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      <span>+ 새 환자</span>
                    </button>
                  </div>
                </div>

                {/* Quick Worklist Patient Selection Drawer */}
                {isQuickWorklistPickerOpen && (
                  <div className="bg-amber-50/70 p-4 border-b border-amber-200 space-y-2 animate-in fade-in duration-150">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-amber-950 flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-amber-700" />
                        당일 검사 대기 환자 명단 (클릭 시 해당 환자 정보로 즉시 세팅)
                      </span>
                      <button
                        type="button"
                        onClick={() => setIsQuickWorklistPickerOpen(false)}
                        className="text-amber-800 hover:text-amber-950 font-bold"
                      >
                        닫기 ✕
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 pt-1">
                      {worklist
                        .filter(w => w.status === 'waiting')
                        .map(p => (
                          <div
                            key={p.id}
                            className="bg-white p-2.5 rounded-xl border border-amber-200/80 shadow-2xs flex items-center justify-between gap-2 hover:border-indigo-400 hover:shadow-xs transition-all"
                          >
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <span className="font-bold text-xs text-slate-900">{p.name}</span>
                                <span className="text-[10px] text-slate-500 font-mono">({p.patientId})</span>
                              </div>
                              <div className="text-[10.5px] text-slate-500 mt-0.5">
                                <span>{p.scheduledTime}</span> • <span className="font-semibold text-indigo-700">{p.procedureType}</span>
                                {p.age && <span> ({p.age}세)</span>}
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => handleStartProcedureFromWorklist(p)}
                              className="px-2.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold transition-all shadow-2xs shrink-0 cursor-pointer active:scale-97"
                            >
                              검사 시작
                            </button>
                          </div>
                        ))}
                    </div>
                  </div>
                )}
                <div className="p-6 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">성명 (Name)</label>
                    <input 
                      type="text" 
                      name="name"
                      value={data.patient.name}
                      onChange={handlePatientChange}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                      placeholder="홍길동"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center justify-between">
                      <span>환자 번호 (ID)</span>
                      <button
                        type="button"
                        onClick={() => {
                          const newId = generateNewPatientChartNumber();
                          setData(prev => ({
                            ...prev,
                            patient: { ...prev.patient, patientId: newId }
                          }));
                          showToast(`신규 환자 번호(${newId})가 생성되었습니다.`);
                        }}
                        className="text-[10px] text-indigo-600 hover:text-indigo-800 font-bold flex items-center gap-0.5 cursor-pointer"
                        title="새 환자 번호 생성"
                      >
                        <RefreshCw className="w-2.5 h-2.5" />
                        자동생성
                      </button>
                    </label>
                    <input 
                      type="text" 
                      name="patientId"
                      value={data.patient.patientId}
                      onChange={handlePatientChange}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-mono focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                      placeholder="P-2610-0001"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">생년월일 (DOB)</label>
                    <input 
                      type="date" 
                      name="dateOfBirth"
                      value={data.patient.dateOfBirth || ''}
                      onChange={handlePatientChange}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all bg-white"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">검사 일자 (Exam Date)</label>
                    <input 
                      type="date" 
                      name="examDate"
                      value={data.patient.examDate}
                      onChange={handlePatientChange}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all bg-white"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center justify-between">
                      <span>나이 (Age)</span>
                      {data.patient.dateOfBirth && (
                        <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                          자동 산출
                        </span>
                      )}
                    </label>
                    <input 
                      type="text" 
                      name="age"
                      value={data.patient.age ? `${data.patient.age} 세` : ''}
                      readOnly
                      placeholder="생년월일 입력 시 자동 산출"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-bold text-slate-800 bg-slate-50 cursor-not-allowed outline-none select-none transition-all"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">성별 (Gender)</label>
                    <select 
                      name="gender"
                      value={data.patient.gender}
                      onChange={handlePatientChange}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all bg-white"
                    >
                      <option value="Male">남성 (Male)</option>
                      <option value="Female">여성 (Female)</option>
                      <option value="Other">기타 (Other)</option>
                    </select>
                  </div>
                </div>

                {/* Digital Signature & Stamp Pad */}
                <div className="px-6 pb-6">
                  <SignaturePad
                    signature={data.patient.signature}
                    signerRole={data.patient.signerRole || 'physician'}
                    signedAt={data.patient.signedAt}
                    doctorName={data.procedure.doctor || '전호 전문의'}
                    patientName={data.patient.name}
                    onSaveSignature={handleSaveSignature}
                    onClearSignature={handleClearSignature}
                    onRoleChange={handleSignerRoleChange}
                    onSaveAsDefault={handleSaveAsDefaultSignature}
                    onLoadDefault={handleLoadDefaultSignature}
                    onRemoveDefault={handleRemoveDefaultSignature}
                    hasDefaultSignature={hasDefaultSignature}
                  />
                </div>
              </section>

              {/* Procedure Section */}
              <section className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
                <div className="bg-slate-50/80 px-6 py-3.5 border-b border-slate-200/80 flex items-center gap-2">
                  <Stethoscope className="w-4 h-4 text-indigo-600" />
                  <h2 className="font-bold text-sm text-slate-800">검사 기본 정보 (Procedure Details)</h2>
                </div>
                <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-5">
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">검사 종류 (Procedure Type)</label>
                    <select 
                      name="type"
                      value={data.procedure.type}
                      onChange={handleProcedureChange}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all bg-white font-medium"
                    >
                      <option value="EGD">위내시경 (EGD - 상부위장관)</option>
                      <option value="Colonoscopy">대장내시경 (Colonoscopy - 전대장)</option>
                      <option value="Sigmoidoscopy">구불결장경 (Sigmoidoscopy - 원위부대장)</option>
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">진정 요법 (Sedation)</label>
                    <select 
                      name="sedation"
                      value={data.procedure.sedation}
                      onChange={handleProcedureChange}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all bg-white"
                    >
                      <option value="Propofol">Propofol (프로포폴)</option>
                      <option value="Midazolam">Midazolam (미다졸람)</option>
                      <option value="Both">Both (병합 진정)</option>
                      <option value="None">None (비수면/진정 없음)</option>
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">검사 의사 (Physician)</label>
                    <input 
                      type="text" 
                      name="doctor"
                      value={data.procedure.doctor}
                      onChange={handleProcedureChange}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                      placeholder="담당의 성명"
                    />
                  </div>
                  <div className="space-y-1.5 md:col-span-3">
                    <MstIndicationSelector
                      procedureType={data.procedure.type}
                      currentValue={data.procedure.indication}
                      onSelectIndication={handleSelectMstIndication}
                    />
                    <textarea 
                      name="indication"
                      value={data.procedure.indication}
                      onChange={handleProcedureChange}
                      rows={2}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all resize-none"
                      placeholder="예: 정기 건강검진, 상복부 불쾌감, 역류 증상, 대변 잠혈 양성 등... (상단 MST 적응증 클릭 시 자동 입력)"
                    />
                  </div>
                </div>
              </section>

              {/* Clinical Summary Section */}
              <section className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
                <div className="bg-slate-50/80 px-6 py-3.5 border-b border-slate-200/80 flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <FileText className="w-4 h-4 text-indigo-600" />
                    <h2 className="font-bold text-sm text-slate-800">종합 검사 소견 요약 (Clinical Summary)</h2>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200/70">
                      한 문단 종합 요약
                    </span>
                    {aiSummarySentences && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-purple-50 text-purple-700 border border-purple-200 shadow-2xs">
                        <Sparkles className="w-2.5 h-2.5 text-purple-600" />
                        AI 요약 ({aiSummarySentences.length}개 문장 병합)
                      </span>
                    )}
                    {isSummaryAutoSync ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                        실시간 자동 동기화 ON
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-amber-50 text-amber-800 border border-amber-200">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                        수동/AI 편집 모드 (동기화 일시 중지)
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      type="button"
                      onClick={handleGenerateAIClinicalSummary}
                      disabled={isGeneratingSummary}
                      className="flex items-center gap-1.5 bg-gradient-to-r from-indigo-600 via-indigo-700 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all shadow-xs active:scale-97 cursor-pointer disabled:opacity-50"
                      title="현재 선택된 검사 종류와 모든 발견된 소견을 바탕으로 AI가 종합 소견을 한 문장씩 자연스럽게 병합하여 Clinical Summary에 자동 입력합니다"
                    >
                      {isGeneratingSummary ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                      )}
                      <span>AI 종합 소견 요약 생성</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleToggleSummaryAutoSync}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all shadow-2xs active:scale-97 cursor-pointer ${
                        isSummaryAutoSync
                          ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300'
                          : 'bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200/80'
                      }`}
                      title={isSummaryAutoSync ? "클릭 시 소견 변경 실시간 자동 동기화를 일시 중지하고 수동 편집 모드로 전환합니다" : "클릭 시 검사 소견 변경 실시간 자동 동기화를 다시 활성화합니다"}
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${isSummaryAutoSync ? 'animate-spin text-emerald-600' : 'text-indigo-600'}`} style={{ animationDuration: '4s' }} />
                      {isSummaryAutoSync ? '실시간 동기화 중 (클릭 시 중지)' : '실시간 자동 동기화 켜기'}
                    </button>
                    <button
                      onClick={handleGenerateClinicalSummary}
                      className="flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200/80 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer"
                      title="현재 검사 소견을 바탕으로 즉시 다시 기본 합성하여 동기화합니다"
                    >
                      <FileCheck2 className="w-3.5 h-3.5 text-indigo-600" />
                      기본 재합성
                    </button>
                    {data.clinicalSummary && (
                      <button
                        onClick={() => handleClinicalSummaryChange('')}
                        className="text-slate-400 hover:text-slate-600 text-xs px-2.5 py-1.5 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
                        title="요약 내용 지우기"
                      >
                        지우기
                      </button>
                    )}
                  </div>
                </div>
                <div className="p-6 space-y-3">
                  <textarea
                    value={data.clinicalSummary}
                    onChange={(e) => handleClinicalSummaryChange(e.target.value)}
                    rows={4}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all resize-none leading-relaxed text-slate-800 placeholder:text-slate-400 bg-white"
                    placeholder="전체 내시경 관찰 소견을 종합하여 한 문단으로 기술합니다. 상단의 'AI 종합 소견 요약 생성' 버튼을 누르면 검사 종류와 모든 소견이 한 문장씩 자연스럽게 병합되어 자동 작성됩니다."
                  />
                  <div className="flex items-center justify-between text-[11px] text-slate-400 flex-wrap gap-2">
                    <span className="flex items-center gap-1.5">
                      {isSummaryAutoSync ? (
                        <span className="text-emerald-700 font-medium">
                          ✓ 검사 소견, 부위, 조직생검 내역이 변경될 때마다 Clinical Summary가 실시간으로 자동 업데이트됩니다.
                        </span>
                      ) : (
                        <span className="text-indigo-700 font-medium">
                          * AI 요약 또는 직접 편집 내용이 적용되어 실시간 동기화가 일시 중지되었습니다. 기본 소견과 다시 맞추려면 상단의 '실시간 자동 동기화 켜기'를 누르세요.
                        </span>
                      )}
                    </span>
                    <span className="font-mono">{data.clinicalSummary.length} 글자</span>
                  </div>

                  {/* AI Synthesized Sentence Breakdown Accordion */}
                  {aiSummarySentences && aiSummarySentences.length > 0 && (
                    <div className="mt-3 p-4 bg-gradient-to-br from-indigo-50/80 via-purple-50/50 to-slate-50 border border-indigo-100 rounded-xl space-y-2.5">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Sparkles className="w-4 h-4 text-indigo-600" />
                          <span className="text-xs font-bold text-indigo-950">
                            AI가 소견을 바탕으로 병합한 문장별 상세 구성 ({aiSummarySentences.length}개 문장)
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setIsAiSummaryExpanded(prev => !prev)}
                          className="text-[11px] font-semibold text-indigo-700 hover:text-indigo-900 cursor-pointer"
                        >
                          {isAiSummaryExpanded ? '상세 접기 ▲' : '문장별 상세 보기 ▼'}
                        </button>
                      </div>
                      {isAiSummaryExpanded && (
                        <div className="space-y-2 pt-1">
                          {aiSummarySentences.map((sent, idx) => (
                            <div key={idx} className="flex items-start gap-2.5 bg-white p-3 rounded-lg border border-indigo-100/80 text-xs text-slate-800 leading-relaxed shadow-2xs">
                              <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-indigo-600 text-white font-bold text-[10px] flex-shrink-0 mt-0.5">
                                {idx + 1}
                              </span>
                              <p className="flex-1 font-medium">{sent}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </section>

              {/* MST 3.0 Findings Section */}
              <section id="section-findings" className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden scroll-mt-20">
                <div className="bg-slate-50/80 px-6 py-4 border-b border-slate-200/80 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <div className="bg-indigo-100 p-1.5 rounded-lg text-indigo-700">
                      <Layers className="w-4 h-4" />
                    </div>
                    <div>
                      <h2 className="font-bold text-sm text-slate-900">MST 3.0 소견 및 속성 작성 (Findings & Attributes)</h2>
                      <p className="text-xs text-slate-500">부위, 소견 유형, 세부 속성(Attributes)을 드롭다운으로 선택하여 표준화된 결과지를 작성합니다.</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <button 
                      type="button"
                      onClick={() => setIsPrototypeModalOpen(true)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold transition-all shadow-2xs cursor-pointer"
                      title="소견별 프로토타입 기본값(프리셋)을 조회, 편집 및 새로 등록합니다"
                    >
                      <Bookmark className="w-3.5 h-3.5 text-indigo-600" />
                      <span>프로토타입 기본값 설정</span>
                    </button>
                    <button 
                      onClick={resetToStandard}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-all shadow-2xs cursor-pointer"
                      title="현재 검사 종류의 표준 검사 부위들로 자동 초기화합니다"
                    >
                      <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
                      표준 부위 일괄 생성
                    </button>
                    <button 
                      onClick={addFinding}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition-all shadow-xs cursor-pointer"
                    >
                      <PlusCircle className="w-3.5 h-3.5" />
                      소견 추가 (+ Add Finding)
                    </button>
                  </div>
                </div>

                {/* Active Attribute Clipboard Notification Banner */}
                {copiedAttributes && (
                  <div className="bg-gradient-to-r from-indigo-50 via-purple-50/50 to-indigo-50 border-b border-indigo-200/90 px-6 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-2 flex-wrap">
                      <div className="bg-indigo-600 text-white p-1 rounded-md shadow-2xs">
                        <Copy className="w-3.5 h-3.5" />
                      </div>
                      <span className="text-slate-800">
                        <strong className="text-indigo-950 font-bold">속성 클립보드 활성:</strong>{' '}
                        [<span className="font-semibold text-slate-900">{copiedAttributes.location || '부위'}</span> - <span className="font-bold text-indigo-700">{copiedAttributes.findingType}</span>] 속성 복사됨 ({copiedAttributes.copiedAt})
                      </span>
                      <span className="text-[11px] text-slate-500 hidden md:inline">
                        — 원하는 소견 카드의 <strong>[속성 붙여넣기]</strong>를 누르면 즉시 전체 속성이 복제 적용됩니다.
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setCopiedAttributes(null);
                        showToast('속성 클립보드가 비워졌습니다.');
                      }}
                      className="text-xs font-bold text-indigo-700 hover:text-indigo-900 bg-white hover:bg-indigo-100 px-2.5 py-1 rounded-lg border border-indigo-200 transition-colors cursor-pointer shrink-0"
                    >
                      클립보드 비우기 ✕
                    </button>
                  </div>
                )}

                {/* Active Biopsies Summary and Sequence Manager Bar */}
                {data.findings.some(f => f.biopsy?.performed) && (
                  <div className="bg-gradient-to-r from-purple-50 via-indigo-50/70 to-purple-50 border-b border-indigo-100/80 px-6 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-2 flex-wrap">
                      <div className="bg-purple-600 text-white p-1 rounded-md shadow-2xs">
                        <Scissors className="w-3.5 h-3.5" />
                      </div>
                      <span className="font-bold text-slate-800">
                        병리 생검 검체 관리: <span className="text-purple-700 font-extrabold">{data.findings.filter(f => f.biopsy?.performed).length}건</span> 활성
                      </span>
                      <span className="hidden md:inline-block text-slate-300">|</span>
                      <div className="hidden md:flex items-center gap-1.5 flex-wrap">
                        {data.findings
                          .filter(f => f.biopsy?.performed)
                          .map((f, i) => (
                            <span key={i} className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white border border-purple-200 text-purple-900 font-bold text-[11px] shadow-2xs">
                              <span className="font-mono text-purple-700">{f.biopsy?.bottleLabel || `#${f.biopsy?.sequenceNumber || i + 1}`}</span>
                              <span className="text-slate-500 font-normal">({f.location})</span>
                            </span>
                          ))}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[11px] text-slate-600 font-semibold flex items-center gap-1">
                        <ListOrdered className="w-3.5 h-3.5 text-purple-600" />
                        병 번호 순차 자동 정렬:
                      </span>
                      <button
                        type="button"
                        onClick={() => handleAutoSequenceBiopsies('hash')}
                        className="px-2.5 py-1 rounded-lg bg-white hover:bg-purple-100/70 border border-purple-200 text-purple-800 font-bold text-[11px] shadow-2xs transition-colors cursor-pointer"
                        title="모든 활성 생검 병 라벨을 #1, #2, #3... 순서로 자동 지정합니다"
                      >
                        #1, #2, #3
                      </button>
                      <button
                        type="button"
                        onClick={() => handleAutoSequenceBiopsies('bottle')}
                        className="px-2.5 py-1 rounded-lg bg-white hover:bg-purple-100/70 border border-purple-200 text-purple-800 font-bold text-[11px] shadow-2xs transition-colors cursor-pointer"
                        title="모든 활성 생검 병 라벨을 Bottle #1, Bottle #2... 순서로 자동 지정합니다"
                      >
                        Bottle #1, #2
                      </button>
                      <button
                        type="button"
                        onClick={() => handleAutoSequenceBiopsies('site')}
                        className="px-2.5 py-1 rounded-lg bg-white hover:bg-purple-100/70 border border-purple-200 text-purple-800 font-bold text-[11px] shadow-2xs transition-colors cursor-pointer"
                        title="모든 활성 생검 병 라벨을 #1 (부위명)... 순서로 자동 지정합니다"
                      >
                        #1 (부위명)
                      </button>
                    </div>
                  </div>
                )}

                <div className="p-6 space-y-6">
                  {data.findings.length === 0 && (
                    <div className="text-center py-12 border-2 border-dashed border-slate-200 rounded-2xl">
                      <FileText className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                      <p className="text-sm font-medium text-slate-600">등록된 검사 소견이 없습니다.</p>
                      <p className="text-xs text-slate-400 mt-1">상단의 '표준 부위 일괄 생성' 또는 '소견 추가' 버튼을 눌러주세요.</p>
                    </div>
                  )}

                  {data.findings.map((finding, index) => {
                    const catalogItem = getFindingConfig(data.procedure.type, finding.findingType);
                    const attributeConfigs = catalogItem.attributeConfigs || [];
                    const isCustomLocation = !availableLocations.includes(finding.location);
                    const procFindingTypes = getFindingTypesForProcedure(data.procedure.type);
                    const availableFindingTypes = procFindingTypes.includes(finding.findingType)
                      ? procFindingTypes
                      : [finding.findingType, ...procFindingTypes];

                    return (
                      <div 
                        key={finding.id || index}
                        className="rounded-2xl border border-slate-200/90 bg-white p-5 space-y-4 hover:border-slate-300 transition-all shadow-2xs group relative"
                      >
                        {/* Top: Location Dropdown & Finding Type Dropdown */}
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                          <div className="flex flex-wrap items-center gap-2.5 flex-1">
                            {/* Location Dropdown */}
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Site:</span>
                              <select 
                                className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold bg-slate-50 text-slate-800 focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none"
                                value={isCustomLocation ? 'custom' : finding.location}
                                onChange={(e) => {
                                  if (e.target.value === 'custom') {
                                    handleLocationChange(index, '직접 입력 부위');
                                  } else {
                                    handleLocationChange(index, e.target.value);
                                  }
                                }}
                              >
                                {availableLocations.map(loc => (
                                  <option key={loc} value={loc}>{loc}</option>
                                ))}
                                <option value="custom">직접 입력 (Custom Site)...</option>
                              </select>
                              {isCustomLocation && (
                                <input 
                                  type="text"
                                  value={finding.location}
                                  onChange={(e) => handleLocationChange(index, e.target.value)}
                                  className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs bg-white focus:ring-2 focus:ring-indigo-500 outline-none w-36"
                                  placeholder="부위 직접 입력..."
                                />
                              )}
                            </div>

                            {/* Finding Type Dropdown */}
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Finding:</span>
                              <select 
                                className={`px-3 py-1.5 rounded-lg border text-xs font-bold focus:ring-2 focus:ring-indigo-500 outline-none transition-all ${getCategoryColor(finding.findingType)}`}
                                value={finding.findingType}
                                onChange={(e) => handleFindingTypeChange(index, e.target.value)}
                              >
                                {availableFindingTypes.map(fType => {
                                  const cfg = getFindingConfig(data.procedure.type, fType);
                                  return (
                                    <option key={fType} value={fType}>
                                      {cfg.label}
                                    </option>
                                  );
                                })}
                              </select>
                            </div>
                          </div>

                          {/* Finding Card Actions: Copy/Paste Attributes, Default Prototype & Delete */}
                          <div className="flex items-center gap-1.5 flex-wrap">
                            {/* Copy Attributes Button */}
                            <button
                              type="button"
                              onClick={() => handleCopyFindingAttributes(index)}
                              className="flex items-center gap-1 text-[11px] font-semibold text-slate-700 hover:text-indigo-700 bg-slate-50 hover:bg-indigo-50 border border-slate-200 hover:border-indigo-200 px-2.5 py-1 rounded-lg transition-all cursor-pointer shadow-2xs active:scale-97"
                              title="이 소견의 MST 속성값 전체를 클립보드에 복사합니다"
                            >
                              <Copy className="w-3.5 h-3.5 text-indigo-600" />
                              <span>속성 복사</span>
                            </button>

                            {/* Paste Attributes Button (rendered when attributes are copied) */}
                            {copiedAttributes && (
                              <button
                                type="button"
                                onClick={() => handlePasteFindingAttributes(index)}
                                className={`flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-lg transition-all cursor-pointer shadow-2xs active:scale-97 border ${
                                  copiedAttributes.findingType === finding.findingType
                                    ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border-emerald-300 ring-1 ring-emerald-400/40 animate-pulse'
                                    : 'bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border-indigo-200'
                                }`}
                                title={
                                  copiedAttributes.findingType === finding.findingType
                                    ? `복사된 [${copiedAttributes.findingType}] 속성을 이 소견에 즉시 붙여넣습니다 (동일 카테고리)`
                                    : `복사된 [${copiedAttributes.findingType}] 속성으로 전환하여 붙여넣습니다`
                                }
                              >
                                {copiedAttributes.findingType === finding.findingType ? (
                                  <ClipboardCheck className="w-3.5 h-3.5 text-emerald-600" />
                                ) : (
                                  <ClipboardPaste className="w-3.5 h-3.5 text-indigo-600" />
                                )}
                                <span>
                                  {copiedAttributes.findingType === finding.findingType
                                    ? '속성 붙여넣기'
                                    : `붙여넣기 (${copiedAttributes.findingType})`}
                                </span>
                              </button>
                            )}

                            {/* Apply Prototype Default Button */}
                            <button
                              type="button"
                              onClick={() => handleApplyPrototypeDefault(index)}
                              className="flex items-center gap-1 text-[11px] font-semibold text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-200/90 px-2 py-1 rounded-lg transition-all cursor-pointer shadow-2xs active:scale-97"
                              title="이 소견 종류의 대표 프로토타입 기본값을 적용합니다"
                            >
                              <Bookmark className="w-3 h-3 text-amber-600" />
                              <span>기본값 적용</span>
                            </button>

                            {/* Save Current as Default Prototype Button */}
                            <button
                              type="button"
                              onClick={() => handleSaveCurrentAsDefaultPrototype(index)}
                              className="flex items-center gap-1 text-[11px] font-semibold text-purple-700 bg-purple-50 hover:bg-purple-100 border border-purple-200/80 px-2 py-1 rounded-lg transition-all cursor-pointer shadow-2xs active:scale-97"
                              title="현재 입력된 속성을 이 소견의 새로운 대표 프로토타입 기본값으로 등록합니다"
                            >
                              <Star className="w-3 h-3 text-purple-600" />
                              <span className="hidden sm:inline">기본값 등록</span>
                            </button>

                            {/* Delete Button */}
                            <button 
                              onClick={() => removeFinding(index)}
                              className="text-slate-400 hover:text-rose-600 p-1.5 rounded-lg hover:bg-rose-50 transition-colors cursor-pointer"
                              title="이 소견 삭제"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        {/* Middle: Attribute Dropdowns */}
                        {attributeConfigs.length > 0 && (
                          <div className="bg-slate-50/70 p-3.5 rounded-xl border border-slate-100">
                            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-600 mb-2.5">
                              <SlidersHorizontal className="w-3.5 h-3.5 text-indigo-600" />
                              <span>MST 3.0 Attributes (세부 속성 드롭다운)</span>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                              {attributeConfigs.map(cfg => {
                                const currentValue = finding.attributes[cfg.key] || cfg.options[0] || '';
                                return (
                                  <div key={cfg.key} className="space-y-1">
                                    <label className="text-[11px] font-semibold text-slate-500 block truncate">
                                      {cfg.label}
                                    </label>
                                    <div className="relative">
                                      <select 
                                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs text-slate-800 focus:ring-2 focus:ring-indigo-500 outline-none pr-7 truncate"
                                        value={currentValue}
                                        onChange={(e) => handleAttributeChange(index, cfg.key, e.target.value)}
                                      >
                                        {cfg.options.map(opt => (
                                          <option key={opt} value={opt}>{opt}</option>
                                        ))}
                                      </select>
                                      <ChevronDown className="w-3 h-3 text-slate-400 absolute right-2 top-2.5 pointer-events-none" />
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}

                        {/* Biopsy / Intervention Section */}
                        <div className={`p-3.5 rounded-xl border transition-all ${
                          finding.biopsy?.performed 
                            ? 'bg-indigo-50/60 border-indigo-200 shadow-2xs' 
                            : 'bg-slate-50/50 border-slate-200/70 hover:border-slate-300/80'
                        }`}>
                          <div className="flex flex-wrap items-center justify-between gap-2.5">
                            <div className="flex items-center gap-2.5">
                              <div className={`p-1.5 rounded-lg transition-colors ${
                                finding.biopsy?.performed 
                                  ? 'bg-purple-600 text-white shadow-2xs' 
                                  : 'bg-slate-200/90 text-slate-500'
                              }`}>
                                <Scissors className="w-3.5 h-3.5" />
                              </div>
                              <div>
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="text-xs font-bold text-slate-900">
                                    Biopsy / Intervention (조직생검 및 처치)
                                  </span>
                                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border transition-all ${
                                    finding.biopsy?.performed
                                      ? 'bg-purple-100 text-purple-800 border-purple-300'
                                      : 'bg-slate-100 text-slate-500 border-slate-200'
                                  }`}>
                                    {finding.biopsy?.performed ? '시행 (Active)' : '미시행 (None)'}
                                  </span>
                                  {finding.biopsy?.performed && (
                                    <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md bg-purple-600 text-white shadow-2xs">
                                      <Hash className="w-2.5 h-2.5" />
                                      <span>검체 순번 #{finding.biopsy.sequenceNumber || 1}</span>
                                    </span>
                                  )}
                                </div>
                                <p className="text-[11px] text-slate-500">
                                  생검 여부, 시술 방법, 부위 및 채취 점수를 지정하면 소견문에 즉시 반영됩니다.
                                </p>
                              </div>
                            </div>

                            {/* Sequence order controls & Toggle Switch */}
                            <div className="flex items-center gap-2 flex-wrap">
                              {finding.biopsy?.performed && (
                                <div className="flex items-center gap-1 bg-white px-2 py-1 rounded-lg border border-purple-200 text-xs shadow-2xs">
                                  <span className="text-[11px] font-bold text-purple-900">순서:</span>
                                  <button
                                    type="button"
                                    onClick={() => handleMoveBiopsySequence(index, 'up')}
                                    disabled={(finding.biopsy?.sequenceNumber || 1) <= 1}
                                    className="p-1 rounded hover:bg-purple-100 text-purple-700 disabled:opacity-25 disabled:pointer-events-none transition-colors cursor-pointer"
                                    title="검체 순번을 앞으로 올리기"
                                  >
                                    <ArrowUp className="w-3 h-3" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleMoveBiopsySequence(index, 'down')}
                                    disabled={(finding.biopsy?.sequenceNumber || 1) >= data.findings.filter(f => f.biopsy?.performed).length}
                                    className="p-1 rounded hover:bg-purple-100 text-purple-700 disabled:opacity-25 disabled:pointer-events-none transition-colors cursor-pointer"
                                    title="검체 순번을 뒤로 내리기"
                                  >
                                    <ArrowDown className="w-3 h-3" />
                                  </button>
                                  <select
                                    value={finding.biopsy.sequenceNumber || 1}
                                    onChange={(e) => handleSetBiopsySequence(index, Number(e.target.value))}
                                    className="text-xs font-bold bg-purple-50 border border-purple-200 rounded px-1.5 py-0.5 text-purple-900 outline-none cursor-pointer"
                                    title="검체 순번 직접 지정"
                                  >
                                    {Array.from({ length: Math.max(data.findings.filter(f => f.biopsy?.performed).length, 1) }, (_, k) => k + 1).map(num => (
                                      <option key={num} value={num}>#{num}번</option>
                                    ))}
                                  </select>
                                </div>
                              )}

                              <button
                                type="button"
                                onClick={() => handleBiopsyToggle(index)}
                                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-1 cursor-pointer ${
                                  finding.biopsy?.performed ? 'bg-purple-600' : 'bg-slate-300'
                                }`}
                                aria-pressed={Boolean(finding.biopsy?.performed)}
                                title="조직생검 및 처치 시행 여부 토글"
                              >
                                <span
                                  className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform ${
                                    finding.biopsy?.performed ? 'translate-x-6' : 'translate-x-1'
                                  }`}
                                />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleBiopsyToggle(index)}
                                className={`text-xs font-semibold px-2.5 py-1 rounded-lg border transition-all cursor-pointer ${
                                  finding.biopsy?.performed
                                    ? 'bg-purple-100/80 text-purple-800 border-purple-200 hover:bg-purple-200/70'
                                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                                }`}
                              >
                                {finding.biopsy?.performed ? '생검 취소' : '+ 생검 추가'}
                              </button>
                            </div>
                          </div>

                          {/* Active Biopsy Details Controls */}
                          {finding.biopsy?.performed && (
                            <div className="mt-3.5 pt-3 border-t border-purple-100/90 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                              {/* 1. Intervention Type */}
                              <div className="space-y-1">
                                <label className="text-[11px] font-bold text-slate-700 block">
                                  시술/생검 종류 (Intervention)
                                </label>
                                <div className="relative">
                                  <select
                                    className="w-full px-2.5 py-1.5 rounded-lg border border-purple-200 bg-white text-xs font-semibold text-slate-800 focus:ring-2 focus:ring-purple-500 outline-none pr-7 truncate shadow-2xs"
                                    value={finding.biopsy.interventionType || BIOPSY_INTERVENTION_TYPES[0]}
                                    onChange={(e) => handleBiopsyFieldChange(index, 'interventionType', e.target.value)}
                                  >
                                    {BIOPSY_INTERVENTION_TYPES.map(t => (
                                      <option key={t} value={t}>{t}</option>
                                    ))}
                                  </select>
                                  <ChevronDown className="w-3 h-3 text-slate-400 absolute right-2 top-2.5 pointer-events-none" />
                                </div>
                              </div>

                              {/* 2. Sample Count (with +/- stepper) */}
                              <div className="space-y-1">
                                <label className="text-[11px] font-bold text-slate-700 block">
                                  채취 점수 (Sample Count)
                                </label>
                                <div className="flex items-center gap-1">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const current = finding.biopsy?.sampleCount || 1;
                                      if (current > 1) {
                                        handleBiopsyFieldChange(index, 'sampleCount', current - 1);
                                      }
                                    }}
                                    disabled={(finding.biopsy?.sampleCount || 1) <= 1}
                                    className="w-7 h-7 flex items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-30 disabled:pointer-events-none text-xs font-bold transition-colors shadow-2xs cursor-pointer"
                                    title="개수 감소"
                                  >
                                    <Minus className="w-3 h-3" />
                                  </button>
                                  <div className="flex-1 flex items-center justify-center bg-white border border-purple-200 rounded-lg px-2 py-1 text-xs font-bold text-purple-900 shadow-2xs">
                                    <span>{finding.biopsy?.sampleCount || 1} 점 ({(finding.biopsy?.sampleCount || 1) > 1 ? `${finding.biopsy?.sampleCount} pcs` : '1 pc'})</span>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const current = finding.biopsy?.sampleCount || 1;
                                      handleBiopsyFieldChange(index, 'sampleCount', current + 1);
                                    }}
                                    className="w-7 h-7 flex items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 text-xs font-bold transition-colors shadow-2xs cursor-pointer"
                                    title="개수 증가"
                                  >
                                    <Plus className="w-3 h-3" />
                                  </button>
                                </div>
                              </div>

                              {/* 3. Target Subsite */}
                              <div className="space-y-1">
                                <label className="text-[11px] font-bold text-slate-700 block">
                                  생검 세부 부위 (Target Site)
                                </label>
                                <div className="relative">
                                  <select
                                    className="w-full px-2.5 py-1.5 rounded-lg border border-purple-200 bg-white text-xs font-medium text-slate-800 focus:ring-2 focus:ring-purple-500 outline-none pr-7 truncate shadow-2xs"
                                    value={BIOPSY_SITES_PRESETS.includes(finding.biopsy.targetSite) ? finding.biopsy.targetSite : 'custom'}
                                    onChange={(e) => {
                                      if (e.target.value === 'custom') {
                                        handleBiopsyFieldChange(index, 'targetSite', 'Direct Target');
                                      } else {
                                        handleBiopsyFieldChange(index, 'targetSite', e.target.value);
                                      }
                                    }}
                                  >
                                    {BIOPSY_SITES_PRESETS.map(s => (
                                      <option key={s} value={s}>{s}</option>
                                    ))}
                                    <option value="custom">직접 입력 (Custom)...</option>
                                  </select>
                                  <ChevronDown className="w-3 h-3 text-slate-400 absolute right-2 top-2.5 pointer-events-none" />
                                </div>
                                {!BIOPSY_SITES_PRESETS.includes(finding.biopsy.targetSite) && (
                                  <input
                                    type="text"
                                    value={finding.biopsy.targetSite}
                                    onChange={(e) => handleBiopsyFieldChange(index, 'targetSite', e.target.value)}
                                    className="w-full mt-1 px-2.5 py-1 rounded-lg border border-purple-200 text-xs bg-white focus:ring-2 focus:ring-purple-500 outline-none shadow-2xs"
                                    placeholder="상세 채취 위치 입력..."
                                  />
                                )}
                              </div>

                              {/* 4. Specimen Bottle / Label */}
                              <div className="space-y-1">
                                <div className="flex items-center justify-between">
                                  <label className="text-[11px] font-bold text-slate-700 block">
                                    검체 병 번호 (Specimen Bottle #)
                                  </label>
                                  <span className="text-[10px] font-bold text-purple-700 bg-purple-50 px-1.5 py-0.5 rounded border border-purple-200">
                                    순서 #{finding.biopsy.sequenceNumber || 1}
                                  </span>
                                </div>
                                <input
                                  type="text"
                                  value={finding.biopsy.bottleLabel || ''}
                                  onChange={(e) => handleBiopsyFieldChange(index, 'bottleLabel', e.target.value)}
                                  className="w-full px-2.5 py-1.5 rounded-lg border border-purple-200 text-xs bg-white focus:ring-2 focus:ring-purple-500 outline-none font-bold text-purple-950 placeholder:text-slate-400 shadow-2xs"
                                  placeholder={`예: #${finding.biopsy.sequenceNumber || 1}, Bottle #${finding.biopsy.sequenceNumber || 1}...`}
                                />
                                <div className="flex items-center gap-1 pt-1 flex-wrap">
                                  <span className="text-[9px] text-slate-400 font-semibold">라벨 빠른 적용:</span>
                                  <button
                                    type="button"
                                    onClick={() => handleApplyBottleTemplate(index, 'hash')}
                                    className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 hover:bg-purple-100 text-slate-700 hover:text-purple-900 font-mono font-bold transition-colors cursor-pointer"
                                    title={`#${finding.biopsy.sequenceNumber || 1} 로 자동 적용`}
                                  >
                                    #{finding.biopsy.sequenceNumber || 1}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleApplyBottleTemplate(index, 'bottle')}
                                    className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 hover:bg-purple-100 text-slate-700 hover:text-purple-900 font-mono font-bold transition-colors cursor-pointer"
                                    title={`Bottle #${finding.biopsy.sequenceNumber || 1} 로 자동 적용`}
                                  >
                                    Bottle #{finding.biopsy.sequenceNumber || 1}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleApplyBottleTemplate(index, 'site')}
                                    className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 hover:bg-purple-100 text-slate-700 hover:text-purple-900 font-mono font-bold transition-colors cursor-pointer truncate max-w-[120px]"
                                    title={`#${finding.biopsy.sequenceNumber || 1} (${finding.location}) 로 자동 적용`}
                                  >
                                    #{finding.biopsy.sequenceNumber || 1} ({finding.location})
                                  </button>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Bottom: Composed Description Box */}
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between">
                            <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                              <Tag className="w-3 h-3 text-indigo-500" />
                              <span>Composed MST 3.0 Description (최종 소견 서술문)</span>
                            </label>
                            <button 
                              onClick={() => handleSyncDescription(index)}
                              className="text-[11px] text-indigo-600 hover:text-indigo-800 font-semibold hover:underline"
                              title="속성 드롭다운 값으로 서술문을 다시 생성합니다"
                            >
                              속성값으로 재합성 (Re-compose)
                            </button>
                          </div>
                          <textarea 
                            value={finding.description}
                            onChange={(e) => handleDescriptionManualChange(index, e.target.value)}
                            rows={2}
                            className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm font-normal text-slate-800 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all resize-none bg-white leading-relaxed"
                            placeholder="소견 내용이 자동으로 작성되며 필요 시 직접 수정할 수 있습니다..."
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* Diagnosis & Recommendation Section */}
              <section className="space-y-4">
                <div className="flex items-center justify-between bg-gradient-to-r from-indigo-50 to-purple-50 p-4 rounded-2xl border border-indigo-100 flex-wrap gap-3">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-indigo-600" />
                    <div>
                      <p className="text-sm font-bold text-indigo-950">최종 진단 및 조치 제안 (Diagnosis & Recommendations)</p>
                      <p className="text-xs text-indigo-700">소견 및 속성을 바탕으로 진단명을 자동 추출하거나 AI 심층 분석을 실행할 수 있습니다.</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleExtractDiagnosisFromFindings}
                      className="flex items-center gap-1.5 bg-white hover:bg-indigo-50 text-indigo-700 border border-indigo-200 px-3 py-2 rounded-xl text-xs font-bold shadow-2xs transition-all active:scale-98"
                      title="입력된 소견 및 MST 속성을 기반으로 표준 최종진단명을 즉시 추출합니다"
                    >
                      <FileCheck2 className="w-3.5 h-3.5 text-indigo-600" />
                      <span>소견/속성에서 진단명 추출</span>
                    </button>
                    <button 
                      onClick={generateAIDiagnosis}
                      disabled={isGenerating}
                      className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl text-xs font-bold shadow-xs transition-all disabled:opacity-50"
                    >
                      {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                      AI 진단 분석 실행
                    </button>
                  </div>
                </div>

                {aiError && (
                  <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-sm flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <p className="font-semibold text-amber-900">AI 분석 알림</p>
                      <p className="text-xs text-amber-800 mt-1">{aiError}</p>
                      <p className="text-xs text-amber-700 mt-1">
                        * 권한 문제 또는 키 오류 발생 시 <strong>Settings &gt; Secrets</strong> 패널에서 Gemini API Key를 확인해주세요.
                      </p>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div id="section-diagnosis" className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden scroll-mt-20">
                    <div className="bg-slate-50/80 px-6 py-3.5 border-b border-slate-200/80 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 text-indigo-600" />
                        <h2 className="font-bold text-sm text-slate-800">최종 진단명 (Endoscopic Diagnosis)</h2>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={handleExtractDiagnosisFromFindings}
                          className="text-[11px] text-indigo-600 hover:text-indigo-800 font-semibold hover:underline flex items-center gap-1"
                          title="소견과 속성 데이터에서 진단명을 다시 생성합니다"
                        >
                          <FileCheck2 className="w-3 h-3 text-indigo-600" />
                          <span>소견에서 가져오기</span>
                        </button>
                        {data.diagnosis && data.isAiAssisted && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 border border-purple-200 inline-flex items-center gap-1 shadow-2xs">
                            <Sparkles className="w-2.5 h-2.5 text-purple-600" />
                            AI 생성 반영됨
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="p-5">
                      <textarea 
                        value={data.diagnosis}
                        onChange={(e) => setData(prev => ({ ...prev, diagnosis: e.target.value }))}
                        rows={4}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all resize-none leading-relaxed"
                        placeholder="1. Reflux esophagitis, LA-A&#10;2. Chronic atrophic gastritis (Kimura C-2)&#10;3. Tubular adenoma, s/p cold snare polypectomy"
                      />
                    </div>
                  </div>

                  <div id="section-recommendation" className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden scroll-mt-20">
                    <div className="bg-slate-50/80 px-6 py-3.5 border-b border-slate-200/80 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-indigo-600" />
                        <h2 className="font-bold text-sm text-slate-800">권고 및 조치사항 (Recommendations)</h2>
                      </div>
                      {data.recommendation && data.isAiAssisted && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 border border-purple-200 inline-flex items-center gap-1 shadow-2xs">
                          <Sparkles className="w-2.5 h-2.5 text-purple-600" />
                          AI 제안 반영됨
                        </span>
                      )}
                    </div>
                    <div className="p-5">
                      <textarea 
                        value={data.recommendation}
                        onChange={(e) => setData(prev => ({ ...prev, recommendation: e.target.value }))}
                        rows={4}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all resize-none leading-relaxed"
                        placeholder="1. 4~8주간 프로톤 펌프 억제제(PPI) 투약 권장&#10;2. 헬리코박터 파일로리 검사 결과 확인 후 제균 치료 고려&#10;3. 1년 후 위내시경 추적 검사 권고"
                      />
                    </div>
                  </div>
                </div>
              </section>
            </div>
          </div>

          <div id="dashboard-container" className={activeTab === 'dashboard' ? 'block' : 'hidden print:hidden'}>
            <div className="space-y-6">
              <div className="no-print p-3 bg-slate-50 border border-slate-200/90 rounded-2xl flex flex-wrap items-center justify-between gap-3 shadow-2xs">
                <button
                  onClick={() => setActiveTab('edit')}
                  className="text-xs font-semibold text-slate-600 hover:text-slate-900 px-3 py-1.5 rounded-lg hover:bg-slate-200/60 transition-colors"
                >
                  ← 서식 작성창으로 복귀
                </button>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setActiveTab('preview')}
                    className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all shadow-xs active:scale-98"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>결과지 미리보기</span>
                  </button>
                  <button
                    onClick={handlePrint}
                    className="flex items-center gap-1.5 bg-rose-600 hover:bg-rose-700 text-white px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all shadow-xs active:scale-98"
                  >
                    <FileDown className="w-3.5 h-3.5" />
                    <span>PDF로 출력</span>
                  </button>
                </div>
              </div>

              <FindingsDashboard 
                findings={data.findings}
                procedureType={data.procedure.type}
                indication={data.procedure.indication}
              />
            </div>
          </div>

          {/* Patient Management Container (Worklist vs Saved Reports) */}
          <div id="records-container" className={activeTab === 'records' ? 'block' : 'hidden print:hidden'}>
            <div className="space-y-6">
              {/* Top Sub-Tab Switcher: 1. 당일 검사 대기 및 사전 등록 명단 / 2. 검사 완료 결과지 보관소 */}
              <div className="bg-white p-2 rounded-2xl border border-slate-200/90 shadow-2xs flex flex-col sm:flex-row items-center gap-2">
                <button
                  type="button"
                  onClick={() => setRecordsSubTab('worklist')}
                  className={`flex-1 w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    recordsSubTab === 'worklist'
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <ListOrdered className="w-4 h-4" />
                  <span>1. 당일 검사 대기 및 사전 등록 명단 (환자리스트 먼저 적기)</span>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    recordsSubTab === 'worklist' ? 'bg-indigo-500 text-white' : 'bg-amber-100 text-amber-800'
                  }`}>
                    대기 {worklist.filter(w => w.status === 'waiting').length}명 / 총 {worklist.length}명
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setRecordsSubTab('saved_reports')}
                  className={`flex-1 w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    recordsSubTab === 'saved_reports'
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <FolderOpen className="w-4 h-4" />
                  <span>2. 검사 완료 결과지 보관소 (Patient Registry)</span>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    recordsSubTab === 'saved_reports' ? 'bg-indigo-500 text-white' : 'bg-slate-200 text-slate-700'
                  }`}>
                    {savedReports.length}건 저장됨
                  </span>
                </button>
              </div>

              {recordsSubTab === 'worklist' ? (
                <PatientWorklistView
                  worklist={worklist}
                  activePatientId={data.patient.patientId}
                  onStartProcedure={handleStartProcedureFromWorklist}
                  onEditPatient={handleEditWorklistPatient}
                  onDeletePatient={handleDeleteWorklistPatient}
                  onDeleteMultiplePatients={handleDeleteMultipleWorklistPatients}
                  onStatusChange={handleWorklistStatusChange}
                  onOpenPreRegisterModal={() => { setEditingWorklistPatient(null); setIsPreRegisterModalOpen(true); }}
                  onExportCSV={() => exportWorklistToCSV(worklist)}
                />
              ) : (
                <SavedReportsTable
                  reports={savedReports}
                  activeReportId={activeReportId}
                  onSelectReport={handleSelectReportFromRegistry}
                  onPreviewReport={handlePreviewReportFromRegistry}
                  onDownloadPdf={handleDownloadPdfForReport}
                  onDeleteReport={handleDeleteReportFromRegistry}
                  onDeleteMultipleReports={handleDeleteMultipleReportsFromRegistry}
                  onNewPatient={handleNewPatientReport}
                  onSaveCurrentReport={handleSaveReportToRegistry}
                  onExportAllCSV={handleExportAllReportsCSV}
                  onOpenPreRegisterModal={() => { setEditingWorklistPatient(null); setIsPreRegisterModalOpen(true); }}
                />
              )}
            </div>
          </div>

          <div 
            id="report-print-area"
            style={{ backgroundColor: '#ffffff', color: '#0f172a', boxShadow: 'none' }}
            className={`${activeTab === 'preview' ? 'block' : 'hidden'} print:!block bg-white rounded-2xl max-w-4xl mx-auto p-12 print:p-0 print:shadow-none print:rounded-none border border-slate-100 print:border-none`}
          >
              {/* Preview Action Toolbar (Hidden during print) */}
              <div className="no-print mb-6 p-3 bg-slate-50 border border-slate-200/90 rounded-2xl flex flex-wrap items-center justify-between gap-3 shadow-2xs">
                <button
                  onClick={() => setActiveTab('edit')}
                  className="text-xs font-semibold text-slate-600 hover:text-slate-900 px-3 py-1.5 rounded-lg hover:bg-slate-200/60 transition-colors"
                >
                  ← 서식 작성창으로 복귀
                </button>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handlePrint}
                    className="flex items-center gap-1.5 bg-rose-600 hover:bg-rose-700 text-white px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all shadow-xs active:scale-98"
                    title="A4 표준 규격 PDF로 출력 및 인쇄를 바로 실행합니다 (PDF로 저장)"
                  >
                    <FileDown className="w-3.5 h-3.5" />
                    <span>PDF로 출력</span>
                  </button>
                  <button
                    onClick={() => handleDownloadPdfDirect()}
                    disabled={isGeneratingPdf}
                    className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-900 text-white px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all shadow-xs active:scale-98 disabled:opacity-50"
                    title="A4 규격 .pdf 파일을 즉시 생성하여 파일로 다운로드합니다"
                  >
                    {isGeneratingPdf ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Download className="w-3.5 h-3.5" />
                    )}
                    <span>.PDF 다운로드</span>
                  </button>
                  <button
                    onClick={() => setIsQrModalOpen(true)}
                    className="flex items-center gap-1.5 bg-violet-600 hover:bg-violet-700 text-white px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all shadow-xs active:scale-98"
                    title="모바일 기기 스캔 및 전송용 QR 코드를 확인합니다"
                  >
                    <QrCode className="w-3.5 h-3.5" />
                    <span>QR 코드 전송</span>
                  </button>
                  <button
                    onClick={handleDownloadCSV}
                    className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all shadow-xs active:scale-98"
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5" />
                    CSV 데이터
                  </button>
                  <button
                    onClick={() => setIsPdfModalOpen(true)}
                    className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-200/60 rounded-lg transition-colors"
                    title="출력 상세 설정 (파일명 변경 등)"
                  >
                    <Settings2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Header */}
              <div className="border-b-2 border-slate-900 pb-6 mb-8 flex justify-between items-end">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-black tracking-widest text-indigo-600 uppercase">MST 3.0 Standardized</span>
                  </div>
                  <h1 className="text-3xl font-black text-slate-900 tracking-tight uppercase">Endoscopy Report</h1>
                  <p className="text-xs text-slate-500 font-medium">Digestive Disease & Endoscopy Center</p>
                </div>
                <div className="text-right flex items-center gap-3.5">
                  {includeQrOnReport && qrCodeDataUrl && (
                    <div 
                      onClick={() => setIsQrModalOpen(true)}
                      className="flex flex-col items-center cursor-pointer group"
                      title="클릭하여 모바일 전송 QR 코드 크게 보기"
                    >
                      <img 
                        src={qrCodeDataUrl} 
                        alt="Endoscopy Report QR Code" 
                        style={{ boxShadow: 'none' }}
                        className="w-15 h-15 rounded-lg border border-slate-200 bg-white p-1 group-hover:border-violet-400 transition-all"
                      />
                      <span className="text-[8.5px] text-slate-400 font-semibold tracking-tight mt-0.5 group-hover:text-violet-600 transition-colors">
                        Mobile Scan
                      </span>
                    </div>
                  )}
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Report Identifier</p>
                    <p className="text-base font-mono font-bold text-slate-900">#{data.patient.patientId || '00000000'}</p>
                    <p className="text-[10px] text-slate-400 font-medium">{data.patient.examDate}</p>
                  </div>
                </div>
              </div>

              {/* Patient & Exam Meta */}
              <div className="flex flex-row justify-between gap-8 mb-8 pb-6 border-b border-slate-100 avoid-break" style={{ breakInside: 'avoid', pageBreakInside: 'avoid' }}>
                <div className="flex-1 space-y-2">
                  <h3 className="text-[11px] font-black text-indigo-600 uppercase tracking-wider">Patient Demographics</h3>
                  <div className="grid grid-cols-3 gap-y-1.5 text-xs">
                    <span className="text-slate-400">Patient Name:</span>
                    <span className="col-span-2 font-bold text-slate-900">{data.patient.name || '미입력'}</span>
                    <span className="text-slate-400">Date of Birth:</span>
                    <span className="col-span-2 font-bold text-slate-900">{data.patient.dateOfBirth || '-'}</span>
                    <span className="text-slate-400">Age / Sex:</span>
                    <span className="col-span-2 font-bold text-slate-900">{data.patient.age ? `${data.patient.age} 세` : '미입력'} / {data.patient.gender}</span>
                    <span className="text-slate-400">Patient ID:</span>
                    <span className="col-span-2 font-mono font-bold text-slate-900">{data.patient.patientId || '미입력'}</span>
                  </div>
                </div>
                <div className="flex-1 space-y-2">
                  <h3 className="text-[11px] font-black text-indigo-600 uppercase tracking-wider">Examination Info</h3>
                  <div className="grid grid-cols-3 gap-y-1.5 text-xs">
                    <span className="text-slate-400">Exam Date:</span>
                    <span className="col-span-2 font-bold text-slate-900">{data.patient.examDate}</span>
                    <span className="text-slate-400">Procedure:</span>
                    <span className="col-span-2 font-bold text-slate-900">{data.procedure.type} (Sedation: {data.procedure.sedation})</span>
                    <span className="text-slate-400">Endoscopist:</span>
                    <span className="col-span-2 font-bold text-slate-900">{data.procedure.doctor || '미기재'}</span>
                  </div>
                </div>
              </div>

              {/* Indication */}
              <div className="mb-8 pb-6 border-b border-slate-100">
                <h3 className="text-[11px] font-black text-indigo-600 uppercase tracking-wider mb-2">Clinical Indication</h3>
                <p 
                  style={{ backgroundColor: '#f8fafc', borderColor: '#e2e8f0', color: '#334155' }}
                  className="text-xs italic p-3 rounded-lg border leading-relaxed"
                >
                  {data.procedure.indication || 'No specific clinical indication entered.'}
                </p>
              </div>

              {/* Clinical Summary */}
              <div className="mb-8 pb-6 border-b border-slate-100">
                <h3 className="text-[11px] font-black text-indigo-600 uppercase tracking-wider mb-2">Clinical Summary</h3>
                <div 
                  style={{ backgroundColor: '#f8fafc', borderColor: '#e2e8f0' }}
                  className="p-4 rounded-xl border"
                >
                  <p 
                    style={{ color: '#0f172a' }}
                    className="text-xs leading-relaxed font-medium whitespace-pre-wrap"
                  >
                    {data.clinicalSummary || 'No clinical summary recorded.'}
                  </p>
                </div>
              </div>

              {/* Endoscopic Findings */}
              <div className="mb-8 pb-6 border-b border-slate-100">
                <h3 className="text-[11px] font-black text-indigo-600 uppercase tracking-wider mb-4">Endoscopic Findings (MST 3.0 Standard)</h3>
                <div className="space-y-4">
                  {data.findings.length === 0 && (
                    <p className="text-xs text-slate-400 italic">No endoscopic findings recorded.</p>
                  )}
                  {data.findings.map((f, i) => (
                    <div key={i} className="grid grid-cols-[160px_1fr] gap-4 py-2 border-b border-slate-50 last:border-none">
                      <div>
                        <span className="text-xs font-black text-slate-900 block">{f.location}</span>
                        <div className="flex flex-wrap gap-1 mt-1">
                          <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-md border ${getCategoryColor(f.findingType)}`}>
                            {f.findingType}
                          </span>
                          {f.biopsy?.performed && (
                            <span 
                              style={{ backgroundColor: '#faf5ff', borderColor: '#e9d5ff', color: '#7e22ce' }}
                              className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md border" 
                              title={`${f.biopsy.interventionType} (${f.biopsy.sampleCount}점, 검체: ${f.biopsy.bottleLabel || `#${f.biopsy.sequenceNumber || i + 1}`})`}
                            >
                              <Scissors className="w-2.5 h-2.5" />
                              <span>생검 [{f.biopsy.bottleLabel || `#${f.biopsy.sequenceNumber || i + 1}`}] ({f.biopsy.sampleCount || 1}점)</span>
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="text-xs text-slate-800 leading-relaxed pt-0.5">
                        {f.description}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Pathology Specimen & Bottle Log (Rendered when biopsy is performed) */}
              {data.findings.some(f => f.biopsy?.performed) && (
                <div className="mb-8 pb-6 border-b border-slate-100">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-[11px] font-black text-indigo-600 uppercase tracking-wider flex items-center gap-1.5">
                      <Scissors className="w-3.5 h-3.5 text-purple-600" />
                      <span>Pathology Specimen & Bottle Log (병리 조직생검 검체 병 번호 일람)</span>
                    </h3>
                    <span 
                      style={{ backgroundColor: '#faf5ff', borderColor: '#e9d5ff', color: '#7e22ce' }}
                      className="text-[10px] font-bold px-2.5 py-0.5 rounded-md border"
                    >
                      총 {data.findings.filter(f => f.biopsy?.performed).length}개 검체 병 (Bottles)
                    </span>
                  </div>
                  <div 
                    style={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', boxShadow: 'none' }}
                    className="overflow-hidden border rounded-xl"
                  >
                    <table className="min-w-full divide-y divide-slate-200 text-xs">
                      <thead style={{ backgroundColor: '#f1f5f9' }} className="text-slate-700 font-bold">
                        <tr>
                          <th className="px-3.5 py-2.5 text-left font-bold">병 번호 (Bottle Label)</th>
                          <th className="px-3.5 py-2.5 text-left font-bold">채취 부위 (Site / Location)</th>
                          <th className="px-3.5 py-2.5 text-left font-bold">소견 분류 (Finding)</th>
                          <th className="px-3.5 py-2.5 text-left font-bold">시술/채취 방법 (Intervention)</th>
                          <th className="px-3.5 py-2.5 text-center font-bold">검체 점수 (Qty)</th>
                          <th className="px-3.5 py-2.5 text-left font-bold">세부 채취 위치 (Target Subsite)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-slate-800">
                        {data.findings
                          .filter(f => f.biopsy?.performed)
                          .map((f, idx) => (
                            <tr key={idx} className="hover:bg-slate-50/50">
                              <td 
                                style={{ backgroundColor: '#faf5ff', color: '#7e22ce' }}
                                className="px-3.5 py-2.5 font-mono font-bold"
                              >
                                {f.biopsy?.bottleLabel || `Bottle #${f.biopsy?.sequenceNumber || idx + 1}`}
                              </td>
                              <td className="px-3.5 py-2.5 font-bold text-slate-900">{f.location}</td>
                              <td className="px-3.5 py-2.5 font-semibold text-slate-700">{f.findingType}</td>
                              <td className="px-3.5 py-2.5 text-slate-600">{f.biopsy?.interventionType}</td>
                              <td className="px-3.5 py-2.5 text-center font-bold text-purple-900">
                                {f.biopsy?.sampleCount || 1} 점
                              </td>
                              <td className="px-3.5 py-2.5 text-slate-600">{f.biopsy?.targetSite || '-'}</td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Endoscopic Diagnosis */}
              <div 
                style={{ breakInside: 'avoid', pageBreakInside: 'avoid' }}
                className="mb-6 pb-6 border-b border-slate-100 avoid-break"
              >
                <div className="flex items-center gap-1.5 mb-2">
                  <span className="w-1.5 h-3.5 bg-indigo-600 rounded-full inline-block"></span>
                  <h3 className="text-[11px] font-black text-indigo-700 uppercase tracking-wider">
                    최종 내시경 진단 (Endoscopic Diagnosis)
                  </h3>
                </div>
                <div 
                  style={{ backgroundColor: '#f8fafc', borderColor: '#e2e8f0', boxShadow: 'none' }}
                  className="p-4 rounded-xl border min-h-[70px]"
                >
                  <p 
                    style={{ color: '#0f172a' }}
                    className="text-xs font-bold whitespace-pre-wrap leading-relaxed"
                  >
                    {data.diagnosis || 'Pending definitive endoscopic diagnosis.'}
                  </p>
                </div>
              </div>

              {/* Clinical Recommendations */}
              <div 
                style={{ breakInside: 'avoid', pageBreakInside: 'avoid' }}
                className="mb-8 pb-6 border-b border-slate-100 avoid-break"
              >
                <div className="flex items-center gap-1.5 mb-2">
                  <span className="w-1.5 h-3.5 bg-indigo-600 rounded-full inline-block"></span>
                  <h3 className="text-[11px] font-black text-indigo-700 uppercase tracking-wider">
                    임상 권고 및 조치사항 (Clinical Recommendations)
                  </h3>
                </div>
                <div 
                  style={{ backgroundColor: '#f8fafc', borderColor: '#e2e8f0', boxShadow: 'none' }}
                  className="p-4 rounded-xl border min-h-[70px]"
                >
                  <p 
                    style={{ color: '#334155' }}
                    className="text-xs whitespace-pre-wrap leading-relaxed font-medium"
                  >
                    {data.recommendation || 'No specific post-procedure instructions recorded.'}
                  </p>
                </div>
              </div>

              {/* Medical Record Authentication & Physician Signature Footer */}
              <div 
                style={{ breakInside: 'avoid', pageBreakInside: 'avoid' }}
                className="pt-8 border-t border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 avoid-break"
              >
                <div className="text-[10px] text-slate-400 font-medium tracking-wider">
                  <div>Generated by EndoReport MST 3.0 System • {data.patient.examDate || new Date().toISOString().split('T')[0]}</div>
                  <div className="text-slate-500 mt-0.5 font-mono text-[9.5px]">
                    Document Verification: AUTH-{data.patient.patientId || 'REC'}-{data.patient.examDate ? data.patient.examDate.replace(/-/g, '') : 'VERIFIED'}
                  </div>
                  {data.patient.signedAt && (
                    <div className="text-slate-400 mt-0.5 font-normal text-[9.5px]">
                      전자 서명/날인 일시: {data.patient.signedAt} ({data.patient.signerRole === 'patient' ? '수검자 본인 확인' : '시행의사 정식 서명'})
                    </div>
                  )}
                </div>

                <div className="text-right ml-auto">
                  <div className="inline-flex items-center gap-3 border border-slate-200 rounded-xl px-4 py-2 bg-slate-50/50">
                    <div className="text-right">
                      <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">
                        {data.patient.signerRole === 'patient' ? '수검자 / 보호자' : '검사 시행의 (Authorized Endoscopist)'}
                      </p>
                      <p className="text-xs font-bold text-slate-900 mt-0.5">
                        {data.patient.signerRole === 'patient'
                          ? (data.patient.name ? `${data.patient.name} (수검자)` : '수검자 본인')
                          : (data.procedure.doctor ? `${data.procedure.doctor} 전문의` : '검사 시행의')}
                      </p>
                    </div>

                    {data.patient.signature ? (
                      <div className="min-w-[120px] max-w-[150px] h-12 flex items-center justify-center bg-white rounded-lg border border-slate-200/80 p-1 shadow-2xs">
                        <img 
                          src={data.patient.signature} 
                          alt="Digital Signature" 
                          className="max-h-10 max-w-[140px] object-contain" 
                        />
                      </div>
                    ) : (
                      <div className="w-11 h-11 rounded-full border-2 border-dashed border-indigo-400 bg-white flex flex-col items-center justify-center text-center shadow-2xs">
                        <span className="text-[9px] font-black text-indigo-700 leading-none">인</span>
                        <span className="text-[7.5px] font-bold text-slate-400 tracking-tighter scale-90">SEAL</span>
                      </div>
                    )}
                  </div>
                  <p className="text-[9px] text-slate-400 mt-1">
                    {data.patient.signature 
                      ? '대한소화기내시경학회 공인 전자인증 완료 (Verified Digital Signature)' 
                      : '대한소화기내시경학회 (KSGE) 표준 지침 준수 의무기록'}
                  </p>
                </div>
              </div>
            </div>
      </main>

      {/* Floating Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-6 right-6 z-50 bg-slate-900/95 text-white px-4 py-3 rounded-2xl shadow-2xl text-xs font-semibold flex items-center gap-2.5 border border-slate-700/80 backdrop-blur-md"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Saved Drafts Modal */}
      <AnimatePresence>
        {isDraftModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              className="bg-white rounded-3xl shadow-2xl border border-slate-200/90 w-full max-w-2xl overflow-hidden flex flex-col max-h-[85vh]"
            >
              {/* Modal Header */}
              <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
                <div className="flex items-center gap-3">
                  <div className="bg-amber-500 text-white p-2.5 rounded-xl shadow-xs">
                    <FolderOpen className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-slate-900">임시 저장 결과지 보관함</h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      브라우저 로컬 스토리지(localStorage)에 보관된 임시 저장 목록 ({savedDrafts.length}건)
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {savedDrafts.length > 0 && (
                    <>
                      <button
                        onClick={handleDownloadAllDraftsCSV}
                        className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200/80 px-2.5 py-1.5 rounded-lg transition-colors flex items-center gap-1.5"
                        title="보관함의 모든 환자 결과지를 엑셀/차트용 일괄 CSV 파일로 다운로드합니다"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>전체 CSV</span>
                      </button>
                      <button
                        onClick={handleClearAllDrafts}
                        className="text-xs font-semibold text-rose-600 hover:text-rose-700 hover:bg-rose-50 px-2.5 py-1.5 rounded-lg transition-colors"
                      >
                        전체 비우기
                      </button>
                    </>
                  )}
                  <button
                    onClick={() => setIsDraftModalOpen(false)}
                    className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 rounded-xl transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Modal Body / Drafts List */}
              <div className="p-6 overflow-y-auto space-y-3.5 flex-1">
                {savedDrafts.length === 0 ? (
                  <div className="py-14 text-center">
                    <div className="w-14 h-14 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto text-slate-400 mb-3.5">
                      <FolderOpen className="w-7 h-7" />
                    </div>
                    <p className="text-sm font-bold text-slate-700">저장된 임시 결과지가 없습니다</p>
                    <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto leading-relaxed">
                      상단 헤더의 <strong className="text-slate-600 font-semibold">'임시 저장'</strong> 버튼을 클릭하면 작성 중인 결과지 데이터가 여기에 안전하게 보관됩니다.
                    </p>
                  </div>
                ) : (
                  savedDrafts.map((draft, idx) => (
                    <div
                      key={draft.id}
                      className="p-4 rounded-2xl border border-slate-200/90 hover:border-indigo-300 hover:bg-indigo-50/20 bg-white transition-all shadow-2xs group flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="space-y-1.5 flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-sm text-slate-900">
                            {draft.patientName}
                          </span>
                          {draft.id.includes('autosave') && (
                            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200">
                              자동저장
                            </span>
                          )}
                          {(draft.hasAiContent || draft.data.isAiAssisted || draft.data.aiGeneratedDiagnosis) && (
                            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-purple-50 text-purple-700 border border-purple-200 inline-flex items-center gap-1">
                              <Sparkles className="w-2.5 h-2.5 text-purple-600" />
                              AI 진단/권고 포함
                            </span>
                          )}
                          <span className="text-xs font-mono text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                            {draft.patientId}
                          </span>
                          <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200/80">
                            {draft.procedureType}
                          </span>
                          <span className="text-[11px] font-medium text-slate-500 bg-slate-100/80 px-2 py-0.5 rounded-md">
                            부위 {draft.findingsCount}개
                          </span>
                          {draft.data.patient?.age && (
                            <span className="text-[11px] font-medium text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md">
                              {draft.data.patient.age}세 ({draft.data.patient.gender === 'Male' ? '남' : draft.data.patient.gender === 'Female' ? '여' : '기타'})
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-3 text-xs text-slate-500 flex-wrap">
                          <span className="flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-slate-400" />
                            저장: {new Date(draft.savedAt).toLocaleString('ko-KR')}
                          </span>
                          <span>•</span>
                          <span>검사일: {draft.examDate}</span>
                        </div>

                        {draft.data.diagnosis && (
                          <p className="text-xs text-slate-700 line-clamp-1 bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-100 mt-1">
                            <span className="font-semibold text-slate-500">진단:</span> {draft.data.diagnosis}
                          </p>
                        )}
                        {draft.data.recommendation && (
                          <p className="text-xs text-slate-500 line-clamp-1 italic bg-slate-50/70 px-2.5 py-1 rounded-lg border border-slate-100/80 mt-0.5">
                            <span className="font-semibold text-slate-400 not-italic">권고:</span> {draft.data.recommendation}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                        <button
                          onClick={() => {
                            exportReportToCSV(draft.data);
                            showToast(`[${draft.patientName}] 결과지 CSV 파일이 다운로드되었습니다.`);
                          }}
                          className="p-2 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-xl transition-colors"
                          title="이 결과지 CSV 다운로드"
                        >
                          <FileSpreadsheet className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleLoadDraft(draft)}
                          className="bg-indigo-600 hover:bg-indigo-700 text-white px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 active:scale-97"
                        >
                          <Check className="w-3.5 h-3.5" />
                          불러오기
                        </button>
                        <button
                          onClick={(e) => handleDeleteDraft(draft.id, e)}
                          className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
                          title="이 임시 저장본 삭제"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Modal Footer */}
              <div className="px-6 py-4 border-t border-slate-100 bg-slate-50/70 flex items-center justify-between">
                <p className="text-[11px] text-slate-400">
                  * CSV 파일은 UTF-8 BOM 인코딩을 적용하여 엑셀 및 EMR 프로그램에서 한글 깨짐 없이 열립니다.
                </p>
                <button
                  onClick={() => setIsDraftModalOpen(false)}
                  className="bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 px-4 py-1.5 rounded-xl text-xs font-bold transition-colors shadow-2xs"
                >
                  닫기
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* QR Code Modal for Mobile Transfer */}
      <AnimatePresence>
        {isQrModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              className="bg-white rounded-3xl shadow-2xl border border-slate-200/90 w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]"
            >
              {/* Modal Header */}
              <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/80">
                <div className="flex items-center gap-3">
                  <div className="bg-violet-600 text-white p-2.5 rounded-xl shadow-xs">
                    <QrCode className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-slate-900">결과지 모바일 전송 QR 코드</h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      스마트폰 카메라 또는 차트 리더기로 스캔하여 환자 결과 메타데이터를 전송합니다
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setIsQrModalOpen(false)}
                  className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 rounded-xl transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-6 overflow-y-auto space-y-4 flex-1">
                {/* Format switcher tabs */}
                <div className="flex items-center bg-slate-100 p-1 rounded-xl text-xs font-semibold">
                  <button
                    onClick={() => setQrMode('summary')}
                    className={`flex-1 py-1.5 rounded-lg transition-all ${qrMode === 'summary' ? 'bg-white shadow-xs text-violet-700 font-bold' : 'text-slate-500 hover:text-slate-800'}`}
                  >
                    스마트폰 텍스트 요약 (Summary)
                  </button>
                  <button
                    onClick={() => setQrMode('json')}
                    className={`flex-1 py-1.5 rounded-lg transition-all ${qrMode === 'json' ? 'bg-white shadow-xs text-violet-700 font-bold' : 'text-slate-500 hover:text-slate-800'}`}
                  >
                    차트 시스템용 JSON (Data Transfer)
                  </button>
                </div>

                {/* QR Code Card */}
                <div className="flex flex-col items-center justify-center p-5 bg-slate-50/70 border border-slate-200/80 rounded-2xl">
                  {qrCodeDataUrl ? (
                    <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200/80 flex flex-col items-center">
                      <img
                        src={qrCodeDataUrl}
                        alt="Patient Report QR Code"
                        className="w-52 h-52 object-contain"
                      />
                      <div className="mt-3 text-center">
                        <p className="font-bold text-sm text-slate-800">
                          {data.patient.name || '무명 환자'} <span className="font-mono text-slate-400">({data.patient.patientId || 'ID 미입력'})</span>
                        </p>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          {data.procedure.type} • {data.patient.examDate} {data.patient.age ? `• ${data.patient.age}세` : ''}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="w-52 h-52 flex items-center justify-center text-slate-400 text-xs">
                      QR 코드 생성 중...
                    </div>
                  )}

                  <div className="mt-4 flex items-center gap-2">
                    <button
                      onClick={handleDownloadQrImage}
                      className="flex items-center gap-1.5 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 px-3 py-1.5 rounded-xl text-xs font-semibold shadow-2xs transition-colors active:scale-98"
                    >
                      <Download className="w-3.5 h-3.5 text-slate-600" />
                      QR 이미지(PNG) 저장
                    </button>
                    <button
                      onClick={handleCopyQrText}
                      className="flex items-center gap-1.5 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 px-3 py-1.5 rounded-xl text-xs font-semibold shadow-2xs transition-colors active:scale-98"
                    >
                      {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-slate-600" />}
                      {isCopied ? '복사 완료!' : '내용 텍스트 복사'}
                    </button>
                  </div>
                </div>

                {/* Print toggle checkbox */}
                <label className="flex items-center gap-2.5 p-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 cursor-pointer transition-colors text-xs font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={includeQrOnReport}
                    onChange={(e) => setIncludeQrOnReport(e.target.checked)}
                    className="w-4 h-4 rounded text-violet-600 focus:ring-violet-500 border-slate-300"
                  />
                  <span>결과지 인쇄본 상단에 스캔용 QR 코드 포함 (Print QR Code on Report)</span>
                </label>

                {/* Encoded preview */}
                <div className="space-y-1.5">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    QR 코드 인코딩 내용 ({qrMode === 'summary' ? '요약 텍스트' : 'JSON 데이터'})
                  </span>
                  <pre className="text-[11px] font-mono text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-200/90 whitespace-pre-wrap max-h-24 overflow-y-auto leading-relaxed">
                    {generateReportQRText(data, qrMode)}
                  </pre>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="px-6 py-4 border-t border-slate-100 bg-slate-50/70 flex items-center justify-between">
                <span className="text-[11px] text-slate-400 flex items-center gap-1">
                  <Smartphone className="w-3.5 h-3.5 text-slate-400" />
                  스마트폰 기본 카메라로 비추면 바로 읽을 수 있습니다.
                </span>
                <button
                  onClick={() => setIsQrModalOpen(false)}
                  className="bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 px-4 py-1.5 rounded-xl text-xs font-bold transition-colors shadow-2xs"
                >
                  닫기
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* PDF Export Modal */}
      <PdfExportModal
        isOpen={isPdfModalOpen}
        onClose={() => setIsPdfModalOpen(false)}
        patientName={data.patient.name}
        patientId={data.patient.patientId}
        examDate={data.patient.examDate}
        procedureType={data.procedure.type}
        findingCount={data.findings.length}
        biopsyCount={data.findings.filter(f => f.biopsy?.performed).length}
        includeQr={includeQrOnReport}
        onToggleIncludeQr={(include) => setIncludeQrOnReport(include)}
        onDownloadPdf={handleDownloadPdfDirect}
        onPrintSystem={handlePrint}
        isGeneratingPdf={isGeneratingPdf}
      />

      {/* Pre-register Scheduled Patient Worklist Modal */}
      <PreRegisterPatientModal
        isOpen={isPreRegisterModalOpen}
        onClose={() => {
          setIsPreRegisterModalOpen(false);
          setEditingWorklistPatient(null);
        }}
        onSavePatient={handleSaveWorklistPatient}
        onSaveBulkPatients={handleSaveBulkWorklistPatients}
        editPatient={editingWorklistPatient}
        defaultDoctor={data.procedure.doctor}
      />

      {/* Final Result Comprehensive Review & Export Modal */}
      <FinalResultModal
        isOpen={isFinalResultModalOpen}
        onClose={() => setIsFinalResultModalOpen(false)}
        data={data}
        onJumpToSection={handleJumpToSection}
        onGoToPreview={() => setActiveTab('preview')}
        onPrint={handlePrint}
        onDownloadPdf={handleDownloadPdfDirect}
        onSaveToRegistry={handleSaveReportToRegistry}
      />

      {/* Finding Prototype Defaults Manager Modal */}
      <PrototypePresetModal
        isOpen={isPrototypeModalOpen}
        onClose={() => setIsPrototypeModalOpen(false)}
        procedureType={data.procedure.type}
        onApplyPrototypeToReport={handleApplyPrototypeToReport}
        showToast={showToast}
      />

      {/* Print Styles */}
      <style dangerouslySetInnerHTML={{ __html: `
        @page {
          size: A4 portrait;
          margin: 10mm 12mm;
        }
        @media print {
          html, body { 
            background: #ffffff !important; 
            background-color: #ffffff !important;
            -webkit-print-color-adjust: exact !important; 
            print-color-adjust: exact !important; 
            color-scheme: light !important;
            margin: 0 !important;
            padding: 0 !important;
          }
          header, button, .no-print, nav, #editor-container, #dashboard-container { 
            display: none !important; 
          }
          main { 
            padding: 0 !important; 
            margin: 0 !important; 
            max-width: none !important; 
            width: 100% !important;
          }
          #report-print-area { 
            box-shadow: none !important; 
            padding: 0 !important; 
            margin: 0 !important; 
            width: 100% !important;
            border: none !important;
            display: block !important;
            background: #ffffff !important;
            background-color: #ffffff !important;
            color: #0f172a !important;
          }
          #report-print-area, #report-print-area * {
            color-scheme: light !important;
            box-shadow: none !important;
            -webkit-box-shadow: none !important;
            text-shadow: none !important;
            filter: none !important;
          }
          #report-print-area [class*="bg-slate-50"],
          #report-print-area .bg-slate-50 {
            background: #f8fafc !important;
            background-color: #f8fafc !important;
          }
          #report-print-area [class*="bg-white"],
          #report-print-area .bg-white {
            background: #ffffff !important;
            background-color: #ffffff !important;
          }
          #report-print-area [class*="bg-purple-50"],
          #report-print-area .bg-purple-50 {
            background: #faf5ff !important;
            background-color: #faf5ff !important;
          }
          #report-print-area [class*="bg-indigo-50"],
          #report-print-area .bg-indigo-50 {
            background: #eef2ff !important;
            background-color: #eef2ff !important;
          }
          #report-print-area [class*="bg-emerald-50"],
          #report-print-area .bg-emerald-50 {
            background: #ecfdf5 !important;
            background-color: #ecfdf5 !important;
          }
          #report-print-area [class*="border-slate-100"] {
            border-color: #f1f5f9 !important;
          }
          #report-print-area [class*="border-slate-200"] {
            border-color: #e2e8f0 !important;
          }
          #report-print-area [class*="border-slate-900"] {
            border-color: #0f172a !important;
          }
          #report-print-area [class*="text-slate-900"] {
            color: #0f172a !important;
          }
          #report-print-area [class*="text-slate-800"] {
            color: #1e293b !important;
          }
          #report-print-area [class*="text-slate-700"] {
            color: #334155 !important;
          }
          #report-print-area [class*="text-slate-600"] {
            color: #475569 !important;
          }
          #report-print-area [class*="text-slate-500"] {
            color: #64748b !important;
          }
          #report-print-area [class*="text-slate-400"] {
            color: #94a3b8 !important;
          }
          #report-print-area [class*="text-indigo-600"] {
            color: #4f46e5 !important;
          }
          .avoid-break {
            break-inside: avoid !important;
            page-break-inside: avoid !important;
          }
          tr {
            break-inside: avoid !important;
            page-break-inside: avoid !important;
          }
        }
      `}} />
    </div>
  );
}
