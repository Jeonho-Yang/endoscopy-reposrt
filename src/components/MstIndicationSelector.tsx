import React, { useState, useRef, useEffect } from 'react';
import { 
  ChevronDown, 
  Sparkles, 
  Check, 
  Search, 
  Tag, 
  Plus, 
  HelpCircle 
} from 'lucide-react';
import { 
  ProcedureType, 
  MST_INDICATIONS_BY_PROCEDURE, 
  MstIndicationItem 
} from '../mstData';

interface MstIndicationSelectorProps {
  procedureType: ProcedureType;
  currentValue: string;
  onSelectIndication: (indicationText: string, mode: 'append' | 'replace') => void;
}

export const MstIndicationSelector: React.FC<MstIndicationSelectorProps> = ({
  procedureType,
  currentValue,
  onSelectIndication,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);

  const indications = MST_INDICATIONS_BY_PROCEDURE[procedureType] || [];

  // Group by category
  const categories = React.useMemo(() => {
    const map: Record<string, MstIndicationItem[]> = {};
    indications.forEach(item => {
      const q = searchQuery.toLowerCase();
      if (
        !q || 
        item.labelKo.toLowerCase().includes(q) || 
        item.labelEn.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      ) {
        if (!map[item.category]) map[item.category] = [];
        map[item.category].push(item);
      }
    });
    return map;
  }, [indications, searchQuery]);

  // Click outside to close
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleItemClick = (item: MstIndicationItem) => {
    const textToInsert = `${item.labelKo} (${item.labelEn})`;
    if (!currentValue.trim()) {
      onSelectIndication(textToInsert, 'replace');
    } else {
      // If already present, don't duplicate
      if (currentValue.includes(item.labelKo)) {
        setIsOpen(false);
        return;
      }
      onSelectIndication(textToInsert, 'append');
    }
    setIsOpen(false);
  };

  // Quick 4 presets for immediate 1-click badge
  const quickBadges = indications.slice(0, 4);

  return (
    <div className="relative" ref={dropdownRef}>
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
            검사 적응증 / 주소 (Indication / Chief Complaint)
          </span>
          <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200">
            MST 3.0 연동
          </span>
        </div>

        {/* Dropdown toggle button */}
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-700 hover:text-indigo-900 bg-indigo-50 hover:bg-indigo-100/80 px-2.5 py-1 rounded-lg border border-indigo-200 transition-all shadow-2xs active:scale-98"
        >
          <Tag className="w-3 h-3 text-indigo-600" />
          <span>MST 적응증 드롭다운 선택</span>
          <ChevronDown className={`w-3 h-3 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
        </button>
      </div>

      {/* Quick 1-click Badges */}
      <div className="flex flex-wrap items-center gap-1.5 mb-2">
        <span className="text-[10px] text-slate-400 font-semibold mr-1">빠른 선택:</span>
        {quickBadges.map((badge) => {
          const isSelected = currentValue.includes(badge.labelKo);
          return (
            <button
              key={badge.id}
              type="button"
              onClick={() => handleItemClick(badge)}
              className={`text-[11px] px-2 py-0.5 rounded-full border transition-all flex items-center gap-1 ${
                isSelected
                  ? 'bg-indigo-100 text-indigo-800 border-indigo-300 font-bold'
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-indigo-50 hover:text-indigo-700 hover:border-indigo-200'
              }`}
            >
              {isSelected ? <Check className="w-2.5 h-2.5 text-indigo-700" /> : <Plus className="w-2.5 h-2.5 text-slate-400" />}
              <span>{badge.labelKo.split('/')[0].trim()}</span>
            </button>
          );
        })}
      </div>

      {/* Dropdown menu */}
      {isOpen && (
        <div className="absolute left-0 right-0 top-full mt-1 z-30 bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
          <div className="p-2.5 border-b border-slate-100 bg-slate-50/80 flex items-center gap-2">
            <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <input 
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`${procedureType} 적응증 검색 (예: 검진, 출혈, 궤양, 빈혈...)`}
              className="w-full bg-transparent text-xs outline-none text-slate-800 placeholder:text-slate-400"
              autoFocus
            />
            {searchQuery && (
              <button 
                type="button"
                onClick={() => setSearchQuery('')}
                className="text-[10px] text-slate-400 hover:text-slate-600 px-1"
              >
                지우기
              </button>
            )}
          </div>

          <div className="max-h-64 overflow-y-auto p-2 space-y-3">
            {Object.keys(categories).length === 0 ? (
              <div className="py-6 text-center text-xs text-slate-400 italic">
                검색 결과가 없습니다.
              </div>
            ) : (
              (Object.entries(categories) as [string, MstIndicationItem[]][]).map(([category, items]) => (
                <div key={category} className="space-y-1">
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-2 py-0.5">
                    {category}
                  </div>
                  <div className="space-y-0.5">
                    {items.map((item) => {
                      const isSelected = currentValue.includes(item.labelKo);
                      return (
                        <div
                          key={item.id}
                          onClick={() => handleItemClick(item)}
                          className={`w-full text-left px-2.5 py-1.5 rounded-xl text-xs transition-colors flex items-center justify-between cursor-pointer group ${
                            isSelected 
                              ? 'bg-indigo-50/80 text-indigo-950 font-semibold' 
                              : 'hover:bg-slate-100 text-slate-700'
                          }`}
                        >
                          <div>
                            <div className="font-medium group-hover:text-indigo-700 transition-colors">
                              {item.labelKo}
                            </div>
                            <div className="text-[10px] text-slate-400 font-normal">
                              {item.labelEn}
                            </div>
                          </div>
                          {isSelected ? (
                            <span className="text-[10px] font-bold text-indigo-600 bg-indigo-100 px-1.5 py-0.5 rounded">
                              입력됨
                            </span>
                          ) : (
                            <span className="text-[10px] text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity">
                              선택 +
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="p-2 border-t border-slate-100 bg-slate-50 flex items-center justify-between text-[11px] text-slate-500">
            <span>여러 항목을 클릭하여 순차적으로 추가할 수 있습니다.</span>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="text-xs font-bold text-slate-600 hover:text-slate-900 px-2 py-0.5 rounded hover:bg-slate-200/50"
            >
              닫기
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
