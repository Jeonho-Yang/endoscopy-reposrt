import React, { useState, useRef, useEffect } from 'react';
import { 
  UserCheck, 
  Pencil, 
  Check, 
  X, 
  Stethoscope, 
  Building2, 
  Award, 
  ShieldCheck 
} from 'lucide-react';
import { 
  DoctorProfile, 
  getStoredDoctorProfile, 
  saveStoredDoctorProfile, 
  formatDoctorDisplayName,
  DEFAULT_DOCTOR_PROFILE
} from '../utils/doctorProfileStorage';

interface HeaderUserProfileProps {
  onProfileChange: (newProfile: DoctorProfile, displayName: string) => void;
  showToast: (msg: string) => void;
  className?: string;
}

export const HeaderUserProfile: React.FC<HeaderUserProfileProps> = ({
  onProfileChange,
  showToast,
  className = '',
}) => {
  const [profile, setProfile] = useState<DoctorProfile>(() => getStoredDoctorProfile());
  const [isEditing, setIsEditing] = useState<boolean>(false);

  // Form states during inline editing
  const [name, setName] = useState<string>(profile.name);
  const [title, setTitle] = useState<string>(profile.title);
  const [department, setDepartment] = useState<string>(profile.department);
  const [hospital, setHospital] = useState<string>(profile.hospital || '');
  const [licenseNumber, setLicenseNumber] = useState<string>(profile.licenseNumber || '');
  const [showAdvanced, setShowAdvanced] = useState<boolean>(Boolean(profile.licenseNumber || profile.hospital));

  const containerRef = useRef<HTMLDivElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);

  // Synchronize form values whenever profile updates or when editing begins
  useEffect(() => {
    if (isEditing) {
      setName(profile.name);
      setTitle(profile.title);
      setDepartment(profile.department);
      setHospital(profile.hospital || '');
      setLicenseNumber(profile.licenseNumber || '');
      // Auto focus on name input
      setTimeout(() => {
        nameInputRef.current?.focus();
        nameInputRef.current?.select();
      }, 50);
    }
  }, [isEditing, profile]);

  // Handle click outside to close editing
  useEffect(() => {
    if (!isEditing) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        handleCancel();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isEditing, profile]);

  const handleSave = () => {
    const trimmedName = name.trim();
    if (!trimmedName) {
      showToast('의료진 성명을 입력해주세요.');
      nameInputRef.current?.focus();
      return;
    }

    const updatedProfile: DoctorProfile = {
      name: trimmedName,
      title: title.trim() || '전문의',
      department: department.trim() || '소화기내과',
      hospital: hospital.trim(),
      licenseNumber: licenseNumber.trim(),
    };

    saveStoredDoctorProfile(updatedProfile);
    setProfile(updatedProfile);
    setIsEditing(false);

    const displayName = formatDoctorDisplayName(updatedProfile);
    onProfileChange(updatedProfile, displayName);
    showToast(`의료진 정보가 저장되었습니다: ${displayName} (${updatedProfile.department})`);
  };

  const handleCancel = () => {
    setName(profile.name);
    setTitle(profile.title);
    setDepartment(profile.department);
    setHospital(profile.hospital || '');
    setLicenseNumber(profile.licenseNumber || '');
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSave();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      handleCancel();
    }
  };

  const displayName = formatDoctorDisplayName(profile);
  const initial = profile.name.charAt(0) || '의';

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      {!isEditing ? (
        // Display Mode: Clickable User Name & Profile Area
        <button
          type="button"
          onClick={() => setIsEditing(true)}
          className="group flex items-center gap-2 px-2.5 py-1.5 rounded-xl border border-slate-200/90 bg-slate-50/70 hover:bg-white hover:border-indigo-300 hover:shadow-xs transition-all text-left cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          title="클릭하여 의료진 정보(성명, 직책, 진료과 등)를 즉시 수정합니다"
          data-testid="header-user-profile-button"
        >
          {/* Avatar Icon */}
          <div className="relative shrink-0">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-600 to-indigo-500 text-white flex items-center justify-center font-bold text-xs shadow-2xs group-hover:scale-105 transition-transform">
              {initial}
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-500 border-2 border-white rounded-full" title="의료진 활성 상태" />
          </div>

          {/* User Name & Department Text */}
          <div className="min-w-0 pr-1">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold text-slate-800 tracking-tight group-hover:text-indigo-600 transition-colors">
                {profile.name}
              </span>
              <span className="text-[10px] font-semibold text-indigo-700 bg-indigo-50 border border-indigo-100/60 px-1.5 py-0.2 rounded">
                {profile.title || '전문의'}
              </span>
            </div>
            <div className="flex items-center gap-1 text-[10px] text-slate-500 font-medium leading-tight">
              <span className="truncate max-w-[90px] sm:max-w-[130px]">{profile.department || '소화기내과'}</span>
              {profile.hospital && (
                <>
                  <span className="text-slate-300">•</span>
                  <span className="truncate max-w-[70px] hidden md:inline text-slate-400">{profile.hospital}</span>
                </>
              )}
            </div>
          </div>

          {/* Hover Edit Cue */}
          <div className="shrink-0 text-slate-400 group-hover:text-indigo-600 transition-colors pl-0.5">
            <Pencil className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100 transition-opacity" />
          </div>
        </button>
      ) : (
        // Inline Edit Mode: Directly editable input form right in the header
        <div 
          className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 p-2 bg-white border-2 border-indigo-500 rounded-xl shadow-lg ring-4 ring-indigo-500/10 z-30 transition-all animate-in fade-in zoom-in-95 duration-150"
          onKeyDown={handleKeyDown}
          data-testid="header-user-profile-edit-form"
        >
          <div className="flex items-center gap-1.5">
            <div className="w-6 h-6 rounded-md bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0">
              <Stethoscope className="w-3.5 h-3.5" />
            </div>
            <span className="text-[11px] font-bold text-indigo-900 shrink-0">의료진 정보 수정:</span>
          </div>

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-1.5">
            {/* Doctor Name Input */}
            <div className="relative">
              <input
                ref={nameInputRef}
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="성명 (예: 전호)"
                className="w-24 sm:w-28 px-2 py-1 text-xs font-bold text-slate-800 bg-slate-50 border border-slate-300 rounded-lg focus:bg-white focus:border-indigo-600 focus:ring-1 focus:ring-indigo-500 outline-none transition-all placeholder:font-normal placeholder:text-slate-400"
                title="의료진 성명"
              />
            </div>

            {/* Doctor Title Input */}
            <div className="relative">
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="직책 (예: 전문의, 교수)"
                className="w-20 sm:w-24 px-2 py-1 text-xs text-slate-700 bg-slate-50 border border-slate-300 rounded-lg focus:bg-white focus:border-indigo-600 focus:ring-1 focus:ring-indigo-500 outline-none transition-all placeholder:text-slate-400"
                title="직책 / 직위"
              />
            </div>

            {/* Department Input */}
            <div className="relative">
              <input
                type="text"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                placeholder="진료과 (예: 소화기내과)"
                className="w-24 sm:w-28 px-2 py-1 text-xs text-slate-700 bg-slate-50 border border-slate-300 rounded-lg focus:bg-white focus:border-indigo-600 focus:ring-1 focus:ring-indigo-500 outline-none transition-all placeholder:text-slate-400"
                title="소속 진료과"
              />
            </div>

            {/* Optional Hospital or License Input toggle / compact input */}
            {showAdvanced ? (
              <div className="relative">
                <input
                  type="text"
                  value={hospital}
                  onChange={(e) => setHospital(e.target.value)}
                  placeholder="병원/센터명"
                  className="w-24 px-2 py-1 text-xs text-slate-700 bg-slate-50 border border-slate-300 rounded-lg focus:bg-white focus:border-indigo-600 focus:ring-1 focus:ring-indigo-500 outline-none transition-all placeholder:text-slate-400"
                  title="소속 병원 또는 센터명"
                />
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setShowAdvanced(true)}
                className="text-[10px] text-slate-400 hover:text-indigo-600 px-1 py-1 rounded hover:bg-slate-100 transition-colors whitespace-nowrap"
                title="병원명 및 면허번호 등 추가 항목 입력"
              >
                +소속/면허
              </button>
            )}

            {/* Action Buttons: Save & Cancel */}
            <div className="flex items-center gap-1 ml-auto shrink-0">
              <button
                type="button"
                onClick={handleSave}
                className="flex items-center gap-1 bg-indigo-600 hover:bg-indigo-700 text-white px-2.5 py-1 rounded-lg text-xs font-bold shadow-2xs hover:shadow-xs active:scale-95 transition-all cursor-pointer"
                title="저장 (Enter)"
              >
                <Check className="w-3.5 h-3.5" />
                <span>저장</span>
              </button>
              <button
                type="button"
                onClick={handleCancel}
                className="flex items-center gap-1 bg-slate-100 hover:bg-slate-200 text-slate-600 px-2 py-1 rounded-lg text-xs font-medium active:scale-95 transition-all cursor-pointer"
                title="취소 (Esc)"
              >
                <X className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">취소</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
