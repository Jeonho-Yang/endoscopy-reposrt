import React, { useState, useMemo } from 'react';
import { PreRegisteredPatient, PatientWorklistStatus } from '../types/report';
import {
  Search,
  Filter,
  UserPlus,
  Play,
  Edit2,
  Trash2,
  CheckCircle2,
  Clock,
  Calendar,
  User,
  Activity,
  FileSpreadsheet,
  AlertTriangle,
  ChevronRight,
  ListOrdered,
  X
} from 'lucide-react';

interface PatientWorklistViewProps {
  worklist: PreRegisteredPatient[];
  activePatientId?: string;
  onStartProcedure: (patient: PreRegisteredPatient) => void;
  onEditPatient: (patient: PreRegisteredPatient) => void;
  onDeletePatient: (id: string, name: string) => void;
  onDeleteMultiplePatients: (ids: string[]) => void;
  onStatusChange: (id: string, status: PatientWorklistStatus) => void;
  onOpenPreRegisterModal: () => void;
  onExportCSV: () => void;
}

export const PatientWorklistView: React.FC<PatientWorklistViewProps> = ({
  worklist,
  activePatientId,
  onStartProcedure,
  onEditPatient,
  onDeletePatient,
  onDeleteMultiplePatients,
  onStatusChange,
  onOpenPreRegisterModal,
  onExportCSV,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [procedureFilter, setProcedureFilter] = useState<string>('ALL');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Delete confirmation modal states
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string; patientId?: string } | null>(null);
  const [isBatchDeleteModalOpen, setIsBatchDeleteModalOpen] = useState(false);

  // Filtered worklist
  const filteredList = useMemo(() => {
    return worklist.filter(p => {
      if (statusFilter !== 'ALL' && p.status !== statusFilter) {
        return false;
      }
      if (procedureFilter !== 'ALL' && p.procedureType !== procedureFilter) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchName = p.name.toLowerCase().includes(q);
        const matchId = p.patientId.toLowerCase().includes(q);
        const matchDoc = (p.doctor || '').toLowerCase().includes(q);
        const matchInd = (p.indication || '').toLowerCase().includes(q);
        const matchNotes = (p.notes || '').toLowerCase().includes(q);
        const matchTime = (p.scheduledTime || '').includes(q);
        return matchName || matchId || matchDoc || matchInd || matchNotes || matchTime;
      }
      return true;
    });
  }, [worklist, statusFilter, procedureFilter, searchQuery]);

  // Statistics
  const stats = useMemo(() => {
    const total = worklist.length;
    const waiting = worklist.filter(p => p.status === 'waiting').length;
    const inProgress = worklist.filter(p => p.status === 'in_progress').length;
    const completed = worklist.filter(p => p.status === 'completed').length;
    const egdCount = worklist.filter(p => p.procedureType === 'EGD').length;
    const colonCount = worklist.filter(p => p.procedureType === 'Colonoscopy' || p.procedureType === 'Sigmoidoscopy').length;
    return { total, waiting, inProgress, completed, egdCount, colonCount };
  }, [worklist]);

  // Handle multi-select checkboxes
  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedIds(filteredList.map(p => p.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleToggleSelectRow = (id: string) => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const handleConfirmBatchDelete = () => {
    if (selectedIds.length === 0) return;
    onDeleteMultiplePatients(selectedIds);
    setSelectedIds([]);
    setIsBatchDeleteModalOpen(false);
  };

  const handleConfirmSingleDelete = () => {
    if (!deleteTarget) return;
    onDeletePatient(deleteTarget.id, deleteTarget.name);
    setSelectedIds(prev => prev.filter(id => id !== deleteTarget.id));
    setDeleteTarget(null);
  };

  const getStatusBadge = (status: PatientWorklistStatus) => {
    switch (status) {
      case 'waiting':
        return (
          <span className="inline-flex items-center gap-1 text-[10.5px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span>
            대기중
          </span>
        );
      case 'in_progress':
        return (
          <span className="inline-flex items-center gap-1 text-[10.5px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-ping"></span>
            검사 진행중
          </span>
        );
      case 'completed':
        return (
          <span className="inline-flex items-center gap-1 text-[10.5px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
            검사 완료
          </span>
        );
      case 'cancelled':
        return (
          <span className="inline-flex items-center gap-1 text-[10.5px] font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-500">
            취소됨
          </span>
        );
    }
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
      {/* Top Banner and Quick Controls */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="bg-indigo-600 text-white p-2 rounded-xl shadow-xs">
              <ListOrdered className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                당일 내시경 검사 대기 및 사전 등록 명단 (Patient Worklist)
                <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                  총 {worklist.length}명 대기열
                </span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                검사를 시작하기 전 환자 명단을 먼저 등록해 두고, 순서가 되면 <strong>[검사 시작]</strong>을 눌러 해당 환자의 결과지를 즉시 작성합니다.
              </p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2.5 flex-wrap">
          {selectedIds.length > 0 && (
            <button
              type="button"
              onClick={() => setIsBatchDeleteModalOpen(true)}
              className="flex items-center gap-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer active:scale-98"
              title="선택한 환자들을 대기 목록에서 일괄 삭제합니다"
            >
              <Trash2 className="w-4 h-4 text-rose-600" />
              <span>선택 삭제 ({selectedIds.length}명)</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenPreRegisterModal}
            className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer active:scale-98"
            title="새로운 검사 예정 환자를 명단에 미리 등록합니다"
          >
            <UserPlus className="w-4 h-4" />
            <span>+ 환자 명단 사전 등록</span>
          </button>

          <button
            type="button"
            onClick={onExportCSV}
            className="flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200/90 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all active:scale-98 cursor-pointer"
            title="대기 환자 명단을 CSV(엑셀) 파일로 다운로드합니다"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
            <span>대기 명단 CSV 출력</span>
          </button>
        </div>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold mb-1">
            <span>검사 대기중</span>
            <span className="w-2 h-2 rounded-full bg-amber-500"></span>
          </div>
          <p className="text-2xl font-black text-amber-700">{stats.waiting} <span className="text-xs font-medium text-slate-400">명</span></p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold mb-1">
            <span>검사 진행중</span>
            <span className="w-2 h-2 rounded-full bg-blue-500"></span>
          </div>
          <p className="text-2xl font-black text-blue-700">{stats.inProgress} <span className="text-xs font-medium text-slate-400">명</span></p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold mb-1">
            <span>검사 완료</span>
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
          </div>
          <p className="text-2xl font-black text-emerald-700">{stats.completed} <span className="text-xs font-medium text-slate-400">명</span></p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold mb-1">
            <span>위 / 대장 비율</span>
            <Activity className="w-4 h-4 text-indigo-600" />
          </div>
          <p className="text-base font-black text-slate-800">
            위 <strong className="text-blue-600">{stats.egdCount}</strong>건 / 대장 <strong className="text-purple-600">{stats.colonCount}</strong>건
          </p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-2xs flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="환자 성명, 차트번호, 예정 시각, 의사명, 적응증 검색..."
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

        {/* Filter Buttons */}
        <div className="flex items-center gap-2 flex-wrap justify-between lg:justify-end">
          {/* Status Filter */}
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs">
            <button
              type="button"
              onClick={() => setStatusFilter('ALL')}
              className={`px-2.5 py-1 rounded-lg font-semibold transition-all cursor-pointer ${
                statusFilter === 'ALL' ? 'bg-white shadow-2xs text-indigo-700' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              전체 상태
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter('waiting')}
              className={`px-2.5 py-1 rounded-lg font-semibold transition-all cursor-pointer ${
                statusFilter === 'waiting' ? 'bg-white shadow-2xs text-amber-700' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              대기중 ({stats.waiting})
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter('in_progress')}
              className={`px-2.5 py-1 rounded-lg font-semibold transition-all cursor-pointer ${
                statusFilter === 'in_progress' ? 'bg-white shadow-2xs text-blue-700' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              검사중 ({stats.inProgress})
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter('completed')}
              className={`px-2.5 py-1 rounded-lg font-semibold transition-all cursor-pointer ${
                statusFilter === 'completed' ? 'bg-white shadow-2xs text-emerald-700' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              완료 ({stats.completed})
            </button>
          </div>

          {/* Procedure Filter */}
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs">
            <button
              type="button"
              onClick={() => setProcedureFilter('ALL')}
              className={`px-2 py-1 rounded-lg font-semibold transition-all cursor-pointer ${
                procedureFilter === 'ALL' ? 'bg-white shadow-2xs text-indigo-700' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              전체 종목
            </button>
            <button
              type="button"
              onClick={() => setProcedureFilter('EGD')}
              className={`px-2 py-1 rounded-lg font-semibold transition-all cursor-pointer ${
                procedureFilter === 'EGD' ? 'bg-white shadow-2xs text-blue-700' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              위내시경
            </button>
            <button
              type="button"
              onClick={() => setProcedureFilter('Colonoscopy')}
              className={`px-2 py-1 rounded-lg font-semibold transition-all cursor-pointer ${
                procedureFilter === 'Colonoscopy' ? 'bg-white shadow-2xs text-purple-700' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              대장내시경
            </button>
          </div>
        </div>
      </div>

      {/* Main Table / Worklist */}
      {filteredList.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs py-16 px-4 text-center space-y-3">
          <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center mx-auto">
            <ListOrdered className="w-6 h-6" />
          </div>
          <h3 className="text-sm font-bold text-slate-800">등록된 대기 환자가 없습니다</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            당일 내시경 검사를 시행할 환자 명단을 먼저 등록해 보세요.
          </p>
          <button
            type="button"
            onClick={onOpenPreRegisterModal}
            className="inline-flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer mt-2"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>+ 환자 명단 사전 등록하기</span>
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50/90 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider text-[11px]">
                  <th className="py-3 px-3 w-10 text-center">
                    <input
                      type="checkbox"
                      checked={selectedIds.length > 0 && selectedIds.length === filteredList.length}
                      onChange={handleSelectAll}
                      className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                      title="전체 선택/해제"
                    />
                  </th>
                  <th className="py-3 px-3 w-28">예정 시각 / 상태</th>
                  <th className="py-3 px-4">차트번호 / 환자 성명</th>
                  <th className="py-3 px-3">성별 / 나이</th>
                  <th className="py-3 px-4">검사 종목 / 진정</th>
                  <th className="py-3 px-4 min-w-[200px]">임상 적응증 및 주의사항</th>
                  <th className="py-3 px-3">담당의</th>
                  <th className="py-3 px-4 text-right">검사 실행 및 관리</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredList.map((patient) => {
                  const isSelected = selectedIds.includes(patient.id);
                  const isCurrentlyActive = activePatientId === patient.patientId;

                  return (
                    <tr
                      key={patient.id}
                      className={`hover:bg-slate-50/80 transition-colors ${
                        isSelected ? 'bg-indigo-50/30' : isCurrentlyActive ? 'bg-blue-50/30' : ''
                      }`}
                    >
                      {/* Checkbox */}
                      <td className="py-3 px-3 text-center">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handleToggleSelectRow(patient.id)}
                          className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                        />
                      </td>

                      {/* Scheduled Time & Status */}
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-1.5 font-bold font-mono text-slate-900 text-xs">
                          <Clock className="w-3.5 h-3.5 text-indigo-600" />
                          <span>{patient.scheduledTime || '09:00'}</span>
                        </div>
                        <div className="mt-1 flex items-center gap-1">
                          {getStatusBadge(patient.status)}
                          {/* Quick status dropdown */}
                          <select
                            value={patient.status}
                            onChange={(e) => onStatusChange(patient.id, e.target.value as PatientWorklistStatus)}
                            className="text-[10px] bg-transparent text-slate-400 hover:text-slate-700 outline-none cursor-pointer"
                            title="상태 즉시 변경"
                          >
                            <option value="waiting">대기</option>
                            <option value="in_progress">검사중</option>
                            <option value="completed">완료</option>
                            <option value="cancelled">취소</option>
                          </select>
                        </div>
                      </td>

                      {/* Patient Name & Chart No */}
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900 text-sm">
                            {patient.name}
                          </span>
                          {isCurrentlyActive && (
                            <span className="text-[9.5px] font-extrabold px-1.5 py-0.2 rounded bg-indigo-600 text-white shadow-2xs">
                              작성중
                            </span>
                          )}
                        </div>
                        <div className="font-mono text-[11px] text-slate-500 mt-0.5">
                          {patient.patientId}
                        </div>
                      </td>

                      {/* Gender / Age / DOB */}
                      <td className="py-3 px-3">
                        <div className="font-semibold text-slate-700">
                          {patient.gender === 'Male' ? '남성' : patient.gender === 'Female' ? '여성' : '기타'}
                          {patient.age && <span> ({patient.age}세)</span>}
                        </div>
                        {patient.dateOfBirth && (
                          <div className="text-[10.5px] text-slate-400 font-mono mt-0.5">
                            {patient.dateOfBirth}
                          </div>
                        )}
                      </td>

                      {/* Procedure & Sedation */}
                      <td className="py-3 px-4">
                        <span className={`inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-md border ${getProcedureBadge(patient.procedureType)}`}>
                          {patient.procedureType === 'EGD' ? '위내시경 (EGD)' : patient.procedureType === 'Colonoscopy' ? '대장내시경 (Colon)' : '구불결장경 (Sig)'}
                        </span>
                        <div className="text-[10.5px] text-slate-500 mt-0.5">
                          {patient.sedation === 'None' ? '비수면' : `수면 (${patient.sedation})`}
                        </div>
                      </td>

                      {/* Indication & Notes */}
                      <td className="py-3 px-4">
                        <p className="font-medium text-slate-800 line-clamp-1" title={patient.indication}>
                          {patient.indication || '기재된 적응증 없음'}
                        </p>
                        {patient.notes && (
                          <p className="text-[10.5px] text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200 mt-1 line-clamp-1" title={patient.notes}>
                            주의: {patient.notes}
                          </p>
                        )}
                      </td>

                      {/* Doctor */}
                      <td className="py-3 px-3">
                        <div className="font-semibold text-slate-700">
                          {patient.doctor || '전호 전문의'}
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => onStartProcedure(patient)}
                            className="flex items-center gap-1 bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1.5 rounded-lg text-xs font-bold transition-all shadow-xs active:scale-97 cursor-pointer"
                            title="이 환자의 정보로 내시경 검사 결과지 작성을 시작합니다"
                          >
                            <Play className="w-3 h-3 fill-current" />
                            <span>검사 시작</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => onEditPatient(patient)}
                            className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                            title="환자 사전 정보 수정"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() => setDeleteTarget({ id: patient.id, name: patient.name, patientId: patient.patientId })}
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                            title="대기 명단에서 이 환자를 삭제합니다"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="p-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>
              총 <strong>{filteredList.length}</strong>명 표시 중
              {selectedIds.length > 0 && ` (선택됨: ${selectedIds.length}명)`}
            </span>
            <span className="text-[11px] text-slate-400">
              * [검사 시작]을 누르면 해당 환자의 성명·차트번호·예정검사가 서식에 즉시 세팅됩니다.
            </span>
          </div>
        </div>
      )}

      {/* Single Patient Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200/90 w-full max-w-md overflow-hidden p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">환자 삭제 확인</h3>
                <p className="text-xs text-slate-500">대기 명단에서 환자를 완전히 삭제하시겠습니까?</p>
              </div>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs space-y-1">
              <div><strong>환자 성명:</strong> {deleteTarget.name}</div>
              {deleteTarget.patientId && <div><strong>차트 번호:</strong> {deleteTarget.patientId}</div>}
              <p className="text-[11px] text-rose-600 mt-1">
                * 삭제된 대기 환자 데이터는 목록에서 영구적으로 제거됩니다.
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
                삭제하기
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Batch Delete Confirmation Modal */}
      {isBatchDeleteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200/90 w-full max-w-md overflow-hidden p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">선택 환자 일괄 삭제</h3>
                <p className="text-xs text-slate-500">
                  선택하신 <strong>{selectedIds.length}명</strong>의 환자를 대기 목록에서 삭제하시겠습니까?
                </p>
              </div>
            </div>

            <div className="p-3 bg-rose-50 rounded-xl border border-rose-100 text-xs text-rose-800">
              선택한 모든 대기 환자 기록이 삭제되며 되돌릴 수 없습니다.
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
                선택 환자 {selectedIds.length}명 삭제
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
