import React, { useState, useEffect } from 'react';
import { ProcedureType, PreRegisteredPatient } from '../types/report';
import { generateNewPatientChartNumber } from '../utils/reportStorage';
import {
  UserPlus,
  X,
  Calendar,
  Clock,
  User,
  Activity,
  Stethoscope,
  FileText,
  AlertCircle,
  Plus,
  Trash2,
  CheckCircle2,
  ListPlus
} from 'lucide-react';

interface PreRegisterPatientModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSavePatient: (
    patient: Partial<PreRegisteredPatient> & { name: string },
    startImmediately?: boolean
  ) => void;
  onSaveBulkPatients?: (
    patients: Array<Partial<PreRegisteredPatient> & { name: string }>
  ) => void;
  editPatient?: PreRegisteredPatient | null;
  defaultDoctor?: string;
}

export const PreRegisterPatientModal: React.FC<PreRegisterPatientModalProps> = ({
  isOpen,
  onClose,
  onSavePatient,
  onSaveBulkPatients,
  editPatient,
  defaultDoctor = '전호 전문의',
}) => {
  const [mode, setMode] = useState<'single' | 'bulk'>('single');

  // Single patient form state
  const [name, setName] = useState('');
  const [patientId, setPatientId] = useState('');
  const [gender, setGender] = useState<'Male' | 'Female' | 'Other'>('Male');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [age, setAge] = useState('');
  const [scheduledDate, setScheduledDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [scheduledTime, setScheduledTime] = useState('09:00');
  const [procedureType, setProcedureType] = useState<ProcedureType>('EGD');
  const [sedation, setSedation] = useState<'None' | 'Midazolam' | 'Propofol' | 'Both'>('Propofol');
  const [doctor, setDoctor] = useState(defaultDoctor);
  const [indication, setIndication] = useState('');
  const [notes, setNotes] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Bulk patient entry state (rows)
  interface BulkRow {
    id: string;
    name: string;
    gender: 'Male' | 'Female';
    age: string;
    procedureType: ProcedureType;
    sedation: 'None' | 'Midazolam' | 'Propofol' | 'Both';
    scheduledTime: string;
    indication: string;
  }

  const [bulkRows, setBulkRows] = useState<BulkRow[]>([
    {
      id: '1',
      name: '',
      gender: 'Male',
      age: '',
      procedureType: 'EGD',
      sedation: 'Propofol',
      scheduledTime: '09:00',
      indication: '정기 검진 위내시경',
    },
    {
      id: '2',
      name: '',
      gender: 'Female',
      age: '',
      procedureType: 'Colonoscopy',
      sedation: 'Propofol',
      scheduledTime: '09:30',
      indication: '대장 용종 추적 검사',
    },
    {
      id: '3',
      name: '',
      gender: 'Male',
      age: '',
      procedureType: 'EGD',
      sedation: 'Propofol',
      scheduledTime: '10:00',
      indication: '소화불량 및 상복부 통증',
    },
  ]);

  // Reset or populate fields when opening or editPatient changes
  useEffect(() => {
    if (isOpen) {
      if (editPatient) {
        setMode('single');
        setName(editPatient.name);
        setPatientId(editPatient.patientId);
        setGender(editPatient.gender);
        setDateOfBirth(editPatient.dateOfBirth || '');
        setAge(editPatient.age || '');
        setScheduledDate(editPatient.scheduledDate);
        setScheduledTime(editPatient.scheduledTime || '09:00');
        setProcedureType(editPatient.procedureType);
        setSedation(editPatient.sedation);
        setDoctor(editPatient.doctor || defaultDoctor);
        setIndication(editPatient.indication || '');
        setNotes(editPatient.notes || '');
      } else {
        setName('');
        setPatientId(generateNewPatientChartNumber());
        setGender('Male');
        setDateOfBirth('');
        setAge('');
        setScheduledDate(new Date().toISOString().split('T')[0]);
        setScheduledTime('09:00');
        setProcedureType('EGD');
        setSedation('Propofol');
        setDoctor(defaultDoctor);
        setIndication('');
        setNotes('');
      }
      setErrorMessage(null);
    }
  }, [isOpen, editPatient, defaultDoctor]);

  // Handle DOB change and auto-calculate age
  const handleDobChange = (dobValue: string) => {
    setDateOfBirth(dobValue);
    if (!dobValue) return;

    try {
      const birth = new Date(dobValue);
      const target = scheduledDate ? new Date(scheduledDate) : new Date();
      if (!isNaN(birth.getTime())) {
        let calcAge = target.getFullYear() - birth.getFullYear();
        const m = target.getMonth() - birth.getMonth();
        if (m < 0 || (m === 0 && target.getDate() < birth.getDate())) {
          calcAge--;
        }
        if (calcAge >= 0 && calcAge <= 120) {
          setAge(String(calcAge));
        }
      }
    } catch {
      // ignore
    }
  };

  const handleSubmitSingle = (startImmediately: boolean) => {
    if (!name.trim()) {
      setErrorMessage('환자 성명을 입력해주세요.');
      return;
    }

    onSavePatient(
      {
        patientId: patientId.trim() || generateNewPatientChartNumber(),
        name: name.trim(),
        gender,
        dateOfBirth: dateOfBirth || undefined,
        age: age.trim() || undefined,
        scheduledDate,
        scheduledTime,
        procedureType,
        sedation,
        doctor: doctor.trim() || defaultDoctor,
        indication: indication.trim() || undefined,
        notes: notes.trim() || undefined,
      },
      startImmediately
    );

    onClose();
  };

  // Bulk rows helpers
  const handleAddBulkRow = () => {
    const nextHour = 9 + Math.floor(bulkRows.length / 2);
    const nextMin = (bulkRows.length % 2) * 30;
    const timeStr = `${String(nextHour).padStart(2, '0')}:${String(nextMin).padStart(2, '0')}`;

    setBulkRows(prev => [
      ...prev,
      {
        id: String(Date.now()),
        name: '',
        gender: 'Male',
        age: '',
        procedureType: 'EGD',
        sedation: 'Propofol',
        scheduledTime: timeStr,
        indication: '',
      },
    ]);
  };

  const handleRemoveBulkRow = (id: string) => {
    if (bulkRows.length <= 1) return;
    setBulkRows(prev => prev.filter(r => r.id !== id));
  };

  const handleUpdateBulkRow = (id: string, field: keyof BulkRow, val: any) => {
    setBulkRows(prev =>
      prev.map(r => (r.id === id ? { ...r, [field]: val } : r))
    );
  };

  const handleSubmitBulk = () => {
    const validRows = bulkRows.filter(r => r.name.trim().length > 0);
    if (validRows.length === 0) {
      setErrorMessage('최소 1명 이상의 환자 성명을 입력해주세요.');
      return;
    }

    const payload = validRows.map((r, i) => ({
      patientId: generateNewPatientChartNumber(),
      name: r.name.trim(),
      gender: r.gender,
      age: r.age.trim() || undefined,
      scheduledDate,
      scheduledTime: r.scheduledTime,
      procedureType: r.procedureType,
      sedation: r.sedation,
      doctor,
      indication: r.indication.trim() || undefined,
    }));

    if (onSaveBulkPatients) {
      onSaveBulkPatients(payload);
    } else {
      payload.forEach(p => onSavePatient(p, false));
    }

    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200/90 w-full max-w-3xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-indigo-50/70 via-slate-50 to-white">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 text-white p-2.5 rounded-2xl shadow-xs">
              <UserPlus className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                {editPatient ? '환자 사전 등록 정보 수정' : '환자 명단 사전 등록 (검사 대기 리스트 먼저 적기)'}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                당일 예정된 내시경 환자 명단을 사전에 등록해 두고, 검사 시작 시 한 번의 클릭으로 차트를 불러와 작성합니다.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 rounded-xl transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab switch: Single vs Bulk (Only when adding new, not editing) */}
        {!editPatient && (
          <div className="px-6 pt-3 pb-2 border-b border-slate-100 flex items-center gap-2 bg-slate-50/50">
            <button
              type="button"
              onClick={() => { setMode('single'); setErrorMessage(null); }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                mode === 'single'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              <User className="w-3.5 h-3.5" />
              <span>개별 환자 등록 (상세)</span>
            </button>
            <button
              type="button"
              onClick={() => { setMode('bulk'); setErrorMessage(null); }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                mode === 'bulk'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              <ListPlus className="w-3.5 h-3.5" />
              <span>빠른 다중 환자 등록 (당일 명단 일괄 입력)</span>
            </button>
          </div>
        )}

        {/* Error message */}
        {errorMessage && (
          <div className="mx-6 mt-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1">
          {mode === 'single' ? (
            /* ================= Single Patient Registration Form ================= */
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5">
                {/* Patient Name */}
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider flex items-center justify-between">
                    <span>환자 성명 (Name) *</span>
                    <span className="text-indigo-600 font-normal">필수</span>
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => { setName(e.target.value); setErrorMessage(null); }}
                    placeholder="예: 홍길동"
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                    autoFocus
                  />
                </div>

                {/* Chart Number */}
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider flex items-center justify-between">
                    <span>차트/등록번호 (Chart No.)</span>
                    <button
                      type="button"
                      onClick={() => setPatientId(generateNewPatientChartNumber())}
                      className="text-[10px] text-indigo-600 hover:underline font-normal cursor-pointer"
                    >
                      새 번호 생성
                    </button>
                  </label>
                  <input
                    type="text"
                    value={patientId}
                    onChange={(e) => setPatientId(e.target.value)}
                    placeholder="P-XXXX-XXXX"
                    className="w-full px-3.5 py-2 font-mono bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                  />
                </div>

                {/* Gender */}
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                    성별 (Gender)
                  </label>
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value as any)}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all cursor-pointer"
                  >
                    <option value="Male">남성 (Male)</option>
                    <option value="Female">여성 (Female)</option>
                    <option value="Other">기타 (Other)</option>
                  </select>
                </div>

                {/* Date of Birth */}
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                    생년월일 (DOB)
                  </label>
                  <input
                    type="date"
                    value={dateOfBirth}
                    onChange={(e) => handleDobChange(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                  />
                </div>

                {/* Age */}
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                    나이 (Age)
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      value={age}
                      onChange={(e) => setAge(e.target.value)}
                      placeholder="만 나이"
                      className="w-full px-3.5 py-2 pr-8 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                    />
                    <span className="absolute right-3 top-2.5 text-xs text-slate-400 font-semibold pointer-events-none">
                      세
                    </span>
                  </div>
                </div>

                {/* Scheduled Exam Date */}
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                    검사 예정일 (Date)
                  </label>
                  <input
                    type="date"
                    value={scheduledDate}
                    onChange={(e) => setScheduledDate(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                  />
                </div>

                {/* Scheduled Time */}
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                    예정 시각 (Time)
                  </label>
                  <input
                    type="time"
                    value={scheduledTime}
                    onChange={(e) => setScheduledTime(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                  />
                </div>

                {/* Procedure Type */}
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                    검사 종목 (Procedure)
                  </label>
                  <select
                    value={procedureType}
                    onChange={(e) => setProcedureType(e.target.value as ProcedureType)}
                    className="w-full px-3.5 py-2 bg-indigo-50/70 text-indigo-900 font-bold border border-indigo-200 rounded-xl text-xs focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all cursor-pointer"
                  >
                    <option value="EGD">위내시경 (EGD)</option>
                    <option value="Colonoscopy">대장내시경 (Colonoscopy)</option>
                    <option value="Sigmoidoscopy">구불결장경 (Sigmoidoscopy)</option>
                  </select>
                </div>

                {/* Sedation */}
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                    진정 방법 (Sedation)
                  </label>
                  <select
                    value={sedation}
                    onChange={(e) => setSedation(e.target.value as any)}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all cursor-pointer"
                  >
                    <option value="Propofol">수면 진정 (Propofol)</option>
                    <option value="Midazolam">수면 진정 (Midazolam)</option>
                    <option value="Both">복합 진정 (Midazolam + Propofol)</option>
                    <option value="None">비수면 (None)</option>
                  </select>
                </div>

                {/* Doctor */}
                <div className="space-y-1 md:col-span-3">
                  <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                    검사 시행의 (Endoscopist)
                  </label>
                  <input
                    type="text"
                    value={doctor}
                    onChange={(e) => setDoctor(e.target.value)}
                    placeholder="전호 전문의"
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                  />
                </div>
              </div>

              {/* Indication */}
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider flex items-center justify-between">
                  <span>임상 적응증 / 주호소 (Clinical Indication)</span>
                  <span className="text-[10px] text-slate-400 font-normal">빠른 선택 가능</span>
                </label>
                <input
                  type="text"
                  value={indication}
                  onChange={(e) => setIndication(e.target.value)}
                  placeholder="예: 상복부 속쓰림 3주 지속, 국가 건강검진 스크리닝, 대장 용종 추적 검사 등"
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                />
                {/* Quick indication tag suggestions */}
                <div className="flex items-center gap-1.5 flex-wrap pt-1">
                  {[
                    '국가 암검진 정기 스크리닝',
                    '상복부 속쓰림 및 소화불량',
                    '연하곤란 및 흉통',
                    '배변습관 변화 및 혈변',
                    '대장 용종 절제 후 추적 관찰',
                    '빈혈 정밀 검사',
                  ].map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => setIndication(tag)}
                      className="text-[10.5px] px-2 py-0.5 rounded-md bg-slate-100 hover:bg-indigo-50 hover:text-indigo-700 text-slate-600 transition-colors cursor-pointer"
                    >
                      +{tag}
                    </button>
                  ))}
                </div>
              </div>

              {/* Special Notes / Pre-procedure Instructions */}
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                  사전 특이사항 / 주의사항 (Notes & Precautions)
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={2}
                  placeholder="예: 아스피린/와파린 7일 전 중단 확인함, 장정결도 양호, 조영제 알레르기 기왕력 없음 등"
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all resize-none"
                />
              </div>
            </div>
          ) : (
            /* ================= Bulk Multiple Patient Entry Form ================= */
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs">
                <p className="text-slate-600 font-medium">
                  당일 오전/오후 검사 환자 명단을 연속으로 간편하게 등록할 수 있습니다.
                </p>
                <button
                  type="button"
                  onClick={handleAddBulkRow}
                  className="flex items-center gap-1 text-xs font-bold text-indigo-600 hover:text-indigo-800 bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>행 추가</span>
                </button>
              </div>

              <div className="border border-slate-200 rounded-2xl overflow-hidden shadow-2xs">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold text-[11px]">
                      <th className="py-2.5 px-3">#</th>
                      <th className="py-2.5 px-3">환자 성명 *</th>
                      <th className="py-2.5 px-3">성별</th>
                      <th className="py-2.5 px-3 w-16">나이</th>
                      <th className="py-2.5 px-3">검사 종목</th>
                      <th className="py-2.5 px-3">진정</th>
                      <th className="py-2.5 px-3 w-24">예정 시각</th>
                      <th className="py-2.5 px-3">임상 적응증</th>
                      <th className="py-2.5 px-2 text-center w-10">삭제</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {bulkRows.map((row, index) => (
                      <tr key={row.id} className="hover:bg-slate-50/60">
                        <td className="py-2 px-3 text-slate-400 font-mono text-[11px]">
                          {index + 1}
                        </td>
                        <td className="py-2 px-3">
                          <input
                            type="text"
                            value={row.name}
                            onChange={(e) => handleUpdateBulkRow(row.id, 'name', e.target.value)}
                            placeholder="성명 입력"
                            className="w-full px-2.5 py-1 bg-white border border-slate-200 rounded-lg text-xs font-semibold focus:ring-1 focus:ring-indigo-500 outline-none"
                          />
                        </td>
                        <td className="py-2 px-3">
                          <select
                            value={row.gender}
                            onChange={(e) => handleUpdateBulkRow(row.id, 'gender', e.target.value)}
                            className="px-2 py-1 bg-white border border-slate-200 rounded-lg text-xs"
                          >
                            <option value="Male">남</option>
                            <option value="Female">여</option>
                          </select>
                        </td>
                        <td className="py-2 px-3">
                          <input
                            type="number"
                            value={row.age}
                            onChange={(e) => handleUpdateBulkRow(row.id, 'age', e.target.value)}
                            placeholder="나이"
                            className="w-14 px-2 py-1 bg-white border border-slate-200 rounded-lg text-xs font-mono"
                          />
                        </td>
                        <td className="py-2 px-3">
                          <select
                            value={row.procedureType}
                            onChange={(e) => handleUpdateBulkRow(row.id, 'procedureType', e.target.value)}
                            className="px-2 py-1 bg-white border border-slate-200 rounded-lg text-xs font-bold text-indigo-800"
                          >
                            <option value="EGD">위내시경</option>
                            <option value="Colonoscopy">대장내시경</option>
                            <option value="Sigmoidoscopy">구불결장</option>
                          </select>
                        </td>
                        <td className="py-2 px-3">
                          <select
                            value={row.sedation}
                            onChange={(e) => handleUpdateBulkRow(row.id, 'sedation', e.target.value)}
                            className="px-2 py-1 bg-white border border-slate-200 rounded-lg text-xs"
                          >
                            <option value="Propofol">수면(프로포폴)</option>
                            <option value="Midazolam">수면(미다졸람)</option>
                            <option value="None">비수면</option>
                          </select>
                        </td>
                        <td className="py-2 px-3">
                          <input
                            type="time"
                            value={row.scheduledTime}
                            onChange={(e) => handleUpdateBulkRow(row.id, 'scheduledTime', e.target.value)}
                            className="w-20 px-2 py-1 bg-white border border-slate-200 rounded-lg text-xs font-mono"
                          />
                        </td>
                        <td className="py-2 px-3">
                          <input
                            type="text"
                            value={row.indication}
                            onChange={(e) => handleUpdateBulkRow(row.id, 'indication', e.target.value)}
                            placeholder="적응증"
                            className="w-full px-2 py-1 bg-white border border-slate-200 rounded-lg text-xs"
                          />
                        </td>
                        <td className="py-2 px-2 text-center">
                          <button
                            type="button"
                            onClick={() => handleRemoveBulkRow(row.id)}
                            disabled={bulkRows.length <= 1}
                            className="p-1 text-slate-400 hover:text-rose-600 disabled:opacity-30 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
                <span>* 차트번호는 등록 시 고유 번호(P-YYMMDD-XXXX)로 자동 발급됩니다.</span>
                <span>총 {bulkRows.filter(r => r.name.trim()).length}명 유효 입력됨</span>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 border-t border-slate-100 bg-slate-50/70 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-[11px] text-slate-500">
            {mode === 'single'
              ? '등록 후 [검사 시작]을 누르면 환자 정보가 서식에 즉시 반영됩니다.'
              : '일괄 등록된 환자는 [검사 대기 명단]에서 순차적으로 호출할 수 있습니다.'}
          </p>

          <div className="flex items-center gap-2 self-end sm:self-auto">
            <button
              type="button"
              onClick={onClose}
              className="bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer"
            >
              취소
            </button>

            {mode === 'single' ? (
              <>
                <button
                  type="button"
                  onClick={() => handleSubmitSingle(false)}
                  className="bg-slate-800 hover:bg-slate-900 text-white px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer active:scale-98"
                >
                  대기 명단에만 등록
                </button>

                <button
                  type="button"
                  onClick={() => handleSubmitSingle(true)}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-4.5 py-2 rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer active:scale-98 flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>등록 후 바로 검사 시작</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={handleSubmitBulk}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2 rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer active:scale-98 flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>명단 전체 일괄 등록</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
