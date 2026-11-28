import { ProcedureType, FindingAttributes, BiopsyIntervention } from '../mstData';

export interface FindingPrototype {
  id: string;
  procedureType: ProcedureType;
  findingType: string;
  name: string;
  description?: string;
  attributes: FindingAttributes;
  biopsy?: {
    performed: boolean;
    interventionType?: string;
    targetSite?: string;
    sampleCount?: number;
    bottleLabel?: string;
  };
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}

const PROTOTYPE_STORAGE_KEY = 'endoreport_finding_prototypes_v2';

export const SYSTEM_DEFAULT_PROTOTYPES: FindingPrototype[] = [
  // ================= EGD Prototypes =================
  {
    id: 'proto-egd-normal',
    procedureType: 'EGD',
    findingType: 'Normal',
    name: '정상 점막 (Normal mucosa)',
    description: 'Smooth pink mucosa without erosion or ulceration',
    attributes: {
      surface: 'Smooth pink mucosa, intact vascular pattern',
    },
    isDefault: true,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'proto-egd-gerd-la-a',
    procedureType: 'EGD',
    findingType: 'Reflux Esophagitis',
    name: '역류성 식도염 LA Grade A (표준)',
    description: 'Mucosal break ≤5mm, not extending between folds',
    attributes: {
      stageGrade: 'LA Grade A (Mucosal break ≤5mm)',
      distribution: 'Just above gastroesophageal junction',
      stigmata: 'No complication',
    },
    isDefault: true,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'proto-egd-gerd-minimal',
    procedureType: 'EGD',
    findingType: 'Reflux Esophagitis',
    name: '역류성 식도염 Minimal Change (경미)',
    description: 'Minimal change with erythema and blurring of Z-line',
    attributes: {
      stageGrade: 'Minimal change (Erythema / blurring of Z-line)',
      distribution: 'Just above gastroesophageal junction',
      stigmata: 'No complication',
    },
    isDefault: false,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'proto-egd-atrophic-c2',
    procedureType: 'EGD',
    findingType: 'Gastritis / Mucosal Change',
    name: '만성 위축성 위염 Kimura C-2 (체하부 소만)',
    description: 'Atrophic gastritis extending to lower body lesser curvature',
    attributes: {
      morphology: 'Atrophic gastritis (위축성 위염)',
      stageGrade: 'Closed C-2 (Lower body lesser curvature)',
      distribution: 'Antrum-predominant (전정부 위주)',
      intervention: 'Observation',
    },
    isDefault: true,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'proto-egd-erosive-antrum',
    procedureType: 'EGD',
    findingType: 'Gastritis / Mucosal Change',
    name: '미란성 위염 (Erosive gastritis)',
    description: 'Multiple small flat mucosal erosions in antrum',
    attributes: {
      morphology: 'Erosive gastritis (미란성 위염)',
      stageGrade: 'None / Not specified',
      distribution: 'Antrum-predominant (전정부 위주)',
      intervention: 'Observation',
    },
    isDefault: false,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'proto-egd-ulcer-a2',
    procedureType: 'EGD',
    findingType: 'Peptic Ulcer',
    name: '활동성 위궤양 A2 (Forrest III, 5~10mm)',
    description: 'Active gastric ulcer with clean white base without active bleeding',
    attributes: {
      stageGrade: 'Active stage A2 (Thin white coat, hyperemic margin)',
      stigmata: 'Forrest III (Clean ulcer base, no stigmata)',
      morphology: 'Single round discrete ulcer',
      size: '5 ~ 10 mm',
    },
    biopsy: {
      performed: true,
      interventionType: 'Endoscopic forceps biopsy',
      targetSite: 'Ulcer margin',
      sampleCount: 2,
    },
    isDefault: true,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'proto-egd-fundic-polyp',
    procedureType: 'EGD',
    findingType: 'Gastric / Esophageal Polyp',
    name: '위저선 용종 (Fundic gland polyp, <5mm)',
    description: 'Small sessile translucent polyps in gastric fundus/body',
    attributes: {
      morphology: 'Sessile small polyp(s)',
      size: '< 5 mm',
      count: 'Multiple (2-5)',
      surface: 'Smooth glassy surface',
    },
    isDefault: true,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  },

  // ================= Colonoscopy Prototypes =================
  {
    id: 'proto-col-normal',
    procedureType: 'Colonoscopy',
    findingType: 'Normal',
    name: '정상 대장 점막 (Normal colorectal mucosa)',
    description: 'Smooth mucosal integrity with clear vascular network throughout',
    attributes: {
      surface: 'Smooth mucosal integrity, clear vascular pattern',
    },
    isDefault: true,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'proto-col-polyp-is-5mm',
    procedureType: 'Colonoscopy',
    findingType: 'Colon Polyp / Adenoma',
    name: '무경성 선종 용종 4-5mm (Paris 0-Is, 생검 절제)',
    description: 'Small sessile elevated adenoma with tubular pit pattern',
    attributes: {
      morphology: 'Paris 0-Is (Sessile elevated)',
      size: '4 - 5 mm',
      surface: 'Type IIIL (Tubular / Adenomatous)',
      count: 'Solitary (1)',
      intervention: 'Cold forceps polypectomy',
    },
    biopsy: {
      performed: true,
      interventionType: 'Cold forceps polypectomy',
      targetSite: 'Polyp tissue',
      sampleCount: 1,
    },
    isDefault: true,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'proto-col-polyp-ip-emr',
    procedureType: 'Colonoscopy',
    findingType: 'Colon Polyp / Adenoma',
    name: '유경성 용종 8-10mm (Paris 0-Ip, EMR 절제)',
    description: 'Pedunculated polyp successfully removed by endoscopic mucosal resection',
    attributes: {
      morphology: 'Paris 0-Ip (Pedunculated)',
      size: '8 - 10 mm',
      surface: 'Type IV (Branch-like / Tubulovillous)',
      count: 'Solitary (1)',
      intervention: 'Endoscopic mucosal resection (EMR)',
    },
    biopsy: {
      performed: true,
      interventionType: 'Endoscopic mucosal resection (EMR)',
      targetSite: 'Polyp base & head',
      sampleCount: 1,
    },
    isDefault: false,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'proto-col-diverticulum',
    procedureType: 'Colonoscopy',
    findingType: 'Colon Diverticulum',
    name: '단순 결장 게실 (Simple colon diverticula)',
    description: 'Multiple clean uncomplicated diverticular outpouchings',
    attributes: {
      morphology: 'Simple uncomplicated diverticula',
      distribution: 'Sigmoid colon predominant',
      stigmata: 'No active inflammation or bleeding',
    },
    isDefault: true,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'proto-col-hemorrhoids-g2',
    procedureType: 'Colonoscopy',
    findingType: 'Hemorrhoids / Anal Canal Lesion',
    name: '내치핵 2도 (Internal hemorrhoids Grade II)',
    description: 'Internal hemorrhoidal enlargement with spontaneous reduction',
    attributes: {
      stageGrade: 'Grade II (Prolapse upon strain, spontaneous reduction)',
      morphology: 'Internal hemorrhoidal cushion enlargement',
      stigmata: 'No active bleeding',
    },
    isDefault: true,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'proto-col-prep-good',
    procedureType: 'Colonoscopy',
    findingType: 'Bowel Preparation Quality',
    name: '장정결 양호 (BBPS Score 8-9)',
    description: 'Excellent bowel preparation without mucosal obscuring',
    attributes: {
      stageGrade: 'BBPS Score 8 (Good cleansing)',
      surface: 'Clear visualization of all segments',
    },
    isDefault: true,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  },

  // ================= Sigmoidoscopy Prototypes =================
  {
    id: 'proto-sig-normal',
    procedureType: 'Sigmoidoscopy',
    findingType: 'Normal',
    name: '정상 원위부 대장 점막 (Normal distal colon)',
    description: 'Intact mucosa and vascular pattern in rectum and sigmoid colon',
    attributes: {
      surface: 'Smooth mucosal integrity, clear vascular pattern',
    },
    isDefault: true,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'proto-sig-hemorrhoid-g1',
    procedureType: 'Sigmoidoscopy',
    findingType: 'Hemorrhoids / Anal Disease',
    name: '경미 내치핵 1도 (Grade I Internal Hemorrhoid)',
    description: 'Mild prominent hemorrhoidal vascular cushions',
    attributes: {
      stageGrade: 'Grade I (Prominent vascular cushion without prolapse)',
      morphology: 'Internal hemorrhoidal cushion enlargement',
      stigmata: 'No active bleeding',
    },
    isDefault: true,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
];

export const getStoredPrototypes = (): FindingPrototype[] => {
  try {
    const raw = localStorage.getItem(PROTOTYPE_STORAGE_KEY);
    if (!raw) {
      // Initialize with system defaults
      localStorage.setItem(PROTOTYPE_STORAGE_KEY, JSON.stringify(SYSTEM_DEFAULT_PROTOTYPES));
      return SYSTEM_DEFAULT_PROTOTYPES;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
    return SYSTEM_DEFAULT_PROTOTYPES;
  } catch (e) {
    console.error('Failed to parse prototypes from localStorage:', e);
    return SYSTEM_DEFAULT_PROTOTYPES;
  }
};

export const saveAllPrototypes = (prototypes: FindingPrototype[]) => {
  try {
    localStorage.setItem(PROTOTYPE_STORAGE_KEY, JSON.stringify(prototypes));
  } catch (e) {
    console.error('Failed to save prototypes to localStorage:', e);
  }
};

export const getPrototypesForFinding = (
  procedureType: ProcedureType,
  findingType: string
): FindingPrototype[] => {
  const all = getStoredPrototypes();
  return all.filter(
    p => p.procedureType === procedureType && p.findingType === findingType
  );
};

export const getDefaultPrototypeForFinding = (
  procedureType: ProcedureType,
  findingType: string
): FindingPrototype | null => {
  const matching = getPrototypesForFinding(procedureType, findingType);
  if (matching.length === 0) return null;
  const def = matching.find(p => p.isDefault);
  return def || matching[0];
};

export const saveFindingAsDefaultPrototype = (
  procedureType: ProcedureType,
  findingType: string,
  attributes: FindingAttributes,
  biopsy?: BiopsyIntervention,
  customName?: string
): FindingPrototype => {
  const all = getStoredPrototypes();
  const now = new Date().toISOString();
  
  // Unset previous default for this procedure & findingType
  const updatedAll = all.map(p => {
    if (p.procedureType === procedureType && p.findingType === findingType) {
      return { ...p, isDefault: false };
    }
    return p;
  });

  const newProto: FindingPrototype = {
    id: `proto-custom-${Date.now()}`,
    procedureType,
    findingType,
    name: customName || `${findingType} 기본값 (사용자 지정)`,
    description: `User defined default prototype for ${findingType}`,
    attributes: { ...attributes },
    biopsy: biopsy?.performed
      ? {
          performed: true,
          interventionType: biopsy.interventionType,
          targetSite: biopsy.targetSite,
          sampleCount: biopsy.sampleCount,
          bottleLabel: biopsy.bottleLabel,
        }
      : undefined,
    isDefault: true,
    createdAt: now,
    updatedAt: now,
  };

  updatedAll.push(newProto);
  saveAllPrototypes(updatedAll);
  return newProto;
};

export const updatePrototype = (proto: FindingPrototype): FindingPrototype[] => {
  const all = getStoredPrototypes();
  const now = new Date().toISOString();
  let updated = all.map(p => {
    if (p.id === proto.id) {
      return { ...proto, updatedAt: now };
    }
    // If setting as default, unset other defaults in the same group
    if (proto.isDefault && p.procedureType === proto.procedureType && p.findingType === proto.findingType) {
      return { ...p, isDefault: false };
    }
    return p;
  });

  // If new prototype
  if (!updated.some(p => p.id === proto.id)) {
    updated.push({ ...proto, createdAt: now, updatedAt: now });
  }

  saveAllPrototypes(updated);
  return updated;
};

export const deletePrototype = (id: string): FindingPrototype[] => {
  const all = getStoredPrototypes();
  const target = all.find(p => p.id === id);
  const remaining = all.filter(p => p.id !== id);

  // If deleted prototype was default, pick another if available
  if (target?.isDefault) {
    const nextCandidate = remaining.find(
      p => p.procedureType === target.procedureType && p.findingType === target.findingType
    );
    if (nextCandidate) {
      nextCandidate.isDefault = true;
    }
  }

  saveAllPrototypes(remaining);
  return remaining;
};

export const resetPrototypesToSystemDefaults = (): FindingPrototype[] => {
  saveAllPrototypes(SYSTEM_DEFAULT_PROTOTYPES);
  return SYSTEM_DEFAULT_PROTOTYPES;
};
