import React, { useState } from 'react';
import { StoredReport } from '../types/report';
import {
  Calendar,
  Stethoscope,
  Scissors,
  User,
  Clock,
  CheckCircle2,
  FileText,
  FileDown,
  Trash2,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Layers,
  ArrowRight,
  ShieldCheck,
  AlertCircle
} from 'lucide-react';

interface PatientSummaryCardProps {
  report: StoredReport;
  isCurrent?: boolean;
  onSelect: () => void;
  onPreview: () => void;
  onDownloadPdf: () => void;
  onDelete: () => void;
}

export const PatientSummaryCard: React.FC<PatientSummaryCardProps> = ({
  report,
  isCurrent = false,
  onSelect,
  onPreview,
  onDownloadPdf,
  onDelete,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  // Procedure Badge styling
  const getProcedureMeta = (type: string) => {
    switch (type) {
      case 'EGD':
        return {
          label: '위내시경 (EGD)',
          badge: 'bg-blue-50 text-blue-700 border-blue-200',
          accent: 'border-l-blue-500'
        };
      case 'Colonoscopy':
        return {
          label: '대장내시경 (Colon)',
          badge: 'bg-purple-50 text-purple-700 border-purple-200',
          accent: 'border-l-purple-500'
        };
      case 'Sigmoidoscopy':
        return {
          label: '구불결장경 (Sig)',
          badge: 'bg-amber-50 text-amber-700 border-amber-200',
          accent: 'border-l-amber-500'
        };
      default:
        return {
          label: type,
          badge: 'bg-slate-100 text-slate-700 border-slate-200',
          accent: 'border-l-slate-400'
        };
    }
  };

  const procMeta = getProcedureMeta(report.procedureType);
  const isBiopsyDone = report.biopsyCount > 0;
  const isSigned = Boolean(report.data?.patient?.signature);

  // Clean diagnosis list into array of items if line breaks or numbered
  const diagnosisLines = (report.diagnosis || '진단 미기재')
    .split(/\n+/)
    .map(line => line.trim())
    .filter(Boolean);

  return (
    <div
      className={`bg-white rounded-2xl border transition-all duration-200 flex flex-col justify-between overflow-hidden shadow-xs hover:shadow-md ${
        isCurrent
          ? 'border-indigo-400 ring-2 ring-indigo-500/20 shadow-indigo-100/50'
          : 'border-slate-200/90 hover:border-slate-300'
      }`}
    >
      {/* Top Banner & Patient Identification */}
      <div className={`p-4 border-b border-slate-100 ${isCurrent ? 'bg-indigo-50/40' : 'bg-slate-50/60'}`}>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold text-sm shadow-xs flex-shrink-0">
              {report.patientName ? report.patientName.slice(0, 1) : <User className="w-4 h-4" />}
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-bold text-slate-900 text-sm tracking-tight flex items-center gap-1.5">
                  {report.patientName}
                </h3>
                <span className="font-mono text-[11px] font-semibold text-slate-500 bg-white px-2 py-0.5 rounded border border-slate-200">
                  {report.patientId}
                </span>
                {isCurrent && (
                  <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-indigo-600 text-white shadow-2xs">
                    작업중
                  </span>
                )}
              </div>
              <div className="text-[11px] text-slate-500 flex items-center gap-1.5 mt-0.5 flex-wrap">
                <span>{report.gender === 'Male' ? '남성' : report.gender === 'Female' ? '여성' : '기타'}</span>
                {report.age && <span>• {report.age}세</span>}
                {report.dateOfBirth && <span className="text-slate-400 font-mono">({report.dateOfBirth})</span>}
                <span>• 담당의: <strong className="text-slate-700 font-semibold">{report.doctor || '미기재'}</strong></span>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-end gap-1 flex-shrink-0">
            <span className={`text-[10.5px] font-bold px-2 py-0.5 rounded-md border ${procMeta.badge}`}>
              {procMeta.label}
            </span>
            {isSigned ? (
              <span className="inline-flex items-center gap-0.5 text-[9.5px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.2 rounded">
                <CheckCircle2 className="w-2.5 h-2.5 text-emerald-600" />
                서명 완료
              </span>
            ) : (
              <span className="text-[9px] text-slate-400 font-medium">
                미서명
              </span>
            )}
          </div>
        </div>
      </div>

      {/* 3 Core Highlight Summary Grid: [최근 방문일] [주요 진단명] [생검 시행 여부] */}
      <div className="p-4 space-y-3 flex-1 bg-white">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {/* 1. 최근 방문일 (Recent Visit Date) */}
          <div className="bg-slate-50/90 border border-slate-200/80 rounded-xl p-3 flex flex-col justify-between">
            <div className="flex items-center justify-between text-slate-500 text-[11px] font-semibold mb-1">
              <span className="flex items-center gap-1.5 text-slate-700">
                <Calendar className="w-3.5 h-3.5 text-indigo-600" />
                <span>최근 방문일</span>
              </span>
              <span className="text-[10px] text-slate-400 font-mono">검사 시행</span>
            </div>
            <div className="flex items-baseline justify-between mt-0.5">
              <span className="text-sm font-black font-mono text-slate-900 tracking-tight">
                {report.examDate || '일자 미기재'}
              </span>
              <span className="text-[10px] font-medium text-slate-500">
                진정: {report.sedation}
              </span>
            </div>
          </div>

          {/* 2. 생검 시행 여부 (Biopsy Performed Status) */}
          <div
            className={`border rounded-xl p-3 flex flex-col justify-between transition-colors ${
              isBiopsyDone
                ? 'bg-purple-50/70 border-purple-200/90'
                : 'bg-slate-50/90 border-slate-200/80'
            }`}
          >
            <div className="flex items-center justify-between text-[11px] font-semibold mb-1">
              <span className={`flex items-center gap-1.5 ${isBiopsyDone ? 'text-purple-900 font-bold' : 'text-slate-700'}`}>
                <Scissors className={`w-3.5 h-3.5 ${isBiopsyDone ? 'text-purple-600' : 'text-slate-400'}`} />
                <span>생검 시행 여부</span>
              </span>
              <span
                className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                  isBiopsyDone
                    ? 'bg-purple-600 text-white shadow-2xs'
                    : 'bg-slate-200 text-slate-600'
                }`}
              >
                {isBiopsyDone ? '시행 (O)' : '미시행 (X)'}
              </span>
            </div>

            <div className="mt-0.5 flex items-center justify-between text-xs">
              {isBiopsyDone ? (
                <div className="flex items-center gap-1 text-[11px] font-bold text-purple-900 flex-wrap">
                  <span>총 {report.biopsyCount}점 채취</span>
                  <span className="text-purple-400">•</span>
                  <span>검체 {report.biopsyBottles.length || 1}병 분리</span>
                </div>
              ) : (
                <span className="text-[11px] text-slate-400 font-medium">
                  조직 생검 없음 (단순 관찰)
                </span>
              )}
            </div>
          </div>
        </div>

        {/* 3. 주요 진단명 (Primary Diagnosis) */}
        <div className="bg-indigo-50/30 border border-indigo-100/90 rounded-xl p-3">
          <div className="flex items-center justify-between text-[11px] font-bold text-indigo-950 mb-1.5">
            <span className="flex items-center gap-1.5">
              <Stethoscope className="w-3.5 h-3.5 text-indigo-600" />
              <span>주요 진단명</span>
            </span>
            {report.isAiAssisted && (
              <span className="inline-flex items-center gap-1 text-[9px] font-bold text-purple-700 bg-purple-50 px-1.5 py-0.2 rounded border border-purple-200">
                <Sparkles className="w-2.5 h-2.5 text-purple-600" /> AI 생성 반영
              </span>
            )}
          </div>

          <div className="space-y-1">
            {diagnosisLines.length > 0 ? (
              diagnosisLines.map((line, idx) => (
                <div
                  key={idx}
                  className="text-xs font-semibold text-slate-800 leading-snug flex items-start gap-1.5"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-1.5 flex-shrink-0" />
                  <span className="flex-1">{line}</span>
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-400 italic">진단명이 기재되지 않았습니다.</p>
            )}
          </div>
        </div>

        {/* Findings Summary Snapshot */}
        <div className="flex items-center justify-between text-[11px] text-slate-500 pt-0.5 px-0.5">
          <div className="flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-slate-400" />
            <span>관찰 소견 <strong className="text-slate-800 font-semibold">{report.findingsCount}</strong>건</span>
          </div>
          <span className="truncate max-w-[200px] text-[10.5px] text-slate-400" title={report.findingsSummary}>
            {report.findingsSummary || '소견 요약 없음'}
          </span>
        </div>

        {/* Expandable Details Drawer */}
        {isExpanded && (
          <div className="pt-2 border-t border-slate-100 space-y-2.5 text-xs animate-in fade-in duration-150">
            {report.indication && (
              <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                <span className="text-[10px] font-bold text-slate-500 block mb-0.5">
                  임상 적응증 (Indication)
                </span>
                <p className="text-slate-800 text-[11px] leading-relaxed">
                  {report.indication}
                </p>
              </div>
            )}

            {report.clinicalSummary && (
              <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                <span className="text-[10px] font-bold text-slate-500 block mb-0.5">
                  종합 소견 요약 (Clinical Summary)
                </span>
                <p className="text-slate-800 text-[11px] leading-relaxed whitespace-pre-wrap">
                  {report.clinicalSummary}
                </p>
              </div>
            )}

            {report.recommendation && (
              <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                <span className="text-[10px] font-bold text-slate-500 block mb-0.5">
                  권고사항 (Recommendations)
                </span>
                <p className="text-slate-800 text-[11px] leading-relaxed whitespace-pre-wrap">
                  {report.recommendation}
                </p>
              </div>
            )}

            {isBiopsyDone && report.biopsyBottles.length > 0 && (
              <div className="p-2.5 rounded-lg bg-purple-50/70 border border-purple-100">
                <span className="text-[10.5px] font-bold text-purple-900 flex items-center gap-1 mb-1.5">
                  <Scissors className="w-3 h-3 text-purple-600" />
                  병리 검체 병 라벨 ({report.biopsyBottles.length}개 병)
                </span>
                <div className="flex flex-wrap gap-1">
                  {report.biopsyBottles.map((bottle, idx) => (
                    <span
                      key={idx}
                      className="text-[10px] font-mono font-bold bg-white text-purple-900 border border-purple-200 px-2 py-0.5 rounded shadow-2xs"
                    >
                      {bottle}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Card Footer & Action Buttons */}
      <div className="p-3 bg-slate-50/80 border-t border-slate-100 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setIsExpanded(prev => !prev)}
          className="text-[11px] font-medium text-slate-500 hover:text-slate-800 flex items-center gap-0.5 px-2 py-1 rounded hover:bg-slate-200/50 transition-colors cursor-pointer"
        >
          {isExpanded ? (
            <>
              <ChevronUp className="w-3.5 h-3.5" />
              <span>상세 닫기</span>
            </>
          ) : (
            <>
              <ChevronDown className="w-3.5 h-3.5" />
              <span>상세 보기</span>
            </>
          )}
        </button>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onSelect}
            className="flex items-center gap-1 bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer shadow-xs active:scale-97"
            title="이 환자의 결과지를 작성 화면으로 불러옵니다"
          >
            <span>차트 불러오기</span>
            <ArrowRight className="w-3 h-3" />
          </button>

          <button
            type="button"
            onClick={onPreview}
            className="p-1.5 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-lg text-xs font-semibold transition-all cursor-pointer shadow-2xs active:scale-97"
            title="A4 표준 서식 미리보기"
          >
            <FileText className="w-3.5 h-3.5 text-indigo-600" />
          </button>

          <button
            type="button"
            onClick={onDownloadPdf}
            className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg text-xs font-bold transition-all cursor-pointer shadow-2xs active:scale-97"
            title="A4 PDF 파일로 즉시 다운로드"
          >
            <FileDown className="w-3.5 h-3.5 text-rose-600" />
          </button>

          <button
            type="button"
            onClick={onDelete}
            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
            title="저장 목록에서 삭제"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
