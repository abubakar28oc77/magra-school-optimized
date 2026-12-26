import React, { useState } from 'react';
import { SCHOOL_PAD_STYLES } from './schoolPadHeader';

export const toBn = (n) => String(n ?? '').replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[d]);

export const normalizeClassBn = (cls) => {
  const s = String(cls || '').trim();
  if (!s) return '১০ম';
  if (s === '6' || s === '৬' || s.startsWith('৬')) return '৬ষ্ঠ';
  if (s === '7' || s === '৭' || s.startsWith('৭')) return '৭ম';
  if (s === '8' || s === '৮' || s.startsWith('৮')) return '৮ম';
  if (s === '9' || s === '৯' || s.startsWith('৯')) return '৯ম';
  if (s === '10' || s === '১০' || s.startsWith('১০')) return '১০ম';
  return s;
};

export const normalizeSectionForClub = (sec, clsBn) => {
  const s = String(sec || '').trim();
  const isNineOrTen = clsBn === '৯ম' || clsBn === '১০ম' || clsBn === '৯' || clsBn === '১০';
  if (isNineOrTen) {
    if (s.includes('মানবিক') || s.toLowerCase().includes('human')) return 'মানবিক';
    if (s.includes('ব্যবসায়') || s.toLowerCase().includes('bus') || s.toLowerCase().includes('com')) return 'ব্যবসায় শিক্ষা';
    if (s.includes('বিজ্ঞান') || s.toLowerCase().includes('sci')) return 'বিজ্ঞান';
    if (s.includes('খ') || s.toUpperCase() === 'B') return 'শাখা খ';
    if (s.includes('ক') || s.toUpperCase() === 'A') return 'শাখা ক';
    return 'বিজ্ঞান';
  }
  if (s.includes('খ') || s.toUpperCase() === 'B') return 'শাখা খ';
  if (s.includes('সাধারণ')) return 'সাধারণ';
  return 'শাখা ক';
};

export const getClubSectionOptionsForClass = (cls) => {
  const isNineOrTen = cls === '৯' || cls === '১০' || cls === '৯ম' || cls === '১০ম';
  if (isNineOrTen) {
    return [
      { value: 'বিজ্ঞান', label: 'বিজ্ঞান (Science)' },
      { value: 'মানবিক', label: 'মানবিক (Humanities)' },
      { value: 'ব্যবসায় শিক্ষা', label: 'ব্যবসায় শিক্ষা (Business Studies)' },
      { value: 'শাখা ক', label: 'শাখা ক' },
      { value: 'শাখা খ', label: 'শাখা খ' }
    ];
  }
  return [
    { value: 'শাখা ক', label: 'শাখা ‘ক’' },
    { value: 'শাখা খ', label: 'শাখা ‘খ’' },
    { value: 'সাধারণ', label: 'সাধারণ / প্রযোজ্য নয়' }
  ];
};

const SUBJECT_NORMALIZE_MAP = {
  'গনিত ও বিজ্ঞান': 'গণিত ও বিজ্ঞান',
  'ইংরেজী': 'ইংরেজি',
  'কম্পিউটার/আইসিটি': 'আইসিটি'
};

export const formatTeacherDesignationForClub = (item, allTeachers = []) => {
  if (!item) return 'সহকারী শিক্ষক';
  const name = String(item.name_bn || item.name || '').trim();
  let desig = String(item.designation || '').trim();
  let subj = String(item.subject || '').trim();

  if (!subj && Array.isArray(allTeachers) && allTeachers.length) {
    const match = allTeachers.find((t) => (
      t && (
        (item.teacherId && (String(t.id) === String(item.teacherId) || String(t.employee_id) === String(item.teacherId))) ||
        (item.id && (String(t.id) === String(item.id) || String(t.employee_id) === String(item.id))) ||
        (name && (t.name_bn === name || t.name === name))
      )
    ));
    if (match) {
      if (!desig && match.designation) desig = String(match.designation).trim();
      if (match.subject) subj = String(match.subject).trim();
    }
  }

  if (!subj) {
    if (name.includes('আবুবকর')) subj = 'আইসিটি';
    else if (name.includes('হাবিবুর')) subj = 'গণিত ও বিজ্ঞান';
    else if (name.includes('লিটন')) subj = 'জীববিজ্ঞান';
    else if (name.includes('রফিকুল')) subj = 'ভৌত বিজ্ঞান';
    else if (name.includes('খালেক')) subj = 'বাংলা';
    else if (name.includes('আশরাফুল')) subj = 'ইংরেজি';
  }

  subj = SUBJECT_NORMALIZE_MAP[subj] || subj;

  if (name.includes('আবুবকর') && (desig === 'সিনিয়র শিক্ষক' || desig === 'সহকারী শিক্ষক (কম্পিউটার/আইসিটি)')) {
    return 'সিনিয়র শিক্ষক (আইসিটি)';
  }
  if (name.includes('হাবিবুর') && (desig === 'সিনিয়র শিক্ষক' || desig === 'সিনিয়র শিক্ষক (বিজ্ঞান)')) {
    return 'সিনিয়র শিক্ষক (গণিত ও বিজ্ঞান)';
  }
  if (desig.includes('প্রধান শিক্ষক') || !subj || desig.includes('(')) {
    return desig || 'সহকারী শিক্ষক';
  }
  if ((desig === 'সিনিয়র শিক্ষক' || desig === 'সহকারী শিক্ষক' || !desig) && subj) {
    return `${desig || 'সহকারী শিক্ষক'} (${subj})`;
  }
  return desig || 'সহকারী শিক্ষক';
};

export const stripJudgeOrdinal = (roleText, fallback = 'বিচারক') => {
  const cleaned = String(roleText || '')
    .replace(/\s*\([১২৩123][ময়]?\)\s*/g, '')
    .replace(/^বিচারক\s+[১২৩123]$/g, 'বিচারক')
    .trim();
  return cleaned || fallback;
};

export const loadStudentsForClub = (fallbackStudents = []) => {
  try {
    const raw = localStorage.getItem('magra_db_students');
    const parsed = raw ? JSON.parse(raw) : [];
    if (Array.isArray(parsed) && parsed.length) {
      return parsed;
    }
  } catch {}
  return Array.isArray(fallbackStudents) ? fallbackStudents : [];
};

export const buildClubPrintSignatures = ({
  coordinatorName,
  coordinatorRoleTitle,
  schoolName = 'মগড়া পালস্‌ ইউনিয়ন উচ্চ বিদ্যালয়',
  headName = 'মুহাম্মদ শফিকুল ইসলাম',
  headTitle = 'প্রধান শিক্ষক ও প্রধান পৃষ্ঠপোষক'
}) => `
  <div class="sig-grid">
    <div>
      <div class="sig-line"></div>
      <b>${coordinatorName}</b><br>
      <span style="font-size:12px;color:#475569;">${coordinatorRoleTitle}</span><br>
      <span style="font-size:11px;color:#64748b;">${schoolName}</span>
    </div>
    <div>
      <div class="sig-line"></div>
      <b>${headName}</b><br>
      <span style="font-size:12px;color:#475569;">${headTitle}</span><br>
      <span style="font-size:11px;color:#64748b;">${schoolName}</span>
    </div>
  </div>
`;

export const buildClubPrintDocumentHtml = ({
  docTitle,
  bodyHtml,
  badgeBg = '#dcfce7',
  badgeColor = '#166534',
  badgeBorder = '#86efac',
  thBg = '#f0fdf4',
  thColor = '#047857',
  extraCss = ''
}) => `
  <!DOCTYPE html>
  <html lang="bn">
  <head>
    <meta charset="utf-8">
    <title>${docTitle}</title>
    <style>
      ${SCHOOL_PAD_STYLES}
      @page { size: A4 portrait; margin: 6mm 12mm 10mm 12mm; }
      body { font-family: 'SolaimanLipi', Arial, sans-serif; padding: 6px 12px 12px 12px; margin: 0; color: #0f172a; }
      .doc-badge { display: inline-block; background: ${badgeBg}; color: ${badgeColor}; border: 1px solid ${badgeBorder}; padding: 4px 14px; border-radius: 20px; font-size: 13px; font-weight: 800; margin-bottom: 6px; }
      table { width: 100%; border-collapse: collapse; margin-top: 8px; font-size: 12px; }
      th, td { border: 1px solid #94a3b8; padding: 6px 8px; text-align: left; }
      th { background: ${thBg}; color: ${thColor}; font-weight: 800; }
      .sig-grid { margin-top: 32px; display: grid; grid-template-columns: 1fr 1fr; font-size: 13px; text-align: center; }
      .sig-line { border-top: 1.5px dashed #334155; width: 190px; margin: 0 auto 6px auto; }
      .print-page-section { break-inside: avoid; }
      .print-page-break { page-break-before: always; break-before: page; }
      ${extraCss}
    </style>
  </head>
  <body>
    ${bodyHtml}
  </body>
  </html>
`;

export const openClubPrintWindow = (html) => {
  const w = window.open('', '_blank');
  if (!w) return;
  w.document.write(html);
  w.document.close();
  w.focus();
  setTimeout(() => { w.print(); }, 400);
};

export function ClubStudentEntryPicker({
  students = [],
  onSelect,
  accentColor = '#047857',
  boxBg = '#f0fdf4',
  boxBorder = '#bbf7d0',
  selectBorder = '#86efac'
}) {
  const [clsFilter, setClsFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  const filtered = students.filter((s) => {
    if (!s) return false;
    const clsBn = normalizeClassBn(s.class_name);
    if (clsFilter !== 'all' && clsBn !== clsFilter) return false;
    if (searchTerm.trim()) {
      const q = searchTerm.trim().toLowerCase();
      const nm = `${s.name_bn || ''} ${s.name_en || ''} ${s.roll_no || ''} ${s.student_id || ''}`.toLowerCase();
      return nm.includes(q);
    }
    return true;
  });

  return (
    <div style={{
      background: boxBg,
      border: `1.5px solid ${boxBorder}`,
      borderRadius: '8px',
      padding: '10px 12px',
      marginBottom: '12px'
    }}>
      <div style={{ fontSize: '12px', fontWeight: 800, color: accentColor, marginBottom: '6px' }}>
        🎓 শিক্ষার্থী এন্ট্রি ফরম থেকে সরাসরি শিক্ষার্থী সিলেক্ট করুন:
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '110px 1fr', gap: '6px', marginBottom: '6px' }}>
        <select
          value={clsFilter}
          onChange={(e) => setClsFilter(e.target.value)}
          style={{ padding: '6px 8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12px', background: '#fff' }}
        >
          <option value="all">সকল শ্রেণি</option>
          <option value="৬ষ্ঠ">৬ষ্ঠ শ্রেণি</option>
          <option value="৭ম">৭ম শ্রেণি</option>
          <option value="৮ম">৮ম শ্রেণি</option>
          <option value="৯ম">৯ম শ্রেণি</option>
          <option value="১০ম">১০ম শ্রেণি</option>
        </select>
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="নাম বা রোল লিখে খুঁজুন..."
          style={{ padding: '6px 8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12px' }}
        />
      </div>
      <select
        value=""
        onChange={(e) => {
          const idx = Number(e.target.value);
          if (Number.isNaN(idx) || !filtered[idx]) return;
          const st = filtered[idx];
          const clsBn = normalizeClassBn(st.class_name);
          const secNorm = normalizeSectionForClub(st.department || st.section || st.group_name, clsBn);
          onSelect({
            name: st.name_bn || st.name_en || '',
            class: clsBn,
            section: secNorm,
            roll: toBn(st.roll_no ?? ''),
            phone: st.guardian_phone || st.phone || st.father_mobile || st.mother_mobile || st.emergency_phone || ''
          });
        }}
        style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: `1px solid ${selectBorder}`, fontSize: '12.5px', background: '#fff', fontWeight: 600 }}
      >
        <option value="">-- {toBn(filtered.length)} জন শিক্ষার্থীর তালিকা থেকে সিলেক্ট করুন --</option>
        {filtered.slice(0, 200).map((s, idx) => {
          const clsBn = normalizeClassBn(s.class_name);
          const sec = s.department || s.section || s.group_name || '';
          return (
            <option key={s.id || s.student_id || idx} value={idx}>
              {s.name_bn || s.name_en} — {clsBn}{sec ? ` (${sec})` : ''}, রোল: {toBn(s.roll_no ?? '—')}
            </option>
          );
        })}
      </select>
    </div>
  );
}
