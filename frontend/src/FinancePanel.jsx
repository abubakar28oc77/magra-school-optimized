import React, { useState, useEffect, useMemo, useRef } from 'react';
import { MOCK_SCHOOL, MOCK_STUDENTS, MOCK_TEACHERS, MOCK_STAFF, getStudentPhoto, MOCK_FEES, AUTHENTIC_FEE_DEPOSITS, AUTHENTIC_INCOMES, normalizeClassCode } from './mockData';
import schoolLogo from '../public/school-logo.png';
import { pushKeyToCloud, recordStoreDeletions, clearStoreDeletions, isStoreRecordDeleted } from './supabaseClient';
import { AcademicYearSwitcherBar } from './AcademicYearSwitcherBar';
import { getActiveAcademicYear, resolveStudentsForYear, normalizeYearStr } from './academicYearUtils';
import { ClassColumnarFeeLedger } from './ClassColumnarFeeLedger';
import { computeStudentDueSummary, computeTotalUnsettledDue } from './feeLedgerUtils';

// Bengali Digits & Helpers
const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
export const toBnDigits = (num) => {
  if (num === null || num === undefined || num === '') return '০';
  return String(num).replace(/\d/g, (d) => BN_DIGITS[d]);
};

export const formatMoney = (amount) => {
  const val = Number(amount) || 0;
  return `৳ ${toBnDigits(val.toLocaleString('en-US'))}`;
};


export const parseRollNumber = (val) => {
  if (val === null || val === undefined) return null;
  const bnDigits = { '০': 0, '১': 1, '২': 2, '৩': 3, '৪': 4, '৫': 5, '৬': 6, '৭': 7, '৮': 8, '৯': 9 };
  const str = String(val).trim();
  const converted = str.split('').map(ch => bnDigits[ch] !== undefined ? bnDigits[ch] : ch).join('');
  const m = converted.match(/\d+/);
  return m ? parseInt(m[0], 10) : null;
};

export const normalizeClass = (val) => {
  if (val === null || val === undefined) return '';
  const bnDigits = { '০': 0, '১': 1, '২': 2, '৩': 3, '৪': 4, '৫': 5, '৬': 6, '৭': 7, '৮': 8, '৯': 9 };
  const str = String(val).trim();
  const converted = str.split('').map(ch => bnDigits[ch] !== undefined ? bnDigits[ch] : ch).join('');
  const m = converted.match(/\d+/);
  return m ? String(parseInt(m[0], 10)) : str;
};

// Bengali Class Ordinal (যেমন: ৬ষ্ঠ, ৭ম, ৮ম, ৯ম, ১০ম)
export const getClassBnOrdinal = (val) => {
  const c = normalizeClass(val);
  if (c === '6') return '৬ষ্ঠ';
  if (c === '7') return '৭ম';
  if (c === '8') return '৮ম';
  if (c === '9') return '৯ম';
  if (c === '10') return '১০ম';
  return c ? `${toBnDigits(c)}ম` : '৮ম';
};

// Generate Independent Per-Class Receipt Number (যেমন: মপাইউবি/৮ম/২০২৬/০০১)
export const generateClassReceiptNo = (className, feeRecordsList, year = null) => {
  const normClass = normalizeClass(className);
  const classLabel = getClassBnOrdinal(className);
  const yearBn = toBnDigits(year || new Date().getFullYear());

  let maxSeq = 0;
  (feeRecordsList || []).forEach(r => {
    if (normalizeClass(r.class_name) === normClass) {
      const str = String(r.receipt_no || '');
      const parts = str.split('/');
      const lastPart = parts[parts.length - 1];
      const num = parseRollNumber(lastPart);
      if (num && num > maxSeq) {
        maxSeq = num;
      }
    }
  });

  const count = (feeRecordsList || []).filter(r => normalizeClass(r.class_name) === normClass).length;
  const nextSeq = Math.max(maxSeq, count) + 1;
  const paddedSeq = toBnDigits(String(nextSeq).padStart(3, '0'));

  return `মপাইউবি/${classLabel}/${yearBn}/${paddedSeq}`;
};

// Detect missing receipt gaps in sequence (যেমন: ০৬৫ এর পর ০৭০ থাকলে মাঝের ০৬৬, ০৬৭, ০৬৮, ০৬৯ মিসিং নির্ণয়)
export const getMissingReceiptSerials = (className, feeRecordsList, year = null) => {
  const normClass = normalizeClass(className);
  const classLabel = getClassBnOrdinal(className);
  const yearBn = toBnDigits(year || new Date().getFullYear());

  const presentNums = new Set();
  (feeRecordsList || []).forEach(r => {
    if (normalizeClass(r.class_name) === normClass) {
      const str = String(r.receipt_no || '');
      const parts = str.split('/');
      const lastPart = parts[parts.length - 1];
      const num = parseRollNumber(lastPart);
      if (num) presentNums.add(num);
    }
  });

  const max = Math.max(0, ...Array.from(presentNums));
  const missing = [];
  for (let i = 1; i < max; i++) {
    if (!presentNums.has(i)) {
      const padded = toBnDigits(String(i).padStart(3, '0'));
      missing.push({
        num: i,
        receiptNo: `মপাইউবি/${classLabel}/${yearBn}/${padded}`,
        label: `${padded}`
      });
    }
  }
  return missing;
};

// Extract numeric serial from receipt number (যেমন: মপাইউবি/৮ম/২০২৬/০৪০ => 40)
export const parseReceiptSequence = (receiptNo) => {
  if (!receiptNo) return 0;
  const parts = String(receiptNo).split('/');
  const lastPart = parts[parts.length - 1];
  return parseRollNumber(lastPart) || 0;
};

// Filter helper to permanently reject any legacy mock/synthetic receipts (1070 / 1065 / মপাউইবি)
export const isLegacyMockReceipt = (x) => {
  if (!x) return true;
  const id = String(x.id || '');
  const rno = String(x.receipt_no || x.receiptNo || '');
  const depId = String(x.deposit_id || x.depositId || '');
  const amt = Number(x.paid_amount || x.paidAmount || 0);
  const date = String(x.date || '');
  if (id.startsWith('FEE-17320') || id.startsWith('FEE-17321')) return true;
  if (depId.startsWith('DEP-173210')) return true;
  if (rno.includes('মপাউইবি')) return true;
  if (date === '2026-11-20' && (amt === 1070 || amt === 1065)) return true;
  return false;
};

// Generate Independent Per-Class Deposit Challan Number (যেমন: মপাইউবি/৮ম/২০২৬/০০১)
export const generateClassDepositNo = (className, feeDepositsList, year = null) => {
  const normClass = normalizeClass(className);
  const classLabel = getClassBnOrdinal(className);
  const yearBn = toBnDigits(year || new Date().getFullYear());

  let maxSeq = 0;
  (feeDepositsList || []).forEach(d => {
    const isThisClass = (d.class_name && normalizeClass(d.class_name) === normClass) ||
      (d.deposit_no && (d.deposit_no.includes(`/${classLabel}/`) || d.deposit_no.includes(`/${normClass}/`)));
    if (isThisClass) {
      const parts = String(d.deposit_no || '').split('/');
      const lastPart = parts[parts.length - 1];
      const num = parseRollNumber(lastPart);
      if (num && num > maxSeq) {
        maxSeq = num;
      }
    }
  });

  const nextSeq = maxSeq + 1;
  const paddedSeq = toBnDigits(String(nextSeq).padStart(3, '0'));

  return `মপাইউবি/${classLabel}/${yearBn}/${paddedSeq}`;
};

export const getStudentDepartment = (s) => {
  if (!s) return 'সাধারণ';
  const c = normalizeClass(s.class_name);
  if (c !== '9' && c !== '10') return 'সাধারণ';

  // 1. Authoritative check via student_id or id prefix
  const sid = String(s.student_id || s.id || '').toUpperCase();
  if (sid.includes('-HUM') || sid.includes('_HUM') || sid.includes('/HUM') || sid.includes('HUM-') || sid.includes('-ARTS-')) {
    return 'মানবিক';
  }
  if (sid.includes('-BS') || sid.includes('_BS') || sid.includes('/BS') || sid.includes('BS-') || sid.includes('-COM-') || sid.includes('-BUS-')) {
    return 'ব্যবসায় শিক্ষা';
  }
  if (sid.includes('-SCI') || sid.includes('_SCI') || sid.includes('/SCI') || sid.includes('SCI-')) {
    return 'বিজ্ঞান';
  }

  // 2. Explicit department property
  const dept = String(s.department || '').trim().toLowerCase();
  if (dept.includes('মানবিক') || dept.includes('humanities') || dept.includes('arts')) {
    return 'মানবিক';
  }
  if (dept.includes('ব্যবসা') || dept.includes('ব্যবসায়') || dept.includes('ব্যবসায়') || dept.includes('বাণিজ্য') || dept.includes('business') || dept.includes('commerce') || dept === 'bs') {
    return 'ব্যবসায় শিক্ষা';
  }
  if (dept.includes('বিজ্ঞান') || dept.includes('science') || dept === 'sci') {
    return 'বিজ্ঞান';
  }

  // 3. Fallback to group_name, group, section
  const grp = String(s.group_name || s.group || s.section || '').trim().toLowerCase();
  if (grp.includes('মানবিক') || grp.includes('humanities') || grp.includes('arts')) {
    return 'মানবিক';
  }
  if (grp.includes('ব্যবসা') || grp.includes('ব্যবসায়') || grp.includes('ব্যবসায়') || grp.includes('বাণিজ্য') || grp.includes('business') || grp.includes('commerce') || grp === 'bs') {
    return 'ব্যবসায় শিক্ষা';
  }
  if (grp.includes('বিজ্ঞান') || grp.includes('science') || grp === 'sci') {
    return 'বিজ্ঞান';
  }

  return 'বিজ্ঞান';
};


export const formatDateBn = (dateStr) => {
  if (!dateStr) return '—';
  const clean = String(dateStr).slice(0, 10);
  const parts = clean.split('-');
  if (parts.length === 3 && parts[0].length === 4) {
    return toBnDigits(`${parts[2]}-${parts[1]}-${parts[0]}`);
  }
  return toBnDigits(clean);
};

// Bengali In-Words Converter

// =========================================================
// CLASS TEACHER DEFAULTS & RESOLUTION LOGIC
// =========================================================
export const DEFAULT_CLASS_TEACHERS = {
  '6': {
    class_id: '6',
    class_name: '৬ষ্ঠ শ্রেণি',
    class_name_en: 'Class 6',
    teacher_id: 't-12',
    teacher_name: 'মোঃ আব্দুল খালেক',
    designation: 'সহকারী শিক্ষক',
    subject: 'বাংলা',
    phone: '01735175681'
  },
  '7': {
    class_id: '7',
    class_name: '৭ম শ্রেণি',
    class_name_en: 'Class 7',
    teacher_id: 't-7',
    teacher_name: 'মুহাম্মদ আব্দুর রহিম লিটন',
    designation: 'সিনিয়র শিক্ষক',
    subject: 'জীববিজ্ঞান',
    phone: '01712004657'
  },
  '8': {
    class_id: '8',
    class_name: '৮ম শ্রেণি',
    class_name_en: 'Class 8',
    teacher_id: 't-6',
    teacher_name: 'মুহাম্মদ আবুবকর সিদ্দিক',
    designation: 'সিনিয়র শিক্ষক (আইসিটি)',
    subject: 'আইসিটি',
    phone: '01710688646'
  },
  '9': {
    class_id: '9',
    class_name: '৯ম শ্রেণি',
    class_name_en: 'Class 9',
    teacher_id: 't-8',
    teacher_name: 'মোঃ হাবিবুর রহমান',
    designation: 'সিনিয়র শিক্ষক',
    subject: 'গণিত ও বিজ্ঞান',
    phone: '01728046188'
  },
  '10': {
    class_id: '10',
    class_name: '১০ম শ্রেণি',
    class_name_en: 'Class 10',
    teacher_id: 't-10',
    teacher_name: 'মোঃ ওয়াহিদুর রহমান',
    designation: 'সহকারী শিক্ষক',
    subject: 'শারীরিক শিক্ষা',
    phone: '01703538300'
  }
};

export const CONFIGURABLE_CLASSES = [
  { key: '6', name: '৬ষ্ঠ শ্রেণি', en: 'Class 6', group: 'সাধারণ' },
  { key: '7', name: '৭ম শ্রেণি', en: 'Class 7', group: 'সাধারণ' },
  { key: '8', name: '৮ম শ্রেণি', en: 'Class 8', group: 'সাধারণ' },
  { key: '9', name: '৯ম শ্রেণি', en: 'Class 9', group: 'সাধারণ' },
  { key: '10', name: '১০ম শ্রেণি', en: 'Class 10', group: 'সাধারণ' }
];

// Discover active office assistant personnel from staff store
export const getAvailableOfficeAssistants = () => {
  let list = [];
  try {
    const raw = localStorage.getItem('magra_db_staff');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) list = [...parsed];
    }
  } catch (e) { }

  if (!list.length && Array.isArray(MOCK_STAFF)) {
    list = [...MOCK_STAFF];
  }

  try {
    const rawT = localStorage.getItem('magra_db_teachers');
    if (rawT) {
      const parsedT = JSON.parse(rawT);
      if (Array.isArray(parsedT)) {
        parsedT.forEach(t => {
          if (t && (t.public_contact_role === 'office_assistant' || (t.designation && t.designation.includes('অফিস')))) {
            list.push(t);
          }
        });
      }
    }
  } catch (e) { }

  const active = list.filter(s => {
    if (!s) return false;
    const st = (s.status || 'active').trim().toLowerCase();
    return st === 'active' || st === 'সক্রিয়' || !st;
  });

  const isOfficeMatch = (s) => {
    const role = (s.public_contact_role || '').toLowerCase();
    const desig = (s.designation || '').toLowerCase();
    const sub = (s.subject || '').toLowerCase();
    return role === 'office_assistant' ||
      desig.includes('অফিস সহকারী') ||
      desig.includes('অফিস') ||
      desig.includes('সহকারী কাম') ||
      desig.includes('হিসাব সহকারী') ||
      desig.includes('সহকারী') ||
      sub.includes('অফিস') ||
      sub.includes('হিসাব');
  };

  const officeMatches = active.filter(isOfficeMatch);
  return officeMatches.length > 0 ? officeMatches : active;
};

// Intelligently resolve the default office assistant (prioritizing user-entered staff)
export const resolveDefaultOfficeAssistant = () => {
  // 1. Explicitly chosen / saved receiver in fee deposit module
  try {
    const saved = localStorage.getItem('magra_fee_received_by');
    if (saved && saved.trim() && !saved.includes('আলমগীর')) {
      const clean = saved.replace(/\s*\([^)]*\)/g, '').trim();
      const match = saved.match(/\(([^)]+)\)/);
      return {
        fullNameWithDesig: saved.trim(),
        name: clean || saved.trim(),
        designation: match ? match[1] : 'অফিস সহকারী'
      };
    }
  } catch (e) { }

  const staffList = getAvailableOfficeAssistants();

  // 2. Staff from magra_db_staff entered or customized by the user (non-mock / not Alamgir)
  const userStaff = staffList.find(s => {
    const n = (s.name_bn || s.name_en || '').trim();
    return n && !n.includes('আলমগীর');
  });

  // 3. Check leadership settings
  let leadershipOffice = null;
  try {
    const ls = JSON.parse(localStorage.getItem('magra_db_leadership_settings') || '{}');
    const n = ls.office?.name || ls.officeAssistant || '';
    if (n && !n.includes('আলমগীর')) {
      leadershipOffice = { name_bn: n, designation: 'অফিস সহকারী' };
    }
  } catch (e) { }

  // 4. Check logged in user
  let sessionStaff = null;
  try {
    const u = JSON.parse(localStorage.getItem('magra_user') || '{}');
    if ((u.role_name === 'staff' || u.login_id === 'office') && u.full_name && !u.full_name.includes('আলমগীর')) {
      sessionStaff = { name_bn: u.full_name, designation: u.role_label || 'অফিস সহকারী' };
    }
  } catch (e) { }

  const chosen = userStaff || leadershipOffice || sessionStaff || staffList[0] || (Array.isArray(MOCK_STAFF) ? MOCK_STAFF[0] : null) || { name_bn: 'অফিস সহকারী', designation: 'অফিস সহকারী' };
  const rawName = (chosen.name_bn || chosen.name_en || 'অফিস সহকারী').trim();
  const cleanName = rawName.replace(/\s*\([^)]*\)/g, '').trim();
  const desig = (chosen.designation || 'অফিস সহকারী').trim();
  const fullNameWithDesig = rawName.includes('(') ? rawName : `${cleanName} (${desig})`;

  return {
    person: chosen,
    name: cleanName,
    designation: desig,
    fullNameWithDesig
  };
};

export function getClassTeacher(className, groupName, config = null) {
  let cfg = config;
  if (!cfg) {
    try {
      const saved = localStorage.getItem('magra_class_teachers_config');
      if (saved) cfg = JSON.parse(saved);
    } catch (e) { }
  }
  if (!cfg) cfg = DEFAULT_CLASS_TEACHERS;

  const c = String(className || '6').trim().replace(/[মth\s]/g, '');

  const is10 = c.includes('10') || c.includes('১০');
  const is9 = c.includes('9') || c.includes('৯');

  if (is10) {
    return cfg['10'] || cfg['10-science'] || cfg['10-humanities'] || cfg['10-business'] || DEFAULT_CLASS_TEACHERS['10'];
  }

  if (is9) {
    return cfg['9'] || cfg['9-science'] || cfg['9-humanities'] || cfg['9-business'] || DEFAULT_CLASS_TEACHERS['9'];
  }

  const num = c.replace(/\D/g, '') || '6';
  return cfg[num] || DEFAULT_CLASS_TEACHERS[num] || DEFAULT_CLASS_TEACHERS['6'];
}

export function numberToWordsBn(num) {
  if (!num || isNaN(num) || num <= 0) return 'শূন্য টাকা মাত্র';
  const ones = [
    '', 'এক', 'দুই', 'তিন', 'চার', 'পাঁচ', 'ছয়', 'সাত', 'আট', 'নয়', 'দশ',
    'এগারো', 'বারো', 'তেরো', 'চৌদ্দ', 'পনেরো', 'ষোলো', 'সতেরো', 'আঠারো', 'উনিশ', 'বিশ',
    'একুশ', 'বাইশ', 'তেইশ', 'চব্বিশ', 'পঁচিশ', 'ছাব্বিশ', 'সাতাশ', 'আটাশ', 'ঊনত্রিশ', 'ত্রিশ',
    'একত্রিশ', 'বত্রিশ', 'তেত্রিশ', 'চৌত্রিশ', 'পঁয়ত্রিশ', 'ছত্রিশ', 'সাঁইত্রিশ', 'আটত্রিশ', 'ঊনচল্লিশ', 'চল্লিশ',
    'একচল্লিশ', 'বিয়াল্লিশ', 'তেতাল্লিশ', 'চুয়াল্লিশ', 'পঁয়তাল্লিশ', 'ছেচল্লিশ', 'সাতচল্লিশ', 'আটচল্লিশ', 'ঊনপঞ্চাশ', 'পঞ্চাশ',
    'একান্ন', 'বায়ান্ন', 'তিপ্পান্ন', 'চুয়ান্ন', 'পঞ্চান্ন', 'ছাপ্পান্ন', 'সাতান্ন', 'আটান্ন', 'ঊনষাট', 'ষাট',
    'একষট্টি', 'বাষট্টি', 'তেষট্টি', 'চৌষট্টি', 'পঁয়ষট্টি', 'ছেষট্টি', 'সাতষট্টি', 'আটষট্টি', 'ঊনসত্তর', 'সত্তর',
    'একাত্তর', 'বাহাত্তর', 'তিয়াত্তর', 'চুয়াত্তর', 'পঁচাত্তর', 'ছিয়াত্তর', 'সাতাত্তর', 'আটাত্তর', 'ঊনআশি', 'আশি',
    'একাশি', 'বিরাশি', 'তিরাশি', 'চুরাশি', 'পঁচাশি', 'ছিয়াশি', 'সাতাশি', 'আট his', 'ঊননব্বই', 'নব্বই',
    'একানব্বই', 'বানব্বই', 'তিরানব্বই', 'চুরানব্বই', 'পঁচানব্বই', 'ছিয়ানব্বই', 'সাতানব্বই', 'আটানব্বই', 'নিরানব্বই'
  ];

  const n = Math.floor(Number(num) || 0);
  function convert(val) {
    let str = '';
    if (val >= 10000000) {
      str += convert(Math.floor(val / 10000000)) + ' কোটি ';
      val %= 10000000;
    }
    if (val >= 100000) {
      str += (ones[Math.floor(val / 100000)] || '') + ' লক্ষ ';
      val %= 100000;
    }
    if (val >= 1000) {
      str += (ones[Math.floor(val / 1000)] || '') + ' হাজার ';
      val %= 1000;
    }
    if (val >= 100) {
      str += (ones[Math.floor(val / 100)] || '') + ' শত ';
      val %= 100;
    }
    if (val > 0) {
      str += (ones[val] || '') + ' ';
    }
    return str.trim();
  }
  return convert(n) + ' টাকা মাত্র';
}

// 12 Months Definition
export const MONTHS_LIST = [
  'জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন',
  'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'
];

// Non-Government Secondary School Standard Income Categories
export const INSTITUTIONAL_INCOME_HEADS = [
  'শিক্ষার্থী ফি আদায় (অফিস সহকারীর নিকট জমাকৃত চালান)',
  'সরকারি অনুদান ও উন্নয়ন থোক বরাদ্দ',
  'ম্যানেজিং কমিটি ও দাতা সদস্যের অনুদান',
  'মার্কেট ও দোকান ভাড়া বাবদ আয়',
  'জমি ও পুকুর ইজারা বাবদ আয়',
  'ভর্তি ফরম ও প্রসপেক্টাস বিক্রয়',
  'ব্যাংক আমানতের মুনাফা / সুদ',
  'পুরাতন পরীক্ষার খাতা, আসবাবপত্র ও গাছ বিক্রয়',
  'সহশিক্ষা, সাংস্কৃতিক ও ক্রীড়া চাঁদা',
  'বিজ্ঞান ল্যাব ও কম্পিউটার ব্যবহার ফি',
  'অন্যান্য বিবিধ প্রাতিষ্ঠানিক আয়'
];

// Non-Government Secondary School Standard Expense Categories
export const INSTITUTIONAL_EXPENSE_HEADS = [
  'শিক্ষক-কর্মচারী বেতন-ভাতা (নন-এমপিও অংশ)',
  'উৎসব বোনাস ও বৈশাখী ভাতা (প্রাতিষ্ঠানিক অংশ)',
  'দৈনিক মজুরি ও পরিচ্ছন্নতাকর্মীর মজুরি',
  'পরীক্ষা পরিচালনা, খাতা-কলম ও প্রশ্নপত্র মুদ্রণ খরচ',
  'বিদ্যুৎ বিল, গ্যাস ও পানির ইউটিলিটি বিল',
  'ইন্টারনেট, সফটওয়্যার ও ডিজিটাল ক্লাসরুম মেইনটেন্যান্স',
  'দাপ্তরিক স্টেশনারি ও রেজিস্টার খাতা ক্রয়',
  'ভবন মেরামত, সংস্কার ও চুনকাম',
  'জাতীয় দিবস উদযাপন ও বার্ষিক মিলাদ মাহফিল ব্যয়',
  'খেলাধুলা, স্কাউট ও বিজ্ঞান মেলা ব্যয়',
  'আপ্যায়ন ও ম্যানেজিং কমিটির সভা ব্যয়',
  'বোর্ড ও সরকারি পরিদর্শন/নবায়ন ফি',
  'ব্যাংক চার্জ ও সরকারি ভ্যাট/ট্যাক্স',
  'দরিদ্র শিক্ষার্থী কল্যাণ ও চিকিৎসা সহায়তা',
  'বিবিধ জরুরি আকস্মিক ব্যয়'
];

// Standard School Annual Budget Default Seed (বিদ্যালয়ের বার্ষিক প্রস্তাবিত আয়-ব্যয় বাজেট)
export const DEFAULT_ANNUAL_BUDGET = {
  '2026': {
    incomeHeads: [],
    expenseHeads: []
  }
};


// Default Fee Rates setup per class
const DEFAULT_CLASS_RATES = {
  '6': { tuition: 150, admission: 500, session: 800, exam: 350 },
  '7': { tuition: 150, admission: 500, session: 800, exam: 350 },
  '8': { tuition: 200, admission: 500, session: 800, exam: 400, registration: 350 },
  '9': { tuition: 250, admission: 600, session: 1000, exam: 450, registration: 450 },
  '10': { tuition: 250, admission: 600, session: 1000, exam: 500, ssc_fee: 1950 }
};

function normalizeClassRates(raw) {
  const src = (raw && typeof raw === 'object' && !Array.isArray(raw)) ? raw : {};
  const result = {};
  ['6', '7', '8', '9', '10'].forEach(cls => {
    const def = DEFAULT_CLASS_RATES[cls];
    const entry = (src[cls] && typeof src[cls] === 'object') ? src[cls] : {};
    result[cls] = {
      ...def,
      ...entry,
      tuition: entry.tuition !== undefined && entry.tuition !== null && entry.tuition !== '' ? Math.max(0, Number(entry.tuition) || 0) : def.tuition,
      admission: entry.admission !== undefined && entry.admission !== null && entry.admission !== '' ? Math.max(0, Number(entry.admission) || 0) : def.admission,
      session: entry.session !== undefined && entry.session !== null && entry.session !== '' ? Math.max(0, Number(entry.session) || 0) : def.session,
      exam: entry.exam !== undefined && entry.exam !== null && entry.exam !== '' ? Math.max(0, Number(entry.exam) || 0) : def.exam
    };
    if (cls === '8' || cls === '9') {
      result[cls].registration = entry.registration !== undefined && entry.registration !== null && entry.registration !== ''
        ? Math.max(0, Number(entry.registration) || 0)
        : (def.registration ?? 350);
    }
    if (cls === '10') {
      result[cls].ssc_fee = entry.ssc_fee !== undefined && entry.ssc_fee !== null && entry.ssc_fee !== ''
        ? Math.max(0, Number(entry.ssc_fee) || 0)
        : (def.ssc_fee ?? 1950);
    }
  });
  return result;
}

function saveClassRatesSafely(ratesObj, pushCloud = true) {
  const normalized = normalizeClassRates(ratesObj);
  const now = Date.now();
  const str = JSON.stringify(normalized);
  let savedLocally = false;
  try {
    localStorage.setItem('magra_finance_rates', str);
    localStorage.setItem('magra_finance_rates_updated_at', String(now));
    savedLocally = true;
  } catch {
    try {
      for (let i = localStorage.length - 1; i >= 0; i--) {
        const k = localStorage.key(i);
        if (k && (k.startsWith('magra_photo_') || k.startsWith('temp_') || k.startsWith('magra_db_results_'))) {
          localStorage.removeItem(k);
        }
      }
      localStorage.setItem('magra_finance_rates', str);
      localStorage.setItem('magra_finance_rates_updated_at', String(now));
      savedLocally = true;
    } catch { }
  }
  if (pushCloud) {
    try { pushKeyToCloud('magra_finance_rates', { ...normalized, _updatedAt: now }); } catch { }
  }
  try { window.dispatchEvent(new CustomEvent('magra_finance_rates_updated')); } catch { }
  return { normalized, savedLocally };
}

// Initial Sample Fee Transactions (Cleared for original collections)
const SEED_FEE_TRANSACTIONS = [];

// Helper to categorize fee items into primary heads
export function categorizeFeeHead(headName = '') {
  const h = String(headName || '').replace(/\uFFFD/g, '').trim().toLowerCase();
  if (h.includes('বেতন') || h.includes('টিউশন') || h.includes('tuition')) return 'বেতন খাত';
  if (h.includes('পরীক্ষা') || h.includes('exam')) return 'পরীক্ষার ফি খাত';
  if (h.includes('জরিমানা') || h.includes('বিলম্ব') || h.includes('fine') || h.includes('late')) return 'জরিমানা খাত';
  if (h.includes('সেশন') || h.includes('চাঁদা') || h.includes('session') || h.includes('admission') || h.includes('ভর্তি')) return 'সেশন চার্জ খাত';
  return 'অন্যান্য খাত';
}

// Helper to allocate waiver/discount across fee heads according to school policy:
// 1. If paidAmount >= examFee, exam fee gets ZERO waiver (completely collected).
// 2. Waiver is deducted FIRST from fines/penalties (জরিমানা / বিলম্ব ফি).
// 3. Any excess waiver is NEXT deducted from tuition fees (মাসিক বেতন).
// 4. Any further excess waiver is deducted from session charge / other heads.
// 5. Finally, only if paidAmount < examFee (extreme edge case), exam fee absorbs remaining deficit.
export function allocateReceiptHeadDiscounts(receiptOrItems, totalDiscount = null, totalPaid = null, totalGross = null) {
  let items = [];
  let discount = 0;
  let paid = 0;
  let gross = 0;

  if (Array.isArray(receiptOrItems)) {
    items = receiptOrItems;
    discount = Number(totalDiscount) || 0;
    paid = Number(totalPaid) || 0;
    gross = Number(totalGross) || items.reduce((s, it) => s + (Number(it.amount || it.original_amount) || 0), 0);
  } else if (receiptOrItems && typeof receiptOrItems === 'object') {
    const r = receiptOrItems;
    items = (Array.isArray(r.items) && r.items.length > 0)
      ? r.items
      : [{ name: 'মাসিক বেতন', amount: r.paid_amount || r.gross_total || 0 }];
    discount = Number(r.discount) || 0;
    paid = Number(r.paid_amount) || 0;
    gross = Number(r.gross_total) || items.reduce((s, it) => s + (Number(it.amount || it.original_amount) || 0), 0);
  }

  // Normalize items
  const normalizedItems = items.map(it => {
    const rawAmt = Number(it.original_amount !== undefined ? it.original_amount : it.amount) || 0;
    let cat = categorizeFeeHead(it.category);
    if (cat === 'অন্যান্য খাত') cat = categorizeFeeHead(it.name);
    return {
      name: it.name,
      category: cat,
      original_amount: rawAmt,
      discount_amount: 0,
      net_amount: rawAmt,
      note: it.note || '',
      is_free: it.is_free || false
    };
  });

  if (discount <= 0) {
    const catTotals = normalizedItems.reduce((acc, it) => {
      acc[it.category] = (acc[it.category] || 0) + it.net_amount;
      return acc;
    }, {
      'বেতন খাত': 0,
      'পরীক্ষার ফি খাত': 0,
      'জরিমানা খাত': 0,
      'সেশন চার্জ খাত': 0,
      'অন্যান্য খাত': 0
    });

    return {
      items: normalizedItems,
      discountBreakdown: {
        'জরিমানা খাত': 0,
        'বেতন খাত': 0,
        'সেশন চার্জ খাত': 0,
        'অন্যান্য খাত': 0,
        'পরীক্ষার ফি খাত': 0
      },
      summaryText: '',
      categoryNetTotals: catTotals
    };
  }

  const fineItems = normalizedItems.filter(it => it.category === 'জরিমানা খাত');
  const tuitionItems = normalizedItems.filter(it => it.category === 'বেতন খাত');
  const sessionItems = normalizedItems.filter(it => it.category === 'সেশন চার্জ খাত');
  const otherItems = normalizedItems.filter(it => it.category === 'অন্যান্য খাত');
  const examItems = normalizedItems.filter(it => it.category === 'পরীক্ষার ফি খাত');

  let remDiscount = discount;
  const discountByCat = {
    'জরিমানা খাত': 0,
    'বেতন খাত': 0,
    'সেশন চার্জ খাত': 0,
    'অন্যান্য খাত': 0,
    'পরীক্ষার ফি খাত': 0
  };

  const allocateToGroup = (itemList, categoryName) => {
    if (remDiscount <= 0 || itemList.length === 0) return;
    for (const it of itemList) {
      if (remDiscount <= 0) break;
      const alloc = Math.min(remDiscount, it.original_amount - it.discount_amount);
      if (alloc > 0) {
        it.discount_amount += alloc;
        it.net_amount = Math.max(0, it.original_amount - it.discount_amount);
        remDiscount -= alloc;
        discountByCat[categoryName] = (discountByCat[categoryName] || 0) + alloc;
      }
    }
  };

  // Rule 2: Deduct FIRST from fine / penalty
  allocateToGroup(fineItems, 'জরিমানা খাত');

  // Rule 3: Deduct NEXT from tuition
  allocateToGroup(tuitionItems, 'বেতন খাত');

  // Rule 4: Deduct from session & other heads
  allocateToGroup(sessionItems, 'সেশন চার্জ খাত');
  allocateToGroup(otherItems, 'অন্যান্য খাত');

  // Rule 5: Only if remaining discount still exists, deduct from exam fee
  allocateToGroup(examItems, 'পরীক্ষার ফি খাত');

  // Human readable summary
  const summaryParts = [];
  if (discountByCat['জরিমানা খাত'] > 0) {
    summaryParts.push(`জরিমানা মওকুফ: ৳${toBnDigits(discountByCat['জরিমানা খাত'])}`);
  }
  if (discountByCat['বেতন খাত'] > 0) {
    summaryParts.push(`বেতন মওকুফ: ৳${toBnDigits(discountByCat['বেতন খাত'])}`);
  }
  if (discountByCat['সেশন চার্জ খাত'] > 0) {
    summaryParts.push(`সেশন চার্জ মওকুফ: ৳${toBnDigits(discountByCat['সেশন চার্জ খাত'])}`);
  }
  if (discountByCat['অন্যান্য খাত'] > 0) {
    summaryParts.push(`অন্যান্য মওকুফ: ৳${toBnDigits(discountByCat['অন্যান্য খাত'])}`);
  }
  if (discountByCat['পরীক্ষার ফি খাত'] > 0) {
    summaryParts.push(`পরীক্ষার ফি মওকুফ: ৳${toBnDigits(discountByCat['পরীক্ষার ফি খাত'])}`);
  }

  const categoryNetTotals = normalizedItems.reduce((acc, it) => {
    acc[it.category] = (acc[it.category] || 0) + it.net_amount;
    return acc;
  }, {
    'বেতন খাত': 0,
    'পরীক্ষার ফি খাত': 0,
    'জরিমানা খাত': 0,
    'সেশন চার্জ খাত': 0,
    'অন্যান্য খাত': 0
  });

  return {
    items: normalizedItems,
    discountBreakdown: discountByCat,
    summaryText: summaryParts.join(', '),
    categoryNetTotals
  };
}

// Initial Sample Fee Deposits to Office Assistant (Cleared for original collections)
const SEED_FEE_DEPOSITS = [];

// Initial Sample Institutional Incomes
const SEED_INCOMES = [];

// Initial Sample Institutional Expenses
const SEED_EXPENSES = [];

export function FinancePanel({ sub, setSub }) {
  // Map sub navigation
  const getInitialTab = (s) => {
    if (s === 'collect' || s === 'fees') return 'collect';
    if (s === 'ledger' || s === 'columnar') return 'ledger';
    if (s === 'receipts' || s === 'history') return 'receipts';
    if (s === 'deposit_history' || s === 'deposit' || s === 'deposits') return 'deposit_history';
    if (s === 'income') return 'income';
    if (s === 'expense' || s === 'expenses') return 'expense';
    if (s === 'budget' || s === 'annual_budget') return 'budget';
    if (s === 'cashbook' || s === 'statement') return 'cashbook';
    if (s === 'rates' || s === 'setup') return 'rates';
    if (s === 'teachers' || s === 'class_teachers') return 'teachers';
    return 'collect';
  };

  const [activeTab, setActiveTab] = useState(getInitialTab(sub));
  const selectFinanceTab = (nextTab) => {
    setActiveTab(nextTab);
    if (typeof setSub === 'function') {
      setSub(nextTab);
    }
  };
  const [selectedSessionYear, setSelectedSessionYear] = useState(() => getActiveAcademicYear());
  const [teacherSuccessMsg, setTeacherSuccessMsg] = useState('');

  const getFinanceRecordYear = (rec) => {
    if (!rec) return '2026';
    const rawYear = rec.academic_year || (rec.date ? String(rec.date).slice(0, 4) : (rec.deposit_date ? String(rec.deposit_date).slice(0, 4) : ''));
    return normalizeYearStr(rawYear, '2026');
  };
  const matchesFinanceSessionYear = (rec) => {
    if (!selectedSessionYear || selectedSessionYear === 'all') return true;
    return getFinanceRecordYear(rec) === String(selectedSessionYear);
  };
  const activeFinanceStampYear = () => (selectedSessionYear && selectedSessionYear !== 'all') ? String(selectedSessionYear) : getActiveAcademicYear();
  const handleSelectFinanceSessionYear = (yr) => {
    const val = String(yr || 'all');
    setSelectedSessionYear(val);
    if (val !== 'all') {
      setSelectedBudgetYear(val);
    }
  };

  // Persistent Class Teachers Configuration (Super Admin setup)
  const [classTeachers, setClassTeachers] = useState(() => {
    try {
      const saved = localStorage.getItem('magra_class_teachers_config');
      if (saved) {
        const parsed = JSON.parse(saved);
        const merged = { ...DEFAULT_CLASS_TEACHERS, ...parsed };
        if (!merged['9'] || !merged['9'].teacher_name || merged['9'].class_id !== '9') {
          merged['9'] = parsed['9-science'] ? { ...parsed['9-science'], class_id: '9', class_name: '৯ম শ্রেণি', class_name_en: 'Class 9' } : DEFAULT_CLASS_TEACHERS['9'];
        }
        if (!merged['10'] || !merged['10'].teacher_name || merged['10'].class_id !== '10') {
          merged['10'] = parsed['10-science'] ? { ...parsed['10-science'], class_id: '10', class_name: '১০ম শ্রেণি', class_name_en: 'Class 10' } : DEFAULT_CLASS_TEACHERS['10'];
        }
        merged['9'].class_name = '৯ম শ্রেণি';
        merged['9'].class_name_en = 'Class 9';
        merged['10'].class_name = '১০ম শ্রেণি';
        merged['10'].class_name_en = 'Class 10';
        return merged;
      }
    } catch (e) { }
    return DEFAULT_CLASS_TEACHERS;
  });

  // All Teachers list from local store or mock
  const allTeachers = useMemo(() => {
    try {
      const saved = localStorage.getItem('magra_db_teachers');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) { }
    return MOCK_TEACHERS;
  }, []);

  const handleSelectClassTeacher = (classKey, teacherId) => {
    const clsItem = CONFIGURABLE_CLASSES.find(c => c.key === classKey);
    const t = allTeachers.find(x => String(x.id) === String(teacherId) || String(x.employee_id) === String(teacherId));
    if (!t) return;
    setClassTeachers(prev => {
      const next = {
        ...prev,
        [classKey]: {
          class_id: classKey,
          class_name: clsItem ? clsItem.name : `${classKey} শ্রেণি`,
          class_name_en: clsItem ? clsItem.en : `Class ${classKey}`,
          teacher_id: t.id || t.employee_id,
          teacher_name: t.name_bn,
          designation: t.designation || 'শিক্ষক',
          subject: t.subject || '—',
          phone: t.phone || ''
        }
      };
      try { localStorage.setItem('magra_class_teachers_config', JSON.stringify(next)); } catch (e) { }
      return next;
    });
  };

  const handleSaveSingleClassTeacher = (classKey) => {
    try {
      localStorage.setItem('magra_class_teachers_config', JSON.stringify(classTeachers));
      const clsItem = CONFIGURABLE_CLASSES.find(c => c.key === classKey);
      setTeacherSuccessMsg(`${clsItem ? clsItem.name : classKey} শ্রেণির শ্রেণি শিক্ষক সফলভাবে সংরক্ষিত হয়েছে।`);
      setTimeout(() => setTeacherSuccessMsg(''), 4000);
    } catch (e) {
      alert('সংরক্ষণ করতে সমস্যা হয়েছে: ' + e.message);
    }
  };

  const handleSaveAllClassTeachers = () => {
    try {
      localStorage.setItem('magra_class_teachers_config', JSON.stringify(classTeachers));
      setTeacherSuccessMsg('সকল শ্রেণির দায়িত্বপ্রাপ্ত শ্রেণি শিক্ষক সফলভাবে ব্রাউজারে সংরক্ষিত হয়েছে।');
      setTimeout(() => setTeacherSuccessMsg(''), 4000);
    } catch (e) {
      alert('সংরক্ষণ করতে সমস্যা হয়েছে: ' + e.message);
    }
  };

  const handleResetDefaultClassTeachers = () => {
    if (window.confirm('আপনি কি নিশ্চিত যে সকল শ্রেণির জন্য ডিফল্ট শ্রেণি শিক্ষক রিসেট করতে চান?')) {
      setClassTeachers(DEFAULT_CLASS_TEACHERS);
      try { localStorage.setItem('magra_class_teachers_config', JSON.stringify(DEFAULT_CLASS_TEACHERS)); } catch (e) { }
      setTeacherSuccessMsg('ডিফল্ট শ্রেণি শিক্ষক তালিকা সফলভাবে কার্যকর করা হয়েছে।');
      setTimeout(() => setTeacherSuccessMsg(''), 4000);
    }
  };
  // Selected receipts for dual-student A4 Landscape printing
  const [selectedReceiptIds, setSelectedReceiptIds] = useState([]);
  const [pairStudent1, setPairStudent1] = useState('');
  const [pairStudent2, setPairStudent2] = useState('');

  // Deposit Workflow States (ফি জমার হিসাব ও ইতিহাস)
  const [depositSubView, setDepositSubView] = useState('create'); // 'create' (নতুন জমা) | 'history' (জমার ইতিহাস)
  const [selectedReceiptIdsForDeposit, setSelectedReceiptIdsForDeposit] = useState([]);
  const [depositPendingFilterDate, setDepositPendingFilterDate] = useState('all');
  const [depositPendingClass, setDepositPendingClass] = useState('all');
  const [depositPendingSearch, setDepositPendingSearch] = useState('');
  const [depositShowOnlyPending, setDepositShowOnlyPending] = useState(true);

  // New Deposit Form inputs & Dynamic Office Assistant Resolution
  const [newDepositDate, setNewDepositDate] = useState('2026-11-10');
  const [newDepositNo, setNewDepositNo] = useState('');
  const [newDepositedBy, setNewDepositedBy] = useState('মুহাম্মদ আবুবকর সিদ্দিক (শ্রেণি শিক্ষক)');
  const [availableOfficeStaff, setAvailableOfficeStaff] = useState(() => getAvailableOfficeAssistants());
  const initialOfficeAssistant = useMemo(() => resolveDefaultOfficeAssistant(), []);
  const [newReceivedBy, setNewReceivedBy] = useState(() => initialOfficeAssistant.fullNameWithDesig);
  const [newPaymentMethod, setNewPaymentMethod] = useState('cash');
  const [newDepositRemarks, setNewDepositRemarks] = useState('১১ জন শিক্ষার্থীর ফি আদায় অফিস সহকারীর নিকট জমা');

  // Dynamically sync office assistant on mount, staff changes, or storage updates
  useEffect(() => {
    const refreshStaff = () => {
      const updatedStaff = getAvailableOfficeAssistants();
      setAvailableOfficeStaff(updatedStaff);
      const def = resolveDefaultOfficeAssistant();
      const curSaved = localStorage.getItem('magra_fee_received_by');
      if (!curSaved || curSaved.includes('আলমগীর') || !newReceivedBy || newReceivedBy.includes('আলমগীর')) {
        setNewReceivedBy(def.fullNameWithDesig);
      }
    };
    window.addEventListener('storage', refreshStaff);
    window.addEventListener('magra_leadership_updated', refreshStaff);
    window.addEventListener('magra_teachers_updated', refreshStaff);
    return () => {
      window.removeEventListener('storage', refreshStaff);
      window.removeEventListener('magra_leadership_updated', refreshStaff);
      window.removeEventListener('magra_teachers_updated', refreshStaff);
    };
  }, [newReceivedBy]);

  const liveOfficePerson = useMemo(() => {
    if (newReceivedBy && newReceivedBy.trim()) {
      const clean = newReceivedBy.replace(/\s*\([^)]*\)/g, '').trim();
      const match = newReceivedBy.match(/\(([^)]+)\)/);
      return {
        name: clean || newReceivedBy.trim(),
        designation: match ? match[1] : (initialOfficeAssistant.designation || 'অফিস সহকারী'),
        fullNameWithDesig: newReceivedBy
      };
    }
    return initialOfficeAssistant;
  }, [newReceivedBy, initialOfficeAssistant]);

  // Modals & History Filters
  const [viewingDepositDetails, setViewingDepositDetails] = useState(null);
  const [editingDepositBatch, setEditingDepositBatch] = useState(null);
  const [editingReceipt, setEditingReceipt] = useState(null);
  const [receiptSearchQuery, setReceiptSearchQuery] = useState('');
  const [receiptFilterClass, setReceiptFilterClass] = useState('all');
  const [receiptSortOrder, setReceiptSortOrder] = useState('asc');
  const [depositHistorySearch, setDepositHistorySearch] = useState('');
  const [depositHistoryDateFilter, setDepositHistoryDateFilter] = useState('all');
  const [depositSuccessMsg, setDepositSuccessMsg] = useState('');

  useEffect(() => {
    if (sub) setActiveTab(getInitialTab(sub));
  }, [sub]);

  // Persistent Stores
  const [feeRecords, setFeeRecords] = useState(() => {
    try {
      const saved = localStorage.getItem('magra_finance_fees');
      let records = saved ? JSON.parse(saved) : [];
      if (Array.isArray(records)) {
        records = records.filter(x => !isLegacyMockReceipt(x)).map(x => {
          if (x && (x.deposit_id === 'DEP-1795846752608' || x.deposit_id === 'DEP-1732104500000')) {
            return { ...x, deposit_id: 'DEP-1795584131154' };
          }
          return x;
        });
      } else {
        records = [];
      }
      // Guarantee all authentic fees from MOCK_FEES are present without duplication
      if (Array.isArray(MOCK_FEES) && MOCK_FEES.length > 0) {
        const idMap = new Map();
        MOCK_FEES.forEach(r => { if (r && r.id) idMap.set(r.id, r); });
        records.forEach(r => { if (r && r.id) idMap.set(r.id, r); });
        records = Array.from(idMap.values());
      }
      try { localStorage.setItem('magra_finance_fees', JSON.stringify(records)); } catch { }
      return records;
    } catch {
      return MOCK_FEES || [];
    }
  });

  const [feeDeposits, setFeeDeposits] = useState(() => {
    try {
      const saved = localStorage.getItem('magra_finance_deposits');
      let records = saved ? JSON.parse(saved) : null;
      if (Array.isArray(records) && records.length > 0) {
        const origLen = records.length;
        records = records.filter(d => d && d.id !== 'DEP-1732104500000' && d.id !== 'DEP-1795846752608' && !isStoreRecordDeleted('magra_finance_deposits', d, 0));
        let hasAll = true;
        (AUTHENTIC_FEE_DEPOSITS || []).forEach(ad => {
          if (isStoreRecordDeleted('magra_finance_deposits', ad, 0)) return;
          const idx = records.findIndex(d => d.id === ad.id || d.deposit_no === ad.deposit_no);
          if (idx === -1) {
            records.push(ad);
            hasAll = false;
          } else {
            // If existing stored deposit has fewer receipt_ids than authentic, update it with authentic receipt_ids and breakdown
            if (!records[idx].receipt_ids || records[idx].receipt_ids.length < (ad.receipt_ids || []).length) {
              records[idx] = { ...records[idx], ...ad };
              hasAll = false;
            }
          }
        });
        if (!hasAll || records.length !== origLen) {
          try { localStorage.setItem('magra_finance_deposits', JSON.stringify(records)); } catch { }
        }
        return records;
      }
      const seededDeposits = (AUTHENTIC_FEE_DEPOSITS || []).filter(ad => !isStoreRecordDeleted('magra_finance_deposits', ad, 0));
      try { localStorage.setItem('magra_finance_deposits', JSON.stringify(seededDeposits)); } catch { }
      return seededDeposits;
    } catch {
      return (AUTHENTIC_FEE_DEPOSITS || []).filter(ad => !isStoreRecordDeleted('magra_finance_deposits', ad, 0));
    }
  });

  const [incomes, setIncomes] = useState(() => {
    try {
      const saved = localStorage.getItem('magra_finance_incomes');
      let records = saved ? JSON.parse(saved) : null;
      if (Array.isArray(records) && records.length > 0) {
        const origLen = records.length;
        records = records.filter(r =>
          r &&
          r.id !== 'INC-DEP-DEP-1732104500000' &&
          r.id !== 'INC-DEP-DEP-1795846752608' &&
          r.deposit_id !== 'DEP-1732104500000' &&
          r.deposit_id !== 'DEP-1795846752608' &&
          !isStoreRecordDeleted('magra_finance_incomes', r, 0)
        );
        let hasAll = true;
        (AUTHENTIC_INCOMES || []).forEach(ai => {
          if (isStoreRecordDeleted('magra_finance_incomes', ai, 0) || isStoreRecordDeleted('magra_finance_deposits', { id: ai.deposit_id }, 0)) return;
          if (!records.some(r => r.id === ai.id || (r.deposit_id && r.deposit_id === ai.deposit_id))) {
            records.push(ai);
            hasAll = false;
          }
        });
        if (!hasAll || records.length !== origLen) {
          try { localStorage.setItem('magra_finance_incomes', JSON.stringify(records)); } catch { }
        }
        return records;
      }
      const seededIncomes = (AUTHENTIC_INCOMES || []).filter(ai => !isStoreRecordDeleted('magra_finance_incomes', ai, 0) && !isStoreRecordDeleted('magra_finance_deposits', { id: ai.deposit_id }, 0));
      try { localStorage.setItem('magra_finance_incomes', JSON.stringify(seededIncomes)); } catch { }
      return seededIncomes;
    } catch {
      return (AUTHENTIC_INCOMES || []).filter(ai => !isStoreRecordDeleted('magra_finance_incomes', ai, 0) && !isStoreRecordDeleted('magra_finance_deposits', { id: ai.deposit_id }, 0));
    }
  });

  const [expenses, setExpenses] = useState(() => {
    try {
      const saved = localStorage.getItem('magra_finance_expenses');
      let records = saved ? JSON.parse(saved) : [];
      if (Array.isArray(records)) {
        records = records.filter(x => x && !String(x.id).startsWith('EXP-2026-') && !String(x.id).startsWith('exp-'));
      } else {
        records = [];
      }
      try { localStorage.setItem('magra_finance_expenses', JSON.stringify(records)); } catch { }
      return records;
    } catch {
      return [];
    }
  });

  const [classRates, setClassRates] = useState(() => {
    try {
      const saved = localStorage.getItem('magra_finance_rates');
      return saved ? normalizeClassRates(JSON.parse(saved)) : normalizeClassRates(DEFAULT_CLASS_RATES);
    } catch {
      return normalizeClassRates(DEFAULT_CLASS_RATES);
    }
  });
  const [ratesSaveMsg, setRatesSaveMsg] = useState('');

  const updateClassRateField = (cls, field, rawVal) => {
    const cleanVal = rawVal === '' ? '' : Math.max(0, Number(rawVal) || 0);
    setClassRates(prev => {
      const updatedEntry = {
        ...normalizeClassRates(prev)[cls],
        [field]: cleanVal
      };
      const next = {
        ...normalizeClassRates(prev),
        [cls]: updatedEntry
      };
      if (cleanVal !== '') {
        saveClassRatesSafely(next, true);
      }
      return next;
    });
  };

  const commitClassRateOnBlur = (cls, field, rawVal) => {
    if (rawVal !== '' && rawVal !== undefined && rawVal !== null) return;
    setClassRates(prev => {
      const normalized = normalizeClassRates(prev);
      normalized[cls] = { ...normalized[cls], [field]: 0 };
      saveClassRatesSafely(normalized, true);
      return normalized;
    });
  };

  const handleSaveClassRates = () => {
    const { normalized, savedLocally } = saveClassRatesSafely(classRates, true);
    setClassRates(normalized);
    if (savedLocally) {
      setRatesSaveMsg('✓ শ্রেণিভিত্তিক ফি কাঠামো সফলভাবে ব্রাউজার ও ক্লাউডে সংরক্ষিত হয়েছে!');
    } else {
      setRatesSaveMsg('⚠️ ব্রাউজার স্টোরেজ পূর্ণ থাকায় কিছু ক্যাশ মুক্ত করে ক্লাউডে সংরক্ষণ করা হয়েছে।');
    }
    setTimeout(() => setRatesSaveMsg(''), 4500);
  };

  const handleResetClassRates = () => {
    if (!window.confirm('আপনি কি সকল শ্রেণির ফি কাঠামো ডিফল্ট রেটে রিসেট করতে চান?')) return;
    const { normalized } = saveClassRatesSafely(DEFAULT_CLASS_RATES, true);
    setClassRates(normalized);
    setRatesSaveMsg('✓ সকল শ্রেণির ফি কাঠামো ডিফল্ট রেটে পুনঃস্থাপিত ও সংরক্ষিত হয়েছে।');
    setTimeout(() => setRatesSaveMsg(''), 4500);
  };

  // Students list from DB or mock with automatic healing of department/group
  const students = useMemo(() => {
    let list = null;
    try {
      const raw = localStorage.getItem('magra_db_students');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length) list = parsed;
      }
    } catch { }
    if (!list) list = MOCK_STUDENTS;

    let changed = false;
    const healed = list.map(s => {
      if (!s) return s;
      const c = normalizeClass(s.class_name);
      if (c === '9' || c === '10') {
        const dept = getStudentDepartment(s);
        const grpName = dept === 'বিজ্ঞান' ? 'বিজ্ঞান বিভাগ' : dept === 'মানবিক' ? 'মানবিক বিভাগ' : 'ব্যবসায় শিক্ষা শাখা';
        if (s.department !== dept || s.group !== grpName || s.group_name !== grpName) {
          changed = true;
          return {
            ...s,
            department: dept,
            group: grpName,
            group_name: grpName,
            section: s.section && ['বিজ্ঞান বিভাগ', 'মানবিক বিভাগ', 'ব্যবসায় শিক্ষা শাখা'].includes(s.section) ? grpName : (s.section || grpName)
          };
        }
      } else {
        if (s.department !== 'সাধারণ' || s.group !== 'সাধারণ') {
          changed = true;
          return {
            ...s,
            department: 'সাধারণ',
            group: 'সাধারণ',
            group_name: 'সাধারণ'
          };
        }
      }
      return s;
    });

    if (changed) {
      try {
        localStorage.setItem('magra_db_students', JSON.stringify(healed));
      } catch { }
    }
    return selectedSessionYear && selectedSessionYear !== 'all'
      ? resolveStudentsForYear(healed, selectedSessionYear)
      : healed;
  }, [selectedSessionYear]);

  // Save changes to localStorage & sync to Supabase Cloud
  useEffect(() => {
    try {
      localStorage.setItem('magra_finance_fees', JSON.stringify(feeRecords));
      pushKeyToCloud('magra_finance_fees', feeRecords);
    } catch { }
  }, [feeRecords]);

  useEffect(() => {
    try {
      localStorage.setItem('magra_finance_deposits', JSON.stringify(feeDeposits));
      pushKeyToCloud('magra_finance_deposits', feeDeposits);
    } catch { }
  }, [feeDeposits]);

  useEffect(() => {
    try {
      localStorage.setItem('magra_finance_incomes', JSON.stringify(incomes));
      pushKeyToCloud('magra_finance_incomes', incomes);
    } catch { }
  }, [incomes]);

  // Realtime Cloud Sync listener - updates UI when new payments arrive from Mobile or other devices
  useEffect(() => {
    const handleCloudSync = (e) => {
      const k = e?.detail?.key;
      if (k === 'magra_finance_fees') {
        try {
          const saved = localStorage.getItem('magra_finance_fees');
          if (saved) {
            const parsed = JSON.parse(saved);
            const clean = Array.isArray(parsed) ? parsed.filter(x => !isLegacyMockReceipt(x)) : [];
            setFeeRecords(clean);
          }
        } catch { }
      } else if (k === 'magra_finance_deposits') {
        try {
          const saved = localStorage.getItem('magra_finance_deposits');
          if (saved) {
            const parsed = JSON.parse(saved);
            if (Array.isArray(parsed)) {
              setFeeDeposits(parsed.filter(d => d && !isStoreRecordDeleted('magra_finance_deposits', d, 0)));
            }
          }
        } catch { }
      } else if (k === 'magra_finance_incomes') {
        try {
          const saved = localStorage.getItem('magra_finance_incomes');
          if (saved) {
            let parsed = JSON.parse(saved);
            if (Array.isArray(parsed)) {
              parsed = parsed.filter(inc => inc && !isStoreRecordDeleted('magra_finance_incomes', inc, 0));
              (AUTHENTIC_INCOMES || []).forEach(ai => {
                if (isStoreRecordDeleted('magra_finance_incomes', ai, 0) || isStoreRecordDeleted('magra_finance_deposits', { id: ai.deposit_id }, 0)) return;
                if (!parsed.some(inc => inc.id === ai.id || (inc.deposit_id && inc.deposit_id === ai.deposit_id))) {
                  parsed.push(ai);
                }
              });
              setIncomes(parsed);
            }
          }
        } catch { }
      } else if (k === 'magra_finance_rates') {
        try {
          const saved = localStorage.getItem('magra_finance_rates');
          if (saved) {
            setClassRates(normalizeClassRates(JSON.parse(saved)));
          }
        } catch { }
      } else if (k === 'magra_finance_custom_fee_heads') {
        try {
          const saved = localStorage.getItem('magra_finance_custom_fee_heads');
          if (saved) {
            const parsed = JSON.parse(saved);
            if (Array.isArray(parsed)) setCustomFeeHeads(parsed);
          }
        } catch { }
      }
    };
    const handleStorageRates = (e) => {
      if (e && e.key === 'magra_finance_custom_fee_heads') {
        try {
          const saved = localStorage.getItem('magra_finance_custom_fee_heads');
          if (saved) {
            const parsed = JSON.parse(saved);
            if (Array.isArray(parsed)) setCustomFeeHeads(parsed);
          }
        } catch { }
        return;
      }
      if (e && e.key && e.key !== 'magra_finance_rates') return;
      try {
        const saved = localStorage.getItem('magra_finance_rates');
        if (saved) setClassRates(normalizeClassRates(JSON.parse(saved)));
      } catch { }
    };
    window.addEventListener('magra_data_sync', handleCloudSync);
    window.addEventListener('storage', handleStorageRates);
    return () => {
      window.removeEventListener('magra_data_sync', handleCloudSync);
      window.removeEventListener('storage', handleStorageRates);
    };
  }, []);

  // Auto-sync deposit batches into Institutional Income Ledger (📥 প্রাতিষ্ঠানিক আয় খাতা)
  useEffect(() => {
    setIncomes(prevIncomes => {
      let changed = false;
      let updated = Array.isArray(prevIncomes) ? prevIncomes.filter(inc => inc && !isStoreRecordDeleted('magra_finance_incomes', inc, 0)) : [];

      // Ensure authentic incomes are preserved unless explicitly deleted
      (AUTHENTIC_INCOMES || []).forEach(ai => {
        if (isStoreRecordDeleted('magra_finance_incomes', ai, 0) || isStoreRecordDeleted('magra_finance_deposits', { id: ai.deposit_id }, 0)) return;
        if (!updated.some(inc => inc.id === ai.id || (inc.deposit_id && inc.deposit_id === ai.deposit_id))) {
          updated.push(ai);
          changed = true;
        }
      });

      feeDeposits.forEach((dep) => {
        if (!dep || isStoreRecordDeleted('magra_finance_deposits', dep, 0)) return;
        const syntheticInc = { id: `INC-DEP-${dep.id}`, deposit_id: dep.id, voucher_no: `আয়-ভাউচার-${dep.deposit_no}` };
        if (isStoreRecordDeleted('magra_finance_incomes', syntheticInc, 0)) return;

        const existingIdx = updated.findIndex(inc => inc.deposit_id === dep.id);
        const autoIncomeItem = {
          id: `INC-DEP-${dep.id}`,
          deposit_id: dep.id,
          voucher_no: existingIdx >= 0 ? updated[existingIdx].voucher_no : `আয়-ভাউচার-${dep.deposit_no}`,
          date: dep.deposit_date,
          category: 'শিক্ষার্থী ফি আদায় (অফিস সহকারীর নিকট জমাকৃত চালান)',
          title: `শিক্ষার্থী ফি জমা (চালান নং: ${dep.deposit_no})`,
          payer_name: `${dep.deposited_by} ➔ ${dep.received_by}`,
          amount: Number(dep.total_amount) || 0,
          method: dep.payment_method || 'নগদ ক্যাশ (Cash)',
          note: `চালান নং: ${dep.deposit_no} | অন্তর্ভুক্ত শিক্ষার্থী: ${toBnDigits(dep.student_count || (dep.receipt_ids || []).length)} জন | ${dep.remarks || ''}`,
          is_auto_deposit: true
        };

        if (existingIdx === -1) {
          updated.push(autoIncomeItem);
          changed = true;
        } else {
          const cur = updated[existingIdx];
          if (
            cur.amount !== autoIncomeItem.amount ||
            cur.date !== autoIncomeItem.date ||
            cur.title !== autoIncomeItem.title ||
            cur.payer_name !== autoIncomeItem.payer_name ||
            cur.method !== autoIncomeItem.method ||
            cur.note !== autoIncomeItem.note
          ) {
            updated[existingIdx] = { ...cur, ...autoIncomeItem };
            changed = true;
          }
        }
      });

      // Clean up any orphan auto-deposit incomes whose deposit was deleted
      const activeDepIds = new Set(feeDeposits.map(d => d.id));
      const filtered = updated.filter(inc => {
        if (isStoreRecordDeleted('magra_finance_incomes', inc, 0)) return false;
        if (!inc.is_auto_deposit || !inc.deposit_id) return true;
        if (!isStoreRecordDeleted('magra_finance_deposits', { id: inc.deposit_id }, 0) && (AUTHENTIC_INCOMES || []).some(ai => ai.id === inc.id || ai.deposit_id === inc.deposit_id)) return true;
        return activeDepIds.has(inc.deposit_id);
      });
      if (filtered.length !== updated.length) {
        return filtered;
      }

      return changed ? updated : prevIncomes;
    });
  }, [feeDeposits]);

  useEffect(() => {
    try { localStorage.setItem('magra_finance_expenses', JSON.stringify(expenses)); } catch { }
  }, [expenses]);

  // ==========================================
  // FEE COLLECTION STATE & LOGIC
  // ==========================================
  // Detect Logged in User & Role for Class-Locked Fee Desk
  const currentUser = useMemo(() => {
    try {
      const raw = localStorage.getItem('magra_user');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }, []);

  const isCoAdmin = useMemo(() => {
    const r = (currentUser?.role_name || currentUser?.role || '').toLowerCase();
    return r === 'co_admin' || r.includes('co_admin') || r.includes('class');
  }, [currentUser]);

  const assignedClass = useMemo(() => {
    if (!isCoAdmin) return null;
    const rawClass = String(currentUser?.assigned_class || currentUser?.class_name || '').trim();
    const norm = normalizeClass(rawClass);
    return ['6', '7', '8', '9', '10'].includes(norm) ? norm : null;
  }, [isCoAdmin, currentUser]);

  // Default to assignedClass if co_admin, else Class 8 as requested
  const [selectedClass, setSelectedClass] = useState(() => {
    try {
      const raw = localStorage.getItem('magra_user');
      if (raw) {
        const u = JSON.parse(raw);
        const r = (u?.role_name || u?.role || '').toLowerCase();
        if (r === 'co_admin' || r.includes('co_admin') || r.includes('class')) {
          const norm = normalizeClass(u?.assigned_class);
          if (['6', '7', '8', '9', '10'].includes(norm)) return norm;
        }
      }
    } catch { }
    return '8';
  });

  const [customReceiptNo, setCustomReceiptNo] = useState('');

  useEffect(() => {
    if (assignedClass) {
      setSelectedClass(assignedClass);
    }
  }, [assignedClass]);

  const displayedFeeRecords = useMemo(() => {
    let list = feeRecords.filter(r => !isLegacyMockReceipt(r) && matchesFinanceSessionYear(r));
    if (assignedClass) {
      list = list.filter(r => normalizeClass(r.class_name) === assignedClass);
    }
    return [...list].sort((a, b) => parseReceiptSequence(a.receipt_no || a.receiptNo) - parseReceiptSequence(b.receipt_no || b.receiptNo));
  }, [feeRecords, assignedClass, selectedSessionYear]);

  // Filtered fee records for search & class filter
  const filteredReceipts = useMemo(() => {
    let list = displayedFeeRecords;
    if (receiptFilterClass && receiptFilterClass !== 'all') {
      list = list.filter(r => normalizeClass(r.class_name) === receiptFilterClass);
    }
    if (receiptSearchQuery && receiptSearchQuery.trim()) {
      const q = receiptSearchQuery.trim().toLowerCase();
      list = list.filter(r => {
        const name = String(r.student_name || r.studentName || '').toLowerCase();
        const rno = String(r.receipt_no || r.receiptNo || '').toLowerCase();
        const roll = String(r.roll_no || r.rollNo || '');
        const bnRoll = toBnDigits(roll);
        return name.includes(q) || rno.includes(q) || roll.includes(q) || bnRoll.includes(q);
      });
    }
    return [...list].sort((a, b) => {
      const sA = parseReceiptSequence(a.receipt_no || a.receiptNo);
      const sB = parseReceiptSequence(b.receipt_no || b.receiptNo);
      return receiptSortOrder === 'desc' ? (sB - sA) : (sA - sB);
    });
  }, [displayedFeeRecords, receiptFilterClass, receiptSearchQuery, receiptSortOrder]);
  // Group selection for Class 9 and 10 ('science' | 'humanities' | 'business')
  const [selectedGroup, setSelectedGroup] = useState('science');
  // Roll number input for search
  const [searchRoll, setSearchRoll] = useState('1');
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [searchFeedback, setSearchFeedback] = useState(null);

  // Filtered and roll-sorted students for selected class and group
  // Strictly according to user requirement:
  // Class 6 to 8: strictly by Class & Roll (Roll 1, 2, 3...)
  // Class 9 & 10: strictly by Class, Science (বিজ্ঞান বিভাগ), Humanities (মানবিক বিভাগ), Business (ব্যবসায় শিক্ষা) and Roll!
  const classStudents = useMemo(() => {
    const normC = normalizeClass(selectedClass);
    let list = (students || []).filter(s => normalizeClass(s.class_name) === normC);

    if (normC === '9' || normC === '10') {
      const activeDept = (selectedGroup === 'humanities' || selectedGroup === 'মানবিক') ? 'মানবিক' :
        (selectedGroup === 'business' || selectedGroup === 'ব্যবসা' || selectedGroup === 'ব্যবসায় শিক্ষা') ? 'ব্যবসায় শিক্ষা' : 'বিজ্ঞান';
      list = list.filter(s => getStudentDepartment(s) === activeDept);
    }

    return [...list].sort((a, b) => {
      const ra = parseRollNumber(a.roll_no) ?? 9999;
      const rb = parseRollNumber(b.roll_no) ?? 9999;
      if (ra !== rb) return ra - rb;
      return String(a.student_id || a.name_bn || '').localeCompare(String(b.student_id || b.name_bn || ''));
    });
  }, [students, selectedClass, selectedGroup]);

  // Synchronize selected student with class/group changes
  useEffect(() => {
    if (classStudents.length > 0) {
      const existsInList = classStudents.find(s => String(s.id) === String(selectedStudentId) || String(s.student_id) === String(selectedStudentId));
      if (!existsInList) {
        const first = classStudents[0];
        setSelectedStudentId(first.id || first.student_id);
        setSearchRoll(String(first.roll_no || ''));
        setSearchFeedback(null);
      }
    } else {
      setSelectedStudentId('');
      setSearchRoll('');
    }
  }, [classStudents, selectedStudentId]);

  // Selected Student Object
  const selectedStudent = useMemo(() => {
    if (!selectedStudentId) {
      return classStudents[0] || null;
    }
    return students.find(s => String(s.id) === String(selectedStudentId) || String(s.student_id) === String(selectedStudentId)) || classStudents[0] || null;
  }, [students, selectedStudentId, classStudents]);

  // Handle Search Student by Roll Number (Strict per department in 9-10 and class in 6-8)
  const handleSearchStudent = (customRoll = null) => {
    const query = customRoll !== null ? customRoll : searchRoll;
    const targetRoll = parseRollNumber(query);

    if (targetRoll === null) {
      setSearchFeedback({
        type: 'error',
        text: 'দয়া করে শিক্ষার্থীর রোল নম্বর লিখুন (যেমন: ১ বা 1)'
      });
      return;
    }

    // 1. Search in current classStudents (strictly in active class & department)
    const found = classStudents.find(s => parseRollNumber(s.roll_no) === targetRoll);
    if (found) {
      setSelectedStudentId(found.id || found.student_id);
      setSearchRoll(String(found.roll_no));
      setSearchFeedback({
        type: 'success',
        text: `✅ পাওয়া গেছে: ${found.name_bn} (রোল: ${toBnDigits(found.roll_no)}, শ্রেণি: ${toBnDigits(found.class_name)}${found.group ? ` • ${found.group}` : ''})`
      });
      return;
    }

    // 2. Fallback: search by student_id or name in current classStudents
    const fuzzy = classStudents.find(s =>
      String(s.student_id || '').toLowerCase() === String(query).trim().toLowerCase() ||
      String(s.name_bn || '').includes(String(query).trim())
    );
    if (fuzzy) {
      setSelectedStudentId(fuzzy.id || fuzzy.student_id);
      setSearchRoll(String(fuzzy.roll_no));
      setSearchFeedback({
        type: 'success',
        text: `✅ পাওয়া গেছে: ${fuzzy.name_bn} (রোল: ${toBnDigits(fuzzy.roll_no)}, শ্রেণি: ${toBnDigits(fuzzy.class_name)})`
      });
      return;
    }

    const isSSC = selectedClass === '9' || selectedClass === '10';
    const deptLabel = isSSC ? (selectedGroup === 'humanities' ? 'মানবিক বিভাগে ' : selectedGroup === 'business' ? 'ব্যবসায় শিক্ষা শাখায় ' : 'বিজ্ঞান বিভাগে ') : '';
    setSearchFeedback({
      type: 'error',
      text: `⚠️ শ্রেণি ${toBnDigits(selectedClass)}-এর ${deptLabel}রোল ${toBnDigits(query)} এর কোনো শিক্ষার্থী পাওয়া যায়নি। তালিকা থেকে নির্বাচন করুন।`
    });
  };

  // Dropdown Selection Handler
  const handleSelectStudentFromDropdown = (stuId) => {
    setSelectedStudentId(stuId);
    const found = classStudents.find(s => String(s.id) === String(stuId) || String(s.student_id) === String(stuId));
    if (found) {
      setSearchRoll(String(found.roll_no || ''));
      setSearchFeedback({
        type: 'success',
        text: `✅ নির্বাচিত: ${found.name_bn} (রোল: ${toBnDigits(found.roll_no)})`
      });
    }
  };

  // Stipend / Scholarship status
  const [isStipend, setIsStipend] = useState(false);
  const [isScholarship, setIsScholarship] = useState(false);

  // When student changes, auto-detect stipend or scholarship if existing in record
  useEffect(() => {
    if (selectedStudent) {
      const hasStipend = Boolean(
        selectedStudent.stipend_status === 'active' ||
        selectedStudent.is_stipend ||
        selectedStudent.stipend ||
        String(selectedStudent.remarks || '').includes('উপবৃত্তি')
      );
      const hasScholarship = Boolean(
        selectedStudent.scholarship ||
        selectedStudent.is_scholarship ||
        String(selectedStudent.remarks || '').includes('বৃত্তি')
      );
      setIsStipend(hasStipend);
      setIsScholarship(hasScholarship);
    }
  }, [selectedStudent]);

  // Current month default
  const currentMonthIndex = new Date().getMonth(); // 0 = Jan

  // Selected Months for Monthly Tuition Fee - DEFAULT UNSELECTED AS REQUESTED (Issue 3)
  const [selectedMonths, setSelectedMonths] = useState([]);

  // Monthly Tuition Rate (Class based or custom)
  const [monthlyRate, setMonthlyRate] = useState(200);

  // Update monthly rate based on selected student's normalized class
  useEffect(() => {
    const cls = normalizeClass(selectedStudent?.class_name || selectedClass || '6') || '6';
    const r = classRates[cls] || DEFAULT_CLASS_RATES[cls] || DEFAULT_CLASS_RATES['6'];
    const rate = r?.tuition ?? 200;
    setMonthlyRate(rate);
  }, [selectedStudent, selectedClass, classRates]);

  // Custom persistent fee heads (replaces generic 'অন্যান্য ফি')
  const [customFeeHeads, setCustomFeeHeads] = useState(() => {
    try {
      const saved = localStorage.getItem('magra_finance_custom_fee_heads');
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed.filter(h => h && h.id && h.label) : [];
    } catch {
      return [];
    }
  });
  const [newCustomFeeLabel, setNewCustomFeeLabel] = useState('');
  const [newCustomFeeAmount, setNewCustomFeeAmount] = useState('');
  const [customFeeMsg, setCustomFeeMsg] = useState('');
  const newCustomFeeInputRef = useRef(null);

  const persistCustomFeeHeads = (nextList) => {
    setCustomFeeHeads(nextList);
    try {
      localStorage.setItem('magra_finance_custom_fee_heads', JSON.stringify(nextList));
      pushKeyToCloud('magra_finance_custom_fee_heads', nextList);
    } catch { }
  };

  // Fee categories toggles & amounts - COMPLETELY EDITABLE BY USER
  const [feeHeads, setFeeHeads] = useState(() => {
    const base = {
      admission: { active: false, amount: '', label: 'ভর্তি ফি', placeholder: 'যেমন: ৫০০' },
      late_fine: { active: false, amount: '', label: 'বিলম্ব ফি / জরিমানা', placeholder: 'যেমন: ২০ বা ৫০' },
      session_dev: { active: false, amount: '', label: 'বার্ষিক চাঁদা / সেশন ফি', placeholder: 'যেমন: ৮০০' },
      exam_fee: { active: false, amount: '', label: 'পরীক্ষার ফি', exam_name: 'অর্ধ-বার্ষিক পরীক্ষা', placeholder: 'যেমন: ৪০০' },
      registration: { active: false, amount: '', label: 'রেজিষ্ট্রেশন ফি (৮ম/৯ম শ্রেণি)', placeholder: 'যেমন: ৩৫০' },
      ssc_board_center: { active: false, amount: '', label: 'এসএসসি পরীক্ষার বোর্ড ও কেন্দ্র ফি', placeholder: 'যেমন: ১৯৫০' },
      milad: { active: false, amount: '', label: 'বার্ষিক মিলাদ মাহফিল ও ধর্মীয় অনুষ্ঠান', placeholder: 'যেমন: ১০০' },
      scout: { active: false, amount: '', label: 'স্কাউট ও গার্ল গাইড ফি', placeholder: 'যেমন: ১০০' },
      testimonial: { active: false, amount: '', label: 'প্রশংসাপত্র ফি', placeholder: 'যেমন: ২০০' },
      tc: { active: false, amount: '', label: 'ছাড়পত্র / টি.সি ফি', placeholder: 'যেমন: ৩০০' }
    };
    try {
      const saved = JSON.parse(localStorage.getItem('magra_finance_custom_fee_heads') || '[]');
      if (Array.isArray(saved)) {
        saved.forEach(ch => {
          if (ch && ch.id && ch.label) {
            base[ch.id] = { active: false, amount: '', label: ch.label, placeholder: 'টাকা লিখুন', isCustom: true };
          }
        });
      }
    } catch { }
    return base;
  });

  // Keep custom fee heads synced into feeHeads map
  useEffect(() => {
    setFeeHeads(prev => {
      let changed = false;
      const next = { ...prev };
      const customIds = new Set(customFeeHeads.map(ch => ch.id));
      customFeeHeads.forEach(ch => {
        if (!next[ch.id]) {
          next[ch.id] = { active: false, amount: '', label: ch.label, placeholder: 'টাকা লিখুন', isCustom: true };
          changed = true;
        } else if (next[ch.id].label !== ch.label) {
          next[ch.id] = { ...next[ch.id], label: ch.label, isCustom: true };
          changed = true;
        }
      });
      Object.keys(next).forEach(k => {
        if (next[k]?.isCustom && !customIds.has(k)) {
          delete next[k];
          changed = true;
        }
      });
      return changed ? next : prev;
    });
  }, [customFeeHeads]);

  const handleAddCustomFeeHead = () => {
    const cleanLabel = String(newCustomFeeLabel || '').trim();
    if (!cleanLabel) {
      alert('অনুগ্রহ করে নতুন ফি খাতের নাম লিখুন।');
      return;
    }
    const existingLabels = Object.values(feeHeads).map(h => String(h.label || '').trim().toLowerCase());
    if (existingLabels.includes(cleanLabel.toLowerCase())) {
      alert(`"${cleanLabel}" খাতটি ইতিমধ্যে তালিকায় রয়েছে।`);
      return;
    }
    const newId = `custom_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const initAmt = newCustomFeeAmount !== '' && !isNaN(newCustomFeeAmount) && Number(newCustomFeeAmount) > 0
      ? Number(newCustomFeeAmount)
      : '';
    const nextCustomList = [...customFeeHeads, { id: newId, label: cleanLabel }];
    setFeeHeads(prev => ({
      ...prev,
      [newId]: {
        active: initAmt !== '',
        amount: initAmt,
        label: cleanLabel,
        placeholder: 'টাকা লিখুন',
        isCustom: true
      }
    }));
    persistCustomFeeHeads(nextCustomList);
    setNewCustomFeeLabel('');
    setNewCustomFeeAmount('');
    setCustomFeeMsg(`✓ নতুন খাত "${cleanLabel}" সফলভাবে যুক্ত ও সংরক্ষিত হয়েছে!`);
    setTimeout(() => setCustomFeeMsg(''), 3500);
  };

  const handleRenameCustomFeeHead = (ch) => {
    const entered = window.prompt('খাতের নতুন নাম লিখুন:', ch.label);
    if (!entered || !entered.trim()) return;
    const clean = entered.trim();
    const nextList = customFeeHeads.map(item => (item.id === ch.id ? { ...item, label: clean } : item));
    setFeeHeads(prev => ({
      ...prev,
      [ch.id]: { ...(prev[ch.id] || { active: false, amount: '', isCustom: true }), label: clean }
    }));
    persistCustomFeeHeads(nextList);
  };

  const handleDeleteCustomFeeHead = (ch) => {
    if (!window.confirm(`আপনি কি "${ch.label}" খাতটি তালিকা থেকে মুছে ফেলতে চান?`)) return;
    const nextList = customFeeHeads.filter(item => item.id !== ch.id);
    setFeeHeads(prev => {
      const next = { ...prev };
      delete next[ch.id];
      return next;
    });
    persistCustomFeeHeads(nextList);
  };

  // Toggle fee head active (auto-fill configured class rate if amount is empty)
  const toggleFeeHead = (key) => {
    const cls = normalizeClass(selectedStudent?.class_name || selectedClass || '6') || '6';
    const clsRate = classRates[cls] || DEFAULT_CLASS_RATES[cls] || {};
    const rateMap = {
      admission: clsRate.admission,
      session_dev: clsRate.session,
      exam_fee: clsRate.exam,
      registration: clsRate.registration,
      ssc_board_center: clsRate.ssc_fee
    };
    setFeeHeads(prev => {
      const nextActive = !prev[key].active;
      const shouldFillRate = nextActive && (prev[key].amount === '' || prev[key].amount === undefined || prev[key].amount === null) && rateMap[key] !== undefined;
      return {
        ...prev,
        [key]: {
          ...prev[key],
          active: nextActive,
          ...(shouldFillRate ? { amount: rateMap[key] } : {})
        }
      };
    });
  };

  // Change fee head amount directly (typing automatically activates the head)
  const setFeeHeadAmount = (key, val) => {
    setFeeHeads(prev => {
      const hasAmount = val !== '' && !isNaN(val) && Number(val) > 0;
      return {
        ...prev,
        [key]: {
          ...prev[key],
          amount: val,
          active: hasAmount ? true : prev[key].active
        }
      };
    });
  };

  // Preset configured class rates into Fee Heads
  const applySuggestedRates = () => {
    const cls = normalizeClass(selectedStudent?.class_name || selectedClass || '6') || '6';
    const r = classRates[cls] || DEFAULT_CLASS_RATES[cls] || DEFAULT_CLASS_RATES['6'];
    setFeeHeads(prev => ({
      ...prev,
      admission: { ...prev.admission, amount: r.admission ?? 500 },
      late_fine: { ...prev.late_fine, amount: 50 },
      session_dev: { ...prev.session_dev, amount: r.session ?? 800 },
      exam_fee: { ...prev.exam_fee, amount: r.exam ?? 400 },
      registration: { ...prev.registration, amount: r.registration ?? 350 },
      ssc_board_center: { ...prev.ssc_board_center, amount: r.ssc_fee ?? 1950 },
      milad: { ...prev.milad, amount: 100 },
      scout: { ...prev.scout, amount: 100 },
      testimonial: { ...prev.testimonial, amount: 200 },
      tc: { ...prev.tc, amount: 300 }
    }));
  };

  // Toggle month selection
  const toggleMonth = (mName) => {
    setSelectedMonths(prev => {
      if (prev.includes(mName)) {
        return prev.filter(m => m !== mName);
      } else {
        return [...prev, mName];
      }
    });
  };

  // Month select helpers
  const selectAllMonths = () => setSelectedMonths([...MONTHS_LIST]);
  const selectUpToCurrentMonth = () => setSelectedMonths(MONTHS_LIST.slice(0, currentMonthIndex + 1));
  const clearMonths = () => setSelectedMonths([]);

  // =========================================================================
  // STUDENT UNSETTLED PREVIOUS DUE CARRY-FORWARD & CORE BILLING FORMULA
  // =========================================================================
  const studentPrevDueInfo = useMemo(() => {
    return computeStudentDueSummary(selectedStudent, feeRecords, activeFinanceStampYear(), getFinanceRecordYear);
  }, [selectedStudent, feeRecords, selectedSessionYear]);

  const [includePrevDue, setIncludePrevDue] = useState(true);

  useEffect(() => {
    setIncludePrevDue(true);
  }, [selectedStudentId]);

  const carriedPrevDue = (includePrevDue && studentPrevDueInfo.unsettledDue > 0) ? studentPrevDueInfo.unsettledDue : 0;

  // =========================================================================
  // CORE FORMULA:
  // If Stipend or Scholarship is selected, TUITION FEE IS ZERO (0 টাকা)!
  // =========================================================================
  const isTuitionFree = isStipend || isScholarship;
  const tuitionGrossAmount = selectedMonths.length * monthlyRate;
  const tuitionEffectiveAmount = isTuitionFree ? 0 : tuitionGrossAmount;

  // Other heads gross total (Dynamic calculation from user inputs)
  const otherHeadsGrossTotal = useMemo(() => {
    let sum = 0;
    Object.keys(feeHeads).forEach(key => {
      const h = feeHeads[key];
      if (h.active) {
        sum += (Number(h.amount) || 0);
      }
    });
    return sum;
  }, [feeHeads]);

  // Overall Current Gross & Total Gross Including Carried Previous Due
  const currentFeesGross = tuitionEffectiveAmount + otherHeadsGrossTotal;
  const grossTotal = currentFeesGross + carriedPrevDue;

  // Discount / Waiver (By Head Teacher)
  const [discountAmount, setDiscountAmount] = useState(0);
  const [discountReason, setDiscountReason] = useState('');

  // Net Payable Calculation: grossTotal - discountAmount
  const netPayable = Math.max(0, grossTotal - (Number(discountAmount) || 0));

  // Amount Received (Paid)
  const [paidAmount, setPaidAmount] = useState(netPayable);

  // Keep paidAmount in sync when grossTotal or discountAmount changes
  useEffect(() => {
    setPaidAmount(netPayable);
  }, [netPayable]);

  // Remaining Due Amount
  const dueAmount = Math.max(0, netPayable - (Number(paidAmount) || 0));

  // Payment Method
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [receiptDate, setReceiptDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [paymentRemarks, setPaymentRemarks] = useState('');
  // Resolved Class Teacher based on selected student or selected class
  const curClassTeacher = useMemo(() => {
    const cls = selectedStudent?.class_name || selectedClass || '6';
    const grp = selectedStudent?.group || selectedStudent?.department || selectedGroup || '';
    return getClassTeacher(cls, grp, classTeachers);
  }, [selectedStudent, selectedClass, selectedGroup, classTeachers]);

  const [receivedBy, setReceivedBy] = useState(() => curClassTeacher?.teacher_name || 'মোঃ আনোয়ার হোসেন');

  useEffect(() => {
    if (curClassTeacher?.teacher_name) {
      setReceivedBy(curClassTeacher.teacher_name);
    }
  }, [curClassTeacher]);
  const [submitMsg, setSubmitMsg] = useState('');
  const [activeReceipt, setActiveReceipt] = useState(null);

  // Active items for money receipt preview
  const activeFeeItems = useMemo(() => {
    const items = [];
    if (selectedMonths.length > 0) {
      items.push({
        label: `মাসিক বেতন (${selectedMonths.join(', ')})`,
        amount: tuitionEffectiveAmount,
        original_amount: tuitionGrossAmount,
        is_free: isTuitionFree,
        note: isTuitionFree ? 'উপবৃত্তি/বৃত্তি প্রাপ্ত - মওকুফ' : ''
      });
    }
    Object.keys(feeHeads).forEach(k => {
      const h = feeHeads[k];
      const amt = Number(h.amount) || 0;
      if (h.active && amt > 0) {
        items.push({
          label: k === 'exam_fee' && h.exam_name ? `পরীক্ষার ফি (${h.exam_name})` : h.label,
          amount: amt,
          is_free: false,
          note: h.isCustom ? 'নতুন যুক্তকৃত খাত' : ''
        });
      }
    });
    if (carriedPrevDue > 0) {
      const refNos = (studentPrevDueInfo.dueReceipts || [])
        .map(d => String(d.receipt_no || '').split('/').pop())
        .filter(Boolean)
        .join(', ');
      items.push({
        label: refNos ? `পূর্বের বকেয়া সমন্বয় (রসিদ #${refNos})` : 'পূর্বের বকেয়া সমন্বয়',
        amount: carriedPrevDue,
        is_free: false,
        note: 'পূর্বের অপরিশোধিত বকেয়া যুক্ত'
      });
    }
    return items;
  }, [selectedMonths, tuitionEffectiveAmount, tuitionGrossAmount, isTuitionFree, feeHeads, carriedPrevDue, studentPrevDueInfo]);

  // Submit Payment Handler
  const handleTakePayment = (e) => {
    if (e && e.preventDefault) e.preventDefault();

    if (!selectedStudent) {
      alert('অনুগ্রহ করে একজন শিক্ষার্থী নির্বাচন করুন।');
      return;
    }

    if (activeFeeItems.length === 0) {
      alert('কমপক্ষে একটি ফি বা বেতনের মাস নির্বাচন করুন।');
      return;
    }

    if (Number(paidAmount) <= 0 && dueAmount <= 0 && grossTotal > 0 && discountAmount < grossTotal) {
      alert('গৃহীত টাকার পরিমাণ সঠিক নয়।');
      return;
    }

    const receiptNo = (customReceiptNo && customReceiptNo.trim())
      ? customReceiptNo.trim()
      : generateClassReceiptNo(selectedStudent.class_name, feeRecords);

    const alloc = allocateReceiptHeadDiscounts(
      activeFeeItems.map(i => ({ name: i.label, amount: i.amount, is_free: i.is_free, note: i.note })),
      discountAmount,
      paidAmount,
      grossTotal
    );

    const uniqueId = `FEE-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const newTransaction = {
      id: uniqueId,
      receipt_no: receiptNo,
      academic_year: activeFinanceStampYear(),
      date: receiptDate || new Date().toISOString().slice(0, 10),
      student_id: selectedStudent.student_id || selectedStudent.id,
      student_name: selectedStudent.name_bn || selectedStudent.name,
      class_name: selectedStudent.class_name,
      roll_no: selectedStudent.roll_no,
      section: selectedStudent.section || 'ক',
      group: selectedStudent.group || selectedStudent.department || '',
      is_stipend: isStipend,
      is_scholarship: isScholarship,
      tuition_months: selectedMonths,
      tuition_amount: tuitionEffectiveAmount,
      items: alloc.items.map(i => ({
        name: i.name,
        amount: i.original_amount,
        original_amount: i.original_amount,
        discount_amount: i.discount_amount,
        net_amount: i.net_amount,
        category: i.category,
        is_free: i.is_free,
        note: i.note
      })),
      gross_total: grossTotal,
      discount: Number(discountAmount) || 0,
      discount_reason: discountReason || '',
      discount_breakdown: alloc.discountBreakdown,
      waiver_summary: alloc.summaryText,
      previous_due_added: carriedPrevDue,
      current_gross_total: currentFeesGross,
      net_payable: netPayable,
      paid_amount: Number(paidAmount) || 0,
      due_amount: dueAmount,
      payment_method: paymentMethod,
      received_by: receivedBy || curClassTeacher?.teacher_name || 'শ্রেণি শিক্ষক',
      class_teacher_name: curClassTeacher?.teacher_name || receivedBy,
      class_teacher_designation: `শ্রেণি শিক্ষক (${curClassTeacher?.class_name || `${toBnDigits(selectedStudent.class_name)}ম শ্রেণি`})`,
      remarks: paymentRemarks || (dueAmount === 0 ? 'সম্পূর্ণ পরিশোধিত' : `বকেয়া: ${formatMoney(dueAmount)}`),
      deposit_id: null,
      deposited_at: null
    };

    // Synchronously write to localStorage and trigger cloud push immediately BEFORE popup opens!
    let nextFees = [newTransaction, ...feeRecords.filter(r => r.id !== uniqueId)];
    try {
      const savedFees = localStorage.getItem('magra_finance_fees');
      const parsedSaved = savedFees ? JSON.parse(savedFees) : [];
      const combinedMap = new Map();
      if (Array.isArray(parsedSaved)) {
        parsedSaved.forEach(r => { if (r && r.id && r.id !== uniqueId) combinedMap.set(r.id, r); });
      }
      (feeRecords || []).forEach(r => { if (r && r.id && r.id !== uniqueId) combinedMap.set(r.id, r); });
      nextFees = [newTransaction, ...Array.from(combinedMap.values())];
      localStorage.setItem('magra_finance_fees', JSON.stringify(nextFees));
      pushKeyToCloud('magra_finance_fees', nextFees);
    } catch { }

    setFeeRecords(nextFees);
    // Ensure the new payment is immediately visible in "ফি জমার হিসাব ও ইতিহাস" (Pending list)
    setDepositPendingFilterDate('all');
    setDepositShowOnlyPending(true);
    setSubmitMsg(`✓ সফল! রসিদ নং: ${receiptNo} অনুযায়ী ${formatMoney(paidAmount)} আদায় সম্পন্ন হয়েছে। এটি স্বয়ংক্রিয়ভাবে "ফি আদায়ের ইতিহাস ও রশিদ" এবং "ফি জমার হিসাব ও ইতিহাস" (অজমাকৃত তালিকা)-এ যুক্ত হয়েছে।`);
    setActiveReceipt(newTransaction);

    // Reset some fields
    setDiscountAmount(0);
    setPaymentRemarks('');
    setSelectedMonths([]);
    setCustomReceiptNo('');
    setFeeHeads(prev => {
      const reset = {};
      Object.keys(prev).forEach(k => {
        reset[k] = { ...prev[k], active: false, amount: '' };
      });
      return reset;
    });

    setTimeout(() => setSubmitMsg(''), 4000);

    // Auto-launch print popup in dual-slip A4 Landscape
    try {
      handlePrintReceipt(newTransaction);
    } catch (printErr) {
      console.warn('Auto print error:', printErr);
    }
  };

  const handleCollectPayment = handleTakePayment;



  // ==========================================
  // DYNAMIC CATEGORIES (আয় ও ব্যয়ের খাত)
  // ==========================================
  const [incomeCategories, setIncomeCategories] = useState(() => {
    try {
      const saved = localStorage.getItem('magra_finance_income_categories');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch { }
    return INSTITUTIONAL_INCOME_HEADS;
  });

  const [expenseCategories, setExpenseCategories] = useState(() => {
    try {
      const saved = localStorage.getItem('magra_finance_expense_categories');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch { }
    return INSTITUTIONAL_EXPENSE_HEADS;
  });

  useEffect(() => {
    try { localStorage.setItem('magra_finance_income_categories', JSON.stringify(incomeCategories)); } catch { }
  }, [incomeCategories]);

  useEffect(() => {
    try { localStorage.setItem('magra_finance_expense_categories', JSON.stringify(expenseCategories)); } catch { }
  }, [expenseCategories]);

  // Category Manager Modal State
  const [categoryModal, setCategoryModal] = useState({ isOpen: false, type: 'income' });
  const [newCategoryInput, setNewCategoryInput] = useState('');
  const [editingCategoryItem, setEditingCategoryItem] = useState(null); // { oldName: '', newName: '', type: 'income' | 'expense' }

  // Income / Expense Records Edit State
  const [editingIncome, setEditingIncome] = useState(null);
  const [editingExpense, setEditingExpense] = useState(null);

  // ==========================================
  // ANNUAL BUDGET (বিদ্যালয়ের বার্ষিক বাজেট) STATE
  // ==========================================
  const [selectedBudgetYear, setSelectedBudgetYear] = useState('2026');
  const [budgetMap, setBudgetMap] = useState(() => {
    try {
      const saved = localStorage.getItem('magra_finance_annual_budget');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') {
          const cleaned = {};
          Object.keys(parsed).forEach(yr => {
            const yrData = parsed[yr] || {};
            const cleanInc = (yrData.incomeHeads || []).filter(h => h && !String(h.id).startsWith('b-inc-'));
            const cleanExp = (yrData.expenseHeads || []).filter(h => h && !String(h.id).startsWith('b-exp-'));
            cleaned[yr] = { incomeHeads: cleanInc, expenseHeads: cleanExp };
          });
          try { localStorage.setItem('magra_finance_annual_budget', JSON.stringify(cleaned)); } catch { }
          return cleaned;
        }
      }
    } catch { }
    try { localStorage.setItem('magra_finance_annual_budget', JSON.stringify(DEFAULT_ANNUAL_BUDGET)); } catch { }
    return DEFAULT_ANNUAL_BUDGET;
  });

  useEffect(() => {
    try { localStorage.setItem('magra_finance_annual_budget', JSON.stringify(budgetMap)); } catch { }
  }, [budgetMap]);

  const [budgetSuccessMsg, setBudgetSuccessMsg] = useState('');
  const [editingBudgetHead, setEditingBudgetHead] = useState(null); // { isOpen: true, type: 'income' | 'expense', head: item }
  const [newBudgetModalType, setNewBudgetModalType] = useState(null); // 'income' | 'expense' | null
  const [newBudgetHeadForm, setNewBudgetHeadForm] = useState({ category: '', amount: '', note: '' });

  // Active Year Budget
  const activeYearBudget = useMemo(() => {
    if (!budgetMap[selectedBudgetYear]) {
      return {
        incomeHeads: [],
        expenseHeads: []
      };
    }
    return budgetMap[selectedBudgetYear] || { incomeHeads: [], expenseHeads: [] };
  }, [budgetMap, selectedBudgetYear]);

  const totalBudgetIncome = useMemo(() => {
    return (activeYearBudget.incomeHeads || []).reduce((acc, h) => acc + (Number(h.budgeted_amount) || 0), 0);
  }, [activeYearBudget]);

  const totalBudgetExpense = useMemo(() => {
    return (activeYearBudget.expenseHeads || []).reduce((acc, h) => acc + (Number(h.budgeted_amount) || 0), 0);
  }, [activeYearBudget]);

  const budgetSurplusDeficit = totalBudgetIncome - totalBudgetExpense;

  // Institutional Income Display Memo: guaranteed union of user incomes, authentic vouchers and deposit batches
  const displayIncomes = useMemo(() => {
    let list = Array.isArray(incomes) ? [...incomes] : [];
    // Strictly filter out obsolete duplicate or user-deleted income vouchers and deposit references
    list = list.filter(inc =>
      inc &&
      inc.id !== 'INC-DEP-DEP-1732104500000' &&
      inc.id !== 'INC-DEP-DEP-1795846752608' &&
      inc.deposit_id !== 'DEP-1732104500000' &&
      inc.deposit_id !== 'DEP-1795846752608' &&
      !isStoreRecordDeleted('magra_finance_incomes', inc, 0)
    );
    // 1. Ensure authentic vouchers are included unless deleted by user
    (AUTHENTIC_INCOMES || []).forEach(ai => {
      if (isStoreRecordDeleted('magra_finance_incomes', ai, 0) || isStoreRecordDeleted('magra_finance_deposits', { id: ai.deposit_id }, 0)) return;
      if (!list.some(inc => inc.id === ai.id || (inc.deposit_id && inc.deposit_id === ai.deposit_id))) {
        list.push(ai);
      }
    });
    // 2. Ensure every active deposit in feeDeposits has a corresponding voucher
    (feeDeposits || []).filter(dep => dep && dep.id !== 'DEP-1732104500000' && dep.id !== 'DEP-1795846752608' && !isStoreRecordDeleted('magra_finance_deposits', dep, 0)).forEach(dep => {
      const candidate = { id: `INC-DEP-${dep.id}`, deposit_id: dep.id, voucher_no: `আয়-ভাউচার-${dep.deposit_no}` };
      if (isStoreRecordDeleted('magra_finance_incomes', candidate, 0)) return;
      if (!list.some(inc => inc.deposit_id === dep.id)) {
        list.push({
          id: `INC-DEP-${dep.id}`,
          deposit_id: dep.id,
          voucher_no: `আয়-ভাউচার-${dep.deposit_no}`,
          date: dep.deposit_date,
          category: 'শিক্ষার্থী ফি আদায় (অফিস সহকারীর নিকট জমাকৃত চালান)',
          title: `শিক্ষার্থী ফি জমা (চালান নং: ${dep.deposit_no})`,
          payer_name: `${dep.deposited_by} ➔ ${dep.received_by}`,
          amount: Number(dep.total_amount) || 0,
          method: dep.payment_method || 'নগদ ক্যাশ (Cash)',
          note: `চালান নং: ${dep.deposit_no} | অন্তর্ভুক্ত শিক্ষার্থী: ${toBnDigits(dep.student_count || (dep.receipt_ids || []).length)} জন | ${dep.remarks || ''}`,
          is_auto_deposit: true
        });
      }
    });
    return list;
  }, [incomes, feeDeposits]);

  const [incomeClassFilter, setIncomeClassFilter] = useState('all');
  const [cashBookClassFilter, setCashBookClassFilter] = useState('all');

  const detectClassCodeFromText = (textToCheck) => {
    if (!textToCheck) return '';
    if (/(\/৬ষ্ঠ\/|\/৬\/|৬ষ্ঠ\s*শ্রেণি|class\s*6\b)/i.test(textToCheck)) return '6';
    if (/(\/৭ম\/|\/৭\/|৭ম\s*শ্রেণি|class\s*7\b)/i.test(textToCheck)) return '7';
    if (/(\/৮ম\/|\/৮\/|৮ম\s*শ্রেণি|class\s*8\b)/i.test(textToCheck)) return '8';
    if (/(\/৯ম\/|\/৯\/|৯ম\s*শ্রেণি|class\s*9\b)/i.test(textToCheck)) return '9';
    if (/(\/১০ম\/|\/১০\/|১০ম\s*শ্রেণি|class\s*10\b)/i.test(textToCheck)) return '10';
    return '';
  };

  const resolveIncomeClassCode = (inc) => {
    if (!inc) return '';
    if (inc.class_name) {
      const norm = normalizeClassCode(inc.class_name);
      if (['6', '7', '8', '9', '10'].includes(norm)) return norm;
    }
    const depId = inc.deposit_id || (String(inc.id || '').startsWith('INC-DEP-') ? String(inc.id).replace(/^INC-DEP-/, '') : '');
    const dep = depId ? feeDeposits.find(d => d.id === depId) : null;
    if (dep) {
      if (dep.class_name) {
        const norm = normalizeClassCode(dep.class_name);
        if (['6', '7', '8', '9', '10'].includes(norm)) return norm;
      }
      const matchedRec = feeRecords.find(r => (dep.receipt_ids || []).includes(r.id) || (r.deposit_id && r.deposit_id === dep.id));
      if (matchedRec?.class_name) {
        const norm = normalizeClassCode(matchedRec.class_name);
        if (['6', '7', '8', '9', '10'].includes(norm)) return norm;
      }
    }
    return detectClassCodeFromText([inc.voucher_no, inc.title, inc.note, inc.payer_name, dep?.deposit_no, dep?.remarks].filter(Boolean).join(' '));
  };

  const filteredDisplayIncomes = useMemo(() => {
    const yearScoped = displayIncomes.filter(matchesFinanceSessionYear);
    if (!incomeClassFilter || incomeClassFilter === 'all') return yearScoped;
    const target = normalizeClassCode(incomeClassFilter);
    return yearScoped.filter(inc => resolveIncomeClassCode(inc) === target);
  }, [displayIncomes, incomeClassFilter, feeDeposits, feeRecords, selectedSessionYear]);

  const filteredIncomeTotal = useMemo(() => {
    return filteredDisplayIncomes.reduce((acc, r) => acc + (Number(r.amount) || 0), 0);
  }, [filteredDisplayIncomes]);

  const totalOtherIncome = useMemo(() => {
    return displayIncomes.filter(matchesFinanceSessionYear).reduce((acc, r) => acc + (Number(r.amount) || 0), 0);
  }, [displayIncomes, selectedSessionYear]);

  // Pure non-fee institutional incomes (excluding auto-deposited student fee challans to prevent double-counting)
  const pureOtherIncomes = useMemo(() => {
    return displayIncomes.filter(inc => inc && !inc.is_auto_deposit && !inc.deposit_id && !String(inc.id || '').startsWith('INC-DEP-') && matchesFinanceSessionYear(inc));
  }, [displayIncomes, selectedSessionYear]);

  const totalPureOtherIncome = useMemo(() => {
    return pureOtherIncomes.reduce((acc, r) => acc + (Number(r.amount) || 0), 0);
  }, [pureOtherIncomes]);

  const allCashBookEntries = useMemo(() => {
    return [
      ...feeRecords.filter(matchesFinanceSessionYear).map(f => {
        const clsCode = normalizeClassCode(f.class_name);
        return {
          ...f,
          txType: 'fee',
          class_code: clsCode,
          title: `ফি আদায়: ${f.student_name} (${getClassBnOrdinal(clsCode || f.class_name)} শ্রেণি, রোল: ${toBnDigits(f.roll_no)})`,
          inAmt: Number(f.paid_amount) || 0,
          outAmt: 0
        };
      }),
      ...pureOtherIncomes.map(i => ({
        ...i,
        txType: 'income',
        class_code: resolveIncomeClassCode(i),
        inAmt: Number(i.amount) || 0,
        outAmt: 0
      })),
      ...expenses.filter(matchesFinanceSessionYear).map(e => ({
        ...e,
        txType: 'expense',
        class_code: e.class_name ? normalizeClassCode(e.class_name) : detectClassCodeFromText([e.title, e.category, e.note, e.voucher_no].filter(Boolean).join(' ')),
        inAmt: 0,
        outAmt: Number(e.amount) || 0
      }))
    ].sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0));
  }, [feeRecords, pureOtherIncomes, expenses, feeDeposits, selectedSessionYear]);

  const computeCashBookSubset = (targetClass = 'all') => {
    const selectedCls = (typeof targetClass === 'string' && targetClass) ? targetClass : 'all';
    const isFiltered = selectedCls !== 'all';
    const normCls = isFiltered ? normalizeClassCode(selectedCls) : 'all';
    const entries = isFiltered ? allCashBookEntries.filter(t => t.class_code === normCls) : allCashBookEntries;
    const feeTotal = entries.filter(t => t.txType === 'fee').reduce((sum, t) => sum + t.inAmt, 0);
    const otherIncomeTotal = entries.filter(t => t.txType === 'income').reduce((sum, t) => sum + t.inAmt, 0);
    const grossIncome = feeTotal + otherIncomeTotal;
    const expenseTotal = entries.filter(t => t.txType === 'expense').reduce((sum, t) => sum + t.outAmt, 0);
    const net = grossIncome - expenseTotal;
    return {
      isFiltered,
      normCls,
      classBnLabel: isFiltered ? `${getClassBnOrdinal(normCls)} শ্রেণি` : 'সকল শ্রেণি',
      entries,
      feeTotal,
      otherIncomeTotal,
      grossIncome,
      expenseTotal,
      net
    };
  };

  const activeCashBookData = useMemo(() => {
    return computeCashBookSubset(cashBookClassFilter);
  }, [allCashBookEntries, cashBookClassFilter]);

  // Realized Actuals for Selected Budget Year
  const yearActualFeeIncome = useMemo(() => {
    return feeRecords
      .filter(r => !r.date || String(r.date).startsWith(selectedBudgetYear))
      .reduce((acc, r) => acc + (Number(r.paid_amount) || 0), 0);
  }, [feeRecords, selectedBudgetYear]);

  const yearActualOtherIncome = useMemo(() => {
    return pureOtherIncomes
      .filter(r => !r.date || String(r.date).startsWith(selectedBudgetYear))
      .reduce((acc, r) => acc + (Number(r.amount) || 0), 0);
  }, [pureOtherIncomes, selectedBudgetYear]);

  const yearTotalActualIncome = yearActualFeeIncome + yearActualOtherIncome;

  const yearTotalActualExpense = useMemo(() => {
    return expenses
      .filter(r => !r.date || String(r.date).startsWith(selectedBudgetYear))
      .reduce((acc, r) => acc + (Number(r.amount) || 0), 0);
  }, [expenses, selectedBudgetYear]);

  // ==========================================
  // CATEGORY OPERATIONS & ACTIONS
  // ==========================================
  const handleOpenCategoryManager = (type) => {
    setCategoryModal({ isOpen: true, type });
    setNewCategoryInput('');
    setEditingCategoryItem(null);
  };

  const handleQuickAddCategory = (type) => {
    const entered = window.prompt(`নতুন ${type === 'income' ? 'আয়ের' : 'ব্যয়ের'} খাতের নাম লিখুন:`, '');
    if (!entered || !entered.trim()) return;
    const clean = entered.trim();
    if (type === 'income') {
      if (incomeCategories.includes(clean)) {
        alert('এই আয়ের খাতটি ইতিমধ্যে তালিকায় রয়েছে।');
        setNewIncome(prev => ({ ...prev, category: clean }));
        return;
      }
      setIncomeCategories(prev => [...prev, clean]);
      setNewIncome(prev => ({ ...prev, category: clean }));
      setIncomeMsg(`আয়ের খাত "${clean}" সফলভাবে যুক্ত হয়েছে।`);
      setTimeout(() => setIncomeMsg(''), 3000);
    } else {
      if (expenseCategories.includes(clean)) {
        alert('এই ব্যয়ের খাতটি ইতিমধ্যে তালিকায় রয়েছে।');
        setNewExpense(prev => ({ ...prev, category: clean }));
        return;
      }
      setExpenseCategories(prev => [...prev, clean]);
      setNewExpense(prev => ({ ...prev, category: clean }));
      setExpenseMsg(`ব্যয়ের খাত "${clean}" সফলভাবে যুক্ত হয়েছে।`);
      setTimeout(() => setExpenseMsg(''), 3000);
    }
  };

  const handleAddCategoryFromModal = (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (!newCategoryInput.trim()) return;
    const clean = newCategoryInput.trim();
    const type = categoryModal.type;
    if (type === 'income') {
      if (incomeCategories.includes(clean)) {
        alert('এই আয়ের খাতটি ইতিমধ্যে তালিকায় রয়েছে।');
        return;
      }
      setIncomeCategories(prev => [...prev, clean]);
      setNewIncome(prev => ({ ...prev, category: clean }));
    } else {
      if (expenseCategories.includes(clean)) {
        alert('এই ব্যয়ের খাতটি ইতিমধ্যে তালিকায় রয়েছে।');
        return;
      }
      setExpenseCategories(prev => [...prev, clean]);
      setNewExpense(prev => ({ ...prev, category: clean }));
    }
    setNewCategoryInput('');
  };

  const handleSaveRenameCategory = () => {
    if (!editingCategoryItem || !editingCategoryItem.newName.trim()) return;
    const { oldName, newName, type } = editingCategoryItem;
    const clean = newName.trim();
    if (clean === oldName) {
      setEditingCategoryItem(null);
      return;
    }
    if (type === 'income') {
      if (incomeCategories.includes(clean)) {
        alert('এই নামের অন্য একটি আয়ের খাত ইতিমধ্যেই রয়েছে।');
        return;
      }
      setIncomeCategories(prev => prev.map(c => c === oldName ? clean : c));
      setIncomes(prev => prev.map(r => r.category === oldName ? { ...r, category: clean } : r));
      if (newIncome.category === oldName) setNewIncome(prev => ({ ...prev, category: clean }));
      setBudgetMap(prev => {
        const next = { ...prev };
        Object.keys(next).forEach(yr => {
          if (next[yr]?.incomeHeads) {
            next[yr].incomeHeads = next[yr].incomeHeads.map(h => h.category === oldName ? { ...h, category: clean } : h);
          }
        });
        return next;
      });
    } else {
      if (expenseCategories.includes(clean)) {
        alert('এই নামের অন্য একটি ব্যয়ের খাত ইতিমধ্যেই রয়েছে।');
        return;
      }
      setExpenseCategories(prev => prev.map(c => c === oldName ? clean : c));
      setExpenses(prev => prev.map(r => r.category === oldName ? { ...r, category: clean } : r));
      if (newExpense.category === oldName) setNewExpense(prev => ({ ...prev, category: clean }));
      setBudgetMap(prev => {
        const next = { ...prev };
        Object.keys(next).forEach(yr => {
          if (next[yr]?.expenseHeads) {
            next[yr].expenseHeads = next[yr].expenseHeads.map(h => h.category === oldName ? { ...h, category: clean } : h);
          }
        });
        return next;
      });
    }
    setEditingCategoryItem(null);
  };

  const handleDeleteCategory = (type, name) => {
    if (!window.confirm(`আপনি কি নিশ্চিত যে "${name}" খাতটি তালিকা থেকে মুছে ফেলতে চান?`)) return;
    if (type === 'income') {
      if (incomeCategories.length <= 1) {
        alert('কমপক্ষে একটি আয়ের খাত থাকা আবশ্যক।');
        return;
      }
      const updated = incomeCategories.filter(c => c !== name);
      setIncomeCategories(updated);
      if (newIncome.category === name) setNewIncome(prev => ({ ...prev, category: updated[0] }));
    } else {
      if (expenseCategories.length <= 1) {
        alert('কমপক্ষে একটি ব্যয়ের খাত থাকা আবশ্যক।');
        return;
      }
      const updated = expenseCategories.filter(c => c !== name);
      setExpenseCategories(updated);
      if (newExpense.category === name) setNewExpense(prev => ({ ...prev, category: updated[0] }));
    }
  };

  // ==========================================
  // INCOME & EXPENSE EDIT & DELETE ACTIONS
  // ==========================================
  const handleDeleteIncome = (id, voucher) => {
    const inc = displayIncomes.find(x => x.id === id);
    const derivedDepId = inc?.deposit_id || (String(id || '').startsWith('INC-DEP-') ? String(id).replace(/^INC-DEP-/, '') : '');
    const linkedDep = derivedDepId
      ? feeDeposits.find(d => d.id === derivedDepId)
      : (inc?.voucher_no ? feeDeposits.find(d => d.deposit_no && inc.voucher_no.includes(d.deposit_no)) : null);

    if (inc && (inc.is_auto_deposit || inc.deposit_id || linkedDep)) {
      if (window.confirm(`মনোযোগ দিন: এই আয় ভাউচারটি ফি জমার চালান (${inc.title}) থেকে স্বয়ংক্রিয়ভাবে তৈরি হয়েছে।\n\nএটি মুছে ফেললে "ফি জমার হিসাব ও ইতিহাস" থেকে সংশ্লিষ্ট চালানটিও মুছে যাবে এবং শিক্ষার্থীদের কালেকশন আবার অজমাকৃত তালিকায় ফেরত যাবে।\n\nআপনি কি নিশ্চিত যে এটি মুছে ফেলতে চান?`)) {
        const nowIso = new Date().toISOString();
        const delDepId = linkedDep?.id || derivedDepId;
        recordStoreDeletions('magra_finance_incomes', [inc, id, delDepId, inc.voucher_no, linkedDep?.deposit_no].filter(Boolean));
        if (delDepId || linkedDep) {
          recordStoreDeletions('magra_finance_deposits', [linkedDep || delDepId, delDepId, linkedDep?.deposit_no].filter(Boolean));
        }

        const nextIncomes = incomes.filter(x => x.id !== id && (!delDepId || x.deposit_id !== delDepId));
        const nextDeposits = delDepId ? feeDeposits.filter(d => d.id !== delDepId) : feeDeposits;
        const nextFees = delDepId ? feeRecords.map(r => {
          if (r.deposit_id === delDepId || (linkedDep?.receipt_ids && linkedDep.receipt_ids.includes(r.id))) {
            return { ...r, deposit_id: null, deposited_at: null, updated_at: nowIso };
          }
          return r;
        }) : feeRecords;

        try { localStorage.setItem('magra_finance_incomes', JSON.stringify(nextIncomes)); } catch { }
        try { localStorage.setItem('magra_finance_deposits', JSON.stringify(nextDeposits)); } catch { }
        try { localStorage.setItem('magra_finance_fees', JSON.stringify(nextFees)); } catch { }
        pushKeyToCloud('magra_finance_incomes', nextIncomes);
        pushKeyToCloud('magra_finance_deposits', nextDeposits);
        pushKeyToCloud('magra_finance_fees', nextFees);

        setIncomes(nextIncomes);
        if (delDepId) {
          setFeeDeposits(nextDeposits);
          setFeeRecords(nextFees);
        }
        setIncomeMsg('ফি জমার চালান ভাউচারটি স্থায়ীভাবে মোছা হয়েছে এবং শিক্ষার্থীদের কালেকশন অজমাকৃত তালিকায় ফেরত দেওয়া হয়েছে।');
        setTimeout(() => setIncomeMsg(''), 3500);
      }
      return;
    }

    if (!window.confirm(`আপনি কি নিশ্চিত যে ভাউচার নং "${voucher || 'চিহ্নিত'}" আয়ের রেকর্ডটি মুছে ফেলতে চান?`)) return;
    recordStoreDeletions('magra_finance_incomes', [inc || id, id, voucher].filter(Boolean));
    const nextIncomes = incomes.filter(x => x.id !== id);
    try { localStorage.setItem('magra_finance_incomes', JSON.stringify(nextIncomes)); } catch { }
    pushKeyToCloud('magra_finance_incomes', nextIncomes);
    setIncomes(nextIncomes);
    setIncomeMsg('আয়ের রেকর্ড স্থায়ীভাবে মুছে ফেলা হয়েছে।');
    setTimeout(() => setIncomeMsg(''), 3500);
  };

  const handleSaveEditIncome = (e) => {
    e.preventDefault();
    if (!editingIncome || !editingIncome.title || !editingIncome.amount) {
      alert('আয়ের বিবরণ ও টাকার পরিমাণ প্রদান করুন।');
      return;
    }
    setIncomes(prev => prev.map(x => x.id === editingIncome.id ? {
      ...editingIncome,
      amount: Number(editingIncome.amount) || 0
    } : x));

    // If it is a deposit income, also sync to feeDeposits
    if (editingIncome.deposit_id) {
      setFeeDeposits(prev => prev.map(d => d.id === editingIncome.deposit_id ? {
        ...d,
        deposit_date: editingIncome.date || d.deposit_date,
        remarks: editingIncome.note || d.remarks
      } : d));
    }

    setEditingIncome(null);
    setIncomeMsg('আয়ের রেকর্ড সফলভাবে হালনাগাদ (Edit) করা হয়েছে।');
    setTimeout(() => setIncomeMsg(''), 3500);
  };

  const handleDeleteExpense = (id, voucher) => {
    if (!window.confirm(`আপনি কি নিশ্চিত যে ভাউচার নং "${voucher || 'চিহ্নিত'}" ব্যয়ের রেকর্ডটি মুছে ফেলতে চান?`)) return;
    setExpenses(prev => prev.filter(x => x.id !== id));
    setExpenseMsg('ব্যয়ের রেকর্ড সফলভাবে মুছে ফেলা হয়েছে।');
    setTimeout(() => setExpenseMsg(''), 3500);
  };

  const handleSaveEditExpense = (e) => {
    e.preventDefault();
    if (!editingExpense || !editingExpense.title || !editingExpense.amount) {
      alert('ব্যয়ের বিবরণ ও টাকার পরিমাণ প্রদান করুন।');
      return;
    }
    setExpenses(prev => prev.map(x => x.id === editingExpense.id ? {
      ...editingExpense,
      amount: Number(editingExpense.amount) || 0
    } : x));
    setEditingExpense(null);
    setExpenseMsg('ব্যয়ের রেকর্ড সফলভাবে হালনাগাদ (Edit) করা হয়েছে।');
    setTimeout(() => setExpenseMsg(''), 3500);
  };

  // ==========================================
  // ANNUAL BUDGET ACTIONS
  // ==========================================
  const handleAddBudgetHead = (type, { category, amount, note }) => {
    if (!category || !category.trim()) {
      alert('খাতের নাম নির্বাচন বা লিখুন।');
      return;
    }
    const cleanCat = category.trim();
    const newHead = {
      id: `b-${type === 'income' ? 'inc' : 'exp'}-${Date.now()}`,
      category: cleanCat,
      budgeted_amount: Number(amount) || 0,
      note: note || ''
    };
    setBudgetMap(prev => {
      const yrData = prev[selectedBudgetYear] || { incomeHeads: [], expenseHeads: [] };
      const key = type === 'income' ? 'incomeHeads' : 'expenseHeads';
      return {
        ...prev,
        [selectedBudgetYear]: {
          ...yrData,
          [key]: [...(yrData[key] || []), newHead]
        }
      };
    });
    // If not in category list, add it
    if (type === 'income' && !incomeCategories.includes(cleanCat)) {
      setIncomeCategories(prev => [...prev, cleanCat]);
    } else if (type === 'expense' && !expenseCategories.includes(cleanCat)) {
      setExpenseCategories(prev => [...prev, cleanCat]);
    }
    setBudgetSuccessMsg(`নতুন ${type === 'income' ? 'আয়ের' : 'ব্যয়ের'} বাজেট খাত "${cleanCat}" সফলভাবে যুক্ত হয়েছে।`);
    setTimeout(() => setBudgetSuccessMsg(''), 3500);
    setNewBudgetModalType(null);
    setNewBudgetHeadForm({ category: '', amount: '', note: '' });
  };

  const handleSaveEditBudgetHead = (e) => {
    e.preventDefault();
    if (!editingBudgetHead || !editingBudgetHead.head) return;
    const { type, head } = editingBudgetHead;
    if (!head.category || !head.category.trim()) {
      alert('খাতের নাম আবশ্যক।');
      return;
    }
    const cleanCat = head.category.trim();
    setBudgetMap(prev => {
      const yrData = prev[selectedBudgetYear] || { incomeHeads: [], expenseHeads: [] };
      const key = type === 'income' ? 'incomeHeads' : 'expenseHeads';
      return {
        ...prev,
        [selectedBudgetYear]: {
          ...yrData,
          [key]: (yrData[key] || []).map(h => h.id === head.id ? {
            ...head,
            category: cleanCat,
            budgeted_amount: Number(head.budgeted_amount) || 0
          } : h)
        }
      };
    });
    setEditingBudgetHead(null);
    setBudgetSuccessMsg('বাজেট খাত সফলভাবে হালনাগাদ করা হয়েছে।');
    setTimeout(() => setBudgetSuccessMsg(''), 3500);
  };

  const handleDeleteBudgetHead = (type, id, catName) => {
    if (!window.confirm(`আপনি কি নিশ্চিত যে "${catName}" বাজেট খাতটি মুছে ফেলতে চান?`)) return;
    setBudgetMap(prev => {
      const yrData = prev[selectedBudgetYear] || { incomeHeads: [], expenseHeads: [] };
      const key = type === 'income' ? 'incomeHeads' : 'expenseHeads';
      return {
        ...prev,
        [selectedBudgetYear]: {
          ...yrData,
          [key]: (yrData[key] || []).filter(h => h.id !== id)
        }
      };
    });
    setBudgetSuccessMsg('বাজেট খাত সফলভাবে মুছে ফেলা হয়েছে।');
    setTimeout(() => setBudgetSuccessMsg(''), 3500);
  }; const handleResetBudgetToDefault = () => {
    if (!window.confirm(`আপনি কি নিশ্চিত যে ${toBnDigits(selectedBudgetYear)} শিক্ষাবর্ষের বাজেট খালি করতে চান?`)) return;
    setBudgetMap(prev => ({
      ...prev,
      [selectedBudgetYear]: { incomeHeads: [], expenseHeads: [] }
    }));
    setBudgetSuccessMsg(`${toBnDigits(selectedBudgetYear)} সালের বাজেট তালিকা সফলভাবে খালি করা হয়েছে।`);
    setTimeout(() => setBudgetSuccessMsg(''), 3500);
  };

  // =========================================================
  // PRINT & PDF GENERATION FUNCTIONS
  // 1. Institutional Income Register & Statement
  // 2. Institutional Expense Register & Statement
  // 3. Comprehensive Annual Budget Statement & Financial Plan
  // 4. Approved Category List Schedule
  // =========================================================
  const handlePrintIncomeStatement = (targetClass = incomeClassFilter) => {
    const selectedCls = (typeof targetClass === 'string' && targetClass) ? targetClass : 'all';
    const isClassFiltered = selectedCls !== 'all';
    const normTargetClass = isClassFiltered ? normalizeClassCode(selectedCls) : 'all';
    const classBnLabel = isClassFiltered ? `${getClassBnOrdinal(normTargetClass)} শ্রেণি` : 'সকল শ্রেণি';

    const reportIncomes = isClassFiltered
      ? displayIncomes.filter(inc => resolveIncomeClassCode(inc) === normTargetClass)
      : displayIncomes;
    const reportTotalAmount = reportIncomes.reduce((acc, r) => acc + (Number(r.amount) || 0), 0);

    const w = window.open('', '_blank', 'width=1150,height=900');
    if (!w) {
      alert('পপআপ ব্লক রয়েছে। অনুগ্রহ করে ব্রাউজারের পপআপ অনুমতি দিন।');
      return;
    }
    const school = MOCK_SCHOOL;
    const today = new Date().toISOString().slice(0, 10);

    const getDepositHeadBreakdown = (dep) => {
      let b = { 'বেতন খাত': 0, 'পরীক্ষার ফি খাত': 0, 'জরিমানা খাত': 0, 'সেশন চার্জ খাত': 0, 'অন্যান্য খাত': 0 };
      if (!dep) return b;
      const recs = getDepositRecords(dep);
      if (recs.length > 0) {
        recs.forEach(r => {
          const alloc = allocateReceiptHeadDiscounts(r);
          Object.keys(alloc.categoryNetTotals).forEach(cat => {
            b[cat] = (b[cat] || 0) + (alloc.categoryNetTotals[cat] || 0);
          });
        });
      }
      const sumB = Object.values(b).reduce((s, v) => s + v, 0);
      if (sumB !== dep.total_amount && dep.head_breakdown) {
        b = { ...b, ...dep.head_breakdown };
      }
      return b;
    };

    const linkedDepositsList = reportIncomes
      .map(inc => inc.deposit_id ? feeDeposits.find(d => d.id === inc.deposit_id) : null)
      .filter(Boolean);

    const aggregatedHeadTotals = {
      'বেতন খাত': 0,
      'পরীক্ষার ফি খাত': 0,
      'জরিমানা খাত': 0,
      'সেশন চার্জ খাত': 0,
      'অন্যান্য খাত': 0
    };
    const manualOtherIncomes = [];

    reportIncomes.forEach(inc => {
      const dep = inc.deposit_id ? feeDeposits.find(d => d.id === inc.deposit_id) : null;
      if (dep) {
        const b = getDepositHeadBreakdown(dep);
        Object.keys(aggregatedHeadTotals).forEach(k => {
          aggregatedHeadTotals[k] += (Number(b[k]) || 0);
        });
      } else {
        manualOtherIncomes.push(inc);
      }
    });

    const catSummary = [];
    [
      { key: 'বেতন খাত', label: 'মাসিক বেতন বাবদ মোট আয়' },
      { key: 'পরীক্ষার ফি খাত', label: 'পরীক্ষার ফি বাবদ মোট আয়' },
      { key: 'জরিমানা খাত', label: 'জরিমানা বাবদ মোট আয়' },
      { key: 'সেশন চার্জ খাত', label: 'সেশন চার্জ বাবদ মোট আয়' },
      { key: 'অন্যান্য খাত', label: 'অন্যান্য ফি বাবদ মোট আয়' }
    ].forEach(({ key, label }) => {
      const total = aggregatedHeadTotals[key] || 0;
      if (total > 0) {
        catSummary.push({
          category: label,
          count: linkedDepositsList.length,
          total,
          pct: reportTotalAmount > 0 ? ((total / reportTotalAmount) * 100).toFixed(1) : '০'
        });
      }
    });

    if (manualOtherIncomes.length > 0) {
      const distinctOther = [...new Set(manualOtherIncomes.map(i => i.category))];
      distinctOther.forEach(cat => {
        const items = manualOtherIncomes.filter(i => i.category === cat);
        const total = items.reduce((sum, i) => sum + (Number(i.amount) || 0), 0);
        catSummary.push({
          category: cat,
          count: items.length,
          total,
          pct: reportTotalAmount > 0 ? ((total / reportTotalAmount) * 100).toFixed(1) : '০'
        });
      });
    }

    const methodMap = {
      cash: 'নগদ ক্যাশ',
      bank: 'ব্যাংক হিসাব',
      bkash: 'বিকাশ',
      check: 'ব্যাংক চেক'
    };

    const formatIncomeMethod = (m) => {
      if (!m) return 'নগদ ক্যাশ';
      if (methodMap[m]) return methodMap[m];
      if (String(m).includes('নগদ')) return 'নগদ ক্যাশ';
      return m;
    };

    // Derive representative Office Assistant & Class Teacher for signature block
    const officeSigName = liveOfficePerson?.name || 'অফিস সহকারী';
    const linkedDeposits = reportIncomes
      .map(inc => inc.deposit_id ? feeDeposits.find(d => d.id === inc.deposit_id) : null)
      .filter(Boolean);
    const uniqueDepositors = Array.from(new Set(
      linkedDeposits.map(d => String(d.deposited_by || '').replace(/\s*\([^)]*\)/g, '').trim()).filter(Boolean)
    ));
    const configuredClassTeacher = isClassFiltered ? getClassTeacher(normTargetClass, 'সাধারণ', classTeachers) : null;
    const classTeacherSigName = isClassFiltered
      ? (configuredClassTeacher?.teacher_name || configuredClassTeacher?.name_bn || (uniqueDepositors.length === 1 ? uniqueDepositors[0] : 'শ্রেণি শিক্ষক'))
      : (uniqueDepositors.length === 1 ? uniqueDepositors[0] : 'শ্রেণি শিক্ষক');
    const classTeacherSigSub = isClassFiltered
      ? `শ্রেণি শিক্ষক (${classBnLabel})`
      : (uniqueDepositors.length === 1 ? 'শ্রেণি শিক্ষক' : 'আদায়কারী শ্রেণি শিক্ষক');

    const getIncomeDescriptionHtml = (inc) => {
      const dep = inc.deposit_id ? feeDeposits.find(d => d.id === inc.deposit_id) : null;
      if (dep) {
        const b = getDepositHeadBreakdown(dep);
        const lines = [];
        if ((b['বেতন খাত'] || 0) > 0) lines.push(`<div>• মাসিক বেতন বাবদ আয়: <b>${formatMoney(b['বেতন খাত'])}</b></div>`);
        if ((b['পরীক্ষার ফি খাত'] || 0) > 0) lines.push(`<div>• পরীক্ষার ফি বাবদ আয়: <b>${formatMoney(b['পরীক্ষার ফি খাত'])}</b></div>`);
        if ((b['জরিমানা খাত'] || 0) > 0) lines.push(`<div>• জরিমানা বাবদ আয়: <b>${formatMoney(b['জরিমানা খাত'])}</b></div>`);
        if ((b['সেশন চার্জ খাত'] || 0) > 0) lines.push(`<div>• সেশন চার্জ বাবদ আয়: <b>${formatMoney(b['সেশন চার্জ খাত'])}</b></div>`);
        if ((b['অন্যান্য খাত'] || 0) > 0) lines.push(`<div>• অন্যান্য বাবদ আয়: <b>${formatMoney(b['অন্যান্য খাত'])}</b></div>`);
        if (lines.length > 0) {
          return `<div style="line-height: 1.45;">${lines.join('')}</div>`;
        }
      }
      return `<div><b>${inc.title || inc.category || 'প্রাতিষ্ঠানিক আয়'}</b></div>`;
    };

    const getIncomeChallanNo = (inc) => {
      const dep = inc.deposit_id ? feeDeposits.find(d => d.id === inc.deposit_id) : null;
      if (dep?.deposit_no) return dep.deposit_no;
      return String(inc.voucher_no || '—').replace(/^আয়-ভাউচার-/, '');
    };

    const getIncomeRemarks = (inc) => {
      const dep = inc.deposit_id ? feeDeposits.find(d => d.id === inc.deposit_id) : null;
      if (dep?.remarks) return dep.remarks;
      const rawNote = String(inc.note || '').trim();
      if (!rawNote) return '—';
      const cleaned = rawNote.replace(/^চালান নং:[^|]*\|\s*অন্তর্ভুক্ত শিক্ষার্থী:[^|]*\|\s*/i, '').trim();
      return cleaned || rawNote;
    };

    w.document.write(`
      <!DOCTYPE html>
      <html lang="bn">
      <head>
        <meta charset="utf-8">
        <title>প্রাতিষ্ঠানিক আয় বিবরণী ও রেজিস্টার - ${school.nameBn}</title>
        <style>
          @page { size: A4 portrait; margin: 10mm 9mm 12mm 9mm; }
          * { box-sizing: border-box; }
          body {
            font-family: 'SolaimanLipi', 'Nikosh', 'Kalpurush', Arial, sans-serif;
            margin: 0; padding: 14px; font-size: 10.5px; color: #0f172a; background: #fff;
            -webkit-print-color-adjust: exact; print-color-adjust: exact;
          }
          .no-print {
            position: sticky; top: 0; z-index: 9999;
            background: #f8fafc; border: 1.5px solid #0284c7; border-radius: 8px;
            padding: 12px 18px; margin-bottom: 16px; box-shadow: 0 4px 12px rgba(0,0,0,0.08);
            display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px;
          }
          .toolbar-info { font-size: 13px; color: #0369a1; font-weight: 700; }
          .toolbar-hint { font-size: 11px; color: #64748b; display: block; font-weight: normal; margin-top: 2px; }
          .btn-group { display: flex; gap: 8px; }
          .btn {
            padding: 7px 16px; border-radius: 6px; font-size: 12.5px; font-weight: 700; cursor: pointer; border: none;
            display: inline-flex; align-items: center; gap: 5px;
          }
          .btn-print { background: #0284c7; color: #fff; }
          .btn-print:hover { background: #0369a1; }
          .btn-pdf { background: #059669; color: #fff; }
          .btn-pdf:hover { background: #047857; }
          .btn-close { background: #e2e8f0; color: #334155; }
          .btn-close:hover { background: #cbd5e1; }

          @media print {
            .no-print { display: none !important; }
            body { padding: 0; }
          }

          .header { text-align: center; border-bottom: 2.5px solid #0284c7; padding-bottom: 7px; margin-bottom: 10px; }
          .school-name { font-size: 21px; font-weight: 900; color: #0284c7; margin: 0; line-height: 1.2; }
          .school-meta { font-size: 10.5px; color: #334155; margin: 2px 0 0; }
          .title-box {
            background: #f0f9ff; border: 1.5px solid #7dd3fc; border-radius: 6px;
            padding: 6px 14px; margin: 8px auto 6px; display: inline-block;
          }
          .title-box h2 { margin: 0; font-size: 14px; color: #0369a1; font-weight: 800; letter-spacing: 0.3px; }
          .meta-bar {
            display: flex; justify-content: space-between; font-size: 10.5px; color: #475569;
            margin-bottom: 10px; padding: 4px 8px; background: #f8fafc; border-radius: 5px;
          }

          .kpi-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin-bottom: 12px; }
          .kpi-card { border: 1px solid #bae6fd; border-left: 4px solid #0284c7; border-radius: 6px; padding: 6px 9px; background: #f0f9ff; }
          .kpi-label { font-size: 10px; color: #0369a1; display: block; font-weight: 600; }
          .kpi-val { font-size: 14px; font-weight: 800; color: #0c4a6e; margin-top: 2px; display: block; }

          .section-title { font-size: 12px; font-weight: 800; color: #0284c7; margin: 12px 0 5px; border-bottom: 1px solid #cbd5e1; padding-bottom: 3px; }
          table { width: 100%; border-collapse: collapse; margin-bottom: 12px; font-size: 10px; table-layout: fixed; }
          th, td { border: 1px solid #64748b; padding: 5px 5px; vertical-align: middle; word-wrap: break-word; overflow: hidden; }
          th { background: #e0f2fe; color: #0369a1; font-weight: 700; text-align: left; }
          .text-center { text-align: center; }
          .text-right { text-align: right; }
          .amt { font-weight: 800; color: #0369a1; text-align: right; white-space: nowrap; }
          .voucher { font-family: 'SolaimanLipi', Arial, sans-serif; font-weight: 700; color: #0284c7; font-size: 9px; white-space: nowrap; }
          tr:nth-child(even) td { background: #f8fafc; }

          .tot-row td { background: #e0f2fe !important; font-weight: 800; font-size: 10.5px; color: #0c4a6e; }
          .words-row td { background: #f0f9ff !important; font-size: 10.5px; padding: 6px 8px; }

          .signatures { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; margin-top: 46px; padding: 0 4px; page-break-inside: avoid; }
          .sig-box { text-align: center; }
          .sig-line { border-top: 1px dashed #334155; margin-bottom: 5px; }
          .sig-title { font-size: 10.5px; font-weight: 700; color: #0f172a; }
          .sig-sub { font-size: 9.5px; color: #64748b; }
        </style>
      </head>
      <body>
        <div class="no-print">
          <div>
            <div class="toolbar-info">📥 প্রাতিষ্ঠানিক আয় বিবরণী ও রেজিস্টার — প্রিন্ট ও PDF প্রিভিউ</div>
            <div class="toolbar-hint">📌 PDF ফাইল সংরক্ষণ করতে "Save as PDF" নির্বাচন করুন অথবা প্রিন্ট দিন।</div>
          </div>
          <div class="btn-group">
            <button onclick="window.print()" class="btn btn-print">🖨️ প্রিন্ট করুন</button>
            <button onclick="window.print()" class="btn btn-pdf">📥 PDF হিসেবে সংরক্ষণ</button>
            <button onclick="window.close()" class="btn btn-close">✕ বন্ধ করুন</button>
          </div>
        </div>

        <div class="header">
          <img src="${schoolLogo}" style="height: 55px; width: auto; margin-bottom: 4px;" alt="Logo" onerror="this.style.display='none'" />
          <h1 class="school-name">${school.nameBn}</h1>
          <div class="school-meta">${school.nameEn} • EIIN: ${school.eiin} • স্থাপিত: ১৯৪৬ খ্রি.</div>
          <div class="school-meta">ডাকঘর: মগড়া, উপজেলা: কালিহাতি, জেলা: টাঙ্গাইল</div>
          <div class="title-box">
            <h2>${isClassFiltered ? `শ্রেণিভিত্তিক আয় বিবরণী ও রেজিস্টার (${classBnLabel})` : 'প্রাতিষ্ঠানিক আয় বিবরণী ও রেজিস্টার (Institutional Income Register)'}</h2>
          </div>
        </div>

        <div class="meta-bar">
          <span><b>প্রতিবেদন তৈরির তারিখ:</b> ${formatDateBn(today)} খ্রি.</span>
          <span><b>${isClassFiltered ? 'শ্রেণি ও খাত:' : 'আয় খাতসমূহ:'}</b> ${isClassFiltered ? `${classBnLabel} • শিক্ষার্থী ফি আদায় তহবিল` : 'সাধারণ ও উন্নয়ন তহবিল'}</span>
          <span><b>মোট ভাউচার সংখ্যা:</b> ${toBnDigits(reportIncomes.length)} টি</span>
        </div>

        <div class="kpi-grid">
          <div class="kpi-card">
            <span class="kpi-label">${isClassFiltered ? `মোট আয় (${classBnLabel})` : 'মোট প্রাতিষ্ঠানিক আয়'}</span>
            <span class="kpi-val">${formatMoney(reportTotalAmount)}</span>
          </div>
          <div class="kpi-card">
            <span class="kpi-label">মোট আয় ভাউচার</span>
            <span class="kpi-val">${toBnDigits(reportIncomes.length)} টি</span>
          </div>
          <div class="kpi-card">
            <span class="kpi-label">অনুমোদিত আয়ের খাত</span>
            <span class="kpi-val">${toBnDigits(incomeCategories.length)} টি</span>
          </div>
          <div class="kpi-card">
            <span class="kpi-label">ক্যাশ বুক স্ট্যাটাস</span>
            <span class="kpi-val" style="color:#059669;font-size:13px;margin-top:5px">নিয়মিত নিরীক্ষিত</span>
          </div>
        </div>

        <!-- Category Summary Table -->
        <div class="section-title">📊 খাতভিত্তিক মোট আয় সারসংক্ষেপ (Aggregated Head-wise Income Summary)</div>
        <table>
          <thead>
            <tr>
              <th style="width: 42px;" class="text-center">ক্র.</th>
              <th>খাতভিত্তিক আয়ের বিবরণ</th>
              <th style="width: 90px;" class="text-center">চালান সংখ্যা</th>
              <th style="width: 120px;" class="text-right">মোট আয় (টাকা)</th>
              <th style="width: 75px;" class="text-right">অনুপাত (%)</th>
            </tr>
          </thead>
          <tbody>
            ${catSummary.length > 0 ? catSummary.map((c, idx) => `
              <tr>
                <td class="text-center" style="color:#64748b">${toBnDigits(idx + 1)}</td>
                <td><b>${c.category}</b></td>
                <td class="text-center">${toBnDigits(c.count)} টি</td>
                <td class="amt">${formatMoney(c.total)}</td>
                <td class="text-right" style="font-weight:700;color:#0284c7">${toBnDigits(c.pct)}%</td>
              </tr>
            `).join('') : `
              <tr><td colspan="5" class="text-center" style="padding:10px;color:#64748b">কোনো আয়ের তথ্য পাওয়া যায়নি।</td></tr>
            `}
          </tbody>
          <tfoot>
            <tr class="tot-row">
              <td colspan="3" class="text-right">${isClassFiltered ? `${classBnLabel} সকল খাত মিলে সর্বমোট আয়:` : 'সকল খাত মিলে সর্বমোট প্রাতিষ্ঠানিক আয়:'}</td>
              <td class="amt">${formatMoney(reportTotalAmount)}</td>
              <td class="text-right">১০০%</td>
            </tr>
          </tfoot>
        </table>

        <!-- Detailed Ledger Table -->
        <div class="section-title">📋 ${isClassFiltered ? `${classBnLabel} বিস্তারিত আয় রেজিস্টার (Class-wise Voucher Ledger)` : 'বিস্তারিত প্রাতিষ্ঠানিক আয় রেজিস্টার (Itemized Voucher Ledger)'}</div>
        <table>
          <thead>
            <tr>
              <th style="width: 34px;" class="text-center">ক্রমিক নং</th>
              <th style="width: 60px;" class="text-center">তারিখ</th>
              <th style="width: 130px;">চালান নং</th>
              <th>আয়ের বিবরণ</th>
              <th style="width: 60px;" class="text-center">মাধ্যম</th>
              <th style="width: 64px;" class="text-right">পরিমাণ</th>
              <th style="width: 130px;">মন্তব্য</th>
            </tr>
          </thead>
          <tbody>
            ${reportIncomes.map((inc, idx) => `
              <tr>
                <td class="text-center" style="color:#64748b">${toBnDigits(idx + 1)}</td>
                <td class="text-center" style="white-space:nowrap;font-size:9.5px">${formatDateBn(inc.date)}</td>
                <td class="voucher">${getIncomeChallanNo(inc)}</td>
                <td>${getIncomeDescriptionHtml(inc)}</td>
                <td class="text-center">${formatIncomeMethod(inc.method)}</td>
                <td class="amt">${formatMoney(inc.amount)}</td>
                <td style="color:#334155;font-size:9px;line-height:1.3">${getIncomeRemarks(inc)}</td>
              </tr>
            `).join('')}
            ${!reportIncomes.length ? `
              <tr><td colspan="7" class="text-center" style="padding:15px;color:#64748b">কোনো আয়ের এন্ট্রি রেকর্ড নেই।</td></tr>
            ` : ''}
          </tbody>
          <tfoot>
            <tr class="tot-row">
              <td colspan="5" class="text-right">${isClassFiltered ? `${classBnLabel} সর্বমোট আয়:` : 'সর্বমোট প্রাতিষ্ঠানিক আয়:'}</td>
              <td class="amt">${formatMoney(reportTotalAmount)}</td>
              <td></td>
            </tr>
            <tr class="words-row">
              <td colspan="7">
                <b>কথায়:</b> ${numberToWordsBn(reportTotalAmount)} মাত্র।
              </td>
            </tr>
          </tfoot>
        </table>

        <div class="signatures">
          <div class="sig-box">
            <div class="sig-line"></div>
            <div class="sig-title">${school.headTeacher || 'মুহাম্মদ শফিকুল ইসলাম'}</div>
            <div class="sig-sub">প্রধান শিক্ষক</div>
          </div>
          <div class="sig-box">
            <div class="sig-line"></div>
            <div class="sig-title">${officeSigName}</div>
            <div class="sig-sub">অফিস সহকারী</div>
          </div>
          <div class="sig-box">
            <div class="sig-line"></div>
            <div class="sig-title">আহ্বায়ক</div>
            <div class="sig-sub">অর্থ ও নিরীক্ষা উপ-কমিটি</div>
          </div>
          <div class="sig-box">
            <div class="sig-line"></div>
            <div class="sig-title">${classTeacherSigName}</div>
            <div class="sig-sub">${classTeacherSigSub}</div>
          </div>
        </div>

        <script>
          window.onload = function() {
            setTimeout(function() { window.print(); }, 400);
          };
        </script>
      </body>
      </html>
    `);
    w.document.close();
  };

  const handlePrintExpenseStatement = () => {
    const w = window.open('', '_blank', 'width=1150,height=900');
    if (!w) {
      alert('পপআপ ব্লক রয়েছে। অনুগ্রহ করে ব্রাউজারের পপআপ অনুমতি দিন।');
      return;
    }
    const school = MOCK_SCHOOL;
    const today = new Date().toISOString().slice(0, 10);

    // Grouping by category
    const catSummary = expenseCategories.map(cat => {
      const items = expenses.filter(e => e.category === cat);
      const total = items.reduce((sum, e) => sum + (Number(e.amount) || 0), 0);
      return {
        category: cat,
        count: items.length,
        total,
        pct: totalExpense > 0 ? ((total / totalExpense) * 100).toFixed(1) : '০'
      };
    }).filter(c => c.count > 0 || c.total > 0);

    const otherExpenses = expenses.filter(e => !expenseCategories.includes(e.category));
    if (otherExpenses.length > 0) {
      const distinctOther = [...new Set(otherExpenses.map(e => e.category))];
      distinctOther.forEach(cat => {
        const items = otherExpenses.filter(e => e.category === cat);
        const total = items.reduce((sum, e) => sum + (Number(e.amount) || 0), 0);
        catSummary.push({
          category: cat,
          count: items.length,
          total,
          pct: totalExpense > 0 ? ((total / totalExpense) * 100).toFixed(1) : '০'
        });
      });
    }

    const methodMap = {
      cash: 'নগদ ক্যাশ',
      bank: 'ব্যাংক হিসাব',
      bkash: 'বিকাশ',
      check: 'ব্যাংক চেক'
    };

    w.document.write(`
      <!DOCTYPE html>
      <html lang="bn">
      <head>
        <meta charset="utf-8">
        <title>প্রাতিষ্ঠানিক ব্যয়ের বিবরণী ও ভাউচার রেজিস্টার - ${school.nameBn}</title>
        <style>
          @page { size: A4 portrait; margin: 12mm 10mm 15mm; }
          * { box-sizing: border-box; }
          body {
            font-family: 'SolaimanLipi', 'Nikosh', 'Kalpurush', Arial, sans-serif;
            margin: 0; padding: 20px; font-size: 11.5px; color: #0f172a; background: #fff;
            -webkit-print-color-adjust: exact; print-color-adjust: exact;
          }
          .no-print {
            position: sticky; top: 0; z-index: 9999;
            background: #fef2f2; border: 1.5px solid #dc2626; border-radius: 8px;
            padding: 12px 18px; margin-bottom: 20px; box-shadow: 0 4px 12px rgba(0,0,0,0.08);
            display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px;
          }
          .toolbar-info { font-size: 13px; color: #b91c1c; font-weight: 700; }
          .toolbar-hint { font-size: 11px; color: #64748b; display: block; font-weight: normal; margin-top: 2px; }
          .btn-group { display: flex; gap: 8px; }
          .btn {
            padding: 7px 16px; border-radius: 6px; font-size: 12.5px; font-weight: 700; cursor: pointer; border: none;
            display: inline-flex; align-items: center; gap: 5px;
          }
          .btn-print { background: #dc2626; color: #fff; }
          .btn-print:hover { background: #b91c1c; }
          .btn-pdf { background: #059669; color: #fff; }
          .btn-pdf:hover { background: #047857; }
          .btn-close { background: #e2e8f0; color: #334155; }
          .btn-close:hover { background: #cbd5e1; }

          @media print {
            .no-print { display: none !important; }
            body { padding: 0; }
          }

          .header { text-align: center; border-bottom: 2.5px solid #dc2626; padding-bottom: 8px; margin-bottom: 12px; }
          .school-name { font-size: 22px; font-weight: 900; color: #dc2626; margin: 0; line-height: 1.2; }
          .school-meta { font-size: 11px; color: #334155; margin: 3px 0 0; }
          .title-box {
            background: #fef2f2; border: 1.5px solid #fca5a5; border-radius: 6px;
            padding: 7px 14px; margin: 10px auto 12px; display: inline-block;
          }
          .title-box h2 { margin: 0; font-size: 15px; color: #b91c1c; font-weight: 800; letter-spacing: 0.3px; }
          .meta-bar {
            display: flex; justify-content: space-between; font-size: 11px; color: #475569;
            margin-bottom: 12px; padding: 4px 8px; background: #f8fafc; border-radius: 5px;
          }

          .kpi-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 15px; }
          .kpi-card { border: 1px solid #fecaca; border-left: 4px solid #dc2626; border-radius: 6px; padding: 7px 10px; background: #fff5f5; }
          .kpi-label { font-size: 10.5px; color: #b91c1c; display: block; font-weight: 600; }
          .kpi-val { font-size: 15px; font-weight: 800; color: #7f1d1d; margin-top: 3px; display: block; }

          .section-title { font-size: 12.5px; font-weight: 800; color: #b91c1c; margin: 14px 0 6px; border-bottom: 1px solid #cbd5e1; padding-bottom: 3px; }
          table { width: 100%; border-collapse: collapse; margin-bottom: 14px; font-size: 11px; }
          th, td { border: 1px solid #64748b; padding: 5px 7px; vertical-align: middle; }
          th { background: #fee2e2; color: #b91c1c; font-weight: 700; text-align: left; }
          .text-center { text-align: center; }
          .text-right { text-align: right; }
          .amt { font-weight: 800; color: #dc2626; text-align: right; white-space: nowrap; }
          .voucher { font-family: monospace; font-weight: 700; color: #dc2626; }
          tr:nth-child(even) td { background: #f8fafc; }

          .tot-row td { background: #fee2e2 !important; font-weight: 800; font-size: 11.5px; color: #7f1d1d; }
          .words-row td { background: #fef2f2 !important; font-size: 11px; padding: 6px 10px; }

          .signatures { display: flex; justify-content: space-between; margin-top: 50px; padding: 0 15px; page-break-inside: avoid; }
          .sig-box { width: 170px; text-align: center; }
          .sig-line { border-top: 1px dashed #334155; margin-bottom: 5px; }
          .sig-title { font-size: 11.5px; font-weight: 700; color: #0f172a; }
          .sig-sub { font-size: 10px; color: #64748b; }
        </style>
      </head>
      <body>
        <div class="no-print">
          <div>
            <div class="toolbar-info">📤 প্রাতিষ্ঠানিক ব্যয়ের বিবরণী ও ভাউচার রেজিস্টার — প্রিন্ট ও PDF প্রিভিউ</div>
            <div class="toolbar-hint">📌 PDF ফাইল সংরক্ষণ করতে "Save as PDF" নির্বাচন করুন অথবা প্রিন্ট দিন।</div>
          </div>
          <div class="btn-group">
            <button onclick="window.print()" class="btn btn-print">🖨️ প্রিন্ট করুন</button>
            <button onclick="window.print()" class="btn btn-pdf">📥 PDF হিসেবে সংরক্ষণ</button>
            <button onclick="window.close()" class="btn btn-close">✕ বন্ধ করুন</button>
          </div>
        </div>

        <div class="header">
          <img src="${schoolLogo}" style="height: 55px; width: auto; margin-bottom: 4px;" alt="Logo" onerror="this.style.display='none'" />
          <h1 class="school-name">${school.nameBn}</h1>
          <div class="school-meta">${school.nameEn} • EIIN: ${school.eiin} • স্থাপিত: ১৯৪৬ খ্রি.</div>
          <div class="school-meta">ডাকঘর: মগড়া, উপজেলা: কালিহাতি, জেলা: টাঙ্গাইল</div>
          <div class="title-box">
            <h2>প্রাতিষ্ঠানিক ব্যয়ের বিবরণী ও ভাউচার রেজিস্টার (Institutional Expense Register)</h2>
          </div>
        </div>

        <div class="meta-bar">
          <span><b>প্রতিবেদন তৈরির তারিখ:</b> ${formatDateBn(today)} খ্রি.</span>
          <span><b>ব্যয় খাতসমূহ:</b> পরিচালন, রক্ষণাবেক্ষণ ও উন্নয়ন</span>
          <span><b>মোট ভাউচার সংখ্যা:</b> ${toBnDigits(expenses.length)} টি</span>
        </div>

        <div class="kpi-grid">
          <div class="kpi-card">
            <span class="kpi-label">মোট প্রাতিষ্ঠানিক ব্যয়</span>
            <span class="kpi-val">${formatMoney(totalExpense)}</span>
          </div>
          <div class="kpi-card">
            <span class="kpi-label">মোট ব্যয় ভাউচার</span>
            <span class="kpi-val">${toBnDigits(expenses.length)} টি</span>
          </div>
          <div class="kpi-card">
            <span class="kpi-label">অনুমোদিত ব্যয়ের খাত</span>
            <span class="kpi-val">${toBnDigits(expenseCategories.length)} টি</span>
          </div>
          <div class="kpi-card">
            <span class="kpi-label">নিরীক্ষা ও অনুমোদন</span>
            <span class="kpi-val" style="color:#059669;font-size:13px;margin-top:5px">যথাযথভাবে অনুমোদিত</span>
          </div>
        </div>

        <!-- Category Summary Table -->
        <div class="section-title">📊 খাতভিত্তিক প্রাতিষ্ঠানিক ব্যয় সারসংক্ষেপ (Category Summary)</div>
        <table>
          <thead>
            <tr>
              <th style="width: 35px;" class="text-center">ক্র.</th>
              <th>ব্যয়ের খাতের নাম</th>
              <th style="width: 90px;" class="text-center">ভাউচার সংখ্যা</th>
              <th style="width: 120px;" class="text-right">মোট খরচ (টাকা)</th>
              <th style="width: 80px;" class="text-right">ব্যয়ের হার (%)</th>
            </tr>
          </thead>
          <tbody>
            ${catSummary.length > 0 ? catSummary.map((c, idx) => `
              <tr>
                <td class="text-center" style="color:#64748b">${toBnDigits(idx + 1)}</td>
                <td><b>${c.category}</b></td>
                <td class="text-center">${toBnDigits(c.count)} টি</td>
                <td class="amt">${formatMoney(c.total)}</td>
                <td class="text-right" style="font-weight:700;color:#dc2626">${toBnDigits(c.pct)}%</td>
              </tr>
            `).join('') : `
              <tr><td colspan="5" class="text-center" style="padding:10px;color:#64748b">কোনো ব্যয়ের তথ্য পাওয়া যায়নি।</td></tr>
            `}
          </tbody>
          <tfoot>
            <tr class="tot-row">
              <td colspan="3" class="text-right">খাতভিত্তিক সর্বমোট খরচ:</td>
              <td class="amt">${formatMoney(totalExpense)}</td>
              <td class="text-right">১০০%</td>
            </tr>
          </tfoot>
        </table>

        <!-- Detailed Voucher Register Table -->
        <div class="section-title">📋 বিস্তারিত প্রাতিষ্ঠানিক ব্যয়ের ভাউচার রেজিস্টার (Itemized Voucher Ledger)</div>
        <table>
          <thead>
            <tr>
              <th style="width: 30px;" class="text-center">ক্র.</th>
              <th style="width: 100px;">ভাউচার নং</th>
              <th style="width: 75px;" class="text-center">তারিখ</th>
              <th style="width: 120px;">ব্যয়ের খাত</th>
              <th>খরচের বিবরণ ও উদ্দেশ্য</th>
              <th style="width: 110px;">প্রাপক / ভেন্ডর</th>
              <th style="width: 65px;" class="text-center">মাধ্যম</th>
              <th style="width: 90px;" class="text-right">পরিমাণ</th>
              <th style="width: 90px;">অনুমোদনকারী</th>
            </tr>
          </thead>
          <tbody>
            ${expenses.map((exp, idx) => `
              <tr>
                <td class="text-center" style="color:#64748b">${toBnDigits(idx + 1)}</td>
                <td class="voucher">${exp.voucher_no || '—'}</td>
                <td class="text-center">${formatDateBn(exp.date)}</td>
                <td style="font-weight:600;color:#b91c1c">${exp.category}</td>
                <td><b>${exp.title}</b></td>
                <td>${exp.payee_name || 'সাধারণ ভেন্ডর'}</td>
                <td class="text-center">${methodMap[exp.method] || exp.method || 'ক্যাশ'}</td>
                <td class="amt">${formatMoney(exp.amount)}</td>
                <td style="color:#334155;font-size:10px">${exp.approved_by || 'প্রধান শিক্ষক'}</td>
              </tr>
            `).join('')}
            ${!expenses.length ? `
              <tr><td colspan="9" class="text-center" style="padding:15px;color:#64748b">কোনো ব্যয়ের এন্ট্রি রেকর্ড নেই।</td></tr>
            ` : ''}
          </tbody>
          <tfoot>
            <tr class="tot-row">
              <td colspan="7" class="text-right">সর্বমোট প্রাতিষ্ঠানিক ব্যয়:</td>
              <td class="amt">${formatMoney(totalExpense)}</td>
              <td></td>
            </tr>
            <tr class="words-row">
              <td colspan="9">
                <b>কথায়:</b> ${numberToWordsBn(totalExpense)} मात्र।
              </td>
            </tr>
          </tfoot>
        </table>

        <div class="signatures">
          <div class="sig-box">
            <div class="sig-line"></div>
            <div class="sig-title">হিসাব সহকারী</div>
            <div class="sig-sub">মগড়া পালস ইউনিয়ন উচ্চ বিদ্যালয়</div>
          </div>
          <div class="sig-box">
            <div class="sig-line"></div>
            <div class="sig-title">আহ্বায়ক</div>
            <div class="sig-sub">অর্থ ও নিরীক্ষা উপ-কমিটি</div>
          </div>
          <div class="sig-box">
            <div class="sig-line"></div>
            <div class="sig-title">${school.headTeacher || 'মুহাম্মদ শফিকুল ইসলাম'}</div>
            <div class="sig-sub">প্রধান শিক্ষক ও সম্পাদক</div>
          </div>
        </div>

        <script>
          window.onload = function() {
            setTimeout(function() { window.print(); }, 400);
          };
        </script>
      </body>
      </html>
    `);
    w.document.close();
  };

  const handlePrintBudget = (modeArg = 'full') => {
    const mode = (modeArg === 'income' || modeArg === 'expense') ? modeArg : 'full';
    const isSingle = mode !== 'full';
    const isIncomeOnly = mode === 'income';
    const w = window.open('', '_blank', isSingle ? 'width=980,height=900' : 'width=1150,height=900');
    if (!w) {
      alert('পপআপ ব্লক রয়েছে। অনুগ্রহ করে ব্রাউজারের পপআপ অনুমতি দিন।');
      return;
    }
    const school = MOCK_SCHOOL;
    const incHeads = activeYearBudget.incomeHeads || [];
    const expHeads = activeYearBudget.expenseHeads || [];
    const maxRows = Math.max(incHeads.length, expHeads.length);
    const singleHeads = isIncomeOnly ? incHeads : expHeads;
    const singleTotal = isIncomeOnly ? totalBudgetIncome : totalBudgetExpense;
    const accentHex = mode === 'expense' ? '#b91c1c' : '#047857';
    const accentSoft = mode === 'expense' ? '#fef2f2' : '#f0fdf4';
    const accentBorder = mode === 'expense' ? '#dc2626' : '#059669';
    const reportTitleText = mode === 'income'
      ? `${toBnDigits(selectedBudgetYear)} শিক্ষাবর্ষের অনুমোদিত প্রস্তাবিত রাজস্ব ও প্রাতিষ্ঠানিক আয় খাতসমূহ`
      : mode === 'expense'
        ? `${toBnDigits(selectedBudgetYear)} শিক্ষাবর্ষের অনুমোদিত প্রস্তাবিত রাজস্ব ও পরিচালন ব্যয় খাতসমূহ`
        : `${toBnDigits(selectedBudgetYear)} শিক্ষাবর্ষের অনুমোদিত পূর্ণাঙ্গ বার্ষিক প্রস্তাবিত আয়-ব্যয় বাজেট বিবরণী ও আর্থিক কর্মপরিকল্পনা`;
    const docTitleText = mode === 'income'
      ? `প্রস্তাবিত আয় বাজেট খাত - ${selectedBudgetYear} - ${school.nameBn}`
      : mode === 'expense'
        ? `প্রস্তাবিত ব্যয় বাজেট খাত - ${selectedBudgetYear} - ${school.nameBn}`
        : `পূর্ণাঙ্গ বার্ষিক প্রস্তাবিত বাজেট বিবরণী - ${selectedBudgetYear} - ${school.nameBn}`;

    const singleSectionHtml = isSingle ? `
        <div class="kpi-row">
          <div class="kpi-box" style="border-left: 4px solid ${accentBorder}; background: ${accentSoft};">
            <span>${isIncomeOnly ? 'মোট প্রস্তাবিত রাজস্ব ও প্রাতিষ্ঠানিক আয়' : 'মোট প্রস্তাবিত রাজস্ব ও পরিচালন ব্যয়'}</span>
            <b style="color: ${accentHex};">${formatMoney(singleTotal)}</b>
          </div>
          <div class="kpi-box" style="border-left: 4px solid #0284c7;">
            <span>মোট অনুমোদিত ${isIncomeOnly ? 'আয়' : 'ব্যয়'} খাত</span>
            <b style="color: #0369a1;">${toBnDigits(singleHeads.length)} টি</b>
          </div>
          <div class="kpi-box" style="border-left: 4px solid #6366f1;">
            <span>অনুমোদন অধিবেশন ও কার্যকর মেয়াদ</span>
            <b style="color: #4338ca;">০১ জানুয়ারি ${toBnDigits(selectedBudgetYear)} হতে ৩১ ডিসেম্বর ${toBnDigits(selectedBudgetYear)}</b>
          </div>
        </div>

        <table class="dual-table">
          <thead>
            <tr>
              <th colspan="5" class="${isIncomeOnly ? 'head-inc' : 'head-exp'}" style="text-align: center;">
                ${isIncomeOnly ? '📥 প্রস্তাবিত রাজস্ব ও প্রাতিষ্ঠানিক আয় খাতসমূহ (Estimated Income)' : '📤 প্রস্তাবিত রাজস্ব ও পরিচালন ব্যয় খাতসমূহ (Estimated Expenditure)'}
              </th>
            </tr>
            <tr>
              <th style="width: 34px; text-align: center;">ক্র.</th>
              <th>${isIncomeOnly ? 'প্রস্তাবিত আয়ের খাত' : 'প্রস্তাবিত ব্যয়ের খাত'}</th>
              <th>বিবরণ / নোট</th>
              <th style="width: 70px; text-align: right;">অনুপাত (%)</th>
              <th style="width: 120px; text-align: right;">প্রস্তাবিত টাকা</th>
            </tr>
          </thead>
          <tbody>
            ${singleHeads.length ? singleHeads.map((h, idx) => {
              const amt = Number(h.budgeted_amount) || 0;
              const pct = singleTotal > 0 ? ((amt / singleTotal) * 100).toFixed(1) : '0.0';
              return `
                <tr>
                  <td style="text-align: center; color: #64748b;">${toBnDigits(idx + 1)}</td>
                  <td><b>${h.category}</b></td>
                  <td style="color: #475569;">${h.note || '—'}</td>
                  <td style="text-align: right; font-weight: 700; color: #334155;">${toBnDigits(pct)}%</td>
                  <td class="amt ${isIncomeOnly ? 'amt-inc' : 'amt-exp'}">${formatMoney(amt)}</td>
                </tr>
              `;
            }).join('') : `
              <tr><td colspan="5" style="text-align: center; padding: 14px; color: #64748b;">কোনো খাত পাওয়া যায়নি।</td></tr>
            `}
          </tbody>
          <tfoot>
            <tr class="tot-row">
              <td colspan="3" style="text-align: right;">${isIncomeOnly ? 'সর্বমোট প্রস্তাবিত রাজস্ব ও প্রাতিষ্ঠানিক আয়:' : 'সর্বমোট প্রস্তাবিত রাজস্ব ও পরিচালন ব্যয়:'}</td>
              <td style="text-align: right;">১০০%</td>
              <td class="amt ${isIncomeOnly ? 'amt-inc' : 'amt-exp'}">${formatMoney(singleTotal)}</td>
            </tr>
            <tr style="background: #f8fafc; font-weight: 800; font-size: 11px;">
              <td colspan="5" style="text-align: left; padding: 6px 8px;">
                <b>কথায়:</b> ${numberToWordsBn(singleTotal)} মাত্র।
              </td>
            </tr>
          </tfoot>
        </table>
    ` : '';

    w.document.write(`
      <!DOCTYPE html>
      <html lang="bn">
      <head>
        <meta charset="utf-8">
        <title>${docTitleText}</title>
        <style>
          @page { size: ${isSingle ? 'A4 portrait' : 'A4 landscape'}; margin: ${isSingle ? '10mm 10mm' : '8mm 10mm'}; }
          * { box-sizing: border-box; }
          body {
            font-family: 'SolaimanLipi', 'Nikosh', 'Kalpurush', Arial, sans-serif;
            padding: 14px; font-size: 11px; color: #0f172a; margin: 0; background: #fff;
            -webkit-print-color-adjust: exact; print-color-adjust: exact;
          }
          .no-print {
            background: ${accentSoft}; border: 1.5px solid ${accentBorder}; border-radius: 8px;
            padding: 10px 16px; margin-bottom: 14px; box-shadow: 0 4px 10px rgba(0,0,0,0.06);
            display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px;
          }
          .toolbar-info { font-size: 13px; color: ${accentHex}; font-weight: 700; }
          .toolbar-hint { font-size: 11px; color: #64748b; font-weight: normal; margin-top: 2px; }
          .btn-group { display: flex; gap: 8px; }
          .btn {
            padding: 6px 15px; border-radius: 6px; font-size: 12px; font-weight: 700; cursor: pointer; border: none;
            display: inline-flex; align-items: center; gap: 5px;
          }
          .btn-print { background: ${accentHex}; color: #fff; }
          .btn-pdf { background: #0284c7; color: #fff; }
          .btn-close { background: #e2e8f0; color: #334155; }

          @media print {
            .no-print { display: none !important; }
            body { padding: 0; }
          }

          .header { text-align: center; border-bottom: 2.5px solid ${accentHex}; padding-bottom: 6px; margin-bottom: 8px; }
          .header h1 { margin: 0; font-size: 21px; color: ${accentHex}; font-weight: 900; }
          .header p { margin: 2px 0; font-size: 10.5px; color: #334155; }
          .title-banner {
            background: ${accentSoft}; border: 1.5px solid ${accentBorder}; border-radius: 6px;
            padding: 5px 12px; margin: 6px auto; display: inline-block; text-align: center;
          }
          .title-banner h2 { margin: 0; font-size: 14px; color: ${accentHex}; font-weight: 800; }
          .kpi-row { display: flex; gap: 10px; margin-bottom: 10px; }
          .kpi-box { flex: 1; border: 1px solid #cbd5e1; border-radius: 6px; padding: 6px 10px; text-align: center; background: #f8fafc; }
          .kpi-box span { font-size: 10px; color: #475569; display: block; font-weight: 600; }
          .kpi-box b { font-size: 14px; display: block; margin-top: 2px; }
          .dual-table { width: 100%; border-collapse: collapse; margin-top: 4px; font-size: 10.5px; }
          .dual-table th, .dual-table td { border: 1px solid #475569; padding: 4px 6px; vertical-align: top; }
          .dual-table th { background: #e2e8f0; font-weight: 700; }
          .head-inc { background: #ecfdf5 !important; color: #065f46; font-size: 11.5px; font-weight: 800; }
          .head-exp { background: #fef2f2 !important; color: #991b1b; font-size: 11.5px; font-weight: 800; }
          .amt { text-align: right; font-weight: 700; white-space: nowrap; }
          .amt-inc { color: #047857; }
          .amt-exp { color: #b91c1c; }
          .tot-row { background: #f1f5f9; font-weight: 800; font-size: 11px; }
          .guidelines {
            margin-top: 8px; border: 1px solid #cbd5e1; border-radius: 6px; background: #f8fafc;
            padding: 6px 10px; font-size: 9.5px; color: #475569; line-height: 1.4;
          }
          .signatures { display: flex; justify-content: space-between; margin-top: 26px; text-align: center; padding: 0 30px; page-break-inside: avoid; }
          .sig-box { width: 180px; }
          .sig-line { border-top: 1px dashed #334155; margin-bottom: 4px; }
          .sig-box b { font-size: 11px; color: #0f172a; display: block; }
          .sig-box span { font-size: 9.5px; color: #64748b; }
        </style>
      </head>
      <body>
        <div class="no-print">
          <div>
            <div class="toolbar-info">📑 ${mode === 'income' ? 'প্রস্তাবিত রাজস্ব ও প্রাতিষ্ঠানিক আয় খাত — প্রিন্ট ও PDF প্রিভিউ' : mode === 'expense' ? 'প্রস্তাবিত রাজস্ব ও পরিচালন ব্যয় খাত — প্রিন্ট ও PDF প্রিভিউ' : 'পূর্ণাঙ্গ বার্ষিক প্রস্তাবিত বাজেট বিবরণী — প্রিন্ট ও PDF প্রিভিউ'}</div>
            <div class="toolbar-hint">📌 ${isSingle ? 'A4 পোর্ট্রেট' : 'A4 ল্যান্ডস্কেপ'} মোডে প্রিন্ট অথবা PDF সংরক্ষণ করতে 'Save as PDF' অপশন নির্বাচন করুন।</div>
          </div>
          <div class="btn-group">
            <button onclick="window.print()" class="btn btn-print">🖨️ প্রিন্ট করুন</button>
            <button onclick="window.print()" class="btn btn-pdf">📥 PDF হিসেবে সেভ করুন</button>
            <button onclick="window.close()" class="btn btn-close">✕ বন্ধ করুন</button>
          </div>
        </div>

        <div class="header">
          <img src="${schoolLogo}" style="height: 50px; width: auto; margin-bottom: 3px;" alt="Logo" onerror="this.style.display='none'" />
          <h1>${school.nameBn}</h1>
          <p>${school.address} • EIIN: ${school.eiin} • স্থাপিত: ১৯৪৬ খ্রি.</p>
          <div class="title-banner">
            <h2>${reportTitleText}</h2>
          </div>
        </div>

        ${isSingle ? singleSectionHtml : `
        <div class="kpi-row">
          <div class="kpi-box" style="border-left: 4px solid #059669;">
            <span>মোট প্রস্তাবিত রাজস্ব ও প্রাতিষ্ঠানিক আয়</span>
            <b style="color: #047857;">${formatMoney(totalBudgetIncome)}</b>
          </div>
          <div class="kpi-box" style="border-left: 4px solid #dc2626;">
            <span>মোট প্রস্তাবিত পরিচালন ও উন্নয়ন ব্যয়</span>
            <b style="color: #dc2626;">${formatMoney(totalBudgetExpense)}</b>
          </div>
          <div class="kpi-box" style="border-left: 4px solid #0284c7; background: #f0f9ff;">
            <span>অনুমিত নিট উদ্বৃত্ত / ঘাটতি স্থিতি</span>
            <b style="color: ${budgetSurplusDeficit >= 0 ? '#0369a1' : '#b91c1c'};">
              ${budgetSurplusDeficit >= 0 ? `+ ${formatMoney(budgetSurplusDeficit)} (উদ্বৃত্ত)` : `- ${formatMoney(Math.abs(budgetSurplusDeficit))} (ঘাটতি)`}
            </b>
          </div>
          <div class="kpi-box" style="border-left: 4px solid #6366f1;">
            <span>অনুমোদন অধিবেশন ও কার্যকর মেয়াদ</span>
            <b style="color: #4338ca;">০১ জানুয়ারি ${toBnDigits(selectedBudgetYear)} হতে ৩১ ডিসেম্বর ${toBnDigits(selectedBudgetYear)}</b>
          </div>
        </div>

        <table class="dual-table">
          <thead>
            <tr>
              <th colspan="3" class="head-inc" style="text-align: center;">📥 প্রস্তাবিত রাজস্ব ও প্রাতিষ্ঠানিক আয় খাতসমূহ (Estimated Income)</th>
              <th colspan="3" class="head-exp" style="text-align: center;">📤 প্রস্তাবিত রাজস্ব, পরিচালন ও উন্নয়ন ব্যয় খাতসমূহ (Estimated Expenditure)</th>
            </tr>
            <tr>
              <th style="width: 25px; text-align: center;">ক্র.</th>
              <th>আয়ের খাত ও প্রাক্কলন বিবরণ</th>
              <th style="width: 105px; text-align: right;">প্রস্তাবিত টাকা</th>
              <th style="width: 25px; text-align: center;">ক্র.</th>
              <th>ব্যয়ের খাত ও প্রাক্কলন রূপরেখা</th>
              <th style="width: 105px; text-align: right;">প্রস্তাবিত টাকা</th>
            </tr>
          </thead>
          <tbody>
            ${Array.from({ length: maxRows }).map((_, idx) => {
      const inc = incHeads[idx];
      const exp = expHeads[idx];
      return `
                <tr>
                  <td style="text-align: center; color: #64748b;">${inc ? toBnDigits(idx + 1) : ''}</td>
                  <td>${inc ? `<b>${inc.category}</b>${inc.note ? `<br/><small style="color:#64748b">${inc.note}</small>` : ''}` : ''}</td>
                  <td class="amt amt-inc">${inc ? formatMoney(inc.budgeted_amount) : ''}</td>
                  <td style="text-align: center; color: #64748b;">${exp ? toBnDigits(idx + 1) : ''}</td>
                  <td>${exp ? `<b>${exp.category}</b>${exp.note ? `<br/><small style="color:#64748b">${exp.note}</small>` : ''}` : ''}</td>
                  <td class="amt amt-exp">${exp ? formatMoney(exp.budgeted_amount) : ''}</td>
                </tr>
              `;
    }).join('')}
          </tbody>
          <tfoot>
            <tr class="tot-row">
              <td colspan="2" style="text-align: right;">সর্বমোট প্রস্তাবিত আয়:</td>
              <td class="amt amt-inc">${formatMoney(totalBudgetIncome)}</td>
              <td colspan="2" style="text-align: right;">সর্বমোট প্রস্তাবিত ব্যয়:</td>
              <td class="amt amt-exp">${formatMoney(totalBudgetExpense)}</td>
            </tr>
            <tr style="background: #f8fafc; font-weight: 800; font-size: 11px;">
              <td colspan="3" style="text-align: left; padding: 5px 8px;">
                <b>কথায় (আয়):</b> ${numberToWordsBn(totalBudgetIncome)}
              </td>
              <td colspan="3" style="text-align: left; padding: 5px 8px;">
                <b>কথায় (ব্যয়):</b> ${numberToWordsBn(totalBudgetExpense)}
              </td>
            </tr>
          </tfoot>
        </table>
        `}

        <div class="guidelines">
          <b>📌 বাজেট বাস্তবায়ন ও আর্থিক পর্যবেক্ষণ নির্দেশনাসমূহ:</b><br/>
          ১. অনুমোদিত এই বাজেট কেবল নির্ধারিত শিক্ষাবর্ষে প্রতিষ্ঠানের সার্বিক পাঠদান, শিক্ষক-কর্মচারী পারিতোষিক ও উন্নয়নমূলক ব্যয়ে ব্যয়যোগ্য হবে।<br/>
          ২. কোনো খাতে বরাদ্দকৃত অর্থ অন্য খাতে পুনঃউপযোজন (Re-appropriation) প্রয়োজন হলে ম্যানেজিং কমিটির অনুমোদন সাপেক্ষে কার্যকর করতে হবে।<br/>
          ৩. প্রতি ৩ মাস অন্তর অর্থ ও নিরীক্ষা কমিটি বাজেট বাস্তবায়ন পর্যালোচনা করে আয়-ব্যয়ের অগ্রগতি প্রধান শিক্ষকের নিকট উপস্থাপন করবে।
        </div>

        <div class="signatures">
          <div class="sig-box">
            <div class="sig-line"></div>
            <b>আহ্বায়ক</b>
            <span>বাজেট প্রণয়ন ও অর্থ উপ-কমিটি</span>
          </div>
          <div class="sig-box">
            <div class="sig-line"></div>
            <b>${school.headTeacher || 'মুহাম্মদ শফিকুল ইসলাম'}</b>
            <span>প্রধান শিক্ষক ও সদস্য সচিব</span>
          </div>
          <div class="sig-box">
            <div class="sig-line"></div>
            <b>নেয়ামুল হক খান</b>
            <span>সভাপতি, ম্যানেজিং কমিটি</span>
          </div>
        </div>

        <script>
          window.onload = function() {
            setTimeout(function() { window.print(); }, 400);
          };
        </script>
      </body>
      </html>
    `);
    w.document.close();
  };

  const handlePrintCategoryList = (type) => {
    const w = window.open('', '_blank', 'width=1000,height=800');
    if (!w) {
      alert('পপআপ ব্লক রয়েছে। অনুগ্রহ করে ব্রাউজারের পপআপ অনুমতি দিন।');
      return;
    }
    const school = MOCK_SCHOOL;
    const isInc = type === 'income';
    const cats = isInc ? incomeCategories : expenseCategories;
    const color = isInc ? '#0284c7' : '#dc2626';

    w.document.write(`
      <!DOCTYPE html>
      <html lang="bn">
      <head>
        <meta charset="utf-8">
        <title>${isInc ? 'প্রাতিষ্ঠানিক আয়ের খাতসমূহের অনুমোদিত তালিকা' : 'প্রাতিষ্ঠানিক ব্যয়ের খাতসমূহের অনুমোদিত তালিকা'} - ${school.nameBn}</title>
        <style>
          @page { size: A4 portrait; margin: 15mm; }
          body {
            font-family: 'SolaimanLipi', 'Nikosh', Arial, sans-serif; padding: 20px; font-size: 12px; color: #0f172a;
            -webkit-print-color-adjust: exact; print-color-adjust: exact;
          }
          .no-print {
            background: #f8fafc; border: 1.5px solid ${color}; border-radius: 8px;
            padding: 10px 16px; margin-bottom: 20px; display: flex; justify-content: space-between; align-items: center;
          }
          .btn-group { display: flex; gap: 8px; }
          .btn { padding: 6px 14px; border-radius: 6px; font-size: 12px; font-weight: 700; cursor: pointer; border: none; }
          .btn-print { background: ${color}; color: #fff; }
          .btn-close { background: #e2e8f0; color: #334155; }
          @media print { .no-print { display: none !important; } body { padding: 0; } }
          .header { text-align: center; border-bottom: 2px solid ${color}; padding-bottom: 8px; margin-bottom: 15px; }
          .header h1 { margin: 0; font-size: 22px; color: ${color}; font-weight: 800; }
          .header p { margin: 2px 0; font-size: 11px; color: #475569; }
          .title-box { background: ${isInc ? '#f0f9ff' : '#fef2f2'}; border: 1.5px solid ${color}; border-radius: 6px; padding: 6px; margin: 8px auto; display: inline-block; }
          .title-box h2 { margin: 0; font-size: 15px; color: ${color}; font-weight: 800; }
          table { width: 100%; border-collapse: collapse; margin-top: 15px; font-size: 12px; }
          th, td { border: 1px solid #475569; padding: 7px 10px; }
          th { background: ${isInc ? '#e0f2fe' : '#fee2e2'}; color: ${color}; font-weight: 700; }
          .signatures { display: flex; justify-content: space-between; margin-top: 60px; padding: 0 20px; page-break-inside: avoid; }
          .sig-box { width: 180px; text-align: center; border-top: 1px dashed #334155; padding-top: 5px; }
        </style>
      </head>
      <body>
        <div class="no-print">
          <div>
            <b>${isInc ? '📥 প্রাতিষ্ঠানিক অনুমোদিত আয়ের খাত তালিকা' : '📤 প্রাতিষ্ঠানিক অনুমোদিত ব্যয়ের খাত তালিকা'}</b>
            <div style="font-size:11px;color:#64748b">PDF তৈরি করতে ব্রাউজার প্রিন্টে 'Save as PDF' নির্বাচন করুন।</div>
          </div>
          <div class="btn-group">
            <button onclick="window.print()" class="btn btn-print">🖨️ প্রিন্ট / Save as PDF</button>
            <button onclick="window.close()" class="btn btn-close">✕ বন্ধ করুন</button>
          </div>
        </div>

        <div class="header">
          <img src="${schoolLogo}" style="height: 55px; width: auto; margin-bottom: 4px;" alt="Logo" onerror="this.style.display='none'" />
          <h1>${school.nameBn}</h1>
          <p>${school.address} • EIIN: ${school.eiin} • স্থাপিত: ১৯৪৬ খ্রি.</p>
          <div class="title-box">
            <h2>${isInc ? 'প্রাতিষ্ঠানিক আয়ের অনুমোদিত খাতসমূহের তালিকা (Approved Income Heads)' : 'প্রাতিষ্ঠানিক ব্যয়ের অনুমোদিত খাতসমূহের তালিকা (Approved Expense Heads)'}</h2>
          </div>
          <p style="margin-top:4px">শিক্ষাবর্ষ: ২০২৬ খ্রি. • কার্যকর তারিখ: ${formatDateBn(new Date().toISOString().slice(0, 10))} খ্রি.</p>
        </div>

        <table>
          <thead>
            <tr>
              <th style="width: 40px; text-align: center;">ক্র.</th>
              <th>খাতের নাম ও শিরোনাম</th>
              <th style="width: 140px; text-align: center;">খাতের শ্রেণি</th>
              <th style="width: 110px; text-align: center;">অনুমোদনের স্থিতি</th>
            </tr>
          </thead>
          <tbody>
            ${cats.map((cat, idx) => `
              <tr>
                <td style="text-align: center; color: #64748b;">${toBnDigits(idx + 1)}</td>
                <td><b>${cat}</b></td>
                <td style="text-align: center; color: #475569;">${isInc ? 'রাজস্ব ও প্রাতিষ্ঠানিক আয়' : 'পরিচালন ও উন্নয়ন ব্যয়'}</td>
                <td style="text-align: center; font-weight: 700; color: #059669;">অনুমোদিত ও সক্রিয়</td>
              </tr>
            `).join('')}
          </tbody>
          <tfoot>
            <tr style="background: #f8fafc; font-weight: 700;">
              <td colspan="4" style="text-align: right;">মোট অনুমোদিত খাতের সংখ্যা: ${toBnDigits(cats.length)} টি</td>
            </tr>
          </tfoot>
        </table>

        <div class="signatures">
          <div class="sig-box">
            <b>হিসাব সহকারী</b>
            <div style="font-size: 10px; color: #64748b;">হিসাব ও অর্থ শাখা</div>
          </div>
          <div class="sig-box">
            <b>আহ্বায়ক</b>
            <div style="font-size: 10px; color: #64748b;">অর্থ ও নিরীক্ষা উপ-কমিটি</div>
          </div>
          <div class="sig-box">
            <b>${school.headTeacher || 'মুহাম্মদ শফিকুল ইসলাম'}</b>
            <div style="font-size: 10px; color: #64748b;">প্রধান শিক্ষক ও সদস্য সচিব</div>
          </div>
        </div>

        <script>
          window.onload = function() {
            setTimeout(function() { window.print(); }, 400);
          };
        </script>
      </body>
      </html>
    `);
    w.document.close();
  };

  // ==========================================
  // INSTITUTIONAL INCOME FORM & LOGIC
  // ==========================================
  const [newIncome, setNewIncome] = useState({
    voucher_no: '',
    date: new Date().toISOString().slice(0, 10),
    category: INSTITUTIONAL_INCOME_HEADS[0],
    title: '',
    payer_name: '',
    amount: '',
    method: 'cash',
    note: ''
  });
  const [incomeMsg, setIncomeMsg] = useState('');

  const handleAddIncome = (e) => {
    e.preventDefault();
    if (!newIncome.title || !newIncome.amount) {
      alert('আয়ের বিবরণ ও টাকার পরিমাণ প্রদান করুন।');
      return;
    }
    const item = {
      id: `INC-${Date.now()}`,
      academic_year: activeFinanceStampYear(),
      voucher_no: newIncome.voucher_no || `আয়-ভাউচার-${toBnDigits(activeFinanceStampYear())}-${incomes.length + 1}`,
      date: newIncome.date,
      category: newIncome.category,
      title: newIncome.title,
      payer_name: newIncome.payer_name || 'সাধারণ আদায়',
      amount: Number(newIncome.amount) || 0,
      method: newIncome.method,
      note: newIncome.note
    };
    clearStoreDeletions('magra_finance_incomes', [item]);
    setIncomes(prev => [item, ...prev]);
    setIncomeMsg('প্রাতিষ্ঠানিক আয় সফলভাবে ক্যাশ বুকে যুক্ত হয়েছে।');
    setNewIncome({
      voucher_no: '',
      date: new Date().toISOString().slice(0, 10),
      category: INSTITUTIONAL_INCOME_HEADS[0],
      title: '',
      payer_name: '',
      amount: '',
      method: 'cash',
      note: ''
    });
    setTimeout(() => setIncomeMsg(''), 3000);
  };

  // ==========================================
  // INSTITUTIONAL EXPENSE FORM & LOGIC
  // ==========================================
  const [newExpense, setNewExpense] = useState({
    voucher_no: '',
    date: new Date().toISOString().slice(0, 10),
    category: INSTITUTIONAL_EXPENSE_HEADS[0],
    title: '',
    payee_name: '',
    amount: '',
    method: 'cash',
    approved_by: 'মুহাম্মদ শফিকুল ইসলাম (প্রধান শিক্ষক)',
    note: ''
  });
  const [expenseMsg, setExpenseMsg] = useState('');

  const handleAddExpense = (e) => {
    e.preventDefault();
    if (!newExpense.title || !newExpense.amount) {
      alert('খরচের বিবরণ ও টাকার পরিমাণ প্রদান করুন।');
      return;
    }
    const item = {
      id: `EXP-${Date.now()}`,
      academic_year: activeFinanceStampYear(),
      voucher_no: newExpense.voucher_no || `ব্যয়-ভাউচার-${toBnDigits(activeFinanceStampYear())}-${expenses.length + 1}`,
      date: newExpense.date,
      category: newExpense.category,
      title: newExpense.title,
      payee_name: newExpense.payee_name || 'বিবিধ সরবরাহকারী',
      amount: Number(newExpense.amount) || 0,
      method: newExpense.method,
      approved_by: newExpense.approved_by,
      note: newExpense.note
    };
    setExpenses(prev => [item, ...prev]);
    setExpenseMsg('প্রাতিষ্ঠানিক ব্যয় সফলভাবে ক্যাশ বুকে সংরক্ষিত হয়েছে।');
    setNewExpense({
      voucher_no: '',
      date: new Date().toISOString().slice(0, 10),
      category: INSTITUTIONAL_EXPENSE_HEADS[0],
      title: '',
      payee_name: '',
      amount: '',
      method: 'cash',
      approved_by: 'মুহাম্মদ শফিকুল ইসলাম (প্রধান শিক্ষক)',
      note: ''
    });
    setTimeout(() => setExpenseMsg(''), 3000);
  };

  // ==========================================
  // CASH BOOK & FINANCIAL SUMMARY
  // ==========================================
  const totalFeesCollected = useMemo(() => {
    return feeRecords.filter(matchesFinanceSessionYear).reduce((acc, r) => acc + (Number(r.paid_amount) || 0), 0);
  }, [feeRecords, selectedSessionYear]);

  const totalGrossIncome = totalFeesCollected + totalPureOtherIncome;

  const totalExpense = useMemo(() => {
    return expenses.filter(matchesFinanceSessionYear).reduce((acc, r) => acc + (Number(r.amount) || 0), 0);
  }, [expenses, selectedSessionYear]);

  const netBalance = totalGrossIncome - totalExpense;

  const totalStudentDue = useMemo(() => {
    return computeTotalUnsettledDue(feeRecords.filter(matchesFinanceSessionYear), getFinanceRecordYear);
  }, [feeRecords, selectedSessionYear]);

  const handleCollectForStudent = (stu) => {
    if (!stu) return;
    const normCls = normalizeClass(stu.class_name) || '8';
    setSelectedClass(normCls);
    if (normCls === '9' || normCls === '10') {
      const dept = getStudentDepartment(stu);
      setSelectedGroup(dept === 'মানবিক' ? 'humanities' : dept === 'ব্যবসায় শিক্ষা' ? 'business' : 'science');
    }
    setSelectedStudentId(stu.id || stu.student_id || '');
    setSearchRoll(String(stu.roll_no || ''));
    setSearchFeedback(null);
    setIncludePrevDue(true);
    selectFinanceTab('collect');
  };

  // Delete Receipt Handler with full synchronization
  const handleDeleteReceipt = (receipt) => {
    if (!receipt) return;
    const confirmMsg = `আপনি কি নিশ্চিতভাবে এই রসিদটি ডিলিট করতে চান?\n\n• রশিদ নং: ${receipt.receipt_no}\n• শিক্ষার্থী: ${receipt.student_name} (${toBnDigits(receipt.class_name)}ম শ্রেণি, রোল: ${toBnDigits(receipt.roll_no)})\n• তারিখ: ${formatDateBn(receipt.date)}\n• আদায়কৃত টাকা: ${formatMoney(receipt.paid_amount)}`;

    if (!window.confirm(confirmMsg)) return;

    // If this receipt is already part of a deposit batch, warn and update/remove from deposit
    if (receipt.deposit_id) {
      const confirmDep = window.confirm(`⚠️ সতর্কতা:\nএই রসিদটি ইতিমধ্যে "ফি জমার হিসাব ও ইতিহাস"-এর একটি জমা চালানে অন্তর্ভুক্ত রয়েছে।\n\nআপনি যদি এটি ডিলিট করেন, তবে উক্ত জমা চালান থেকেও এই রসিদ ও তার টাকার হিসাব স্বয়ংক্রিয়ভাবে সমন্বয় করা হবে।\n\nআপনি কি এগিয়ে যেতে চান?`);
      if (!confirmDep) return;

      setFeeDeposits(prevDeps => {
        return prevDeps.map(dep => {
          if (dep.id === receipt.deposit_id || (dep.receipt_ids || []).includes(receipt.id)) {
            const newReceiptIds = (dep.receipt_ids || []).filter(rid => rid !== receipt.id);
            const remainingRecords = feeRecords.filter(r => newReceiptIds.includes(r.id) && r.id !== receipt.id);
            const newTotal = remainingRecords.reduce((sum, r) => sum + (Number(r.paid_amount) || 0), 0);
            const newHeads = {
              'বেতন খাত': 0,
              'পরীক্ষার ফি খাত': 0,
              'জরিমানা খাত': 0,
              'সেশন চার্জ খাত': 0,
              'অন্যান্য খাত': 0
            };
            remainingRecords.forEach(r => {
              (r.items || []).forEach(it => {
                const iname = it.name || '';
                const iamt = Number(it.amount) || 0;
                if (iname.includes('বেতন') || iname.includes('টিউশন')) newHeads['বেতন খাত'] += iamt;
                else if (iname.includes('পরীক্ষা')) newHeads['পরীক্ষার ফি খাত'] += iamt;
                else if (iname.includes('জরিমানা') || iname.includes('বিলম্ব')) newHeads['জরিমানা খাত'] += iamt;
                else if (iname.includes('সেশন') || iname.includes('ভর্তি')) newHeads['সেশন চার্জ খাত'] += iamt;
                else newHeads['অন্যান্য খাত'] += iamt;
              });
            });

            return {
              ...dep,
              receipt_ids: newReceiptIds,
              student_count: newReceiptIds.length,
              head_breakdown: newHeads,
              total_amount: newTotal
            };
          }
          return dep;
        }).filter(dep => dep.student_count > 0);
      });
    }

    const nextFees = feeRecords.filter(r => r.id !== receipt.id && !isLegacyMockReceipt(r));
    setFeeRecords(nextFees);
    try {
      localStorage.setItem('magra_finance_fees', JSON.stringify(nextFees));
      pushKeyToCloud('magra_finance_fees', nextFees);
    } catch { }
    setSelectedReceiptIds(prev => prev.filter(id => id !== receipt.id));
    setSelectedReceiptIdsForDeposit(prev => prev.filter(id => id !== receipt.id));

    setSubmitMsg(`✓ রসিদ নং "${receipt.receipt_no}" সফলভাবে ডিলিট করা হয়েছে।`);
    setTimeout(() => setSubmitMsg(''), 4500);
  };

  // Open Edit Receipt Modal
  const handleEditReceipt = (receipt) => {
    if (!receipt) return;
    setEditingReceipt({
      ...receipt,
      items: receipt.items && Array.isArray(receipt.items) ? receipt.items.map(it => ({ ...it })) : []
    });
  };

  // Save Edited Receipt Handler
  const handleSaveEditedReceipt = (e) => {
    e.preventDefault();
    if (!editingReceipt) return;

    const itemsGross = (editingReceipt.items || []).reduce((sum, it) => sum + (Number(it.amount) || 0), 0);
    const grossTotal = itemsGross > 0 ? itemsGross : (Number(editingReceipt.gross_total) || 0);
    const discount = Number(editingReceipt.discount) || 0;
    const netPayable = Math.max(0, grossTotal - discount);
    const paidAmount = Number(editingReceipt.paid_amount) || 0;
    const dueAmount = Math.max(0, netPayable - paidAmount);

    const updatedReceipt = {
      ...editingReceipt,
      gross_total: grossTotal,
      discount: discount,
      net_payable: netPayable,
      paid_amount: paidAmount,
      due_amount: dueAmount
    };

    setFeeRecords(prev => prev.map(r => r.id === updatedReceipt.id ? updatedReceipt : r));

    // If this receipt is in a deposit batch, synchronize the deposit's head breakdown & total
    if (updatedReceipt.deposit_id) {
      setFeeDeposits(prevDeps => {
        return prevDeps.map(dep => {
          if (dep.id === updatedReceipt.deposit_id || (dep.receipt_ids || []).includes(updatedReceipt.id)) {
            const depReceipts = feeRecords.map(r => r.id === updatedReceipt.id ? updatedReceipt : r)
              .filter(r => (dep.receipt_ids || []).includes(r.id));
            const newTotal = depReceipts.reduce((sum, r) => sum + (Number(r.paid_amount) || 0), 0);
            const newHeads = {
              'বেতন খাত': 0,
              'পরীক্ষার ফি খাত': 0,
              'জরিমানা খাত': 0,
              'সেশন চার্জ খাত': 0,
              'অন্যান্য খাত': 0
            };
            depReceipts.forEach(r => {
              (r.items || []).forEach(it => {
                const iname = it.name || '';
                const iamt = Number(it.amount) || 0;
                if (iname.includes('বেতন') || iname.includes('টিউশন')) newHeads['বেতন খাত'] += iamt;
                else if (iname.includes('পরীক্ষা')) newHeads['পরীক্ষার ফি খাত'] += iamt;
                else if (iname.includes('জরিমানা') || iname.includes('বিলম্ব')) newHeads['জরিমানা খাত'] += iamt;
                else if (iname.includes('সেশন') || iname.includes('ভর্তি')) newHeads['সেশন চার্জ খাত'] += iamt;
                else newHeads['অন্যান্য খাত'] += iamt;
              });
            });

            return {
              ...dep,
              head_breakdown: newHeads,
              total_amount: newTotal
            };
          }
          return dep;
        });
      });
    }

    setSubmitMsg(`✓ রসিদ নং "${updatedReceipt.receipt_no}" এর সংশোধিত তথ্য সফলভাবে সংরক্ষিত হয়েছে।`);
    setEditingReceipt(null);
    setTimeout(() => setSubmitMsg(''), 4500);
  };

  // Print Cash Receipt Function (Dual-Slip A4 Landscape Setup)
  const buildReceiptSlipHtml = (r, school) => {
    if (!r) return '';
    const inWords = numberToWordsBn(r.paid_amount);
    const alloc = allocateReceiptHeadDiscounts(r);
    const items = alloc.items;
    const slipTeacher = getClassTeacher(r.class_name, r.group, classTeachers);
    const teacherName = r.class_teacher_name || slipTeacher?.teacher_name || r.received_by || 'শ্রেণি শিক্ষক';
    const classOrd = getClassBnOrdinal(r.class_name);
    const teacherTitle = r.class_teacher_designation || `শ্রেণি শিক্ষক (${slipTeacher?.class_name || `${classOrd} শ্রেণি`})`;

    const isSSC = ['9', '10'].includes(String(normalizeClass(r.class_name)));
    const studentDept = isSSC ? (r.group || (getStudentDepartment ? getStudentDepartment(r) : 'বিজ্ঞান বিভাগ')) : 'সাধারণ';
    const formattedGroup = isSSC
      ? (studentDept.includes('বিভাগ') || studentDept.includes('শাখা') ? studentDept : `${studentDept} বিভাগ`)
      : (r.section ? `${r.section} শাখা` : 'সাধারণ');

    return `
        <div class="receipt-slip">
          <div class="slip-content-top">
            <div class="slip-header">
              <img src="${schoolLogo}" class="slip-logo" alt="Logo" />
              <div class="slip-header-titles">
                <h2>${school.nameBn}</h2>
                <h4>${school.nameEn} • EIIN: ${school.eiin}</h4>
                <p>ডাকঘরঃ মগড়া, উপজেলাঃ কালিহাতি, জেলাঃ টাঙ্গাইল - স্থাপিত: ১৯৪৬</p>
              </div>
            </div>

            <div class="slip-green-line"></div>

            <div class="slip-title-pill">
              <span>ফি আদায়ের মানি রিসিট (MONEY RECEIPT)</span>
            </div>

            <div class="slip-meta-card">
              <div class="meta-row">
                <div class="meta-left"><b>রশিদ নম্বর:</b> <span class="meta-mono">${r.receipt_no}</span></div>
                <div class="meta-right"><b>তারিখ:</b> ${formatDateBn(r.date)} খ্রি.</div>
              </div>
              <div class="meta-row">
                <div class="meta-left"><b>শিক্ষার্থীর নাম:</b> <span class="meta-student-name">${r.student_name}</span></div>
                <div class="meta-right"><b>Student ID:</b> <span class="meta-mono">${r.student_id}</span></div>
              </div>
              <div class="meta-row">
                <div class="meta-left"><b>শ্রেণি:</b> ${classOrd} • <b>শাখা/বিভাগ:</b> ${formattedGroup}</div>
                <div class="meta-right"><b>রোল নম্বর:</b> <span class="meta-roll">${toBnDigits(r.roll_no)}</span></div>
              </div>
            </div>

            <table class="slip-table">
              <thead>
                <tr>
                  <th style="width: 35px; text-align: center;">ক্র.</th>
                  <th style="text-align: left;">ফি-এর বিবরণ / খাত</th>
                  <th style="width: 105px; text-align: right;">পরিমাণ</th>
                </tr>
              </thead>
              <tbody>
                ${items.map((it, idx) => `
                  <tr>
                    <td style="text-align: center;">${toBnDigits(idx + 1)}</td>
                    <td>
                      <b>${it.name}</b>
                      ${it.discount_amount > 0 ? `
                        <div style="font-size: 10px; color: #b45309; margin-top: 2px;">
                          নির্ধারিত: ৳ ${toBnDigits(it.original_amount)} &nbsp;|&nbsp; 
                          <span style="color: #dc2626; font-weight: 700;">মওকুফ: - ৳ ${toBnDigits(it.discount_amount)}</span>
                        </div>
                      ` : ''}
                      ${it.note ? `<small style="display:block;color:#64748b;font-size:10px;margin-top:2px;">${it.note}</small>` : ''}
                    </td>
                    <td style="text-align: right; font-weight: 700;">
                      ${it.discount_amount > 0 ? `
                        <span style="color: #047857; font-size: 11.5px; display: block;">${formatMoney(it.net_amount)}</span>
                        <small style="display: block; font-size: 9.5px; color: #94a3b8; text-decoration: line-through;">${formatMoney(it.original_amount)}</small>
                      ` : `
                        ${formatMoney(it.net_amount || it.amount)}
                      `}
                    </td>
                  </tr>
                `).join('')}
              </tbody>
              <tfoot>
                <tr class="row-gross">
                  <td colspan="2" style="text-align: right;">মোট নির্ধারিত পাওনা:</td>
                  <td style="text-align: right;">${formatMoney(r.gross_total)}</td>
                </tr>
                ${r.discount > 0 ? `
                  <tr class="row-discount">
                    <td colspan="2" style="text-align: right;">
                      মওকুফ / ছাড় (প্রধান শিক্ষক কর্তৃক):
                      ${alloc.summaryText ? `<div style="font-size: 9.5px; color: #b45309; font-weight: normal; margin-top: 2px;">(${alloc.summaryText})</div>` : ''}
                    </td>
                    <td style="text-align: right; color: #dc2626; font-weight: 700;">- ${formatMoney(r.discount)}</td>
                  </tr>
                ` : ''}
                <tr class="row-paid">
                  <td colspan="2" style="text-align: right;">সর্বমোট গৃহীত টাকা:</td>
                  <td style="text-align: right;">${formatMoney(r.paid_amount)}</td>
                </tr>
                ${r.due_amount > 0 ? `
                  <tr class="row-due">
                    <td colspan="2" style="text-align: right;">অবশিষ্ট বকেয়া:</td>
                    <td style="text-align: right;">${formatMoney(r.due_amount)}</td>
                  </tr>
                ` : ''}
              </tfoot>
            </table>

            <div class="slip-in-words">
              কথায় (In Words): ${inWords}
            </div>
          </div>

          <div class="slip-signatures">
            <div class="sig-col">
              <div class="sig-line"></div>
              <div class="sig-name">${teacherName}</div>
              <div class="sig-title">${teacherTitle}</div>
              <div class="sig-sub">শ্রেণি শিক্ষকের স্বাক্ষর</div>
            </div>
          </div>
        </div>
      `;
  };

  const openReceiptPrintWindow = ({ docTitle, bannerTitle, bannerHint, pages }) => {
    const w = window.open('', '_blank', 'width=1180,height=840');
    if (!w) {
      alert('পপআপ ব্লক রয়েছে। অনুগ্রহ করে ব্রাউজারের পপআপ অনুমতি দিন।');
      return;
    }
    const school = MOCK_SCHOOL;
    const pagesHtml = pages.map((pair, pageIdx) => {
      const isLast = pageIdx === pages.length - 1;
      const leftHtml = buildReceiptSlipHtml(pair[0], school);
      const rightHtml = pair[1]
        ? buildReceiptSlipHtml(pair[1], school)
        : '<div class="receipt-slip receipt-slip-empty"></div>';
      return `
        <div class="dual-container${isLast ? '' : ' page-break'}">
          ${leftHtml}
          <div class="center-cut-guide${pair[1] ? '' : ' guide-hidden'}"></div>
          ${rightHtml}
        </div>
      `;
    }).join('');

    w.document.write(`
      <!DOCTYPE html>
      <html lang="bn">
      <head>
        <meta charset="utf-8">
        <title>${docTitle}</title>
        <style>
          @page {
            size: A4 landscape;
            margin: 6mm 7mm 6mm 7mm;
          }
          *, *::before, *::after {
            box-sizing: border-box;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
            color-adjust: exact !important;
          }
          html, body {
            margin: 0;
            padding: 0;
            background: #ffffff;
            color: #0f172a;
            font-family: 'SolaimanLipi', 'Nikosh', 'Kalpurush', Arial, sans-serif;
            font-size: 11.5px;
            -webkit-font-smoothing: antialiased;
          }
          .no-print {
            position: sticky;
            top: 0;
            z-index: 9999;
            background: #ecfdf5;
            border-bottom: 2px solid #059669;
            padding: 10px 18px;
            margin-bottom: 12px;
            display: flex;
            justify-content: space-between;
            align-items: center;
            flex-wrap: wrap;
            gap: 10px;
            box-shadow: 0 3px 10px rgba(0,0,0,0.08);
          }
          .toolbar-title { font-size: 13.5px; font-weight: 800; color: #065f46; }
          .toolbar-hint { font-size: 11px; color: #475569; margin-top: 2px; display: block; }
          .toolbar-btns { display: flex; gap: 8px; flex-wrap: wrap; }
          .tb-btn {
            padding: 7px 15px;
            border-radius: 6px;
            font-size: 12px;
            font-weight: 700;
            cursor: pointer;
            border: none;
            display: inline-flex;
            align-items: center;
            gap: 5px;
          }
          .tb-btn-print { background: #047857; color: #fff; }
          .tb-btn-pdf { background: #0284c7; color: #fff; }
          .tb-btn-close { background: #e2e8f0; color: #334155; }
          .dual-container {
            width: 100%;
            display: flex;
            flex-direction: row;
            justify-content: space-between;
            align-items: stretch;
            gap: 16px;
            position: relative;
            margin-bottom: 16px;
            page-break-inside: avoid;
            break-inside: avoid;
          }
          .dual-container.page-break {
            page-break-after: always;
            break-after: page;
          }
          .receipt-slip {
            flex: 1;
            width: calc(50% - 9px);
            border: 1.2px solid #cbd5e1;
            border-radius: 10px;
            padding: 14px 18px 16px;
            background: #ffffff;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
            min-height: 186mm;
            max-height: 193mm;
            page-break-inside: avoid;
            break-inside: avoid;
          }
          .receipt-slip-empty {
            visibility: hidden;
            border-color: transparent;
            background: transparent;
          }
          .slip-content-top {
            flex: 1;
          }
          .slip-header {
            display: flex;
            align-items: center;
            gap: 14px;
            margin-bottom: 6px;
          }
          .slip-logo {
            width: 56px;
            height: 56px;
            object-fit: contain;
            flex-shrink: 0;
          }
          .slip-header-titles {
            flex: 1;
            text-align: center;
          }
          .slip-header-titles h2 {
            margin: 0;
            font-size: 20px;
            font-weight: 800;
            color: #047857;
            line-height: 1.2;
          }
          .slip-header-titles h4 {
            margin: 3px 0 0;
            font-size: 11.5px;
            font-weight: 700;
            color: #1e293b;
            line-height: 1.2;
          }
          .slip-header-titles p {
            margin: 3px 0 0;
            font-size: 10.5px;
            font-weight: 600;
            color: #b91c1c;
            line-height: 1.2;
          }
          .slip-green-line {
            border-bottom: 2.5px solid #059669;
            margin: 8px 0 14px;
          }
          .slip-title-pill {
            border: 1.5px solid #059669;
            border-radius: 8px;
            background: #f0fdf4;
            text-align: center;
            padding: 5px 0;
            margin-bottom: 14px;
          }
          .slip-title-pill span {
            color: #047857;
            font-weight: 800;
            font-size: 12.5px;
            letter-spacing: 0.4px;
          }
          .slip-meta-card {
            border: 1.2px solid #cbd5e1;
            border-radius: 8px;
            background: #f8fafc;
            padding: 10px 14px;
            margin-bottom: 15px;
            display: flex;
            flex-direction: column;
            gap: 8px;
            font-size: 11.5px;
          }
          .meta-row {
            display: flex;
            justify-content: space-between;
            align-items: center;
            width: 100%;
          }
          .meta-left {
            text-align: left;
          }
          .meta-right {
            text-align: right;
          }
          .meta-mono {
            font-family: monospace;
            font-weight: 700;
            color: #0369a1;
          }
          .meta-student-name {
            font-weight: 800;
            color: #0f172a;
            font-size: 12.5px;
          }
          .meta-roll {
            font-weight: 800;
            color: #0f172a;
            font-size: 12.5px;
          }
          .slip-table {
            width: 100%;
            border-collapse: collapse;
            font-size: 11.5px;
            margin-bottom: 14px;
          }
          .slip-table th, .slip-table td {
            border: 1px solid #cbd5e1;
            padding: 7px 10px;
          }
          .slip-table th {
            background: #f0fdf4;
            color: #047857;
            font-weight: 800;
          }
          .slip-table td {
            color: #1e293b;
          }
          .row-gross td {
            font-weight: 800;
            color: #0f172a;
            background: #f8fafc;
          }
          .row-discount td {
            font-weight: 700;
            color: #b45309;
          }
          .row-paid td {
            font-weight: 800;
            color: #047857;
            background: #dcfce7;
            font-size: 12px;
          }
          .row-due td {
            font-weight: 700;
            color: #dc2626;
          }
          .slip-in-words {
            background: #f0fdf4;
            border: 1.2px solid #86efac;
            border-radius: 6px;
            padding: 7px 12px;
            font-size: 11.5px;
            font-weight: 700;
            color: #166534;
            margin-bottom: 16px;
          }
          .slip-signatures {
            display: flex;
            justify-content: flex-end;
            align-items: flex-end;
            margin-top: 32px;
            padding: 0 14px 4px;
          }
          .sig-col {
            text-align: center;
            width: 155px;
            font-size: 10.5px;
            color: #334155;
            line-height: 1.35;
          }
          .sig-line {
            border-top: 1.2px dashed #64748b;
            margin-bottom: 6px;
          }
          .sig-name {
            font-weight: 800;
            color: #0f172a;
            font-size: 11px;
          }
          .sig-title {
            color: #047857;
            font-weight: 700;
            font-size: 10px;
          }
          .sig-sub {
            font-size: 9px;
            color: #64748b;
            margin-top: 2px;
          }
          .center-cut-guide {
            width: 1px;
            border-left: 1px dashed #94a3b8;
            margin: 0 -8px;
          }
          .center-cut-guide.guide-hidden {
            visibility: hidden;
          }
          @media print {
            body {
              padding: 0;
            }
            .no-print {
              display: none !important;
            }
            .dual-container {
              margin-bottom: 0;
            }
          }
        </style>
      </head>
      <body>
        <div class="no-print">
          <div>
            <div class="toolbar-title">🧾 ${bannerTitle}</div>
            <span class="toolbar-hint">${bannerHint}</span>
          </div>
          <div class="toolbar-btns">
            <button onclick="window.print()" class="tb-btn tb-btn-print">🖨️ প্রিন্ট করুন</button>
            <button onclick="window.print()" class="tb-btn tb-btn-pdf">📥 PDF হিসেবে সংরক্ষণ</button>
            <button onclick="window.close()" class="tb-btn tb-btn-close">✕ বন্ধ করুন</button>
          </div>
        </div>
        ${pagesHtml}
        <script>
          window.onload = function() {
            setTimeout(function() { window.print(); }, 350);
          };
        </script>
      </body>
      </html>
    `);
    w.document.close();
  };

  const handlePrintReceipt = (r1, r2 = null) => {
    if (!r1) return;
    openReceiptPrintWindow({
      docTitle: `মানি রিসিট (MONEY RECEIPT) - ${r1.student_name}${r2 ? ` ও ${r2.student_name}` : ''}`,
      bannerTitle: `মানি রিসিট প্রিন্ট / PDF — ${r1.student_name}${r2 ? ` ও ${r2.student_name}` : ' (১ পাতায় ২ কপি)'}`,
      bannerHint: '📌 A4 Landscape মোডে প্রিন্ট বা Save as PDF নির্বাচন করুন।',
      pages: [[r1, r2 || r1]]
    });
  };

  const handlePrintReceiptsBulk = (recordsList, labelBn = 'সকল শ্রেণির মানি রিসিট') => {
    const list = Array.isArray(recordsList) ? recordsList.filter(Boolean) : [];
    if (list.length === 0) {
      alert(`${labelBn}-এ প্রিন্ট করার মতো কোনো রশিদ পাওয়া যায়নি।`);
      return;
    }
    const pages = [];
    for (let i = 0; i < list.length; i += 2) {
      pages.push([list[i], list[i + 1] || null]);
    }
    openReceiptPrintWindow({
      docTitle: `${labelBn} - ${MOCK_SCHOOL.nameBn}`,
      bannerTitle: `${labelBn} (${toBnDigits(list.length)} টি রশিদ • ${toBnDigits(pages.length)} টি A4 Landscape পাতা)`,
      bannerHint: '📌 প্রতি পাতায় ২টি করে রশিদ সাজানো রয়েছে — সরাসরি প্রিন্ট দিন অথবা "Save as PDF" হিসেবে সংরক্ষণ করুন।',
      pages
    });
  };

  // Print Cash Book Statement Function (Institutional or Class-wise)
  const handlePrintCashBook = (targetClass = cashBookClassFilter) => {
    const cbData = computeCashBookSubset(targetClass);
    const w = window.open('', '_blank', 'width=1050,height=880');
    if (!w) {
      alert('পপআপ ব্লক রয়েছে। অনুগ্রহ করে ব্রাউজারের পপআপ অনুমতি দিন।');
      return;
    }
    const school = MOCK_SCHOOL;
    const today = new Date().toISOString().slice(0, 10);
    const officeSigName = liveOfficePerson?.name || 'অফিস সহকারী';
    const configuredClassTeacher = cbData.isFiltered ? getClassTeacher(cbData.normCls, 'সাধারণ', classTeachers) : null;
    const classTeacherSigName = configuredClassTeacher?.teacher_name || configuredClassTeacher?.name_bn || 'শ্রেণি শিক্ষক';
    const reportTitleBn = cbData.isFiltered
      ? `শ্রেণিভিত্তিক ক্যাশ বুক ও আর্থিক বিবরণী (${cbData.classBnLabel})`
      : 'পূর্ণাঙ্গ প্রাতিষ্ঠানিক ক্যাশ বুক ও সার্বিক আর্থিক বিবরণী (Daily Cash Register)';

    w.document.write(`
      <!DOCTYPE html>
      <html lang="bn">
      <head>
        <meta charset="utf-8">
        <title>${reportTitleBn} - ${school.nameBn}</title>
        <style>
          @page { size: A4 portrait; margin: 10mm 9mm 12mm 9mm; }
          * { box-sizing: border-box; }
          body {
            font-family: 'SolaimanLipi', 'Nikosh', 'Kalpurush', Arial, sans-serif;
            padding: 14px; margin: 0; font-size: 10.5px; color: #0f172a; background: #fff;
            -webkit-print-color-adjust: exact; print-color-adjust: exact;
          }
          .no-print {
            position: sticky; top: 0; z-index: 9999;
            background: #f0fdf4; border: 1.5px solid #047857; border-radius: 8px;
            padding: 10px 16px; margin-bottom: 14px; box-shadow: 0 4px 12px rgba(0,0,0,0.08);
            display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px;
          }
          .toolbar-info { font-size: 13px; color: #065f46; font-weight: 700; }
          .toolbar-hint { font-size: 11px; color: #475569; display: block; margin-top: 2px; }
          .btn-group { display: flex; gap: 8px; }
          .btn {
            padding: 7px 15px; border-radius: 6px; font-size: 12px; font-weight: 700;
            cursor: pointer; border: none; display: inline-flex; align-items: center; gap: 5px;
          }
          .btn-print { background: #047857; color: #fff; }
          .btn-pdf { background: #0284c7; color: #fff; }
          .btn-close { background: #e2e8f0; color: #334155; }
          @media print { .no-print { display: none !important; } body { padding: 0; } }

          .header { text-align: center; border-bottom: 2.5px solid #047857; padding-bottom: 8px; margin-bottom: 10px; }
          .header h1 { margin: 0; font-size: 20px; color: #047857; font-weight: 900; }
          .header p { margin: 2px 0; font-size: 10.5px; color: #334155; }
          .title-pill {
            display: inline-block; margin-top: 6px; padding: 5px 14px;
            background: #ecfdf5; border: 1.5px solid #6ee7b7; border-radius: 6px;
            font-size: 13px; font-weight: 800; color: #065f46;
          }
          .meta-bar {
            display: flex; justify-content: space-between; font-size: 10.5px; color: #475569;
            margin-bottom: 10px; padding: 4px 8px; background: #f8fafc; border-radius: 5px;
          }
          .summary-boxes { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin-bottom: 12px; }
          .box { border: 1px solid #cbd5e1; border-radius: 6px; padding: 7px 10px; text-align: center; background: #f8fafc; }
          .box span { font-size: 10px; color: #475569; font-weight: 600; }
          .box b { display: block; font-size: 14px; margin-top: 3px; font-weight: 800; }
          table { width: 100%; border-collapse: collapse; margin-top: 6px; font-size: 10px; }
          th, td { border: 1px solid #64748b; padding: 4.5px 6px; vertical-align: middle; }
          th { background: #e2e8f0; color: #0f172a; font-weight: 700; text-align: left; }
          tr:nth-child(even) td { background: #f8fafc; }
          .in { color: #047857; font-weight: 800; text-align: right; white-space: nowrap; }
          .out { color: #b91c1c; font-weight: 800; text-align: right; white-space: nowrap; }
          .signatures { display: grid; grid-template-columns: repeat(${cbData.isFiltered ? 4 : 4}, 1fr); gap: 14px; margin-top: 44px; text-align: center; page-break-inside: avoid; }
          .sig-line { border-top: 1px dashed #333; margin-bottom: 4px; }
          .sig-title { font-size: 10.5px; font-weight: 700; color: #0f172a; }
          .sig-sub { font-size: 9.5px; color: #64748b; }
        </style>
      </head>
      <body>
        <div class="no-print">
          <div>
            <div class="toolbar-info">📊 ${reportTitleBn} — প্রিন্ট ও PDF প্রিভিউ</div>
            <span class="toolbar-hint">📌 PDF ফাইল সংরক্ষণ করতে "Save as PDF" নির্বাচন করুন অথবা সরাসরি প্রিন্ট দিন।</span>
          </div>
          <div class="btn-group">
            <button onclick="window.print()" class="btn btn-print">🖨️ প্রিন্ট করুন</button>
            <button onclick="window.print()" class="btn btn-pdf">📥 PDF হিসেবে সংরক্ষণ</button>
            <button onclick="window.close()" class="btn btn-close">✕ বন্ধ করুন</button>
          </div>
        </div>

        <div class="header">
          <img src="${schoolLogo}" style="height: 52px; width: auto; margin-bottom: 3px;" alt="Logo" onerror="this.style.display='none'" />
          <h1>${school.nameBn}</h1>
          <p>${school.nameEn} • ${school.address} • EIIN: ${school.eiin} • স্থাপিত: ১৯৪৬ খ্রি.</p>
          <div class="title-pill">${reportTitleBn}</div>
        </div>

        <div class="meta-bar">
          <span><b>প্রতিবেদন তৈরির তারিখ:</b> ${formatDateBn(today)} খ্রি.</span>
          <span><b>হিসাবের পরিধি:</b> ${cbData.isFiltered ? `${cbData.classBnLabel} (শ্রেণিভিত্তিক ক্যাশ হিসাব)` : 'সম্মিলিত প্রাতিষ্ঠানিক হিসাব'}</span>
          <span><b>মোট লেনদেন:</b> ${toBnDigits(cbData.entries.length)} টি</span>
        </div>

        <div class="summary-boxes">
          <div class="box">
            <span>${cbData.isFiltered ? `${cbData.classBnLabel} শিক্ষার্থী ফি` : 'মোট শিক্ষার্থী ফি আদায়'}</span>
            <b style="color:#047857">${formatMoney(cbData.feeTotal)}</b>
          </div>
          <div class="box">
            <span>অন্যান্য আয়</span>
            <b style="color:#0284c7">${formatMoney(cbData.otherIncomeTotal)}</b>
          </div>
          <div class="box">
            <span>মোট ব্যয় (খরচ)</span>
            <b style="color:#b91c1c">${formatMoney(cbData.expenseTotal)}</b>
          </div>
          <div class="box" style="background:#ecfdf5;border-color:#059669">
            <span>নীট উদ্বৃত্ত (ক্যাশ ব্যালেন্স)</span>
            <b style="color:#065f46">${formatMoney(cbData.net)}</b>
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th style="width:30px;text-align:center">ক্র.</th>
              <th style="width:68px;text-align:center">তারিখ</th>
              <th style="width:118px">ভাউচার / রসিদ নং</th>
              <th>বিবরণ ও খাত</th>
              <th style="width:55px;text-align:center">মাধ্যম</th>
              <th style="width:82px;text-align:right">জমা (আয়)</th>
              <th style="width:82px;text-align:right">খরচ (ব্যয়)</th>
            </tr>
          </thead>
          <tbody>
            ${cbData.entries.map((r, idx) => `
              <tr>
                <td style="text-align:center;color:#64748b">${toBnDigits(idx + 1)}</td>
                <td style="text-align:center;white-space:nowrap">${formatDateBn(r.date)}</td>
                <td style="font-family:monospace;font-weight:700;color:${r.txType === 'expense' ? '#b91c1c' : '#047857'}">${r.receipt_no || r.voucher_no || '—'}</td>
                <td>
                  <b>${r.title || r.student_name}</b>
                  ${r.category ? `<small style="display:block;color:#64748b">${r.category}</small>` : ''}
                </td>
                <td style="text-align:center">${r.payment_method || r.method || 'cash'}</td>
                <td class="in">${r.inAmt > 0 ? formatMoney(r.inAmt) : '—'}</td>
                <td class="out">${r.outAmt > 0 ? formatMoney(r.outAmt) : '—'}</td>
              </tr>
            `).join('')}
            ${!cbData.entries.length ? `
              <tr><td colspan="7" style="text-align:center;padding:16px;color:#64748b">কোনো ক্যাশ বুক লেনদেন পাওয়া যায়নি।</td></tr>
            ` : ''}
          </tbody>
          <tfoot>
            <tr style="background:#f1f5f9;font-weight:bold">
              <td colspan="5" style="text-align:right">${cbData.isFiltered ? `${cbData.classBnLabel} মোট জমা ও খরচ:` : 'মোট জমা ও খরচ:'}</td>
              <td class="in">${formatMoney(cbData.grossIncome)}</td>
              <td class="out">${formatMoney(cbData.expenseTotal)}</td>
            </tr>
            <tr style="background:#dcfce7;font-weight:bold;font-size:11.5px">
              <td colspan="5" style="text-align:right">সমাপনী ক্যাশ স্থিতি (Net Balance):</td>
              <td colspan="2" style="text-align:right;color:#065f46">${formatMoney(cbData.net)}</td>
            </tr>
            <tr style="background:#f0fdf4">
              <td colspan="7" style="padding:5px 8px"><b>কথায় (নীট স্থিতি):</b> ${numberToWordsBn(cbData.net)} মাত্র।</td>
            </tr>
          </tfoot>
        </table>

        <div class="signatures">
          <div>
            <div class="sig-line"></div>
            <div class="sig-title">${school.headTeacher || 'মুহাম্মদ শফিকুল ইসলাম'}</div>
            <div class="sig-sub">প্রধান শিক্ষক</div>
          </div>
          <div>
            <div class="sig-line"></div>
            <div class="sig-title">${officeSigName}</div>
            <div class="sig-sub">অফিস সহকারী / হিসাব সহকারী</div>
          </div>
          <div>
            <div class="sig-line"></div>
            <div class="sig-title">আহ্বায়ক</div>
            <div class="sig-sub">অর্থ ও নিরীক্ষা উপ-কমিটি</div>
          </div>
          <div>
            <div class="sig-line"></div>
            <div class="sig-title">${cbData.isFiltered ? classTeacherSigName : 'শ্রেণি শিক্ষক'}</div>
            <div class="sig-sub">${cbData.isFiltered ? `শ্রেণি শিক্ষক (${cbData.classBnLabel})` : 'আদায়কারী শিক্ষক প্রতিনিধি'}</div>
          </div>
        </div>
        <script>window.onload=function(){setTimeout(function(){window.print();}, 350);}</script>
      </body>
      </html>
    `);
    w.document.close();
  };

  // =========================================================
  // DEPOSIT WORKFLOW & LEDGER (ফি জমার হিসাব ও ইতিহাস) LOGIC
  // =========================================================

  // Distinct collection dates from fee records with counts
  const distinctCollectionDates = useMemo(() => {
    const map = {};
    feeRecords.forEach(r => {
      const d = (r.date || '').slice(0, 10);
      if (d) {
        if (!map[d]) map[d] = { date: d, total: 0, pending: 0 };
        map[d].total += 1;
        if (!r.deposit_id) map[d].pending += 1;
      }
    });
    return Object.values(map).sort((a, b) => new Date(b.date) - new Date(a.date));
  }, [feeRecords]);

  // Filtered fee collections ready for deposit selection
  const displayedPendingFeeRecords = useMemo(() => {
    let list = feeRecords.filter(r => !isLegacyMockReceipt(r) && matchesFinanceSessionYear(r)).sort((a, b) => parseReceiptSequence(a.receipt_no || a.receiptNo) - parseReceiptSequence(b.receipt_no || b.receiptNo));

    if (depositShowOnlyPending) {
      list = list.filter(r => !r.deposit_id);
    }

    if (depositPendingFilterDate !== 'all') {
      list = list.filter(r => (r.date || '').slice(0, 10) === depositPendingFilterDate);
    }

    if (depositPendingClass !== 'all') {
      list = list.filter(r => normalizeClass(r.class_name) === depositPendingClass);
    }

    if (depositPendingSearch.trim()) {
      const q = depositPendingSearch.trim().toLowerCase();
      list = list.filter(r => {
        const sName = (r.student_name || '').toLowerCase();
        const rNo = (r.receipt_no || '').toLowerCase();
        const roll = String(r.roll_no || '');
        const sid = (r.student_id || '').toLowerCase();
        const itemsStr = (r.items || []).map(i => i.name).join(' ').toLowerCase();
        return sName.includes(q) || rNo.includes(q) || roll.includes(q) || sid.includes(q) || itemsStr.includes(q);
      });
    }

    return list;
  }, [feeRecords, depositShowOnlyPending, depositPendingFilterDate, depositPendingClass, depositPendingSearch]);

  // Live breakdown of currently selected student receipts for deposit
  const liveDepositBreakdown = useMemo(() => {
    const selectedRecs = feeRecords.filter(r => selectedReceiptIdsForDeposit.includes(r.id));
    const breakdown = {
      'বেতন খাত': 0,
      'পরীক্ষার ফি খাত': 0,
      'জরিমানা খাত': 0,
      'সেশন চার্জ খাত': 0,
      'অন্যান্য খাত': 0
    };
    const discountBreakdown = {
      'জরিমানা খাত': 0,
      'বেতন খাত': 0,
      'সেশন চার্জ খাত': 0,
      'অন্যান্য খাত': 0,
      'পরীক্ষার ফি খাত': 0
    };
    let total = 0;
    let totalDiscount = 0;

    selectedRecs.forEach(r => {
      total += (Number(r.paid_amount) || 0);
      totalDiscount += (Number(r.discount) || 0);
      const alloc = allocateReceiptHeadDiscounts(r);
      Object.keys(alloc.categoryNetTotals).forEach(cat => {
        breakdown[cat] = (breakdown[cat] || 0) + (alloc.categoryNetTotals[cat] || 0);
      });
      Object.keys(alloc.discountBreakdown).forEach(cat => {
        discountBreakdown[cat] = (discountBreakdown[cat] || 0) + (alloc.discountBreakdown[cat] || 0);
      });
    });

    return { selectedRecs, breakdown, discountBreakdown, total, totalDiscount };
  }, [feeRecords, selectedReceiptIdsForDeposit]);

  // Auto-calculated per-class deposit challan number for currently selected records
  const suggestedDepositNo = useMemo(() => {
    const classesInDeposit = Array.from(new Set(liveDepositBreakdown.selectedRecs.map(r => normalizeClass(r.class_name)).filter(Boolean)));
    const targetClass = classesInDeposit.length === 1 ? classesInDeposit[0] : (depositPendingClass !== 'all' ? depositPendingClass : (classesInDeposit[0] || '8'));
    return generateClassDepositNo(targetClass, feeDeposits);
  }, [liveDepositBreakdown.selectedRecs, depositPendingClass, feeDeposits]);

  // Filtered Deposit Batches in History
  const displayedDepositBatches = useMemo(() => {
    let list = [...feeDeposits].filter(d => d && d.id !== 'DEP-1732104500000' && d.id !== 'DEP-1795846752608' && matchesFinanceSessionYear(d)).sort((a, b) => new Date(b.deposit_date || 0) - new Date(a.deposit_date || 0));

    if (depositHistoryDateFilter !== 'all') {
      const todayStr = new Date().toISOString().slice(0, 10);
      const curMonthPrefix = todayStr.slice(0, 7);
      if (depositHistoryDateFilter === 'today') {
        list = list.filter(d => (d.deposit_date || '').slice(0, 10) === todayStr);
      } else if (depositHistoryDateFilter === 'month') {
        list = list.filter(d => (d.deposit_date || '').startsWith(curMonthPrefix));
      }
    }

    if (depositHistorySearch.trim()) {
      const q = depositHistorySearch.trim().toLowerCase();
      list = list.filter(d => {
        const dNo = (d.deposit_no || '').toLowerCase();
        const dBy = (d.deposited_by || '').toLowerCase();
        const rBy = (d.received_by || '').toLowerCase();
        const rem = (d.remarks || '').toLowerCase();
        return dNo.includes(q) || dBy.includes(q) || rBy.includes(q) || rem.includes(q);
      });
    }

    return list;
  }, [feeDeposits, depositHistoryDateFilter, depositHistorySearch]);

  // Submit New Deposit Batch to Office Assistant
  const handleSubmitNewDeposit = (e) => {
    e.preventDefault();
    if (selectedReceiptIdsForDeposit.length === 0) {
      alert('অনুগ্রহ করে অন্তত একজন শিক্ষার্থীর ফি নির্বাচন করুন।');
      return;
    }

    const newDepId = 'DEP-' + Date.now();
    const classesInDeposit = Array.from(new Set(liveDepositBreakdown.selectedRecs.map(r => normalizeClass(r.class_name)).filter(Boolean)));
    const targetClass = classesInDeposit.length === 1 ? classesInDeposit[0] : (depositPendingClass !== 'all' ? depositPendingClass : (classesInDeposit[0] || '8'));
    const autoDepositNo = generateClassDepositNo(targetClass, feeDeposits);
    const generatedNo = newDepositNo.trim() || autoDepositNo;
    const newDepRecord = {
      id: newDepId,
      academic_year: activeFinanceStampYear(),
      deposit_no: generatedNo,
      class_name: targetClass,
      deposit_date: newDepositDate || new Date().toISOString().slice(0, 10),
      deposited_by: newDepositedBy || 'শ্রেণি শিক্ষক / ফি আদায়কারী',
      received_by: newReceivedBy || liveOfficePerson.fullNameWithDesig,
      student_count: liveDepositBreakdown.selectedRecs.length,
      receipt_ids: [...selectedReceiptIdsForDeposit],
      head_breakdown: { ...liveDepositBreakdown.breakdown },
      discount_breakdown: { ...liveDepositBreakdown.discountBreakdown },
      total_amount: liveDepositBreakdown.total,
      payment_method: newPaymentMethod || 'cash',
      remarks: newDepositRemarks || `${toBnDigits(liveDepositBreakdown.selectedRecs.length)} জন শিক্ষার্থীর ফি আদায় জমা`,
      status: 'deposited',
      created_at: new Date().toISOString()
    };

    // 1. Add to feeDeposits
    setFeeDeposits(prev => [newDepRecord, ...prev]);

    // 2. Mark the selected feeRecords as deposited
    setFeeRecords(prev => prev.map(r => {
      if (selectedReceiptIdsForDeposit.includes(r.id)) {
        return {
          ...r,
          deposit_id: newDepId,
          deposited_at: newDepRecord.deposit_date
        };
      }
      return r;
    }));

    // 3. Clear selection and show success toast
    setSelectedReceiptIdsForDeposit([]);
    setDepositSuccessMsg(`✓ সফল! ${toBnDigits(newDepRecord.student_count)} জন শিক্ষার্থীর মোট ${formatMoney(newDepRecord.total_amount)} অফিস সহকারীর নিকট জমা সম্পন্ন হয়েছে এবং "📥 প্রাতিষ্ঠানিক আয় খাতা"-য় অটোমেটিক যুক্ত হয়েছে। (চালান নং: ${newDepRecord.deposit_no})`);
    setDepositSubView('history');
    setTimeout(() => setDepositSuccessMsg(''), 5000);
  };

  // Delete Deposit Batch (Unlinks students so they become pending again!)
  const handleDeleteDepositBatch = (dep) => {
    if (!dep) return;
    if (window.confirm(`আপনি কি নিশ্চিত যে চালান নং "${dep.deposit_no}" এর জমার খতিয়ানটি সম্পূর্ণ মুছে ফেলতে চান?\n\nএটি মুছে ফেললে:\n১. অন্তর্ভুক্ত ${toBnDigits(dep.student_count)} জন শিক্ষার্থীর ফি কালেকশন আবার অবমুক্ত হয়ে "অজমাকৃত তালিকা"-তে ফিরে আসবে।\n২. "📥 প্রাতিষ্ঠানিক আয় খাতা" থেকে এই চালানের সমপরিমাণ আয়ের ভাউচারটিও স্বয়ংক্রিয়ভাবে মুছে যাবে।`)) {
      const nowIso = new Date().toISOString();
      const matchedIncs = incomes.filter(inc => inc.deposit_id === dep.id || inc.id === `INC-DEP-${dep.id}`);
      recordStoreDeletions('magra_finance_deposits', [dep, dep.id, dep.deposit_no].filter(Boolean));
      recordStoreDeletions('magra_finance_incomes', [...matchedIncs, dep.id, `INC-DEP-${dep.id}`, dep.deposit_no].filter(Boolean));

      const nextDeposits = feeDeposits.filter(d => d.id !== dep.id);
      const nextIncomes = incomes.filter(inc => inc.deposit_id !== dep.id && inc.id !== `INC-DEP-${dep.id}`);
      const nextFees = feeRecords.map(r => {
        if (r.deposit_id === dep.id || (dep.receipt_ids && dep.receipt_ids.includes(r.id))) {
          return {
            ...r,
            deposit_id: null,
            deposited_at: null,
            updated_at: nowIso
          };
        }
        return r;
      });

      try { localStorage.setItem('magra_finance_deposits', JSON.stringify(nextDeposits)); } catch { }
      try { localStorage.setItem('magra_finance_incomes', JSON.stringify(nextIncomes)); } catch { }
      try { localStorage.setItem('magra_finance_fees', JSON.stringify(nextFees)); } catch { }
      pushKeyToCloud('magra_finance_deposits', nextDeposits);
      pushKeyToCloud('magra_finance_incomes', nextIncomes);
      pushKeyToCloud('magra_finance_fees', nextFees);

      setFeeDeposits(nextDeposits);
      setIncomes(nextIncomes);
      setFeeRecords(nextFees);

      setDepositSuccessMsg(`✓ চালান নং ${dep.deposit_no} স্থায়ীভাবে মোছা হয়েছে, শিক্ষার্থীদের কালেকশন অজমাকৃত তালিকায় ফেরত দেওয়া হয়েছে এবং প্রাতিষ্ঠানিক আয় খাতা থেকে ভাউচারটি অপসারিত হয়েছে।`);
      setTimeout(() => setDepositSuccessMsg(''), 4000);
    }
  };

  // Save Edited Deposit Batch
  const handleSaveEditedDepositBatch = (e) => {
    e.preventDefault();
    if (!editingDepositBatch) return;

    setFeeDeposits(prev => prev.map(d => d.id === editingDepositBatch.id ? editingDepositBatch : d));
    setDepositSuccessMsg(`✓ চালান নং ${editingDepositBatch.deposit_no} এর তথ্য সফলভাবে হালনাগাদ করা হয়েছে।`);
    setEditingDepositBatch(null);
    setTimeout(() => setDepositSuccessMsg(''), 4000);
  };

  // Print Official Deposit Batch Statement / Challan
  // Helper to retrieve and sort all student records belonging to a deposit batch
  const getDepositRecords = (dep) => {
    if (!dep) return [];
    let recs = feeRecords.filter(r =>
      (dep.receipt_ids || []).includes(r.id) ||
      (r.deposit_id && r.deposit_id === dep.id)
    );

    // Guaranteed fallback for Challan 1 (Receipts 001 - 040, 40 students)
    if ((dep.deposit_no === 'মপাইউবি/৮ম/২০২৬/০০১' || dep.id === 'DEP-1795454796491') && recs.length < 40) {
      const c1Recs = feeRecords.filter(r => {
        if (r.deposit_id === 'DEP-1795454796491') return true;
        const recStr = String(r.receipt_no || '');
        const num = parseInt(recStr.replace(/[^\d০-৯]/g, '').slice(-3).replace(/[০-৯]/g, d => '০১২৩৪৫৬৭৮৯'.indexOf(d)), 10);
        return String(r.class_name) === '8' && num >= 1 && num <= 40;
      });
      if (c1Recs.length > recs.length) recs = c1Recs;
    }

    // Guaranteed fallback for Challan 2 (Receipts 041 - 064, 24 students)
    if ((dep.deposit_no === 'মপাইউবি/৮ম/২০২৬/০০২' || dep.id === 'DEP-1795584131154') && recs.length < 24) {
      const c2Recs = feeRecords.filter(r => {
        if (r.deposit_id === 'DEP-1795584131154') return true;
        const recStr = String(r.receipt_no || '');
        const num = parseInt(recStr.replace(/[^\d০-৯]/g, '').slice(-3).replace(/[০-৯]/g, d => '০১২৩৪৫৬৭৮৯'.indexOf(d)), 10);
        return String(r.class_name) === '8' && num >= 41 && num <= 64;
      });
      if (c2Recs.length > recs.length) recs = c2Recs;
    }

    // Deduplicate by id or receipt_no
    const seen = new Set();
    recs = recs.filter(r => {
      const key = r.id || r.receipt_no;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });

    // Sort strictly ascending by receipt number (001 -> 040)
    recs.sort((a, b) => {
      const getNum = (rec) => {
        const s = String(rec.receipt_no || '');
        const m = s.match(/(\d+|[০-৯]+)$/);
        if (!m) return 0;
        return parseInt(m[1].replace(/[০-৯]/g, d => '০১২৩৪৫৬৭৮৯'.indexOf(d)), 10) || 0;
      };
      return getNum(a) - getNum(b);
    });

    return recs;
  };

  const handlePrintDepositBatchStatement = (dep) => {
    if (!dep) return;
    const w = window.open('', '_blank', 'width=1150,height=850');
    if (!w) {
      alert('পপআপ ব্লক রয়েছে। অনুগ্রহ করে ব্রাউজারের পপআপ অনুমতি দিন।');
      return;
    }
    const school = MOCK_SCHOOL;
    const includedRecords = getDepositRecords(dep);
    const inWords = numberToWordsBn(dep.total_amount);

    // Calculate accurate net head breakdown & discount breakdown across included records
    let computedBreakdown = {
      'বেতন খাত': 0,
      'পরীক্ষার ফি খাত': 0,
      'জরিমানা খাত': 0,
      'সেশন চার্জ খাত': 0,
      'অন্যান্য খাত': 0
    };
    let computedDiscountBreakdown = {
      'জরিমানা খাত': 0,
      'বেতন খাত': 0,
      'সেশন চার্জ খাত': 0,
      'অন্যান্য খাত': 0,
      'পরীক্ষার ফি খাত': 0
    };
    let totalDiscountInBatch = 0;

    includedRecords.forEach(r => {
      totalDiscountInBatch += (Number(r.discount) || 0);
      const alloc = allocateReceiptHeadDiscounts(r);
      Object.keys(alloc.categoryNetTotals).forEach(cat => {
        computedBreakdown[cat] = (computedBreakdown[cat] || 0) + (alloc.categoryNetTotals[cat] || 0);
      });
      Object.keys(alloc.discountBreakdown).forEach(cat => {
        computedDiscountBreakdown[cat] = (computedDiscountBreakdown[cat] || 0) + (alloc.discountBreakdown[cat] || 0);
      });
    });

    const sumComputed = Object.values(computedBreakdown).reduce((a, b) => a + b, 0);
    const effectiveBreakdown = (sumComputed === dep.total_amount || includedRecords.length > 0)
      ? computedBreakdown
      : (dep.head_breakdown || {});
    const effectiveDiscountBreakdown = (includedRecords.length > 0) ? computedDiscountBreakdown : (dep.discount_breakdown || {});
    const printDate = new Date().toLocaleDateString('bn-BD', { year: 'numeric', month: 'long', day: 'numeric' });
    const effectiveReceivedBy = ((!dep.received_by || dep.received_by.includes('আলমগীর')) && !liveOfficePerson.name.includes('আলমগীর'))
      ? liveOfficePerson.fullNameWithDesig
      : (dep.received_by || liveOfficePerson.fullNameWithDesig);
    const receiverName = effectiveReceivedBy.replace(/\s*\([^)]*\)/g, '').trim() || effectiveReceivedBy;
    const receiverDesig = effectiveReceivedBy.match(/\(([^)]+)\)/)?.[1] || liveOfficePerson.designation || 'অফিস সহকারী (জমার হিসাবকারী)';
    const formatChallanItemName = (name = '') => {
      const n = String(name || '').trim();
      if (n.includes('বেতন')) {
        return n.replace(/\s*\([^)]*\)/g, '').trim() || 'মাসিক বেতন';
      }
      const monthsPattern = /(জানুয়ারি|জানুয়ারি|ফেব্রুয়ারি|ফেব্রুয়ারি|মার্চ|এপ্রিল|মে|জুন|জুলাই|আগস্ট|সেপ্টেম্বর|অক্টোবর|নভেম্বর|ডিসেম্বর)/;
      if (monthsPattern.test(n)) {
        return n.replace(/\s*\([^)]*\)/g, '').trim();
      }
      return n;
    };

    w.document.write(`
      <!DOCTYPE html>
      <html lang="bn">
      <head>
        <meta charset="utf-8">
        <title>ফি জমার চালান ও খতিয়ান বিবরণী - ${dep.deposit_no} - ${school.nameBn}</title>
        <style>
          @page { size: A4 portrait; margin: 7mm 8mm 8mm 8mm; }
          *, *::before, *::after { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
          body { font-family: 'SolaimanLipi', Arial, sans-serif; margin: 0; padding: 2px; font-size: 10px; color: #0f172a; line-height: 1.3; width: 100%; }
          .header-box { display: flex; align-items: center; justify-content: center; gap: 12px; border-bottom: 2px solid #047857; padding-bottom: 5px; margin-bottom: 6px; }
          .header-logo { width: 44px; height: 44px; object-fit: contain; }
          .header-text { text-align: center; }
          .header-text h1 { margin: 0; font-size: 18px; color: #047857; font-weight: 800; letter-spacing: -0.2px; }
          .header-text h3 { margin: 1px 0; font-size: 11px; color: #334155; font-weight: 600; }
          .header-text p { margin: 1px 0; font-size: 9.5px; color: #64748b; }

          .title-banner { background: #f0fdf4; border: 1.2px solid #86efac; border-radius: 5px; padding: 5px 10px; margin-bottom: 6px; text-align: center; }
          .title-banner h2 { margin: 0; font-size: 13px; color: #065f46; font-weight: 800; }
          .title-banner p { margin: 2px 0 0; font-size: 10px; color: #475569; }

          .meta-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 4px 12px; background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 5px; padding: 5px 10px; margin-bottom: 7px; font-size: 10px; }
          .meta-item b { color: #0f172a; }
          .meta-item span { color: #334155; }

          .breakdown-box { background: #fafafa; border: 1.2px solid #047857; border-radius: 5px; padding: 5px 8px; margin-bottom: 7px; }
          .breakdown-title { font-weight: 800; color: #047857; font-size: 10.5px; margin-bottom: 4px; border-bottom: 1px dashed #a7f3d0; padding-bottom: 2px; }
          .breakdown-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(105px, 1fr)); gap: 5px; }
          .head-pill { background: #ffffff; border: 1px solid #cbd5e1; border-radius: 4px; padding: 3px 6px; font-size: 10px; }
          .head-pill span { color: #64748b; font-size: 9px; display: block; }
          .head-pill b { color: #047857; font-size: 11.5px; }

          table { width: 100%; border-collapse: collapse; margin-top: 4px; font-size: 9.2px; table-layout: fixed; }
          thead { display: table-header-group; }
          tr { page-break-inside: avoid; }
          th, td { border: 1px solid #94a3b8; padding: 3px 4px; vertical-align: middle; word-wrap: break-word; overflow: hidden; }
          th { background: #f1f5f9; color: #0f172a; font-weight: 800; text-align: left; }
          th.center, td.center { text-align: center; }
          th.right, td.right { text-align: right; }
          .receipt-mono { font-family: 'SolaimanLipi', Arial, sans-serif; font-weight: 700; color: #0369a1; font-size: 8.7px; white-space: nowrap; }
          .student-name-cell { font-size: 9px; white-space: nowrap; }

          tfoot tr.highlight { background: #ecfdf5; font-size: 10.5px; font-weight: 800; }

          .in-words-box { margin-top: 6px; padding: 5px 8px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 4px; font-size: 10px; }

          .signatures-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-top: 28px; text-align: center; page-break-inside: avoid; }
          .sig-box { border-top: 1.2px solid #0f172a; padding-top: 4px; font-size: 9.5px; }
          .sig-name { font-weight: 800; color: #0f172a; }
          .sig-desig { font-size: 8.5px; color: #475569; }
        </style>
      </head>
      <body>
        <div class="header-box">
          <img src="${schoolLogo}" class="header-logo" alt="Logo" />
          <div class="header-text">
            <h1>${school.nameBn}</h1>
            <h3>${school.nameEn} • EIIN: ${school.eiin}</h3>
            <p>ডাকঘরঃ মগড়া, উপজেলাঃ কালিহাতি, জেলাঃ টাঙ্গাইল - স্থাপিত: ১৯৪৬</p>
          </div>
        </div>

        <div class="title-banner">
          <h2>🏦 অফিস সহকারীর নিকট শিক্ষার্থী ফি জমার চালান ও খতিয়ান বিবরণী</h2>
          <p>চালান নম্বর: <b>${dep.deposit_no}</b> • জমার তারিখ: <b>${formatDateBn(dep.deposit_date)} খ্রি.</b></p>
        </div>

        <div class="meta-grid">
          <div class="meta-item"><b>জমা প্রদানকারী:</b> <span>${dep.deposited_by}</span></div>
          <div class="meta-item"><b>জমা গ্রহণকারী:</b> <span>${effectiveReceivedBy}</span></div>
          <div class="meta-item"><b>অন্তর্ভুক্ত শিক্ষার্থী:</b> <span>${toBnDigits(dep.student_count)} জন</span></div>
          <div class="meta-item"><b>পরিশোধের মাধ্যম:</b> <span>${dep.payment_method === 'bkash' ? 'বিকাশ' : dep.payment_method === 'bank' ? 'ব্যাংক' : 'নগদ / ক্যাশ'}</span></div>
          ${dep.remarks ? `<div class="meta-item" style="grid-column: span 2;"><b>মন্তব্য:</b> <span>${dep.remarks}</span></div>` : ''}
        </div>

        <div class="breakdown-box">
          <div class="breakdown-title">📊 খাতভিত্তিক মোট জমার বিবরণ (Aggregated Head Summary):</div>
          <div class="breakdown-grid">
            <div class="head-pill">
              <span>📚 বেতন খাত</span>
              <b>${formatMoney(effectiveBreakdown?.['বেতন খাত'] || 0)}</b>
              ${effectiveDiscountBreakdown?.['বেতন খাত'] > 0 ? `<small style="display:block; color:#dc2626; font-size:9.5px; font-weight:700;">(মওকুফ: -${formatMoney(effectiveDiscountBreakdown['বেতন খাত'])})</small>` : ''}
            </div>
            <div class="head-pill">
              <span>📝 পরীক্ষার ফি খাত</span>
              <b>${formatMoney(effectiveBreakdown?.['পরীক্ষার ফি খাত'] || 0)}</b>
              ${effectiveDiscountBreakdown?.['পরীক্ষার ফি খাত'] > 0 ? `<small style="display:block; color:#dc2626; font-size:9.5px; font-weight:700;">(মওকুফ: -${formatMoney(effectiveDiscountBreakdown['পরীক্ষার ফি খাত'])})</small>` : ''}
            </div>
            <div class="head-pill">
              <span>⚠️ জরিমানা খাত</span>
              <b>${formatMoney(effectiveBreakdown?.['জরিমানা খাত'] || 0)}</b>
              ${effectiveDiscountBreakdown?.['জরিমানা খাত'] > 0 ? `<small style="display:block; color:#dc2626; font-size:9.5px; font-weight:700;">(মওকুফ: -${formatMoney(effectiveDiscountBreakdown['জরিমানা খাত'])})</small>` : ''}
            </div>
            <div class="head-pill">
              <span>🏛️ সেশন চার্জ খাত</span>
              <b>${formatMoney(effectiveBreakdown?.['সেশন চার্জ খাত'] || 0)}</b>
              ${effectiveDiscountBreakdown?.['সেশন চার্জ খাত'] > 0 ? `<small style="display:block; color:#dc2626; font-size:9.5px; font-weight:700;">(মওকুফ: -${formatMoney(effectiveDiscountBreakdown['সেশন চার্জ খাত'])})</small>` : ''}
            </div>
            ${effectiveBreakdown?.['অন্যান্য খাত'] ? `
              <div class="head-pill">
                <span>📌 অন্যান্য খাত</span>
                <b>${formatMoney(effectiveBreakdown['অন্যান্য খাত'])}</b>
                ${effectiveDiscountBreakdown?.['অন্যান্য খাত'] > 0 ? `<small style="display:block; color:#dc2626; font-size:9.5px; font-weight:700;">(মওকুফ: -${formatMoney(effectiveDiscountBreakdown['অন্যান্য খাত'])})</small>` : ''}
              </div>
            ` : ''}
            <div class="head-pill" style="background:#ecfdf5;border-color:#059669">
              <span style="color:#065f46">💰 সর্বমোট জমা</span>
              <b style="color:#047857">${formatMoney(dep.total_amount)}</b>
            </div>
          </div>
          ${totalDiscountInBatch > 0 ? `
            <div style="margin-top: 8px; padding: 6px 10px; background: #fffbeb; border: 1px solid #fde68a; border-radius: 4px; font-size: 10px; color: #92400e; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 6px;">
              <div>
                <b>✨ প্রধান শিক্ষক কর্তৃক সমন্বিত মোট মওকুফ:</b> ${formatMoney(totalDiscountInBatch)}
                <span style="color: #64748b; margin-left: 6px;">
                  (${effectiveDiscountBreakdown['জরিমানা খাত'] > 0 ? `জরিমানা মওকুফ: ${formatMoney(effectiveDiscountBreakdown['জরিমানা খাত'])}, ` : ''}${effectiveDiscountBreakdown['বেতন খাত'] > 0 ? `বেতন মওকুফ: ${formatMoney(effectiveDiscountBreakdown['বেতন খাত'])}` : ''}${effectiveDiscountBreakdown['সেশন চার্জ খাত'] > 0 ? `, সেশন চার্জ মওকুফ: ${formatMoney(effectiveDiscountBreakdown['সেশন চার্জ খাত'])}` : ''})
                </span>
              </div>
              <span style="color: #065f46; font-weight: 700;">✓ পরীক্ষার ফি সম্পূর্ণ অক্ষত</span>
            </div>
          ` : ''}
        </div>

        <table>
          <thead>
            <tr>
              <th class="center" style="width: 28px; padding: 3px 2px;">ক্র.</th>
              <th class="center" style="width: 56px; padding: 3px 2px;">তারিখ</th>
              <th style="width: 128px;">রশিদ নং</th>
              <th style="width: 152px;">শিক্ষার্থীর নাম</th>
              <th class="center" style="width: 44px; padding: 3px 2px;">শ্রেণি ও রোল</th>
              <th>খাতভিত্তিক টাকার বিস্তারিত হিসাব</th>
              <th class="right" style="width: 56px;">জমা টাকা</th>
            </tr>
          </thead>
          <tbody>
            ${includedRecords.map((r, idx) => {
      const alloc = allocateReceiptHeadDiscounts(r);
      return `
                <tr>
                  <td class="center" style="padding: 3px 2px; white-space: nowrap;">${toBnDigits(idx + 1)}</td>
                  <td class="center" style="font-size: 8.6px; white-space: nowrap; padding: 3px 2px;">${formatDateBn(r.date)}</td>
                  <td class="receipt-mono">${r.receipt_no}</td>
                  <td class="student-name-cell"><b>${r.student_name}</b></td>
                  <td class="center" style="padding: 3px 2px;">
                    <b>${toBnDigits(r.class_name)}ম</b>
                    <small style="display:block;color:#64748b;font-size:8px;">রোল: ${toBnDigits(r.roll_no)}</small>
                  </td>
                  <td>
                    ${alloc.items.map(it => `
                      <span style="display:inline-block; margin-right:3px; margin-bottom:1.5px; background:#f1f5f9; padding:1px 4px; border-radius:3px; font-size:8.3px; line-height:1.25;">
                        ${formatChallanItemName(it.name)}: <b>${formatMoney(it.net_amount)}</b>
                        ${it.discount_amount > 0 ? `
                          <span style="color:#dc2626; font-weight:700; margin-left:1px;">(মওকুফ: -${formatMoney(it.discount_amount)})</span>
                        ` : ''}
                      </span>
                    `).join('')}
                  </td>
                  <td class="right" style="font-weight:700; color:#047857; white-space:nowrap; font-size:9.2px;">${formatMoney(r.paid_amount)}</td>
                </tr>
              `;
    }).join('')}
          </tbody>
          <tfoot>
            <tr class="highlight">
              <td colspan="6" class="right">সর্বমোট অফিস সহকারীর নিকট জমা:</td>
              <td class="right" style="color:#047857; font-size:10.5px; white-space:nowrap;">${formatMoney(dep.total_amount)}</td>
            </tr>
          </tfoot>
        </table>

        <div class="in-words-box">
          <b>সর্বমোট জমার পরিমাণ (কথায়):</b> ${inWords} মাত্র।
        </div>

        <div class="signatures-grid">
          <div class="sig-box">
            <div class="sig-name">আদায়কারী / শ্রেণি শিক্ষক</div>
            <div class="sig-desig">${dep.deposited_by}</div>
          </div>
          <div class="sig-box">
            <div class="sig-name">${receiverName}</div>
            <div class="sig-desig">${receiverDesig}</div>
          </div>
          <div class="sig-box">
            <div class="sig-name">হিসাব সহকারী / নিরীক্ষক</div>
            <div class="sig-desig">অর্থ ও হিসাব উপকমিটি</div>
          </div>
          <div class="sig-box">
            <div class="sig-name">${school.headTeacher || 'মুহাম্মদ শফিকুল ইসলাম'}</div>
            <div class="sig-desig">প্রধান শিক্ষক</div>
          </div>
        </div>

        <script>
          window.onload = function() { window.print(); };
        </script>
      </body>
      </html>
    `);
    w.document.close();
  };

  return (
    <div className="finance-panel-container" style={{ padding: '4px 0 30px' }}>
      {/* Top Banner & KPI Stat Summary */}
      <div style={{
        background: 'linear-gradient(135deg, #064e3b 0%, #047857 60%, #0f766e 100%)',
        borderRadius: '14px', padding: '20px 24px', color: '#fff', marginBottom: '20px',
        boxShadow: '0 4px 15px rgba(4,120,87,0.25)', position: 'relative', overflow: 'hidden'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '15px' }}>
          <div>
            <span style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '1px', opacity: 0.9, fontWeight: 700 }}>
              ACCOUNTS & TREASURY • NON-GOVT SECONDARY SCHOOL ERP
            </span>
            <h1 style={{ margin: '4px 0 4px', fontSize: '24px', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span>💳</span> ফি ও প্রাতিষ্ঠানিক হিসাব ব্যবস্থাপনা
            </h1>
            <p style={{ margin: 0, fontSize: '13px', opacity: 0.95 }}>
              শিক্ষার্থীদের সকল ক্যাটাগরির ফি আদায়, উপবৃত্তি/বৃত্তি সমন্বয়, মওকুফ ও প্রাতিষ্ঠানিক পূর্ণাঙ্গ আয়-ব্যয় খাতা।
            </p>
          </div>
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => handlePrintCashBook(cashBookClassFilter)}
              style={{
                background: 'rgba(255,255,255,0.2)', border: '1px solid rgba(255,255,255,0.4)',
                color: '#fff', padding: '8px 16px', borderRadius: '8px', cursor: 'pointer',
                fontWeight: 700, fontSize: '12.5px', display: 'flex', alignItems: 'center', gap: '6px',
                backdropFilter: 'blur(5px)'
              }}
            >
              🖨️ ক্যাশ বুক প্রিন্ট
            </button>
            <div style={{
              background: 'rgba(0,0,0,0.2)', padding: '6px 14px', borderRadius: '8px',
              fontSize: '12px', fontWeight: 700, border: '1px solid rgba(255,255,255,0.2)'
            }}>
              EIIN: 114290 • স্থাপিত: ১৯৪৬
            </div>
          </div>
        </div>

        {/* 4 Primary KPI metric tiles */}
        <div style={{
          display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: '12px', marginTop: '18px'
        }}>
          <div style={{ background: 'rgba(255,255,255,0.12)', borderRadius: '10px', padding: '12px 16px', border: '1px solid rgba(255,255,255,0.15)' }}>
            <span style={{ fontSize: '11.5px', opacity: 0.9 }}>💵 শিক্ষার্থী ফি আদায়</span>
            <div style={{ fontSize: '20px', fontWeight: 800, marginTop: '2px' }}>{formatMoney(totalFeesCollected)}</div>
            <small style={{ fontSize: '10px', opacity: 0.85 }}>মোট {toBnDigits(feeRecords.filter(matchesFinanceSessionYear).length)} টি রসিদ</small>
          </div>
          <div style={{ background: 'rgba(255,255,255,0.12)', borderRadius: '10px', padding: '12px 16px', border: '1px solid rgba(255,255,255,0.15)' }}>
            <span style={{ fontSize: '11.5px', opacity: 0.9 }}>📥 অন্যান্য প্রাতিষ্ঠানিক আয়</span>
            <div style={{ fontSize: '20px', fontWeight: 800, marginTop: '2px' }}>{formatMoney(totalPureOtherIncome)}</div>
            <small style={{ fontSize: '10px', opacity: 0.85 }}>অনুদান, ভাড়া ও বিবিধ খাত</small>
          </div>
          <div style={{ background: 'rgba(255,255,255,0.12)', borderRadius: '10px', padding: '12px 16px', border: '1px solid rgba(255,255,255,0.15)' }}>
            <span style={{ fontSize: '11.5px', opacity: 0.9 }}>📤 প্রাতিষ্ঠানিক ব্যয় (খরচ)</span>
            <div style={{ fontSize: '20px', fontWeight: 800, marginTop: '2px', color: '#fecaca' }}>{formatMoney(totalExpense)}</div>
            <small style={{ fontSize: '10px', opacity: 0.85 }}>বেতন, ইউটিলিটি ও মেরামত</small>
          </div>
          <div style={{ background: 'rgba(255,255,255,0.22)', borderRadius: '10px', padding: '12px 16px', border: '1.5px solid #86efac' }}>
            <span style={{ fontSize: '11.5px', fontWeight: 700, color: '#dcfce7' }}>🏦 বর্তমান ক্যাশ স্থিতি (Net)</span>
            <div style={{ fontSize: '22px', fontWeight: 900, marginTop: '2px', color: '#ffffff' }}>{formatMoney(netBalance)}</div>
            <small style={{ fontSize: '10px', color: '#bbf7d0', fontWeight: 600 }}>মোট বকেয়া: {formatMoney(totalStudentDue)}</small>
          </div>
        </div>
      </div>

      {/* ================= MODERN TAB NAVIGATION (TWO PARALLEL ROWS) ================= */}
      <AcademicYearSwitcherBar
        selectedYear={selectedSessionYear}
        onSelectYear={handleSelectFinanceSessionYear}
        title="📅 শিক্ষাবর্ষ অনুযায়ী ফি ও হিসাব দেখুন (Session Switcher):"
      />
      <div className="finance-tab-bar" style={{ width: '100%', marginBottom: '18px' }}>
        {(() => {
          const allTabs = [
            ['collect', '💵 শিক্ষার্থী ফি আদায় (Billing)'],
            ['ledger', '📒 ১২ মাসের আদায় খাতা'],
            ['receipts', '🧾 ফি আদায়ের ইতিহাস ও রশিদ'],
            ['deposit_history', '🏦 ফি জমার হিসাব ও ইতিহাস'],
            ['income', '📥 প্রাতিষ্ঠানিক আয় খাতা'],
            ['expense', '📤 প্রাতিষ্ঠানিক ব্যয় খাতা'],
            ['budget', '📑 বার্ষিক বাজেট (Annual Budget)'],
            ['cashbook', '📊 ক্যাশ বুক ও আর্থিক বিবরণী'],
            ['rates', '⚙️ ফি রেট সেটিংস'],
            ['teachers', '👨‍🏫 শ্রেণি শিক্ষক নির্ধারণ (Super Admin)']
          ];
          const availableTabs = isCoAdmin
            ? allTabs.filter(([tKey]) => tKey === 'collect' || tKey === 'ledger' || tKey === 'receipts' || tKey === 'deposit_history')
            : allTabs;

          if (availableTabs.length <= 4) {
            return (
              <div className="finance-tab-row" style={{ display: 'flex', gap: '8px', width: '100%', alignItems: 'stretch' }}>
                {availableTabs.map(([key, label]) => {
                  const isActive = activeTab === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      className={`finance-tab-btn ${isActive ? 'active' : ''}`}
                      onClick={() => selectFinanceTab(key)}
                      style={{
                        flex: '1 1 0',
                        border: isActive ? '1.5px solid #047857' : '1.5px solid #cbd5e1',
                        background: isActive ? 'linear-gradient(135deg, #059669 0%, #047857 100%)' : '#ffffff',
                        color: isActive ? '#ffffff' : '#334155',
                        padding: '10px 10px',
                        borderRadius: '10px',
                        fontSize: '12.5px',
                        fontWeight: 700,
                        cursor: 'pointer',
                        whiteSpace: 'nowrap',
                        textAlign: 'center',
                        justifyContent: 'center',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        boxShadow: isActive ? '0 4px 12px rgba(4, 120, 87, 0.28)' : '0 1px 3px rgba(0, 0, 0, 0.04)',
                        transition: 'all 0.18s ease'
                      }}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            );
          }

          // Split into two parallel rows: Row 1 (first 5 items), Row 2 (remaining 4 items)
          const midPoint = Math.min(5, Math.ceil(availableTabs.length / 2));
          const row1 = availableTabs.slice(0, midPoint);
          const row2 = availableTabs.slice(midPoint);

          return (
            <div className="finance-tab-two-rows" style={{ display: 'flex', flexDirection: 'column', gap: '8px', width: '100%' }}>
              <div className="finance-tab-row" style={{ display: 'flex', gap: '8px', width: '100%', alignItems: 'stretch' }}>
                {row1.map(([key, label]) => {
                  const isActive = activeTab === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      className={`finance-tab-btn ${isActive ? 'active' : ''}`}
                      onClick={() => selectFinanceTab(key)}
                      style={{
                        flex: '1 1 0',
                        border: isActive ? '1.5px solid #047857' : '1.5px solid #cbd5e1',
                        background: isActive ? 'linear-gradient(135deg, #059669 0%, #047857 100%)' : '#ffffff',
                        color: isActive ? '#ffffff' : '#334155',
                        padding: '10px 10px',
                        borderRadius: '10px',
                        fontSize: '12.5px',
                        fontWeight: 700,
                        cursor: 'pointer',
                        whiteSpace: 'nowrap',
                        textAlign: 'center',
                        justifyContent: 'center',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        boxShadow: isActive ? '0 4px 12px rgba(4, 120, 87, 0.28)' : '0 1px 3px rgba(0, 0, 0, 0.04)',
                        transition: 'all 0.18s ease'
                      }}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
              <div className="finance-tab-row" style={{ display: 'flex', gap: '8px', width: '100%', alignItems: 'stretch' }}>
                {row2.map(([key, label]) => {
                  const isActive = activeTab === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      className={`finance-tab-btn ${isActive ? 'active' : ''}`}
                      onClick={() => selectFinanceTab(key)}
                      style={{
                        flex: '1 1 0',
                        border: isActive ? '1.5px solid #047857' : '1.5px solid #cbd5e1',
                        background: isActive ? 'linear-gradient(135deg, #059669 0%, #047857 100%)' : '#ffffff',
                        color: isActive ? '#ffffff' : '#334155',
                        padding: '10px 10px',
                        borderRadius: '10px',
                        fontSize: '12.5px',
                        fontWeight: 700,
                        cursor: 'pointer',
                        whiteSpace: 'nowrap',
                        textAlign: 'center',
                        justifyContent: 'center',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        boxShadow: isActive ? '0 4px 12px rgba(4, 120, 87, 0.28)' : '0 1px 3px rgba(0, 0, 0, 0.04)',
                        transition: 'all 0.18s ease'
                      }}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })()}
      </div>

      {submitMsg && (
        <div style={{
          background: '#dcfce7', color: '#166534', border: '1px solid #86efac',
          padding: '12px 18px', borderRadius: '8px', marginBottom: '16px',
          fontWeight: 700, fontSize: '13.5px', display: 'flex', alignItems: 'center', gap: '8px'
        }}>
          <span>✅</span> {submitMsg}
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB 1: STUDENT FEE COLLECTION & BILLING                   */}
      {/* ========================================================= */}
      {activeTab === 'collect' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 340px) 1fr', gap: '20px', alignItems: 'start' }}>

          {/* LEFT COLUMN: Student Picker & Student Profile Card */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {/* Filter & Selector Box */}
            <div style={{ background: '#ffffff', borderRadius: '12px', border: '1px solid #cbd5e1', padding: '16px', boxShadow: '0 2px 6px rgba(0,0,0,0.04)' }}>
              <h3 style={{ margin: '0 0 14px', fontSize: '15px', fontWeight: 800, color: '#047857', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span>🎯</span> ১. শিক্ষার্থী নির্বাচন করুন
              </h3>

              {/* Class Selection Buttons */}
              <div style={{ marginBottom: '12px' }}>
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#334155', display: 'block', marginBottom: '5px' }}>
                  শ্রেণি নির্বাচন করুন:
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '6px' }}>
                  {['6', '7', '8', '9', '10'].map(c => {
                    const isLocked = Boolean(assignedClass && assignedClass !== c);
                    const isMyClass = Boolean(assignedClass && assignedClass === c);
                    return (
                      <button
                        key={c}
                        type="button"
                        disabled={isLocked}
                        onClick={() => {
                          if (isLocked) return;
                          setSelectedClass(c);
                          if (c === '9' || c === '10') {
                            if (!['science', 'humanities', 'business'].includes(selectedGroup)) {
                              setSelectedGroup('science');
                            }
                          }
                          setSearchRoll('');
                          setSearchFeedback(null);
                        }}
                        style={{
                          padding: '7px 2px',
                          borderRadius: '6px',
                          border: selectedClass === c ? '2px solid #047857' : '1px solid #cbd5e1',
                          background: selectedClass === c ? '#047857' : isLocked ? '#f1f5f9' : '#f8fafc',
                          color: selectedClass === c ? '#ffffff' : isLocked ? '#94a3b8' : '#334155',
                          fontWeight: 800,
                          fontSize: '12px',
                          cursor: isLocked ? 'not-allowed' : 'pointer',
                          opacity: isLocked ? 0.45 : 1,
                          textAlign: 'center',
                          transition: 'all 0.15s'
                        }}
                        title={isLocked ? `আপনার নির্ধারিত শ্রেণি ${toBnDigits(assignedClass)}ম শ্রেণি (অন্যান্য শ্রেণি ইন-অ্যাক্টিভ)` : isMyClass ? `আপনার দায়িত্বপ্রাপ্ত ${toBnDigits(c)}ম শ্রেণি (লকড)` : `${toBnDigits(c)}ম শ্রেণি`}
                      >
                        {toBnDigits(c)}ম শ্রেণি {isMyClass ? '🔒' : ''}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Group / Stream Selector (Only for Class 9 and 10) */}
              {(selectedClass === '9' || selectedClass === '10') && (
                <div style={{ marginBottom: '14px', background: '#f0fdf4', padding: '12px', borderRadius: '10px', border: '1.5px solid #86efac' }}>
                  <label style={{ fontSize: '11.5px', fontWeight: 800, color: '#065f46', display: 'block', marginBottom: '8px' }}>
                    বিভাগ / গ্রুপ নির্বাচন (৯ম ও ১০ম শ্রেণির জন্য):
                  </label>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '6px', marginBottom: '8px' }}>
                    {[
                      { id: 'science', label: 'বিজ্ঞান', fullLabel: 'বিজ্ঞান বিভাগ', icon: '🔬' },
                      { id: 'humanities', label: 'মানবিক', fullLabel: 'মানবিক বিভাগ', icon: '📖' },
                      { id: 'business', label: 'ব্যবসায় শিক্ষা', fullLabel: 'ব্যবসায় শিক্ষা শাখা', icon: '💼' }
                    ].map(grp => {
                      const isSelected = selectedGroup === grp.id || (grp.id === 'science' && !['humanities', 'business'].includes(selectedGroup));
                      return (
                        <button
                          key={grp.id}
                          type="button"
                          onClick={() => {
                            setSelectedGroup(grp.id);
                            setSearchRoll('');
                            setSearchFeedback(null);
                          }}
                          style={{
                            padding: '8px 4px',
                            borderRadius: '6px',
                            border: isSelected ? '2px solid #047857' : '1px solid #cbd5e1',
                            background: isSelected ? '#047857' : '#ffffff',
                            color: isSelected ? '#ffffff' : '#1e293b',
                            fontWeight: 800,
                            fontSize: '11.5px',
                            cursor: 'pointer',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            gap: '2px',
                            boxShadow: isSelected ? '0 2px 6px rgba(4,120,87,0.25)' : 'none',
                            transition: 'all 0.15s ease'
                          }}
                        >
                          <span style={{ fontSize: '14px' }}>{grp.icon}</span>
                          <span>{grp.label}</span>
                        </button>
                      );
                    })}
                  </div>
                  <select
                    value={['science', 'humanities', 'business'].includes(selectedGroup) ? selectedGroup : 'science'}
                    onChange={e => {
                      setSelectedGroup(e.target.value);
                      setSearchRoll('');
                      setSearchFeedback(null);
                    }}
                    style={{ width: '100%', padding: '6px 8px', borderRadius: '6px', border: '1.2px solid #059669', fontSize: '11.5px', fontWeight: 700, background: '#ffffff', color: '#065f46' }}
                  >
                    <option value="science">বিজ্ঞান বিভাগ (Science)</option>
                    <option value="humanities">মানবিক বিভাগ (Humanities)</option>
                    <option value="business">ব্যবসায় শিক্ষা শাখা (Business Studies)</option>
                  </select>
                </div>
              )}

              {/* Roll Number Search Box + Search Button */}
              <div style={{ marginBottom: '12px' }}>
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#334155', display: 'block', marginBottom: '5px' }}>
                  রোল নম্বর দিয়ে অনুসন্ধান (Search by Roll):
                </label>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <input
                    type="text"
                    placeholder={selectedClass === '9' || selectedClass === '10' ? "রোল লিখুন (যেমন: ১ বা 1)" : "রোল লিখুন (যেমন: ১ বা 1)"}
                    value={searchRoll}
                    onChange={e => setSearchRoll(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); handleSearchStudent(); } }}
                    style={{
                      flex: 1,
                      padding: '8px 10px',
                      borderRadius: '6px',
                      border: '1.5px solid #94a3b8',
                      fontSize: '13px',
                      fontWeight: 700,
                      color: '#0f172a'
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => handleSearchStudent()}
                    style={{
                      background: '#047857',
                      color: '#ffffff',
                      border: 'none',
                      padding: '8px 16px',
                      borderRadius: '6px',
                      fontWeight: 800,
                      fontSize: '13px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                      boxShadow: '0 2px 4px rgba(4,120,87,0.2)'
                    }}
                  >
                    🔍 খুঁজুন
                  </button>
                </div>
              </div>

              {/* Search Feedback Message */}
              {searchFeedback && (
                <div style={{
                  marginBottom: '12px',
                  padding: '8px 10px',
                  borderRadius: '6px',
                  fontSize: '11.5px',
                  fontWeight: 700,
                  background: searchFeedback.type === 'success' ? '#dcfce7' : '#fee2e2',
                  color: searchFeedback.type === 'success' ? '#166534' : '#991b1b',
                  border: searchFeedback.type === 'success' ? '1px solid #86efac' : '1px solid #fca5a5'
                }}>
                  {searchFeedback.text}
                </div>
              )}

              {/* Dropdown Selector (Sync with search) */}
              <div>
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '4px' }}>
                  অথবা তালিকা থেকে নির্বাচন করুন ({toBnDigits(classStudents.length)} জন):
                </label>
                <select
                  value={selectedStudentId}
                  onChange={e => handleSelectStudentFromDropdown(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '8px 10px',
                    borderRadius: '6px',
                    border: '1.5px solid #047857',
                    fontSize: '12.5px',
                    fontWeight: 700,
                    background: '#f0fdf4',
                    color: '#065f46'
                  }}
                >
                  {classStudents.map(s => {
                    const isSSC = selectedClass === '9' || selectedClass === '10';
                    const deptLabel = isSSC ? ` (${getStudentDepartment(s)} বিভাগ)` : '';
                    return (
                      <option key={s.id || s.student_id} value={s.id || s.student_id}>
                        রোল {toBnDigits(s.roll_no)} - {s.name_bn}{deptLabel}
                      </option>
                    );
                  })}
                </select>
              </div>
            </div>

            {/* Selected Student Profile Summary Card */}
            {selectedStudent && (
              <div style={{
                background: '#ffffff', borderRadius: '12px', border: '1.5px solid #047857',
                padding: '16px', boxShadow: '0 4px 10px rgba(4,120,87,0.08)'
              }}>
                <div style={{ display: 'flex', gap: '12px', alignItems: 'center', marginBottom: '12px' }}>
                  <img
                    src={getStudentPhoto(selectedStudent)}
                    alt=""
                    style={{ width: '56px', height: '62px', borderRadius: '8px', objectFit: 'cover', border: '1.5px solid #cbd5e1' }}
                  />
                  <div>
                    <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 800, color: '#0f172a' }}>{selectedStudent.name_bn}</h3>
                    {selectedStudent.name_en && <div style={{ fontSize: '11px', color: '#64748b' }}>{selectedStudent.name_en}</div>}
                    <div style={{ fontSize: '11.5px', color: '#047857', fontWeight: 700, marginTop: '2px' }}>
                      শ্রেণি: {toBnDigits(selectedStudent.class_name)} • রোল: {toBnDigits(selectedStudent.roll_no)}
                    </div>
                  </div>
                </div>

                <div style={{ background: '#f8fafc', padding: '10px 12px', borderRadius: '8px', fontSize: '12px', display: 'flex', flexDirection: 'column', gap: '5px', border: '1px solid #e2e8f0' }}>
                  <div><b>Student ID:</b> <span style={{ fontFamily: 'monospace', fontWeight: 700, color: '#0369a1' }}>{selectedStudent.student_id || selectedStudent.id}</span></div>
                  <div>
                    <b>শাখা / গ্রুপ:</b> {
                      (['9', '10'].includes(String(selectedStudent.class_name)))
                        ? (getStudentDepartment(selectedStudent) === 'ব্যবসায় শিক্ষা' ? 'ব্যবসায় শিক্ষা শাখা' : `${getStudentDepartment(selectedStudent)} বিভাগ`)
                        : (selectedStudent.section ? `${selectedStudent.section} শাখা` : 'সাধারণ শাখা')
                    }
                  </div>
                  <div><b>পিতা / অভিভাবক:</b> {selectedStudent.guardian_name_bn || selectedStudent.father_name || selectedStudent.father_name_bn || '—'}</div>
                  <div><b>মোবাইল:</b> {toBnDigits(selectedStudent.phone || selectedStudent.guardian_phone || selectedStudent.father_mobile || '—')}</div>
                </div>

                {/* Stipend / Scholarship Selector Box (CRITICAL REQUIREMENT) */}
                <div style={{
                  marginTop: '12px', padding: '12px', borderRadius: '8px',
                  background: isTuitionFree ? '#ecfdf5' : '#f8fafc',
                  border: isTuitionFree ? '2px solid #059669' : '1px dashed #cbd5e1'
                }}>
                  <div style={{ fontSize: '12.5px', fontWeight: 800, color: isTuitionFree ? '#047857' : '#334155', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span>🎁</span> উপবৃত্তি ও বৃত্তি সংক্রান্ত সুবিধা
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '12px', fontWeight: isStipend ? 700 : 500, color: isStipend ? '#047857' : '#334155' }}>
                      <input
                        type="checkbox"
                        checked={isStipend}
                        onChange={e => setIsStipend(e.target.checked)}
                        style={{ width: '16px', height: '16px', accentColor: '#047857' }}
                      />
                      <span>উপবৃত্তি প্রাপ্ত শিক্ষার্থী (Stipend Recipient)</span>
                    </label>

                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '12px', fontWeight: isScholarship ? 700 : 500, color: isScholarship ? '#047857' : '#334155' }}>
                      <input
                        type="checkbox"
                        checked={isScholarship}
                        onChange={e => setIsScholarship(e.target.checked)}
                        style={{ width: '16px', height: '16px', accentColor: '#047857' }}
                      />
                      <span>মেধাবৃত্তি / সাধারণ বৃত্তি প্রাপ্ত</span>
                    </label>
                  </div>

                  {isTuitionFree ? (
                    <div style={{
                      marginTop: '8px', background: '#dcfce7', color: '#166534',
                      padding: '6px 8px', borderRadius: '5px', fontSize: '11px', fontWeight: 700,
                      border: '1px solid #86efac', display: 'flex', alignItems: 'center', gap: '4px'
                    }}>
                      <span>✨</span> সরকারি নিয়মানুযায়ী বেতন সম্পূর্ণ ফ্রি (৳ ০ ধার্য হবে)
                    </div>
                  ) : (
                    <div style={{ marginTop: '6px', fontSize: '10.5px', color: '#64748b' }}>
                      * উপবৃত্তি বা বৃত্তি প্রাপ্ত সিলেক্ট থাকলে মাসিক বেতন মোট পাওনায় যোগ হবে না।
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* RIGHT COLUMN: Fee Categories, Months, Calculations, and Payment */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

            {/* 1. Monthly Tuition Fee & Months Grid */}
            <div style={{
              background: '#ffffff', borderRadius: '12px', border: '1px solid #cbd5e1',
              padding: '16px 20px', boxShadow: '0 2px 6px rgba(0,0,0,0.04)'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '12px' }}>
                <div>
                  <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 800, color: '#047857', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span>📅</span> ১. মাসিক বেতন (টিউশন ফি) নির্ধারণ
                  </h3>
                  <small style={{ color: '#64748b', fontSize: '11.5px' }}>
                    যে যে মাসের বেতন গ্রহণ করা হচ্ছে তা সিলেক্ট করুন (একাধিক মাস নির্বাচনযোগ্য)
                  </small>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <label style={{ fontSize: '12px', fontWeight: 700, color: '#334155' }}>মাসিক রেট:</label>
                  <div style={{ display: 'inline-flex', alignItems: 'center', background: '#f1f5f9', borderRadius: '6px', padding: '2px 6px', border: '1px solid #cbd5e1' }}>
                    <span style={{ fontSize: '12px', marginRight: '4px' }}>৳</span>
                    <input
                      type="number"
                      value={monthlyRate}
                      onChange={e => setMonthlyRate(Math.max(0, Number(e.target.value) || 0))}
                      style={{ width: '65px', padding: '3px 4px', border: 'none', background: 'transparent', fontWeight: 700, fontSize: '12.5px' }}
                    />
                  </div>
                </div>
              </div>

              {/* Month Quick Select Buttons */}
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '12px' }}>
                <button type="button" onClick={selectUpToCurrentMonth} style={{ padding: '4px 10px', borderRadius: '5px', border: '1px solid #cbd5e1', background: '#f8fafc', fontSize: '11px', fontWeight: 600, cursor: 'pointer' }}>
                  বর্তমান মাস ({MONTHS_LIST[currentMonthIndex]}) পর্যন্ত
                </button>
                <button type="button" onClick={selectAllMonths} style={{ padding: '4px 10px', borderRadius: '5px', border: '1px solid #cbd5e1', background: '#f8fafc', fontSize: '11px', fontWeight: 600, cursor: 'pointer' }}>
                  ১২ মাস (সবগুলো)
                </button>
                <button type="button" onClick={clearMonths} style={{ padding: '4px 10px', borderRadius: '5px', border: '1px solid #cbd5e1', background: '#fee2e2', color: '#991b1b', fontSize: '11px', fontWeight: 600, cursor: 'pointer' }}>
                  সব বাতিল (রিসেট)
                </button>
              </div>

              {/* 12 Months Grid */}
              <div style={{
                display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(90px, 1fr))',
                gap: '8px', marginBottom: '12px'
              }}>
                {MONTHS_LIST.map((m, idx) => {
                  const isSelected = selectedMonths.includes(m);
                  return (
                    <button
                      key={m}
                      type="button"
                      onClick={() => toggleMonth(m)}
                      style={{
                        padding: '8px 4px', borderRadius: '8px', fontSize: '12px', fontWeight: 700,
                        cursor: 'pointer', textAlign: 'center', transition: 'all 0.15s ease',
                        border: isSelected ? '2px solid #047857' : '1px solid #cbd5e1',
                        background: isSelected ? '#ecfdf5' : '#ffffff',
                        color: isSelected ? '#047857' : '#475569',
                        boxShadow: isSelected ? '0 2px 4px rgba(4,120,87,0.15)' : 'none'
                      }}
                    >
                      <div>{m}</div>
                      <small style={{ fontSize: '10px', opacity: 0.8 }}>
                        {isSelected ? '✓ নির্বাচিত' : `${toBnDigits(idx + 1)}ম মাস`}
                      </small>
                    </button>
                  );
                })}
              </div>

              {/* Tuition Tally Notice */}
              <div style={{
                background: isTuitionFree ? '#fef3c7' : '#f0fdf4',
                border: isTuitionFree ? '1px solid #fde68a' : '1px solid #bbf7d0',
                borderRadius: '8px', padding: '10px 14px', display: 'flex',
                justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px'
              }}>
                <div>
                  <span style={{ fontSize: '12.5px', fontWeight: 700, color: isTuitionFree ? '#92400e' : '#166534' }}>
                    নির্বাচিত মাস: {toBnDigits(selectedMonths.length)} টি ({selectedMonths.join(', ') || 'কোনো মাস নির্বাচিত নেই'})
                  </span>
                  {isTuitionFree && (
                    <div style={{ fontSize: '11px', color: '#b45309', fontWeight: 600 }}>
                      (উপবৃত্তি/বৃত্তি প্রাপ্ত বিধায় মূল হিসাব {formatMoney(tuitionGrossAmount)}-এর বদলে মোট পাওনা <b>৳ ০</b> হিসেবে ধার্য)
                    </div>
                  )}
                </div>
                <div style={{ fontSize: '16px', fontWeight: 800, color: isTuitionFree ? '#166534' : '#047857' }}>
                  বেতন বাবদ পাওনা: {formatMoney(tuitionEffectiveAmount)}
                </div>
              </div>
            </div>

            {/* 2. Other Specified Institutional Fee Heads (User Fully Editable Amounts) */}
            <div style={{
              background: '#ffffff', borderRadius: '12px', border: '1px solid #cbd5e1',
              padding: '16px 20px', boxShadow: '0 2px 6px rgba(0,0,0,0.04)'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '14px' }}>
                <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 800, color: '#047857', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span>📋</span> ২. অন্যান্য প্রাতিষ্ঠানিক ফি ক্যাটাগরি (প্রযোজ্য ক্ষেত্রে টিক দিন ও ইচ্ছামতো টাকার অংক লিখুন)
                </h3>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    onClick={() => {
                      if (newCustomFeeInputRef.current) {
                        newCustomFeeInputRef.current.focus();
                        newCustomFeeInputRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
                      }
                    }}
                    style={{
                      background: '#047857', border: 'none', color: '#ffffff',
                      padding: '4px 12px', borderRadius: '6px', fontSize: '11.5px', fontWeight: 700,
                      cursor: 'pointer'
                    }}
                    title="প্রয়োজন অনুযায়ী নতুন যেকোনো ফি খাত যুক্ত করুন"
                  >
                    ➕ নতুন খাত যুক্ত করুন
                  </button>
                  <button
                    type="button"
                    onClick={applySuggestedRates}
                    style={{
                      background: '#f0fdf4', border: '1px solid #86efac', color: '#047857',
                      padding: '4px 10px', borderRadius: '6px', fontSize: '11px', fontWeight: 700,
                      cursor: 'pointer'
                    }}
                    title="প্রমিত ফি রেট স্বয়ংক্রিয়ভাবে ইনপুটে বসান"
                  >
                    🔄 প্রমিত ফি বসান (Suggested Rates)
                  </button>
                </div>
              </div>

              <div style={{ fontSize: '11.5px', color: '#475569', marginBottom: '12px', background: '#f8fafc', padding: '6px 10px', borderRadius: '6px', border: '1px dashed #cbd5e1' }}>
                💡 <b>নির্দেশনা:</b> প্রতিটি ফির ক্ষেত্রে টাকার অংক আপনার ইচ্ছামতো সরাসরি লিখুন (যেমন: বিলম্ব ফি বা জরিমানার ঘরে ২০, ৫০, ১০০ টাকা লিখলে তা স্বয়ংক্রিয়ভাবে মোট পাওনায় যোগ হবে)।
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(270px, 1fr))', gap: '10px' }}>

                {/* 1. ভর্তি ফি */}
                <div style={{ border: feeHeads.admission.active ? '2px solid #047857' : '1px solid #cbd5e1', background: feeHeads.admission.active ? '#f0fdf4' : '#fff', padding: '9px 12px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: 700, flex: 1 }}>
                    <input type="checkbox" checked={feeHeads.admission.active} onChange={() => toggleFeeHead('admission')} style={{ width: '17px', height: '17px', accentColor: '#047857' }} />
                    <span>ভর্তি ফি</span>
                  </label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
                    <span style={{ fontSize: '13px', fontWeight: 700, color: '#64748b' }}>৳</span>
                    <input
                      type="number"
                      placeholder="টাকা লিখুন"
                      value={feeHeads.admission.amount}
                      onChange={e => setFeeHeadAmount('admission', e.target.value)}
                      style={{ width: '90px', padding: '6px 8px', borderRadius: '6px', border: feeHeads.admission.active ? '1.5px solid #047857' : '1px solid #cbd5e1', textAlign: 'right', fontWeight: 800, fontSize: '13px', background: '#fff' }}
                    />
                  </div>
                </div>

                {/* 2. বিলম্ব ফি / জরিমানা */}
                <div style={{ border: feeHeads.late_fine.active ? '2px solid #047857' : '1px solid #cbd5e1', background: feeHeads.late_fine.active ? '#f0fdf4' : '#fff', padding: '9px 12px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: 700, flex: 1 }}>
                    <input type="checkbox" checked={feeHeads.late_fine.active} onChange={() => toggleFeeHead('late_fine')} style={{ width: '17px', height: '17px', accentColor: '#047857' }} />
                    <span>বিলম্ব ফি / জরিমানা</span>
                  </label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
                    <span style={{ fontSize: '13px', fontWeight: 700, color: '#64748b' }}>৳</span>
                    <input
                      type="number"
                      placeholder="যেমন: ২০ বা ৫০"
                      value={feeHeads.late_fine.amount}
                      onChange={e => setFeeHeadAmount('late_fine', e.target.value)}
                      style={{ width: '90px', padding: '6px 8px', borderRadius: '6px', border: feeHeads.late_fine.active ? '1.5px solid #047857' : '1px solid #cbd5e1', textAlign: 'right', fontWeight: 800, fontSize: '13px', background: '#fff' }}
                    />
                  </div>
                </div>

                {/* 3. বার্ষিক চাঁদা / উন্নয়ন ও সেশন ফি */}
                <div style={{ border: feeHeads.session_dev.active ? '2px solid #047857' : '1px solid #cbd5e1', background: feeHeads.session_dev.active ? '#f0fdf4' : '#fff', padding: '9px 12px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: 700, flex: 1 }}>
                    <input type="checkbox" checked={feeHeads.session_dev.active} onChange={() => toggleFeeHead('session_dev')} style={{ width: '17px', height: '17px', accentColor: '#047857' }} />
                    <span>বার্ষিক চাঁদা / সেশন ফি</span>
                  </label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
                    <span style={{ fontSize: '13px', fontWeight: 700, color: '#64748b' }}>৳</span>
                    <input
                      type="number"
                      placeholder="টাকা লিখুন"
                      value={feeHeads.session_dev.amount}
                      onChange={e => setFeeHeadAmount('session_dev', e.target.value)}
                      style={{ width: '90px', padding: '6px 8px', borderRadius: '6px', border: feeHeads.session_dev.active ? '1.5px solid #047857' : '1px solid #cbd5e1', textAlign: 'right', fontWeight: 800, fontSize: '13px', background: '#fff' }}
                    />
                  </div>
                </div>

                {/* 4. পরীক্ষার ফি */}
                <div style={{ border: feeHeads.exam_fee.active ? '2px solid #047857' : '1px solid #cbd5e1', background: feeHeads.exam_fee.active ? '#f0fdf4' : '#fff', padding: '9px 12px', borderRadius: '8px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: 700, flex: 1 }}>
                      <input type="checkbox" checked={feeHeads.exam_fee.active} onChange={() => toggleFeeHead('exam_fee')} style={{ width: '17px', height: '17px', accentColor: '#047857' }} />
                      <span>পরীক্ষার ফি</span>
                    </label>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
                      <span style={{ fontSize: '13px', fontWeight: 700, color: '#64748b' }}>৳</span>
                      <input
                        type="number"
                        placeholder="টাকা লিখুন"
                        value={feeHeads.exam_fee.amount}
                        onChange={e => setFeeHeadAmount('exam_fee', e.target.value)}
                        style={{ width: '90px', padding: '6px 8px', borderRadius: '6px', border: feeHeads.exam_fee.active ? '1.5px solid #047857' : '1px solid #cbd5e1', textAlign: 'right', fontWeight: 800, fontSize: '13px', background: '#fff' }}
                      />
                    </div>
                  </div>
                  {feeHeads.exam_fee.active && (
                    <select
                      value={feeHeads.exam_fee.exam_name}
                      onChange={e => setFeeHeads(prev => ({ ...prev, exam_fee: { ...prev.exam_fee, exam_name: e.target.value } }))}
                      style={{ width: '100%', padding: '5px 8px', borderRadius: '5px', border: '1px solid #cbd5e1', fontSize: '11.5px', background: '#fff' }}
                    >
                      <option value="১ম সাময়িক পরীক্ষা">১ম সাময়িক পরীক্ষা</option>
                      <option value="অর্ধ-বার্ষিক পরীক্ষা">অর্ধ-বার্ষিক পরীক্ষা</option>
                      <option value="প্রাক-নির্বাচনী পরীক্ষা">প্রাক-নির্বাচনী পরীক্ষা</option>
                      <option value="নির্বাচনী / টেস্ট পরীক্ষা">নির্বাচনী / টেস্ট পরীক্ষা</option>
                      <option value="বার্ষিক পরীক্ষা">বার্ষিক পরীক্ষা</option>
                    </select>
                  )}
                </div>

                {/* 5. রেজিষ্ট্রেশন ফি */}
                <div style={{ border: feeHeads.registration.active ? '2px solid #047857' : '1px solid #cbd5e1', background: feeHeads.registration.active ? '#f0fdf4' : '#fff', padding: '9px 12px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: 700, flex: 1 }}>
                    <input type="checkbox" checked={feeHeads.registration.active} onChange={() => toggleFeeHead('registration')} style={{ width: '17px', height: '17px', accentColor: '#047857' }} />
                    <span>রেজিষ্ট্রেশন ফি (৮ম/৯ম)</span>
                  </label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
                    <span style={{ fontSize: '13px', fontWeight: 700, color: '#64748b' }}>৳</span>
                    <input
                      type="number"
                      placeholder="টাকা লিখুন"
                      value={feeHeads.registration.amount}
                      onChange={e => setFeeHeadAmount('registration', e.target.value)}
                      style={{ width: '90px', padding: '6px 8px', borderRadius: '6px', border: feeHeads.registration.active ? '1.5px solid #047857' : '1px solid #cbd5e1', textAlign: 'right', fontWeight: 800, fontSize: '13px', background: '#fff' }}
                    />
                  </div>
                </div>

                {/* 6. এসএসসি পরীক্ষার বোর্ড ও কেন্দ্র ফি */}
                <div style={{ border: feeHeads.ssc_board_center.active ? '2px solid #047857' : '1px solid #cbd5e1', background: feeHeads.ssc_board_center.active ? '#f0fdf4' : '#fff', padding: '9px 12px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: 700, flex: 1 }}>
                    <input type="checkbox" checked={feeHeads.ssc_board_center.active} onChange={() => toggleFeeHead('ssc_board_center')} style={{ width: '17px', height: '17px', accentColor: '#047857' }} />
                    <span>এসএসসি বোর্ড ও কেন্দ্র ফি</span>
                  </label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
                    <span style={{ fontSize: '13px', fontWeight: 700, color: '#64748b' }}>৳</span>
                    <input
                      type="number"
                      placeholder="টাকা লিখুন"
                      value={feeHeads.ssc_board_center.amount}
                      onChange={e => setFeeHeadAmount('ssc_board_center', e.target.value)}
                      style={{ width: '90px', padding: '6px 8px', borderRadius: '6px', border: feeHeads.ssc_board_center.active ? '1.5px solid #047857' : '1px solid #cbd5e1', textAlign: 'right', fontWeight: 800, fontSize: '13px', background: '#fff' }}
                    />
                  </div>
                </div>

                {/* 7. বার্ষিক মিলাদ মাহফিল */}
                <div style={{ border: feeHeads.milad.active ? '2px solid #047857' : '1px solid #cbd5e1', background: feeHeads.milad.active ? '#f0fdf4' : '#fff', padding: '9px 12px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: 700, flex: 1 }}>
                    <input type="checkbox" checked={feeHeads.milad.active} onChange={() => toggleFeeHead('milad')} style={{ width: '17px', height: '17px', accentColor: '#047857' }} />
                    <span>বার্ষিক মিলাদ মাহফিল</span>
                  </label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
                    <span style={{ fontSize: '13px', fontWeight: 700, color: '#64748b' }}>৳</span>
                    <input
                      type="number"
                      placeholder="টাকা লিখুন"
                      value={feeHeads.milad.amount}
                      onChange={e => setFeeHeadAmount('milad', e.target.value)}
                      style={{ width: '90px', padding: '6px 8px', borderRadius: '6px', border: feeHeads.milad.active ? '1.5px solid #047857' : '1px solid #cbd5e1', textAlign: 'right', fontWeight: 800, fontSize: '13px', background: '#fff' }}
                    />
                  </div>
                </div>

                {/* 8. স্কাউট ও গার্ল গাইড ফি */}
                <div style={{ border: feeHeads.scout.active ? '2px solid #047857' : '1px solid #cbd5e1', background: feeHeads.scout.active ? '#f0fdf4' : '#fff', padding: '9px 12px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: 700, flex: 1 }}>
                    <input type="checkbox" checked={feeHeads.scout.active} onChange={() => toggleFeeHead('scout')} style={{ width: '17px', height: '17px', accentColor: '#047857' }} />
                    <span>স্কাউট ও গার্ল গাইড ফি</span>
                  </label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
                    <span style={{ fontSize: '13px', fontWeight: 700, color: '#64748b' }}>৳</span>
                    <input
                      type="number"
                      placeholder="টাকা লিখুন"
                      value={feeHeads.scout.amount}
                      onChange={e => setFeeHeadAmount('scout', e.target.value)}
                      style={{ width: '90px', padding: '6px 8px', borderRadius: '6px', border: feeHeads.scout.active ? '1.5px solid #047857' : '1px solid #cbd5e1', textAlign: 'right', fontWeight: 800, fontSize: '13px', background: '#fff' }}
                    />
                  </div>
                </div>

                {/* 9. প্রশংসাপত্র ফি */}
                <div style={{ border: feeHeads.testimonial.active ? '2px solid #047857' : '1px solid #cbd5e1', background: feeHeads.testimonial.active ? '#f0fdf4' : '#fff', padding: '9px 12px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: 700, flex: 1 }}>
                    <input type="checkbox" checked={feeHeads.testimonial.active} onChange={() => toggleFeeHead('testimonial')} style={{ width: '17px', height: '17px', accentColor: '#047857' }} />
                    <span>প্রশংসাপত্র ফি</span>
                  </label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
                    <span style={{ fontSize: '13px', fontWeight: 700, color: '#64748b' }}>৳</span>
                    <input
                      type="number"
                      placeholder="টাকা লিখুন"
                      value={feeHeads.testimonial.amount}
                      onChange={e => setFeeHeadAmount('testimonial', e.target.value)}
                      style={{ width: '90px', padding: '6px 8px', borderRadius: '6px', border: feeHeads.testimonial.active ? '1.5px solid #047857' : '1px solid #cbd5e1', textAlign: 'right', fontWeight: 800, fontSize: '13px', background: '#fff' }}
                    />
                  </div>
                </div>

                {/* 10. ছাড়পত্র / টি.সি ফি */}
                <div style={{ border: feeHeads.tc.active ? '2px solid #047857' : '1px solid #cbd5e1', background: feeHeads.tc.active ? '#f0fdf4' : '#fff', padding: '9px 12px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: 700, flex: 1 }}>
                    <input type="checkbox" checked={feeHeads.tc.active} onChange={() => toggleFeeHead('tc')} style={{ width: '17px', height: '17px', accentColor: '#047857' }} />
                    <span>ছাড়পত্র / টি.সি ফি</span>
                  </label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
                    <span style={{ fontSize: '13px', fontWeight: 700, color: '#64748b' }}>৳</span>
                    <input
                      type="number"
                      placeholder="টাকা লিখুন"
                      value={feeHeads.tc.amount}
                      onChange={e => setFeeHeadAmount('tc', e.target.value)}
                      style={{ width: '90px', padding: '6px 8px', borderRadius: '6px', border: feeHeads.tc.active ? '1.5px solid #047857' : '1px solid #cbd5e1', textAlign: 'right', fontWeight: 800, fontSize: '13px', background: '#fff' }}
                    />
                  </div>
                </div>

                {/* Dynamic Custom Fee Heads added by user */}
                {customFeeHeads.map(ch => {
                  const headState = feeHeads[ch.id] || { active: false, amount: '', label: ch.label };
                  return (
                    <div
                      key={ch.id}
                      style={{
                        border: headState.active ? '2px solid #047857' : '1px solid #cbd5e1',
                        background: headState.active ? '#f0fdf4' : '#fff',
                        padding: '9px 12px',
                        borderRadius: '8px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '8px'
                      }}
                    >
                      <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: 700, flex: 1, minWidth: 0 }}>
                        <input
                          type="checkbox"
                          checked={!!headState.active}
                          onChange={() => toggleFeeHead(ch.id)}
                          style={{ width: '17px', height: '17px', accentColor: '#047857', flexShrink: 0 }}
                        />
                        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={ch.label}>
                          {ch.label}
                        </span>
                      </label>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexShrink: 0 }}>
                        <button
                          type="button"
                          onClick={() => handleRenameCustomFeeHead(ch)}
                          title="খাতের নাম সম্পাদনা করুন"
                          style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '4px', padding: '2px 5px', fontSize: '11px', cursor: 'pointer' }}
                        >
                          ✏️
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteCustomFeeHead(ch)}
                          title="খাতটি মুছে ফেলুন"
                          style={{ background: '#fef2f2', border: '1px solid #fecaca', color: '#dc2626', borderRadius: '4px', padding: '2px 5px', fontSize: '11px', cursor: 'pointer' }}
                        >
                          🗑️
                        </button>
                        <span style={{ fontSize: '13px', fontWeight: 700, color: '#64748b', marginLeft: '2px' }}>৳</span>
                        <input
                          type="number"
                          placeholder="টাকা লিখুন"
                          value={headState.amount}
                          onChange={e => setFeeHeadAmount(ch.id, e.target.value)}
                          style={{ width: '84px', padding: '6px 8px', borderRadius: '6px', border: headState.active ? '1.5px solid #047857' : '1px solid #cbd5e1', textAlign: 'right', fontWeight: 800, fontSize: '13px', background: '#fff' }}
                        />
                      </div>
                    </div>
                  );
                })}

                {/* 11. নতুন খাত যুক্ত করার ব্যবস্থা (Add New Custom Fee Head) */}
                <div style={{
                  border: '1.5px dashed #059669',
                  background: '#f0fdf4',
                  padding: '10px 14px',
                  borderRadius: '8px',
                  gridColumn: '1 / -1',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px'
                }}>
                  <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
                    <span style={{ fontSize: '13px', fontWeight: 800, color: '#065f46', whiteSpace: 'nowrap' }}>
                      ➕ নতুন খাত যুক্ত করুন:
                    </span>
                    <input
                      ref={newCustomFeeInputRef}
                      type="text"
                      placeholder="নতুন খাতের নাম লিখুন (যেমন: বিজ্ঞানাগার চার্জ, আইসিটি ফি, লাইব্রেরি ফি, শিক্ষা সফর)"
                      value={newCustomFeeLabel}
                      onChange={e => setNewCustomFeeLabel(e.target.value)}
                      onKeyDown={e => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddCustomFeeHead();
                        }
                      }}
                      style={{ flex: '1 1 260px', padding: '7px 10px', borderRadius: '6px', border: '1px solid #86efac', fontSize: '12.5px', background: '#ffffff' }}
                    />
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <span style={{ fontSize: '13px', fontWeight: 700, color: '#065f46' }}>৳</span>
                      <input
                        type="number"
                        placeholder="টাকা (ঐচ্ছিক)"
                        value={newCustomFeeAmount}
                        onChange={e => setNewCustomFeeAmount(e.target.value)}
                        onKeyDown={e => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddCustomFeeHead();
                          }
                        }}
                        style={{ width: '110px', padding: '7px 8px', borderRadius: '6px', border: '1px solid #86efac', textAlign: 'right', fontWeight: 800, fontSize: '13px', background: '#ffffff' }}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={handleAddCustomFeeHead}
                      style={{
                        background: '#047857',
                        color: '#ffffff',
                        border: 'none',
                        padding: '8px 16px',
                        borderRadius: '6px',
                        fontSize: '12.5px',
                        fontWeight: 800,
                        cursor: 'pointer',
                        whiteSpace: 'nowrap'
                      }}
                    >
                      ➕ খাত যুক্ত করুন
                    </button>
                  </div>
                  {customFeeMsg && (
                    <div style={{ fontSize: '12px', fontWeight: 700, color: '#166534' }}>
                      {customFeeMsg}
                    </div>
                  )}
                </div>

              </div>
            </div>

            {/* 3. Billing Summary & Payment Submission (User Request Specification) */}
            <div style={{
              background: '#f8fafc', borderRadius: '12px', border: '2px solid #047857',
              padding: '20px', boxShadow: '0 4px 12px rgba(4,120,87,0.1)'
            }}>
              <h3 style={{ margin: '0 0 16px', fontSize: '16px', fontWeight: 800, color: '#047857', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span>💰</span> ৩. মোট পাওনা, মওকুফ ও পেমেন্ট গ্রহণ
              </h3>

              {studentPrevDueInfo.unsettledDue > 0 && (
                <div style={{
                  marginBottom: '14px',
                  padding: '12px 14px',
                  borderRadius: '10px',
                  background: includePrevDue ? '#fef2f2' : '#f8fafc',
                  border: includePrevDue ? '1.5px solid #ef4444' : '1px solid #cbd5e1',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '10px'
                }}>
                  <div>
                    <div style={{ fontSize: '13.5px', fontWeight: 800, color: '#b91c1c' }}>
                      ⚠️ পূর্বের অপরিশোধিত বকেয়া পাওয়া গেছে: {formatMoney(studentPrevDueInfo.unsettledDue)}
                    </div>
                    <div style={{ fontSize: '11.5px', color: '#7f1d1d', marginTop: '2px' }}>
                      {(studentPrevDueInfo.dueReceipts || []).length > 0
                        ? `পূর্বের রসিদ নং: ${studentPrevDueInfo.dueReceipts.map(d => d.receipt_no).join(', ')} • নতুন ফির সাথে স্বয়ংক্রিয়ভাবে যুক্ত হবে`
                        : 'পূর্বের রসিদের অবশিষ্ট বকেয়া নতুন হিসাবের সাথে স্বয়ংক্রিয়ভাবে যুক্ত হবে।'}
                    </div>
                  </div>
                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', cursor: 'pointer', fontSize: '12px', fontWeight: 800, color: '#991b1b', background: '#ffffff', padding: '6px 10px', borderRadius: '6px', border: '1px solid #fca5a5' }}>
                    <input
                      type="checkbox"
                      checked={includePrevDue}
                      onChange={e => setIncludePrevDue(e.target.checked)}
                      style={{ width: '16px', height: '16px', accentColor: '#dc2626' }}
                    />
                    <span>পূর্বের বকেয়া ({formatMoney(studentPrevDueInfo.unsettledDue)}) যুক্ত করুন</span>
                  </label>
                </div>
              )}

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '16px' }}>

                {/* মোট পাওনা */}
                <div style={{ background: '#ffffff', padding: '12px 14px', borderRadius: '8px', border: '1px solid #cbd5e1' }}>
                  <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#64748b', display: 'block', marginBottom: '4px' }}>
                    মোট পাওনা (Gross Due)
                  </label>
                  <div style={{ fontSize: '22px', fontWeight: 900, color: '#0f172a' }}>
                    {formatMoney(grossTotal)}
                  </div>
                  <small style={{ fontSize: '10.5px', color: '#64748b' }}>
                    বেতন ({formatMoney(tuitionEffectiveAmount)}) + অন্যান্য ({formatMoney(otherHeadsGrossTotal)}){carriedPrevDue > 0 ? ` + পূর্বের বকেয়া (${formatMoney(carriedPrevDue)})` : ''}
                  </small>
                </div>

                {/* ডিসকাউন্ট / মওকুফ */}
                <div style={{ background: '#fef3c7', padding: '12px 14px', borderRadius: '8px', border: '1px solid #fde68a' }}>
                  <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#92400e', display: 'block', marginBottom: '4px' }}>
                    ডিসকাউন্ট (প্রধান শিক্ষক কর্তৃক মওকুফ)
                  </label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <span style={{ fontSize: '14px', fontWeight: 700, color: '#92400e' }}>৳</span>
                    <input
                      type="number"
                      value={discountAmount}
                      onChange={e => setDiscountAmount(Math.max(0, Number(e.target.value) || 0))}
                      style={{ width: '100%', padding: '6px 8px', borderRadius: '6px', border: '1px solid #f59e0b', fontSize: '15px', fontWeight: 800, color: '#b45309' }}
                    />
                  </div>
                  <input
                    type="text"
                    value={discountReason}
                    onChange={e => setDiscountReason(e.target.value)}
                    placeholder="মওকুফের কারণ"
                    style={{ width: '100%', marginTop: '6px', padding: '4px 6px', borderRadius: '4px', border: '1px solid #fcd34d', fontSize: '11px' }}
                  />
                  {discountAmount > 0 && (() => {
                    const liveAlloc = allocateReceiptHeadDiscounts(
                      activeFeeItems.map(i => ({ name: i.label, amount: i.amount, is_free: i.is_free, note: i.note })),
                      discountAmount,
                      paidAmount,
                      grossTotal
                    );
                    return (
                      <div style={{ marginTop: '8px', padding: '6px 8px', background: '#fffbeb', borderRadius: '5px', border: '1px solid #fde68a', fontSize: '10.5px', color: '#92400e', lineHeight: 1.35 }}>
                        <div style={{ fontWeight: 800, display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '2px' }}>
                          <span>ℹ️</span> <b>মওকুফ খাতভিত্তিক সমন্বয়:</b>
                        </div>
                        <div>
                          {liveAlloc.summaryText ? `${liveAlloc.summaryText} (পরীক্ষার ফি সম্পূর্ণ অক্ষত)` : 'পরীক্ষার ফি থেকে কোনো মওকুফ হবে না'}
                        </div>
                      </div>
                    );
                  })()}
                </div>

                {/* গৃহীত টাকার পরিমাণ */}
                <div style={{ background: '#ecfdf5', padding: '12px 14px', borderRadius: '8px', border: '2px solid #059669' }}>
                  <label style={{ fontSize: '11.5px', fontWeight: 800, color: '#065f46', display: 'block', marginBottom: '4px' }}>
                    গৃহীত টাকার পরিমাণ (Net Paid)
                  </label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <span style={{ fontSize: '14px', fontWeight: 700, color: '#047857' }}>৳</span>
                    <input
                      type="number"
                      value={paidAmount}
                      onChange={e => setPaidAmount(Math.max(0, Number(e.target.value) || 0))}
                      style={{ width: '100%', padding: '6px 8px', borderRadius: '6px', border: '1.5px solid #047857', fontSize: '16px', fontWeight: 900, color: '#047857', background: '#fff' }}
                    />
                  </div>
                  <small style={{ fontSize: '10.5px', color: '#047857', fontWeight: 700 }}>
                    (মোট পাওনা - ডিসকাউন্ট)
                  </small>
                </div>

                {/* বকেয়া (যদি থাকে) */}
                <div style={{ background: dueAmount > 0 ? '#fee2e2' : '#ffffff', padding: '12px 14px', borderRadius: '8px', border: dueAmount > 0 ? '1.5px solid #ef4444' : '1px solid #cbd5e1' }}>
                  <label style={{ fontSize: '11.5px', fontWeight: 700, color: dueAmount > 0 ? '#991b1b' : '#64748b', display: 'block', marginBottom: '4px' }}>
                    অবশিষ্ট বকেয়া (Due Balance)
                  </label>
                  <div style={{ fontSize: '20px', fontWeight: 900, color: dueAmount > 0 ? '#b91c1c' : '#16a34a' }}>
                    {formatMoney(dueAmount)}
                  </div>
                  <small style={{ fontSize: '10.5px', color: dueAmount > 0 ? '#b91c1c' : '#16a34a', fontWeight: 600 }}>
                    {dueAmount > 0 ? '⚠️ পরবর্তী তারিখে প্রদেয়' : '✓ কোনো বকেয়া নেই'}
                  </small>
                </div>
              </div>

              {/* Payment Method, Date, and Collector Info */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px', marginBottom: '16px' }}>
                <div>
                  <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '3px' }}>পেমেন্ট মাধ্যম</label>
                  <select
                    value={paymentMethod}
                    onChange={e => setPaymentMethod(e.target.value)}
                    style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px', fontWeight: 600 }}
                  >
                    <option value="cash">💵 নগদ ক্যাশ (Cash)</option>
                    <option value="bkash">📱 বিকাশ (bKash)</option>
                    <option value="nagad">📱 নগদ (Nagad)</option>
                    <option value="rocket">📱 রকেট (Rocket)</option>
                    <option value="bank">🏦 ব্যাংক জমা / পে-অর্ডার</option>
                  </select>
                </div>

                <div>
                  <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '3px' }}>আদায়ের তারিখ</label>
                  <input
                    type="date"
                    value={receiptDate}
                    onChange={e => setReceiptDate(e.target.value)}
                    style={{ width: '100%', padding: '6px 8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12px' }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '3px' }}>
                    দায়িত্বপ্রাপ্ত শ্রেণি শিক্ষক (আদায়কারী)
                  </label>
                  <input
                    type="text"
                    value={receivedBy}
                    onChange={e => setReceivedBy(e.target.value)}
                    style={{ width: '100%', padding: '6px 8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12px', fontWeight: 700, color: '#064e3b' }}
                  />
                  <small style={{ color: '#047857', fontSize: '10.5px', display: 'block', marginTop: '2px', fontWeight: 600 }}>
                    ✓ শ্রেণি শিক্ষক: {curClassTeacher?.teacher_name} ({curClassTeacher?.class_name})
                  </small>
                </div>

                <div>
                  <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '3px' }}>মন্তব্য (ঐচ্ছিক)</label>
                  <input
                    type="text"
                    value={paymentRemarks}
                    onChange={e => setPaymentRemarks(e.target.value)}
                    placeholder="যেমন: পূর্ণ পরিশোধিত"
                    style={{ width: '100%', padding: '6px 8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12px' }}
                  />
                </div>
              </div>

              {/* Missing Receipts Detection & Gap Fill Assistance */}
              {(() => {
                const targetCls = selectedStudent ? selectedStudent.class_name : selectedClass;
                const missingList = getMissingReceiptSerials(targetCls, feeRecords);
                if (!missingList || !missingList.length) return null;
                return (
                  <div style={{
                    background: '#fffbeb', border: '1.5px solid #fde68a', borderRadius: '8px',
                    padding: '10px 14px', marginBottom: '12px', display: 'flex', flexDirection: 'column', gap: '6px'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
                      <span style={{ fontSize: '12.5px', fontWeight: 800, color: '#92400e', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span>⚠️</span> {getClassBnOrdinal(targetCls)} শ্রেণিতে পূর্বে বাদ পড়া মিসিং রশিদ সনাক্ত হয়েছে ({missingList.length} টি):
                      </span>
                      {customReceiptNo && (
                        <button
                          type="button"
                          onClick={() => setCustomReceiptNo('')}
                          style={{ background: '#f1f5f9', color: '#475569', border: '1px solid #cbd5e1', borderRadius: '5px', padding: '3px 8px', fontSize: '11px', fontWeight: 700, cursor: 'pointer' }}
                        >
                          ✕ স্বাভাবিক ক্রমিকে ফেরত যান
                        </button>
                      )}
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '6px' }}>
                      <span style={{ fontSize: '11.5px', color: '#78350f', fontWeight: 600 }}>এক-ক্লিকে মিসিং রশিদটি এন্ট্রি করতে চাপুন:</span>
                      {missingList.map(m => {
                        const isSelected = customReceiptNo === m.receiptNo;
                        return (
                          <button
                            key={m.num}
                            type="button"
                            onClick={() => setCustomReceiptNo(isSelected ? '' : m.receiptNo)}
                            style={{
                              background: isSelected ? '#b45309' : '#ffffff',
                              color: isSelected ? '#ffffff' : '#b45309',
                              border: isSelected ? '1.5px solid #92400e' : '1px solid #f59e0b',
                              borderRadius: '6px',
                              padding: '4px 10px',
                              fontSize: '12px',
                              fontWeight: 800,
                              cursor: 'pointer',
                              boxShadow: isSelected ? '0 2px 4px rgba(180,83,9,0.3)' : '0 1px 2px rgba(0,0,0,0.05)',
                              transition: 'all 0.15s ease'
                            }}
                            title={`রশিদ নং ${m.receiptNo} দিয়ে আদায় এন্ট্রি করুন`}
                          >
                            {isSelected ? '✓ ' : ''}{m.receiptNo.split('/').pop()} পূরণ
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}

              {/* Submit Payment Button & Next Receipt No Badge */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                <div style={{
                  display: 'inline-flex', alignItems: 'center', gap: '8px',
                  background: customReceiptNo ? '#fef3c7' : '#ecfdf5',
                  padding: '6px 14px', borderRadius: '8px',
                  border: customReceiptNo ? '1.5px solid #f59e0b' : '1.5px solid #a7f3d0'
                }}>
                  <span style={{ fontSize: '12px', color: customReceiptNo ? '#92400e' : '#065f46', fontWeight: 700 }}>
                    🧾 {customReceiptNo ? 'নির্বাচিত মিসিং রশিদ নং:' : 'প্রস্তুতকৃত রশিদ নং:'}
                  </span>
                  <span style={{ fontFamily: 'monospace', fontWeight: 900, color: customReceiptNo ? '#b45309' : '#047857', fontSize: '14px' }}>
                    {customReceiptNo || generateClassReceiptNo(selectedStudent ? selectedStudent.class_name : selectedClass, feeRecords)}
                  </span>
                  {customReceiptNo && (
                    <button
                      type="button"
                      onClick={() => setCustomReceiptNo('')}
                      style={{ background: 'transparent', border: 'none', color: '#b91c1c', cursor: 'pointer', fontSize: '12px', fontWeight: 900, padding: 0 }}
                      title="স্বাভাবিক ক্রমিকে ফেরত যান"
                    >
                      ✕
                    </button>
                  )}
                </div>
                <button
                  type="button"
                  onClick={handleCollectPayment}
                  style={{
                    background: 'linear-gradient(135deg, #059669 0%, #047857 100%)',
                    color: '#ffffff', border: 'none', padding: '12px 28px', borderRadius: '8px',
                    fontSize: '15px', fontWeight: 800, cursor: 'pointer',
                    boxShadow: '0 4px 12px rgba(4,120,87,0.3)',
                    display: 'inline-flex', alignItems: 'center', gap: '8px', transition: 'all 0.15s ease'
                  }}
                >
                  <span>💳</span> পেমেন্ট নিন ও মানি রিসিট প্রিন্ট করুন
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB 1B: 12-MONTH CLASS COLUMNAR FEE LEDGER                */}
      {/* ========================================================= */}
      {activeTab === 'ledger' && (
        <ClassColumnarFeeLedger
          students={students}
          feeRecords={feeRecords}
          selectedSessionYear={selectedSessionYear}
          matchesFinanceSessionYear={matchesFinanceSessionYear}
          isCoAdmin={isCoAdmin}
          assignedClass={assignedClass}
          classTeachers={classTeachers}
          classRates={classRates}
          customFeeHeads={customFeeHeads}
          schoolInfo={MOCK_SCHOOL}
          onCollectForStudent={handleCollectForStudent}
          getStudentDepartment={getStudentDepartment}
        />
      )}

      {/* ========================================================= */}
      {/* TAB 2: FEE COLLECTION HISTORY & RECEIPTS                  */}
      {/* ========================================================= */}
      {activeTab === 'receipts' && (
        <div style={{ background: '#fff', borderRadius: '12px', border: '1px solid #cbd5e1', padding: '20px', boxShadow: '0 2px 6px rgba(0,0,0,0.04)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '16px' }}>
            <div>
              <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 800, color: '#047857' }}>
                🧾 শিক্ষার্থী ফি আদায়ের ইতিহাস ও মানি রিসিট
              </h3>
              <small style={{ color: '#64748b' }}>A4 Landscape এ যে কোন ২ জন শিক্ষার্থীর মানি রিসিট একসাথে অথবা একক শিক্ষার্থীর ডুপ্লিকেট রসিদ প্রিন্ট করুন</small>
            </div>
            <span style={{ background: '#ecfdf5', color: '#047857', padding: '6px 14px', borderRadius: '20px', fontSize: '12.5px', fontWeight: 700 }}>
              মোট আদায়কৃত রসিদ: {toBnDigits(displayedFeeRecords.length)} টি
            </span>
          </div>

          {/* Quick Dual Student Selector Panel for A4 Landscape Printing */}
          <div style={{
            background: 'linear-gradient(135deg, #f0fdf4 0%, #ecfdf5 100%)',
            border: '1.5px solid #059669',
            borderRadius: '10px',
            padding: '14px 18px',
            marginBottom: '18px',
            boxShadow: '0 2px 8px rgba(5,150,105,0.08)'
          }}>
            <div style={{ fontWeight: 800, fontSize: '13.5px', color: '#065f46', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span>👥</span> যে কোন ২ জন শিক্ষার্থীর মানি রিসিট একসাথে এক পাতায় প্রিন্ট (A4 Landscape):
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr)) auto', gap: '12px', alignItems: 'flex-end' }}>
              <div>
                <label style={{ fontSize: '11px', fontWeight: 700, color: '#047857', display: 'block', marginBottom: '3px' }}>
                  ১ম শিক্ষার্থী (বাম পাশের রসিদ):
                </label>
                <select
                  value={pairStudent1}
                  onChange={e => setPairStudent1(e.target.value)}
                  style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1.5px solid #059669', fontSize: '12px', fontWeight: 700, background: '#fff' }}
                >
                  <option value="">-- ১ম শিক্ষার্থী নির্বাচন করুন --</option>
                  {displayedFeeRecords.map(r => (
                    <option key={'p1-' + r.id} value={r.id}>
                      রোল {toBnDigits(r.roll_no)} - {r.student_name} ({getClassBnOrdinal(r.class_name)}, {r.receipt_no})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ fontSize: '11px', fontWeight: 700, color: '#047857', display: 'block', marginBottom: '3px' }}>
                  ২য় শিক্ষার্থী (ডান পাশের রসিদ):
                </label>
                <select
                  value={pairStudent2}
                  onChange={e => setPairStudent2(e.target.value)}
                  style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1.5px solid #059669', fontSize: '12px', fontWeight: 700, background: '#fff' }}
                >
                  <option value="">-- ২য় শিক্ষার্থী নির্বাচন করুন --</option>
                  {displayedFeeRecords.map(r => (
                    <option key={'p2-' + r.id} value={r.id}>
                      রোল {toBnDigits(r.roll_no)} - {r.student_name} ({getClassBnOrdinal(r.class_name)}, {r.receipt_no})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => {
                    const r1 = feeRecords.find(x => x.id === pairStudent1) || (feeRecords[0] || null);
                    const r2 = feeRecords.find(x => x.id === pairStudent2) || (feeRecords[1] || r1);
                    if (!r1) {
                      alert('অনুগ্রহ করে শিক্ষার্থী নির্বাচন করুন।');
                      return;
                    }
                    handlePrintReceipt(r1, r2);
                  }}
                  style={{
                    background: 'linear-gradient(135deg, #059669 0%, #047857 100%)',
                    color: '#fff',
                    border: 'none',
                    padding: '8px 18px',
                    borderRadius: '6px',
                    fontSize: '13px',
                    fontWeight: 800,
                    cursor: 'pointer',
                    boxShadow: '0 2px 6px rgba(4,120,87,0.3)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    whiteSpace: 'nowrap'
                  }}
                >
                  🖨️ ২ জনের রিসিট প্রিন্ট করুন
                </button>
              </div>
            </div>

            {/* If 2 receipts are checked from table */}
            {selectedReceiptIds.length === 2 && (
              <div style={{
                marginTop: '12px',
                padding: '8px 12px',
                background: '#dcfce7',
                border: '1px solid #86efac',
                borderRadius: '6px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '8px'
              }}>
                <div style={{ fontSize: '12.5px', color: '#166534', fontWeight: 700 }}>
                  ✓ তালিকা থেকে ২ জন শিক্ষার্থী নির্বাচিত:
                  <span style={{ marginLeft: '4px', textDecoration: 'underline' }}>
                    {feeRecords.find(x => x.id === selectedReceiptIds[0])?.student_name}
                  </span> ও
                  <span style={{ marginLeft: '4px', textDecoration: 'underline' }}>
                    {feeRecords.find(x => x.id === selectedReceiptIds[1])?.student_name}
                  </span>
                </div>
                <div style={{ display: 'flex', gap: '6px' }}>
                  <button
                    type="button"
                    onClick={() => {
                      const r1 = feeRecords.find(x => x.id === selectedReceiptIds[0]);
                      const r2 = feeRecords.find(x => x.id === selectedReceiptIds[1]);
                      if (r1 && r2) handlePrintReceipt(r1, r2);
                    }}
                    style={{
                      background: '#047857',
                      color: '#fff',
                      border: 'none',
                      padding: '5px 14px',
                      borderRadius: '5px',
                      fontSize: '12px',
                      fontWeight: 800,
                      cursor: 'pointer'
                    }}
                  >
                    🖨️ নির্বাচিত ২ জন এক পাতায় প্রিন্ট
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedReceiptIds([])}
                    style={{
                      background: '#f8fafc',
                      color: '#64748b',
                      border: '1px solid #cbd5e1',
                      padding: '5px 10px',
                      borderRadius: '5px',
                      fontSize: '11px',
                      fontWeight: 600,
                      cursor: 'pointer'
                    }}
                  >
                    বাতিল
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Class-wise Bulk Print & PDF Bar */}
          {(() => {
            const availableClasses = assignedClass ? [assignedClass] : ['6', '7', '8', '9', '10'];
            const getClassOrderedReceipts = (clsCode) => {
              let subset = clsCode === 'all'
                ? [...displayedFeeRecords]
                : displayedFeeRecords.filter(r => normalizeClass(r.class_name) === clsCode);
              const classRank = { '6': 6, '7': 7, '8': 8, '9': 9, '10': 10 };
              return subset.sort((a, b) => {
                if (clsCode === 'all') {
                  const ca = classRank[normalizeClass(a.class_name)] || 99;
                  const cb = classRank[normalizeClass(b.class_name)] || 99;
                  if (ca !== cb) return ca - cb;
                }
                const sA = parseReceiptSequence(a.receipt_no || a.receiptNo);
                const sB = parseReceiptSequence(b.receipt_no || b.receiptNo);
                return receiptSortOrder === 'desc' ? (sB - sA) : (sA - sB);
              });
            };
            const activeClassList = getClassOrderedReceipts(receiptFilterClass);
            const activeClassLabel = receiptFilterClass === 'all'
              ? 'সকল শ্রেণির সকল মানি রিসিট'
              : `${getClassBnOrdinal(receiptFilterClass)} শ্রেণির সকল মানি রিসিট`;

            return (
              <div style={{
                background: 'linear-gradient(135deg, #eff6ff 0%, #f0f9ff 100%)',
                border: '1.5px solid #0284c7',
                borderRadius: '10px',
                padding: '12px 16px',
                marginBottom: '16px',
                boxShadow: '0 2px 6px rgba(2,132,199,0.08)'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '10px' }}>
                  <div style={{ fontWeight: 800, fontSize: '13px', color: '#0369a1', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span>📚</span> শ্রেণিভিত্তিক সকল মানি রিসিট প্রিন্ট / PDF (A4 Landscape — প্রতি পাতায় ২টি করে):
                  </div>
                  <button
                    type="button"
                    data-testid="print-class-receipts-btn"
                    disabled={activeClassList.length === 0}
                    onClick={() => handlePrintReceiptsBulk(activeClassList, activeClassLabel)}
                    style={{
                      background: activeClassList.length > 0 ? 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)' : '#94a3b8',
                      color: '#fff',
                      border: 'none',
                      padding: '7px 14px',
                      borderRadius: '6px',
                      fontSize: '12px',
                      fontWeight: 800,
                      cursor: activeClassList.length > 0 ? 'pointer' : 'not-allowed',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      boxShadow: activeClassList.length > 0 ? '0 2px 6px rgba(2,132,199,0.28)' : 'none'
                    }}
                    title="নির্বাচিত শ্রেণির সকল রশিদ একত্রে প্রিন্ট বা PDF ডাউনলোড করুন"
                  >
                    🖨️ {receiptFilterClass === 'all' ? 'সকল শ্রেণির রশিদ' : `${getClassBnOrdinal(receiptFilterClass)} শ্রেণির রশিদ`} প্রিন্ট / 📥 PDF ({toBnDigits(activeClassList.length)} টি)
                  </button>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '7px', alignItems: 'center' }}>
                  <span style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569', marginRight: '2px' }}>
                    এক-ক্লিকে শ্রেণি অনুযায়ী প্রিন্ট / PDF:
                  </span>
                  {availableClasses.map(cls => {
                    const clsList = getClassOrderedReceipts(cls);
                    const isActive = receiptFilterClass === cls;
                    const clsBn = getClassBnOrdinal(cls);
                    return (
                      <button
                        key={'bulk-cls-' + cls}
                        type="button"
                        data-testid={`bulk-print-class-${cls}`}
                        disabled={clsList.length === 0}
                        onClick={() => {
                          setReceiptFilterClass(cls);
                          handlePrintReceiptsBulk(clsList, `${clsBn} শ্রেণির সকল মানি রিসিট`);
                        }}
                        style={{
                          background: clsList.length === 0 ? '#f1f5f9' : (isActive ? '#0369a1' : '#fff'),
                          color: clsList.length === 0 ? '#94a3b8' : (isActive ? '#fff' : '#0369a1'),
                          border: clsList.length === 0 ? '1px solid #e2e8f0' : '1.5px solid #0284c7',
                          padding: '5px 11px',
                          borderRadius: '6px',
                          fontSize: '11.5px',
                          fontWeight: 800,
                          cursor: clsList.length > 0 ? 'pointer' : 'not-allowed',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px'
                        }}
                        title={clsList.length > 0 ? `${clsBn} শ্রেণির সকল ${toBnDigits(clsList.length)}টি রশিদ একসাথে প্রিন্ট / PDF করুন` : `${clsBn} শ্রেণিতে কোনো রশিদ নেই`}
                      >
                        🖨️ {clsBn} ({toBnDigits(clsList.length)})
                      </button>
                    );
                  })}
                  {!assignedClass && (
                    <button
                      type="button"
                      data-testid="bulk-print-class-all"
                      disabled={displayedFeeRecords.length === 0}
                      onClick={() => {
                        setReceiptFilterClass('all');
                        handlePrintReceiptsBulk(getClassOrderedReceipts('all'), 'সকল শ্রেণির সকল মানি রিসিট');
                      }}
                      style={{
                        background: receiptFilterClass === 'all' ? '#0f766e' : '#f0fdfa',
                        color: receiptFilterClass === 'all' ? '#fff' : '#0f766e',
                        border: '1.5px solid #0d9488',
                        padding: '5px 11px',
                        borderRadius: '6px',
                        fontSize: '11.5px',
                        fontWeight: 800,
                        cursor: displayedFeeRecords.length > 0 ? 'pointer' : 'not-allowed'
                      }}
                    >
                      📥 সকল শ্রেণি একসাথে ({toBnDigits(displayedFeeRecords.length)})
                    </button>
                  )}
                </div>
              </div>
            );
          })()}

          {/* Search, Filter & Management Bar */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '10px',
            marginBottom: '14px',
            background: '#f8fafc',
            padding: '10px 14px',
            borderRadius: '8px',
            border: '1px solid #e2e8f0'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', flex: '1 1 320px' }}>
              <div style={{ position: 'relative', flex: '1 1 220px' }}>
                <input
                  type="text"
                  placeholder="🔍 শিক্ষার্থী নাম, রোল বা রশিদ নং দিয়ে খুঁজুন..."
                  value={receiptSearchQuery}
                  onChange={e => setReceiptSearchQuery(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '7px 12px 7px 30px',
                    borderRadius: '6px',
                    border: '1px solid #cbd5e1',
                    fontSize: '12px'
                  }}
                />
                <span style={{ position: 'absolute', left: '10px', top: '7px', fontSize: '12px', color: '#94a3b8' }}>🔍</span>
              </div>

              <select
                value={receiptFilterClass}
                onChange={e => setReceiptFilterClass(e.target.value)}
                style={{
                  padding: '7px 10px',
                  borderRadius: '6px',
                  border: '1px solid #cbd5e1',
                  fontSize: '12px',
                  background: '#fff',
                  fontWeight: 600
                }}
              >
                <option value="all">সকল শ্রেণির রসিদ</option>
                <option value="6">৬ষ্ঠ শ্রেণি</option>
                <option value="7">৭ম শ্রেণি</option>
                <option value="8">৮ম শ্রেণি</option>
                <option value="9">৯ম শ্রেণি</option>
                <option value="10">১০ম শ্রেণি</option>
              </select>

              <button
                type="button"
                onClick={() => setReceiptSortOrder(prev => prev === 'asc' ? 'desc' : 'asc')}
                style={{
                  background: receiptSortOrder === 'asc' ? '#ecfdf5' : '#eff6ff',
                  color: receiptSortOrder === 'asc' ? '#047857' : '#1d4ed8',
                  border: receiptSortOrder === 'asc' ? '1.5px solid #059669' : '1.5px solid #3b82f6',
                  padding: '6px 12px',
                  borderRadius: '6px',
                  fontSize: '12px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px'
                }}
                title="রশিদ সিরিয়াল অনুযায়ী সাজান (১ ➔ ৪০ অথবা ৪০ ➔ ১)"
              >
                ↕️ ক্রমিক: {receiptSortOrder === 'asc' ? '১ ➔ ৪০ (সোজা)' : '৪০ ➔ ১ (উল্টো)'}
              </button>

              {(receiptSearchQuery || receiptFilterClass !== 'all') && (
                <button
                  type="button"
                  onClick={() => { setReceiptSearchQuery(''); setReceiptFilterClass('all'); }}
                  style={{
                    background: '#f1f5f9',
                    border: '1px solid #cbd5e1',
                    padding: '6px 10px',
                    borderRadius: '5px',
                    fontSize: '11px',
                    cursor: 'pointer',
                    color: '#64748b'
                  }}
                >
                  রিসেট ফিল্টার
                </button>
              )}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <button
                type="button"
                onClick={() => {
                  if (feeRecords.length === 0) {
                    alert('বর্তমানে কোনো রসিদ নেই। তালিকা ইতিমধ্যে সম্পূর্ণ খালি।');
                    return;
                  }
                  if (window.confirm('⚠️ সতর্কতা:\nআপনি কি সকল আদায়ের রসিদ ও জমা খতিয়ান মুছে সম্পূর্ণ নতুন করে শুরু করতে চান?\n\n(এর ফলে বিদ্যমান সকল ফি রসিদ ও জমা চালান মুছে যাবে)')) {
                    setFeeRecords([]);
                    setFeeDeposits([]);
                    setSelectedReceiptIds([]);
                    setSelectedReceiptIdsForDeposit([]);
                    localStorage.removeItem('magra_finance_fees');
                    localStorage.removeItem('magra_finance_deposits');
                    setIncomes(prev => prev.filter(x => !x.is_auto_deposit));
                    setSubmitMsg('✓ সকল ডিফল্ট ও টেস্ট আদায় মুছে ফেলা হয়েছে। এখন আপনি নতুন করে রসিদ এন্ট্রি করতে পারেন।');
                    setTimeout(() => setSubmitMsg(''), 4500);
                  }
                }}
                style={{
                  background: '#fee2e2',
                  color: '#b91c1c',
                  border: '1px solid #fca5a5',
                  padding: '6px 12px',
                  borderRadius: '6px',
                  fontSize: '11.5px',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
                title="ভুলবশত তৈরি হওয়া সকল টেস্ট রসিদ একসাথে পরিষ্কার করুন"
              >
                🗑️ সকল আদায় খতিয়ান পরিষ্কার করুন
              </button>
            </div>
          </div>

          <div className="table-wrap" style={{ overflowX: 'auto', border: '1px solid #e2e8f0', borderRadius: '8px' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
              <thead>
                <tr style={{ background: '#f8fafc', borderBottom: '2px solid #cbd5e1' }}>
                  <th style={{ padding: '10px 6px', textAlign: 'center', width: '38px' }}>
                    <span title="২ জন সিলেক্ট করুন" style={{ fontSize: '11px' }}>সিলেক্ট</span>
                  </th>
                  <th style={{ padding: '10px 8px', textAlign: 'center', width: '45px' }}>ক্র.</th>
                  <th
                    style={{ padding: '10px 10px', textAlign: 'left', width: '150px', cursor: 'pointer', userSelect: 'none' }}
                    onClick={() => setReceiptSortOrder(prev => prev === 'asc' ? 'desc' : 'asc')}
                    title="রশিদ সিরিয়াল অনুযায়ী সাজাতে ক্লিক করুন"
                  >
                    রশিদ নং <span style={{ color: '#047857', fontSize: '11px', fontWeight: 800 }}>{receiptSortOrder === 'asc' ? '▲ (১➔৪০)' : '▼ (৪০➔১)'}</span>
                  </th>
                  <th style={{ padding: '10px 8px', textAlign: 'center', width: '90px' }}>তারিখ</th>
                  <th style={{ padding: '10px 10px', textAlign: 'left' }}>শিক্ষার্থীর নাম</th>
                  <th style={{ padding: '10px 8px', textAlign: 'center', width: '70px' }}>শ্রেণি</th>
                  <th style={{ padding: '10px 8px', textAlign: 'center', width: '60px' }}>রোল</th>
                  <th style={{ padding: '10px 8px', textAlign: 'right', width: '90px' }}>মোট পাওনা</th>
                  <th style={{ padding: '10px 8px', textAlign: 'right', width: '80px' }}>মওকুফ</th>
                  <th style={{ padding: '10px 8px', textAlign: 'right', width: '95px' }}>আদায়কৃত টাকা</th>
                  <th style={{ padding: '10px 8px', textAlign: 'right', width: '80px' }}>বকেয়া</th>
                  <th style={{ padding: '10px 8px', textAlign: 'center', minWidth: '190px' }}>কাজ / রসিদ</th>
                </tr>
              </thead>
              <tbody>
                {filteredReceipts.map((r, idx) => (
                  <tr key={r.id} style={{ borderBottom: '1px solid #f1f5f9', background: selectedReceiptIds.includes(r.id) ? '#ecfdf5' : (idx % 2 === 0 ? '#fff' : '#fcfdfe') }}>
                    <td style={{ textAlign: 'center', padding: '8px 4px' }}>
                      <input
                        type="checkbox"
                        checked={selectedReceiptIds.includes(r.id)}
                        onChange={() => {
                          setSelectedReceiptIds(prev => {
                            if (prev.includes(r.id)) {
                              return prev.filter(x => x !== r.id);
                            } else {
                              if (prev.length >= 2) {
                                return [prev[1], r.id];
                              }
                              return [...prev, r.id];
                            }
                          });
                        }}
                        style={{ width: '16px', height: '16px', cursor: 'pointer', accentColor: '#047857' }}
                        title="এক পাতায় প্রিন্টের জন্য ২ জন শিক্ষার্থী নির্বাচন করুন"
                      />
                    </td>
                    <td style={{ textAlign: 'center', padding: '8px 4px', fontWeight: 600, color: '#64748b' }}>{toBnDigits(idx + 1)}</td>
                    <td style={{ padding: '8px 10px', fontFamily: 'monospace', fontWeight: 700, color: '#0369a1' }}>{r.receipt_no}</td>
                    <td style={{ textAlign: 'center', padding: '8px 8px' }}>{formatDateBn(r.date)}</td>
                    <td style={{ padding: '8px 10px' }}>
                      <strong style={{ color: '#0f172a' }}>{r.student_name}</strong>
                      {r.is_stipend && <span style={{ marginLeft: '6px', background: '#dcfce7', color: '#166534', fontSize: '10px', padding: '1px 5px', borderRadius: '3px', fontWeight: 700 }}>উপবৃত্তি</span>}
                      {r.is_scholarship && <span style={{ marginLeft: '6px', background: '#fef3c7', color: '#b45309', fontSize: '10px', padding: '1px 5px', borderRadius: '3px', fontWeight: 700 }}>মেধাবৃত্তি</span>}
                    </td>
                    <td style={{ textAlign: 'center', padding: '8px 8px' }}>{toBnDigits(r.class_name)}ম</td>
                    <td style={{ textAlign: 'center', padding: '8px 8px', fontWeight: 700 }}>{toBnDigits(r.roll_no)}</td>
                    <td style={{ textAlign: 'right', padding: '8px 8px' }}>{formatMoney(r.gross_total)}</td>
                    <td style={{ textAlign: 'right', padding: '8px 8px', color: '#b45309' }}>{r.discount > 0 ? formatMoney(r.discount) : '—'}</td>
                    <td style={{ textAlign: 'right', padding: '8px 8px', fontWeight: 700, color: '#047857' }}>{formatMoney(r.paid_amount)}</td>
                    <td style={{ textAlign: 'right', padding: '8px 8px', color: r.due_amount > 0 ? '#dc2626' : '#64748b', fontWeight: r.due_amount > 0 ? 700 : 400 }}>
                      {r.due_amount > 0 ? formatMoney(r.due_amount) : '০'}
                    </td>
                    <td style={{ textAlign: 'center', padding: '8px 8px', whiteSpace: 'nowrap' }}>
                      <button
                        type="button"
                        onClick={() => handlePrintReceipt(r)}
                        style={{
                          background: '#047857', color: '#fff', border: 'none', padding: '4px 8px',
                          borderRadius: '5px', fontSize: '11px', fontWeight: 700, cursor: 'pointer',
                          display: 'inline-flex', alignItems: 'center', gap: '3px', marginRight: '4px'
                        }}
                        title="A4 Landscape এ ডুপ্লিকেট ২ কপি প্রিন্ট করুন"
                      >
                        🖨️ প্রিন্ট
                      </button>

                      <button
                        type="button"
                        onClick={() => handleEditReceipt(r)}
                        style={{
                          background: '#0284c7', color: '#fff', border: 'none', padding: '4px 8px',
                          borderRadius: '5px', fontSize: '11px', fontWeight: 700, cursor: 'pointer',
                          display: 'inline-flex', alignItems: 'center', gap: '3px', marginRight: '4px'
                        }}
                        title="রশিদ ও আদায়ের তথ্য সম্পাদনা / সংশোধন করুন"
                      >
                        ✏️ এডিট
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteReceipt(r)}
                        style={{
                          background: '#dc2626', color: '#fff', border: 'none', padding: '4px 8px',
                          borderRadius: '5px', fontSize: '11px', fontWeight: 700, cursor: 'pointer',
                          display: 'inline-flex', alignItems: 'center', gap: '3px', marginRight: '4px'
                        }}
                        title="ভুল এন্ট্রি হলে এই রসিদটি সম্পূর্ণ মুছে ফেলুন"
                      >
                        🗑️ ডিলিট
                      </button>

                      {!r.deposit_id ? (
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedReceiptIdsForDeposit([r.id]);
                            setActiveTab('deposit_history');
                            setDepositSubView('create');
                            setDepositPendingFilterDate('all');
                          }}
                          style={{
                            background: '#ecfdf5', color: '#047857', border: '1px solid #a7f3d0', padding: '4px 8px',
                            borderRadius: '5px', fontSize: '11px', fontWeight: 700, cursor: 'pointer',
                            display: 'inline-flex', alignItems: 'center', gap: '3px'
                          }}
                          title="এই রসিদের টাকা অফিস সহকারীর নিকট জমা প্রদান ফর্মে যুক্ত করুন"
                        >
                          🏦 জমা দিন
                        </button>
                      ) : (
                        <span style={{ background: '#f0fdf4', color: '#166534', border: '1px solid #bbf7d0', padding: '3px 7px', borderRadius: '4px', fontSize: '10px', fontWeight: 700 }}>
                          ✓ জমাকৃত
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
                {!filteredReceipts.length && (
                  <tr>
                    <td colSpan="12" style={{ textAlign: 'center', padding: '32px 16px', color: '#64748b' }}>
                      <div style={{ fontSize: '14.5px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                        {receiptSearchQuery || receiptFilterClass !== 'all' ? '🔍 অনুসন্ধানে কোনো রসিদ পাওয়া যায়নি।' : '🧾 এখনো কোনো শিক্ষার্থী ফি আদায়ের রেকর্ড নেই।'}
                      </div>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>
                        {receiptSearchQuery || receiptFilterClass !== 'all' ? 'অনুগ্রহ করে অনুসন্ধানের শব্দ বা শ্রেণি ফিল্টার পরিবর্তন করুন।' : 'উপরে "💵 শিক্ষার্থী ফি আদায় (Billing)" ফিচারে গিয়ে ফি আদায় সম্পন্ন করলে এখানে নতুন রসিদ যুক্ত হবে। ভুল হলে আপনি যেকোনো সময় এডিট বা ডিলিট করতে পারবেন।'}
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* ========================================================= */}
          {/* MODAL: EDIT FEE RECEIPT (রশিদ ও আদায় তথ্য সম্পাদনা)       */}
          {/* ========================================================= */}
          {editingReceipt && (
            <div style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(15, 23, 42, 0.65)',
              zIndex: 9999,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '16px',
              backdropFilter: 'blur(3px)',
              overflowY: 'auto'
            }}>
              <div style={{
                background: '#ffffff',
                borderRadius: '12px',
                border: '2px solid #047857',
                boxShadow: '0 10px 30px rgba(0,0,0,0.25)',
                width: '100%',
                maxWidth: '680px',
                maxHeight: '90vh',
                overflowY: 'auto',
                padding: '20px'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1.5px solid #e2e8f0', paddingBottom: '10px', marginBottom: '14px' }}>
                  <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 800, color: '#047857', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span>✏️</span> শিক্ষার্থী ফি আদায় ও রসিদ তথ্য সংশোধন
                  </h3>
                  <button
                    type="button"
                    onClick={() => setEditingReceipt(null)}
                    style={{ background: '#f1f5f9', border: 'none', borderRadius: '50%', width: '28px', height: '28px', cursor: 'pointer', fontWeight: 800, color: '#64748b' }}
                  >
                    ✕
                  </button>
                </div>

                <form onSubmit={handleSaveEditedReceipt} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  {/* Row 1: Receipt Number, Date, Payment Method */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '10px' }}>
                    <div>
                      <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '3px' }}>রশিদ নং *</label>
                      <input
                        type="text"
                        value={editingReceipt.receipt_no || ''}
                        onChange={e => setEditingReceipt({ ...editingReceipt, receipt_no: e.target.value })}
                        required
                        style={{ width: '100%', padding: '7px 9px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12px', fontWeight: 700, fontFamily: 'monospace' }}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '3px' }}>আদায়ের তারিখ *</label>
                      <input
                        type="date"
                        value={editingReceipt.date || ''}
                        onChange={e => setEditingReceipt({ ...editingReceipt, date: e.target.value })}
                        required
                        style={{ width: '100%', padding: '7px 9px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12px' }}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '3px' }}>পরিশোধ মাধ্যম</label>
                      <select
                        value={editingReceipt.payment_method || 'cash'}
                        onChange={e => setEditingReceipt({ ...editingReceipt, payment_method: e.target.value })}
                        style={{ width: '100%', padding: '7px 8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12px', background: '#fff' }}
                      >
                        <option value="cash">নগদ ক্যাশ (Cash)</option>
                        <option value="bkash">বিকাশ (bKash)</option>
                        <option value="nagad">নগদ (Nagad)</option>
                        <option value="rocket">রকেট (Rocket)</option>
                        <option value="bank">ব্যাংক (Bank)</option>
                      </select>
                    </div>
                  </div>

                  {/* Row 2: Student Details */}
                  <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                    <div style={{ fontSize: '11.5px', fontWeight: 700, color: '#047857', marginBottom: '8px' }}>👨‍🎓 শিক্ষার্থীর পরিচিতি</div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '10px' }}>
                      <div style={{ gridColumn: 'span 2' }}>
                        <label style={{ fontSize: '11px', fontWeight: 600, color: '#64748b', display: 'block', marginBottom: '3px' }}>শিক্ষার্থীর নাম *</label>
                        <input
                          type="text"
                          value={editingReceipt.student_name || ''}
                          onChange={e => setEditingReceipt({ ...editingReceipt, student_name: e.target.value })}
                          required
                          style={{ width: '100%', padding: '6px 9px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12px', fontWeight: 700 }}
                        />
                      </div>
                      <div>
                        <label style={{ fontSize: '11px', fontWeight: 600, color: '#64748b', display: 'block', marginBottom: '3px' }}>শ্রেণি *</label>
                        <input
                          type="text"
                          value={editingReceipt.class_name || ''}
                          onChange={e => setEditingReceipt({ ...editingReceipt, class_name: e.target.value })}
                          required
                          style={{ width: '100%', padding: '6px 9px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12px' }}
                        />
                      </div>
                      <div>
                        <label style={{ fontSize: '11px', fontWeight: 600, color: '#64748b', display: 'block', marginBottom: '3px' }}>রোল নম্বর *</label>
                        <input
                          type="text"
                          value={editingReceipt.roll_no || ''}
                          onChange={e => setEditingReceipt({ ...editingReceipt, roll_no: e.target.value })}
                          required
                          style={{ width: '100%', padding: '6px 9px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12px', fontWeight: 700 }}
                        />
                      </div>
                      <div>
                        <label style={{ fontSize: '11px', fontWeight: 600, color: '#64748b', display: 'block', marginBottom: '3px' }}>শাখা</label>
                        <input
                          type="text"
                          value={editingReceipt.section || ''}
                          onChange={e => setEditingReceipt({ ...editingReceipt, section: e.target.value })}
                          style={{ width: '100%', padding: '6px 9px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12px' }}
                        />
                      </div>
                      <div>
                        <label style={{ fontSize: '11px', fontWeight: 600, color: '#64748b', display: 'block', marginBottom: '3px' }}>বিভাগ / গ্রুপ</label>
                        <input
                          type="text"
                          value={editingReceipt.group || ''}
                          onChange={e => setEditingReceipt({ ...editingReceipt, group: e.target.value })}
                          placeholder="যেমন: বিজ্ঞান / সাধারণ"
                          style={{ width: '100%', padding: '6px 9px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12px' }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Row 3: Fee Items List */}
                  <div style={{ background: '#fdfefe', padding: '12px', borderRadius: '8px', border: '1.5px solid #cbd5e1' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                      <span style={{ fontSize: '11.5px', fontWeight: 700, color: '#047857' }}>📋 আদায়কৃত ফি-এর খাত ও টাকার পরিমাণ:</span>
                      <button
                        type="button"
                        onClick={() => {
                          const newItems = [...(editingReceipt.items || []), { name: 'নতুন খাত', amount: 0 }];
                          const newGross = newItems.reduce((s, it) => s + (Number(it.amount) || 0), 0);
                          const disc = Number(editingReceipt.discount) || 0;
                          const net = Math.max(0, newGross - disc);
                          setEditingReceipt({
                            ...editingReceipt,
                            items: newItems,
                            gross_total: newGross,
                            net_payable: net,
                            paid_amount: net,
                            due_amount: 0
                          });
                        }}
                        style={{ background: '#ecfdf5', color: '#047857', border: '1px solid #a7f3d0', padding: '3px 8px', borderRadius: '5px', fontSize: '11px', fontWeight: 700, cursor: 'pointer' }}
                      >
                        + নতুন খাত যোগ করুন
                      </button>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      {(editingReceipt.items || []).map((it, idx) => (
                        <div key={idx} style={{ display: 'grid', gridTemplateColumns: '1fr 120px 32px', gap: '6px', alignItems: 'center' }}>
                          <input
                            type="text"
                            value={it.name || ''}
                            onChange={e => {
                              const newItems = [...editingReceipt.items];
                              newItems[idx] = { ...newItems[idx], name: e.target.value };
                              setEditingReceipt({ ...editingReceipt, items: newItems });
                            }}
                            placeholder="খাতের নাম (যেমন: মাসিক বেতন / পরীক্ষার ফি)"
                            style={{ padding: '5px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', fontSize: '11.5px' }}
                          />
                          <input
                            type="number"
                            value={it.amount !== undefined ? it.amount : ''}
                            onChange={e => {
                              const newItems = [...editingReceipt.items];
                              newItems[idx] = { ...newItems[idx], amount: Number(e.target.value) || 0 };
                              const newGross = newItems.reduce((s, itm) => s + (Number(itm.amount) || 0), 0);
                              const disc = Number(editingReceipt.discount) || 0;
                              const net = Math.max(0, newGross - disc);
                              const paid = Number(editingReceipt.paid_amount) || 0;
                              const due = Math.max(0, net - paid);
                              setEditingReceipt({
                                ...editingReceipt,
                                items: newItems,
                                gross_total: newGross,
                                net_payable: net,
                                due_amount: due
                              });
                            }}
                            placeholder="টাকা"
                            style={{ padding: '5px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', fontSize: '11.5px', textAlign: 'right', fontWeight: 700 }}
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const newItems = editingReceipt.items.filter((_, i) => i !== idx);
                              const newGross = newItems.reduce((s, itm) => s + (Number(itm.amount) || 0), 0);
                              const disc = Number(editingReceipt.discount) || 0;
                              const net = Math.max(0, newGross - disc);
                              const paid = Number(editingReceipt.paid_amount) || 0;
                              const due = Math.max(0, net - paid);
                              setEditingReceipt({
                                ...editingReceipt,
                                items: newItems,
                                gross_total: newGross,
                                net_payable: net,
                                due_amount: due
                              });
                            }}
                            style={{ background: '#fee2e2', color: '#dc2626', border: 'none', borderRadius: '4px', height: '28px', cursor: 'pointer', fontWeight: 800, fontSize: '12px' }}
                            title="এই খাতটি বাদ দিন"
                          >
                            ✕
                          </button>
                        </div>
                      ))}
                      {(!editingReceipt.items || editingReceipt.items.length === 0) && (
                        <div style={{ color: '#64748b', fontSize: '11.5px', fontStyle: 'italic', textAlign: 'center', padding: '6px' }}>
                          খাত ভিত্তিক কোনো এন্ট্রি নেই। নিচে মোট টাকার পরিমাণ নির্ধারণ করুন।
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Row 4: Totals, Discount & Payment breakdown */}
                  <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '10px', alignItems: 'flex-end' }}>
                      <div>
                        <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '3px' }}>মোট পাওনা (Gross ৳)</label>
                        <input
                          type="number"
                          value={editingReceipt.gross_total !== undefined ? editingReceipt.gross_total : ''}
                          onChange={e => {
                            const val = Number(e.target.value) || 0;
                            const disc = Number(editingReceipt.discount) || 0;
                            const net = Math.max(0, val - disc);
                            const paid = Number(editingReceipt.paid_amount) || 0;
                            const due = Math.max(0, net - paid);
                            setEditingReceipt({
                              ...editingReceipt,
                              gross_total: val,
                              net_payable: net,
                              due_amount: due
                            });
                          }}
                          style={{ width: '100%', padding: '6px 8px', borderRadius: '5px', border: '1px solid #cbd5e1', fontSize: '12px', textAlign: 'right', fontWeight: 700 }}
                        />
                      </div>

                      <div>
                        <label style={{ fontSize: '11px', fontWeight: 700, color: '#b45309', display: 'block', marginBottom: '3px' }}>মওকুফ / ছাড় (৳)</label>
                        <input
                          type="number"
                          value={editingReceipt.discount !== undefined ? editingReceipt.discount : ''}
                          onChange={e => {
                            const disc = Number(e.target.value) || 0;
                            const gross = Number(editingReceipt.gross_total) || 0;
                            const net = Math.max(0, gross - disc);
                            const paid = Number(editingReceipt.paid_amount) || 0;
                            const due = Math.max(0, net - paid);
                            setEditingReceipt({
                              ...editingReceipt,
                              discount: disc,
                              net_payable: net,
                              due_amount: due
                            });
                          }}
                          style={{ width: '100%', padding: '6px 8px', borderRadius: '5px', border: '1px solid #cbd5e1', fontSize: '12px', textAlign: 'right', color: '#b45309', fontWeight: 700 }}
                        />
                      </div>

                      <div>
                        <label style={{ fontSize: '11px', fontWeight: 700, color: '#047857', display: 'block', marginBottom: '3px' }}>আদায়কৃত টাকা (Paid ৳) *</label>
                        <input
                          type="number"
                          value={editingReceipt.paid_amount !== undefined ? editingReceipt.paid_amount : ''}
                          onChange={e => {
                            const paid = Number(e.target.value) || 0;
                            const net = Number(editingReceipt.net_payable) || 0;
                            const due = Math.max(0, net - paid);
                            setEditingReceipt({
                              ...editingReceipt,
                              paid_amount: paid,
                              due_amount: due
                            });
                          }}
                          required
                          style={{ width: '100%', padding: '6px 8px', borderRadius: '5px', border: '1.5px solid #047857', fontSize: '12px', textAlign: 'right', color: '#047857', fontWeight: 800 }}
                        />
                      </div>

                      <div>
                        <label style={{ fontSize: '11px', fontWeight: 700, color: '#dc2626', display: 'block', marginBottom: '3px' }}>বকেয়া (Due ৳)</label>
                        <input
                          type="number"
                          value={editingReceipt.due_amount !== undefined ? editingReceipt.due_amount : 0}
                          onChange={e => setEditingReceipt({ ...editingReceipt, due_amount: Number(e.target.value) || 0 })}
                          style={{ width: '100%', padding: '6px 8px', borderRadius: '5px', border: '1px solid #cbd5e1', fontSize: '12px', textAlign: 'right', color: '#dc2626', fontWeight: 700 }}
                        />
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginTop: '10px' }}>
                      <div>
                        <label style={{ fontSize: '11px', fontWeight: 600, color: '#64748b', display: 'block', marginBottom: '3px' }}>মওকুফের কারণ / অনুমোদন</label>
                        <input
                          type="text"
                          value={editingReceipt.discount_reason || ''}
                          onChange={e => setEditingReceipt({ ...editingReceipt, discount_reason: e.target.value })}
                          placeholder="যেমন: প্রধান শিক্ষক কর্তৃক বিশেষ মওকুফ"
                          style={{ width: '100%', padding: '6px 8px', borderRadius: '5px', border: '1px solid #cbd5e1', fontSize: '11.5px' }}
                        />
                      </div>
                      <div>
                        <label style={{ fontSize: '11px', fontWeight: 600, color: '#64748b', display: 'block', marginBottom: '3px' }}>আদায়কারী শিক্ষক / কর্মচারী</label>
                        <input
                          type="text"
                          value={editingReceipt.received_by || ''}
                          onChange={e => setEditingReceipt({ ...editingReceipt, received_by: e.target.value })}
                          style={{ width: '100%', padding: '6px 8px', borderRadius: '5px', border: '1px solid #cbd5e1', fontSize: '11.5px' }}
                        />
                      </div>
                    </div>

                    <div style={{ marginTop: '8px' }}>
                      <label style={{ fontSize: '11px', fontWeight: 600, color: '#64748b', display: 'block', marginBottom: '3px' }}>মন্তব্য (রসিদের নিচে মুদ্রিত)</label>
                      <input
                        type="text"
                        value={editingReceipt.remarks || ''}
                        onChange={e => setEditingReceipt({ ...editingReceipt, remarks: e.target.value })}
                        placeholder="যেমন: সম্পূর্ণ পরিশোধিত"
                        style={{ width: '100%', padding: '6px 8px', borderRadius: '5px', border: '1px solid #cbd5e1', fontSize: '11.5px' }}
                      />
                    </div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', borderTop: '1px solid #e2e8f0', paddingTop: '12px' }}>
                    <button
                      type="button"
                      onClick={() => setEditingReceipt(null)}
                      style={{ background: '#f8fafc', color: '#64748b', border: '1px solid #cbd5e1', padding: '7px 16px', borderRadius: '5px', fontSize: '12px', fontWeight: 700, cursor: 'pointer' }}
                    >
                      বাতিল
                    </button>
                    <button
                      type="submit"
                      style={{ background: '#047857', color: '#fff', border: 'none', padding: '7px 20px', borderRadius: '5px', fontSize: '12px', fontWeight: 800, cursor: 'pointer', boxShadow: '0 2px 6px rgba(4,120,87,0.3)' }}
                    >
                      💾 সংশোধন সংরক্ষণ করুন
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB: DEPOSIT HISTORY & LEDGER (ফি জমার হিসাব ও ইতিহাস)     */}
      {/* ========================================================= */}
      {activeTab === 'deposit_history' && (
        <div style={{ background: '#fff', borderRadius: '12px', border: '1.5px solid #047857', padding: '20px', boxShadow: '0 3px 12px rgba(4,120,87,0.08)' }}>
          {/* Header Banner */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '16px', borderBottom: '2px solid #e2e8f0', paddingBottom: '14px' }}>
            <div>
              <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 800, color: '#047857', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span>🏦</span> ফি জমার হিসাব ও ইতিহাস (অফিস সহকারীর নিকট জমাদান খতিয়ান)
              </h3>
              <p style={{ margin: '4px 0 0', color: '#64748b', fontSize: '12.5px' }}>
                আদায়কৃত সকল শিক্ষার্থী ফি থেকে প্রতিদিন বা কয়েকদিনের ফি একসাথে নির্বাচন করে অফিস সহকারীর নিকট জমা প্রদান ও খাতভিত্তিক যোগফলের পূর্ণাঙ্গ হিসাব
              </p>
            </div>

            {/* Sub-view switcher: Create vs History */}
            <div style={{ display: 'inline-flex', background: '#f1f5f9', padding: '4px', borderRadius: '8px', border: '1px solid #cbd5e1', gap: '4px' }}>
              <button
                type="button"
                onClick={() => setDepositSubView('create')}
                style={{
                  padding: '7px 16px',
                  borderRadius: '6px',
                  border: 'none',
                  fontSize: '13px',
                  fontWeight: 800,
                  cursor: 'pointer',
                  background: depositSubView === 'create' ? '#047857' : 'transparent',
                  color: depositSubView === 'create' ? '#fff' : '#475569',
                  boxShadow: depositSubView === 'create' ? '0 2px 6px rgba(4,120,87,0.25)' : 'none',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <span>➕</span> নতুন ফি জমা দিন (Handover Batch)
              </button>
              <button
                type="button"
                onClick={() => setDepositSubView('history')}
                style={{
                  padding: '7px 16px',
                  borderRadius: '6px',
                  border: 'none',
                  fontSize: '13px',
                  fontWeight: 800,
                  cursor: 'pointer',
                  background: depositSubView === 'history' ? '#047857' : 'transparent',
                  color: depositSubView === 'history' ? '#fff' : '#475569',
                  boxShadow: depositSubView === 'history' ? '0 2px 6px rgba(4,120,87,0.25)' : 'none',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <span>📜</span> জমার ইতিহাস ও চালান খতিয়ান ({toBnDigits(feeDeposits.length)})
              </button>
            </div>
          </div>

          {/* Success / Notification Alert */}
          {depositSuccessMsg && (
            <div style={{
              background: '#dcfce7',
              border: '1.5px solid #86efac',
              color: '#166534',
              padding: '10px 16px',
              borderRadius: '8px',
              fontSize: '13.5px',
              fontWeight: 700,
              marginBottom: '16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              boxShadow: '0 2px 6px rgba(22,101,52,0.1)'
            }}>
              <span>{depositSuccessMsg}</span>
              <button
                type="button"
                onClick={() => setDepositSuccessMsg('')}
                style={{ background: 'none', border: 'none', fontSize: '15px', color: '#166534', cursor: 'pointer', fontWeight: 800 }}
              >
                ✕
              </button>
            </div>
          )}

          {/* ========================================================= */}
          {/* VIEW 1: CREATE NEW DEPOSIT HANDOVER BATCH                 */}
          {/* ========================================================= */}
          {depositSubView === 'create' && (
            <div>
              {/* Practical Guidance Callout Box */}
              <div style={{ background: '#ecfdf5', border: '1.5px solid #a7f3d0', borderRadius: '10px', padding: '12px 16px', marginBottom: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                  <span style={{ fontSize: '20px' }}>💡</span>
                  <div style={{ fontSize: '12.5px', color: '#065f46', lineHeight: 1.5 }}>
                    <b>ব্যবহার পদ্ধতি (ব্যবহারকারীর উদাহরণ অনুযায়ী):</b><br />
                    আপনি প্রতিদিনের আদায়কৃত ফি প্রতিদিন অথবা একাধিক দিনের আদায় করা ফি একত্রিত করে অফিস সহকারী ({liveOfficePerson.name})-এর নিকট জমা দিতে পারেন।
                    যেমন: ১০/১১ (৫ জন), ০৯/১১ (২ জন), ০৮/১১ (৪ জন), ০৭/১১ (৩ জন) মোট ১৪ জনের মধ্যে থেকে আপনি যতজন খুশি (যেমন ১১ জন) টিক দিয়ে সিলেক্ট করুন।
                    ডানপাশের স্বয়ংক্রিয় ক্যালকুলেটরে তাঁদের <b>বেতন খাত</b>, <b>পরীক্ষার ফি খাত</b>, <b>জরিমানা খাত</b>, <b>সেশন চার্জ খাত</b> ও অন্যান্য খাতের মোট যোগফল হিসাব হয়ে যাবে এবং অফিস সহকারীর নিকট জমার অফিশিয়াল চালান প্রস্তুত হবে!
                  </div>
                </div>
              </div>

              {/* Date Quick Filter Pills */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '14px', background: '#f8fafc', padding: '10px 14px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                <span style={{ fontSize: '12px', fontWeight: 800, color: '#475569' }}>📅 আদায়কৃত তারিখ অনুযায়ী ফিল্টার:</span>
                <button
                  type="button"
                  onClick={() => setDepositPendingFilterDate('all')}
                  style={{
                    padding: '4px 10px',
                    borderRadius: '20px',
                    border: '1px solid #cbd5e1',
                    background: depositPendingFilterDate === 'all' ? '#047857' : '#fff',
                    color: depositPendingFilterDate === 'all' ? '#fff' : '#334155',
                    fontSize: '11.5px',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  সকল তারিখ ({toBnDigits(feeRecords.filter(r => !r.deposit_id).length)} জন বাকি)
                </button>
                {distinctCollectionDates.map(item => (
                  <button
                    key={item.date}
                    type="button"
                    onClick={() => setDepositPendingFilterDate(item.date)}
                    style={{
                      padding: '4px 10px',
                      borderRadius: '20px',
                      border: '1px solid #cbd5e1',
                      background: depositPendingFilterDate === item.date ? '#047857' : '#fff',
                      color: depositPendingFilterDate === item.date ? '#fff' : '#334155',
                      fontSize: '11.5px',
                      fontWeight: 700,
                      cursor: 'pointer'
                    }}
                  >
                    {item.date} ({toBnDigits(item.total)} জনের আদায় {item.pending > 0 ? `• ${toBnDigits(item.pending)} বাকি` : '✓ জমা সম্পন্ন'})
                  </button>
                ))}
              </div>

              {/* Selection Bar & Controls */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '14px', background: '#f1f5f9', padding: '10px 14px', borderRadius: '8px', border: '1px solid #cbd5e1' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    onClick={() => {
                      const allAvailable = displayedPendingFeeRecords.filter(r => !r.deposit_id).map(r => r.id);
                      setSelectedReceiptIdsForDeposit(allAvailable);
                    }}
                    style={{ background: '#0284c7', color: '#fff', border: 'none', padding: '5px 12px', borderRadius: '5px', fontSize: '11.5px', fontWeight: 700, cursor: 'pointer' }}
                  >
                    ☑️ প্রদর্শিত সকল অজমাকৃত সিলেক্ট ({toBnDigits(displayedPendingFeeRecords.filter(r => !r.deposit_id).length)})
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      // Example 11 students: 07/11 (3), 08/11 (4), 09/11 (2), 10/11 (first 2)
                      const ex11 = ['FEE-2026-101', 'FEE-2026-102', 'FEE-2026-103', 'FEE-2026-104', 'FEE-2026-105', 'FEE-2026-106', 'FEE-2026-107', 'FEE-2026-108', 'FEE-2026-109', 'FEE-2026-110', 'FEE-2026-111'];
                      setSelectedReceiptIdsForDeposit(ex11);
                    }}
                    style={{ background: '#d97706', color: '#fff', border: 'none', padding: '5px 12px', borderRadius: '5px', fontSize: '11.5px', fontWeight: 700, cursor: 'pointer' }}
                    title="উদাহরণ অনুযায়ী ৪ দিনের মোট ১১ জন শিক্ষার্থীকে সিলেক্ট করুন"
                  >
                    ⚡ উদাহরণের ১১ জন সিলেক্ট করুন
                  </button>
                  {selectedReceiptIdsForDeposit.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setSelectedReceiptIdsForDeposit([])}
                      style={{ background: '#fff', color: '#dc2626', border: '1px solid #fca5a5', padding: '5px 12px', borderRadius: '5px', fontSize: '11.5px', fontWeight: 700, cursor: 'pointer' }}
                    >
                      ✕ সিলেকশন বাতিল ({toBnDigits(selectedReceiptIdsForDeposit.length)})
                    </button>
                  )}
                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: '#334155', fontWeight: 700, cursor: 'pointer', marginLeft: '6px' }}>
                    <input
                      type="checkbox"
                      checked={depositShowOnlyPending}
                      onChange={e => setDepositShowOnlyPending(e.target.checked)}
                      style={{ accentColor: '#047857' }}
                    />
                    শুধুমাত্র অজমাকৃত কালেকশন দেখান
                  </label>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <select
                    value={depositPendingClass}
                    onChange={e => setDepositPendingClass(e.target.value)}
                    style={{ padding: '5px 8px', borderRadius: '5px', border: '1px solid #cbd5e1', fontSize: '11.5px', background: '#fff' }}
                  >
                    <option value="all">সকল শ্রেণি</option>
                    <option value="6">৬ষ্ঠ শ্রেণি</option>
                    <option value="7">৭ম শ্রেণি</option>
                    <option value="8">৮ম শ্রেণি</option>
                    <option value="9">৯ম শ্রেণি</option>
                    <option value="10">১০ম শ্রেণি</option>
                  </select>
                  <input
                    type="text"
                    value={depositPendingSearch}
                    onChange={e => setDepositPendingSearch(e.target.value)}
                    placeholder="শিক্ষার্থী / রশিদ / রোল খুঁজুন..."
                    style={{ padding: '5px 8px', borderRadius: '5px', border: '1px solid #cbd5e1', fontSize: '11.5px', width: '180px' }}
                  />
                </div>
              </div>

              {/* Main Workspace Grid: Selection Table (Left) + Live Calculator & Handover Form (Right) */}
              <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.45fr) minmax(360px, 1fr)', gap: '18px', alignItems: 'start' }}>

                {/* Left: Interactive Collection Selection Table */}
                <div style={{ border: '1px solid #e2e8f0', borderRadius: '8px', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
                  <div style={{ background: '#f8fafc', padding: '10px 14px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ fontSize: '12.5px', fontWeight: 800, color: '#1e293b' }}>
                      📋 আদায়কৃত ফি তালিকা ({toBnDigits(displayedPendingFeeRecords.length)} জন)
                    </div>
                    <div style={{ fontSize: '11.5px', color: '#64748b' }}>
                      চেকবক্সে টিক দিয়ে জমার জন্য যুক্ত করুন
                    </div>
                  </div>

                  <div style={{ overflowX: 'auto', maxHeight: '540px' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11.5px', textAlign: 'left' }}>
                      <thead style={{ background: '#f1f5f9', color: '#475569', position: 'sticky', top: 0, zIndex: 10, borderBottom: '1.5px solid #cbd5e1' }}>
                        <tr>
                          <th style={{ padding: '8px 10px', textAlign: 'center', width: '38px' }}>
                            <input
                              type="checkbox"
                              checked={displayedPendingFeeRecords.length > 0 && displayedPendingFeeRecords.filter(r => !r.deposit_id).every(r => selectedReceiptIdsForDeposit.includes(r.id))}
                              onChange={e => {
                                if (e.target.checked) {
                                  const pendingIds = displayedPendingFeeRecords.filter(r => !r.deposit_id).map(r => r.id);
                                  setSelectedReceiptIdsForDeposit(Array.from(new Set([...selectedReceiptIdsForDeposit, ...pendingIds])));
                                } else {
                                  const displayedIds = displayedPendingFeeRecords.map(r => r.id);
                                  setSelectedReceiptIdsForDeposit(selectedReceiptIdsForDeposit.filter(id => !displayedIds.includes(id)));
                                }
                              }}
                              style={{ accentColor: '#047857', cursor: 'pointer' }}
                              title="প্রদর্শিত সকলকে নির্বাচন / বাতিল করুন"
                            />
                          </th>
                          <th style={{ padding: '8px 8px' }}>তারিখ</th>
                          <th style={{ padding: '8px 8px' }}>রশিদ নং</th>
                          <th style={{ padding: '8px 8px' }}>শিক্ষার্থী ও রোল</th>
                          <th style={{ padding: '8px 8px' }}>খাতসমূহ ও টাকা</th>
                          <th style={{ padding: '8px 8px', textAlign: 'right' }}>মোট টাকা</th>
                          <th style={{ padding: '8px 8px', textAlign: 'center' }}>জমার অবস্থা</th>
                        </tr>
                      </thead>
                      <tbody>
                        {displayedPendingFeeRecords.map((r, idx) => {
                          const isSelected = selectedReceiptIdsForDeposit.includes(r.id);
                          const isDeposited = !!r.deposit_id;
                          return (
                            <tr
                              key={r.id || idx}
                              onClick={() => {
                                if (isSelected) {
                                  setSelectedReceiptIdsForDeposit(selectedReceiptIdsForDeposit.filter(id => id !== r.id));
                                } else {
                                  setSelectedReceiptIdsForDeposit([...selectedReceiptIdsForDeposit, r.id]);
                                }
                              }}
                              style={{
                                background: isSelected ? '#ecfdf5' : idx % 2 === 0 ? '#fff' : '#fbfcfd',
                                borderBottom: '1px solid #f1f5f9',
                                cursor: 'pointer',
                                transition: 'background 0.15s ease'
                              }}
                            >
                              <td style={{ textAlign: 'center', padding: '8px 10px' }} onClick={e => e.stopPropagation()}>
                                <input
                                  type="checkbox"
                                  checked={isSelected}
                                  onChange={e => {
                                    if (e.target.checked) {
                                      setSelectedReceiptIdsForDeposit([...selectedReceiptIdsForDeposit, r.id]);
                                    } else {
                                      setSelectedReceiptIdsForDeposit(selectedReceiptIdsForDeposit.filter(id => id !== r.id));
                                    }
                                  }}
                                  style={{ accentColor: '#047857', cursor: 'pointer' }}
                                />
                              </td>
                              <td style={{ padding: '8px 8px', whiteSpace: 'nowrap', fontWeight: 600, color: '#334155' }}>
                                {r.date || '২০২৬-১১-১০'}
                              </td>
                              <td style={{ padding: '8px 8px', fontFamily: 'monospace', fontWeight: 700, color: '#047857' }}>
                                {r.receipt_no}
                              </td>
                              <td style={{ padding: '8px 8px' }}>
                                <div style={{ fontWeight: 800, color: '#0f172a' }}>{r.student_name}</div>
                                <div style={{ fontSize: '10.5px', color: '#64748b' }}>
                                  শ্রেণি: {toBnDigits(r.class_name)} | রোল: {toBnDigits(r.roll_no)} {r.group ? `(${r.group})` : ''}
                                </div>
                              </td>
                              <td style={{ padding: '8px 8px' }}>
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '3px' }}>
                                  {(r.items || [{ name: 'মাসিক বেতন', amount: r.paid_amount }]).map((it, iIdx) => (
                                    <span
                                      key={iIdx}
                                      style={{
                                        background: '#f1f5f9',
                                        color: '#334155',
                                        border: '1px solid #e2e8f0',
                                        borderRadius: '4px',
                                        padding: '1px 5px',
                                        fontSize: '10px'
                                      }}
                                    >
                                      {it.name}: <b>৳{toBnDigits(it.amount)}</b>
                                    </span>
                                  ))}
                                </div>
                              </td>
                              <td style={{ padding: '8px 8px', textAlign: 'right', fontWeight: 800, color: '#047857', whiteSpace: 'nowrap' }}>
                                {formatMoney(r.paid_amount)}
                              </td>
                              <td style={{ padding: '8px 8px', textAlign: 'center' }}>
                                {isDeposited ? (
                                  <span style={{ background: '#dcfce7', color: '#15803d', border: '1px solid #bbf7d0', padding: '2px 6px', borderRadius: '12px', fontSize: '9.5px', fontWeight: 700 }}>
                                    ✓ জমা সম্পন্ন
                                  </span>
                                ) : (
                                  <span style={{ background: '#fef3c7', color: '#b45309', border: '1px solid #fde68a', padding: '2px 6px', borderRadius: '12px', fontSize: '9.5px', fontWeight: 700 }}>
                                    ⏳ অজমাকৃত
                                  </span>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                        {displayedPendingFeeRecords.length === 0 && (
                          <tr>
                            <td colSpan="7" style={{ textAlign: 'center', padding: '30px', color: '#64748b' }}>
                              🔍 কোনো ফি কালেকশন পাওয়া যায়নি।
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Right: Live Calculation & Handover Submission Card (Sticky) */}
                <div style={{ position: 'sticky', top: '16px' }}>
                  <div style={{ background: '#ffffff', borderRadius: '10px', border: '1.5px solid #047857', boxShadow: '0 4px 14px rgba(4,120,87,0.12)', overflow: 'hidden' }}>

                    {/* Card Header */}
                    <div style={{ background: 'linear-gradient(135deg, #047857 0%, #065f46 100%)', color: '#fff', padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 800, fontSize: '13.5px' }}>
                        <span>🧮</span> খাতভিত্তিক জমার ক্যালকুলেটর
                      </div>
                      <span style={{ background: 'rgba(255,255,255,0.2)', padding: '2px 8px', borderRadius: '12px', fontSize: '11.5px', fontWeight: 800 }}>
                        নির্বাচিত: {toBnDigits(selectedReceiptIdsForDeposit.length)} জন
                      </span>
                    </div>

                    {/* Breakdown Summary Section */}
                    <div style={{ padding: '16px', background: '#f8fafc', borderBottom: '1.5px dashed #cbd5e1' }}>
                      <div style={{ fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '8px' }}>
                        📊 নির্বাচিত {toBnDigits(selectedReceiptIdsForDeposit.length)} জন শিক্ষার্থীর খাতভিত্তিক মোট যোগফল:
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#fff', padding: '7px 10px', borderRadius: '6px', border: '1px solid #e2e8f0' }}>
                          <span style={{ fontSize: '12px', color: '#1e293b', fontWeight: 600 }}>📚 বেতন খাত:</span>
                          <div style={{ textAlign: 'right' }}>
                            <span style={{ fontSize: '13px', fontWeight: 800, color: '#0369a1' }}>
                              {formatMoney(liveDepositBreakdown.breakdown['বেতন খাত'])}
                            </span>
                            {liveDepositBreakdown.discountBreakdown?.['বেতন খাত'] > 0 && (
                              <small style={{ display: 'block', fontSize: '9.5px', color: '#dc2626', fontWeight: 700 }}>
                                (মওকুফ: -{formatMoney(liveDepositBreakdown.discountBreakdown['বেতন খাত'])})
                              </small>
                            )}
                          </div>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#fff', padding: '7px 10px', borderRadius: '6px', border: '1px solid #e2e8f0' }}>
                          <span style={{ fontSize: '12px', color: '#1e293b', fontWeight: 600 }}>📝 পরীক্ষার ফি খাত:</span>
                          <div style={{ textAlign: 'right' }}>
                            <span style={{ fontSize: '13px', fontWeight: 800, color: '#7c3aed' }}>
                              {formatMoney(liveDepositBreakdown.breakdown['পরীক্ষার ফি খাত'])}
                            </span>
                            {liveDepositBreakdown.discountBreakdown?.['পরীক্ষার ফি খাত'] > 0 && (
                              <small style={{ display: 'block', fontSize: '9.5px', color: '#dc2626', fontWeight: 700 }}>
                                (মওকুফ: -{formatMoney(liveDepositBreakdown.discountBreakdown['পরীক্ষার ফি খাত'])})
                              </small>
                            )}
                          </div>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#fff', padding: '7px 10px', borderRadius: '6px', border: '1px solid #e2e8f0' }}>
                          <span style={{ fontSize: '12px', color: '#1e293b', fontWeight: 600 }}>⚠️ জরিমানা খাত:</span>
                          <div style={{ textAlign: 'right' }}>
                            <span style={{ fontSize: '13px', fontWeight: 800, color: '#dc2626' }}>
                              {formatMoney(liveDepositBreakdown.breakdown['জরিমানা খাত'])}
                            </span>
                            {liveDepositBreakdown.discountBreakdown?.['জরিমানা খাত'] > 0 && (
                              <small style={{ display: 'block', fontSize: '9.5px', color: '#dc2626', fontWeight: 700 }}>
                                (মওকুফ: -{formatMoney(liveDepositBreakdown.discountBreakdown['জরিমানা খাত'])})
                              </small>
                            )}
                          </div>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#fff', padding: '7px 10px', borderRadius: '6px', border: '1px solid #e2e8f0' }}>
                          <span style={{ fontSize: '12px', color: '#1e293b', fontWeight: 600 }}>🏛️ সেশন চার্জ খাত:</span>
                          <div style={{ textAlign: 'right' }}>
                            <span style={{ fontSize: '13px', fontWeight: 800, color: '#b45309' }}>
                              {formatMoney(liveDepositBreakdown.breakdown['সেশন চার্জ খাত'])}
                            </span>
                            {liveDepositBreakdown.discountBreakdown?.['সেশন চার্জ খাত'] > 0 && (
                              <small style={{ display: 'block', fontSize: '9.5px', color: '#dc2626', fontWeight: 700 }}>
                                (মওকুফ: -{formatMoney(liveDepositBreakdown.discountBreakdown['সেশন চার্জ খাত'])})
                              </small>
                            )}
                          </div>
                        </div>
                        {liveDepositBreakdown.breakdown['অন্যান্য খাত'] > 0 && (
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#fff', padding: '7px 10px', borderRadius: '6px', border: '1px solid #e2e8f0' }}>
                            <span style={{ fontSize: '12px', color: '#1e293b', fontWeight: 600 }}>📌 অন্যান্য খাত:</span>
                            <div style={{ textAlign: 'right' }}>
                              <span style={{ fontSize: '13px', fontWeight: 800, color: '#475569' }}>
                                {formatMoney(liveDepositBreakdown.breakdown['অন্যান্য খাত'])}
                              </span>
                              {liveDepositBreakdown.discountBreakdown?.['অন্যান্য খাত'] > 0 && (
                                <small style={{ display: 'block', fontSize: '9.5px', color: '#dc2626', fontWeight: 700 }}>
                                  (মওকুফ: -{formatMoney(liveDepositBreakdown.discountBreakdown['অন্যান্য খাত'])})
                                </small>
                              )}
                            </div>
                          </div>
                        )}
                      </div>

                      {liveDepositBreakdown.totalDiscount > 0 && (
                        <div style={{ background: '#fef3c7', border: '1px solid #fde68a', borderRadius: '6px', padding: '6px 8px', marginTop: '8px', fontSize: '10.5px', color: '#92400e', lineHeight: 1.35 }}>
                          <b style={{ display: 'block', marginBottom: '2px' }}>✨ প্রধান শিক্ষক কর্তৃক মোট মওকুফ সমন্বয়:</b>
                          {liveDepositBreakdown.discountBreakdown['জরিমানা খাত'] > 0 && <div>• জরিমানা খাত থেকে মওকুফ: <b>{formatMoney(liveDepositBreakdown.discountBreakdown['জরিমানা খাত'])}</b></div>}
                          {liveDepositBreakdown.discountBreakdown['বেতন খাত'] > 0 && <div>• বেতন খাত থেকে মওকুফ: <b>{formatMoney(liveDepositBreakdown.discountBreakdown['বেতন খাত'])}</b></div>}
                          {liveDepositBreakdown.discountBreakdown['সেশন চার্জ খাত'] > 0 && <div>• সেশন চার্জ থেকে মওকুফ: <b>{formatMoney(liveDepositBreakdown.discountBreakdown['সেশন চার্জ খাত'])}</b></div>}
                          {liveDepositBreakdown.discountBreakdown['অন্যান্য খাত'] > 0 && <div>• অন্যান্য খাত থেকে মওকুফ: <b>{formatMoney(liveDepositBreakdown.discountBreakdown['অন্যান্য খাত'])}</b></div>}
                          <div style={{ color: '#047857', fontWeight: 700, marginTop: '2px' }}>✓ পরীক্ষার ফি সম্পূর্ণ অক্ষত</div>
                        </div>
                      )}

                      {/* Grand Total Callout */}
                      <div style={{ background: '#ecfdf5', border: '1.5px solid #10b981', borderRadius: '8px', padding: '10px 12px', marginTop: '10px', textAlign: 'center' }}>
                        <div style={{ fontSize: '11px', fontWeight: 800, color: '#065f46', textTransform: 'uppercase', letterSpacing: '0.3px' }}>
                          অফিস সহকারীর নিকট সর্বমোট জমা
                        </div>
                        <div style={{ fontSize: '20px', fontWeight: 900, color: '#047857', marginTop: '2px' }}>
                          {formatMoney(liveDepositBreakdown.total)}
                        </div>
                        <div style={{ fontSize: '10.5px', color: '#047857', fontWeight: 600, marginTop: '2px' }}>
                          কথায়: {numberToWordsBn(liveDepositBreakdown.total)}
                        </div>
                      </div>
                    </div>

                    {/* Handover Form Inputs */}
                    <form onSubmit={handleSubmitNewDeposit} style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      <div style={{ fontSize: '12.5px', fontWeight: 800, color: '#0f172a', marginBottom: '2px' }}>
                        ✍️ দাখিলা / চালান তথ্য পূরণ করুন:
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                        <div>
                          <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '3px' }}>জমার তারিখ *</label>
                          <input
                            type="date"
                            value={newDepositDate}
                            onChange={e => setNewDepositDate(e.target.value)}
                            required
                            style={{ width: '100%', padding: '6px 8px', borderRadius: '5px', border: '1px solid #cbd5e1', fontSize: '11.5px' }}
                          />
                        </div>
                        <div>
                          <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '3px' }}>চালান / দাখিলা নং</label>
                          <input
                            type="text"
                            value={newDepositNo}
                            onChange={e => setNewDepositNo(e.target.value)}
                            placeholder={suggestedDepositNo}
                            style={{ width: '100%', padding: '6px 8px', borderRadius: '5px', border: '1px solid #cbd5e1', fontSize: '11.5px', fontWeight: 700, fontFamily: 'monospace', color: '#047857' }}
                          />
                          <small style={{ fontSize: '10.5px', color: '#047857', display: 'block', marginTop: '2px', fontWeight: 600 }}>
                            শ্রেণিভিত্তিক অটো চালান: <b>{suggestedDepositNo}</b>
                          </small>
                        </div>
                      </div>

                      <div>
                        <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '3px' }}>জমা প্রদানকারী (শিক্ষক/আদায়কারী) *</label>
                        <input
                          type="text"
                          value={newDepositedBy}
                          onChange={e => setNewDepositedBy(e.target.value)}
                          required
                          style={{ width: '100%', padding: '6px 8px', borderRadius: '5px', border: '1px solid #cbd5e1', fontSize: '11.5px' }}
                        />
                      </div>

                      <div>
                        <label style={{ fontSize: '11px', fontWeight: 700, color: '#047857', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3px' }}>
                          <span>জমা গ্রহণকারী (অফিস সহকারী) *</span>
                          {availableOfficeStaff.length > 1 && (
                            <span style={{ fontSize: '10px', color: '#059669', fontWeight: 600 }}>তালিকা থেকে নির্বাচন বা পরিবর্তন করতে পারেন</span>
                          )}
                        </label>
                        <div style={{ position: 'relative' }}>
                          <input
                            type="text"
                            list="magra-office-staff-datalist"
                            value={newReceivedBy}
                            onChange={e => {
                              const val = e.target.value;
                              setNewReceivedBy(val);
                              try { localStorage.setItem('magra_fee_received_by', val); } catch (_) { }
                            }}
                            required
                            placeholder="অফিস সহকারীর নাম ও পদবি লিখুন বা সিলেক্ট করুন..."
                            style={{ width: '100%', padding: '6px 8px', borderRadius: '5px', border: '1.5px solid #047857', fontSize: '11.5px', fontWeight: 700 }}
                          />
                          <datalist id="magra-office-staff-datalist">
                            {availableOfficeStaff.map((st, i) => {
                              const nameStr = st.name_bn || st.name_en || '';
                              const desigStr = st.designation || 'অফিস সহকারী';
                              const formatted = nameStr.includes('(') ? nameStr : `${nameStr} (${desigStr})`;
                              return <option key={st.id || i} value={formatted} />;
                            })}
                          </datalist>
                        </div>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '120px 1fr', gap: '8px' }}>
                        <div>
                          <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '3px' }}>মাধ্যম</label>
                          <select
                            value={newPaymentMethod}
                            onChange={e => setNewPaymentMethod(e.target.value)}
                            style={{ width: '100%', padding: '6px 6px', borderRadius: '5px', border: '1px solid #cbd5e1', fontSize: '11.5px', background: '#fff' }}
                          >
                            <option value="cash">নগদ ক্যাশ</option>
                            <option value="bkash">বিকাশ</option>
                            <option value="bank">ব্যাংক</option>
                          </select>
                        </div>
                        <div>
                          <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '3px' }}>মন্তব্য / বিবরণ</label>
                          <input
                            type="text"
                            value={newDepositRemarks}
                            onChange={e => setNewDepositRemarks(e.target.value)}
                            placeholder="যেমন: ১১ জনের ফি অফিস সহকারীর নিকট জমা"
                            style={{ width: '100%', padding: '6px 8px', borderRadius: '5px', border: '1px solid #cbd5e1', fontSize: '11.5px' }}
                          />
                        </div>
                      </div>

                      {/* Submit Handover Button */}
                      <button
                        type="submit"
                        disabled={selectedReceiptIdsForDeposit.length === 0}
                        style={{
                          background: selectedReceiptIdsForDeposit.length > 0 ? 'linear-gradient(135deg, #059669 0%, #047857 100%)' : '#94a3b8',
                          color: '#fff',
                          border: 'none',
                          padding: '11px 16px',
                          borderRadius: '7px',
                          fontSize: '13px',
                          fontWeight: 800,
                          cursor: selectedReceiptIdsForDeposit.length > 0 ? 'pointer' : 'not-allowed',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '8px',
                          boxShadow: selectedReceiptIdsForDeposit.length > 0 ? '0 3px 8px rgba(4,120,87,0.3)' : 'none',
                          marginTop: '6px'
                        }}
                      >
                        <span>🏦</span>
                        {selectedReceiptIdsForDeposit.length > 0
                          ? `নির্বাচিত ${toBnDigits(selectedReceiptIdsForDeposit.length)} জনের মোট ${formatMoney(liveDepositBreakdown.total)} জমা নিশ্চিত করুন`
                          : 'শিক্ষার্থী নির্বাচন করুন'}
                      </button>
                    </form>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* VIEW 2: DEPOSIT HISTORY & CHALLAN LEDGER                  */}
          {/* ========================================================= */}
          {depositSubView === 'history' && (
            <div>
              {/* KPI Summary Cards */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '12px', marginBottom: '16px' }}>
                <div style={{ background: '#ecfdf5', border: '1px solid #a7f3d0', borderRadius: '8px', padding: '12px 14px' }}>
                  <div style={{ fontSize: '11px', fontWeight: 800, color: '#065f46' }}>🏦 সর্বমোট জমাকৃত টাকা</div>
                  <div style={{ fontSize: '20px', fontWeight: 900, color: '#047857', marginTop: '3px' }}>
                    {formatMoney(feeDeposits.reduce((s, d) => s + (Number(d.total_amount) || 0), 0))}
                  </div>
                  <div style={{ fontSize: '10.5px', color: '#047857' }}>মোট {toBnDigits(feeDeposits.length)} টি দাখিলায় সংরক্ষিত</div>
                </div>

                <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '8px', padding: '12px 14px' }}>
                  <div style={{ fontSize: '11px', fontWeight: 800, color: '#1e40af' }}>👨‍🎓 অন্তর্ভুক্ত মোট শিক্ষার্থী</div>
                  <div style={{ fontSize: '20px', fontWeight: 900, color: '#1d4ed8', marginTop: '3px' }}>
                    {toBnDigits(feeDeposits.reduce((s, d) => s + (Number(d.student_count) || 0), 0))} জন
                  </div>
                  <div style={{ fontSize: '10.5px', color: '#1e40af' }}>সফলভাবে অফিস সহকারীর নিকট জমা</div>
                </div>

                <div style={{ background: '#fef3c7', border: '1px solid #fde68a', borderRadius: '8px', padding: '12px 14px' }}>
                  <div style={{ fontSize: '11px', fontWeight: 800, color: '#92400e' }}>📋 মোট চালান সংখ্যা</div>
                  <div style={{ fontSize: '20px', fontWeight: 900, color: '#b45309', marginTop: '3px' }}>
                    {toBnDigits(feeDeposits.length)} টি
                  </div>
                  <div style={{ fontSize: '10.5px', color: '#92400e' }}>প্রতিটি চালানের প্রিন্ট কপি লভ্য</div>
                </div>

                <div style={{ background: '#fdf4ff', border: '1px solid #f5d0fe', borderRadius: '8px', padding: '12px 14px' }}>
                  <div style={{ fontSize: '11px', fontWeight: 800, color: '#86198f' }}>👤 প্রধান গ্রহণকারী</div>
                  <div style={{ fontSize: '14px', fontWeight: 800, color: '#a21caf', marginTop: '3px' }}>
                    {liveOfficePerson.name || 'অফিস সহকারী'}
                  </div>
                  <div style={{ fontSize: '10.5px', color: '#86198f' }}>{liveOfficePerson.designation || 'অফিস সহকারী কাম কম্পিউটার অপারেটর'}</div>
                </div>
              </div>

              {/* History Search & Filters */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '14px', background: '#f8fafc', padding: '10px 14px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '12px', fontWeight: 800, color: '#475569' }}>🔍 অনুসন্ধান:</span>
                  <input
                    type="text"
                    value={depositHistorySearch}
                    onChange={e => setDepositHistorySearch(e.target.value)}
                    placeholder="চালান নং, জমা প্রদানকারী বা মন্তব্য খুঁজুন..."
                    style={{ padding: '6px 10px', borderRadius: '5px', border: '1px solid #cbd5e1', fontSize: '12px', width: '260px' }}
                  />
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <button
                    type="button"
                    onClick={() => setDepositHistoryDateFilter('all')}
                    style={{
                      padding: '5px 12px',
                      borderRadius: '5px',
                      border: '1px solid #cbd5e1',
                      background: depositHistoryDateFilter === 'all' ? '#047857' : '#fff',
                      color: depositHistoryDateFilter === 'all' ? '#fff' : '#334155',
                      fontSize: '11.5px',
                      fontWeight: 700,
                      cursor: 'pointer'
                    }}
                  >
                    সকল চালান
                  </button>
                  <button
                    type="button"
                    onClick={() => setDepositHistoryDateFilter('today')}
                    style={{
                      padding: '5px 12px',
                      borderRadius: '5px',
                      border: '1px solid #cbd5e1',
                      background: depositHistoryDateFilter === 'today' ? '#047857' : '#fff',
                      color: depositHistoryDateFilter === 'today' ? '#fff' : '#334155',
                      fontSize: '11.5px',
                      fontWeight: 700,
                      cursor: 'pointer'
                    }}
                  >
                    আজকের চালান
                  </button>
                  <button
                    type="button"
                    onClick={() => setDepositHistoryDateFilter('month')}
                    style={{
                      padding: '5px 12px',
                      borderRadius: '5px',
                      border: '1px solid #cbd5e1',
                      background: depositHistoryDateFilter === 'month' ? '#047857' : '#fff',
                      color: depositHistoryDateFilter === 'month' ? '#fff' : '#334155',
                      fontSize: '11.5px',
                      fontWeight: 700,
                      cursor: 'pointer'
                    }}
                  >
                    চলতি মাসের চালান
                  </button>
                </div>
              </div>

              {/* History Table */}
              <div style={{ border: '1px solid #e2e8f0', borderRadius: '8px', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11.5px', textAlign: 'left' }}>
                  <thead style={{ background: '#f1f5f9', color: '#475569', borderBottom: '1.5px solid #cbd5e1' }}>
                    <tr>
                      <th style={{ padding: '9px 10px', textAlign: 'center', width: '38px' }}>নং</th>
                      <th style={{ padding: '9px 10px', whiteSpace: 'nowrap' }}>জমার তারিখ</th>
                      <th style={{ padding: '9px 10px' }}>চালান / দাখিলা নম্বর</th>
                      <th style={{ padding: '9px 10px' }}>জমা প্রদানকারী ও গ্রহণকারী</th>
                      <th style={{ padding: '9px 10px', textAlign: 'center' }}>শিক্ষার্থী সংখ্যা</th>
                      <th style={{ padding: '9px 10px' }}>খাতভিত্তিক যোগফল বিভাজন</th>
                      <th style={{ padding: '9px 10px', textAlign: 'right' }}>সর্বমোট টাকা</th>
                      <th style={{ padding: '9px 10px', textAlign: 'center', width: '170px' }}>অ্যাকশন</th>
                    </tr>
                  </thead>
                  <tbody>
                    {displayedDepositBatches.map((dep, idx) => (
                      <tr
                        key={dep.id || idx}
                        style={{
                          background: idx % 2 === 0 ? '#fff' : '#fbfcfd',
                          borderBottom: '1px solid #f1f5f9'
                        }}
                      >
                        <td style={{ textAlign: 'center', padding: '9px 10px', fontWeight: 700, color: '#64748b' }}>
                          {toBnDigits(idx + 1)}
                        </td>
                        <td style={{ padding: '9px 10px', whiteSpace: 'nowrap', fontWeight: 700, color: '#1e293b' }}>
                          {dep.deposit_date}
                        </td>
                        <td style={{ padding: '9px 10px' }}>
                          <div style={{ fontWeight: 800, color: '#047857', fontFamily: 'monospace' }}>
                            {dep.deposit_no}
                          </div>
                          {dep.remarks && (
                            <div style={{ fontSize: '10px', color: '#64748b', marginTop: '2px' }}>
                              নোট: {dep.remarks}
                            </div>
                          )}
                        </td>
                        <td style={{ padding: '9px 10px' }}>
                          <div style={{ fontWeight: 700, color: '#0f172a' }}>
                            প্রদানকারী: <span style={{ color: '#0369a1' }}>{dep.deposited_by}</span>
                          </div>
                          <div style={{ fontSize: '10.5px', color: '#047857', fontWeight: 600 }}>
                            গ্রহণকারী: <b>{(!dep.received_by || dep.received_by.includes('আলমগীর')) && !liveOfficePerson.name.includes('আলমগীর') ? liveOfficePerson.fullNameWithDesig : dep.received_by}</b>
                          </div>
                        </td>
                        <td style={{ textAlign: 'center', padding: '9px 10px' }}>
                          <span style={{ background: '#ecfdf5', color: '#047857', border: '1px solid #a7f3d0', padding: '2px 8px', borderRadius: '12px', fontSize: '11px', fontWeight: 800 }}>
                            {toBnDigits(dep.student_count || (dep.receipt_ids || []).length)} জন
                          </span>
                        </td>
                        <td style={{ padding: '9px 10px' }}>
                          {(() => {
                            let effBreakdown = dep.head_breakdown || {};
                            if (Array.isArray(dep.receipt_ids) && dep.receipt_ids.length > 0) {
                              const included = getDepositRecords(dep);
                              if (included.length > 0) {
                                const b = { 'বেতন খাত': 0, 'পরীক্ষার ফি খাত': 0, 'জরিমানা খাত': 0, 'সেশন চার্জ খাত': 0, 'অন্যান্য খাত': 0 };
                                included.forEach(r => {
                                  const alloc = allocateReceiptHeadDiscounts(r);
                                  Object.keys(alloc.categoryNetTotals).forEach(cat => {
                                    b[cat] = (b[cat] || 0) + (alloc.categoryNetTotals[cat] || 0);
                                  });
                                });
                                effBreakdown = b;
                              }
                            }
                            return (
                              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '3px' }}>
                                {Object.entries(effBreakdown).filter(([_, amt]) => amt > 0).map(([k, amt]) => (
                                  <span
                                    key={k}
                                    style={{
                                      background: '#f8fafc',
                                      color: '#334155',
                                      border: '1px solid #cbd5e1',
                                      borderRadius: '4px',
                                      padding: '1px 5px',
                                      fontSize: '10px'
                                    }}
                                  >
                                    {k}: <b>৳{toBnDigits(amt)}</b>
                                  </span>
                                ))}
                              </div>
                            );
                          })()}
                        </td>
                        <td style={{ textAlign: 'right', padding: '9px 10px', fontWeight: 900, color: '#047857', fontSize: '13px', whiteSpace: 'nowrap' }}>
                          {formatMoney(dep.total_amount)}
                        </td>
                        <td style={{ textAlign: 'center', padding: '9px 10px' }}>
                          <div style={{ display: 'flex', gap: '4px', justifyContent: 'center' }}>
                            <button
                              type="button"
                              onClick={() => handlePrintDepositBatchStatement(dep)}
                              style={{
                                background: 'linear-gradient(135deg, #059669 0%, #047857 100%)',
                                color: '#fff',
                                border: 'none',
                                padding: '4px 8px',
                                borderRadius: '4px',
                                fontSize: '10.5px',
                                fontWeight: 800,
                                cursor: 'pointer',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '3px'
                              }}
                              title="বিদ্যালয়ের প্যাডে চালান বিবরণী প্রিন্ট করুন"
                            >
                              🖨️ চালান
                            </button>
                            <button
                              type="button"
                              onClick={() => setViewingDepositDetails(dep)}
                              style={{
                                background: '#eff6ff',
                                color: '#1d4ed8',
                                border: '1px solid #bfdbfe',
                                padding: '4px 7px',
                                borderRadius: '4px',
                                fontSize: '10.5px',
                                fontWeight: 700,
                                cursor: 'pointer'
                              }}
                              title="অন্তর্ভুক্ত শিক্ষার্থীদের তালিকা দেখুন"
                            >
                              👁️
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingDepositBatch(JSON.parse(JSON.stringify(dep)))}
                              style={{
                                background: '#fffbeb',
                                color: '#b45309',
                                border: '1px solid #fde68a',
                                padding: '4px 7px',
                                borderRadius: '4px',
                                fontSize: '10.5px',
                                fontWeight: 700,
                                cursor: 'pointer'
                              }}
                              title="চালানের বিবরণ সম্পাদনা করুন"
                            >
                              ✏️
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteDepositBatch(dep)}
                              style={{
                                background: '#fef2f2',
                                color: '#dc2626',
                                border: '1px solid #fecaca',
                                padding: '4px 7px',
                                borderRadius: '4px',
                                fontSize: '10.5px',
                                fontWeight: 700,
                                cursor: 'pointer'
                              }}
                              title="চালানটি মুছে শিক্ষার্থীদের কালেকশন অজমাকৃত তালিকায় ফেরত নিন"
                            >
                              🗑️
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {displayedDepositBatches.length === 0 && (
                      <tr>
                        <td colSpan="8" style={{ textAlign: 'center', padding: '30px', color: '#64748b' }}>
                          🔍 কোনো ফি জমার চালান বা খতিয়ান রেকর্ড পাওয়া যায়নি।
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* MODAL 1: VIEW DEPOSIT DETAILS (অন্তর্ভুক্ত শিক্ষার্থী তালিকা)  */}
          {/* ========================================================= */}
          {viewingDepositDetails && (
            <div style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(15, 23, 42, 0.65)',
              zIndex: 9999,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '16px',
              backdropFilter: 'blur(3px)'
            }}>
              <div style={{
                background: '#ffffff',
                borderRadius: '12px',
                border: '2px solid #047857',
                boxShadow: '0 10px 30px rgba(0,0,0,0.25)',
                width: '100%',
                maxWidth: '820px',
                maxHeight: '90vh',
                overflowY: 'auto',
                padding: '22px'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1.5px solid #e2e8f0', paddingBottom: '12px', marginBottom: '14px' }}>
                  <div>
                    <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 800, color: '#047857', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span>📜</span> চালান বিবরণ ও শিক্ষার্থী তালিকা
                    </h3>
                    <div style={{ fontSize: '11.5px', color: '#64748b', marginTop: '2px' }}>
                      চালান নং: <b>{viewingDepositDetails.deposit_no}</b> | জমার তারিখ: {viewingDepositDetails.deposit_date}
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <button
                      type="button"
                      onClick={() => handlePrintDepositBatchStatement(viewingDepositDetails)}
                      style={{ background: '#047857', color: '#fff', border: 'none', padding: '5px 12px', borderRadius: '5px', fontSize: '11.5px', fontWeight: 700, cursor: 'pointer' }}
                    >
                      🖨️ চালান প্রিন্ট
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewingDepositDetails(null)}
                      style={{ background: '#f1f5f9', border: 'none', borderRadius: '50%', width: '28px', height: '28px', cursor: 'pointer', fontWeight: 800, color: '#64748b' }}
                    >
                      ✕
                    </button>
                  </div>
                </div>

                {/* Head Breakdown Tags */}
                <div style={{ background: '#f8fafc', padding: '10px 14px', borderRadius: '8px', border: '1px solid #e2e8f0', marginBottom: '14px', display: 'flex', flexWrap: 'wrap', gap: '10px', justifyContent: 'space-between' }}>
                  <div>
                    <div style={{ fontSize: '11px', color: '#64748b' }}>জমা প্রদানকারী:</div>
                    <div style={{ fontSize: '12px', fontWeight: 700, color: '#1e293b' }}>{viewingDepositDetails.deposited_by}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '11px', color: '#64748b' }}>গ্রহণকারী অফিস সহকারী:</div>
                    <div style={{ fontSize: '12px', fontWeight: 700, color: '#047857' }}>
                      {(!viewingDepositDetails.received_by || viewingDepositDetails.received_by.includes('আলমগীর')) && !liveOfficePerson.name.includes('আলমগীর') ? liveOfficePerson.fullNameWithDesig : viewingDepositDetails.received_by}
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: '11px', color: '#64748b' }}>সর্বমোট টাকা:</div>
                    <div style={{ fontSize: '14px', fontWeight: 900, color: '#047857' }}>{formatMoney(viewingDepositDetails.total_amount)}</div>
                  </div>
                </div>

                {/* Students Table in this Challan */}
                <div style={{ border: '1px solid #e2e8f0', borderRadius: '6px', overflow: 'hidden' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11px', textAlign: 'left' }}>
                    <thead style={{ background: '#f1f5f9', color: '#475569', borderBottom: '1px solid #cbd5e1' }}>
                      <tr>
                        <th style={{ padding: '6px 8px', textAlign: 'center', width: '30px' }}>নং</th>
                        <th style={{ padding: '6px 8px' }}>রশিদ নং</th>
                        <th style={{ padding: '6px 8px' }}>আদায়ের তারিখ</th>
                        <th style={{ padding: '6px 8px' }}>শিক্ষার্থী, শ্রেণি ও রোল</th>
                        <th style={{ padding: '6px 8px' }}>খাতভিত্তিক বিবরণ</th>
                        <th style={{ padding: '6px 8px', textAlign: 'right' }}>আদায়কৃত টাকা</th>
                      </tr>
                    </thead>
                    <tbody>
                      {getDepositRecords(viewingDepositDetails).map((r, sIdx) => (
                        <tr key={r.id || sIdx} style={{ borderBottom: '1px solid #f1f5f9' }}>
                          <td style={{ textAlign: 'center', padding: '6px 8px', color: '#64748b' }}>{toBnDigits(sIdx + 1)}</td>
                          <td style={{ padding: '6px 8px', fontFamily: 'monospace', fontWeight: 700, color: '#047857' }}>{r.receipt_no}</td>
                          <td style={{ padding: '6px 8px' }}>{r.date}</td>
                          <td style={{ padding: '6px 8px' }}>
                            <b>{r.student_name}</b> (শ্রেণি: {toBnDigits(r.class_name)}, রোল: {toBnDigits(r.roll_no)})
                          </td>
                          <td style={{ padding: '6px 8px' }}>
                            {(r.items || [{ name: 'মাসিক বেতন', amount: r.paid_amount }]).map(i => `${i.name}: ৳${toBnDigits(i.amount)}`).join(', ')}
                          </td>
                          <td style={{ textAlign: 'right', padding: '6px 8px', fontWeight: 800, color: '#047857' }}>
                            {formatMoney(r.paid_amount)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* MODAL 2: EDIT DEPOSIT BATCH (চালানের তথ্য সম্পাদনা)         */}
          {/* ========================================================= */}
          {editingDepositBatch && (
            <div style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(15, 23, 42, 0.65)',
              zIndex: 9999,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '16px',
              backdropFilter: 'blur(3px)'
            }}>
              <div style={{
                background: '#ffffff',
                borderRadius: '12px',
                border: '2px solid #047857',
                boxShadow: '0 10px 30px rgba(0,0,0,0.25)',
                width: '100%',
                maxWidth: '560px',
                padding: '20px'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1.5px solid #e2e8f0', paddingBottom: '10px', marginBottom: '14px' }}>
                  <h3 style={{ margin: 0, fontSize: '15.5px', fontWeight: 800, color: '#047857', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span>✏️</span> ফি জমার চালান তথ্য সম্পাদনা
                  </h3>
                  <button
                    type="button"
                    onClick={() => setEditingDepositBatch(null)}
                    style={{ background: '#f1f5f9', border: 'none', borderRadius: '50%', width: '28px', height: '28px', cursor: 'pointer', fontWeight: 800, color: '#64748b' }}
                  >
                    ✕
                  </button>
                </div>

                <form onSubmit={handleSaveEditedDepositBatch} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                    <div>
                      <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '3px' }}>জমার তারিখ *</label>
                      <input
                        type="date"
                        value={editingDepositBatch.deposit_date || ''}
                        onChange={e => setEditingDepositBatch({ ...editingDepositBatch, deposit_date: e.target.value })}
                        required
                        style={{ width: '100%', padding: '7px 9px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12px' }}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '3px' }}>চালান / দাখিলা নং *</label>
                      <input
                        type="text"
                        value={editingDepositBatch.deposit_no || ''}
                        onChange={e => setEditingDepositBatch({ ...editingDepositBatch, deposit_no: e.target.value })}
                        required
                        style={{ width: '100%', padding: '7px 9px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12px', fontWeight: 700 }}
                      />
                    </div>
                  </div>

                  <div>
                    <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '3px' }}>জমা প্রদানকারী *</label>
                    <input
                      type="text"
                      value={editingDepositBatch.deposited_by || ''}
                      onChange={e => setEditingDepositBatch({ ...editingDepositBatch, deposited_by: e.target.value })}
                      required
                      style={{ width: '100%', padding: '7px 9px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12px' }}
                    />
                  </div>

                  <div>
                    <label style={{ fontSize: '11px', fontWeight: 700, color: '#047857', display: 'block', marginBottom: '3px' }}>গ্রহণকারী অফিস সহকারী *</label>
                    <input
                      type="text"
                      list="magra-office-staff-datalist"
                      value={editingDepositBatch.received_by || ''}
                      onChange={e => setEditingDepositBatch({ ...editingDepositBatch, received_by: e.target.value })}
                      required
                      style={{ width: '100%', padding: '7px 9px', borderRadius: '6px', border: '1.5px solid #047857', fontSize: '12px', fontWeight: 700 }}
                    />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '130px 1fr', gap: '10px' }}>
                    <div>
                      <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '3px' }}>মাধ্যম</label>
                      <select
                        value={editingDepositBatch.payment_method || 'cash'}
                        onChange={e => setEditingDepositBatch({ ...editingDepositBatch, payment_method: e.target.value })}
                        style={{ width: '100%', padding: '7px 8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12px', background: '#fff' }}
                      >
                        <option value="cash">নগদ ক্যাশ</option>
                        <option value="bkash">বিকাশ</option>
                        <option value="bank">ব্যাংক</option>
                      </select>
                    </div>
                    <div>
                      <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '3px' }}>মন্তব্য</label>
                      <input
                        type="text"
                        value={editingDepositBatch.remarks || ''}
                        onChange={e => setEditingDepositBatch({ ...editingDepositBatch, remarks: e.target.value })}
                        style={{ width: '100%', padding: '7px 9px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12px' }}
                      />
                    </div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '8px', borderTop: '1px solid #e2e8f0', paddingTop: '12px' }}>
                    <button
                      type="button"
                      onClick={() => setEditingDepositBatch(null)}
                      style={{ background: '#f8fafc', color: '#64748b', border: '1px solid #cbd5e1', padding: '7px 14px', borderRadius: '5px', fontSize: '12px', fontWeight: 700, cursor: 'pointer' }}
                    >
                      বাতিল
                    </button>
                    <button
                      type="submit"
                      style={{ background: '#047857', color: '#fff', border: 'none', padding: '7px 18px', borderRadius: '5px', fontSize: '12px', fontWeight: 800, cursor: 'pointer' }}
                    >
                      💾 সংরক্ষণ করুন
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}



      {/* TAB 3: INSTITUTIONAL INCOME LEDGER                        */}
      {/* ========================================================= */}
      {activeTab === 'income' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(320px, 380px) 1fr', gap: '20px', alignItems: 'start' }}>

          {/* Left Form: Add Institutional Income */}
          <div style={{ background: '#ffffff', borderRadius: '12px', border: '1.5px solid #0284c7', padding: '18px', boxShadow: '0 2px 6px rgba(0,0,0,0.04)' }}>
            <h3 style={{ margin: '0 0 12px', fontSize: '15px', fontWeight: 800, color: '#0369a1', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span>📥</span> নতুন প্রাতিষ্ঠানিক আয় ভাউচার
            </h3>

            {incomeMsg && (
              <div style={{ background: '#e0f2fe', color: '#0369a1', padding: '8px 12px', borderRadius: '6px', fontSize: '12px', fontWeight: 700, marginBottom: '10px' }}>
                {incomeMsg}
              </div>
            )}

            <form onSubmit={handleAddIncome} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                  <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569' }}>আয়ের খাত *</label>
                  <div style={{ display: 'flex', gap: '5px' }}>
                    <button
                      type="button"
                      onClick={() => handleQuickAddCategory('income')}
                      style={{ background: '#e0f2fe', color: '#0369a1', border: '1px solid #7dd3fc', borderRadius: '4px', padding: '2px 7px', fontSize: '10.5px', fontWeight: 700, cursor: 'pointer' }}
                      title="নতুন খাত যুক্ত করুন"
                    >
                      ➕ নতুন খাত
                    </button>
                    <button
                      type="button"
                      onClick={() => handleOpenCategoryManager('income')}
                      style={{ background: '#f1f5f9', color: '#475569', border: '1px solid #cbd5e1', borderRadius: '4px', padding: '2px 7px', fontSize: '10.5px', fontWeight: 600, cursor: 'pointer' }}
                      title="সকল আয়ের খাত পরিচালনা ও সম্পাদনা"
                    >
                      ⚙️ পরিচালনা
                    </button>
                  </div>
                </div>
                <select
                  value={newIncome.category}
                  onChange={e => {
                    if (e.target.value === '__NEW__') {
                      handleQuickAddCategory('income');
                    } else {
                      setNewIncome({ ...newIncome, category: e.target.value });
                    }
                  }}
                  style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px', fontWeight: 600 }}
                  required
                >
                  {incomeCategories.map(h => (
                    <option key={h} value={h}>{h}</option>
                  ))}
                  <option value="__NEW__">➕ নতুন আয়ের খাত যুক্ত করুন...</option>
                </select>
              </div>

              <div>
                <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '3px' }}>আয়ের শিরোনাম / বিবরণ *</label>
                <input
                  type="text"
                  placeholder="যেমন: মার্কেট দোকান নং ১ এর সেপ্টেম্বর ভাড়া"
                  value={newIncome.title}
                  onChange={e => setNewIncome({ ...newIncome, title: e.target.value })}
                  style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px' }}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '3px' }}>টাকার পরিমাণ *</label>
                  <input
                    type="number"
                    placeholder="যেমন: ১২০০০"
                    value={newIncome.amount}
                    onChange={e => setNewIncome({ ...newIncome, amount: e.target.value })}
                    style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', fontWeight: 700, color: '#0369a1' }}
                    required
                  />
                </div>
                <div>
                  <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '3px' }}>তারিখ *</label>
                  <input
                    type="date"
                    value={newIncome.date}
                    onChange={e => setNewIncome({ ...newIncome, date: e.target.value })}
                    style={{ width: '100%', padding: '6px 8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12px' }}
                    required
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '3px' }}>প্রদানকারীর নাম / উৎস</label>
                  <input
                    type="text"
                    placeholder="ব্যক্তি / প্রতিষ্ঠানের নাম"
                    value={newIncome.payer_name}
                    onChange={e => setNewIncome({ ...newIncome, payer_name: e.target.value })}
                    style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12px' }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '3px' }}>গ্রহণের মাধ্যম</label>
                  <select
                    value={newIncome.method}
                    onChange={e => setNewIncome({ ...newIncome, method: e.target.value })}
                    style={{ width: '100%', padding: '7px 8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12px' }}
                  >
                    <option value="cash">নগদ ক্যাশ</option>
                    <option value="bank">ব্যাংক একাউন্ট</option>
                    <option value="bkash">বিকাশ</option>
                    <option value="check">ব্যাংক চেক / ড্রাফট</option>
                  </select>
                </div>
              </div>

              <div>
                <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '3px' }}>ভাউচার / মানি রিসিট নম্বর</label>
                <input
                  type="text"
                  placeholder="যেমন: আয়-২০২৬-০০৪"
                  value={newIncome.voucher_no}
                  onChange={e => setNewIncome({ ...newIncome, voucher_no: e.target.value })}
                  style={{ width: '100%', padding: '6px 8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12px' }}
                />
              </div>

              <div>
                <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '3px' }}>মন্তব্য</label>
                <input
                  type="text"
                  placeholder="সংক্ষিপ্ত নোট"
                  value={newIncome.note}
                  onChange={e => setNewIncome({ ...newIncome, note: e.target.value })}
                  style={{ width: '100%', padding: '6px 8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12px' }}
                />
              </div>

              <button
                type="submit"
                style={{
                  background: 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)',
                  color: '#fff', border: 'none', padding: '10px 18px', borderRadius: '7px',
                  fontWeight: 700, fontSize: '13.5px', cursor: 'pointer', marginTop: '6px',
                  boxShadow: '0 2px 6px rgba(2,132,199,0.25)'
                }}
              >
                ➕ আয় ভাউচার সংরক্ষণ করুন
              </button>
            </form>
          </div>

          {/* Right Table: Institutional Income Records */}
          <div style={{ background: '#ffffff', borderRadius: '12px', border: '1px solid #cbd5e1', padding: '18px', boxShadow: '0 2px 6px rgba(0,0,0,0.04)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '8px' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 800, color: '#0369a1' }}>
                  প্রাতিষ্ঠানিক আয়ের খাতা (Income Register)
                </h3>
                <small style={{ color: '#64748b' }}>অফিস সহকারীর নিকট জমাকৃত ফি চালান এবং বিদ্যালয়ের অন্যান্য সকল প্রাতিষ্ঠানিক আয়সমূহ</small>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <span style={{ background: '#e0f2fe', color: '#0369a1', padding: '5px 12px', borderRadius: '15px', fontWeight: 700, fontSize: '12px' }}>
                  {incomeClassFilter === 'all'
                    ? `মোট প্রাতিষ্ঠানিক আয়: ${formatMoney(totalOtherIncome)}`
                    : `${getClassBnOrdinal(incomeClassFilter)} শ্রেণির মোট আয়: ${formatMoney(filteredIncomeTotal)}`}
                </span>
                <select
                  aria-label="শ্রেণি নির্বাচন (আয় বিবরণী)"
                  value={incomeClassFilter}
                  onChange={(e) => setIncomeClassFilter(e.target.value)}
                  style={{
                    padding: '6px 10px',
                    borderRadius: '7px',
                    border: '1.5px solid #0284c7',
                    background: '#f0f9ff',
                    color: '#0369a1',
                    fontWeight: 700,
                    fontSize: '12px',
                    cursor: 'pointer'
                  }}
                >
                  <option value="all">🏫 সকল শ্রেণি (প্রাতিষ্ঠানিক)</option>
                  <option value="6">📘 ৬ষ্ঠ শ্রেণি</option>
                  <option value="7">📗 ৭ম শ্রেণি</option>
                  <option value="8">📙 ৮ম শ্রেণি</option>
                  <option value="9">📕 ৯ম শ্রেণি</option>
                  <option value="10">📒 ১০ম শ্রেণি</option>
                </select>
                <button
                  type="button"
                  onClick={() => handlePrintIncomeStatement(incomeClassFilter)}
                  style={{
                    background: 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)',
                    color: '#fff', border: 'none', padding: '6px 14px', borderRadius: '7px',
                    fontWeight: 700, fontSize: '12px', cursor: 'pointer', display: 'flex',
                    alignItems: 'center', gap: '5px', boxShadow: '0 2px 6px rgba(2,132,199,0.25)'
                  }}
                  title={incomeClassFilter === 'all' ? 'প্রাতিষ্ঠানিক আয় বিবরণী ও রেজিস্টার প্রিন্ট অথবা PDF সংরক্ষণ করুন' : `${getClassBnOrdinal(incomeClassFilter)} শ্রেণির আয় বিবরণী প্রিন্ট অথবা PDF সংরক্ষণ করুন`}
                >
                  {incomeClassFilter === 'all'
                    ? '🖨️ আয় বিবরণী প্রিন্ট / 📥 PDF'
                    : `🖨️ ${getClassBnOrdinal(incomeClassFilter)} শ্রেণির প্রিন্ট / 📥 PDF`}
                </button>
                {incomeClassFilter !== 'all' && (
                  <button
                    type="button"
                    onClick={() => handlePrintIncomeStatement('all')}
                    style={{
                      background: '#f8fafc',
                      color: '#0369a1', border: '1px solid #bae6fd', padding: '6px 10px', borderRadius: '7px',
                      fontWeight: 700, fontSize: '11.5px', cursor: 'pointer', display: 'flex',
                      alignItems: 'center', gap: '4px'
                    }}
                    title="সকল শ্রেণি মিলে সম্পূর্ণ প্রাতিষ্ঠানিক আয় বিবরণী প্রিন্ট করুন"
                  >
                    🏫 সম্পূর্ণ প্রাতিষ্ঠানিক প্রিন্ট
                  </button>
                )}
              </div>
            </div>

            <div className="table-wrap" style={{ overflowX: 'auto', border: '1px solid #e2e8f0', borderRadius: '8px' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
                <thead>
                  <tr style={{ background: '#f8fafc', borderBottom: '2px solid #cbd5e1' }}>
                    <th style={{ padding: '8px', textAlign: 'center', width: '45px' }}>ক্র.</th>
                    <th style={{ padding: '8px 10px', textAlign: 'left', width: '110px' }}>ভাউচার নং</th>
                    <th style={{ padding: '8px', textAlign: 'center', width: '85px' }}>তারিখ</th>
                    <th style={{ padding: '8px 10px', textAlign: 'left' }}>খাত ও বিবরণ</th>
                    <th style={{ padding: '8px 10px', textAlign: 'left', width: '120px' }}>উৎস / প্রদাতা</th>
                    <th style={{ padding: '8px', textAlign: 'center', width: '70px' }}>মাধ্যম</th>
                    <th style={{ padding: '8px 10px', textAlign: 'right', width: '100px' }}>পরিমাণ</th>
                    <th style={{ padding: '8px', textAlign: 'center', width: '125px' }}>অ্যাকশন</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredDisplayIncomes.map((inc, idx) => (
                    <tr key={inc.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                      <td style={{ textAlign: 'center', padding: '8px 4px', color: '#64748b' }}>{toBnDigits(idx + 1)}</td>
                      <td style={{ padding: '8px 10px', fontFamily: 'monospace', fontWeight: 700, color: '#0284c7' }}>{inc.voucher_no}</td>
                      <td style={{ textAlign: 'center', padding: '8px' }}>{formatDateBn(inc.date)}</td>
                      <td style={{ padding: '8px 10px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                          <strong style={{ color: '#0f172a' }}>{inc.title}</strong>
                          {inc.is_auto_deposit && (
                            <span style={{ background: '#ecfdf5', color: '#047857', border: '1px solid #a7f3d0', padding: '1px 6px', borderRadius: '4px', fontSize: '10px', fontWeight: 800 }}>
                              🏦 ফি জমার চালান
                            </span>
                          )}
                        </div>
                        <small style={{ display: 'block', color: '#64748b', fontSize: '10.5px' }}>{inc.category}</small>
                        {inc.note && (
                          <small style={{ display: 'block', color: '#059669', fontSize: '10.5px', marginTop: '2px' }}>
                            {inc.note}
                          </small>
                        )}
                      </td>
                      <td style={{ padding: '8px 10px', color: '#334155' }}>{inc.payer_name}</td>
                      <td style={{ textAlign: 'center', padding: '8px' }}>{inc.method}</td>
                      <td style={{ textAlign: 'right', padding: '8px 10px', fontWeight: 800, color: '#0369a1' }}>{formatMoney(inc.amount)}</td>
                      <td style={{ textAlign: 'center', padding: '6px 8px', whiteSpace: 'nowrap' }}>
                        {inc.deposit_id && (
                          <button
                            type="button"
                            onClick={() => {
                              const dep = feeDeposits.find(d => d.id === inc.deposit_id);
                              if (dep) handlePrintDepositBatchStatement(dep);
                              else alert('চালান রেকর্ডটি পাওয়া যায়নি।');
                            }}
                            style={{
                              background: '#047857', color: '#fff', border: 'none',
                              padding: '3px 7px', borderRadius: '4px', fontSize: '11px', fontWeight: 700,
                              cursor: 'pointer', marginRight: '4px'
                            }}
                            title="অফিশিয়াল প্যাডে চালান বিবরণী প্রিন্ট করুন"
                          >
                            🖨️ চালান
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            if (inc.deposit_id) {
                              const dep = feeDeposits.find(d => d.id === inc.deposit_id);
                              if (dep) {
                                setEditingDepositBatch(JSON.parse(JSON.stringify(dep)));
                                setActiveTab('deposit_history');
                                setDepositSubView('history');
                                return;
                              }
                            }
                            setEditingIncome({ ...inc });
                          }}
                          style={{
                            background: '#e0f2fe', color: '#0284c7', border: '1px solid #7dd3fc',
                            padding: '3px 7px', borderRadius: '4px', fontSize: '11px', fontWeight: 700,
                            cursor: 'pointer', marginRight: '4px'
                          }}
                          title="আয়ের এন্ট্রি সম্পাদনা করুন"
                        >
                          ✏️ এডিট
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteIncome(inc.id, inc.voucher_no)}
                          style={{
                            background: '#fee2e2', color: '#dc2626', border: '1px solid #fca5a5',
                            padding: '3px 6px', borderRadius: '4px', fontSize: '11px', fontWeight: 700,
                            cursor: 'pointer'
                          }}
                          title="মুছে ফেলুন"
                        >
                          🗑️
                        </button>
                      </td>
                    </tr>
                  ))}
                  {!filteredDisplayIncomes.length && (
                    <tr>
                      <td colSpan="8" style={{ textAlign: 'center', padding: '24px', color: '#64748b' }}>
                        {incomeClassFilter === 'all' ? 'কোনো আয়ের এন্ট্রি নেই।' : `${getClassBnOrdinal(incomeClassFilter)} শ্রেণির কোনো আয়ের এন্ট্রি নেই।`}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB 4: INSTITUTIONAL EXPENSE LEDGER                       */}
      {/* ========================================================= */}
      {activeTab === 'expense' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(320px, 380px) 1fr', gap: '20px', alignItems: 'start' }}>

          {/* Left Form: Add Institutional Expense */}
          <div style={{ background: '#ffffff', borderRadius: '12px', border: '1.5px solid #dc2626', padding: '18px', boxShadow: '0 2px 6px rgba(0,0,0,0.04)' }}>
            <h3 style={{ margin: '0 0 12px', fontSize: '15px', fontWeight: 800, color: '#b91c1c', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span>📤</span> নতুন প্রাতিষ্ঠানিক ব্যয় (খরচ) ভাউচার
            </h3>

            {expenseMsg && (
              <div style={{ background: '#fee2e2', color: '#b91c1c', padding: '8px 12px', borderRadius: '6px', fontSize: '12px', fontWeight: 700, marginBottom: '10px' }}>
                {expenseMsg}
              </div>
            )}

            <form onSubmit={handleAddExpense} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                  <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569' }}>ব্যয়ের খাত *</label>
                  <div style={{ display: 'flex', gap: '5px' }}>
                    <button
                      type="button"
                      onClick={() => handleQuickAddCategory('expense')}
                      style={{ background: '#fee2e2', color: '#dc2626', border: '1px solid #fca5a5', borderRadius: '4px', padding: '2px 7px', fontSize: '10.5px', fontWeight: 700, cursor: 'pointer' }}
                      title="নতুন ব্যয়ের খাত যুক্ত করুন"
                    >
                      ➕ নতুন খাত
                    </button>
                    <button
                      type="button"
                      onClick={() => handleOpenCategoryManager('expense')}
                      style={{ background: '#f1f5f9', color: '#475569', border: '1px solid #cbd5e1', borderRadius: '4px', padding: '2px 7px', fontSize: '10.5px', fontWeight: 600, cursor: 'pointer' }}
                      title="সকল ব্যয়ের খাত পরিচালনা ও সম্পাদনা"
                    >
                      ⚙️ পরিচালনা
                    </button>
                  </div>
                </div>
                <select
                  value={newExpense.category}
                  onChange={e => {
                    if (e.target.value === '__NEW__') {
                      handleQuickAddCategory('expense');
                    } else {
                      setNewExpense({ ...newExpense, category: e.target.value });
                    }
                  }}
                  style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px', fontWeight: 600 }}
                  required
                >
                  {expenseCategories.map(h => (
                    <option key={h} value={h}>{h}</option>
                  ))}
                  <option value="__NEW__">➕ নতুন ব্যয়ের খাত যুক্ত করুন...</option>
                </select>
              </div>

              <div>
                <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '3px' }}>ব্যয়ের শিরোনাম / বিবরণ *</label>
                <input
                  type="text"
                  placeholder="যেমন: সেপ্টেম্বর মাসের বিদ্যুৎ বিল পরিশোধ"
                  value={newExpense.title}
                  onChange={e => setNewExpense({ ...newExpense, title: e.target.value })}
                  style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px' }}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '3px' }}>টাকার পরিমাণ *</label>
                  <input
                    type="number"
                    placeholder="যেমন: ৫৪২০"
                    value={newExpense.amount}
                    onChange={e => setNewExpense({ ...newExpense, amount: e.target.value })}
                    style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', fontWeight: 700, color: '#dc2626' }}
                    required
                  />
                </div>
                <div>
                  <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '3px' }}>তারিখ *</label>
                  <input
                    type="date"
                    value={newExpense.date}
                    onChange={e => setNewExpense({ ...newExpense, date: e.target.value })}
                    style={{ width: '100%', padding: '6px 8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12px' }}
                    required
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '3px' }}>গ্রহীতার নাম / ভেন্ডর</label>
                  <input
                    type="text"
                    placeholder="যেমন: টাঙ্গাইল পল্লী বিদ্যুৎ"
                    value={newExpense.payee_name}
                    onChange={e => setNewExpense({ ...newExpense, payee_name: e.target.value })}
                    style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12px' }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '3px' }}>পরিশোধ মাধ্যম</label>
                  <select
                    value={newExpense.method}
                    onChange={e => setNewExpense({ ...newExpense, method: e.target.value })}
                    style={{ width: '100%', padding: '7px 8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12px' }}
                  >
                    <option value="cash">নগদ ক্যাশ</option>
                    <option value="bank">ব্যাংক একাউন্ট</option>
                    <option value="check">ব্যাংক চেক</option>
                    <option value="bkash">বিকাশ</option>
                  </select>
                </div>
              </div>

              <div>
                <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '3px' }}>অনুমোদনকারী কর্মকর্তা</label>
                <input
                  type="text"
                  value={newExpense.approved_by}
                  onChange={e => setNewExpense({ ...newExpense, approved_by: e.target.value })}
                  style={{ width: '100%', padding: '6px 8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12px' }}
                />
              </div>

              <div>
                <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '3px' }}>ভাউচার / বিল নম্বর</label>
                <input
                  type="text"
                  placeholder="যেমন: ব্যয়-২০২৬-০০৫"
                  value={newExpense.voucher_no}
                  onChange={e => setNewExpense({ ...newExpense, voucher_no: e.target.value })}
                  style={{ width: '100%', padding: '6px 8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12px' }}
                />
              </div>

              <button
                type="submit"
                style={{
                  background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
                  color: '#fff', border: 'none', padding: '10px 18px', borderRadius: '7px',
                  fontWeight: 700, fontSize: '13.5px', cursor: 'pointer', marginTop: '6px',
                  boxShadow: '0 2px 6px rgba(220,38,38,0.25)'
                }}
              >
                ➕ ব্যয় ভাউচার সংরক্ষণ করুন
              </button>
            </form>
          </div>

          {/* Right Table: Institutional Expenses Records */}
          <div style={{ background: '#ffffff', borderRadius: '12px', border: '1px solid #cbd5e1', padding: '18px', boxShadow: '0 2px 6px rgba(0,0,0,0.04)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '8px' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 800, color: '#b91c1c' }}>
                  প্রাতিষ্ঠানিক ব্যয়ের খাতা (Expense Register)
                </h3>
                <small style={{ color: '#64748b' }}>শিক্ষক-কর্মচারী ভাতা, ইউটিলিটি, পরীক্ষা ও যাবতীয় প্রাতিষ্ঠানিক ব্যয়</small>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <span style={{ background: '#fee2e2', color: '#b91c1c', padding: '5px 12px', borderRadius: '15px', fontWeight: 700, fontSize: '12px' }}>
                  মোট ব্যয়: {formatMoney(totalExpense)}
                </span>
                <button
                  type="button"
                  onClick={handlePrintExpenseStatement}
                  style={{
                    background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
                    color: '#fff', border: 'none', padding: '6px 14px', borderRadius: '7px',
                    fontWeight: 700, fontSize: '12px', cursor: 'pointer', display: 'flex',
                    alignItems: 'center', gap: '5px', boxShadow: '0 2px 6px rgba(220,38,38,0.25)'
                  }}
                  title="প্রাতিষ্ঠানিক ব্যয়ের বিবরণী ও ভাউচার রেজিস্টার প্রিন্ট অথবা PDF সংরক্ষণ করুন"
                >
                  🖨️ ব্যয় বিবরণী প্রিন্ট / 📥 PDF
                </button>
              </div>
            </div>

            <div className="table-wrap" style={{ overflowX: 'auto', border: '1px solid #e2e8f0', borderRadius: '8px' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
                <thead>
                  <tr style={{ background: '#f8fafc', borderBottom: '2px solid #cbd5e1' }}>
                    <th style={{ padding: '8px', textAlign: 'center', width: '45px' }}>ক্র.</th>
                    <th style={{ padding: '8px 10px', textAlign: 'left', width: '110px' }}>ভাউচার নং</th>
                    <th style={{ padding: '8px', textAlign: 'center', width: '85px' }}>তারিখ</th>
                    <th style={{ padding: '8px 10px', textAlign: 'left' }}>খাত ও ব্যয়ের বিবরণ</th>
                    <th style={{ padding: '8px 10px', textAlign: 'left', width: '120px' }}>প্রাপক / ভেন্ডর</th>
                    <th style={{ padding: '8px', textAlign: 'center', width: '70px' }}>মাধ্যম</th>
                    <th style={{ padding: '8px 10px', textAlign: 'right', width: '100px' }}>পরিমাণ</th>
                    <th style={{ padding: '8px', textAlign: 'center', width: '100px' }}>অ্যাকশন</th>
                  </tr>
                </thead>
                <tbody>
                  {expenses.filter(matchesFinanceSessionYear).map((exp, idx) => (
                    <tr key={exp.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                      <td style={{ textAlign: 'center', padding: '8px 4px', color: '#64748b' }}>{toBnDigits(idx + 1)}</td>
                      <td style={{ padding: '8px 10px', fontFamily: 'monospace', fontWeight: 700, color: '#dc2626' }}>{exp.voucher_no}</td>
                      <td style={{ textAlign: 'center', padding: '8px' }}>{formatDateBn(exp.date)}</td>
                      <td style={{ padding: '8px 10px' }}>
                        <strong style={{ color: '#0f172a' }}>{exp.title}</strong>
                        <small style={{ display: 'block', color: '#64748b', fontSize: '10.5px' }}>{exp.category}</small>
                      </td>
                      <td style={{ padding: '8px 10px', color: '#334155' }}>{exp.payee_name}</td>
                      <td style={{ textAlign: 'center', padding: '8px' }}>{exp.method}</td>
                      <td style={{ textAlign: 'right', padding: '8px 10px', fontWeight: 800, color: '#dc2626' }}>{formatMoney(exp.amount)}</td>
                      <td style={{ textAlign: 'center', padding: '6px 8px', whiteSpace: 'nowrap' }}>
                        <button
                          type="button"
                          onClick={() => setEditingExpense({ ...exp })}
                          style={{
                            background: '#fee2e2', color: '#dc2626', border: '1px solid #fca5a5',
                            padding: '3px 7px', borderRadius: '4px', fontSize: '11px', fontWeight: 700,
                            cursor: 'pointer', marginRight: '4px'
                          }}
                          title="ব্যয়ের এন্ট্রি সম্পাদনা করুন"
                        >
                          ✏️ এডিট
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteExpense(exp.id, exp.voucher_no)}
                          style={{
                            background: '#fee2e2', color: '#991b1b', border: '1px solid #f87171',
                            padding: '3px 6px', borderRadius: '4px', fontSize: '11px', fontWeight: 700,
                            cursor: 'pointer'
                          }}
                          title="মুছে ফেলুন"
                        >
                          🗑️
                        </button>
                      </td>
                    </tr>
                  ))}
                  {!expenses.length && (
                    <tr>
                      <td colSpan="7" style={{ textAlign: 'center', padding: '24px', color: '#64748b' }}>
                        কোনো ব্যয়ের এন্ট্রি নেই।
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB: SCHOOL ANNUAL BUDGET (বিদ্যালয়ের বার্ষিক বাজেট)       */}
      {/* ========================================================= */}
      {activeTab === 'budget' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

          {/* Top Control Bar */}
          <div style={{
            background: '#ffffff', borderRadius: '12px', border: '1.5px solid #047857',
            padding: '16px 20px', display: 'flex', justifyContent: 'space-between',
            alignItems: 'center', flexWrap: 'wrap', gap: '14px', boxShadow: '0 2px 8px rgba(0,0,0,0.04)'
          }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ fontSize: '24px' }}>📑</span>
                <div>
                  <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 800, color: '#047857' }}>
                    বিদ্যালয়ের বার্ষিক প্রস্তাবিত আয়-ব্যয় বাজেট নির্ধারণ (Annual School Budget)
                  </h3>
                  <small style={{ color: '#64748b', fontSize: '12px' }}>
                    অর্থবছর / শিক্ষাবর্ষ অনুযায়ী সম্ভাব্য আয় ও ব্যয়ের খাতভিত্তিক প্রাক্কলন ও বাস্তবায়ন পর্যবেক্ষণ
                  </small>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <label style={{ fontSize: '12.5px', fontWeight: 700, color: '#334155' }}>শিক্ষাবর্ষ / অর্থবছর:</label>
                <select
                  value={selectedBudgetYear}
                  onChange={e => setSelectedBudgetYear(e.target.value)}
                  style={{
                    padding: '6px 12px', borderRadius: '6px', border: '1.5px solid #047857',
                    fontWeight: 700, fontSize: '13px', color: '#047857', background: '#f0fdf4', cursor: 'pointer'
                  }}
                >
                  {['2026', '2027', '2025', '2024'].map(yr => (
                    <option key={yr} value={yr}>{toBnDigits(yr)} খ্রি. (শিক্ষাবর্ষ {yr})</option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={() => handlePrintBudget('full')}
                style={{
                  background: 'linear-gradient(135deg, #047857 0%, #065f46 100%)',
                  color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '7px',
                  fontWeight: 700, fontSize: '12.5px', cursor: 'pointer', display: 'flex',
                  alignItems: 'center', gap: '6px', boxShadow: '0 2px 6px rgba(4,120,87,0.2)'
                }}
                title="পূর্ণাঙ্গ বার্ষিক বাজেট বিবরণী ও আর্থিক কর্মপরিকল্পনা প্রিন্ট বা PDF ডাউনলোড করুন"
              >
                🖨️ পূর্ণাঙ্গ বাজেট প্রিন্ট / 📥 PDF ডাউনলোড
              </button>

              <button
                type="button"
                onClick={() => handlePrintBudget('income')}
                style={{
                  background: '#ecfdf5', color: '#047857', border: '1.5px solid #059669',
                  padding: '7px 12px', borderRadius: '7px', fontWeight: 700, fontSize: '12px',
                  cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px'
                }}
                title="প্রস্তাবিত রাজস্ব ও প্রাতিষ্ঠানিক আয় খাতসমূহ প্রিন্ট বা PDF করুন"
              >
                📥 প্রস্তাবিত আয় প্রিন্ট / PDF
              </button>

              <button
                type="button"
                onClick={() => handlePrintBudget('expense')}
                style={{
                  background: '#fef2f2', color: '#b91c1c', border: '1.5px solid #dc2626',
                  padding: '7px 12px', borderRadius: '7px', fontWeight: 700, fontSize: '12px',
                  cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px'
                }}
                title="প্রস্তাবিত রাজস্ব ও পরিচালন ব্যয় খাতসমূহ প্রিন্ট বা PDF করুন"
              >
                📤 প্রস্তাবিত ব্যয় প্রিন্ট / PDF
              </button>

              <button
                type="button"
                onClick={handleResetBudgetToDefault}
                style={{
                  background: '#f8fafc', color: '#475569', border: '1px solid #cbd5e1',
                  padding: '7px 12px', borderRadius: '7px', fontWeight: 600, fontSize: '12px',
                  cursor: 'pointer'
                }}
                title="প্রমিত ডিফল্ট বাজেটে রিসেট করুন"
              >
                🔄 আদর্শ বাজেট রিসেট
              </button>
            </div>
          </div>

          {/* Budget Success / Toast message */}
          {budgetSuccessMsg && (
            <div style={{
              background: '#dcfce7', color: '#166534', border: '1px solid #86efac',
              padding: '10px 16px', borderRadius: '8px', fontSize: '13px', fontWeight: 700,
              display: 'flex', alignItems: 'center', gap: '8px'
            }}>
              <span>✅</span> {budgetSuccessMsg}
            </div>
          )}

          {/* 4 Summary Dashboard Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '14px' }}>
            {/* Card 1: Budget Income */}
            <div style={{
              background: '#ffffff', borderRadius: '10px', padding: '16px',
              border: '1.5px solid #86efac', borderLeft: '5px solid #059669', boxShadow: '0 2px 5px rgba(0,0,0,0.03)'
            }}>
              <span style={{ fontSize: '12px', fontWeight: 700, color: '#166534' }}>📥 মোট প্রস্তাবিত বাজেট আয়</span>
              <div style={{ fontSize: '22px', fontWeight: 900, color: '#047857', marginTop: '4px' }}>
                {formatMoney(totalBudgetIncome)}
              </div>
              <div style={{ fontSize: '11px', color: '#475569', marginTop: '6px', display: 'flex', justifyContent: 'space-between' }}>
                <span>বাস্তব অর্জিত: <b>{formatMoney(yearTotalActualIncome)}</b></span>
                <span style={{ color: '#059669', fontWeight: 700 }}>
                  {totalBudgetIncome > 0 ? toBnDigits(Math.min(100, Math.round((yearTotalActualIncome / totalBudgetIncome) * 100))) : '০'}% অর্জিত
                </span>
              </div>
            </div>

            {/* Card 2: Budget Expense */}
            <div style={{
              background: '#ffffff', borderRadius: '10px', padding: '16px',
              border: '1.5px solid #fca5a5', borderLeft: '5px solid #dc2626', boxShadow: '0 2px 5px rgba(0,0,0,0.03)'
            }}>
              <span style={{ fontSize: '12px', fontWeight: 700, color: '#991b1b' }}>📤 মোট প্রস্তাবিত বাজেট ব্যয়</span>
              <div style={{ fontSize: '22px', fontWeight: 900, color: '#b91c1c', marginTop: '4px' }}>
                {formatMoney(totalBudgetExpense)}
              </div>
              <div style={{ fontSize: '11px', color: '#475569', marginTop: '6px', display: 'flex', justifyContent: 'space-between' }}>
                <span>বাস্তব খরচ: <b>{formatMoney(yearTotalActualExpense)}</b></span>
                <span style={{ color: '#dc2626', fontWeight: 700 }}>
                  {totalBudgetExpense > 0 ? toBnDigits(Math.min(100, Math.round((yearTotalActualExpense / totalBudgetExpense) * 100))) : '০'}% ব্যবহৃত
                </span>
              </div>
            </div>

            {/* Card 3: Surplus or Deficit */}
            <div style={{
              background: budgetSurplusDeficit >= 0 ? '#f0fdf4' : '#fef2f2',
              borderRadius: '10px', padding: '16px',
              border: budgetSurplusDeficit >= 0 ? '1.5px solid #86efac' : '1.5px solid #fca5a5',
              borderLeft: budgetSurplusDeficit >= 0 ? '5px solid #059669' : '5px solid #dc2626',
              boxShadow: '0 2px 5px rgba(0,0,0,0.03)'
            }}>
              <span style={{ fontSize: '12px', fontWeight: 700, color: budgetSurplusDeficit >= 0 ? '#166534' : '#991b1b' }}>
                ⚖️ অনুমিত নিট {budgetSurplusDeficit >= 0 ? 'উদ্বৃত্ত (Surplus)' : 'ঘাটতি (Deficit)'}
              </span>
              <div style={{ fontSize: '22px', fontWeight: 900, color: budgetSurplusDeficit >= 0 ? '#047857' : '#b91c1c', marginTop: '4px' }}>
                {budgetSurplusDeficit >= 0 ? '+ ' + formatMoney(budgetSurplusDeficit) : '- ' + formatMoney(Math.abs(budgetSurplusDeficit))}
              </div>
              <small style={{ fontSize: '10.5px', color: '#64748b' }}>
                {budgetSurplusDeficit >= 0 ? 'আয় ও ব্যয়ের পর প্রত্যাশিত সঞ্চয় স্থিতি' : 'ঘাটতি মেটাতে বিশেষ তহবিল বা সরকারি অনুদান প্রয়োজন'}
              </small>
            </div>

            {/* Card 4: Actual Realized Net Balance */}
            <div style={{
              background: '#ffffff', borderRadius: '10px', padding: '16px',
              border: '1.5px solid #cbd5e1', borderLeft: '5px solid #0284c7', boxShadow: '0 2px 5px rgba(0,0,0,0.03)'
            }}>
              <span style={{ fontSize: '12px', fontWeight: 700, color: '#0369a1' }}>🏦 বর্তমান বাস্তব নেট ব্যালেন্স</span>
              <div style={{ fontSize: '22px', fontWeight: 900, color: '#0284c7', marginTop: '4px' }}>
                {formatMoney(yearTotalActualIncome - yearTotalActualExpense)}
              </div>
              <small style={{ fontSize: '10.5px', color: '#64748b' }}>
                {toBnDigits(selectedBudgetYear)} সালে ফি ও প্রাতিষ্ঠানিক খাতার বাস্তব নগদ স্থিতি
              </small>
            </div>
          </div>

          {/* Two-Column Side-by-Side Budget Workspaces */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(460px, 1fr))', gap: '20px', alignItems: 'start' }}>

            {/* LEFT COLUMN: INCOME BUDGET HEADS */}
            <div style={{
              background: '#ffffff', borderRadius: '12px', border: '1.5px solid #047857',
              padding: '18px', boxShadow: '0 2px 8px rgba(0,0,0,0.04)'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '8px' }}>
                <div>
                  <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 800, color: '#047857', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span>📥</span> প্রস্তাবিত রাজস্ব ও প্রাতিষ্ঠানিক আয় খাত
                  </h3>
                  <small style={{ color: '#64748b' }}>{toBnDigits(selectedBudgetYear)} শিক্ষাবর্ষের সকল সম্ভাব্য প্রাপ্তি খাত</small>
                </div>
                <div style={{ display: 'flex', gap: '6px', alignItems: 'center', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    onClick={() => handlePrintBudget('income')}
                    style={{
                      background: '#047857', color: '#fff', border: 'none',
                      padding: '5px 11px', borderRadius: '6px', fontSize: '11.5px', fontWeight: 700, cursor: 'pointer'
                    }}
                    title="প্রস্তাবিত রাজস্ব ও প্রাতিষ্ঠানিক আয় খাত প্রিন্ট / PDF"
                  >
                    🖨️ আয় খাত প্রিন্ট / PDF
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setNewBudgetModalType('income');
                      setNewBudgetHeadForm({ category: incomeCategories[0] || '', amount: '', note: '' });
                    }}
                    style={{
                      background: '#ecfdf5', color: '#047857', border: '1px solid #86efac',
                      padding: '5px 12px', borderRadius: '6px', fontSize: '12px', fontWeight: 700, cursor: 'pointer'
                    }}
                  >
                    ➕ নতুন আয় খাত যোগ
                  </button>
                  <span style={{ background: '#dcfce7', color: '#047857', padding: '5px 10px', borderRadius: '15px', fontWeight: 800, fontSize: '12px' }}>
                    মোট: {formatMoney(totalBudgetIncome)}
                  </span>
                </div>
              </div>

              {/* Income Heads Table */}
              <div className="table-wrap" style={{ overflowX: 'auto', border: '1px solid #e2e8f0', borderRadius: '8px', marginBottom: '16px' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
                  <thead>
                    <tr style={{ background: '#f0fdf4', borderBottom: '2px solid #86efac' }}>
                      <th style={{ padding: '8px 6px', textAlign: 'center', width: '35px', color: '#047857' }}>ক্র.</th>
                      <th style={{ padding: '8px 10px', textAlign: 'left', color: '#047857' }}>আয়ের খাত</th>
                      <th style={{ padding: '8px 10px', textAlign: 'right', width: '110px', color: '#047857' }}>বাজেট টাকা</th>
                      <th style={{ padding: '8px 10px', textAlign: 'left', color: '#047857' }}>বিবরণ / নোট</th>
                      <th style={{ padding: '8px 6px', textAlign: 'center', width: '90px', color: '#047857' }}>অ্যাকশন</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(activeYearBudget.incomeHeads || []).map((head, idx) => (
                      <tr key={head.id || idx} style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <td style={{ textAlign: 'center', padding: '8px 4px', color: '#64748b' }}>{toBnDigits(idx + 1)}</td>
                        <td style={{ padding: '8px 10px' }}>
                          <strong style={{ color: '#0f172a' }}>{head.category}</strong>
                        </td>
                        <td style={{ textAlign: 'right', padding: '8px 10px', fontWeight: 800, color: '#047857', whiteSpace: 'nowrap' }}>
                          {formatMoney(head.budgeted_amount)}
                        </td>
                        <td style={{ padding: '8px 10px', color: '#475569', fontSize: '11.5px' }}>
                          {head.note || '—'}
                        </td>
                        <td style={{ textAlign: 'center', padding: '6px 4px', whiteSpace: 'nowrap' }}>
                          <button
                            type="button"
                            onClick={() => setEditingBudgetHead({ type: 'income', head: { ...head } })}
                            style={{
                              background: '#ecfdf5', color: '#047857', border: '1px solid #86efac',
                              padding: '3px 7px', borderRadius: '4px', fontSize: '11px', fontWeight: 700,
                              cursor: 'pointer', marginRight: '4px'
                            }}
                            title="বাজেট খাত ও টাকার পরিমাণ এডিট করুন"
                          >
                            ✏️
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteBudgetHead('income', head.id, head.category)}
                            style={{
                              background: '#fee2e2', color: '#dc2626', border: '1px solid #fca5a5',
                              padding: '3px 6px', borderRadius: '4px', fontSize: '11px', fontWeight: 700,
                              cursor: 'pointer'
                            }}
                            title="মুছে ফেলুন"
                          >
                            🗑️
                          </button>
                        </td>
                      </tr>
                    ))}
                    {!(activeYearBudget.incomeHeads || []).length && (
                      <tr>
                        <td colSpan="5" style={{ textAlign: 'center', padding: '24px', color: '#64748b' }}>
                          কোনো আয়ের বাজেট খাত যুক্ত করা হয়নি।
                        </td>
                      </tr>
                    )}
                  </tbody>
                  <tfoot>
                    <tr style={{ background: '#f8fafc', fontWeight: 800, borderTop: '2px solid #cbd5e1' }}>
                      <td colSpan="2" style={{ padding: '8px 10px', textAlign: 'right' }}>মোট প্রস্তাবিত আয়:</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right', color: '#047857', fontSize: '13px' }}>
                        {formatMoney(totalBudgetIncome)}
                      </td>
                      <td colSpan="2"></td>
                    </tr>
                  </tfoot>
                </table>
              </div>

              {/* Quick Add Form: Income Head */}
              <div style={{ background: '#f8fafc', border: '1px dashed #86efac', borderRadius: '8px', padding: '12px' }}>
                <span style={{ fontSize: '11.5px', fontWeight: 700, color: '#047857', display: 'block', marginBottom: '8px' }}>
                  ➕ দ্রুত আয়ের নতুন বাজেট খাত যুক্ত করুন:
                </span>
                <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr 1fr auto', gap: '8px', alignItems: 'center' }}>
                  <select
                    value={newBudgetHeadForm.category}
                    onChange={e => setNewBudgetHeadForm({ ...newBudgetHeadForm, category: e.target.value })}
                    style={{ padding: '6px 8px', borderRadius: '5px', border: '1px solid #cbd5e1', fontSize: '12px' }}
                  >
                    <option value="">খাত নির্বাচন করুন...</option>
                    {incomeCategories.map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                  <input
                    type="number"
                    placeholder="টাকা (যেমন: ৫০০০০)"
                    value={newBudgetHeadForm.amount}
                    onChange={e => setNewBudgetHeadForm({ ...newBudgetHeadForm, amount: e.target.value })}
                    style={{ padding: '6px 8px', borderRadius: '5px', border: '1px solid #cbd5e1', fontSize: '12px', fontWeight: 700 }}
                  />
                  <input
                    type="text"
                    placeholder="সংক্ষিপ্ত বিবরণ"
                    value={newBudgetHeadForm.note}
                    onChange={e => setNewBudgetHeadForm({ ...newBudgetHeadForm, note: e.target.value })}
                    style={{ padding: '6px 8px', borderRadius: '5px', border: '1px solid #cbd5e1', fontSize: '12px' }}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newBudgetHeadForm.category) {
                        alert('খাত নির্বাচন করুন বা উপরে নতুন যোগ করুন।');
                        return;
                      }
                      handleAddBudgetHead('income', newBudgetHeadForm);
                    }}
                    style={{
                      background: '#047857', color: '#fff', border: 'none', padding: '6px 12px',
                      borderRadius: '5px', fontWeight: 700, fontSize: '12px', cursor: 'pointer', whiteSpace: 'nowrap'
                    }}
                  >
                    যুক্ত করুন
                  </button>
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN: EXPENSE BUDGET HEADS */}
            <div style={{
              background: '#ffffff', borderRadius: '12px', border: '1.5px solid #dc2626',
              padding: '18px', boxShadow: '0 2px 8px rgba(0,0,0,0.04)'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '8px' }}>
                <div>
                  <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 800, color: '#b91c1c', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span>📤</span> প্রস্তাবিত রাজস্ব ও পরিচালন ব্যয় খাত
                  </h3>
                  <small style={{ color: '#64748b' }}>{toBnDigits(selectedBudgetYear)} শিক্ষাবর্ষের সকল সম্ভাব্য পরিচালন ব্যয়</small>
                </div>
                <div style={{ display: 'flex', gap: '6px', alignItems: 'center', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    onClick={() => handlePrintBudget('expense')}
                    style={{
                      background: '#dc2626', color: '#fff', border: 'none',
                      padding: '5px 11px', borderRadius: '6px', fontSize: '11.5px', fontWeight: 700, cursor: 'pointer'
                    }}
                    title="প্রস্তাবিত রাজস্ব ও পরিচালন ব্যয় খাত প্রিন্ট / PDF"
                  >
                    🖨️ ব্যয় খাত প্রিন্ট / PDF
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setNewBudgetModalType('expense');
                      setNewBudgetHeadForm({ category: expenseCategories[0] || '', amount: '', note: '' });
                    }}
                    style={{
                      background: '#fee2e2', color: '#dc2626', border: '1px solid #fca5a5',
                      padding: '5px 12px', borderRadius: '6px', fontSize: '12px', fontWeight: 700, cursor: 'pointer'
                    }}
                  >
                    ➕ নতুন ব্যয় খাত যোগ
                  </button>
                  <span style={{ background: '#fee2e2', color: '#b91c1c', padding: '5px 10px', borderRadius: '15px', fontWeight: 800, fontSize: '12px' }}>
                    মোট: {formatMoney(totalBudgetExpense)}
                  </span>
                </div>
              </div>

              {/* Expense Heads Table */}
              <div className="table-wrap" style={{ overflowX: 'auto', border: '1px solid #e2e8f0', borderRadius: '8px', marginBottom: '16px' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
                  <thead>
                    <tr style={{ background: '#fef2f2', borderBottom: '2px solid #fca5a5' }}>
                      <th style={{ padding: '8px 6px', textAlign: 'center', width: '35px', color: '#b91c1c' }}>ক্র.</th>
                      <th style={{ padding: '8px 10px', textAlign: 'left', color: '#b91c1c' }}>ব্যয়ের খাত</th>
                      <th style={{ padding: '8px 10px', textAlign: 'right', width: '110px', color: '#b91c1c' }}>বাজেট টাকা</th>
                      <th style={{ padding: '8px 10px', textAlign: 'left', color: '#b91c1c' }}>বিবরণ / নোট</th>
                      <th style={{ padding: '8px 6px', textAlign: 'center', width: '90px', color: '#b91c1c' }}>অ্যাকশন</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(activeYearBudget.expenseHeads || []).map((head, idx) => (
                      <tr key={head.id || idx} style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <td style={{ textAlign: 'center', padding: '8px 4px', color: '#64748b' }}>{toBnDigits(idx + 1)}</td>
                        <td style={{ padding: '8px 10px' }}>
                          <strong style={{ color: '#0f172a' }}>{head.category}</strong>
                        </td>
                        <td style={{ textAlign: 'right', padding: '8px 10px', fontWeight: 800, color: '#dc2626', whiteSpace: 'nowrap' }}>
                          {formatMoney(head.budgeted_amount)}
                        </td>
                        <td style={{ padding: '8px 10px', color: '#475569', fontSize: '11.5px' }}>
                          {head.note || '—'}
                        </td>
                        <td style={{ textAlign: 'center', padding: '6px 4px', whiteSpace: 'nowrap' }}>
                          <button
                            type="button"
                            onClick={() => setEditingBudgetHead({ type: 'expense', head: { ...head } })}
                            style={{
                              background: '#fee2e2', color: '#dc2626', border: '1px solid #fca5a5',
                              padding: '3px 7px', borderRadius: '4px', fontSize: '11px', fontWeight: 700,
                              cursor: 'pointer', marginRight: '4px'
                            }}
                            title="বাজেট খাত ও টাকার পরিমাণ এডিট করুন"
                          >
                            ✏️
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteBudgetHead('expense', head.id, head.category)}
                            style={{
                              background: '#fee2e2', color: '#991b1b', border: '1px solid #f87171',
                              padding: '3px 6px', borderRadius: '4px', fontSize: '11px', fontWeight: 700,
                              cursor: 'pointer'
                            }}
                            title="মুছে ফেলুন"
                          >
                            🗑️
                          </button>
                        </td>
                      </tr>
                    ))}
                    {!(activeYearBudget.expenseHeads || []).length && (
                      <tr>
                        <td colSpan="5" style={{ textAlign: 'center', padding: '24px', color: '#64748b' }}>
                          কোনো ব্যয়ের বাজেট খাত যুক্ত করা হয়নি।
                        </td>
                      </tr>
                    )}
                  </tbody>
                  <tfoot>
                    <tr style={{ background: '#f8fafc', fontWeight: 800, borderTop: '2px solid #cbd5e1' }}>
                      <td colSpan="2" style={{ padding: '8px 10px', textAlign: 'right' }}>মোট প্রস্তাবিত ব্যয়:</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right', color: '#dc2626', fontSize: '13px' }}>
                        {formatMoney(totalBudgetExpense)}
                      </td>
                      <td colSpan="2"></td>
                    </tr>
                  </tfoot>
                </table>
              </div>

              {/* Quick Add Form: Expense Head */}
              <div style={{ background: '#f8fafc', border: '1px dashed #fca5a5', borderRadius: '8px', padding: '12px' }}>
                <span style={{ fontSize: '11.5px', fontWeight: 700, color: '#b91c1c', display: 'block', marginBottom: '8px' }}>
                  ➕ দ্রুত ব্যয়ের নতুন বাজেট খাত যুক্ত করুন:
                </span>
                <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr 1fr auto', gap: '8px', alignItems: 'center' }}>
                  <select
                    value={newBudgetHeadForm.category}
                    onChange={e => setNewBudgetHeadForm({ ...newBudgetHeadForm, category: e.target.value })}
                    style={{ padding: '6px 8px', borderRadius: '5px', border: '1px solid #cbd5e1', fontSize: '12px' }}
                  >
                    <option value="">খাত নির্বাচন করুন...</option>
                    {expenseCategories.map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                  <input
                    type="number"
                    placeholder="টাকা (যেমন: ৩০০০০)"
                    value={newBudgetHeadForm.amount}
                    onChange={e => setNewBudgetHeadForm({ ...newBudgetHeadForm, amount: e.target.value })}
                    style={{ padding: '6px 8px', borderRadius: '5px', border: '1px solid #cbd5e1', fontSize: '12px', fontWeight: 700 }}
                  />
                  <input
                    type="text"
                    placeholder="সংক্ষিপ্ত বিবরণ"
                    value={newBudgetHeadForm.note}
                    onChange={e => setNewBudgetHeadForm({ ...newBudgetHeadForm, note: e.target.value })}
                    style={{ padding: '6px 8px', borderRadius: '5px', border: '1px solid #cbd5e1', fontSize: '12px' }}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newBudgetHeadForm.category) {
                        alert('খাত নির্বাচন করুন বা উপরে নতুন যোগ করুন।');
                        return;
                      }
                      handleAddBudgetHead('expense', newBudgetHeadForm);
                    }}
                    style={{
                      background: '#dc2626', color: '#fff', border: 'none', padding: '6px 12px',
                      borderRadius: '5px', fontWeight: 700, fontSize: '12px', cursor: 'pointer', whiteSpace: 'nowrap'
                    }}
                  >
                    যুক্ত করুন
                  </button>
                </div>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB 5: DAILY CASH BOOK & FINANCIAL STATEMENT              */}
      {/* ========================================================= */}
      {activeTab === 'cashbook' && (
        <div style={{ background: '#ffffff', borderRadius: '12px', border: '1px solid #cbd5e1', padding: '20px', boxShadow: '0 2px 6px rgba(0,0,0,0.04)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' }}>
            <div>
              <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 800, color: '#047857' }}>
                📊 ক্যাশ বুক ও সার্বিক আর্থিক বিবরণী (Daily Cash Register)
              </h3>
              <small style={{ color: '#64748b' }}>বিদ্যালয়ের সকল প্রাপ্তি (জমা) ও প্রদান (খরচ)-এর পূর্ণাঙ্গ হিসাব খাতা</small>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <select
                aria-label="শ্রেণি নির্বাচন (ক্যাশ বুক)"
                value={cashBookClassFilter}
                onChange={(e) => setCashBookClassFilter(e.target.value)}
                style={{
                  padding: '7px 10px',
                  borderRadius: '8px',
                  border: '1.5px solid #047857',
                  background: '#f0fdf4',
                  color: '#065f46',
                  fontWeight: 700,
                  fontSize: '12.5px',
                  cursor: 'pointer'
                }}
              >
                <option value="all">🏫 সকল শ্রেণি (প্রাতিষ্ঠানিক)</option>
                <option value="6">📘 ৬ষ্ঠ শ্রেণি</option>
                <option value="7">📗 ৭ম শ্রেণি</option>
                <option value="8">📙 ৮ম শ্রেণি</option>
                <option value="9">📕 ৯ম শ্রেণি</option>
                <option value="10">📒 ১০ম শ্রেণি</option>
              </select>
              <button
                type="button"
                onClick={() => handlePrintCashBook(cashBookClassFilter)}
                style={{
                  background: '#047857', color: '#fff', border: 'none', padding: '8px 16px',
                  borderRadius: '8px', fontWeight: 700, fontSize: '12.5px', cursor: 'pointer',
                  display: 'inline-flex', alignItems: 'center', gap: '6px'
                }}
              >
                {cashBookClassFilter === 'all'
                  ? '🖨️ পূর্ণাঙ্গ ক্যাশ বুক প্রিন্ট / 📥 PDF'
                  : `🖨️ ${getClassBnOrdinal(cashBookClassFilter)} শ্রেণির প্রিন্ট / 📥 PDF`}
              </button>
              {cashBookClassFilter !== 'all' && (
                <button
                  type="button"
                  onClick={() => handlePrintCashBook('all')}
                  style={{
                    background: '#f8fafc', color: '#065f46', border: '1px solid #a7f3d0',
                    padding: '8px 12px', borderRadius: '8px', fontWeight: 700, fontSize: '12px',
                    cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '4px'
                  }}
                  title="সকল শ্রেণি মিলে সম্পূর্ণ প্রাতিষ্ঠানিক ক্যাশ বুক প্রিন্ট বা PDF করুন"
                >
                  🏫 সম্পূর্ণ প্রাতিষ্ঠানিক প্রিন্ট
                </button>
              )}
            </div>
          </div>

          {/* 3 Overview summary banners */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px', marginBottom: '20px' }}>
            <div style={{ background: '#f0fdf4', border: '1.5px solid #86efac', borderRadius: '10px', padding: '14px' }}>
              <span style={{ fontSize: '12px', fontWeight: 700, color: '#166534' }}>
                {activeCashBookData.isFiltered ? `📥 ${activeCashBookData.classBnLabel} মোট আয়` : '📥 মোট আয় (ফি + অন্যান্য)'}
              </span>
              <div style={{ fontSize: '24px', fontWeight: 900, color: '#047857', margin: '4px 0' }}>{formatMoney(activeCashBookData.grossIncome)}</div>
              <small style={{ color: '#15803d', fontSize: '11px' }}>শিক্ষার্থী ফি: {formatMoney(activeCashBookData.feeTotal)} • অনুদান/অন্যান্য: {formatMoney(activeCashBookData.otherIncomeTotal)}</small>
            </div>

            <div style={{ background: '#fef2f2', border: '1.5px solid #fca5a5', borderRadius: '10px', padding: '14px' }}>
              <span style={{ fontSize: '12px', fontWeight: 700, color: '#991b1b' }}>
                {activeCashBookData.isFiltered ? `📤 ${activeCashBookData.classBnLabel} ব্যয়` : '📤 মোট প্রাতিষ্ঠানিক ব্যয়'}
              </span>
              <div style={{ fontSize: '24px', fontWeight: 900, color: '#dc2626', margin: '4px 0' }}>{formatMoney(activeCashBookData.expenseTotal)}</div>
              <small style={{ color: '#b91c1c', fontSize: '11px' }}>বেতন, ইউটিলিটি, মেরামত ও পরীক্ষা ব্যয়</small>
            </div>

            <div style={{ background: '#eff6ff', border: '1.5px solid #93c5fd', borderRadius: '10px', padding: '14px' }}>
              <span style={{ fontSize: '12px', fontWeight: 700, color: '#1e40af' }}>
                {activeCashBookData.isFiltered ? `🏦 ${activeCashBookData.classBnLabel} নীট ক্যাশ ব্যালেন্স` : '🏦 সমাপনী ক্যাশ ব্যালেন্স (Net Surplus)'}
              </span>
              <div style={{ fontSize: '24px', fontWeight: 900, color: '#1d4ed8', margin: '4px 0' }}>{formatMoney(activeCashBookData.net)}</div>
              <small style={{ color: '#1e40af', fontSize: '11px' }}>হাতে নগদ ও ব্যাংক আমানতের নীট স্থিতি</small>
            </div>
          </div>

          {/* Cash book Combined Transaction Table */}
          <div className="table-wrap" style={{ overflowX: 'auto', border: '1px solid #cbd5e1', borderRadius: '8px' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
              <thead>
                <tr style={{ background: '#f1f5f9', borderBottom: '2px solid #cbd5e1' }}>
                  <th style={{ padding: '10px 8px', textAlign: 'center', width: '85px' }}>তারিখ</th>
                  <th style={{ padding: '10px 10px', textAlign: 'left', width: '130px' }}>ভাউচার / রসিদ নং</th>
                  <th style={{ padding: '10px 10px', textAlign: 'left' }}>খাত ও বিস্তারিত বিবরণ</th>
                  <th style={{ padding: '10px 8px', textAlign: 'center', width: '80px' }}>ধরন</th>
                  <th style={{ padding: '10px 8px', textAlign: 'center', width: '75px' }}>মাধ্যম</th>
                  <th style={{ padding: '10px 10px', textAlign: 'right', width: '110px' }}>প্রাপ্তি / জমা (টাকা)</th>
                  <th style={{ padding: '10px 10px', textAlign: 'right', width: '110px' }}>প্রদান / খরচ (টাকা)</th>
                </tr>
              </thead>
              <tbody>
                {activeCashBookData.entries.map((t, idx) => (
                    <tr key={t.id} style={{ borderBottom: '1px solid #f1f5f9', background: idx % 2 === 0 ? '#fff' : '#fcfdfe' }}>
                      <td style={{ textAlign: 'center', padding: '8px' }}>{formatDateBn(t.date)}</td>
                      <td style={{ padding: '8px 10px', fontFamily: 'monospace', fontWeight: 700, color: t.txType === 'expense' ? '#dc2626' : '#047857' }}>
                        {t.receipt_no || t.voucher_no}
                      </td>
                      <td style={{ padding: '8px 10px' }}>
                        <strong style={{ color: '#0f172a' }}>{t.title || t.student_name}</strong>
                        {t.category && <small style={{ display: 'block', color: '#64748b' }}>{t.category}</small>}
                      </td>
                      <td style={{ textAlign: 'center', padding: '8px' }}>
                        <span style={{
                          padding: '2px 7px', borderRadius: '4px', fontSize: '10.5px', fontWeight: 700,
                          background: t.txType === 'expense' ? '#fee2e2' : '#dcfce7',
                          color: t.txType === 'expense' ? '#991b1b' : '#166534'
                        }}>
                          {t.txType === 'expense' ? 'খরচ' : 'আদায়'}
                        </span>
                      </td>
                      <td style={{ textAlign: 'center', padding: '8px', color: '#475569' }}>
                        {t.payment_method || t.method}
                      </td>
                      <td style={{ textAlign: 'right', padding: '8px 10px', fontWeight: 800, color: '#047857' }}>
                        {t.inAmt > 0 ? formatMoney(t.inAmt) : '—'}
                      </td>
                      <td style={{ textAlign: 'right', padding: '8px 10px', fontWeight: 800, color: '#dc2626' }}>
                        {t.outAmt > 0 ? formatMoney(t.outAmt) : '—'}
                      </td>
                    </tr>
                  ))}
                {!activeCashBookData.entries.length && (
                  <tr>
                    <td colSpan="7" style={{ textAlign: 'center', padding: '24px', color: '#64748b' }}>
                      {activeCashBookData.isFiltered ? `${activeCashBookData.classBnLabel}-র কোনো ক্যাশ বুক লেনদেন পাওয়া যায়নি।` : 'কোনো ক্যাশ বুক লেনদেন পাওয়া যায়নি।'}
                    </td>
                  </tr>
                )}
              </tbody>
              <tfoot>
                <tr style={{ background: '#f8fafc', fontWeight: 800, borderTop: '2px solid #047857' }}>
                  <td colSpan="5" style={{ textAlign: 'right', padding: '10px' }}>{activeCashBookData.isFiltered ? `${activeCashBookData.classBnLabel} মোট আয় ও ব্যয়:` : 'সর্বমোট আয় ও ব্যয়:'}</td>
                  <td style={{ textAlign: 'right', padding: '10px', color: '#047857', fontSize: '13px' }}>{formatMoney(activeCashBookData.grossIncome)}</td>
                  <td style={{ textAlign: 'right', padding: '10px', color: '#dc2626', fontSize: '13px' }}>{formatMoney(activeCashBookData.expenseTotal)}</td>
                </tr>
                <tr style={{ background: '#ecfdf5', fontWeight: 900, fontSize: '14px' }}>
                  <td colSpan="5" style={{ textAlign: 'right', padding: '10px', color: '#065f46' }}>সমাপনী নীট ক্যাশ উদ্বৃত্ত (Net Balance):</td>
                  <td colSpan="2" style={{ textAlign: 'right', padding: '10px', color: '#047857' }}>{formatMoney(activeCashBookData.net)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB 6: CLASS-WISE FEE SETUP                               */}
      {/* ========================================================= */}
      {activeTab === 'rates' && (
        <div style={{ background: '#ffffff', borderRadius: '12px', border: '1px solid #cbd5e1', padding: '20px', boxShadow: '0 2px 6px rgba(0,0,0,0.04)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '16px' }}>
            <div>
              <h3 style={{ margin: '0 0 4px', fontSize: '17px', fontWeight: 800, color: '#047857' }}>
                ⚙️ শ্রেণিভিত্তিক ফি কাঠামো নির্ধারণ (Fee Structure Setup)
              </h3>
              <p style={{ margin: 0, fontSize: '12.5px', color: '#64748b' }}>
                এখানে নির্ধারিত ফি সমূহ "শিক্ষার্থী ফি আদায়" স্ক্রিনে শ্রেণি নির্বাচনের সাথে সাথে স্বয়ংক্রিয়ভাবে ডিফল্ট রেট হিসেবে লোড হবে এবং স্থায়ীভাবে সংরক্ষিত থাকবে।
              </p>
            </div>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={handleSaveClassRates}
                style={{
                  background: '#047857', color: '#ffffff', border: 'none',
                  padding: '8px 16px', borderRadius: '6px', fontSize: '12.5px', fontWeight: 800,
                  cursor: 'pointer', boxShadow: '0 2px 6px rgba(4,120,87,0.2)'
                }}
              >
                💾 ফি কাঠামো সংরক্ষণ করুন
              </button>
              <button
                type="button"
                onClick={handleResetClassRates}
                style={{
                  background: '#f1f5f9', color: '#475569', border: '1px solid #cbd5e1',
                  padding: '8px 12px', borderRadius: '6px', fontSize: '12px', fontWeight: 700,
                  cursor: 'pointer'
                }}
              >
                🔄 ডিফল্ট রেটে রিসেট
              </button>
            </div>
          </div>

          {ratesSaveMsg && (
            <div style={{
              marginBottom: '16px', padding: '10px 14px', borderRadius: '8px',
              background: '#dcfce7', border: '1.5px solid #22c55e', color: '#166534',
              fontSize: '13px', fontWeight: 800
            }}>
              {ratesSaveMsg}
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
            {['6', '7', '8', '9', '10'].map(cls => {
              const r = classRates[cls] || DEFAULT_CLASS_RATES[cls];
              const rateRows = [
                { field: 'tuition', label: 'মাসিক বেতন (টিউশন ফি):' },
                { field: 'admission', label: 'ভর্তি ফি:' },
                { field: 'session', label: 'বার্ষিক সেশন / উন্নয়ন ফি:' },
                { field: 'exam', label: 'পরীক্ষার ফি:' }
              ];
              if (cls === '8' || cls === '9') {
                rateRows.push({ field: 'registration', label: 'রেজিষ্ট্রেশন ফি:' });
              }
              if (cls === '10') {
                rateRows.push({ field: 'ssc_fee', label: 'এসএসসি বোর্ড ও কেন্দ্র ফি:' });
              }
              return (
                <div key={cls} style={{ border: '1.5px solid #cbd5e1', borderRadius: '10px', padding: '16px', background: '#f8fafc' }}>
                  <h4 style={{ margin: '0 0 12px', fontSize: '15px', fontWeight: 800, color: '#047857', borderBottom: '1px solid #e2e8f0', paddingBottom: '6px' }}>
                    শ্রেণি {toBnDigits(cls)} (Class {cls})
                  </h4>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {rateRows.map(({ field, label }) => (
                      <div key={field} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: '12px', fontWeight: 600 }}>{label}</span>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
                          <span>৳</span>
                          <input
                            type="number"
                            min="0"
                            data-rate-class={cls}
                            data-rate-field={field}
                            value={r[field] === undefined || r[field] === null ? '' : r[field]}
                            onChange={e => updateClassRateField(cls, field, e.target.value)}
                            onBlur={e => commitClassRateOnBlur(cls, field, e.target.value)}
                            style={{ width: '75px', padding: '4px', borderRadius: '4px', border: '1px solid #cbd5e1', textAlign: 'right', fontWeight: 700 }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          <div style={{
            marginTop: '20px', padding: '12px 16px', background: '#ecfdf5', borderRadius: '8px',
            border: '1px solid #a7f3d0', color: '#166534', fontSize: '12px', fontWeight: 700,
            display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px'
          }}>
            <span>✓ সকল পরিবর্তন তাৎক্ষণিকভাবে ব্রাউজার ও ক্লাউডে স্থায়ীভাবে সংরক্ষিত হচ্ছে।</span>
            <button
              type="button"
              onClick={handleSaveClassRates}
              style={{
                background: '#047857', color: '#ffffff', border: 'none',
                padding: '6px 14px', borderRadius: '6px', fontSize: '12px', fontWeight: 800, cursor: 'pointer'
              }}
            >
              💾 নিশ্চিত করুন ও সংরক্ষণ করুন
            </button>
          </div>

          <div style={{
            marginTop: '16px', padding: '14px 18px', background: '#f8fafc',
            border: '1.5px solid #cbd5e1', borderRadius: '10px',
            display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px'
          }}>
            <div>
              <h4 style={{ margin: '0 0 3px', color: '#0f172a', fontSize: '14px', fontWeight: 800 }}>
                👨‍🏫 শ্রেণি শিক্ষক নির্ধারণ ও দায়িত্ব বণ্টন
              </h4>
              <p style={{ margin: 0, fontSize: '12px', color: '#64748b' }}>
                সুপার এডমিন প্রতিটি শ্রেণির জন্য শ্রেণি শিক্ষক নির্ধারণ করতে পারেন যা মানি রসিদে মুদ্রিত হবে।
              </p>
            </div>
            <button
              type="button"
              onClick={() => selectFinanceTab('teachers')}
              style={{
                background: '#047857', color: '#ffffff', border: 'none',
                padding: '7px 16px', borderRadius: '6px', fontSize: '12.5px', fontWeight: 700, cursor: 'pointer'
              }}
            >
              শ্রেণি শিক্ষক নির্ধারণে যান →
            </button>
          </div>
        </div>
      )}
      {/* ========================================================= */}
      {/* TAB 7: CLASS TEACHER ASSIGNMENT (SUPER ADMIN)             */}
      {/* ========================================================= */}
      {activeTab === 'teachers' && (
        <div style={{ background: '#ffffff', borderRadius: '14px', border: '1px solid #cbd5e1', padding: '24px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
          {/* Header Banner */}
          <div style={{
            background: 'linear-gradient(135deg, #064e3b 0%, #047857 70%, #0f766e 100%)',
            borderRadius: '12px', padding: '18px 24px', color: '#ffffff', marginBottom: '22px',
            display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px'
          }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                <span style={{ fontSize: '22px' }}>👨‍🏫</span>
                <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 800 }}>
                  শ্রেণি শিক্ষক নির্ধারণ ও দায়িত্ব বণ্টন (Class Teacher Assignment)
                </h3>
                <span style={{ background: 'rgba(255,255,255,0.2)', padding: '2px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 700 }}>
                  🛡️ সুপার এডমিন প্যানেল
                </span>
              </div>
              <p style={{ margin: 0, fontSize: '12.5px', opacity: 0.95, maxWidth: '720px', lineHeight: 1.5 }}>
                সুপার এডমিন কর্তৃক বিদ্যালয়ের প্রতিটি শ্রেণি ও বিভাগের জন্য দায়িত্বপ্রাপ্ত শ্রেণি শিক্ষক নির্ধারণ করুন। ফি আদায়ের মানি রসিদে শ্রেণি শিক্ষকের স্বাক্ষর ব্লকে স্বয়ংক্রিয়ভাবে উক্ত শিক্ষকের নাম ও শ্রেণি পদবী মুদ্রিত হবে।
              </p>
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                type="button"
                onClick={handleSaveAllClassTeachers}
                style={{
                  background: '#ffffff', color: '#064e3b', border: 'none',
                  padding: '9px 18px', borderRadius: '8px', fontSize: '13px',
                  fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px',
                  boxShadow: '0 2px 6px rgba(0,0,0,0.15)'
                }}
              >
                💾 সকল শ্রেণির তথ্য সংরক্ষণ করুন
              </button>
              <button
                type="button"
                onClick={handleResetDefaultClassTeachers}
                style={{
                  background: 'rgba(255,255,255,0.15)', color: '#ffffff', border: '1px solid rgba(255,255,255,0.4)',
                  padding: '9px 14px', borderRadius: '8px', fontSize: '12.5px',
                  fontWeight: 700, cursor: 'pointer'
                }}
              >
                🔄 ডিফল্ট রিসেট
              </button>
            </div>
          </div>

          {teacherSuccessMsg && (
            <div style={{
              background: '#dcfce7', color: '#166534', border: '1.5px solid #86efac',
              padding: '12px 18px', borderRadius: '8px', marginBottom: '20px',
              fontSize: '13px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px'
            }}>
              <span>✓</span>
              <span>{teacherSuccessMsg}</span>
            </div>
          )}

          {/* Cards Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(330px, 1fr))', gap: '18px' }}>
            {CONFIGURABLE_CLASSES.map(clsItem => {
              const assigned = classTeachers[clsItem.key] || DEFAULT_CLASS_TEACHERS[clsItem.key] || {};
              const matchedTeacher = allTeachers.find(t => String(t.id) === String(assigned.teacher_id) || String(t.employee_id) === String(assigned.teacher_id)) || null;

              return (
                <div
                  key={clsItem.key}
                  style={{
                    border: '1.5px solid #cbd5e1', borderRadius: '12px', overflow: 'hidden',
                    background: '#f8fafc', boxShadow: '0 2px 6px rgba(0,0,0,0.03)',
                    display: 'flex', flexDirection: 'column'
                  }}
                >
                  {/* Card Header */}
                  <div style={{
                    background: '#f1f5f9', borderBottom: '1.5px solid #e2e8f0',
                    padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center'
                  }}>
                    <div>
                      <h4 style={{ margin: 0, fontSize: '15px', fontWeight: 800, color: '#0f172a' }}>
                        🎓 {clsItem.name}
                      </h4>
                      <small style={{ color: '#64748b', fontSize: '11px', fontWeight: 600 }}>{clsItem.en}</small>
                    </div>
                    <span style={{
                      background: clsItem.group === 'বিজ্ঞান' ? '#dbeafe' : clsItem.group === 'মানবিক' ? '#fef3c7' : clsItem.group === 'ব্যবসায় শিক্ষা' ? '#fae8ff' : '#e2e8f0',
                      color: clsItem.group === 'বিজ্ঞান' ? '#1e40af' : clsItem.group === 'মানবিক' ? '#92400e' : clsItem.group === 'ব্যবসায় শিক্ষা' ? '#86198f' : '#475569',
                      padding: '3px 8px', borderRadius: '6px', fontSize: '11px', fontWeight: 700
                    }}>
                      {clsItem.group}
                    </span>
                  </div>

                  {/* Card Body */}
                  <div style={{ padding: '16px', flex: 1, display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 700, color: '#475569', marginBottom: '5px' }}>
                        শ্রেণি শিক্ষক নির্বাচন করুন (Select Teacher):
                      </label>
                      <select
                        value={assigned.teacher_id || ''}
                        onChange={e => handleSelectClassTeacher(clsItem.key, e.target.value)}
                        style={{
                          width: '100%', padding: '8px 10px', borderRadius: '6px',
                          border: '1.5px solid #94a3b8', fontSize: '13px', fontWeight: 700,
                          background: '#ffffff', color: '#0f172a'
                        }}
                      >
                        <option value="">-- শিক্ষক নির্বাচন করুন --</option>
                        {allTeachers.map(t => (
                          <option key={t.id || t.employee_id} value={t.id || t.employee_id}>
                            {t.name_bn} • {t.designation || 'শিক্ষক'} {t.subject ? `(${t.subject})` : ''}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Teacher Details & Signature Preview */}
                    <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '12px', fontSize: '12px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                        <span style={{ color: '#64748b' }}>শিক্ষকের নাম:</span>
                        <b style={{ color: '#065f46' }}>{assigned.teacher_name || matchedTeacher?.name_bn || '—'}</b>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                        <span style={{ color: '#64748b' }}>মূল পদবী ও বিষয়:</span>
                        <span style={{ fontWeight: 600 }}>{assigned.designation || matchedTeacher?.designation || '—'} {assigned.subject ? `(${assigned.subject})` : ''}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                        <span style={{ color: '#64748b' }}>মোবাইল নম্বর:</span>
                        <span style={{ fontWeight: 600 }}>{toBnDigits(assigned.phone || matchedTeacher?.phone || '—')}</span>
                      </div>

                      <div style={{ borderTop: '1px dashed #cbd5e1', paddingTop: '8px', marginTop: '4px', background: '#f0fdf4', padding: '8px', borderRadius: '6px' }}>
                        <span style={{ fontSize: '10.5px', color: '#166534', display: 'block', fontWeight: 700, marginBottom: '2px' }}>
                          🧾 মানি রসিদে যেভাবে মুদ্রিত হবে:
                        </span>
                        <div style={{ textAlign: 'center', fontSize: '11px', marginTop: '4px' }}>
                          <b style={{ display: 'block', color: '#0f172a' }}>{assigned.teacher_name || matchedTeacher?.name_bn || 'শ্রেণি শিক্ষকের নাম'}</b>
                          <span style={{ color: '#047857', fontWeight: 700 }}>শ্রেণি শিক্ষক ({clsItem.name})</span>
                          <small style={{ display: 'block', color: '#64748b' }}>শ্রেণি শিক্ষকের স্বাক্ষর</small>
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 'auto' }}>
                      <button
                        type="button"
                        onClick={() => handleSaveSingleClassTeacher(clsItem.key)}
                        style={{
                          background: '#047857', color: '#ffffff', border: 'none',
                          padding: '6px 14px', borderRadius: '6px', fontSize: '12px',
                          fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px'
                        }}
                      >
                        ✓ সংরক্ষণ করুন
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL: CASH RECEIPT VOUCHER PREVIEW & PRINT               */}
      {/* ========================================================= */}
      {activeReceipt && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(15,23,42,0.75)', backdropFilter: 'blur(5px)',
          display: 'flex', justifyContent: 'center', alignItems: 'center',
          zIndex: 9999, padding: '16px'
        }}>
          <div style={{
            background: '#ffffff', borderRadius: '16px', width: '100%', maxWidth: '750px',
            maxHeight: '92vh', display: 'flex', flexDirection: 'column',
            boxShadow: '0 25px 50px -12px rgba(0,0,0,0.35)', overflow: 'hidden'
          }}>
            {/* Modal Header */}
            <div style={{
              background: 'linear-gradient(135deg, #064e3b 0%, #047857 100%)',
              color: '#ffffff', padding: '14px 20px', display: 'flex',
              justifyContent: 'space-between', alignItems: 'center'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '20px' }}>🧾</span>
                <div>
                  <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 800 }}>ফি আদায়ের মানি রিসিট (Cash Receipt)</h3>
                  <small style={{ opacity: 0.9 }}>রশিদ নং: {activeReceipt.receipt_no}</small>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <button
                  type="button"
                  onClick={() => handlePrintReceipt(activeReceipt)}
                  style={{
                    background: '#ffffff', color: '#047857', border: 'none',
                    padding: '6px 14px', borderRadius: '6px', fontWeight: 800,
                    fontSize: '12.5px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px'
                  }}
                >
                  🖨️ প্রিন্ট করুন
                </button>
                <button
                  type="button"
                  onClick={() => setActiveReceipt(null)}
                  style={{
                    background: 'rgba(255,255,255,0.2)', color: '#fff', border: 'none',
                    width: '32px', height: '32px', borderRadius: '50%', cursor: 'pointer',
                    fontSize: '16px', fontWeight: 'bold'
                  }}
                >
                  ✕
                </button>
              </div>
            </div>

            {/* Modal Body: Receipt Preview */}
            <div style={{ padding: '20px', overflowY: 'auto', flex: 1 }}>
              <div style={{ border: '2px solid #047857', borderRadius: '10px', padding: '16px', background: '#fff' }}>
                {/* Header */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '6px' }}>
                  <img src={schoolLogo} alt="Logo" style={{ width: '54px', height: '54px', objectFit: 'contain' }} />
                  <div style={{ flex: 1, textAlign: 'center' }}>
                    <h2 style={{ margin: 0, fontSize: '19px', color: '#047857', fontWeight: 800 }}>{MOCK_SCHOOL.nameBn}</h2>
                    <h4 style={{ margin: '2px 0 0', fontSize: '11.5px', color: '#1e293b', fontWeight: 700 }}>{MOCK_SCHOOL.nameEn} • EIIN: {MOCK_SCHOOL.eiin}</h4>
                    <p style={{ margin: '2px 0 0', fontSize: '10.5px', color: '#b91c1c', fontWeight: 600 }}>ডাকঘরঃ মগড়া, উপজেলাঃ কালিহাতি, জেলাঃ টাঙ্গাইল - স্থাপিত: ১৯৪৬</p>
                  </div>
                </div>

                <div style={{ borderBottom: '2.5px solid #059669', margin: '8px 0 14px' }}></div>

                <div style={{ textAlign: 'center', background: '#f0fdf4', padding: '6px 0', borderRadius: '8px', border: '1.5px solid #059669', marginBottom: '14px' }}>
                  <span style={{ margin: 0, fontSize: '12.5px', color: '#047857', fontWeight: 800, letterSpacing: '0.4px' }}>ফি আদায়ের মানি রিসিট (MONEY RECEIPT)</span>
                </div>

                {/* 3-Line Student Identity Card */}
                <div style={{
                  display: 'flex', flexDirection: 'column', gap: '8px',
                  fontSize: '12px', background: '#f8fafc', padding: '12px 16px',
                  borderRadius: '8px', marginBottom: '16px', border: '1.2px solid #cbd5e1'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div><b>রশিদ নম্বর:</b> <span style={{ fontFamily: 'monospace', fontWeight: 700, color: '#0369a1' }}>{activeReceipt.receipt_no}</span></div>
                    <div><b>তারিখ:</b> {formatDateBn(activeReceipt.date)} খ্রি.</div>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div><b>শিক্ষার্থীর নাম:</b> <strong style={{ color: '#0f172a', fontSize: '13px' }}>{activeReceipt.student_name}</strong></div>
                    <div><b>Student ID:</b> <span style={{ fontFamily: 'monospace', fontWeight: 700, color: '#0369a1' }}>{activeReceipt.student_id}</span></div>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <b>শ্রেণি:</b> {toBnDigits(activeReceipt.class_name)}ম • <b>শাখা/বিভাগ:</b> {
                        ['9', '10'].includes(String(activeReceipt.class_name))
                          ? (activeReceipt.group ? (activeReceipt.group.includes('বিভাগ') || activeReceipt.group.includes('শাখা') ? activeReceipt.group : `${activeReceipt.group} বিভাগ`) : 'বিজ্ঞান বিভাগ')
                          : (activeReceipt.section ? `${activeReceipt.section} শাখা` : 'সাধারণ')
                      }
                    </div>
                    <div><b>রোল নম্বর:</b> <strong style={{ color: '#0f172a', fontSize: '13px' }}>{toBnDigits(activeReceipt.roll_no)}</strong></div>
                  </div>
                </div>

                {/* Stipend Banner if applicable */}
                {(activeReceipt.is_stipend || activeReceipt.is_scholarship) && (
                  <div style={{ background: '#fef3c7', color: '#92400e', border: '1px solid #fde68a', padding: '8px 14px', borderRadius: '6px', fontSize: '12px', fontWeight: 700, marginBottom: '14px', textAlign: 'center' }}>
                    🎉 অত্র শিক্ষার্থী {activeReceipt.is_stipend ? 'উপবৃত্তি' : 'মেধাবৃত্তি'} সুবিধাভোগী বিধায় মাসিক বেতন ১০০% মওকুফ।
                  </div>
                )}

                {/* Items Table */}
                {(() => {
                  const alloc = allocateReceiptHeadDiscounts(activeReceipt);
                  return (
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px', marginBottom: '16px' }}>
                      <thead>
                        <tr style={{ background: '#f0fdf4' }}>
                          <th style={{ border: '1px solid #cbd5e1', padding: '7px 10px', width: '35px', textAlign: 'center', color: '#047857' }}>ক্র.</th>
                          <th style={{ border: '1px solid #cbd5e1', padding: '7px 10px', textAlign: 'left', color: '#047857' }}>ফি-এর বিবরণ / খাত</th>
                          <th style={{ border: '1px solid #cbd5e1', padding: '7px 10px', textAlign: 'right', width: '120px', color: '#047857' }}>পরিমাণ</th>
                        </tr>
                      </thead>
                      <tbody>
                        {alloc.items.map((it, idx) => (
                          <tr key={idx}>
                            <td style={{ border: '1px solid #cbd5e1', textAlign: 'center', padding: '6px' }}>{toBnDigits(idx + 1)}</td>
                            <td style={{ border: '1px solid #cbd5e1', padding: '6px' }}>
                              <b>{it.name}</b>
                              {it.discount_amount > 0 && (
                                <div style={{ fontSize: '10.5px', color: '#b45309', marginTop: '2px' }}>
                                  নির্ধারিত: {formatMoney(it.original_amount)} &nbsp;|&nbsp;
                                  <span style={{ color: '#dc2626', fontWeight: 700 }}>মওকুফ: -{formatMoney(it.discount_amount)}</span>
                                </div>
                              )}
                              {it.note && <small style={{ display: 'block', color: '#64748b', fontSize: '10.5px' }}>{it.note}</small>}
                            </td>
                            <td style={{ border: '1px solid #cbd5e1', textAlign: 'right', padding: '6px', fontWeight: 700 }}>
                              {it.discount_amount > 0 ? (
                                <div>
                                  <span style={{ color: '#047857', fontWeight: 800 }}>{formatMoney(it.net_amount)}</span>
                                  <small style={{ display: 'block', color: '#94a3b8', textDecoration: 'line-through', fontSize: '10px' }}>{formatMoney(it.original_amount)}</small>
                                </div>
                              ) : (
                                <span>{formatMoney(it.net_amount)}</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot>
                        <tr>
                          <td colSpan="2" style={{ border: '1px solid #cbd5e1', textAlign: 'right', padding: '6px' }}><b>মোট নির্ধারিত পাওনা:</b></td>
                          <td style={{ border: '1px solid #cbd5e1', textAlign: 'right', padding: '6px', fontWeight: 800 }}>{formatMoney(activeReceipt.gross_total)}</td>
                        </tr>
                        {activeReceipt.discount > 0 && (
                          <tr style={{ color: '#b45309' }}>
                            <td colSpan="2" style={{ border: '1px solid #cbd5e1', textAlign: 'right', padding: '6px' }}>
                              মওকুফ / ছাড় (প্রধান শিক্ষক কর্তৃক):
                              {alloc.summaryText && <div style={{ fontSize: '10px', color: '#b45309', fontWeight: 'normal', marginTop: '1px' }}>({alloc.summaryText})</div>}
                            </td>
                            <td style={{ border: '1px solid #cbd5e1', textAlign: 'right', padding: '6px', fontWeight: 700, color: '#dc2626' }}>- {formatMoney(activeReceipt.discount)}</td>
                          </tr>
                        )}
                        <tr style={{ background: '#f0fdf4', fontSize: '13px' }}>
                          <td colSpan="2" style={{ border: '1px solid #cbd5e1', textAlign: 'right', padding: '6px', color: '#047857' }}><b>সর্বমোট গৃহীত টাকা:</b></td>
                          <td style={{ border: '1px solid #cbd5e1', textAlign: 'right', padding: '6px', color: '#047857', fontWeight: 900 }}>{formatMoney(activeReceipt.paid_amount)}</td>
                        </tr>
                        {activeReceipt.due_amount > 0 && (
                          <tr style={{ color: '#dc2626' }}>
                            <td colSpan="2" style={{ border: '1px solid #cbd5e1', textAlign: 'right', padding: '6px' }}>অবশিষ্ট বকেয়া:</td>
                            <td style={{ border: '1px solid #cbd5e1', textAlign: 'right', padding: '6px', fontWeight: 800 }}>{formatMoney(activeReceipt.due_amount)}</td>
                          </tr>
                        )}
                      </tfoot>
                    </table>
                  );
                })()}

                <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', padding: '6px 12px', borderRadius: '6px', fontSize: '11.5px', marginBottom: '20px' }}>
                  <b>কথায় (In Words):</b> {numberToWordsBn(activeReceipt.paid_amount)}
                </div>

                {/* Signatures */}
                {(() => {
                  const modalTeacher = getClassTeacher(activeReceipt.class_name, activeReceipt.group, classTeachers);
                  const teacherName = activeReceipt.class_teacher_name || modalTeacher?.teacher_name || activeReceipt.received_by || 'শ্রেণি শিক্ষক';
                  const teacherTitle = activeReceipt.class_teacher_designation || `শ্রেণি শিক্ষক (${modalTeacher?.class_name || `${toBnDigits(activeReceipt.class_name)}ম শ্রেণি`})`;
                  return (
                    <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '30px', padding: '0 15px' }}>
                      <div style={{ textAlign: 'center', width: '165px', fontSize: '11px' }}>
                        <div style={{ borderTop: '1px dashed #334155', marginBottom: '4px' }}></div>
                        <span style={{ fontWeight: 800, color: '#0f172a' }}>{teacherName}</span>
                        <small style={{ display: 'block', color: '#047857', fontWeight: 700 }}>{teacherTitle}</small>
                        <small style={{ display: 'block', color: '#64748b' }}>শ্রেণি শিক্ষকের স্বাক্ষর</small>
                      </div>
                    </div>
                  );
                })()}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL 1: CATEGORY MANAGER (খাত ব্যবস্থাপনা)                */}
      {/* ========================================================= */}
      {categoryModal.isOpen && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(15,23,42,0.6)', backdropFilter: 'blur(3px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 9999, padding: '16px'
        }}>
          <div style={{
            background: '#ffffff', borderRadius: '14px', width: '100%', maxWidth: '540px',
            boxShadow: '0 20px 25px -5px rgba(0,0,0,0.2)', border: '1px solid #cbd5e1',
            maxHeight: '90vh', display: 'flex', flexDirection: 'column', overflow: 'hidden'
          }}>
            <div style={{
              background: categoryModal.type === 'income' ? '#0284c7' : '#dc2626',
              color: '#fff', padding: '14px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center'
            }}>
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 800 }}>
                {categoryModal.type === 'income' ? '📥 আয়ের খাতসমূহ পরিচালনা' : '📤 ব্যয়ের খাতসমূহ পরিচালনা'}
              </h3>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <button
                  type="button"
                  onClick={() => handlePrintCategoryList(categoryModal.type)}
                  style={{
                    background: 'rgba(255,255,255,0.22)', color: '#fff', border: '1px solid rgba(255,255,255,0.4)',
                    borderRadius: '6px', padding: '4px 10px', fontSize: '11.5px', fontWeight: 700, cursor: 'pointer'
                  }}
                  title="অনুমোদিত খাতসমূহের তালিকা প্রিন্ট বা PDF ডাউনলোড করুন"
                >
                  🖨️ খাতের তালিকা প্রিন্ট / PDF
                </button>
                <button
                  type="button"
                  onClick={() => { setCategoryModal({ isOpen: false, type: 'income' }); setEditingCategoryItem(null); }}
                  style={{ background: 'rgba(255,255,255,0.2)', color: '#fff', border: 'none', borderRadius: '50%', width: '28px', height: '28px', cursor: 'pointer', fontWeight: 'bold' }}
                >
                  ✕
                </button>
              </div>
            </div>

            <div style={{ padding: '18px', overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {/* Add New Category form */}
              <form onSubmit={handleAddCategoryFromModal} style={{ display: 'flex', gap: '8px' }}>
                <input
                  type="text"
                  placeholder={categoryModal.type === 'income' ? 'যেমন: ওয়াইফাই ফি / বিশেষ অনুদান' : 'যেমন: জেনারেটর জ্বালানি / ক্রীড়া সামগ্রী'}
                  value={newCategoryInput}
                  onChange={e => setNewCategoryInput(e.target.value)}
                  style={{ flex: 1, padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                />
                <button
                  type="submit"
                  style={{
                    background: categoryModal.type === 'income' ? '#0284c7' : '#dc2626',
                    color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '6px',
                    fontWeight: 700, fontSize: '13px', cursor: 'pointer', whiteSpace: 'nowrap'
                  }}
                >
                  ➕ খাত যোগ
                </button>
              </form>

              {/* List of categories */}
              <div>
                <span style={{ fontSize: '11px', fontWeight: 700, color: '#64748b', display: 'block', marginBottom: '6px' }}>
                  বিদ্যমান খাতসমূহ (মোট: {toBnDigits((categoryModal.type === 'income' ? incomeCategories : expenseCategories).length)} টি):
                </span>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', maxHeight: '340px', overflowY: 'auto' }}>
                  {(categoryModal.type === 'income' ? incomeCategories : expenseCategories).map((cat, idx) => {
                    const isEditingThis = editingCategoryItem && editingCategoryItem.oldName === cat && editingCategoryItem.type === categoryModal.type;
                    return (
                      <div
                        key={idx}
                        style={{
                          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                          padding: '7px 10px', borderRadius: '6px', background: '#f8fafc',
                          border: '1px solid #e2e8f0', fontSize: '12.5px'
                        }}
                      >
                        {isEditingThis ? (
                          <div style={{ display: 'flex', gap: '6px', flex: 1, marginRight: '8px' }}>
                            <input
                              type="text"
                              value={editingCategoryItem.newName}
                              onChange={e => setEditingCategoryItem({ ...editingCategoryItem, newName: e.target.value })}
                              style={{ flex: 1, padding: '4px 8px', borderRadius: '4px', border: '1px solid #0284c7', fontSize: '12px' }}
                              autoFocus
                            />
                            <button
                              type="button"
                              onClick={handleSaveRenameCategory}
                              style={{ background: '#059669', color: '#fff', border: 'none', padding: '4px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 700, cursor: 'pointer' }}
                            >
                              সংরক্ষণ
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingCategoryItem(null)}
                              style={{ background: '#e2e8f0', color: '#475569', border: 'none', padding: '4px 8px', borderRadius: '4px', fontSize: '11px', cursor: 'pointer' }}
                            >
                              বাতিল
                            </button>
                          </div>
                        ) : (
                          <>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1 }}>
                              <span style={{ color: '#94a3b8', fontSize: '11px', width: '20px' }}>{toBnDigits(idx + 1)}.</span>
                              <strong style={{ color: '#0f172a' }}>{cat}</strong>
                            </div>
                            <div style={{ display: 'flex', gap: '4px' }}>
                              <button
                                type="button"
                                onClick={() => setEditingCategoryItem({ oldName: cat, newName: cat, type: categoryModal.type })}
                                style={{ background: '#e0f2fe', color: '#0284c7', border: '1px solid #bae6fd', padding: '2px 6px', borderRadius: '4px', fontSize: '11px', cursor: 'pointer' }}
                                title="খাতের নাম পরিবর্তন করুন"
                              >
                                ✏️ এডিট
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteCategory(categoryModal.type, cat)}
                                style={{ background: '#fee2e2', color: '#dc2626', border: '1px solid #fecaca', padding: '2px 6px', borderRadius: '4px', fontSize: '11px', cursor: 'pointer' }}
                                title="মুছে ফেলুন"
                              >
                                🗑️
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div style={{ padding: '12px 18px', background: '#f8fafc', borderTop: '1px solid #e2e8f0', textAlign: 'right' }}>
              <button
                type="button"
                onClick={() => { setCategoryModal({ isOpen: false, type: 'income' }); setEditingCategoryItem(null); }}
                style={{ background: '#475569', color: '#fff', border: 'none', padding: '7px 18px', borderRadius: '6px', fontWeight: 700, fontSize: '12.5px', cursor: 'pointer' }}
              >
                বন্ধ করুন
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL 2: EDIT INCOME RECORD (আয়ের এন্ট্রি সম্পাদনা)         */}
      {/* ========================================================= */}
      {editingIncome && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(15,23,42,0.6)', backdropFilter: 'blur(3px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 9999, padding: '16px'
        }}>
          <div style={{
            background: '#ffffff', borderRadius: '14px', width: '100%', maxWidth: '520px',
            boxShadow: '0 20px 25px -5px rgba(0,0,0,0.2)', border: '1px solid #cbd5e1',
            maxHeight: '90vh', display: 'flex', flexDirection: 'column', overflow: 'hidden'
          }}>
            <div style={{ background: '#0284c7', color: '#fff', padding: '14px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 800 }}>✏️ প্রাতিষ্ঠানিক আয় ভাউচার সম্পাদনা</h3>
              <button
                type="button"
                onClick={() => setEditingIncome(null)}
                style={{ background: 'rgba(255,255,255,0.2)', color: '#fff', border: 'none', borderRadius: '50%', width: '28px', height: '28px', cursor: 'pointer', fontWeight: 'bold' }}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveEditIncome} style={{ padding: '18px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '3px' }}>ভাউচার নম্বর</label>
                  <input
                    type="text"
                    value={editingIncome.voucher_no || ''}
                    onChange={e => setEditingIncome({ ...editingIncome, voucher_no: e.target.value })}
                    style={{ width: '100%', padding: '6px 8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12px', fontFamily: 'monospace', fontWeight: 700 }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '3px' }}>তারিখ</label>
                  <input
                    type="date"
                    value={editingIncome.date || ''}
                    onChange={e => setEditingIncome({ ...editingIncome, date: e.target.value })}
                    style={{ width: '100%', padding: '6px 8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12px' }}
                    required
                  />
                </div>
              </div>

              <div>
                <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '3px' }}>আয়ের খাত</label>
                <select
                  value={editingIncome.category || ''}
                  onChange={e => setEditingIncome({ ...editingIncome, category: e.target.value })}
                  style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px', fontWeight: 600 }}
                  required
                >
                  {incomeCategories.map(h => (
                    <option key={h} value={h}>{h}</option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '3px' }}>আয়ের শিরোনাম / বিবরণ *</label>
                <input
                  type="text"
                  value={editingIncome.title || ''}
                  onChange={e => setEditingIncome({ ...editingIncome, title: e.target.value })}
                  style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px' }}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '3px' }}>টাকার পরিমাণ *</label>
                  <input
                    type="number"
                    value={editingIncome.amount || ''}
                    onChange={e => setEditingIncome({ ...editingIncome, amount: e.target.value })}
                    style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', fontWeight: 700, color: '#0369a1' }}
                    required
                  />
                </div>
                <div>
                  <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '3px' }}>গ্রহণের মাধ্যম</label>
                  <select
                    value={editingIncome.method || 'cash'}
                    onChange={e => setEditingIncome({ ...editingIncome, method: e.target.value })}
                    style={{ width: '100%', padding: '7px 8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12px' }}
                  >
                    <option value="cash">নগদ ক্যাশ</option>
                    <option value="bank">ব্যাংক একাউন্ট</option>
                    <option value="bkash">বিকাশ</option>
                    <option value="check">ব্যাংক চেক / ড্রাফট</option>
                  </select>
                </div>
              </div>

              <div>
                <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '3px' }}>প্রদানকারীর নাম / উৎস</label>
                <input
                  type="text"
                  value={editingIncome.payer_name || ''}
                  onChange={e => setEditingIncome({ ...editingIncome, payer_name: e.target.value })}
                  style={{ width: '100%', padding: '6px 8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12px' }}
                />
              </div>

              <div>
                <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '3px' }}>মন্তব্য</label>
                <input
                  type="text"
                  value={editingIncome.note || ''}
                  onChange={e => setEditingIncome({ ...editingIncome, note: e.target.value })}
                  style={{ width: '100%', padding: '6px 8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12px' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '10px' }}>
                <button
                  type="button"
                  onClick={() => setEditingIncome(null)}
                  style={{ background: '#f1f5f9', color: '#475569', border: '1px solid #cbd5e1', padding: '8px 16px', borderRadius: '6px', fontWeight: 700, fontSize: '12.5px', cursor: 'pointer' }}
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  style={{ background: '#0284c7', color: '#fff', border: 'none', padding: '8px 18px', borderRadius: '6px', fontWeight: 700, fontSize: '12.5px', cursor: 'pointer' }}
                >
                  সংরক্ষণ করুন
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL 3: EDIT EXPENSE RECORD (ব্যয়ের এন্ট্রি সম্পাদনা)         */}
      {/* ========================================================= */}
      {editingExpense && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(15,23,42,0.6)', backdropFilter: 'blur(3px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 9999, padding: '16px'
        }}>
          <div style={{
            background: '#ffffff', borderRadius: '14px', width: '100%', maxWidth: '520px',
            boxShadow: '0 20px 25px -5px rgba(0,0,0,0.2)', border: '1px solid #cbd5e1',
            maxHeight: '90vh', display: 'flex', flexDirection: 'column', overflow: 'hidden'
          }}>
            <div style={{ background: '#dc2626', color: '#fff', padding: '14px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 800 }}>✏️ প্রাতিষ্ঠানিক ব্যয় ভাউচার সম্পাদনা</h3>
              <button
                type="button"
                onClick={() => setEditingExpense(null)}
                style={{ background: 'rgba(255,255,255,0.2)', color: '#fff', border: 'none', borderRadius: '50%', width: '28px', height: '28px', cursor: 'pointer', fontWeight: 'bold' }}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveEditExpense} style={{ padding: '18px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '3px' }}>ভাউচার নম্বর</label>
                  <input
                    type="text"
                    value={editingExpense.voucher_no || ''}
                    onChange={e => setEditingExpense({ ...editingExpense, voucher_no: e.target.value })}
                    style={{ width: '100%', padding: '6px 8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12px', fontFamily: 'monospace', fontWeight: 700 }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '3px' }}>তারিখ</label>
                  <input
                    type="date"
                    value={editingExpense.date || ''}
                    onChange={e => setEditingExpense({ ...editingExpense, date: e.target.value })}
                    style={{ width: '100%', padding: '6px 8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12px' }}
                    required
                  />
                </div>
              </div>

              <div>
                <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '3px' }}>ব্যয়ের খাত</label>
                <select
                  value={editingExpense.category || ''}
                  onChange={e => setEditingExpense({ ...editingExpense, category: e.target.value })}
                  style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px', fontWeight: 600 }}
                  required
                >
                  {expenseCategories.map(h => (
                    <option key={h} value={h}>{h}</option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '3px' }}>ব্যয়ের শিরোনাম / বিবরণ *</label>
                <input
                  type="text"
                  value={editingExpense.title || ''}
                  onChange={e => setEditingExpense({ ...editingExpense, title: e.target.value })}
                  style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px' }}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '3px' }}>টাকার পরিমাণ *</label>
                  <input
                    type="number"
                    value={editingExpense.amount || ''}
                    onChange={e => setEditingExpense({ ...editingExpense, amount: e.target.value })}
                    style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', fontWeight: 700, color: '#dc2626' }}
                    required
                  />
                </div>
                <div>
                  <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '3px' }}>পরিশোধ মাধ্যম</label>
                  <select
                    value={editingExpense.method || 'cash'}
                    onChange={e => setEditingExpense({ ...editingExpense, method: e.target.value })}
                    style={{ width: '100%', padding: '7px 8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12px' }}
                  >
                    <option value="cash">নগদ ক্যাশ</option>
                    <option value="bank">ব্যাংক একাউন্ট</option>
                    <option value="check">ব্যাংক চেক</option>
                    <option value="bkash">বিকাশ</option>
                  </select>
                </div>
              </div>

              <div>
                <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '3px' }}>গ্রহীতার নাম / ভেন্ডর</label>
                <input
                  type="text"
                  value={editingExpense.payee_name || ''}
                  onChange={e => setEditingExpense({ ...editingExpense, payee_name: e.target.value })}
                  style={{ width: '100%', padding: '6px 8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12px' }}
                />
              </div>

              <div>
                <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '3px' }}>অনুমোদনকারী কর্মকর্তা</label>
                <input
                  type="text"
                  value={editingExpense.approved_by || ''}
                  onChange={e => setEditingExpense({ ...editingExpense, approved_by: e.target.value })}
                  style={{ width: '100%', padding: '6px 8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12px' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '10px' }}>
                <button
                  type="button"
                  onClick={() => setEditingExpense(null)}
                  style={{ background: '#f1f5f9', color: '#475569', border: '1px solid #cbd5e1', padding: '8px 16px', borderRadius: '6px', fontWeight: 700, fontSize: '12.5px', cursor: 'pointer' }}
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  style={{ background: '#dc2626', color: '#fff', border: 'none', padding: '8px 18px', borderRadius: '6px', fontWeight: 700, fontSize: '12.5px', cursor: 'pointer' }}
                >
                  সংরক্ষণ করুন
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL 4: EDIT / ADD BUDGET HEAD (বাজেট খাত এডিট / যোগ)     */}
      {/* ========================================================= */}
      {editingBudgetHead && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(15,23,42,0.6)', backdropFilter: 'blur(3px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 9999, padding: '16px'
        }}>
          <div style={{
            background: '#ffffff', borderRadius: '14px', width: '100%', maxWidth: '480px',
            boxShadow: '0 20px 25px -5px rgba(0,0,0,0.2)', border: '1px solid #cbd5e1',
            overflow: 'hidden'
          }}>
            <div style={{
              background: editingBudgetHead.type === 'income' ? '#047857' : '#b91c1c',
              color: '#fff', padding: '14px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center'
            }}>
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 800 }}>
                ✏️ {editingBudgetHead.type === 'income' ? 'আয়ের বাজেট খাত ও বরাদ্দ সম্পাদনা' : 'ব্যয়ের বাজেট খাত ও বরাদ্দ সম্পাদনা'}
              </h3>
              <button
                type="button"
                onClick={() => setEditingBudgetHead(null)}
                style={{ background: 'rgba(255,255,255,0.2)', color: '#fff', border: 'none', borderRadius: '50%', width: '28px', height: '28px', cursor: 'pointer', fontWeight: 'bold' }}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveEditBudgetHead} style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '3px' }}>খাতের নাম *</label>
                <input
                  type="text"
                  value={editingBudgetHead.head.category || ''}
                  onChange={e => setEditingBudgetHead({
                    ...editingBudgetHead,
                    head: { ...editingBudgetHead.head, category: e.target.value }
                  })}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', fontWeight: 700 }}
                  required
                />
              </div>

              <div>
                <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '3px' }}>প্রস্তাবিত বাজেট টাকা *</label>
                <input
                  type="number"
                  value={editingBudgetHead.head.budgeted_amount || ''}
                  onChange={e => setEditingBudgetHead({
                    ...editingBudgetHead,
                    head: { ...editingBudgetHead.head, budgeted_amount: e.target.value }
                  })}
                  style={{
                    width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1',
                    fontSize: '14px', fontWeight: 800, color: editingBudgetHead.type === 'income' ? '#047857' : '#b91c1c'
                  }}
                  required
                />
              </div>

              <div>
                <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '3px' }}>বিবরণ / নোট</label>
                <input
                  type="text"
                  placeholder="যেমন: শ্রেণি ৬-১০ / বাৎসরিক প্রকল্প"
                  value={editingBudgetHead.head.note || ''}
                  onChange={e => setEditingBudgetHead({
                    ...editingBudgetHead,
                    head: { ...editingBudgetHead.head, note: e.target.value }
                  })}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '10px' }}>
                <button
                  type="button"
                  onClick={() => setEditingBudgetHead(null)}
                  style={{ background: '#f1f5f9', color: '#475569', border: '1px solid #cbd5e1', padding: '8px 16px', borderRadius: '6px', fontWeight: 700, fontSize: '12.5px', cursor: 'pointer' }}
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  style={{
                    background: editingBudgetHead.type === 'income' ? '#047857' : '#b91c1c',
                    color: '#fff', border: 'none', padding: '8px 18px', borderRadius: '6px', fontWeight: 700, fontSize: '12.5px', cursor: 'pointer'
                  }}
                >
                  সংরক্ষণ করুন
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 5: ADD NEW BUDGET HEAD */}
      {newBudgetModalType && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(15,23,42,0.6)', backdropFilter: 'blur(3px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 9999, padding: '16px'
        }}>
          <div style={{
            background: '#ffffff', borderRadius: '14px', width: '100%', maxWidth: '480px',
            boxShadow: '0 20px 25px -5px rgba(0,0,0,0.2)', border: '1px solid #cbd5e1',
            overflow: 'hidden'
          }}>
            <div style={{
              background: newBudgetModalType === 'income' ? '#047857' : '#b91c1c',
              color: '#fff', padding: '14px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center'
            }}>
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 800 }}>
                ➕ নতুন {newBudgetModalType === 'income' ? 'আয়ের বাজেট খাত' : 'ব্যয়ের বাজেট খাত'} যোগ
              </h3>
              <button
                type="button"
                onClick={() => setNewBudgetModalType(null)}
                style={{ background: 'rgba(255,255,255,0.2)', color: '#fff', border: 'none', borderRadius: '50%', width: '28px', height: '28px', cursor: 'pointer', fontWeight: 'bold' }}
              >
                ✕
              </button>
            </div>

            <form onSubmit={e => { e.preventDefault(); handleAddBudgetHead(newBudgetModalType, newBudgetHeadForm); }} style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '3px' }}>খাতের নাম *</label>
                <input
                  type="text"
                  placeholder="খাতের নাম লিখুন"
                  value={newBudgetHeadForm.category}
                  onChange={e => setNewBudgetHeadForm({ ...newBudgetHeadForm, category: e.target.value })}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', fontWeight: 600 }}
                  required
                />
              </div>

              <div>
                <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '3px' }}>প্রস্তাবিত বাজেট টাকা *</label>
                <input
                  type="number"
                  placeholder="যেমন: ১২০০০০"
                  value={newBudgetHeadForm.amount}
                  onChange={e => setNewBudgetHeadForm({ ...newBudgetHeadForm, amount: e.target.value })}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '14px', fontWeight: 700 }}
                  required
                />
              </div>

              <div>
                <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '3px' }}>বিবরণ / নোট</label>
                <input
                  type="text"
                  placeholder="সংক্ষিপ্ত মন্তব্য"
                  value={newBudgetHeadForm.note}
                  onChange={e => setNewBudgetHeadForm({ ...newBudgetHeadForm, note: e.target.value })}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '10px' }}>
                <button
                  type="button"
                  onClick={() => setNewBudgetModalType(null)}
                  style={{ background: '#f1f5f9', color: '#475569', border: '1px solid #cbd5e1', padding: '8px 16px', borderRadius: '6px', fontWeight: 700, fontSize: '12.5px', cursor: 'pointer' }}
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  style={{
                    background: newBudgetModalType === 'income' ? '#047857' : '#b91c1c',
                    color: '#fff', border: 'none', padding: '8px 18px', borderRadius: '6px', fontWeight: 700, fontSize: '12.5px', cursor: 'pointer'
                  }}
                >
                  যুক্ত করুন
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
