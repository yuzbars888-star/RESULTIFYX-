
import React, { useState, useEffect, useMemo, createContext, useContext } from 'react';
// @ts-ignore
import * as ReactRouterDOM from 'react-router-dom';
import { 
  Plus, Trash2, Download, Eye, Edit3, ArrowUp, Globe, Home as HomeIcon, 
  List, Layout, BookOpen, User, Search, CheckCircle, AlertCircle, X, 
  Menu, Sun, Moon, Calendar, UserPlus, FileSpreadsheet, FileText, ChevronRight,
  Filter, ArrowUpDown, Camera, Upload, Image as ImageIcon, Award, ChevronLeft,
  Settings, Heart, Save, UserCheck, MoreHorizontal, GraduationCap, RefreshCw, Star
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Student, Subject, Language, SortField, SortOrder, GlobalSubject } from './types';
import { GRADING_SYSTEM, TRANSLATIONS } from './constants';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

const { HashRouter, Routes, Route, Link, useLocation, useNavigate, useParams } = ReactRouterDOM as any;
const Router = HashRouter;

const AD_URL = "https://www.effectivegatecpm.com/f11qam8y?key=277f08866b45b3586493219d745b4528";

// --- Context ---
const AppContext = createContext<{
  globalSearch: string;
  setGlobalSearch: (s: string) => void;
  schoolLogo: string;
  setSchoolLogo: (s: string) => void;
  schoolName: string;
  setSchoolName: (s: string) => void;
  handleAdClick: () => void;
  globalSubjects: GlobalSubject[];
  setGlobalSubjects: (s: GlobalSubject[]) => void;
} | undefined>(undefined);

// --- Logic Helpers ---

const calculateResult = (subjects: Subject[]) => {
  const totalMax = subjects.reduce((sum, s) => sum + (Number(s.totalMarks) || 0), 0);
  const totalObtained = subjects.reduce((sum, s) => sum + (Number(s.obtainedMarks) || 0), 0);
  const percentage = totalMax > 0 ? (totalObtained / totalMax) * 100 : 0;
  const gradeInfo = GRADING_SYSTEM.find(g => percentage >= g.min) || GRADING_SYSTEM[GRADING_SYSTEM.length - 1];
  return { totalObtained, totalMax, percentage, grade: gradeInfo.grade, remarksEn: gradeInfo.remarksEn, remarksUr: gradeInfo.remarksUr };
};

const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = error => reject(error);
  });
};

// --- Custom Components ---

const AstralBackground = () => (
  <div className="fixed inset-0 -z-20 overflow-hidden bg-slate-950">
    <motion.div 
      animate={{ scale: [1, 1.3, 1], x: [0, 150, 0], y: [0, 80, 0], rotate: [0, 180, 360] }}
      transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
      className="absolute top-[-30%] left-[-20%] w-[110%] h-[110%] bg-blue-600/10 blur-[180px] rounded-full mix-blend-screen" 
    />
    <motion.div 
      animate={{ scale: [1.3, 1, 1.3], x: [0, -120, 0], y: [0, -50, 0], rotate: [360, 180, 0] }}
      transition={{ duration: 35, repeat: Infinity, ease: "linear" }}
      className="absolute bottom-[-30%] right-[-10%] w-[90%] h-[90%] bg-indigo-600/10 blur-[150px] rounded-full mix-blend-overlay" 
    />
    <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(15,23,42,0.3),rgba(2,6,23,1))]" />
  </div>
);

const SmartlinkAd = () => (
  <div className="fixed bottom-6 right-6 z-[200]">
    <a href={AD_URL} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 bg-white/5 backdrop-blur-xl border border-white/10 px-6 py-3 rounded-full hover:bg-white/10 transition-all group shadow-2xl">
      <span className="text-[11px] font-black uppercase tracking-[0.3em] text-slate-400 group-hover:text-blue-400">Sponsored</span>
      <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
    </a>
  </div>
);

// --- App Container ---

export default function App() {
  const [students, setStudents] = useState<Student[]>([]);
  const [globalSubjects, setGlobalSubjects] = useState<GlobalSubject[]>([]);
  const [lang, setLang] = useState<Language>(Language.EN);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [schoolLogo, setSchoolLogo] = useState('');
  const [schoolName, setSchoolName] = useState('');
  
  const t = TRANSLATIONS[lang];
  const isRTL = lang === Language.UR;

  useEffect(() => {
    const saved = localStorage.getItem('resultifyx_v12_data');
    const savedLogo = localStorage.getItem('resultifyx_v12_logo');
    const savedName = localStorage.getItem('resultifyx_v12_name');
    const savedSubjects = localStorage.getItem('resultifyx_v12_subs');
    if (saved) setStudents(JSON.parse(saved));
    if (savedLogo) setSchoolLogo(savedLogo);
    if (savedName) setSchoolName(savedName);
    if (savedSubjects) setGlobalSubjects(JSON.parse(savedSubjects));

    const handleScroll = () => setShowScrollTop(window.scrollY > 400);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const saveToLocal = (data: Student[]) => {
    localStorage.setItem('resultifyx_v12_data', JSON.stringify(data));
    setStudents(data);
  };

  const saveLogo = (logo: string) => {
    localStorage.setItem('resultifyx_v12_logo', logo);
    setSchoolLogo(logo);
  };

  const saveName = (name: string) => {
    localStorage.setItem('resultifyx_v12_name', name);
    setSchoolName(name);
  };

  const saveGlobalSubjects = (subs: GlobalSubject[]) => {
    localStorage.setItem('resultifyx_v12_subs', JSON.stringify(subs));
    setGlobalSubjects(subs);
  };

  const handleAdClick = () => {
    window.open(AD_URL, '_blank');
  };

  const studentsWithPosition = useMemo(() => {
    const sorted = [...students].sort((a, b) => b.percentage - a.percentage);
    return students.map(s => {
      const position = sorted.findIndex(p => p.percentage === s.percentage) + 1;
      return { ...s, position };
    });
  }, [students]);

  return (
    <AppContext.Provider value={{ 
      globalSearch, setGlobalSearch, schoolLogo, setSchoolLogo: saveLogo,
      schoolName, setSchoolName: saveName, handleAdClick,
      globalSubjects, setGlobalSubjects: saveGlobalSubjects
    }}>
      <Router>
        <div className={`min-h-screen flex flex-col transition-all duration-700 ${isRTL ? 'font-urdu' : 'font-sans'} ${theme === 'dark' ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'}`} dir={isRTL ? 'rtl' : 'ltr'}>
          <AstralBackground />
          
          <header className={`fixed top-0 w-full z-[100] border-b transition-all duration-500 ${theme === 'dark' ? 'bg-slate-950/80 border-slate-800' : 'bg-white/90 border-slate-200'} backdrop-blur-2xl shadow-2xl h-24`}>
            <div className="max-w-7xl mx-auto px-6 h-full flex items-center justify-between gap-6">
              <div className="flex items-center gap-4">
                <BackButton t={t} />
                <Link to="/" className="flex items-center gap-4 group">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-blue-500/20 group-hover:scale-105 transition-transform">
                    <GraduationCap size={32} />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-3xl font-black bg-gradient-to-br from-white via-blue-100 to-blue-500 bg-clip-text text-transparent tracking-tighter">{t.title}</span>
                    <span className="text-[10px] uppercase tracking-[0.4em] text-slate-500 font-black">{t.subtitle}</span>
                  </div>
                </Link>
              </div>

              <div className="hidden lg:flex flex-grow max-w-md relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                <input 
                  value={globalSearch}
                  onChange={e => setGlobalSearch(e.target.value)}
                  className="w-full bg-slate-900/40 border border-slate-800 rounded-2xl pl-12 pr-6 py-2.5 focus:ring-2 focus:ring-blue-500/20 outline-none font-bold text-xs transition-all"
                  placeholder={t.searchPlaceholder}
                />
              </div>

              <div className="flex items-center gap-4">
                <button onClick={() => setTheme(prev => prev === 'dark' ? 'light' : 'dark')} className="p-3 rounded-2xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-400">
                  {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
                </button>
                <button onClick={() => setLang(prev => prev === Language.EN ? Language.UR : Language.EN)} className="px-6 py-3 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-black text-[11px] uppercase tracking-widest transition-all shadow-lg shadow-blue-500/20">
                  {t.langSwitch}
                </button>
                <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="p-3 rounded-2xl bg-slate-900 hover:bg-slate-800">
                  <Menu size={22} />
                </button>
              </div>
            </div>
          </header>

          <AnimatePresence>
            {isMenuOpen && (
              <>
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsMenuOpen(false)} className="fixed inset-0 bg-black/80 z-[110] backdrop-blur-md" />
                <motion.div initial={{ x: isRTL ? -300 : 300 }} animate={{ x: 0 }} exit={{ x: isRTL ? -300 : 300 }} className={`fixed top-0 ${isRTL ? 'left-0' : 'right-0'} h-full w-80 bg-slate-950 z-[120] p-10 shadow-2xl border-l border-slate-800`}>
                  <div className="flex justify-between items-center mb-10">
                     <span className="font-black text-2xl uppercase tracking-widest text-blue-400">{t.menu}</span>
                     <button onClick={() => setIsMenuOpen(false)}><X size={28} /></button>
                  </div>
                  <nav className="flex flex-col gap-8 font-black uppercase tracking-[0.2em] text-lg text-slate-400">
                    <Link to="/" onClick={() => setIsMenuOpen(false)} className="hover:text-white flex items-center gap-4"><HomeIcon size={24}/> {t.home}</Link>
                    <Link to="/add" onClick={() => setIsMenuOpen(false)} className="hover:text-white flex items-center gap-4"><UserPlus size={24}/> {t.addStudent}</Link>
                    <Link to="/results" onClick={() => setIsMenuOpen(false)} className="hover:text-white flex items-center gap-4"><List size={24}/> {t.fullResult}</Link>
                    <Link to="/downloads" onClick={() => setIsMenuOpen(false)} className="hover:text-white flex items-center gap-4"><Download size={24}/> {t.download}</Link>
                  </nav>
                </motion.div>
              </>
            )}
          </AnimatePresence>

          <main className="flex-grow pt-36 pb-20 px-6 max-w-7xl mx-auto w-full relative z-10">
            <AnimatePresence mode="wait">
              <Routes>
                <Route path="/" element={<Home students={studentsWithPosition} t={t} />} />
                <Route path="/add" element={<AddEditRowMode students={students} setStudents={saveToLocal} t={t} isRTL={isRTL} />} />
                <Route path="/results" element={<ResultsTable students={studentsWithPosition} setStudents={saveToLocal} t={t} isRTL={isRTL} />} />
                <Route path="/view/:id" element={<PersonalResultWrapper students={studentsWithPosition} t={t} isRTL={isRTL} />} />
                <Route path="/downloads" element={<DownloadCenter students={studentsWithPosition} t={t} isRTL={isRTL} />} />
              </Routes>
            </AnimatePresence>
          </main>

          <footer className="bg-slate-950/90 border-t border-slate-800 py-16 px-8 relative overflow-hidden backdrop-blur-xl">
            <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12">
              <div className="space-y-6">
                <h3 className="text-3xl font-black text-blue-500">{t.title}</h3>
                <p className="text-slate-500 text-xs font-medium leading-relaxed">{t.footerDesc}</p>
              </div>
              <div className="space-y-6">
                <h4 className="font-black text-sm uppercase tracking-widest text-slate-100">{t.quickActions}</h4>
                <nav className="flex flex-col gap-4 text-xs font-black uppercase tracking-widest text-slate-500">
                  <Link to="/" className="hover:text-blue-400 transition-all">{t.home}</Link>
                  <Link to="/add" className="hover:text-blue-400 transition-all">{t.addStudent}</Link>
                  <Link to="/results" className="hover:text-blue-400 transition-all">{t.fullResult}</Link>
                  <Link to="/downloads" className="hover:text-blue-400 transition-all">{t.download}</Link>
                </nav>
              </div>
              <div className="space-y-6 md:col-span-2">
                <h4 className="font-black text-sm uppercase tracking-widest text-slate-100">Excellence Statement</h4>
                <p className="text-slate-500 text-xs font-bold italic leading-relaxed">"Precision meets elegance. ResultifyX is the smart solution for modern educational standards."</p>
                <div className="pt-4 flex flex-col gap-2">
                  <p className="text-slate-600 font-black uppercase tracking-widest text-[9px] flex items-center gap-2">Designed with <Heart size={14} className="text-red-500 fill-red-500 animate-pulse" /> for Teachers</p>
                  <p className="text-slate-600 font-black uppercase tracking-widest text-[9px]">{t.copyright}</p>
                </div>
              </div>
            </div>
          </footer>
          <SmartlinkAd />
        </div>
      </Router>
    </AppContext.Provider>
  );
}

const PersonalResultWrapper = (props: any) => {
  const params = useParams();
  return <PersonalResult {...props} params={params} />;
};

const BackButton = ({ t }: { t: any }) => {
  const location = useLocation();
  const navigate = useNavigate();
  if (location.pathname === '/') return null;
  return (
    <button onClick={() => navigate(-1)} className="p-3 mr-2 rounded-2xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white transition-all group">
      <ChevronLeft size={24} />
    </button>
  );
};

const Home = ({ students, t }: { students: Student[], t: any }) => {
  const avg = students.length > 0 ? (students.reduce((sum, s) => sum + s.percentage, 0) / students.length).toFixed(1) : '0';
  const topPerformer = [...students].sort((a, b) => b.percentage - a.percentage)[0];

  return (
    <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} className="space-y-24">
      <div className="text-center max-w-5xl mx-auto space-y-12">
        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="inline-block px-10 py-2 rounded-full bg-blue-600/10 border border-blue-600/20 text-blue-400 text-xs font-black uppercase tracking-[0.5em]">Academic Intelligence Suite</motion.div>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
          <h1 className="text-8xl md:text-[10rem] font-black tracking-tighter leading-[0.8] bg-gradient-to-br from-white via-blue-200 to-indigo-600 bg-clip-text text-transparent drop-shadow-2xl">ResultifyX</h1>
          <p className="text-slate-300 text-2xl font-medium leading-relaxed max-w-4xl mx-auto italic opacity-90">
            Modernize your academic grading with precision automation.
          </p>
        </motion.div>
        <div className="flex flex-wrap justify-center gap-10 pt-10">
          <Link to="/add" className="px-14 py-7 bg-blue-600 hover:bg-blue-500 text-white rounded-[2rem] font-black text-2xl shadow-2xl transition-all hover:scale-110 active:scale-95 flex items-center gap-4">
             <UserPlus size={32} /> {t.addStudent}
          </Link>
          <Link to="/results" className="px-14 py-7 bg-slate-900 hover:bg-slate-800 text-white border border-slate-800 rounded-[2rem] font-black text-2xl shadow-2xl transition-all hover:scale-110 active:scale-95 flex items-center gap-4">
             <List size={32} /> {t.fullResult}
          </Link>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
        {[
          { label: t.totalStudents, value: students.length, icon: User, color: 'blue' },
          { label: 'Avg Success', value: `${avg}%`, icon: Layout, color: 'indigo' },
          { label: 'Top Candidate', value: topPerformer?.name || '---', icon: BookOpen, color: 'purple' }
        ].map((stat, idx) => (
          <motion.div key={idx} whileHover={{ y: -15, scale: 1.05 }} className="p-16 bg-slate-900/40 backdrop-blur-3xl border border-slate-800 rounded-[4rem] shadow-2xl flex flex-col items-center text-center group transition-all">
             <div className={`p-10 bg-${stat.color}-500/5 rounded-[2.5rem] text-${stat.color}-400 mb-10 group-hover:scale-125 transition-all shadow-inner`}><stat.icon size={56} /></div>
             <p className="text-slate-500 uppercase font-black tracking-[0.4em] text-[10px] mb-4">{stat.label}</p>
             <h4 className="text-7xl font-black text-white tracking-tighter">{stat.value}</h4>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
};

const AddEditRowMode = ({ students, setStudents, t, isRTL }: { students: Student[], setStudents: any, t: any, isRTL: boolean }) => {
  const { schoolLogo, setSchoolLogo, schoolName, setSchoolName, globalSubjects, setGlobalSubjects } = useContext(AppContext)!;
  const [activeProfileIdx, setActiveProfileIdx] = useState<number | null>(null);

  const [localSubjects, setLocalSubjects] = useState<GlobalSubject[]>(globalSubjects.length ? globalSubjects : [
    { id: '1', name: 'English', totalMarks: 100 },
    { id: '2', name: 'Mathematics', totalMarks: 100 },
    { id: '3', name: 'Urdu', totalMarks: 100 }
  ]);

  const addGlobalSubject = () => {
    setLocalSubjects([...localSubjects, { id: Date.now().toString(), name: 'New Subject', totalMarks: 100 }]);
  };

  const removeGlobalSubject = (id: string) => {
    setLocalSubjects(localSubjects.filter(s => s.id !== id));
  };

  const updateGlobalSubject = (id: string, field: keyof GlobalSubject, val: any) => {
    setLocalSubjects(localSubjects.map(s => s.id === id ? { ...s, [field]: val } : s));
  };

  const syncSubjects = () => {
    setGlobalSubjects(localSubjects);
    const updatedStudents = students.map(s => {
      const studentSubs = [...s.subjects];
      localSubjects.forEach(gs => {
        if (!studentSubs.find(sub => sub.name === gs.name)) {
          studentSubs.push({ id: gs.id, name: gs.name, totalMarks: gs.totalMarks, obtainedMarks: undefined as any });
        }
      });
      const result = calculateResult(studentSubs.map(sub => ({ ...sub, obtainedMarks: sub.obtainedMarks || 0 })));
      return { ...s, subjects: studentSubs, ...result };
    });
    setStudents(updatedStudents);
    alert("Subject blueprint synchronized.");
  };

  const addNewStudentRow = () => {
    const defaultSubs = localSubjects.map(gs => ({ id: gs.id, name: gs.name, totalMarks: gs.totalMarks, obtainedMarks: undefined as any }));
    const emptyStudent: Student = {
      id: '', name: '', subjects: defaultSubs, totalObtained: 0, totalMax: localSubjects.reduce((a, b) => a + b.totalMarks, 0),
      percentage: 0, grade: 'F', remarksEn: '', remarksUr: '', schoolName: schoolName
    };
    setStudents([...students, emptyStudent]);
  };

  const updateStudentCell = (idx: number, field: string, val: any, subId?: string) => {
    const updated = [...students];
    const student = { ...updated[idx] };
    if (subId) {
      student.subjects = student.subjects.map(s => s.id === subId ? { ...s, obtainedMarks: val === '' ? undefined : Number(val) } : s);
      const res = calculateResult(student.subjects.map(s => ({ ...s, obtainedMarks: s.obtainedMarks || 0 })));
      Object.assign(student, res);
    } else {
      (student as any)[field] = val;
    }
    updated[idx] = student;
    setStudents(updated);
  };

  const removeStudentRow = (idx: number) => {
    if (confirm("Delete this student entry?")) setStudents(students.filter((_, i) => i !== idx));
  };

  const resetAll = () => {
    if (confirm(t.confirmReset)) setStudents([]);
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-12">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="p-10 bg-slate-900/60 border border-slate-800 rounded-[3rem] space-y-6 shadow-2xl backdrop-blur-3xl">
          <div className="flex items-center gap-4 text-blue-400">
             <Settings size={28} />
             <h3 className="text-xl font-black uppercase tracking-tighter">Branding Hub</h3>
          </div>
          <div className="flex flex-col gap-6">
            <label className="w-full h-32 bg-slate-950 border-2 border-dashed border-slate-800 rounded-3xl flex items-center justify-center cursor-pointer overflow-hidden hover:border-blue-500 transition-all">
               {schoolLogo ? <img src={schoolLogo} className="w-full h-full object-contain p-4" /> : (
                 <div className="flex flex-col items-center gap-2 text-slate-700">
                   <Upload size={32} />
                   <span className="text-[10px] font-black uppercase tracking-widest">Institution Logo</span>
                 </div>
               )}
               <input type="file" accept="image/*" className="hidden" onChange={async e => { if (e.target.files?.[0]) setSchoolLogo(await fileToBase64(e.target.files[0])); }} />
            </label>
            <input value={schoolName} onChange={e => setSchoolName(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-4 font-bold text-sm focus:border-blue-500 outline-none" placeholder="Enter School Name" />
          </div>
        </div>
        <div className="lg:col-span-2 p-10 bg-slate-900/60 border border-slate-800 rounded-[3rem] space-y-8 shadow-2xl backdrop-blur-3xl">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-4 text-indigo-400">
               <FileSpreadsheet size={28} />
               <h3 className="text-xl font-black uppercase tracking-tighter">Subject Architecture</h3>
            </div>
            <div className="flex gap-4">
              <button onClick={addGlobalSubject} className="p-3 bg-slate-800 hover:bg-slate-700 rounded-2xl transition-all"><Plus size={20} /></button>
              <button onClick={syncSubjects} className="px-8 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl text-xs font-black uppercase tracking-widest">Apply Blueprint</button>
            </div>
          </div>
          <div className="flex flex-wrap gap-4 overflow-x-auto pb-4 custom-scrollbar">
            {localSubjects.map(s => (
              <div key={s.id} className="flex items-center bg-slate-950 p-2.5 pl-5 rounded-2xl border border-slate-800 gap-4 min-w-max group hover:border-indigo-500/30 transition-all">
                <input value={s.name} onChange={e => updateGlobalSubject(s.id, 'name', e.target.value)} className="bg-transparent border-none outline-none font-bold text-sm w-28 uppercase" />
                <div className="flex items-center gap-2 border-l border-slate-800 pl-4">
                  <span className="text-[8px] text-slate-600 font-black uppercase">Limit</span>
                  <input type="number" value={s.totalMarks} onChange={e => updateGlobalSubject(s.id, 'totalMarks', Number(e.target.value))} className="bg-transparent border-none outline-none font-black text-sm w-12 text-blue-400" />
                </div>
                <button onClick={() => removeGlobalSubject(s.id)} className="p-2 text-red-500 opacity-0 group-hover:opacity-100"><Trash2 size={16}/></button>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-slate-900/40 border border-slate-800 rounded-[4rem] shadow-2xl overflow-hidden backdrop-blur-3xl">
        <div className="flex justify-between items-center p-10 border-b border-slate-800/50">
           <h2 className="text-4xl font-black uppercase tracking-tighter flex items-center gap-6"><Layout className="text-blue-500" size={40} /> Live Data Grid</h2>
           <button onClick={resetAll} className="px-8 py-4 bg-red-600/10 hover:bg-red-600 text-red-500 hover:text-white rounded-[2rem] border border-red-500/30 font-black text-xs uppercase transition-all">
             <RefreshCw size={20} /> {t.resetAll}
           </button>
        </div>
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-[13px] min-w-[1600px] border-collapse" dir={isRTL ? 'rtl' : 'ltr'}>
            <thead className="bg-slate-950/50 border-b border-slate-800 text-slate-500">
              <tr>
                <th className="p-6 uppercase font-black w-24">Roll ID</th>
                <th className="p-6 uppercase font-black w-24">Photo</th>
                <th className="p-6 uppercase font-black text-left">Identity Name</th>
                {localSubjects.map(s => (
                  <th key={s.id} className="p-6 uppercase font-black min-w-[120px] border-l border-slate-800/20">{s.name}</th>
                ))}
                <th className="p-6 uppercase font-black w-32 border-l border-slate-800/20">Aggregate</th>
                <th className="p-6 uppercase font-black w-24">% Score</th>
                <th className="p-6 uppercase font-black w-24">Grade</th>
                <th className="p-6 uppercase font-black w-48">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {students.map((s, idx) => (
                <tr key={idx} className="hover:bg-blue-600/[0.03] transition-all group">
                  <td className="p-4 text-center">
                    <input value={s.id} onChange={e => updateStudentCell(idx, 'id', e.target.value)} className="bg-slate-950 border border-slate-800 rounded-xl p-3 w-full text-center font-black focus:border-blue-500 outline-none" placeholder="Roll #" />
                  </td>
                  <td className="p-4 text-center">
                    <label className="w-14 h-14 mx-auto bg-slate-950 border border-slate-800 rounded-2xl flex items-center justify-center cursor-pointer overflow-hidden transition-all">
                       {s.photo ? <img src={s.photo} className="w-full h-full object-cover" /> : <ImageIcon size={18} className="text-slate-800" />}
                       <input type="file" accept="image/*" className="hidden" onChange={async e => { if (e.target.files?.[0]) updateStudentCell(idx, 'photo', await fileToBase64(e.target.files[0])); }} />
                    </label>
                  </td>
                  <td className="p-4">
                    <input value={s.name} onChange={e => updateStudentCell(idx, 'name', e.target.value)} className="bg-slate-950 border border-slate-800 rounded-xl p-3 w-full font-black uppercase focus:border-blue-500 outline-none" placeholder="Candidate Full Name" />
                  </td>
                  {localSubjects.map(gs => {
                    const studentSub = s.subjects.find(sub => sub.name === gs.name);
                    return (
                      <td key={gs.id} className="p-4 text-center border-l border-slate-800/10">
                        <input 
                          type="number" 
                          value={studentSub?.obtainedMarks === undefined ? '' : studentSub.obtainedMarks} 
                          onChange={e => updateStudentCell(idx, '', e.target.value, studentSub?.id || gs.id)} 
                          className="bg-slate-950 border border-slate-800 rounded-xl p-3 w-24 text-center font-black text-blue-400 focus:border-blue-500 outline-none text-lg" 
                          placeholder="---"
                        />
                      </td>
                    );
                  })}
                  <td className="p-4 text-center border-l border-slate-800/10 font-black text-xl text-slate-100">{s.totalObtained}</td>
                  <td className="p-4 text-center font-black text-slate-500 text-lg">{s.percentage.toFixed(1)}%</td>
                  <td className="p-4 text-center">
                    <div className={`w-12 h-12 mx-auto flex items-center justify-center rounded-2xl font-black text-lg ${s.grade === 'A+' ? 'bg-amber-500/20 text-amber-400 border border-amber-400/40' : 'bg-slate-800 text-slate-500'}`}>{s.grade}</div>
                  </td>
                  <td className="p-4 text-center">
                    <div className="flex gap-3 justify-center">
                      <button onClick={() => setActiveProfileIdx(idx)} className="p-3 bg-slate-950 border border-slate-800 rounded-2xl text-slate-500 hover:text-white transition-all"><MoreHorizontal size={24}/></button>
                      <Link to={`/view/${s.id}`} className="p-3 bg-blue-600/10 border border-blue-600/20 rounded-2xl text-blue-400 hover:bg-blue-600 hover:text-white transition-all"><Eye size={24}/></Link>
                      <button onClick={() => removeStudentRow(idx)} className="p-3 bg-red-600/10 border border-red-600/20 rounded-2xl text-red-500 hover:bg-red-600 hover:text-white transition-all"><Trash2 size={24}/></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="p-10 bg-slate-950/20 border-t border-slate-800 flex justify-center">
          <button onClick={addNewStudentRow} className="px-16 py-6 bg-blue-600 hover:bg-blue-500 text-white rounded-[2.5rem] font-black uppercase text-lg flex items-center gap-4 transition-all active:scale-95 shadow-2xl shadow-blue-600/20">
            <Plus size={32} /> Create Student
          </button>
        </div>
      </div>
      <AnimatePresence>
        {activeProfileIdx !== null && (
          <div className="fixed inset-0 z-[150] flex items-center justify-center p-8">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setActiveProfileIdx(null)} className="absolute inset-0 bg-black/90 backdrop-blur-md" />
            <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.8, opacity: 0 }} className="relative w-full max-w-3xl bg-slate-950 border border-slate-800 rounded-[4rem] p-16 shadow-2xl space-y-12">
               <div className="flex justify-between items-center">
                 <div className="flex flex-col">
                   <h3 className="text-4xl font-black uppercase tracking-tighter">Bio Identity Registry</h3>
                   <span className="text-blue-500 font-bold uppercase text-xs">Identity Sync: {students[activeProfileIdx].name || 'New Profile'}</span>
                 </div>
                 <button onClick={() => setActiveProfileIdx(null)} className="p-4 hover:bg-slate-900 rounded-full transition-all text-slate-500 hover:text-white"><X size={32} /></button>
               </div>
               <div className="grid grid-cols-2 gap-10">
                  <div className="space-y-3">
                    <label className="text-[10px] uppercase font-black text-slate-600 px-2">{t.fatherName}</label>
                    <input value={students[activeProfileIdx].fatherName || ''} onChange={e => updateStudentCell(activeProfileIdx, 'fatherName', e.target.value)} className="w-full bg-slate-900 border border-slate-800 rounded-2xl p-5 font-black focus:border-blue-500 outline-none" />
                  </div>
                  <div className="space-y-3">
                    <label className="text-[10px] uppercase font-black text-slate-600 px-2">{t.dob}</label>
                    <input type="date" value={students[activeProfileIdx].dob || ''} onChange={e => updateStudentCell(activeProfileIdx, 'dob', e.target.value)} className="w-full bg-slate-900 border border-slate-800 rounded-2xl p-5 font-black focus:border-blue-500 outline-none" />
                  </div>
                  <div className="space-y-3">
                    <label className="text-[10px] uppercase font-black text-slate-600 px-2">{t.gender}</label>
                    <select value={students[activeProfileIdx].gender || ''} onChange={e => updateStudentCell(activeProfileIdx, 'gender', e.target.value)} className="w-full bg-slate-900 border border-slate-800 rounded-2xl p-5 font-black focus:border-blue-500 outline-none">
                       <option value="">Select</option><option value="Male">Male</option><option value="Female">Female</option>
                    </select>
                  </div>
                  <div className="space-y-3">
                    <label className="text-[10px] uppercase font-black text-slate-600 px-2">{t.age}</label>
                    <input type="number" value={students[activeProfileIdx].age || ''} onChange={e => updateStudentCell(activeProfileIdx, 'age', e.target.value)} className="w-full bg-slate-900 border border-slate-800 rounded-2xl p-5 font-black focus:border-blue-500 outline-none" />
                  </div>
                  <div className="space-y-3">
                    <label className="text-[10px] uppercase font-black text-slate-600 px-2">Join Date</label>
                    <input type="date" value={students[activeProfileIdx].joiningDate || ''} onChange={e => updateStudentCell(activeProfileIdx, 'joiningDate', e.target.value)} className="w-full bg-slate-900 border border-slate-800 rounded-2xl p-5 font-black focus:border-blue-500 outline-none" />
                  </div>
                  <div className="space-y-3">
                    <label className="text-[10px] uppercase font-black text-slate-600 px-2">Location</label>
                    <input value={students[activeProfileIdx].address || ''} onChange={e => updateStudentCell(activeProfileIdx, 'address', e.target.value)} className="w-full bg-slate-900 border border-slate-800 rounded-2xl p-5 font-black focus:border-blue-500 outline-none" />
                  </div>
               </div>
               <button onClick={() => setActiveProfileIdx(null)} className="w-full py-8 bg-blue-600 hover:bg-blue-500 text-white rounded-[2rem] font-black text-sm uppercase flex items-center justify-center gap-4 transition-all">
                 <UserCheck size={28} /> Synchronize Profile
               </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

const ResultsTable = ({ students, setStudents, t, isRTL }: { students: Student[], setStudents: any, t: any, isRTL: boolean }) => {
  const { globalSearch, schoolLogo, handleAdClick } = useContext(AppContext)!;
  const [localSearch, setLocalSearch] = useState('');
  const [sortConfig, setSortConfig] = useState<{ field: SortField, order: SortOrder }>({ field: 'position', order: 'asc' });
  const effectiveSearch = globalSearch || localSearch;

  const handleSort = (field: SortField) => setSortConfig(prev => ({ field, order: prev.field === field && prev.order === 'asc' ? 'desc' : 'asc' }));

  const filtered = useMemo(() => {
    let list = students.filter(s => s.name.toLowerCase().includes(effectiveSearch.toLowerCase()) || s.id.toLowerCase().includes(effectiveSearch.toLowerCase()));
    list.sort((a, b) => {
      let valA = a[sortConfig.field as keyof Student] as any;
      let valB = b[sortConfig.field as keyof Student] as any;
      if (typeof valA === 'string') return sortConfig.order === 'asc' ? valA.localeCompare(valB) : valB.localeCompare(valA);
      return sortConfig.order === 'asc' ? valA - valB : valB - valA;
    });
    return list;
  }, [students, effectiveSearch, sortConfig]);

  const SortHeader = ({ field, label }: { field: SortField, label: string }) => (
    <th onClick={() => handleSort(field)} className="px-8 py-6 text-[10px] uppercase tracking-widest font-black text-slate-500 cursor-pointer hover:text-blue-400 transition-colors">
      <div className="flex items-center gap-2 justify-center">{label}<ArrowUpDown size={12} className={`${sortConfig.field === field ? 'text-blue-500' : 'opacity-20'}`} /></div>
    </th>
  );

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-12">
      <div className="flex flex-col lg:flex-row justify-between items-end gap-8 bg-slate-900/40 p-12 rounded-[3.5rem] border border-slate-800 shadow-2xl backdrop-blur-3xl">
        <div className="space-y-4">
          <h2 className="text-5xl font-black uppercase tracking-tighter">Academic Overview</h2>
          <div className="flex items-center gap-4 bg-blue-500/10 px-8 py-3 rounded-2xl border border-blue-500/20">
             <UserCheck size={24} className="text-blue-400" />
             <span className="text-blue-400 font-black text-sm uppercase">Active: {students.length} Records</span>
          </div>
        </div>
        <div className="relative flex-grow lg:w-[400px]">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-500" size={24} />
          <input value={localSearch} onChange={e => setLocalSearch(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-[2rem] pl-16 pr-8 py-5 outline-none font-black text-sm transition-all focus:border-blue-500" placeholder="Identity Filter..." />
        </div>
      </div>
      <div className="overflow-x-auto bg-slate-950/40 border border-slate-800 rounded-[4rem] shadow-2xl">
        <table className="w-full text-center border-collapse min-w-[1200px]" dir={isRTL ? 'rtl' : 'ltr'}>
          <thead className="bg-slate-900 border-b border-slate-800 text-slate-500">
            <tr>
              <SortHeader field="position" label="S.NO" />
              <th className="px-8 py-8 text-[10px] uppercase font-black">Identity</th>
              <th className="px-8 py-8 text-[10px] uppercase font-black">Roll Number</th>
              <th className="px-8 py-8 text-[10px] uppercase font-black">Marks</th>
              <SortHeader field="percentage" label="%" />
              <SortHeader field="grade" label="Grade" />
              <th className="px-8 py-8 text-[10px] uppercase font-black">View</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {filtered.map((s) => (
              <motion.tr key={s.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="hover:bg-blue-600/[0.04] transition-all group">
                <td className="px-8 py-8">
                   <div className={`w-12 h-12 mx-auto rounded-2xl flex items-center justify-center font-black text-lg ${s.position <= 3 ? 'bg-amber-400 text-black shadow-xl' : 'text-slate-600'}`}>#{s.position}</div>
                </td>
                <td className="px-8 py-8">
                  <div className="flex items-center gap-5 text-left">
                    <div className="w-14 h-14 rounded-2xl bg-slate-900 border border-slate-800 overflow-hidden">
                       {s.photo ? <img src={s.photo} className="w-full h-full object-cover" /> : <User size={20} className="m-auto mt-4 text-slate-800" />}
                    </div>
                    <div className="flex flex-col">
                       <span className="font-black text-slate-100 uppercase tracking-tight text-lg">{s.name}</span>
                       <span className="text-[10px] text-slate-500 font-bold uppercase">{s.fatherName || 'Pending Bio Data'}</span>
                    </div>
                  </div>
                </td>
                <td className="px-8 py-8 font-bold text-slate-500 text-base">{s.id}</td>
                <td className="px-8 py-8 font-black text-white text-xl">{s.totalObtained} <span className="text-slate-700 text-sm">/ {s.totalMax}</span></td>
                <td className="px-8 py-8 font-black text-blue-400 text-2xl">{s.percentage.toFixed(1)}%</td>
                <td className="px-8 py-8">
                  <div className={`w-12 h-12 mx-auto flex items-center justify-center rounded-2xl font-black text-lg border-2 ${s.grade === 'A+' ? 'border-amber-400 text-amber-400' : 'border-slate-800 text-slate-500'}`}>{s.grade}</div>
                </td>
                <td className="px-8 py-8">
                  <div className="flex items-center justify-center gap-3">
                    <Link to={`/view/${s.id}`} className="p-4 bg-slate-900 hover:bg-blue-600 text-slate-400 hover:text-white rounded-2xl transition-all"><Eye size={24}/></Link>
                    <button onClick={() => { handleAdClick(); downloadPersonalPDF(s, isRTL ? 'ur' : 'en', schoolLogo); }} className="p-4 bg-slate-900 hover:bg-emerald-600 text-slate-400 hover:text-white rounded-2xl transition-all"><Download size={24}/></button>
                  </div>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
};

const PersonalResult = ({ students, t, isRTL, params }: { students: Student[], t: any, isRTL: boolean, params: any }) => {
  const { schoolLogo, schoolName, handleAdClick } = useContext(AppContext)!;
  const { id } = params;
  const s = students.find(item => item.id === id);
  if (!s) return <div className="p-40 text-center font-black text-6xl uppercase tracking-widest text-slate-800">Transcript Not Found</div>;
  const isGold = s.percentage >= 85;

  return (
    <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className="max-w-7xl mx-auto space-y-16">
      <div className="flex flex-col md:flex-row justify-between items-center gap-10 bg-slate-900/40 p-12 rounded-[4rem] border border-slate-800 shadow-2xl backdrop-blur-3xl">
        <h2 className="text-5xl font-black uppercase tracking-tighter">Achievement Transcript</h2>
        <div className="flex gap-6">
          <button onClick={() => { handleAdClick(); downloadPersonalPDF(s, 'en', schoolLogo); }} className="px-10 py-5 bg-blue-600 hover:bg-blue-500 text-white rounded-[2rem] font-black flex items-center gap-4 transition-all uppercase tracking-widest text-xs">Export Report</button>
        </div>
      </div>
      <div className="relative bg-slate-950 border border-slate-800 rounded-[5rem] overflow-hidden shadow-2xl">
        <div className={`h-10 w-full ${isGold ? 'bg-amber-400' : 'bg-blue-600'}`} />
        <div className="p-20 space-y-24 relative">
          {schoolLogo && <div className="absolute inset-0 flex items-center justify-center opacity-[0.05] pointer-events-none p-20"><img src={schoolLogo} className="w-full h-full object-contain grayscale" /></div>}
          <div className="flex flex-col lg:flex-row justify-between gap-20 relative z-10">
             <div className="space-y-12 flex-grow">
                <div className="flex flex-wrap items-center gap-10">
                   <div className="w-48 h-48 rounded-[3rem] bg-slate-900 border-4 border-slate-800 overflow-hidden shadow-2xl">
                      {s.photo ? <img src={s.photo} className="w-full h-full object-cover" /> : <User size={64} className="m-auto mt-12 text-slate-800" />}
                   </div>
                   <div className="flex flex-col gap-5">
                      <div className={`px-8 py-3 rounded-full text-xs font-black uppercase tracking-[0.5em] ${isGold ? 'bg-amber-400/10 text-amber-400 border-amber-400/20' : 'bg-blue-600/10 text-blue-400 border-blue-600/20'}`}>Position: #{s.position}</div>
                      <div className="px-8 py-3 rounded-full bg-slate-900 border border-slate-800 text-slate-500 text-xs font-black uppercase tracking-[0.5em]">Roll ID: {s.id}</div>
                   </div>
                </div>
                <div className="space-y-4">
                   <h1 className="text-9xl font-black tracking-tighter leading-none bg-gradient-to-br from-white via-slate-100 to-slate-500 bg-clip-text text-transparent uppercase">{s.name}</h1>
                   <p className="text-blue-500 font-black uppercase tracking-[0.5em] text-xs opacity-60 flex items-center gap-3"><Award size={18}/> {schoolName || "Institutional Excellence"}</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-20 gap-y-12">
                  {[
                    { label: 'Father Name', value: s.fatherName, icon: UserCheck },
                    { label: 'Birth Date', value: s.dob, icon: Calendar },
                    { label: 'Gender', value: s.gender, icon: User },
                    { label: 'Join Date', value: s.joiningDate, icon: CheckCircle },
                    { label: 'Address', value: s.address, icon: Layout, full: true }
                  ].map((field, i) => field.value && (
                    <div key={i} className={`flex flex-col gap-3 ${field.full ? 'md:col-span-2' : ''}`}>
                       <span className="text-[10px] uppercase font-black tracking-[0.6em] text-slate-600 flex items-center gap-3"><field.icon size={14}/> {field.label}</span>
                       <span className="text-slate-100 font-black text-2xl tracking-tight leading-snug">{field.value}</span>
                    </div>
                  ))}
                </div>
             </div>
             <div className={`w-[400px] h-[400px] rounded-[6rem] flex flex-col items-center justify-center border-[10px] ${isGold ? 'border-amber-400/30 bg-amber-400/5 shadow-amber-400/10' : 'border-blue-600/30 bg-blue-600/5 shadow-blue-600/10'} transform rotate-3 hover:rotate-0 transition-transform duration-700 relative z-10 backdrop-blur-3xl`}>
                <span className="text-sm uppercase font-black tracking-[1em] text-slate-500 mb-6 opacity-60">Grade</span>
                <span className={`text-[15rem] font-black leading-none ${isGold ? 'text-amber-400' : 'text-blue-500'} tracking-tighter`}>{s.grade}</span>
             </div>
          </div>
          <div className="space-y-16 relative z-10">
             <div className="flex items-center gap-8"><FileSpreadsheet className="text-blue-500" size={56} /> <h3 className="text-6xl font-black uppercase tracking-tighter">Academic Scores</h3></div>
             <div className="grid grid-cols-1 border border-slate-800 rounded-[4rem] overflow-hidden bg-slate-900/20 backdrop-blur-3xl">
                <div className="grid grid-cols-3 p-12 bg-slate-900/60 border-b border-slate-800 text-xs font-black uppercase tracking-[0.8em] text-slate-600"><span>Subject Domain</span><span className="text-center">Limit</span><span className="text-right">Success</span></div>
                {s.subjects.map((sub, idx) => (
                   <div key={idx} className={`grid grid-cols-3 px-12 py-16 border-t border-slate-800/20 items-center ${idx % 2 === 0 ? 'bg-slate-900/10' : ''}`}>
                      <span className="font-black text-4xl text-slate-200 tracking-tighter uppercase">{sub.name}</span><span className="text-center font-black text-3xl text-slate-700">{sub.totalMarks}</span><span className="text-right font-black text-7xl text-blue-400 tracking-tighter">{sub.obtainedMarks}</span>
                   </div>
                ))}
                <div className={`grid grid-cols-3 px-16 py-24 bg-slate-950 border-t-8 ${isGold ? 'border-amber-400' : 'border-blue-600'}`}>
                   <span className="font-black text-5xl uppercase tracking-tighter text-white">Aggregated Performance</span><span className="text-center font-black text-5xl text-slate-700 pt-5">{s.totalMax}</span><div className="text-right flex flex-col items-end gap-3"><span className={`text-[12rem] font-black leading-none ${isGold ? 'text-amber-400' : 'text-blue-500'} tracking-tighter`}>{s.totalObtained}</span><span className="text-3xl font-black text-slate-600 uppercase tracking-[0.5em]">{s.percentage.toFixed(1)}% QUALITY</span></div>
                </div>
             </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 relative z-10 pt-10">
             <div className="p-16 bg-slate-900/40 rounded-[4rem] border border-slate-800 space-y-6">
                <h4 className="text-xs font-black uppercase text-blue-500">Professional Evaluation (EN)</h4>
                <p className="text-slate-300 text-xl font-bold leading-relaxed italic">"{s.remarksEn}"</p>
             </div>
             <div className="p-16 bg-slate-900/40 rounded-[4rem] border border-slate-800 space-y-6 text-right" dir="rtl">
                <h4 className="text-xs font-black uppercase text-blue-500 font-urdu tracking-normal">درجہ بندی کے ریمارکس (اردو)</h4>
                <p className="text-slate-300 text-3xl font-black leading-relaxed font-urdu">"{s.remarksUr}"</p>
             </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const DownloadCenter = ({ students, t, isRTL }: { students: Student[], t: any, isRTL: boolean }) => {
  const { schoolLogo, handleAdClick } = useContext(AppContext)!;
  const [remarksOption, setRemarksOption] = useState<'with' | 'without'>('with');

  return (
    <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} className="space-y-24">
      <div className="flex flex-col lg:flex-row justify-between items-end gap-12">
        <div className="space-y-8">
           <h2 className="text-9xl font-black uppercase tracking-tighter">Export <span className="text-blue-600">Center</span></h2>
           <p className="text-slate-400 text-3xl font-medium leading-relaxed max-w-3xl opacity-80">Generate physical academic assets optimized for printing.</p>
        </div>
        <div className="bg-slate-900/80 p-5 rounded-[3rem] border border-slate-800 flex gap-6 backdrop-blur-2xl shadow-2xl">
           <button onClick={() => setRemarksOption('with')} className={`px-12 py-5 rounded-[2rem] font-black text-xs uppercase tracking-[0.3em] transition-all ${remarksOption === 'with' ? 'bg-blue-600 text-white' : 'text-slate-500 hover:text-white'}`}>{t.withRemarks}</button>
           <button onClick={() => setRemarksOption('without')} className={`px-12 py-5 rounded-[2rem] font-black text-xs uppercase tracking-[0.3em] transition-all ${remarksOption === 'without' ? 'bg-blue-600 text-white' : 'text-slate-500 hover:text-white'}`}>{t.withoutRemarks}</button>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-16">
        {[
          { title: 'Class Performance Index', desc: 'Complete class overview ledger.', icon: FileText, color: 'blue', action: () => { handleAdClick(); downloadClassPDF(students, remarksOption === 'with', schoolLogo); } },
          { title: 'Individual Cards', desc: 'Personalized candidate transcripts.', icon: Layout, color: 'indigo', action: () => { handleAdClick(); downloadBulkCardsPDF(students, schoolLogo); } }
        ].map((item, i) => (
          <motion.div key={i} whileHover={{ scale: 1.02 }} className="p-20 bg-slate-950/60 border border-slate-800 rounded-[5rem] shadow-2xl flex flex-col h-full group hover:border-blue-500/40 transition-all">
             <div className={`p-10 bg-${item.color}-600/5 text-${item.color}-400 rounded-[3.5rem] w-fit mb-12 shadow-inner`}><item.icon size={64} /></div>
             <h3 className="text-6xl font-black mb-8 uppercase tracking-tighter transition-colors group-hover:text-white">{item.title}</h3>
             <p className="text-slate-500 font-bold text-2xl mb-16 flex-grow leading-relaxed opacity-70 italic">"{item.desc}"</p>
             <button onClick={item.action} className={`w-full py-10 bg-${item.color}-600 hover:bg-${item.color}-500 text-white rounded-[3.5rem] font-black text-2xl active:scale-95 uppercase tracking-widest`}>Download Asset</button>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
};

// --- PDF Logic ---

const getWatermarkGState = (doc: jsPDF) => {
  try { return (doc as any).GState({ opacity: 0.05 }); } catch (e) { return null; }
};

const addSchoolWatermark = (doc: jsPDF, logo?: string) => {
  if (!logo) return;
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const size = Math.min(pageWidth, pageHeight) * 0.75;
  const x = (pageWidth - size) / 2;
  const y = (pageHeight - size) / 2;
  doc.saveGraphicsState();
  const gState = getWatermarkGState(doc);
  if (gState) (doc as any).setGState(gState);
  try { doc.addImage(logo, 'PNG', x, y, size, size, undefined, 'FAST'); } catch (e) {}
  doc.restoreGraphicsState();
};

const downloadPersonalPDF = (s: Student, mode: 'en' | 'ur', logo?: string, docInstance?: jsPDF) => {
  const doc = docInstance || new jsPDF();
  const t = TRANSLATIONS[mode];
  const primaryColor: [number, number, number] = [30, 64, 175];
  addSchoolWatermark(doc, logo);
  if (logo) { try { doc.addImage(logo, 'PNG', 15, 10, 20, 20); } catch(e){} }
  doc.setFontSize(24); doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]); doc.text("ACADEMIC ACHIEVEMENT TRANSCRIPT", 105, 20, { align: 'center' });
  doc.setFontSize(9); doc.setTextColor(100, 116, 139); doc.text(`ISSUED: ${new Date().toLocaleDateString()}`, 105, 27, { align: 'center' });
  doc.setDrawColor(226, 232, 240); doc.line(15, 35, 195, 35);
  if (s.photo) { try { doc.addImage(s.photo, 'JPEG', 155, 45, 35, 35); } catch(e){} }
  doc.setFontSize(11); doc.setTextColor(15, 23, 42);
  doc.text(`Candidate ID: ${s.id}`, 15, 45);
  doc.setFontSize(14); doc.text(`Name: ${s.name.toUpperCase()}`, 15, 53);
  doc.setFontSize(11); if (s.fatherName) doc.text(`Guardian: ${s.fatherName.toUpperCase()}`, 15, 60);
  if (s.dob) doc.text(`Birth: ${s.dob}`, 15, 67);
  if (s.joiningDate) doc.text(`Joined: ${s.joiningDate}`, 15, 74);
  doc.setFontSize(26); doc.text(`${t.grade}: ${s.grade}`, 155, 95, { align: 'center' });
  doc.setFontSize(12); doc.text(`Position: #${s.position}`, 155, 103, { align: 'center' });
  autoTable(doc, {
    startY: 110, head: [['DOMAIN OF STUDY', 'MAXIMUM', 'ACHIEVED']],
    body: s.subjects.map(sub => [sub.name.toUpperCase(), sub.totalMarks, sub.obtainedMarks || 0]),
    theme: 'grid', headStyles: { fillColor: primaryColor, fontStyle: 'bold', fontSize: 10, halign: 'center', cellPadding: 5 },
    bodyStyles: { fontSize: 10, cellPadding: 5, halign: 'center', textColor: [40, 40, 40] },
    columnStyles: { 0: { halign: 'left', fontStyle: 'bold', cellWidth: 100 } }
  });
  const finalY = (doc as any).lastAutoTable.finalY + 15;
  doc.setFontSize(14); doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]); doc.text(`AGGREGATE: ${s.totalObtained} / ${s.totalMax} (${s.percentage.toFixed(1)}%)`, 15, finalY);
  doc.setFontSize(10); doc.setTextColor(100, 116, 139);
  const rem = mode === 'en' ? s.remarksEn : s.remarksUr;
  const splitRemarks = doc.splitTextToSize(rem, 180);
  doc.text(splitRemarks, 15, finalY + 10);
  doc.line(140, finalY + 45, 190, finalY + 45);
  doc.setFontSize(9); doc.text("Principal Authorization", 148, finalY + 50);
  if (!docInstance) doc.save(`${s.name}_Transcript.pdf`);
};

const downloadBulkCardsPDF = (students: Student[], logo?: string) => {
  const doc = new jsPDF();
  students.forEach((s, idx) => { if (idx !== 0) doc.addPage(); downloadPersonalPDF(s, 'en', logo, doc); });
  doc.save("Batch_Transcripts.pdf");
};

const downloadClassPDF = (students: Student[], withDetails: boolean, logo?: string) => {
  const doc = new jsPDF('l', 'mm', 'a4'); 
  const primaryColor: [number, number, number] = [15, 23, 42]; 
  addSchoolWatermark(doc, logo);
  doc.setFontSize(26); doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]); 
  doc.text("Consolidated Academic Achievement Index", 148, 18, { align: 'center' });
  
  // PDF S.NO Sorting based on Candidate Roll ID
  const listSortedById = [...students].sort((a, b) => {
    const idA = a.id.toLowerCase();
    const idB = b.id.toLowerCase();
    if (idA < idB) return -1;
    if (idA > idB) return 1;
    return 0;
  });

  // Top performers section
  const listSortedByRank = [...students].sort((a, b) => b.percentage - a.percentage);
  const top3 = listSortedByRank.slice(0, 3);
  doc.setFontSize(14); doc.setTextColor(30, 64, 175);
  doc.text("TOP PERFORMERS", 15, 30);
  top3.forEach((s, i) => {
    doc.setFontSize(10); doc.setTextColor(15, 23, 42);
    doc.text(`${i + 1}. ${s.name.toUpperCase()} - ${s.percentage.toFixed(1)}% | ${s.grade}`, 15, 38 + (i * 5));
  });

  const allSubjects = Array.from(new Set(students.flatMap(s => s.subjects.map(sub => sub.name))));
  // Updated headers as per request: S.NO, CANDIDATE IDENTITY, (Subjects...), MARKS, %, GRADE, POSITION
  const headers = ['S.NO', 'CANDIDATE IDENTITY', ...allSubjects.map(s => s.toUpperCase()), 'MARKS', '%', 'GRADE', 'POSITION'];
  if (withDetails) headers.push('REMARKS');
  
  const bodyData = listSortedById.map((s, idx) => {
    const row: any[] = [idx + 1, s.name.toUpperCase()];
    allSubjects.forEach(subName => { 
      const sub = s.subjects.find(item => item.name === subName); 
      row.push(sub ? (sub.obtainedMarks || 0) : '---'); 
    });
    row.push(`${s.totalObtained}/${s.totalMax}`); 
    row.push(`${s.percentage.toFixed(1)}%`); 
    row.push(s.grade); 
    row.push(s.position);
    if (withDetails) row.push(s.remarksEn.substring(0, 30) + "...");
    return row;
  });

  autoTable(doc, {
    startY: 55, head: [headers], body: bodyData, theme: 'grid', 
    headStyles: { fillColor: primaryColor, fontSize: 8, halign: 'center', cellPadding: 3 },
    bodyStyles: { fontSize: 8, halign: 'center', cellPadding: 3, textColor: [50, 50, 50] }, 
    columnStyles: { 
      1: { halign: 'left', fontStyle: 'bold', cellWidth: withDetails ? 30 : 45 } 
    }
  });

  if (withDetails) {
    const finalY = (doc as any).lastAutoTable.finalY + 15;
    const avgPerc = students.length > 0 ? (students.reduce((a, b) => a + b.percentage, 0) / students.length) : 0;
    const classGradeInfo = GRADING_SYSTEM.find(g => avgPerc >= g.min) || GRADING_SYSTEM[GRADING_SYSTEM.length-1];
    doc.setFontSize(14); doc.setTextColor(30, 64, 175);
    doc.text("CLASS PERFORMANCE SUMMARY", 15, finalY);
    doc.setFontSize(11); doc.setTextColor(15, 23, 42);
    doc.text(`Avg Achievement: ${avgPerc.toFixed(1)}%`, 15, finalY + 8);
    doc.text(`Overall Class Grade: ${classGradeInfo.grade}`, 15, finalY + 14);
  }

  doc.save(`Class_Ledger_${withDetails ? 'Full' : 'Quick'}.pdf`);
};
