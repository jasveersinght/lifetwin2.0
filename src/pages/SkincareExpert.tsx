import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Upload, Loader2, ShieldCheck, Droplets, Sun, X, ImageIcon } from 'lucide-react';

interface SkinResult {
  skinType: string;
  analysis: string;
  routine: { step: number; title: string; description: string }[];
}

const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY;
const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';

async function analyzeSkin(imageBase64: string, mimeType: string): Promise<SkinResult> {
  const prompt = `You are an expert dermatologist and skincare specialist. Analyze this face/skin image carefully.

Return ONLY a valid JSON object with this exact structure (no markdown, no code fences, no extra text):
{
  "skinType": "combination or oily or dry or normal or sensitive",
  "analysis": "A 2-3 sentence description of the skin condition you observe, noting any issues like acne, dark spots, dryness, redness, pores, pigmentation, etc.",
  "routine": [
    { "step": 1, "title": "Cleanse", "description": "Specific cleanser recommendation with reasoning" },
    { "step": 2, "title": "Treat", "description": "Specific serum or treatment recommendation with reasoning" },
    { "step": 3, "title": "Moisturize and Protect", "description": "Specific moisturizer and SPF recommendation with reasoning" }
  ]
}`;

  const dataUrl = `data:${mimeType};base64,${imageBase64}`;

  const res = await fetch(GROQ_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${GROQ_API_KEY}`,
    },
    body: JSON.stringify({
      model: 'meta-llama/llama-4-scout-17b-16e-instruct',
      messages: [
        {
          role: 'user',
          content: [
            { type: 'text', text: prompt },
            { type: 'image_url', image_url: { url: dataUrl } },
          ],
        },
      ],
      temperature: 0.3,
      max_tokens: 800,
      response_format: { type: 'json_object' },
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.error?.message || `API error ${res.status}`);
  }

  const data = await res.json();
  let text = data?.choices?.[0]?.message?.content ?? '';

  // Strip markdown fences if present
  text = text.replace(/```json\s*/gi, '').replace(/```\s*/g, '').trim();

  try {
    return JSON.parse(text);
  } catch {
    throw new Error('AI returned invalid format. Please try again with a clearer photo.');
  }
}

export default function SkincareExpert() {
  const [preview, setPreview] = useState<string | null>(null);
  const [imageData, setImageData] = useState<{ base64: string; mime: string } | null>(null);
  const [result, setResult] = useState<SkinResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) { setError('Please upload an image file (JPG/PNG).'); return; }
    if (file.size > 4 * 1024 * 1024) { setError('Image too large. Please use an image under 4MB.'); return; }
    setError('');
    setResult(null);
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      setPreview(dataUrl);
      const base64 = dataUrl.split(',')[1];
      setImageData({ base64, mime: file.type });
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      if (file.size > 4 * 1024 * 1024) { setError('Image too large. Please use an image under 4MB.'); return; }
      setError('');
      setResult(null);
      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = reader.result as string;
        setPreview(dataUrl);
        const base64 = dataUrl.split(',')[1];
        setImageData({ base64, mime: file.type });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!GROQ_API_KEY) { setError('Groq API key not found. Please add VITE_GROQ_API_KEY to your .env file.'); return; }
    if (!imageData) { setError('Please upload a photo first.'); return; }
    setLoading(true);
    setError('');
    setResult(null);

    try {
      const data = await analyzeSkin(imageData.base64, imageData.mime);
      setResult(data);
    } catch (err: any) {
      setError(err.message || 'Analysis failed. Please try with a different photo.');
    } finally {
      setLoading(false);
    }
  };

  const clearImage = () => { setPreview(null); setImageData(null); setResult(null); };

  const stepIcons = [
    <Droplets size={20} />,
    <ShieldCheck size={20} />,
    <Sun size={20} />,
  ];
  const stepColors = [
    'from-blue-400 to-cyan-400',
    'from-purple-400 to-pink-400',
    'from-amber-400 to-orange-400',
  ];

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Header */}
      <div>
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-2xl bg-pink-500/10 border border-pink-500/20 flex items-center justify-center text-pink-400">
            <Sparkles size={20} />
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">AI Skincare Expert</h1>
        </div>
        <p className="text-slate-400 text-sm ml-[52px]">Upload a face photo and get a personalized skincare analysis powered by Llama Vision AI.</p>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="bg-[#12121a] border border-white/5 rounded-2xl p-6 space-y-5">
        {/* Image Upload */}
        <div className="space-y-1.5">
          <label className="text-xs text-slate-400 font-medium">Face / Skin Photo</label>
          {!preview ? (
            <div
              onClick={() => fileRef.current?.click()}
              onDrop={handleDrop}
              onDragOver={e => e.preventDefault()}
              className="border-2 border-dashed border-white/10 hover:border-pink-500/40 rounded-2xl p-10 text-center cursor-pointer transition-colors group"
            >
              <div className="w-14 h-14 rounded-2xl bg-pink-500/10 border border-pink-500/20 flex items-center justify-center text-pink-400 mx-auto mb-4 group-hover:scale-110 transition-transform">
                <Upload size={24} />
              </div>
              <p className="text-sm text-slate-300 font-medium mb-1">Click or drop an image here</p>
              <p className="text-xs text-slate-500">JPG or PNG, max 4MB</p>
            </div>
          ) : (
            <div className="relative rounded-2xl overflow-hidden border border-white/10">
              <img src={preview} alt="Uploaded" className="w-full max-h-80 object-cover" />
              <button
                type="button"
                onClick={clearImage}
                className="absolute top-3 right-3 w-8 h-8 bg-black/60 backdrop-blur-sm rounded-full flex items-center justify-center text-white hover:bg-red-500/80 transition-colors"
              >
                <X size={14} />
              </button>
            </div>
          )}
          <input ref={fileRef} type="file" accept="image/jpeg,image/png" className="hidden" onChange={handleFile} />
        </div>

        {error && <p className="text-red-400 text-xs">{error}</p>}

        <button
          type="submit"
          disabled={loading || !imageData}
          className="w-full bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 disabled:opacity-50 text-white font-bold py-3.5 rounded-xl transition-all flex items-center justify-center gap-2 text-sm shadow-lg shadow-pink-500/20"
        >
          {loading ? <><Loader2 size={16} className="animate-spin" /> Analyzing Skin...</> : <><Sparkles size={16} /> Analyze My Skin</>}
        </button>
      </form>

      {/* Results */}
      <AnimatePresence>
        {result && (
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
            {/* Skin Type Badge & Analysis */}
            <div className="bg-[#12121a] border border-white/5 rounded-2xl p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-pink-400 to-purple-500 flex items-center justify-center text-white shrink-0 shadow-lg shadow-pink-500/20">
                  <ImageIcon size={18} />
                </div>
                <div>
                  <p className="text-xs text-slate-400 mb-0.5">Detected Skin Type</p>
                  <p className="text-lg font-bold text-white capitalize">{result.skinType}</p>
                </div>
              </div>
              <p className="text-sm text-slate-300 leading-relaxed bg-white/5 rounded-xl p-4 border border-white/5">
                {result.analysis}
              </p>
            </div>

            {/* 3-Step Routine */}
            <div>
              <h2 className="text-lg font-bold text-white mb-4">Your Personalized 3-Step Routine</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {result.routine.map((step, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.15 }}
                    className="bg-[#12121a] border border-white/5 rounded-2xl p-5 hover:border-pink-500/20 transition-colors"
                  >
                    <div className={`w-10 h-10 rounded-2xl bg-gradient-to-br ${stepColors[i]} flex items-center justify-center text-white mb-4 shadow-lg`}>
                      {stepIcons[i]}
                    </div>
                    <p className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold mb-1">Step {step.step}</p>
                    <h3 className="text-sm font-bold text-white mb-2">{step.title}</h3>
                    <p className="text-xs text-slate-400 leading-relaxed">{step.description}</p>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
