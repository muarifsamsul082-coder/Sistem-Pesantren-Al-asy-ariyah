import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const CONFIG_FILE = path.join(process.cwd(), '.supabase_config.json');

function getStoredSupabaseConfig() {
  try {
    if (fs.existsSync(CONFIG_FILE)) {
      const data = fs.readFileSync(CONFIG_FILE, 'utf-8');
      return JSON.parse(data);
    }
  } catch (e) {
    console.error("Error reading .supabase_config.json:", e);
  }
  return {
    url: process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL || "",
    anonKey: process.env.VITE_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY || ""
  };
}

function saveStoredSupabaseConfig(url: string, anonKey: string) {
  try {
    fs.writeFileSync(CONFIG_FILE, JSON.stringify({ url, anonKey }, null, 2), 'utf-8');
  } catch (e) {
    console.error("Error saving .supabase_config.json:", e);
  }
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Set payload size limits to allow base64 image uploads
  app.use(express.json({ limit: '20mb' }));
  app.use(express.urlencoded({ limit: '20mb', extended: true }));

  // Supabase Config API routes - ensures all devices connect to the same remote Supabase instance seamlessly
  app.get("/api/config/supabase", (req, res) => {
    const config = getStoredSupabaseConfig();
    res.json({
      url: config.url || "",
      anonKey: config.anonKey || "",
      isConfigured: Boolean(config.url && config.anonKey)
    });
  });

  app.post("/api/config/supabase", (req, res) => {
    const { url, anonKey } = req.body;
    if (typeof url === 'string' && typeof anonKey === 'string') {
      saveStoredSupabaseConfig(url.trim(), anonKey.trim());
      return res.json({ success: true, isConfigured: Boolean(url.trim() && anonKey.trim()) });
    }
    return res.status(400).json({ error: "Invalid payload. 'url' and 'anonKey' must be strings." });
  });

  // Settings & PPDB Sync API routes - ensures all devices see the exact same PPDB and portal settings instantly
  const SETTINGS_STORAGE_PATH = path.join(process.cwd(), '.portal_settings.json');
  const PPDB_STORAGE_PATH = path.join(process.cwd(), '.portal_ppdb.json');
  const PPDB_ARCHIVE_STORAGE_PATH = path.join(process.cwd(), '.portal_ppdb_archive.json');
  const STUDENTS_STORAGE_PATH = path.join(process.cwd(), '.portal_students.json');
  const ALUMNI_STORAGE_PATH = path.join(process.cwd(), '.portal_alumni.json');
  const BILLS_STORAGE_PATH = path.join(process.cwd(), '.portal_bills.json');
  const STAFF_STORAGE_PATH = path.join(process.cwd(), '.portal_staff_users.json');
  const STAFF_CONFIGS_STORAGE_PATH = path.join(process.cwd(), '.portal_staff_configs.json');
  const ADMIN_NAME_STORAGE_PATH = path.join(process.cwd(), '.portal_admin_name.json');
  const WA_TOKEN_STORAGE_PATH = path.join(process.cwd(), '.portal_wa_token.json');
  const EXPENSES_STORAGE_PATH = path.join(process.cwd(), '.portal_financial_expenses.json');
  const ACTIVITY_LOGS_STORAGE_PATH = path.join(process.cwd(), '.portal_activity_logs.json');
  const ROOMS_STORAGE_PATH = path.join(process.cwd(), '.portal_rooms.json');
  const NEWS_STORAGE_PATH = path.join(process.cwd(), '.portal_news.json');
  const ANNOUNCEMENTS_STORAGE_PATH = path.join(process.cwd(), '.portal_announcements.json');
  const DONATIONS_STORAGE_PATH = path.join(process.cwd(), '.portal_donations.json');
  const EVENTS_STORAGE_PATH = path.join(process.cwd(), '.portal_events.json');
  const QR_PAYMENT_SESSIONS_PATH = path.join(process.cwd(), '.portal_qr_payments.json');
  const DELETED_IDS_STORAGE_PATH = path.join(process.cwd(), '.portal_deleted_ids.json');

  const getDeletedIdsRecord = (): { students: string[]; bills: string[]; expenses: string[]; alumni: string[]; ppdb: string[]; rooms: string[]; news: string[]; announcements: string[]; donations: string[]; events: string[]; staff_users: string[] } => {
    try {
      if (fs.existsSync(DELETED_IDS_STORAGE_PATH)) {
        const raw = fs.readFileSync(DELETED_IDS_STORAGE_PATH, 'utf-8');
        const parsed = JSON.parse(raw);
        return {
          students: Array.isArray(parsed.students) ? parsed.students : [],
          bills: Array.isArray(parsed.bills) ? parsed.bills : [],
          expenses: Array.isArray(parsed.expenses) ? parsed.expenses : [],
          alumni: Array.isArray(parsed.alumni) ? parsed.alumni : [],
          ppdb: Array.isArray(parsed.ppdb) ? parsed.ppdb : [],
          rooms: Array.isArray(parsed.rooms) ? parsed.rooms : [],
          news: Array.isArray(parsed.news) ? parsed.news : [],
          announcements: Array.isArray(parsed.announcements) ? parsed.announcements : [],
          donations: Array.isArray(parsed.donations) ? parsed.donations : [],
          events: Array.isArray(parsed.events) ? parsed.events : [],
          staff_users: Array.isArray(parsed.staff_users) ? parsed.staff_users : []
        };
      }
    } catch (e) {}
    return { students: [], bills: [], expenses: [], alumni: [], ppdb: [], rooms: [], news: [], announcements: [], donations: [], events: [], staff_users: [] };
  };

  const normalizeDeletedType = (type: string): string => {
    const t = String(type || '').toLowerCase().trim();
    if (t === 'student' || t === 'students') return 'students';
    if (t === 'bill' || t === 'bills') return 'bills';
    if (t === 'expense' || t === 'expenses' || t === 'financial_expenses') return 'expenses';
    if (t === 'alumni' || t === 'alumnis') return 'alumni';
    if (t === 'ppdb' || t === 'pcsb' || t === 'ppdbs') return 'ppdb';
    if (t === 'room' || t === 'rooms') return 'rooms';
    if (t === 'news' || t === 'newss') return 'news';
    if (t === 'announcement' || t === 'announcements') return 'announcements';
    if (t === 'donation' || t === 'donations' || t === 'donasi') return 'donations';
    if (t === 'event' || t === 'events') return 'events';
    if (t === 'staff' || t === 'staffs' || t === 'staff_user' || t === 'staff_users') return 'staff_users';
    return t.endsWith('s') ? t : t + 's';
  };

  const registerDeletedId = (type: string, id: string) => {
    if (!id || !type) return;
    const cleanType = normalizeDeletedType(type);
    const current: Record<string, string[]> = getDeletedIdsRecord() as any;
    if (!current[cleanType]) current[cleanType] = [];
    if (!current[cleanType].includes(id)) {
      current[cleanType].push(id);
      if (current[cleanType].length > 1000) current[cleanType] = current[cleanType].slice(-1000);
      try {
        fs.writeFileSync(DELETED_IDS_STORAGE_PATH, JSON.stringify(current, null, 2), 'utf-8');
      } catch (e) {}
    }
  };

  // Static uploads serving
  const uploadsDir = path.join(process.cwd(), 'public', 'uploads');
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }
  app.use('/uploads', express.static(uploadsDir));

  app.get("/api/settings", (req, res) => {
    try {
      if (fs.existsSync(SETTINGS_STORAGE_PATH)) {
        const raw = fs.readFileSync(SETTINGS_STORAGE_PATH, 'utf-8');
        const parsed = JSON.parse(raw);
        if (parsed && parsed.ppdbEndDate) {
          const todayStr = new Date().toISOString().split('T')[0];
          const endClean = String(parsed.ppdbEndDate).trim().split('T')[0];
          if (/^\d{4}-\d{2}-\d{2}$/.test(endClean) && todayStr > endClean && parsed.ppdbOpen !== false) {
            parsed.ppdbOpen = false;
            try {
              fs.writeFileSync(SETTINGS_STORAGE_PATH, JSON.stringify(parsed, null, 2), 'utf-8');
            } catch {}
          }
        }
        return res.json({ success: true, settings: parsed });
      }
    } catch (e) {
      console.error("Error reading portal settings file:", e);
    }
    return res.json({ success: false, settings: null });
  });

  app.post("/api/settings", (req, res) => {
    try {
      const incoming = req.body;
      if (incoming && typeof incoming === 'object') {
        let existing: any = {};
        if (fs.existsSync(SETTINGS_STORAGE_PATH)) {
          try {
            existing = JSON.parse(fs.readFileSync(SETTINGS_STORAGE_PATH, 'utf-8'));
          } catch (e) {}
        }
        const existingTs = Number(existing?.updatedAt || 0);
        const incomingTs = Number(incoming?.updatedAt || 0);
        if (existingTs > 0 && incomingTs > 0 && incomingTs < existingTs) {
          return res.json({ success: true, settings: existing, ignoredStale: true });
        }
        const merged = { ...existing, ...incoming, updatedAt: incomingTs || Date.now() };
        if (merged.ppdbEndDate) {
          const todayStr = new Date().toISOString().split('T')[0];
          const endClean = String(merged.ppdbEndDate).trim().split('T')[0];
          if (/^\d{4}-\d{2}-\d{2}$/.test(endClean) && todayStr > endClean) {
            merged.ppdbOpen = false;
          }
        }
        fs.writeFileSync(SETTINGS_STORAGE_PATH, JSON.stringify(merged, null, 2), 'utf-8');
        return res.json({ success: true, settings: merged });
      }
    } catch (e) {
      console.error("Error saving portal settings file:", e);
      return res.status(500).json({ success: false, error: String(e) });
    }
    return res.status(400).json({ success: false, error: "Invalid payload" });
  });

  // PPDB multi-device persistence
  app.get("/api/ppdb", (req, res) => {
    try {
      if (fs.existsSync(PPDB_STORAGE_PATH)) {
        const raw = fs.readFileSync(PPDB_STORAGE_PATH, 'utf-8');
        const parsed = JSON.parse(raw);
        const deletedMap = new Set(getDeletedIdsRecord().ppdb);
        const valid = (Array.isArray(parsed) ? parsed : []).filter((p: any) => p && p.id && !deletedMap.has(p.id));
        return res.json({ success: true, ppdb: valid });
      }
    } catch (e) {
      console.error("Error reading ppdb file:", e);
    }
    return res.json({ success: true, ppdb: [] });
  });

  app.post("/api/ppdb", (req, res) => {
    try {
      const incoming = req.body;
      let list: any[] = [];
      if (fs.existsSync(PPDB_STORAGE_PATH)) {
        try {
          list = JSON.parse(fs.readFileSync(PPDB_STORAGE_PATH, 'utf-8'));
          if (!Array.isArray(list)) list = [];
        } catch (e) {}
      }

      const deletedMap = new Set(getDeletedIdsRecord().ppdb);

      if (incoming && incoming.action === 'replace' && Array.isArray(incoming.ppdb)) {
        const clean = incoming.ppdb.filter((p: any) => p && p.id && !deletedMap.has(p.id));
        fs.writeFileSync(PPDB_STORAGE_PATH, JSON.stringify(clean, null, 2), 'utf-8');
        return res.json({ success: true, count: clean.length });
      }

      if (Array.isArray(incoming)) {
        const cleanIncoming = incoming.filter((p: any) => p && p.id && !deletedMap.has(p.id));
        // If query replace=true or incoming array provided to sync
        if (req.query.replace === 'true') {
          fs.writeFileSync(PPDB_STORAGE_PATH, JSON.stringify(cleanIncoming, null, 2), 'utf-8');
          return res.json({ success: true, count: cleanIncoming.length });
        }
        // Merge without losing data
        const map = new Map<string, any>();
        list.forEach(item => { if (item && item.id && !deletedMap.has(item.id)) map.set(item.id, item); });
        cleanIncoming.forEach(item => { if (item && item.id) map.set(item.id, item); });
        const merged = Array.from(map.values());
        fs.writeFileSync(PPDB_STORAGE_PATH, JSON.stringify(merged, null, 2), 'utf-8');
        return res.json({ success: true, count: merged.length });
      } else if (incoming && incoming.id) {
        if (deletedMap.has(incoming.id)) {
          return res.json({ success: true, count: list.length, ignored: true });
        }
        const existingIdx = list.findIndex(p => p.id === incoming.id);
        const itemToSave = {
          ...incoming,
          createdAt: incoming.createdAt || (existingIdx >= 0 ? list[existingIdx]?.createdAt : undefined) || new Date().toISOString()
        };
        if (existingIdx >= 0) {
          list[existingIdx] = itemToSave;
        } else {
          list = [...list, itemToSave];
        }
        fs.writeFileSync(PPDB_STORAGE_PATH, JSON.stringify(list, null, 2), 'utf-8');
        return res.json({ success: true, count: list.length });
      }
    } catch (e) {
      console.error("Error saving ppdb file:", e);
      return res.status(500).json({ success: false, error: String(e) });
    }
    return res.status(400).json({ success: false, error: "Invalid payload" });
  });

  app.delete("/api/ppdb/:id", (req, res) => {
    try {
      const id = req.params.id;
      registerDeletedId('ppdb', id);
      if (fs.existsSync(PPDB_STORAGE_PATH)) {
        let list: any[] = JSON.parse(fs.readFileSync(PPDB_STORAGE_PATH, 'utf-8') || '[]');
        list = list.filter((p: any) => p && p.id !== id);
        fs.writeFileSync(PPDB_STORAGE_PATH, JSON.stringify(list, null, 2), 'utf-8');
        return res.json({ success: true, count: list.length });
      }
    } catch (e) {
      return res.status(500).json({ success: false, error: String(e) });
    }
    return res.json({ success: true, count: 0 });
  });

  // PPDB Archive persistence
  app.get("/api/ppdb-archive", (req, res) => {
    try {
      if (fs.existsSync(PPDB_ARCHIVE_STORAGE_PATH)) {
        const raw = fs.readFileSync(PPDB_ARCHIVE_STORAGE_PATH, 'utf-8');
        const parsed = JSON.parse(raw);
        return res.json({ success: true, archive: Array.isArray(parsed) ? parsed : [] });
      }
    } catch (e) {}
    return res.json({ success: true, archive: [] });
  });

  app.post("/api/ppdb-archive", (req, res) => {
    try {
      const incoming = req.body;
      if (Array.isArray(incoming)) {
        fs.writeFileSync(PPDB_ARCHIVE_STORAGE_PATH, JSON.stringify(incoming, null, 2), 'utf-8');
        return res.json({ success: true, count: incoming.length });
      }
    } catch (e) {
      return res.status(500).json({ success: false, error: String(e) });
    }
    return res.status(400).json({ success: false, error: "Invalid payload" });
  });

  // Deleted IDs central synchronization (prevents deleted records from bouncing back / mental)
  app.get("/api/deleted-ids", (req, res) => {
    return res.json({ success: true, deletedIds: getDeletedIdsRecord() });
  });

  app.post("/api/deleted-ids", (req, res) => {
    try {
      const { type, id, ids } = req.body || {};
      if (type && id) {
        registerDeletedId(type, id);
      } else if (type && Array.isArray(ids)) {
        ids.forEach(oneId => registerDeletedId(type, oneId));
      }
      return res.json({ success: true, deletedIds: getDeletedIdsRecord() });
    } catch (e) {
      return res.status(500).json({ success: false, error: String(e) });
    }
  });

  // Students multi-device persistence (strictly active students, never alumni)
  app.get("/api/students", (req, res) => {
    try {
      if (fs.existsSync(STUDENTS_STORAGE_PATH)) {
        const raw = fs.readFileSync(STUDENTS_STORAGE_PATH, 'utf-8');
        const parsed = JSON.parse(raw);
        const deletedMap = new Set(getDeletedIdsRecord().students);
        const activeOnly = (Array.isArray(parsed) ? parsed : []).filter((s: any) => 
          s && s.id && !deletedMap.has(s.id) && s.status !== 'Alumni'
        );
        return res.json({ success: true, students: activeOnly });
      }
    } catch (e) {
      console.error("Error reading students file:", e);
    }
    return res.json({ success: true, students: [] });
  });

  app.post("/api/students", (req, res) => {
    try {
      const incoming = req.body;
      let list: any[] = [];
      if (fs.existsSync(STUDENTS_STORAGE_PATH)) {
        try {
          list = JSON.parse(fs.readFileSync(STUDENTS_STORAGE_PATH, 'utf-8'));
          if (!Array.isArray(list)) list = [];
        } catch (e) {}
      }

      const deletedMap = new Set(getDeletedIdsRecord().students);

      if (Array.isArray(incoming)) {
        // Separate alumni from active students!
        const alumniToSeparate = incoming.filter((s: any) => s && s.status === 'Alumni');
        const activeOnly = incoming.filter((s: any) => s && s.status !== 'Alumni' && !deletedMap.has(s.id));
        
        fs.writeFileSync(STUDENTS_STORAGE_PATH, JSON.stringify(activeOnly, null, 2), 'utf-8');

        // If any alumni were in the incoming student list, automatically move them to alumni database
        if (alumniToSeparate.length > 0) {
          let currentAlumni: any[] = [];
          if (fs.existsSync(ALUMNI_STORAGE_PATH)) {
            try { currentAlumni = JSON.parse(fs.readFileSync(ALUMNI_STORAGE_PATH, 'utf-8')) || []; } catch (e) {}
          }
          const almMap = new Map<string, any>();
          currentAlumni.forEach(a => { if (a && a.id) almMap.set(a.id, a); });
          alumniToSeparate.forEach(a => { if (a && a.id) almMap.set(a.id, a); });
          fs.writeFileSync(ALUMNI_STORAGE_PATH, JSON.stringify(Array.from(almMap.values()), null, 2), 'utf-8');
        }

        return res.json({ success: true, count: activeOnly.length });
      } else if (incoming && incoming.id) {
        if (deletedMap.has(incoming.id)) {
          return res.json({ success: true, count: list.length, ignored: true });
        }
        if (incoming.status === 'Alumni') {
          // Remove from students and place into alumni
          list = list.filter(s => s.id !== incoming.id);
          fs.writeFileSync(STUDENTS_STORAGE_PATH, JSON.stringify(list, null, 2), 'utf-8');

          let currentAlumni: any[] = [];
          if (fs.existsSync(ALUMNI_STORAGE_PATH)) {
            try { currentAlumni = JSON.parse(fs.readFileSync(ALUMNI_STORAGE_PATH, 'utf-8')) || []; } catch (e) {}
          }
          const existingAlmIdx = currentAlumni.findIndex(a => a.id === incoming.id);
          if (existingAlmIdx >= 0) currentAlumni[existingAlmIdx] = incoming;
          else currentAlumni.unshift(incoming);
          fs.writeFileSync(ALUMNI_STORAGE_PATH, JSON.stringify(currentAlumni, null, 2), 'utf-8');

          return res.json({ success: true, movedToAlumni: true });
        }

        const existingIdx = list.findIndex(s => s.id === incoming.id);
        if (existingIdx >= 0) {
          list[existingIdx] = incoming;
        } else {
          list.push(incoming);
        }
        fs.writeFileSync(STUDENTS_STORAGE_PATH, JSON.stringify(list, null, 2), 'utf-8');
        return res.json({ success: true, count: list.length });
      }
    } catch (e) {
      console.error("Error saving students:", e);
      return res.status(500).json({ success: false, error: String(e) });
    }
    return res.status(400).json({ success: false, error: "Invalid payload" });
  });

  app.delete("/api/students/:id", (req, res) => {
    try {
      const { id } = req.params;
      registerDeletedId('students', id);

      if (fs.existsSync(STUDENTS_STORAGE_PATH)) {
        try {
          const list = JSON.parse(fs.readFileSync(STUDENTS_STORAGE_PATH, 'utf-8'));
          if (Array.isArray(list)) {
            const next = list.filter((s: any) => s && s.id !== id);
            fs.writeFileSync(STUDENTS_STORAGE_PATH, JSON.stringify(next, null, 2), 'utf-8');
          }
        } catch (e) {}
      }

      // Also purge any bills for this deleted student
      if (fs.existsSync(BILLS_STORAGE_PATH)) {
        try {
          const billsList = JSON.parse(fs.readFileSync(BILLS_STORAGE_PATH, 'utf-8'));
          if (Array.isArray(billsList)) {
            const deletedBills = billsList.filter((b: any) => b && b.studentId === id);
            deletedBills.forEach((db: any) => registerDeletedId('bills', db.id));
            const remainingBills = billsList.filter((b: any) => b && b.studentId !== id);
            fs.writeFileSync(BILLS_STORAGE_PATH, JSON.stringify(remainingBills, null, 2), 'utf-8');
          }
        } catch (e) {}
      }

      return res.json({ success: true, id });
    } catch (e) {
      return res.status(500).json({ success: false, error: String(e) });
    }
  });

  // Alumni dedicated multi-device persistence (completely separated from active students)
  app.get("/api/alumni", (req, res) => {
    try {
      if (fs.existsSync(ALUMNI_STORAGE_PATH)) {
        const raw = fs.readFileSync(ALUMNI_STORAGE_PATH, 'utf-8');
        const parsed = JSON.parse(raw);
        const deletedMap = new Set(getDeletedIdsRecord().alumni);
        const validAlumni = (Array.isArray(parsed) ? parsed : []).filter((a: any) => a && a.id && !deletedMap.has(a.id));
        return res.json({ success: true, alumni: validAlumni });
      }
    } catch (e) {
      console.error("Error reading alumni file:", e);
    }
    return res.json({ success: true, alumni: [] });
  });

  app.post("/api/alumni", (req, res) => {
    try {
      const incoming = req.body;
      let list: any[] = [];
      if (fs.existsSync(ALUMNI_STORAGE_PATH)) {
        try {
          list = JSON.parse(fs.readFileSync(ALUMNI_STORAGE_PATH, 'utf-8'));
          if (!Array.isArray(list)) list = [];
        } catch (e) {}
      }

      const deletedMap = new Set(getDeletedIdsRecord().alumni);

      if (incoming && incoming.replace && Array.isArray(incoming.alumni)) {
        list = incoming.alumni.filter((a: any) => a && !deletedMap.has(a.id));
        fs.writeFileSync(ALUMNI_STORAGE_PATH, JSON.stringify(list, null, 2), 'utf-8');
        return res.json({ success: true, count: list.length });
      } else if (Array.isArray(incoming)) {
        list = incoming.filter((a: any) => a && !deletedMap.has(a.id));
        fs.writeFileSync(ALUMNI_STORAGE_PATH, JSON.stringify(list, null, 2), 'utf-8');
        return res.json({ success: true, count: list.length });
      } else if (incoming && incoming.id) {
        if (deletedMap.has(incoming.id)) {
          return res.json({ success: true, count: list.length, ignored: true });
        }
        const existingIdx = list.findIndex(s => s.id === incoming.id);
        if (existingIdx >= 0) {
          list[existingIdx] = incoming;
        } else {
          list.push(incoming);
        }
        fs.writeFileSync(ALUMNI_STORAGE_PATH, JSON.stringify(list, null, 2), 'utf-8');
        return res.json({ success: true, count: list.length });
      }
    } catch (e) {
      console.error("Error saving alumni:", e);
      return res.status(500).json({ success: false, error: String(e) });
    }
    return res.status(400).json({ success: false, error: "Invalid payload" });
  });

  app.delete("/api/alumni/:id", (req, res) => {
    try {
      const { id } = req.params;
      registerDeletedId('alumni', id);
      if (fs.existsSync(ALUMNI_STORAGE_PATH)) {
        const raw = fs.readFileSync(ALUMNI_STORAGE_PATH, 'utf-8');
        const list = JSON.parse(raw);
        if (Array.isArray(list)) {
          const next = list.filter((a: any) => a && a.id !== id);
          fs.writeFileSync(ALUMNI_STORAGE_PATH, JSON.stringify(next, null, 2), 'utf-8');
        }
      }
      return res.json({ success: true, id });
    } catch (e) {
      return res.status(500).json({ success: false, error: String(e) });
    }
  });

  // Bills multi-device persistence (ensures payments never revert/bounce)
  app.get("/api/bills", (req, res) => {
    try {
      if (fs.existsSync(BILLS_STORAGE_PATH)) {
        const raw = fs.readFileSync(BILLS_STORAGE_PATH, 'utf-8');
        const parsed = JSON.parse(raw);
        const deletedMap = new Set(getDeletedIdsRecord().bills);
        const validBills = (Array.isArray(parsed) ? parsed : []).filter((b: any) => b && b.id && !deletedMap.has(b.id));
        return res.json({ success: true, bills: validBills });
      }
    } catch (e) {
      console.error("Error reading bills file:", e);
    }
    return res.json({ success: true, bills: [] });
  });

  app.post("/api/bills", (req, res) => {
    try {
      const incoming = req.body;
      let list: any[] = [];
      if (fs.existsSync(BILLS_STORAGE_PATH)) {
        try {
          list = JSON.parse(fs.readFileSync(BILLS_STORAGE_PATH, 'utf-8'));
          if (!Array.isArray(list)) list = [];
        } catch (e) {}
      }

      const deletedMap = new Set(getDeletedIdsRecord().bills);

      if (incoming && incoming.replace && Array.isArray(incoming.bills)) {
        list = incoming.bills.filter((b: any) => b && !deletedMap.has(b.id));
        fs.writeFileSync(BILLS_STORAGE_PATH, JSON.stringify(list, null, 2), 'utf-8');
        return res.json({ success: true, count: list.length });
      } else if (Array.isArray(incoming)) {
        list = incoming.filter((b: any) => b && !deletedMap.has(b.id));
        fs.writeFileSync(BILLS_STORAGE_PATH, JSON.stringify(list, null, 2), 'utf-8');
        return res.json({ success: true, count: list.length });
      } else if (incoming && incoming.id) {
        if (deletedMap.has(incoming.id)) {
          return res.json({ success: true, count: list.length, ignored: true });
        }
        const existingIdx = list.findIndex(b => b.id === incoming.id);
        if (existingIdx >= 0) {
          list[existingIdx] = incoming;
        } else {
          list.push(incoming);
        }
        fs.writeFileSync(BILLS_STORAGE_PATH, JSON.stringify(list, null, 2), 'utf-8');
        return res.json({ success: true, count: list.length });
      }
    } catch (e) {
      console.error("Error saving bills:", e);
      return res.status(500).json({ success: false, error: String(e) });
    }
    return res.status(400).json({ success: false, error: "Invalid payload" });
  });

  app.delete("/api/bills/:id", (req, res) => {
    try {
      const { id } = req.params;
      registerDeletedId('bills', id);
      if (fs.existsSync(BILLS_STORAGE_PATH)) {
        const raw = fs.readFileSync(BILLS_STORAGE_PATH, 'utf-8');
        const list = JSON.parse(raw);
        if (Array.isArray(list)) {
          const next = list.filter((b: any) => b && b.id !== id);
          fs.writeFileSync(BILLS_STORAGE_PATH, JSON.stringify(next, null, 2), 'utf-8');
        }
      }
      return res.json({ success: true, id });
    } catch (e) {
      return res.status(500).json({ success: false, error: String(e) });
    }
  });

  // Financial Expenses multi-device persistence (Bendahara Putra & Putri)
  app.get("/api/financial-expenses", (req, res) => {
    try {
      if (fs.existsSync(EXPENSES_STORAGE_PATH)) {
        const raw = fs.readFileSync(EXPENSES_STORAGE_PATH, 'utf-8');
        const parsed = JSON.parse(raw);
        const deletedMap = new Set(getDeletedIdsRecord().expenses);
        const validExpenses = (Array.isArray(parsed) ? parsed : []).filter((e: any) => e && e.id && !deletedMap.has(e.id));
        return res.json({ success: true, expenses: validExpenses });
      }
    } catch (e) {
      console.error("Error reading financial expenses file:", e);
    }
    return res.json({ success: true, expenses: [] });
  });

  app.post("/api/financial-expenses", (req, res) => {
    try {
      const incoming = req.body;
      let list: any[] = [];
      if (fs.existsSync(EXPENSES_STORAGE_PATH)) {
        try {
          list = JSON.parse(fs.readFileSync(EXPENSES_STORAGE_PATH, 'utf-8'));
          if (!Array.isArray(list)) list = [];
        } catch (e) {}
      }

      const deletedMap = new Set(getDeletedIdsRecord().expenses);

      if (incoming && incoming.replace && Array.isArray(incoming.expenses)) {
        list = incoming.expenses.filter((e: any) => e && !deletedMap.has(e.id));
        fs.writeFileSync(EXPENSES_STORAGE_PATH, JSON.stringify(list, null, 2), 'utf-8');
        return res.json({ success: true, count: list.length });
      } else if (Array.isArray(incoming)) {
        list = incoming.filter((e: any) => e && !deletedMap.has(e.id));
        fs.writeFileSync(EXPENSES_STORAGE_PATH, JSON.stringify(list, null, 2), 'utf-8');
        return res.json({ success: true, count: list.length });
      } else if (incoming && incoming.id) {
        if (deletedMap.has(incoming.id)) {
          return res.json({ success: true, count: list.length, ignored: true });
        }
        const existingIdx = list.findIndex(e => e.id === incoming.id);
        if (existingIdx >= 0) {
          list[existingIdx] = incoming;
        } else {
          list.unshift(incoming);
        }
        fs.writeFileSync(EXPENSES_STORAGE_PATH, JSON.stringify(list, null, 2), 'utf-8');
        return res.json({ success: true, count: list.length });
      }
    } catch (e) {
      console.error("Error saving expenses:", e);
      return res.status(500).json({ success: false, error: String(e) });
    }
    return res.status(400).json({ success: false, error: "Invalid payload" });
  });

  app.delete("/api/financial-expenses/:id", (req, res) => {
    try {
      const { id } = req.params;
      registerDeletedId('expenses', id);
      if (fs.existsSync(EXPENSES_STORAGE_PATH)) {
        const raw = fs.readFileSync(EXPENSES_STORAGE_PATH, 'utf-8');
        const list = JSON.parse(raw);
        if (Array.isArray(list)) {
          const next = list.filter((e: any) => e && e.id !== id);
          fs.writeFileSync(EXPENSES_STORAGE_PATH, JSON.stringify(next, null, 2), 'utf-8');
        }
      }
      return res.json({ success: true, id });
    } catch (e) {
      return res.status(500).json({ success: false, error: String(e) });
    }
  });

  // Activity Logs multi-device persistence (synchronizes audit trail across all admin & staff accounts)
  app.get("/api/activity-logs", (req, res) => {
    try {
      if (fs.existsSync(ACTIVITY_LOGS_STORAGE_PATH)) {
        const raw = fs.readFileSync(ACTIVITY_LOGS_STORAGE_PATH, 'utf-8');
        const parsed = JSON.parse(raw);
        return res.json({ success: true, logs: Array.isArray(parsed) ? parsed : [] });
      }
    } catch (e) {
      console.error("Error reading activity logs file:", e);
    }
    return res.json({ success: true, logs: [] });
  });

  app.post("/api/activity-logs", (req, res) => {
    try {
      const incoming = req.body;
      let list: any[] = [];
      if (fs.existsSync(ACTIVITY_LOGS_STORAGE_PATH)) {
        try {
          list = JSON.parse(fs.readFileSync(ACTIVITY_LOGS_STORAGE_PATH, 'utf-8'));
          if (!Array.isArray(list)) list = [];
        } catch (e) {}
      }

      if (incoming && incoming.replace && Array.isArray(incoming.logs)) {
        list = incoming.logs.slice(0, 500);
        fs.writeFileSync(ACTIVITY_LOGS_STORAGE_PATH, JSON.stringify(list, null, 2), 'utf-8');
        return res.json({ success: true, count: list.length, logs: list });
      } else if (Array.isArray(incoming)) {
        const map = new Map<string, any>();
        incoming.forEach(item => { if (item && item.id) map.set(item.id, item); });
        list.forEach(item => { if (item && item.id && !map.has(item.id)) map.set(item.id, item); });
        const merged = Array.from(map.values()).slice(0, 500);
        fs.writeFileSync(ACTIVITY_LOGS_STORAGE_PATH, JSON.stringify(merged, null, 2), 'utf-8');
        return res.json({ success: true, count: merged.length, logs: merged });
      } else if (incoming && incoming.id) {
        const filtered = list.filter(l => l.id !== incoming.id);
        const updated = [incoming, ...filtered].slice(0, 500);
        fs.writeFileSync(ACTIVITY_LOGS_STORAGE_PATH, JSON.stringify(updated, null, 2), 'utf-8');
        return res.json({ success: true, count: updated.length, logs: updated });
      }
    } catch (e) {
      console.error("Error saving activity logs:", e);
      return res.status(500).json({ success: false, error: String(e) });
    }
    return res.status(400).json({ success: false, error: "Invalid payload" });
  });

  app.delete("/api/activity-logs", (req, res) => {
    try {
      fs.writeFileSync(ACTIVITY_LOGS_STORAGE_PATH, JSON.stringify([], null, 2), 'utf-8');
      return res.json({ success: true, logs: [] });
    } catch (e) {
      return res.status(500).json({ success: false, error: String(e) });
    }
  });

  // Rooms multi-device persistence
  app.get("/api/rooms", (req, res) => {
    try {
      if (fs.existsSync(ROOMS_STORAGE_PATH)) {
        const raw = fs.readFileSync(ROOMS_STORAGE_PATH, 'utf-8');
        const parsed = JSON.parse(raw);
        const deletedMap = new Set(getDeletedIdsRecord().rooms);
        const valid = (Array.isArray(parsed) ? parsed : []).filter((r: any) => r && r.id && !deletedMap.has(r.id));
        return res.json({ success: true, rooms: valid });
      }
    } catch (e) {}
    return res.json({ success: true, rooms: [] });
  });

  app.post("/api/rooms", (req, res) => {
    try {
      const incoming = req.body;
      const deletedMap = new Set(getDeletedIdsRecord().rooms);
      if (Array.isArray(incoming)) {
        const valid = incoming.filter((r: any) => r && r.id && !deletedMap.has(r.id));
        fs.writeFileSync(ROOMS_STORAGE_PATH, JSON.stringify(valid, null, 2), 'utf-8');
        return res.json({ success: true, count: valid.length });
      } else if (incoming && incoming.id) {
        if (deletedMap.has(incoming.id)) return res.json({ success: true, ignored: true });
        let list: any[] = [];
        try { if (fs.existsSync(ROOMS_STORAGE_PATH)) list = JSON.parse(fs.readFileSync(ROOMS_STORAGE_PATH, 'utf-8')) || []; } catch (e) {}
        const idx = list.findIndex(r => r.id === incoming.id);
        if (idx >= 0) list[idx] = incoming;
        else list.push(incoming);
        fs.writeFileSync(ROOMS_STORAGE_PATH, JSON.stringify(list, null, 2), 'utf-8');
        return res.json({ success: true, count: list.length });
      }
    } catch (e) {
      return res.status(500).json({ success: false, error: String(e) });
    }
    return res.status(400).json({ success: false, error: "Invalid payload" });
  });

  app.delete("/api/rooms/:id", (req, res) => {
    try {
      const { id } = req.params;
      registerDeletedId('rooms', id);
      if (fs.existsSync(ROOMS_STORAGE_PATH)) {
        let list: any[] = JSON.parse(fs.readFileSync(ROOMS_STORAGE_PATH, 'utf-8') || '[]');
        list = list.filter((r: any) => r && r.id !== id);
        fs.writeFileSync(ROOMS_STORAGE_PATH, JSON.stringify(list, null, 2), 'utf-8');
      }
      return res.json({ success: true, id });
    } catch (e) {
      return res.status(500).json({ success: false, error: String(e) });
    }
  });

  // News multi-device persistence
  app.get("/api/news", (req, res) => {
    try {
      if (fs.existsSync(NEWS_STORAGE_PATH)) {
        const raw = fs.readFileSync(NEWS_STORAGE_PATH, 'utf-8');
        const parsed = JSON.parse(raw);
        const deletedMap = new Set(getDeletedIdsRecord().news);
        const valid = (Array.isArray(parsed) ? parsed : []).filter((n: any) => n && n.id && !deletedMap.has(n.id));
        return res.json({ success: true, news: valid });
      }
    } catch (e) {}
    return res.json({ success: true, news: [] });
  });

  app.post("/api/news", (req, res) => {
    try {
      const incoming = req.body;
      const deletedMap = new Set(getDeletedIdsRecord().news);
      if (Array.isArray(incoming)) {
        const valid = incoming.filter((n: any) => n && n.id && !deletedMap.has(n.id));
        fs.writeFileSync(NEWS_STORAGE_PATH, JSON.stringify(valid, null, 2), 'utf-8');
        return res.json({ success: true, count: valid.length });
      } else if (incoming && incoming.id) {
        if (deletedMap.has(incoming.id)) return res.json({ success: true, ignored: true });
        let list: any[] = [];
        try { if (fs.existsSync(NEWS_STORAGE_PATH)) list = JSON.parse(fs.readFileSync(NEWS_STORAGE_PATH, 'utf-8')) || []; } catch (e) {}
        const idx = list.findIndex(n => n.id === incoming.id);
        if (idx >= 0) list[idx] = incoming;
        else list.unshift(incoming);
        fs.writeFileSync(NEWS_STORAGE_PATH, JSON.stringify(list, null, 2), 'utf-8');
        return res.json({ success: true, count: list.length });
      }
    } catch (e) {
      return res.status(500).json({ success: false, error: String(e) });
    }
    return res.status(400).json({ success: false, error: "Invalid payload" });
  });

  app.delete("/api/news/:id", (req, res) => {
    try {
      const { id } = req.params;
      registerDeletedId('news', id);
      if (fs.existsSync(NEWS_STORAGE_PATH)) {
        let list: any[] = JSON.parse(fs.readFileSync(NEWS_STORAGE_PATH, 'utf-8') || '[]');
        list = list.filter((n: any) => n && n.id !== id);
        fs.writeFileSync(NEWS_STORAGE_PATH, JSON.stringify(list, null, 2), 'utf-8');
      }
      return res.json({ success: true, id });
    } catch (e) {
      return res.status(500).json({ success: false, error: String(e) });
    }
  });

  // Announcements multi-device persistence
  app.get("/api/announcements", (req, res) => {
    try {
      if (fs.existsSync(ANNOUNCEMENTS_STORAGE_PATH)) {
        const raw = fs.readFileSync(ANNOUNCEMENTS_STORAGE_PATH, 'utf-8');
        const parsed = JSON.parse(raw);
        const deletedMap = new Set(getDeletedIdsRecord().announcements);
        const valid = (Array.isArray(parsed) ? parsed : []).filter((a: any) => a && a.id && !deletedMap.has(a.id));
        return res.json({ success: true, announcements: valid });
      }
    } catch (e) {}
    return res.json({ success: true, announcements: [] });
  });

  app.post("/api/announcements", (req, res) => {
    try {
      const incoming = req.body;
      const deletedMap = new Set(getDeletedIdsRecord().announcements);
      if (Array.isArray(incoming)) {
        const valid = incoming.filter((a: any) => a && a.id && !deletedMap.has(a.id));
        fs.writeFileSync(ANNOUNCEMENTS_STORAGE_PATH, JSON.stringify(valid, null, 2), 'utf-8');
        return res.json({ success: true, count: valid.length });
      } else if (incoming && incoming.id) {
        if (deletedMap.has(incoming.id)) return res.json({ success: true, ignored: true });
        let list: any[] = [];
        try { if (fs.existsSync(ANNOUNCEMENTS_STORAGE_PATH)) list = JSON.parse(fs.readFileSync(ANNOUNCEMENTS_STORAGE_PATH, 'utf-8')) || []; } catch (e) {}
        const idx = list.findIndex(a => a.id === incoming.id);
        if (idx >= 0) list[idx] = incoming;
        else list.unshift(incoming);
        fs.writeFileSync(ANNOUNCEMENTS_STORAGE_PATH, JSON.stringify(list, null, 2), 'utf-8');
        return res.json({ success: true, count: list.length });
      }
    } catch (e) {
      return res.status(500).json({ success: false, error: String(e) });
    }
    return res.status(400).json({ success: false, error: "Invalid payload" });
  });

  app.delete("/api/announcements/:id", (req, res) => {
    try {
      const { id } = req.params;
      registerDeletedId('announcements', id);
      if (fs.existsSync(ANNOUNCEMENTS_STORAGE_PATH)) {
        let list: any[] = JSON.parse(fs.readFileSync(ANNOUNCEMENTS_STORAGE_PATH, 'utf-8') || '[]');
        list = list.filter((a: any) => a && a.id !== id);
        fs.writeFileSync(ANNOUNCEMENTS_STORAGE_PATH, JSON.stringify(list, null, 2), 'utf-8');
      }
      return res.json({ success: true, id });
    } catch (e) {
      return res.status(500).json({ success: false, error: String(e) });
    }
  });

  // Academic Events multi-device persistence
  app.get("/api/events", (req, res) => {
    try {
      if (fs.existsSync(EVENTS_STORAGE_PATH)) {
        const raw = fs.readFileSync(EVENTS_STORAGE_PATH, 'utf-8');
        const parsed = JSON.parse(raw);
        const deletedMap = new Set(getDeletedIdsRecord().events);
        const valid = (Array.isArray(parsed) ? parsed : []).filter((ev: any) => ev && ev.id && !deletedMap.has(ev.id));
        return res.json({ success: true, events: valid });
      }
    } catch (e) {}
    return res.json({ success: true, events: [] });
  });

  app.post("/api/events", (req, res) => {
    try {
      const incoming = req.body;
      const deletedMap = new Set(getDeletedIdsRecord().events);
      if (Array.isArray(incoming)) {
        const valid = incoming.filter((ev: any) => ev && ev.id && !deletedMap.has(ev.id));
        fs.writeFileSync(EVENTS_STORAGE_PATH, JSON.stringify(valid, null, 2), 'utf-8');
        return res.json({ success: true, count: valid.length });
      } else if (incoming && incoming.id) {
        if (deletedMap.has(incoming.id)) return res.json({ success: true, ignored: true });
        let list: any[] = [];
        try { if (fs.existsSync(EVENTS_STORAGE_PATH)) list = JSON.parse(fs.readFileSync(EVENTS_STORAGE_PATH, 'utf-8')) || []; } catch (e) {}
        const idx = list.findIndex(ev => ev.id === incoming.id);
        if (idx >= 0) list[idx] = incoming;
        else list.unshift(incoming);
        fs.writeFileSync(EVENTS_STORAGE_PATH, JSON.stringify(list, null, 2), 'utf-8');
        return res.json({ success: true, count: list.length });
      }
    } catch (e) {
      return res.status(500).json({ success: false, error: String(e) });
    }
    return res.status(400).json({ success: false, error: "Invalid payload" });
  });

  app.delete("/api/events/:id", (req, res) => {
    try {
      const { id } = req.params;
      registerDeletedId('events', id);
      if (fs.existsSync(EVENTS_STORAGE_PATH)) {
        let list: any[] = JSON.parse(fs.readFileSync(EVENTS_STORAGE_PATH, 'utf-8') || '[]');
        list = list.filter((ev: any) => ev && ev.id !== id);
        fs.writeFileSync(EVENTS_STORAGE_PATH, JSON.stringify(list, null, 2), 'utf-8');
      }
      return res.json({ success: true, id });
    } catch (e) {
      return res.status(500).json({ success: false, error: String(e) });
    }
  });

  // Admin Name multi-device persistence (Ustadz Samsul)
  app.get("/api/admin-name", (req, res) => {
    try {
      if (fs.existsSync(ADMIN_NAME_STORAGE_PATH)) {
        const raw = fs.readFileSync(ADMIN_NAME_STORAGE_PATH, 'utf-8');
        const parsed = JSON.parse(raw);
        return res.json({ success: true, adminName: parsed.name || 'Ustadz Samsul' });
      }
    } catch (e) {}
    return res.json({ success: true, adminName: 'Ustadz Samsul' });
  });

  app.post("/api/admin-name", (req, res) => {
    try {
      const { name } = req.body;
      if (typeof name === 'string' && name.trim()) {
        fs.writeFileSync(ADMIN_NAME_STORAGE_PATH, JSON.stringify({ name: name.trim() }, null, 2), 'utf-8');
        return res.json({ success: true, adminName: name.trim() });
      }
    } catch (e) {
      return res.status(500).json({ success: false, error: String(e) });
    }
    return res.status(400).json({ success: false, error: "Invalid payload" });
  });

  // WhatsApp Gateway Token storage & query endpoints for cross-device sharing
  app.get("/api/wa-token", (req, res) => {
    try {
      if (fs.existsSync(WA_TOKEN_STORAGE_PATH)) {
        const data = JSON.parse(fs.readFileSync(WA_TOKEN_STORAGE_PATH, 'utf-8'));
        return res.json(data);
      }
      if (fs.existsSync(SETTINGS_STORAGE_PATH)) {
        const settings = JSON.parse(fs.readFileSync(SETTINGS_STORAGE_PATH, 'utf-8'));
        if (settings.waGatewayToken) {
          return res.json({ token: settings.waGatewayToken, url: settings.waGatewayUrl || 'https://api.fonnte.com/send' });
        }
      }
      return res.json({ token: '', url: 'https://api.fonnte.com/send' });
    } catch (e) {
      return res.json({ token: '', url: 'https://api.fonnte.com/send' });
    }
  });

  app.post("/api/wa-token", (req, res) => {
    try {
      const { token, url } = req.body;
      const payload = {
        token: (token || '').trim(),
        url: (url || 'https://api.fonnte.com/send').trim(),
        updatedAt: new Date().toISOString()
      };
      fs.writeFileSync(WA_TOKEN_STORAGE_PATH, JSON.stringify(payload, null, 2), 'utf-8');

      // Also sync into settings if settings exists
      if (fs.existsSync(SETTINGS_STORAGE_PATH)) {
        try {
          const settings = JSON.parse(fs.readFileSync(SETTINGS_STORAGE_PATH, 'utf-8'));
          settings.waGatewayToken = payload.token;
          settings.waGatewayUrl = payload.url;
          fs.writeFileSync(SETTINGS_STORAGE_PATH, JSON.stringify(settings, null, 2), 'utf-8');
        } catch (e) {}
      }
      return res.json({ success: true, ...payload });
    } catch (e: any) {
      return res.status(500).json({ success: false, error: e?.message || String(e) });
    }
  });

  // WhatsApp Gateway Backend Proxy - sends message from Pesantren's own registered WA number safely without browser CORS errors
  app.post("/api/send-wa", async (req, res) => {
    try {
      const { target, message, token, url } = req.body;
      if (!target || !message) {
        return res.status(400).json({ success: false, error: "target and message are required" });
      }

      let gwToken = token;
      let gwUrl = url || 'https://api.fonnte.com/send';

      // If token not provided in body, check dedicated wa_token file first, then settings file
      if (!gwToken && fs.existsSync(WA_TOKEN_STORAGE_PATH)) {
        try {
          const waConfig = JSON.parse(fs.readFileSync(WA_TOKEN_STORAGE_PATH, 'utf-8'));
          if (waConfig.token) {
            gwToken = waConfig.token;
            if (waConfig.url) gwUrl = waConfig.url;
          }
        } catch (e) {}
      }

      if (!gwToken && fs.existsSync(SETTINGS_STORAGE_PATH)) {
        try {
          const settings = JSON.parse(fs.readFileSync(SETTINGS_STORAGE_PATH, 'utf-8'));
          gwToken = settings.waGatewayToken;
          if (settings.waGatewayUrl) gwUrl = settings.waGatewayUrl;
        } catch (e) {}
      }

      if (!gwToken) {
        return res.status(400).json({ 
          success: false, 
          error: "WhatsApp Gateway Token belum dikonfigurasi di Pengaturan Pesantren. Silakan hubungkan nomor WA Pesantren via Fonnte atau Gateway pilihan Anda." 
        });
      }

      const response = await fetch(gwUrl, {
        method: 'POST',
        headers: {
          'Authorization': gwToken,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          target: target,
          message: message
        })
      });

      const data = await response.json().catch(() => ({ status: response.ok }));
      return res.json({ success: response.ok, response: data });
    } catch (e: any) {
      console.error("Error dispatching WA via Gateway:", e);
      return res.status(500).json({ success: false, error: e?.message || String(e) });
    }
  });

  // Staff Users multi-device persistence
  app.get("/api/staff-users", (req, res) => {
    try {
      const deletedMap = new Set(getDeletedIdsRecord().staff_users);
      let list: any[] = [];
      if (fs.existsSync(STAFF_STORAGE_PATH)) {
        const raw = fs.readFileSync(STAFF_STORAGE_PATH, 'utf-8');
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          list = parsed.filter((u: any) => u && (!u.id || !deletedMap.has(u.id)));
        }
      }
      // Ensure default admin/staff muarifsamsul082@gmail.com has Ustadz Samsul
      const userEmail = 'muarifsamsul082@gmail.com';
      const existing = list.find(u => u && u.email && u.email.toLowerCase() === userEmail);
      if (existing) {
        if (!existing.fullName || existing.fullName === 'Muarif Samsul') {
          existing.fullName = 'Ustadz Samsul';
          existing.name = 'Ustadz Samsul';
          try { fs.writeFileSync(STAFF_STORAGE_PATH, JSON.stringify(list, null, 2), 'utf-8'); } catch (e) {}
        }
      } else if (!deletedMap.has('usr-admin-default')) {
        list.push({
          id: 'usr-admin-default',
          email: userEmail,
          fullName: 'Ustadz Samsul',
          name: 'Ustadz Samsul',
          role: 'admin',
          isConfirmed: true,
          registeredAt: '2026-01-01'
        });
        try { fs.writeFileSync(STAFF_STORAGE_PATH, JSON.stringify(list, null, 2), 'utf-8'); } catch (e) {}
      }
      return res.json({ success: true, staffUsers: list });
    } catch (e) {}
    return res.json({ success: true, staffUsers: [{ id: 'usr-admin-default', email: 'muarifsamsul082@gmail.com', fullName: 'Ustadz Samsul', role: 'admin' }] });
  });

  app.post("/api/staff-users", (req, res) => {
    try {
      const incoming = req.body;
      const deletedMap = new Set(getDeletedIdsRecord().staff_users);
      let list: any[] = [];
      if (fs.existsSync(STAFF_STORAGE_PATH)) {
        try {
          list = JSON.parse(fs.readFileSync(STAFF_STORAGE_PATH, 'utf-8'));
          if (!Array.isArray(list)) list = [];
        } catch (e) {}
      }

      if (incoming && incoming.replace && Array.isArray(incoming.staffUsers)) {
        const clean = incoming.staffUsers.filter((u: any) => u && u.email && (!u.id || !deletedMap.has(u.id)));
        fs.writeFileSync(STAFF_STORAGE_PATH, JSON.stringify(clean, null, 2), 'utf-8');
        return res.json({ success: true, count: clean.length });
      } else if (Array.isArray(incoming)) {
        const cleanIncoming = incoming.filter((u: any) => u && u.email && (!u.id || !deletedMap.has(u.id)));
        if (req.query.replace === 'true') {
          fs.writeFileSync(STAFF_STORAGE_PATH, JSON.stringify(cleanIncoming, null, 2), 'utf-8');
          return res.json({ success: true, count: cleanIncoming.length });
        }
        const map = new Map<string, any>();
        list.forEach(u => { if (u && u.email && (!u.id || !deletedMap.has(u.id))) map.set(u.email.toLowerCase(), u); });
        cleanIncoming.forEach(u => { if (u && u.email) map.set(u.email.toLowerCase(), u); });
        const merged = Array.from(map.values());
        fs.writeFileSync(STAFF_STORAGE_PATH, JSON.stringify(merged, null, 2), 'utf-8');
        return res.json({ success: true, count: merged.length });
      } else if (incoming && incoming.email) {
        if (incoming.id && deletedMap.has(incoming.id)) {
          return res.json({ success: true, count: list.length, ignored: true });
        }
        const emailKey = incoming.email.toLowerCase();
        const existingIdx = list.findIndex(u => u && ((incoming.id && u.id === incoming.id) || (u.email && u.email.toLowerCase() === emailKey)));
        if (existingIdx >= 0) {
          list[existingIdx] = { ...list[existingIdx], ...incoming };
        } else {
          list.push(incoming);
        }
        fs.writeFileSync(STAFF_STORAGE_PATH, JSON.stringify(list, null, 2), 'utf-8');
        return res.json({ success: true, count: list.length });
      }
    } catch (e) {
      return res.status(500).json({ success: false, error: String(e) });
    }
    return res.status(400).json({ success: false, error: "Invalid payload" });
  });

  app.delete("/api/staff-users/:id", (req, res) => {
    try {
      const { id } = req.params;
      registerDeletedId('staff_users', id);
      if (fs.existsSync(STAFF_STORAGE_PATH)) {
        let list: any[] = JSON.parse(fs.readFileSync(STAFF_STORAGE_PATH, 'utf-8') || '[]');
        list = list.filter((u: any) => u && u.id !== id && (!u.email || u.email.toLowerCase() !== id.toLowerCase()));
        fs.writeFileSync(STAFF_STORAGE_PATH, JSON.stringify(list, null, 2), 'utf-8');
      }
      return res.json({ success: true, id });
    } catch (e) {
      return res.status(500).json({ success: false, error: String(e) });
    }
  });

  // Staff Configs persistence (name, letter templates, signature photo, seal photo)
  app.get("/api/staff-configs", (req, res) => {
    try {
      if (fs.existsSync(STAFF_CONFIGS_STORAGE_PATH)) {
        const raw = fs.readFileSync(STAFF_CONFIGS_STORAGE_PATH, 'utf-8');
        const parsed = JSON.parse(raw);
        return res.json({ success: true, configs: parsed || {} });
      }
    } catch (e) {}
    return res.json({ success: true, configs: {} });
  });

  app.post("/api/staff-configs", (req, res) => {
    try {
      const incoming = req.body;
      let existing: Record<string, any> = {};
      if (fs.existsSync(STAFF_CONFIGS_STORAGE_PATH)) {
        try {
          existing = JSON.parse(fs.readFileSync(STAFF_CONFIGS_STORAGE_PATH, 'utf-8')) || {};
        } catch (e) {}
      }

      if (incoming && incoming.role && incoming.config) {
        existing[incoming.role] = { ...(existing[incoming.role] || {}), ...incoming.config };
      } else if (incoming && typeof incoming === 'object') {
        existing = { ...existing, ...incoming };
      }
      fs.writeFileSync(STAFF_CONFIGS_STORAGE_PATH, JSON.stringify(existing, null, 2), 'utf-8');
      return res.json({ success: true, configs: existing });
    } catch (e) {
      return res.status(500).json({ success: false, error: String(e) });
    }
  });

  // Dedicated image upload endpoint (saves photo to disk and returns accessible path or base64)
  app.post("/api/upload", (req, res) => {
    try {
      const { dataUrl, filename, category } = req.body;
      if (!dataUrl || typeof dataUrl !== 'string') {
        return res.status(400).json({ success: false, error: "dataUrl required" });
      }

      // Check if it's base64 data url
      const matches = dataUrl.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
      if (matches && matches.length === 3) {
        const ext = matches[1].split('/')[1] || 'png';
        const cleanExt = ext === 'jpeg' ? 'jpg' : ext;
        const safeName = (filename || `${category || 'img'}_${Date.now()}`).replace(/[^a-zA-Z0-9_-]/g, '_') + `.${cleanExt}`;
        const filePath = path.join(uploadsDir, safeName);
        fs.writeFileSync(filePath, Buffer.from(matches[2], 'base64'));
        const publicUrl = `/uploads/${safeName}`;
        return res.json({ success: true, url: publicUrl, dataUrl });
      }
      return res.json({ success: true, url: dataUrl, dataUrl });
    } catch (e) {
      return res.status(500).json({ success: false, error: String(e) });
    }
  });

  // API Route: AI Validation Assistant
  app.post("/api/ai/validate", async (req, res) => {
    try {
      const { type, studentData, contextData, extraPrompt } = req.body;

      if (!process.env.GEMINI_API_KEY) {
        return res.status(500).json({ error: "GEMINI_API_KEY is not configured in the environment. Please add it in Settings > Secrets." });
      }

      const ai = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });

      const systemInstruction = "Anda adalah Asisten AI Sistem Informasi Pondok Pesantren Al-Asy'ariyah. Tugas Anda adalah membantu pengurus memvalidasi persetujuan perizinan keluar, bukti pembayaran syahriyah, atau kedisiplinan santri dengan bijak, sopan, dan obyektif. Jawab dalam Bahasa Indonesia yang formal namun ramah.";
      let prompt = "";

      if (type === 'izin') {
        const points = studentData.disciplineLogs?.filter((d: any) => d.status !== 'Selesai').reduce((sum: number, d: any) => sum + d.points, 0) || 0;
        prompt = `
Tolong lakukan evaluasi kelayakan perizinan keluar untuk santri berikut:
Nama: ${studentData.fullName}
NIS: ${studentData.nis}
Kelas: ${studentData.class}
Total Poin Pelanggaran Aktif: ${points}
Catatan Riwayat Pelanggaran: ${JSON.stringify(studentData.disciplineLogs || [])}

Rencana Izin Keluar:
Keperluan: ${contextData.purpose}
Durasi/Tanggal Kembali: ${contextData.expectedReturn}

Evaluasi kelayakan berdasarkan aturan:
1. Jika poin pelanggaran aktif > 10, izin sebaiknya DITOLAK atau diberikan catatan pembinaan ketat.
2. Keperluan yang valid biasanya mencakup urusan keluarga darurat, sakit, atau administrasi penting.
Berikan keputusan/rekomendasi: [SETUJU], [SETUJU DENGAN CATATAN], atau [TOLAK] beserta alasannya secara singkat, padat, dan ramah.
        `;
      } else if (type === 'payment') {
        prompt = `
Tolong lakukan konfirmasi, pencocokan data, dan analisis keaslian bukti transfer/pembayaran syahriyah (SPP) berikut:
- Nama Santri: ${studentData.fullName}
- Nama Tagihan: ${contextData.billTitle}
- Nominal Tagihan: Rp ${contextData.billAmount?.toLocaleString('id-ID')}
- Metode/Tujuan Transfer Dipilih: ${contextData.paymentMethod}

Data Transfer Tujuan Resmi Pesantren:
- Bank Tujuan: ${contextData.destinationBank || '-'}
- Nomor Rekening Tujuan: ${contextData.destinationAccount || '-'}

Data Rekening Pengirim (Sesuai Konfirmasi Wali):
- Bank Pengirim: ${contextData.senderBank || '-'}
- Nomor Rekening Pengirim: ${contextData.senderAccountNumber || '-'}

Bukti transfer terunggah: ${contextData.proofUrl ? "Ada (Gambar Terlampir)" : "Tidak ada bukti terunggah"}

Instruksi Analisis Gambar Bukti Pembayaran:
1. Periksalah gambar bukti transfer yang dilampirkan (jika ada). 
2. COCOKKAN NOMINAL: Apakah nominal transfer yang tertera pada resi/bukti gambar SAMA dengan Nominal Tagihan (Rp ${contextData.billAmount?.toLocaleString('id-ID')})?
3. COCOKKAN REKENING TUJUAN: Apakah bank tujuan dan nomor rekening tujuan yang tertera di gambar resi cocok/sesuai dengan Bank Tujuan (${contextData.destinationBank}) dan Nomor Rekening Tujuan (${contextData.destinationAccount})?
4. DETEKSI REKAYASA/DUMMY: Laporkan jika bukti transfer tampak mencurigakan, berupa gambar internet generik, atau rekayasa. (Catatan: Jika gambar adalah pemandangan alam, gambar abstrak, atau screenshot yang bukan resi bank, nyatakan dengan tegas bahwa gambar tersebut BUKAN bukti pembayaran yang sah!).

Format Hasil Analisis Anda harus rapi dan terstruktur:
- **Status Validitas**: Terverifikasi Otomatis / Perlu Peninjauan / Gagal (Tulis salah satu)
- **Kesesuaian Nominal**: [Tulis analisis kesesuaian nominal tagihan dengan nilai di resi]
- **Kesesuaian Rekening Tujuan**: [Tulis analisis kecocokan bank & nomor rekening tujuan di resi dengan rekening tujuan transfer yang ditentukan]
- **Catatan Tambahan**: [Beri penjelasan tambahan jika ada keganjilan atau petunjuk bagi pengurus]

PENTING: Di akhir respons Anda, tuliskan baris berikut secara persis di baris baru untuk dibaca oleh sistem parser kami:
VERIFICATION_STATUS: [Terverifikasi Otomatis / Perlu Peninjauan / Gagal]
Pilih salah satu status yang paling tepat berdasarkan hasil analisis Anda.
        `;
      } else if (type === 'ppdb') {
        prompt = `
Tolong lakukan evaluasi kelayakan & kelengkapan berkas Pendaftaran Calon Santri Baru (PPDB) berikut:
Nama Calon Santri: ${studentData.fullName}
Gender: ${contextData.gender || 'Tidak ditentukan'}
Tempat, Tanggal Lahir: ${contextData.birthPlace || 'Tidak ditentukan'}, ${contextData.birthDate || 'Tidak ditentukan'}
Sekolah Asal: ${contextData.previousSchool || 'Tidak ditentukan'}
Nama Wali: ${contextData.parentName || 'Tidak ditentukan'}
Nomor HP Wali: ${contextData.parentPhone || 'Tidak ditentukan'}
Tanggal Pendaftaran: ${contextData.registrationDate || 'Tidak ditentukan'}

Kriteria Kelayakan & Kelengkapan Berkas:
1. Nama Calon Santri, Sekolah Asal, Nama Wali, dan Nomor HP Wali harus terisi dengan lengkap dan masuk akal (bukan strip atau kosong).
2. Nomor HP Wali harus valid (mengandung angka telepon seluler aktif).
3. Jika data di atas lengkap dan terisi dengan baik, sampaikan kesimpulan di baris paling atas atau dalam respons Anda: "REKOMENDASI: DIREKOMENDASIKAN UNTUK DITERIMA" karena berkas lengkap, akurat, dan valid.
4. Jika ada data krusial yang kosong, sampaikan kesimpulan: "REKOMENDASI: BUTUH KELENGKAPAN DATA".

Sampaikan hasil analisis Anda dengan ramah, sopan, dan terstruktur.
        `;
      } else if (type === 'login_help') {
        prompt = `
Tolong berikan respons cepat dan bantuan informasi login untuk Wali Santri:
- Pesan/Kendala yang disampaikan Wali: "${extraPrompt || '-'}"
- Nama Santri: ${studentData?.fullName || '-'}
- No. WhatsApp / HP Wali: ${studentData?.parentPhone || '-'}
- Informasi Status Sistem: ${contextData?.systemStatus || 'Pencarian Kredensial Wali Santri'}
${contextData?.matchFound ? `- Data Santri Terverifikasi: Nama: ${contextData.matchedName}, NIS: ${contextData.matchedNis}, Kelas: ${contextData.matchedClass}` : '- Data santri belum otomatis teridentifikasi secara langsung'}

Instruksi Asisten AI Cepat:
1. Awali dengan salam hangat dan islami (Assalamu'alaikum Warahmatullahi Wabarakatuh).
2. Jelaskan aturan login Portal Wali Santri:
   - Username: Nomor WhatsApp / HP Wali yang terdaftar (contoh: ${studentData?.parentPhone || '081234567890'}).
   - Password: NIS (Nomor Induk Santri) resmi santri (contoh: ${contextData?.matchedNis || '0001'}).
3. Berikan saran/arahan solusi yang konkret dan ramah. Jika data santri valid, pandu untuk langsung mencoba masuk dengan NIS tersebut.
4. Berikan opsi untuk menghubungi Admin WhatsApp Sekretariat jika nomor HP belum terdaftar atau lupa NIS.
5. Jawab dengan ringkas, padat, terstruktur rapi, dan menyejukkan hati.
        `;
      } else {
        prompt = `
Pertanyaan umum atau permintaan kustom dari pengurus:
"${extraPrompt}"

Data Santri Terkait (jika ada):
Nama: ${studentData?.fullName || "Tidak ditentukan"}
Riwayat: ${JSON.stringify(studentData || {})}

Berikan jawaban atau bimbingan yang sesuai dengan tradisi pesantren dan administrasi yang tertib.
        `;
      }

      // Extract image if available
      let imagePart: any = null;
      if (contextData && contextData.proofUrl && contextData.proofUrl.startsWith("data:image/")) {
        const matches = contextData.proofUrl.match(/^data:([a-zA-Z0-9]+\/[a-zA-Z0-9-.+]+);base64,(.+)$/);
        if (matches && matches.length === 3) {
          imagePart = {
            inlineData: {
              mimeType: matches[1],
              data: matches[2]
            }
          };
        }
      }

      // Resilient helper to call Gemini with automatic fallback to gemini-3.1-flash-lite on 503/UNAVAILABLE
      async function callGeminiWithFallback(aiClient: any, systemInst: string, userPrompt: string, imgPart?: any): Promise<any> {
        const primaryModel = 'gemini-3.6-flash';
        const fallbackModel = 'gemini-3.1-flash-lite';
        
        const parts: any[] = [{ text: systemInst + "\n\n" + userPrompt }];
        if (imgPart) {
          parts.push(imgPart);
        }

        const payload = {
          model: primaryModel,
          contents: [
            { role: 'user', parts }
          ]
        };

        try {
          console.log(`[Gemini API] Requesting primary: ${primaryModel}`);
          return await aiClient.models.generateContent(payload);
        } catch (err: any) {
          const errMsg = err?.message || "";
          const isUnavailable = 
            errMsg.includes("503") || 
            errMsg.toLowerCase().includes("unavailable") || 
            errMsg.toLowerCase().includes("overloaded") || 
            errMsg.toLowerCase().includes("demand") ||
            errMsg.toLowerCase().includes("resource_exhausted") ||
            errMsg.toLowerCase().includes("rate limit") ||
            errMsg.toLowerCase().includes("capacity");
          
          if (isUnavailable) {
            console.log(`[Gemini API] Primary model busy, switching to fallback: ${fallbackModel}`);
            try {
              return await aiClient.models.generateContent({
                ...payload,
                model: fallbackModel
              });
            } catch (fallbackErr: any) {
              const fallbackMsg = fallbackErr?.message || "";
              console.log(`[Gemini API] Fallback primary path exhausted, waiting and retrying fallback: ${fallbackModel}`);
              await new Promise(resolve => setTimeout(resolve, 1500));
              try {
                return await aiClient.models.generateContent({
                  ...payload,
                  model: fallbackModel
                });
              } catch (retryErr: any) {
                console.error("Gemini API Ultimate Failure:", retryErr);
                throw retryErr;
              }
            }
          }
          
          // For other transient errors, perform a single retry with a brief delay
          console.log("[Gemini API] Primary model transient interruption. Retrying primary in 1 second...");
          await new Promise(resolve => setTimeout(resolve, 1000));
          try {
            return await aiClient.models.generateContent(payload);
          } catch (retryErr: any) {
            console.log(`[Gemini API] Primary retry interrupted, switching to last-resort fallback: ${fallbackModel}`);
            try {
              return await aiClient.models.generateContent({
                ...payload,
                model: fallbackModel
              });
            } catch (finalErr: any) {
              console.error("Gemini API Ultimate Failure:", finalErr);
              throw finalErr;
            }
          }
        }
      }

      const response = await callGeminiWithFallback(ai, systemInstruction, prompt, imagePart);

      let aiStatus = 'Perlu Peninjauan';
      if (type === 'payment') {
        const matchStatus = response.text.match(/VERIFICATION_STATUS:\s*(Terverifikasi Otomatis|Perlu Peninjauan|Gagal)/i);
        if (matchStatus) {
          aiStatus = matchStatus[1].trim();
        } else {
          // fallback checks
          if (response.text.includes('Terverifikasi Otomatis') || response.text.includes('Lulus Verifikasi')) {
            aiStatus = 'Terverifikasi Otomatis';
          } else if (response.text.includes('Gagal') || response.text.includes('Ditolak')) {
            aiStatus = 'Gagal';
          }
        }
      }

      res.json({ result: response.text, aiStatus });
    } catch (error: any) {
      console.error("Gemini API Error:", error);
      res.status(500).json({ error: error?.message || "Internal server error during AI analysis" });
    }
  });

  // Donations multi-device persistence
  app.get("/api/donations", (req, res) => {
    try {
      if (fs.existsSync(DONATIONS_STORAGE_PATH)) {
        const raw = fs.readFileSync(DONATIONS_STORAGE_PATH, 'utf-8');
        const parsed = JSON.parse(raw);
        const deletedMap = new Set(getDeletedIdsRecord().donations);
        const valid = (Array.isArray(parsed) ? parsed : []).filter((d: any) => d && d.id && !deletedMap.has(d.id));
        return res.json({ success: true, donations: valid });
      }
    } catch (e) {
      console.error("Error reading donations file:", e);
    }
    return res.json({ success: true, donations: [] });
  });

  app.post("/api/donations", (req, res) => {
    try {
      const incoming = req.body;
      let list: any[] = [];
      if (fs.existsSync(DONATIONS_STORAGE_PATH)) {
        try {
          list = JSON.parse(fs.readFileSync(DONATIONS_STORAGE_PATH, 'utf-8'));
          if (!Array.isArray(list)) list = [];
        } catch (e) {}
      }
      const deletedMap = new Set(getDeletedIdsRecord().donations);

      if (incoming && incoming.replace && Array.isArray(incoming.donations)) {
        list = incoming.donations.filter((d: any) => d && d.id && !deletedMap.has(d.id));
        fs.writeFileSync(DONATIONS_STORAGE_PATH, JSON.stringify(list, null, 2), 'utf-8');
        return res.json({ success: true, count: list.length, donations: list });
      } else if (Array.isArray(incoming)) {
        list = incoming.filter((d: any) => d && d.id && !deletedMap.has(d.id));
        fs.writeFileSync(DONATIONS_STORAGE_PATH, JSON.stringify(list, null, 2), 'utf-8');
        return res.json({ success: true, count: list.length, donations: list });
      } else if (incoming && incoming.id) {
        if (deletedMap.has(incoming.id)) {
          return res.json({ success: true, count: list.length, ignored: true });
        }
        const existingIdx = list.findIndex(d => d.id === incoming.id);
        if (existingIdx >= 0) {
          list[existingIdx] = incoming;
        } else {
          list = [incoming, ...list];
        }
        fs.writeFileSync(DONATIONS_STORAGE_PATH, JSON.stringify(list, null, 2), 'utf-8');
        return res.json({ success: true, count: list.length, donation: incoming });
      }
    } catch (e) {
      console.error("Error saving donations:", e);
      return res.status(500).json({ success: false, error: String(e) });
    }
    return res.status(400).json({ success: false, error: "Invalid payload" });
  });

  app.delete("/api/donations/:id", (req, res) => {
    try {
      const { id } = req.params;
      registerDeletedId('donations', id);
      if (fs.existsSync(DONATIONS_STORAGE_PATH)) {
        const raw = fs.readFileSync(DONATIONS_STORAGE_PATH, 'utf-8');
        const list = JSON.parse(raw);
        if (Array.isArray(list)) {
          const next = list.filter((d: any) => d && d.id !== id);
          fs.writeFileSync(DONATIONS_STORAGE_PATH, JSON.stringify(next, null, 2), 'utf-8');
        }
      }
      return res.json({ success: true, id });
    } catch (e) {
      return res.status(500).json({ success: false, error: String(e) });
    }
  });

  // Integrated QR Payment Session & Automatic Lunas Verification Routes
  app.post("/api/payments/qr-create", (req, res) => {
    try {
      const { billId, studentId, studentName, amount, baseAmount, uniqueCode, bankName, accountNumber, accountName } = req.body || {};
      if (!billId) {
        return res.status(400).json({ success: false, error: "billId required" });
      }
      let sessions: any[] = [];
      if (fs.existsSync(QR_PAYMENT_SESSIONS_PATH)) {
        try {
          sessions = JSON.parse(fs.readFileSync(QR_PAYMENT_SESSIONS_PATH, 'utf-8'));
          if (!Array.isArray(sessions)) sessions = [];
        } catch (e) {}
      }
      const existing = sessions.find(s => s.billId === billId);
      if (existing && existing.status === 'PAID') {
        return res.json({ success: true, session: existing });
      }
      const sessionObj = {
        sessionId: existing?.sessionId || `QR-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`,
        billId,
        studentId: studentId || '',
        studentName: studentName || '',
        amount: Number(amount) || 0,
        baseAmount: Number(baseAmount) || Number(amount) || 0,
        uniqueCode: Number(uniqueCode) || 0,
        bankName: bankName || 'QRIS Pesantren',
        accountNumber: accountNumber || '',
        accountName: accountName || "Pondok Pesantren Al-Asy'ariyah",
        status: 'PENDING',
        createdAt: existing?.createdAt || new Date().toISOString()
      };
      if (existing) {
        sessions = sessions.map(s => s.billId === billId ? sessionObj : s);
      } else {
        sessions = [sessionObj, ...sessions.slice(0, 499)];
      }
      fs.writeFileSync(QR_PAYMENT_SESSIONS_PATH, JSON.stringify(sessions, null, 2), 'utf-8');
      return res.json({ success: true, session: sessionObj });
    } catch (e) {
      return res.status(500).json({ success: false, error: String(e) });
    }
  });

  app.get("/api/payments/qr-status/:billId", (req, res) => {
    try {
      const { billId } = req.params;
      if (fs.existsSync(BILLS_STORAGE_PATH)) {
        const bills = JSON.parse(fs.readFileSync(BILLS_STORAGE_PATH, 'utf-8') || '[]');
        const foundBill = Array.isArray(bills) ? bills.find((b: any) => b && b.id === billId) : null;
        if (foundBill && foundBill.status === 'Lunas') {
          return res.json({ success: true, paid: true, status: 'PAID', bill: foundBill });
        }
      }
      if (fs.existsSync(QR_PAYMENT_SESSIONS_PATH)) {
        const sessions = JSON.parse(fs.readFileSync(QR_PAYMENT_SESSIONS_PATH, 'utf-8') || '[]');
        const foundSession = Array.isArray(sessions) ? sessions.find((s: any) => s && s.billId === billId) : null;
        if (foundSession) {
          return res.json({ success: true, paid: foundSession.status === 'PAID', status: foundSession.status, session: foundSession });
        }
      }
      return res.json({ success: true, paid: false, status: 'PENDING' });
    } catch (e) {
      return res.status(500).json({ success: false, error: String(e) });
    }
  });

  app.post("/api/payments/qr-verify", (req, res) => {
    try {
      const {
        billId,
        studentId,
        studentName,
        amount,
        baseAmount,
        uniqueCode,
        finalAmount,
        paidAmount,
        qrScanned,
        bankName,
        accountNumber,
        billTitle,
        dueDate,
        category,
        nis
      } = req.body || {};
      if (!billId) {
        return res.status(400).json({ success: false, verified: false, error: "billId required" });
      }

      const paidIso = new Date().toISOString();
      const paidDateStr = paidIso.split('T')[0];

      // Read existing sessions & bills to validate QR scan & nominal match
      let sessions: any[] = [];
      if (fs.existsSync(QR_PAYMENT_SESSIONS_PATH)) {
        try {
          sessions = JSON.parse(fs.readFileSync(QR_PAYMENT_SESSIONS_PATH, 'utf-8'));
          if (!Array.isArray(sessions)) sessions = [];
        } catch (e) {}
      }
      const existingIdx = sessions.findIndex(s => s.billId === billId);
      const existingSession = existingIdx >= 0 ? sessions[existingIdx] : null;

      let bills: any[] = [];
      if (fs.existsSync(BILLS_STORAGE_PATH)) {
        try {
          bills = JSON.parse(fs.readFileSync(BILLS_STORAGE_PATH, 'utf-8'));
          if (!Array.isArray(bills)) bills = [];
        } catch (e) {}
      }
      const billIdx = bills.findIndex(b => b && b.id === billId);
      const existingBill = billIdx >= 0 ? bills[billIdx] : null;

      const expectedFinal = Number(
        existingSession?.amount ||
        existingBill?.finalAmount ||
        finalAmount ||
        amount ||
        0
      );
      const expectedBase = Number(
        existingSession?.baseAmount ||
        existingBill?.baseAmount ||
        existingBill?.amount ||
        baseAmount ||
        amount ||
        0
      );
      const submittedPaid = Number(paidAmount ?? finalAmount ?? amount ?? 0);

      const isAmountMatched =
        submittedPaid > 0 &&
        (submittedPaid === expectedFinal ||
          submittedPaid === expectedBase ||
          expectedFinal === 0);

      if (!isAmountMatched) {
        return res.status(400).json({
          success: false,
          verified: false,
          error: `Nominal pembayaran QRIS tidak sesuai. Dibayar Rp ${submittedPaid.toLocaleString('id-ID')}, tagihan QRIS Rp ${expectedFinal.toLocaleString('id-ID')}.`
        });
      }

      // 1. Update QR payment session
      const updatedSession = {
        ...(existingSession || { sessionId: `QR-${Date.now()}` }),
        billId,
        studentId: studentId || existingSession?.studentId || '',
        studentName: studentName || existingSession?.studentName || '',
        amount: expectedFinal || submittedPaid,
        paidAmount: submittedPaid,
        qrScanned: qrScanned !== false,
        amountMatched: true,
        status: 'PAID',
        paidAt: paidIso
      };
      if (existingIdx >= 0) sessions[existingIdx] = updatedSession;
      else sessions = [updatedSession, ...sessions.slice(0, 499)];
      fs.writeFileSync(QR_PAYMENT_SESSIONS_PATH, JSON.stringify(sessions, null, 2), 'utf-8');

      // 2. Automatically verify and mark matching bill as Lunas in .portal_bills.json
      const methodLabel = `QRIS Payment (${bankName || existingSession?.bankName || 'Pesantren'}) - Terverifikasi Otomatis`;
      const autoLog = {
        uploadedBy: studentName || existingBill?.studentName || 'Walisantri',
        uploadedAt: paidIso,
        verifiedAt: paidIso,
        aiResult: `QRIS telah dipindai & nominal sesuai (Rp ${submittedPaid.toLocaleString('id-ID')}) ke ${bankName || existingSession?.bankName || 'QRIS Pesantren'}. Status otomatis LUNAS.`
      };

      let updatedBill: any;
      if (billIdx >= 0) {
        updatedBill = {
          ...existingBill,
          status: 'Lunas',
          verificationStatus: 'Terverifikasi Otomatis',
          paymentMethod: methodLabel,
          paidDate: paidDateStr,
          paymentDate: paidDateStr,
          baseAmount: baseAmount ?? existingBill.baseAmount ?? existingBill.amount,
          uniqueCode: uniqueCode ?? existingBill.uniqueCode ?? 0,
          finalAmount: expectedFinal || submittedPaid,
          verificationLogs: [...(existingBill.verificationLogs || []), autoLog]
        };
        bills[billIdx] = updatedBill;
      } else {
        updatedBill = {
          id: billId,
          studentId: studentId || '',
          studentName: studentName || '',
          nis: nis || '',
          title: billTitle || 'Tagihan Santri',
          amount: Number(baseAmount ?? amount ?? submittedPaid) || 0,
          baseAmount: Number(baseAmount ?? amount ?? submittedPaid) || 0,
          uniqueCode: Number(uniqueCode) || 0,
          finalAmount: expectedFinal || submittedPaid,
          dueDate: dueDate || paidDateStr,
          category: category || 'Syahriyah',
          status: 'Lunas',
          verificationStatus: 'Terverifikasi Otomatis',
          paymentMethod: methodLabel,
          paidDate: paidDateStr,
          paymentDate: paidDateStr,
          verificationLogs: [autoLog]
        };
        bills.push(updatedBill);
      }
      fs.writeFileSync(BILLS_STORAGE_PATH, JSON.stringify(bills, null, 2), 'utf-8');

      return res.json({
        success: true,
        verified: true,
        session: updatedSession,
        bill: updatedBill
      });
    } catch (e) {
      console.error("QR verify error:", e);
      return res.status(500).json({ success: false, verified: false, error: String(e) });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
