import React, { useState, useRef, useEffect } from 'react';
import { 
  CheckCircle2, 
  AlertCircle, 
  ChevronDown, 
  ArrowRight, 
  FileCheck2, 
  User, 
  Layers, 
  FileText, 
  ListChecks,
  Sparkles
} from 'lucide-react';
import { ReportData } from '../types/report';

export interface RequiredItemStatus {
  key: 'patient' | 'findings' | 'diagnosis' | 'recommendation';
  title: string;
  subtitle: string;
  isComplete: boolean;
  sectionId: string;
  detail: string;
  hintIfNotComplete: string;
}

interface ReportCompletionBarProps {
  data: ReportData;
  onJumpToSection: (sectionId: string) => void;
  onOpenFinalResult: () => void;
  className?: string;
}

export const ReportCompletionBar: React.FC<ReportCompletionBarProps> = ({
  data,
  onJumpToSection,
  onOpenFinalResult,
  className = '',
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // 1. 환자 정보 (Patient Info) check
  const hasPatientName = Boolean(data.patient?.name && data.patient.name.trim().length > 0);
  const hasPatientId = Boolean(data.patient?.patientId && data.patient.patientId.trim().length > 0);
  const hasAgeOrDob = Boolean(
    (data.patient?.age && data.patient.age.trim().length > 0) ||
    (data.patient?.dateOfBirth && data.patient.dateOfBirth.trim().length > 0)
  );
  const isPatientComplete = hasPatientName && hasPatientId;

  // 2. 관찰 소견 (Observational Findings) check
  const hasFindings = Boolean(data.findings && data.findings.length > 0);
  const hasFindingDescription = Boolean(
    hasFindings && data.findings.some(f => f.description && f.description.trim().length > 0)
  );
  const isFindingsComplete = hasFindings && hasFindingDescription;

  // 3. 진단명 (Endoscopic Diagnosis) check
  const isDiagnosisComplete = Boolean(data.diagnosis && data.diagnosis.trim().length > 0);

  // 4. 권고사항 (Recommendations) check
  const isRecommendationComplete = Boolean(data.recommendation && data.recommendation.trim().length > 0);

  const items: RequiredItemStatus[] = [
    {
      key: 'patient',
      title: '환자 정보',
      subtitle: '성명, 차트번호',
      isComplete: isPatientComplete,
      sectionId: 'section-patient-info',
      detail: isPatientComplete
        ? `${data.patient.name} (${data.patient.patientId})${data.patient.age ? ` · ${data.patient.age}세` : ''}`
        : !hasPatientName && !hasPatientId
        ? '환자명 및 등록번호 미입력'
        : !hasPatientName
        ? '환자 성명 미입력'
        : '환자 등록번호 미입력',
      hintIfNotComplete: '환자 성명과 등록번호(차트번호)를 입력하세요.',
    },
    {
      key: 'findings',
      title: '관찰 소견',
      subtitle: '부위별 MST 소견',
      isComplete: isFindingsComplete,
      sectionId: 'section-findings',
      detail: isFindingsComplete
        ? `${data.findings.length}개소 관찰${data.findings.filter(f => f.biopsy?.performed).length > 0 ? ` (생검 ${data.findings.filter(f => f.biopsy?.performed).length}건)` : ''}`
        : '관찰 소견 미입력',
      hintIfNotComplete: '표준 부위 일괄 생성 또는 소견을 1개 이상 작성하세요.',
    },
    {
      key: 'diagnosis',
      title: '진단명',
      subtitle: '최종 내시경 진단',
      isComplete: isDiagnosisComplete,
      sectionId: 'section-diagnosis',
      detail: isDiagnosisComplete
        ? (data.diagnosis.length > 25 ? `${data.diagnosis.slice(0, 25)}...` : data.diagnosis)
        : '최종 진단명 미입력',
      hintIfNotComplete: '소견에서 진단명 추출 또는 직접 진단명을 입력하세요.',
    },
    {
      key: 'recommendation',
      title: '권고사항',
      subtitle: '향후 조치/추적검사',
      isComplete: isRecommendationComplete,
      sectionId: 'section-recommendation',
      detail: isRecommendationComplete
        ? (data.recommendation.length > 25 ? `${data.recommendation.slice(0, 25)}...` : data.recommendation)
        : '권고 및 조치사항 미입력',
      hintIfNotComplete: '투약 권고, 추적 내시경 주기 등 권고사항을 입력하세요.',
    },
  ];

  const completedCount = items.filter(i => i.isComplete).length;
  const percentage = Math.round((completedCount / 4) * 100);
  const isAllComplete = completedCount === 4;

  const getStatusColor = () => {
    if (isAllComplete) {
      return {
        bar: 'bg-emerald-500',
        badgeBg: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        ring: 'focus:ring-emerald-500',
        buttonBg: 'bg-emerald-600 hover:bg-emerald-700 text-white',
        accentText: 'text-emerald-700',
      };
    }
    if (percentage >= 50) {
      return {
        bar: 'bg-indigo-600',
        badgeBg: 'bg-indigo-50 text-indigo-700 border-indigo-200',
        ring: 'focus:ring-indigo-500',
        buttonBg: 'bg-indigo-600 hover:bg-indigo-700 text-white',
        accentText: 'text-indigo-700',
      };
    }
    return {
      bar: 'bg-amber-500',
      badgeBg: 'bg-amber-50 text-amber-800 border-amber-200',
      ring: 'focus:ring-amber-500',
      buttonBg: 'bg-amber-600 hover:bg-amber-700 text-white',
      accentText: 'text-amber-800',
    };
  };

  const colors = getStatusColor();

  return (
    <div className={`relative flex items-center gap-2 ${className}`} ref={dropdownRef}>
      {/* Progress Bar & Popover Toggle */}
      <button
        type="button"
        onClick={() => setIsOpen(prev => !prev)}
        className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 transition-all text-left shadow-2xs cursor-pointer group"
        title="필수 항목 4가지 작성 진행 상황 확인 (클릭 시 세부 항목 펼침)"
      >
        <div className="flex flex-col gap-1 w-24 sm:w-28 md:w-32">
          <div className="flex items-center justify-between text-[11px] leading-tight">
            <span className="font-bold text-slate-700 flex items-center gap-1">
              {isAllComplete ? (
                <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
              ) : (
                <ListChecks className="w-3 h-3 text-indigo-600 shrink-0" />
              )}
              <span className="text-[10.5px]">완성도</span>
            </span>
            <span className={`font-mono font-extrabold text-[11px] ${colors.accentText}`}>
              {percentage}%
            </span>
          </div>

          {/* Graphical Progress Track */}
          <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
            <div 
              className={`h-full ${colors.bar} rounded-full transition-all duration-500 ease-out`}
              style={{ width: `${percentage}%` }}
            />
          </div>
        </div>

        <div className="flex items-center gap-1 pl-0.5 border-l border-slate-200">
          <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md border hidden lg:inline-block ${colors.badgeBg}`}>
            {completedCount}/4 완료
          </span>
          <ChevronDown className={`w-3.5 h-3.5 text-slate-400 group-hover:text-slate-600 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
        </div>
      </button>

      {/* Prominent "최종 결과" Clickable Button */}
      <button
        type="button"
        onClick={onOpenFinalResult}
        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all shadow-xs active:scale-97 cursor-pointer ${
          isAllComplete 
            ? 'bg-emerald-600 hover:bg-emerald-700 text-white ring-2 ring-emerald-400/40 shadow-emerald-200/50' 
            : 'bg-indigo-600 hover:bg-indigo-700 text-white'
        }`}
        title={isAllComplete ? "필수 항목이 모두 작성되었습니다. 최종 결과를 확인하고 발급/인쇄합니다." : "최종 결과 검토 및 미완료 항목 확인"}
      >
        <FileCheck2 className="w-3.5 h-3.5" />
        <span>최종 결과</span>
        {isAllComplete ? (
          <span className="flex h-2 w-2 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-200"></span>
          </span>
        ) : (
          <span className="text-[10px] bg-white/20 px-1 py-0.2 rounded font-mono font-medium">
            {completedCount}/4
          </span>
        )}
      </button>

      {/* Dropdown Popover */}
      {isOpen && (
        <div className="absolute top-full mt-2 left-0 sm:left-auto sm:right-0 w-80 bg-white rounded-2xl shadow-xl border border-slate-200 z-50 p-3.5 animate-in fade-in slide-in-from-top-1 duration-150">
          <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-slate-100">
            <div>
              <div className="flex items-center gap-1.5">
                <ListChecks className="w-4 h-4 text-indigo-600" />
                <h4 className="text-xs font-bold text-slate-900">결과지 필수 항목 진행 현황</h4>
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5">
                4개 항목이 모두 입력되면 최종 결과가 완결됩니다.
              </p>
            </div>
            <span className={`text-[11px] font-extrabold px-2 py-0.5 rounded-full border ${colors.badgeBg}`}>
              {percentage}%
            </span>
          </div>

          <div className="space-y-2">
            {items.map((item, idx) => (
              <div
                key={item.key}
                className={`p-2.5 rounded-xl border transition-colors ${
                  item.isComplete
                    ? 'bg-slate-50/70 border-slate-200/80 hover:bg-slate-100/70'
                    : 'bg-amber-50/50 border-amber-200 hover:bg-amber-50'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2">
                    <div className="mt-0.5 shrink-0">
                      {item.isComplete ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      ) : (
                        <AlertCircle className="w-4 h-4 text-amber-600" />
                      )}
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold text-slate-900">
                          {idx + 1}. {item.title}
                        </span>
                        <span className="text-[10px] text-slate-500 font-medium">
                          ({item.subtitle})
                        </span>
                        {item.isComplete ? (
                          <span className="text-[9.5px] font-bold text-emerald-700 bg-emerald-100/70 px-1.5 py-0.2 rounded">
                            입력완료
                          </span>
                        ) : (
                          <span className="text-[9.5px] font-bold text-amber-700 bg-amber-100/70 px-1.5 py-0.2 rounded">
                            미입력
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-600 mt-0.5 line-clamp-1">
                        {item.isComplete ? item.detail : item.hintIfNotComplete}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      onJumpToSection(item.sectionId);
                      setIsOpen(false);
                    }}
                    className="shrink-0 text-[10.5px] font-bold text-indigo-600 hover:text-indigo-800 bg-indigo-50 hover:bg-indigo-100 px-2 py-1 rounded-md transition-colors flex items-center gap-0.5 cursor-pointer mt-0.5"
                    title={`${item.title} 작성 위치로 바로 이동`}
                  >
                    <span>이동</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Popover Footer Action */}
          <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2">
            <span className="text-[11px] text-slate-500">
              {isAllComplete ? '모든 필수 항목이 충족되었습니다.' : `${4 - completedCount}개 항목 추가 작성 필요`}
            </span>
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                onOpenFinalResult();
              }}
              className="text-xs font-bold text-indigo-700 hover:text-indigo-900 flex items-center gap-1 cursor-pointer"
            >
              <span>최종 결과 확인하기</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
