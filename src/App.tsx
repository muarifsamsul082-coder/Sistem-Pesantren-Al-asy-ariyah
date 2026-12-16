import React from 'react';
import { RefreshCw, Loader2, Shield, LogIn, ArrowLeft } from 'lucide-react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import PublicPortal from './components/PublicPortal';
import PCSBForm from './components/PCSBForm';
import AdminDashboard from './components/AdminDashboard';
import SantriDashboard from './components/SantriDashboard';
import StaffDashboard from './components/StaffDashboard';
import DonationPage from './components/DonationPage';
import PortalFooter from './components/PortalFooter';
import LoginModal from './components/LoginModal';
import ErrorBoundary from './components/ErrorBoundary';
import { UserSession, News, Announcement, PCSBRegistration, Student, Bill, PortalSettings, Room, DonationRecord } from './types';
import { autoAdjustPpdbSettings } from './lib/dateUtils';

// Default Portal Settings fallback (without mockData dependency)
export const DEFAULT_SETTINGS: PortalSettings = {
  schoolName: "Pondok Pesantren Al-Asy'ariyah",
  namaYayasan: "Yayasan Al-Asy'ariyah",
  logoUrl: "/pesantren_logo.jpg",
  heroImageUrl: "/pesantren_hero.jpg",
  heroImages: [],
  tagline: "Mencetak Generasi Qur'ani, Berakhlakul Karimah, Unggul, dan Mandiri",
  aboutUs: "Pondok Pesantren Al-Asy'ariyah didirikan dengan visi melahirkan generasi Islam yang kokoh dalam iman, luas dan mendalam dalam bekal ilmu keislaman klasik serta modern, serta mandiri dalam pengabdian kepada bangsa dan negara.",
  vision: "Terwujudnya pusat pendidikan Islam rujukan yang unggul dalam mencetak ulama handal, cendekiawan saleh, dan pemimpin yang amanah berlandaskan nilai-nilai Ahlussunnah wal Jama'ah.",
  mission: [
    "Menyelenggarakan pendidikan kepesantrenan berasas salafus shalih dengan metode pembelajaran kontemporer.",
    "Menanamkan pembiasaan akhlak mulia, disiplin ibadah, dan kemandirian santri.",
    "Meningkatkan keterampilan pengingat Al-Qur'an dan pengkajian kitab kuning secara mendalam.",
    "Mengembangkan bakat santri di bidang bahasa, sains, dan kewirausahaan untuk menjawab tantangan zaman."
  ],
  address: "Jl. Raya Modung, Langpanggang, Modung, Bangkalan, Jawa Timur",
  phone: "0812-3456-7890",
  email: "info@alasyariyah.sch.id",
  accentColor: "#0f766e",
  stempelPesantrenUrl: "🟢 STEMPEL PONPES AL-ASY'ARIYAH",
  namaPengurus: "Ustadz Ahmad Wildan, M.Pd",
  ttdPengurusUrl: "✍️ Ahmad Wildan",
  namaPengasuh: "KH. Asy'ari Al-Hafidz",
  stempelPengasuhUrl: "🌟 STEMPEL KHAS PENGASUH",
  ttdPengasuhUrl: "✒️ KH. Asy'ari",
  namaKetuaPcsb: "Ustadz Muhammad Syakir, S.Ag",
  ttdKetuaPcsbUrl: "✒️ M. Syakir",
  stempelPcsbUrl: "💠 STEMPEL PANITIA PCSB",
  namaBendahara: "Ustadz Ahmad Fauzi, S.E.",
  ttdBendaharaUrl: "✍️ Ahmad Fauzi",
  stempelBendaharaUrl: "💰 STEMPEL BENDAHARA",
  namaBendaharaPutra: "Ustadz Ahmad Fauzi, S.E.",
  ttdBendaharaPutraUrl: "✍️ Ahmad Fauzi",
  stempelBendaharaPutraUrl: "💰 STEMPEL BENDAHARA PUTRA",
  namaBendaharaPutri: "Ustadzah Siti Aminah, S.Pd",
  ttdBendaharaPutriUrl: "✍️ Siti Aminah",
  namaKetuaYayasan: "KH. Asy'ari Al-Hafidz",
  ttdKetuaYayasanUrl: "",
  namaKeamanan: "Ustadz Junaidi Al-Anshori",
  ttdKeamananUrl: "🛡️ Junaidi",
  stempelKeamananUrl: "👮 STEMPEL DEPT KEAMANAN",
  namaKetertiban: "Ustadz Abdul Somad, S.Sy",
  ttdKetertibanUrl: "📜 A. Somad",
  stempelKetertibanUrl: "⚖️ STEMPEL DEPT KETERTIBAN",
  namaKesehatan: "Ustadzah dr. Fatimah Az-Zahra",
  ttdKesehatanUrl: "dr. Fatimah",
  stempelKesehatanUrl: "STEMPEL POSKESTREN",
  namaAkademik: "Ustadz Dr. H. Muhaimin, M.A",
  ttdAkademikUrl: "H. Muhaimin",
  stempelAkademikUrl: "STEMPEL DEPT AKADEMIK",
  ppdbOpen: true,
  ppdbStartDate: "",
  ppdbEndDate: "",
  pcsbFeePendaftaran: 150000,
  pcsbFeeSarpras: 1500000,
  pcsbFeeSeragam: 750000,
  pcsbFeeKitab: 450000,
  pcsbFeeKesehatan: 350000,
  pcsbFeeSyahriyah: 200000,
  pcsbEnablePendaftaran: true,
  pcsbEnableSarpras: true,
  pcsbEnableSeragam: true,
  pcsbEnableKitab: true,
  pcsbEnableKesehatan: true,
  pcsbEnableSyahriyah: true,
  pesantrenBankName: "",
  pesantrenBankAccountNumber: "",
  pesantrenBankAccountName: "",
  rekeningList: [],
  donationBankIds: []
};

// Supabase Cloud Storage Sync
import {
  isSupabaseConfigured,
  initSupabaseFromRemoteConfig,
  syncNewsWithSupabase,
  syncAnnouncementsWithSupabase,
  syncStudentsWithSupabase,
  syncPpdbWithSupabase,
  syncRoomsWithSupabase,
  syncBillsWithSupabase,
  syncSettingsWithSupabase,
  syncStaffUsersWithSupabase,
  pushAllStaffUsersToSupabase,
  syncMasterClassesWithSupabase,
  pushMasterClassesToSupabase,
  pushSettingsToSupabase,
  pushPpdbToSupabase,
  subscribeToSupabaseRealtime,
  isLocalDataRecentlyChanged,
  markLocalDataChanged,
  loadServerDeletedIds,
  getDeletedIdsSet,
  syncAlumniWithSupabase,
  syncExpensesWithSupabase,
  safeSetLocalStorage,
  isGraduatedOrEmptyLevel,
  resolveStudentJenjang
} from './lib/supabase';

// Helper: parse URL hash into view & tab states
const parseUrlHash = (hashStr: string) => {
  const clean = hashStr.replace(/^#\/?/, '').trim();
  if (!clean || clean === 'home') return { view: 'home' };
  if (clean === 'profile' || clean === 'profil') return { view: 'profile' };
  if (clean === 'news' || clean === 'berita') return { view: 'news' };
  if (clean === 'announcements' || clean === 'pengumuman') return { view: 'announcements' };
  if (clean === 'ppdb' || clean === 'pcsb') return { view: 'ppdb' };
  if (clean === 'donasi' || clean === 'donation') return { view: 'donasi' };

  if (clean.startsWith('admin')) {
    const sub = clean.split('/')[1] || 'overview';
    const tabMap: Record<string, string> = {
      overview: 'overview',
      berita: 'news_ann',
      news_ann: 'news_ann',
      ppdb: 'ppdb',
      santri: 'students',
      students: 'students',
      kamar: 'kamar',
      alumni: 'alumni',
      tagihan: 'bills',
      bills: 'bills',
      keuangan: 'laporan_keuangan',
      laporan_keuangan: 'laporan_keuangan',
      rekening: 'rekening',
      donasi: 'donasi',
      reports: 'reports',
      laporan: 'reports',
      outbox_log: 'outbox_log',
      'surat-keluar': 'outbox_log',
      whatsapp: 'whatsapp',
      input_mandiri: 'input_mandiri',
      'input-mandiri': 'input_mandiri',
      kelas: 'kelas_sekolah',
      kelas_sekolah: 'kelas_sekolah',
      pengurus: 'pengurus',
      akun_pengurus: 'akun_pengurus',
      'akun-pengurus': 'akun_pengurus',
      audit: 'staff_activity_log',
      'audit-log': 'staff_activity_log',
      staff_activity_log: 'staff_activity_log',
      settings: 'settings',
      pengaturan: 'settings'
    };
    return { view: 'admin-dashboard', adminTab: tabMap[sub] || 'overview' };
  }

  if (clean.startsWith('staff')) {
    const sub = clean.split('/')[1] || 'students';
    const tabMap: Record<string, string> = {
      students: 'students',
      santri: 'students',
      history: 'history',
      riwayat: 'history',
      letters: 'letters',
      surat: 'letters',
      profile: 'profile',
      profil: 'profile'
    };
    return { view: 'staff-dashboard', staffTab: tabMap[sub] || 'students' };
  }

  if (clean.startsWith('santri') || clean.startsWith('walisantri')) {
    const sub = clean.split('/')[1] || 'tagihan';
    const tabMap: Record<string, string> = {
      tagihan: 'tagihan',
      pelanggaran: 'pelanggaran',
      kesehatan: 'kesehatan',
      perizinan: 'perizinan',
      kartu: 'kartu'
    };
    if (sub === 'kartu') {
      return { view: 'santri-dashboard', santriTab: 'tagihan', showCard: true };
    }
    return { view: 'santri-dashboard', santriTab: tabMap[sub] || 'tagihan' };
  }

  return null;
};

const getHashFromState = (view: string, adminTab?: string, staffTab?: string, santriTab?: string) => {
  if (view === 'admin-dashboard') {
    const reverseAdmin: Record<string, string> = {
      overview: 'overview',
      news_ann: 'berita',
      ppdb: 'ppdb',
      students: 'santri',
      kamar: 'kamar',
      alumni: 'alumni',
      bills: 'tagihan',
      laporan_keuangan: 'keuangan',
      rekening: 'rekening',
      donasi: 'donasi',
      reports: 'reports',
      outbox_log: 'surat-keluar',
      whatsapp: 'whatsapp',
      input_mandiri: 'input-mandiri',
      kelas_sekolah: 'kelas',
      pengurus: 'pengurus',
      akun_pengurus: 'akun-pengurus',
      staff_activity_log: 'audit-log',
      settings: 'settings'
    };
    return `admin/${reverseAdmin[adminTab || 'overview'] || adminTab || 'overview'}`;
  }
  if (view === 'staff-dashboard') {
    const reverseStaff: Record<string, string> = {
      students: 'santri',
      history: 'riwayat',
      letters: 'surat',
      profile: 'profil'
    };
    return `staff/${reverseStaff[staffTab || 'students'] || staffTab || 'santri'}`;
  }
  if (view === 'santri-dashboard') {
    return `santri/${santriTab || 'tagihan'}`;
  }
  if (view === 'news') return 'berita';
  if (view === 'announcements') return 'pengumuman';
  if (view === 'ppdb') return 'ppdb';
  if (view === 'donasi') return 'donasi';
  if (view === 'profile') return 'profil';
  return 'home';
};

// Helper: synchronously resolve initial session from storage
const getInitialSession = (): UserSession | null => {
  try {
    const raw = sessionStorage.getItem('pesantren_session') || localStorage.getItem('pesantren_session');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.role) return parsed;
    }
  } catch (e) {}
  return null;
};

export default function App() {
  const initialHashRoute = typeof window !== 'undefined' ? parseUrlHash(window.location.hash) : null;
  const initialSession = typeof window !== 'undefined' ? getInitialSession() : null;

  const [session, setSession] = React.useState<UserSession | null>(initialSession);

  const [currentView, setViewState] = React.useState<string>(() => {
    const target = initialHashRoute?.view || (() => {
      try { return sessionStorage.getItem('pesantren_current_view'); } catch (e) { return null; }
    })();

    if (target) {
      if (target === 'admin-dashboard' && initialSession?.role !== 'admin') {
        return 'home';
      }
      if (target === 'staff-dashboard' && !['keamanan', 'ketertiban', 'kesehatan'].includes(initialSession?.role || '')) {
        return 'home';
      }
      if (target === 'santri-dashboard' && initialSession?.role !== 'santri') {
        return 'home';
      }
      return target;
    }
    return 'home';
  });

  const setView = (view: string) => {
    setViewState(view);
    try {
      sessionStorage.setItem('pesantren_current_view', view);
    } catch (e) {}
  };
  const [isLoginOpen, setIsLoginOpen] = React.useState(false);
  const [isAccountOpen, setIsAccountOpen] = React.useState(() => {
    if (typeof window !== 'undefined') {
      return window.innerWidth >= 1024;
    }
    return false;
  });

  React.useEffect(() => {
    if (session && typeof window !== 'undefined' && window.innerWidth >= 1024) {
      setIsAccountOpen(true);
    }
  }, [session]);

  const [viewArticleId, setViewArticleId] = React.useState<string | null>(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('newsId') || params.get('articleId');
  });

  const [darkMode, setDarkMode] = React.useState<boolean>(() => {
    return localStorage.getItem('pesantren_dark_mode') === 'true';
  });

  React.useEffect(() => {
    localStorage.setItem('pesantren_dark_mode', String(darkMode));
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // Global modal lock: prevents background body scrolling whenever ANY popup/modal is open
  React.useEffect(() => {
    const checkAndLockScroll = () => {
      const activeModals = document.querySelectorAll(
        '.fixed.inset-0, [role="dialog"]'
      );
      if (activeModals.length > 0) {
        document.body.style.overflow = 'hidden';
      } else {
        document.body.style.overflow = '';
      }
    };

    const observer = new MutationObserver(() => {
      checkAndLockScroll();
    });

    observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'style'] });
    checkAndLockScroll();

    return () => {
      observer.disconnect();
      document.body.style.overflow = '';
      document.body.style.touchAction = '';
    };
  }, []);

  // States loaded from localStorage
  const [news, setNews] = React.useState<News[]>([]);
  const [announcements, setAnnouncements] = React.useState<Announcement[]>([]);
  const [ppdbList, setPpdbList] = React.useState<PCSBRegistration[]>([]);
  const [students, setStudents] = React.useState<Student[]>([]);
  const [rooms, setRooms] = React.useState<Room[]>([]);
  const [bills, setBills] = React.useState<Bill[]>([]);
  const [donations, setDonations] = React.useState<DonationRecord[]>([]);
  const [settings, setSettings] = React.useState<PortalSettings>(DEFAULT_SETTINGS);

  const [availableFormalClasses, setAvailableFormalClasses] = React.useState<string[]>(() => {
    const saved = localStorage.getItem('pesantren_available_formal_classes');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { console.error(e); }
    }
    return ['VII SMP Formal', 'VIII SMP Formal', 'IX SMP Formal', 'X MA Formal', 'XI MA Formal', 'XII MA Formal', '-'];
  });

  const [availableMadrasahClasses, setAvailableMadrasahClasses] = React.useState<string[]>(() => {
    const saved = localStorage.getItem('pesantren_available_madrasah_classes');
    if (saved) {
      try { 
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const miClasses = ['1A MI Diniyah', '1B MI Diniyah', '2A MI Diniyah', '2B MI Diniyah', '3A MI Diniyah', '4A MI Diniyah', '5A MI Diniyah', '6A MI Diniyah'];
          const hasMi = parsed.some(c => c && c.includes('MI'));
          if (!hasMi) {
            return [...miClasses, ...parsed];
          }
          return parsed;
        }
      } catch (e) { console.error(e); }
    }
    return [
      '1A MI Diniyah', '1B MI Diniyah', '2A MI Diniyah', '2B MI Diniyah', '3A MI Diniyah', '4A MI Diniyah', '5A MI Diniyah', '6A MI Diniyah',
      '1A MTs Diniyah', '1B MTs Diniyah', '2A MTs Diniyah', '2B MTs Diniyah', '3A MTs Diniyah', 
      '1A MA Diniyah', '2A MA Diniyah', '3A MA Diniyah'
    ];
  });

  React.useEffect(() => {
    localStorage.setItem('pesantren_available_formal_classes', JSON.stringify(availableFormalClasses));
  }, [availableFormalClasses]);

  React.useEffect(() => {
    localStorage.setItem('pesantren_available_madrasah_classes', JSON.stringify(availableMadrasahClasses));
  }, [availableMadrasahClasses]);

  // Pull-to-refresh states
  const [pullDistance, setPullDistance] = React.useState(0);
  const [isRefreshing, setIsRefreshing] = React.useState(false);
  const [showToast, setShowToast] = React.useState(false);
  const [toastMessage, setToastMessage] = React.useState('');

  const [adminTab, setAdminTabState] = React.useState<'overview' | 'perizinan' | 'news_ann' | 'ppdb' | 'students' | 'kamar' | 'alumni' | 'bills' | 'laporan_keuangan' | 'rekening' | 'donasi' | 'settings' | 'whatsapp' | 'input_mandiri' | 'reports' | 'outbox_log' | 'kelas_sekolah' | 'pengurus' | 'akun_pengurus' | 'staff_activity_log'>(() => {
    if (initialHashRoute?.adminTab) return initialHashRoute.adminTab as any;
    try {
      const saved = sessionStorage.getItem('pesantren_admin_active_tab') || localStorage.getItem('pesantren_admin_active_tab');
      if (saved) return saved as any;
    } catch (e) {}
    return 'overview';
  });

  const setAdminTab = (tab: any) => {
    setAdminTabState(tab);
    try {
      sessionStorage.setItem('pesantren_admin_active_tab', tab);
      localStorage.setItem('pesantren_admin_active_tab', tab);
    } catch (e) {}
  };

  const [staffTab, setStaffTabState] = React.useState<'students' | 'history' | 'profile' | 'skck' | 'takzir_letter' | 'letters'>(() => {
    if (initialHashRoute?.staffTab) return initialHashRoute.staffTab as any;
    try {
      const saved = sessionStorage.getItem('pesantren_staff_active_tab') || localStorage.getItem('pesantren_staff_active_tab');
      if (saved) return saved as any;
    } catch (e) {}
    return 'students';
  });

  const setStaffTab = (tab: any) => {
    setStaffTabState(tab);
    try {
      sessionStorage.setItem('pesantren_staff_active_tab', tab);
      localStorage.setItem('pesantren_staff_active_tab', tab);
    } catch (e) {}
  };

  const [santriTab, setSantriTabState] = React.useState<'tagihan' | 'pelanggaran' | 'kesehatan' | 'pengumuman' | 'perizinan'>(() => {
    if (initialHashRoute?.santriTab) return initialHashRoute.santriTab as any;
    try {
      const saved = sessionStorage.getItem('pesantren_santri_active_tab') || localStorage.getItem('pesantren_santri_active_tab');
      if (saved) return saved as any;
    } catch (e) {}
    return 'tagihan';
  });

  const setSantriTab = (tab: any) => {
    setSantriTabState(tab);
    try {
      sessionStorage.setItem('pesantren_santri_active_tab', tab);
      localStorage.setItem('pesantren_santri_active_tab', tab);
    } catch (e) {}
  };

  const [showStudentCard, setShowStudentCard] = React.useState(Boolean(initialHashRoute?.showCard));

  // Sync state to URL hash
  React.useEffect(() => {
    const nextHash = getHashFromState(currentView, adminTab, staffTab, santriTab);
    const fullHash = showStudentCard && currentView === 'santri-dashboard' ? 'santri/kartu' : nextHash;
    const currentHash = window.location.hash.replace(/^#\/?/, '').trim();
    if (currentHash !== fullHash) {
      try {
        window.history.replaceState(null, '', '#' + fullHash);
      } catch (e) {
        window.location.hash = fullHash;
      }
    }
  }, [currentView, adminTab, staffTab, santriTab, showStudentCard]);

  // Listen to hash changes (back/forward or user clicking a direct hash link)
  React.useEffect(() => {
    const handleHashChange = () => {
      const parsed = parseUrlHash(window.location.hash);
      if (!parsed) return;
      if (parsed.view && parsed.view !== currentView) {
        if (parsed.view === 'admin-dashboard' && session?.role !== 'admin') {
          setIsLoginOpen(true);
          setViewState('home');
          try { window.history.replaceState(null, '', window.location.pathname); } catch (e) {}
          return;
        }
        if (parsed.view === 'staff-dashboard' && !['keamanan', 'ketertiban', 'kesehatan'].includes(session?.role || '')) {
          setIsLoginOpen(true);
          setViewState('home');
          try { window.history.replaceState(null, '', window.location.pathname); } catch (e) {}
          return;
        }
        if (parsed.view === 'santri-dashboard' && session?.role !== 'santri') {
          setIsLoginOpen(true);
          setViewState('home');
          try { window.history.replaceState(null, '', window.location.pathname); } catch (e) {}
          return;
        }
        setViewState(parsed.view);
      }
      if (parsed.adminTab) {
        setAdminTabState(parsed.adminTab as any);
      }
      if (parsed.staffTab) {
        setStaffTabState(parsed.staffTab as any);
      }
      if (parsed.santriTab) {
        setSantriTabState(parsed.santriTab as any);
      }
      if (parsed.showCard !== undefined) {
        setShowStudentCard(parsed.showCard);
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [currentView]);

  // Auto scroll to top whenever navigating to home/dashboard or switching tabs
  React.useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [currentView, adminTab, staffTab, santriTab]);

  // Enforce automatic session cleanup on tab close (via sessionStorage) and inactivity/away timeout
  React.useEffect(() => {
    // Batas waktu inaktivitas atau keluar dari aplikasi (7 hari agar sesi admin/staff di ponsel tidak terputus tiba-tiba)
    const INACTIVITY_TIMEOUT_MS = 7 * 24 * 60 * 60 * 1000;

    const recordActivity = () => {
      sessionStorage.setItem('pesantren_last_activity', Date.now().toString());
    };

    const performAutoLogout = (reason: string) => {
      setSession(null);
      sessionStorage.removeItem('pesantren_session');
      sessionStorage.removeItem('pesantren_current_view');
      sessionStorage.removeItem('pesantren_last_activity');
      sessionStorage.removeItem('pesantren_tab_hidden_at');
      localStorage.removeItem('pesantren_session');
      setView('home');
      console.log(`Auto logout triggered: ${reason}`);
    };

    const checkInactivity = () => {
      const stored = sessionStorage.getItem('pesantren_session') || localStorage.getItem('pesantren_session');
      if (!stored) return;

      const lastActivity = parseInt(sessionStorage.getItem('pesantren_last_activity') || '0', 10);
      if (lastActivity > 0 && Date.now() - lastActivity > INACTIVITY_TIMEOUT_MS) {
        performAutoLogout('Inaktivitas melebihi batas waktu sesi');
      }
    };

    // Deteksi saat pengguna kembali ke aplikasi
    const handleVisibilityChange = () => {
      if (document.hidden) {
        sessionStorage.setItem('pesantren_tab_hidden_at', Date.now().toString());
      } else {
        const stored = sessionStorage.getItem('pesantren_session') || localStorage.getItem('pesantren_session');
        if (!stored) return;

        const hiddenAt = parseInt(sessionStorage.getItem('pesantren_tab_hidden_at') || '0', 10);
        if (hiddenAt > 0 && Date.now() - hiddenAt > INACTIVITY_TIMEOUT_MS) {
          performAutoLogout('Telah lama meninggalkan aplikasi');
          return;
        }
        sessionStorage.removeItem('pesantren_tab_hidden_at');
        checkInactivity();
      }
    };

    if (!sessionStorage.getItem('pesantren_last_activity')) {
      recordActivity();
    }

    const activityEvents = ['mousedown', 'keydown', 'touchstart', 'scroll', 'click'];
    activityEvents.forEach(evt => window.addEventListener(evt, recordActivity, { passive: true }));
    document.addEventListener('visibilitychange', handleVisibilityChange);
    const intervalId = setInterval(checkInactivity, 15000);

    return () => {
      activityEvents.forEach(evt => window.removeEventListener(evt, recordActivity));
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      clearInterval(intervalId);
    };
  }, []);

  const touchStartRef = React.useRef<number | null>(null);
  const [isMouseDown, setIsMouseDown] = React.useState(false);
  const mouseDownYRef = React.useRef<number | null>(null);

  // Unified loader setup
  const loadLocalDatabase = () => {
    const getOrSet = (key: string, initialData: any) => {
      try {
        const stored = localStorage.getItem(key);
        if (!stored) {
          localStorage.setItem(key, JSON.stringify(initialData));
          return initialData;
        }
        return JSON.parse(stored);
      } catch (e) {
        console.error(`Failed to parse localStorage for key: ${key}. Resetting to initial data.`, e);
        try {
          localStorage.setItem(key, JSON.stringify(initialData));
        } catch (setErr) {
          console.error("Failed to set localStorage", setErr);
        }
        return initialData;
      }
    };

    const deletedNewsIds = getDeletedIdsSet('news');
    const loadedNews = getOrSet('pesantren_news', []).filter((n: any) => n && n.id && !deletedNewsIds.has(n.id));
    setNews(loadedNews);
    
    // Pastikan maklumat yang dihapus admin tidak dimuat kembali
    const deletedAnnIds = getDeletedIdsSet('announcements');
    let loadedAnn = getOrSet('pesantren_announcements', []).filter((a: any) => a && a.id && !deletedAnnIds.has(a.id));
    setAnnouncements(loadedAnn);
    
    // Ensure uppercase names in PPDB
    const deletedPpdbIds = getDeletedIdsSet('ppdb');
    let loadedPpdb = getOrSet('pesantren_ppdb', []);
    if (!Array.isArray(loadedPpdb)) {
      loadedPpdb = [];
    }
    const mappedPpdb = loadedPpdb.filter((p: any) => p && p.id && !deletedPpdbIds.has(p.id)).map((p: any) => {
      if (!p) return null;
      return {
        ...p,
        fullName: (p.fullName || '').toUpperCase(),
        parentName: (p.parentName || '').toUpperCase(),
        fatherName: (p.fatherName || '').toUpperCase(),
        motherName: (p.motherName || '').toUpperCase(),
      };
    }).filter(Boolean);
    setPpdbList(mappedPpdb);

    // Load & Normalize Rooms FIRST so student room assignments can be validated against valid room names
    const deletedRoomIds = getDeletedIdsSet('rooms');
    let loadedRooms = getOrSet('pesantren_rooms', []).filter((r: any) => r && r.id && !deletedRoomIds.has(r.id));
    if (!Array.isArray(loadedRooms)) {
      loadedRooms = [];
    }
    let roomsModified = false;
    loadedRooms = loadedRooms.map((r: any) => {
      if (!r) return r;
      let cleanName = (r.name || '').replace(/^Kamar\s+/i, '').trim();
      if (cleanName !== r.name) {
        roomsModified = true;
      }
      return {
        ...r,
        name: cleanName
      };
    });

    const validMaleRooms = loadedRooms.filter((r: any) => r && r.gender === 'Laki-laki').map((r: any) => r.name);
    const validFemaleRooms = loadedRooms.filter((r: any) => r && r.gender === 'Perempuan').map((r: any) => r.name);

    if (roomsModified) {
      try {
        localStorage.setItem('pesantren_rooms', JSON.stringify(loadedRooms));
      } catch (err) {}
    }
    setRooms(loadedRooms);

    // Students (Strictly active students, exclude alumni & deleted)
    const deletedStudentIds = getDeletedIdsSet('students');
    let rawLoadedStudents = getOrSet('pesantren_students', []);
    if (!Array.isArray(rawLoadedStudents)) {
      rawLoadedStudents = [];
    }
    let loadedStudents = rawLoadedStudents.filter((s: any) => s && s.id && !deletedStudentIds.has(s.id) && s.status !== 'Alumni');

    if (isLocalDataRecentlyChanged('students', 15000)) {
      setStudents(loadedStudents);
    } else {
      const seenNis = new Set<string>();
      let maleRoomIdx = 0;
      let femaleRoomIdx = 0;

      const processedStudents = loadedStudents.map((s: any) => {
        if (!s) return null;
        let currentNis = (s.nis || '').trim();
        let currentKamar = (s.kamar || '').replace(/^Kamar\s+/i, '').trim();

        // Only auto-assign room when empty on Aktif students (never overwrite custom/edited room names)
        if (s.status === 'Aktif' && !currentKamar) {
          if (s.gender === 'Perempuan') {
            currentKamar = validFemaleRooms.length > 0
              ? validFemaleRooms[femaleRoomIdx++ % validFemaleRooms.length]
              : 'Az-Zahra 1';
          } else {
            currentKamar = validMaleRooms.length > 0
              ? validMaleRooms[maleRoomIdx++ % validMaleRooms.length]
              : 'Al-Ghazali 1';
          }
        }

        // Only auto-generate 4-digit NIS if completely missing/UNTITLED; keep user-edited NIS intact
        if (!currentNis || currentNis === 'UNTITLED') {
          let seq = 1;
          while (seenNis.has(String(seq).padStart(4, '0'))) seq++;
          currentNis = String(seq).padStart(4, '0');
        }
        seenNis.add(currentNis);

        const rawMadrasah = s.classMadrasah !== undefined ? s.classMadrasah : s.classPagi;
        const rawFormal = s.classFormal !== undefined ? s.classFormal : s.classSore;

        let finalClassMadrasah = rawMadrasah !== undefined ? String(rawMadrasah).trim() : '';
        let finalClassFormal = rawFormal !== undefined ? String(rawFormal).trim() : '';

        if (rawMadrasah === undefined && !finalClassMadrasah && s.class) {
          if (/MI|Diniyah|MTs\s*Diniyah|Madrasah/i.test(s.class)) {
            const miMatch = s.class.match(/(\d+[A-Za-z]?\s*(?:MI|Diniyah|MTs)[^•]*)/i);
            if (miMatch && miMatch[1]) finalClassMadrasah = miMatch[1].trim();
          }
        }

        if (rawFormal === undefined && !finalClassFormal && s.class) {
          if (/SMP|MTS\s*Formal|SMA|MA\b|SMK|SD|Wustha|Ulya/i.test(s.class)) {
            const formMatch = s.class.match(/((?:VII|VIII|IX|X|XI|XII|\d+)\s*(?:SMP|MTS|SMA|MA|SMK|SD|Wustha|Ulya)(?:\s*Formal)?)/i);
            if (formMatch && formMatch[1]) finalClassFormal = formMatch[1].trim();
          }
        }

        const resolvedJenjang = resolveStudentJenjang({
          classFormal: finalClassFormal,
          classMadrasah: finalClassMadrasah,
          jenjangPendidikan: s.jenjangPendidikan
        });

        const formalActive = finalClassFormal && !isGraduatedOrEmptyLevel(finalClassFormal);
        const madrasahActive = finalClassMadrasah && !isGraduatedOrEmptyLevel(finalClassMadrasah);
        const compositeClass = (formalActive && madrasahActive)
          ? `${finalClassFormal} • ${finalClassMadrasah}`
          : (madrasahActive ? finalClassMadrasah : (formalActive ? finalClassFormal : (finalClassFormal || finalClassMadrasah || s.class || '-')));

        return {
          ...s,
          nis: currentNis,
          kamar: currentKamar,
          classMadrasah: finalClassMadrasah,
          classPagi: finalClassMadrasah,
          classFormal: finalClassFormal,
          classSore: finalClassFormal,
          jenjangPendidikan: resolvedJenjang,
          class: compositeClass,
          fullName: (s.fullName || '').trim(),
          parentName: (s.parentName || '').trim(),
          fatherName: (s.fatherName || '').trim(),
          motherName: (s.motherName || '').trim(),
          guardianName: s.guardianName ? s.guardianName.trim() : undefined,
        };
      }).filter(Boolean);

      safeSetLocalStorage('pesantren_students', processedStudents);
      setStudents(processedStudents);
    }

    const deletedBillIds = getDeletedIdsSet('bills');
    setBills(getOrSet('pesantren_bills', []).filter((b: any) => b && b.id && !deletedBillIds.has(b.id)));

    const deletedDonationIds = getDeletedIdsSet('donations');
    const localDonations = getOrSet('pesantren_donations', []);
    setDonations(Array.isArray(localDonations) ? localDonations.filter((d: any) => d && d.id && !deletedDonationIds.has(d.id)) : []);

    // Clean alumni & expenses of deleted records on boot
    try {
      const delAlm = getDeletedIdsSet('alumni');
      const rawAlm = localStorage.getItem('pesantren_alumni');
      if (rawAlm) {
        const parsedAlm = JSON.parse(rawAlm);
        if (Array.isArray(parsedAlm)) {
          localStorage.setItem('pesantren_alumni', JSON.stringify(parsedAlm.filter((a: any) => a && a.id && !delAlm.has(a.id))));
        }
      }
      const delExp = getDeletedIdsSet('expenses');
      const rawExp = localStorage.getItem('pesantren_financial_expenses');
      if (rawExp) {
        const parsedExp = JSON.parse(rawExp);
        if (Array.isArray(parsedExp)) {
          localStorage.setItem('pesantren_financial_expenses', JSON.stringify(parsedExp.filter((e: any) => e && e.id && !delExp.has(e.id))));
        }
      }
    } catch (e) {}
    
    // Synchronize rekening list: Only use real accounts saved by admin, never inject fake dummy accounts
    const loadedSettings = getOrSet('pesantren_settings', DEFAULT_SETTINGS);
    let existingReks = Array.isArray(loadedSettings.rekeningList) ? loadedSettings.rekeningList : [];
    // If existing accounts were the legacy unconfigured placeholder accounts, clear them
    if (existingReks.length > 0 && existingReks.some((r: any) => r.id === 'rek-1' && r.accountNumber === '718290182' && r.accountName === 'BEND. PONPES AL-ASYARIYAH')) {
      existingReks = [];
      try {
        localStorage.setItem('pesantren_settings', JSON.stringify({ ...loadedSettings, rekeningList: [] }));
      } catch (e) {}
    }
    const mergedSettings = {
      ...DEFAULT_SETTINGS,
      ...loadedSettings,
      rekeningList: existingReks
    };
    const adjustedSettings = autoAdjustPpdbSettings(mergedSettings);
    setSettings(adjustedSettings);
  };

  // Trigger loading & initialization on Component Mount & listen for multi-tab storage & Supabase Realtime sync
  React.useEffect(() => {
    loadLocalDatabase();

    let realtimeChannel: any = null;
    let intervalId: any = null;

    const getLocal = <T,>(key: string, fallback: T): T => {
      try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
      } catch {
        return fallback;
      }
    };

    // Dedicated server-level sync for settings, PPDB, and students across all devices
    const syncServerSettings = async () => {
      try {
        await loadServerDeletedIds();

        // Immediately purge any deleted items from memory state and storage
        const delStd = getDeletedIdsSet('students');
        const delBill = getDeletedIdsSet('bills');
        const delNews = getDeletedIdsSet('news');
        const delAnn = getDeletedIdsSet('announcements');
        const delPpdb = getDeletedIdsSet('ppdb');
        const delRooms = getDeletedIdsSet('rooms');
        const delAlm = getDeletedIdsSet('alumni');
        const delExp = getDeletedIdsSet('expenses');
        const delDonations = getDeletedIdsSet('donations');

        setStudents(prev => {
          const filtered = prev.filter(s => s && s.id && !delStd.has(s.id) && s.status !== 'Alumni' && s.status !== 'Berhenti' && !s.status?.toLowerCase().includes('alumni'));
          try { localStorage.setItem('pesantren_students', JSON.stringify(filtered)); } catch (e) {}
          return filtered;
        });
        setBills(prev => {
          const filtered = prev.filter(b => b && b.id && !delBill.has(b.id));
          try { localStorage.setItem('pesantren_bills', JSON.stringify(filtered)); } catch (e) {}
          return filtered;
        });
        setNews(prev => {
          const filtered = prev.filter(n => n && n.id && !delNews.has(n.id));
          try { localStorage.setItem('pesantren_news', JSON.stringify(filtered)); } catch (e) {}
          return filtered;
        });
        setAnnouncements(prev => {
          const filtered = prev.filter(a => a && a.id && !delAnn.has(a.id));
          try { localStorage.setItem('pesantren_announcements', JSON.stringify(filtered)); } catch (e) {}
          return filtered;
        });
        setPpdbList(prev => {
          const filtered = prev.filter(p => p && p.id && !delPpdb.has(p.id));
          try { localStorage.setItem('pesantren_ppdb', JSON.stringify(filtered)); } catch (e) {}
          return filtered;
        });
        setRooms(prev => {
          const filtered = prev.filter(r => r && r.id && !delRooms.has(r.id));
          try { localStorage.setItem('pesantren_rooms', JSON.stringify(filtered)); } catch (e) {}
          return filtered;
        });

        // Also strictly purge deleted alumni and expenses from localStorage
        try {
          const rawAlm = localStorage.getItem('pesantren_alumni');
          if (rawAlm) {
            const parsedAlm = JSON.parse(rawAlm);
            if (Array.isArray(parsedAlm)) {
              const filteredAlm = parsedAlm.filter((a: any) => a && a.id && !delAlm.has(a.id) && !delStd.has(a.id));
              localStorage.setItem('pesantren_alumni', JSON.stringify(filteredAlm));
            }
          }
          const rawExp = localStorage.getItem('pesantren_financial_expenses');
          if (rawExp) {
            const parsedExp = JSON.parse(rawExp);
            if (Array.isArray(parsedExp)) {
              const filteredExp = parsedExp.filter((e: any) => e && e.id && !delExp.has(e.id));
              localStorage.setItem('pesantren_financial_expenses', JSON.stringify(filteredExp));
            }
          }
        } catch (e) {}

        const currentLocal = getLocal<PortalSettings>('pesantren_settings', DEFAULT_SETTINGS);
        const lastModStr = localStorage.getItem('pesantren_settings_last_modified');
        const lastModTime = lastModStr ? parseInt(lastModStr, 10) : 0;
        const isLocallyModifiedRecently = (Date.now() - lastModTime < 20000) || isLocalDataRecentlyChanged('settings', 20000);

        if (isLocallyModifiedRecently) {
          // If locally changed recently, push local settings to server rather than overwriting
          fetch('/api/settings', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(currentLocal)
          }).catch(e => console.warn('Push recent local settings to server error:', e));
        } else {
          const res = await fetch('/api/settings');
          if (res.ok) {
            const json = await res.json();
            if (json && json.success && json.settings) {
              const remoteSettings = json.settings;
              const localUpdatedAt = Number(currentLocal.updatedAt || 0);
              const remoteUpdatedAt = Number(remoteSettings.updatedAt || 0);
              if (localUpdatedAt > 0 && remoteUpdatedAt > 0 && localUpdatedAt > remoteUpdatedAt) {
                fetch('/api/settings', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify(currentLocal)
                }).catch(() => {});
              } else {
                const mergedSettings: PortalSettings = {
                  ...DEFAULT_SETTINGS,
                  ...currentLocal,
                  ...remoteSettings,
                  ppdbOpen: typeof remoteSettings.ppdbOpen === 'boolean' ? remoteSettings.ppdbOpen : (typeof currentLocal.ppdbOpen === 'boolean' ? currentLocal.ppdbOpen : DEFAULT_SETTINGS.ppdbOpen),
                  ppdbStartDate: remoteSettings.ppdbStartDate !== undefined ? remoteSettings.ppdbStartDate : (currentLocal.ppdbStartDate || ''),
                  ppdbEndDate: remoteSettings.ppdbEndDate !== undefined ? remoteSettings.ppdbEndDate : (currentLocal.ppdbEndDate || ''),
                };
                const adjusted = autoAdjustPpdbSettings(mergedSettings);
                setSettings(adjusted);
                localStorage.setItem('pesantren_settings', JSON.stringify(adjusted));

                if (Array.isArray(adjusted.availableFormalClasses) && adjusted.availableFormalClasses.length > 0) {
                  setAvailableFormalClasses(adjusted.availableFormalClasses);
                  localStorage.setItem('pesantren_available_formal_classes', JSON.stringify(adjusted.availableFormalClasses));
                }
                if (Array.isArray(adjusted.availableMadrasahClasses) && adjusted.availableMadrasahClasses.length > 0) {
                  setAvailableMadrasahClasses(adjusted.availableMadrasahClasses);
                  localStorage.setItem('pesantren_available_madrasah_classes', JSON.stringify(adjusted.availableMadrasahClasses));
                }
              }
            }
          }
        }
      } catch (e) {
        // network or server error handled gracefully
      }

      // Sync PPDB from server across devices
      try {
        if (isLocalDataRecentlyChanged('ppdb', 15000)) {
          const deletedIds = getDeletedIdsSet('ppdb');
          const cleanLocalPpdb = getLocal<PCSBRegistration[]>('pesantren_ppdb', []).filter(p => p && p.id && !deletedIds.has(p.id));
          fetch('/api/ppdb?replace=true', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(cleanLocalPpdb)
          }).catch(() => {});
        } else {
          const ppdbRes = await fetch('/api/ppdb');
          if (ppdbRes.ok) {
            const ppdbJson = await ppdbRes.json();
            if (ppdbJson && ppdbJson.success && Array.isArray(ppdbJson.ppdb)) {
              let deletedIds: Set<string>;
              try {
                const rawDeleted = JSON.parse(localStorage.getItem('pesantren_deleted_ppdb_ids') || '[]');
                const rawArchive = JSON.parse(localStorage.getItem('pesantren_ppdb_archive') || '[]');
                const archiveIds = Array.isArray(rawArchive) ? rawArchive.map((a: any) => a.id) : [];
                deletedIds = new Set([...rawDeleted, ...archiveIds, ...Array.from(getDeletedIdsSet('ppdb'))]);
              } catch {
                deletedIds = getDeletedIdsSet('ppdb');
              }

              const serverPpdb = ppdbJson.ppdb.filter((p: any) => p && p.id && !deletedIds.has(p.id));
              const rawLocalPpdb = getLocal<PCSBRegistration[]>('pesantren_ppdb', []);
              const localPpdb = rawLocalPpdb.filter(p => p && p.id && !deletedIds.has(p.id));

              const serverIds = new Set(serverPpdb.map((p: any) => p.id));
              const unsynced = localPpdb.filter(p => p && p.id && !serverIds.has(p.id) && !deletedIds.has(p.id));
              if (unsynced.length > 0 && serverPpdb.length > 0) {
                unsynced.forEach(item => {
                  fetch('/api/ppdb', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(item)
                  }).catch(() => {});
                });
                const merged = [...serverPpdb, ...unsynced];
                setPpdbList(merged);
                safeSetLocalStorage('pesantren_ppdb', merged);
              } else if (serverPpdb.length > 0 || localPpdb.length === 0) {
                setPpdbList(serverPpdb);
                safeSetLocalStorage('pesantren_ppdb', serverPpdb);
              } else if (localPpdb.length > 0 && serverPpdb.length === 0) {
                fetch('/api/ppdb', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify(localPpdb)
                }).catch(() => {});
              }
            }
          }
        }
      } catch (e) {}

      // Sync PPDB Archive from server across devices
      try {
        const archRes = await fetch('/api/ppdb-archive');
        if (archRes.ok) {
          const archJson = await archRes.json();
          if (archJson && archJson.success && Array.isArray(archJson.archive)) {
            const serverArchive = archJson.archive;
            const localArchive = getLocal<any[]>('pesantren_ppdb_archive', []);
            if (serverArchive.length > 0) {
              const map = new Map<string, any>();
              localArchive.forEach(item => { if (item && item.id) map.set(item.id, item); });
              serverArchive.forEach((item: any) => { if (item && item.id) map.set(item.id, item); });
              const merged = Array.from(map.values());
              safeSetLocalStorage('pesantren_ppdb_archive', merged);
            } else if (localArchive.length > 0) {
              fetch('/api/ppdb-archive', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(localArchive)
              }).catch(() => {});
            }
          }
        }
      } catch (e) {}

      // Sync Students from server across devices
      try {
        const localStd = getLocal<Student[]>('pesantren_students', []);
        const deletedStdIds = getDeletedIdsSet('students');

        if (isLocalDataRecentlyChanged('students', 15000)) {
          const cleanLocal = localStd.filter(s => s && s.id && !deletedStdIds.has(s.id) && s.status !== 'Alumni' && s.status !== 'Berhenti');
          fetch('/api/students', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(cleanLocal)
          }).catch(e => console.warn('Push recent local students to server error:', e));
        } else {
          const stdRes = await fetch('/api/students');
          if (stdRes.ok) {
            const stdJson = await stdRes.json();
            if (stdJson && stdJson.success && Array.isArray(stdJson.students)) {
              const serverStd = stdJson.students
                .filter((s: any) => s && s.id && !deletedStdIds.has(s.id) && s.status !== 'Alumni' && s.status !== 'Berhenti')
                .map((s: any) => ({
                  ...s,
                  jenjangPendidikan: resolveStudentJenjang(s)
                }));

              if (serverStd.length > 0) {
                setStudents(serverStd);
                safeSetLocalStorage('pesantren_students', serverStd);
              } else if (localStd.length > 0 && isLocalDataRecentlyChanged('students', 15000)) {
                const cleanLocal = localStd.filter(s => s && s.id && !deletedStdIds.has(s.id) && s.status !== 'Alumni' && s.status !== 'Berhenti');
                if (cleanLocal.length > 0) {
                  fetch('/api/students', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(cleanLocal)
                  }).catch(() => {});
                }
              }
            }
          }
        }
      } catch (e) {}

      // Sync Bills from server across devices
      try {
        const localBills = getLocal<Bill[]>('pesantren_bills', []);
        const deletedBillIds = getDeletedIdsSet('bills');

        if (isLocalDataRecentlyChanged('bills', 15000)) {
          const cleanLocalBills = localBills.filter(b => b && b.id && !deletedBillIds.has(b.id));
          fetch('/api/bills', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(cleanLocalBills)
          }).catch(e => console.warn('Push recent local bills to server error:', e));
        } else {
          const billsRes = await fetch('/api/bills');
          if (billsRes.ok) {
            const billsJson = await billsRes.json();
            if (billsJson && billsJson.success && Array.isArray(billsJson.bills)) {
              const serverBills = billsJson.bills.filter((b: any) => b && b.id && !deletedBillIds.has(b.id));
              if (serverBills.length > 0 || localBills.length === 0) {
                setBills(serverBills);
                safeSetLocalStorage('pesantren_bills', serverBills);
              } else if (localBills.length > 0 && isLocalDataRecentlyChanged('bills', 15000)) {
                const cleanLocal = localBills.filter(b => b && b.id && !deletedBillIds.has(b.id));
                if (cleanLocal.length > 0) {
                  fetch('/api/bills', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(cleanLocal)
                  }).catch(() => {});
                }
              }
            }
          }
        }
      } catch (e) {}

      // Sync Rooms from server across devices
      try {
        const localRooms = getLocal<Room[]>('pesantren_rooms', []);
        const deletedRoomIds = getDeletedIdsSet('rooms');
        if (isLocalDataRecentlyChanged('rooms', 15000)) {
          const cleanLocalRooms = localRooms.filter(r => r && r.id && !deletedRoomIds.has(r.id));
          fetch('/api/rooms', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(cleanLocalRooms)
          }).catch(() => {});
        } else {
          const rmRes = await fetch('/api/rooms');
          if (rmRes.ok) {
            const rmJson = await rmRes.json();
            if (rmJson && rmJson.success && Array.isArray(rmJson.rooms)) {
              const serverRooms = rmJson.rooms.filter((r: any) => r && r.id && !deletedRoomIds.has(r.id));
              if (serverRooms.length > 0) {
                setRooms(serverRooms);
                safeSetLocalStorage('pesantren_rooms', serverRooms);
              }
            }
          }
        }
      } catch (e) {}

      // Sync News & Announcements from server across devices
      try {
        const deletedNewsIds = getDeletedIdsSet('news');
        if (isLocalDataRecentlyChanged('news', 15000)) {
          const cleanLocalNews = getLocal<News[]>('pesantren_news', []).filter(n => n && n.id && !deletedNewsIds.has(n.id));
          fetch('/api/news', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(cleanLocalNews)
          }).catch(() => {});
        } else {
          const nRes = await fetch('/api/news');
          if (nRes.ok) {
            const nJson = await nRes.json();
            if (nJson && nJson.success && Array.isArray(nJson.news)) {
              const serverNews = nJson.news.filter((n: any) => n && n.id && !deletedNewsIds.has(n.id));
              if (serverNews.length > 0) {
                setNews(serverNews);
                safeSetLocalStorage('pesantren_news', serverNews);
              }
            }
          }
        }
      } catch (e) {}

      try {
        const deletedAnnIds = getDeletedIdsSet('announcements');
        if (isLocalDataRecentlyChanged('announcements', 15000)) {
          const cleanLocalAnn = getLocal<Announcement[]>('pesantren_announcements', []).filter(a => a && a.id && !deletedAnnIds.has(a.id));
          fetch('/api/announcements', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(cleanLocalAnn)
          }).catch(() => {});
        } else {
          const aRes = await fetch('/api/announcements');
          if (aRes.ok) {
            const aJson = await aRes.json();
            if (aJson && aJson.success && Array.isArray(aJson.announcements)) {
              const serverAnn = aJson.announcements.filter((a: any) => a && a.id && !deletedAnnIds.has(a.id));
              if (serverAnn.length > 0) {
                setAnnouncements(serverAnn);
                safeSetLocalStorage('pesantren_announcements', serverAnn);
              }
            }
          }
        }
      } catch (e) {}

      // Sync Alumni from server across devices (separated database)
      try {
        const localAlumni = getLocal<Student[]>('pesantren_alumni', []);
        const deletedAlumniIds = getDeletedIdsSet('alumni');

        if (isLocalDataRecentlyChanged('alumni', 15000)) {
          const cleanLocalAlumni = localAlumni.filter(a => a && a.id && !deletedAlumniIds.has(a.id));
          fetch('/api/alumni', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ replace: true, alumni: cleanLocalAlumni })
          }).catch(() => {});
        } else {
          const almRes = await fetch('/api/alumni');
          if (almRes.ok) {
            const almJson = await almRes.json();
            if (almJson && almJson.success && Array.isArray(almJson.alumni)) {
              const serverAlumni = almJson.alumni.filter((a: any) => a && a.id && !deletedAlumniIds.has(a.id));
              if (serverAlumni.length > 0 || localAlumni.length === 0) {
                safeSetLocalStorage('pesantren_alumni', serverAlumni);
              }
            }
          }
        }
      } catch (e) {}

      // Sync Financial Expenses from server across devices
      try {
        const localExpenses = getLocal<any[]>('pesantren_financial_expenses', []);
        const deletedExpIds = getDeletedIdsSet('expenses');

        if (isLocalDataRecentlyChanged('expenses', 15000)) {
          const cleanLocalExp = localExpenses.filter(e => e && e.id && !deletedExpIds.has(e.id));
          fetch('/api/financial-expenses', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ replace: true, expenses: cleanLocalExp })
          }).catch(() => {});
        } else {
          const expRes = await fetch('/api/financial-expenses');
          if (expRes.ok) {
            const expJson = await expRes.json();
            if (expJson && expJson.success && Array.isArray(expJson.expenses)) {
              const serverExpenses = expJson.expenses.filter((e: any) => e && e.id && !deletedExpIds.has(e.id));
              if (serverExpenses.length > 0 || localExpenses.length === 0) {
                safeSetLocalStorage('pesantren_financial_expenses', serverExpenses);
              }
            }
          }
        }
      } catch (e) {}

      // Sync Staff Users from server across devices
      try {
        const deletedStaffIds = getDeletedIdsSet('staff_users');
        if (isLocalDataRecentlyChanged('staff_users', 15000)) {
          const localStaff = getLocal<any[]>('pesantren_staff_users', []).filter(u => u && (!u.id || !deletedStaffIds.has(u.id)));
          fetch('/api/staff-users?replace=true', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(localStaff)
          }).catch(() => {});
        } else {
          const staffRes = await fetch('/api/staff-users');
          if (staffRes.ok) {
            const staffJson = await staffRes.json();
            if (staffJson && staffJson.success && Array.isArray(staffJson.staffUsers)) {
              const serverUsers = staffJson.staffUsers.filter((u: any) => u && (!u.id || !deletedStaffIds.has(u.id)));
              if (serverUsers.length > 0) {
                serverUsers.forEach((u: any) => {
                  if (u && u.email) {
                    const resolvedName = u.fullName || u.name;
                    if (resolvedName) {
                      localStorage.setItem('staff_custom_name_' + u.email.toLowerCase(), resolvedName);
                      if (u.role === 'admin') {
                        localStorage.setItem('admin_custom_name_' + u.email.toLowerCase(), resolvedName);
                      }
                    }
                  }
                });
                safeSetLocalStorage('pesantren_staff_users', serverUsers);

                const currentSess = getLocal<any>('pesantren_session', null);
                if (currentSess && currentSess.email) {
                  const matched = serverUsers.find((u: any) => u.email.toLowerCase() === currentSess.email.toLowerCase());
                  if (matched && (matched.fullName || matched.name) && currentSess.fullName !== (matched.fullName || matched.name)) {
                    const updatedSess = { ...currentSess, fullName: matched.fullName || matched.name };
                    setSession(updatedSess);
                    safeSetLocalStorage('pesantren_session', updatedSess);
                  }
                }
                window.dispatchEvent(new Event('pesantren_staff_users_updated'));
              }
            }
          }
        }
      } catch (e) {}

      // Sync Staff Configs (names, templates, signatures, stamps) across devices
      try {
        const configRes = await fetch('/api/staff-configs');
        if (configRes.ok) {
          const configJson = await configRes.json();
          if (configJson && configJson.success && configJson.configs) {
            const configs = configJson.configs;
            (['keamanan', 'ketertiban', 'kesehatan'] as const).forEach(dept => {
              if (configs[dept]) {
                const existing = getLocal<any>(`${dept}_config`, {});
                const merged = { ...existing, ...configs[dept] };
                safeSetLocalStorage(`${dept}_config`, merged);
                if (merged.name) {
                  localStorage.setItem(`staff_custom_name_${dept}@alasyariyah.sch.id`, merged.name);
                }
              }
            });
            window.dispatchEvent(new Event('staff_configs_updated'));
          }
        }
      } catch (e) {}

      // Sync Donations from server across devices
      try {
        const delDonations = getDeletedIdsSet('donations');
        if (isLocalDataRecentlyChanged('donations', 15000)) {
          const localDonations = getLocal<DonationRecord[]>('pesantren_donations', []).filter(d => d && d.id && !delDonations.has(d.id));
          fetch('/api/donations', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ replace: true, donations: localDonations })
          }).catch(() => {});
        } else {
          const donRes = await fetch('/api/donations');
          if (donRes.ok) {
            const donJson = await donRes.json();
            if (donJson && donJson.success && Array.isArray(donJson.donations)) {
              const serverDonations = donJson.donations.filter((d: any) => d && d.id && !delDonations.has(d.id));
              if (serverDonations.length > 0 || getLocal<DonationRecord[]>('pesantren_donations', []).length === 0) {
                setDonations(serverDonations);
                safeSetLocalStorage('pesantren_donations', serverDonations);
              }
            }
          }
        }
      } catch (e) {}

      // Sync Academic Events from server across devices
      try {
        const delEvents = getDeletedIdsSet('events');
        if (isLocalDataRecentlyChanged('events', 15000)) {
          const localEvents = getLocal<any[]>('pesantren_events', []).filter(ev => ev && ev.id && !delEvents.has(ev.id));
          fetch('/api/events', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(localEvents)
          }).catch(() => {});
        } else {
          const evRes = await fetch('/api/events');
          if (evRes.ok) {
            const evJson = await evRes.json();
            if (evJson && evJson.success && Array.isArray(evJson.events)) {
              const serverEvents = evJson.events.filter((ev: any) => ev && ev.id && !delEvents.has(ev.id));
              if (serverEvents.length > 0) {
                safeSetLocalStorage('pesantren_events', serverEvents);
              }
            }
          }
        }
      } catch (e) {}
    };

    const refreshCloudData = async () => {
      // Always sync server settings first so all devices receive PPDB status updates
      await syncServerSettings();

      if (!isSupabaseConfigured()) return;
      try {

        const currentLocalNews = getLocal<News[]>('pesantren_news', []);
        const remoteNews = await syncNewsWithSupabase(currentLocalNews);
        if (Array.isArray(remoteNews)) {
          setNews(remoteNews);
          localStorage.setItem('pesantren_news', JSON.stringify(remoteNews));
        }

        const currentLocalAnn = getLocal<Announcement[]>('pesantren_announcements', []);
        const remoteAnn = await syncAnnouncementsWithSupabase(currentLocalAnn);
        if (Array.isArray(remoteAnn)) {
          setAnnouncements(remoteAnn);
          localStorage.setItem('pesantren_announcements', JSON.stringify(remoteAnn));
        }

        const currentLocalStudents = getLocal<Student[]>('pesantren_students', []);
        const remoteStudents = await syncStudentsWithSupabase(currentLocalStudents);
        if (Array.isArray(remoteStudents)) {
          setStudents(remoteStudents);
          localStorage.setItem('pesantren_students', JSON.stringify(remoteStudents));
        }

        const currentLocalPpdb = getLocal<PCSBRegistration[]>('pesantren_ppdb', []);
        const remotePpdb = await syncPpdbWithSupabase(currentLocalPpdb);
        if (Array.isArray(remotePpdb)) {
          setPpdbList(remotePpdb);
          localStorage.setItem('pesantren_ppdb', JSON.stringify(remotePpdb));
        }

        const currentLocalRooms = getLocal<Room[]>('pesantren_rooms', []);
        const remoteRooms = await syncRoomsWithSupabase(currentLocalRooms);
        if (Array.isArray(remoteRooms)) {
          setRooms(remoteRooms);
          localStorage.setItem('pesantren_rooms', JSON.stringify(remoteRooms));
        }

        const currentLocalBills = getLocal<Bill[]>('pesantren_bills', []);
        const remoteBills = await syncBillsWithSupabase(currentLocalBills);
        if (Array.isArray(remoteBills)) {
          setBills(remoteBills);
          localStorage.setItem('pesantren_bills', JSON.stringify(remoteBills));
        }

        const currentLocalSettings = getLocal<PortalSettings>('pesantren_settings', DEFAULT_SETTINGS);
        const lastModCloudStr = localStorage.getItem('pesantren_settings_last_modified');
        const lastModCloudTime = lastModCloudStr ? parseInt(lastModCloudStr, 10) : 0;
        if (!isLocalDataRecentlyChanged('settings', 20000) && (Date.now() - lastModCloudTime >= 20000)) {
          const remoteSettings = await syncSettingsWithSupabase(currentLocalSettings);
          if (remoteSettings) {
            const mergedSettings: PortalSettings = {
              ...DEFAULT_SETTINGS,
              ...currentLocalSettings,
              ...remoteSettings,
              ppdbOpen: typeof remoteSettings.ppdbOpen === 'boolean' ? remoteSettings.ppdbOpen : (typeof currentLocalSettings.ppdbOpen === 'boolean' ? currentLocalSettings.ppdbOpen : DEFAULT_SETTINGS.ppdbOpen),
              ppdbStartDate: remoteSettings.ppdbStartDate !== undefined ? remoteSettings.ppdbStartDate : (currentLocalSettings.ppdbStartDate || ''),
              ppdbEndDate: remoteSettings.ppdbEndDate !== undefined ? remoteSettings.ppdbEndDate : (currentLocalSettings.ppdbEndDate || ''),
            };
            const adjusted = autoAdjustPpdbSettings(mergedSettings);
            setSettings(adjusted);
            localStorage.setItem('pesantren_settings', JSON.stringify(adjusted));

            if (Array.isArray(adjusted.availableFormalClasses) && adjusted.availableFormalClasses.length > 0) {
              setAvailableFormalClasses(adjusted.availableFormalClasses);
              localStorage.setItem('pesantren_available_formal_classes', JSON.stringify(adjusted.availableFormalClasses));
            }
            if (Array.isArray(adjusted.availableMadrasahClasses) && adjusted.availableMadrasahClasses.length > 0) {
              setAvailableMadrasahClasses(adjusted.availableMadrasahClasses);
              localStorage.setItem('pesantren_available_madrasah_classes', JSON.stringify(adjusted.availableMadrasahClasses));
            }
          }
        }

        // Sinkronisasi data Akun Pengurus & Hak Akses (staff_users)
        const currentLocalStaff = getLocal<any[]>('pesantren_staff_users', []);
        const remoteStaff = await syncStaffUsersWithSupabase(currentLocalStaff);
        if (Array.isArray(remoteStaff) && remoteStaff.length > 0) {
          localStorage.setItem('pesantren_staff_users', JSON.stringify(remoteStaff));
          window.dispatchEvent(new Event('pesantren_staff_users_updated'));
        }

        // Sinkronisasi data Master Kelas & Sekolah (Formal & Madrasah Diniyah)
        const currentLocalFormal = getLocal<string[]>('pesantren_available_formal_classes', availableFormalClasses);
        const currentLocalMadrasah = getLocal<string[]>('pesantren_available_madrasah_classes', availableMadrasahClasses);
        const remoteClasses = await syncMasterClassesWithSupabase({
          formal: currentLocalFormal,
          madrasah: currentLocalMadrasah
        });
        if (remoteClasses) {
          if (Array.isArray(remoteClasses.formal) && remoteClasses.formal.length > 0) {
            setAvailableFormalClasses(remoteClasses.formal);
            localStorage.setItem('pesantren_available_formal_classes', JSON.stringify(remoteClasses.formal));
          }
          if (Array.isArray(remoteClasses.madrasah) && remoteClasses.madrasah.length > 0) {
            setAvailableMadrasahClasses(remoteClasses.madrasah);
            localStorage.setItem('pesantren_available_madrasah_classes', JSON.stringify(remoteClasses.madrasah));
          }
        }

        // Sinkronisasi Alumni ke tabel 'alumni' di Supabase (Terpisah dari santri aktif)
        const currentLocalAlumni = getLocal<any[]>('pesantren_alumni', []);
        const remoteAlumni = await syncAlumniWithSupabase(currentLocalAlumni);
        if (Array.isArray(remoteAlumni)) {
          localStorage.setItem('pesantren_alumni', JSON.stringify(remoteAlumni));
        }

        // Sinkronisasi Catatan Pengeluaran Kas (financial_expenses)
        const currentLocalExpenses = getLocal<any[]>('pesantren_financial_expenses', []);
        const remoteExpenses = await syncExpensesWithSupabase(currentLocalExpenses);
        if (Array.isArray(remoteExpenses)) {
          localStorage.setItem('pesantren_financial_expenses', JSON.stringify(remoteExpenses));
        }
      } catch (err) {
        console.error("Supabase cloud sync error:", err);
      }
    };

    const setupSupabaseAndSync = async () => {
      // 1. Check server-side config if local not set
      await initSupabaseFromRemoteConfig();

      // 2. Perform initial sync
      await refreshCloudData();

      // 3. Setup realtime WebSocket listener if Supabase is active
      if (isSupabaseConfigured()) {
        if (realtimeChannel) realtimeChannel.unsubscribe();
        realtimeChannel = subscribeToSupabaseRealtime(() => {
          refreshCloudData();
        });
      }

      // 4. Polling interval fallback (every 5 seconds) to ensure multi-device sync
      if (intervalId) clearInterval(intervalId);
      intervalId = setInterval(() => {
        refreshCloudData();
      }, 5000);
    };

    setupSupabaseAndSync();

    let dbSyncTimeout: any = null;
    const handleStorageChange = () => {
      loadLocalDatabase();
      if (dbSyncTimeout) clearTimeout(dbSyncTimeout);
      dbSyncTimeout = setTimeout(() => {
        refreshCloudData();
      }, 350);
    };

    let broadcastSyncChannel: BroadcastChannel | null = null;
    try {
      broadcastSyncChannel = new BroadcastChannel('pesantren_multi_device_sync');
      broadcastSyncChannel.onmessage = () => {
        loadLocalDatabase();
        refreshCloudData();
      };
    } catch (e) {}

    const handleSettingsUpdated = () => {
      const current = getLocal<PortalSettings>('pesantren_settings', DEFAULT_SETTINGS);
      setSettings(autoAdjustPpdbSettings(current));
    };

    const handleWindowFocus = () => {
      refreshCloudData();
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('pesantren_db_sync', handleStorageChange);
    window.addEventListener('pesantren_settings_updated', handleSettingsUpdated);
    window.addEventListener('focus', handleWindowFocus);

    // Restore login session: periksa sessionStorage dengan fallback ke localStorage (agar reload tab mobile tetap aman)
    const storedSession = sessionStorage.getItem('pesantren_session') || localStorage.getItem('pesantren_session');
    if (storedSession) {
      try {
        const lastActivity = parseInt(sessionStorage.getItem('pesantren_last_activity') || localStorage.getItem('pesantren_last_activity') || '0', 10);
        const INACTIVITY_TIMEOUT_MS = 24 * 60 * 60 * 1000; // Toleransi sesi wajar untuk mobile
        if (lastActivity > 0 && Date.now() - lastActivity > INACTIVITY_TIMEOUT_MS) {
          sessionStorage.removeItem('pesantren_session');
          sessionStorage.removeItem('pesantren_current_view');
          sessionStorage.removeItem('pesantren_last_activity');
          sessionStorage.removeItem('pesantren_tab_hidden_at');
          localStorage.removeItem('pesantren_session');
          setSession(null);
          setView('home');
          return;
        }

        const parsedSess = JSON.parse(storedSession);
        if (parsedSess.role === 'santri') {
          const studentId = parsedSess.studentId;
          const localStudents = getLocal<Student[]>('pesantren_students', []);
          const currentStudent = localStudents.find(s => s && s.id === studentId);
          if (currentStudent && currentStudent.status === 'Alumni') {
            sessionStorage.removeItem('pesantren_session');
            localStorage.removeItem('pesantren_session');
            setSession(null);
            setView('home');
            return;
          }
        }
        setSession(parsedSess);
        sessionStorage.setItem('pesantren_session', JSON.stringify(parsedSess));
        localStorage.setItem('pesantren_session', JSON.stringify(parsedSess));
        sessionStorage.setItem('pesantren_last_activity', Date.now().toString());

        // Preserve active menu on refresh
        const savedView = sessionStorage.getItem('pesantren_current_view');
        if (savedView) {
          setView(savedView);
        } else {
          if (parsedSess.role === 'admin') {
            setView('admin-dashboard');
          } else if (parsedSess.role === 'santri') {
            setView('santri-dashboard');
          } else if (['keamanan', 'ketertiban', 'kesehatan'].includes(parsedSess.role)) {
            setView('staff-dashboard');
          }
        }
      } catch (e) {
        sessionStorage.removeItem('pesantren_session');
        localStorage.removeItem('pesantren_session');
        setSession(null);
      }
    } else {
      setSession(null);
      setViewState(prev => {
        if (['admin-dashboard', 'staff-dashboard', 'santri-dashboard'].includes(prev)) {
          try { window.history.replaceState(null, '', window.location.pathname); } catch (e) {}
          return 'home';
        }
        return prev;
      });
    }

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('pesantren_db_sync', handleStorageChange);
      window.removeEventListener('pesantren_settings_updated', handleSettingsUpdated);
      window.removeEventListener('focus', handleWindowFocus);
      if (realtimeChannel) realtimeChannel.unsubscribe();
      if (intervalId) clearInterval(intervalId);
    };
  }, []);

  // Update localStorage when lists change
  React.useEffect(() => {
    localStorage.setItem('pesantren_news', JSON.stringify(news));
  }, [news]);

  React.useEffect(() => {
    localStorage.setItem('pesantren_announcements', JSON.stringify(announcements));
  }, [announcements]);

  React.useEffect(() => {
    if (ppdbList.length > 0) {
      try {
        localStorage.setItem('pesantren_ppdb', JSON.stringify(ppdbList));
      } catch (err) {
        console.error("Failed to save PPDB list:", err);
      }
    }
  }, [ppdbList]);

  React.useEffect(() => {
    if (students.length > 0) {
      try {
        localStorage.setItem('pesantren_students', JSON.stringify(students));
      } catch (err) {
        console.error("Failed to save student data:", err);
        setToastMessage('⚠️ Gagal menyimpan data (Penyimpanan browser penuh). Harap gunakan foto profil berukuran lebih kecil.');
        setShowToast(true);
        setTimeout(() => setShowToast(false), 5000);
      }
    }
  }, [students]);

  React.useEffect(() => {
    if (rooms.length > 0) {
      try {
        localStorage.setItem('pesantren_rooms', JSON.stringify(rooms));
      } catch (err) {
        console.error("Failed to save rooms:", err);
      }
    }
  }, [rooms]);

  React.useEffect(() => {
    try {
      localStorage.setItem('pesantren_bills', JSON.stringify(bills));
    } catch (err) {
      console.error("Failed to save bills:", err);
    }
  }, [bills]);

  const saveSettings = (newSettings: PortalSettings) => {
    const adjusted = autoAdjustPpdbSettings({
      ...newSettings,
      updatedAt: newSettings.updatedAt || Date.now(),
    });
    setSettings(adjusted);
    markLocalDataChanged('settings');
    try {
      localStorage.setItem('pesantren_settings', JSON.stringify(adjusted));
      localStorage.setItem('pesantren_settings_last_modified', String(adjusted.updatedAt || Date.now()));
    } catch (e) {
      console.warn('localStorage settings quota warning:', e);
    }
    fetch('/api/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(adjusted)
    }).catch(e => console.warn('Push settings error:', e));
    pushSettingsToSupabase(adjusted).catch(e => console.error("Push settings error:", e));
  };


  const handleLoginSuccess = (newSession: UserSession) => {
    setSession(newSession);
    try {
      sessionStorage.setItem('pesantren_session', JSON.stringify(newSession));
      localStorage.setItem('pesantren_session', JSON.stringify(newSession));
      sessionStorage.setItem('pesantren_last_activity', Date.now().toString());
      localStorage.setItem('pesantren_last_activity', Date.now().toString());
    } catch (e) {}
    
    // Always open first/statistics tab on fresh login
    setAdminTab('overview');
    setStaffTab('students');
    setSantriTab('tagihan');

    // Redirect based on role
    if (newSession.role === 'admin') {
      setView('admin-dashboard');
    } else if (newSession.role === 'santri') {
      setView('santri-dashboard');
    } else if (['keamanan', 'ketertiban', 'kesehatan'].includes(newSession.role)) {
      setView('staff-dashboard');
    }
  };

  const handleLogout = () => {
    setSession(null);
    try {
      sessionStorage.removeItem('pesantren_session');
      sessionStorage.removeItem('pesantren_current_view');
      sessionStorage.removeItem('pesantren_last_activity');
      localStorage.removeItem('pesantren_session');
      localStorage.removeItem('pesantren_last_activity');
      if (window.location.hash) {
        window.history.replaceState(null, '', window.location.pathname);
      }
    } catch (e) {}
    setView('home');
  };

  // Submit PCSB Online
  const handlePpdbSubmit = async (newReg: Omit<PCSBRegistration, 'id' | 'registrationDate' | 'status'> & { id?: string; registrationDate?: string; status?: string }) => {
    const regId = newReg.id || `PCSB-${Math.floor(Math.random() * 900000 + 100000)}`;
    const regWithId: PCSBRegistration = {
      ...newReg,
      id: regId,
      registrationDate: newReg.registrationDate || new Date().toISOString().split('T')[0],
      createdAt: (newReg as any).createdAt || new Date().toISOString(),
      status: (newReg.status as any) || 'Diproses'
    };
    const updatedList = [...ppdbList.filter(p => p && p.id !== regId), regWithId];
    setPpdbList(updatedList);
    try {
      localStorage.setItem('pesantren_ppdb', JSON.stringify(updatedList));
      const existingPPDBList = JSON.parse(localStorage.getItem('pesantren_ppdb_list') || '[]');
      const filteredExisting = Array.isArray(existingPPDBList) ? existingPPDBList.filter((p: any) => p && p.id !== regId) : [];
      localStorage.setItem('pesantren_ppdb_list', JSON.stringify([...filteredExisting, regWithId]));
    } catch (e) {
      console.error(e);
    }
    window.dispatchEvent(new Event('pesantren_db_sync'));

    // Push to server for multi-device cross-browser access
    try {
      fetch('/api/ppdb', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(regWithId)
      }).catch(e => console.warn("Failed to push to /api/ppdb:", e));
    } catch (e) {}

    if (!isSupabaseConfigured()) {
      await initSupabaseFromRemoteConfig();
    }
    if (isSupabaseConfigured()) {
      await pushPpdbToSupabase(regWithId).catch(err => console.error("Error pushing PPDB to Supabase:", err));
      window.dispatchEvent(new Event('pesantren_db_sync'));
    }

    // Automatically trigger official WhatsApp notification to prospective student's parent
    if (regWithId.parentPhone) {
      const rawPhone = regWithId.parentPhone.replace(/[^0-9]/g, '');
      const cleanPhone = rawPhone.startsWith('0') ? '62' + rawPhone.slice(1) : rawPhone.startsWith('62') ? rawPhone : '62' + rawPhone;
      const schoolName = settings.schoolName || "Pondok Pesantren Al-Asy'ariyah";
      const waMsg = `Assalamu'alaikum Wr. Wb. Yth. Bapak/Ibu Wali dari Ananda *${regWithId.fullName}*,\n\nAlhamdulillah, formulir pendaftaran calon santri baru (PCSB) di *${schoolName}* telah berhasil diterima sistem:\n\n📋 *Rincian Pendaftaran:*\n• No. Registrasi: *${regWithId.id}*\n• Nama Calon: *${regWithId.fullName}*\n• Jenjang/Pendidikan: *${regWithId.jenjangPendidikan || 'Reguler'}*\n• Tanggal Pendaftaran: ${regWithId.registrationDate}\n• Status: *Menunggu Verifikasi Panitia*\n\nTim Panitia Penerimaan Santri Baru akan segera memvalidasi berkas pendaftaran. Pantau pembaruan status dan pengumuman melalui nomor WhatsApp resmi ini.\n\nWassalamu'alaikum Wr. Wb.\n_Panitia PCSB ${schoolName}_`;

      fetch('/api/send-wa', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          target: cleanPhone,
          message: waMsg
        })
      }).catch(err => console.warn('Auto-PCSB WA trigger skipped or gateway not active:', err));
    }
  };

  const handleAddDonation = async (record: DonationRecord) => {
    setDonations(prev => {
      const updated = [record, ...prev.filter(d => d.id !== record.id)];
      try {
        localStorage.setItem('pesantren_donations', JSON.stringify(updated));
      } catch {}
      return updated;
    });
    try {
      await fetch('/api/donations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(record)
      });
    } catch {}
    window.dispatchEvent(new Event('pesantren_db_sync'));
  };

  // Current logged in student obj for the student screen (Alumni cannot login as active santri/wali)
  const currentStudent = session?.studentId 
    ? students.find(s => s.id === session.studentId && s.status !== 'Alumni') 
    : null;

  // Auto-logout if student transitioned to alumni while session is active
  React.useEffect(() => {
    if (session?.role === 'santri' && session.studentId) {
      const std = students.find(s => s.id === session.studentId);
      if (std && std.status === 'Alumni') {
        handleLogout();
        setToastMessage(`Akses login wali santri dinonaktifkan karena status santri telah menjadi ALUMNI.`);
        setShowToast(true);
      }
    }
  }, [students, session]);

  // Touch Gesture Handlers for Pull to Refresh
  const handleTouchStart = (e: React.TouchEvent) => {
    if (window.scrollY === 0 && !isRefreshing) {
      touchStartRef.current = e.touches[0].clientY;
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (touchStartRef.current !== null && !isRefreshing) {
      const currentY = e.touches[0].clientY;
      const distance = currentY - touchStartRef.current;
      if (distance > 0) {
        const dampened = Math.min(100, distance * 0.45);
        setPullDistance(dampened);
        // Prevent scroll when dragging down
        if (dampened > 10 && e.cancelable) {
          e.preventDefault();
        }
      }
    }
  };

  const handleTouchEnd = () => {
    if (touchStartRef.current !== null && !isRefreshing) {
      if (pullDistance >= 70) {
        triggerRefresh();
      } else {
        setPullDistance(0);
      }
      touchStartRef.current = null;
    }
  };

  // Mouse Drag Handlers for Desktop Pull to Refresh
  const handleMouseDown = (e: React.MouseEvent) => {
    if (window.scrollY === 0 && !isRefreshing) {
      setIsMouseDown(true);
      mouseDownYRef.current = e.clientY;
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isMouseDown && mouseDownYRef.current !== null && !isRefreshing) {
      const distance = e.clientY - mouseDownYRef.current;
      if (distance > 0) {
        setPullDistance(Math.min(100, distance * 0.45));
      }
    }
  };

  const handleMouseUp = () => {
    if (isMouseDown && !isRefreshing) {
      setIsMouseDown(false);
      if (pullDistance >= 70) {
        triggerRefresh();
      } else {
        setPullDistance(0);
      }
      mouseDownYRef.current = null;
    }
  };

  // Pull-to-refresh execution
  const triggerRefresh = () => {
    setIsRefreshing(true);
    setPullDistance(65);

    setTimeout(() => {
      // Re-read local storage
      const getOrSet = (key: string, initialData: any) => {
        const stored = localStorage.getItem(key);
        return stored ? JSON.parse(stored) : initialData;
      };

      setNews(getOrSet('pesantren_news', []));
      setAnnouncements(getOrSet('pesantren_announcements', []));
      setPpdbList(getOrSet('pesantren_ppdb', []));
      setStudents(getOrSet('pesantren_students', []));
      setRooms(getOrSet('pesantren_rooms', []));
      setBills(getOrSet('pesantren_bills', []));
      setDonations(getOrSet('pesantren_donations', []));
      setSettings(getOrSet('pesantren_settings', DEFAULT_SETTINGS));

      setIsRefreshing(false);
      setPullDistance(0);
    }, 800);
  };

  // Clear local storage and reset to empty state & default settings
  const masterResetDatabase = () => {
    setIsRefreshing(true);
    setPullDistance(65);

    setTimeout(() => {
      localStorage.removeItem('pesantren_news');
      localStorage.removeItem('pesantren_announcements');
      localStorage.removeItem('pesantren_ppdb');
      localStorage.removeItem('pesantren_ppdb_archive');
      localStorage.removeItem('pesantren_students');
      localStorage.removeItem('pesantren_rooms');
      localStorage.removeItem('pesantren_bills');
      localStorage.removeItem('pesantren_settings');

      setNews([]);
      setAnnouncements([]);
      setPpdbList([]);
      setStudents([]);
      setRooms([]);
      setBills([]);
      setSettings(DEFAULT_SETTINGS);

      setIsRefreshing(false);
      setPullDistance(0);

      setToastMessage('Data lokal berhasil dibersihkan! 🧹🎉');
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
    }, 1500);
  };

  if (viewArticleId) {
    const article = news.find(n => n.id === viewArticleId);
    if (article) {
      return (
        <div className="min-h-screen bg-slate-50 font-sans selection:bg-amber-400 selection:text-teal-950 p-4 md:p-12">
          <div className="max-w-3xl mx-auto bg-white rounded-3xl shadow-xl border border-gray-150 overflow-hidden">
            {/* Kop Surat Header style */}
            <div className="bg-gradient-to-r from-emerald-900 to-teal-950 text-white p-6 md:p-8 text-center border-b-4 border-amber-400 relative">
              <h1 className="text-xl md:text-2xl font-black tracking-wide uppercase font-sans">{settings.schoolName}</h1>
              <p className="text-[10px] md:text-xs text-emerald-100/90 font-medium tracking-wide mt-1">
                Alamat: {settings.address} | Telp: {settings.phone}
              </p>
            </div>
            
            <div className="p-6 md:p-10 space-y-6">
              {/* Back to Portal button */}
              <button 
                onClick={() => {
                  setViewArticleId(null);
                  window.history.pushState({}, '', window.location.pathname);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-emerald-800 bg-emerald-50 rounded-xl hover:bg-emerald-100 transition duration-150 cursor-pointer"
              >
                ← Kembali ke Portal Beranda
              </button>

              <div className="relative h-64 sm:h-80 md:h-96 rounded-2xl overflow-hidden bg-slate-100 border border-gray-150">
                <img 
                  src={article.image} 
                  alt={article.title} 
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
                <span className="absolute top-4 left-4 bg-emerald-800 text-white font-extrabold text-[9px] uppercase px-3 py-1 rounded-full tracking-wider shadow-sm">
                  {article.category}
                </span>
              </div>

              <div className="space-y-3">
                <h2 className="text-xl md:text-3xl font-black text-slate-900 leading-tight">
                  {article.title}
                </h2>
                <div className="flex flex-wrap items-center gap-3 text-xs text-gray-400 font-mono">
                  <span>Penulis: <span className="font-bold text-slate-600">{article.author}</span></span>
                  <span>•</span>
                  <span>Tanggal: <span className="font-bold text-slate-600">{article.date}</span></span>
                </div>
              </div>

              <div className="border-t border-gray-100 pt-6">
                <p className="text-gray-700 text-sm md:text-base leading-relaxed whitespace-pre-line font-sans">
                  {article.content}
                </p>
              </div>
            </div>
          </div>
        </div>
      );
    }
  }

  return (
    <div 
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      className="min-h-screen bg-neutral-50/70 text-neutral-800 flex flex-col font-sans selection:bg-amber-400 selection:text-teal-950"
    >
      
      {/* Top sticky navbar */}
      <Navbar 
        currentView={currentView}
        setView={setView}
        session={session}
        onLogout={handleLogout}
        onOpenLogin={() => setIsLoginOpen(true)}
        schoolName={settings.schoolName}
        logoUrl={settings.logoUrl}
        settings={settings}
        ppdbOpen={settings.ppdbOpen}
        ppdbStartDate={settings.ppdbStartDate}
        ppdbEndDate={settings.ppdbEndDate}
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        students={students}
        ppdbList={ppdbList}
        adminTab={adminTab}
        setAdminTab={setAdminTab}
        staffTab={staffTab}
        setStaffTab={setStaffTab}
        santriTab={santriTab}
        setSantriTab={setSantriTab}
        showStudentCard={showStudentCard}
        setShowStudentCard={setShowStudentCard}
        isAccountOpen={isAccountOpen}
        setIsAccountOpen={setIsAccountOpen}
      />



      {/* Main Container */}
      <main className={`flex-grow flex flex-col transition-all duration-300 ${session && isAccountOpen ? 'lg:pl-64' : ''}`}>
        <ErrorBoundary fallbackTitle="Halaman Utama Mengalami Kendala">
          {currentView === 'home' && (
            <div className="flex-grow flex flex-col bg-emerald-950">
              <Hero 
                onJoinPCSB={() => setView('ppdb')} 
                schoolName={settings?.schoolName || DEFAULT_SETTINGS.schoolName}
                tagline={settings?.tagline || DEFAULT_SETTINGS.tagline}
                heroImageUrl={settings?.heroImageUrl || DEFAULT_SETTINGS.heroImageUrl}
                heroImages={settings?.heroImages}
                profileVideoUrl={settings?.profileVideoUrl}
                ppdbOpen={settings?.ppdbOpen ?? DEFAULT_SETTINGS.ppdbOpen}
                ppdbStartDate={settings?.ppdbStartDate || ''}
                ppdbEndDate={settings?.ppdbEndDate || ''}
              />
              <PublicPortal 
                news={news}
                announcements={announcements}
                settings={settings || DEFAULT_SETTINGS}
                setView={setView}
                onOpenLogin={() => setIsLoginOpen(true)}
                session={session}
                className="flex-grow"
                currentView="home"
              />
            </div>
          )}

          {currentView === 'profile' && (
            <div className="flex-grow flex flex-col bg-emerald-950">
              <PublicPortal 
                news={news}
                announcements={announcements}
                settings={settings}
                setView={setView}
                onOpenLogin={() => setIsLoginOpen(true)}
                session={session}
                className="flex-grow"
                currentView="profile"
              />
            </div>
          )}

          {currentView === 'news' && (
            <div className="flex-grow flex flex-col bg-emerald-950 py-8">
              <PublicPortal 
                news={news}
                announcements={announcements}
                settings={settings}
                setView={setView}
                onOpenLogin={() => setIsLoginOpen(true)}
                session={session}
                className="flex-grow"
                currentView="news"
              />
            </div>
          )}

          {currentView === 'announcements' && (
            <div className="flex-grow flex flex-col bg-emerald-950 py-8">
              <PublicPortal 
                news={news}
                announcements={announcements}
                settings={settings}
                setView={setView}
                onOpenLogin={() => setIsLoginOpen(true)}
                session={session}
                className="flex-grow"
                currentView="announcements"
              />
            </div>
          )}

          {currentView === 'donasi' && (
            <div className="flex-grow flex flex-col bg-emerald-950">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full flex-grow">
                <DonationPage
                  settings={settings}
                  donations={donations}
                  onAddDonation={handleAddDonation}
                  onBackHome={() => setView('home')}
                />
              </div>
              <PortalFooter settings={settings} setView={setView} />
            </div>
          )}

          {currentView === 'ppdb' && (
            <div className="flex-grow flex flex-col bg-emerald-950">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full flex-grow">
                <PCSBForm 
                  onSubmit={handlePpdbSubmit} 
                  ppdbOpen={settings.ppdbOpen}
                  ppdbStartDate={settings.ppdbStartDate}
                  ppdbEndDate={settings.ppdbEndDate}
                  settings={settings}
                  onBackToHome={() => setView('home')}
                />
              </div>
              <PortalFooter settings={settings} setView={setView} />
            </div>
          )}

          {currentView === 'admin-dashboard' && (
            session?.role === 'admin' ? (
              <ErrorBoundary fallbackTitle="Dashboard Admin Mengalami Kendala">
                <AdminDashboard 
                  students={students}
                  setStudents={setStudents}
                  rooms={rooms}
                  setRooms={setRooms}
                  bills={bills}
                  setBills={setBills}
                  news={news}
                  setNews={setNews}
                  announcements={announcements}
                  setAnnouncements={setAnnouncements}
                  ppdbList={ppdbList}
                  setPpdbList={setPpdbList}
                  settings={settings}
                  setSettings={saveSettings}
                  onLogout={handleLogout}
                  activeTab={adminTab}
                  setActiveTab={setAdminTab}
                  session={session}
                  availableFormalClasses={availableFormalClasses}
                  setAvailableFormalClasses={setAvailableFormalClasses}
                  availableMadrasahClasses={availableMadrasahClasses}
                  setAvailableMadrasahClasses={setAvailableMadrasahClasses}
                  donations={donations}
                  setDonations={setDonations}
                />
              </ErrorBoundary>
            ) : (
              <div className="min-h-[70vh] flex items-center justify-center p-4">
                <div className="max-w-md w-full bg-white rounded-3xl shadow-xl border border-slate-200 p-8 text-center space-y-6 animate-fade-in font-sans">
                  <div className="w-16 h-16 bg-emerald-50 text-emerald-800 rounded-2xl flex items-center justify-center mx-auto border border-emerald-200 shadow-xs">
                    <Shield className="h-8 w-8 text-emerald-750" />
                  </div>
                  <div className="space-y-2">
                    <span className="text-[10px] font-mono uppercase tracking-widest font-black text-amber-650 bg-amber-50 px-3 py-1 rounded-full border border-amber-200">
                      Otoritas Khusus Administrator
                    </span>
                    <h2 className="text-xl sm:text-2xl font-black text-slate-900 font-sans pt-1">
                      Masuk ke Panel Administrasi
                    </h2>
                    <p className="text-xs text-slate-500 leading-relaxed max-w-sm mx-auto">
                      Menu ini memerlukan autentikasi akun resmi Administrator (<span className="font-mono text-emerald-850 font-bold">muarifsamsul082@gmail.com</span>). Silakan masuk untuk mengelola portal pesantren.
                    </p>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
                    <button 
                      onClick={() => setIsLoginOpen(true)} 
                      className="flex-1 py-3 px-4 bg-emerald-850 hover:bg-emerald-900 text-white rounded-xl font-bold text-xs shadow-md transition cursor-pointer flex items-center justify-center gap-2"
                    >
                      <LogIn className="h-4 w-4" /> Masuk Sebagai Admin
                    </button>
                    <button 
                      onClick={() => {
                        setView('home');
                        try { window.history.replaceState(null, '', window.location.pathname); } catch (e) {}
                      }} 
                      className="py-3 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold text-xs transition cursor-pointer flex items-center justify-center gap-1.5 border border-slate-200"
                    >
                      <ArrowLeft className="h-4 w-4" /> Beranda
                    </button>
                  </div>
                </div>
              </div>
            )
          )}

          {currentView === 'santri-dashboard' && (
            session?.role === 'santri' && currentStudent ? (
              <ErrorBoundary fallbackTitle="Portal Santri Mengalami Kendala">
                <SantriDashboard 
                  student={currentStudent}
                  bills={bills}
                  setBills={setBills}
                  announcements={announcements}
                  settings={settings}
                  onLogout={handleLogout}
                  activeSantriTab={santriTab}
                  setActiveSantriTab={setSantriTab}
                  showStudentCard={showStudentCard}
                  setShowStudentCard={setShowStudentCard}
                  students={students}
                  setStudents={setStudents}
                />
              </ErrorBoundary>
            ) : (
              <div className="max-w-md mx-auto p-12 text-center space-y-4">
                <h2 className="text-xl font-bold text-red-700">Akses Portal Ditolak</h2>
                <p className="text-xs text-gray-500">Silakan login sebagai santri menggunakan NISN resmi Anda.</p>
                <button 
                  onClick={() => setIsLoginOpen(true)} 
                  className="px-4 py-2 bg-emerald-800 text-white rounded font-bold text-xs"
                >
                  Log In Santri
                </button>
              </div>
            )
          )}

          {currentView === 'staff-dashboard' && (
            session && ['keamanan', 'ketertiban', 'kesehatan'].includes(session.role) ? (
              <ErrorBoundary fallbackTitle="Portal Pengurus Mengalami Kendala">
                <StaffDashboard 
                  session={session}
                  students={students}
                  setStudents={setStudents}
                  onLogout={handleLogout}
                  activeSubTab={staffTab}
                  setActiveSubTab={setStaffTab}
                />
              </ErrorBoundary>
            ) : (
              <div className="max-w-md mx-auto p-12 text-center space-y-4">
                <h2 className="text-xl font-bold text-red-700">Akses Pengurus Ditolak</h2>
                <p className="text-xs text-gray-500">Silakan login sebagai pengurus bidang.</p>
                <button 
                  onClick={() => setIsLoginOpen(true)} 
                  className="px-4 py-2 bg-emerald-800 text-white rounded font-bold text-xs"
                >
                  Log In Pengurus
                </button>
              </div>
            )
          )}
        </ErrorBoundary>
      </main>

      {/* Unified Login modal */}
      <LoginModal 
        isOpen={isLoginOpen}
        onClose={() => setIsLoginOpen(false)}
        onLoginSuccess={handleLoginSuccess}
      />

    </div>
  );
}
