export interface DefaultSignatureData {
  signature: string;
  doctorName?: string;
  savedAt: string;
}

const DEFAULT_SIGNATURE_KEY = 'endoreport_default_doctor_signature_v2';

export const getStoredDefaultSignature = (): DefaultSignatureData | null => {
  try {
    const raw = localStorage.getItem(DEFAULT_SIGNATURE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed.signature === 'string' && parsed.signature.startsWith('data:image/')) {
      return parsed;
    }
    return null;
  } catch (e) {
    console.error('Failed to parse default signature from localStorage:', e);
    return null;
  }
};

export const saveStoredDefaultSignature = (signature: string, doctorName?: string): void => {
  try {
    const data: DefaultSignatureData = {
      signature,
      doctorName: doctorName || '',
      savedAt: new Date().toISOString(),
    };
    localStorage.setItem(DEFAULT_SIGNATURE_KEY, JSON.stringify(data));
  } catch (e) {
    console.error('Failed to save default signature to localStorage:', e);
  }
};

export const removeStoredDefaultSignature = (): void => {
  try {
    localStorage.removeItem(DEFAULT_SIGNATURE_KEY);
  } catch (e) {
    console.error('Failed to remove default signature from localStorage:', e);
  }
};
