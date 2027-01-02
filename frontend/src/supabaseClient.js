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
  'magra_finance_rates',
  'magra_finance_custom_fee_heads',
  'magra_db_students_deleted_ids',
  'magra_db_students',
  'magra_db_academic_years',
  'magra_db_student_year_archives',
  'magra_db_teachers',
  'magra_db_staff',
  'magra_db_marks',
  'magra_db_exams',
  'magra_db_notices',
  'magra_subcommittees_data',
  'magra_subcommittees_by_year',
  'magra_sports_culture_admin_v2',
  'magra_sports_culture_by_year',
  'magra_religious_events_data',
  'magra_religious_events_by_year',
  'magra_institution_info'
];

export function cleanSupabaseUrl(url) {
  if (!url) return '';
  return String(url)
    .trim()
    .replace(/\/+$/, '')
    .replace(/\/rest\/v1\/?$/i, '')
    .trim();
}

export const CLASS6_MARKS_RESET_CUTOFF_MS = Date.parse('2026-12-22T12:55:00.000Z');
export const CLASS6_MARKS_RESET_DONE_KEY = 'magra_c6_marks_purged_20261222_v1';

export function buildClass6StudentIdSet(studentsList = null) {
  const idSet = new Set();
  let list = Array.isArray(studentsList) ? studentsList : null;
  if (!list && typeof window !== 'undefined' && window.localStorage) {
    try {
      const parsed = JSON.parse(localStorage.getItem('magra_db_students') || '[]');
      if (Array.isArray(parsed)) list = parsed;
    } catch { }
  }
  (list || []).forEach(s => {
    if (!s) return;
    const rawCls = String(s.class_name || '').trim().toLowerCase();
    const normCls = rawCls.replace(/^(class|শ্রেণি|শ্রেণী)\s*/i, '').replace(/[thstndrdমষ্ঠর্থ]/gi, '').replace(/[০-৯]/g, d => '০১২৩৪৫৬৭৮৯'.indexOf(d)).trim();
    if (normCls === '6' || rawCls === 'six' || rawCls === '৬' || rawCls === '৬ষ্ঠ') {
      if (s.id) idSet.add(String(s.id).trim().toLowerCase());
      if (s.student_id) idSet.add(String(s.student_id).trim().toLowerCase());
      if (s.student_code) idSet.add(String(s.student_code).trim().toLowerCase());
    }
  });
  return idSet;
}

export function isClass6MarkRecord(m, class6IdSet = null) {
  if (!m) return false;
  const rawCls = String(m.class_name || '').trim().toLowerCase();
  const normCls = rawCls.replace(/^(class|শ্রেণি|শ্রেণী)\s*/i, '').replace(/[thstndrdমষ্ঠর্থ]/gi, '').replace(/[০-৯]/g, d => '০১২৩৪৫৬৭৮৯'.indexOf(d)).trim();
  if (normCls === '6' || rawCls === 'six' || rawCls === '৬' || rawCls === '৬ষ্ঠ') return true;
  const subId = String(m.subject_id || '').trim().toLowerCase();
  if (/^sub-(?:6|06)-/.test(subId)) return true;
  const stId = String(m.student_id || '').trim().toLowerCase();
  const stCode = String(m.student_code || '').trim().toLowerCase();
  if (class6IdSet && ((stId && class6IdSet.has(stId)) || (stCode && class6IdSet.has(stCode)))) return true;
  if (/-(?:6|06)-/.test(stId) || /-(?:6|06)-/.test(stCode)) return true;
  return false;
}

export function isPreResetClass6Mark(m, class6IdSet = null) {
  if (!isClass6MarkRecord(m, class6IdSet)) return false;
  const ts = m.updated_at ? (Date.parse(m.updated_at) || 0) : 0;
  return ts < CLASS6_MARKS_RESET_CUTOFF_MS;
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
const pendingPushValues = new Map();
const INSTANT_SYNC_KEYS = new Set([
  'magra_finance_fees',
  'magra_finance_deposits',
  'magra_finance_incomes',
  'magra_finance_rates',
  'magra_finance_custom_fee_heads',
  'magra_db_students_deleted_ids',
  'magra_db_students',
  'magra_db_student_year_archives',
  'magra_db_marks'
]);

export function markLocalMutation(key) {
  if (key) lastLocalMutationAt[key] = Date.now();
}

function getDeletedStorageKey(storeKey) {
  return `${storeKey}_deleted_ids`;
}

function getDeletedMap(storeKey) {
  try {
    const raw = JSON.parse(localStorage.getItem(getDeletedStorageKey(storeKey)) || '[]');
    if (!Array.isArray(raw)) return new Map();
    const maxAgeDays = storeKey === 'magra_db_students' ? 3650 : 30;
    const cutoff = Date.now() - maxAgeDays * 24 * 60 * 60 * 1000;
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

function saveDeletedMap(storeKey, map) {
  try {
    const limit = storeKey === 'magra_db_students' ? -2000 : -500;
    const arr = Array.from(map.entries()).slice(limit).map(([k, ts]) => ({ k, ts }));
    const delKey = getDeletedStorageKey(storeKey);
    localStorage.setItem(delKey, JSON.stringify(arr));
    if (storeKey === 'magra_db_students') {
      pushKeyToCloud(delKey, arr);
    }
  } catch { }
}

function extractRecordIdentityKeys(storeKey, item) {
  if (!item) return [];
  if (typeof item === 'string') return [String(item).toUpperCase().trim()];
  const keys = [];
  if (item.id) keys.push(String(item.id).toUpperCase().trim());
  if (item.student_id) keys.push(String(item.student_id).toUpperCase().trim());
  if (item.deposit_id) {
    const depKey = String(item.deposit_id).toUpperCase().trim();
    keys.push(depKey);
    if (storeKey === 'magra_finance_incomes') {
      keys.push(`INC-DEP-${depKey}`);
    }
  }
  if (item.deposit_no) keys.push(String(item.deposit_no).toUpperCase().trim());
  if (item.voucher_no) keys.push(String(item.voucher_no).toUpperCase().trim());
  if (storeKey === 'magra_finance_incomes' && item.id && String(item.id).toUpperCase().startsWith('INC-DEP-')) {
    keys.push(String(item.id).toUpperCase().replace(/^INC-DEP-/, '').trim());
  }
  return Array.from(new Set(keys.filter(Boolean)));
}

export function recordStoreDeletions(storeKey, items = []) {
  const list = Array.isArray(items) ? items : [items];
  const map = getDeletedMap(storeKey);
  const now = Date.now();
  list.forEach(item => {
    extractRecordIdentityKeys(storeKey, item).forEach(k => map.set(k, now));
  });
  saveDeletedMap(storeKey, map);
  lastLocalMutationAt[storeKey] = now;
}

export function clearStoreDeletions(storeKey, items = []) {
  const list = Array.isArray(items) ? items : [items];
  const map = getDeletedMap(storeKey);
  let changed = false;
  list.forEach(item => {
    extractRecordIdentityKeys(storeKey, item).forEach(k => {
      if (map.delete(k)) changed = true;
    });
  });
  if (changed) saveDeletedMap(storeKey, map);
}

export function isStoreRecordDeleted(storeKey, item, cloudRowUpdatedMs = 0) {
  if (!item) return false;
  const map = getDeletedMap(storeKey);
  const depMap = storeKey === 'magra_finance_incomes' ? getDeletedMap('magra_finance_deposits') : null;
  const keys = extractRecordIdentityKeys(storeKey, item);
  return keys.some(k => {
    const delTs = map.get(k) || (depMap ? depMap.get(k) : 0);
    return Boolean(delTs && (cloudRowUpdatedMs === 0 || delTs >= cloudRowUpdatedMs));
  });
}

export function recordStudentDeletions(items = []) {
  recordStoreDeletions('magra_db_students', items);
}

export function clearStudentDeletions(items = []) {
  clearStoreDeletions('magra_db_students', items);
}

export function isStudentDeleted(studentOrId, recordUpdatedMs = 0) {
  return isStoreRecordDeleted('magra_db_students', studentOrId, recordUpdatedMs);
}

function shouldSkipPullOverwrite(key, pullStartedAt) {
  return (
    inFlightPushKeys.has(key) ||
    pendingPushValues.has(key) ||
    (lastLocalMutationAt[key] || 0) >= pullStartedAt ||
    (Date.now() - (lastLocalMutationAt[key] || 0) < 8000)
  );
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
    if (key === 'magra_finance_deposits' || key === 'magra_finance_incomes') {
      value = value.filter(x => x && !isStoreRecordDeleted(key, x, 0));
    }
    if (key === 'magra_db_students') {
      value = value.filter(x => x && !isLegacyClass7SeedStudent(x) && !isStoreRecordDeleted(key, x, x.updated_at ? (Date.parse(x.updated_at) || 0) : 0));
    }
  }

  const executePush = async (pushVal) => {
    if (inFlightPushKeys.has(key)) {
      pendingPushValues.set(key, pushVal);
      return;
    }
    inFlightPushKeys.add(key);
    try {
      let payload = pushVal;
      if (typeof payload === 'string') {
        try { payload = JSON.parse(payload); } catch { }
      }
      if (key === 'magra_db_students' && Array.isArray(payload)) {
        const roughSize = JSON.stringify(payload).length;
        if (roughSize > 1400000) {
          payload = payload.map(s => {
            if (!s || typeof s !== 'object') return s;
            const copy = { ...s };
            if (typeof copy.photo_url === 'string' && copy.photo_url.length > 4000) delete copy.photo_url;
            if (typeof copy.photo === 'string' && copy.photo.length > 4000) delete copy.photo;
            if (typeof copy.image === 'string' && copy.image.length > 4000) delete copy.image;
            return copy;
          });
        }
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
      if (pendingPushValues.has(key)) {
        const nextVal = pendingPushValues.get(key);
        pendingPushValues.delete(key);
        executePush(nextVal);
      }
    }
  };

  if (syncDebounceTimers[key]) clearTimeout(syncDebounceTimers[key]);

  // Instant push (0ms, no macrotask delay) for critical financial and student registry writes
  if (INSTANT_SYNC_KEYS.has(key)) {
    executePush(value);
  } else {
    syncDebounceTimers[key] = setTimeout(() => executePush(value), 300);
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

    // Pre-process deletion tombstones before any student or archive rows so deleted records are strictly blocked
    const delRow = rows.find(r => r && r.key === 'magra_db_students_deleted_ids' && Array.isArray(r.value));
    if (delRow && !shouldSkipPullOverwrite('magra_db_students_deleted_ids', pullStartedAt)) {
      const localMap = getDeletedMap('magra_db_students');
      let localChanged = false;
      let localHadExtra = false;
      const cloudMap = new Map();
      delRow.value.forEach(item => {
        if (item && item.k && Number(item.ts) > 0) {
          const k = String(item.k).toUpperCase().trim();
          const ts = Number(item.ts);
          cloudMap.set(k, Math.max(cloudMap.get(k) || 0, ts));
          if (!localMap.has(k) || ts > (localMap.get(k) || 0)) {
            localMap.set(k, ts);
            localChanged = true;
          }
        }
      });
      localMap.forEach((ts, k) => {
        if (!cloudMap.has(k) || ts > (cloudMap.get(k) || 0)) {
          localHadExtra = true;
        }
      });
      const mergedArr = Array.from(localMap.entries()).slice(-2000).map(([k, ts]) => ({ k, ts }));
      if (localChanged) {
        try { localStorage.setItem('magra_db_students_deleted_ids', JSON.stringify(mergedArr)); } catch { }
      }
      if (localHadExtra) {
        pushKeyToCloud('magra_db_students_deleted_ids', mergedArr);
      }
    }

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

        // Timestamp-aware sync for class-wise fee structure (magra_finance_rates)
        if (r.key === 'magra_finance_rates') {
          if (shouldSkipPullOverwrite(r.key, pullStartedAt)) return;
          let cloudRates = r.value;
          if (typeof cloudRates === 'string') {
            try { cloudRates = JSON.parse(cloudRates); } catch { cloudRates = null; }
          }
          if (!cloudRates || typeof cloudRates !== 'object' || Array.isArray(cloudRates)) return;

          const localUpdatedAt = Number(localStorage.getItem('magra_finance_rates_updated_at')) || 0;
          const cloudRowUpdatedMs = Math.max(
            r.updated_at ? (Date.parse(r.updated_at) || 0) : 0,
            Number(cloudRates._updatedAt) || 0
          );

          if (cur && localUpdatedAt > cloudRowUpdatedMs) {
            try { pushKeyToCloud('magra_finance_rates', JSON.parse(cur)); } catch { }
            return;
          }

          const valStr = JSON.stringify(cloudRates);
          if (cur !== valStr) {
            try {
              localStorage.setItem(r.key, valStr);
              if (cloudRowUpdatedMs > 0) {
                localStorage.setItem('magra_finance_rates_updated_at', String(cloudRowUpdatedMs));
              }
            } catch { }
            updatedAny = true;
            window.dispatchEvent(new CustomEvent('magra_data_sync', { detail: { key: r.key } }));
          }
          return;
        }

        // Smart union merge for fee records to NEVER delete locally entered receipts
        if (r.key === 'magra_finance_fees' && Array.isArray(r.value)) {
          if (shouldSkipPullOverwrite(r.key, pullStartedAt)) return;
          let localArr = [];
          try {
            if (cur) localArr = JSON.parse(cur);
          } catch { }
          if (!Array.isArray(localArr)) localArr = [];

          const cloudRowUpdatedMs = r.updated_at ? Date.parse(r.updated_at) || 0 : 0;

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

          const localById = new Map();
          const localByReceipt = new Map();
          cleanLocal.forEach(x => {
            if (x && x.id) localById.set(String(x.id), x);
            const rno = x?.receipt_no || x?.receiptNo;
            if (rno) localByReceipt.set(String(rno).trim(), x);
          });

          const cloudIdMap = new Map();
          const cloudReceiptMap = new Map();
          let localHasUnsynced = false;

          const merged = cloudArr.map(cs => {
            if (!cs) return cs;
            const idStr = cs.id ? String(cs.id) : null;
            const rnoStr = (cs.receipt_no || cs.receiptNo) ? String(cs.receipt_no || cs.receiptNo).trim() : null;
            if (idStr) cloudIdMap.set(idStr, cs);
            if (rnoStr) cloudReceiptMap.set(rnoStr, cs);
            const localMatch = (idStr && localById.get(idStr)) || (rnoStr && localByReceipt.get(rnoStr));
            const localUpdMs = localMatch?.updated_at ? Date.parse(localMatch.updated_at) || 0 : 0;
            if (localMatch && localUpdMs > cloudRowUpdatedMs) {
              localHasUnsynced = true;
              return localMatch;
            }
            // If a receipt locally points to a deleted deposit batch, unlink it cleanly
            if (cs.deposit_id && isStoreRecordDeleted('magra_finance_deposits', { id: cs.deposit_id }, cloudRowUpdatedMs)) {
              localHasUnsynced = true;
              return { ...cs, deposit_id: null, deposited_at: null, updated_at: new Date().toISOString() };
            }
            return cs;
          });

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

        // Smart union merge for deposits, strictly honoring deletions and preserving authentic deposits unless explicitly deleted
        if (r.key === 'magra_finance_deposits' && Array.isArray(r.value)) {
          if (shouldSkipPullOverwrite(r.key, pullStartedAt)) return;
          let localArr = [];
          try {
            if (cur) localArr = JSON.parse(cur);
          } catch { }
          if (!Array.isArray(localArr)) localArr = [];

          const cloudRowUpdatedMs = r.updated_at ? Date.parse(r.updated_at) || 0 : 0;
          const cloudArr = r.value.filter(d => d && d.id !== 'DEP-1732104500000' && d.id !== 'DEP-1795846752608' && !isStoreRecordDeleted(r.key, d, cloudRowUpdatedMs));
          const cleanLocal = localArr.filter(d => d && d.id !== 'DEP-1732104500000' && d.id !== 'DEP-1795846752608' && !isStoreRecordDeleted(r.key, d, 0));
          const cloudIdMap = new Map(cloudArr.map(x => [x.id, x]));
          let localHasUnsynced = cloudArr.length !== r.value.length;
          const merged = [...cloudArr];

          cleanLocal.forEach(localItem => {
            if (localItem && localItem.id && !cloudIdMap.has(localItem.id)) {
              merged.push(localItem);
              localHasUnsynced = true;
            }
          });

          // Ensure authentic deposits are preserved unless explicitly deleted by the user
          AUTHENTIC_FEE_DEPOSITS.forEach(ad => {
            if (isStoreRecordDeleted(r.key, ad, 0)) return;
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

          if (localHasUnsynced || cleanLocal.length !== localArr.length) {
            pushKeyToCloud(r.key, merged);
          }
          return;
        }

        // Smart union merge for incomes, strictly honoring deletions and preserving authentic vouchers unless explicitly deleted
        if (r.key === 'magra_finance_incomes' && Array.isArray(r.value)) {
          if (shouldSkipPullOverwrite(r.key, pullStartedAt)) return;
          let localArr = [];
          try {
            if (cur) localArr = JSON.parse(cur);
          } catch { }
          if (!Array.isArray(localArr)) localArr = [];

          const cloudRowUpdatedMs = r.updated_at ? Date.parse(r.updated_at) || 0 : 0;
          const cloudArr = r.value.filter(inc => inc && inc.id !== 'INC-DEP-DEP-1732104500000' && inc.id !== 'INC-DEP-DEP-1795846752608' && inc.deposit_id !== 'DEP-1732104500000' && inc.deposit_id !== 'DEP-1795846752608' && !isStoreRecordDeleted(r.key, inc, cloudRowUpdatedMs));
          const cleanLocal = localArr.filter(inc => inc && inc.id !== 'INC-DEP-DEP-1732104500000' && inc.id !== 'INC-DEP-DEP-1795846752608' && inc.deposit_id !== 'DEP-1732104500000' && inc.deposit_id !== 'DEP-1795846752608' && !isStoreRecordDeleted(r.key, inc, 0));
          const cloudIdMap = new Map(cloudArr.map(x => [x.id, x]));
          let localHasUnsynced = cloudArr.length !== r.value.length;
          const merged = [...cloudArr];

          cleanLocal.forEach(localItem => {
            if (localItem && localItem.id && !cloudIdMap.has(localItem.id)) {
              merged.push(localItem);
              localHasUnsynced = true;
            }
          });

          // Ensure authentic income vouchers are preserved unless explicitly deleted by the user
          (AUTHENTIC_INCOMES || []).forEach(ai => {
            if (isStoreRecordDeleted(r.key, ai, 0)) return;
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

          if (localHasUnsynced || cleanLocal.length !== localArr.length) {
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

        // Smart timestamp & value merge for marks so uploaded CSV / manual marks NEVER get wiped by stale cloud pulls
        if (r.key === 'magra_db_marks' && Array.isArray(r.value)) {
          if (shouldSkipPullOverwrite(r.key, pullStartedAt)) return;

          let localArr = [];
          try {
            if (cur) localArr = JSON.parse(cur);
          } catch { localArr = []; }
          if (!Array.isArray(localArr)) localArr = [];

          const getMarkKey = (m) => {
            if (!m) return '';
            const ex = String(m.exam_id || '').trim().toLowerCase();
            const st = String(m.student_id || m.student_code || '').trim().toLowerCase();
            const sub = String(m.subject_code || m.subject_id || '')
              .replace(/^sub-(?:10|9|8|7|6)-|^sub-/i, '')
              .replace(/[০-৯]/g, d => '০১২৩৪৫৬৭৮৯'.indexOf(d))
              .trim();
            return (ex && st && sub) ? `${ex}_${st}_${sub}` : '';
          };
          const hasPos = (m) => Boolean(m && !m.absent && (Number(m.total) > 0 || Number(m.written) > 0 || Number(m.mcq) > 0 || Number(m.practical) > 0));

          const class6IdSet = buildClass6StudentIdSet();
          const mergedMap = new Map();
          const cloudKeySet = new Set();
          let purgedCloudLegacy6 = false;
          r.value.forEach(cm => {
            if (!cm || cm.is_auto_seed) return;
            if (isPreResetClass6Mark(cm, class6IdSet)) {
              purgedCloudLegacy6 = true;
              return;
            }
            const k = getMarkKey(cm);
            if (!k) return;
            cloudKeySet.add(k);
            mergedMap.set(k, cm);
          });

          let localHasUnsynced = purgedCloudLegacy6;
          localArr.forEach(lm => {
            if (!lm || lm.is_auto_seed) return;
            if (isPreResetClass6Mark(lm, class6IdSet)) return;
            const k = getMarkKey(lm);
            if (!k) return;
            const cm = mergedMap.get(k);
            if (!cm) {
              mergedMap.set(k, lm);
              localHasUnsynced = true;
              return;
            }
            const lHas = hasPos(lm);
            const cHas = hasPos(cm);
            const lTs = lm.updated_at ? (Date.parse(lm.updated_at) || 0) : 0;
            const cTs = cm.updated_at ? (Date.parse(cm.updated_at) || 0) : 0;
            if ((lHas && !cHas) || (lTs > cTs && !(cHas && !lHas)) || (lTs === cTs && lHas && (Number(lm.total) || 0) >= (Number(cm.total) || 0))) {
              mergedMap.set(k, lm);
              if (!cloudKeySet.has(k) || lTs > cTs || (lHas && !cHas)) {
                localHasUnsynced = true;
              }
            }
          });

          const merged = Array.from(mergedMap.values());
          const mergedStr = JSON.stringify(merged);
          if (cur !== mergedStr) {
            try { localStorage.setItem(r.key, mergedStr); } catch { }
            try {
              for (let i = localStorage.length - 1; i >= 0; i--) {
                const k = localStorage.key(i);
                if (k && k.startsWith('magra_db_results_')) {
                  localStorage.removeItem(k);
                }
              }
            } catch { }
            updatedAny = true;
            window.dispatchEvent(new CustomEvent('magra_data_sync', { detail: { key: r.key } }));
            window.dispatchEvent(new CustomEvent('magra_marks_updated'));
          }

          if (localHasUnsynced) {
            pushKeyToCloud(r.key, merged);
          }
          return;
        }

        if (r.key === 'magra_db_students_deleted_ids') return;

        if (r.key === 'magra_db_student_year_archives' && r.value && typeof r.value === 'object' && !Array.isArray(r.value)) {
          if (shouldSkipPullOverwrite(r.key, pullStartedAt)) return;
          let localArchives = {};
          try {
            if (cur) {
              const p = JSON.parse(cur);
              if (p && typeof p === 'object' && !Array.isArray(p)) localArchives = p;
            }
          } catch { localArchives = {}; }

          const sanitizeEntry = (entry) => {
            if (!entry || typeof entry !== 'object') return { entry: null, purged: false };
            const origList = Array.isArray(entry.students) ? entry.students : [];
            let purged = false;
            const filtered = origList.filter(s => {
              if (!s || isLegacyClass7SeedStudent(s)) return false;
              const recTs = s.updated_at ? (Date.parse(s.updated_at) || 0) : 0;
              if (isStoreRecordDeleted('magra_db_students', s, recTs)) {
                purged = true;
                return false;
              }
              return true;
            });
            return { entry: { ...entry, students: filtered, count: filtered.length }, purged };
          };

          const allYears = new Set([...Object.keys(localArchives), ...Object.keys(r.value)]);
          const mergedArchives = {};
          let localHasUnsynced = false;

          allYears.forEach(yr => {
            const cRes = sanitizeEntry(r.value[yr]);
            const lRes = sanitizeEntry(localArchives[yr]);
            if (cRes.purged || lRes.purged) localHasUnsynced = true;
            const cEntry = cRes.entry;
            const lEntry = lRes.entry;

            if (lEntry && !cEntry) {
              mergedArchives[yr] = lEntry;
              localHasUnsynced = true;
            } else if (!lEntry && cEntry) {
              mergedArchives[yr] = cEntry;
            } else if (lEntry && cEntry) {
              const lMs = lEntry.saved_at ? (Date.parse(lEntry.saved_at) || 0) : 0;
              const cMs = cEntry.saved_at ? (Date.parse(cEntry.saved_at) || 0) : 0;
              if (lMs > cMs || (lMs === cMs && (lEntry.students?.length || 0) > (cEntry.students?.length || 0))) {
                mergedArchives[yr] = lEntry;
                localHasUnsynced = true;
              } else {
                mergedArchives[yr] = cEntry;
              }
            }
          });

          const valStr = JSON.stringify(mergedArchives);
          if (cur !== valStr) {
            try {
              localStorage.setItem(r.key, valStr);
            } catch {
              try {
                for (let i = localStorage.length - 1; i >= 0; i--) {
                  const k = localStorage.key(i);
                  if (k && k.startsWith('magra_db_results_')) localStorage.removeItem(k);
                }
                localStorage.setItem(r.key, valStr);
              } catch { }
            }
            updatedAny = true;
            window.dispatchEvent(new CustomEvent('magra_data_sync', { detail: { key: r.key } }));
            window.dispatchEvent(new CustomEvent('magra_students_updated'));
          }
          if (localHasUnsynced) {
            pushKeyToCloud(r.key, mergedArchives);
          }
          return;
        }

        if (r.key === 'magra_db_students') {
          if (shouldSkipPullOverwrite(r.key, pullStartedAt)) return;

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
            const getRecUpdatedMs = (rec) => rec?.updated_at ? (Date.parse(rec.updated_at) || 0) : 0;
            const cleanedCloud = cloudStudents.filter(s => s && !isLegacyClass7SeedStudent(s) && !isStoreRecordDeleted(r.key, s, getRecUpdatedMs(s)));
            const cleanLocal = localArr.filter(s => s && !isLegacyClass7SeedStudent(s) && !isStoreRecordDeleted(r.key, s, getRecUpdatedMs(s)));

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
              const cloudRecMs = cs?.updated_at ? Date.parse(cs.updated_at) || 0 : cloudRowUpdatedMs;

              let chosen = cs;
              if (localMatch && localUpdMs > cloudRecMs) {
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
              // Never resurrect a local student that was already deleted from cloud (local copy must be newly added/updated)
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
                try {
                  for (let i = localStorage.length - 1; i >= 0; i--) {
                    const k = localStorage.key(i);
                    if (k && k.startsWith('magra_db_results_')) localStorage.removeItem(k);
                  }
                  localStorage.setItem(r.key, mergedStr);
                } catch {
                  const light = merged.map(s => {
                    const { photo_url, photo, image, ...rest } = s;
                    return rest;
                  });
                  try { localStorage.setItem(r.key, JSON.stringify(light)); } catch { }
                }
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

        if (shouldSkipPullOverwrite(r.key, pullStartedAt)) return;
        const valStr = typeof r.value === 'string' ? r.value : JSON.stringify(r.value);
        if (cur !== valStr) {
          try {
            localStorage.setItem(r.key, valStr);
          } catch {
            try {
              for (let i = localStorage.length - 1; i >= 0; i--) {
                const k = localStorage.key(i);
                if (k && k.startsWith('magra_db_results_')) localStorage.removeItem(k);
              }
              localStorage.setItem(r.key, valStr);
            } catch { }
          }
          updatedAny = true;
          window.dispatchEvent(new CustomEvent('magra_data_sync', { detail: { key: r.key } }));
          if (r.key === 'magra_institution_info') {
            window.dispatchEvent(new CustomEvent('magra_institution_change'));
          }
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
