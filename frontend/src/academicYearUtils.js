// Shared Academic Year Catalog & Per-Year Student Session Snapshot Helpers
// Supports 2024..2030+ and any dynamically created academic years without altering existing profiles.

import { isStudentDeleted, markLocalMutation } from './supabaseClient.js';

export const ACADEMIC_YEARS_STORAGE_KEY = 'magra_db_academic_years';
export const STUDENT_YEAR_ARCHIVES_KEY = 'magra_db_student_year_archives';

export const CANONICAL_ACADEMIC_YEARS = [
  { id: 'ay-2024', year: '2024', title_bn: '২০২৪ শিক্ষাবর্ষ', is_current: false, status: 'completed', remarks: 'আর্কাইভ শিক্ষাবর্ষ' },
  { id: 'ay-2025', year: '2025', title_bn: '২০২৫ শিক্ষাবর্ষ', is_current: false, status: 'completed', remarks: 'বিগত শিক্ষাবর্ষ' },
  { id: 'ay-2026', year: '2026', title_bn: '২০২৬ শিক্ষাবর্ষ', is_current: true, status: 'active', remarks: 'চলমান প্রধান শিক্ষাবর্ষ' },
  { id: 'ay-2027', year: '2027', title_bn: '২০২৭ শিক্ষাবর্ষ', is_current: false, status: 'upcoming', remarks: 'পরবর্তী শিক্ষাবর্ষ' },
  { id: 'ay-2028', year: '2028', title_bn: '২০২৮ শিক্ষাবর্ষ', is_current: false, status: 'upcoming', remarks: 'আগামী শিক্ষাবর্ষ' },
  { id: 'ay-2029', year: '2029', title_bn: '২০২৯ শিক্ষাবর্ষ', is_current: false, status: 'upcoming', remarks: 'আগামী শিক্ষাবর্ষ' },
  { id: 'ay-2030', year: '2030', title_bn: '২০৩০ শিক্ষাবর্ষ', is_current: false, status: 'upcoming', remarks: 'আগামী শিক্ষাবর্ষ' }
];

const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

export function toBnDigitsYear(val) {
  if (val === null || val === undefined) return '';
  return String(val).replace(/\d/g, d => BN_DIGITS[Number(d)] ?? d);
}

export function normalizeYearStr(val, fallback = '2026') {
  if (val === null || val === undefined || val === '') return fallback;
  const en = String(val)
    .replace(/[০-৯]/g, d => String(BN_DIGITS.indexOf(d)))
    .replace(/[^\d]/g, '')
    .trim();
  return en || fallback;
}

/**
 * Ensures 2024..2030 exist in the academic years list while keeping custom years
 * and whichever year is marked as `is_current: true`.
 */
export function ensureAcademicYearsList(rawList = []) {
  const input = Array.isArray(rawList) ? rawList.filter(Boolean) : [];
  const byYear = new Map();

  CANONICAL_ACADEMIC_YEARS.forEach(item => {
    byYear.set(String(item.year), { ...item });
  });

  // Preserve custom entries and overrides from storage
  const hasExplicitCurrent = input.some(y => y && y.is_current === true);
  input.forEach(y => {
    const yr = normalizeYearStr(y.year || y.id, '');
    if (!yr) return;
    const base = byYear.get(yr) || {};
    byYear.set(yr, {
      ...base,
      ...y,
      id: y.id || base.id || `ay-${yr}`,
      year: yr,
      title_bn: y.title_bn || base.title_bn || `${toBnDigitsYear(yr)} শিক্ষাবর্ষ`,
      is_current: hasExplicitCurrent ? Boolean(y.is_current) : Boolean(base.is_current)
    });
  });

  return Array.from(byYear.values()).sort((a, b) => Number(a.year) - Number(b.year));
}

export function getStoredAcademicYears() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return CANONICAL_ACADEMIC_YEARS;
    const raw = JSON.parse(localStorage.getItem(ACADEMIC_YEARS_STORAGE_KEY) || '[]');
    const merged = ensureAcademicYearsList(raw);
    return merged;
  } catch {
    return CANONICAL_ACADEMIC_YEARS;
  }
}

export function getActiveAcademicYear(yearsList = null) {
  const list = Array.isArray(yearsList) && yearsList.length ? yearsList : getStoredAcademicYears();
  const curr = list.find(y => y && y.is_current) || list.find(y => String(y?.year) === '2026') || list[0];
  return String(curr?.year || '2026');
}

export function getStoredYearArchives() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return {};
    const parsed = JSON.parse(localStorage.getItem(STUDENT_YEAR_ARCHIVES_KEY) || '{}');
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

export function evictRecomputableResultCaches() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return 0;
    let removed = 0;
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const k = localStorage.key(i);
      if (k && k.startsWith('magra_db_results_')) {
        localStorage.removeItem(k);
        removed++;
      }
    }
    return removed;
  } catch {
    return 0;
  }
}

export function saveStoredYearArchives(archives) {
  if (typeof window === 'undefined' || !window.localStorage) return;
  const payload = JSON.stringify(archives || {});
  try {
    localStorage.setItem(STUDENT_YEAR_ARCHIVES_KEY, payload);
    markLocalMutation(STUDENT_YEAR_ARCHIVES_KEY);
    return;
  } catch {
    evictRecomputableResultCaches();
    try {
      localStorage.setItem(STUDENT_YEAR_ARCHIVES_KEY, payload);
      markLocalMutation(STUDENT_YEAR_ARCHIVES_KEY);
    } catch (e2) {
      console.error('Failed to save year archives even after cache eviction:', e2);
      throw e2;
    }
  }
}

/**
 * Permanently removes deleted students from all academic year snapshot archives.
 */
export function removeStudentsFromArchives(itemsOrIds = []) {
  const list = Array.isArray(itemsOrIds) ? itemsOrIds : [itemsOrIds];
  const delIds = new Set();
  const delSids = new Set();
  list.forEach(item => {
    if (!item) return;
    if (typeof item === 'string') {
      const k = String(item).trim().toLowerCase();
      if (k) {
        delIds.add(k);
        delSids.add(k.toUpperCase());
      }
      return;
    }
    if (item.id) delIds.add(String(item.id).trim().toLowerCase());
    if (item.student_id) delSids.add(String(item.student_id).trim().toUpperCase());
  });
  if (!delIds.size && !delSids.size) return { changed: false, archives: getStoredYearArchives() };

  const archives = getStoredYearArchives();
  let changed = false;
  Object.keys(archives).forEach(yr => {
    const entry = archives[yr];
    if (!entry || !Array.isArray(entry.students)) return;
    const nextStudents = entry.students.filter(s => {
      if (!s) return false;
      const sid = s.id ? String(s.id).trim().toLowerCase() : '';
      const sSid = s.student_id ? String(s.student_id).trim().toUpperCase() : '';
      if ((sid && delIds.has(sid)) || (sSid && delSids.has(sSid))) {
        changed = true;
        return false;
      }
      return true;
    });
    if (nextStudents.length !== entry.students.length) {
      archives[yr] = { ...entry, students: nextStudents, count: nextStudents.length };
    }
  });
  if (changed) saveStoredYearArchives(archives);
  return { changed, archives };
}

/**
 * Extracts lightweight per-year academic snapshot entry for a student.
 */
export function buildStudentSessionRecord(s, targetYear) {
  const yr = normalizeYearStr(targetYear || s?.academic_year, '2026');
  return {
    id: s.id,
    student_id: s.student_id,
    name_bn: s.name_bn || s.name_en || '',
    name_en: s.name_en || '',
    academic_year: yr,
    class_name: String(s.class_name || '6'),
    roll_no: s.roll_no !== undefined && s.roll_no !== null ? s.roll_no : '',
    department: s.department || s.group_name || s.group || '',
    group_name: s.group_name || s.department || s.group || '',
    group: s.group || s.group_name || s.department || '',
    section: s.section || '',
    status: s.status || 'active',
    gender: s.gender || '',
    religion: s.religion || '',
    guardian_name: s.guardian_name || s.father_name || '',
    guardian_phone: s.guardian_phone || s.father_mobile || '',
    approval_note: s.approval_note || '',
    updated_at: s.updated_at || new Date().toISOString()
  };
}

/**
 * Captures or updates a snapshot of the given students for `year` in `magra_db_student_year_archives`.
 * When `mergeWithExisting` is true (default), students already archived for `year` are preserved
 * unless overwritten by updated records in `studentsForYear`.
 */
export function snapshotStudentsToArchive(year, studentsForYear = [], { mergeWithExisting = true, replaceAll = false } = {}) {
  const yr = normalizeYearStr(year, '');
  if (!yr || !Array.isArray(studentsForYear)) return null;

  const archives = getStoredYearArchives();
  const prevEntries = (!replaceAll && mergeWithExisting && Array.isArray(archives[yr]?.students))
    ? archives[yr].students
    : [];

  const mergedMap = new Map();
  const getKeys = (rec) => {
    const keys = [];
    if (rec?.id) keys.push(`id:${String(rec.id).toLowerCase()}`);
    if (rec?.student_id) keys.push(`sid:${String(rec.student_id).toUpperCase().trim()}`);
    return keys;
  };

  const upsert = (rec) => {
    if (!rec) return;
    const keys = getKeys(rec);
    let targetKey = keys[0] || `idx:${mergedMap.size}`;
    for (const k of keys) {
      if (mergedMap.has(k)) { targetKey = k; break; }
    }
    const existing = mergedMap.get(targetKey);
    const combined = existing ? { ...existing, ...rec } : rec;
    keys.forEach(k => mergedMap.set(k, combined));
    if (!keys.length) mergedMap.set(targetKey, combined);
  };

  prevEntries.forEach(upsert);
  studentsForYear.forEach(s => {
    if (!s) return;
    upsert(buildStudentSessionRecord(s, yr));
  });

  // Deduplicate objects back into clean array
  const uniqueList = [];
  const seenRefs = new Set();
  mergedMap.forEach(val => {
    if (!seenRefs.has(val)) {
      seenRefs.add(val);
      uniqueList.push(val);
    }
  });

  archives[yr] = {
    year: yr,
    title_bn: `${toBnDigitsYear(yr)} শিক্ষাবর্ষ`,
    saved_at: new Date().toISOString(),
    count: uniqueList.length,
    students: uniqueList
  };
  saveStoredYearArchives(archives);
  return archives[yr];
}

/**
 * Resolves the exact class, roll, department, section, and status for every student
 * belonging to `targetYear` (2026, 2027, 2028, 2029, 2030...).
 * Priority per student:
 *  1) Explicit snapshot entry in `archives[targetYear]` merged with latest live personal details
 *  2) Student's `extended_profile.session_records[targetYear]`
 *  3) Reconstructed from `extended_profile.promotion_history` (`from_year` or `to_year`)
 *  4) Live student record if `(student.academic_year || activeYearFallback) === targetYear`
 */
export function resolveStudentsForYear(allStudents = [], targetYear = '', archivesOverride = null, activeYear = null) {
  const list = Array.isArray(allStudents) ? allStudents.filter(Boolean) : [];
  if (!targetYear || targetYear === 'all') return list;

  const yr = normalizeYearStr(targetYear, '');
  if (!yr) return list;

  const activeYr = normalizeYearStr(activeYear || getActiveAcademicYear(), '2026');
  const archives = archivesOverride || getStoredYearArchives();
  const yearArchive = archives && archives[yr] && Array.isArray(archives[yr].students)
    ? archives[yr].students
    : [];

  // Lookup live student records by id and student_id to preserve photos/contacts/profile
  const liveById = new Map();
  const liveBySid = new Map();
  list.forEach(s => {
    if (s.id) liveById.set(String(s.id).toLowerCase(), s);
    if (s.student_id) liveBySid.set(String(s.student_id).toUpperCase().trim(), s);
  });

  const result = [];
  const includedIds = new Set();
  const includedSids = new Set();

  const markIncluded = (rec) => {
    if (rec?.id) includedIds.add(String(rec.id).toLowerCase());
    if (rec?.student_id) includedSids.add(String(rec.student_id).toUpperCase().trim());
  };

  const isAlreadyIncluded = (rec) => {
    if (rec?.id && includedIds.has(String(rec.id).toLowerCase())) return true;
    if (rec?.student_id && includedSids.has(String(rec.student_id).toUpperCase().trim())) return true;
    return false;
  };

  // 1) Archived snapshot entries for `yr`
  yearArchive.forEach(arch => {
    if (!arch) return;
    const archRecTs = arch.updated_at ? (Date.parse(arch.updated_at) || 0) : 0;
    if (isStudentDeleted(arch, archRecTs)) return;
    const live = (arch.id && liveById.get(String(arch.id).toLowerCase())) ||
      (arch.student_id && liveBySid.get(String(arch.student_id).toUpperCase().trim())) ||
      null;

    // Wait: if live student currently sits in `yr` (same year) and wasn't overwritten by a newer year, prefer live edits except preserve explicit archive otherwise
    const liveYr = live ? normalizeYearStr(live.academic_year || activeYr, activeYr) : '';
    const useLiveFields = live && liveYr === yr;

    const resolved = useLiveFields
      ? {
          ...arch,
          ...live,
          academic_year: yr,
          _resolved_from_archive: false
        }
      : {
          ...(live || {}),
          ...arch,
          class_name: arch.class_name,
          roll_no: arch.roll_no,
          department: arch.department || live?.department || '',
          group_name: arch.group_name || arch.department || live?.group_name || '',
          group: arch.group || arch.department || live?.group || '',
          section: arch.section || live?.section || '',
          status: arch.status || 'active',
          academic_year: yr,
          _resolved_from_archive: true
        };
    markIncluded(resolved);
    result.push(resolved);
  });

  // 2) Live students matching via session_records, promotion_history, or current academic_year
  list.forEach(s => {
    if (isAlreadyIncluded(s)) return;
    const liveRecTs = s.updated_at ? (Date.parse(s.updated_at) || 0) : 0;
    if (isStudentDeleted(s, liveRecTs)) return;
    const ext = s.extended_profile || {};
    const sessionRec = ext.session_records && ext.session_records[yr];
    if (sessionRec) {
      const resolved = {
        ...s,
        class_name: sessionRec.class_name || s.class_name,
        roll_no: sessionRec.roll_no ?? s.roll_no,
        department: sessionRec.department ?? s.department,
        group_name: sessionRec.group_name ?? sessionRec.department ?? s.group_name,
        group: sessionRec.group ?? sessionRec.department ?? s.group,
        section: sessionRec.section ?? s.section,
        status: sessionRec.status || s.status || 'active',
        academic_year: yr,
        _resolved_from_archive: normalizeYearStr(s.academic_year || activeYr, activeYr) !== yr
      };
      markIncluded(resolved);
      result.push(resolved);
      return;
    }

    const hist = Array.isArray(ext.promotion_history) ? ext.promotion_history : [];
    const fromHist = hist.find(h => normalizeYearStr(h?.from_year, '') === yr);
    if (fromHist) {
      const resolved = {
        ...s,
        class_name: fromHist.from_class || s.class_name,
        roll_no: fromHist.from_roll ?? s.roll_no,
        status: 'active',
        academic_year: yr,
        _resolved_from_archive: true
      };
      markIncluded(resolved);
      result.push(resolved);
      return;
    }

    const toHist = hist.filter(h => normalizeYearStr(h?.to_year, '') === yr).pop();
    if (toHist) {
      const resolved = {
        ...s,
        class_name: toHist.to_class || s.class_name,
        roll_no: toHist.to_roll ?? s.roll_no,
        academic_year: yr,
        _resolved_from_archive: normalizeYearStr(s.academic_year || activeYr, activeYr) !== yr
      };
      markIncluded(resolved);
      result.push(resolved);
      return;
    }

    const studentYear = normalizeYearStr(s.academic_year || '2026', '2026');
    if (studentYear === yr) {
      const resolved = { ...s, academic_year: yr };
      markIncluded(resolved);
      result.push(resolved);
    }
  });

  return result;
}
