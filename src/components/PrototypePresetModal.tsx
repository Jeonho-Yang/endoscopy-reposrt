import React, { useState } from 'react';
import { 
  X, 
  Sparkles, 
  Check, 
  Trash2, 
  Plus, 
  RotateCcw, 
  CheckCircle2, 
  SlidersHorizontal, 
  Scissors, 
  Layers, 
  Bookmark, 
  Star,
  FilePlus,
  Info
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ProcedureType, FindingAttributes, getFindingTypesForProcedure, getFindingConfig } from '../mstData';
import { 
  FindingPrototype, 
  getStoredPrototypes, 
  updatePrototype, 
  deletePrototype, 
  resetPrototypesToSystemDefaults 
} from '../utils/prototypeStorage';

interface PrototypePresetModalProps {
  isOpen: boolean;
  onClose: () => void;
  procedureType: ProcedureType;
  onApplyPrototypeToReport?: (proto: FindingPrototype) => void;
  showToast: (msg: string) => void;
}

export const PrototypePresetModal: React.FC<PrototypePresetModalProps> = ({
  isOpen,
  onClose,
  procedureType: initialProcType,
  onApplyPrototypeToReport,
  showToast,
}) => {
  const [procType, setProcType] = useState<ProcedureType>(initialProcType);
  const [prototypes, setPrototypes] = useState<FindingPrototype[]>(() => getStoredPrototypes());
  const [selectedFindingType, setSelectedFindingType] = useState<string>('Reflux Esophagitis');
  const [editingProto, setEditingProto] = useState<FindingPrototype | null>(null);
  const [isCreatingNew, setIsCreatingNew] = useState<boolean>(false);

  // When procType changes, ensure selectedFindingType is valid
  const availableFindingTypes = getFindingTypesForProcedure(procType);

  const currentFindingType = availableFindingTypes.includes(selectedFindingType)
    ? selectedFindingType
    : availableFindingTypes[0] || 'Normal';

  if (!isOpen) return null;

  const currentPrototypes = prototypes.filter(
    p => p.procedureType === procType && p.findingType === currentFindingType
  );

  const activeCatalog = getFindingConfig(procType, currentFindingType);

  const handleSetDefault = (proto: FindingPrototype) => {
    const updated = updatePrototype({ ...proto, isDefault: true });
    setPrototypes(updated);
    showToast(`[${proto.name}]이(가) ${currentFindingType}의 기본 프로토타입으로 지정되었습니다.`);
  };

  const handleDelete = (id: string, name: string) => {
    if (window.confirm(`'${name}' 프로토타입을 삭제하시겠습니까?`)) {
      const updated = deletePrototype(id);
      setPrototypes(updated);
      if (editingProto?.id === id) setEditingProto(null);
      showToast('프로토타입이 삭제되었습니다.');
    }
  };

  const handleResetDefaults = () => {
    if (window.confirm('모든 프로토타입 설정을 시스템 권장 기본값으로 복원하시겠습니까?')) {
      const reset = resetPrototypesToSystemDefaults();
      setPrototypes(reset);
      setEditingProto(null);
      setIsCreatingNew(false);
      showToast('시스템 표준 프로토타입 기본값으로 복원되었습니다.');
    }
  };

  const handleStartCreateNew = () => {
    const newAttrs: FindingAttributes = { ...activeCatalog.defaultAttributes };
    const newProto: FindingPrototype = {
      id: `proto-custom-${Date.now()}`,
      procedureType: procType,
      findingType: currentFindingType,
      name: `${currentFindingType} 사용자 프리셋`,
      description: 'Custom prototype preset',
      attributes: newAttrs,
      isDefault: currentPrototypes.length === 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setEditingProto(newProto);
    setIsCreatingNew(true);
  };

  const handleSaveEditingProto = () => {
    if (!editingProto) return;
    if (!editingProto.name.trim()) {
      showToast('프로토타입 명칭을 입력해 주세요.');
      return;
    }
    const updated = updatePrototype(editingProto);
    setPrototypes(updated);
    setEditingProto(null);
    setIsCreatingNew(false);
    showToast(`[${editingProto.name}] 프로토타입이 저장되었습니다.`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs">
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 12 }}
        className="bg-white rounded-3xl shadow-2xl border border-slate-200/90 w-full max-w-4xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/80 shrink-0">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 text-white p-2.5 rounded-xl shadow-xs">
              <Bookmark className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-slate-900">소견 프로토타입 기본값 설정</h2>
                <span className="text-[11px] font-extrabold bg-indigo-50 text-indigo-700 border border-indigo-200 px-2 py-0.5 rounded-full">
                  MST 3.0 Defaults
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                자주 사용하는 소견별 MST 속성을 프로토타입으로 지정하여 원클릭으로 기본값을 적용합니다.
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

        {/* Procedure Selector Tab Bar */}
        <div className="px-6 py-2.5 border-b border-slate-100 bg-white flex items-center justify-between gap-3 flex-wrap shrink-0">
          <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl text-xs font-bold">
            {(['EGD', 'Colonoscopy', 'Sigmoidoscopy'] as ProcedureType[]).map(pType => (
              <button
                key={pType}
                type="button"
                onClick={() => {
                  setProcType(pType);
                  const newAvailable = getFindingTypesForProcedure(pType);
                  setSelectedFindingType(newAvailable[0] || 'Normal');
                  setEditingProto(null);
                  setIsCreatingNew(false);
                }}
                className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                  procType === pType
                    ? 'bg-white text-indigo-700 shadow-2xs font-extrabold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {pType === 'EGD' ? '위내시경 (EGD)' : pType === 'Colonoscopy' ? '대장내시경 (Colonoscopy)' : '구불결장경 (Sigmoid)'}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleResetDefaults}
            className="flex items-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-rose-600 px-2 py-1 rounded-md hover:bg-rose-50 transition-colors cursor-pointer"
            title="시스템 권장 기본값으로 전체 복원"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>표준 기본값 복원</span>
          </button>
        </div>

        {/* Modal Main Body (2 Columns) */}
        <div className="flex flex-col md:flex-row flex-1 overflow-hidden min-h-[380px]">
          {/* Left Column: Finding Types List */}
          <div className="w-full md:w-64 border-r border-slate-100 bg-slate-50/50 p-3 overflow-y-auto shrink-0 space-y-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-2 py-1 block">
              소견 분류 선택 ({availableFindingTypes.length}개)
            </span>
            {availableFindingTypes.map(fType => {
              const cfg = getFindingConfig(procType, fType);
              const protoCount = prototypes.filter(
                p => p.procedureType === procType && p.findingType === fType
              ).length;
              const isSelected = fType === currentFindingType;

              return (
                <button
                  key={fType}
                  type="button"
                  onClick={() => {
                    setSelectedFindingType(fType);
                    setEditingProto(null);
                    setIsCreatingNew(false);
                  }}
                  className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold transition-all flex items-center justify-between gap-2 cursor-pointer ${
                    isSelected
                      ? 'bg-indigo-600 text-white shadow-xs font-bold'
                      : 'text-slate-700 hover:bg-slate-200/60'
                  }`}
                >
                  <span className="truncate">{cfg.label}</span>
                  {protoCount > 0 && (
                    <span
                      className={`text-[10px] font-bold px-1.5 py-0.2 rounded-full ${
                        isSelected ? 'bg-indigo-800 text-white' : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {protoCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Right Column: Prototypes of Selected Finding Type */}
          <div className="flex-1 p-5 overflow-y-auto space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 flex-wrap gap-2">
              <div>
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <span>{activeCatalog.label}</span>
                  <span className="text-xs font-normal text-slate-500">
                    등록된 프로토타입 {currentPrototypes.length}개
                  </span>
                </h3>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  이 소견을 선택했을 때 자동으로 채워질 기본 속성을 지정하거나 추가할 수 있습니다.
                </p>
              </div>

              {!isCreatingNew && (
                <button
                  type="button"
                  onClick={handleStartCreateNew}
                  className="flex items-center gap-1.5 text-xs font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 px-3 py-1.5 rounded-xl transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>새 프로토타입 추가</span>
                </button>
              )}
            </div>

            {/* Inline Editor Form (Create New or Edit Existing) */}
            {editingProto && (
              <div className="p-4 rounded-2xl border-2 border-indigo-200 bg-indigo-50/30 space-y-3.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-indigo-900 flex items-center gap-1.5">
                    <SlidersHorizontal className="w-3.5 h-3.5 text-indigo-600" />
                    <span>{isCreatingNew ? '새 프로토타입 프리셋 정의' : '프로토타입 수정'}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingProto(null);
                      setIsCreatingNew(false);
                    }}
                    className="text-xs text-slate-400 hover:text-slate-600 font-bold"
                  >
                    취소
                  </button>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-600">프로토타입 명칭 (프리셋 이름)</label>
                  <input
                    type="text"
                    value={editingProto.name}
                    onChange={(e) => setEditingProto({ ...editingProto, name: e.target.value })}
                    className="w-full px-3 py-1.5 rounded-xl border border-slate-200 text-xs bg-white focus:ring-2 focus:ring-indigo-500 outline-none font-semibold"
                    placeholder="예: 역류성 식도염 LA Grade A (표준)"
                  />
                </div>

                {/* Attribute Selectors */}
                <div className="space-y-2 pt-1">
                  <label className="text-[11px] font-bold text-slate-600 block">
                    기본 MST 세부 속성 (Attributes) 값 설정:
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {activeCatalog.attributeConfigs.map(cfg => {
                      const curVal = editingProto.attributes[cfg.key] || cfg.options[0] || '';
                      return (
                        <div key={cfg.key} className="space-y-1">
                          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                            {cfg.label}
                          </label>
                          <select
                            value={curVal}
                            onChange={(e) => {
                              setEditingProto({
                                ...editingProto,
                                attributes: {
                                  ...editingProto.attributes,
                                  [cfg.key]: e.target.value,
                                },
                              });
                            }}
                            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs text-slate-800 focus:ring-2 focus:ring-indigo-500 outline-none font-medium truncate"
                          >
                            {cfg.options.map(opt => (
                              <option key={opt} value={opt}>{opt}</option>
                            ))}
                          </select>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Default checkbox */}
                <div className="flex items-center justify-between pt-2 border-t border-indigo-100">
                  <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-700">
                    <input
                      type="checkbox"
                      checked={editingProto.isDefault}
                      onChange={(e) => setEditingProto({ ...editingProto, isDefault: e.target.checked })}
                      className="rounded text-indigo-600 focus:ring-indigo-500 w-4 h-4"
                    />
                    <span>이 설정을 {currentFindingType}의 대표 기본값으로 지정</span>
                  </label>

                  <button
                    type="button"
                    onClick={handleSaveEditingProto}
                    className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-1.5 rounded-xl text-xs font-bold shadow-xs transition-colors cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>저장 완료</span>
                  </button>
                </div>
              </div>
            )}

            {/* Prototypes Cards List */}
            {currentPrototypes.length === 0 ? (
              <div className="py-10 text-center border-2 border-dashed border-slate-200 rounded-2xl">
                <Info className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                <p className="text-xs font-semibold text-slate-600">등록된 프로토타입이 없습니다.</p>
                <p className="text-[11px] text-slate-400 mt-1">상단의 '새 프로토타입 추가'를 눌러 기본값을 만들어보세요.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {currentPrototypes.map(proto => (
                  <div
                    key={proto.id}
                    className={`p-4 rounded-2xl border transition-all ${
                      proto.isDefault
                        ? 'bg-gradient-to-r from-indigo-50/70 to-purple-50/40 border-indigo-200 shadow-2xs'
                        : 'bg-white border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <strong className="text-xs font-bold text-slate-900">{proto.name}</strong>
                          {proto.isDefault ? (
                            <span className="text-[10px] font-extrabold bg-indigo-600 text-white px-2 py-0.5 rounded-full flex items-center gap-1 shadow-2xs">
                              <Star className="w-2.5 h-2.5 fill-current" />
                              대표 기본값
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleSetDefault(proto)}
                              className="text-[10.5px] font-semibold text-slate-500 hover:text-indigo-600 bg-slate-100 hover:bg-indigo-50 px-2 py-0.5 rounded-full transition-colors cursor-pointer flex items-center gap-1"
                            >
                              <Star className="w-2.5 h-2.5" />
                              기본값으로 지정
                            </button>
                          )}
                        </div>
                        {proto.description && (
                          <p className="text-[11px] text-slate-500 mt-1">{proto.description}</p>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {onApplyPrototypeToReport && (
                          <button
                            type="button"
                            onClick={() => {
                              onApplyPrototypeToReport(proto);
                              onClose();
                            }}
                            className="flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
                            title="현재 결과지에 이 프로토타입 소견을 새로 추가합니다"
                          >
                            <FilePlus className="w-3.5 h-3.5" />
                            <span>소견 추가</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setEditingProto(proto);
                            setIsCreatingNew(false);
                          }}
                          className="text-[11px] font-semibold text-slate-600 hover:text-indigo-600 bg-slate-100 hover:bg-slate-200 px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
                        >
                          편집
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(proto.id, proto.name)}
                          className="p-1 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors cursor-pointer"
                          title="삭제"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Attributes preview pill list */}
                    <div className="mt-3 pt-2.5 border-t border-slate-100/80 flex flex-wrap gap-1.5">
                      {Object.entries(proto.attributes).map(([k, v]) => (
                        <span
                          key={k}
                          className="inline-flex items-center gap-1 text-[10.5px] font-medium bg-white px-2 py-0.5 rounded-md border border-slate-200 text-slate-700"
                        >
                          <span className="text-slate-400 font-semibold">{k}:</span>
                          <span className="font-bold text-slate-800">{String(v)}</span>
                        </span>
                      ))}
                      {proto.biopsy?.performed && (
                        <span className="inline-flex items-center gap-1 text-[10.5px] font-bold bg-purple-50 text-purple-700 px-2 py-0.5 rounded-md border border-purple-200">
                          <Scissors className="w-2.5 h-2.5" />
                          <span>생검 기본 포함 ({proto.biopsy.interventionType})</span>
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3.5 border-t border-slate-100 bg-slate-50/90 flex items-center justify-between shrink-0">
          <span className="text-[11px] text-slate-400">
            * 소견 카드에서 '기본값 적용'을 누르면 위에서 지정한 대표 기본값이 즉시 적용됩니다.
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-900 text-white transition-colors cursor-pointer shadow-xs"
          >
            확인 및 닫기
          </button>
        </div>
      </motion.div>
    </div>
  );
};
