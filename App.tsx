
import React, { useState, useRef, useEffect } from 'react';
import { Camera, Sparkles, RefreshCw, Upload, ScrollText, Hand, Palette, Target, Circle, Gem, Mail, MessageSquare, Star, Languages, ChevronDown, Loader2, AlertTriangle, Users, Heart, Zap, Moon, Globe, Image as ImageIcon, Search, Download, FileText, Ban, Map, ShieldAlert, Hash, Copy, Check, Phone, ShieldCheck } from 'lucide-react';
import { AppState, PalmAnalysis, LinePath } from './types';
import { analyzePalm, translateAnalysis } from './geminiService';

const languagesList = [
  "Urdu", "English", "Arabic", "Hindi", "Pashto", "Sindhi", "Punjabi", "Balochi", "Persian", "Turkish",
  "French", "Spanish", "German", "Italian", "Portuguese", "Russian", "Chinese", "Japanese", "Korean",
  "Bengali", "Marathi", "Telugu", "Tamil", "Gujarati", "Kannada", "Malayalam", "Vietnamese", "Thai",
  "Indonesian", "Malay", "Filipino", "Swahili", "Dutch", "Greek", "Hebrew", "Polish", "Romanian",
  "Czech", "Hungarian", "Swedish", "Norwegian", "Danish", "Finnish", "Ukrainian", "Kazakh", "Uzbek",
  "Azerbaijani", "Burmese", "Amharic", "Somali", "Zulu", "Afrikaans", "Hausa", "Igbo", "Yoruba"
];

const HandIllustration: React.FC = () => (
  <div className="w-48 h-48 md:w-80 md:h-80 rounded-full bg-blue-950 border-4 border-gold-500 shadow-[0_0_50px_rgba(212,175,55,0.3)] relative overflow-hidden flex items-center justify-center p-6">
    <div className="absolute inset-0 bg-gradient-to-b from-blue-900/50 to-transparent"></div>
    <svg viewBox="0 0 200 200" className="w-full h-full drop-shadow-[0_0_15px_rgba(212,175,55,0.5)]">
      {/* Detailed Hand Outline */}
      <path 
        d="M100 190 
           C 80 190, 65 180, 60 160 
           C 55 140, 50 130, 40 120 
           C 30 110, 25 95, 35 85 
           C 45 75, 60 85, 65 95 
           C 65 75, 70 55, 80 50 
           C 90 45, 100 55, 100 75 
           C 100 55, 110 40, 120 45 
           C 130 50, 130 70, 130 90 
           C 130 65, 140 55, 150 60 
           C 160 65, 155 90, 155 110 
           C 155 95, 170 95, 175 105 
           C 180 115, 175 140, 165 165 
           C 155 190, 120 190, 100 190" 
        fill="none" 
        stroke="#d4af37" 
        strokeWidth="2.5" 
        className="opacity-50"
      />
      
      {/* Palmistry Lines */}
      <g className="animate-pulse-slow">
        {/* Life Line (Red) */}
        <path d="M75 100 C70 130, 85 165, 115 175" fill="none" stroke="#ef4444" strokeWidth="3.5" strokeLinecap="round" />
        
        {/* Head Line (Blue) */}
        <path d="M75 100 C100 105, 135 120, 150 135" fill="none" stroke="#3b82f6" strokeWidth="3.5" strokeLinecap="round" />
        
        {/* Heart Line (Pink) */}
        <path d="M145 80 C115 75, 85 85, 70 115" fill="none" stroke="#ec4899" strokeWidth="3.5" strokeLinecap="round" />
        
        {/* Fate Line (Green - dashed) */}
        <path d="M105 175 L105 55" fill="none" stroke="#22c55e" strokeWidth="2.5" strokeDasharray="6 4" strokeLinecap="round" />
        
        {/* Sun Line (Yellow) */}
        <path d="M130 160 L130 95" fill="none" stroke="#eab308" strokeWidth="2" strokeLinecap="round" className="opacity-80" />
        
        {/* Mercury Line (Cyan) */}
        <path d="M150 150 L160 120" fill="none" stroke="#06b6d4" strokeWidth="2" strokeLinecap="round" className="opacity-80" />
      </g>
    </svg>
    <div className="absolute inset-0 bg-gradient-to-tr from-gold-500/5 to-transparent pointer-events-none"></div>
  </div>
);

const App: React.FC = () => {
  const [termsAccepted, setTermsAccepted] = useState<boolean>(() => {
    return localStorage.getItem('palmistry_terms_accepted') === 'true';
  });
  const [state, setState] = useState<AppState>(AppState.IDLE);
  const [image, setImage] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<PalmAnalysis | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loadingStep, setLoadingStep] = useState(0);
  const [isTranslating, setIsTranslating] = useState(false);
  const [isCopying, setIsCopying] = useState(false);
  const [copied, setCopied] = useState(false);
  const [selectedLang, setSelectedLang] = useState("Urdu");
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reportRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadingMessages = [
    "تقدیر کی لکیریں پڑھی جا رہی ہیں...",
    "سیاروں کی چال کا مشاہدہ ہو رہا ہے...",
    "کائناتی توانائی کا تجزیہ جاری ہے...",
    "رازِ حیات کھولے جا رہے ہیں..."
  ];

  useEffect(() => {
    let interval: number;
    if (state === AppState.ANALYZING || isTranslating) {
      interval = window.setInterval(() => {
        setLoadingStep((prev) => (prev + 1) % loadingMessages.length);
      }, 3000);
    }
    return () => clearInterval(interval);
  }, [state, isTranslating]);

  const acceptTerms = () => {
    localStorage.setItem('palmistry_terms_accepted', 'true');
    setTermsAccepted(true);
  };

  const StructuredText: React.FC<{ text: string }> = ({ text }) => {
    if (!text) return null;
    const parts = text.split(/[•\n]/).filter(p => p.trim() !== "");
    return (
      <ul className="space-y-8">
        {parts.map((part, i) => (
          <li key={i} className="flex gap-5 text-stone-200 urdu-text text-2xl leading-[2.8] tracking-widest text-justify group/li">
            <span className="text-gold-500 font-bold mt-2 shrink-0 animate-pulse text-3xl">✦</span>
            <span className="opacity-95 group-hover/li:opacity-100 transition-opacity drop-shadow-sm">{part.trim()}</span>
          </li>
        ))}
      </ul>
    );
  };

  const startCamera = async () => {
    setState(AppState.SCANNING);
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } } 
      });
      if (videoRef.current) videoRef.current.srcObject = stream;
    } catch (err) {
      setError("کیمرہ کی اجازت درکار ہے۔ براہ کرم براؤزر یا ایپ سیٹنگز میں کیمرہ آن کریں۔");
      setState(AppState.IDLE);
    }
  };

  const captureImage = () => {
    if (videoRef.current && canvasRef.current) {
      const context = canvasRef.current.getContext('2d');
      if (context) {
        canvasRef.current.width = videoRef.current.videoWidth;
        canvasRef.current.height = videoRef.current.videoHeight;
        context.drawImage(videoRef.current, 0, 0);
        const base64 = canvasRef.current.toDataURL('image/jpeg', 0.8);
        setImage(base64);
        
        if (videoRef.current.srcObject) {
          const stream = videoRef.current.srcObject as MediaStream;
          stream.getTracks().forEach(track => track.stop());
        }
        
        performAnalysis(base64.split(',')[1]);
      }
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result as string;
        setImage(result);
        performAnalysis(result.split(',')[1]);
      };
      reader.readAsDataURL(file);
    }
  };

  const performAnalysis = async (base64Data: string) => {
    setState(AppState.ANALYZING);
    setError(null);
    try {
      const result = await analyzePalm(base64Data);
      
      if (result.error === "NOT_A_HAND") {
        setError("معذرت! یہ ہاتھ کی واضح تصویر نہیں ہے۔ براہ کرم اپنے ہاتھ کی صاف تصویر اسکین کریں تاکہ درست تجزیہ کیا جا سکے۔");
        setState(AppState.IDLE);
        setImage(null);
        return;
      }

      setAnalysis(result);
      setState(AppState.RESULT);
    } catch (err: any) {
      console.error("Analysis Error:", err);
      const errorString = JSON.stringify(err);
      if (errorString.includes("503") || errorString.includes("high demand")) {
        setError("سسٹم پر اس وقت کام کا بوجھ زیادہ ہے۔ براہ کرم چند لمحوں بعد دوبارہ کوشش کریں۔");
      } else {
        setError("تجزیہ کرنے میں دشواری پیش آئی۔ براہ کرم تصویر واضح کھینچیں اور دوبارہ کوشش کریں۔");
      }
      setState(AppState.IDLE);
    }
  };

  const handleTranslate = async (lang: string) => {
    if (!analysis || isTranslating) return;
    setIsTranslating(true);
    setSelectedLang(lang);
    try {
      const translated = await translateAnalysis(analysis, lang);
      setAnalysis(translated);
    } catch (err) {
      console.error(err);
      setError("ترجمہ کرنے میں دشواری پیش آئی۔ براہ کرم دوبارہ کوشش کریں۔");
    } finally {
      setIsTranslating(false);
    }
  };

  const handleCopy = async () => {
    if (!analysis) return;
    setIsCopying(true);
    try {
      let reportText = "✨ پامسٹری ایکسپرٹ رپورٹ ✨\n\n";
      reportText += `برج: ${analysis.recommendations?.zodiacSign}\n`;
      reportText += `ستارہ: ${analysis.recommendations?.planet}\n`;
      reportText += `موافق پتھر: ${analysis.recommendations?.ringStone}\n`;
      reportText += `عمر کا اندازہ: ${analysis.general?.age}\n\n`;

      const sections = [
        { title: 'ماضی', text: analysis.general?.past },
        { title: 'حال', text: analysis.general?.present },
        { title: 'شخصیت', text: analysis.general?.personality },
        { title: 'مستقبل', text: analysis.general?.future },
        { title: 'ازدواجی زندگی', text: analysis.general?.marriage },
        { title: 'کاروبار و رزق', text: analysis.general?.business },
        { title: 'روحانیت', text: analysis.general?.spirituality },
        { title: 'سفر', text: analysis.general?.travel },
        { title: 'پتھروں کی رہنمائی', text: analysis.general?.gemstoneGuidance },
        { title: 'خوش قسمتی اور اعداد', text: analysis.general?.luckAndNumbers },
        { title: 'انتباہ', text: analysis.general?.warnings },
        { title: 'صحت', text: analysis.general?.health }
      ];

      sections.forEach(sec => {
        if (sec.text) {
          reportText += `--- ${sec.title} ---\n${sec.text}\n\n`;
        }
      });

      if (analysis.mounts) {
        reportText += `--- سیاروں کے ابھاروں کا مشاہدہ ---\n`;
        analysis.mounts.forEach(m => {
          reportText += `${m.name} (${m.status}): ${m.meaning}\n\n`;
        });
      }

      reportText += "--- اہم انتباہ و نصیحت ---\n";
      reportText += "اس ایپ میں بتائی گئی تمام باتیں فرضی (غلط) ہو سکتی ہیں ان پر یقین نہ کیا جائے ، اللہ پر یقین رکھیں ، دین کا راستہ اپنائیں ،اللہ اور اللہ کے رسول کے احکامات کی پیروی کریں\n\n";
      reportText += "ماہرانہ مشورہ ، مشورہ کے لئے حکیم غلام یاسین آرائیں سے رابطہ کریں\n\n";
      reportText += "جملہ حقوق بحق محفوظ ہیں ایپس ٹاک ایس ایم سی پرائیویٹ لیمیٹڈ";

      await navigator.clipboard.writeText(reportText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Copy Error:", err);
      setError("رپورٹ کاپی کرنے میں دشواری پیش آئی۔");
    } finally {
      setIsCopying(false);
    }
  };

  const shareWhatsApp = () => {
    if (!analysis) return;
    const text = `✨ پامسٹری ایکسپرٹ رپورٹ ✨\nبرج: ${analysis.recommendations?.zodiacSign}\nستارہ: ${analysis.recommendations?.planet}\n\nتفصیلی رپورٹ ڈاؤن لوڈ کرنے کے لیے ایپ استعمال کریں!\n\n${analysis.general?.future?.substring(0, 300)}...`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`);
  };

  const reset = () => {
    if (videoRef.current?.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
    }
    setImage(null);
    setAnalysis(null);
    setState(AppState.IDLE);
    setError(null);
    setSelectedLang("Urdu");
  };

  // Welcome Screen Component
  if (!termsAccepted) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-emerald-950 relative p-6 overflow-hidden">
        <div className="islamic-pattern fixed inset-0 pointer-events-none opacity-20"></div>
        <div className="absolute inset-0 bg-gradient-to-b from-blue-900/40 to-emerald-950/90 pointer-events-none"></div>
        
        <div className="max-w-xl w-full bg-blue-900/80 backdrop-blur-xl border-2 border-gold-500/30 rounded-[3rem] p-8 md:p-12 shadow-[0_0_100px_rgba(212,175,55,0.1)] z-20 flex flex-col items-center text-center space-y-8 animate-in zoom-in duration-700">
          <div className="bg-gradient-to-br from-gold-500 to-gold-600 p-6 rounded-full shadow-[0_0_40px_rgba(212,175,55,0.4)] animate-pulse">
            <ShieldCheck size={48} className="text-blue-950" />
          </div>

          <div className="space-y-4">
            <h1 className="text-3xl md:text-5xl font-black text-gold-500 urdu-text">خوش آمدید</h1>
            <h2 className="text-xl md:text-2xl font-bold text-white urdu-text opacity-90">استعمال کی ضروری شرائط</h2>
          </div>

          <div className="bg-emerald-950/50 rounded-3xl p-6 border border-gold-500/10 space-y-6 text-right overflow-y-auto max-h-[40vh] custom-scrollbar">
            <p className="urdu-text text-stone-300 text-lg leading-relaxed">اس ایپ کا استعمال شروع کرنے سے پہلے درج ذیل شرائط کو غور سے پڑھیں:</p>
            <ul className="space-y-4">
              <li className="flex items-start gap-3 justify-end text-stone-200 urdu-text text-base">
                <span>اس ایپ میں بتائی گئی تمام باتیں فرضی اور تخمینی ہو سکتی ہیں، ان پر اندھا یقین نہ کیا جائے۔</span>
                <span className="text-gold-500 mt-1">●</span>
              </li>
              <li className="flex items-start gap-3 justify-end text-stone-200 urdu-text text-base">
                <span>غیب کا علم صرف اللہ وحدہ لاشریک کے پاس ہے۔ اللہ پر یقین رکھیں اور دین کا راستہ اپنائیں۔</span>
                <span className="text-gold-500 mt-1">●</span>
              </li>
              <li className="flex items-start gap-3 justify-end text-stone-200 urdu-text text-base">
                <span>ایپ آپ کے کیمرے کا استعمال صرف ہاتھ کو اسکین کرنے کے لیے کرتی ہے، آپ کی تصاویر محفوظ نہیں کی جاتیں۔</span>
                <span className="text-gold-500 mt-1">●</span>
              </li>
              <li className="flex items-start gap-3 justify-end text-stone-200 urdu-text text-base">
                <span>تجزیہ کے نتائج صرف تفریحی اور مشاورتی مقاصد کے لیے فراہم کیے جاتے ہیں۔</span>
                <span className="text-gold-500 mt-1">●</span>
              </li>
              <li className="flex items-start gap-3 justify-end text-stone-200 urdu-text text-base">
                <span>کسی بھی اہم مشورے کے لیے مستند ماہر سے رجوع کرنا ضروری ہے۔</span>
                <span className="text-gold-500 mt-1">●</span>
              </li>
            </ul>
          </div>

          <button 
            onClick={acceptTerms}
            className="w-full bg-gradient-to-r from-gold-500 to-gold-600 text-blue-950 py-5 rounded-2xl font-black text-2xl shadow-xl hover:scale-[1.02] active:scale-95 transition-all urdu-text border-b-4 border-gold-700 flex items-center justify-center gap-3"
          >
            <Check size={28} />
            قبول ہے
          </button>
        </div>

        <div className="mt-8 z-20">
           <p className="text-gold-500/60 urdu-text text-sm">ایپس ٹاک ایس ایم سی پرائیویٹ لیمیٹڈ</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center bg-emerald-950 overflow-x-hidden relative selection:bg-gold-500 selection:text-emerald-950">
      <div className="islamic-pattern fixed inset-0 pointer-events-none opacity-10"></div>
      
      <header className="w-full bg-blue-900 border-b border-gold-500 py-4 px-4 md:px-8 z-30 sticky top-0 shadow-[0_4px_30px_rgba(0,0,0,0.6)] no-print">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3 md:gap-4">
            <div className="bg-gradient-to-br from-gold-500 to-gold-600 p-2 md:p-3 rounded-xl shadow-[0_0_20px_rgba(212,175,55,0.4)] transition-transform hover:scale-110 cursor-pointer" onClick={reset}>
              <Hand size={24} className="text-blue-900 md:size-8" />
            </div>
            <div>
              <h1 className="text-xl md:text-3xl font-black text-gold-500 urdu-text leading-none tracking-tight">پامسٹری ایکسپرٹ</h1>
            </div>
          </div>
          
          <div className="flex gap-2 md:gap-3">
            <button onClick={() => fileInputRef.current?.click()} className="p-2 md:p-3 bg-gold-500/20 border border-gold-500/40 rounded-full text-gold-500 hover:bg-gold-500 hover:text-blue-950 transition-all shadow-lg active:scale-90" title="Upload Image">
              <Upload size={16} className="md:size-5" />
            </button>
            <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileUpload} />
            {state === AppState.RESULT && (
              <>
                <button onClick={handleCopy} className="p-2 md:p-3 bg-gold-500/20 border border-gold-500/40 rounded-full text-gold-500 hover:bg-gold-500 hover:text-blue-950 transition-all shadow-lg active:scale-90" title="Copy Report">
                  {copied ? <Check size={16} className="md:size-5" /> : <Copy size={16} className="md:size-5" />}
                </button>
                <button onClick={reset} className="p-2 md:p-3 bg-red-900/60 border border-red-500/30 rounded-full text-white hover:bg-red-600 transition-all shadow-lg active:scale-90" title="Reset">
                  <RefreshCw size={16} className="md:size-5" />
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="w-full max-w-5xl flex-1 flex flex-col items-center z-10 h-full p-4 md:p-6 mt-4">
        {error && (
          <div className="w-full max-w-lg bg-red-950 border-2 border-red-500 p-6 rounded-[2rem] mb-8 flex flex-col items-center gap-4 animate-in zoom-in duration-300 shadow-[0_0_30px_rgba(239,68,68,0.3)] no-print">
            <div className="bg-red-500 p-3 rounded-full">
              <Ban className="text-white" size={32} />
            </div>
            <p className="urdu-text text-lg text-red-100 text-center leading-relaxed">{error}</p>
            <button onClick={() => setError(null)} className="bg-red-500 text-white px-8 py-2 rounded-full font-bold urdu-text hover:bg-red-600 transition-colors">ٹھیک ہے</button>
          </div>
        )}

        {(state === AppState.ANALYZING || isTranslating) && (
          <div className="flex flex-col items-center justify-center gap-8 py-20 animate-in fade-in duration-1000 w-full min-h-[60vh]">
            <div className="relative flex items-center justify-center">
              <div className="absolute w-40 h-40 md:w-64 md:h-64 bg-gold-500/20 blur-[60px] md:blur-[100px] rounded-full animate-pulse"></div>
              <div className="absolute w-20 h-20 md:w-32 md:h-32 border-2 border-gold-500/30 rounded-full animate-[ping_2s_infinite]"></div>
              <div className="relative bg-blue-950/40 p-6 md:p-10 rounded-full border border-gold-500/20 backdrop-blur-md shadow-[0_0_30px_rgba(212,175,55,0.2)]">
                <Loader2 className="text-gold-500 animate-spin w-16 h-16 md:w-24 md:h-24 stroke-[1.5]" />
              </div>
            </div>
            
            <div className="text-center space-y-4 md:space-y-6 px-6 max-w-lg">
              <h2 className="text-3xl md:text-5xl font-bold text-gold-500 urdu-text animate-pulse">
                {isTranslating ? 'ترجمہ ہو رہا ہے...' : 'تجزیہ ہو رہا ہے...'}
              </h2>
              <p className="text-stone-300 text-xl md:text-2xl urdu-text opacity-90 leading-relaxed">
                {loadingMessages[loadingStep]}
              </p>
            </div>
          </div>
        )}

        {!isTranslating && state === AppState.IDLE && (
          <div className="text-center space-y-8 md:space-y-12 py-6 md:py-10 animate-in fade-in zoom-in duration-700 w-full max-w-2xl flex-1 flex flex-col justify-center">
            <div className="relative inline-block group mx-auto">
              <div className="absolute inset-0 bg-gold-500/20 blur-[60px] md:blur-[100px] rounded-full group-hover:bg-gold-500/30 transition-all"></div>
              <HandIllustration />
              <div className="absolute -bottom-4 md:-bottom-6 left-1/2 -translate-x-1/2 bg-blue-900 border border-gold-500/40 px-4 md:px-6 py-2 rounded-full shadow-2xl flex items-center gap-2 whitespace-nowrap">
                 <Sparkles className="text-gold-500 animate-pulse" size={18} />
                 <span className="urdu-text text-gold-500 font-bold text-sm md:text-base">تقدیر کے چھپے اسرار</span>
              </div>
            </div>
            
            <div className="space-y-3 md:space-y-4">
              <h2 className="text-3xl md:text-5xl font-black text-white urdu-text leading-tight px-4">پامسٹری سے اپنا مستقبل جانیں</h2>
              <p className="text-stone-300 urdu-text max-w-md mx-auto text-base md:text-xl opacity-80 px-6">ہاتھ کی تصویر اپ لوڈ کریں یا اسکین کریں اور ماہرانہ رپورٹ حاصل کریں۔</p>
            </div>

            <div className="flex flex-col gap-4 w-full max-w-xs mx-auto px-4">
              <button 
                onClick={startCamera}
                className="w-full bg-gradient-to-r from-gold-500 to-gold-600 text-blue-950 py-4 md:py-5 rounded-2xl font-black text-xl md:text-2xl shadow-xl hover:scale-[1.02] active:scale-95 transition-all urdu-text border-b-4 border-gold-700 flex items-center justify-center gap-3"
              >
                <Camera size={24} />
                اسکین شروع کریں
              </button>
              
              <label className="w-full bg-blue-900/50 text-gold-500 py-3 md:py-4 rounded-2xl font-bold text-lg border border-gold-500/20 hover:bg-blue-900 transition-all cursor-pointer flex items-center justify-center gap-3 group">
                <Upload size={20} />
                <span className="urdu-text">تصویر اپ لوڈ کریں</span>
                <input type="file" className="hidden" accept="image/*" onChange={handleFileUpload} />
              </label>
            </div>
          </div>
        )}

        {!isTranslating && state === AppState.SCANNING && (
          <div className="w-full max-w-md flex flex-col gap-6 animate-in zoom-in duration-500">
            <div className="w-full aspect-[3/4] relative bg-stone-950 rounded-[2.5rem] md:rounded-[3rem] overflow-hidden border-4 md:border-8 border-blue-900 shadow-3xl">
              <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover scale-x-[-1]" />
              <div className="absolute inset-0 flex flex-col items-center justify-center p-8 pointer-events-none opacity-30">
                 <Hand size={240} className="text-gold-500 stroke-1 md:size-[300px]" />
              </div>
              <div className="absolute inset-0 border-2 md:border-4 border-gold-500/20 rounded-[2.2rem] md:rounded-[2.5rem] animate-pulse">
                 <div className="w-full h-1.5 bg-gold-500 absolute top-0 shadow-[0_0_15px_#d4af37] animate-[scan_3s_linear_infinite]" />
              </div>
              <canvas ref={canvasRef} className="hidden" />
            </div>

            <div className="flex gap-4">
               <button onClick={reset} className="flex-1 bg-red-900/60 text-white py-4 rounded-2xl font-bold urdu-text border border-red-500/30 active:scale-95 transition-all">منسوخ کریں</button>
               <button onClick={captureImage} className="flex-[2] bg-gradient-to-r from-gold-500 to-gold-600 text-blue-950 py-4 rounded-2xl font-black text-xl shadow-xl active:scale-95 transition-all urdu-text border-b-4 border-gold-700 flex items-center justify-center gap-3">
                  <Camera size={24} />
                  تصویر کھینچیں
               </button>
            </div>
          </div>
        )}

        {!isTranslating && state === AppState.RESULT && analysis && (
          <div ref={reportRef} className="w-full space-y-16 pb-32 animate-in slide-in-from-bottom-12 duration-1000 p-2 md:p-6 bg-emerald-950">
            
            {/* Language Selection Section */}
            <div className="bg-blue-900/40 p-6 md:p-10 rounded-[3rem] border-2 border-gold-500/20 shadow-2xl flex flex-col md:flex-row items-center justify-between gap-6 no-print">
              <div className="flex items-center gap-4">
                <div className="bg-gold-500/20 p-4 rounded-2xl text-gold-500">
                  <Languages size={32} />
                </div>
                <div>
                  <h3 className="text-2xl md:text-3xl font-black text-white urdu-text">زبان تبدیل کریں</h3>
                  <p className="text-stone-400 urdu-text text-base">اپنی پسندیدہ زبان میں رپورٹ پڑھیں</p>
                </div>
              </div>
              
              <div className="relative w-full md:w-64">
                <select 
                  value={selectedLang} 
                  onChange={(e) => handleTranslate(e.target.value)}
                  className="w-full bg-blue-950/80 border border-gold-500/30 text-white py-4 px-6 rounded-2xl appearance-none urdu-text text-xl cursor-pointer hover:border-gold-500/60 transition-all focus:ring-2 focus:ring-gold-500/50"
                >
                  {languagesList.map(lang => (
                    <option key={lang} value={lang} className="bg-blue-900">{lang}</option>
                  ))}
                </select>
                <ChevronDown className="absolute left-6 top-1/2 -translate-y-1/2 text-gold-500 pointer-events-none" size={20} />
              </div>
            </div>

            {/* Image Section */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-12">
              <div className="lg:col-span-7 relative rounded-[3rem] overflow-hidden border-2 md:border-4 border-blue-900 bg-stone-950 shadow-3xl aspect-[4/5] md:aspect-[3/4]">
                <img src={image || ''} className="w-full h-full object-cover" alt="Palm" crossOrigin="anonymous" />
              </div>

              <div className="lg:col-span-5 flex flex-col gap-8">
                 <div className="bg-blue-900/40 p-6 md:p-8 rounded-[2.5rem] border border-gold-500/20 h-full flex items-center justify-center overflow-hidden">
                    <div className="grid grid-cols-2 gap-4 md:gap-6 w-full">
                      {[
                        { l: 'برج', v: analysis.recommendations?.zodiacSign, i: <Moon size={28} className="text-blue-400" /> },
                        { l: 'ستارہ', v: analysis.recommendations?.planet, i: <Star size={28} className="text-purple-400" /> },
                        { l: 'پتھر', v: analysis.recommendations?.ringStone, i: <Gem size={28} className="text-gold-500" /> },
                        { l: 'عمر', v: analysis.general?.age, i: <Target size={28} className="text-red-400" /> }
                      ].map((item, idx) => (
                        <div key={idx} className="bg-blue-950/50 p-4 md:p-6 rounded-[2rem] border border-gold-500/5 text-center flex flex-col items-center justify-center gap-2 overflow-hidden">
                          <div className="mb-1">{item.i}</div>
                          <span className="text-xs text-stone-500 urdu-text font-bold block">{item.l}</span>
                          <span className="text-base md:text-lg text-stone-100 urdu-text font-black block w-full break-words leading-relaxed">
                            {item.v}
                          </span>
                        </div>
                      ))}
                    </div>
                 </div>
              </div>
            </div>

            {/* Exhaustive Content Sections */}
            <div className="grid grid-cols-1 gap-16">
              {[
                { title: 'ماضی کے اثرات اور ابتدائی زندگی', text: analysis.general?.past, icon: <ScrollText />, color: 'bg-stone-900/40' },
                { title: 'حال کی صورتحال اور ذہنی کیفیت', text: analysis.general?.present, icon: <Zap />, color: 'bg-blue-900/20' },
                { title: 'شخصیت کے پوشیدہ اوصاف', text: analysis.general?.personality, icon: <Users />, color: 'bg-emerald-900/10' },
                { title: 'مستقبل کا خاکہ اور اہم موڑ', text: analysis.general?.future, icon: <Target />, color: 'bg-gold-950/10', highlight: true },
                { title: 'ازدواجی زندگی اور جیون ساتھی', text: analysis.general?.marriage, icon: <Heart />, color: 'bg-stone-900/40' },
                { title: 'رزق، کاروبار اور مالی استحکام', text: analysis.general?.business, icon: <Gem />, color: 'bg-blue-900/20' },
                { title: 'روحانی طاقت اور ذہنی سکون', text: analysis.general?.spirituality, icon: <Moon />, color: 'bg-emerald-900/10' },
                { title: 'سفر اور بیرونِ ملک مواقع', text: analysis.general?.travel, icon: <Globe />, color: 'bg-blue-900/20' },
                { title: 'پتھروں کی رہنمائی اور فوائد', text: analysis.general?.gemstoneGuidance, icon: <Palette />, color: 'bg-stone-900/40' },
                { title: 'خوش قسمتی، اعداد اور لکی نمبرز', text: analysis.general?.luckAndNumbers, icon: <Hash />, color: 'bg-gold-950/10' },
                { title: 'زندگی کے اہم انتباہات', text: analysis.general?.warnings, icon: <ShieldAlert />, color: 'bg-red-900/10' },
                { title: 'صحت، تندرستی اور احتیاط', text: analysis.general?.health, icon: <AlertTriangle />, color: 'bg-red-900/10' }
              ].map((sec, i) => (
                sec.text && (
                  <div key={i} className={`p-12 md:p-20 rounded-[4rem] border border-gold-500/10 shadow-[0_40px_100px_rgba(0,0,0,0.6)] ${sec.color} ${sec.highlight ? 'ring-4 ring-gold-500/20' : ''}`}>
                    <h4 className="text-2xl md:text-4xl font-black text-gold-500 urdu-text mb-14 flex items-center gap-8">
                      <span className="p-4 bg-gold-500/10 rounded-2xl text-gold-500 shadow-xl">{sec.icon}</span>
                      {sec.title}
                    </h4>
                    <div className="prose prose-invert max-w-none">
                      <StructuredText text={sec.text} />
                    </div>
                  </div>
                )
              ))}
            </div>

            {/* Mounts Observation Section - Text Only per user request */}
            {analysis.mounts && (
              <section className="bg-blue-900/20 p-6 md:p-10 rounded-[3rem] border border-gold-500/10 backdrop-blur-sm mt-12">
                <h3 className="text-2xl md:text-3xl font-black text-gold-500 urdu-text mb-10 text-center border-b border-gold-500/10 pb-6 flex items-center justify-center gap-4">
                  <Map className="size-10" />
                  ابھاروں کا مشاہدہ
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {analysis.mounts.map((m, i) => (
                    <div key={i} className="bg-blue-950/40 p-6 rounded-[2rem] border border-gold-500/10 flex flex-col gap-4 shadow-2xl">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-xl flex items-center justify-center shadow-xl" style={{ backgroundColor: m.color }}>
                            <Star size={20} className="text-white" />
                          </div>
                          <h5 className="text-lg md:text-xl font-black text-white urdu-text">{m.name}</h5>
                        </div>
                        <span className="px-3 py-1 bg-gold-500/10 text-gold-500 text-sm rounded-full border border-gold-500/20 urdu-text font-bold">{m.status}</span>
                      </div>
                      <p className="text-stone-300 urdu-text text-lg leading-relaxed opacity-95 text-justify">{m.meaning}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Religious Disclaimer & Contact Section */}
            <section className="bg-red-950/30 p-6 md:p-10 rounded-[3rem] border-2 border-red-500/10 shadow-2xl space-y-8">
              <div className="flex flex-col items-center text-center space-y-4">
                <div className="bg-red-500/20 p-4 rounded-3xl text-red-500">
                  <AlertTriangle size={40} />
                </div>
                <div className="space-y-4">
                  <h3 className="text-xl md:text-2xl font-black text-red-400 urdu-text leading-snug">اہم انتباہ و نصیحت</h3>
                  <p className="text-stone-200 urdu-text text-lg md:text-xl leading-relaxed max-w-4xl mx-auto">
                    اس ایپ میں بتائی گئی تمام باتیں فرضی (غلط) ہو سکتی ہیں ان پر یقین نہ کیا جائے ، اللہ پر یقین رکھیں ، دین کا راستہ اپنائیں ،اللہ اور اللہ کے رسول کے احکامات کی پیروی کریں
                  </p>
                </div>
              </div>

              <div className="h-px bg-gold-500/20 w-1/2 mx-auto"></div>

              <a 
                href="https://wa.me/923009459059?text=کیا آپ میری پامسٹری کے بارے میں راہنمائی کر سکتے ہیں ؟" 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex flex-col items-center text-center space-y-4 group hover:scale-[1.02] transition-all"
              >
                <div className="bg-gold-500/20 p-3 rounded-2xl text-gold-500 group-hover:bg-gold-500 group-hover:text-blue-950 transition-all shadow-lg">
                  <Phone size={24} />
                </div>
                <div className="space-y-1">
                  <h4 className="text-xl md:text-2xl font-black text-gold-500 urdu-text">ماہرانہ مشورہ</h4>
                  <p className="text-stone-100 urdu-text text-lg md:text-xl font-bold">
                    مشورہ کے لئے حکیم غلام یاسین آرائیں سے رابطہ کریں
                  </p>
                </div>
              </a>
            </section>
          </div>
        )}
      </main>

      {state === AppState.RESULT && !isTranslating && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 w-full max-w-xs px-4 z-50 animate-in slide-in-from-bottom-6 flex gap-4 no-print">
           <button 
              onClick={handleCopy} 
              disabled={isCopying} 
              className="w-full bg-blue-900 text-gold-500 py-3 md:py-4 rounded-2xl font-black text-lg md:text-xl flex items-center justify-center gap-3 border-2 border-gold-500 shadow-[0_20px_40px_rgba(0,0,0,0.8)] active:scale-95 transition-all urdu-text"
           >
              {copied ? <Check size={20} className="text-green-400" /> : <Copy size={20} />}
              {copied ? 'کاپی ہو گئی' : 'رپورٹ کاپی کریں'}
           </button>
        </div>
      )}

      <footer className="w-full bg-blue-900 border-t border-gold-500 py-6 md:py-8 px-6 z-10 mt-auto no-print">
        <div className="max-w-5xl mx-auto text-center">
           <div className="bg-gold-500/10 inline-block px-8 py-2 rounded-full border border-gold-500/20">
              <p className="text-sm md:text-base text-gold-500 urdu-text font-black">جملہ حقوق بحق محفوظ ہیں ایپس ٹاک ایس ایم سی پرائیویٹ لیمیٹڈ</p>
           </div>
        </div>
      </footer>

      <style>{`
        .animate-draw { stroke-dasharray: 2000; stroke-dashoffset: 2000; animation: drawLine 5s forwards cubic-bezier(0.4, 0, 0.2, 1); }
        @keyframes drawLine { to { stroke-dashoffset: 0; } }
        .urdu-text { word-spacing: 0.25em; letter-spacing: 0.05em; }
        .shadow-3xl { box-shadow: 0 60px 150px -20px rgba(0, 0, 0, 1); }
        input[type="range"]::-webkit-slider-thumb { border-radius: 50%; width: 24px; height: 24px; }
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: rgba(0, 0, 0, 0.2); border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #d4af37; border-radius: 10px; }
      `}</style>
    </div>
  );
};

export default App;
