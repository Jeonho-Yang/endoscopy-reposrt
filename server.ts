import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

app.use(express.json());

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

function synthesizeLocalDiagnosis(findings: any[], procedureType?: string): { diagnosis: string; recommendation: string } {
  const abnormal = findings.filter(f => f.findingType && f.findingType !== 'Normal');
  const biopsySites = findings.filter(f => f.biopsy?.performed);

  if (abnormal.length === 0) {
    return {
      diagnosis: `1. Normal ${procedureType || 'endoscopic'} findings throughout examined gastrointestinal mucosa\n2. No evidence of mucosal break, ulceration, or suspicious lesion`,
      recommendation: `1. Routine screening follow-up endoscopy as clinically indicated\n2. Maintain balanced dietary habits and lifestyle modifications`
    };
  }

  const diagLines = abnormal.map((f, i) => {
    let line = `${i + 1}. ${f.findingType} (${f.location})`;
    if (f.description) line += ` - ${f.description}`;
    return line;
  });

  const recLines: string[] = [];
  if (biopsySites.length > 0) {
    recLines.push('1. Follow up on histopathological tissue biopsy results in 5-7 days.');
    recLines.push('2. Watch for delayed post-procedure bleeding (melena, hematochezia, severe abdominal pain).');
  } else {
    recLines.push('1. Clinical correlation with outpatient symptoms and laboratory findings.');
  }

  if (findings.some(f => String(f.findingType).includes('Ulcer'))) {
    recLines.push('3. Proton pump inhibitor (PPI) or mucosal protective agent therapy.');
  } else if (findings.some(f => String(f.findingType).includes('Polyp'))) {
    recLines.push('3. Surveillance endoscopy according to post-polypectomy guidelines.');
  } else {
    recLines.push('3. Routine periodic follow-up examination as scheduled.');
  }

  return {
    diagnosis: diagLines.join('\n'),
    recommendation: recLines.join('\n')
  };
}

app.post('/api/ai/diagnose', async (req, res) => {
  try {
    const { findings, procedureType } = req.body;
    if (!process.env.GEMINI_API_KEY) {
      const localDiag = synthesizeLocalDiagnosis(Array.isArray(findings) ? findings : [], procedureType);
      return res.json({
        diagnosis: localDiag.diagnosis,
        recommendation: localDiag.recommendation,
        isFallback: true,
      });
    }

    const findingsText = Array.isArray(findings)
      ? findings
          .map((f: { location?: string; description?: string }) => `${f.location || 'Unknown'}: ${f.description || ''}`)
          .join('\n')
      : String(findings || '');

    const prompt = `As a professional endoscopist using MST 3.0 (Minimal Standard Terminology), provide a concise medical diagnosis and recommendation based on these findings:
${findingsText}

Format the response as JSON with "diagnosis" and "recommendation" fields. Use professional medical terminology and adhere to MST 3.0 standards.`;

    let response;
    const modelsToTry = ['gemini-3.8-flash', 'gemini-3.1-flash-lite'];
    for (const modelName of modelsToTry) {
      try {
        response = await ai.models.generateContent({
          model: modelName,
          contents: prompt,
          config: {
            responseMimeType: 'application/json',
          },
        });
        if (response?.text) break;
      } catch (_err: any) {
        continue;
      }
    }

    if (!response?.text) {
      const localDiag = synthesizeLocalDiagnosis(Array.isArray(findings) ? findings : [], procedureType);
      return res.json({
        diagnosis: localDiag.diagnosis,
        recommendation: localDiag.recommendation,
        isFallback: true,
      });
    }

    const text = response?.text || '{}';
    const result = JSON.parse(text);
    return res.json(result);
  } catch (_error: any) {
    const localDiag = synthesizeLocalDiagnosis(
      Array.isArray(req.body?.findings) ? req.body.findings : [],
      req.body?.procedureType
    );
    return res.json({
      diagnosis: localDiag.diagnosis,
      recommendation: localDiag.recommendation,
      isFallback: true,
    });
  }
});

app.post('/api/ai/summarize-clinical', async (req, res) => {
  try {
    const { procedureType, indication, findings } = req.body;
    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({
        error: 'API 키가 설정되지 않았습니다. Settings > Secrets 패널에서 API 키를 확인해주세요.',
      });
    }

    const procedureName = procedureType === 'EGD' 
      ? 'Esophagogastroduodenoscopy (위내시경)'
      : procedureType === 'Colonoscopy'
      ? 'Colonoscopy (대장내시경)'
      : procedureType === 'Sigmoidoscopy'
      ? 'Flexible Sigmoidoscopy (구불결장경)'
      : String(procedureType || 'Endoscopy');

    let findingsDetail = '';
    if (Array.isArray(findings) && findings.length > 0) {
      findingsDetail = findings.map((f: any, idx: number) => {
        let text = `${idx + 1}. [Location: ${f.location || 'Unspecified'}] - Finding: ${f.findingType || 'Not specified'}`;
        if (f.description) text += ` | Description: ${f.description}`;
        if (f.attributes && typeof f.attributes === 'object') {
          const attrStr = Object.entries(f.attributes)
            .filter(([_, v]) => Boolean(v))
            .map(([k, v]) => `${k}: ${v}`)
            .join(', ');
          if (attrStr) text += ` | MST Attributes: (${attrStr})`;
        }
        if (f.biopsy?.performed) {
          text += ` | Biopsy/Intervention: ${f.biopsy.interventionType || 'Biopsy'} performed at ${f.biopsy.targetSite || f.location} (${f.biopsy.sampleCount || 1} piece(s), Label: ${f.biopsy.bottleLabel || `#${f.biopsy.sequenceNumber || idx + 1}`})`;
        }
        return text;
      }).join('\n');
    } else {
      findingsDetail = 'No specific lesions or mucosal abnormalities detected.';
    }

    const prompt = `You are an expert endoscopist and gastroenterologist creating a standard clinical endoscopy report following MST 3.0 (Minimal Standard Terminology).
Synthesize a fluent, coherent, and professional "Clinical Summary" paragraph by integrating all discovered findings and the examination type sentence-by-sentence.

[Examination Context]
- Procedure: ${procedureName}
- Clinical Indication: ${indication || 'Routine screening / diagnostic evaluation'}

[Discovered Findings]
${findingsDetail}

[Composition Rules]
1. Synthesize the findings into natural, progressive clinical sentences:
   - General scope and major abnormal mucosal findings with anatomical context.
   - Lesion characterization (Paris classification, LA grade, size, surface morphology, Kimura-Takemoto, vascular pattern, etc.).
   - Status of visualized normal segments (e.g. intact mucosa and preserved vascular pattern).
   - Biopsy and therapeutic interventions (sample counts, bottle labels, hemostasis, etc.).
2. Seamlessly merge all individual sentences into a single, cohesive, publication-quality medical paragraph for the "Clinical Summary" field.
3. Use standard international endoscopic English phrasing (as used in hospital EMRs).
4. Provide both the merged paragraph and the list of individual synthesized sentences.

Respond strictly in JSON:
{
  "summary": "Merged clinical summary paragraph composed of natural sentences.",
  "sentences": [
    "First sentence describing ...",
    "Second sentence describing ...",
    "Third sentence describing ..."
  ]
}`;

    let response;
    const modelsToTry = ['gemini-3.8-flash', 'gemini-3.1-flash-lite'];
    for (const modelName of modelsToTry) {
      try {
        response = await ai.models.generateContent({
          model: modelName,
          contents: prompt,
          config: {
            responseMimeType: 'application/json',
          },
        });
        if (response?.text) break;
      } catch (err: any) {
        // If quota limit or model unavailable, proceed to next model or fallback immediately without delay
        continue;
      }
    }

    if (!response?.text) {
      const localResult = synthesizeLocalClinicalSummary(Array.isArray(findings) ? findings : [], String(procedureType || 'EGD'), indication);
      return res.json({
        summary: localResult.summary,
        sentences: localResult.sentences,
        isSynthesizedFallback: true,
      });
    }

    const text = response?.text || '{}';
    const result = JSON.parse(text);
    return res.json(result);
  } catch (_error: any) {
    const localResult = synthesizeLocalClinicalSummary(
      Array.isArray(req.body?.findings) ? req.body.findings : [],
      String(req.body?.procedureType || 'EGD'),
      req.body?.indication
    );
    return res.json({
      summary: localResult.summary,
      sentences: localResult.sentences,
      isSynthesizedFallback: true,
    });
  }
});

function synthesizeLocalClinicalSummary(findings: any[], procedureType: string, indication?: string) {
  const sentences: string[] = [];
  const organ = procedureType === 'EGD' 
    ? 'upper gastrointestinal tract (esophagus, stomach, and proximal duodenum)' 
    : procedureType === 'Colonoscopy'
    ? 'colorectal tract from cecum to rectum'
    : 'rectum and sigmoid colon';

  const normalSites = findings.filter(f => f.findingType === 'Normal');
  const abnormalSites = findings.filter(f => f.findingType !== 'Normal');
  const biopsySites = findings.filter(f => f.biopsy?.performed);

  const indicationText = indication && indication.trim() ? ` indicated for ${indication.trim()}` : '';
  sentences.push(
    `An endoscopic evaluation of the ${organ}${indicationText} was performed successfully under conscious sedation.`
  );

  if (abnormalSites.length === 0) {
    sentences.push(
      `Thorough endoscopic visualization demonstrated intact mucosal architecture and preserved vascular patterns throughout, without evidence of erosion, ulceration, significant bleeding, or neoplasia.`
    );
  } else {
    const descriptions = abnormalSites.map(f => {
      let d = `${f.location}: ${f.description || f.findingType}`;
      if (f.attributes && typeof f.attributes === 'object') {
        const attrStr = Object.entries(f.attributes)
          .filter(([_, v]) => Boolean(v))
          .map(([k, v]) => `${k}: ${v}`)
          .slice(0, 2)
          .join(', ');
        if (attrStr) d += ` (${attrStr})`;
      }
      return d;
    });
    sentences.push(
      `Notable endoscopic findings were identified: ${descriptions.join('; ')}.`
    );
  }

  if (normalSites.length > 0 && abnormalSites.length > 0) {
    const locs = normalSites.map(f => f.location).join(', ');
    sentences.push(
      `The remaining visualized anatomical segments (${locs}) demonstrated unremarkable mucosal surfaces and preserved vascular networks.`
    );
  }

  if (biopsySites.length > 0) {
    const biopsies = biopsySites.map((f, i) => {
      const b = f.biopsy;
      const count = b.sampleCount ? ` (${b.sampleCount} piece${b.sampleCount > 1 ? 's' : ''})` : '';
      const bottle = b.bottleLabel ? ` assigned to bottle [${b.bottleLabel}]` : ` [Bottle #${b.sequenceNumber || i + 1}]`;
      return `${b.interventionType || 'Biopsy'} was performed at ${f.location} - ${b.targetSite || 'target lesion'}${count}${bottle}`;
    });
    sentences.push(
      `Endoscopic tissue sampling/intervention was performed: ${biopsies.join('; ')}.`
    );
  }

  return {
    summary: sentences.join(' '),
    sentences,
  };
}



async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
