import React, { useMemo, useState, useEffect } from 'react';
import schoolLogo from '../public/school-logo.png';
import {
  LEDGER_MONTH_SHORT,
  LEDGER_MONTHS,
  toBnNum,
  formatMoneyBn,
  parseRollNum,
  normClassDigit,
  getClassOrdinalBn,
  formatShortDateBn,
  formatFullDateBn,
  doesReceiptMatchStudent,
  isPreviousDueLineItem,
  buildStudentColumnarRow
} from './feeLedgerUtils';

export function ClassColumnarFeeLedger({
  students = [],
  feeRecords = [],
  selectedSessionYear = '2026',
  matchesFinanceSessionYear,
  isCoAdmin = false,
  assignedClass = null,
  classTeachers = {},
  classRates = {},
  customFeeHeads = [],
  schoolInfo = {},
  onCollectForStudent,
  getStudentDepartment
}) {
  const [viewMode, setViewMode] = useState('columnar'); // 'columnar' (সকল শিক্ষার্থী) | 'single' (একক শিক্ষার্থী ভিত্তিক)
  const [ledgerClass, setLedgerClass] = useState(() => assignedClass || '8');
  const [ledgerGroup, setLedgerGroup] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'paid' | 'due' | 'unpaid'
  const [activeTimelineStudentKey, setActiveTimelineStudentKey] = useState(null);
  const [singleStudentKey, setSingleStudentKey] = useState('');
  const [rollSearchInput, setRollSearchInput] = useState('');
  const [rollSearchFeedback, setRollSearchFeedback] = useState(null);

  useEffect(() => {
    if (assignedClass) {
      setLedgerClass(assignedClass);
    }
  }, [assignedClass]);

  const isSSC = ledgerClass === '9' || ledgerClass === '10';

  const sessionFilteredRecords = useMemo(() => {
    return (feeRecords || []).filter(r => !matchesFinanceSessionYear || matchesFinanceSessionYear(r));
  }, [feeRecords, matchesFinanceSessionYear]);

  const classStudentPool = useMemo(() => {
    const targetCls = normClassDigit(ledgerClass);
    return (students || [])
      .filter(s => s && normClassDigit(s.class_name) === targetCls)
      .filter(s => {
        if (ledgerGroup === 'all') return true;
        if (isSSC) {
          const dept = getStudentDepartment ? getStudentDepartment(s) : (s.department || s.group || '');
          if (ledgerGroup === 'science') return String(dept).includes('বিজ্ঞান');
          if (ledgerGroup === 'humanities') return String(dept).includes('মানবিক');
          if (ledgerGroup === 'business') return String(dept).includes('ব্যবসায়');
          return true;
        }
        return String(s.section || 'সাধারণ') === ledgerGroup;
      });
  }, [students, ledgerClass, ledgerGroup, isSSC, getStudentDepartment]);

  const sectionOptions = useMemo(() => {
    if (isSSC) return [];
    const targetCls = normClassDigit(ledgerClass);
    const set = new Set();
    (students || []).forEach(s => {
      if (s && normClassDigit(s.class_name) === targetCls && s.section) {
        set.add(String(s.section));
      }
    });
    return Array.from(set);
  }, [students, ledgerClass, isSSC]);

  const allRowsForClass = useMemo(() => {
    const rows = classStudentPool.map(stu => {
      const matched = sessionFilteredRecords.filter(r => doesReceiptMatchStudent(r, stu));
      return buildStudentColumnarRow(stu, matched);
    });
    return rows.sort((a, b) => a.rollNum - b.rollNum);
  }, [classStudentPool, sessionFilteredRecords]);

  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allRowsForClass.filter(row => {
      if (statusFilter === 'paid' && row.totalPaid <= 0) return false;
      if (statusFilter === 'due' && row.balanceDue <= 0) return false;
      if (statusFilter === 'unpaid' && row.receiptCount > 0) return false;
      if (q) {
        const name = String(row.student.name_bn || row.student.name || '').toLowerCase();
        const rollStr = String(row.student.roll_no || '');
        const rollBn = toBnNum(row.rollNum);
        const sid = String(row.student.student_id || '').toLowerCase();
        if (!name.includes(q) && !rollStr.includes(q) && !rollBn.includes(q) && !sid.includes(q)) {
          return false;
        }
      }
      return true;
    });
  }, [allRowsForClass, statusFilter, searchQuery]);

  const summary = useMemo(() => {
    return filteredRows.reduce((acc, r) => {
      acc.count += 1;
      acc.totalNetOwnCharge += r.totalNetOwnCharge;
      acc.totalPaid += r.totalPaid;
      acc.totalDiscount += r.totalDiscount;
      acc.totalDue += r.balanceDue;
      acc.totalSession += r.sessionAndAdmission;
      acc.totalExam += r.examFees;
      acc.totalOther += r.fineAndOther;
      r.months.forEach((m, idx) => {
        acc.monthTotals[idx] += m.totalAmount;
      });
      return acc;
    }, {
      count: 0,
      totalNetOwnCharge: 0,
      totalPaid: 0,
      totalDiscount: 0,
      totalDue: 0,
      totalSession: 0,
      totalExam: 0,
      totalOther: 0,
      monthTotals: Array(12).fill(0)
    });
  }, [filteredRows]);

  const activeTimelineRow = useMemo(() => {
    if (!activeTimelineStudentKey) return null;
    return allRowsForClass.find(r => (r.student.student_id || r.student.id || `${r.rollNum}`) === activeTimelineStudentKey) || null;
  }, [allRowsForClass, activeTimelineStudentKey]);

  const getRowStuKey = (row) => {
    if (!row?.student) return '';
    return String(row.student.student_id || row.student.id || `${row.rollNum}`);
  };

  useEffect(() => {
    if (allRowsForClass.length === 0) {
      setSingleStudentKey('');
      return;
    }
    const exists = allRowsForClass.some(r => getRowStuKey(r) === singleStudentKey);
    if (!exists) {
      setSingleStudentKey(getRowStuKey(allRowsForClass[0]));
    }
  }, [allRowsForClass, singleStudentKey]);

  const selectedSingleRow = useMemo(() => {
    if (!allRowsForClass.length) return null;
    return allRowsForClass.find(r => getRowStuKey(r) === singleStudentKey) || allRowsForClass[0];
  }, [allRowsForClass, singleStudentKey]);

  const selectedSingleIndex = useMemo(() => {
    if (!selectedSingleRow) return -1;
    const k = getRowStuKey(selectedSingleRow);
    return allRowsForClass.findIndex(r => getRowStuKey(r) === k);
  }, [allRowsForClass, selectedSingleRow]);

  const handleSearchRollInLedger = (e) => {
    if (e && e.preventDefault) e.preventDefault();
    const q = String(rollSearchInput || '').trim();
    if (!q) {
      setRollSearchFeedback({ type: 'error', text: 'দয়া করে শিক্ষার্থীর রোল নম্বর লিখুন (যেমন: ১ বা 1)।' });
      return;
    }
    const targetRoll = parseRollNum(q);
    let found = targetRoll !== null ? allRowsForClass.find(r => r.rollNum === targetRoll) : null;
    if (!found) {
      const qLow = q.toLowerCase();
      found = allRowsForClass.find(r =>
        String(r.student.student_id || '').toLowerCase() === qLow ||
        String(r.student.name_bn || r.student.name || '').toLowerCase().includes(qLow)
      );
    }
    if (found) {
      setSingleStudentKey(getRowStuKey(found));
      setViewMode('single');
      setRollSearchFeedback({
        type: 'success',
        text: `✓ পাওয়া গেছে: ${found.student.name_bn || found.student.name} (${getClassOrdinalBn(ledgerClass)} শ্রেণি, রোল: ${toBnNum(found.rollNum)})`
      });
    } else {
      setRollSearchFeedback({
        type: 'error',
        text: `⚠️ ${getClassOrdinalBn(ledgerClass)} শ্রেণিতে রোল/তথ্য "${toBnNum(q)}"-এর কোনো শিক্ষার্থী পাওয়া যায়নি।`
      });
    }
  };

  // Head-wise Paid vs Pending breakdown for selected single student
  const singleStudentHeadBreakdown = useMemo(() => {
    if (!selectedSingleRow) return { paidHeads: [], pendingHeads: [], paidMonths: [], unpaidMonths: [], expectedTuitionRate: 200 };
    const cls = normClassDigit(selectedSingleRow.student.class_name || ledgerClass) || '8';
    const rConfig = classRates?.[cls] || {};
    const expectedTuitionRate = Number(rConfig.tuition) || (cls === '6' || cls === '7' ? 150 : cls === '8' ? 200 : 250);
    const isFreeStu = Boolean(
      selectedSingleRow.student.stipend_status === 'active' ||
      selectedSingleRow.student.is_stipend ||
      selectedSingleRow.student.scholarship ||
      selectedSingleRow.student.is_scholarship
    );

    const standardHeads = [
      { id: 'tuition', label: 'মাসিক বেতন (টিউশন ফি)', match: (n, c) => c.includes('বেতন') || n.includes('মাসিক বেতন'), expectedRate: isFreeStu ? 0 : expectedTuitionRate * 12 },
      { id: 'admission', label: 'ভর্তি ফি', match: (n) => n.includes('ভর্তি'), expectedRate: Number(rConfig.admission) || 0 },
      { id: 'session_dev', label: 'বার্ষিক চাঁদা / সেশন ফি', match: (n, c) => c.includes('সেশন') || n.includes('সেশন') || n.includes('চাঁদা'), expectedRate: Number(rConfig.session) || 0 },
      { id: 'exam_fee', label: 'পরীক্ষার ফি', match: (n, c) => (c.includes('পরীক্ষা') || n.includes('পরীক্ষা')) && !n.includes('বোর্ড'), expectedRate: Number(rConfig.exam) || 0 }
    ];
    if (cls === '8' || cls === '9') {
      standardHeads.push({ id: 'registration', label: 'রেজিষ্ট্রেশন ফি', match: (n) => n.includes('রেজিষ্ট্রেশন') || n.includes('রেজিস্ট্রেশন'), expectedRate: Number(rConfig.registration) || 0 });
    }
    if (cls === '10') {
      standardHeads.push({ id: 'ssc_board_center', label: 'এসএসসি বোর্ড ও কেন্দ্র ফি', match: (n) => n.includes('এসএসসি') || n.includes('বোর্ড ও কেন্দ্র'), expectedRate: Number(rConfig.ssc_fee) || 0 });
    }
    standardHeads.push(
      { id: 'late_fine', label: 'বিলম্ব ফি / জরিমানা', match: (n, c) => c.includes('জরিমানা') || n.includes('জরিমানা') || n.includes('বিলম্ব'), expectedRate: 0 },
      { id: 'milad', label: 'বার্ষিক মিলাদ মাহফিল', match: (n) => n.includes('মিলাদ'), expectedRate: 0 },
      { id: 'scout', label: 'স্কাউট ও গার্ল গাইড ফি', match: (n) => n.includes('স্কাউট'), expectedRate: 0 },
      { id: 'testimonial', label: 'প্রশংসাপত্র ফি', match: (n) => n.includes('প্রশংসাপত্র'), expectedRate: 0 },
      { id: 'tc', label: 'ছাড়পত্র / টি.সি ফি', match: (n) => n.includes('ছাড়পত্র') || n.includes('টি.সি'), expectedRate: 0 }
    );
    (customFeeHeads || []).forEach(ch => {
      if (ch && ch.label) {
        standardHeads.push({
          id: ch.id,
          label: ch.label,
          match: (n) => n.includes(String(ch.label).trim().toLowerCase()),
          expectedRate: 0
        });
      }
    });

    const headBucketMap = new Map();
    standardHeads.forEach(h => {
      headBucketMap.set(h.id, {
        id: h.id,
        label: h.label,
        totalAmount: 0,
        expectedRate: h.expectedRate,
        entries: []
      });
    });

    (selectedSingleRow.timeline || []).forEach(tx => {
      (tx.items || []).forEach(it => {
        if (isPreviousDueLineItem(it)) return;
        const itemLabel = String(it.name || it.label || 'অন্যান্য ফি').trim();
        const itemLow = itemLabel.toLowerCase();
        const catLow = String(it.category || '').toLowerCase();
        const amt = Number(it.original_amount ?? it.amount) || 0;

        let matchedDef = standardHeads.find(h => h.match(itemLow, catLow));
        if (!matchedDef) {
          const customKey = `extra::${itemLow}`;
          if (!headBucketMap.has(customKey)) {
            headBucketMap.set(customKey, {
              id: customKey,
              label: itemLabel,
              totalAmount: 0,
              expectedRate: 0,
              entries: []
            });
          }
          matchedDef = { id: customKey };
        }
        const bucket = headBucketMap.get(matchedDef.id);
        bucket.totalAmount += amt;
        bucket.entries.push({
          date: tx.date,
          receiptNo: tx.receipt_no,
          method: tx.methodBn,
          amount: amt,
          itemLabel,
          isPartial: (Number(tx.due_amount) || 0) > 0
        });
      });
    });

    const paidHeads = [];
    const pendingHeads = [];
    headBucketMap.forEach(b => {
      if (b.entries.length > 0 || b.totalAmount > 0) {
        paidHeads.push(b);
      } else if (b.expectedRate > 0 && b.id !== 'tuition') {
        pendingHeads.push(b);
      }
    });

    const paidMonths = [];
    const unpaidMonths = [];
    selectedSingleRow.months.forEach((m, idx) => {
      if (m.hasPaid) {
        paidMonths.push({ monthName: LEDGER_MONTHS[idx], shortName: LEDGER_MONTH_SHORT[idx], ...m });
      } else {
        unpaidMonths.push({ monthName: LEDGER_MONTHS[idx], shortName: LEDGER_MONTH_SHORT[idx], expectedRate: isFreeStu ? 0 : expectedTuitionRate, isFreeStu });
      }
    });

    return { paidHeads, pendingHeads, paidMonths, unpaidMonths, expectedTuitionRate, isFreeStu };
  }, [selectedSingleRow, ledgerClass, classRates, customFeeHeads]);

  const resolvedClassTeacher = useMemo(() => {
    const ct = classTeachers?.[ledgerClass];
    return ct?.teacher_name || 'শ্রেণি শিক্ষক';
  }, [classTeachers, ledgerClass]);

  const handlePrintColumnarRegister = () => {
    const w = window.open('', '_blank', 'width=1280,height=850');
    if (!w) {
      alert('পপ-আপ ব্লক করা থাকলে ব্রাউজার সেটিংস থেকে অনুমতি দিন।');
      return;
    }
    const yrLabel = selectedSessionYear === 'all' ? 'সকল শিক্ষাবর্ষ' : toBnNum(selectedSessionYear);
    const clsLabel = `${getClassOrdinalBn(ledgerClass)} শ্রেণি`;
    const grpLabel = ledgerGroup === 'all'
      ? (isSSC ? 'সকল বিভাগ' : 'সকল শাখা')
      : ledgerGroup === 'science' ? 'বিজ্ঞান বিভাগ'
      : ledgerGroup === 'humanities' ? 'মানবিক বিভাগ'
      : ledgerGroup === 'business' ? 'ব্যবসায় শিক্ষা শাখা'
      : `${ledgerGroup} শাখা`;

    const bodyRows = filteredRows.map(row => {
      const mCells = row.months.map(m => {
        if (!m.hasPaid) return `<td class="m-empty">—</td>`;
        const lastE = m.entries[m.entries.length - 1];
        const amtText = m.isFree && m.totalAmount === 0 ? 'ফ্রি' : toBnNum(m.totalAmount);
        return `
          <td class="m-paid${m.hasPartialReceipt ? ' m-partial' : ''}">
            <div class="m-amt">${amtText}</div>
            <div class="m-meta">${formatShortDateBn(lastE?.date)} • ${lastE?.method || ''}</div>
          </td>
        `;
      }).join('');

      return `
        <tr>
          <td class="c">${toBnNum(row.rollNum)}</td>
          <td class="l">
            <b>${row.student.name_bn || row.student.name}</b>
            ${(row.student.stipend_status === 'active' || row.student.is_stipend) ? '<span class="tag-free">উপবৃত্তি</span>' : ''}
          </td>
          ${mCells}
          <td class="r">${row.sessionAndAdmission > 0 ? toBnNum(row.sessionAndAdmission) : '—'}</td>
          <td class="r">${row.examFees > 0 ? toBnNum(row.examFees) : '—'}</td>
          <td class="r">${row.fineAndOther > 0 ? toBnNum(row.fineAndOther) : '—'}</td>
          <td class="r">${row.totalDiscount > 0 ? toBnNum(row.totalDiscount) : '—'}</td>
          <td class="r bold">${formatMoneyBn(row.totalNetOwnCharge)}</td>
          <td class="r paid-col">${formatMoneyBn(row.totalPaid)}</td>
          <td class="r ${row.balanceDue > 0 ? 'due-col' : 'ok-col'}">${row.balanceDue > 0 ? formatMoneyBn(row.balanceDue) : '০'}</td>
        </tr>
      `;
    }).join('');

    const monthFooterCells = summary.monthTotals.map(t => `<td class="r">${t > 0 ? toBnNum(t) : '০'}</td>`).join('');

    w.document.write(`
      <!DOCTYPE html>
      <html lang="bn">
      <head>
        <meta charset="UTF-8" />
        <title>১২ মাসের ফি আদায় কলামনার খাতা - ${clsLabel}</title>
        <style>
          @page { size: legal landscape; margin: 9mm 8mm; }
          body { font-family: 'Hind Siliguri', 'SolaimanLipi', Arial, sans-serif; color: #0f172a; margin: 0; padding: 10px; }
          .no-print { display: flex; justify-content: space-between; align-items: center; background: #ecfdf5; border: 1px solid #86efac; padding: 8px 14px; border-radius: 8px; margin-bottom: 10px; }
          .btn { background: #047857; color: #fff; border: none; padding: 6px 14px; border-radius: 6px; font-weight: 700; cursor: pointer; font-size: 12px; margin-left: 6px; }
          .hdr { display: flex; align-items: center; justify-content: center; gap: 12px; border-bottom: 2px solid #047857; padding-bottom: 6px; margin-bottom: 8px; text-align: center; }
          .hdr img { width: 46px; height: 46px; object-fit: contain; }
          .hdr h2 { margin: 0; font-size: 17px; color: #064e3b; }
          .hdr p { margin: 2px 0 0; font-size: 11px; color: #334155; }
          .sub-title { text-align: center; font-size: 13px; font-weight: 800; color: #047857; margin: 4px 0 8px; }
          table { width: 100%; border-collapse: collapse; font-size: 9px; }
          th, td { border: 1px solid #94a3b8; padding: 3px 3px; vertical-align: middle; }
          th { background: #f0fdf4; color: #064e3b; font-weight: 800; text-align: center; }
          .c { text-align: center; }
          .l { text-align: left; white-space: nowrap; }
          .r { text-align: right; white-space: nowrap; }
          .bold { font-weight: 800; }
          .m-empty { text-align: center; color: #94a3b8; }
          .m-paid { background: #f0fdf4; text-align: center; }
          .m-partial { background: #fffbeb; }
          .m-amt { font-weight: 800; color: #047857; font-size: 9.2px; }
          .m-meta { font-size: 7.3px; color: #475569; line-height: 1.1; }
          .paid-col { font-weight: 800; color: #047857; background: #ecfdf5; }
          .due-col { font-weight: 800; color: #dc2626; background: #fef2f2; }
          .ok-col { color: #16a34a; font-weight: 700; }
          .tag-free { background: #dcfce7; color: #166534; font-size: 7.5px; padding: 0 3px; border-radius: 3px; margin-left: 3px; }
          tfoot td { background: #f8fafc; font-weight: 800; font-size: 9.5px; }
          .sigs { display: flex; justify-content: space-between; margin-top: 28px; padding: 0 24px; font-size: 11px; text-align: center; }
          .sig-line { border-top: 1px dashed #475569; width: 170px; padding-top: 4px; font-weight: 700; }
          @media print { .no-print { display: none !important; } body { padding: 0; } }
        </style>
      </head>
      <body>
        <div class="no-print">
          <span>🖨️ <b>Legal Landscape</b> মোডে প্রিন্ট বা Save as PDF নির্বাচন করুন।</span>
          <div>
            <button class="btn" onclick="window.print()">🖨️ প্রিন্ট / PDF</button>
            <button class="btn" style="background:#475569;" onclick="window.close()">✕ বন্ধ</button>
          </div>
        </div>
        <div class="hdr">
          <img src="${schoolLogo}" alt="Logo" />
          <div>
            <h2>${schoolInfo?.school_name_bn || 'মগড়া পালস্‌ ইউনিয়ন উচ্চ বিদ্যালয়'}</h2>
            <p>ডাকঘর: মগড়া, উপজেলা: কালিহাতি, জেলা: টাঙ্গাইল • EIIN: ১১৪২৯০</p>
          </div>
        </div>
        <div class="sub-title">
          📒 শ্রেণিভিত্তিক ১২ মাসের শিক্ষার্থী ফি আদায় কলামনার রেজিস্টার — ${clsLabel} (${grpLabel}) • শিক্ষাবর্ষ: ${yrLabel}
        </div>
        <table>
          <thead>
            <tr>
              <th style="width:28px;">রোল</th>
              <th style="min-width:115px;">শিক্ষার্থীর নাম</th>
              ${LEDGER_MONTH_SHORT.map(m => `<th>${m}</th>`).join('')}
              <th>ভর্তি/সেশন</th>
              <th>পরীক্ষা</th>
              <th>অন্যান্য</th>
              <th>মওকুফ</th>
              <th>মোট ধার্য</th>
              <th>মোট আদায়</th>
              <th>বকেয়া</th>
            </tr>
          </thead>
          <tbody>
            ${bodyRows}
          </tbody>
          <tfoot>
            <tr>
              <td colspan="2" class="r">সর্বমোট (${toBnNum(summary.count)} জন):</td>
              ${monthFooterCells}
              <td class="r">${toBnNum(summary.totalSession)}</td>
              <td class="r">${toBnNum(summary.totalExam)}</td>
              <td class="r">${toBnNum(summary.totalOther)}</td>
              <td class="r">${toBnNum(summary.totalDiscount)}</td>
              <td class="r">${formatMoneyBn(summary.totalNetOwnCharge)}</td>
              <td class="r" style="color:#047857;">${formatMoneyBn(summary.totalPaid)}</td>
              <td class="r" style="color:#dc2626;">${formatMoneyBn(summary.totalDue)}</td>
            </tr>
          </tfoot>
        </table>
        <div class="sigs">
          <div class="sig-line">${resolvedClassTeacher}<br/><small>শ্রেণি শিক্ষক (${clsLabel})</small></div>
          <div class="sig-line">অফিস সহকারী / হিসাবরক্ষক<br/><small>${schoolInfo?.school_name_bn || 'মগড়া পালস্‌ ইউনিয়ন উচ্চ বিদ্যালয়'}</small></div>
          <div class="sig-line">${schoolInfo?.headTeacher || 'মুহাম্মদ শফিকুল ইসলাম'}<br/><small>প্রধান শিক্ষক</small></div>
        </div>
      </body>
      </html>
    `);
    w.document.close();
  };

  const handlePrintSingleStudentLedger = (row) => {
    if (!row) return;
    const w = window.open('', '_blank', 'width=900,height=1050');
    if (!w) {
      alert('পপ-আপ ব্লক করা থাকলে ব্রাউজার সেটিংস থেকে অনুমতি দিন।');
      return;
    }
    const stu = row.student;
    const clsDigit = normClassDigit(stu.class_name || ledgerClass) || '8';
    const classOrd = `${getClassOrdinalBn(clsDigit)} শ্রেণি`;
    const isSSCStu = clsDigit === '9' || clsDigit === '10';
    const deptRaw = getStudentDepartment ? getStudentDepartment(stu) : (stu.group || stu.department || '');
    const formattedGroup = isSSCStu
      ? (deptRaw && (String(deptRaw).includes('বিভাগ') || String(deptRaw).includes('শাখা')) ? deptRaw : `${deptRaw || 'বিজ্ঞান'} বিভাগ`)
      : (stu.section ? `${stu.section} শাখা` : 'সাধারণ');
    const yrLabel = selectedSessionYear === 'all' ? 'সকল শিক্ষাবর্ষ' : `${toBnNum(selectedSessionYear)} শিক্ষাবর্ষ`;
    const todayBn = formatFullDateBn(new Date().toISOString().slice(0, 10));

    const ctObj = classTeachers?.[clsDigit];
    const teacherName = ctObj?.teacher_name || 'শ্রেণি শিক্ষক';
    const teacherTitle = `শ্রেণি শিক্ষক (${classOrd})`;

    const paidMonthSummary = row.months
      .map((m, idx) => (m.hasPaid ? `${LEDGER_MONTH_SHORT[idx]} (${m.isFree && m.totalAmount === 0 ? 'ফ্রি' : formatMoneyBn(m.totalAmount)})` : null))
      .filter(Boolean)
      .join(', ');
    const unpaidMonthList = row.months
      .map((m, idx) => (!m.hasPaid ? LEDGER_MONTH_SHORT[idx] : null))
      .filter(Boolean);

    const timelineHtml = row.timeline.map((tx, idx) => {
      const itemList = (tx.items || [])
        .map(it => `${it.name || it.label}: <b>${formatMoneyBn(it.original_amount ?? it.amount)}</b>`)
        .join(' • ');
      return `
        <tr>
          <td class="c">${toBnNum(idx + 1)}</td>
          <td class="c" style="white-space:nowrap;">${formatFullDateBn(tx.date)}</td>
          <td class="c" style="font-family:monospace;font-size:10px;">${tx.receipt_no || '—'}</td>
          <td>${itemList || '—'}${tx.prevDueAdded > 0 ? `<div style="color:#b45309;font-size:9.5px;font-weight:700;margin-top:2px;">↳ পূর্বের বকেয়া সমন্বয় অন্তর্ভুক্ত: ${formatMoneyBn(tx.prevDueAdded)}</div>` : ''}</td>
          <td class="c">${tx.methodBn}</td>
          <td class="r">${formatMoneyBn(tx.ownGross)}</td>
          <td class="r">${tx.discount > 0 ? formatMoneyBn(tx.discount) : '০'}</td>
          <td class="r" style="color:#047857;font-weight:800;">${formatMoneyBn(tx.paid_amount)}</td>
          <td class="r" style="color:${tx.runningDueAfter > 0 ? '#dc2626' : '#16a34a'};font-weight:800;">${formatMoneyBn(tx.runningDueAfter)}</td>
        </tr>
      `;
    }).join('');

    const schoolNameBn = schoolInfo?.nameBn || schoolInfo?.school_name_bn || 'মগড়া পালস্ ইউনিয়ন উচ্চ বিদ্যালয়';
    const schoolNameEn = schoolInfo?.nameEn || 'MAGRA PALSH UNION HIGH SCHOOL';
    const schoolEiin = schoolInfo?.eiin || '114290';

    w.document.write(`
      <!DOCTYPE html>
      <html lang="bn">
      <head>
        <meta charset="UTF-8" />
        <title>একক শিক্ষার্থী ফি হিসাব — ${stu.name_bn || stu.name}</title>
        <style>
          @page { size: A4 portrait; margin: 10mm 11mm; }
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
            font-family: 'SolaimanLipi', 'Nikosh', 'Kalpurush', 'Hind Siliguri', Arial, sans-serif;
            font-size: 11.5px;
          }
          .no-print {
            position: sticky;
            top: 0;
            z-index: 9999;
            background: #ecfdf5;
            border-bottom: 2px solid #059669;
            padding: 9px 16px;
            margin-bottom: 12px;
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 10px;
          }
          .btn {
            background: #047857;
            color: #fff;
            border: none;
            padding: 6px 14px;
            border-radius: 6px;
            font-weight: 700;
            cursor: pointer;
            font-size: 12px;
            margin-left: 6px;
          }
          .sheet-wrap {
            width: 100%;
            max-width: 190mm;
            margin: 0 auto;
            padding: 4px 2px;
          }
          .slip-header {
            display: flex;
            align-items: center;
            gap: 14px;
            margin-bottom: 6px;
          }
          .slip-logo {
            width: 58px;
            height: 58px;
            object-fit: contain;
            flex-shrink: 0;
          }
          .slip-header-titles {
            flex: 1;
            text-align: center;
          }
          .slip-header-titles h2 {
            margin: 0;
            font-size: 21px;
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
            margin: 8px 0 12px;
          }
          .slip-title-pill {
            border: 1.5px solid #059669;
            border-radius: 8px;
            background: #f0fdf4;
            text-align: center;
            padding: 6px 0;
            margin-bottom: 12px;
          }
          .slip-title-pill span {
            color: #047857;
            font-weight: 800;
            font-size: 13px;
            letter-spacing: 0.3px;
          }
          .slip-meta-card {
            border: 1.2px solid #cbd5e1;
            border-radius: 8px;
            background: #f8fafc;
            padding: 9px 14px;
            margin-bottom: 12px;
            display: flex;
            flex-direction: column;
            gap: 6px;
            font-size: 11.5px;
          }
          .meta-row {
            display: flex;
            justify-content: space-between;
            align-items: center;
            width: 100%;
          }
          .meta-mono { font-family: monospace; font-weight: 700; color: #0369a1; }
          table { width: 100%; border-collapse: collapse; font-size: 10.5px; margin-bottom: 12px; }
          th, td { border: 1px solid #94a3b8; padding: 5px 6px; vertical-align: middle; }
          th { background: #f0fdf4; color: #064e3b; font-weight: 800; text-align: center; }
          .c { text-align: center; }
          .r { text-align: right; white-space: nowrap; }
          .status-box {
            border: 1px solid #cbd5e1;
            border-radius: 8px;
            padding: 8px 12px;
            margin-bottom: 12px;
            background: #f8fafc;
            font-size: 11px;
            line-height: 1.5;
          }
          .sum-bar { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin-bottom: 24px; }
          .sum-box { border: 1.2px solid #cbd5e1; border-radius: 6px; padding: 8px; text-align: center; font-size: 11.5px; }
          .sigs { display: flex; justify-content: space-between; align-items: flex-end; margin-top: 32px; padding: 0 12px; }
          .sig-col { text-align: center; width: 175px; font-size: 10.5px; color: #334155; line-height: 1.35; }
          .sig-line { border-top: 1.2px dashed #64748b; margin-bottom: 5px; }
          @media print {
            .no-print { display: none !important; }
            .sheet-wrap { padding: 0; }
          }
        </style>
      </head>
      <body>
        <div class="no-print">
          <span>🖨️ <b>A4 Portrait</b> মোডে প্রিন্ট বা Save as PDF নির্বাচন করুন।</span>
          <div>
            <button class="btn" onclick="window.print()">🖨️ প্রিন্ট করুন</button>
            <button class="btn" style="background:#0284c7;" onclick="window.print()">📥 PDF হিসেবে সংরক্ষণ</button>
            <button class="btn" style="background:#475569;" onclick="window.close()">✕ বন্ধ করুন</button>
          </div>
        </div>
        <div class="sheet-wrap">
          <div class="slip-header">
            <img src="${schoolLogo}" class="slip-logo" alt="Logo" />
            <div class="slip-header-titles">
              <h2>${schoolNameBn}</h2>
              <h4>${schoolNameEn} • EIIN: ${schoolEiin}</h4>
              <p>ডাকঘরঃ মগড়া, উপজেলাঃ কালিহাতি, জেলাঃ টাঙ্গাইল - স্থাপিত: ১৯৪৬</p>
            </div>
          </div>

          <div class="slip-green-line"></div>

          <div class="slip-title-pill">
            <span>একক শিক্ষার্থীর বাৎসরিক ফি আদায় ও বকেয়া হিসাব বিবরণী (${yrLabel})</span>
          </div>

          <div class="slip-meta-card">
            <div class="meta-row">
              <div><b>শিক্ষার্থীর নাম:</b> <span style="font-size:12.5px;font-weight:800;">${stu.name_bn || stu.name}</span></div>
              <div><b>তারিখ:</b> ${todayBn} খ্রি.</div>
            </div>
            <div class="meta-row">
              <div><b>শ্রেণি:</b> ${classOrd} • <b>শাখা/বিভাগ:</b> ${formattedGroup}</div>
              <div><b>রোল নম্বর:</b> <span style="font-weight:800;">${toBnNum(row.rollNum)}</span> • <b>Student ID:</b> <span class="meta-mono">${stu.student_id || stu.id || '—'}</span></div>
            </div>
            <div class="meta-row">
              <div><b>পিতা / অভিভাবক:</b> ${stu.guardian_name_bn || stu.father_name || stu.father_name_bn || '—'}</div>
              <div><b>মোট রসিদ:</b> ${toBnNum(row.receiptCount)} টি</div>
            </div>
          </div>

          <table>
            <thead>
              <tr>
                <th style="width:28px;">ক্র.</th>
                <th style="width:72px;">তারিখ</th>
                <th style="width:115px;">রসিদ নং</th>
                <th>খাতভিত্তিক বিস্তারিত</th>
                <th style="width:52px;">মাধ্যম</th>
                <th style="width:65px;">চলতি বিল</th>
                <th style="width:54px;">মওকুফ</th>
                <th style="width:68px;">জমা</th>
                <th style="width:68px;">চলমান বকেয়া</th>
              </tr>
            </thead>
            <tbody>
              ${timelineHtml || '<tr><td colspan="9" class="c">কোনো আদায় পাওয়া যায়নি</td></tr>'}
            </tbody>
          </table>

          <div class="status-box">
            <div><b style="color:#047857;">✅ পরিশোধিত মাসসমূহ:</b> ${paidMonthSummary || 'এখনো কোনো মাসের বেতন আদায় হয়নি'}</div>
            <div style="margin-top:3px;"><b style="color:#b91c1c;">⏳ বাকি থাকা মাসসমূহ (${toBnNum(unpaidMonthList.length)}টি):</b> ${unpaidMonthList.length > 0 ? unpaidMonthList.join(', ') : 'কোনো মাস বাকি নেই'}</div>
          </div>

          <div class="sum-bar">
            <div class="sum-box"><div>মোট ধার্য</div><b>${formatMoneyBn(row.totalNetOwnCharge)}</b></div>
            <div class="sum-box"><div>মোট মওকুফ</div><b>${formatMoneyBn(row.totalDiscount)}</b></div>
            <div class="sum-box" style="background:#ecfdf5;"><div>সর্বমোট আদায়</div><b style="color:#047857;">${formatMoneyBn(row.totalPaid)}</b></div>
            <div class="sum-box" style="background:${row.balanceDue > 0 ? '#fef2f2' : '#f0fdf4'};"><div>অবশিষ্ট বকেয়া</div><b style="color:${row.balanceDue > 0 ? '#dc2626' : '#16a34a'};">${formatMoneyBn(row.balanceDue)}</b></div>
          </div>

          <div class="sigs">
            <div class="sig-col">
              <div class="sig-line"></div>
              <b>${teacherName}</b><br/>
              <span style="color:#047857;font-weight:700;">${teacherTitle}</span><br/>
              <small>শ্রেণি শিক্ষকের স্বাক্ষর</small>
            </div>
            <div class="sig-col">
              <div class="sig-line"></div>
              <b>${schoolInfo?.headTeacher || 'মুহাম্মদ শফিকুল ইসলাম'}</b><br/>
              <span style="color:#047857;font-weight:700;">প্রধান শিক্ষক</span><br/>
              <small>${schoolNameBn}</small>
            </div>
          </div>
        </div>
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

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {/* Header & Controls */}
      <div style={{
        background: '#ffffff',
        borderRadius: '12px',
        border: '1px solid #cbd5e1',
        padding: '16px 20px',
        boxShadow: '0 2px 6px rgba(0,0,0,0.04)'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '14px' }}>
          <div>
            <h3 style={{ margin: '0 0 4px', fontSize: '17px', fontWeight: 800, color: '#047857' }}>
              📒 শ্রেণিভিত্তিক ১২ মাসের ফি আদায় কলামনার খাতা (Columnar Fee Register)
            </h3>
            <p style={{ margin: 0, fontSize: '12.5px', color: '#64748b' }}>
              প্রতি শিক্ষার্থীর সারা বছরের ১২ মাসের আদায়, তারিখ, মাধ্যম, অন্যান্য খাত এবং পূর্বের বকেয়া ও পরবর্তী আদায় একনজরে দেখুন।
            </p>
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
            <button
              type="button"
              onClick={() => setViewMode('columnar')}
              style={{
                background: viewMode === 'columnar' ? '#047857' : '#f1f5f9',
                color: viewMode === 'columnar' ? '#ffffff' : '#334155',
                border: viewMode === 'columnar' ? '1.5px solid #047857' : '1px solid #cbd5e1',
                padding: '7px 14px', borderRadius: '8px', fontSize: '12.5px', fontWeight: 800,
                cursor: 'pointer'
              }}
            >
              📊 সকল শিক্ষার্থী (কলামনার)
            </button>
            <button
              type="button"
              onClick={() => setViewMode('single')}
              style={{
                background: viewMode === 'single' ? '#0284c7' : '#eff6ff',
                color: viewMode === 'single' ? '#ffffff' : '#0369a1',
                border: viewMode === 'single' ? '1.5px solid #0284c7' : '1px solid #93c5fd',
                padding: '7px 14px', borderRadius: '8px', fontSize: '12.5px', fontWeight: 800,
                cursor: 'pointer'
              }}
            >
              👤 একক শিক্ষার্থী হিসাব (রোল সার্চ)
            </button>
            <button
              type="button"
              onClick={handlePrintColumnarRegister}
              style={{
                background: '#065f46', color: '#ffffff', border: 'none',
                padding: '8px 16px', borderRadius: '8px', fontSize: '12.5px', fontWeight: 800,
                cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '6px'
              }}
            >
              🖨️ কলামনার খাতা প্রিন্ট / PDF
            </button>
          </div>
        </div>

        {/* Dedicated Roll Number Search Bar (Works like Fee Collection & Opens Single-Student Page) */}
        <form
          onSubmit={handleSearchRollInLedger}
          style={{
            background: '#f0fdf4',
            border: '1.5px solid #86efac',
            borderRadius: '10px',
            padding: '10px 14px',
            marginBottom: '12px',
            display: 'flex',
            flexWrap: 'wrap',
            gap: '8px',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center', flex: 1 }}>
            <span style={{ fontSize: '12.5px', fontWeight: 800, color: '#065f46', whiteSpace: 'nowrap' }}>
              🔍 রোল নম্বর দিয়ে একক শিক্ষার্থীর জমা ও বাকি দেখুন:
            </span>
            <input
              type="text"
              value={rollSearchInput}
              onChange={e => setRollSearchInput(e.target.value)}
              placeholder={`রোল লিখুন (${getClassOrdinalBn(ledgerClass)} শ্রেণি, যেমন: ১ বা 1)`}
              style={{ padding: '6px 12px', borderRadius: '6px', border: '1.5px solid #059669', fontSize: '12.5px', fontWeight: 700, minWidth: '210px', background: '#ffffff' }}
            />
            <button
              type="submit"
              style={{
                background: '#047857', color: '#ffffff', border: 'none',
                padding: '7px 14px', borderRadius: '6px', fontSize: '12.5px', fontWeight: 800, cursor: 'pointer'
              }}
            >
              🔍 রোল খুঁজুন
            </button>
            <select
              value={selectedSingleRow ? getRowStuKey(selectedSingleRow) : ''}
              onChange={e => {
                setSingleStudentKey(e.target.value);
                setViewMode('single');
                setRollSearchFeedback(null);
              }}
              aria-label="একক শিক্ষার্থী তালিকা"
              style={{ padding: '6px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px', fontWeight: 700, background: '#ffffff', minWidth: '210px' }}
            >
              {allRowsForClass.map(r => {
                const k = getRowStuKey(r);
                return (
                  <option key={k} value={k}>
                    রোল {toBnNum(r.rollNum)} — {r.student.name_bn || r.student.name}
                    {r.balanceDue > 0 ? ` (বকেয়া: ${formatMoneyBn(r.balanceDue)})` : r.totalPaid > 0 ? ` (জমা: ${formatMoneyBn(r.totalPaid)})` : ''}
                  </option>
                );
              })}
            </select>
          </div>
          {rollSearchFeedback && (
            <div style={{
              fontSize: '12px',
              fontWeight: 700,
              color: rollSearchFeedback.type === 'success' ? '#047857' : '#dc2626'
            }}>
              {rollSearchFeedback.text}
            </div>
          )}
        </form>

        {/* Class Buttons & Filters */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            {['6', '7', '8', '9', '10'].map(cls => {
              const disabled = isCoAdmin && assignedClass && assignedClass !== cls;
              const isAct = ledgerClass === cls;
              return (
                <button
                  key={cls}
                  type="button"
                  disabled={disabled}
                  onClick={() => { setLedgerClass(cls); setLedgerGroup('all'); }}
                  style={{
                    padding: '6px 14px',
                    borderRadius: '8px',
                    border: isAct ? '1.5px solid #047857' : '1px solid #cbd5e1',
                    background: isAct ? '#047857' : (disabled ? '#f1f5f9' : '#ffffff'),
                    color: isAct ? '#ffffff' : (disabled ? '#94a3b8' : '#334155'),
                    fontWeight: 700,
                    fontSize: '12.5px',
                    cursor: disabled ? 'not-allowed' : 'pointer'
                  }}
                >
                  {getClassOrdinalBn(cls)} শ্রেণি
                </button>
              );
            })}
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
            {isSSC ? (
              <select
                value={ledgerGroup}
                onChange={e => setLedgerGroup(e.target.value)}
                style={{ padding: '6px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px', fontWeight: 600 }}
              >
                <option value="all">সকল বিভাগ</option>
                <option value="science">বিজ্ঞান বিভাগ</option>
                <option value="humanities">মানবিক বিভাগ</option>
                <option value="business">ব্যবসায় শিক্ষা শাখা</option>
              </select>
            ) : sectionOptions.length > 1 && (
              <select
                value={ledgerGroup}
                onChange={e => setLedgerGroup(e.target.value)}
                style={{ padding: '6px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px', fontWeight: 600 }}
              >
                <option value="all">সকল শাখা</option>
                {sectionOptions.map(sec => <option key={sec} value={sec}>{sec} শাখা</option>)}
              </select>
            )}

            {viewMode === 'columnar' && (
              <>
                <select
                  value={statusFilter}
                  onChange={e => setStatusFilter(e.target.value)}
                  style={{ padding: '6px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px', fontWeight: 600 }}
                >
                  <option value="all">সকল শিক্ষার্থী ({toBnNum(allRowsForClass.length)})</option>
                  <option value="paid">আদায় হয়েছে ({toBnNum(allRowsForClass.filter(r => r.totalPaid > 0).length)})</option>
                  <option value="due">বকেয়া আছে ({toBnNum(allRowsForClass.filter(r => r.balanceDue > 0).length)})</option>
                  <option value="unpaid">কোনো আদায় নেই ({toBnNum(allRowsForClass.filter(r => r.receiptCount === 0).length)})</option>
                </select>

                <input
                  type="text"
                  placeholder="🔍 নাম বা রোল লিখুন..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  style={{ padding: '6px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px', minWidth: '185px' }}
                />
              </>
            )}
          </div>
        </div>

        {/* Summary Strip */}
        {viewMode === 'columnar' && (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
            gap: '10px',
            marginTop: '14px'
          }}>
            <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '10px 12px' }}>
              <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 700 }}>শিক্ষার্থী সংখ্যা</div>
              <div style={{ fontSize: '18px', fontWeight: 900, color: '#0f172a' }}>{toBnNum(summary.count)} জন</div>
            </div>
            <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '10px 12px' }}>
              <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 700 }}>মোট ধার্য (নিট বিল)</div>
              <div style={{ fontSize: '18px', fontWeight: 900, color: '#1e293b' }}>{formatMoneyBn(summary.totalNetOwnCharge)}</div>
            </div>
            <div style={{ background: '#ecfdf5', border: '1px solid #86efac', borderRadius: '8px', padding: '10px 12px' }}>
              <div style={{ fontSize: '11px', color: '#065f46', fontWeight: 700 }}>সর্বমোট আদায়কৃত</div>
              <div style={{ fontSize: '18px', fontWeight: 900, color: '#047857' }}>{formatMoneyBn(summary.totalPaid)}</div>
            </div>
            <div style={{ background: summary.totalDue > 0 ? '#fef2f2' : '#f0fdf4', border: `1px solid ${summary.totalDue > 0 ? '#fca5a5' : '#86efac'}`, borderRadius: '8px', padding: '10px 12px' }}>
              <div style={{ fontSize: '11px', color: summary.totalDue > 0 ? '#991b1b' : '#166534', fontWeight: 700 }}>অবশিষ্ট মোট বকেয়া</div>
              <div style={{ fontSize: '18px', fontWeight: 900, color: summary.totalDue > 0 ? '#dc2626' : '#16a34a' }}>{formatMoneyBn(summary.totalDue)}</div>
            </div>
          </div>
        )}
      </div>

      {/* ========================================================= */}
      {/* VIEW A: SINGLE STUDENT ACCOUNT PAGE (ONE-BY-ONE)          */}
      {/* ========================================================= */}
      {viewMode === 'single' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {!selectedSingleRow ? (
            <div style={{ background: '#fff', borderRadius: '12px', border: '1px solid #cbd5e1', padding: '32px', textAlign: 'center', color: '#64748b', fontWeight: 700 }}>
              নির্বাচিত শ্রেণিতে কোনো শিক্ষার্থী পাওয়া যায়নি।
            </div>
          ) : (
            <>
              {/* Student Profile & Balance Header */}
              <div style={{
                background: '#ffffff',
                borderRadius: '12px',
                border: '1.5px solid #059669',
                padding: '18px 20px',
                boxShadow: '0 3px 10px rgba(4,120,87,0.08)'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px', marginBottom: '14px' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                      <span style={{ background: '#047857', color: '#fff', padding: '2px 9px', borderRadius: '6px', fontSize: '12px', fontWeight: 800 }}>
                        রোল: {toBnNum(selectedSingleRow.rollNum)}
                      </span>
                      <h3 style={{ margin: 0, fontSize: '19px', fontWeight: 900, color: '#0f172a' }}>
                        {selectedSingleRow.student.name_bn || selectedSingleRow.student.name}
                      </h3>
                      {singleStudentHeadBreakdown.isFreeStu && (
                        <span style={{ background: '#dcfce7', color: '#166534', padding: '2px 8px', borderRadius: '12px', fontSize: '11px', fontWeight: 800 }}>
                          🎁 উপবৃত্তি/বৃত্তি প্রাপ্ত (মাসিক বেতন ফ্রি)
                        </span>
                      )}
                    </div>
                    <div style={{ fontSize: '12.5px', color: '#475569', marginTop: '4px' }}>
                      শ্রেণি: <b>{getClassOrdinalBn(selectedSingleRow.student.class_name)}</b> •
                      আইডি: <b>{selectedSingleRow.student.student_id || selectedSingleRow.student.id}</b> •
                      পিতা/অভিভাবক: <b>{selectedSingleRow.student.guardian_name_bn || selectedSingleRow.student.father_name || selectedSingleRow.student.father_name_bn || '—'}</b>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' }}>
                    <button
                      type="button"
                      disabled={selectedSingleIndex <= 0}
                      onClick={() => {
                        if (selectedSingleIndex > 0) {
                          setSingleStudentKey(getRowStuKey(allRowsForClass[selectedSingleIndex - 1]));
                          setRollSearchFeedback(null);
                        }
                      }}
                      style={{
                        background: '#f8fafc', border: '1px solid #cbd5e1', color: selectedSingleIndex <= 0 ? '#94a3b8' : '#334155',
                        padding: '6px 10px', borderRadius: '6px', fontSize: '12px', fontWeight: 700,
                        cursor: selectedSingleIndex <= 0 ? 'not-allowed' : 'pointer'
                      }}
                    >
                      ◀ পূর্ববর্তী রোল
                    </button>
                    <button
                      type="button"
                      disabled={selectedSingleIndex < 0 || selectedSingleIndex >= allRowsForClass.length - 1}
                      onClick={() => {
                        if (selectedSingleIndex >= 0 && selectedSingleIndex < allRowsForClass.length - 1) {
                          setSingleStudentKey(getRowStuKey(allRowsForClass[selectedSingleIndex + 1]));
                          setRollSearchFeedback(null);
                        }
                      }}
                      style={{
                        background: '#f8fafc', border: '1px solid #cbd5e1', color: (selectedSingleIndex < 0 || selectedSingleIndex >= allRowsForClass.length - 1) ? '#94a3b8' : '#334155',
                        padding: '6px 10px', borderRadius: '6px', fontSize: '12px', fontWeight: 700,
                        cursor: (selectedSingleIndex < 0 || selectedSingleIndex >= allRowsForClass.length - 1) ? 'not-allowed' : 'pointer'
                      }}
                    >
                      ▶ পরবর্তী রোল
                    </button>
                    <button
                      type="button"
                      onClick={() => handlePrintSingleStudentLedger(selectedSingleRow)}
                      style={{ background: '#0f766e', color: '#fff', border: 'none', padding: '7px 12px', borderRadius: '6px', fontSize: '12px', fontWeight: 800, cursor: 'pointer' }}
                    >
                      🖨️ একক হিসাব প্রিন্ট
                    </button>
                    {onCollectForStudent && (
                      <button
                        type="button"
                        onClick={() => onCollectForStudent(selectedSingleRow.student)}
                        style={{
                          background: selectedSingleRow.balanceDue > 0 ? '#dc2626' : '#047857',
                          color: '#fff', border: 'none', padding: '7px 14px', borderRadius: '6px',
                          fontSize: '12px', fontWeight: 800, cursor: 'pointer'
                        }}
                      >
                        {selectedSingleRow.balanceDue > 0 ? `💰 বকেয়া (${formatMoneyBn(selectedSingleRow.balanceDue)}) ও নতুন ফি আদায়` : '➕ এই শিক্ষার্থীর ফি আদায় করুন'}
                      </button>
                    )}
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(155px, 1fr))', gap: '10px' }}>
                  <div style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '8px', padding: '10px 12px' }}>
                    <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 700 }}>মোট ধার্যকৃত বিল</div>
                    <div style={{ fontSize: '18px', fontWeight: 900 }}>{formatMoneyBn(selectedSingleRow.totalNetOwnCharge)}</div>
                  </div>
                  <div style={{ background: '#fef3c7', border: '1px solid #fde68a', borderRadius: '8px', padding: '10px 12px' }}>
                    <div style={{ fontSize: '11px', color: '#92400e', fontWeight: 700 }}>মোট মওকুফ</div>
                    <div style={{ fontSize: '18px', fontWeight: 900, color: '#b45309' }}>{formatMoneyBn(selectedSingleRow.totalDiscount)}</div>
                  </div>
                  <div style={{ background: '#ecfdf5', border: '1px solid #86efac', borderRadius: '8px', padding: '10px 12px' }}>
                    <div style={{ fontSize: '11px', color: '#065f46', fontWeight: 700 }}>সর্বমোট আদায়কৃত</div>
                    <div style={{ fontSize: '18px', fontWeight: 900, color: '#047857' }}>{formatMoneyBn(selectedSingleRow.totalPaid)}</div>
                  </div>
                  <div style={{ background: selectedSingleRow.balanceDue > 0 ? '#fef2f2' : '#f0fdf4', border: `1.5px solid ${selectedSingleRow.balanceDue > 0 ? '#ef4444' : '#86efac'}`, borderRadius: '8px', padding: '10px 12px' }}>
                    <div style={{ fontSize: '11px', color: selectedSingleRow.balanceDue > 0 ? '#991b1b' : '#166534', fontWeight: 700 }}>রসিদের অবশিষ্ট বকেয়া</div>
                    <div style={{ fontSize: '18px', fontWeight: 900, color: selectedSingleRow.balanceDue > 0 ? '#dc2626' : '#16a34a' }}>{formatMoneyBn(selectedSingleRow.balanceDue)}</div>
                  </div>
                </div>
              </div>

              {/* 12 Months Paid vs Remaining Status Grid */}
              <div style={{ background: '#ffffff', borderRadius: '12px', border: '1px solid #cbd5e1', padding: '16px 20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '12px' }}>
                  <h4 style={{ margin: 0, fontSize: '15px', fontWeight: 800, color: '#047857' }}>
                    📅 ১২ মাসের বেতন আদায় ও বাকি মাসের অবস্থা
                  </h4>
                  <div style={{ fontSize: '12px', fontWeight: 700 }}>
                    <span style={{ color: '#047857', marginRight: '12px' }}>✅ আদায় হয়েছে: {toBnNum(singleStudentHeadBreakdown.paidMonths.length)} মাস</span>
                    <span style={{ color: '#dc2626' }}>⏳ বাকি আছে: {toBnNum(singleStudentHeadBreakdown.unpaidMonths.length)} মাস</span>
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '8px' }}>
                  {LEDGER_MONTHS.map((mName, idx) => {
                    const m = selectedSingleRow.months[idx];
                    const lastE = m.hasPaid ? m.entries[m.entries.length - 1] : null;
                    return (
                      <div
                        key={mName}
                        style={{
                          borderRadius: '8px',
                          padding: '9px 10px',
                          border: m.hasPaid ? (m.hasPartialReceipt ? '1.5px solid #f59e0b' : '1.5px solid #16a34a') : '1px dashed #fca5a5',
                          background: m.hasPaid ? (m.hasPartialReceipt ? '#fffbeb' : '#f0fdf4') : '#fef2f2'
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3px' }}>
                          <b style={{ fontSize: '12.5px', color: m.hasPaid ? '#065f46' : '#991b1b' }}>{mName}</b>
                          <span style={{ fontSize: '10.5px', fontWeight: 800, color: m.hasPaid ? '#047857' : '#dc2626' }}>
                            {m.hasPaid ? (m.hasPartialReceipt ? 'আংশিক' : '✓ আদায়') : 'বাকি'}
                          </span>
                        </div>
                        {m.hasPaid ? (
                          <div style={{ fontSize: '11px', color: '#334155', lineHeight: 1.35 }}>
                            <b style={{ color: '#047857', fontSize: '12.5px' }}>
                              {m.isFree && m.totalAmount === 0 ? 'ফ্রি (৳ ০)' : formatMoneyBn(m.totalAmount)}
                            </b>
                            <div style={{ fontSize: '10px', color: '#64748b' }}>
                              {formatFullDateBn(lastE?.date)} • {lastE?.method}
                            </div>
                          </div>
                        ) : (
                          <div style={{ fontSize: '11px', color: '#b91c1c' }}>
                            {singleStudentHeadBreakdown.isFreeStu
                              ? 'বৃত্তি/উপবৃত্তি ফ্রি (৳ ০)'
                              : `বাকি: ${formatMoneyBn(singleStudentHeadBreakdown.expectedTuitionRate)}`}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Head-wise Collected vs Remaining Heads */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '16px' }}>
                {/* Paid Heads */}
                <div style={{ background: '#ffffff', borderRadius: '12px', border: '1.5px solid #86efac', padding: '16px 18px' }}>
                  <h4 style={{ margin: '0 0 12px', fontSize: '15px', fontWeight: 800, color: '#047857' }}>
                    ✅ যে যে খাতে বিভিন্ন সময় আদায় হয়েছে ({toBnNum(singleStudentHeadBreakdown.paidHeads.length)}টি খাত)
                  </h4>
                  {singleStudentHeadBreakdown.paidHeads.length === 0 ? (
                    <div style={{ fontSize: '12.5px', color: '#64748b', padding: '16px 0' }}>
                      এখনো কোনো খাতে টাকা জমা হয়নি।
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {singleStudentHeadBreakdown.paidHeads.map(h => (
                        <div key={h.id} style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '8px', padding: '10px 12px' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                            <b style={{ fontSize: '13px', color: '#065f46' }}>{h.label}</b>
                            <b style={{ fontSize: '14px', color: '#047857' }}>{formatMoneyBn(h.totalAmount)}</b>
                          </div>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                            {h.entries.map((en, idx) => (
                              <div key={idx} style={{ fontSize: '11px', color: '#475569' }}>
                                • {formatFullDateBn(en.date)} — রসিদ: <span style={{ fontFamily: 'monospace', fontWeight: 700 }}>{en.receiptNo}</span> ({en.method}): <b>{formatMoneyBn(en.amount)}</b>
                                {en.isPartial && <span style={{ color: '#b45309', fontWeight: 700 }}> (আংশিক রসিদ)</span>}
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Remaining / Due Heads */}
                <div style={{ background: '#ffffff', borderRadius: '12px', border: '1.5px solid #fca5a5', padding: '16px 18px' }}>
                  <h4 style={{ margin: '0 0 12px', fontSize: '15px', fontWeight: 800, color: '#b91c1c' }}>
                    ⏳ যে যে খাত ও মাস এখনো বাকি / বকেয়া আছে
                  </h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {selectedSingleRow.balanceDue > 0 && (
                      <div style={{ background: '#fef2f2', border: '1.5px solid #ef4444', borderRadius: '8px', padding: '10px 12px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <b style={{ fontSize: '13px', color: '#991b1b' }}>⚠️ পূর্বের রসিদের অপরিশোধিত বকেয়া</b>
                          <b style={{ fontSize: '15px', color: '#dc2626' }}>{formatMoneyBn(selectedSingleRow.balanceDue)}</b>
                        </div>
                        <div style={{ fontSize: '11px', color: '#7f1d1d', marginTop: '3px' }}>
                          পরবর্তী যেকোনো ফি আদায়ের সময় এই টাকা স্বয়ংক্রিয়ভাবে যুক্ত হয়ে যাবে।
                        </div>
                      </div>
                    )}

                    {singleStudentHeadBreakdown.unpaidMonths.length > 0 && (
                      <div style={{ background: '#fffbeb', border: '1px solid #fde68a', borderRadius: '8px', padding: '10px 12px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                          <b style={{ fontSize: '13px', color: '#92400e' }}>
                            📅 বাকি থাকা মাসিক বেতন ({toBnNum(singleStudentHeadBreakdown.unpaidMonths.length)} মাস)
                          </b>
                          <b style={{ fontSize: '13.5px', color: '#b45309' }}>
                            {singleStudentHeadBreakdown.isFreeStu
                              ? 'ফ্রি (৳ ০)'
                              : formatMoneyBn(singleStudentHeadBreakdown.unpaidMonths.length * singleStudentHeadBreakdown.expectedTuitionRate)}
                          </b>
                        </div>
                        <div style={{ fontSize: '11.5px', color: '#78350f', lineHeight: 1.4 }}>
                          {singleStudentHeadBreakdown.unpaidMonths.map(um => um.shortName).join(', ')}
                        </div>
                      </div>
                    )}

                    {singleStudentHeadBreakdown.pendingHeads.map(ph => (
                      <div key={ph.id} style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '8px', padding: '9px 12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <b style={{ fontSize: '13px', color: '#991b1b' }}>{ph.label}</b>
                          <div style={{ fontSize: '11px', color: '#7f1d1d' }}>এই শিক্ষাবর্ষে এখনো আদায় হয়নি</div>
                        </div>
                        <b style={{ fontSize: '13.5px', color: '#dc2626' }}>{formatMoneyBn(ph.expectedRate)}</b>
                      </div>
                    ))}

                    {selectedSingleRow.balanceDue === 0 && singleStudentHeadBreakdown.unpaidMonths.length === 0 && singleStudentHeadBreakdown.pendingHeads.length === 0 && (
                      <div style={{ background: '#f0fdf4', border: '1px solid #86efac', borderRadius: '8px', padding: '14px', textAlign: 'center', color: '#166534', fontWeight: 800, fontSize: '13px' }}>
                        ✓ এই শিক্ষার্থীর কোনো খাত বা মাসের ফি বাকি নেই!
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Chronological Receipts List for this Student */}
              <div style={{ background: '#ffffff', borderRadius: '12px', border: '1px solid #cbd5e1', padding: '16px 20px' }}>
                <h4 style={{ margin: '0 0 12px', fontSize: '15px', fontWeight: 800, color: '#0f172a' }}>
                  🧾 বিভিন্ন সময়ে আদায়কৃত সকল রসিদের তালিকা ({toBnNum(selectedSingleRow.timeline.length)}টি রসিদ)
                </h4>
                <div style={{ overflowX: 'auto', border: '1px solid #cbd5e1', borderRadius: '8px' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
                    <thead>
                      <tr style={{ background: '#f0fdf4', borderBottom: '1.5px solid #86efac' }}>
                        <th style={{ padding: '8px', textAlign: 'center' }}>ক্র.</th>
                        <th style={{ padding: '8px', textAlign: 'center' }}>তারিখ</th>
                        <th style={{ padding: '8px', textAlign: 'center' }}>রসিদ নং</th>
                        <th style={{ padding: '8px', textAlign: 'left' }}>খাতভিত্তিক বিস্তারিত</th>
                        <th style={{ padding: '8px', textAlign: 'center' }}>মাধ্যম</th>
                        <th style={{ padding: '8px', textAlign: 'right' }}>চলতি ফি</th>
                        <th style={{ padding: '8px', textAlign: 'right' }}>মওকুফ</th>
                        <th style={{ padding: '8px', textAlign: 'right' }}>জমা</th>
                        <th style={{ padding: '8px', textAlign: 'right' }}>রসিদ শেষে বকেয়া</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedSingleRow.timeline.length === 0 ? (
                        <tr>
                          <td colSpan={9} style={{ padding: '20px', textAlign: 'center', color: '#64748b' }}>
                            এই শিক্ষাবর্ষে এই শিক্ষার্থীর নামে এখনো কোনো আদায় হয়নি।
                          </td>
                        </tr>
                      ) : (
                        selectedSingleRow.timeline.map((tx, idx) => (
                          <tr key={tx.id || idx} style={{ borderBottom: '1px solid #e2e8f0' }}>
                            <td style={{ padding: '8px', textAlign: 'center', fontWeight: 700 }}>{toBnNum(idx + 1)}</td>
                            <td style={{ padding: '8px', textAlign: 'center', whiteSpace: 'nowrap' }}>{formatFullDateBn(tx.date)}</td>
                            <td style={{ padding: '8px', textAlign: 'center', fontFamily: 'monospace', fontWeight: 700 }}>{tx.receipt_no || '—'}</td>
                            <td style={{ padding: '8px' }}>
                              {(tx.items || []).map((it, i) => (
                                <span key={i} style={{ display: 'inline-block', background: '#f1f5f9', padding: '2px 6px', borderRadius: '4px', marginRight: '4px', marginBottom: '3px', fontSize: '11px' }}>
                                  {it.name || it.label}: <b>{formatMoneyBn(it.original_amount ?? it.amount)}</b>
                                </span>
                              ))}
                              {tx.prevDueAdded > 0 && (
                                <div style={{ fontSize: '11px', color: '#b45309', fontWeight: 700, marginTop: '2px' }}>
                                  ↳ পূর্বের বকেয়া সমন্বয় যুক্ত হয়েছে: {formatMoneyBn(tx.prevDueAdded)}
                                </div>
                              )}
                            </td>
                            <td style={{ padding: '8px', textAlign: 'center', fontWeight: 700 }}>{tx.methodBn}</td>
                            <td style={{ padding: '8px', textAlign: 'right' }}>{formatMoneyBn(tx.ownGross)}</td>
                            <td style={{ padding: '8px', textAlign: 'right', color: '#b45309' }}>{tx.discount > 0 ? formatMoneyBn(tx.discount) : '০'}</td>
                            <td style={{ padding: '8px', textAlign: 'right', fontWeight: 900, color: '#047857' }}>{formatMoneyBn(tx.paid_amount)}</td>
                            <td style={{ padding: '8px', textAlign: 'right', fontWeight: 800, color: tx.runningDueAfter > 0 ? '#dc2626' : '#16a34a' }}>
                              {formatMoneyBn(tx.runningDueAfter)}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* ========================================================= */}
      {/* VIEW B: ALL STUDENTS COLUMNAR 12-MONTH TABLE (EXISTING)   */}
      {/* ========================================================= */}
      {viewMode === 'columnar' && (
      <div style={{
        background: '#ffffff',
        borderRadius: '12px',
        border: '1px solid #cbd5e1',
        overflowX: 'auto',
        boxShadow: '0 2px 6px rgba(0,0,0,0.04)'
      }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11.5px' }}>
          <thead>
            <tr style={{ background: '#f0fdf4', borderBottom: '2px solid #86efac' }}>
              <th style={{ padding: '9px 8px', textAlign: 'center', position: 'sticky', left: 0, zIndex: 2, background: '#f0fdf4', borderRight: '1px solid #cbd5e1', minWidth: '48px' }}>রোল</th>
              <th style={{ padding: '9px 10px', textAlign: 'left', position: 'sticky', left: '48px', zIndex: 2, background: '#f0fdf4', borderRight: '2px solid #86efac', minWidth: '175px' }}>শিক্ষার্থীর নাম</th>
              {LEDGER_MONTH_SHORT.map((m, idx) => (
                <th key={idx} style={{ padding: '8px 6px', textAlign: 'center', minWidth: '78px', borderRight: '1px solid #e2e8f0', color: '#065f46', fontWeight: 800 }}>
                  {m}
                </th>
              ))}
              <th style={{ padding: '8px 8px', textAlign: 'right', minWidth: '76px', borderRight: '1px solid #e2e8f0' }}>ভর্তি/সেশন</th>
              <th style={{ padding: '8px 8px', textAlign: 'right', minWidth: '68px', borderRight: '1px solid #e2e8f0' }}>পরীক্ষা</th>
              <th style={{ padding: '8px 8px', textAlign: 'right', minWidth: '72px', borderRight: '1px solid #e2e8f0' }}>অন্যান্য</th>
              <th style={{ padding: '8px 8px', textAlign: 'right', minWidth: '78px', borderRight: '1px solid #e2e8f0' }}>মোট ধার্য</th>
              <th style={{ padding: '8px 8px', textAlign: 'right', minWidth: '84px', borderRight: '1px solid #e2e8f0', background: '#dcfce7', color: '#065f46' }}>মোট আদায়</th>
              <th style={{ padding: '8px 8px', textAlign: 'right', minWidth: '84px', borderRight: '1px solid #e2e8f0', color: '#991b1b' }}>বকেয়া</th>
              <th style={{ padding: '8px 10px', textAlign: 'center', minWidth: '122px' }}>অ্যাকশন</th>
            </tr>
          </thead>
          <tbody>
            {filteredRows.length === 0 ? (
              <tr>
                <td colSpan={21} style={{ padding: '32px', textAlign: 'center', color: '#64748b', fontWeight: 600 }}>
                  নির্বাচিত শ্রেণি ও ফিল্টারে কোনো শিক্ষার্থী পাওয়া যায়নি।
                </td>
              </tr>
            ) : (
              filteredRows.map(row => {
                const stu = row.student;
                const stuKey = stu.student_id || stu.id || `${row.rollNum}`;
                const isFreeStu = Boolean(stu.stipend_status === 'active' || stu.is_stipend || stu.scholarship || stu.is_scholarship);
                return (
                  <tr key={stuKey} style={{ borderBottom: '1px solid #e2e8f0', background: row.balanceDue > 0 ? '#fffbeb' : '#ffffff' }}>
                    <td style={{ padding: '8px 6px', textAlign: 'center', fontWeight: 800, position: 'sticky', left: 0, zIndex: 1, background: row.balanceDue > 0 ? '#fffbeb' : '#ffffff', borderRight: '1px solid #e2e8f0' }}>
                      {toBnNum(row.rollNum)}
                    </td>
                    <td style={{ padding: '8px 10px', position: 'sticky', left: '48px', zIndex: 1, background: row.balanceDue > 0 ? '#fffbeb' : '#ffffff', borderRight: '2px solid #cbd5e1' }}>
                      <button
                        type="button"
                        onClick={() => setActiveTimelineStudentKey(stuKey)}
                        style={{
                          background: 'none', border: 'none', padding: 0, textAlign: 'left',
                          cursor: 'pointer', fontWeight: 800, color: '#0f172a', fontSize: '12px'
                        }}
                        title="বিস্তারিত লেনদেনের ইতিহাস দেখুন"
                      >
                        {stu.name_bn || stu.name}
                      </button>
                      <div style={{ display: 'flex', gap: '4px', alignItems: 'center', marginTop: '2px', flexWrap: 'wrap' }}>
                        {isFreeStu && (
                          <span style={{ fontSize: '9.5px', background: '#dcfce7', color: '#166534', padding: '1px 5px', borderRadius: '4px', fontWeight: 700 }}>
                            উপবৃত্তি/বৃত্তি
                          </span>
                        )}
                        {row.receiptCount > 0 && (
                          <span style={{ fontSize: '9.5px', color: '#64748b' }}>
                            ({toBnNum(row.receiptCount)}টি রসিদ)
                          </span>
                        )}
                      </div>
                    </td>

                    {row.months.map((m, mIdx) => {
                      if (!m.hasPaid) {
                        return (
                          <td key={mIdx} style={{ padding: '6px 4px', textAlign: 'center', color: '#cbd5e1', borderRight: '1px solid #f1f5f9' }}>
                            —
                          </td>
                        );
                      }
                      const lastE = m.entries[m.entries.length - 1];
                      return (
                        <td
                          key={mIdx}
                          onClick={() => setActiveTimelineStudentKey(stuKey)}
                          style={{
                            padding: '5px 4px',
                            textAlign: 'center',
                            cursor: 'pointer',
                            borderRight: '1px solid #e2e8f0',
                            background: m.hasPartialReceipt ? '#fef3c7' : '#f0fdf4'
                          }}
                          title={`রসিদ: ${m.entries.map(e => e.receiptNo).join(', ')}`}
                        >
                          <div style={{ fontWeight: 800, fontSize: '11.5px', color: m.hasPartialReceipt ? '#b45309' : '#047857' }}>
                            {m.isFree && m.totalAmount === 0 ? 'ফ্রি' : `৳${toBnNum(m.totalAmount)}`}
                          </div>
                          <div style={{ fontSize: '9.5px', color: '#475569', lineHeight: 1.15 }}>
                            {formatShortDateBn(lastE?.date)} • {lastE?.method}
                          </div>
                          {m.hasPartialReceipt && (
                            <div style={{ fontSize: '8.5px', color: '#b45309', fontWeight: 700 }}>আংশিক</div>
                          )}
                        </td>
                      );
                    })}

                    <td style={{ padding: '6px 8px', textAlign: 'right', borderRight: '1px solid #f1f5f9', fontWeight: row.sessionAndAdmission > 0 ? 700 : 400, color: row.sessionAndAdmission > 0 ? '#0f172a' : '#94a3b8' }}>
                      {row.sessionAndAdmission > 0 ? toBnNum(row.sessionAndAdmission) : '—'}
                    </td>
                    <td style={{ padding: '6px 8px', textAlign: 'right', borderRight: '1px solid #f1f5f9', fontWeight: row.examFees > 0 ? 700 : 400, color: row.examFees > 0 ? '#0f172a' : '#94a3b8' }}>
                      {row.examFees > 0 ? toBnNum(row.examFees) : '—'}
                    </td>
                    <td style={{ padding: '6px 8px', textAlign: 'right', borderRight: '1px solid #f1f5f9', fontWeight: row.fineAndOther > 0 ? 700 : 400, color: row.fineAndOther > 0 ? '#0f172a' : '#94a3b8' }}>
                      {row.fineAndOther > 0 ? toBnNum(row.fineAndOther) : '—'}
                    </td>
                    <td style={{ padding: '6px 8px', textAlign: 'right', borderRight: '1px solid #e2e8f0', fontWeight: 700 }}>
                      {row.totalNetOwnCharge > 0 ? formatMoneyBn(row.totalNetOwnCharge) : '—'}
                    </td>
                    <td style={{ padding: '6px 8px', textAlign: 'right', borderRight: '1px solid #e2e8f0', fontWeight: 900, color: '#047857', background: row.totalPaid > 0 ? '#ecfdf5' : 'transparent' }}>
                      {row.totalPaid > 0 ? formatMoneyBn(row.totalPaid) : '—'}
                    </td>
                    <td style={{ padding: '6px 8px', textAlign: 'right', borderRight: '1px solid #e2e8f0', fontWeight: 800 }}>
                      {row.balanceDue > 0 ? (
                        <span style={{ background: '#fee2e2', color: '#dc2626', padding: '2px 7px', borderRadius: '6px', fontSize: '11px', fontWeight: 800 }}>
                          {formatMoneyBn(row.balanceDue)}
                        </span>
                      ) : row.receiptCount > 0 ? (
                        <span style={{ color: '#16a34a', fontSize: '11px' }}>✓ ০</span>
                      ) : (
                        <span style={{ color: '#94a3b8' }}>—</span>
                      )}
                    </td>
                    <td style={{ padding: '6px 8px', textAlign: 'center', whiteSpace: 'nowrap' }}>
                      <div style={{ display: 'inline-flex', gap: '4px' }}>
                        <button
                          type="button"
                          onClick={() => setActiveTimelineStudentKey(stuKey)}
                          style={{
                            background: '#f1f5f9', border: '1px solid #cbd5e1', color: '#334155',
                            padding: '4px 7px', borderRadius: '5px', fontSize: '11px', fontWeight: 700, cursor: 'pointer'
                          }}
                          title="তারিখভিত্তিক সব রসিদের ইতিহাস দেখুন"
                        >
                          📋 বিবরণ
                        </button>
                        {onCollectForStudent && (
                          <button
                            type="button"
                            onClick={() => onCollectForStudent(stu)}
                            style={{
                              background: row.balanceDue > 0 ? '#dc2626' : '#047857',
                              border: 'none', color: '#ffffff',
                              padding: '4px 8px', borderRadius: '5px', fontSize: '11px', fontWeight: 700, cursor: 'pointer'
                            }}
                            title={row.balanceDue > 0 ? `পূর্বের বকেয়া ${formatMoneyBn(row.balanceDue)} সহ নতুন ফি আদায় করুন` : 'নতুন ফি আদায় করুন'}
                          >
                            {row.balanceDue > 0 ? '💰 বকেয়া/আদায়' : '➕ আদায়'}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
          {filteredRows.length > 0 && (
            <tfoot>
              <tr style={{ background: '#f8fafc', borderTop: '2px solid #94a3b8', fontWeight: 800 }}>
                <td colSpan={2} style={{ padding: '9px 10px', textAlign: 'right', position: 'sticky', left: 0, background: '#f8fafc', borderRight: '2px solid #cbd5e1' }}>
                  মোট ({toBnNum(summary.count)} জন):
                </td>
                {summary.monthTotals.map((t, idx) => (
                  <td key={idx} style={{ padding: '8px 4px', textAlign: 'center', borderRight: '1px solid #e2e8f0', color: '#047857' }}>
                    {t > 0 ? `৳${toBnNum(t)}` : '০'}
                  </td>
                ))}
                <td style={{ padding: '8px 8px', textAlign: 'right', borderRight: '1px solid #e2e8f0' }}>{toBnNum(summary.totalSession)}</td>
                <td style={{ padding: '8px 8px', textAlign: 'right', borderRight: '1px solid #e2e8f0' }}>{toBnNum(summary.totalExam)}</td>
                <td style={{ padding: '8px 8px', textAlign: 'right', borderRight: '1px solid #e2e8f0' }}>{toBnNum(summary.totalOther)}</td>
                <td style={{ padding: '8px 8px', textAlign: 'right', borderRight: '1px solid #e2e8f0' }}>{formatMoneyBn(summary.totalNetOwnCharge)}</td>
                <td style={{ padding: '8px 8px', textAlign: 'right', borderRight: '1px solid #e2e8f0', color: '#047857', background: '#dcfce7' }}>{formatMoneyBn(summary.totalPaid)}</td>
                <td style={{ padding: '8px 8px', textAlign: 'right', borderRight: '1px solid #e2e8f0', color: '#dc2626' }}>{formatMoneyBn(summary.totalDue)}</td>
                <td />
              </tr>
            </tfoot>
          )}
        </table>
      </div>
      )}

      {/* Student Full Payment Timeline Modal */}
      {activeTimelineRow && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(15, 23, 42, 0.6)', zIndex: 100000,
          display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px'
        }}>
          <div style={{
            background: '#ffffff', borderRadius: '14px', maxWidth: '880px', width: '100%',
            maxHeight: '90vh', overflowY: 'auto', padding: '22px', borderTop: '5px solid #047857',
            boxShadow: '0 20px 30px rgba(0,0,0,0.22)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '10px', marginBottom: '14px' }}>
              <div>
                <h3 style={{ margin: '0 0 4px', fontSize: '18px', fontWeight: 900, color: '#047857' }}>
                  📒 {activeTimelineRow.student.name_bn || activeTimelineRow.student.name} — পূর্ণাঙ্গ আদায় ও বকেয়া বিবরণী
                </h3>
                <div style={{ fontSize: '12.5px', color: '#475569' }}>
                  শ্রেণি: <b>{getClassOrdinalBn(activeTimelineRow.student.class_name)}</b> • রোল: <b>{toBnNum(activeTimelineRow.rollNum)}</b> • আইডি: {activeTimelineRow.student.student_id || activeTimelineRow.student.id}
                </div>
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  type="button"
                  onClick={() => handlePrintSingleStudentLedger(activeTimelineRow)}
                  style={{ background: '#047857', color: '#fff', border: 'none', padding: '6px 12px', borderRadius: '6px', fontSize: '12px', fontWeight: 700, cursor: 'pointer' }}
                >
                  🖨️ একক হিসাব প্রিন্ট
                </button>
                {onCollectForStudent && (
                  <button
                    type="button"
                    onClick={() => {
                      const st = activeTimelineRow.student;
                      setActiveTimelineStudentKey(null);
                      onCollectForStudent(st);
                    }}
                    style={{ background: '#0284c7', color: '#fff', border: 'none', padding: '6px 12px', borderRadius: '6px', fontSize: '12px', fontWeight: 700, cursor: 'pointer' }}
                  >
                    ➕ নতুন ফি আদায় করুন
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setActiveTimelineStudentKey(null)}
                  style={{ background: '#f1f5f9', color: '#334155', border: '1px solid #cbd5e1', padding: '6px 12px', borderRadius: '6px', fontSize: '12px', fontWeight: 700, cursor: 'pointer' }}
                >
                  ✕ বন্ধ
                </button>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '10px', marginBottom: '14px' }}>
              <div style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '8px', padding: '10px' }}>
                <div style={{ fontSize: '11px', color: '#64748b' }}>মোট ধার্যকৃত ফি</div>
                <div style={{ fontSize: '17px', fontWeight: 900 }}>{formatMoneyBn(activeTimelineRow.totalNetOwnCharge)}</div>
              </div>
              <div style={{ background: '#fef3c7', border: '1px solid #fde68a', borderRadius: '8px', padding: '10px' }}>
                <div style={{ fontSize: '11px', color: '#92400e' }}>মোট মওকুফ</div>
                <div style={{ fontSize: '17px', fontWeight: 900, color: '#b45309' }}>{formatMoneyBn(activeTimelineRow.totalDiscount)}</div>
              </div>
              <div style={{ background: '#ecfdf5', border: '1px solid #86efac', borderRadius: '8px', padding: '10px' }}>
                <div style={{ fontSize: '11px', color: '#065f46' }}>সর্বমোট আদায়কৃত</div>
                <div style={{ fontSize: '17px', fontWeight: 900, color: '#047857' }}>{formatMoneyBn(activeTimelineRow.totalPaid)}</div>
              </div>
              <div style={{ background: activeTimelineRow.balanceDue > 0 ? '#fef2f2' : '#f0fdf4', border: `1px solid ${activeTimelineRow.balanceDue > 0 ? '#fca5a5' : '#86efac'}`, borderRadius: '8px', padding: '10px' }}>
                <div style={{ fontSize: '11px', color: activeTimelineRow.balanceDue > 0 ? '#991b1b' : '#166534' }}>অবশিষ্ট বকেয়া</div>
                <div style={{ fontSize: '17px', fontWeight: 900, color: activeTimelineRow.balanceDue > 0 ? '#dc2626' : '#16a34a' }}>{formatMoneyBn(activeTimelineRow.balanceDue)}</div>
              </div>
            </div>

            <div style={{ overflowX: 'auto', border: '1px solid #cbd5e1', borderRadius: '8px' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
                <thead>
                  <tr style={{ background: '#f0fdf4', borderBottom: '1.5px solid #86efac' }}>
                    <th style={{ padding: '8px', textAlign: 'center' }}>ক্র.</th>
                    <th style={{ padding: '8px', textAlign: 'center' }}>তারিখ</th>
                    <th style={{ padding: '8px', textAlign: 'center' }}>রসিদ নং</th>
                    <th style={{ padding: '8px', textAlign: 'left' }}>খাতভিত্তিক বিস্তারিত</th>
                    <th style={{ padding: '8px', textAlign: 'center' }}>মাধ্যম</th>
                    <th style={{ padding: '8px', textAlign: 'right' }}>চলতি ফি</th>
                    <th style={{ padding: '8px', textAlign: 'right' }}>মওকুফ</th>
                    <th style={{ padding: '8px', textAlign: 'right' }}>জমা</th>
                    <th style={{ padding: '8px', textAlign: 'right' }}>রসিদ শেষে বকেয়া</th>
                  </tr>
                </thead>
                <tbody>
                  {activeTimelineRow.timeline.length === 0 ? (
                    <tr>
                      <td colSpan={9} style={{ padding: '20px', textAlign: 'center', color: '#64748b' }}>
                        এই শিক্ষাবর্ষে এই শিক্ষার্থীর নামে এখনো কোনো রসিদ এন্ট্রি হয়নি।
                      </td>
                    </tr>
                  ) : (
                    activeTimelineRow.timeline.map((tx, idx) => (
                      <tr key={tx.id || idx} style={{ borderBottom: '1px solid #e2e8f0' }}>
                        <td style={{ padding: '8px', textAlign: 'center', fontWeight: 700 }}>{toBnNum(idx + 1)}</td>
                        <td style={{ padding: '8px', textAlign: 'center', whiteSpace: 'nowrap' }}>{formatFullDateBn(tx.date)}</td>
                        <td style={{ padding: '8px', textAlign: 'center', fontFamily: 'monospace', fontWeight: 700 }}>{tx.receipt_no || '—'}</td>
                        <td style={{ padding: '8px' }}>
                          {(tx.items || []).map((it, i) => (
                            <span key={i} style={{ display: 'inline-block', background: '#f1f5f9', padding: '2px 6px', borderRadius: '4px', marginRight: '4px', marginBottom: '3px', fontSize: '11px' }}>
                              {it.name || it.label}: <b>{formatMoneyBn(it.original_amount ?? it.amount)}</b>
                            </span>
                          ))}
                          {tx.prevDueAdded > 0 && (
                            <div style={{ fontSize: '11px', color: '#b45309', fontWeight: 700, marginTop: '2px' }}>
                              ↳ পূর্বের বকেয়া সমন্বয় যুক্ত হয়েছে: {formatMoneyBn(tx.prevDueAdded)}
                            </div>
                          )}
                        </td>
                        <td style={{ padding: '8px', textAlign: 'center', fontWeight: 700 }}>{tx.methodBn}</td>
                        <td style={{ padding: '8px', textAlign: 'right' }}>{formatMoneyBn(tx.ownGross)}</td>
                        <td style={{ padding: '8px', textAlign: 'right', color: '#b45309' }}>{tx.discount > 0 ? formatMoneyBn(tx.discount) : '০'}</td>
                        <td style={{ padding: '8px', textAlign: 'right', fontWeight: 900, color: '#047857' }}>{formatMoneyBn(tx.paid_amount)}</td>
                        <td style={{ padding: '8px', textAlign: 'right', fontWeight: 800, color: tx.runningDueAfter > 0 ? '#dc2626' : '#16a34a' }}>
                          {formatMoneyBn(tx.runningDueAfter)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
