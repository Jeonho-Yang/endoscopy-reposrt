import { PreRegisteredPatient, PatientWorklistStatus } from '../types/report';
import { generateNewPatientChartNumber } from './reportStorage';

export const WORKLIST_STORAGE_KEY = 'endoreport_patient_worklist_v1';

export const getStoredWorklist = (): PreRegisteredPatient[] => {
  try {
    const raw = localStorage.getItem(WORKLIST_STORAGE_KEY);
    if (!raw) {
      const initial = getInitialSampleWorklist();
      localStorage.setItem(WORKLIST_STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      const initial = getInitialSampleWorklist();
      localStorage.setItem(WORKLIST_STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    return parsed;
  } catch (e) {
    console.error('Failed to parse worklist from localStorage:', e);
    return getInitialSampleWorklist();
  }
};

export const saveWorklistItem = (
  patientData: Partial<PreRegisteredPatient> & { name: string },
  existingId?: string
): { item: PreRegisteredPatient; allItems: PreRegisteredPatient[] } => {
  const list = getStoredWorklist();
  const now = new Date().toISOString();
  const todayStr = new Date().toISOString().split('T')[0];

  const id = existingId || `wl-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const patientId = patientData.patientId?.trim() || generateNewPatientChartNumber();

  const item: PreRegisteredPatient = {
    id,
    patientId,
    name: patientData.name.trim() || '이름 미기재',
    gender: patientData.gender || 'Male',
    dateOfBirth: patientData.dateOfBirth || '',
    age: patientData.age || '',
    scheduledDate: patientData.scheduledDate || todayStr,
    scheduledTime: patientData.scheduledTime || '09:00',
    procedureType: patientData.procedureType || 'EGD',
    sedation: patientData.sedation || 'Propofol',
    indication: patientData.indication || '',
    notes: patientData.notes || '',
    doctor: patientData.doctor || '전호 전문의',
    status: patientData.status || 'waiting',
    createdAt: existingId ? (list.find(i => i.id === existingId)?.createdAt || now) : now,
    updatedAt: now,
  };

  let updatedList: PreRegisteredPatient[];
  const existingIndex = list.findIndex(i => i.id === id);

  if (existingIndex >= 0) {
    updatedList = [...list];
    updatedList[existingIndex] = item;
  } else {
    // Add new patient to the top of the worklist
    updatedList = [item, ...list];
  }

  try {
    localStorage.setItem(WORKLIST_STORAGE_KEY, JSON.stringify(updatedList));
  } catch (e) {
    console.error('Failed to save patient to worklist:', e);
  }

  return { item, allItems: updatedList };
};

export const updateWorklistStatus = (
  id: string,
  status: PatientWorklistStatus
): PreRegisteredPatient[] => {
  const list = getStoredWorklist();
  const updatedList = list.map(item => {
    if (item.id === id) {
      return {
        ...item,
        status,
        updatedAt: new Date().toISOString(),
      };
    }
    return item;
  });

  try {
    localStorage.setItem(WORKLIST_STORAGE_KEY, JSON.stringify(updatedList));
  } catch (e) {
    console.error('Failed to update worklist item status:', e);
  }

  return updatedList;
};

export const deleteWorklistItem = (id: string): PreRegisteredPatient[] => {
  const list = getStoredWorklist();
  const updatedList = list.filter(item => item.id !== id);

  try {
    localStorage.setItem(WORKLIST_STORAGE_KEY, JSON.stringify(updatedList));
  } catch (e) {
    console.error('Failed to delete worklist item:', e);
  }

  return updatedList;
};

export const deleteMultipleWorklistItems = (ids: string[]): PreRegisteredPatient[] => {
  const set = new Set(ids);
  const list = getStoredWorklist();
  const updatedList = list.filter(item => !set.has(item.id));

  try {
    localStorage.setItem(WORKLIST_STORAGE_KEY, JSON.stringify(updatedList));
  } catch (e) {
    console.error('Failed to delete multiple worklist items:', e);
  }

  return updatedList;
};

export const exportWorklistToCSV = (patients: PreRegisteredPatient[]): void => {
  const escapeCell = (val: string | number | undefined | null) => {
    if (val === null || val === undefined) return '""';
    const s = String(val).replace(/"/g, '""');
    return `"${s}"`;
  };

  const rows: string[][] = [];
  rows.push(['[당일 내시경 검사 대기 및 사전 등록 환자 명단 (Endoscopy Patient Worklist)]']);
  rows.push([
    '상태 (Status)',
    '예정시각 (Time)',
    '검사예정일 (Date)',
    '차트번호 (Chart No.)',
    '환자명 (Patient Name)',
    '성별 (Gender)',
    '나이 (Age)',
    '생년월일 (DOB)',
    '검사종목 (Procedure)',
    '진정방법 (Sedation)',
    '담당의 (Doctor)',
    '임상적응증/주호소 (Indication)',
    '사전특이사항 (Notes)',
    '등록일시 (Registered At)'
  ]);

  const statusLabel = (s: PatientWorklistStatus) => {
    switch (s) {
      case 'waiting': return '대기중';
      case 'in_progress': return '검사중';
      case 'completed': return '완료됨';
      case 'cancelled': return '취소';
    }
  };

  patients.forEach(p => {
    rows.push([
      statusLabel(p.status),
      p.scheduledTime || '-',
      p.scheduledDate,
      p.patientId,
      p.name,
      p.gender === 'Male' ? '남성' : p.gender === 'Female' ? '여성' : '기타',
      p.age ? `${p.age}세` : '',
      p.dateOfBirth || '',
      p.procedureType,
      p.sedation,
      p.doctor || '',
      p.indication || '',
      p.notes || '',
      p.createdAt,
    ]);
  });

  const csvContent = '\uFEFF' + rows.map(row => row.map(escapeCell).join(',')).join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  const todayStr = new Date().toISOString().split('T')[0];
  link.setAttribute('download', `EndoReport_Patient_Worklist_${todayStr}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

// Initial realistic sample patients for today's endoscopy roster
export const getInitialSampleWorklist = (): PreRegisteredPatient[] => {
  const today = new Date().toISOString().split('T')[0];

  return [
    {
      id: 'wl-demo-001',
      patientId: 'P-2610-1101',
      name: '이수진',
      gender: 'Female',
      dateOfBirth: '1984-06-12',
      age: '42',
      scheduledDate: today,
      scheduledTime: '09:00',
      procedureType: 'EGD',
      sedation: 'Propofol',
      indication: '심와부 통증 및 역류성 식도염 의심 증상 1개월 지속',
      notes: '아스피린 7일 전 중단 확인 완료, NPO 유지',
      doctor: '전호 전문의',
      status: 'waiting',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'wl-demo-002',
      patientId: 'P-2610-1102',
      name: '박동훈',
      gender: 'Male',
      dateOfBirth: '1970-11-23',
      age: '55',
      scheduledDate: today,
      scheduledTime: '09:40',
      procedureType: 'Colonoscopy',
      sedation: 'Propofol',
      indication: '대장암 가족력 및 최근 간헐적 혈변·변비 교대',
      notes: '장정결도 양호 (크린뷰올산 복용 완료)',
      doctor: '전호 전문의',
      status: 'waiting',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'wl-demo-003',
      patientId: 'P-2610-1103',
      name: '최영자',
      gender: 'Female',
      dateOfBirth: '1961-03-08',
      age: '65',
      scheduledDate: today,
      scheduledTime: '10:30',
      procedureType: 'EGD',
      sedation: 'Midazolam',
      indication: '국가 암검진 위내시경 스크리닝 (고혈압약 복용중)',
      notes: '혈압약 아침 소량의 물과 함께 복용함, 틀니 탈거 안내',
      doctor: '전호 전문의',
      status: 'waiting',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'wl-demo-004',
      patientId: 'P-2610-1104',
      name: '정우성',
      gender: 'Male',
      dateOfBirth: '1992-09-17',
      age: '34',
      scheduledDate: today,
      scheduledTime: '11:15',
      procedureType: 'Colonoscopy',
      sedation: 'Propofol',
      indication: '직장 건강검진 대장내시경 (과민성 대장 증후군 기왕력)',
      notes: '수면 진정 동의서 서명 완료',
      doctor: '전호 전문의',
      status: 'waiting',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
  ];
};
