// Supabase Client & Real-time Cloud Sync Engine for Magra School Management ERP V118
import { saveTeacherCustomPhoto, isAssistantHeadPhoto } from './photoStorage.js';
import { AUTHENTIC_FEE_DEPOSITS, AUTHENTIC_INCOMES, isLegacyClass7SeedStudent } from './mockData.js';

const DEFAULT_URL = 'https://iyznvucpjubelabwsiba.supabase.co';
const DEFAULT_KEY = 'sb_publishable_bIhO90sDYYb5Wi5pqlrAdg_G4TUov22';

const STORAGE_KEY_URL = 'magra_supabase_url';
const STORAGE_KEY_KEY = 'magra_supabase_anon_key';
const STORAGE_KEY_AUTO_SYNC = 'magra_supabase_auto_sync';

export const SYNC_KEYS = [
  'magra_finance_fees',
  'magra_finance_deposits',
  'magra_finance_incomes',
  'magra_finance_expenses',
  'magra_db_students',
  'magra_db_teachers',
  'magra_db_staff',
  'magra_db_marks',
  'magra_db_exams',
  'magra_db_notices'
];

export function cleanSupabaseUrl(url) {
  if (!url) return '';
  return String(url)
    .trim()
    .replace(/\/+$/, '')
    .replace(/\/rest\/v1\/?$/i, '')
    .trim();
}

export function getSupabaseConfig() {
  const env = (typeof import.meta !== 'undefined' && import.meta.env) ? import.meta.env : {};
  let url = (localStorage.getItem(STORAGE_KEY_URL) || env.VITE_SUPABASE_URL || DEFAULT_URL || '').trim();
  url = cleanSupabaseUrl(url);
  const anonKey = (localStorage.getItem(STORAGE_KEY_KEY) || env.VITE_SUPABASE_ANON_KEY || DEFAULT_KEY || '').trim();
  const autoSync = localStorage.getItem(STORAGE_KEY_AUTO_SYNC) !== 'false';
  return { url, anonKey, autoSync, isConfigured: Boolean(url && anonKey) };
}

export function saveSupabaseConfig(url, anonKey, autoSync = true) {
  const cleanUrl = cleanSupabaseUrl(url);
  const cleanKey = (anonKey || '').trim();
  if (cleanUrl) localStorage.setItem(STORAGE_KEY_URL, cleanUrl);
  else localStorage.removeItem(STORAGE_KEY_URL);

  if (cleanKey) localStorage.setItem(STORAGE_KEY_KEY, cleanKey);
  else localStorage.removeItem(STORAGE_KEY_KEY);

  localStorage.setItem(STORAGE_KEY_AUTO_SYNC, String(autoSync));
  return getSupabaseConfig();
}

export async function testSupabaseConnection(url, anonKey) {
  const targetUrl = cleanSupabaseUrl(url);
  const targetKey = (anonKey || '').trim();
  if (!targetUrl || !targetKey) throw new Error('Supabase URL এবং Anon Key উভয়ই প্রয়োজন');

  // Test against app_sync_store or root
  const endpoint = targetUrl + '/rest/v1/app_sync_store?select=count';
  const res = await fetch(endpoint, {
    method: 'GET',
    headers: {
      apikey: targetKey,
      Authorization: 'Bearer ' + targetKey,
      Prefer: 'count=exact'
    }
  });

  if (!res.ok) {
    const rootRes = await fetch(targetUrl + '/rest/v1/', {
      headers: { apikey: targetKey, Authorization: 'Bearer ' + targetKey }
    });
    if (rootRes.ok) {
      return { ok: true, status: rootRes.status, needsTables: true };
    }
    const txt = await res.text();
    throw new Error('সংযোগে ত্রুটি (' + res.status + '): ' + (txt || 'URL বা Key সঠিক নয়'));
  }
  return { ok: true, status: res.status };
}

export async function supabaseRequest(table, options = {}) {
  const { url, anonKey, isConfigured } = getSupabaseConfig();
  if (!isConfigured) return null;

  const { method = 'GET', query = '', body = null, headers = {} } = options;
  const queryString = query ? (query.startsWith('?') ? query : ('?' + query)) : '';
  const endpoint = url + '/rest/v1/' + table + queryString;

  const defaultHeaders = {
    apikey: anonKey,
    Authorization: 'Bearer ' + anonKey,
    'Content-Type': 'application/json',
    ...headers
  };

  if (method === 'POST' || method === 'PUT' || method === 'PATCH') {
    if (!defaultHeaders['Prefer']) {
      defaultHeaders['Prefer'] = 'return=representation,resolution=merge-duplicates';
    }
  }

  const fetchOptions = {
    method,
    headers: defaultHeaders
  };
  if (body) {
    fetchOptions.body = JSON.stringify(body);
  }

  const res = await fetch(endpoint, fetchOptions);
  if (!res.ok) {
    const errorText = await res.text();
    console.warn('Supabase ' + method + ' on ' + table + ' error:', errorText);
    throw new Error(errorText || ('Supabase error (' + res.status + ')'));
  }

  if (res.status === 204) return null;
  return await res.json();
}

// Filter helper to reject obsolete dummy test mock receipts
export const isLegacyMockReceipt = (x) => {
  if (!x) return true;
  const id = String(x.id || '');
  const rno = String(x.receipt_no || x.receiptNo || '');
  if (rno.includes('মপাউইবি') && !rno.includes('মপাইউবি')) return true;
  if (id === 'mock-fee-1' || id === 'mock-fee-2') return true;
  return false;
};

// Push a single key to Supabase app_sync_store
const syncDebounceTimers = {};
const lastLocalMutationAt = {};
const inFlightPushKeys = new Set();
const DELETED_STUDENTS_KEY = 'magra_db_students_deleted_ids';

function getDeletedStudentMap() {
  try {
    const raw = JSON.parse(localStorage.getItem(DELETED_STUDENTS_KEY) || '[]');
    if (!Array.isArray(raw)) return new Map();
    const cutoff = Date.now() - 30 * 24 * 60 * 60 * 1000;
    const map = new Map();
    raw.forEach(item => {
      if (item && item.k && Number(item.ts) > cutoff) {
        map.set(String(item.k).toUpperCase().trim(), Number(item.ts));
      }
    });
    return map;
  } catch {
    return new Map();
  }
}

function saveDeletedStudentMap(map) {
  try {
    const arr = Array.from(map.entries()).slice(-500).map(([k, ts]) => ({ k, ts }));
    localStorage.setItem(DELETED_STUDENTS_KEY, JSON.stringify(arr));
  } catch { }
}

export function recordStudentDeletions(items = []) {
  const list = Array.isArray(items) ? items : [items];
  const map = getDeletedStudentMap();
  const now = Date.now();
  list.forEach(s => {
    if (!s) return;
    if (typeof s === 'string') {
      map.set(s.toUpperCase().trim(), now);
    } else {
      if (s.id) map.set(String(s.id).toUpperCase().trim(), now);
      if (s.student_id) map.set(String(s.student_id).toUpperCase().trim(), now);
    }
  });
  saveDeletedStudentMap(map);
  lastLocalMutationAt['magra_db_students'] = now;
}

export function clearStudentDeletions(items = []) {
  const list = Array.isArray(items) ? items : [items];
  const map = getDeletedStudentMap();
  let changed = false;
  list.forEach(s => {
    if (!s) return;
    const keys = typeof s === 'string' ? [s] : [s.id, s.student_id].filter(Boolean);
    keys.forEach(k => {
      const norm = String(k).toUpperCase().trim();
      if (map.delete(norm)) changed = true;
    });
  });
  if (changed) saveDeletedStudentMap(map);
}

export function pushKeyToCloud(key, value) {
  const { isConfigured, autoSync } = getSupabaseConfig();
  lastLocalMutationAt[key] = Date.now();
  if (!isConfigured || !autoSync) return;

  // Never push corrupted/truncated arrays for critical academic tables
  if (Array.isArray(value)) {
    if (key === 'magra_db_marks' && value.length < 500) {
      return;
    }
    if (key === 'magra_db_teachers' && value.length < 15) {
      return;
    }
    if (key === 'magra_finance_fees') {
      value = value.filter(x => !isLegacyMockReceipt(x));
    }
    if (key === 'magra_finance_deposits') {
      value = Array.isArray(value) ? value : [];
    }
    if (key === 'magra_db_students') {
      value = value.filter(x => x && !isLegacyClass7SeedStudent(x));
    }
  }

  const executePush = async () => {
    inFlightPushKeys.add(key);
    try {
      let payload = value;
      if (typeof payload === 'string') {
        try { payload = JSON.parse(payload); } catch { }
      }
      await supabaseRequest('app_sync_store', {
        method: 'POST',
        body: {
          key,
          value: payload,
          updated_at: new Date().toISOString()
        },
        headers: { Prefer: 'resolution=merge-duplicates' }
      });
      console.log('☁️ Synced to cloud:', key);
    } catch (e) {
      console.warn('Cloud sync push failed for ' + key + ':', e.message);
    } finally {
      inFlightPushKeys.delete(key);
    }
  };

  if (syncDebounceTimers[key]) clearTimeout(syncDebounceTimers[key]);

  // Instant push (0ms, no macrotask delay) for critical financial and student registry writes
  if (key === 'magra_finance_fees' || key === 'magra_finance_deposits' || key === 'magra_db_students') {
    executePush();
  } else {
    syncDebounceTimers[key] = setTimeout(executePush, 300);
  }
}

// Pull all keys from cloud app_sync_store into localStorage
export async function pullAllFromCloud() {
  const { isConfigured } = getSupabaseConfig();
  if (!isConfigured) return false;

  try {
    const pullStartedAt = Date.now();
    const rows = await supabaseRequest('app_sync_store', { query: 'select=*' });
    if (!Array.isArray(rows) || rows.length === 0) return false;

    let updatedAny = false;
    rows.forEach(r => {
      if (r && r.key && r.value !== undefined) {
        // Protect critical academic datasets from being overwritten by corrupted cloud data
        if (r.key === 'magra_db_marks') {
          if (!Array.isArray(r.value) || r.value.length < 500) return;
        }
        if (r.key === 'magra_db_teachers') {
          if (!Array.isArray(r.value) || r.value.length < 15) return;
        }

        const cur = localStorage.getItem(r.key);

        // Smart union merge for fee records to NEVER delete locally entered receipts
        if (r.key === 'magra_finance_fees' && Array.isArray(r.value)) {
          let localArr = [];
          try {
            if (cur) localArr = JSON.parse(cur);
          } catch { }
          if (!Array.isArray(localArr)) localArr = [];

          // STRICTLY PURGE ALL LEGACY MOCK RECEIPTS (1070/1065) FROM BOTH CLOUD AND LOCAL
          const cloudArr = r.value.filter(x => !isLegacyMockReceipt(x)).map(x => {
            if (x && (x.deposit_id === 'DEP-1795846752608' || x.deposit_id === 'DEP-1732104500000')) {
              return { ...x, deposit_id: 'DEP-1795584131154' };
            }
            return x;
          });
          const cleanLocal = localArr.filter(x => !isLegacyMockReceipt(x)).map(x => {
            if (x && (x.deposit_id === 'DEP-1795846752608' || x.deposit_id === 'DEP-1732104500000')) {
              return { ...x, deposit_id: 'DEP-1795584131154' };
            }
            return x;
          });
          const cloudIdMap = new Map();
          const cloudReceiptMap = new Map();
          cloudArr.forEach(x => {
            if (x && x.id) cloudIdMap.set(String(x.id), x);
            const rno = x?.receipt_no || x?.receiptNo;
            if (rno) cloudReceiptMap.set(String(rno).trim(), x);
          });
          let localHasUnsynced = false;
          const merged = [...cloudArr];

          cleanLocal.forEach(localItem => {
            if (!localItem) return;
            const idStr = localItem.id ? String(localItem.id) : null;
            const rnoStr = (localItem.receipt_no || localItem.receiptNo) ? String(localItem.receipt_no || localItem.receiptNo).trim() : null;
            const inCloudById = idStr && cloudIdMap.has(idStr);
            const inCloudByReceipt = rnoStr && cloudReceiptMap.has(rnoStr);

            if (!inCloudById && !inCloudByReceipt) {
              merged.push(localItem);
              localHasUnsynced = true;
            }
          });

          merged.sort((a, b) => {
            const getSeq = (rec) => {
              if (!rec) return 0;
              const rno = rec.receipt_no || rec.receiptNo;
              if (!rno) return 0;
              const parts = String(rno).split('/');
              const lastPart = parts[parts.length - 1];
              const bnDigits = { '০': 0, '১': 1, '২': 2, '৩': 3, '৪': 4, '৫': 5, '৬': 6, '৭': 7, '৮': 8, '৯': 9 };
              const str = String(lastPart).trim();
              const converted = str.split('').map(ch => bnDigits[ch] !== undefined ? bnDigits[ch] : ch).join('');
              const m = converted.match(/\d+/);
              return m ? parseInt(m[0], 10) : 0;
            };
            return getSeq(a) - getSeq(b);
          });

          const mergedStr = JSON.stringify(merged);
          if (cur !== mergedStr) {
            localStorage.setItem(r.key, mergedStr);
            updatedAny = true;
            window.dispatchEvent(new CustomEvent('magra_data_sync', { detail: { key: r.key } }));
          }

          if (localHasUnsynced || cloudArr.length !== r.value.length) {
            pushKeyToCloud(r.key, merged);
          }
          return;
        }

        // Smart union merge for deposits, strictly preserving all authentic deposits and purging duplicate/obsolete ones
        if (r.key === 'magra_finance_deposits' && Array.isArray(r.value)) {
          let localArr = [];
          try {
            if (cur) localArr = JSON.parse(cur);
          } catch { }
          if (!Array.isArray(localArr)) localArr = [];

          const cloudArr = r.value.filter(d => d && d.id !== 'DEP-1732104500000' && d.id !== 'DEP-1795846752608');
          const cleanLocal = localArr.filter(d => d && d.id !== 'DEP-1732104500000' && d.id !== 'DEP-1795846752608');
          const cloudIdMap = new Map(cloudArr.map(x => [x.id, x]));
          let localHasUnsynced = false;
          const merged = [...cloudArr];

          cleanLocal.forEach(localItem => {
            if (localItem && localItem.id && !cloudIdMap.has(localItem.id)) {
              merged.push(localItem);
              localHasUnsynced = true;
            }
          });

          // Ensure authentic deposits are always present
          AUTHENTIC_FEE_DEPOSITS.forEach(ad => {
            if (!merged.some(d => d.id === ad.id || d.deposit_no === ad.deposit_no)) {
              merged.push(ad);
              localHasUnsynced = true;
            }
          });

          const mergedStr = JSON.stringify(merged);
          if (cur !== mergedStr) {
            localStorage.setItem(r.key, mergedStr);
            updatedAny = true;
            window.dispatchEvent(new CustomEvent('magra_data_sync', { detail: { key: r.key } }));
          }

          if (localHasUnsynced || cloudArr.length !== r.value.length || cleanLocal.length !== localArr.length) {
            pushKeyToCloud(r.key, merged);
          }
          return;
        }

        // Smart union merge for incomes, strictly preserving authentic income vouchers and purging duplicate/obsolete ones
        if (r.key === 'magra_finance_incomes' && Array.isArray(r.value)) {
          let localArr = [];
          try {
            if (cur) localArr = JSON.parse(cur);
          } catch { }
          if (!Array.isArray(localArr)) localArr = [];

          const cloudArr = r.value.filter(inc => inc && inc.id !== 'INC-DEP-DEP-1732104500000' && inc.id !== 'INC-DEP-DEP-1795846752608' && inc.deposit_id !== 'DEP-1732104500000' && inc.deposit_id !== 'DEP-1795846752608');
          const cleanLocal = localArr.filter(inc => inc && inc.id !== 'INC-DEP-DEP-1732104500000' && inc.id !== 'INC-DEP-DEP-1795846752608' && inc.deposit_id !== 'DEP-1732104500000' && inc.deposit_id !== 'DEP-1795846752608');
          const cloudIdMap = new Map(cloudArr.map(x => [x.id, x]));
          let localHasUnsynced = false;
          const merged = [...cloudArr];

          cleanLocal.forEach(localItem => {
            if (localItem && localItem.id && !cloudIdMap.has(localItem.id)) {
              merged.push(localItem);
              localHasUnsynced = true;
            }
          });

          // Ensure authentic income vouchers are always present
          (AUTHENTIC_INCOMES || []).forEach(ai => {
            if (!merged.some(inc => inc.id === ai.id || (inc.deposit_id && inc.deposit_id === ai.deposit_id))) {
              merged.push(ai);
              localHasUnsynced = true;
            }
          });

          const mergedStr = JSON.stringify(merged);
          if (cur !== mergedStr) {
            localStorage.setItem(r.key, mergedStr);
            updatedAny = true;
            window.dispatchEvent(new CustomEvent('magra_data_sync', { detail: { key: r.key } }));
          }

          if (localHasUnsynced || cloudArr.length !== r.value.length || cleanLocal.length !== localArr.length) {
            pushKeyToCloud(r.key, merged);
          }
          return;
        }

        // Smart merge for teachers to strictly preserve custom photos and qualifications
        if (r.key === 'magra_db_teachers' && Array.isArray(r.value)) {
          let localArr = [];
          try {
            if (cur) localArr = JSON.parse(cur);
          } catch { }
          if (!Array.isArray(localArr)) localArr = [];

          const localMap = new Map();
          localArr.forEach(t => {
            if (t.id) localMap.set(String(t.id).toLowerCase(), t);
            if (t.employee_id) localMap.set(String(t.employee_id).toLowerCase(), t);
          });

          let hasLocalNewerPhoto = false;
          const mergedTeachers = r.value.map(cloudT => {
            const idKey = String(cloudT.id || '').toLowerCase();
            const empKey = String(cloudT.employee_id || '').toLowerCase();
            const localT = localMap.get(idKey) || localMap.get(empKey);

            let photo = cloudT.photo_url || cloudT.photo || '';
            const isHeadT = (
              cloudT.id === 't-1' ||
              (cloudT.employee_id || '').toUpperCase() === 'EMP-001' ||
              ((cloudT.designation || '').includes('প্রধান শিক্ষক') && !(cloudT.designation || '').includes('সহকারী')) ||
              (cloudT.name_bn || '').includes('শফিকুল')
            );
            if (isHeadT && isAssistantHeadPhoto(photo)) {
              photo = '';
            }
            // If cloud has placeholder or empty, but local has real photo, keep local!
            if ((!photo || !photo.startsWith('data:image')) && localT) {
              const localPhoto = localT.photo_url || localT.photo || '';
              if (localPhoto && localPhoto.startsWith('data:image')) {
                if (!isHeadT || !isAssistantHeadPhoto(localPhoto)) {
                  photo = localPhoto;
                  hasLocalNewerPhoto = true;
                }
              }
            }
            if (photo && photo.startsWith('data:image')) {
              if (!isHeadT || !isAssistantHeadPhoto(photo)) {
                saveTeacherCustomPhoto(cloudT, photo);
              }
            }
            return {
              ...cloudT,
              photo_url: photo || cloudT.photo_url,
              photo: photo || cloudT.photo
            };
          });

          const mergedStr = JSON.stringify(mergedTeachers);
          if (cur !== mergedStr) {
            localStorage.setItem(r.key, mergedStr);
            updatedAny = true;
            window.dispatchEvent(new CustomEvent('magra_data_sync', { detail: { key: r.key } }));
            window.dispatchEvent(new CustomEvent('magra_teachers_updated'));
            window.dispatchEvent(new CustomEvent('magra_photos_synced'));
          }

          if (hasLocalNewerPhoto) {
            pushKeyToCloud(r.key, mergedTeachers);
          }
          return;
        }

        // Smart union merge for exams so custom exams are NEVER erased by cloud
        if (r.key === 'magra_db_exams' && Array.isArray(r.value)) {
          let localArr = [];
          try {
            if (cur) localArr = JSON.parse(cur);
          } catch { }
          if (!Array.isArray(localArr)) localArr = [];

          const cloudArr = r.value;
          const cloudIdMap = new Map();
          const cloudNameMap = new Map();
          cloudArr.forEach(x => {
            if (x && x.id) cloudIdMap.set(String(x.id).toLowerCase(), x);
            if (x && x.name_bn) cloudNameMap.set(String(x.name_bn).trim() + '_' + String(x.academic_year || '2026'), x);
          });

          let localHasUnsynced = false;
          const merged = [...cloudArr];

          localArr.forEach(localItem => {
            if (!localItem) return;
            const idKey = localItem.id ? String(localItem.id).toLowerCase() : null;
            const nameKey = localItem.name_bn ? String(localItem.name_bn).trim() + '_' + String(localItem.academic_year || '2026') : null;
            const inCloud = (idKey && cloudIdMap.has(idKey)) || (nameKey && cloudNameMap.has(nameKey));

            if (!inCloud) {
              merged.push(localItem);
              localHasUnsynced = true;
            }
          });

          // Ensure pre-test is always present for 2026
          if (!merged.some(e => e && e.name_bn && e.name_bn.includes('প্রাক'))) {
            merged.push({
              id: 'ex-pre-test-2026',
              academic_year: '2026',
              name_bn: 'প্রাক-নির্বাচনী পরীক্ষা',
              name_en: 'Pre-Test Examination',
              exam_type: 'প্রাক-নির্বাচনী পরীক্ষা',
              status: 'active',
              remarks: 'চলমান শিক্ষাবর্ষের প্রাক-নির্বাচনী পরীক্ষা',
              created_at: new Date().toISOString()
            });
            localHasUnsynced = true;
          }

          const mergedStr = JSON.stringify(merged);
          if (cur !== mergedStr) {
            localStorage.setItem(r.key, mergedStr);
            updatedAny = true;
            window.dispatchEvent(new CustomEvent('magra_data_sync', { detail: { key: r.key } }));
            window.dispatchEvent(new CustomEvent('magra_exams_updated'));
          }

          if (localHasUnsynced || merged.length !== cloudArr.length) {
            pushKeyToCloud(r.key, merged);
          }
          return;
        }

        if (r.key === 'magra_db_students') {
          if (
            inFlightPushKeys.has('magra_db_students') ||
            (lastLocalMutationAt['magra_db_students'] || 0) >= pullStartedAt ||
            (Date.now() - (lastLocalMutationAt['magra_db_students'] || 0) < 8000)
          ) {
            return;
          }

          let cloudStudents = [];
          try {
            cloudStudents = typeof r.value === 'string' ? JSON.parse(r.value) : (Array.isArray(r.value) ? r.value : []);
          } catch { cloudStudents = []; }

          let localArr = [];
          try {
            if (cur) localArr = JSON.parse(cur);
          } catch { localArr = []; }
          if (!Array.isArray(localArr)) localArr = [];

          if (Array.isArray(cloudStudents)) {
            const cloudRowUpdatedMs = r.updated_at ? Date.parse(r.updated_at) || 0 : 0;
            const deletedMap = getDeletedStudentMap();
            const isDeletedLocally = (s) => {
              const keys = [s?.id, s?.student_id].filter(Boolean).map(k => String(k).toUpperCase().trim());
              return keys.some(k => {
                const delTs = deletedMap.get(k);
                return delTs && delTs > cloudRowUpdatedMs;
              });
            };

            const cleanedCloud = cloudStudents.filter(s => s && !isLegacyClass7SeedStudent(s) && !isDeletedLocally(s));
            const cleanLocal = localArr.filter(s => s && !isLegacyClass7SeedStudent(s));

            const localById = new Map();
            const localBySid = new Map();
            cleanLocal.forEach(s => {
              if (s.id) localById.set(String(s.id).toUpperCase().trim(), s);
              if (s.student_id) localBySid.set(String(s.student_id).toUpperCase().trim(), s);
            });

            let localHasUnsynced = cleanedCloud.length !== cloudStudents.length;
            const merged = [];
            const seenCloudIds = new Set();
            const seenCloudSids = new Set();

            cleanedCloud.forEach(cs => {
              const cid = cs.id ? String(cs.id).toUpperCase().trim() : '';
              const csid = cs.student_id ? String(cs.student_id).toUpperCase().trim() : '';
              const localMatch = (cid && localById.get(cid)) || (csid && localBySid.get(csid));
              const localUpdMs = localMatch?.updated_at ? Date.parse(localMatch.updated_at) || 0 : 0;

              let chosen = cs;
              if (localMatch && localUpdMs > cloudRowUpdatedMs) {
                chosen = localMatch;
                localHasUnsynced = true;
              }
              merged.push(chosen);
              if (cid) seenCloudIds.add(cid);
              if (csid) seenCloudSids.add(csid);
            });

            cleanLocal.forEach(ls => {
              const lid = ls.id ? String(ls.id).toUpperCase().trim() : '';
              const lsid = ls.student_id ? String(ls.student_id).toUpperCase().trim() : '';
              if ((lid && seenCloudIds.has(lid)) || (lsid && seenCloudSids.has(lsid))) return;
              merged.push(ls);
              if (lid) seenCloudIds.add(lid);
              if (lsid) seenCloudSids.add(lsid);
              localHasUnsynced = true;
            });

            const mergedStr = JSON.stringify(merged);
            if (cur !== mergedStr) {
              try {
                localStorage.setItem(r.key, mergedStr);
              } catch {
                const light = merged.map(s => {
                  const { photo_url, photo, image, ...rest } = s;
                  return rest;
                });
                try { localStorage.setItem(r.key, JSON.stringify(light)); } catch { }
              }
              updatedAny = true;
              window.dispatchEvent(new CustomEvent('magra_data_sync', { detail: { key: r.key } }));
              window.dispatchEvent(new CustomEvent('magra_students_updated'));
            }
            if (localHasUnsynced) {
              pushKeyToCloud(r.key, merged);
            }
            return;
          }
        }

        const valStr = typeof r.value === 'string' ? r.value : JSON.stringify(r.value);
        if (cur !== valStr) {
          localStorage.setItem(r.key, valStr);
          updatedAny = true;
          window.dispatchEvent(new CustomEvent('magra_data_sync', { detail: { key: r.key } }));
        }
      }
    });
    return updatedAny;
  } catch (err) {
    console.warn('Pull from cloud error:', err.message);
    return false;
  }
}

// Push all local data to cloud (Initial migration / seed)
export async function pushAllLocalToCloud() {
  const { isConfigured } = getSupabaseConfig();
  if (!isConfigured) return;

  for (const k of SYNC_KEYS) {
    const raw = localStorage.getItem(k);
    if (raw !== null) {
      let parsed = raw;
      try { parsed = JSON.parse(raw); } catch { }
      if (k === 'magra_db_marks' && Array.isArray(parsed) && parsed.length < 500) continue;
      if (k === 'magra_db_teachers' && Array.isArray(parsed) && parsed.length < 15) continue;
      try {
        await supabaseRequest('app_sync_store', {
          method: 'POST',
          body: {
            key: k,
            value: parsed,
            updated_at: new Date().toISOString()
          },
          headers: { Prefer: 'resolution=merge-duplicates' }
        });
      } catch (e) { }
    }
  }
}

// Global auto-sync starter (Runs on both Mobile and Laptop)
let autoSyncStarted = false;
export function startRealtimeCloudSync() {
  if (autoSyncStarted || typeof window === 'undefined') return;
  autoSyncStarted = true;

  // 1. Initial pull from cloud immediately on startup
  const runInitialPull = async () => {
    try {
      await pullAllFromCloud();
    } catch (e) {
      console.warn('Initial cloud pull failed:', e);
    }
  };
  runInitialPull();
  setTimeout(runInitialPull, 1000);
  setTimeout(runInitialPull, 3000);

  // 2. Periodic sync every 10 seconds
  setInterval(async () => {
    try {
      if (document.visibilityState === 'visible') {
        await pullAllFromCloud();
      }
    } catch { }
  }, 10000);

  // 3. Listen to page focus or visibility change
  window.addEventListener('focus', () => {
    pullAllFromCloud().catch(() => { });
  });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      pullAllFromCloud().catch(() => { });
    }
  });
}

// Legacy helpers for structured tables
export async function uploadLocalToSupabase() {
  await pushAllLocalToCloud();
  return { status: 'success' };
}

export async function downloadSupabaseToLocal() {
  await pullAllFromCloud();
  return { status: 'success' };
}
