import React, { useMemo } from 'react';
import { 
  PieChart, 
  Pie, 
  Cell, 
  Tooltip, 
  ResponsiveContainer, 
  Legend, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid 
} from 'recharts';
import { Finding, ProcedureType } from '../mstData';
import { BarChart3, PieChart as PieChartIcon, Scissors, Activity, MapPin, Layers } from 'lucide-react';

interface FindingsDashboardProps {
  findings: Finding[];
  procedureType: ProcedureType;
  indication?: string;
}

const COLORS = [
  '#4f46e5', // indigo-600
  '#0891b2', // cyan-600
  '#059669', // emerald-600
  '#d97706', // amber-600
  '#dc2626', // red-600
  '#7c3aed', // violet-600
  '#db2777', // pink-600
  '#2563eb', // blue-600
  '#0d9488', // teal-600
  '#ea580c', // orange-600
];

export const FindingsDashboard: React.FC<FindingsDashboardProps> = ({
  findings,
  procedureType,
  indication,
}) => {
  // 1. Finding Types distribution
  const findingTypeData = useMemo(() => {
    const counts: Record<string, number> = {};
    findings.forEach(f => {
      const type = f.findingType || 'Unknown';
      counts[type] = (counts[type] || 0) + 1;
    });

    return Object.entries(counts).map(([name, value]) => ({
      name,
      value,
    })).sort((a, b) => b.value - a.value);
  }, [findings]);

  // 2. Location distribution
  const locationData = useMemo(() => {
    const counts: Record<string, number> = {};
    findings.forEach(f => {
      const loc = f.location || 'Unknown site';
      counts[loc] = (counts[loc] || 0) + 1;
    });

    return Object.entries(counts).map(([name, value]) => ({
      name,
      value,
    })).sort((a, b) => b.value - a.value);
  }, [findings]);

  // 3. Key Clinical Metrics
  const metrics = useMemo(() => {
    const total = findings.length;
    const abnormal = findings.filter(f => f.findingType !== 'Normal').length;
    const biopsies = findings.filter(f => f.biopsy?.performed).length;
    const totalSamples = findings.reduce((sum, f) => sum + (f.biopsy?.performed ? (f.biopsy.sampleCount || 1) : 0), 0);
    const normalRate = total > 0 ? Math.round(((total - abnormal) / total) * 100) : 100;

    return {
      total,
      abnormal,
      biopsies,
      totalSamples,
      normalRate,
    };
  }, [findings]);

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
      {/* Header */}
      <div className="bg-slate-50/80 px-6 py-4 border-b border-slate-200/80 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600">
            <PieChartIcon className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-bold text-sm text-slate-800 flex items-center gap-2">
              내시경 소견 및 병변 분포 대시보드
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                MST 3.0 통계 분석
              </span>
            </h3>
            <p className="text-[11px] text-slate-500">
              현재 등록된 {findings.length}개 소견의 해부학적 위치 및 병변 유형 빈도 시각화
            </p>
          </div>
        </div>

        {indication && (
          <div className="text-right text-xs bg-white px-3 py-1.5 rounded-xl border border-slate-200 shadow-2xs">
            <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider block">검사 적응증</span>
            <span className="font-semibold text-slate-700 truncate max-w-xs block">{indication}</span>
          </div>
        )}
      </div>

      {/* Summary KPI Cards */}
      <div className="p-6 border-b border-slate-100 bg-slate-50/30 grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-3.5 rounded-xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between text-slate-400 mb-1">
            <span className="text-[11px] font-bold uppercase">전체 검사 소견</span>
            <Layers className="w-3.5 h-3.5 text-indigo-500" />
          </div>
          <div className="text-xl font-black text-slate-900">{metrics.total} <span className="text-xs font-normal text-slate-400">개소</span></div>
          <div className="text-[10px] text-slate-500 mt-0.5">{procedureType} 검사 등록 항목</div>
        </div>

        <div className="bg-white p-3.5 rounded-xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between text-slate-400 mb-1">
            <span className="text-[11px] font-bold uppercase">이상/병변 소견</span>
            <Activity className="w-3.5 h-3.5 text-amber-500" />
          </div>
          <div className="text-xl font-black text-amber-600">{metrics.abnormal} <span className="text-xs font-normal text-slate-400">건</span></div>
          <div className="text-[10px] text-slate-500 mt-0.5">정상 점막 외 병변 비율 {metrics.total > 0 ? Math.round((metrics.abnormal / metrics.total) * 100) : 0}%</div>
        </div>

        <div className="bg-white p-3.5 rounded-xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between text-slate-400 mb-1">
            <span className="text-[11px] font-bold uppercase">조직 생검 / 시술</span>
            <Scissors className="w-3.5 h-3.5 text-purple-500" />
          </div>
          <div className="text-xl font-black text-purple-600">{metrics.biopsies} <span className="text-xs font-normal text-slate-400">개 병</span></div>
          <div className="text-[10px] text-slate-500 mt-0.5">총 채취 검체 점수 {metrics.totalSamples}점</div>
        </div>

        <div className="bg-white p-3.5 rounded-xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between text-slate-400 mb-1">
            <span className="text-[11px] font-bold uppercase">기록 위치 수</span>
            <MapPin className="w-3.5 h-3.5 text-emerald-500" />
          </div>
          <div className="text-xl font-black text-emerald-600">{locationData.length} <span className="text-xs font-normal text-slate-400">부위</span></div>
          <div className="text-[10px] text-slate-500 mt-0.5">해부학적 관찰 세부 분획</div>
        </div>
      </div>

      {/* Recharts Pie & Bar Visualization */}
      <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pie Chart: Finding Types */}
        <div className="border border-slate-100 rounded-xl p-4 bg-white shadow-2xs">
          <h4 className="text-xs font-bold text-slate-800 mb-2 flex items-center gap-1.5">
            <PieChartIcon className="w-3.5 h-3.5 text-indigo-600" />
            <span>내시경 소견 유형별 분포 (Finding Type Distribution)</span>
          </h4>
          <p className="text-[11px] text-slate-400 mb-4">
            정상 및 질환 분류별 상대적 점유 비중
          </p>

          {findingTypeData.length === 0 ? (
            <div className="h-60 flex items-center justify-center text-xs text-slate-400 italic">
              등록된 소견 데이터가 없습니다.
            </div>
          ) : (
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={findingTypeData}
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    innerRadius={36}
                    paddingAngle={3}
                    dataKey="value"
                    label={({ name, percent }) => `${name.slice(0, 10)}${name.length > 10 ? '..' : ''} (${(percent * 100).toFixed(0)}%)`}
                    labelLine={false}
                  >
                    {findingTypeData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    formatter={(value: any, name: any) => [`${value}건`, name]}
                    contentStyle={{ borderRadius: '10px', fontSize: '11px', border: '1px solid #e2e8f0' }}
                  />
                  <Legend 
                    layout="horizontal" 
                    verticalAlign="bottom" 
                    align="center"
                    iconSize={8}
                    wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Bar Chart: Location Breakdown */}
        <div className="border border-slate-100 rounded-xl p-4 bg-white shadow-2xs">
          <h4 className="text-xs font-bold text-slate-800 mb-2 flex items-center gap-1.5">
            <BarChart3 className="w-3.5 h-3.5 text-emerald-600" />
            <span>해부학적 관찰 위치별 소견 빈도 (Location Distribution)</span>
          </h4>
          <p className="text-[11px] text-slate-400 mb-4">
            병변 및 관찰이 기록된 주요 해부학적 부위별 건수
          </p>

          {locationData.length === 0 ? (
            <div className="h-60 flex items-center justify-center text-xs text-slate-400 italic">
              등록된 위치 데이터가 없습니다.
            </div>
          ) : (
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={locationData}
                  layout="vertical"
                  margin={{ top: 5, right: 20, left: 10, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                  <XAxis type="number" allowDecimals={false} tick={{ fontSize: 10, fill: '#64748b' }} />
                  <YAxis 
                    type="category" 
                    dataKey="name" 
                    width={100}
                    tick={{ fontSize: 10, fill: '#334155' }}
                  />
                  <Tooltip 
                    formatter={(value: any) => [`${value}건`, '소견 수']}
                    contentStyle={{ borderRadius: '10px', fontSize: '11px', border: '1px solid #e2e8f0' }}
                  />
                  <Bar dataKey="value" fill="#0891b2" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
