/**
 * Minimal Standard Terminology (MST 3.0) for Digestive Endoscopy
 * Standard Locations, Finding Headings, and Attributes tailored for:
 * 1. EGD (위내시경 - Esophagogastroduodenoscopy)
 * 2. Colonoscopy (전대장내시경)
 * 3. Sigmoidoscopy (구불결장경)
 */

export type ProcedureType = 'EGD' | 'Colonoscopy' | 'Sigmoidoscopy';

export interface FindingAttributes {
  morphology?: string;
  size?: string;
  count?: string;
  stageGrade?: string;
  surface?: string;
  stigmata?: string;
  intervention?: string;
  distribution?: string;
  customDetails?: string;
}

export interface BiopsyIntervention {
  performed: boolean;
  interventionType: string;
  targetSite: string;
  sampleCount: number;
  bottleLabel?: string;
  sequenceNumber?: number; // 채취 부위 번호 (Sequence #1, #2, #3...)
}

export const BIOPSY_INTERVENTION_TYPES: string[] = [
  'Endoscopic forceps biopsy',
  'Cold snare polypectomy',
  'Hot snare polypectomy',
  'Endoscopic mucosal resection (EMR)',
  'CLO test (Rapid urease test for H. pylori)',
  'Hemostatic clipping',
  'Argon plasma coagulation (APC)',
  'Targeted biopsy',
];

export const BIOPSY_SITES_PRESETS: string[] = [
  'Lesion margin',
  'Lesion base',
  'Lesion center / apex',
  'Ulcer edge',
  'Ulcer base & edge',
  'Entire polyp',
  'Random flat mucosa',
  'Greater curvature',
  'Lesser curvature',
  'Ileocecal valve',
  'Rectal mucosa',
];

export interface Finding {
  id: string;
  location: string;
  findingType: string;
  attributes: FindingAttributes;
  biopsy?: BiopsyIntervention;
  description: string;
}

export const MST_LOCATIONS: Record<ProcedureType, string[]> = {
  EGD: [
    'Esophagus - Upper',
    'Esophagus - Mid',
    'Esophagus - Lower',
    'GE junction (Z-line)',
    'Stomach - Cardia',
    'Stomach - Fundus',
    'Stomach - High Body',
    'Stomach - Mid Body',
    'Stomach - Low Body',
    'Stomach - Angle (Incisura)',
    'Stomach - Antrum',
    'Stomach - Pylorus',
    'Duodenum - Bulb',
    'Duodenum - 2nd portion',
  ],
  Colonoscopy: [
    'Terminal ileum',
    'Ileo-cecal valve',
    'Cecum',
    'Ascending colon',
    'Hepatic flexure',
    'Transverse colon',
    'Splenic flexure',
    'Descending colon',
    'Sigmoid colon',
    'Rectum',
    'Anus / Anal canal',
  ],
  Sigmoidoscopy: [
    'Descending colon',
    'Sigmoid colon',
    'Rectosigmoid junction',
    'Rectum - Upper',
    'Rectum - Mid',
    'Rectum - Lower',
    'Anus / Anal canal',
  ],
};

export interface MstIndicationItem {
  id: string;
  category: string;
  labelKo: string;
  labelEn: string;
}

export const MST_INDICATIONS_BY_PROCEDURE: Record<ProcedureType, MstIndicationItem[]> = {
  EGD: [
    { id: 'egd-screen', category: '검진 및 선별 (Screening)', labelKo: '정기 건강검진 / 국가 위암 검진', labelEn: 'Routine screening / Health check-up' },
    { id: 'egd-dyspepsia', category: '증상 평가 (Symptoms)', labelKo: '상복부 불쾌감 / 소화불량 / 심와부 통증', labelEn: 'Dyspepsia / Epigastric soreness / Upper abdominal pain' },
    { id: 'egd-reflux', category: '증상 평가 (Symptoms)', labelKo: '가슴 쓰림 / 위산 역류 / 역류 증상', labelEn: 'Reflux symptoms / Heartburn / Regurgitation' },
    { id: 'egd-bleeding', category: '출혈 및 빈혈 (Bleeding/Anemia)', labelKo: '상부 위장관 출혈 의심 (토혈 / 흑색변)', labelEn: 'Suspicion of upper GI bleeding (Hematemesis / Melena)' },
    { id: 'egd-anemia', category: '출혈 및 빈혈 (Bleeding/Anemia)', labelKo: '원인 불명의 철결핍성 빈혈', labelEn: 'Unexplained iron deficiency anemia' },
    { id: 'egd-dysphagia', category: '증상 평가 (Symptoms)', labelKo: '연하곤란 / 음식물 삼킴 장애 / 연하통', labelEn: 'Dysphagia / Odynophagia' },
    { id: 'egd-weightloss', category: '경고 증상 (Alarm signs)', labelKo: '의도치 않은 체중 감소 / 식욕 부진', labelEn: 'Unintended weight loss / Anorexia' },
    { id: 'egd-nausea', category: '증상 평가 (Symptoms)', labelKo: '지속적인 오심 및 구토', labelEn: 'Persistent nausea and vomiting' },
    { id: 'egd-ulcer-fup', category: '추적 및 감시 (Surveillance)', labelKo: '소화성 궤양 치유 여부 확인 및 추적검사', labelEn: 'Surveillance of peptic ulcer healing' },
    { id: 'egd-polyp-fup', category: '추적 및 감시 (Surveillance)', labelKo: '위 용종 / 선종 절제술(EMR/ESD) 후 추적', labelEn: 'Follow-up after gastric polypectomy / ESD' },
    { id: 'egd-atrophic-fup', category: '추적 및 감시 (Surveillance)', labelKo: '만성 위축성 위염 / 장상피화생 / 바렛식도 추적', labelEn: 'Surveillance of chronic atrophic gastritis / Barrett esophagus' },
    { id: 'egd-preop', category: '수술 전 평가 (Pre-op)', labelKo: '수술 전 상부위장관 평가', labelEn: 'Preoperative endoscopic assessment' },
  ],
  Colonoscopy: [
    { id: 'col-screen', category: '검진 및 선별 (Screening)', labelKo: '정기 대장 건강검진 / 국가 암검진', labelEn: 'Routine colorectal screening / Health check-up' },
    { id: 'col-fobt', category: '선별 검사 이상 (Positive Screen)', labelKo: '분변 잠혈 반응 검사 양성 (FOBT/FIT Positive)', labelEn: 'Positive fecal occult blood test (FOBT / FIT)' },
    { id: 'col-bleeding', category: '출혈 (Bleeding)', labelKo: '혈변 / 직장 출혈 (Hematochezia / Melena)', labelEn: 'Hematochezia / Lower GI bleeding / Rectal bleeding' },
    { id: 'col-bowel-habit', category: '증상 평가 (Symptoms)', labelKo: '배변 습관 변화 (만성 설사 / 변비)', labelEn: 'Change in bowel habits (Chronic diarrhea / Constipation)' },
    { id: 'col-abdo-pain', category: '증상 평가 (Symptoms)', labelKo: '원인 불명의 만성 복통 / 하복부 불쾌감', labelEn: 'Chronic abdominal pain / Lower abdominal discomfort' },
    { id: 'col-polyp-fup', category: '추적 및 감시 (Surveillance)', labelKo: '대장 용종 절제술 후 정기 추적검사', labelEn: 'Post-polypectomy surveillance' },
    { id: 'col-family-hx', category: '위험군 (High Risk)', labelKo: '대장암 또는 대장 선종 가족력', labelEn: 'Family history of colorectal neoplasm / cancer' },
    { id: 'col-ibd-fup', category: '추적 및 감시 (Surveillance)', labelKo: '염증성 장질환 (궤양성 대장염/크론병) 평가 및 감시', labelEn: 'Surveillance / Evaluation of IBD (UC / Crohn disease)' },
    { id: 'col-anemia', category: '전신 증상 (Systemic)', labelKo: '원인 불명의 철결핍성 빈혈 / 체중 감소', labelEn: 'Unexplained iron deficiency anemia / Weight loss' },
    { id: 'col-radiology', category: '영상 이상 소견 (Radiologic)', labelKo: '복부 CT 등 타 영상 검사상 대장벽 비후 / 이상 소견', labelEn: 'Abnormal radiological / CT finding of colon' },
  ],
  Sigmoidoscopy: [
    { id: 'sig-bleeding', category: '출혈 (Bleeding)', labelKo: '선홍색 혈변 / 직장 출혈 정밀 평가', labelEn: 'Hematochezia / Bright red blood per rectum' },
    { id: 'sig-proctitis', category: '증상 평가 (Symptoms)', labelKo: '배변 후 잔변감 / 항문 직장부 통증 / 직장염 의심', labelEn: 'Tenesmus / Rectal pain / Suspicion of proctitis' },
    { id: 'sig-polyp-fup', category: '추적 (Follow-up)', labelKo: '원위부 결장 / 직장 용종 절제 후 추적', labelEn: 'Follow-up of distal colon / rectal polyp' },
    { id: 'sig-diarrhea', category: '증상 평가 (Symptoms)', labelKo: '만성 설사 원위부 대장 점막 평가', labelEn: 'Evaluation of chronic distal diarrhea' },
    { id: 'sig-screen', category: '선별 검사 (Screening)', labelKo: '원위부 대장 제한적 검진', labelEn: 'Distal colon / Rectum screening' },
  ],
};

export interface AttributeOptionConfig {
  key: keyof FindingAttributes;
  label: string;
  options: string[];
}

export interface FindingConfig {
  label: string;
  attributeConfigs: AttributeOptionConfig[];
  defaultAttributes: FindingAttributes;
}

// ==========================================
// 1. EGD (위내시경) MST 3.0 Findings Catalog
// ==========================================
export const EGD_FINDINGS_CATALOG: Record<string, FindingConfig> = {
  'Normal': {
    label: 'Normal (정상 소견)',
    attributeConfigs: [
      {
        key: 'surface',
        label: 'Mucosa & Vascularity',
        options: [
          'Smooth pink mucosa, intact vascular pattern',
          'Regular mucosal relief without erosion or ulcer',
          'Clean lumen, normal peristalsis',
          'Intact Z-line at appropriate diaphragmatic level',
        ],
      },
    ],
    defaultAttributes: {
      surface: 'Smooth pink mucosa, intact vascular pattern',
    },
  },
  'Reflux Esophagitis': {
    label: 'Reflux Esophagitis (역류성 식도염)',
    attributeConfigs: [
      {
        key: 'stageGrade',
        label: 'LA Classification',
        options: [
          'LA Grade A (Mucosal break ≤5mm)',
          'LA Grade B (Mucosal break >5mm, non-confluent)',
          'LA Grade C (Confluent break <75% circumference)',
          'LA Grade D (Confluent break ≥75% circumference)',
          'Minimal change (Erythema / blurring of Z-line)',
        ],
      },
      {
        key: 'distribution',
        label: 'Location / Extent',
        options: [
          'Just above gastroesophageal junction',
          'Distal esophagus mucosal folds',
          'Circumferential mucosal breaks',
        ],
      },
      {
        key: 'stigmata',
        label: 'Associated Findings',
        options: [
          'No complication',
          'Sliding hiatal hernia present',
          'Suspicion of Barrett esophagus (salmon-colored mucosa)',
          'Superficial bleeding / contact friability',
          'Peptic stricture with lumen narrowing',
        ],
      },
    ],
    defaultAttributes: {
      stageGrade: 'LA Grade A (Mucosal break ≤5mm)',
      distribution: 'Just above gastroesophageal junction',
      stigmata: 'No complication',
    },
  },
  'Gastritis / Mucosal Change': {
    label: 'Gastritis / Mucosal Change (위염 / 점막 변화)',
    attributeConfigs: [
      {
        key: 'morphology',
        label: 'Gastritis Type',
        options: [
          'Superficial gastritis (표재성 위염)',
          'Atrophic gastritis (위축성 위염)',
          'Erosive gastritis (미란성 위염)',
          'Intestinal metaplasia (장상피화생)',
          'Hemorrhagic gastritis (출혈성 위염)',
          'Hypertrophic gastritis (비후성 위염)',
          'Bile reflux gastritis (담즙 역류성 위염)',
        ],
      },
      {
        key: 'stageGrade',
        label: 'Kimura-Takemoto Extent',
        options: [
          'None / Not specified',
          'Closed C-1 (Antrum only)',
          'Closed C-2 (Lower body lesser curvature)',
          'Closed C-3 (Upper body lesser curvature)',
          'Open O-1 (Lesser curvature to cardia)',
          'Open O-2 (Extending to anterior/posterior wall)',
          'Open O-3 (Diffuse pan-atrophy)',
        ],
      },
      {
        key: 'distribution',
        label: 'Distribution',
        options: [
          'Antrum-predominant (전정부 위주)',
          'Body-predominant (체부 위주)',
          'Diffuse (전반적)',
          'Patchy (산재성)',
          'Linear erythematous streaks (선상 발적)',
        ],
      },
      {
        key: 'intervention',
        label: 'Intervention / Test',
        options: [
          'Observation',
          'CLO test (Rapid Urease Test) performed',
          'Biopsy for histology taken',
        ],
      },
    ],
    defaultAttributes: {
      morphology: 'Superficial gastritis (표재성 위염)',
      stageGrade: 'None / Not specified',
      distribution: 'Antrum-predominant (전정부 위주)',
      intervention: 'Observation',
    },
  },
  'Peptic Ulcer': {
    label: 'Peptic Ulcer (소화성 궤양 - 위/십이지장)',
    attributeConfigs: [
      {
        key: 'stageGrade',
        label: 'Stage (Sakita-Miwa)',
        options: [
          'Active stage A1 (Thick white coat, prominent edema)',
          'Active stage A2 (Thin white coat, hyperemic margin)',
          'Healing stage H1 (Thin exudate, converging mucosal folds)',
          'Healing stage H2 (Cobblestone regenerating epithelium)',
          'Scarring stage S1 (Red scar with fold convergence)',
          'Scarring stage S2 (White scar, mature)',
        ],
      },
      {
        key: 'stigmata',
        label: 'Bleeding Stigmata (Forrest)',
        options: [
          'Forrest III (Clean ulcer base, no stigmata)',
          'Forrest IIc (Flat pigmented / dark spot)',
          'Forrest IIb (Adherent clot)',
          'Forrest IIa (Non-bleeding visible vessel)',
          'Forrest Ib (Oozing hemorrhage)',
          'Forrest Ia (Spurting arterial hemorrhage)',
        ],
      },
      {
        key: 'size',
        label: 'Size (최대 직경)',
        options: ['< 5 mm', '5 - 10 mm', '10 - 20 mm', '> 20 mm (Giant ulcer)'],
      },
      {
        key: 'morphology',
        label: 'Shape & Margins',
        options: [
          'Round with smooth margin',
          'Oval with sharp regular margin',
          'Linear shape with fold convergence',
          'Irregular shape with nodular/infiltrative margin',
        ],
      },
    ],
    defaultAttributes: {
      stageGrade: 'Active stage A1 (Thick white coat, prominent edema)',
      stigmata: 'Forrest III (Clean ulcer base, no stigmata)',
      size: '5 - 10 mm',
      morphology: 'Round with smooth margin',
    },
  },
  'Gastric / Esophageal Polyp': {
    label: 'Gastric / Esophageal Polyp (위/식도 용종)',
    attributeConfigs: [
      {
        key: 'morphology',
        label: 'Paris & Histologic Suspicion',
        options: [
          'Fundic gland polyp (위저선 용종, translucent pink, smooth)',
          'Hyperplastic polyp (증식성 용종, hyperemic, lobulated)',
          'Gastric adenoma (위선종, flat/elevated reddish plaque)',
          'Paris 0-Is (Sessile, 무경성)',
          'Paris 0-Ip (Pedunculated, 유경성)',
          'Paris 0-IIa (Slightly elevated, 편평융기형)',
        ],
      },
      {
        key: 'size',
        label: 'Size (크기)',
        options: ['< 5 mm', '5 - 9 mm', '10 - 19 mm', '≥ 20 mm'],
      },
      {
        key: 'count',
        label: 'Quantity (개수)',
        options: ['Single (1개)', 'Few (2 - 3개)', 'Multiple (4 - 9개)', 'Polyposis (≥ 10개)'],
      },
      {
        key: 'intervention',
        label: 'Intervention',
        options: [
          'Observation',
          'Cold snare polypectomy (완전 절제)',
          'Hot snare polypectomy',
          'Endoscopic Mucosal Resection (EMR)',
          'Forceps biopsy taken',
        ],
      },
    ],
    defaultAttributes: {
      morphology: 'Fundic gland polyp (위저선 용종, translucent pink, smooth)',
      size: '< 5 mm',
      count: 'Single (1개)',
      intervention: 'Observation',
    },
  },
  'Esophagogastric Varices': {
    label: 'Esophagogastric Varices (식도 / 위 정맥류)',
    attributeConfigs: [
      {
        key: 'morphology',
        label: 'Form / Caliber (F)',
        options: [
          'F1 (Straight, small-caliber varices)',
          'F2 (Moderately enlarged, beady/tortuous)',
          'F3 (Markedly enlarged, tumorous/nodular)',
        ],
      },
      {
        key: 'surface',
        label: 'Color (C)',
        options: ['Cw (White varices)', 'Cb (Blue varices)'],
      },
      {
        key: 'stigmata',
        label: 'Red Color Sign (RC)',
        options: [
          'RC0 (No red color sign)',
          'RC1 (Few red spots/stripes)',
          'RC2 (Moderate cherry-red spots)',
          'RC3 (Extensive red wale marking)',
        ],
      },
      {
        key: 'intervention',
        label: 'Bleeding & Treatment',
        options: [
          'No bleeding signs, observation',
          'Endoscopic Variceal Ligation (EVL) performed',
          'Histoacryl injection (EVO) performed',
        ],
      },
    ],
    defaultAttributes: {
      morphology: 'F1 (Straight, small-caliber varices)',
      surface: 'Cw (White varices)',
      stigmata: 'RC0 (No red color sign)',
      intervention: 'No bleeding signs, observation',
    },
  },
  'Subepithelial Tumor': {
    label: 'Subepithelial Tumor (점막하 종양 / SET)',
    attributeConfigs: [
      {
        key: 'morphology',
        label: 'Presumed Subtype',
        options: [
          'Suspected GIST / Leiomyoma (Firm subepithelial elevation)',
          'Ectopic pancreas (Central umbilication / ductal dimple)',
          'Lipoma (Soft, positive pillow/cushion sign)',
          'Granular cell tumor / Schwannoma',
        ],
      },
      {
        key: 'size',
        label: 'Estimated Size',
        options: ['< 10 mm', '10 - 20 mm', '20 - 30 mm', '> 30 mm'],
      },
      {
        key: 'surface',
        label: 'Overlying Mucosa & Signs',
        options: [
          'Normal intact overlying mucosa, positive rolling sign',
          'Central umbilication without ulcer',
          'Mucosal bridging fold, negative pillow sign',
          'Surface ulceration / bleeding',
        ],
      },
    ],
    defaultAttributes: {
      morphology: 'Suspected GIST / Leiomyoma (Firm subepithelial elevation)',
      size: '< 10 mm',
      surface: 'Normal intact overlying mucosa, positive rolling sign',
    },
  },
  'Duodenitis / Duodenal Lesion': {
    label: 'Duodenitis / Duodenal Lesion (십이지장염 및 병변)',
    attributeConfigs: [
      {
        key: 'morphology',
        label: 'Lesion Type',
        options: [
          'Erythematous duodenitis (점막 발적)',
          'Erosive duodenitis (다발성 미란)',
          'Nodular duodenitis (Brunner gland hyperplasia, 결절성)',
          'Duodenal adenoma (elevated reddish plaque)',
          'Ectopic gastric mucosa in bulb',
        ],
      },
      {
        key: 'distribution',
        label: 'Location',
        options: [
          'Duodenal bulb anterior wall',
          'Duodenal bulb superior fornix',
          'Duodenal bulb diffuse',
          'Duodenal 2nd portion (descending)',
        ],
      },
    ],
    defaultAttributes: {
      morphology: 'Erythematous duodenitis (점막 발적)',
      distribution: 'Duodenal bulb anterior wall',
    },
  },
  'Gastric / Esophageal Neoplasm': {
    label: 'Gastric / Esophageal Neoplasm (악성 의심 종양)',
    attributeConfigs: [
      {
        key: 'morphology',
        label: 'Classification (Borrmann / EGC)',
        options: [
          'Borrmann Type I (Polypoid / Fungating mass)',
          'Borrmann Type II (Ulcerated mass with sharp raised margins)',
          'Borrmann Type III (Ulcerated mass with diffuse infiltrative margins)',
          'Borrmann Type IV (Diffuse infiltrative / Linitis plastica)',
          'Early Gastric Cancer (EGC Type IIa/IIb/IIc)',
          'Esophageal squamous neoplasm (Lugol voiding / friable mass)',
        ],
      },
      {
        key: 'size',
        label: 'Estimated Size',
        options: ['< 2 cm', '2 - 4 cm', '4 - 6 cm', '> 6 cm'],
      },
      {
        key: 'surface',
        label: 'Surface & Lumen Effect',
        options: [
          'Friable, spontaneous contact bleeding, partial luminal narrowing',
          'Necrotic debris on surface, scope passed without resistance',
          'Marked luminal stenosis, endoscope could not be passed',
        ],
      },
    ],
    defaultAttributes: {
      morphology: 'Borrmann Type II (Ulcerated mass with sharp raised margins)',
      size: '2 - 4 cm',
      surface: 'Friable, spontaneous contact bleeding, partial luminal narrowing',
    },
  },
  'Vascular Ectasia / GAVE': {
    label: 'Vascular Ectasia / GAVE (혈관이형성증 / 수박위)',
    attributeConfigs: [
      {
        key: 'morphology',
        label: 'Lesion Appearance',
        options: [
          'Watermelon stomach (GAVE, linear antral erythematous stripes)',
          'Spider-like / stellate cherry-red vascular ectasia',
          'Punctate vascular ectasias',
        ],
      },
      {
        key: 'stigmata',
        label: 'Bleeding Status',
        options: ['Non-bleeding at time of exam', 'Active oozing hemorrhage observed'],
      },
    ],
    defaultAttributes: {
      morphology: 'Watermelon stomach (GAVE, linear antral erythematous stripes)',
      stigmata: 'Non-bleeding at time of exam',
    },
  },
  'Custom': {
    label: 'Custom Finding (직접 입력)',
    attributeConfigs: [],
    defaultAttributes: {},
  },
};

// ==========================================
// 2. Colonoscopy (전대장내시경) MST 3.0 Findings Catalog
// ==========================================
export const COLONOSCOPY_FINDINGS_CATALOG: Record<string, FindingConfig> = {
  'Normal': {
    label: 'Normal (정상 소견)',
    attributeConfigs: [
      {
        key: 'surface',
        label: 'Mucosa & Vascularity',
        options: [
          'Clear mucosal vascular network, intact haustral folds, normal terminal ileum villi',
          'Clean colon lumen without polyp, ulcer, or erosion',
          'Normal mucosal appearance throughout all segments',
        ],
      },
    ],
    defaultAttributes: {
      surface: 'Clear mucosal vascular network, intact haustral folds, normal terminal ileum villi',
    },
  },
  'Colon Polyp / Adenoma': {
    label: 'Colon Polyp / Adenoma (대장 용종 / 선종)',
    attributeConfigs: [
      {
        key: 'morphology',
        label: 'Paris Classification (Morphology)',
        options: [
          'Paris 0-Is (Sessile, 무경성)',
          'Paris 0-Ip (Pedunculated, 유경성)',
          'Paris 0-Isp (Subpedunculated, 아유경성)',
          'Paris 0-IIa (Slightly elevated, 편평융기형)',
          'Paris 0-IIa+Is (Lateral Spreading Tumor - Granular LST-G)',
          'Paris 0-IIb (Flat, 평탄형)',
          'Paris 0-IIc (Slightly depressed, 편평함몰형)',
        ],
      },
      {
        key: 'surface',
        label: 'NICE / Surface Classification',
        options: [
          'NICE Type 1 (Hyperplastic / Sessile serrated lesion, faint vessels)',
          'NICE Type 2 (Tubular / Tubulovillous adenoma, brown vessels around pits)',
          'NICE Type 3 (Suspicion of deep submucosal cancer, disrupted vessels)',
          'Smooth surface, regular microvascular pattern',
          'Lobulated / Granular surface (Type III/IV)',
        ],
      },
      {
        key: 'size',
        label: 'Size (크기)',
        options: [
          '< 5 mm (Diminutive)',
          '5 - 9 mm (Small)',
          '10 - 19 mm (Intermediate)',
          '≥ 20 mm (Large / LST)',
        ],
      },
      {
        key: 'count',
        label: 'Quantity (개수)',
        options: [
          'Single (1개)',
          'Few (2 - 3개)',
          'Multiple (4 - 9개)',
          'Polyposis (≥ 10개)',
        ],
      },
      {
        key: 'intervention',
        label: 'Resection Method',
        options: [
          'Cold snare polypectomy (완전 절제)',
          'Hot snare polypectomy',
          'Endoscopic Mucosal Resection (EMR)',
          'Cold forceps biopsy',
          'Observation (Diminutive rectal hyperplastic polyp)',
        ],
      },
    ],
    defaultAttributes: {
      morphology: 'Paris 0-Is (Sessile, 무경성)',
      surface: 'NICE Type 2 (Tubular / Tubulovillous adenoma, brown vessels around pits)',
      size: '< 5 mm (Diminutive)',
      count: 'Single (1개)',
      intervention: 'Cold snare polypectomy (완전 절제)',
    },
  },
  'Colitis / Inflammatory Bowel Disease': {
    label: 'Colitis / IBD (대장염 / 염증성 장질환)',
    attributeConfigs: [
      {
        key: 'stageGrade',
        label: 'Mayo Endoscopic Score (Severity)',
        options: [
          'Mayo 0 (Normal or inactive disease)',
          'Mayo 1 (Mild: erythema, decreased vascular pattern, mild friability)',
          'Mayo 2 (Moderate: marked erythema, absent vascularity, friability, erosions)',
          'Mayo 3 (Severe: spontaneous bleeding, ulceration)',
        ],
      },
      {
        key: 'morphology',
        label: 'Disease Type & Mucosal Features',
        options: [
          'Ulcerative colitis (궤양성 대장염: continuous diffuse granularity)',
          'Crohn disease (크론병: aphthous ulcerations, cobblestoning, skip lesions)',
          'Ischemic colitis (허혈성 대장염: segmental dusky mucosal edema/petechiae)',
          'Pseudomembranous colitis (위막성 대장염: discrete elevated yellow-white plaques)',
          'Infectious / Nonspecific colitis (경도 삼출물 및 발적)',
        ],
      },
      {
        key: 'distribution',
        label: 'Extent of Disease',
        options: [
          'Proctitis (직장에 국한)',
          'Left-sided colitis (하행결장 이하)',
          'Extensive / Pancolitis (전대장 침범)',
          'Segmental involvement with rectal sparing',
        ],
      },
    ],
    defaultAttributes: {
      stageGrade: 'Mayo 1 (Mild: erythema, decreased vascular pattern, mild friability)',
      morphology: 'Ulcerative colitis (궤양성 대장염: continuous diffuse granularity)',
      distribution: 'Left-sided colitis (하행결장 이하)',
    },
  },
  'Colon Diverticulum': {
    label: 'Colon Diverticulum (대장 게실)',
    attributeConfigs: [
      {
        key: 'count',
        label: 'Number & Distribution',
        options: [
          'Single diverticulum',
          'Multiple diverticula (Right colon predominant)',
          'Multiple diverticula (Left colon / Sigmoid predominant)',
          'Bilateral extensive pan-diverticulosis',
        ],
      },
      {
        key: 'stigmata',
        label: 'Inflammation & Status',
        options: [
          'Clean ostia, no signs of inflammation',
          'Fecalith impacted inside ostium',
          'Peridiverticular erythema and edema (Diverticulitis)',
          'Recent diverticular hemorrhage stigmata (active/clot)',
        ],
      },
    ],
    defaultAttributes: {
      count: 'Multiple diverticula (Left colon / Sigmoid predominant)',
      stigmata: 'Clean ostia, no signs of inflammation',
    },
  },
  'Colorectal Cancer / Mass': {
    label: 'Colorectal Cancer / Mass (대장암 / 종양성 종괴)',
    attributeConfigs: [
      {
        key: 'morphology',
        label: 'Macroscopic Type',
        options: [
          'Fungating polypoid mass (융기형 종괴)',
          'Ulcerofungating mass with raised rolled borders (궤양융기형)',
          'Annular constricting apple-core lesion (환상 협착형)',
          'Ulceroinfiltrative mass (궤양침윤형)',
        ],
      },
      {
        key: 'size',
        label: 'Estimated Size',
        options: ['< 3 cm', '3 - 5 cm', '> 5 cm', 'Circumferential (>75% luminal involvement)'],
      },
      {
        key: 'surface',
        label: 'Lumen Passage & Surface',
        options: [
          'Endoscope passed without resistance, friable ulcerated surface',
          'Endoscope passed with slight resistance',
          'Impassable complete luminal obstruction',
        ],
      },
    ],
    defaultAttributes: {
      morphology: 'Ulcerofungating mass with raised rolled borders (궤양융기형)',
      size: '3 - 5 cm',
      surface: 'Endoscope passed without resistance, friable ulcerated surface',
    },
  },
  'Hemorrhoids / Anal Canal Lesion': {
    label: 'Hemorrhoids / Anal Canal Lesion (치핵 / 항문 병변)',
    attributeConfigs: [
      {
        key: 'stageGrade',
        label: 'Internal Hemorrhoids (Goligher Grade)',
        options: [
          'Grade I (Enlarged prominent vascular cushions, no prolapse)',
          'Grade II (Prolapse during defecation, spontaneous reduction)',
          'Grade III (Prolapse during defecation, requiring manual reduction)',
          'Grade IV (Permanently prolapsed, irreducible cushions)',
          'No significant internal hemorrhoids',
        ],
      },
      {
        key: 'morphology',
        label: 'Associated Anal Canal Findings',
        options: [
          'Clean anal canal without fissure or fistula',
          'External hemorrhoids present',
          'Thrombosed external hemorrhoid (혈전성 외치핵)',
          'Anal fissure (치열, posterior midline ulceration)',
          'Anal fistula external opening / discharge',
          'Hypertrophied anal papilla (비후성 항문유두)',
        ],
      },
      {
        key: 'stigmata',
        label: 'Congestion & Bleeding',
        options: [
          'Non-bleeding, mild vascular congestion',
          'Marked congestion with fresh blood oozing on retroflexion',
          'No active bleeding observed',
        ],
      },
    ],
    defaultAttributes: {
      stageGrade: 'Grade I (Enlarged prominent vascular cushions, no prolapse)',
      morphology: 'Clean anal canal without fissure or fistula',
      stigmata: 'Non-bleeding, mild vascular congestion',
    },
  },
  'Melanosis Coli': {
    label: 'Melanosis Coli (대장 흑색증)',
    attributeConfigs: [
      {
        key: 'stageGrade',
        label: 'Severity / Pattern',
        options: [
          'Grade I (Mild light-brown speckled mucosal pigmentation)',
          'Grade II (Moderate dark-brown tiger/leopard-skin pattern)',
          'Grade III (Severe dark blackish-brown mucosal discoloration)',
        ],
      },
      {
        key: 'distribution',
        label: 'Distribution',
        options: [
          'Right colon predominant (Cecum & Ascending)',
          'Rectum and sigmoid predominant',
          'Diffuse throughout entire colon (terminal ileum spared)',
        ],
      },
    ],
    defaultAttributes: {
      stageGrade: 'Grade I (Mild light-brown speckled mucosal pigmentation)',
      distribution: 'Right colon predominant (Cecum & Ascending)',
    },
  },
  'Vascular Ectasia / Angiodysplasia': {
    label: 'Vascular Ectasia / Angiodysplasia (대장 혈관이형성증)',
    attributeConfigs: [
      {
        key: 'morphology',
        label: 'Lesion Characteristics',
        options: [
          'Punctate cherry-red vascular tuft',
          'Stellate spider-like coral-red mucosal ectasia',
          'Multiple discrete vascular ectasias',
        ],
      },
      {
        key: 'stigmata',
        label: 'Bleeding Status',
        options: ['Non-bleeding at time of exam', 'Active oozing hemorrhage observed'],
      },
      {
        key: 'intervention',
        label: 'Intervention',
        options: [
          'Observation',
          'Argon Plasma Coagulation (APC) applied successfully',
          'Hemostatic clip applied',
        ],
      },
    ],
    defaultAttributes: {
      morphology: 'Stellate spider-like coral-red mucosal ectasia',
      stigmata: 'Non-bleeding at time of exam',
      intervention: 'Argon Plasma Coagulation (APC) applied successfully',
    },
  },
  'Bowel Preparation Quality': {
    label: 'Bowel Preparation Quality (장정결도 평가)',
    attributeConfigs: [
      {
        key: 'stageGrade',
        label: 'Boston Bowel Prep Scale (BBPS)',
        options: [
          'BBPS 9/9 (Excellent: perfect mucosal visualization in all segments)',
          'BBPS 7-8/9 (Good: small liquid residue easily aspirated)',
          'BBPS 6/9 (Adequate: clearing required, entire mucosa seen)',
          'BBPS < 6/9 (Poor / Inadequate: solid feces preventing adequate evaluation)',
        ],
      },
      {
        key: 'distribution',
        label: 'Adequacy for Adenoma Detection',
        options: [
          'Adequate for polyp detection throughout all colon segments',
          'Partially compromised in right colon due to residual fluid',
          'Inadequate, early repeat colonoscopy recommended',
        ],
      },
    ],
    defaultAttributes: {
      stageGrade: 'BBPS 7-8/9 (Good: small liquid residue easily aspirated)',
      distribution: 'Adequate for polyp detection throughout all colon segments',
    },
  },
  'Custom': {
    label: 'Custom Finding (직접 입력)',
    attributeConfigs: [],
    defaultAttributes: {},
  },
};

// ==========================================
// 3. Sigmoidoscopy (구불결장경) MST 3.0 Findings Catalog
// ==========================================
export const SIGMOIDOSCOPY_FINDINGS_CATALOG: Record<string, FindingConfig> = {
  'Normal': {
    label: 'Normal (정상 소견)',
    attributeConfigs: [
      {
        key: 'surface',
        label: 'Mucosa & Vascularity',
        options: [
          'Normal distal colon and rectal mucosa, sharp valves of Houston, clear vascular pattern',
          'Clean mucosa without inflammation, erosion, or polyp',
          'Smooth pink mucosa, normal rectal distensibility',
        ],
      },
    ],
    defaultAttributes: {
      surface: 'Normal distal colon and rectal mucosa, sharp valves of Houston, clear vascular pattern',
    },
  },
  'Sigmoid / Rectal Polyp': {
    label: 'Sigmoid / Rectal Polyp (구불결장 및 직장 용종)',
    attributeConfigs: [
      {
        key: 'morphology',
        label: 'Paris & Presumed Histology',
        options: [
          'Paris 0-Is (Sessile, 무경성)',
          'Paris 0-Ip (Pedunculated, 유경성)',
          'Paris 0-Isp (Subpedunculated, 아유경성)',
          'Paris 0-IIa (Slightly elevated, 편평융기형)',
          'Diminutive hyperplastic polyp (<5mm, pale smooth surface)',
          'Tubular adenoma suspected (reddish, granular surface)',
        ],
      },
      {
        key: 'size',
        label: 'Size (크기)',
        options: [
          '< 5 mm (Diminutive)',
          '5 - 9 mm (Small)',
          '10 - 19 mm (Intermediate)',
          '≥ 20 mm',
        ],
      },
      {
        key: 'count',
        label: 'Quantity (개수)',
        options: ['Single (1개)', 'Few (2 - 3개)', 'Multiple (≥ 4개)'],
      },
      {
        key: 'intervention',
        label: 'Resection / Biopsy',
        options: [
          'Cold snare polypectomy (완전 절제)',
          'Hot snare polypectomy',
          'Forceps biopsy taken',
          'Observation (Rectal diminutive hyperplastic polyp)',
        ],
      },
    ],
    defaultAttributes: {
      morphology: 'Paris 0-Is (Sessile, 무경성)',
      size: '< 5 mm (Diminutive)',
      count: 'Single (1개)',
      intervention: 'Cold snare polypectomy (완전 절제)',
    },
  },
  'Proctitis / Distal Colitis': {
    label: 'Proctitis / Distal Colitis (직장염 / 원위부 대장염)',
    attributeConfigs: [
      {
        key: 'morphology',
        label: 'Proctitis Subtype',
        options: [
          'Ulcerative proctitis (궤양성 직장염: Mayo 1-3, diffuse granularity & friability)',
          'Radiation proctitis (방사선 직장염: multiple telangiectasias, contact bleeding)',
          'Infectious / STI proctitis (purulent mucus, friable rectal mucosa)',
          'Nonspecific distal proctitis (mild mucosal hyperemia)',
        ],
      },
      {
        key: 'distribution',
        label: 'Distance from Anal Verge',
        options: [
          'Limited to lower rectum (< 5 cm from anal verge)',
          'Extending to mid-upper rectum (< 15 cm from anal verge)',
          'Extending through rectosigmoid junction (> 15 cm)',
        ],
      },
      {
        key: 'stigmata',
        label: 'Friability & Exudate',
        options: [
          'Mild friability, absent spontaneous bleeding',
          'Marked friability with spontaneous contact oozing',
          'Mucopurulent exudate with superficial erosions',
          'Discrete telangiectasias with oozing (Radiation-induced)',
        ],
      },
    ],
    defaultAttributes: {
      morphology: 'Ulcerative proctitis (궤양성 직장염: Mayo 1-3, diffuse granularity & friability)',
      distribution: 'Extending to mid-upper rectum (< 15 cm from anal verge)',
      stigmata: 'Mild friability, absent spontaneous bleeding',
    },
  },
  'Hemorrhoids / Anal Disease': {
    label: 'Hemorrhoids / Anal Disease (치핵 및 항문 질환)',
    attributeConfigs: [
      {
        key: 'stageGrade',
        label: 'Goligher Classification (Internal Hemorrhoids)',
        options: [
          'Grade I (Enlarged prominent vascular cushions, no prolapse)',
          'Grade II (Prolapse on defecation, spontaneous reduction)',
          'Grade III (Prolapse requiring manual reduction)',
          'Grade IV (Permanently prolapsed, irreducible)',
          'No significant internal hemorrhoids',
        ],
      },
      {
        key: 'morphology',
        label: 'Anal Canal Findings (Inverted View)',
        options: [
          'Congested internal hemorrhoid cushions, non-bleeding',
          'Marked congestion with active contact bleeding',
          'External thrombosed hemorrhoid (외치핵)',
          'Posterior midline anal fissure with sentinel pile (치열)',
          'Hypertrophied anal papilla (비후성 항문유두)',
          'Clean anal canal',
        ],
      },
    ],
    defaultAttributes: {
      stageGrade: 'Grade I (Enlarged prominent vascular cushions, no prolapse)',
      morphology: 'Congested internal hemorrhoid cushions, non-bleeding',
    },
  },
  'Solitary Rectal Ulcer Syndrome': {
    label: 'Solitary Rectal Ulcer (SRUS, 고립성 직장 궤양)',
    attributeConfigs: [
      {
        key: 'morphology',
        label: 'Lesion Characteristics',
        options: [
          'Shallow ulceration with white fibrinous slough on anterior rectal wall (5-10cm from AV)',
          'Polypoid hyperemic mucosal fold on anterior rectal wall',
          'Erythematous granular mucosal patch with surrounding hyperemia',
        ],
      },
      {
        key: 'size',
        label: 'Size',
        options: ['< 1 cm', '1 - 2 cm', '2 - 3 cm', '> 3 cm'],
      },
      {
        key: 'intervention',
        label: 'Intervention',
        options: [
          'Targeted forceps biopsies taken (rule out malignancy/confirm fibromuscular obliteration)',
          'Observation and conservative management',
        ],
      },
    ],
    defaultAttributes: {
      morphology: 'Shallow ulceration with white fibrinous slough on anterior rectal wall (5-10cm from AV)',
      size: '1 - 2 cm',
      intervention: 'Targeted forceps biopsies taken (rule out malignancy/confirm fibromuscular obliteration)',
    },
  },
  'Sigmoid Diverticulum': {
    label: 'Sigmoid Diverticulum (구불결장 게실)',
    attributeConfigs: [
      {
        key: 'count',
        label: 'Number of Diverticula',
        options: [
          'Single sigmoid diverticulum',
          'Few sigmoid diverticula (2 - 4)',
          'Multiple sigmoid diverticulosis (≥ 5)',
        ],
      },
      {
        key: 'stigmata',
        label: 'Inflammatory Status',
        options: [
          'Clean ostia, no inflammation',
          'Fecalith impacted in ostium',
          'Erythema and edema around ostia (Diverticulitis)',
        ],
      },
    ],
    defaultAttributes: {
      count: 'Multiple sigmoid diverticulosis (≥ 5)',
      stigmata: 'Clean ostia, no inflammation',
    },
  },
  'Rectal / Sigmoid Mass': {
    label: 'Rectal / Sigmoid Mass (직장 및 구불결장 종양)',
    attributeConfigs: [
      {
        key: 'morphology',
        label: 'Macroscopic Appearance',
        options: [
          'Polypoid fungating mass (융기형 종괴)',
          'Ulcerofungating mass with elevated margin (궤양융기형)',
          'Annular constricting lesion (환상 협착형)',
        ],
      },
      {
        key: 'distribution',
        label: 'Distance from Anal Verge',
        options: [
          'Low rectum (0 - 5 cm from anal verge)',
          'Mid rectum (5 - 10 cm from anal verge)',
          'Upper rectum (10 - 15 cm from anal verge)',
          'Rectosigmoid junction / Sigmoid colon (> 15 cm)',
        ],
      },
      {
        key: 'surface',
        label: 'Lumen Effect',
        options: [
          'Scope passed without resistance',
          'Partial luminal stenosis, scope passed with resistance',
          'Impassable complete obstruction',
        ],
      },
    ],
    defaultAttributes: {
      morphology: 'Ulcerofungating mass with elevated margin (궤양융기형)',
      distribution: 'Mid rectum (5 - 10 cm from anal verge)',
      surface: 'Scope passed without resistance',
    },
  },
  'Bowel Preparation': {
    label: 'Bowel Preparation (구불결장경 관장 상태)',
    attributeConfigs: [
      {
        key: 'stageGrade',
        label: 'Enema Preparation Quality',
        options: [
          'Good (Clear mucosa throughout distal bowel, no fecal residue)',
          'Fair (Small amount of liquid stool, easily suctioned)',
          'Poor (Solid fecal matter obstructing mucosal view, exam limited)',
        ],
      },
    ],
    defaultAttributes: {
      stageGrade: 'Good (Clear mucosa throughout distal bowel, no fecal residue)',
    },
  },
  'Custom': {
    label: 'Custom Finding (직접 입력)',
    attributeConfigs: [],
    defaultAttributes: {},
  },
};

export const MST_FINDINGS_BY_PROCEDURE: Record<ProcedureType, Record<string, FindingConfig>> = {
  EGD: EGD_FINDINGS_CATALOG,
  Colonoscopy: COLONOSCOPY_FINDINGS_CATALOG,
  Sigmoidoscopy: SIGMOIDOSCOPY_FINDINGS_CATALOG,
};

// Universal catalog containing all findings for backwards compatibility and lookups
export const MST_FINDINGS_CATALOG: Record<string, FindingConfig> = {
  ...EGD_FINDINGS_CATALOG,
  ...COLONOSCOPY_FINDINGS_CATALOG,
  ...SIGMOIDOSCOPY_FINDINGS_CATALOG,
  // Legacy aliases
  'Ulcer': EGD_FINDINGS_CATALOG['Peptic Ulcer'],
  'Polyp': COLONOSCOPY_FINDINGS_CATALOG['Colon Polyp / Adenoma'],
  'Varices': EGD_FINDINGS_CATALOG['Esophagogastric Varices'],
  'Diverticulum': COLONOSCOPY_FINDINGS_CATALOG['Colon Diverticulum'],
  'Colitis / IBD': COLONOSCOPY_FINDINGS_CATALOG['Colitis / Inflammatory Bowel Disease'],
  'Tumor / Mass': COLONOSCOPY_FINDINGS_CATALOG['Colorectal Cancer / Mass'],
  'Vascular Ectasia': COLONOSCOPY_FINDINGS_CATALOG['Vascular Ectasia / Angiodysplasia'],
};

export function getFindingTypesForProcedure(procType: string): string[] {
  const catalog = MST_FINDINGS_BY_PROCEDURE[procType as ProcedureType] || EGD_FINDINGS_CATALOG;
  return Object.keys(catalog);
}

export function getFindingConfig(procType: string, findingType: string): FindingConfig {
  const procCatalog = MST_FINDINGS_BY_PROCEDURE[procType as ProcedureType];
  if (procCatalog && procCatalog[findingType]) {
    return procCatalog[findingType];
  }
  return MST_FINDINGS_CATALOG[findingType] || MST_FINDINGS_CATALOG['Custom'];
}

// Initial findings preset for each procedure
export const INITIAL_FINDINGS_BY_PROCEDURE: Record<ProcedureType, Finding[]> = {
  EGD: [
    {
      id: 'f-egd-1',
      location: 'Esophagus - Lower',
      findingType: 'Normal',
      attributes: { ...EGD_FINDINGS_CATALOG['Normal'].defaultAttributes },
      biopsy: {
        performed: false,
        interventionType: 'Endoscopic forceps biopsy',
        targetSite: 'Lesion margin',
        sampleCount: 1,
        bottleLabel: '',
      },
      description: 'Smooth pink mucosa, intact vascular pattern',
    },
    {
      id: 'f-egd-2',
      location: 'Stomach - Antrum',
      findingType: 'Gastritis / Mucosal Change',
      attributes: {
        morphology: 'Superficial gastritis (표재성 위염)',
        stageGrade: 'None / Not specified',
        distribution: 'Antrum-predominant (전정부 위주)',
        intervention: 'Observation',
      },
      biopsy: {
        performed: true,
        interventionType: 'CLO test (Rapid urease test for H. pylori)',
        targetSite: 'Lesser curvature',
        sampleCount: 1,
        bottleLabel: '#1 (Antrum)',
      },
      description: 'Superficial gastritis (표재성 위염), distribution: Antrum-predominant (전정부 위주). (CLO test (Rapid urease test for H. pylori) performed: 1 piece from Lesser curvature [Specimen #1 (Antrum)]).',
    },
    {
      id: 'f-egd-3',
      location: 'Duodenum - Bulb',
      findingType: 'Normal',
      attributes: { ...EGD_FINDINGS_CATALOG['Normal'].defaultAttributes },
      biopsy: {
        performed: false,
        interventionType: 'Endoscopic forceps biopsy',
        targetSite: 'Random flat mucosa',
        sampleCount: 1,
        bottleLabel: '',
      },
      description: 'Smooth pink mucosa, intact vascular pattern',
    },
  ],
  Colonoscopy: [
    {
      id: 'f-col-1',
      location: 'Cecum',
      findingType: 'Normal',
      attributes: { ...COLONOSCOPY_FINDINGS_CATALOG['Normal'].defaultAttributes },
      biopsy: {
        performed: false,
        interventionType: 'Endoscopic forceps biopsy',
        targetSite: 'Random flat mucosa',
        sampleCount: 1,
        bottleLabel: '',
      },
      description: 'Clear mucosal vascular network, intact haustral folds, normal terminal ileum villi',
    },
    {
      id: 'f-col-2',
      location: 'Sigmoid colon',
      findingType: 'Colon Polyp / Adenoma',
      attributes: {
        morphology: 'Paris 0-Is (Sessile, 무경성)',
        surface: 'NICE Type 2 (Tubular / Tubulovillous adenoma, brown vessels around pits)',
        size: '< 5 mm (Diminutive)',
        count: 'Single (1개)',
        intervention: 'Cold snare polypectomy (완전 절제)',
      },
      biopsy: {
        performed: true,
        interventionType: 'Cold snare polypectomy',
        targetSite: 'Entire polyp',
        sampleCount: 1,
        bottleLabel: '#1 (Sigmoid)',
      },
      description: 'Colon polyp (Paris 0-Is (Sessile, 무경성)), Single (1개), measuring < 5 mm (Diminutive), surface NICE Type 2 (Tubular / Tubulovillous adenoma, brown vessels around pits). (Cold snare polypectomy performed: 1 piece from Entire polyp [Specimen #1 (Sigmoid)]).',
    },
    {
      id: 'f-col-3',
      location: 'Anus / Anal canal',
      findingType: 'Hemorrhoids / Anal Canal Lesion',
      attributes: {
        stageGrade: 'Grade I (Enlarged prominent vascular cushions, no prolapse)',
        morphology: 'Clean anal canal without fissure or fistula',
        stigmata: 'Non-bleeding, mild vascular congestion',
      },
      biopsy: {
        performed: false,
        interventionType: 'Endoscopic forceps biopsy',
        targetSite: 'Lesion margin',
        sampleCount: 1,
        bottleLabel: '',
      },
      description: 'Internal hemorrhoids: Grade I (Enlarged prominent vascular cushions, no prolapse), Clean anal canal without fissure or fistula, Non-bleeding, mild vascular congestion.',
    },
  ],
  Sigmoidoscopy: [
    {
      id: 'f-sig-1',
      location: 'Sigmoid colon',
      findingType: 'Normal',
      attributes: { ...SIGMOIDOSCOPY_FINDINGS_CATALOG['Normal'].defaultAttributes },
      biopsy: {
        performed: false,
        interventionType: 'Endoscopic forceps biopsy',
        targetSite: 'Random flat mucosa',
        sampleCount: 1,
        bottleLabel: '',
      },
      description: 'Normal distal colon and rectal mucosa, sharp valves of Houston, clear vascular pattern',
    },
    {
      id: 'f-sig-2',
      location: 'Rectum - Mid',
      findingType: 'Normal',
      attributes: { ...SIGMOIDOSCOPY_FINDINGS_CATALOG['Normal'].defaultAttributes },
      biopsy: {
        performed: false,
        interventionType: 'Endoscopic forceps biopsy',
        targetSite: 'Random flat mucosa',
        sampleCount: 1,
        bottleLabel: '',
      },
      description: 'Normal distal colon and rectal mucosa, sharp valves of Houston, clear vascular pattern',
    },
    {
      id: 'f-sig-3',
      location: 'Anus / Anal canal',
      findingType: 'Hemorrhoids / Anal Disease',
      attributes: {
        stageGrade: 'Grade I (Enlarged prominent vascular cushions, no prolapse)',
        morphology: 'Congested internal hemorrhoid cushions, non-bleeding',
      },
      biopsy: {
        performed: false,
        interventionType: 'Endoscopic forceps biopsy',
        targetSite: 'Lesion margin',
        sampleCount: 1,
        bottleLabel: '',
      },
      description: 'Internal hemorrhoids: Grade I (Enlarged prominent vascular cushions, no prolapse), Congested internal hemorrhoid cushions, non-bleeding.',
    },
  ],
};

export function formatBiopsyClause(biopsy?: BiopsyIntervention): string {
  if (!biopsy || !biopsy.performed) return '';
  const proc = biopsy.interventionType || 'Endoscopic forceps biopsy';
  const count = biopsy.sampleCount && biopsy.sampleCount > 0 
    ? `${biopsy.sampleCount} piece${biopsy.sampleCount > 1 ? 's' : ''}` 
    : '1 piece';
  const site = biopsy.targetSite ? `from ${biopsy.targetSite}` : '';
  const bottle = biopsy.bottleLabel 
    ? `[Specimen ${biopsy.bottleLabel}]` 
    : (biopsy.sequenceNumber ? `[Specimen Bottle #${biopsy.sequenceNumber}]` : '');

  const details = [count, site, bottle].filter(Boolean).join(' ');
  return details ? `(${proc} performed: ${details})` : `(${proc} performed)`;
}

/**
 * Automatically compiles the Finding & Attributes & Biopsy into a standard MST 3.0 description text
 */
export function composeMstDescription(
  findingType: string,
  attrs: FindingAttributes,
  biopsy?: BiopsyIntervention
): string {
  const hasBiopsy = Boolean(biopsy && biopsy.performed);
  const biopsyText = formatBiopsyClause(biopsy);
  const attrIntervention = hasBiopsy ? '' : attrs.intervention;

  let base = '';

  if (findingType === 'Normal') {
    base = attrs.surface || 'Normal intact mucosa without focal lesion or active bleeding.';
  } else if (findingType === 'Reflux Esophagitis') {
    const parts = [
      `Reflux esophagitis, ${attrs.stageGrade || 'LA Grade A'}`,
      attrs.distribution ? `noted at ${attrs.distribution}` : '',
      attrs.stigmata && attrs.stigmata !== 'No complication' ? `(${attrs.stigmata})` : '',
      attrs.customDetails ? `[${attrs.customDetails}]` : '',
    ].filter(Boolean);
    base = parts.join('. ') + '.';
  } else if (findingType === 'Gastritis / Mucosal Change') {
    const parts = [
      attrs.morphology || 'Gastritis',
      attrs.stageGrade && attrs.stageGrade !== 'None / Not specified'
        ? `Kimura-Takemoto ${attrs.stageGrade}`
        : '',
      attrs.distribution ? `distribution: ${attrs.distribution}` : '',
      attrIntervention && attrIntervention !== 'Observation' ? `(${attrIntervention})` : '',
      attrs.customDetails ? `[${attrs.customDetails}]` : '',
    ].filter(Boolean);
    base = parts.join(', ') + '.';
  } else if (findingType === 'Peptic Ulcer' || findingType === 'Ulcer') {
    const parts = [
      `Peptic ulcer, ${attrs.stageGrade || 'Active stage'}`,
      attrs.size ? `size ${attrs.size}` : '',
      attrs.morphology ? `shape: ${attrs.morphology}` : '',
      attrs.stigmata ? `stigmata: ${attrs.stigmata}` : '',
      attrIntervention ? `(${attrIntervention})` : '',
      attrs.customDetails ? `[${attrs.customDetails}]` : '',
    ].filter(Boolean);
    base = parts.join(', ') + '.';
  } else if (findingType === 'Colon Polyp / Adenoma' || findingType === 'Sigmoid / Rectal Polyp' || findingType === 'Polyp') {
    const parts = [
      `Colon polyp (${attrs.morphology || 'Paris 0-Is'})`,
      attrs.count ? `${attrs.count}` : '',
      attrs.size ? `measuring ${attrs.size}` : '',
      attrs.surface ? `surface ${attrs.surface}` : '',
      attrIntervention ? `procedure: ${attrIntervention}` : '',
      attrs.customDetails ? `[${attrs.customDetails}]` : '',
    ].filter(Boolean);
    base = parts.join(', ') + '.';
  } else if (findingType === 'Gastric / Esophageal Polyp') {
    const parts = [
      `Gastric polyp (${attrs.morphology || 'Fundic gland polyp'})`,
      attrs.count ? `${attrs.count}` : '',
      attrs.size ? `size ${attrs.size}` : '',
      attrIntervention && attrIntervention !== 'Observation' ? `procedure: ${attrIntervention}` : '',
      attrs.customDetails ? `[${attrs.customDetails}]` : '',
    ].filter(Boolean);
    base = parts.join(', ') + '.';
  } else if (findingType === 'Colitis / Inflammatory Bowel Disease' || findingType === 'Colitis / IBD') {
    const parts = [
      `Colitis: ${attrs.stageGrade || 'Mayo 1'}`,
      attrs.morphology ? `type: ${attrs.morphology}` : '',
      attrs.distribution ? `extent: ${attrs.distribution}` : '',
      attrIntervention ? `(${attrIntervention})` : '',
      attrs.customDetails ? `[${attrs.customDetails}]` : '',
    ].filter(Boolean);
    base = parts.join('. ') + '.';
  } else if (findingType === 'Proctitis / Distal Colitis') {
    const parts = [
      `Proctitis: ${attrs.morphology || 'Ulcerative proctitis'}`,
      attrs.distribution ? `extent: ${attrs.distribution}` : '',
      attrs.stigmata ? `findings: ${attrs.stigmata}` : '',
      attrs.customDetails ? `[${attrs.customDetails}]` : '',
    ].filter(Boolean);
    base = parts.join('. ') + '.';
  } else if (findingType === 'Colon Diverticulum' || findingType === 'Sigmoid Diverticulum' || findingType === 'Diverticulum') {
    const parts = [
      `Diverticula: ${attrs.count || 'Multiple'}`,
      attrs.stigmata ? `status: ${attrs.stigmata}` : '',
      attrs.customDetails ? `[${attrs.customDetails}]` : '',
    ].filter(Boolean);
    base = parts.join(', ') + '.';
  } else if (findingType === 'Hemorrhoids / Anal Canal Lesion' || findingType === 'Hemorrhoids / Anal Disease') {
    const parts = [
      `Internal hemorrhoids: ${attrs.stageGrade || 'Grade I'}`,
      attrs.morphology ? `${attrs.morphology}` : '',
      attrs.stigmata ? `${attrs.stigmata}` : '',
      attrs.customDetails ? `[${attrs.customDetails}]` : '',
    ].filter(Boolean);
    base = parts.join(', ') + '.';
  } else if (findingType === 'Solitary Rectal Ulcer Syndrome') {
    const parts = [
      `Solitary rectal ulcer syndrome (SRUS): ${attrs.morphology || 'Shallow ulcer on anterior rectal wall'}`,
      attrs.size ? `size ${attrs.size}` : '',
      attrIntervention ? `(${attrIntervention})` : '',
      attrs.customDetails ? `[${attrs.customDetails}]` : '',
    ].filter(Boolean);
    base = parts.join(', ') + '.';
  } else if (findingType === 'Melanosis Coli') {
    const parts = [
      `Melanosis coli, ${attrs.stageGrade || 'Grade I'}`,
      attrs.distribution ? `distribution: ${attrs.distribution}` : '',
      attrs.customDetails ? `[${attrs.customDetails}]` : '',
    ].filter(Boolean);
    base = parts.join(', ') + '.';
  } else if (findingType === 'Bowel Preparation Quality' || findingType === 'Bowel Preparation') {
    const parts = [
      `Bowel preparation: ${attrs.stageGrade || 'BBPS 7-8/9 (Good)'}`,
      attrs.distribution ? `${attrs.distribution}` : '',
      attrs.customDetails ? `[${attrs.customDetails}]` : '',
    ].filter(Boolean);
    base = parts.join(' - ') + '.';
  } else if (findingType === 'Esophagogastric Varices' || findingType === 'Varices') {
    const parts = [
      `Varices: form ${attrs.morphology || 'F1'}, color ${attrs.surface || 'Cw'}, signs ${attrs.stigmata || 'RC0'}`,
      attrIntervention ? `(${attrIntervention})` : '',
      attrs.customDetails ? `[${attrs.customDetails}]` : '',
    ].filter(Boolean);
    base = parts.join('. ') + '.';
  } else if (findingType === 'Subepithelial Tumor') {
    const parts = [
      `Subepithelial tumor (SET): ${attrs.morphology || 'Firm elevation'}`,
      attrs.size ? `size approx. ${attrs.size}` : '',
      attrs.surface ? `surface: ${attrs.surface}` : '',
      attrs.customDetails ? `[${attrs.customDetails}]` : '',
    ].filter(Boolean);
    base = parts.join(', ') + '.';
  } else if (findingType === 'Duodenitis / Duodenal Lesion') {
    const parts = [
      `Duodenal lesion: ${attrs.morphology || 'Erythematous duodenitis'}`,
      attrs.distribution ? `at ${attrs.distribution}` : '',
      attrs.customDetails ? `[${attrs.customDetails}]` : '',
    ].filter(Boolean);
    base = parts.join(', ') + '.';
  } else if (findingType === 'Colorectal Cancer / Mass' || findingType === 'Gastric / Esophageal Neoplasm' || findingType === 'Rectal / Sigmoid Mass' || findingType === 'Tumor / Mass') {
    const parts = [
      `Neoplasm / Mass: ${attrs.morphology || 'Ulcerated mass'}`,
      attrs.size ? `size approx. ${attrs.size}` : '',
      attrs.surface ? `lumen effect: ${attrs.surface}` : '',
      attrs.distribution ? `location: ${attrs.distribution}` : '',
      attrIntervention ? `(${attrIntervention})` : '',
      attrs.customDetails ? `[${attrs.customDetails}]` : '',
    ].filter(Boolean);
    base = parts.join('. ') + '.';
  } else if (findingType === 'Vascular Ectasia / GAVE' || findingType === 'Vascular Ectasia / Angiodysplasia' || findingType === 'Vascular Ectasia') {
    const parts = [
      `Vascular ectasia: ${attrs.morphology || 'spider-like red lesion'}`,
      attrs.stigmata ? `status: ${attrs.stigmata}` : '',
      attrIntervention ? `(${attrIntervention})` : '',
      attrs.customDetails ? `[${attrs.customDetails}]` : '',
    ].filter(Boolean);
    base = parts.join(', ') + '.';
  } else {
    base = attrs.customDetails || 'Finding recorded.';
  }

  if (hasBiopsy && biopsyText) {
    return `${base} ${biopsyText}`;
  }
  return base;
}

/**
 * Automatically extracts structured endoscopic diagnoses from findings and their MST attributes.
 */
export function deriveDiagnosesFromFindings(findings: Finding[], procedureType: ProcedureType): string {
  if (!findings || findings.length === 0) {
    return '1. No significant abnormal findings.';
  }

  const diagnoses: string[] = [];
  const abnormalFindings = findings.filter(f => f.findingType !== 'Normal');

  if (abnormalFindings.length === 0) {
    if (procedureType === 'EGD') {
      return '1. Normal upper gastrointestinal endoscopy (특이 소견 없음).';
    } else {
      return '1. Normal lower gastrointestinal endoscopy (특이 소견 없음).';
    }
  }

  abnormalFindings.forEach(f => {
    let diag = '';
    const ft = f.findingType;
    const a = f.attributes;
    const loc = f.location;
    const biopsyStr = f.biopsy?.performed
      ? ` - s/p ${f.biopsy.interventionType} [${f.biopsy.bottleLabel || '#' + (f.biopsy.sequenceNumber || 1)}, ${f.biopsy.sampleCount || 1}점]`
      : '';

    if (ft === 'Reflux Esophagitis') {
      const grade = a.stageGrade?.includes('LA Grade') 
        ? a.stageGrade.split(' ')[0] + ' ' + a.stageGrade.split(' ')[1] 
        : (a.stageGrade || 'LA Grade A');
      diag = `Reflux esophagitis, ${grade} (${loc})`;
    } else if (ft === 'Gastritis / Mucosal Change') {
      const morph = a.morphology?.replace(/\(.*\)/, '').trim() || 'Chronic gastritis';
      const stage = a.stageGrade && a.stageGrade !== 'None / Not specified' 
        ? `, ${a.stageGrade.split(' ')[0]} ${a.stageGrade.split(' ')[1] || ''}` 
        : '';
      diag = `${morph}${stage} (${loc})`;
    } else if (ft === 'Peptic Ulcer') {
      const stage = a.stageGrade ? a.stageGrade.split(' ')[0] + ' ' + (a.stageGrade.split(' ')[1] || '') : 'Active stage';
      diag = `Peptic ulcer (${stage}) (${loc})${biopsyStr}`;
    } else if (ft === 'Gastric Polyp' || ft === 'Colorectal Polyp') {
      const morph = a.morphology?.replace(/\(.*\)/, '').trim() || 'Polyp';
      const sizeStr = a.size ? `, ${a.size}` : '';
      const stage = a.stageGrade ? ` (${a.stageGrade.split(' ')[0]})` : '';
      diag = `${morph}${stage}${sizeStr} (${loc})${biopsyStr}`;
    } else if (ft === 'Colorectal Diverticulum' || ft === 'Duodenal Diverticulum') {
      diag = `Diverticulosis (${loc})`;
    } else if (ft === 'Internal Hemorrhoids' || ft === 'Hemorrhoids') {
      const grade = a.stageGrade || 'Grade I-II';
      diag = `Internal hemorrhoids (${grade}) (${loc})`;
    } else if (ft === 'Duodenitis / Duodenal Lesion') {
      diag = `Duodenitis (${loc})`;
    } else if (ft === 'Bowel Preparation Quality' || ft === 'Bowel Preparation') {
      return;
    } else {
      diag = `${ft}${a.stageGrade ? `, ${a.stageGrade}` : ''} (${loc})${biopsyStr}`;
    }

    if (diag && !diagnoses.includes(diag)) {
      diagnoses.push(diag);
    }
  });

  if (diagnoses.length === 0) {
    return '1. No definitive mucosal abnormality observed.';
  }

  return diagnoses.map((d, i) => `${i + 1}. ${d}`).join('\n');
}

