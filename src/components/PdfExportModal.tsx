import React, { useState } from 'react';
import { 
  FileDown, 
  Printer, 
  X, 
  Check, 
  Loader2, 
  FileText, 
  CheckCircle2, 
  QrCode, 
  Settings2,
  AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface PdfExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  patientName: string;
  patientId: string;
  examDate: string;
  procedureType: string;
  findingCount: number;
  biopsyCount: number;
  includeQr: boolean;
  onToggleIncludeQr: (include: boolean) => void;
  onDownloadPdf: (customFileName?: string) => Promise<void>;
  onPrintSystem: () => void;
  isGeneratingPdf: boolean;
}

export const PdfExportModal: React.FC<PdfExportModalProps> = ({
  isOpen,
  onClose,
  patientName,
  patientId,
  examDate,
  procedureType,
  findingCount,
  biopsyCount,
  includeQr,
  onToggleIncludeQr,
  onDownloadPdf,
  onPrintSystem,
  isGeneratingPdf,
}) => {
  const defaultFileName = `내시경결과지_${patientName || '환자'}_${procedureType}_${examDate || new Date().toISOString().slice(0, 10)}.pdf`;
  const [customFileName, setCustomFileName] = useState(defaultFileName);
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  if (!isOpen) return null;

  const handleDownload = async () => {
    try {
      setDownloadSuccess(false);
      await onDownloadPdf(customFileName);
      setDownloadSuccess(true);
      setTimeout(() => setDownloadSuccess(false), 3000);
    } catch (e) {
      // Error handled by parent
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <motion.div 
        initial={{ opacity: 0, scale: 0.96, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 8 }}
        className="bg-white rounded-3xl shadow-2xl border border-slate-100 max-w-lg w-full overflow-hidden flex flex-col"
      >
        {/* Header */}
        <div className="px-6 py-4 bg-gradient-to-r from-indigo-900 via-indigo-800 to-indigo-950 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-white/10 rounded-xl">
              <FileDown className="w-5 h-5 text-indigo-200" />
            </div>
            <div>
              <h3 className="font-bold text-base text-white">결과지 PDF 출력 및 저장</h3>
              <p className="text-[11px] text-indigo-200">표준 A4 규격 의무기록용 내시경 결과보고서</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 text-indigo-200 hover:text-white hover:bg-white/10 rounded-xl transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5 overflow-y-auto max-h-[75vh]">
          {/* Document Summary Card */}
          <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4">
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-indigo-600" />
              출력 대상 보고서 정보
            </div>
            <div className="grid grid-cols-2 gap-y-2 text-xs">
              <div>
                <span className="text-slate-400">환자명:</span>{' '}
                <strong className="text-slate-800 font-bold">{patientName || '미입력'}</strong>
                {patientId && <span className="text-slate-500 font-mono text-[11px] ml-1">({patientId})</span>}
              </div>
              <div>
                <span className="text-slate-400">검사 일자:</span>{' '}
                <strong className="text-slate-800 font-bold">{examDate || '-'}</strong>
              </div>
              <div>
                <span className="text-slate-400">검사 종류:</span>{' '}
                <span className="font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-md border border-indigo-200/60 text-[11px]">
                  {procedureType}
                </span>
              </div>
              <div>
                <span className="text-slate-400">소견 / 생검:</span>{' '}
                <strong className="text-slate-800">{findingCount}개소</strong>
                {biopsyCount > 0 && <span className="text-purple-600 font-bold ml-1">(생검 {biopsyCount}건)</span>}
              </div>
            </div>
          </div>

          {/* Export Method Choice */}
          <div className="space-y-3">
            <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
              출력 및 저장 방식 선택
            </label>

            {/* Option 1: Direct PDF file download */}
            <div 
              onClick={!isGeneratingPdf ? handleDownload : undefined}
              className={`p-4 rounded-2xl border-2 transition-all cursor-pointer relative flex items-start gap-3.5 ${
                downloadSuccess 
                  ? 'border-emerald-500 bg-emerald-50/50'
                  : 'border-indigo-500/80 bg-indigo-50/30 hover:border-indigo-600 hover:bg-indigo-50/50 shadow-2xs'
              }`}
            >
              <div className="p-2.5 rounded-xl bg-indigo-600 text-white shrink-0 mt-0.5 shadow-xs">
                {isGeneratingPdf ? (
                  <Loader2 className="w-5 h-5 animate-spin text-white" />
                ) : downloadSuccess ? (
                  <Check className="w-5 h-5 text-white" />
                ) : (
                  <FileDown className="w-5 h-5 text-white" />
                )}
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
                    A4 PDF 파일 다운로드 (Direct PDF)
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800">
                      추천
                    </span>
                  </h4>
                </div>
                <p className="text-xs text-slate-600 mt-1">
                  고해상도(300 DPI) 벡터 래스터 변환으로 선명한 A4 PDF 파일을 즉시 저장합니다. 별도 브라우저 프린터 설정이 필요 없습니다.
                </p>
                {isGeneratingPdf && (
                  <div className="mt-2.5 flex items-center gap-2 text-xs font-bold text-indigo-700">
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>A4 PDF 문서 렌더링 및 페이지 구성 중...</span>
                  </div>
                )}
                {downloadSuccess && (
                  <div className="mt-2 text-xs font-bold text-emerald-700 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>PDF 다운로드가 완료되었습니다!</span>
                  </div>
                )}
              </div>
            </div>

            {/* Option 2: System Print Dialog */}
            <div 
              onClick={() => {
                onClose();
                onPrintSystem();
              }}
              className="p-4 rounded-2xl border border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50 transition-all cursor-pointer flex items-start gap-3.5 shadow-2xs"
            >
              <div className="p-2.5 rounded-xl bg-slate-100 text-slate-700 shrink-0 mt-0.5 border border-slate-200">
                <Printer className="w-5 h-5 text-slate-700" />
              </div>
              <div className="flex-1">
                <h4 className="font-bold text-sm text-slate-900">
                  시스템 인쇄 대화상자 (브라우저 PDF로 저장 / 프린터 출력)
                </h4>
                <p className="text-xs text-slate-500 mt-1">
                  웹 브라우저의 기본 인쇄 창을 열어 실제 프린터로 출력하거나 시스템 드라이버를 통해 PDF로 저장합니다.
                </p>
              </div>
            </div>
          </div>

          {/* Options & Filename */}
          <div className="pt-2 border-t border-slate-100 space-y-3">
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                <Settings2 className="w-3.5 h-3.5 text-slate-400" />
                저장 파일명 (File Name)
              </label>
              <input 
                type="text"
                value={customFileName}
                onChange={(e) => setCustomFileName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono font-medium focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
              />
            </div>

            <label className="flex items-center gap-2.5 cursor-pointer text-xs text-slate-700 select-none bg-slate-50 p-2.5 rounded-xl border border-slate-200/70">
              <input 
                type="checkbox"
                checked={includeQr}
                onChange={(e) => onToggleIncludeQr(e.target.checked)}
                className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 border-slate-300"
              />
              <span className="flex items-center gap-1.5 font-medium">
                <QrCode className="w-3.5 h-3.5 text-violet-600" />
                결과지 우측 상단에 모바일 조회용 QR 코드 포함
              </span>
            </label>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
          <span className="text-[11px] text-slate-400">
            A4 세로 (210×297mm) 의료 결과지 규격
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-200/60 transition-colors"
            >
              닫기
            </button>
            <button
              onClick={handleDownload}
              disabled={isGeneratingPdf}
              className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2 rounded-xl text-xs font-bold transition-all shadow-xs active:scale-98 disabled:opacity-50"
            >
              {isGeneratingPdf ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  PDF 생성 중...
                </>
              ) : (
                <>
                  <FileDown className="w-3.5 h-3.5" />
                  PDF 다운로드
                </>
              )}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
