import React, { useState, useMemo } from 'react';
import { StoredReport } from '../types/report';
import { PatientSummaryCard } from './PatientSummaryCard';
import {
  Search,
  Filter,
  UserPlus,
  FileSpreadsheet,
  Save,
  Trash2,
  FileText,
  FileDown,
  ExternalLink,
  ChevronRight,
  Scissors,
  CheckCircle2,
  Calendar,
  User,
  Stethoscope,
  Activity,
  Layers,
  Sparkles,
  RefreshCw,
  FolderOpen,
  LayoutGrid,
  Table as TableIcon,
  ArrowUpDown,
  AlertTriangle,
  ListPlus
} from 'lucide-react';

interface SavedReportsTableProps {
  reports: StoredReport[];
  activeReportId?: string;
  onSelectReport: (report: StoredReport) => void;
  onPreviewReport: (report: StoredReport) => void;
  onDownloadPdf: (report: StoredReport) => void;
  onDeleteReport: (id: string, patientName: string) => void;
  onDeleteMultipleReports?: (ids: string[]) => void;
  onNewPatient: () => void;
  onSaveCurrentReport: () => void;
  onExportAllCSV: () => void;
  onOpenPreRegisterModal?: () => void;
}

export const SavedReportsTable: React.FC<SavedReportsTableProps> = ({
  reports,
  activeReportId,
  onSelectReport,
  onPreviewReport,
  onDownloadPdf,
  onDeleteReport,
  onDeleteMultipleReports,
  onNewPatient,
  onSaveCurrentReport,
  onExportAllCSV,
  onOpenPreRegisterModal,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<string>('ALL');
  const [selectedBiopsy, setSelectedBiopsy] = useState<string>('ALL');
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');
  const [sortBy, setSortBy] = useState<'date_desc' | 'date_asc' | 'name' | 'biopsy'>('date_desc');
  const [expandedReportId, setExpandedReportId] = useState<string | null>(null);

  // Selection state for batch operations
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Delete confirmation modal states
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string; patientId?: string; examDate?: string } | null>(null);
  const [isBatchDeleteModalOpen, setIsBatchDeleteModalOpen] = useState(false);

  // Filtered and sorted reports
  const filteredReports = useMemo(() => {
    const list = reports.filter(r => {
      // Procedure type filter
      if (selectedType !== 'ALL' && r.procedureType !== selectedType) {
        return false;
      }
      // Biopsy filter
      if (selectedBiopsy === 'BIOPSY_YES' && r.biopsyCount === 0) {
        return false;
      }
      if (selectedBiopsy === 'BIOPSY_NO' && r.biopsyCount > 0) {
        return false;
      }
      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchName = r.patientName.toLowerCase().includes(q);
        const matchId = r.patientId.toLowerCase().includes(q);
        const matchDoc = r.doctor.toLowerCase().includes(q);
        const matchDiag = r.diagnosis.toLowerCase().includes(q);
        const matchInd = r.indication.toLowerCase().includes(q);
        const matchSummary = (r.clinicalSummary || '').toLowerCase().includes(q);
        const matchDate = r.examDate.includes(q);
        return matchName || matchId || matchDoc || matchDiag || matchInd || matchSummary || matchDate;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'date_desc') {
        return (b.examDate || '').localeCompare(a.examDate || '');
      }
      if (sortBy === 'date_asc') {
        return (a.examDate || '').localeCompare(b.examDate || '');
      }
      if (sortBy === 'name') {
        return a.patientName.localeCompare(b.patientName);
      }
      if (sortBy === 'biopsy') {
        return b.biopsyCount - a.biopsyCount;
      }
      return 0;
    });
  }, [reports, selectedType, selectedBiopsy, searchQuery, sortBy]);

  // Aggregate stats
  const stats = useMemo(() => {
    const total = reports.length;
    const egdCount = reports.filter(r => r.procedureType === 'EGD').length;
    const coloCount = reports.filter(r => r.procedureType === 'Colonoscopy').length;
    const sigCount = reports.filter(r => r.procedureType === 'Sigmoidoscopy').length;
    const biopsyTotal = reports.filter(r => r.biopsyCount > 0).length;
    return { total, egdCount, coloCount, sigCount, biopsyTotal };
  }, [reports]);

  // Multi-select handlers
  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedIds(filteredReports.map(r => r.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleToggleSelectRow = (id: string) => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const handleConfirmSingleDelete = () => {
    if (!deleteTarget) return;
    onDeleteReport(deleteTarget.id, deleteTarget.name);
    setSelectedIds(prev => prev.filter(id => id !== deleteTarget.id));
    setDeleteTarget(null);
  };

  const handleConfirmBatchDelete = () => {
    if (selectedIds.length === 0) return;
    if (onDeleteMultipleReports) {
      onDeleteMultipleReports(selectedIds);
    } else {
      selectedIds.forEach(id => {
        const found = reports.find(r => r.id === id);
        onDeleteReport(id, found?.patientName || '환자');
      });
    }
    setSelectedIds([]);
    setIsBatchDeleteModalOpen(false);
  };

  const getProcedureBadge = (type: string) => {
    switch (type) {
      case 'EGD':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'Colonoscopy':
        return 'bg-purple-50 text-purple-700 border-purple-200';
      case 'Sigmoidoscopy':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header & Action Controls */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="bg-indigo-600 text-white p-2 rounded-xl shadow-xs">
              <FolderOpen className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                저장된 검사 결과지 보관소 (Saved Reports Registry)
                <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                  총 {reports.length}명 저장됨
                </span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                등록된 모든 환자의 내시경 검사 결과 보고서를 검색·조회하고, 즉시 불러와 수정하거나 전자 서명 날인 및 PDF/CSV로 출력할 수 있습니다.
              </p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2.5 flex-wrap">
          {/* Batch delete button when items are selected */}
          {selectedIds.length > 0 && (
            <button
              type="button"
              onClick={() => setIsBatchDeleteModalOpen(true)}
              className="flex items-center gap-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer active:scale-98"
              title="선택한 환자 결과지를 일괄 삭제합니다"
            >
              <Trash2 className="w-4 h-4 text-rose-600" />
              <span>선택 삭제 ({selectedIds.length}건)</span>
            </button>
          )}

          {onOpenPreRegisterModal && (
            <button
              type="button"
              onClick={onOpenPreRegisterModal}
              className="flex items-center gap-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all shadow-xs active:scale-98 cursor-pointer"
              title="검사 전 환자 명단을 먼저 등록합니다"
            >
              <ListPlus className="w-4 h-4 text-indigo-600" />
              <span>+ 환자 먼저 등록</span>
            </button>
          )}

          <button
            type="button"
            onClick={onNewPatient}
            className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl text-xs font-bold transition-all shadow-xs active:scale-98 cursor-pointer"
            title="새로운 환자의 검사 결과지 작성을 시작합니다"
          >
            <UserPlus className="w-4 h-4" />
            <span>+ 새 환자 결과 추가</span>
          </button>

          <button
            type="button"
            onClick={onSaveCurrentReport}
            className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all shadow-xs active:scale-98 cursor-pointer"
            title="현재 서식에 작성 중인 결과지를 저장 목록에 등록/업데이트합니다"
          >
            <Save className="w-4 h-4" />
            <span>현재 결과지 저장</span>
          </button>

          <button
            type="button"
            onClick={onExportAllCSV}
            className="flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200/90 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all active:scale-98 cursor-pointer"
            title="저장된 전체 환자 결과를 엑셀(CSV) 파일로 일괄 다운로드합니다"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
            <span>전체 CSV 내보내기</span>
          </button>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold mb-1">
            <span>전체 저장 결과</span>
            <Activity className="w-4 h-4 text-indigo-600" />
          </div>
          <p className="text-2xl font-black text-slate-900">{stats.total} <span className="text-xs font-medium text-slate-400">건</span></p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold mb-1">
            <span>위내시경 (EGD)</span>
            <span className="w-2 h-2 rounded-full bg-blue-500"></span>
          </div>
          <p className="text-2xl font-black text-blue-900">{stats.egdCount} <span className="text-xs font-medium text-slate-400">건</span></p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold mb-1">
            <span>대장내시경 (Colo/Sig)</span>
            <span className="w-2 h-2 rounded-full bg-purple-500"></span>
          </div>
          <p className="text-2xl font-black text-purple-900">{stats.coloCount + stats.sigCount} <span className="text-xs font-medium text-slate-400">건</span></p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold mb-1">
            <span>조직생검(Biopsy) 시행</span>
            <Scissors className="w-4 h-4 text-purple-600" />
          </div>
          <p className="text-2xl font-black text-slate-900">{stats.biopsyTotal} <span className="text-xs font-medium text-slate-400">명</span></p>
        </div>
      </div>

      {/* Filter, Search & View Controls */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-2xs flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="환자 성명, 등록번호(Chart No), 검사일자, 의사명, 진단명 검색..."
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder:text-slate-400 focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-2.5 text-xs text-slate-400 hover:text-slate-600 font-bold"
            >
              ×
            </button>
          )}
        </div>

        {/* Filter Pills, Sort & View Mode Switcher */}
        <div className="flex items-center gap-2 flex-wrap justify-between lg:justify-end">
          {/* Procedure Type Filter */}
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs">
            <button
              type="button"
              onClick={() => setSelectedType('ALL')}
              className={`px-2.5 py-1 rounded-lg font-semibold transition-all cursor-pointer ${selectedType === 'ALL' ? 'bg-white shadow-2xs text-indigo-700' : 'text-slate-500 hover:text-slate-800'}`}
            >
              전체 종목
            </button>
            <button
              type="button"
              onClick={() => setSelectedType('EGD')}
              className={`px-2.5 py-1 rounded-lg font-semibold transition-all cursor-pointer ${selectedType === 'EGD' ? 'bg-white shadow-2xs text-blue-700' : 'text-slate-500 hover:text-slate-800'}`}
            >
              위내시경
            </button>
            <button
              type="button"
              onClick={() => setSelectedType('Colonoscopy')}
              className={`px-2.5 py-1 rounded-lg font-semibold transition-all cursor-pointer ${selectedType === 'Colonoscopy' ? 'bg-white shadow-2xs text-purple-700' : 'text-slate-500 hover:text-slate-800'}`}
            >
              대장내시경
            </button>
          </div>

          {/* Biopsy Filter */}
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs">
            <button
              type="button"
              onClick={() => setSelectedBiopsy('ALL')}
              className={`px-2.5 py-1 rounded-lg font-semibold transition-all cursor-pointer ${selectedBiopsy === 'ALL' ? 'bg-white shadow-2xs text-indigo-700' : 'text-slate-500 hover:text-slate-800'}`}
            >
              생검 전체
            </button>
            <button
              type="button"
              onClick={() => setSelectedBiopsy('BIOPSY_YES')}
              className={`px-2.5 py-1 rounded-lg font-semibold transition-all cursor-pointer ${selectedBiopsy === 'BIOPSY_YES' ? 'bg-white shadow-2xs text-purple-700' : 'text-slate-500 hover:text-slate-800'}`}
            >
              생검 시행(+)
            </button>
          </div>

          {/* Sort Selector */}
          <div className="relative">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="bg-slate-100 hover:bg-slate-200/80 text-slate-700 px-3 py-1.5 rounded-xl text-xs font-semibold border-none outline-none cursor-pointer pr-7 appearance-none"
              title="결과 정렬 순서 변경"
            >
              <option value="date_desc">최근 방문일 순 (최신)</option>
              <option value="date_asc">최근 방문일 순 (과거)</option>
              <option value="name">환자명 순 (가나다)</option>
              <option value="biopsy">생검 시행 우선</option>
            </select>
            <ArrowUpDown className="w-3 h-3 text-slate-400 absolute right-2.5 top-2.5 pointer-events-none" />
          </div>

          {/* View Mode Toggle: Cards vs Table */}
          <div className="flex items-center gap-1 bg-indigo-50/90 border border-indigo-200/80 p-1 rounded-xl text-xs">
            <button
              type="button"
              onClick={() => setViewMode('cards')}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-lg font-bold transition-all cursor-pointer ${
                viewMode === 'cards'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-indigo-700 hover:bg-indigo-100/70'
              }`}
              title="각 환자별 '최근 방문일', '주요 진단명', '생검 시행 여부' 요약 카드 형태로 확인"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>요약 카드 뷰</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-lg font-bold transition-all cursor-pointer ${
                viewMode === 'table'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-indigo-700 hover:bg-indigo-100/70'
              }`}
              title="상세 테이블 목록 형태로 확인 (다중 선택/일괄 삭제 가능)"
            >
              <TableIcon className="w-3.5 h-3.5" />
              <span>테이블 뷰</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Results Display */}
      {filteredReports.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs py-16 px-4 text-center space-y-3">
          <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center mx-auto">
            <FolderOpen className="w-6 h-6" />
          </div>
          <h3 className="text-sm font-bold text-slate-800">검색 조건에 맞는 저장된 결과가 없습니다</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            검색어나 필터를 재조정하시거나, 새로운 환자의 내시경 검사 결과를 작성하여 등록해주세요.
          </p>
          <button
            type="button"
            onClick={onNewPatient}
            className="inline-flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer mt-2"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>새 환자 결과지 작성하기</span>
          </button>
        </div>
      ) : viewMode === 'cards' ? (
        /* ================= Patient Summary Cards Grid View ================= */
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-500 px-1">
            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-800">
                환자별 진료 요약 카드 <span className="text-indigo-600 font-extrabold">({filteredReports.length}건)</span>
              </span>
              <span className="text-[11px] text-slate-400 hidden sm:inline">
                • 각 환자별 <strong>최근 방문일</strong>, <strong>주요 진단명</strong>, <strong>생검 시행 여부</strong>를 한눈에 비교·확인할 수 있습니다.
              </span>
            </div>
            <span className="text-[11px] text-slate-400 hidden md:inline">
              [차트 불러오기] 클릭 시 서식 창으로 즉시 이동
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredReports.map((report) => (
              <PatientSummaryCard
                key={report.id}
                report={report}
                isCurrent={activeReportId === report.id}
                onSelect={() => onSelectReport(report)}
                onPreview={() => onPreviewReport(report)}
                onDownloadPdf={() => onDownloadPdf(report)}
                onDelete={() => setDeleteTarget({
                  id: report.id,
                  name: report.patientName,
                  patientId: report.patientId,
                  examDate: report.examDate
                })}
              />
            ))}
          </div>
        </div>
      ) : (
        /* ================= Detailed Tabular List View ================= */
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50/90 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider text-[11px]">
                  <th className="py-3 px-3 w-10 text-center">
                    <input
                      type="checkbox"
                      checked={selectedIds.length > 0 && selectedIds.length === filteredReports.length}
                      onChange={handleSelectAll}
                      className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                      title="전체 선택/해제"
                    />
                  </th>
                  <th className="py-3 px-4">등록번호 / 최근 방문일</th>
                  <th className="py-3 px-4">환자 성명 / 성별 / 나이</th>
                  <th className="py-3 px-4">검사 종목 (Procedure)</th>
                  <th className="py-3 px-4">생검 시행 여부 및 소견</th>
                  <th className="py-3 px-4 min-w-[200px]">주요 진단명 요약</th>
                  <th className="py-3 px-4">시행의사 및 서명</th>
                  <th className="py-3 px-4 text-right">결과 관리 및 작업</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredReports.map((report) => {
                  const isCurrent = activeReportId === report.id;
                  const isExpanded = expandedReportId === report.id;
                  const isSelected = selectedIds.includes(report.id);

                  return (
                    <React.Fragment key={report.id}>
                      <tr 
                        className={`hover:bg-slate-50/80 transition-colors ${
                          isSelected ? 'bg-indigo-50/40' : isCurrent ? 'bg-indigo-50/20' : ''
                        }`}
                      >
                        {/* Checkbox */}
                        <td className="py-3.5 px-3 text-center">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => handleToggleSelectRow(report.id)}
                            className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                          />
                        </td>

                        {/* Chart ID & Recent Visit Date */}
                        <td className="py-3.5 px-4 font-mono">
                          <div className="flex items-center gap-1.5 font-bold text-slate-900">
                            <span>{report.patientId}</span>
                            {isCurrent && (
                              <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-indigo-100 text-indigo-800">
                                작업중
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-slate-600 mt-0.5 flex items-center gap-1 font-semibold">
                            <Calendar className="w-3 h-3 text-indigo-600" />
                            <span title="최근 방문일">{report.examDate}</span>
                          </div>
                        </td>

                        {/* Patient info */}
                        <td className="py-3.5 px-4">
                          <div className="font-bold text-slate-900 flex items-center gap-1.5">
                            <User className="w-3.5 h-3.5 text-slate-400" />
                            <span>{report.patientName}</span>
                          </div>
                          <div className="text-[11px] text-slate-500 mt-0.5">
                            <span>{report.gender === 'Male' ? '남성' : report.gender === 'Female' ? '여성' : '기타'}</span>
                            {report.age && <span> • {report.age}세</span>}
                            {report.dateOfBirth && <span className="text-slate-400 font-mono"> ({report.dateOfBirth})</span>}
                          </div>
                        </td>

                        {/* Procedure */}
                        <td className="py-3.5 px-4">
                          <span className={`inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-md border ${getProcedureBadge(report.procedureType)}`}>
                            {report.procedureType === 'EGD' ? '위내시경 (EGD)' : report.procedureType === 'Colonoscopy' ? '대장내시경 (Colon)' : '구불결장경 (Sig)'}
                          </span>
                          <div className="text-[10px] text-slate-400 mt-0.5">
                            진정: {report.sedation}
                          </div>
                        </td>

                        {/* Biopsy Performed Status & Findings */}
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            {report.biopsyCount > 0 ? (
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md bg-purple-600 text-white shadow-2xs">
                                <Scissors className="w-2.5 h-2.5" />
                                생검 시행 (O) - {report.biopsyCount}점 ({report.biopsyBottles.length}병)
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-md bg-slate-100 text-slate-600">
                                생검 미시행 (X)
                              </span>
                            )}
                            <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-slate-500 bg-slate-50 px-1.5 py-0.5 rounded border border-slate-200">
                              <Layers className="w-2.5 h-2.5 text-slate-400" />
                              소견 {report.findingsCount}건
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-500 mt-1 line-clamp-1 truncate max-w-[220px]" title={report.findingsSummary}>
                            {report.findingsSummary}
                          </p>
                        </td>

                        {/* Main Diagnosis */}
                        <td className="py-3.5 px-4">
                          <div className="flex items-start gap-1">
                            <Stethoscope className="w-3.5 h-3.5 text-indigo-500 mt-0.5 flex-shrink-0" />
                            <p className="font-semibold text-slate-800 line-clamp-2 leading-relaxed" title={report.diagnosis}>
                              {report.diagnosis || '진단 미기재'}
                            </p>
                          </div>
                          {report.isAiAssisted && (
                            <span className="inline-flex items-center gap-0.5 text-[9px] font-bold text-purple-700 mt-0.5">
                              <Sparkles className="w-2.5 h-2.5" /> AI 생성 반영
                            </span>
                          )}
                        </td>

                        {/* Doctor & Signature status */}
                        <td className="py-3.5 px-4">
                          <div className="font-semibold text-slate-700">
                            {report.doctor || '미기재'}
                          </div>
                          {report.data?.patient?.signature ? (
                            <span className="inline-flex items-center gap-1 text-[9.5px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.2 rounded-md mt-0.5">
                              <CheckCircle2 className="w-2.5 h-2.5 text-emerald-600" />
                              서명 날인됨
                            </span>
                          ) : (
                            <span className="text-[9.5px] text-slate-400 mt-0.5 block">
                              미서명
                            </span>
                          )}
                        </td>

                        {/* Action buttons */}
                        <td className="py-3.5 px-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => onSelectReport(report)}
                              className="flex items-center gap-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer shadow-2xs active:scale-97"
                              title="이 환자의 결과지를 작성 화면으로 불러와서 수정합니다"
                            >
                              <span>불러오기</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => onPreviewReport(report)}
                              className="flex items-center gap-1 bg-slate-100 hover:bg-slate-200 text-slate-700 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer shadow-2xs active:scale-97"
                              title="정식 결과지 양식으로 미리봅니다"
                            >
                              <FileText className="w-3.5 h-3.5 text-indigo-600" />
                              <span className="hidden sm:inline">미리보기</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => onDownloadPdf(report)}
                              className="flex items-center gap-1 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer shadow-2xs active:scale-97"
                              title="A4 표준 규격 PDF 파일로 즉시 다운로드합니다"
                            >
                              <FileDown className="w-3.5 h-3.5 text-rose-600" />
                              <span className="hidden sm:inline">PDF</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => setDeleteTarget({
                                id: report.id,
                                name: report.patientName,
                                patientId: report.patientId,
                                examDate: report.examDate
                              })}
                              className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                              title="저장 목록에서 이 결과지를 삭제합니다"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>

                            <button
                              type="button"
                              onClick={() => setExpandedReportId(isExpanded ? null : report.id)}
                              className={`p-1.5 rounded-lg text-slate-400 hover:text-slate-700 transition-colors cursor-pointer ${
                                isExpanded ? 'bg-slate-100 text-slate-800 rotate-90' : ''
                              }`}
                              title="상세 소견 및 Clinical Summary 보기"
                            >
                              <ChevronRight className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>

                      {/* Expandable Details Drawer */}
                      {isExpanded && (
                        <tr className="bg-slate-50/70 border-b border-slate-200">
                          <td colSpan={8} className="p-4 pl-8">
                            <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-3 shadow-2xs">
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                  <h4 className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                                    Clinical Indication (임상 적응증)
                                  </h4>
                                  <p className="text-xs text-slate-800 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                                    {report.indication || '기재된 적응증 없음'}
                                  </p>
                                </div>
                                <div>
                                  <h4 className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                                    Clinical Summary (종합 소견 요약)
                                  </h4>
                                  <p className="text-xs text-slate-800 bg-slate-50 p-2.5 rounded-lg border border-slate-100 whitespace-pre-wrap leading-relaxed">
                                    {report.clinicalSummary || '요약문 없음'}
                                  </p>
                                </div>
                              </div>

                              <div>
                                <h4 className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                                  Clinical Recommendations (임상 권고사항)
                                </h4>
                                <p className="text-xs text-slate-800 bg-slate-50 p-2.5 rounded-lg border border-slate-100 whitespace-pre-wrap leading-relaxed">
                                  {report.recommendation || '권고사항 없음'}
                                </p>
                              </div>

                              {report.biopsyBottles.length > 0 && (
                                <div className="flex items-center gap-2 pt-1 flex-wrap text-xs">
                                  <span className="font-bold text-purple-900 flex items-center gap-1">
                                    <Scissors className="w-3 h-3" /> 조직생검 검체 병:
                                  </span>
                                  {report.biopsyBottles.map((b, bi) => (
                                    <span key={bi} className="font-mono text-[10px] font-bold bg-purple-100 text-purple-900 px-2 py-0.5 rounded-md border border-purple-200">
                                      {b}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="p-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>
              총 <strong>{filteredReports.length}</strong>건 표시 중
              {selectedIds.length > 0 && ` (선택됨: ${selectedIds.length}건)`}
            </span>
            <span className="text-[11px] text-slate-400">
              * [불러오기] 클릭 시 결과지가 서식 편집 화면으로 즉시 로드됩니다.
            </span>
          </div>
        </div>
      )}

      {/* Single Report Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200/90 w-full max-w-md overflow-hidden p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">결과지 삭제 확인</h3>
                <p className="text-xs text-slate-500">저장소에서 이 환자의 검사 결과지를 삭제하시겠습니까?</p>
              </div>
            </div>

            <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100 text-xs space-y-1.5">
              <div><strong>환자 성명:</strong> {deleteTarget.name}</div>
              {deleteTarget.patientId && <div><strong>차트 번호:</strong> {deleteTarget.patientId}</div>}
              {deleteTarget.examDate && <div><strong>검사 일자:</strong> {deleteTarget.examDate}</div>}
              <p className="text-[11px] text-rose-600 font-medium pt-1">
                * 저장된 검사 소견, 조직생검 내역, 서명 정보가 영구적으로 삭제됩니다.
              </p>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
              >
                취소
              </button>
              <button
                type="button"
                onClick={handleConfirmSingleDelete}
                className="px-4 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-xl transition-all shadow-xs cursor-pointer active:scale-98"
              >
                결과지 삭제
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Batch Reports Delete Confirmation Modal */}
      {isBatchDeleteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200/90 w-full max-w-md overflow-hidden p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">선택 결과지 일괄 삭제</h3>
                <p className="text-xs text-slate-500">
                  선택하신 <strong>{selectedIds.length}건</strong>의 환자 결과지를 모두 삭제하시겠습니까?
                </p>
              </div>
            </div>

            <div className="p-3 bg-rose-50 rounded-xl border border-rose-100 text-xs text-rose-800">
              선택한 {selectedIds.length}건의 환자 결과지 데이터가 영구적으로 삭제되며 복구할 수 없습니다.
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsBatchDeleteModalOpen(false)}
                className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
              >
                취소
              </button>
              <button
                type="button"
                onClick={handleConfirmBatchDelete}
                className="px-4 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-xl transition-all shadow-xs cursor-pointer active:scale-98"
              >
                선택 결과지 {selectedIds.length}건 삭제
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
