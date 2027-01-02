import React, { useState, useEffect, useMemo } from 'react';
import { requestApi as api } from './apiClient';
import { toBnDigits } from './boardExamEngine';
import { MOCK_SCHOOL } from './mockData';

const PROMO_GROUPS = ['বিজ্ঞান', 'মানবিক', 'ব্যবসায় শিক্ষা'];

const normalizePromoGroup = (raw, studentId = '') => {
  const text = `${String(raw || '').replace(/\u09AF\u09BC/g, '\u09DF')} ${String(studentId || '')}`.toLowerCase();
  if (text.includes('মানবিক') || text.includes('hum') || text.includes('arts')) return 'মানবিক';
  if (text.includes('ব্যবসায়') || text.includes('ব্যবসা') || text.includes('বাণিজ্য') || text.includes('business') || text.includes('com') || /(^|[^a-z0-9])(bs|bstu)([^a-z0-9]|$)/.test(text)) return 'ব্যবসায় শিক্ষা';
  if (text.includes('বিজ্ঞান') || text.includes('sci')) return 'বিজ্ঞান';
  return (raw && String(raw).trim()) || 'সাধারণ';
};

export function PromotionPanel({
  selectedYear: initialYear,
  academicYears = [],
  exams = [],
  selectedExam: initialExam,
  className: initialClass,
  showNotification
}) {
  // Navigation Modes
  // 'annual_promotion' (Classes 6-9) | 'ssc_form_fillup' (Class 10) | 'history'
  const [activeMode, setActiveMode] = useState('annual_promotion');

  // Filters & Context
  const [selectedYear, setSelectedYear] = useState(initialYear || '2026');
  const [selectedExamId, setSelectedExamId] = useState(initialExam || '');
  const [currentClass, setCurrentClass] = useState(initialClass && initialClass !== '10' ? initialClass : '6');
  const [targetYear, setTargetYear] = useState(String(Number(initialYear || '2026') + 1));
  const [departmentFilter, setDepartmentFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [tierFilter, setTierFilter] = useState('all'); // 'all' | 'merit' | '1' | '2' | '3' | '4' | '5' | '6+' | 'all_absent' | 'repeat'

  // Loaded Data
  const [allStudents, setAllStudents] = useState([]);
  const [classSubjects, setClassSubjects] = useState([]);
  const [roster, setRoster] = useState([]); // Array of promotion candidate items
  const [sscRoster, setSscRoster] = useState([]); // Array of class 10 SSC candidate items
  const [historyList, setHistoryList] = useState([]);
  const [existingTargetCount, setExistingTargetCount] = useState(0);
  const [targetPreviewList, setTargetPreviewList] = useState([]);
  const [showTargetPreview, setShowTargetPreview] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [lastExecVerification, setLastExecVerification] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isExecuting, setIsExecuting] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  // Fallback master data if props arrived empty (e.g. direct deep link)
  const [fallbackYears, setFallbackYears] = useState([]);
  const [fallbackExams, setFallbackExams] = useState([]);

  useEffect(() => {
    const refreshYears = () => {
      api('/academic-years').then(res => { if (Array.isArray(res)) setFallbackYears(res); }).catch(() => {});
    };
    if (!academicYears || !academicYears.length) {
      refreshYears();
    }
    if (!exams || !exams.length) {
      api('/exams').then(res => { if (Array.isArray(res)) setFallbackExams(res); }).catch(() => {});
    }
    window.addEventListener('magra_academic_years_updated', refreshYears);
    return () => window.removeEventListener('magra_academic_years_updated', refreshYears);
  }, [academicYears, exams]);

  const effectiveAcademicYears = (academicYears && academicYears.length) ? academicYears : fallbackYears;
  const effectiveExams = (exams && exams.length) ? exams : fallbackExams;

  // Computed next target class
  const targetClass = useMemo(() => {
    const nextMap = { '6': '7', '7': '8', '8': '9', '9': '10', '10': '10' };
    return nextMap[currentClass] || '7';
  }, [currentClass]);

  // Update target year when selectedYear changes
  useEffect(() => {
    const yNum = parseInt(selectedYear, 10);
    if (!isNaN(yNum)) {
      setTargetYear(String(yNum + 1));
    }
  }, [selectedYear]);

  // Auto-switch mode / reset group filter based on class selection
  useEffect(() => {
    if (currentClass === '10') {
      setActiveMode('ssc_form_fillup');
    }
    if (currentClass !== '9') {
      setDepartmentFilter('all');
    }
  }, [currentClass]);

  // Filter exams for selected year
  const examsForYear = useMemo(() => {
    return (effectiveExams || []).filter(e => String(e.academic_year) === String(selectedYear));
  }, [effectiveExams, selectedYear]);

  // Auto-pick exam: default to Annual for 6-9 and Test for 10
  useEffect(() => {
    if (!examsForYear.length) return;

    if (activeMode === 'annual_promotion') {
      const annualExam =
        examsForYear.find(e => e.id === 'ex-annual-2026') ||
        examsForYear.find(e => e.name_bn && e.name_bn.includes('বার্ষিক') && !e.name_bn.includes('অর্ধ')) ||
        examsForYear.find(e => e.exam_type === 'বার্ষিক পরীক্ষা' || e.exam_type === 'চূড়ান্ত পরীক্ষা');
      if (annualExam) {
        setSelectedExamId(annualExam.id);
        return;
      }
    } else if (activeMode === 'ssc_form_fillup') {
      const testExam =
        examsForYear.find(e => e.id === 'ex-test-2026') ||
        examsForYear.find(e => e.name_bn && !e.name_bn.includes('প্রাক') && (e.name_bn.includes('নির্বাচনি') || e.name_bn.includes('নির্বাচনী') || e.name_bn.includes('টেস্ট'))) ||
        examsForYear.find(e => e.exam_type === 'নির্বাচনি পরীক্ষা' || e.exam_type === 'নির্বাচনী পরীক্ষা');
      if (testExam) {
        setSelectedExamId(testExam.id);
        return;
      }
    }

    if (!selectedExamId || !examsForYear.some(e => e.id === selectedExamId)) {
      setSelectedExamId(examsForYear[0].id);
    }
  }, [examsForYear, activeMode]);

  // Detect completely absent student across all subjects
  const detectAllAbsent = (res) => {
    if (!res) return false;
    if (res.is_all_absent === true) return true;
    const subs = Array.isArray(res.subjects) ? res.subjects : [];
    if (subs.length > 0 && Number(res.total_marks || 0) === 0 && subs.every(s => s.absent === true)) return true;
    return false;
  };

  // ==================== LOAD DATA ====================
  const loadPromotionData = async () => {
    setIsLoading(true);
    try {
      const clsToFetch = currentClass;
      const nextClsMap = { '6': '7', '7': '8', '8': '9', '9': '10', '10': '10' };
      const nextCls = nextClsMap[clsToFetch] || '7';

      // 1. Fetch Students for selectedYear (from year archive/session) & guard against already-promoted incoming targetYear students
      const stdListRaw = await api(`/students?class_name=${clsToFetch}&academic_year=${encodeURIComponent(selectedYear)}`);
      const isAlreadyPromotedIntoCurrentClassForTargetYear = (s) => {
        if (!targetYear || String(targetYear) === String(selectedYear)) return false;
        if (String(s.academic_year || '') !== String(targetYear)) return false;
        const hist = Array.isArray(s.extended_profile?.promotion_history) ? s.extended_profile.promotion_history : [];
        return hist.some(h => h.action === 'promote' && String(h.to_year) === String(targetYear) && String(h.to_class) === String(clsToFetch));
      };
      const stdList = (Array.isArray(stdListRaw) ? stdListRaw : []).filter(s => !isAlreadyPromotedIntoCurrentClassForTargetYear(s));
      setAllStudents(stdList);

      try {
        const targetStdRaw = await api(`/students?class_name=${nextCls}&academic_year=${encodeURIComponent(targetYear)}`);
        const targetArr = Array.isArray(targetStdRaw) ? targetStdRaw : [];
        setTargetPreviewList(targetArr);
        const alreadyInTarget = targetArr.filter(s =>
          String(s.academic_year || '') === String(targetYear) &&
          Array.isArray(s.extended_profile?.promotion_history) &&
          s.extended_profile.promotion_history.some(h => h.action === 'promote' && String(h.to_year) === String(targetYear) && String(h.from_class) === String(clsToFetch))
        ).length;
        setExistingTargetCount(alreadyInTarget || targetArr.length);
      } catch (_) {
        setTargetPreviewList([]);
        setExistingTargetCount(0);
      }

      // 2. Fetch Subjects
      const subList = await api(`/subjects?class_name=${clsToFetch}`);
      setClassSubjects(Array.isArray(subList) ? subList : []);

      // 3. Fetch Exam Summary / Results (force refresh to ensure all-absent & fail counts are up to date)
      let results = [];
      if (selectedExamId) {
        try {
          const res = await api(`/results/summary?exam_id=${selectedExamId}&class_name=${clsToFetch}&force=1`);
          if (Array.isArray(res) && res.length) {
            results = res;
          } else {
            const p = await api('/results/process', {
              method: 'POST',
              body: JSON.stringify({ exam_id: selectedExamId, class_name: clsToFetch })
            });
            if (Array.isArray(p.summary)) results = p.summary;
          }
        } catch (err) {
          console.warn('Could not load summary:', err);
        }
      }

      // Map students to Results
      const resultMap = new Map();
      results.forEach(r => {
        if (r.student_id) resultMap.set(String(r.student_id), r);
        if (r.id) resultMap.set(String(r.id), r);
      });

      if (activeMode === 'annual_promotion') {
        // Build Annual Promotion Roster (preserving any previously saved targetYear promotion state)
        const candidateList = (stdList || []).map(student => {
          const res = resultMap.get(String(student.student_id)) || resultMap.get(String(student.id)) || {};
          const isPass = res.is_pass === true;
          const isAllAbsent = !isPass && detectAllAbsent(res);
          const merit = res.merit || 999;
          const gpa = res.gpa || '0.00';
          const grade = res.final_grade || 'F';
          const totalMarks = res.total_marks || 0;
          const failedSubjects = Array.isArray(res.failed_subjects) ? res.failed_subjects : [];
          const failedCount = isPass
            ? 0
            : (failedSubjects.length > 0
              ? failedSubjects.length
              : (typeof res.failed_count === 'number' && res.failed_count > 0 ? res.failed_count : 1));

          const promoHist = Array.isArray(student.extended_profile?.promotion_history)
            ? student.extended_profile.promotion_history
            : [];
          const savedTargetHist = [...promoHist].reverse().find(h =>
            String(h.from_year) === String(selectedYear) &&
            String(h.to_year) === String(targetYear) &&
            String(h.from_class) === String(clsToFetch)
          );
          const alreadyPromotedToTarget = !!(savedTargetHist && savedTargetHist.action === 'promote');

          let promotionAction = isPass ? 'promote' : 'repeat';
          let promotionMethod = isPass ? 'merit' : 'repeat';
          let headTeacherApproved = isPass;
          let approvalNote = isPass ? 'মেধানুযায়ী উত্তীর্ণ' : (isAllAbsent ? 'সকল বিষয়ে অনুপস্থিত' : '');

          if (alreadyPromotedToTarget && savedTargetHist.method === 'special_approval' && !isPass) {
            promotionAction = 'promote';
            promotionMethod = 'special_approval';
            headTeacherApproved = true;
            approvalNote = savedTargetHist.approval_note || `প্রধান শিক্ষকের বিশেষ বিবেচনায় উত্তীর্ণ (${toBnDigits(failedCount)} বিষয়ে ছাড়)`;
          }

          const canonicalDept = clsToFetch === '9'
            ? normalizePromoGroup(student.department || student.group_name || student.group || student.section, student.student_id)
            : (student.department || student.group_name || 'সাধারণ');

          // Default state: passed get Merit Promoted; failed & all-absent get Repeat (unless previously special-approved & saved)
          return {
            id: student.id,
            student_id: student.student_id,
            name_bn: student.name_bn,
            current_roll: student.roll_no || 0,
            department: canonicalDept,
            target_department: clsToFetch === '8' ? normalizePromoGroup(student.department || 'বিজ্ঞান', student.student_id) : canonicalDept, // for class 8 -> 9
            merit_position: merit,
            gpa,
            final_grade: grade,
            total_marks: totalMarks,
            is_pass: isPass,
            is_all_absent: isAllAbsent,
            failed_count: failedCount,
            failed_subjects: failedSubjects,
            promotion_action: promotionAction,
            promotion_method: promotionMethod,
            head_teacher_approved: headTeacherApproved,
            approval_note: approvalNote,
            already_saved_to_target: alreadyPromotedToTarget,
            saved_target_roll: savedTargetHist?.to_roll || null,
            new_roll: ''
          };
        });

        // Compute initial roll numbers (per-group 1..N for Class 9, whole-class 1..N for 6-8)
        const assignedRoster = assignRollNumbers(candidateList, clsToFetch);
        setRoster(assignedRoster);
        setHasUnsavedChanges(false);
      } else if (activeMode === 'ssc_form_fillup') {
        // Build SSC Form Fill-up Candidate List for Class 10
        const sscList = (stdList || []).map(student => {
          const res = resultMap.get(String(student.student_id)) || resultMap.get(String(student.id)) || {};
          const isPass = res.is_pass === true;
          const gpa = res.gpa || '0.00';
          const grade = res.final_grade || 'F';
          const totalMarks = res.total_marks || 0;
          const failedCount = res.failed_count || (isPass ? 0 : 1);
          const failedSubjects = Array.isArray(res.failed_subjects) ? res.failed_subjects : [];

          // Existing saved state or default
          const existingStatus = student.ssc_candidate_status;
          const existingType = student.ssc_approval_type;
          const existingNote = student.ssc_approval_note;

          let status = 'detained';
          let approvalType = 'none';
          let note = '';
          let isApproved = false;

          if (existingStatus) {
            status = existingStatus;
            approvalType = existingType || (status === 'approved' ? 'regular' : 'head_teacher_special');
            note = existingNote || '';
            isApproved = status === 'approved' || status === 'special_approved';
          } else if (isPass) {
            status = 'approved';
            approvalType = 'regular';
            note = 'নিয়মিত উত্তীর্ণ (সকল বিষয়ে পাস)';
            isApproved = true;
          } else {
            status = 'detained';
            approvalType = 'none';
            note = failedSubjects.length ? `অকৃতকার্য বিষয়: ${failedSubjects.join(', ')}` : 'টেস্ট পরীক্ষায় অকৃতকার্য';
            isApproved = false;
          }

          return {
            id: student.id,
            student_id: student.student_id,
            roll_no: student.roll_no || 0,
            name_bn: student.name_bn,
            department: student.department || student.group_name || 'বিজ্ঞান',
            gpa,
            final_grade: grade,
            total_marks: totalMarks,
            is_pass: isPass,
            failed_count: failedCount,
            failed_subjects: failedSubjects,
            guardian_phone: student.father_mobile || student.guardian_phone || student.mother_mobile || '—',
            ssc_status: status,
            approval_type: approvalType,
            head_teacher_approved: isApproved,
            approval_note: note
          };
        });

        // Sort by department priority and roll
        sscList.sort((a, b) => (Number(a.roll_no) || 0) - (Number(b.roll_no) || 0));
        setSscRoster(sscList);
      }

      // 4. Fetch Promotion History
      const hist = await api('/promotion/history');
      if (Array.isArray(hist)) setHistoryList(hist);

    } catch (err) {
      console.error('Failed to load promotion data:', err);
      showNotification && showNotification('ডেটা লোড করতে ব্যর্থ: ' + err.message, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!targetYear || String(targetYear).trim().length < 4) return;
    loadPromotionData();
  }, [selectedYear, targetYear, selectedExamId, currentClass, activeMode]);

  // ==================== ROLL NUMBER ASSIGNMENT LOGIC ====================
  // Strictly ordered roll assignment:
  // 1. Merit promoted passed students: ranked by Merit Position (1..M)
  // 2. Head Teacher Special Approval promoted students, grouped by fail count (1 -> 2 -> 3 -> 4 -> 5 -> 6+),
  //    each group sorted strictly by Total Marks Descending (মোট নাম্বারের ভিত্তিতে) -> current_roll asc
  // 3. Repeated students: retain current roll
  const assignRollsForSubset = (list) => {
    const meritPromoted = list.filter(s => s.promotion_action === 'promote' && s.promotion_method === 'merit').map(s => ({ ...s }));
    const specialPromoted = list.filter(s => s.promotion_action === 'promote' && s.promotion_method === 'special_approval').map(s => ({ ...s }));
    const repeatStudents = list.filter(s => s.promotion_action === 'repeat').map(s => ({ ...s }));

    // Tier 0: Merit Promoted by merit position asc -> total marks desc -> current roll asc
    meritPromoted.sort((a, b) => {
      const mDiff = (a.merit_position || 999) - (b.merit_position || 999);
      if (mDiff !== 0) return mDiff;
      const tDiff = (Number(b.total_marks) || 0) - (Number(a.total_marks) || 0);
      if (tDiff !== 0) return tDiff;
      return (Number(a.current_roll) || 0) - (Number(b.current_roll) || 0);
    });

    // Tiers 1..5 (+ 6+): Special Promoted grouped by fail count asc (1 -> 2 -> 3 -> 4 -> 5), then Total Marks Desc
    specialPromoted.sort((a, b) => {
      const absDiff = (a.is_all_absent ? 1 : 0) - (b.is_all_absent ? 1 : 0);
      if (absDiff !== 0) return absDiff;
      const fA = Number(a.failed_count) || 1;
      const fB = Number(b.failed_count) || 1;
      if (fA !== fB) return fA - fB;
      const tDiff = (Number(b.total_marks) || 0) - (Number(a.total_marks) || 0);
      if (tDiff !== 0) return tDiff;
      return (Number(a.current_roll) || 0) - (Number(b.current_roll) || 0);
    });

    repeatStudents.sort((a, b) => {
      const absDiff = (a.is_all_absent ? 1 : 0) - (b.is_all_absent ? 1 : 0);
      if (absDiff !== 0) return absDiff;
      const fA = Number(a.failed_count) || 1;
      const fB = Number(b.failed_count) || 1;
      if (fA !== fB) return fA - fB;
      const tDiff = (Number(b.total_marks) || 0) - (Number(a.total_marks) || 0);
      if (tDiff !== 0) return tDiff;
      return (Number(a.current_roll) || 0) - (Number(b.current_roll) || 0);
    });

    let currentRoll = 1;
    meritPromoted.forEach((s, idx) => {
      s.tier_serial = idx + 1;
      s.new_roll = currentRoll++;
    });

    const specialTierCounts = {};
    specialPromoted.forEach(s => {
      const fcKey = s.is_all_absent ? 'absent' : String(Number(s.failed_count) || 1);
      specialTierCounts[fcKey] = (specialTierCounts[fcKey] || 0) + 1;
      s.tier_serial = specialTierCounts[fcKey];
      s.new_roll = currentRoll++;
    });

    repeatStudents.forEach(s => {
      s.tier_serial = null;
      s.new_roll = s.current_roll;
    });

    return [...meritPromoted, ...specialPromoted, ...repeatStudents];
  };

  // Class 9 -> 10 assigns independent rolls (1..N) inside each group (বিজ্ঞান, মানবিক, ব্যবসায় শিক্ষা)
  const assignRollNumbers = (list, clsOverride = currentClass) => {
    if (String(clsOverride) === '9') {
      const grouped = new Map();
      PROMO_GROUPS.forEach(g => grouped.set(g, []));
      list.forEach(s => {
        const gKey = normalizePromoGroup(s.department, s.student_id);
        if (!grouped.has(gKey)) grouped.set(gKey, []);
        grouped.get(gKey).push(s);
      });
      const result = [];
      grouped.forEach(groupItems => {
        if (groupItems.length > 0) {
          result.push(...assignRollsForSubset(groupItems));
        }
      });
      return result;
    }
    return assignRollsForSubset(list);
  };

  // ==================== HANDLERS: ANNUAL PROMOTION ====================
  const isGroupScoped = currentClass === '9' && departmentFilter !== 'all';
  const matchesSelectedGroup = (s) => !isGroupScoped || normalizePromoGroup(s.department, s.student_id) === departmentFilter;

  // Toggle Head Teacher Special Approval for an individual student
  const handleToggleSpecialApproval = (id, checked) => {
    setRoster(prev => {
      const updated = prev.map(s => {
        if (s.id === id) {
          if (checked) {
            return {
              ...s,
              head_teacher_approved: true,
              promotion_action: 'promote',
              promotion_method: s.is_pass ? 'merit' : 'special_approval',
              approval_note: s.is_pass ? 'মেধানুযায়ী উত্তীর্ণ' : (s.approval_note || 'প্রধান শিক্ষকের বিশেষ বিবেচনায় উত্তীর্ণ (অনুমোদিত)')
            };
          } else {
            return {
              ...s,
              head_teacher_approved: false,
              promotion_action: 'repeat',
              promotion_method: 'repeat',
              approval_note: 'একই শ্রেণিতে পুনরাবৃত্তি'
            };
          }
        }
        return s;
      });
      return assignRollNumbers(updated, currentClass);
    });
    setHasUnsavedChanges(true);
  };

  // Change promotion action directly (dropdown)
  const handleChangePromotionAction = (id, action) => {
    setRoster(prev => {
      const updated = prev.map(s => {
        if (s.id === id) {
          if (action === 'promote') {
            return {
              ...s,
              promotion_action: 'promote',
              head_teacher_approved: true,
              promotion_method: s.is_pass ? 'merit' : 'special_approval',
              approval_note: s.is_pass ? 'মেধানুযায়ী উত্তীর্ণ' : 'প্রধান শিক্ষকের বিশেষ বিবেচনা ও অনুমতি'
            };
          } else {
            return {
              ...s,
              promotion_action: 'repeat',
              head_teacher_approved: false,
              promotion_method: 'repeat',
              approval_note: 'একই শ্রেণিতে পুনরাবৃত্তি'
            };
          }
        }
        return s;
      });
      return assignRollNumbers(updated, currentClass);
    });
    setHasUnsavedChanges(true);
  };

  // Update Custom Note
  const handleUpdateNote = (id, note) => {
    setRoster(prev => prev.map(s => s.id === id ? { ...s, approval_note: note } : s));
    setHasUnsavedChanges(true);
  };

  // Update Editable New Roll
  const handleUpdateNewRoll = (id, val) => {
    setRoster(prev => prev.map(s => s.id === id ? { ...s, new_roll: val } : s));
    setHasUnsavedChanges(true);
  };

  // Update target department for class 8 -> 9
  const handleUpdateTargetDept = (id, dept) => {
    setRoster(prev => prev.map(s => s.id === id ? { ...s, target_department: dept } : s));
    setHasUnsavedChanges(true);
  };

  // Sequential Head Teacher Special Approval by failed subject count (1, 2, 3, 4, 5)
  const handleToggleApproveByFailCount = (failCountTier) => {
    const eligible = roster.filter(s => matchesSelectedGroup(s) && !s.is_pass && !s.is_all_absent && Number(s.failed_count) === failCountTier);
    const scopeLabel = isGroupScoped ? ` (${departmentFilter} বিভাগ)` : '';
    if (!eligible.length) {
      showNotification && showNotification(`${toBnDigits(failCountTier)} বিষয়ে অকৃতকার্য কোনো শিক্ষার্থী${scopeLabel} পাওয়া যায়নি।`, 'info');
      return;
    }
    const allAlreadyApproved = eligible.every(s => s.promotion_action === 'promote' && s.head_teacher_approved);
    const nextAction = allAlreadyApproved ? 'repeat' : 'promote';

    setRoster(prev => {
      const updated = prev.map(s => {
        if (matchesSelectedGroup(s) && !s.is_pass && !s.is_all_absent && Number(s.failed_count) === failCountTier) {
          if (nextAction === 'promote') {
            return {
              ...s,
              head_teacher_approved: true,
              promotion_action: 'promote',
              promotion_method: 'special_approval',
              approval_note: `প্রধান শিক্ষকের অনুমতিক্রমে ${toBnDigits(failCountTier)} বিষয়ে অকৃতকার্য (মোট নাম্বার ভিত্তিতে যুক্ত)`
            };
          }
          return {
            ...s,
            head_teacher_approved: false,
            promotion_action: 'repeat',
            promotion_method: 'repeat',
            approval_note: ''
          };
        }
        return s;
      });
      return assignRollNumbers(updated, currentClass);
    });
    setHasUnsavedChanges(true);

    if (nextAction === 'promote') {
      showNotification && showNotification(
        `${toBnDigits(failCountTier)} বিষয়ে অকৃতকার্য ${toBnDigits(eligible.length)} জন${scopeLabel} প্রমোশন তালিকায় নির্বাচিত হয়েছে — ${toBnDigits(targetYear)} শিক্ষাবর্ষে স্থায়ীভাবে সেভ করতে '🚀 প্রমোশন চূড়ান্ত কার্যকর করুন' বাটনে ক্লিক করুন!`,
        'success'
      );
    } else {
      showNotification && showNotification(
        `${toBnDigits(failCountTier)} বিষয়ে অকৃতকার্য ${toBnDigits(eligible.length)} জন${scopeLabel} শিক্ষার্থীর প্রমোশন নির্বাচন প্রত্যাহার করা হয়েছে।`,
        'info'
      );
    }
  };

  // Bulk Special Approval for students failing 1 or 2 subjects (excluding all-absent)
  const handleBulkApproveBorderline = () => {
    const scopeLabel = isGroupScoped ? ` (${departmentFilter} বিভাগ)` : '';
    const eligibleCount = roster.filter(s => matchesSelectedGroup(s) && !s.is_pass && !s.is_all_absent && s.failed_count > 0 && s.failed_count <= 2).length;
    if (!eligibleCount) {
      showNotification && showNotification(`১ বা ২ বিষয়ে অনুত্তীর্ণ কোনো শিক্ষার্থী${scopeLabel} পাওয়া যায়নি।`, 'info');
      return;
    }

    setRoster(prev => {
      const updated = prev.map(s => {
        if (matchesSelectedGroup(s) && !s.is_pass && !s.is_all_absent && s.failed_count > 0 && s.failed_count <= 2) {
          return {
            ...s,
            head_teacher_approved: true,
            promotion_action: 'promote',
            promotion_method: 'special_approval',
            approval_note: `প্রধান শিক্ষকের বিশেষ বিবেচনায় উত্তীর্ণ (${toBnDigits(s.failed_count)} বিষয়ে ছাড়)`
          };
        }
        return s;
      });
      return assignRollNumbers(updated, currentClass);
    });
    setHasUnsavedChanges(true);

    showNotification && showNotification(`১ বা ২ বিষয়ে অনুত্তীর্ণ ${toBnDigits(eligibleCount)} জন${scopeLabel} নির্বাচিত হয়েছে — চূড়ান্ত সেভ করতে '🚀 প্রমোশন চূড়ান্ত কার্যকর করুন' বাটনে ক্লিক করুন!`, 'success');
  };

  // Auto Reset to Pure Merit Roll
  const handleResetToMerit = () => {
    setRoster(prev => {
      const reset = prev.map(s => {
        if (!matchesSelectedGroup(s)) return s;
        return {
          ...s,
          head_teacher_approved: s.is_pass,
          promotion_action: s.is_pass ? 'promote' : 'repeat',
          promotion_method: s.is_pass ? 'merit' : 'repeat',
          approval_note: s.is_pass ? 'মেধানুযায়ী উত্তীর্ণ' : ''
        };
      });
      return assignRollNumbers(reset, currentClass);
    });
    setHasUnsavedChanges(true);
    showNotification && showNotification('মেধাতালিকা অনুযায়ী রোল নম্বর ও প্রমোশন তালিকা পুনরায় বিন্যস্ত করা হয়েছে।', 'info');
  };

  // One-click Demo Marks Generator if exam marks are empty
  const handleGenerateDemoMarks = async () => {
    if (!selectedExamId) {
      showNotification && showNotification('অনুগ্রহ করে আগে পরীক্ষা নির্বাচন করুন', 'error');
      return;
    }

    try {
      setIsLoading(true);
      const subs = classSubjects.length ? classSubjects : await api(`/subjects?class_name=${currentClass}`);
      const stds = allStudents.length ? allStudents : await api(`/students?class_name=${currentClass}&academic_year=${encodeURIComponent(selectedYear)}`);

      if (!subs.length || !stds.length) {
        showNotification && showNotification('শিক্ষার্থী বা বিষয়ের তালিকা পাওয়া যায়নি', 'error');
        return;
      }

      // Generate marks for each student and subject
      const records = [];
      stds.forEach((st, idx) => {
        subs.forEach(sb => {
          const wMax = sb.written_max || 0;
          const mMax = sb.mcq_max || 0;
          const pMax = sb.practical_max || 0;

          // Intentionally introduce realistic variation:
          // Top students get high marks, few lower roll students fail 1 subject
          let perfFactor = Math.max(0.35, Math.min(0.98, 1 - (idx * 0.015) + (Math.sin(idx + Number(sb.code || 1)) * 0.1)));
          
          // Introduce failure in 1 subject for students around idx 25-35 to test special consideration
          if (idx >= 24 && idx <= 28 && sb.code === '109') {
            perfFactor = 0.25; // fails math
          }

          const w = wMax > 0 ? Math.round(wMax * perfFactor) : 0;
          const m = mMax > 0 ? Math.round(mMax * perfFactor) : 0;
          const p = pMax > 0 ? Math.round(pMax * perfFactor) : 0;

          records.push({
            student_id: st.id,
            subject_id: sb.id,
            subject_code: sb.code,
            written: w,
            mcq: m,
            practical: p,
            absent: false
          });
        });
      });

      await api('/marks/bulk', {
        method: 'POST',
        body: JSON.stringify({ exam_id: selectedExamId, records })
      });

      // Run process
      await api('/results/process', {
        method: 'POST',
        body: JSON.stringify({ exam_id: selectedExamId, class_name: currentClass })
      });

      showNotification && showNotification('পরীক্ষামূলক ডেমো ফলাফল তৈরি ও প্রসেস সফল হয়েছে! মেধা ও বিশেষ বিবেচনা তালিকা লোড করা হলো।', 'success');
      loadPromotionData();
    } catch (e) {
      showNotification && showNotification('ডেমো নম্বর তৈরি ব্যর্থ: ' + e.message, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  // Scope roster to selected group when in Class 9 group-wise mode
  const activeScopeRoster = useMemo(() => {
    if (currentClass === '9' && departmentFilter !== 'all') {
      return roster.filter(s => normalizePromoGroup(s.department, s.student_id) === departmentFilter);
    }
    return roster;
  }, [roster, currentClass, departmentFilter]);

  const classGroupStats = useMemo(() => {
    const groups = PROMO_GROUPS.map(g => {
      const list = roster.filter(s => normalizePromoGroup(s.department, s.student_id) === g);
      return {
        name: g,
        total: list.length,
        promoted: list.filter(s => s.promotion_action === 'promote').length,
        saved: list.filter(s => s.already_saved_to_target).length
      };
    });
    return groups;
  }, [roster]);

  // ==================== EXECUTE ANNUAL PROMOTION ====================
  const handleExecutePromotion = async () => {
    setIsExecuting(true);
    setShowConfirmModal(false);
    try {
      const executionList = activeScopeRoster;
      const scopeLabel = isGroupScoped ? ` (${departmentFilter} বিভাগ)` : '';
      const payload = {
        source_year: selectedYear,
        target_year: targetYear,
        source_class: currentClass,
        target_class: targetClass,
        promotions: executionList.map(r => ({
          id: r.id,
          student_id: r.student_id,
          name_bn: r.name_bn,
          current_roll: r.current_roll,
          action: r.promotion_action,
          method: r.promotion_method,
          new_roll: r.new_roll,
          department: currentClass === '8' ? r.target_department : r.department,
          approval_note: r.approval_note
        }))
      };

      const res = await api('/promotion/execute', {
        method: 'POST',
        body: JSON.stringify(payload)
      });

      const promotedTotal = Number(res?.count || 0);
      if (promotedTotal === 0 && executionList.some(r => r.promotion_action === 'promote')) {
        showNotification && showNotification('⚠️ প্রমোশন ডেটাবেসে ম্যাচ হয়নি (০ জন আপডেট হয়েছে)। দয়া করে পেজ রিফ্রেশ করে আবার চেষ্টা করুন।', 'error');
      } else {
        setHasUnsavedChanges(false);
        let verifiedCount = Number(res?.verified_target_count ?? promotedTotal);
        try {
          const checkList = await api(`/students?class_name=${encodeURIComponent(targetClass)}&academic_year=${encodeURIComponent(targetYear)}`);
          if (Array.isArray(checkList)) {
            verifiedCount = checkList.length;
            setTargetPreviewList(checkList);
          }
        } catch { }
        setLastExecVerification({
          targetYear,
          targetClass,
          promotedCount: promotedTotal,
          verifiedCount,
          scopeLabel
        });
        showNotification && showNotification(`🎉 অভিনন্দন! শ্রেণি ${toBnDigits(currentClass)}${scopeLabel} থেকে শ্রেণি ${toBnDigits(targetClass)} (${toBnDigits(targetYear)} শিক্ষাবর্ষ) এ ${toBnDigits(promotedTotal)} জন শিক্ষার্থীর প্রমোশন সফলভাবে সংরক্ষিত ও যাচাই (${toBnDigits(verifiedCount)} জন) হয়েছে!`, 'success');
      }

      try {
        window.dispatchEvent(new CustomEvent('magra_students_updated'));
      } catch { }

      // Reload promotion history and data
      loadPromotionData();
    } catch (err) {
      showNotification && showNotification('প্রমোশন কার্যকর করতে ব্যর্থ: ' + err.message, 'error');
    } finally {
      setIsExecuting(false);
    }
  };

  // ==================== CSV / PRINT EXPORTS ====================
  // Download Promotion CSV
  const handleDownloadPromotionCsv = () => {
    const headers = [
      'Merit_Rank',
      'Current_Roll',
      'Student_ID',
      'Student_Name',
      'Current_Class',
      'Target_Class',
      'Target_Group',
      'GPA',
      'Grade',
      'Total_Marks',
      'Pass_Status',
      'Failed_Subjects',
      'Promotion_Action',
      'Promotion_Method',
      'Head_Teacher_Approved',
      'New_Roll',
      'Approval_Remarks'
    ];

    const escapeCsv = (str) => {
      const v = str === null || str === undefined ? '' : String(str);
      return `"${v.replace(/"/g, '""')}"`;
    };

    const rows = activeScopeRoster.map(r => [
      escapeCsv(r.merit_position),
      escapeCsv(r.current_roll),
      escapeCsv(r.student_id),
      escapeCsv(r.name_bn),
      escapeCsv(currentClass),
      escapeCsv(targetClass),
      escapeCsv(currentClass === '8' ? r.target_department : r.department),
      escapeCsv(r.gpa),
      escapeCsv(r.final_grade),
      escapeCsv(r.total_marks),
      escapeCsv(r.is_pass ? 'উত্তীর্ণ' : 'অকৃতকার্য'),
      escapeCsv(r.failed_subjects.join(', ')),
      escapeCsv(r.promotion_action === 'promote' ? 'প্রমোশন' : 'পুনরাবৃত্তি'),
      escapeCsv(r.promotion_method === 'merit' ? 'মেধাক্রম' : r.promotion_method === 'special_approval' ? 'বিশেষ বিবেচনা' : '—'),
      escapeCsv(r.head_teacher_approved ? 'হ্যাঁ' : 'না'),
      escapeCsv(r.new_roll),
      escapeCsv(r.approval_note)
    ]);

    const lines = [headers.join(','), ...rows.map(r => r.join(','))];
    const blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const deptSuffix = isGroupScoped ? `_${departmentFilter}` : '';
    a.download = `Promotion_Class_${currentClass}_to_${targetClass}_${selectedYear}${deptSuffix}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showNotification && showNotification('প্রমোশন শিট এক্সেল/CSV সফলভাবে ডাউনলোড হয়েছে!', 'success');
  };

  // Print Official Sheet
  const handlePrintOfficialSheet = () => {
    window.print();
  };

  // Step-by-step Tier Statistics for selected scope
  const tierStats = useMemo(() => {
    const merit = activeScopeRoster.filter(s => s.is_pass);
    const tierMap = {};
    [1, 2, 3, 4, 5].forEach(n => {
      const list = activeScopeRoster.filter(s => !s.is_pass && !s.is_all_absent && Number(s.failed_count) === n);
      tierMap[n] = {
        total: list.length,
        approved: list.filter(s => s.promotion_action === 'promote').length,
        allApproved: list.length > 0 && list.every(s => s.promotion_action === 'promote' && s.head_teacher_approved)
      };
    });
    const sixPlus = activeScopeRoster.filter(s => !s.is_pass && !s.is_all_absent && Number(s.failed_count) >= 6);
    const allAbsent = activeScopeRoster.filter(s => !s.is_pass && s.is_all_absent);
    return { meritCount: merit.length, tierMap, sixPlusCount: sixPlus.length, allAbsentCount: allAbsent.length };
  }, [activeScopeRoster]);

  // Filtered Roster for View
  const filteredRoster = useMemo(() => {
    return activeScopeRoster.filter(item => {
      if (tierFilter === 'merit' && !item.is_pass) return false;
      if (['1', '2', '3', '4', '5'].includes(tierFilter)) {
        if (item.is_pass || item.is_all_absent || Number(item.failed_count) !== Number(tierFilter)) return false;
      }
      if (tierFilter === '6+' && (item.is_pass || item.is_all_absent || Number(item.failed_count) < 6)) return false;
      if (tierFilter === 'all_absent' && !item.is_all_absent) return false;
      if (tierFilter === 'repeat' && item.promotion_action !== 'repeat') return false;

      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        const match = (item.name_bn || '').toLowerCase().includes(q) ||
                      (item.student_id || '').toLowerCase().includes(q) ||
                      String(item.current_roll).includes(q) ||
                      String(item.new_roll).includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [activeScopeRoster, searchQuery, tierFilter]);
  // Metrics
  const metrics = useMemo(() => {
    const total = activeScopeRoster.length;
    const meritPromoted = activeScopeRoster.filter(s => s.promotion_action === 'promote' && s.promotion_method === 'merit').length;
    const specialPromoted = activeScopeRoster.filter(s => s.promotion_action === 'promote' && s.promotion_method === 'special_approval').length;
    const repeat = activeScopeRoster.filter(s => s.promotion_action === 'repeat').length;
    const targetTotal = meritPromoted + specialPromoted;
    const alreadySavedCount = activeScopeRoster.filter(s => s.already_saved_to_target).length;
    return { total, meritPromoted, specialPromoted, repeat, targetTotal, alreadySavedCount };
  }, [activeScopeRoster]);

  return (
    <div className="promotion-panel-container">
      {/* ================= HEADER & SUB-NAV ================= */}
      <div className="promo-top-nav no-print">
        <div className="promo-modes-switch">
          <button
            type="button"
            className={`promo-mode-btn ${activeMode === 'annual_promotion' ? 'active' : ''}`}
            onClick={() => {
              setActiveMode('annual_promotion');
              if (currentClass === '10') setCurrentClass('6');
            }}
          >
            🏆 ৬ষ্ঠ - ৯ম শ্রেণির বার্ষিক প্রমোশন
          </button>
          <button
            type="button"
            className={`promo-mode-btn ${activeMode === 'ssc_form_fillup' ? 'active' : ''}`}
            onClick={() => {
              setActiveMode('ssc_form_fillup');
              setCurrentClass('10');
            }}
          >
            🎓 ১০ম শ্রেণির এসএসসি পরীক্ষার ফরমপূরণ নির্বাচন
          </button>
          <button
            type="button"
            className={`promo-mode-btn ${activeMode === 'history' ? 'active' : ''}`}
            onClick={() => setActiveMode('history')}
          >
            📜 প্রমোশন হিস্ট্রি ও অডিট লগ
          </button>
        </div>
      </div>

      {/* ================= 1. MODE: ANNUAL PROMOTION ================= */}
      {activeMode === 'annual_promotion' && (
        <div className="promo-content-wrapper">
          {/* Context Toolbar */}
          <div className="promo-context-card no-print">
            <div className="promo-context-grid">
              <div className="context-item">
                <label>শিক্ষাবর্ষ (চলমান):</label>
                <select value={selectedYear} onChange={(e) => setSelectedYear(e.target.value)}>
                  {effectiveAcademicYears.map(ay => (
                    <option key={ay.id || ay.year} value={ay.year}>
                      {ay.title_bn || ay.year} {ay.is_current ? '★' : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div className="context-item">
                <label>বার্ষিক পরীক্ষা:</label>
                <select value={selectedExamId} onChange={(e) => setSelectedExamId(e.target.value)}>
                  {examsForYear.length === 0 ? (
                    <option value="">কোনো পরীক্ষা নেই</option>
                  ) : (
                    examsForYear.map(ex => (
                      <option key={ex.id} value={ex.id}>
                        {ex.name_bn} ({ex.exam_type})
                      </option>
                    ))
                  )}
                </select>
              </div>

              <div className="context-item">
                <label>বর্তমান শ্রেণি:</label>
                <select value={currentClass} onChange={(e) => setCurrentClass(e.target.value)}>
                  {['6', '7', '8', '9'].map(c => (
                    <option key={c} value={c}>শ্রেণি {toBnDigits(c)}</option>
                  ))}
                </select>
              </div>

              <div className="context-item highlight-box">
                <label>পরবর্তী শ্রেণি (প্রমোশন):</label>
                <div className="badge-target-class">
                  শ্রেণি <b>{toBnDigits(targetClass)}</b>
                  {existingTargetCount > 0 && (
                    <small style={{ display: 'block', fontSize: '10px', color: '#0369a1', fontWeight: 700 }}>
                      (পূর্বে যুক্ত: {toBnDigits(existingTargetCount)} জন)
                    </small>
                  )}
                </div>
              </div>

              <div className="context-item">
                <label>পরবর্তী শিক্ষাবর্ষ:</label>
                <input
                  type="text"
                  list="promo-target-year-list"
                  className="input-compact"
                  value={targetYear}
                  onChange={(e) => setTargetYear(e.target.value)}
                  placeholder="2027"
                />
                <datalist id="promo-target-year-list">
                  {effectiveAcademicYears.map(ay => (
                    <option key={ay.year} value={ay.year}>{ay.title_bn || ay.year}</option>
                  ))}
                </datalist>
              </div>
            </div>

            {/* Sub-toolbar with Actions */}
            <div className="promo-action-toolbar">
              <div className="toolbar-left">
                <input
                  type="text"
                  className="promo-search-input"
                  placeholder="🔍 শিক্ষার্থী খুঁজুন (রোল, আইডি, নাম)..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <div className="toolbar-right">
                <button
                  type="button"
                  className="btn-promo-action"
                  onClick={handleBulkApproveBorderline}
                  title="১ বা ২ বিষয়ে অকৃতকার্য শিক্ষার্থীদের প্রধান শিক্ষকের বিশেষ বিবেচনায় প্রমোশন"
                >
                  ⚖️ প্রধান শিক্ষকের বিশেষ বাল্ক অনুমোদন
                </button>
                <button
                  type="button"
                  className="btn-promo-action"
                  onClick={handleResetToMerit}
                  title="কেবলমাত্র মেধা তালিকায় উত্তীর্ণদের প্রমোশন ও রোল ১..N নির্ধারণ"
                >
                  ⚡ মেধানুযায়ী রোল বিন্যাস
                </button>
                <button
                  type="button"
                  className="btn-promo-action secondary"
                  onClick={handleGenerateDemoMarks}
                  title="ফলাফল খালি থাকলে ডেমো নম্বর দিয়ে পরীক্ষা করুন"
                >
                  🎲 ডেমো ফলাফল তৈরি
                </button>
                <button
                  type="button"
                  className="btn-promo-action"
                  onClick={handleDownloadPromotionCsv}
                >
                  📥 CSV/Excel ডাউনলোড
                </button>
                <button
                  type="button"
                  className="btn-promo-action secondary"
                  onClick={handlePrintOfficialSheet}
                >
                  🖨️ প্রমোশন শিট প্রিন্ট
                </button>
                <button
                  type="button"
                  className="btn-promo-primary"
                  onClick={() => setShowConfirmModal(true)}
                  disabled={isExecuting || !roster.length}
                >
                  🚀 প্রমোশন চূড়ান্ত কার্যকর করুন
                </button>
              </div>
            </div>
          </div>

          {/* Class 9 Group-wise Promotion Selector (৯ম -> ১০ম শ্রেণি গ্রুপভিত্তিক প্রমোশন) */}
          {currentClass === '9' && (
            <div
              className="no-print"
              style={{
                background: 'linear-gradient(135deg, #f0f9ff 0%, #eff6ff 100%)',
                border: '1px solid #93c5fd',
                borderRadius: '10px',
                padding: '12px 14px',
                marginBottom: '12px'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '8px' }}>
                <div>
                  <h4 style={{ margin: 0, fontSize: '13.5px', fontWeight: 800, color: '#1e3a8a' }}>
                    📚 ৯ম ➔ ১০ম শ্রেণি গ্রুপভিত্তিক প্রমোশন (প্রতি বিভাগের আলাদা রোল ১..N)
                  </h4>
                  <small style={{ color: '#1e40af', fontSize: '11.5px' }}>
                    বিজ্ঞান, মানবিক ও ব্যবসায় শিক্ষা বিভাগের রোল নম্বর আলাদাভাবে ১ থেকে সাজানো হয়েছে। আপনি সব বিভাগ একসাথে অথবা একটি নির্দিষ্ট বিভাগ সিলেক্ট করে প্রমোশন কার্যকর করতে পারবেন।
                  </small>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={() => setDepartmentFilter('all')}
                  style={{
                    border: departmentFilter === 'all' ? '2px solid #1d4ed8' : '1px solid #bfdbfe',
                    background: departmentFilter === 'all' ? '#1d4ed8' : '#ffffff',
                    color: departmentFilter === 'all' ? '#ffffff' : '#1e3a8a',
                    borderRadius: '8px',
                    padding: '6px 12px',
                    fontSize: '12px',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  সকল বিভাগ ({toBnDigits(roster.length)} জন • প্রমোশন: {toBnDigits(roster.filter(s => s.promotion_action === 'promote').length)})
                </button>
                {classGroupStats.map(g => {
                  const icon = g.name === 'বিজ্ঞান' ? '🔬' : g.name === 'মানবিক' ? '📖' : '📊';
                  const active = departmentFilter === g.name;
                  return (
                    <button
                      key={g.name}
                      type="button"
                      onClick={() => setDepartmentFilter(g.name)}
                      style={{
                        border: active ? '2px solid #0b8050' : '1px solid #bfdbfe',
                        background: active ? '#0b8050' : '#ffffff',
                        color: active ? '#ffffff' : '#0f172a',
                        borderRadius: '8px',
                        padding: '6px 12px',
                        fontSize: '12px',
                        fontWeight: 700,
                        cursor: 'pointer'
                      }}
                    >
                      {icon} {g.name} ({toBnDigits(g.total)} জন • প্রমোশন: {toBnDigits(g.promoted)}{g.saved > 0 ? ` • সেভড: ${toBnDigits(g.saved)}` : ''})
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Save Status & Unsaved Warning Banner */}
          {roster.length > 0 && (hasUnsavedChanges || (metrics.targetTotal > 0 && metrics.alreadySavedCount < metrics.targetTotal)) && (
            <div
              className="no-print"
              style={{
                background: '#fffbeb',
                border: '2px solid #f59e0b',
                borderRadius: '10px',
                padding: '10px 14px',
                marginBottom: '12px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '10px'
              }}
            >
              <div style={{ fontSize: '12.5px', color: '#78350f', lineHeight: 1.45 }}>
                <b>⚠️ এখনো চূড়ান্ত সংরক্ষণ (Save) করা হয়নি!</b> এই তালিকা কেবল প্রিভিউ/নির্বাচন পর্যায়ে আছে।
                {' '}<b>{toBnDigits(targetYear)} শিক্ষাবর্ষের</b> &ldquo;অধ্যয়নরত শিক্ষার্থী&rdquo; তালিকায় যুক্ত করতে ডানের{' '}
                <b>&ldquo;🚀 প্রমোশন চূড়ান্ত কার্যকর করুন&rdquo;</b> বাটনে ক্লিক করে কনফার্ম করুন।
              </div>
              <button
                type="button"
                className="btn-promo-primary"
                onClick={() => setShowConfirmModal(true)}
                disabled={isExecuting || !activeScopeRoster.length}
                style={{ whiteSpace: 'nowrap' }}
              >
                🚀 এখনই {toBnDigits(targetYear)} শিক্ষাবর্ষে সেভ করুন ({toBnDigits(metrics.targetTotal)} জন)
              </button>
            </div>
          )}

          {lastExecVerification && String(lastExecVerification.targetYear) === String(targetYear) && String(lastExecVerification.targetClass) === String(targetClass) && (
            <div
              className="no-print"
              style={{
                background: '#ecfdf5',
                border: '1.5px solid #10b981',
                borderRadius: '10px',
                padding: '9px 14px',
                marginBottom: '12px',
                fontSize: '12.5px',
                color: '#065f46',
                fontWeight: 700,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '8px'
              }}
            >
              <span>
                ✅ সরাসরি যাচাই সম্পন্ন: {toBnDigits(lastExecVerification.targetYear)} শিক্ষাবর্ষের শ্রেণি {toBnDigits(lastExecVerification.targetClass)} তালিকায় বর্তমানে মোট{' '}
                <b>{toBnDigits(lastExecVerification.verifiedCount)} জন</b> শিক্ষার্থী সংরক্ষিত পাওয়া গেছে (সর্বশেষ সেভ: {toBnDigits(lastExecVerification.promotedCount)} জন{lastExecVerification.scopeLabel || ''})।
              </span>
              {targetPreviewList.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowTargetPreview(v => !v)}
                  style={{ border: '1px solid #059669', background: '#ffffff', color: '#065f46', borderRadius: '6px', padding: '4px 10px', fontSize: '11.5px', fontWeight: 700, cursor: 'pointer' }}
                >
                  {showTargetPreview ? '▲ তালিকা লুকান' : `👁️ ${toBnDigits(targetYear)}-এর তালিকা দেখুন (${toBnDigits(targetPreviewList.length)} জন)`}
                </button>
              )}
            </div>
          )}

          {roster.length > 0 && !hasUnsavedChanges && metrics.alreadySavedCount > 0 && metrics.alreadySavedCount >= metrics.targetTotal && (
            <div
              className="no-print"
              style={{
                background: '#f0fdf4',
                border: '1px solid #86efac',
                borderRadius: '10px',
                padding: '9px 14px',
                marginBottom: '12px',
                fontSize: '12.5px',
                color: '#166534',
                fontWeight: 600,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '8px'
              }}
            >
              <span>
                ✅ সংরক্ষিত: এই {isGroupScoped ? `${departmentFilter} বিভাগের ` : 'শ্রেণির '}
                <b>{toBnDigits(metrics.alreadySavedCount)} জন</b> শিক্ষার্থী ইতিমধ্যে <b>{toBnDigits(targetYear)} শিক্ষাবর্ষে</b> (শ্রেণি {toBnDigits(targetClass)}) প্রমোশন পেয়ে সংরক্ষিত আছে। নতুন কাউকে যোগ/পরিবর্তন করলে পুনরায় চূড়ান্ত কার্যকর করুন।
              </span>
              {targetPreviewList.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowTargetPreview(v => !v)}
                  style={{ border: '1px solid #16a34a', background: '#ffffff', color: '#166534', borderRadius: '6px', padding: '4px 10px', fontSize: '11.5px', fontWeight: 700, cursor: 'pointer' }}
                >
                  {showTargetPreview ? '▲ তালিকা লুকান' : `👁️ ${toBnDigits(targetYear)}-এ সংরক্ষিত ${toBnDigits(targetPreviewList.length)} জন দেখুন`}
                </button>
              )}
            </div>
          )}

          {showTargetPreview && targetPreviewList.length > 0 && (
            <div
              className="no-print"
              style={{
                background: '#ffffff',
                border: '1.5px solid #10b981',
                borderRadius: '10px',
                padding: '12px',
                marginBottom: '14px',
                maxHeight: '320px',
                overflowY: 'auto'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <b style={{ fontSize: '13px', color: '#065f46' }}>
                  🎓 {toBnDigits(targetYear)} শিক্ষাবর্ষ • শ্রেণি {toBnDigits(targetClass)} — সংরক্ষিত শিক্ষার্থীর তালিকা ({toBnDigits(targetPreviewList.length)} জন)
                </b>
                <button type="button" onClick={() => setShowTargetPreview(false)} style={{ border: 'none', background: '#f1f5f9', borderRadius: '6px', padding: '2px 8px', cursor: 'pointer', fontWeight: 700 }}>✕</button>
              </div>
              <table className="modern-exam-table promo-table" style={{ fontSize: '12px' }}>
                <thead>
                  <tr>
                    <th>নতুন রোল</th>
                    <th>আইডি</th>
                    <th>শিক্ষার্থীর নাম</th>
                    <th>শ্রেণি / শিক্ষাবর্ষ</th>
                    <th>বিভাগ</th>
                    <th>পিতার নাম / মোবাইল</th>
                  </tr>
                </thead>
                <tbody>
                  {targetPreviewList.map((st, idx) => (
                    <tr key={st.id || st.student_id || idx}>
                      <td className="text-center"><b>{toBnDigits(st.roll_no)}</b></td>
                      <td><span className="code-pill">{st.student_id}</span></td>
                      <td><b>{st.name_bn}</b></td>
                      <td>শ্রেণি {toBnDigits(st.class_name)} • {toBnDigits(st.academic_year)}</td>
                      <td>{st.department || 'সাধারণ'}</td>
                      <td>{st.father_name || st.guardian_name || '—'} {st.father_mobile || st.guardian_phone ? `(${st.father_mobile || st.guardian_phone})` : ''}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Metrics Overview Cards */}
          <div className="promo-stats-cards no-print">
            <div className="promo-card">
              <span className="card-lbl">শ্রেণির মোট শিক্ষার্থী</span>
              <b className="card-val">{toBnDigits(metrics.total)}</b>
              <small>শ্রেণি {toBnDigits(currentClass)}</small>
            </div>
            <div className="promo-card card-green">
              <span className="card-lbl">মেধানুযায়ী প্রমোশন</span>
              <b className="card-val">{toBnDigits(metrics.meritPromoted)}</b>
              <small>পাসকৃত মেধা তালিকা</small>
            </div>
            <div className="promo-card card-amber">
              <span className="card-lbl">প্রধান শিক্ষকের বিশেষ বিবেচনা</span>
              <b className="card-val">{toBnDigits(metrics.specialPromoted)}</b>
              <small>অনুমোদিত বিশেষ প্রমোশন</small>
            </div>
            <div className="promo-card card-red">
              <span className="card-lbl">একই শ্রেণিতে পুনরাবৃত্তি</span>
              <b className="card-val">{toBnDigits(metrics.repeat)}</b>
              <small>প্রমোশন স্থগিত (Repeat)</small>
            </div>
            <div className="promo-card card-blue">
              <span className="card-lbl">পরবর্তী শ্রেণির মোট শিক্ষার্থী</span>
              <b className="card-val">{toBnDigits(metrics.targetTotal)}</b>
              <small>শ্রেণি {toBnDigits(targetClass)} এ উত্তীর্ণ</small>
            </div>
          </div>

          {/* Step-by-step Sequential Promotion Panel (Merit -> 1 -> 2 -> 3 -> 4 -> 5 Fail by Total Marks) */}
          <div
            className="no-print"
            style={{
              background: '#ffffff',
              border: '1px solid #cbd5e1',
              borderRadius: '10px',
              padding: '12px 14px',
              marginBottom: '14px',
              boxShadow: '0 1px 3px rgba(0,0,0,0.04)'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '10px' }}>
              <div>
                <h4 style={{ margin: 0, fontSize: '14px', fontWeight: 800, color: '#0f172a' }}>
                  🎯 {toBnDigits(selectedYear)} ➔ {toBnDigits(targetYear)} শিক্ষাবর্ষে ধাপে ধাপে প্রমোশন অনুমোদন (শ্রেণি {toBnDigits(currentClass)} ➔ {toBnDigits(targetClass)})
                </h4>
                <small style={{ color: '#475569', fontSize: '11.5px' }}>
                  ক্রম: প্রথমে মেধা তালিকার কৃতকার্যরা (মেধাভিত্তিক) ➔ এরপর প্রধান শিক্ষকের অনুমতিক্রমে ১, ২, ৩, ৪, ৫ বিষয়ে অকৃতকার্যরা (প্রতিটি ধাপে মোট নাম্বারের ভিত্তিতে)
                </small>
              </div>
              {tierStats.allAbsentCount > 0 && (
                <span style={{ fontSize: '11.5px', background: '#f1f5f9', border: '1px solid #cbd5e1', padding: '4px 10px', borderRadius: '999px', color: '#334155', fontWeight: 700 }}>
                  🚫 সকল বিষয়ে অনুপস্থিত (আলাদা): {toBnDigits(tierStats.allAbsentCount)} জন
                </span>
              )}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(155px, 1fr))', gap: '8px' }}>
              <div style={{ background: '#f0fdf4', border: '1px solid #86efac', borderRadius: '8px', padding: '8px 10px' }}>
                <div style={{ fontSize: '11px', fontWeight: 700, color: '#166534' }}>ধাপ ০: মেধা তালিকা (কৃতকার্য)</div>
                <div style={{ fontSize: '14px', fontWeight: 800, color: '#15803d', margin: '2px 0 4px 0' }}>
                  {toBnDigits(tierStats.meritCount)} জন (মেধাভিত্তিক)
                </div>
                <span style={{ display: 'inline-block', fontSize: '10.5px', background: '#dcfce7', color: '#166534', padding: '2px 7px', borderRadius: '4px', fontWeight: 700 }}>
                  {metrics.alreadySavedCount > 0 && !hasUnsavedChanges ? '✓ প্রমোশন তালিকায় সংরক্ষিত' : '✓ প্রমোশনের জন্য প্রস্তুত (সেভ বাকি)'}
                </span>
              </div>

              {[1, 2, 3, 4, 5].map(n => {
                const st = tierStats.tierMap[n] || { total: 0, approved: 0, allApproved: false };
                return (
                  <div
                    key={n}
                    style={{
                      background: st.approved > 0 ? '#fffbeb' : '#f8fafc',
                      border: `1px solid ${st.allApproved ? '#f59e0b' : '#e2e8f0'}`,
                      borderRadius: '8px',
                      padding: '8px 10px',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      gap: '5px'
                    }}
                  >
                    <div>
                      <div style={{ fontSize: '11px', fontWeight: 700, color: '#78350f' }}>
                        ধাপ {toBnDigits(n)}: {toBnDigits(n)} বিষয়ে অকৃতকার্য
                      </div>
                      <div style={{ fontSize: '13px', fontWeight: 800, color: '#0f172a', marginTop: '2px' }}>
                        {toBnDigits(st.total)} জন <small style={{ fontWeight: 600, color: '#64748b' }}>(যুক্ত: {toBnDigits(st.approved)})</small>
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={st.total === 0}
                      onClick={() => handleToggleApproveByFailCount(n)}
                      style={{
                        border: 'none',
                        borderRadius: '6px',
                        padding: '5px 8px',
                        fontSize: '11px',
                        fontWeight: 700,
                        cursor: st.total > 0 ? 'pointer' : 'not-allowed',
                        background: st.total === 0 ? '#e2e8f0' : st.allApproved ? '#d97706' : '#0284c7',
                        color: st.total === 0 ? '#94a3b8' : '#ffffff'
                      }}
                      title={`প্রধান শিক্ষকের অনুমতিক্রমে ${toBnDigits(n)} বিষয়ে অকৃতকার্যদের মোট নাম্বারের ভিত্তিতে পরবর্তী শ্রেণিতে যুক্ত/প্রত্যাহার করুন`}
                    >
                      {st.total === 0
                        ? 'শিক্ষার্থী নেই'
                        : st.allApproved
                          ? `✓ তালিকায় যুক্ত (সরান)`
                          : `+ তালিকায় যুক্ত করুন`}
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Tier Filter Pills */}
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginTop: '10px', paddingTop: '8px', borderTop: '1px dashed #e2e8f0', alignItems: 'center' }}>
              <span style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>তালিকা ফিল্টার:</span>
              {[
                { key: 'all', label: `সবাই (${toBnDigits(activeScopeRoster.length)})` },
                { key: 'merit', label: `মেধা কৃতকার্য (${toBnDigits(tierStats.meritCount)})` },
                { key: '1', label: `১ বিষয় ফেল (${toBnDigits(tierStats.tierMap[1]?.total || 0)})` },
                { key: '2', label: `২ বিষয় ফেল (${toBnDigits(tierStats.tierMap[2]?.total || 0)})` },
                { key: '3', label: `৩ বিষয় ফেল (${toBnDigits(tierStats.tierMap[3]?.total || 0)})` },
                { key: '4', label: `৪ বিষয় ফেল (${toBnDigits(tierStats.tierMap[4]?.total || 0)})` },
                { key: '5', label: `৫ বিষয় ফেল (${toBnDigits(tierStats.tierMap[5]?.total || 0)})` },
                { key: 'all_absent', label: `সকল বিষয়ে অনুপস্থিত (${toBnDigits(tierStats.allAbsentCount)})` },
                { key: 'repeat', label: `অপেক্ষমাণ/Repeat (${toBnDigits(metrics.repeat)})` }
              ].map(pill => (
                <button
                  key={pill.key}
                  type="button"
                  onClick={() => setTierFilter(pill.key)}
                  style={{
                    border: tierFilter === pill.key ? '1px solid #0b8050' : '1px solid #cbd5e1',
                    background: tierFilter === pill.key ? '#0b8050' : '#f8fafc',
                    color: tierFilter === pill.key ? '#ffffff' : '#334155',
                    borderRadius: '999px',
                    padding: '3px 10px',
                    fontSize: '11px',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  {pill.label}
                </button>
              ))}
            </div>
          </div>

          {/* Printable Official School Header (Only visible on print) */}
          <div className="print-official-header print-only">
            <h2>{MOCK_SCHOOL.nameBn || MOCK_SCHOOL.name || 'মগড়া পালস্ ইউনিয়ন উচ্চ বিদ্যালয়'}</h2>
            <h4>EIIN: {MOCK_SCHOOL.eiin} • মগড়া, কালিহাতি, টাঙ্গাইল</h4>
            <h3>বার্ষিক পরীক্ষা {toBnDigits(selectedYear)} শেষে শ্রেণি প্রমোশন ও মেধা তালিকা শিট</h3>
            <p>
              বর্তমান শ্রেণি: <b>{toBnDigits(currentClass)}</b>{currentClass === '9' ? ` (${isGroupScoped ? `${departmentFilter} বিভাগ` : 'সকল বিভাগ — গ্রুপভিত্তিক আলাদা রোল'})` : ''} ➔ পরবর্তী উত্তীর্ণ শ্রেণি: <b>{toBnDigits(targetClass)} ({toBnDigits(targetYear)} শিক্ষাবর্ষ)</b>
            </p>
          </div>

          {/* Promotion Candidate Table */}
          <div className="promo-table-card">
            <div className="table-header-flex no-print">
              <h3>
                📋 শ্রেণি {toBnDigits(currentClass)}{isGroupScoped ? ` (${departmentFilter} বিভাগ)` : ''} থেকে শ্রেণি {toBnDigits(targetClass)} এ প্রমোশন তালিকা ({toBnDigits(filteredRoster.length)} জন)
              </h3>
              <div className="table-legend">
                <span className="legend-item"><span className="dot dot-green"></span> মেধানুযায়ী প্রমোশন</span>
                <span className="legend-item"><span className="dot dot-amber"></span> প্রধান শিক্ষকের বিশেষ বিবেচনা</span>
                <span className="legend-item"><span className="dot dot-red"></span> পুনরাবৃত্তি (Repeat)</span>
              </div>
            </div>

            <div className="table-responsive-wrapper">
              <table className="modern-exam-table promo-table">
                <thead>
                  <tr>
                    <th style={{ width: '60px' }}>মেধা স্থান</th>
                    <th style={{ width: '60px' }}>বর্তমান রোল</th>
                    <th>শিক্ষার্থী আইডি</th>
                    <th>শিক্ষার্থীর নাম</th>
                    <th>বিভাগ</th>
                    <th style={{ width: '70px' }}>মোট নম্বর</th>
                    <th style={{ width: '80px' }}>GPA / গ্রেড</th>
                    <th>পরীক্ষার ফলাফল</th>
                    <th style={{ width: '150px' }}>প্রমোশন অবস্থা</th>
                    <th style={{ width: '180px' }}>প্রধান শিক্ষকের অনুমোদন</th>
                    {currentClass === '8' && <th style={{ width: '130px' }}>৯ম শ্রেণির বিভাগ</th>}
                    <th style={{ width: '90px' }}>পরবর্তী শ্রেণির নতুন রোল</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRoster.length === 0 ? (
                    <tr>
                      <td colSpan={currentClass === '8' ? 12 : 11} className="text-center py-4">
                        {isLoading ? '⏳ তথ্য লোড হচ্ছে...' : 'কোনো শিক্ষার্থী পাওয়া যায়নি।'}
                      </td>
                    </tr>
                  ) : (
                    filteredRoster.map(row => {
                      const isPromoted = row.promotion_action === 'promote';
                      const isSpecial = row.promotion_method === 'special_approval';

                      return (
                        <tr
                          key={row.id}
                          className={`promo-row ${isSpecial ? 'row-special' : isPromoted ? 'row-promoted' : 'row-repeat'}`}
                        >
                          {/* Merit Rank */}
                          <td className="text-center">
                            <span className={`rank-badge ${row.merit_position <= 3 ? 'top-three' : ''}`}>
                              {toBnDigits(row.merit_position)}
                            </span>
                          </td>

                          {/* Current Roll */}
                          <td className="text-center"><b>{toBnDigits(row.current_roll)}</b></td>

                          {/* ID */}
                          <td><span className="code-pill">{row.student_id}</span></td>

                          {/* Name */}
                          <td>
                            <b>{row.name_bn}</b>
                          </td>

                          {/* Department */}
                          <td><span className="sub-tag-compulsory">{row.department}</span></td>

                          {/* Total Marks */}
                          <td className="text-center"><b>{toBnDigits(row.total_marks)}</b></td>

                          {/* GPA & Grade */}
                          <td className="text-center">
                            <b className={row.final_grade === 'F' ? 'text-danger' : 'text-success'}>
                              {toBnDigits(row.gpa)}
                            </b>
                            <span className="grade-badge ml-1">{row.final_grade}</span>
                          </td>

                          {/* Pass/Fail details */}
                          <td>
                            {row.is_pass ? (
                              <span className="status-badge-pass">✓ উত্তীর্ণ</span>
                            ) : row.is_all_absent ? (
                              <span className="status-badge-fail" style={{ background: '#e2e8f0', color: '#334155', borderColor: '#cbd5e1' }}>
                                🚫 সকল বিষয়ে অনুপস্থিত
                              </span>
                            ) : (
                              <span className="status-badge-fail">
                                ⚠ {toBnDigits(row.failed_count)} বিষয়ে অকৃতকার্য
                                {isSpecial && row.tier_serial ? (
                                  <small style={{ display: 'inline-block', marginLeft: '5px', background: '#fef3c7', color: '#92400e', padding: '1px 5px', borderRadius: '4px', fontWeight: 800 }}>
                                    সিরিয়াল #{toBnDigits(row.tier_serial)}
                                  </small>
                                ) : null}
                                <small className="d-block text-muted">
                                  {row.failed_subjects.slice(0, 2).join(', ')}
                                </small>
                              </span>
                            )}
                          </td>

                          {/* Promotion Action Dropdown */}
                          <td>
                            <select
                              className={`promo-select ${isSpecial ? 'select-amber' : isPromoted ? 'select-green' : 'select-red'}`}
                              value={row.promotion_action}
                              onChange={(e) => handleChangePromotionAction(row.id, e.target.value)}
                            >
                              <option value="promote">
                                {row.is_pass ? '🟢 উত্তীর্ণ (প্রমোশন)' : '🟡 বিশেষ বিবেচনা (প্রমোশন)'}
                              </option>
                              <option value="repeat">🔴 একই ক্লাসে (Repeat)</option>
                            </select>
                          </td>

                          {/* Principal's Approval Checkbox & Note */}
                          <td>
                            <div className="approval-control-group">
                              <label className="checkbox-label">
                                <input
                                  type="checkbox"
                                  checked={row.head_teacher_approved}
                                  onChange={(e) => handleToggleSpecialApproval(row.id, e.target.checked)}
                                />
                                <span>{row.head_teacher_approved ? 'অনুমোদিত' : 'অনুমোদনহীন'}</span>
                              </label>
                              <input
                                type="text"
                                className="input-approval-note"
                                placeholder="অনুমোদনের নোট..."
                                value={row.approval_note}
                                onChange={(e) => handleUpdateNote(row.id, e.target.value)}
                              />
                            </div>
                          </td>

                          {/* Target Department for Class 8 -> 9 */}
                          {currentClass === '8' && (
                            <td>
                              <select
                                className="dept-select"
                                value={row.target_department}
                                onChange={(e) => handleUpdateTargetDept(row.id, e.target.value)}
                              >
                                <option value="বিজ্ঞান">বিজ্ঞান</option>
                                <option value="মানবিক">মানবিক</option>
                                <option value="ব্যবসায় শিক্ষা">ব্যবসায় শিক্ষা</option>
                              </select>
                            </td>
                          )}

                          {/* New Roll Number (Editable) */}
                          <td className="text-center">
                            <input
                              type="number"
                              className={`input-new-roll ${isPromoted ? 'roll-active' : 'roll-disabled'}`}
                              value={row.new_roll}
                              onChange={(e) => handleUpdateNewRoll(row.id, e.target.value)}
                              disabled={!isPromoted}
                              title="পরবর্তী ক্লাসের নতুন রোল"
                            />
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Print Official Footer with Signatures */}
            <div className="print-official-footer print-only">
              <div className="sig-row">
                <div className="sig-block">
                  <div className="sig-line"></div>
                  <span>শ্রেণি শিক্ষকের স্বাক্ষর</span>
                </div>
                <div className="sig-block">
                  <div className="sig-line"></div>
                  <span>পরীক্ষা কমিটির আহ্বায়ক</span>
                </div>
                <div className="sig-block">
                  <div className="sig-line"></div>
                  <span>প্রধান শিক্ষকের স্বাক্ষর ও সিল</span>
                  <b>{MOCK_SCHOOL.headTeacher}</b>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= 2. MODE: PROMOTION HISTORY & AUDIT TRAIL ================= */}
      {activeMode === 'history' && (
        <div className="promo-content-wrapper">
          <div className="promo-table-card">
            <div className="table-header-flex no-print">
              <h3>📜 বিগত প্রমোশন হিস্ট্রি ও অডিট ট্রেইল ({toBnDigits(historyList.length)} রেকর্ড)</h3>
              <button type="button" className="btn-promo-action secondary" onClick={loadPromotionData}>
                🔄 রিফ্রেশ
              </button>
            </div>

            <div className="table-responsive-wrapper">
              <table className="modern-exam-table">
                <thead>
                  <tr>
                    <th>তারিখ</th>
                    <th>শিক্ষার্থী আইডি</th>
                    <th>শিক্ষার্থীর নাম</th>
                    <th>সেশন পরিবর্তন</th>
                    <th>শ্রেণি পরিবর্তন</th>
                    <th>রোল পরিবর্তন</th>
                    <th>প্রমোশন পদ্ধতি</th>
                    <th>অনুমোদনের নোট</th>
                  </tr>
                </thead>
                <tbody>
                  {historyList.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="text-center py-4">
                        এখনও কোনো প্রমোশন হিস্ট্রি রেকর্ড নেই।
                      </td>
                    </tr>
                  ) : (
                    historyList.map((h, i) => (
                      <tr key={i}>
                        <td>{h.date || '—'}</td>
                        <td><span className="code-pill">{h.student_id}</span></td>
                        <td><b>{h.name_bn}</b></td>
                        <td>{toBnDigits(h.from_year)} ➔ {toBnDigits(h.to_year)}</td>
                        <td>
                          <b>শ্রেণি {toBnDigits(h.from_class)}</b> ➔ <b>শ্রেণি {toBnDigits(h.to_class)}</b>
                        </td>
                        <td>
                          রোল {toBnDigits(h.from_roll)} ➔ <b>রোল {toBnDigits(h.to_roll)}</b>
                        </td>
                        <td>
                          <span className={h.method === 'merit' ? 'status-badge-pass' : 'status-badge-special'}>
                            {h.method === 'merit' ? 'মেধাক্রম' : h.method === 'special_approval' ? 'প্রধান শিক্ষকের বিশেষ বিবেচনা' : 'পুনরাবৃত্তি'}
                          </span>
                        </td>
                        <td>{h.approval_note || '—'}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ================= CONFIRMATION MODAL ================= */}
      {showConfirmModal && (
        <div className="promo-modal-backdrop">
          <div className="promo-modal-content">
            <div className="promo-modal-header">
              <h3>⚠️ প্রমোশন চূড়ান্ত অনুমোদনের নিশ্চিতকরণ</h3>
              <button
                type="button"
                className="close-btn"
                onClick={() => setShowConfirmModal(false)}
              >
                ✕
              </button>
            </div>
            <div className="promo-modal-body">
              <p className="lead-text">
                আপনি কি নিশ্চিত যে <b>শ্রেণি {toBnDigits(currentClass)}{isGroupScoped ? ` — ${departmentFilter} বিভাগ` : ''}</b> এর শিক্ষার্থীদের ফলাফল অনুযায়ী <b>শ্রেণি {toBnDigits(targetClass)}</b> ({toBnDigits(targetYear)} শিক্ষাবর্ষ) এ প্রমোশন কার্যকর করতে চান?
              </p>
              {currentClass === '9' && (
                <div style={{ background: '#eff6ff', border: '1px solid #93c5fd', borderRadius: '8px', padding: '8px 10px', marginBottom: '10px', fontSize: '12px', color: '#1e3a8a', fontWeight: 600 }}>
                  {isGroupScoped
                    ? `📌 কেবল "${departmentFilter}" বিভাগের প্রমোশন কার্যকর হবে এবং অন্যান্য বিভাগের শিক্ষার্থীরা অপরিবর্তিত থাকবে।`
                    : '📌 বিজ্ঞান, মানবিক ও ব্যবসায় শিক্ষা প্রতিটি বিভাগের নতুন রোল নম্বর আলাদাভাবে ১ থেকে কার্যকর হবে।'}
                </div>
              )}

              <div className="promo-summary-breakdown">
                <div className="breakdown-item text-success">
                  <span>🏆 মেধানুযায়ী প্রমোশন:</span>
                  <b>{toBnDigits(metrics.meritPromoted)} জন</b>
                </div>
                <div className="breakdown-item text-amber">
                  <span>⚖️ প্রধান শিক্ষকের বিশেষ বিবেচনায় প্রমোশন:</span>
                  <b>{toBnDigits(metrics.specialPromoted)} জন</b>
                </div>
                <div className="breakdown-item text-danger">
                  <span>🔴 একই শ্রেণিতে অবস্থান (Repeat):</span>
                  <b>{toBnDigits(metrics.repeat)} জন</b>
                </div>
                <div className="breakdown-total">
                  <span>🎓 পরবর্তী শ্রেণিতে সর্বমোট নতুন শিক্ষার্থী:</span>
                  <b>{toBnDigits(metrics.targetTotal)} জন</b>
                </div>
              </div>

              <div className="safety-note">
                ℹ️ <b>নিরাপত্তা নোট:</b> এই শিক্ষার্থীদের বর্তমান শ্রেণি ও রোল নম্বর আপডেট হবে এবং পূর্বের তথ্য শিক্ষার্থীর প্রোফাইলের <code>promotion_history</code>-তে স্থায়ীভাবে সংরক্ষিত থাকবে।
              </div>
            </div>
            <div className="promo-modal-footer">
              <button
                type="button"
                className="btn-cancel"
                onClick={() => setShowConfirmModal(false)}
              >
                বাতিল করুন
              </button>
              <button
                type="button"
                className="btn-confirm-execute"
                onClick={handleExecutePromotion}
                disabled={isExecuting}
              >
                {isExecuting ? '⏳ প্রমোশন কার্যকর হচ্ছে...' : '✓ হ্যাঁ, প্রমোশন কার্যকর করুন'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default PromotionPanel;
