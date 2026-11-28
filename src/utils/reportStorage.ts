import { ReportData, StoredReport } from '../types/report';

export const SAVED_REPORTS_STORAGE_KEY = 'endoreport_stored_reports_v2';

export const generateNewPatientChartNumber = (): string => {
  const d = new Date();
  const yy = d.getFullYear().toString().slice(-2);
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `P-${yy}${mm}${dd}-${rand}`;
};

export const getStoredReportsList = (): StoredReport[] => {
  try {
    const raw = localStorage.getItem(SAVED_REPORTS_STORAGE_KEY);
    if (!raw) {
      return getInitialSampleReports();
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return getInitialSampleReports();
    }
    return parsed;
  } catch (e) {
    console.error('Failed to parse saved reports from localStorage:', e);
    return getInitialSampleReports();
  }
};

export const saveReportToRegistry = (data: ReportData, existingId?: string): { report: StoredReport; allReports: StoredReport[] } => {
  const reports = getStoredReportsList();
  const now = new Date().toISOString();

  // Extract findings summary and biopsy details
  const abnormalFindings = data.findings.filter(f => f.findingType !== 'Normal');
  const findingsSummary = abnormalFindings.length > 0
    ? abnormalFindings.map(f => `${f.location}: ${f.findingType}`).join('; ')
    : '특이 소견 없음 (Normal mucosa throughout)';

  const biopsySites = data.findings.filter(f => f.biopsy?.performed);
  const biopsyCount = biopsySites.reduce((acc, f) => acc + (f.biopsy?.sampleCount || 1), 0);
  const biopsyBottles = biopsySites.map((f, i) => f.biopsy?.bottleLabel || `Bottle #${f.biopsy?.sequenceNumber || i + 1}`);

  const patientName = data.patient.name.trim() || '이름 미기재';
  const patientId = data.patient.patientId.trim() || generateNewPatientChartNumber();

  let targetId = existingId;
  const existingIndex = targetId ? reports.findIndex(r => r.id === targetId) : -1;

  const newStoredReport: StoredReport = {
    id: existingIndex >= 0 ? reports[existingIndex].id : (targetId || `rep-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`),
    savedAt: existingIndex >= 0 ? (reports[existingIndex].savedAt || reports[existingIndex].createdAt || now) : now,
    createdAt: existingIndex >= 0 ? reports[existingIndex].createdAt : now,
    updatedAt: now,
    patientName,
    patientId,
    dateOfBirth: data.patient.dateOfBirth,
    age: data.patient.age,
    gender: data.patient.gender,
    examDate: data.patient.examDate || now.split('T')[0],
    procedureType: data.procedure.type,
    sedation: data.procedure.sedation,
    doctor: data.procedure.doctor,
    indication: data.procedure.indication,
    diagnosis: data.diagnosis || '임상 최종 진단명 대기중',
    recommendation: data.recommendation || '통상 권고 수칙 준수',
    clinicalSummary: data.clinicalSummary || '',
    findingsCount: data.findings.length,
    biopsyCount,
    biopsyBottles,
    findingsSummary,
    isAiAssisted: Boolean(data.isAiAssisted),
    data: JSON.parse(JSON.stringify(data)),
  };

  let updatedList: StoredReport[];
  if (existingIndex >= 0) {
    updatedList = [...reports];
    updatedList[existingIndex] = newStoredReport;
  } else {
    // Add to top of list
    updatedList = [newStoredReport, ...reports.filter(r => r.id !== newStoredReport.id)];
  }

  try {
    localStorage.setItem(SAVED_REPORTS_STORAGE_KEY, JSON.stringify(updatedList));
  } catch (e) {
    console.error('Failed to save report to localStorage:', e);
  }

  return { report: newStoredReport, allReports: updatedList };
};

export const deleteReportFromRegistry = (id: string): StoredReport[] => {
  const current = getStoredReportsList();
  const filtered = current.filter(r => r.id !== id);
  try {
    localStorage.setItem(SAVED_REPORTS_STORAGE_KEY, JSON.stringify(filtered));
  } catch (e) {
    console.error('Failed to update localStorage after deletion:', e);
  }
  return filtered;
};

export const deleteMultipleReportsFromRegistry = (ids: string[]): StoredReport[] => {
  const set = new Set(ids);
  const current = getStoredReportsList();
  const filtered = current.filter(r => !set.has(r.id));
  try {
    localStorage.setItem(SAVED_REPORTS_STORAGE_KEY, JSON.stringify(filtered));
  } catch (e) {
    console.error('Failed to update localStorage after batch deletion:', e);
  }
  return filtered;
};

export const clearAllReportsFromRegistry = (): StoredReport[] => {
  try {
    localStorage.setItem(SAVED_REPORTS_STORAGE_KEY, JSON.stringify([]));
  } catch (e) {
    console.error('Failed to clear reports from localStorage:', e);
  }
  return [];
};

export const exportReportsListToCSV = (reports: StoredReport[]): void => {
  const escapeCell = (val: string | number | undefined | null) => {
    if (val === null || val === undefined) return '""';
    const s = String(val).replace(/"/g, '""');
    return `"${s}"`;
  };

  const rows: string[][] = [];
  rows.push(['[저장된 환자 내시경 검사 결과 목록 (Endoscopy Patient Reports Registry)]']);
  rows.push([
    '고유ID(Report ID)',
    '환자등록번호(Chart No.)',
    '환자성명(Patient Name)',
    '성별(Gender)',
    '나이(Age)',
    '생년월일(DOB)',
    '검사일자(Exam Date)',
    '검사종류(Procedure Type)',
    '진정방법(Sedation)',
    '시행의사(Endoscopist)',
    '임상적응증(Indication)',
    '발견소견수(Findings Count)',
    '주요소견요약(Findings Summary)',
    '조직생검수(Biopsy Qty)',
    '검체병라벨(Biopsy Bottles)',
    '최종진단명(Endoscopic Diagnosis)',
    '임상권고사항(Recommendations)',
    'Clinical Summary(종합소견요약)',
    '저장일시(Saved At)'
  ]);

  reports.forEach(r => {
    rows.push([
      r.id,
      r.patientId,
      r.patientName,
      r.gender,
      r.age ? `${r.age}세` : '',
      r.dateOfBirth || '',
      r.examDate,
      r.procedureType,
      r.sedation,
      r.doctor,
      r.indication,
      String(r.findingsCount),
      r.findingsSummary,
      String(r.biopsyCount),
      r.biopsyBottles.join(', '),
      r.diagnosis,
      r.recommendation,
      r.clinicalSummary,
      r.updatedAt || r.savedAt,
    ]);
  });

  const csvContent = '\uFEFF' + rows.map(row => row.map(escapeCell).join(',')).join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  const dateStr = new Date().toISOString().split('T')[0];
  link.setAttribute('download', `EndoReport_Saved_Registry_${dateStr}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

// Initial realistic demo reports for first-time use
function getInitialSampleReports(): StoredReport[] {
  const now = new Date();
  const d1 = new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  const d2 = new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  const d3 = new Date(now.getTime() - 8 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

  return [
    {
      id: 'rep-demo-001',
      savedAt: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      createdAt: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      patientName: '김민수',
      patientId: 'P-2610-1042',
      dateOfBirth: '1978-04-15',
      age: '48',
      gender: 'Male',
      examDate: d1,
      procedureType: 'EGD',
      sedation: 'Propofol',
      doctor: '전호 전문의',
      indication: '상복부 쓰림 및 소화불량 3주 지속',
      diagnosis: '1. Reflux Esophagitis (LA-Grade A)\n2. Chronic superficial gastritis with antral erosion',
      recommendation: '1. Proton pump inhibitor (PPI) 4주 투약 치료\n2. 위점막 조직생검 병리 검사 확인 후 외래 추적관찰\n3. 1년 후 위내시경 추적 검사 권고',
      clinicalSummary: 'An endoscopic evaluation of the upper gastrointestinal tract was performed under conscious sedation. Notable endoscopic findings were identified: Esophagus - Lower third: LA Grade A mucosal break; Stomach - Antrum: Superficial erosive gastritis. Endoscopic tissue sampling was performed at Stomach - Antrum (2 pieces) assigned to bottle [Bottle #1 (Antrum)].',
      findingsCount: 4,
      biopsyCount: 2,
      biopsyBottles: ['Bottle #1 (Antrum)'],
      findingsSummary: 'Esophagus: Reflux Esophagitis (LA-A); Stomach Antrum: Superficial Gastritis',
      isAiAssisted: true,
      data: {
        patient: {
          name: '김민수',
          dateOfBirth: '1978-04-15',
          age: '48',
          gender: 'Male',
          patientId: 'P-2610-1042',
          examDate: d1,
        },
        procedure: {
          type: 'EGD',
          sedation: 'Propofol',
          doctor: '전호 전문의',
          indication: '상복부 쓰림 및 소화불량 3주 지속',
        },
        clinicalSummary: 'An endoscopic evaluation of the upper gastrointestinal tract was performed under conscious sedation. Notable endoscopic findings were identified: Esophagus - Lower third: LA Grade A mucosal break; Stomach - Antrum: Superficial erosive gastritis. Endoscopic tissue sampling was performed at Stomach - Antrum (2 pieces) assigned to bottle [Bottle #1 (Antrum)].',
        findings: [
          {
            id: 'demo-f1',
            location: 'Esophagus - Lower third',
            findingType: 'Reflux Esophagitis',
            description: 'LA Grade A mucosal break (<5mm) extending above gastroesophageal junction without confluent mucosal erosion.',
            attributes: { stageGrade: 'LA Grade A', distribution: 'Lower third' },
            biopsy: { performed: false, interventionType: '', targetSite: '', sampleCount: 0 }
          },
          {
            id: 'demo-f2',
            location: 'Stomach - Antrum',
            findingType: 'Gastritis / Mucosal Change',
            description: 'Multiple erythematous mucosal streaks and superficial erosions over greater curvature of antrum.',
            attributes: { morphology: 'Superficial gastritis' },
            biopsy: {
              performed: true,
              interventionType: 'Endoscopic forceps biopsy',
              targetSite: 'Greater curvature erosion',
              sampleCount: 2,
              bottleLabel: 'Bottle #1 (Antrum)',
              sequenceNumber: 1
            }
          },
          {
            id: 'demo-f3',
            location: 'Stomach - Body',
            findingType: 'Normal',
            description: 'Smooth mucosal folds and regular vascular pattern along the body.',
            attributes: {},
            biopsy: { performed: false, interventionType: '', targetSite: '', sampleCount: 0 }
          },
          {
            id: 'demo-f4',
            location: 'Duodenum - 2nd portion',
            findingType: 'Normal',
            description: 'Intact villous architecture, clean mucosal relief, and clear ampulla of Vater.',
            attributes: {},
            biopsy: { performed: false, interventionType: '', targetSite: '', sampleCount: 0 }
          }
        ],
        diagnosis: '1. Reflux Esophagitis (LA-Grade A)\n2. Chronic superficial gastritis with antral erosion',
        recommendation: '1. Proton pump inhibitor (PPI) 4주 투약 치료\n2. 위점막 조직생검 병리 검사 확인 후 외래 추적관찰\n3. 1년 후 위내시경 추적 검사 권고',
        isAiAssisted: true,
      }
    },
    {
      id: 'rep-demo-002',
      savedAt: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000).toISOString(),
      createdAt: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000).toISOString(),
      patientName: '이영희',
      patientId: 'P-2610-0988',
      dateOfBirth: '1965-11-20',
      age: '60',
      gender: 'Female',
      examDate: d2,
      procedureType: 'Colonoscopy',
      sedation: 'Propofol',
      doctor: '전호 전문의',
      indication: '정기 종합검진 및 배변습관 변화',
      diagnosis: '1. Tubular adenoma, low-grade dysplasia (Sigmoid colon, 8mm, completely resected)\n2. Internal hemorrhoids (Grade I)',
      recommendation: '1. 용종 절제술 후 지연 출혈 및 복통 주의 안내\n2. 병리 조직검사 결과 1주일 후 외래 확인\n3. 3년 후 대장내시경 추적 검사 시행',
      clinicalSummary: 'Total colonoscopy was successfully performed up to cecum. In the sigmoid colon, an 8mm semi-pedunculated polyp (Paris 0-Ip) was detected and successfully resected with cold snare polypectomy without immediate bleeding. Biopsy specimen was labeled as Bottle #1.',
      findingsCount: 5,
      biopsyCount: 1,
      biopsyBottles: ['Bottle #1 (Sigmoid Polyp)'],
      findingsSummary: 'Sigmoid Colon: Colon Polyp / Adenoma (8mm, Paris 0-Ip, Snare Resected)',
      isAiAssisted: true,
      data: {
        patient: {
          name: '이영희',
          dateOfBirth: '1965-11-20',
          age: '60',
          gender: 'Female',
          patientId: 'P-2610-0988',
          examDate: d2,
        },
        procedure: {
          type: 'Colonoscopy',
          sedation: 'Propofol',
          doctor: '전호 전문의',
          indication: '정기 종합검진 및 배변습관 변화',
        },
        clinicalSummary: 'Total colonoscopy was successfully performed up to cecum. In the sigmoid colon, an 8mm semi-pedunculated polyp (Paris 0-Ip) was detected and successfully resected with cold snare polypectomy without immediate bleeding. Biopsy specimen was labeled as Bottle #1.',
        findings: [
          {
            id: 'demo-col1',
            location: 'Cecum & Terminal Ileum',
            findingType: 'Normal',
            description: 'Clear appendiceal orifice and intact ileocecal valve.',
            attributes: {},
            biopsy: { performed: false, interventionType: '', targetSite: '', sampleCount: 0 }
          },
          {
            id: 'demo-col2',
            location: 'Sigmoid Colon',
            findingType: 'Colon Polyp / Adenoma',
            description: 'Single 8mm semi-pedunculated polyp with regular pit pattern. Complete resection performed using cold snare polypectomy without immediate complication.',
            attributes: { size: '8 mm', morphology: 'Paris 0-Ip' },
            biopsy: {
              performed: true,
              interventionType: 'Cold snare polypectomy',
              targetSite: 'Polyp stalk and base',
              sampleCount: 1,
              bottleLabel: 'Bottle #1 (Sigmoid Polyp)',
              sequenceNumber: 1
            }
          },
          {
            id: 'demo-col3',
            location: 'Rectum',
            findingType: 'Normal',
            description: 'Mild congested vascular pattern on retroversion consistent with internal hemorrhoid grade I.',
            attributes: {},
            biopsy: { performed: false, interventionType: '', targetSite: '', sampleCount: 0 }
          }
        ],
        diagnosis: '1. Tubular adenoma, low-grade dysplasia (Sigmoid colon, 8mm, completely resected)\n2. Internal hemorrhoids (Grade I)',
        recommendation: '1. 용종 절제술 후 지연 출혈 및 복통 주의 안내\n2. 병리 조직검사 결과 1주일 후 외래 확인\n3. 3년 후 대장내시경 추적 검사 시행',
        isAiAssisted: true,
      }
    },
    {
      id: 'rep-demo-003',
      savedAt: new Date(now.getTime() - 8 * 24 * 60 * 60 * 1000).toISOString(),
      createdAt: new Date(now.getTime() - 8 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date(now.getTime() - 8 * 24 * 60 * 60 * 1000).toISOString(),
      patientName: '박준형',
      patientId: 'P-2610-0854',
      dateOfBirth: '1985-08-30',
      age: '41',
      gender: 'Male',
      examDate: d3,
      procedureType: 'EGD',
      sedation: 'Midazolam',
      doctor: '전호 전문의',
      indication: '직장 건강검진 (위암 정기 스크리닝)',
      diagnosis: '1. Chronic superficial gastritis (CSG)\n2. Negative for H. pylori or active ulceration',
      recommendation: '1. 위내시경 검사상 특이 암 또는 궤양 병변 없음\n2. 자극적인 식습관 지양 및 규칙적인 식사 권장\n3. 국가 암검진 주기(2년)에 맞추어 정기 재검',
      clinicalSummary: 'Endoscopic examination of upper GI tract revealed intact mucosa throughout with mild superficial antral erythema. No evidence of erosion or active ulceration.',
      findingsCount: 3,
      biopsyCount: 0,
      biopsyBottles: [],
      findingsSummary: '특이 소견 없음 (Normal mucosa throughout)',
      isAiAssisted: false,
      data: {
        patient: {
          name: '박준형',
          dateOfBirth: '1985-08-30',
          age: '41',
          gender: 'Male',
          patientId: 'P-2610-0854',
          examDate: d3,
        },
        procedure: {
          type: 'EGD',
          sedation: 'Midazolam',
          doctor: '전호 전문의',
          indication: '직장 건강검진 (위암 정기 스크리닝)',
        },
        clinicalSummary: 'Endoscopic examination of upper GI tract revealed intact mucosa throughout with mild superficial antral erythema. No evidence of erosion or active ulceration.',
        findings: [
          {
            id: 'demo-e1',
            location: 'Esophagus',
            findingType: 'Normal',
            description: 'Clear esophageal lumen and intact squamocolumnar junction (Z-line).',
            attributes: {},
            biopsy: { performed: false, interventionType: '', targetSite: '', sampleCount: 0 }
          },
          {
            id: 'demo-e2',
            location: 'Stomach',
            findingType: 'Normal',
            description: 'Normal distensibility, regular mucosal rugae, and preserved mucosal vascular networks.',
            attributes: {},
            biopsy: { performed: false, interventionType: '', targetSite: '', sampleCount: 0 }
          },
          {
            id: 'demo-e3',
            location: 'Duodenum',
            findingType: 'Normal',
            description: 'Clean bulb and normal mucosal folds in descending duodenum.',
            attributes: {},
            biopsy: { performed: false, interventionType: '', targetSite: '', sampleCount: 0 }
          }
        ],
        diagnosis: '1. Chronic superficial gastritis (CSG)\n2. Negative for H. pylori or active ulceration',
        recommendation: '1. 위내시경 검사상 특이 암 또는 궤양 병변 없음\n2. 자극적인 식습관 지양 및 규칙적인 식사 권장\n3. 국가 암검진 주기(2년)에 맞추어 정기 재검',
        isAiAssisted: false,
      }
    }
  ];
}
