import React, { useState, useRef, useEffect, useMemo } from "react";
import { GoogleGenAI } from "@google/genai";
import { 
  Upload, 
  FileText, 
  CheckCircle2, 
  AlertCircle, 
  Loader2, 
  ChevronRight,
  GraduationCap,
  History as HistoryIcon,
  Trash2,
  Users,
  BarChart3,
  Settings as SettingsIcon,
  Search,
  MoreVertical,
  Plus,
  Calendar,
  Clock,
  ArrowRight,
  Image as ImageIcon
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar
} from 'recharts';

// Initialize Gemini AI
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

interface GradingResult {
  ocrText: string;
  analysis: string;
  errors: string[];
  grade: number;
  recommendations: string;
}

interface HistoryItem extends GradingResult {
  id: string;
  timestamp: string;
  studentName?: string;
  subject?: string;
}

type Tab = 'home' | 'groups' | 'history' | 'stats' | 'settings';

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('home');
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<GradingResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Persistence
  useEffect(() => {
    const savedHistory = localStorage.getItem('imtihon_history');
    if (savedHistory) {
      setHistory(JSON.parse(savedHistory));
    }
  }, []);

  const saveToHistory = (res: GradingResult) => {
    const newItem: HistoryItem = {
      ...res,
      id: Math.random().toString(36).substr(2, 9),
      timestamp: new Date().toISOString(),
      studentName: "Talaba " + Math.floor(Math.random() * 1000),
      subject: "Dasturlash asoslari"
    };
    const updatedHistory = [newItem, ...history];
    setHistory(updatedHistory);
    localStorage.setItem('imtihon_history', JSON.stringify(updatedHistory));
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        setError("Fayl hajmi 10MB dan oshmasligi kerak.");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
        setError(null);
        setResult(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const processImage = async () => {
    if (!image) return;
    setLoading(true);
    setError(null);
    try {
      const base64Data = image.split(",")[1];
      const prompt = `
        Siz professional o'qituvchisiz. Talabaning imtihon varag'ini tekshirishingiz kerak.
        Varaqdagi matnni to'liq o'qing.
        
        Quyidagi formatda JSON javob qaytaring:
        {
          "ocrText": "rasmdagi barcha matn",
          "analysis": "berilgan javoblar mazmuni bo'yicha qisqacha tahlil",
          "errors": ["xato 1", "xato 2"],
          "grade": 0 dan 100 gacha son,
          "recommendations": "talabaga beriladigan maslahatlar"
        }
        
        Faqat JSON qaytaring. Til: O'zbek tili.
      `;
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: {
          parts: [{ text: prompt }, { inlineData: { mimeType: "image/jpeg", data: base64Data } }]
        },
        config: { responseMimeType: "application/json" }
      });
      const resultText = response.text;
      if (resultText) {
        const parsedResult = JSON.parse(resultText) as GradingResult;
        setResult(parsedResult);
        saveToHistory(parsedResult);
      } else {
        throw new Error("AI javob qaytarmadi.");
      }
    } catch (err: any) {
      console.error(err);
      setError("Rasmni tahlil qilishda xatolik yuz berdi. Iltimos qaytadan urinib ko'ring.");
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setImage(null);
    setResult(null);
    setError(null);
  };

  return (
    <div className="flex h-screen bg-sleek-bg overflow-hidden font-sleek">
      {/* Sidebar */}
      <aside className="w-[260px] bg-sleek-sidebar border-r border-sleek-border flex flex-col p-6 shrink-0 shadow-lg shadow-black/[0.02] z-50">
        <div className="flex items-center gap-3 text-sleek-primary font-black text-xl mb-12 cursor-pointer" onClick={() => setActiveTab('home')}>
          <div className="w-9 h-9 bg-sleek-primary rounded-xl flex items-center justify-center text-white shadow-lg shadow-blue-500/20">
            <GraduationCap size={22} />
          </div>
          ExamCheck AI
        </div>
        
        <nav className="space-y-1.5 flex-1">
          <NavItem active={activeTab === 'home'} onClick={() => setActiveTab('home')} icon={<FileText size={18} />}>Bosh sahifa</NavItem>
          <NavItem active={activeTab === 'groups'} onClick={() => setActiveTab('groups')} icon={<Users size={18} />}>Guruhlar</NavItem>
          <NavItem active={activeTab === 'history'} onClick={() => setActiveTab('history')} icon={<HistoryIcon size={18} />}>Tarix</NavItem>
          <NavItem active={activeTab === 'stats'} onClick={() => setActiveTab('stats')} icon={<BarChart3 size={18} />}>Statistika</NavItem>
          <NavItem active={activeTab === 'settings'} onClick={() => setActiveTab('settings')} icon={<SettingsIcon size={18} />}>Sozlamalar</NavItem>
        </nav>

        <div className="mt-auto space-y-4">
          <div className="bg-slate-50 p-4 rounded-xl border border-sleek-border">
            <p className="text-[10px] font-bold text-sleek-text-muted uppercase tracking-widest mb-1">PRO PLAN</p>
            <p className="text-xs text-sleek-text-main font-semibold mb-3">AI quvvatini oshiring</p>
            <button className="w-full py-2 bg-sleek-primary text-white rounded-lg text-xs font-bold shadow-sm">Upgrade</button>
          </div>
          <div className="flex items-center gap-3 p-2 hover:bg-slate-50 rounded-xl cursor-pointer transition-colors border border-transparent hover:border-sleek-border">
            <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-sleek-primary font-bold text-xs">AT</div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-sleek-text-main truncate">Azamat T.</p>
              <p className="text-[10px] text-sleek-text-muted truncate">O'qituvchi</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Container */}
      <main className="flex-1 flex flex-col overflow-hidden relative">
        <header className="h-20 bg-white/80 backdrop-blur-md border-b border-sleek-border flex items-center justify-between px-10 shrink-0 z-40">
          <div>
            <h1 className="text-xl font-bold text-sleek-text-main capitalize">
              {activeTab === 'home' && "Imtihonlarni Tekshirish"}
              {activeTab === 'groups' && "Talabalar Guruhlari"}
              {activeTab === 'history' && "Tekshiruvlar Tarixi"}
              {activeTab === 'stats' && "O'zlashtirish Statistikasi"}
              {activeTab === 'settings' && "Tizim Sozlamalari"}
            </h1>
            <p className="text-xs text-sleek-text-muted italic">
              {activeTab === 'home' && "Varaq rasmiga qarab AI tahlilini amalga oshirish"}
              {activeTab === 'groups' && "Barcha biriktirilgan guruhlar va talabalar ro'yxati"}
              {activeTab === 'history' && "Oxirgi 30 kun ichidagi barcha tekshiruvlar"}
              {activeTab === 'stats' && "Umumiy va guruhlar kesimidagi tahlillar"}
              {activeTab === 'settings' && "Profil va ilova parametrlarini o'zgartirish"}
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-sleek-text-muted" size={16} />
              <input 
                type="text" 
                placeholder="Qidiruv..." 
                className="pl-10 pr-4 py-2 bg-slate-100 border-none rounded-full text-sm w-64 focus:ring-2 focus:ring-sleek-primary/20 transition-all outline-none"
              />
            </div>
            <button className="p-2 hover:bg-slate-100 rounded-full text-sleek-text-muted transition-colors">
              <Plus size={20} />
            </button>
          </div>
        </header>

        {/* Dynamic Content */}
        <div className="flex-1 overflow-y-auto p-10 bg-[#FBFBFE]">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, scale: 0.99, y: 5 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 1.01, y: -5 }}
              transition={{ duration: 0.2 }}
              className="h-full"
            >
              {activeTab === 'home' && <HomeView 
                image={image} loading={loading} result={result} error={error} 
                fileInputRef={fileInputRef} handleFileUpload={handleFileUpload} 
                processImage={processImage} reset={reset} setError={setError} 
              />}
              {activeTab === 'groups' && <GroupsView />}
              {activeTab === 'history' && <HistoryView history={history} setHistory={setHistory} />}
              {activeTab === 'stats' && <StatsView history={history} />}
              {activeTab === 'settings' && <SettingsView />}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      {error && (
        <motion.div 
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          className="fixed bottom-10 right-10 p-4 bg-white border border-red-100 text-red-600 rounded-2xl shadow-2xl flex items-center gap-4 z-[100] max-w-sm"
        >
           <div className="w-10 h-10 bg-red-50 rounded-xl flex items-center justify-center shrink-0">
             <AlertCircle size={24} />
           </div>
           <div className="flex-1">
             <p className="text-sm font-bold">Xatolik yuz berdi</p>
             <p className="text-xs opacity-70 leading-tight">{error}</p>
           </div>
           <button onClick={() => setError(null)} className="p-1 hover:bg-slate-50 rounded-lg">×</button>
        </motion.div>
      )}
    </div>
  );
}

// Sub-views
function HomeView({ image, loading, result, error, fileInputRef, handleFileUpload, processImage, reset }: any) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-8 h-full">
      <section className="bg-white border border-sleek-border rounded-[2rem] flex flex-col items-center justify-center p-12 relative overflow-hidden shadow-sm h-full min-h-[500px]">
        {!image ? (
          <div className="text-center space-y-6 max-w-sm">
            <div className="w-24 h-24 bg-blue-50 rounded-3xl flex items-center justify-center mx-auto text-sleek-primary animate-pulse">
              <Upload size={40} />
            </div>
            <div className="space-y-2">
              <h2 className="text-2xl font-black text-sleek-text-main">Varaqni yuklang</h2>
              <p className="text-sm text-sleek-text-muted leading-relaxed">
                Talabaning qo'lyozma yoki bosma imtihon varag'ini rasmga olib, bu yerga joylashtiring.
              </p>
            </div>
            <input 
              type="file" 
              ref={fileInputRef}
              onChange={handleFileUpload}
              accept="image/*"
              className="hidden"
            />
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="w-full bg-sleek-primary text-white py-4 rounded-2xl font-bold hover:shadow-xl hover:shadow-blue-500/20 active:scale-95 transition-all"
            >
              Faylni tanlash
            </button>
          </div>
        ) : (
          <div className="w-full h-full relative group">
            <img src={image} alt="Varaq" className="w-full h-full object-contain rounded-2xl" />
            <div className="absolute top-6 right-6 flex gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
              {!result && !loading && (
                <button 
                  onClick={processImage}
                  className="bg-sleek-primary text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 shadow-2xl hover:bg-blue-700 transition-all active:scale-95"
                >
                   Tahlil qilish <ChevronRight size={20} />
                </button>
              )}
              <button 
                onClick={reset}
                className="p-3 bg-white/90 backdrop-blur rounded-xl text-red-500 hover:bg-white transition-all shadow-xl border border-sleek-border hover:scale-110"
              >
                <Trash2 size={22} />
              </button>
            </div>
            {loading && (
              <div className="absolute inset-0 bg-white/80 backdrop-blur-sm flex flex-col items-center justify-center gap-6 rounded-2xl z-20">
                <div className="relative">
                  <Loader2 className="animate-spin text-sleek-primary" size={60} />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-2 h-2 bg-sleek-primary rounded-full animate-ping" />
                  </div>
                </div>
                <div className="text-center space-y-1">
                  <p className="text-xl font-black text-sleek-primary tracking-tight">AI tekshirmoqda...</p>
                  <p className="text-xs text-sleek-text-muted italic">Bu bir necha soniya vaqt olishi mumkin</p>
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      <section className="bg-white border border-sleek-border rounded-[2rem] flex flex-col p-8 shadow-sm">
        {result ? (
          <div className="space-y-8 flex flex-col h-full overflow-y-auto pr-2 custom-scrollbar">
            <div className="flex items-center justify-between">
              <span className="px-3 py-1 bg-blue-50 text-sleek-primary text-[10px] font-black uppercase tracking-widest rounded-full border border-blue-100">Grade Report</span>
              <span className="text-[10px] text-sleek-text-muted font-bold italic uppercase">{new Date().toLocaleDateString()}</span>
            </div>

            <div className="relative py-4 flex flex-col items-center">
              <div className="text-6xl font-black text-sleek-primary mb-1">{result.grade}<span className="text-xl text-gray-300">/100</span></div>
              <div className="text-[10px] font-black text-sleek-text-muted tracking-[0.2em] uppercase">MUVAFFAQIYAT KO'RSATKICHI</div>
            </div>

            <div className="space-y-6">
              <div className="space-y-3">
                <h3 className="text-xs font-black text-sleek-text-muted uppercase tracking-widest border-b border-slate-100 pb-2 flex items-center gap-2">
                  <FileText size={14} className="text-sleek-primary" /> Umumi tahlil
                </h3>
                <p className="text-sm text-sleek-text-main leading-relaxed bg-slate-50 p-4 rounded-2xl italic font-medium">
                  "{result.analysis}"
                </p>
              </div>

              <div className="space-y-3">
                <h3 className="text-xs font-black text-sleek-text-muted uppercase tracking-widest border-b border-slate-100 pb-2 flex items-center gap-2">
                  <AlertCircle size={14} className="text-red-500" /> Muammolar
                </h3>
                <div className="space-y-2">
                  {result.errors.map((err: string, i: number) => (
                    <div key={i} className="flex gap-3 text-sm text-sleek-text-main p-3 bg-red-50/30 border border-red-50 rounded-xl">
                      <span className="text-red-500 font-bold">#</span>
                      {err}
                    </div>
                  ))}
                  {result.errors.length === 0 && <p className="text-xs text-sleek-success font-bold italic">Xatolar aniqlanmadi.</p>}
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="text-xs font-black text-sleek-text-muted uppercase tracking-widest border-b border-slate-100 pb-2 flex items-center gap-2">
                  <CheckCircle2 size={14} className="text-sleek-success" /> Tavsiyalar
                </h3>
                <p className="text-xs text-sleek-text-muted leading-relaxed pl-4 border-l-2 border-sleek-success/20">
                  {result.recommendations}
                </p>
              </div>
            </div>

            <div className="mt-auto pt-8 flex gap-3">
              <button onClick={reset} className="flex-1 py-4 bg-slate-100 text-sleek-text-main font-bold rounded-2xl hover:bg-slate-200 transition-colors">Yangi varaq</button>
              <button className="flex-1 py-4 bg-sleek-success text-white font-bold rounded-2xl shadow-lg shadow-emerald-500/10 hover:bg-emerald-600 transition-all">Export PDF</button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center flex-1 text-center py-10 opacity-30">
            <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-6">
              <BarChart3 size={32} />
            </div>
            <p className="text-base font-bold text-sleek-text-main">Hisobot kutilmoqda</p>
            <p className="text-xs text-sleek-text-muted max-w-[200px] mx-auto mt-2">Varaqni yuklashni tugatgandan so'ng natija shu yerda ko'rinadi</p>
          </div>
        )}
      </section>
    </div>
  );
}

function GroupsView() {
  const groups = [
    { name: "CS-101 (Dasturlash)", students: 28, average: 74, color: "bg-blue-500" },
    { name: "MATH-202 (Analiz)", students: 22, average: 68, color: "bg-purple-500" },
    { name: "PHYS-301 (Mexanika)", students: 15, average: 82, color: "bg-emerald-500" },
    { name: "IT-105 (Web)", students: 30, average: 91, color: "bg-orange-500" }
  ];

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-black text-sleek-text-main tracking-tight">Mening Guruhlarim</h2>
          <p className="text-sm text-sleek-text-muted">Sizga biriktirilgan jami 4 ta guruh mavjud</p>
        </div>
        <button className="bg-sleek-primary text-white px-6 py-3 rounded-2xl font-bold flex items-center gap-2 shadow-lg shadow-blue-500/20 hover:scale-105 transition-transform">
          <Plus size={18} /> Yangi guruh
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {groups.map((g, i) => (
          <motion.div 
            key={i} 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white p-6 rounded-[2rem] border border-sleek-border shadow-sm hover:shadow-xl hover:translate-y-[-4px] transition-all cursor-pointer group"
          >
            <div className={`w-12 h-12 ${g.color} rounded-2xl mb-6 shadow-lg shadow-black/5 flex items-center justify-center text-white`}>
              <Users size={24} />
            </div>
            <h3 className="font-black text-sleek-text-main text-lg mb-1 group-hover:text-sleek-primary transition-colors">{g.name}</h3>
            <p className="text-xs text-sleek-text-muted font-bold mb-6 italic">{g.students} ta talaba</p>
            
            <div className="space-y-2">
              <div className="flex justify-between items-end">
                <span className="text-[10px] font-black text-sleek-text-muted tracking-widest uppercase text-left">O'RTACHA BAHO</span>
                <span className="text-sm font-black text-sleek-text-main">{g.average}%</span>
              </div>
              <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${g.average}%` }}
                  transition={{ duration: 1, delay: i * 0.2 }}
                  className={`h-full ${g.color}`} 
                />
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="bg-white rounded-[2rem] border border-sleek-border overflow-hidden shadow-sm">
        <div className="p-6 border-b border-sleek-border flex justify-between items-center bg-slate-50/50">
          <h3 className="font-black text-sleek-text-main text-sm uppercase tracking-widest">Yaqinda foallashgan talabalar</h3>
          <button className="text-xs font-bold text-sleek-primary hover:underline">Hammasini ko'rish</button>
        </div>
        <div className="divide-y divide-sleek-border">
          {[1,2,3,4,5].map(i => (
            <div key={i} className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors cursor-pointer group">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-slate-200 overflow-hidden border border-sleek-border">
                  <img src={`https://picsum.photos/seed/${i + 123}/100/100`} alt="Stud" referrerPolicy="no-referrer" />
                </div>
                <div>
                  <p className="text-sm font-bold text-sleek-text-main group-hover:text-sleek-primary transition-colors">Talaba ID #202{i}5{i}</p>
                  <p className="text-[10px] text-sleek-text-muted italic">CS-101 • Dasturlash asoslari</p>
                </div>
              </div>
              <div className="flex items-center gap-6">
                <div className="text-right">
                  <p className="text-sm font-black text-sleek-text-main">8{i}%</p>
                  <p className="text-[10px] text-sleek-success font-bold uppercase tracking-tighter">YAXSHI</p>
                </div>
                <button className="p-2 hover:bg-white rounded-lg border border-transparent hover:border-sleek-border transition-all">
                  <ArrowRight size={16} className="text-sleek-text-muted" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function HistoryView({ history, setHistory }: any) {
  const deleteHistory = (id: string) => {
    const updated = history.filter((h: any) => h.id !== id);
    setHistory(updated);
    localStorage.setItem('imtihon_history', JSON.stringify(updated));
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-black text-sleek-text-main tracking-tight">Tekshiruvlar Tarixi</h2>
          <p className="text-sm text-sleek-text-muted font-medium">Oxirgi barcha tahlillar ro'yxati</p>
        </div>
        <div className="flex gap-3">
          <button className="bg-white border border-sleek-border text-sleek-text-main px-6 py-3 rounded-2xl font-bold flex items-center gap-2 hover:bg-slate-50 transition-all">
            <Calendar size={18} /> Filtr
          </button>
          <button onClick={() => { localStorage.clear(); setHistory([]); }} className="bg-red-50 text-red-500 px-6 py-3 rounded-2xl font-bold flex items-center gap-2 hover:bg-red-100 transition-all">
            <Trash2 size={18} /> Tozalash
          </button>
        </div>
      </div>

      <div className="bg-white rounded-[2rem] border border-sleek-border shadow-sm overflow-hidden min-h-[500px]">
        {history.length > 0 ? (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 text-[10px] font-black text-sleek-text-muted uppercase tracking-widest border-b border-sleek-border">
                <th className="px-8 py-5">Talaba</th>
                <th className="px-8 py-5">Fan</th>
                <th className="px-8 py-5">Baho</th>
                <th className="px-8 py-5">Sana</th>
                <th className="px-8 py-5">Harakatlar</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sleek-border text-sm">
              {history.map((h: any) => (
                <tr key={h.id} className="hover:bg-slate-50/50 transition-colors group">
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-4">
                      <div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center text-sleek-primary font-black text-xs">
                        {h.studentName?.charAt(0)}
                      </div>
                      <div>
                        <p className="font-bold text-sleek-text-main group-hover:text-sleek-primary transition-colors">{h.studentName}</p>
                        <p className="text-[10px] text-sleek-text-muted">ID: {h.id}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <p className="font-medium text-sleek-text-main">{h.subject}</p>
                    <p className="text-[10px] text-sleek-text-muted italic">Yakuniy nazorat</p>
                  </td>
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${h.grade > 70 ? 'bg-sleek-success' : 'bg-sleek-accent'}`} />
                      <span className="font-black text-sleek-text-main">{h.grade}%</span>
                    </div>
                  </td>
                  <td className="px-8 py-5 text-sleek-text-muted font-medium">
                    <div className="flex items-center gap-2">
                      <Clock size={14} className="opacity-50" />
                      {new Date(h.timestamp).toLocaleDateString()}
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <div className="flex gap-2">
                       <button className="p-2 hover:bg-white rounded-lg border border-transparent hover:border-sleek-border text-sleek-text-muted hover:text-sleek-primary transition-all">
                         <FileText size={16} />
                       </button>
                       <button onClick={() => deleteHistory(h.id)} className="p-2 hover:bg-white rounded-lg border border-transparent hover:border-sleek-border text-sleek-text-muted hover:text-red-500 transition-all">
                         <Trash2 size={16} />
                       </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="flex flex-col items-center justify-center h-[500px] text-center opacity-30">
             <HistoryIcon size={64} className="mb-6" />
             <p className="text-lg font-bold">Tarix bo'sh</p>
             <p className="text-sm max-w-xs mx-auto">Hali hech qanday imtihon tekshirilmagan.</p>
          </div>
        )}
      </div>
    </div>
  );
}

function StatsView({ history }: any) {
  const chartData = useMemo(() => {
    return history.slice().reverse().map((h: any) => ({
      name: new Date(h.timestamp).toLocaleDateString(),
      grade: h.grade
    }));
  }, [history]);

  const distribution = useMemo(() => {
    const counts = [0, 0, 0, 0]; // <50, 50-70, 70-90, 90-100
    history.forEach((h: any) => {
      if (h.grade < 50) counts[0]++;
      else if (h.grade < 70) counts[1]++;
      else if (h.grade < 90) counts[2]++;
      else counts[3]++;
    });
    return [
      { range: '< 50', count: counts[0] },
      { range: '50 - 70', count: counts[1] },
      { range: '70 - 90', count: counts[2] },
      { range: '90 - 100', count: counts[3] },
    ];
  }, [history]);

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-black text-sleek-text-main tracking-tight">Statistik Tahlil</h2>
        <p className="text-sm text-sleek-text-muted font-medium">Barcha tekshiruvlar asosidagi dinamika</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-8 rounded-[2rem] border border-sleek-border shadow-sm space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-xs font-black text-sleek-text-muted uppercase tracking-widest">O'zlashtirish Dinamikasi</h3>
            <div className="flex items-center gap-2 text-[10px] font-bold text-sleek-success px-2 py-1 bg-emerald-50 rounded-lg">
              ↑ 12% o'sish
            </div>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorGrade" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#64748b' }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#64748b' }} dx={-10} domain={[0, 100]} />
                <Tooltip 
                  contentStyle={{ borderRadius: '16px', border: '1px solid #e2e8f0', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.05)', fontSize: '12px' }}
                />
                <Area type="monotone" dataKey="grade" stroke="#2563eb" fillOpacity={1} fill="url(#colorGrade)" strokeWidth={3} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-8 rounded-[2rem] border border-sleek-border shadow-sm space-y-6">
          <h3 className="text-xs font-black text-sleek-text-muted uppercase tracking-widest">Baholar Taqsimoti</h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={distribution}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="range" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#64748b' }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#64748b' }} dx={-10} />
                <Tooltip 
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{ borderRadius: '16px', border: '1px solid #e2e8f0', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.05)', fontSize: '12px' }}
                />
                <Bar dataKey="count" fill="#2563eb" radius={[8, 8, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard label="Jami Tekshiruvlar" value={history.length} trend="+5 bugun" color="blue" />
        <StatCard label="O'rtacha Baho" value={history.length ? Math.floor(history.reduce((a:any, b:any) => a + b.grade, 0) / history.length) + "%" : "0%"} trend="Stabil" color="emerald" />
        <StatCard label="Faol Guruhlar" value="4" trend="Hammasi faol" color="orange" />
      </div>
    </div>
  );
}

function StatCard({ label, value, trend, color }: any) {
  const colors:any = {
    blue: "bg-blue-50 text-blue-600",
    emerald: "bg-emerald-50 text-emerald-600",
    orange: "bg-orange-50 text-orange-600"
  };
  return (
    <div className="bg-white p-6 rounded-[2rem] border border-sleek-border shadow-sm flex items-center justify-between">
      <div>
        <p className="text-[10px] font-black text-sleek-text-muted uppercase tracking-widest mb-1">{label}</p>
        <p className="text-2xl font-black text-sleek-text-main tracking-tight">{value}</p>
      </div>
      <div className={`px-3 py-1 rounded-full text-[10px] font-bold ${colors[color]}`}>
        {trend}
      </div>
    </div>
  );
}

function SettingsView() {
  return (
    <div className="max-w-3xl space-y-8">
      <div>
        <h2 className="text-3xl font-black text-sleek-text-main tracking-tight">Sozlamalar</h2>
        <p className="text-sm text-sleek-text-muted font-medium">Barcha profillar va ilova sozlamalari</p>
      </div>

      <div className="space-y-6">
        <section className="bg-white rounded-[2rem] border border-sleek-border p-8 shadow-sm space-y-6">
          <h3 className="text-base font-bold text-sleek-text-main border-b border-slate-50 pb-4">Profil Sozlamalari</h3>
          <div className="flex items-center gap-6">
            <div className="relative group">
              <div className="w-24 h-24 rounded-3xl bg-slate-200 overflow-hidden border-2 border-sleek-border">
                <img src="https://picsum.photos/seed/prof/200/200" alt="Avatar" referrerPolicy="no-referrer" />
              </div>
              <button className="absolute -bottom-2 -right-2 p-2 bg-sleek-primary text-white rounded-xl shadow-lg hover:scale-110 transition-transform">
                <ImageIcon size={16} />
              </button>
            </div>
            <div className="flex-1 grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-black text-sleek-text-muted uppercase tracking-widest pl-1">Ism Sharif</label>
                <input type="text" defaultValue="Azamat T." className="w-full px-4 py-2.5 bg-slate-50 border border-sleek-border rounded-xl text-sm outline-none focus:ring-2 focus:ring-sleek-primary/10 transition-all font-semibold" />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-sleek-text-muted uppercase tracking-widest pl-1">Mutaxassislik</label>
                <input type="text" defaultValue="O'qituvchi" className="w-full px-4 py-2.5 bg-slate-50 border border-sleek-border rounded-xl text-sm outline-none focus:ring-2 focus:ring-sleek-primary/10 transition-all font-semibold" />
              </div>
            </div>
          </div>
        </section>

        <section className="bg-white rounded-[2rem] border border-sleek-border p-8 shadow-sm space-y-6">
          <h3 className="text-base font-bold text-sleek-text-main border-b border-slate-50 pb-4">Ilova Parametrlari</h3>
          <div className="space-y-4">
            <ToggleOption label="Avtomatik OCR tahlili" desc="Rasmni yuklangandan darhol matnni aniqlashni boshlash" active />
            <ToggleOption label="Bildirishnomalar" desc="Tekshiruv yakunlanganda ovozli bildirishnoma yuborish" />
            <ToggleOption label="Kechki rejim (Dark Mode)" desc="Interfeys ranglarini qoraga moslashtirish" />
          </div>
        </section>

        <div className="flex justify-end gap-3 pt-4">
          <button className="px-8 py-3 bg-slate-100 text-sleek-text-main font-bold rounded-2xl hover:bg-slate-200 transition-colors">Bekor qilish</button>
          <button className="px-8 py-3 bg-sleek-primary text-white font-bold rounded-2xl shadow-lg shadow-blue-500/20 hover:bg-blue-700 transition-all">Saqlash</button>
        </div>
      </div>
    </div>
  );
}

function ToggleOption({ label, desc, active = false }: any) {
  const [enabled, setEnabled] = useState(active);
  return (
    <div className="flex items-center justify-between p-4 bg-slate-50/50 border border-sleek-border rounded-2xl">
      <div>
        <p className="text-sm font-bold text-sleek-text-main">{label}</p>
        <p className="text-xs text-sleek-text-muted italic">{desc}</p>
      </div>
      <button 
        onClick={() => setEnabled(!enabled)}
        className={`w-12 h-6 rounded-full relative transition-all duration-300 ${enabled ? 'bg-sleek-primary' : 'bg-slate-300'}`}
      >
        <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all duration-300 ${enabled ? 'left-7' : 'left-1'}`} />
      </button>
    </div>
  );
}

function NavItem({ children, icon, active = false, onClick }: { children: React.ReactNode, icon: React.ReactNode, active?: boolean, onClick: () => void }) {
  return (
    <div 
      onClick={onClick}
      className={`
        flex items-center gap-3 px-5 py-3.5 rounded-2xl cursor-pointer transition-all duration-200 text-sm font-bold
        ${active 
          ? "bg-sleek-primary text-white shadow-lg shadow-blue-500/20 translate-x-1" 
          : "text-sleek-text-muted hover:bg-slate-50 hover:text-sleek-text-main border border-transparent hover:border-sleek-border"}
      `}
    >
      {icon}
      {children}
    </div>
  );
}

function AnalysisStep({ children, status }: { children: React.ReactNode, status: 'success' | 'accent' }) {
  return (
    <div className="flex items-center gap-4 py-4 text-sm font-bold text-sleek-text-main">
      <div className={`
        w-6 h-6 rounded-full flex items-center justify-center text-[10px] text-white shrink-0 shadow-md
        ${status === 'success' ? "bg-sleek-success shadow-emerald-500/20" : "bg-sleek-accent shadow-amber-500/20"}
      `}>
        {status === 'success' ? "✓" : "!"}
      </div>
      <span className="opacity-80">{children}</span>
    </div>
  );
}
