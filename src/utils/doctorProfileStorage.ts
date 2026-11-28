export interface DoctorProfile {
  name: string;
  title: string;
  department: string;
  hospital?: string;
  licenseNumber?: string;
}

export const DOCTOR_PROFILE_KEY = 'endoreport_doctor_profile_v1';

export const DEFAULT_DOCTOR_PROFILE: DoctorProfile = {
  name: '전호',
  title: '전문의',
  department: '소화기내과',
  hospital: '소화기내시경센터',
  licenseNumber: '',
};

export const formatDoctorDisplayName = (profile?: Partial<DoctorProfile> | null): string => {
  if (!profile || !profile.name) return '전호 전문의';
  const name = profile.name.trim();
  const title = (profile.title || '').trim();
  return title ? `${name} ${title}` : name;
};

export const getStoredDoctorProfile = (): DoctorProfile => {
  try {
    const raw = localStorage.getItem(DOCTOR_PROFILE_KEY);
    if (!raw) {
      // Check if there was an existing default signature with a doctorName
      try {
        const sigRaw = localStorage.getItem('endoreport_default_doctor_signature_v2');
        if (sigRaw) {
          const parsedSig = JSON.parse(sigRaw);
          if (parsedSig && parsedSig.doctorName) {
            const parts = parsedSig.doctorName.trim().split(/\s+/);
            const name = parts[0] || '전호';
            const title = parts.slice(1).join(' ') || '전문의';
            return {
              ...DEFAULT_DOCTOR_PROFILE,
              name,
              title,
            };
          }
        }
      } catch {
        // ignore fallback errors
      }
      return DEFAULT_DOCTOR_PROFILE;
    }

    const parsed = JSON.parse(raw);
    return {
      name: parsed.name || DEFAULT_DOCTOR_PROFILE.name,
      title: parsed.title !== undefined ? parsed.title : DEFAULT_DOCTOR_PROFILE.title,
      department: parsed.department !== undefined ? parsed.department : DEFAULT_DOCTOR_PROFILE.department,
      hospital: parsed.hospital !== undefined ? parsed.hospital : DEFAULT_DOCTOR_PROFILE.hospital,
      licenseNumber: parsed.licenseNumber !== undefined ? parsed.licenseNumber : '',
    };
  } catch (e) {
    console.error('Failed to parse doctor profile from localStorage:', e);
    return DEFAULT_DOCTOR_PROFILE;
  }
};

export const saveStoredDoctorProfile = (profile: DoctorProfile): void => {
  try {
    localStorage.setItem(DOCTOR_PROFILE_KEY, JSON.stringify(profile));
  } catch (e) {
    console.error('Failed to save doctor profile to localStorage:', e);
  }
};
