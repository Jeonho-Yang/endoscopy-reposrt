import React, { useRef, useState, useEffect } from 'react';
import {
  PenTool,
  RotateCcw,
  Check,
  BookmarkCheck,
  FolderOpen,
  Stamp,
  UserCheck
} from 'lucide-react';

interface SignaturePadProps {
  signature?: string;
  signerRole?: 'physician' | 'patient';
  signedAt?: string;
  doctorName?: string;
  patientName?: string;
  onSaveSignature: (dataUrl: string, role: 'physician' | 'patient') => void;
  onClearSignature: () => void;
  onRoleChange: (role: 'physician' | 'patient') => void;
  onSaveAsDefault?: (signatureDataUrl: string) => void;
  onLoadDefault?: () => void;
  onRemoveDefault?: () => void;
  hasDefaultSignature?: boolean;
}

export const SignaturePad: React.FC<SignaturePadProps> = ({
  signature,
  signerRole = 'physician',
  signedAt,
  doctorName,
  patientName,
  onSaveSignature,
  onClearSignature,
  onRoleChange,
  onSaveAsDefault,
  onLoadDefault,
  onRemoveDefault,
  hasDefaultSignature = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawing = useRef(false);
  const [hasDrawn, setHasDrawn] = useState(Boolean(signature));

  // Sync external signature changes to canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (signature) {
      const img = new Image();
      img.onload = () => {
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        setHasDrawn(true);
      };
      img.src = signature;
    } else {
      setHasDrawn(false);
    }
  }, [signature]);

  const getCoordinates = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) * (canvas.width / rect.width),
      y: (e.clientY - rect.top) * (canvas.height / rect.height),
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    isDrawing.current = true;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { x, y } = getCoordinates(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.8;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { x, y } = getCoordinates(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing.current) return;
    isDrawing.current = false;
    const canvas = canvasRef.current;
    if (!canvas) return;
    setHasDrawn(true);
    const dataUrl = canvas.toDataURL('image/png');
    onSaveSignature(dataUrl, signerRole);
  };

  const handleClear = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    setHasDrawn(false);
    onClearSignature();
  };

  const handleSaveAsDefault = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = signature || (hasDrawn ? canvas.toDataURL('image/png') : '');
    if (!dataUrl) return;
    onSaveAsDefault?.(dataUrl);
  };

  // Generate an instant formal red seal (도장 날인)
  const handleGenerateOfficialSeal = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const name = signerRole === 'physician' 
      ? (doctorName ? doctorName.replace(/\s*(전문의|의사|과장|원장|교수)/g, '') : '전호')
      : (patientName || '수검자');

    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = 38;

    // Draw outer red circular seal border
    ctx.save();
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = '#dc2626'; // Red seal color
    ctx.stroke();

    // Inner ring
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius - 4.5, 0, Math.PI * 2);
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = '#ef4444';
    ctx.stroke();

    // Text in seal
    ctx.fillStyle = '#dc2626';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const cleanName = name.slice(0, 4);
    if (cleanName.length <= 2) {
      ctx.fillText(cleanName, centerX, centerY - 6);
      ctx.font = 'bold 12px sans-serif';
      ctx.fillText('인(印)', centerX, centerY + 10);
    } else if (cleanName.length === 3) {
      ctx.font = 'bold 13px sans-serif';
      ctx.fillText(cleanName.slice(0, 2), centerX, centerY - 7);
      ctx.fillText(cleanName.slice(2) + '인', centerX, centerY + 9);
    } else {
      ctx.font = 'bold 12px sans-serif';
      ctx.fillText(cleanName.slice(0, 2), centerX, centerY - 7);
      ctx.fillText(cleanName.slice(2, 4), centerX, centerY + 8);
    }

    ctx.restore();

    setHasDrawn(true);
    const dataUrl = canvas.toDataURL('image/png');
    onSaveSignature(dataUrl, signerRole);
  };

  const signerDisplay = signerRole === 'physician' 
    ? (doctorName ? `시행의: ${doctorName}` : '시행의사')
    : (patientName ? `수검자: ${patientName}` : '수검자(환자/보호자)');

  return (
    <div className="mt-5 pt-4 border-t border-slate-100">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-2.5">
        <div className="flex items-center gap-2">
          <div className="bg-indigo-50 p-1.5 rounded-lg text-indigo-600">
            <PenTool className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-slate-800 flex items-center gap-2">
              전자 서명 및 날인 (Digital Signature & Seal)
              {hasDrawn && (
                <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200 inline-flex items-center gap-1">
                  <Check className="w-3 h-3" />
                  서명 완료 ({signerRole === 'physician' ? '시행의사' : '환자'})
                </span>
              )}
            </h3>
            <p className="text-[11px] text-slate-400">
              마우스, 터치/펜 직접 서명 또는 정식 도장 날인으로 결과지에 공인 서명합니다.
            </p>
          </div>
        </div>

        {/* Role toggle */}
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs self-start sm:self-auto">
          <button
            type="button"
            onClick={() => onRoleChange('physician')}
            className={`px-3 py-1 rounded-lg font-semibold transition-all cursor-pointer ${
              signerRole === 'physician' 
                ? 'bg-white shadow-xs text-indigo-600' 
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            시행의사 (Physician)
          </button>
          <button
            type="button"
            onClick={() => onRoleChange('patient')}
            className={`px-3 py-1 rounded-lg font-semibold transition-all cursor-pointer ${
              signerRole === 'patient' 
                ? 'bg-white shadow-xs text-indigo-600' 
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            수검자/환자 (Patient)
          </button>
        </div>
      </div>

      <div className="relative border border-slate-200/90 rounded-2xl bg-white overflow-hidden shadow-2xs hover:border-indigo-300 transition-colors">
        {/* Placeholder Watermark */}
        {!hasDrawn && (
          <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center text-slate-300 select-none">
            <PenTool className="w-6 h-6 mb-1 opacity-40 text-slate-400" />
            <span className="text-xs font-medium">[{signerDisplay}] 서명란 • 직접 서명하거나 우측 [전자 직인 생성]을 누르세요</span>
            <div className="w-48 border-b border-dashed border-slate-200 mt-2"></div>
          </div>
        )}

        <canvas
          ref={canvasRef}
          width={540}
          height={130}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          className="w-full h-28 touch-none bg-transparent cursor-crosshair block"
        />

        {/* Canvas Toolbar overlay */}
        <div className="px-3.5 py-2.5 bg-slate-50/90 border-t border-slate-100 flex items-center justify-between text-xs flex-wrap gap-2">
          <div className="flex items-center gap-2 flex-wrap text-[11px] text-slate-500 font-medium">
            <span>
              서명 주체: <strong className="text-slate-700">{signerDisplay}</strong>
              {signedAt && <span className="ml-2 font-mono text-slate-500">({signedAt})</span>}
            </span>
            {hasDefaultSignature && signerRole === 'physician' && (
              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-indigo-700 bg-indigo-50 border border-indigo-200/80 px-2 py-0.5 rounded-full" title="로컬 스토리지에 저장된 시행의사 기본 서명이 등록되어 있습니다">
                <Check className="w-2.5 h-2.5 text-indigo-600" />
                기본 서명 등록됨
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {/* Quick Digital Seal Stamp */}
            <button
              type="button"
              onClick={handleGenerateOfficialSeal}
              className="text-[11px] font-semibold text-rose-700 hover:text-rose-800 bg-rose-50 hover:bg-rose-100 border border-rose-200/80 px-2.5 py-1 rounded-lg transition-all flex items-center gap-1.5 active:scale-97 cursor-pointer shadow-2xs"
              title="의사명/환자명이 새겨진 정식 전자 인장(도장)을 자동 생성합니다"
            >
              <Stamp className="w-3.5 h-3.5 text-rose-600" />
              전자 직인 생성 (Stamp)
            </button>

            {/* Save as Default button */}
            {hasDrawn && onSaveAsDefault && signerRole === 'physician' && (
              <button
                type="button"
                onClick={handleSaveAsDefault}
                className="text-[11px] font-bold text-indigo-700 hover:text-indigo-800 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200/80 px-2.5 py-1 rounded-lg transition-all flex items-center gap-1.5 active:scale-97 cursor-pointer shadow-2xs"
                title="현재 서명을 시행의사 기본 서명으로 저장합니다. 새 결과지 작성 시 자동으로 적용됩니다."
              >
                <BookmarkCheck className="w-3.5 h-3.5 text-indigo-600" />
                기본 서명으로 저장
              </button>
            )}

            {/* Load Default button */}
            {hasDefaultSignature && onLoadDefault && signerRole === 'physician' && (
              <button
                type="button"
                onClick={onLoadDefault}
                className="text-[11px] font-semibold text-slate-700 hover:text-indigo-700 bg-white hover:bg-slate-100 border border-slate-200 px-2.5 py-1 rounded-lg transition-all flex items-center gap-1.5 active:scale-97 cursor-pointer shadow-2xs"
                title="저장된 시행의사 기본 서명을 불러옵니다"
              >
                <FolderOpen className="w-3.5 h-3.5 text-slate-500" />
                기본 서명 불러오기
              </button>
            )}

            {/* Remove default button */}
            {hasDefaultSignature && onRemoveDefault && signerRole === 'physician' && (
              <button
                type="button"
                onClick={onRemoveDefault}
                className="text-[10px] text-slate-400 hover:text-rose-600 hover:bg-rose-50 px-1.5 py-1 rounded-md transition-colors cursor-pointer"
                title="등록된 기본 서명을 삭제합니다"
              >
                기본 삭제
              </button>
            )}

            {/* Clear button */}
            {hasDrawn && (
              <button
                type="button"
                onClick={handleClear}
                className="text-[11px] font-semibold text-rose-600 hover:text-rose-700 hover:bg-rose-50 px-2 py-1 rounded-lg transition-colors flex items-center gap-1 active:scale-97 cursor-pointer"
                title="서명을 지우고 다시 작성합니다"
              >
                <RotateCcw className="w-3 h-3" />
                서명 지우기
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
