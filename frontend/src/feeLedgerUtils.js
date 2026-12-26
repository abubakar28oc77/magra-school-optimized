// Shared Fee Carry-Forward & 12-Month Columnar Ledger Utilities

const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

export const LEDGER_MONTHS = [
  'জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন',
  'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'
];

export const LEDGER_MONTH_SHORT = [
  'জানু', 'ফেব্রু', 'মার্চ', 'এপ্রিল', 'মে', 'জুন',
  'জুলাই', 'আগস্ট', 'সেপ্টে', 'অক্টো', 'নভে', 'ডিসে'
];

export function toBnNum(val) {
  if (val === null || val === undefined || val === '') return '০';
  return String(val).replace(/\d/g, (d) => BN_DIGITS[Number(d)]);
}

export function formatMoneyBn(amount) {
  const num = Number(amount) || 0;
  return `৳ ${toBnNum(num.toLocaleString('en-US'))}`;
}

export function parseRollNum(val) {
  if (val === null || val === undefined) return null;
  const bnMap = { '০': 0, '১': 1, '২': 2, '৩': 3, '৪': 4, '৫': 5, '৬': 6, '৭': 7, '৮': 8, '৯': 9 };
  const converted = String(val).trim().split('').map(ch => (bnMap[ch] !== undefined ? bnMap[ch] : ch)).join('');
  const m = converted.match(/\d+/);
  return m ? parseInt(m[0], 10) : null;
}

export function normClassDigit(val) {
  if (val === null || val === undefined) return '';
  const bnMap = { '০': 0, '১': 1, '২': 2, '৩': 3, '৪': 4, '৫': 5, '৬': 6, '৭': 7, '৮': 8, '৯': 9 };
  const converted = String(val).trim().split('').map(ch => (bnMap[ch] !== undefined ? bnMap[ch] : ch)).join('');
  const m = converted.match(/\d+/);
  return m ? String(parseInt(m[0], 10)) : converted;
}

export function getClassOrdinalBn(val) {
  const c = normClassDigit(val);
  if (c === '6') return '৬ষ্ঠ';
  if (c === '7') return '৭ম';
  if (c === '8') return '৮ম';
  if (c === '9') return '৯ম';
  if (c === '10') return '১০ম';
  return c ? `${toBnNum(c)}ম` : '—';
}

export function formatPaymentMethodShortBn(method = 'cash') {
  const m = String(method || 'cash').toLowerCase().trim();
  if (m === 'bkash' || m.includes('বিকাশ')) return 'বিকাশ';
  if (m === 'nagad' || m.includes('নগদ অ্যাপ')) return 'নগদ অ্যাপ';
  if (m === 'rocket' || m.includes('রকেট')) return 'রকেট';
  if (m === 'bank' || m.includes('ব্যাংক')) return 'ব্যাংক';
  return 'নগদ';
}

export function formatShortDateBn(dateStr) {
  if (!dateStr) return '—';
  const parts = String(dateStr).slice(0, 10).split('-');
  if (parts.length === 3) {
    return `${toBnNum(parts[2])}/${toBnNum(parts[1])}`;
  }
  return toBnNum(dateStr);
}

export function formatFullDateBn(dateStr) {
  if (!dateStr) return '—';
  const parts = String(dateStr).slice(0, 10).split('-');
  if (parts.length === 3) {
    return `${toBnNum(parts[2])}/${toBnNum(parts[1])}/${toBnNum(parts[0])}`;
  }
  return toBnNum(dateStr);
}

export function getReceiptOwnGross(r) {
  if (!r) return 0;
  if (r.current_gross_total !== undefined && r.current_gross_total !== null) {
    return Math.max(0, Number(r.current_gross_total) || 0);
  }
  return Math.max(0, (Number(r.gross_total) || 0) - (Number(r.previous_due_added) || 0));
}

export function getReceiptNetOwnCharge(r) {
  if (!r) return 0;
  return Math.max(0, getReceiptOwnGross(r) - (Number(r.discount) || 0));
}

export function isPreviousDueLineItem(item) {
  if (!item) return false;
  const n = String(item.name || item.label || '').toLowerCase();
  const c = String(item.category || '').toLowerCase();
  return n.includes('পূর্বের বকেয়া') || c.includes('পূর্বের বকেয়া');
}

export function doesReceiptMatchStudent(r, student) {
  if (!r || !student) return false;
  const rIds = [r.student_id, r.stu_id].filter(Boolean).map(x => String(x).trim().toUpperCase());
  const sIds = [student.student_id, student.id].filter(Boolean).map(x => String(x).trim().toUpperCase());
  if (rIds.length && sIds.length && rIds.some(id => sIds.includes(id))) {
    return true;
  }
  const rCls = normClassDigit(r.class_name);
  const sCls = normClassDigit(student.class_name);
  const rRoll = parseRollNum(r.roll_no);
  const sRoll = parseRollNum(student.roll_no);
  if (rCls && sCls && rCls === sCls && rRoll !== null && sRoll !== null && rRoll === sRoll) {
    const rName = String(r.student_name || '').trim();
    const sName = String(student.name_bn || student.name || '').trim();
    if (!rName || !sName || rName === sName || rName.includes(sName) || sName.includes(rName)) {
      return true;
    }
  }
  return false;
}

export function sortReceiptsChronological(list = []) {
  return [...list].sort((a, b) => {
    const da = String(a?.date || '');
    const db = String(b?.date || '');
    if (da !== db) return da.localeCompare(db);
    return String(a?.id || '').localeCompare(String(b?.id || ''));
  });
}

export function computeStudentDueSummary(student, allReceipts = [], academicYear = 'all', yearResolverFn = null) {
  if (!student) {
    return { unsettledDue: 0, totalNetOwnCharge: 0, totalPaid: 0, receipts: [], dueReceipts: [] };
  }
  const matched = (allReceipts || []).filter(r => {
    if (!r || !doesReceiptMatchStudent(r, student)) return false;
    if (academicYear && academicYear !== 'all') {
      const yr = yearResolverFn
        ? yearResolverFn(r)
        : String(r.academic_year || (r.date ? String(r.date).slice(0, 4) : '2026'));
      if (String(yr) !== String(academicYear)) return false;
    }
    return true;
  });

  const sorted = sortReceiptsChronological(matched);
  let totalNetOwnCharge = 0;
  let totalPaid = 0;
  const dueReceipts = [];

  sorted.forEach(r => {
    totalNetOwnCharge += getReceiptNetOwnCharge(r);
    totalPaid += (Number(r.paid_amount) || 0);
    if ((Number(r.due_amount) || 0) > 0) {
      dueReceipts.push({
        id: r.id,
        receipt_no: r.receipt_no,
        date: r.date,
        due_amount: Number(r.due_amount) || 0
      });
    }
  });

  const unsettledDue = Math.max(0, totalNetOwnCharge - totalPaid);
  return {
    unsettledDue,
    totalNetOwnCharge,
    totalPaid,
    receipts: sorted,
    dueReceipts: unsettledDue > 0 ? dueReceipts : []
  };
}

export function computeTotalUnsettledDue(receipts = [], yearResolverFn = null) {
  const byStudent = new Map();
  (receipts || []).forEach(r => {
    if (!r) return;
    const yr = yearResolverFn
      ? yearResolverFn(r)
      : String(r.academic_year || (r.date ? String(r.date).slice(0, 4) : '2026'));
    const stuKey = r.student_id
      ? String(r.student_id).trim().toUpperCase()
      : `${normClassDigit(r.class_name)}|${parseRollNum(r.roll_no) ?? ''}|${String(r.student_name || '').trim()}`;
    const key = `${yr}::${stuKey}`;
    if (!byStudent.has(key)) {
      byStudent.set(key, { netOwn: 0, paid: 0 });
    }
    const bucket = byStudent.get(key);
    bucket.netOwn += getReceiptNetOwnCharge(r);
    bucket.paid += (Number(r.paid_amount) || 0);
  });

  let total = 0;
  byStudent.forEach(({ netOwn, paid }) => {
    total += Math.max(0, netOwn - paid);
  });
  return total;
}

export function normalizeMonthIndex(monthLabel) {
  const raw = String(monthLabel || '').trim();
  const idx = LEDGER_MONTHS.findIndex(m => m === raw || raw.includes(m));
  if (idx >= 0) return idx;
  const shortIdx = LEDGER_MONTH_SHORT.findIndex(m => raw.includes(m));
  return shortIdx;
}

export function buildStudentColumnarRow(student, matchedReceipts = []) {
  const sorted = sortReceiptsChronological(matchedReceipts);

  // Months 0..11 buckets
  const months = Array.from({ length: 12 }, () => ({
    entries: [],
    totalAmount: 0,
    isFree: false,
    hasPaid: false,
    hasPartialReceipt: false
  }));

  let sessionAndAdmission = 0;
  let examFees = 0;
  let fineAndOther = 0;
  let totalDiscount = 0;
  let totalOwnGross = 0;
  let totalNetOwnCharge = 0;
  let totalPaid = 0;
  let totalPrevDueCarried = 0;

  let runningNetOwn = 0;
  let runningPaid = 0;

  const chronologicalTimeline = sorted.map(r => {
    const ownGross = getReceiptOwnGross(r);
    const prevDueAdded = Number(r.previous_due_added) || 0;
    const disc = Number(r.discount) || 0;
    const netOwn = getReceiptNetOwnCharge(r);
    const paid = Number(r.paid_amount) || 0;

    totalOwnGross += ownGross;
    totalNetOwnCharge += netOwn;
    totalDiscount += disc;
    totalPaid += paid;
    totalPrevDueCarried += prevDueAdded;

    runningNetOwn += netOwn;
    runningPaid += paid;
    const runningDueAfter = Math.max(0, runningNetOwn - runningPaid);

    // Extract tuition months
    const monthNames = Array.isArray(r.tuition_months) ? r.tuition_months : [];
    const items = Array.isArray(r.items) ? r.items : [];

    // Find tuition total from record or tuition item
    let tuitionAmt = r.tuition_amount !== undefined && r.tuition_amount !== null
      ? (Number(r.tuition_amount) || 0)
      : 0;
    if (tuitionAmt === 0 && monthNames.length > 0 && !(r.is_stipend || r.is_scholarship)) {
      const tItem = items.find(it => {
        const n = String(it.name || it.label || '').toLowerCase();
        const c = String(it.category || '').toLowerCase();
        return c.includes('বেতন') || n.includes('মাসিক বেতন');
      });
      if (tItem) tuitionAmt = Number(tItem.original_amount ?? tItem.amount) || 0;
    }

    const isFreeTuition = Boolean((r.is_stipend || r.is_scholarship) && tuitionAmt === 0);
    const perMonthAmt = monthNames.length > 0 ? Math.round(tuitionAmt / monthNames.length) : 0;

    monthNames.forEach(mLabel => {
      const mIdx = normalizeMonthIndex(mLabel);
      if (mIdx >= 0 && mIdx < 12) {
        const bucket = months[mIdx];
        bucket.hasPaid = true;
        if (isFreeTuition) bucket.isFree = true;
        bucket.totalAmount += perMonthAmt;
        if ((Number(r.due_amount) || 0) > 0) bucket.hasPartialReceipt = true;
        bucket.entries.push({
          receiptId: r.id,
          receiptNo: r.receipt_no,
          date: r.date,
          method: formatPaymentMethodShortBn(r.payment_method),
          amount: perMonthAmt,
          isFree: isFreeTuition,
          isPartialReceipt: (Number(r.due_amount) || 0) > 0
        });
      }
    });

    // Categorize non-tuition current items (excluding carried previous due line item so charges aren't double-counted)
    items.forEach(it => {
      if (isPreviousDueLineItem(it)) return;
      const amt = Number(it.original_amount ?? it.amount) || 0;
      const name = String(it.name || it.label || '').toLowerCase();
      const cat = String(it.category || '').toLowerCase();
      if (cat.includes('বেতন') || name.includes('মাসিক বেতন')) return;
      if (cat.includes('সেশন') || name.includes('সেশন') || name.includes('ভর্তি') || name.includes('চাঁদা')) {
        sessionAndAdmission += amt;
      } else if (cat.includes('পরীক্ষা') || name.includes('পরীক্ষা') || name.includes('রেজিষ্ট্রেশন') || name.includes('এসএসসি')) {
        examFees += amt;
      } else {
        fineAndOther += amt;
      }
    });

    return {
      ...r,
      ownGross,
      prevDueAdded,
      netOwn,
      runningDueAfter,
      methodBn: formatPaymentMethodShortBn(r.payment_method)
    };
  });

  const balanceDue = Math.max(0, totalNetOwnCharge - totalPaid);
  const lastReceipt = sorted.length > 0 ? sorted[sorted.length - 1] : null;

  return {
    student,
    rollNum: parseRollNum(student.roll_no) ?? 9999,
    months,
    sessionAndAdmission,
    examFees,
    fineAndOther,
    totalDiscount,
    totalOwnGross,
    totalNetOwnCharge,
    totalPaid,
    totalPrevDueCarried,
    balanceDue,
    receiptCount: sorted.length,
    lastPaymentDate: lastReceipt?.date || '',
    lastPaymentMethod: lastReceipt ? formatPaymentMethodShortBn(lastReceipt.payment_method) : '',
    timeline: chronologicalTimeline
  };
}
