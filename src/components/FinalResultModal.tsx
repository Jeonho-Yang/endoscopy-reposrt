import React from 'react';
import { 
  X, 
  CheckCircle2, 
  AlertCircle, 
  Printer, 
  Download, 
  Save, 
  FileText, 
  User, 
  Stethoscope, 
  Scissors, 
  Sparkles, 
  ShieldCheck, 
  ExternalLink,
  ArrowRight,
  RotateCcw
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ReportData } from '../types/report';

interface FinalResultModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: ReportData;
  onJumpToSection: (sectionId: string) => void;
  onGoToPreview: () => void;
  onPrint: () => void;
  onDownloadPdf: () => void;
  onSaveToRegistry: () => void;
}

export const FinalResultModal: React.FC<FinalResultModalProps> = ({
  isOpen,
  onClose,
  data,
  onJumpToSection,
  onGoToPreview,
  onPrint,
  onDownloadPdf,
  onSaveToRegistry,
}) => {
  if (!isOpen) return null;

  // Validation checks for the 4 required fields
  const hasPatientName = Boolean(data.patient?.name && data.patient.name.trim().length > 0);
  const hasPatientId = Boolean(data.patient?.patientId && data.patient.patientId.trim().length > 0);
  const isPatientComplete = hasPatientName && hasPatientId;

  const hasFindings = Boolean(data.findings && data.findings.length > 0);
  const hasFindingDescription = Boolean(
    hasFindings && data.findings.some(f => f.description && f.description.trim().length > 0)
  );
  const isFindingsComplete = hasFindings && hasFindingDescription;

  const isDiagnosisComplete = Boolean(data.diagnosis && data.diagnosis.trim().length > 0);
  const isRecommendationComplete = Boolean(data.recommendation && data.recommendation.trim().length > 0);

  const checklist = [
    {
      title: '환자 정보',
      key: 'patient',
      sectionId: 'section-patient-info',
      isComplete: isPatientComplete,
      detail: isPatientComplete
        ? `${data.patient.name} (${data.patient.patientId}) · ${data.patient.gender === 'Male' ? '남성' : data.patient.gender === 'Female' ? '여성' : '기타'}`
        : '환자 성명 및 등록번호 입력 필요',
    },
    {
      title: '관찰 소견',
      key: 'findings',
      sectionId: 'section-findings',
      isComplete: isFindingsComplete,
      detail: isFindingsComplete
        ? `${data.findings.length}개 부위 관찰 완료 (${data.findings.filter(f => f.findingType !== 'Normal').length}개 비정상 소견)`
        : '검사 부위별 소견 작성 필요',
    },
    {
      title: '진단명',
      key: 'diagnosis',
      sectionId: 'section-diagnosis',
      isComplete: isDiagnosisComplete,
      detail: isDiagnosisComplete
        ? (data.diagnosis.length > 40 ? `${data.diagnosis.slice(0, 40)}...` : data.diagnosis)
        : '최종 내시경 진단명 입력 필요',
    },
    {
      title: '권고사항',
      key: 'recommendation',
      sectionId: 'section-recommendation',
      detail: isRecommendationComplete
        ? (data.recommendation.length > 40 ? `${data.recommendation.slice(0, 40)}...` : data.recommendation)
        : '향후 조치 및 추적검사 주기 입력 필요',
    },
  ];

  const completedCount = checklist.filter(c => c.isComplete).length;
  const percentage = Math.round((completedCount / 4) * 100);
  const isAllComplete = completedCount === 4;

  const abnormalFindings = data.findings.filter(f => f.findingType !== 'Normal');
  const biopsyList = data.findings.filter(f => f.biopsy?.performed);

  const firstMissing = checklist.find(c => !c.isComplete);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs">
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 12 }}
        className="bg-white rounded-3xl shadow-2xl border border-slate-200/90 w-full max-w-3xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/80 shrink-0">
          <div className="flex items-center gap-3">
            <div className={`p-2.5 rounded-xl shadow-xs text-white ${isAllComplete ? 'bg-emerald-600' : 'bg-indigo-600'}`}>
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-base font-bold text-slate-900">최종 내시경 결과서 검토</h2>
                <span className={`text-[11px] font-extrabold px-2.5 py-0.5 rounded-full border ${
                  isAllComplete 
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200' 
                    : 'bg-amber-50 text-amber-800 border-amber-200'
                }`}>
                  완성도 {percentage}% ({completedCount}/4)
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                필수 항목 입력 검증 및 최종 결과 출력/저장 전 종합 검토를 수행합니다.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 rounded-xl transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1">
          {/* Required Items Audit Banner */}
          <div className={`p-4 rounded-2xl border ${
            isAllComplete
              ? 'bg-emerald-50/80 border-emerald-200 text-emerald-950'
              : 'bg-amber-50/80 border-amber-200 text-amber-950'
          }`}>
            <div className="flex items-start justify-between gap-3 flex-wrap">
              <div className="flex items-center gap-2.5">
                {isAllComplete ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                ) : (
                  <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />
                )}
                <div>
                  <h3 className="text-xs font-bold">
                    {isAllComplete 
                      ? '✓ 모든 필수 항목(환자 정보, 관찰 소견, 진단명, 권고사항)이 완벽히 입력되었습니다.' 
                      : `⚠️ 필수 항목 ${4 - completedCount}개가 아직 작성되지 않았습니다.`}
                  </h3>
                  <p className="text-[11px] text-slate-600 mt-0.5">
                    {isAllComplete 
                      ? '대한소화기내시경학회 MST 3.0 표준 규격에 부합하며 즉시 PDF 발급 및 정식 의무기록 저장이 가능합니다.' 
                      : '정확한 결과지 발급을 위해 미입력된 필수 항목을 작성해주세요.'}
                  </p>
                </div>
              </div>

              {!isAllComplete && firstMissing && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onJumpToSection(firstMissing.sectionId);
                  }}
                  className="text-xs font-bold bg-amber-600 hover:bg-amber-700 text-white px-3 py-1.5 rounded-lg shadow-xs transition-colors flex items-center gap-1 cursor-pointer shrink-0"
                >
                  <span>{firstMissing.title} 작성하기</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Checklist Items Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-3 pt-3 border-t border-slate-200/60">
              {checklist.map((item, idx) => (
                <div
                  key={item.key}
                  className={`p-2.5 rounded-xl border flex items-center justify-between gap-2 text-xs ${
                    item.isComplete
                      ? 'bg-white/90 border-emerald-200'
                      : 'bg-white/90 border-amber-200'
                  }`}
                >
                  <div className="flex items-center gap-2 overflow-hidden">
                    {item.isComplete ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    ) : (
                      <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                    )}
                    <div className="truncate">
                      <span className="font-bold text-slate-900 mr-1.5">{idx + 1}. {item.title}:</span>
                      <span className="text-slate-600 text-[11px]">{item.detail}</span>
                    </div>
                  </div>

                  {!item.isComplete && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onJumpToSection(item.sectionId);
                      }}
                      className="text-[10px] font-bold text-amber-800 bg-amber-100 hover:bg-amber-200 px-2 py-0.5 rounded transition-colors shrink-0 cursor-pointer"
                    >
                      입력
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Quick Final Document Overview Card */}
          <div className="border border-slate-200 rounded-2xl bg-white p-5 space-y-4 shadow-2xs">
            {/* Patient & Procedure Summary Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 shrink-0">
                  <User className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <strong className="text-sm font-bold text-slate-900">
                      {data.patient.name || '성명 미입력'}
                    </strong>
                    <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700">
                      {data.patient.patientId || '차트번호 없음'}
                    </span>
                    <span className="text-xs text-slate-600">
                      {data.patient.gender === 'Male' ? '남성' : data.patient.gender === 'Female' ? '여성' : '기타'}
                      {data.patient.age ? ` (${data.patient.age}세)` : ''}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    생년월일: {data.patient.dateOfBirth || '-'} · 검사일자: {data.patient.examDate}
                  </p>
                </div>
              </div>

              <div className="sm:text-right">
                <div className="flex items-center sm:justify-end gap-1.5">
                  <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200">
                    {data.procedure.type}
                  </span>
                  <span className="text-xs text-slate-700 font-medium">
                    ({data.procedure.sedation})
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  시행의: <strong className="text-slate-800">{data.procedure.doctor || '전호 전문의'}</strong>
                </p>
              </div>
            </div>

            {/* Findings & Biopsy Overview */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">관찰 부위</span>
                <span className="text-base font-extrabold text-slate-800 mt-0.5 block">
                  {data.findings.length}개소
                </span>
                <span className="text-[11px] text-slate-500">MST 3.0 해부학 부위</span>
              </div>
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">비정상 소견</span>
                <span className={`text-base font-extrabold mt-0.5 block ${abnormalFindings.length > 0 ? 'text-amber-700' : 'text-emerald-700'}`}>
                  {abnormalFindings.length > 0 ? `${abnormalFindings.length}건 관찰` : '특이소견 없음'}
                </span>
                <span className="text-[11px] text-slate-500">병변 및 점막 이상</span>
              </div>
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">조직생검 (Biopsy)</span>
                <span className={`text-base font-extrabold mt-0.5 block ${biopsyList.length > 0 ? 'text-purple-700' : 'text-slate-600'}`}>
                  {biopsyList.length > 0 ? `${biopsyList.length}개 검체 병` : '미시행'}
                </span>
                <span className="text-[11px] text-slate-500">병리 검체 용기</span>
              </div>
            </div>

            {/* Clinical Summary */}
            <div>
              <span className="text-[11px] font-bold text-slate-700 block mb-1">
                종합 소견 요약 (Clinical Summary)
              </span>
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs text-slate-800 leading-relaxed font-sans">
                {data.clinicalSummary || '소견 요약이 작성되지 않았습니다.'}
              </div>
            </div>

            {/* Diagnosis Preview */}
            <div>
              <span className="text-[11px] font-bold text-indigo-700 block mb-1 flex items-center gap-1">
                <span>최종 내시경 진단명 (Endoscopic Diagnosis)</span>
                {data.isAiAssisted && (
                  <span className="inline-flex items-center gap-0.5 text-[9.5px] font-bold px-1.5 py-0.2 rounded-full bg-purple-50 text-purple-700 border border-purple-200">
                    <Sparkles className="w-2.5 h-2.5 text-purple-600" />
                    AI 보조
                  </span>
                )}
              </span>
              <div className={`p-3 rounded-xl border text-xs leading-relaxed ${
                data.diagnosis ? 'bg-indigo-50/50 border-indigo-100 font-bold text-slate-900 whitespace-pre-wrap' : 'bg-slate-50 border-slate-200 text-slate-400 italic'
              }`}>
                {data.diagnosis || '진단명이 아직 입력되지 않았습니다.'}
              </div>
            </div>

            {/* Recommendations Preview */}
            <div>
              <span className="text-[11px] font-bold text-slate-700 block mb-1">
                임상 권고 및 조치사항 (Recommendations)
              </span>
              <div className={`p-3 rounded-xl border text-xs leading-relaxed ${
                data.recommendation ? 'bg-slate-50 border-slate-200 font-medium text-slate-800 whitespace-pre-wrap' : 'bg-slate-50 border-slate-200 text-slate-400 italic'
              }`}>
                {data.recommendation || '권고 및 조치사항이 아직 입력되지 않았습니다.'}
              </div>
            </div>

            {/* Signature status */}
            <div className="pt-3 border-t border-slate-100 flex items-center justify-between flex-wrap gap-2 text-xs">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-indigo-600" />
                <span className="text-slate-600">
                  전자서명 인증: {data.patient.signature ? (
                    <strong className="text-emerald-700 font-bold">
                      서명 완료 ({data.patient.signedAt || '인증됨'})
                    </strong>
                  ) : (
                    <span className="text-amber-700 font-semibold">미서명 (기본 인영 직인 적용)</span>
                  )}
                </span>
              </div>
              <span className="text-slate-400 text-[11px]">
                의무기록 표준: 대한소화기내시경학회 (KSGE) MST 3.0
              </span>
            </div>
          </div>
        </div>

        {/* Modal Action Footer */}
        <div className="px-6 py-4 border-t border-slate-100 bg-slate-50/90 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-200/60 transition-colors cursor-pointer"
            >
              닫기
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onGoToPreview();
              }}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-indigo-700 hover:text-indigo-800 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 transition-colors cursor-pointer"
              title="A4 표준 서식 인쇄 레이아웃 전체 화면으로 전환합니다"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>전체 미리보기 화면</span>
            </button>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={onSaveToRegistry}
              className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-2 rounded-xl text-xs font-bold transition-all shadow-xs active:scale-98 cursor-pointer"
              title="현재 결과지를 환자 리스트 테이블에 영구 저장합니다"
            >
              <Save className="w-3.5 h-3.5" />
              <span>결과지 영구 저장</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onDownloadPdf();
              }}
              className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-900 text-white px-3.5 py-2 rounded-xl text-xs font-bold transition-all shadow-xs active:scale-98 cursor-pointer"
              title="A4 표준 .pdf 파일로 다운로드합니다"
            >
              <Download className="w-3.5 h-3.5" />
              <span>.PDF 다운로드</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onPrint();
              }}
              className="flex items-center gap-1.5 bg-rose-600 hover:bg-rose-700 text-white px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-xs active:scale-98 cursor-pointer"
              title="브라우저 인쇄 대화상자를 열어 A4 용지로 즉시 인쇄합니다"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>인쇄 / PDF 출력</span>
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
