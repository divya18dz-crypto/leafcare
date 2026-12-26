const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_BASE64_LENGTH = 6 * 1024 * 1024; // ~4.5 MB image limit
const DEFAULT_MODEL = 'gemini-3.5-flash-lite';
const FALLBACK_MODELS = [
  'gemini-3.5-flash-lite',
  'gemini-3.6-flash',
  'gemini-3.8-flash',
  'gemini-3-flash-preview',
];
const PER_ATTEMPT_TIMEOUT_MS = 18000;
const TOTAL_BUDGET_MS = 48000;

function getApiKey() {
  const key = (process.env.GEMINI_API_KEY || '').trim();
  if (!key || key === 'your_gemini_api_key_here') {
    return '';
  }
  return key;
}

function getModel() {
  const model = (process.env.GEMINI_MODEL || '').trim();
  return model || DEFAULT_MODEL;
}

function getModelChain() {
  const preferred = getModel();
  const seen = new Set();
  const chain = [];
  for (const candidate of [preferred, ...FALLBACK_MODELS]) {
    if (candidate && !seen.has(candidate)) {
      seen.add(candidate);
      chain.push(candidate);
    }
  }
  return chain;
}

function isRetryableStatus(status) {
  return status === 404 || status === 408 || status === 429 || status === 500 || status === 502 || status === 503 || status === 504;
}

function parseDataUrl(dataUrl) {
  if (typeof dataUrl !== 'string') return null;
  const match = dataUrl.match(/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/);
  if (!match) return null;
  const mimeType = match[1];
  const base64Data = match[2];
  if (!ALLOWED_MIME_TYPES.has(mimeType)) return null;
  return { mimeType, base64Data };
}

function toStringArray(value, fallback = []) {
  if (!Array.isArray(value)) return fallback;
  const cleaned = value
    .map((item) => (typeof item === 'string' ? item.trim() : ''))
    .filter(Boolean);
  return cleaned.length > 0 ? cleaned.slice(0, 8) : fallback;
}

function normalizeReport(raw, mode) {
  const healthOptions = new Set(['Healthy', 'Diseased', 'Unclear']);
  const severityOptions = new Set(['None', 'Mild', 'Moderate', 'Severe']);

  const healthStatus = healthOptions.has(raw?.healthStatus)
    ? raw.healthStatus
    : raw?.isPlant === false
      ? 'Unclear'
      : 'Diseased';

  const severity = severityOptions.has(raw?.severity)
    ? raw.severity
    : healthStatus === 'Healthy'
      ? 'None'
      : 'Moderate';

  const confidenceNum = Number(raw?.confidence);
  const confidence = Number.isFinite(confidenceNum)
    ? Math.max(0, Math.min(100, Math.round(confidenceNum)))
    : 75;

  return {
    mode,
    isPlant: raw?.isPlant !== false,
    healthStatus,
    plantName: typeof raw?.plantName === 'string' && raw.plantName.trim()
      ? raw.plantName.trim()
      : 'Unknown Plant',
    diseaseName: typeof raw?.diseaseName === 'string' && raw.diseaseName.trim()
      ? raw.diseaseName.trim()
      : healthStatus === 'Healthy'
        ? 'No Disease Detected'
        : 'Possible Leaf Stress or Infection',
    confidence,
    severity,
    summary: typeof raw?.summary === 'string' && raw.summary.trim()
      ? raw.summary.trim()
      : 'Visual inspection completed. Please review the symptoms and care recommendations below.',
    symptoms: toStringArray(raw?.symptoms, ['Inspect leaf surfaces carefully for spots, discoloration, or wilting.']),
    cause: typeof raw?.cause === 'string' && raw.cause.trim()
      ? raw.cause.trim()
      : 'Unable to determine a single definitive cause from the image alone.',
    cureSteps: toStringArray(raw?.cureSteps, ['Isolate the affected plant if possible and remove heavily damaged leaves.']),
    organicRemedies: toStringArray(raw?.organicRemedies, ['Apply diluted neem oil spray in the early morning or evening.']),
    chemicalOptions: toStringArray(raw?.chemicalOptions, ['Consult a local garden center before applying targeted fungicides or bactericides.']),
    preventionTips: toStringArray(raw?.preventionTips, [
      'Water at the base of the plant rather than wetting the foliage.',
      'Ensure good airflow and adequate sunlight.',
    ]),
    analyzedAt: new Date().toISOString(),
  };
}

function buildDemoReport(fileName = '', plantNote = '') {
  const hint = `${fileName} ${plantNote}`.toLowerCase();

  if (hint.includes('healthy') || hint.includes('fresh') || hint.includes('normal')) {
    return normalizeReport(
      {
        isPlant: true,
        healthStatus: 'Healthy',
        plantName: plantNote.trim() || 'Garden Foliage Plant',
        diseaseName: 'No Disease Detected',
        confidence: 92,
        severity: 'None',
        summary:
          'Demo preview report: this sample profile shows what a healthy leaf result looks like, with vibrant green tissue and no visible blight or pest damage.',
        symptoms: [
          'Uniform green coloration across the leaf blade',
          'No necrotic spots, powdery coating, or curling edges',
          'Firm stem and healthy vein structure',
        ],
        cause: 'No pathogen detected in this demo preview profile.',
        cureSteps: [
          'No treatment required — continue your current watering and light schedule.',
          'Check the undersides of leaves weekly for early signs of pests.',
          'Apply balanced compost or gentle organic fertilizer during active growth.',
        ],
        organicRemedies: [
          'Top-dress soil lightly with vermicompost or well-rotted compost.',
          'Rinse dust off leaves occasionally with plain room-temperature water.',
        ],
        chemicalOptions: ['No chemical treatment needed for a healthy plant.'],
        preventionTips: [
          'Water only when the top 1–2 inches of soil feel dry.',
          'Keep pots well-drained to avoid root rot.',
          'Space plants apart to maintain airflow around leaves.',
        ],
      },
      'demo',
    );
  }

  return normalizeReport(
    {
      isPlant: true,
      healthStatus: 'Diseased',
      plantName: plantNote.trim() || 'Tomato / Garden Crop (Sample)',
      diseaseName: 'Early Blight (Alternaria solani)',
      confidence: 88,
      severity: 'Moderate',
      summary:
        'Demo preview report: add your free GEMINI_API_KEY in .env.local or Vercel Environment Variables to run real AI vision analysis on your uploaded photo. Below is a sample structured diagnosis report.',
      symptoms: [
        'Brown to dark concentric rings ("target-like" spots) on older leaves',
        'Yellowing halo surrounding affected leaf lesions',
        'Dry, brittle leaf edges starting from the lower canopy',
      ],
      cause:
        'Fungal infection favored by warm temperatures, high humidity, overhead watering, and splashed soil on lower leaves.',
      cureSteps: [
        'Prune and discard heavily spotted lower leaves immediately (do not compost infected material).',
        'Sanitize pruning shears with rubbing alcohol between cuts to stop spreading spores.',
        'Switch to base watering in the morning so foliage dries quickly during the day.',
        'Apply a protective organic or copper-based fungicide every 7–10 days until new growth stays clear.',
        'Add a layer of dry mulch around the plant base to stop soil splash onto leaves.',
      ],
      organicRemedies: [
        'Neem oil spray (5 ml neem oil + 1 ml mild liquid soap per 1 liter of water).',
        'Baking soda mist (1 tsp baking soda + 1/2 tsp mild soap per 1 liter of water) sprayed lightly on leaves.',
        'Compost tea or Bacillus subtilis-based bio-fungicide for ongoing leaf protection.',
      ],
      chemicalOptions: [
        'Copper oxychloride or copper hydroxide fungicide (follow label dilution instructions).',
        'Chlorothalonil or Mancozeb protectant spray for severe spread in outdoor crops.',
      ],
      preventionTips: [
        'Rotate crops each season and avoid planting tomatoes/potatoes in the same soil every year.',
        'Provide enough spacing and staking so sunlight and air reach all leaves.',
        'Water early in the morning at soil level instead of late evening overhead watering.',
      ],
    },
    'demo',
  );
}

function extractJsonText(rawText) {
  const trimmed = (rawText || '').trim();
  if (trimmed.startsWith('```')) {
    return trimmed.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
  }
  return trimmed;
}

async function callGeminiModel({ model, apiKey, prompt, mimeType, base64Data, timeoutMs }) {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': apiKey,
    },
    body: JSON.stringify({
      contents: [
        {
          parts: [
            { text: prompt },
            {
              inline_data: {
                mime_type: mimeType,
                data: base64Data,
              },
            },
          ],
        },
      ],
      generationConfig: {
        temperature: 0.25,
        responseMimeType: 'application/json',
      },
    }),
    signal: AbortSignal.timeout(timeoutMs),
  });

  const data = await response.json().catch(() => ({}));
  return { ok: response.ok, status: response.status, data };
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method === 'GET') {
    const hasKey = Boolean(getApiKey());
    return res.status(200).json({
      ok: true,
      mode: hasKey ? 'live' : 'demo',
      model: getModel(),
      fallbacks: getModelChain(),
    });
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ error: 'Method not allowed. Use POST to analyze a plant photo.' });
  }

  if (!req.body || typeof req.body !== 'object') {
    return res.status(400).json({ error: 'Invalid JSON request body.' });
  }

  const { imageDataUrl, fileName = '', plantNote = '' } = req.body;
  const parsed = parseDataUrl(imageDataUrl);
  if (!parsed) {
    return res.status(400).json({
      error: 'Please upload a valid JPG, PNG, or WebP plant image.',
    });
  }

  if (parsed.base64Data.length > MAX_BASE64_LENGTH) {
    return res.status(413).json({
      error: 'Image is too large. Please upload a smaller photo (under 4 MB).',
    });
  }

  const apiKey = getApiKey();
  if (!apiKey) {
    await new Promise((resolve) => setTimeout(resolve, 850));
    return res.status(200).json({
      report: buildDemoReport(fileName, plantNote),
      demoNotice:
        'Demo Preview Mode is active because GEMINI_API_KEY is not configured yet. Add your free Google AI Studio API key to enable live AI vision diagnosis on your photos.',
    });
  }

  const extraContext =
    typeof plantNote === 'string' && plantNote.trim()
      ? `The user notes this plant might be: "${plantNote.trim().slice(0, 120)}".`
      : '';

  const prompt = [
    'You are an expert agricultural botanist and plant pathologist.',
    'Analyze the uploaded image carefully and return ONLY a single valid JSON object (no markdown fences, no extra prose).',
    extraContext,
    'Use this exact JSON schema:',
    '{',
    '  "isPlant": boolean,',
    '  "healthStatus": "Healthy" | "Diseased" | "Unclear",',
    '  "plantName": "Common plant/crop name (or Unknown)",',
    '  "diseaseName": "Specific disease/pest/deficiency name, or No Disease Detected if healthy",',
    '  "confidence": integer from 0 to 100,',
    '  "severity": "None" | "Mild" | "Moderate" | "Severe",',
    '  "summary": "2-3 simple, farmer-friendly sentences explaining the diagnosis",',
    '  "symptoms": ["3-5 concise visual observations"],',
    '  "cause": "1-2 simple sentences on what caused it (fungus, bacteria, virus, pest, watering, etc.)",',
    '  "cureSteps": ["4-6 clear step-by-step actions to treat and cure the plant"],',
    '  "organicRemedies": ["2-4 natural/home/organic treatment options"],',
    '  "chemicalOptions": ["1-3 targeted store-bought options with brief safety note, or say none needed"],',
    '  "preventionTips": ["3-4 concise habits to prevent it returning"]',
    '}',
    'If the image does not clearly show a plant or leaf, set isPlant to false, healthStatus to "Unclear", explain what to retake in summary, and provide helpful photo tips in cureSteps.',
  ]
    .filter(Boolean)
    .join('\n');

  const models = getModelChain();
  const startedAt = Date.now();
  let lastError = 'AI service is temporarily busy. Please try again in a moment.';
  let lastStatus = 503;

  for (const model of models) {
    const remaining = TOTAL_BUDGET_MS - (Date.now() - startedAt);
    if (remaining < 4000) {
      break;
    }

    const timeoutMs = Math.min(PER_ATTEMPT_TIMEOUT_MS, remaining);

    try {
      const result = await callGeminiModel({
        model,
        apiKey,
        prompt,
        mimeType: parsed.mimeType,
        base64Data: parsed.base64Data,
        timeoutMs,
      });

      if (!result.ok) {
        const apiMsg = result.data?.error?.message || `Gemini API returned status ${result.status}.`;
        lastError = `AI analysis failed (${model}): ${apiMsg}`;
        lastStatus = result.status === 429 ? 429 : 502;

        if (isRetryableStatus(result.status)) {
          continue;
        }
        return res.status(lastStatus).json({ error: lastError });
      }

      const text = result.data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!text) {
        lastError = 'AI returned an empty response. Please try a clearer photo of the leaf.';
        lastStatus = 502;
        continue;
      }

      let parsedJson;
      try {
        parsedJson = JSON.parse(extractJsonText(text));
      } catch {
        lastError = 'AI response could not be read cleanly. Please click Analyse again.';
        lastStatus = 502;
        continue;
      }

      return res.status(200).json({
        report: normalizeReport(parsedJson, 'live'),
        model,
      });
    } catch (err) {
      const isTimeout = err?.name === 'TimeoutError' || err?.name === 'AbortError';
      lastError = isTimeout
        ? 'The AI model took too long to respond due to high demand. Please try again in a few seconds.'
        : 'Could not reach the AI service right now. Please try again in a moment.';
      lastStatus = isTimeout ? 504 : 500;
      continue;
    }
  }

  return res.status(lastStatus).json({ error: lastError });
}
