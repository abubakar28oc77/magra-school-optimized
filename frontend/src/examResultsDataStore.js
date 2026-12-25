// Data Store for Exam Results: Admission, Half-Yearly, Annual, Pre-Test, Test & Public Exams
// Strictly respects class restrictions:
// - অর্ধ-বার্ষিক পরীক্ষা: ৬ষ্ঠ-১০ম শ্রেণি
// - বার্ষিক পরীক্ষা: ৬ষ্ঠ-৯ম শ্রেণি (১০ম শ্রেণির বার্ষিক পরীক্ষা হয় না)
// - প্রাক-নির্বাচনী পরীক্ষা: ১০ম শ্রেণি (এসএসসি প্রস্তুতি)
// - নির্বাচনী পরীক্ষা: ১০ম শ্রেণি (এসএসসি টেস্ট পরীক্ষা)

import { processClassResults, toBnDigits, healDhakaBoardSubjects } from './boardExamEngine.js';
import { MOCK_STUDENTS, MOCK_SUBJECTS, MOCK_MARKS } from './mockData.js';

const CLASS_BN_MAP = {
  '6': '৬ষ্ঠ', '7': '৭ম', '8': '৮ম', '9': '৯ম', '10': '১০ম',
  '৬': '৬ষ্ঠ', '৭': '৭ম', '৮': '৮ম', '৯': '৯ম', '১০': '১০ম',
  '৬ষ্ঠ': '৬ষ্ঠ', '৭ম': '৭ম', '৮ম': '৮ম', '৯ম': '৯ম', '১০ম': '১০ম'
};

const CLASS_NEXT_MAP = {
  '6': '৭ম শ্রেণিতে উত্তীর্ণ ও প্রমোশনপ্রাপ্ত',
  '7': '৮ম শ্রেণিতে উত্তীর্ণ ও প্রমোশনপ্রাপ্ত',
  '8': '৯ম শ্রেণিতে উত্তীর্ণ ও প্রমোশনপ্রাপ্ত',
  '9': '১০ম শ্রেণিতে উত্তীর্ণ ও প্রমোশনপ্রাপ্ত',
  '৬': '৭ম শ্রেণিতে উত্তীর্ণ ও প্রমোশনপ্রাপ্ত',
  '৭': '৮ম শ্রেণিতে উত্তীর্ণ ও প্রমোশনপ্রাপ্ত',
  '৮': '৯ম শ্রেণিতে উত্তীর্ণ ও প্রমোশনপ্রাপ্ত',
  '৯': '১০ম শ্রেণিতে উত্তীর্ণ ও প্রমোশনপ্রাপ্ত',
  '৬ষ্ঠ': '৭ম শ্রেণিতে উত্তীর্ণ ও প্রমোশনপ্রাপ্ত',
  '৭ম': '৮ম শ্রেণিতে উত্তীর্ণ ও প্রমোশনপ্রাপ্ত',
  '৮ম': '৯ম শ্রেণিতে উত্তীর্ণ ও প্রমোশনপ্রাপ্ত',
  '৯ম': '১০ম শ্রেণিতে উত্তীর্ণ ও প্রমোশনপ্রাপ্ত'
};

const normCls = (c) => {
  if (!c) return '';
  return String(c).replace(/^(class|শ্রেণি|শ্রেণী)\s*/i, '').replace(/[thstndrdমষ্ঠর্থ]/gi, '').trim()
    .replace(/০/g, '0').replace(/১/g, '1').replace(/২/g, '2').replace(/৩/g, '3').replace(/৪/g, '4')
    .replace(/৫/g, '5').replace(/৬/g, '6').replace(/৭/g, '7').replace(/৮/g, '8').replace(/৯/g, '9');
};

// Default structures kept for backward-compatibility if referenced elsewhere, but NEVER shown when school results are expected.
export const DEFAULT_ADMISSION_RESULTS = [];
export const DEFAULT_HALF_YEARLY_RESULTS = [];
export const DEFAULT_ANNUAL_RESULTS = [];
export const DEFAULT_PRE_TEST_RESULTS = [];
export const DEFAULT_TEST_RESULTS = [];

export const DEFAULT_PUBLIC_EXAM_RESULTS = [
  {
    id: 'pub-ssc-2025',
    year: '২০২৫',
    exam_name: 'এসএসসি পরীক্ষা ২০২৫',
    board: 'মাধ্যমিক ও উচ্চ মাধ্যমিক শিক্ষা বোর্ড, ঢাকা',
    departments: {
      science: {
        candidates: 55,
        gpa5: 28,
        gpa4: 20,
        gpa3_5: 5,
        gpa3: 2,
        gpa2: 0,
        gpa1: 0,
        failed: 0
      },
      humanities: {
        candidates: 52,
        gpa5: 6,
        gpa4: 18,
        gpa3_5: 14,
        gpa3: 10,
        gpa2: 2,
        gpa1: 1,
        failed: 1
      },
      business: {
        candidates: 41,
        gpa5: 4,
        gpa4: 16,
        gpa3_5: 12,
        gpa3: 6,
        gpa2: 2,
        gpa1: 0,
        failed: 1
      }
    }
  },
  {
    id: 'pub-ssc-2024',
    year: '২০২৪',
    exam_name: 'এসএসসি পরীক্ষা ২০২৪',
    board: 'মাধ্যমিক ও উচ্চ মাধ্যমিক শিক্ষা বোর্ড, ঢাকা',
    departments: {
      science: {
        candidates: 52,
        gpa5: 24,
        gpa4: 21,
        gpa3_5: 5,
        gpa3: 2,
        gpa2: 0,
        gpa1: 0,
        failed: 0
      },
      humanities: {
        candidates: 50,
        gpa5: 5,
        gpa4: 17,
        gpa3_5: 14,
        gpa3: 9,
        gpa2: 3,
        gpa1: 1,
        failed: 1
      },
      business: {
        candidates: 40,
        gpa5: 5,
        gpa4: 15,
        gpa3_5: 11,
        gpa3: 6,
        gpa2: 1,
        gpa1: 1,
        failed: 1
      }
    }
  },
  {
    id: 'pub-ssc-2023',
    year: '২০২৩',
    exam_name: 'এসএসসি পরীক্ষা ২০২৩',
    board: 'মাধ্যমিক ও উচ্চ মাধ্যমিক শিক্ষা বোর্ড, ঢাকা',
    departments: {
      science: {
        candidates: 50,
        gpa5: 22,
        gpa4: 20,
        gpa3_5: 6,
        gpa3: 2,
        gpa2: 0,
        gpa1: 0,
        failed: 0
      },
      humanities: {
        candidates: 48,
        gpa5: 5,
        gpa4: 16,
        gpa3_5: 13,
        gpa3: 9,
        gpa2: 2,
        gpa1: 1,
        failed: 2
      },
      business: {
        candidates: 40,
        gpa5: 4,
        gpa4: 14,
        gpa3_5: 12,
        gpa3: 6,
        gpa2: 2,
        gpa1: 0,
        failed: 2
      }
    }
  }
];

// Resolve all candidate exam IDs for a given exam category while preventing substring collisions
function getExamResolution(keywords = [], fallbackIds = [], excludeKeywords = []) {
  const matched = [];
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const raw = localStorage.getItem('magra_db_exams');
      if (raw) {
        const exams = JSON.parse(raw);
        if (Array.isArray(exams)) {
          exams.forEach(e => {
            if (!e) return;
            const hay = `${e.name_bn || ''} ${e.name_en || ''} ${e.exam_type || ''} ${e.id || ''}`.toLowerCase();
            if (excludeKeywords.some(ex => hay.includes(String(ex).toLowerCase()))) return;
            if (keywords.some(kw => hay.includes(String(kw).toLowerCase()))) matched.push(e);
          });
        }
      }
    }
  } catch {}

  if (matched.length > 0 && matched.every(e => e.status === 'draft' || e.status === 'unpublished')) {
    return { hidden: true, primaryId: matched[0].id, candidateIds: [] };
  }

  const ordered = [
    ...matched.filter(e => e.status === 'published'),
    ...matched.filter(e => e.status !== 'published')
  ].map(e => String(e.id));

  const seen = new Set();
  const candidateIds = [];
  [...ordered, ...fallbackIds.map(String)].forEach(id => {
    if (id && !seen.has(id)) {
      seen.add(id);
      candidateIds.push(id);
    }
  });

  return {
    hidden: false,
    primaryId: candidateIds[0] || fallbackIds[0] || '',
    candidateIds
  };
}

function extractCustomResultItems(storageKey, blockedPrefixes = []) {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || !parsed.length) return [];
    return parsed.filter(p => p && (p.is_custom === true || !blockedPrefixes.some(pref => String(p.id || '').startsWith(pref))));
  } catch {
    return [];
  }
}

function mergeLiveAndCustomResults(liveResults, customItems) {
  if (liveResults && liveResults.length > 0) {
    if (customItems.length > 0) {
      const liveIds = new Set(liveResults.map(r => String(r.student_id || r.id)));
      const nonDup = customItems.filter(c => !liveIds.has(String(c.student_id || c.id)));
      return [...liveResults, ...nonDup];
    }
    return liveResults;
  }
  return customItems.length > 0 ? customItems : [];
}

// -------------------------------------------------------------------------
// 1. Live Pre-Test Results (Class 10 only)
// -------------------------------------------------------------------------
export function getLivePreTestClassResults() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const { hidden, primaryId, candidateIds } = getExamResolution(
      ['প্রাক-নির্বাচনী', 'প্রাক-নির্বাচনি', 'প্রাক নির্বাচনী', 'pre-test', 'pre_test', 'ex-pre-test'],
      ['ex-pre-test-10', 'ex-pre-test-2026'],
      ['অর্ধ', 'বার্ষিক']
    );
    if (hidden) return null;

    const rawMarks = localStorage.getItem('magra_db_marks');
    const marksList = rawMarks ? JSON.parse(rawMarks) : [];
    const candSet = new Set(candidateIds.map(String));
    const examMarks = marksList.filter(m => candSet.has(String(m.exam_id)));
    const uniqueSubjects = new Set(examMarks.map(m => String(m.subject_id || m.subject_code))).size;
    let processed = null;
    const cacheKeys = [];
    candidateIds.forEach(cid => {
      cacheKeys.push(`magra_db_results_${cid}_10`, `magra_db_results_${cid}_১০ম`);
    });
    for (const key of cacheKeys) {
      const raw = localStorage.getItem(key);
      if (raw) {
        try {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed) && parsed.length) {
            // Check if Science Roll 38 is missing English marks in this cache
            const walidEntry = parsed.find(p => Number(p.roll_no) === 38 && (p.department || '').includes('বিজ্ঞান'));
            if (walidEntry) {
              const eng107 = (walidEntry.subjects || []).find(s => String(s.code) === '107');
              const eng108 = (walidEntry.subjects || []).find(s => String(s.code) === '108');
              if (!eng107 || !eng108 || eng107.absent || eng108.absent || !Number(eng107.total || eng107.written) || !Number(eng108.total || eng108.written)) {
                localStorage.removeItem(key);
                continue;
              }
            }
            processed = parsed;
            break;
          }
        } catch {}
      }
    }

    const hasMarks = examMarks.length > 0;

    if (!processed && hasMarks && uniqueSubjects > 0) {
      const rawStudents = localStorage.getItem('magra_db_students');
      const students = rawStudents ? JSON.parse(rawStudents) : MOCK_STUDENTS;
      const rawSubjects = localStorage.getItem('magra_db_subjects');
      let subjects = healDhakaBoardSubjects(rawSubjects ? JSON.parse(rawSubjects) : MOCK_SUBJECTS, MOCK_SUBJECTS);
      const calcExamId = String(examMarks[0]?.exam_id || primaryId);

      processed = processClassResults(students, subjects, marksList, '10', calcExamId);
      if (processed && processed.length) {
        try { localStorage.setItem(`magra_db_results_${calcExamId}_10`, JSON.stringify(processed)); } catch {}
      }
    }

    if (processed && Array.isArray(processed) && processed.length > 0) {
      return processed.map((p, idx) => {
        const rollBn = toBnDigits(p.roll_no || p.roll || (idx + 1));
        const deptRaw = p.department || p.group_name || 'বিজ্ঞান';
        const sectionStr = deptRaw.includes('বিভাগ') || deptRaw.includes('শাখা') ? deptRaw : `${deptRaw} বিভাগ`;
        const gpaNum = Number(p.gpa) || 0;
        const finalGrade = p.final_grade || p.letter_grade || 'F';
        const isPass = p.is_pass !== false && finalGrade !== 'F';

        let status = isPass 
          ? (gpaNum >= 5.0 ? 'উত্তীর্ণ (চমৎকার প্রস্তুতি)' : (gpaNum >= 4.0 ? 'উত্তীর্ণ (সন্তোষজনক)' : 'উত্তীর্ণ (অগ্রগতিশীল)'))
          : 'অনুত্তীর্ণ (বিশেষ পরিচর্যা আবশ্যক)';

        let notes = p.remarks || '';
        if (!notes) {
          if (isPass) {
            notes = gpaNum >= 5.0 ? 'বোর্ড পরীক্ষায় জিপিএ-৫ প্রত্যাশী' : 'এসএসসি পরীক্ষার জন্য ভালো প্রস্তুতি';
          } else {
            const failCount = p.failed_count || p.failed_subjects_count || 1;
            notes = `${toBnDigits(failCount)} টি বিষয়ে বিশেষ কোচিং ও অতিরিক্ত ক্লাসে উপস্থিতি বাধ্যতামূলক`;
          }
        }

        return {
          id: p.student_id ? `pt-live-${p.student_id}` : `pt-live-${p.roll_no || idx}`,
          student_id: p.student_id || p.id,
          roll_no: rollBn,
          name_bn: p.name_bn || p.name || 'শিক্ষার্থী',
          name_en: p.name_en || '',
          class_name: '১০ম',
          section: sectionStr,
          department: deptRaw,
          marks: Number(p.total_marks || p.marks || 0),
          gpa: typeof p.gpa === 'number' ? p.gpa.toFixed(2) : (p.gpa || '0.00'),
          grade: finalGrade,
          merit_pos: p.merit || (idx + 1),
          status,
          notes,
          subjects: p.subjects || [],
          is_live: true
        };
      });
    }
  } catch (err) {
    console.error('getLivePreTestClassResults error:', err);
  }
  return null;
}

export function getStoredPreTestResults() {
  try {
    const liveResults = getLivePreTestClassResults();
    const customItems = extractCustomResultItems('magra_db_pre_test_results', ['pt-dummy-', 'pt-live-', 'pt-10-']);
    return mergeLiveAndCustomResults(liveResults, customItems);
  } catch {}
  return [];
}

export function saveStoredPreTestResults(data) {
  try {
    localStorage.setItem('magra_db_pre_test_results', JSON.stringify(data));
  } catch {}
}

// -------------------------------------------------------------------------
// 2. Live Test Exam Results (Class 10 only - SSC Candidate Eligibility)
// -------------------------------------------------------------------------
export function getLiveTestClassResults() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const { hidden, primaryId, candidateIds } = getExamResolution(
      ['নির্বাচনী', 'নির্বাচনি', 'ssc test', 'ex-test-'],
      ['ex-test-2026', 'ex-test-10'],
      ['প্রাক', 'pre', 'অর্ধ', 'বার্ষিক', 'annual']
    );
    if (hidden) return null;

    const rawMarks = localStorage.getItem('magra_db_marks');
    const marksList = rawMarks ? JSON.parse(rawMarks) : [];
    const candSet = new Set(candidateIds.map(String));
    const examMarks = marksList.filter(m => candSet.has(String(m.exam_id)));
    const uniqueSubjects = new Set(examMarks.map(m => String(m.subject_id || m.subject_code))).size;
    let processed = null;
    const cacheKeys = [];
    candidateIds.forEach(cid => {
      cacheKeys.push(`magra_db_results_${cid}_10`, `magra_db_results_${cid}_১০ম`);
    });
    for (const key of cacheKeys) {
      const raw = localStorage.getItem(key);
      if (raw) {
        try {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed) && parsed.length) {
            // Check if Science Roll 38 is missing English marks in this cache
            const walidEntry = parsed.find(p => Number(p.roll_no) === 38 && (p.department || '').includes('বিজ্ঞান'));
            if (walidEntry) {
              const eng107 = (walidEntry.subjects || []).find(s => String(s.code) === '107');
              const eng108 = (walidEntry.subjects || []).find(s => String(s.code) === '108');
              if (!eng107 || !eng108 || eng107.absent || eng108.absent || !Number(eng107.total || eng107.written) || !Number(eng108.total || eng108.written)) {
                localStorage.removeItem(key);
                continue;
              }
            }
            processed = parsed;
            break;
          }
        } catch {}
      }
    }

    const hasMarks = examMarks.length > 0;

    if (!processed && hasMarks && uniqueSubjects > 0) {
      const rawStudents = localStorage.getItem('magra_db_students');
      const students = rawStudents ? JSON.parse(rawStudents) : MOCK_STUDENTS;
      const rawSubjects = localStorage.getItem('magra_db_subjects');
      let subjects = healDhakaBoardSubjects(rawSubjects ? JSON.parse(rawSubjects) : MOCK_SUBJECTS, MOCK_SUBJECTS);
      const calcExamId = String(examMarks[0]?.exam_id || primaryId);

      processed = processClassResults(students, subjects, marksList, '10', calcExamId);
      if (processed && processed.length) {
        try { localStorage.setItem(`magra_db_results_${calcExamId}_10`, JSON.stringify(processed)); } catch {}
      }
    }

    if (processed && Array.isArray(processed) && processed.length > 0) {
      return processed.map((p, idx) => {
        const rollBn = toBnDigits(p.roll_no || p.roll || (idx + 1));
        const deptRaw = p.department || p.group_name || 'বিজ্ঞান';
        const sectionStr = deptRaw.includes('বিভাগ') || deptRaw.includes('শাখা') ? deptRaw : `${deptRaw} বিভাগ`;
        const finalGrade = p.final_grade || p.letter_grade || 'F';
        const isPass = p.is_pass !== false && finalGrade !== 'F';

        return {
          id: p.student_id ? `test-live-${p.student_id}` : `test-live-${p.roll_no || idx}`,
          student_id: p.student_id || p.id,
          roll_no: rollBn,
          name_bn: p.name_bn || p.name || 'শিক্ষার্থী',
          name_en: p.name_en || '',
          class_name: '১০ম',
          section: sectionStr,
          department: deptRaw,
          marks: Number(p.total_marks || p.marks || 0),
          gpa: typeof p.gpa === 'number' ? p.gpa.toFixed(2) : (p.gpa || '0.00'),
          grade: finalGrade,
          merit_pos: p.merit || (idx + 1),
          ssc_clearance: isPass ? 'বোর্ড পরীক্ষার জন্য মনোনীত ও সম্পূর্ণ যোগ্য (Clear)' : 'বোর্ড পরীক্ষার জন্য সাময়িক স্থগিত (অননুমোদিত)',
          notes: isPass ? 'এসএসসি ফরমপূরণ ও প্রবেশপত্র অনুমোদিত' : 'বিশেষ বিবেচনা ও পুনঃমূল্যায়ন সাপেক্ষ',
          subjects: p.subjects || [],
          is_live: true
        };
      });
    }
  } catch (err) {
    console.error('getLiveTestClassResults error:', err);
  }
  return null;
}

export function getStoredTestResults() {
  try {
    const liveResults = getLiveTestClassResults();
    const customItems = extractCustomResultItems('magra_db_test_results', ['test-dummy-', 'test-live-', 'test-10-']);
    return mergeLiveAndCustomResults(liveResults, customItems);
  } catch {}
  return [];
}

export function saveStoredTestResults(data) {
  try {
    localStorage.setItem('magra_db_test_results', JSON.stringify(data));
  } catch {}
}

// -------------------------------------------------------------------------
// 3. Live Half-Yearly Results (Classes 6-10)
// -------------------------------------------------------------------------
export function getLiveHalfYearlyClassResults() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const { hidden, primaryId, candidateIds } = getExamResolution(
      ['অর্ধবার্ষিক', 'অর্ধ-বার্ষিক', 'অর্ধ বার্ষিক', 'half_yearly', 'half-yearly', 'ex-2'],
      ['ex-2', 'ex-half-yearly-2026'],
      ['প্রাক', 'pre', 'নির্বাচন', 'test']
    );
    if (hidden) return null;

    const rawStudents = localStorage.getItem('magra_db_students');
    const students = rawStudents ? JSON.parse(rawStudents) : MOCK_STUDENTS;
    const rawSubjects = localStorage.getItem('magra_db_subjects');
    let subjects = healDhakaBoardSubjects(rawSubjects ? JSON.parse(rawSubjects) : MOCK_SUBJECTS, MOCK_SUBJECTS);

    const rawMarks = localStorage.getItem('magra_db_marks');
    const marksList = rawMarks ? JSON.parse(rawMarks) : (Array.isArray(MOCK_MARKS) ? MOCK_MARKS : []);
    const candSet = new Set(candidateIds.map(String));

    const allHalfYearly = [];
    const classes = ['6', '7', '8', '9', '10'];

    classes.forEach(cls => {
      let processed = null;
      for (const cid of candidateIds) {
        const raw = localStorage.getItem(`magra_db_results_${cid}_${cls}`);
        if (raw) {
          try {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed) && parsed.length) { processed = parsed; break; }
          } catch {}
        }
      }

      if (!processed) {
        const classMarks = marksList.filter(m => (candSet.has(String(m.exam_id)) || String(m.exam_id).includes('half')) && (String(m.class_name) === String(cls) || normCls(m.class_name) === cls));
        if (classMarks.length > 0) {
          const calcExamId = String(classMarks[0]?.exam_id || primaryId);
          processed = processClassResults(students, subjects, marksList, cls, calcExamId);
          if (processed && processed.length) {
            try { localStorage.setItem(`magra_db_results_${calcExamId}_${cls}`, JSON.stringify(processed)); } catch {}
          }
        }
      }

      if (processed && Array.isArray(processed) && processed.length) {
        const clsBn = CLASS_BN_MAP[cls] || `${cls}ম`;
        processed.forEach((p, idx) => {
          const rollBn = toBnDigits(p.roll_no || p.roll || (idx + 1));
          const finalGrade = p.final_grade || p.letter_grade || 'F';
          const isPass = p.is_pass !== false && finalGrade !== 'F';

          allHalfYearly.push({
            id: p.student_id ? `hy-live-${cls}-${p.student_id}` : `hy-live-${cls}-${idx}`,
            student_id: p.student_id || p.id,
            roll_no: rollBn,
            name_bn: p.name_bn || p.name || 'শিক্ষার্থী',
            class_name: clsBn,
            section: p.section || (p.department ? `${p.department} বিভাগ` : 'ক শাখা'),
            department: p.department || '',
            marks: Number(p.total_marks || p.marks || 0),
            gpa: typeof p.gpa === 'number' ? p.gpa.toFixed(2) : (p.gpa || '0.00'),
            grade: finalGrade,
            merit_pos: p.merit || (idx + 1),
            status: isPass ? 'উত্তীর্ণ' : 'অনুত্তীর্ণ',
            is_live: true
          });
        });
      }
    });

    if (allHalfYearly.length > 0) return allHalfYearly;
  } catch (err) {
    console.error('getLiveHalfYearlyClassResults error:', err);
  }
  return null;
}

export function getStoredHalfYearlyResults() {
  try {
    const liveResults = getLiveHalfYearlyClassResults();
    const customItems = extractCustomResultItems('magra_db_half_yearly_results', ['hy-dummy-', 'hy-live-']);
    return mergeLiveAndCustomResults(liveResults, customItems);
  } catch {}
  return [];
}

export function saveStoredHalfYearlyResults(data) {
  try {
    localStorage.setItem('magra_db_half_yearly_results', JSON.stringify(data));
  } catch {}
}

// -------------------------------------------------------------------------
// 4. Live Annual Results (Classes 6-9 strictly)
// -------------------------------------------------------------------------
export function getLiveAnnualClassResults() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const { hidden, primaryId, candidateIds } = getExamResolution(
      ['বার্ষিক', 'annual', 'ex-3'],
      ['ex-3', 'ex-annual-2026'],
      ['অর্ধ', 'half', 'প্রাক', 'pre', 'নির্বাচন', 'test']
    );
    if (hidden) return null;

    const rawStudents = localStorage.getItem('magra_db_students');
    const students = rawStudents ? JSON.parse(rawStudents) : MOCK_STUDENTS;
    const rawSubjects = localStorage.getItem('magra_db_subjects');
    let subjects = healDhakaBoardSubjects(rawSubjects ? JSON.parse(rawSubjects) : MOCK_SUBJECTS, MOCK_SUBJECTS);

    const rawMarks = localStorage.getItem('magra_db_marks');
    const marksList = rawMarks ? JSON.parse(rawMarks) : (Array.isArray(MOCK_MARKS) ? MOCK_MARKS : []);
    const candSet = new Set(candidateIds.map(String));

    const allAnnual = [];
    const classes = ['6', '7', '8', '9'];

    classes.forEach(cls => {
      let processed = null;
      for (const cid of candidateIds) {
        const raw = localStorage.getItem(`magra_db_results_${cid}_${cls}`);
        if (raw) {
          try {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed) && parsed.length) { processed = parsed; break; }
          } catch {}
        }
      }

      if (!processed) {
        const classMarks = marksList.filter(m => (candSet.has(String(m.exam_id)) || String(m.exam_id).includes('annual')) && (String(m.class_name) === String(cls) || normCls(m.class_name) === cls));
        if (classMarks.length > 0) {
          const calcExamId = String(classMarks[0]?.exam_id || primaryId);
          processed = processClassResults(students, subjects, marksList, cls, calcExamId);
          if (processed && processed.length) {
            try { localStorage.setItem(`magra_db_results_${calcExamId}_${cls}`, JSON.stringify(processed)); } catch {}
          }
        }
      }

      if (processed && Array.isArray(processed) && processed.length) {
        const clsBn = CLASS_BN_MAP[cls] || `${cls}ম`;
        processed.forEach((p, idx) => {
          const rollBn = toBnDigits(p.roll_no || p.roll || (idx + 1));
          const finalGrade = p.final_grade || p.letter_grade || 'F';
          const isPass = p.is_pass !== false && finalGrade !== 'F';

          allAnnual.push({
            id: p.student_id ? `an-live-${cls}-${p.student_id}` : `an-live-${cls}-${idx}`,
            student_id: p.student_id || p.id,
            roll_no: rollBn,
            name_bn: p.name_bn || p.name || 'শিক্ষার্থী',
            class_name: clsBn,
            section: p.section || (p.department ? `${p.department} বিভাগ` : 'ক শাখা'),
            department: p.department || '',
            marks: Number(p.total_marks || p.marks || 0),
            gpa: typeof p.gpa === 'number' ? p.gpa.toFixed(2) : (p.gpa || '0.00'),
            grade: finalGrade,
            merit_pos: p.merit || (idx + 1),
            promotion_status: isPass ? CLASS_NEXT_MAP[cls] : 'প্রমোশন স্থগিত (অকৃতকার্য)',
            is_live: true
          });
        });
      }
    });

    if (allAnnual.length > 0) return allAnnual;
  } catch (err) {
    console.error('getLiveAnnualClassResults error:', err);
  }
  return null;
}

export function getStoredAnnualResults() {
  try {
    const liveResults = getLiveAnnualClassResults();
    const customItems = extractCustomResultItems('magra_db_annual_results', ['an-dummy-', 'an-live-']);
    return mergeLiveAndCustomResults(liveResults, customItems);
  } catch {}
  return [];
}

export function saveStoredAnnualResults(data) {
  try {
    localStorage.setItem('magra_db_annual_results', JSON.stringify(data));
  } catch {}
}

// -------------------------------------------------------------------------
// 5. Admission Results
// -------------------------------------------------------------------------
export function getStoredAdmissionResults() {
  return extractCustomResultItems('magra_db_admission_results', ['adm-dummy-']);
}

export function saveStoredAdmissionResults(data) {
  try {
    localStorage.setItem('magra_db_admission_results', JSON.stringify(data));
  } catch {}
}

// -------------------------------------------------------------------------
// 6. Govt Scholarship Exam Results (সরকারি বৃত্তি পরীক্ষার ফলাফল)
// -------------------------------------------------------------------------
export function getStoredGovtScholarshipResults() {
  return extractCustomResultItems('magra_db_govt_scholarship_results', ['gs-dummy-']);
}

export function saveStoredGovtScholarshipResults(data) {
  try {
    localStorage.setItem('magra_db_govt_scholarship_results', JSON.stringify(data));
  } catch {}
}

// -------------------------------------------------------------------------
// 7. SSC Exam Results (with Department-wise Breakdowns)
// -------------------------------------------------------------------------
export const PUBLIC_EXAM_DEPARTMENTS = [
  { key: 'science', name: 'বিজ্ঞান বিভাগ', icon: '🔬', themeColor: '#059669' },
  { key: 'humanities', name: 'মানবিক বিভাগ', icon: '📚', themeColor: '#0284c7' },
  { key: 'business', name: 'ব্যবসায় শিক্ষা শাখা', icon: '💼', themeColor: '#d97706' }
];

export function createEmptyDeptStats() {
  return {
    candidates: '',
    gpa5: '',
    gpa4: '',
    gpa3_5: '',
    gpa3: '',
    gpa2: '',
    gpa1: '',
    failed: ''
  };
}

export function normalizePublicExamRecord(r) {
  if (!r) return null;
  const depts = r.departments || {};
  const defaultDept = () => ({
    candidates: 0,
    gpa5: 0,
    gpa4: 0,
    gpa3_5: 0,
    gpa3: 0,
    gpa2: 0,
    gpa1: 0,
    failed: 0
  });

  let science = depts.science ? { ...defaultDept(), ...depts.science } : null;
  let humanities = depts.humanities ? { ...defaultDept(), ...depts.humanities } : null;
  let business = depts.business ? { ...defaultDept(), ...depts.business } : null;

  // If old record with no departments, synthesize realistic division based on candidates
  if (!science && !humanities && !business) {
    const totalCand = Number(r.candidates) || 0;
    const totalGpa5 = Number(r.gpa5) || 0;
    const totalPassed = Number(r.passed) || (totalCand - (Number(r.failed) || 0));
    const totalFailed = Math.max(0, totalCand - totalPassed);

    const sciCand = Math.round(totalCand * 0.4);
    const humCand = Math.round(totalCand * 0.35);
    const busCand = Math.max(0, totalCand - sciCand - humCand);

    const sciGpa5 = Math.round(totalGpa5 * 0.7);
    const humGpa5 = Math.round(totalGpa5 * 0.18);
    const busGpa5 = Math.max(0, totalGpa5 - sciGpa5 - humGpa5);

    science = {
      candidates: sciCand,
      gpa5: sciGpa5,
      gpa4: Math.max(0, Math.round(sciCand * 0.35)),
      gpa3_5: Math.max(0, Math.round(sciCand * 0.12)),
      gpa3: Math.max(0, Math.round(sciCand * 0.05)),
      gpa2: 0,
      gpa1: 0,
      failed: 0
    };

    humanities = {
      candidates: humCand,
      gpa5: humGpa5,
      gpa4: Math.max(0, Math.round(humCand * 0.3)),
      gpa3_5: Math.max(0, Math.round(humCand * 0.25)),
      gpa3: Math.max(0, Math.round(humCand * 0.15)),
      gpa2: Math.max(0, Math.round(humCand * 0.08)),
      gpa1: Math.max(0, Math.round(humCand * 0.02)),
      failed: Math.round(totalFailed * 0.6)
    };

    business = {
      candidates: busCand,
      gpa5: busGpa5,
      gpa4: Math.max(0, Math.round(busCand * 0.35)),
      gpa3_5: Math.max(0, Math.round(busCand * 0.25)),
      gpa3: Math.max(0, Math.round(busCand * 0.12)),
      gpa2: Math.max(0, Math.round(busCand * 0.05)),
      gpa1: 0,
      failed: Math.max(0, totalFailed - humanities.failed)
    };
  }

  return {
    ...r,
    departments: {
      science: science || defaultDept(),
      humanities: humanities || defaultDept(),
      business: business || defaultDept()
    }
  };
}

export function calculateDeptStats(dept) {
  const candidates = Number(dept?.candidates) || 0;
  const gpa5 = Number(dept?.gpa5) || 0;
  const gpa4 = Number(dept?.gpa4) || 0;
  const gpa3_5 = Number(dept?.gpa3_5) || 0;
  const gpa3 = Number(dept?.gpa3) || 0;
  const gpa2 = Number(dept?.gpa2) || 0;
  const gpa1 = Number(dept?.gpa1) || 0;
  const failed = Number(dept?.failed) || 0;
  const passed = gpa5 + gpa4 + gpa3_5 + gpa3 + gpa2 + gpa1;
  const passRateNum = candidates > 0 ? (passed / candidates) * 100 : 0;
  const pass_rate = passRateNum.toFixed(2) + '%';
  return { candidates, gpa5, gpa4, gpa3_5, gpa3, gpa2, gpa1, failed, passed, passRateNum, pass_rate };
}

export function calculateRecordTotals(record) {
  const norm = normalizePublicExamRecord(record);
  const sci = calculateDeptStats(norm.departments.science);
  const hum = calculateDeptStats(norm.departments.humanities);
  const bus = calculateDeptStats(norm.departments.business);

  const candidates = sci.candidates + hum.candidates + bus.candidates;
  const gpa5 = sci.gpa5 + hum.gpa5 + bus.gpa5;
  const gpa4 = sci.gpa4 + hum.gpa4 + bus.gpa4;
  const gpa3_5 = sci.gpa3_5 + hum.gpa3_5 + bus.gpa3_5;
  const gpa3 = sci.gpa3 + hum.gpa3 + bus.gpa3;
  const gpa2 = sci.gpa2 + hum.gpa2 + bus.gpa2;
  const gpa1 = sci.gpa1 + hum.gpa1 + bus.gpa1;
  const failed = sci.failed + hum.failed + bus.failed;
  const passed = sci.passed + hum.passed + bus.passed;
  const passRateNum = candidates > 0 ? (passed / candidates) * 100 : 0;
  const pass_rate = passRateNum.toFixed(2) + '%';

  return {
    science: sci,
    humanities: hum,
    business: bus,
    total: {
      candidates,
      gpa5,
      gpa4,
      gpa3_5,
      gpa3,
      gpa2,
      gpa1,
      failed,
      passed,
      passRateNum,
      pass_rate
    }
  };
}

export function getStoredPublicExamResults() {
  try {
    const raw = localStorage.getItem('magra_db_public_exam_results');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length) {
        const hasDeptData = parsed.some(p => p && p.departments && (p.departments.science || p.departments.humanities));
        if (!hasDeptData) {
          try {
            localStorage.setItem('magra_db_public_exam_results', JSON.stringify(DEFAULT_PUBLIC_EXAM_RESULTS));
          } catch {}
          return DEFAULT_PUBLIC_EXAM_RESULTS.map(normalizePublicExamRecord);
        }
        return parsed.map(normalizePublicExamRecord);
      }
    }
  } catch {}
  return DEFAULT_PUBLIC_EXAM_RESULTS.map(normalizePublicExamRecord);
}

export function saveStoredPublicExamResults(data) {
  try {
    localStorage.setItem('magra_db_public_exam_results', JSON.stringify(data));
  } catch {}
}
