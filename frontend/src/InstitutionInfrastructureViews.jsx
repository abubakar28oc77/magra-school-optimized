import React, { useState } from 'react';
import { SCHOOL_PAD_HEADER_HTML, SCHOOL_PAD_STYLES } from './schoolPadHeader';

const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
export const toBn = (val) => {
  if (val === null || val === undefined || val === '') return '—';
  return String(val).replace(/\d/g, d => BN_DIGITS[Number(d)] ?? d);
};

const toNum = (v) => {
  if (v === null || v === undefined || v === '') return 0;
  const en = String(v).replace(/[০-৯]/g, d => String(BN_DIGITS.indexOf(d))).replace(/[^0-9.]/g, '');
  const n = parseFloat(en);
  return Number.isFinite(n) ? n : 0;
};

const escHtml = (str) => String(str ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');

const INFRA_TABS = [
  { key: 'land', label: 'ভূমি', icon: '🗺️' },
  { key: 'sanitation', label: 'স্যানিটেশন/শৌচাগার', icon: '🚿' },
  { key: 'wash_block', label: 'ওয়াশ ব্লক', icon: '🧼' },
  { key: 'others', label: 'অন্যান্য', icon: '⚡' }
];

const BUILDING_TABS = [
  { key: 'buildings', label: 'ভবনের বিস্তারিত তথ্য', icon: '🏢' },
  { key: 'classrooms', label: 'শ্রেণিকক্ষ', icon: '🏫' },
  { key: 'science_labs', label: 'বিজ্ঞানাগার', icon: '🔬' },
  { key: 'library_rooms', label: 'গ্রন্থাগার', icon: '📚' },
  { key: 'computer_labs', label: 'কম্পিউটার ল্যাব', icon: '💻' },
  { key: 'common_rooms', label: 'কমন রুম', icon: '🛋️' },
  { key: 'other_rooms', label: 'অন্যান্য রুম', icon: '🚪' }
];

/**
 * Generates A4 school-pad print view for any EMIS section report.
 */
function printEmisPadReport(reportTitle, subtitle, bodyHtml, landscape = false) {
  const win = window.open('', '_blank');
  if (!win) {
    alert('পপ-আপ উইন্ডো ব্লক করা হয়েছে। অনুগ্রহ করে ব্রাউজারের পপ-আপ অনুমতি দিন।');
    return;
  }
  const todayBn = new Date().toLocaleDateString('bn-BD', { year: 'numeric', month: 'long', day: 'numeric' });
  win.document.write(`<!DOCTYPE html>
<html lang="bn">
<head>
  <meta charset="UTF-8" />
  <title>${escHtml(reportTitle)}</title>
  <style>
    @page { size: A4 ${landscape ? 'landscape' : 'portrait'}; margin: 12mm; }
    body { font-family: 'SolaimanLipi', 'Kalpurush', 'Noto Sans Bengali', Arial, sans-serif; color: #0f172a; margin: 0; padding: 0; font-size: 12.5px; }
    ${SCHOOL_PAD_STYLES}
    .report-badge { text-align: center; margin: 10px 0 4px; }
    .report-badge span { display: inline-block; background: #ecfdf5; border: 1.5px solid #047857; color: #065f46; padding: 5px 18px; border-radius: 20px; font-weight: 800; font-size: 14px; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    .report-sub { text-align: center; color: #475569; font-size: 12px; margin-bottom: 10px; }
    .kpi-row { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin-bottom: 12px; }
    .kpi-box { border: 1px solid #cbd5e1; border-radius: 6px; padding: 7px 10px; background: #f8fafc; text-align: center; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    .kpi-box b { display: block; font-size: 14px; color: #065f46; }
    .kpi-box small { font-size: 11px; color: #475569; font-weight: 700; }
    .sec-title { font-size: 13.5px; font-weight: 800; color: #065f46; margin: 12px 0 6px; border-left: 4px solid #047857; padding-left: 8px; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 12px; page-break-inside: auto; }
    th, td { border: 1px solid #cbd5e1; padding: 6px 8px; text-align: left; vertical-align: top; font-size: 11.5px; }
    th { background: #ecfdf5; color: #065f46; font-weight: 800; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    tr { page-break-inside: avoid; }
    .sign-footer { display: flex; justify-content: space-between; margin-top: 34px; padding: 0 18px; page-break-inside: avoid; }
    .sign-col { text-align: center; min-width: 170px; border-top: 1px solid #334155; padding-top: 5px; font-weight: 700; font-size: 12px; }
    .print-note { margin-top: 8px; font-size: 11px; color: #64748b; text-align: right; }
  </style>
</head>
<body>
  ${SCHOOL_PAD_HEADER_HTML}
  <div class="report-badge"><span>${escHtml(reportTitle)}</span></div>
  <div class="report-sub">${escHtml(subtitle)} • প্রিন্টের তারিখ: ${escHtml(todayBn)}</div>
  ${bodyHtml}
  <div class="sign-footer">
    <div class="sign-col">প্রস্তুতকারীর স্বাক্ষর<br/><small>অফিস সহকারী / দায়িত্বপ্রাপ্ত শিক্ষক</small></div>
    <div class="sign-col">যাচাইকারীর স্বাক্ষর<br/><small>সহকারী প্রধান শিক্ষক</small></div>
    <div class="sign-col">প্রধান শিক্ষকের স্বাক্ষর ও সিল<br/><small>মগড়া পালস্ ইউনিয়ন উচ্চ বিদ্যালয়</small></div>
  </div>
  <script>window.onload = function(){ window.print(); };</script>
</body>
</html>`);
  win.document.close();
}

function SubTabBar({ tabs, activeKey, onSelect }) {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', background: '#f8fafc', padding: '8px', borderRadius: '10px', border: '1px solid #cbd5e1', marginBottom: '16px' }}>
      {tabs.map((t, idx) => {
        const active = activeKey === t.key;
        return (
          <button
            key={t.key}
            type="button"
            onClick={() => onSelect(t.key)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '7px 13px',
              borderRadius: '7px',
              border: active ? '1.5px solid #047857' : '1px solid #cbd5e1',
              background: active ? '#047857' : '#ffffff',
              color: active ? '#ffffff' : '#334155',
              fontWeight: active ? 800 : 600,
              fontSize: '12.5px',
              cursor: 'pointer',
              boxShadow: active ? '0 2px 6px rgba(4,120,87,0.22)' : 'none'
            }}
          >
            <span>{t.icon}</span>
            <span>{toBn(idx + 1)}. {t.label}</span>
          </button>
        );
      })}
    </div>
  );
}

function StatCard({ label, value, accent = '#047857', bg = '#ecfdf5', border = '#a7f3d0' }) {
  return (
    <div style={{ background: bg, border: `1px solid ${border}`, borderLeft: `4px solid ${accent}`, borderRadius: '8px', padding: '10px 12px' }}>
      <div style={{ fontSize: '11.5px', color: '#475569', fontWeight: 700, marginBottom: '2px' }}>{label}</div>
      <div style={{ fontSize: '16px', fontWeight: 900, color: accent }}>{value}</div>
    </div>
  );
}

const inputStyle = { width: '100%', padding: '7px 9px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px', boxSizing: 'border-box' };
const labelStyle = { display: 'block', fontSize: '11.5px', fontWeight: 700, color: '#334155', marginBottom: '3px' };
const tableStyle = { width: '100%', borderCollapse: 'collapse', fontSize: '12.5px' };
const thStyle = { background: '#ecfdf5', color: '#065f46', padding: '8px 10px', border: '1px solid #cbd5e1', textAlign: 'left', fontWeight: 800, fontSize: '12px' };
const tdStyle = { padding: '8px 10px', border: '1px solid #e2e8f0', verticalAlign: 'top', color: '#1e293b' };

function computeLandTotals(land = {}) {
  const bld = toNum(land.building_campus_decimal);
  const play = toNum(land.playground_decimal);
  const pond = toNum(land.pond_decimal);
  const garden = toNum(land.garden_decimal);
  const hostel = toNum(land.hostel_residential_decimal);
  const other = toNum(land.fallow_other_decimal);
  const totalDecimal = bld + play + pond + garden + hostel + other;
  const totalAcres = (totalDecimal / 100).toFixed(2);
  return { totalDecimal, totalAcres, bld, play, pond, garden, hostel, other };
}

function computeSanitationTotals(san = {}) {
  const totalToilets =
    toNum(san.student_boys_total) +
    toNum(san.student_girls_total) +
    toNum(san.teacher_male_total) +
    toNum(san.teacher_female_total) +
    toNum(san.disabled_friendly_count);
  const totalUsable =
    toNum(san.student_boys_usable) +
    toNum(san.student_girls_usable) +
    toNum(san.teacher_male_usable) +
    toNum(san.teacher_female_usable);
  return { totalToilets, totalUsable };
}

// ---------------------------------------------------------------------------
// Schema Definitions for All 7 EMIS BuildingDetail Tabs (Zero Code Duplication)
// ---------------------------------------------------------------------------
const BUILDING_TAB_CONFIGS = {
  buildings: {
    listKey: 'buildings',
    title: 'ভবনের বিস্তারিত তথ্য (EMIS Building Detail)',
    addLabel: '+ নতুন ভবন যুক্ত করুন',
    columns: [
      { key: 'code', label: 'ভবন কোড/নং' },
      { key: 'name', label: 'ভবনের নাম ও বিবরণ' },
      { key: 'type', label: 'ভবনের ধরন' },
      { key: 'built_year', label: 'নির্মাণ সন' },
      { key: 'agency', label: 'নির্মাণ সংস্থা' },
      { key: 'floors_display', label: 'তলা (বর্তমান/ফাউন্ডেশন)', render: (r) => `${toBn(r.current_floors)} তলা (ফাউ: ${toBn(r.foundation_floors)})` },
      { key: 'area_sqft', label: 'আয়তন (বর্গফুট)', render: (r) => `${toBn(r.area_sqft)} বর্গফুট` },
      { key: 'total_rooms', label: 'মোট কক্ষ', render: (r) => `${toBn(r.total_rooms)} টি` },
      { key: 'ramp_access', label: 'র‍্যাম্প সুবিধা' },
      { key: 'condition', label: 'বর্তমান অবস্থা' }
    ],
    fields: [
      { key: 'code', label: 'ভবন নম্বর/কোড', placeholder: 'যেমন: ভবন-০৫' },
      { key: 'name', label: 'ভবনের নাম', placeholder: 'যেমন: উত্তর পাশের একাডেমিক ভবন' },
      { key: 'type', label: 'ভবনের ধরন', type: 'select', options: ['পাকা (RCC)', 'আধা-পাকা', 'কাঁচা / টিনশেড'] },
      { key: 'built_year', label: 'নির্মাণ সন', placeholder: 'যেমন: ২০২২' },
      { key: 'agency', label: 'নির্মাণকারী সংস্থা', placeholder: 'যেমন: শিক্ষা প্রকৌশল অধিদপ্তর (EED)' },
      { key: 'foundation_floors', label: 'ফাউন্ডেশন (তলা)', type: 'number' },
      { key: 'current_floors', label: 'বর্তমান তলা সংখ্যা', type: 'number' },
      { key: 'area_sqft', label: 'মোট আয়তন (বর্গফুট)', type: 'number' },
      { key: 'total_rooms', label: 'মোট কক্ষ সংখ্যা', type: 'number' },
      { key: 'ramp_access', label: 'র‍্যাম্প (প্রতিবন্ধী প্রবেশপথ)', type: 'select', options: ['আছে', 'নেই'] },
      { key: 'condition', label: 'বর্তমান অবস্থা', type: 'select', options: ['অতি উত্তম', 'ভালো / ব্যবহারযোগ্য', 'ব্যবহারযোগ্য', 'মেরামতযোগ্য', 'জরাজীর্ণ / ঝুঁকিপূর্ণ'] },
      { key: 'remarks', label: 'মন্তব্য / ব্যবহার', placeholder: 'ভবনটির মূল ব্যবহার লিখুন' }
    ],
    defaultItem: { code: '', name: '', type: 'পাকা (RCC)', built_year: '২০২৬', agency: 'শিক্ষা প্রকৌশল অধিদপ্তর (EED)', foundation_floors: 2, current_floors: 1, area_sqft: 2000, total_rooms: 4, ramp_access: 'আছে', condition: 'ভালো / ব্যবহারযোগ্য', remarks: '' },
    summarize: (rows) => [
      { label: 'মোট ভবন সংখ্যা', value: `${toBn(rows.length)} টি` },
      { label: 'পাকা (RCC) ভবন', value: `${toBn(rows.filter(r => String(r.type || '').includes('পাকা') && !String(r.type || '').includes('আধা')).length)} টি`, accent: '#0284c7', bg: '#f0f9ff', border: '#bae6fd' },
      { label: 'মোট আয়তন', value: `${toBn(rows.reduce((s, r) => s + toNum(r.area_sqft), 0))} বর্গফুট`, accent: '#7c3aed', bg: '#f5f3ff', border: '#ddd6fe' },
      { label: 'সর্বমোট কক্ষ', value: `${toBn(rows.reduce((s, r) => s + toNum(r.total_rooms), 0))} টি`, accent: '#b45309', bg: '#fffbeb', border: '#fde68a' }
    ]
  },
  classrooms: {
    listKey: 'classrooms',
    title: 'শ্রেণিকক্ষের বিস্তারিত তথ্য (Classrooms)',
    addLabel: '+ নতুন শ্রেণিকক্ষ যুক্ত করুন',
    columns: [
      { key: 'room_no', label: 'কক্ষ নং' },
      { key: 'building_name', label: 'ভবন ও তলা', render: (r) => `${r.building_name || '—'} (${r.floor || '—'})` },
      { key: 'assigned_class', label: 'নির্ধারিত শ্রেণি/শাখা' },
      { key: 'size', label: 'দৈর্ঘ্য × প্রস্থ ও ক্ষেত্রফল', render: (r) => `${toBn(r.length_ft)}×${toBn(r.width_ft)} ফু. (${toBn(r.area_sqft)} ব.ফু.)` },
      { key: 'seat_capacity', label: 'আসন ও বেঞ্চ', render: (r) => `${toBn(r.seat_capacity)} জন (${toBn(r.bench_pairs)} জোড়া বেঞ্চ)` },
      { key: 'multimedia', label: 'মাল্টিমিডিয়া' },
      { key: 'fans_lights', label: 'ফ্যান ও লাইট' },
      { key: 'condition', label: 'অবস্থা' }
    ],
    fields: [
      { key: 'building_name', label: 'ভবনের নাম', placeholder: 'যেমন: ভবন-০২ (নতুন একাডেমিক)' },
      { key: 'floor', label: 'তলা', type: 'select', options: ['নিচতলা', '২য় তলা', '৩য় তলা', '৪র্থ তলা', '৫ম তলা'] },
      { key: 'room_no', label: 'কক্ষ নম্বর', placeholder: 'যেমন: ১০৩' },
      { key: 'assigned_class', label: 'নির্ধারিত শ্রেণি ও শাখা', placeholder: 'যেমন: ৬ষ্ঠ শ্রেণি (ক)' },
      { key: 'length_ft', label: 'দৈর্ঘ্য (ফুট)', type: 'number' },
      { key: 'width_ft', label: 'প্রস্থ (ফুট)', type: 'number' },
      { key: 'area_sqft', label: 'ক্ষেত্রফল (বর্গফুট)', type: 'number' },
      { key: 'seat_capacity', label: 'আসন ধারণক্ষমতা', type: 'number' },
      { key: 'bench_pairs', label: 'হাই-লো বেঞ্চ (জোড়া)', type: 'number' },
      { key: 'multimedia', label: 'মাল্টিমিডিয়া / প্রজেক্টর', type: 'select', options: ['হ্যাঁ', 'না'] },
      { key: 'fans_lights', label: 'ফ্যান ও লাইট সংখ্যা', placeholder: 'যেমন: ৪টি ফ্যান, ৪টি লাইট' },
      { key: 'condition', label: 'কক্ষের অবস্থা', type: 'select', options: ['উত্তম', 'ভালো', 'মেরামত প্রয়োজন', 'জরাজীর্ণ'] }
    ],
    defaultItem: { building_name: 'ভবন-০২ (নতুন একাডেমিক)', floor: 'নিচতলা', room_no: '', assigned_class: '', length_ft: 28, width_ft: 22, area_sqft: 616, seat_capacity: 55, bench_pairs: 24, multimedia: 'না', fans_lights: '৪টি ফ্যান, ৪টি লাইট', condition: 'ভালো' },
    summarize: (rows) => [
      { label: 'মোট শ্রেণিকক্ষ', value: `${toBn(rows.length)} টি` },
      { label: 'মোট আসন ক্ষমতা', value: `${toBn(rows.reduce((s, r) => s + toNum(r.seat_capacity), 0))} জন`, accent: '#0284c7', bg: '#f0f9ff', border: '#bae6fd' },
      { label: 'মাল্টিমিডিয়া শ্রেণিকক্ষ', value: `${toBn(rows.filter(r => r.multimedia === 'হ্যাঁ').length)} টি`, accent: '#7c3aed', bg: '#f5f3ff', border: '#ddd6fe' },
      { label: 'মোট আয়তন', value: `${toBn(rows.reduce((s, r) => s + toNum(r.area_sqft), 0))} বর্গফুট`, accent: '#b45309', bg: '#fffbeb', border: '#fde68a' }
    ]
  },
  science_labs: {
    listKey: 'science_labs',
    title: 'বিজ্ঞানাগারের বিস্তারিত তথ্য (Science Lab)',
    addLabel: '+ নতুন বিজ্ঞানাগার যুক্ত করুন',
    columns: [
      { key: 'name', label: 'বিজ্ঞানাগারের নাম' },
      { key: 'loc', label: 'ভবন ও কক্ষ নং', render: (r) => `${r.building_name || '—'} • কক্ষ ${r.room_no || '—'} (${r.floor || ''})` },
      { key: 'area_sqft', label: 'আয়তন ও আসন', render: (r) => `${toBn(r.area_sqft)} ব.ফু. • ${toBn(r.capacity)} জন` },
      { key: 'subjects', label: 'ব্যবহৃত বিষয়সমূহ' },
      { key: 'equipment_status', label: 'যন্ত্রপাতি ও উপকরণ' },
      { key: 'water_gas', label: 'পানি ও গ্যাস সুবিধা' },
      { key: 'incharge', label: 'দায়িত্বপ্রাপ্ত শিক্ষক' },
      { key: 'condition', label: 'অবস্থা' }
    ],
    fields: [
      { key: 'name', label: 'বিজ্ঞানাগারের নাম', placeholder: 'যেমন: রসায়ন / জীববিজ্ঞান ল্যাব' },
      { key: 'building_name', label: 'ভবনের নাম' },
      { key: 'floor', label: 'তলা', type: 'select', options: ['নিচতলা', '২য় তলা', '৩য় তলা', '৪র্থ তলা'] },
      { key: 'room_no', label: 'কক্ষ নং' },
      { key: 'area_sqft', label: 'আয়তন (বর্গফুট)', type: 'number' },
      { key: 'capacity', label: 'একত্রে শিক্ষার্থী আসন', type: 'number' },
      { key: 'subjects', label: 'বিষয়সমূহ', placeholder: 'পদার্থবিজ্ঞান, রসায়ন, জীববিজ্ঞান' },
      { key: 'equipment_status', label: 'যন্ত্রপাতি ও রাসায়নিক দ্রব্যের অবস্থা' },
      { key: 'water_gas', label: 'পানি, বেসিন ও গ্যাস/বার্নার সংযোগ' },
      { key: 'incharge', label: 'দায়িত্বপ্রাপ্ত শিক্ষক' },
      { key: 'condition', label: 'বর্তমান অবস্থা', type: 'select', options: ['উত্তম', 'ভালো', 'মেরামত প্রয়োজন'] }
    ],
    defaultItem: { name: '', building_name: 'ভবন-০৩ (বিজ্ঞান ও ল্যাব ভবন)', floor: 'নিচতলা', room_no: '', area_sqft: 600, capacity: 35, subjects: 'পদার্থ, রসায়ন ও জীববিজ্ঞান', equipment_status: 'পর্যাপ্ত', water_gas: 'পানি ও বেসিন সংযুক্ত', incharge: '', condition: 'উত্তম' },
    summarize: (rows) => [
      { label: 'মোট বিজ্ঞানাগার', value: `${toBn(rows.length)} টি` },
      { label: 'মোট শিক্ষার্থী আসন', value: `${toBn(rows.reduce((s, r) => s + toNum(r.capacity), 0))} জন`, accent: '#0284c7', bg: '#f0f9ff', border: '#bae6fd' },
      { label: 'মোট আয়তন', value: `${toBn(rows.reduce((s, r) => s + toNum(r.area_sqft), 0))} বর্গফুট`, accent: '#7c3aed', bg: '#f5f3ff', border: '#ddd6fe' },
      { label: 'উত্তম / সচল ল্যাব', value: `${toBn(rows.filter(r => r.condition !== 'মেরামত প্রয়োজন').length)} টি`, accent: '#047857', bg: '#ecfdf5', border: '#a7f3d0' }
    ]
  },
  library_rooms: {
    listKey: 'library_rooms',
    title: 'গ্রন্থাগার কক্ষের বিস্তারিত তথ্য (Library Room)',
    addLabel: '+ গ্রন্থাগার কক্ষ যুক্ত করুন',
    columns: [
      { key: 'name', label: 'গ্রন্থাগার কক্ষের নাম' },
      { key: 'loc', label: 'ভবন ও কক্ষ নং', render: (r) => `${r.building_name || '—'} • কক্ষ ${r.room_no || '—'} (${r.floor || ''})` },
      { key: 'area_sqft', label: 'আয়তন ও আসন', render: (r) => `${toBn(r.area_sqft)} ব.ফু. • ${toBn(r.seat_capacity)} আসন` },
      { key: 'shelves', label: 'বুকশেলফ ও বই', render: (r) => `${toBn(r.bookshelves_count)}টি শেলফ • ${toBn(r.total_books)} বই` },
      { key: 'digital_catalog', label: 'ডিজিটাল ক্যাটালগ' },
      { key: 'incharge', label: 'গ্রন্থাগারিক / শিক্ষক' },
      { key: 'condition', label: 'অবস্থা' }
    ],
    fields: [
      { key: 'name', label: 'গ্রন্থাগার কক্ষের নাম' },
      { key: 'building_name', label: 'ভবনের নাম' },
      { key: 'floor', label: 'তলা', type: 'select', options: ['নিচতলা', '২য় তলা', '৩য় তলা', '৪র্থ তলা'] },
      { key: 'room_no', label: 'কক্ষ নং' },
      { key: 'area_sqft', label: 'আয়তন (বর্গফুট)', type: 'number' },
      { key: 'seat_capacity', label: 'পাঠক আসন সংখ্যা', type: 'number' },
      { key: 'bookshelves_count', label: 'আলমারি / বুকশেলফ সংখ্যা', type: 'number' },
      { key: 'reading_tables', label: 'রিডিং টেবিল সংখ্যা', type: 'number' },
      { key: 'total_books', label: 'সংরক্ষিত মোট বই', type: 'number' },
      { key: 'digital_catalog', label: 'ডিজিটাল ক্যাটালগ সুবিধা', type: 'select', options: ['হ্যাঁ (সফটওয়্যার সমন্বিত)', 'আংশিক', 'না'] },
      { key: 'incharge', label: 'দায়িত্বপ্রাপ্ত গ্রন্থাগারিক/শিক্ষক' },
      { key: 'condition', label: 'কক্ষের অবস্থা', type: 'select', options: ['উত্তম', 'ভালো', 'মেরামত প্রয়োজন'] }
    ],
    defaultItem: { name: 'কেন্দ্রীয় গ্রন্থাগার কক্ষ', building_name: 'ভবন-০৩', floor: 'নিচতলা', room_no: '', area_sqft: 550, seat_capacity: 30, bookshelves_count: 10, reading_tables: 5, total_books: 3500, digital_catalog: 'হ্যাঁ (সফটওয়্যার সমন্বিত)', incharge: '', condition: 'উত্তম' },
    summarize: (rows) => [
      { label: 'মোট গ্রন্থাগার কক্ষ', value: `${toBn(rows.length)} টি` },
      { label: 'মোট পাঠক আসন', value: `${toBn(rows.reduce((s, r) => s + toNum(r.seat_capacity), 0))} জন`, accent: '#0284c7', bg: '#f0f9ff', border: '#bae6fd' },
      { label: 'মোট বুকশেলফ', value: `${toBn(rows.reduce((s, r) => s + toNum(r.bookshelves_count), 0))} টি`, accent: '#7c3aed', bg: '#f5f3ff', border: '#ddd6fe' },
      { label: 'সংরক্ষিত বই', value: `${toBn(rows.reduce((s, r) => s + toNum(r.total_books), 0))} টি`, accent: '#b45309', bg: '#fffbeb', border: '#fde68a' }
    ]
  },
  computer_labs: {
    listKey: 'computer_labs',
    title: 'কম্পিউটার ল্যাবের বিস্তারিত তথ্য (Computer / ICT Lab)',
    addLabel: '+ নতুন কম্পিউটার ল্যাব যুক্ত করুন',
    columns: [
      { key: 'name', label: 'ল্যাবের নাম' },
      { key: 'loc', label: 'ভবন ও কক্ষ নং', render: (r) => `${r.building_name || '—'} • কক্ষ ${r.room_no || '—'} (${r.floor || ''})` },
      { key: 'area_sqft', label: 'আয়তন', render: (r) => `${toBn(r.area_sqft)} ব.ফু.` },
      { key: 'pcs', label: 'ডেস্কটপ / ল্যাপটপ', render: (r) => `ডেস্কটপ: ${toBn(r.desktop_count)}, ল্যাপটপ: ${toBn(r.laptop_count)}` },
      { key: 'status_pc', label: 'সচল / অকেজো', render: (r) => `সচল: ${toBn(r.active_devices)} | অকেজো: ${toBn(r.nonfunctional_devices)}` },
      { key: 'peripherals', label: 'প্রজেক্টর ও প্রিন্টার', render: (r) => `প্রজেক্টর: ${toBn(r.projectors)}, প্রিন্টার: ${toBn(r.printers_scanners)}` },
      { key: 'internet', label: 'ইন্টারনেট ও ব্যাকআপ', render: (r) => `${r.internet || '—'} • ${r.power_backup || ''}` },
      { key: 'incharge', label: 'দায়িত্বপ্রাপ্ত শিক্ষক' },
      { key: 'condition', label: 'অবস্থা' }
    ],
    fields: [
      { key: 'name', label: 'কম্পিউটার ল্যাবের নাম', placeholder: 'যেমন: শেখ রাসেল ডিজিটাল ল্যাব' },
      { key: 'building_name', label: 'ভবনের নাম' },
      { key: 'floor', label: 'তলা', type: 'select', options: ['নিচতলা', '২য় তলা', '৩য় তলা', '৪র্থ তলা'] },
      { key: 'room_no', label: 'কক্ষ নং' },
      { key: 'area_sqft', label: 'আয়তন (বর্গফুট)', type: 'number' },
      { key: 'desktop_count', label: 'ডেস্কটপ কম্পিউটার সংখ্যা', type: 'number' },
      { key: 'laptop_count', label: 'ল্যাপটপ সংখ্যা', type: 'number' },
      { key: 'active_devices', label: 'সচল কম্পিউটার সংখ্যা', type: 'number' },
      { key: 'nonfunctional_devices', label: 'অকেজো / মেরামতযোগ্য সংখ্যা', type: 'number' },
      { key: 'projectors', label: 'প্রজেক্টর / স্মার্ট বোর্ড', type: 'number' },
      { key: 'printers_scanners', label: 'প্রিন্টার ও স্ক্যানার', type: 'number' },
      { key: 'internet', label: 'ইন্টারনেট ও ওয়াই-ফাই ব্যবস্থা' },
      { key: 'power_backup', label: 'বিদ্যুৎ ব্যাকআপ (IPS/UPS/সোলার)' },
      { key: 'ac_status', label: 'এসি (AC) অবস্থা' },
      { key: 'incharge', label: 'দায়িত্বপ্রাপ্ত আইসিটি শিক্ষক' },
      { key: 'condition', label: 'বর্তমান অবস্থা', type: 'select', options: ['অতি উত্তম', 'উত্তম', 'ভালো', 'মেরামত প্রয়োজন'] }
    ],
    defaultItem: { name: 'আইসিটি ও কম্পিউটার ল্যাব', building_name: 'ভবন-০৩', floor: 'নিচতলা', room_no: '', area_sqft: 650, desktop_count: 15, laptop_count: 5, active_devices: 20, nonfunctional_devices: 0, projectors: 1, printers_scanners: 1, internet: 'ব্রডব্যান্ড ওয়াই-ফাই সচল', power_backup: 'আইপিএস ব্যাকআপ', ac_status: '২টি সচল', incharge: 'সিনিয়র শিক্ষক (আইসিটি)', condition: 'অতি উত্তম' },
    summarize: (rows) => [
      { label: 'মোট কম্পিউটার ল্যাব', value: `${toBn(rows.length)} টি` },
      { label: 'মোট কম্পিউটার ও ল্যাপটপ', value: `${toBn(rows.reduce((s, r) => s + toNum(r.desktop_count) + toNum(r.laptop_count), 0))} টি`, accent: '#0284c7', bg: '#f0f9ff', border: '#bae6fd' },
      { label: 'সচল কম্পিউটার', value: `${toBn(rows.reduce((s, r) => s + toNum(r.active_devices), 0))} টি`, accent: '#047857', bg: '#ecfdf5', border: '#a7f3d0' },
      { label: 'প্রজেক্টর ও প্রিন্টার', value: `${toBn(rows.reduce((s, r) => s + toNum(r.projectors) + toNum(r.printers_scanners), 0))} টি`, accent: '#7c3aed', bg: '#f5f3ff', border: '#ddd6fe' }
    ]
  },
  common_rooms: {
    listKey: 'common_rooms',
    title: 'কমন রুমের বিস্তারিত তথ্য (Common Rooms)',
    addLabel: '+ নতুন কমন রুম যুক্ত করুন',
    columns: [
      { key: 'name', label: 'কমন রুমের নাম' },
      { key: 'room_type', label: 'ধরন' },
      { key: 'loc', label: 'ভবন ও কক্ষ নং', render: (r) => `${r.building_name || '—'} • কক্ষ ${r.room_no || '—'} (${r.floor || ''})` },
      { key: 'area_sqft', label: 'আয়তন ও ধারণক্ষমতা', render: (r) => `${toBn(r.area_sqft)} ব.ফু. • ${toBn(r.capacity)} জন` },
      { key: 'facilities', label: 'বিদ্যমান সুযোগ-সুবিধা ও আসবাবপত্র' },
      { key: 'condition', label: 'অবস্থা' }
    ],
    fields: [
      { key: 'name', label: 'কমন রুমের নাম', placeholder: 'যেমন: ছাত্রী কমন রুম' },
      { key: 'room_type', label: 'ব্যবহারকারী ক্যাটাগরি', type: 'select', options: ['ছাত্রী কমন রুম', 'ছাত্র কমন রুম', 'শিক্ষক কমন রুম / মিলনায়তন'] },
      { key: 'building_name', label: 'ভবনের নাম' },
      { key: 'floor', label: 'তলা', type: 'select', options: ['নিচতলা', '২য় তলা', '৩য় তলা', '৪র্থ তলা'] },
      { key: 'room_no', label: 'কক্ষ নং' },
      { key: 'area_sqft', label: 'আয়তন (বর্গফুট)', type: 'number' },
      { key: 'capacity', label: 'ধারণক্ষমতা (জন)', type: 'number' },
      { key: 'facilities', label: 'সুযোগ-সুবিধা (আসবাব, ইনডোর গেমস, বিশুদ্ধ পানি)' },
      { key: 'condition', label: 'অবস্থা', type: 'select', options: ['উত্তম', 'ভালো', 'মেরামত প্রয়োজন'] }
    ],
    defaultItem: { name: '', room_type: 'ছাত্রী কমন রুম', building_name: 'ভবন-০৪', floor: 'নিচতলা', room_no: '', area_sqft: 400, capacity: 35, facilities: 'বসার বেঞ্চ, ইনডোর গেমস ও বিশুদ্ধ পানি', condition: 'ভালো' },
    summarize: (rows) => [
      { label: 'মোট কমন রুম', value: `${toBn(rows.length)} টি` },
      { label: 'ছাত্রী কমন রুম', value: `${toBn(rows.filter(r => String(r.room_type || '').includes('ছাত্রী')).length)} টি`, accent: '#db2777', bg: '#fdf2f8', border: '#fbcfe8' },
      { label: 'শিক্ষক মিলনায়তন', value: `${toBn(rows.filter(r => String(r.room_type || '').includes('শিক্ষক')).length)} টি`, accent: '#0284c7', bg: '#f0f9ff', border: '#bae6fd' },
      { label: 'মোট ধারণক্ষমতা', value: `${toBn(rows.reduce((s, r) => s + toNum(r.capacity), 0))} জন`, accent: '#b45309', bg: '#fffbeb', border: '#fde68a' }
    ]
  },
  other_rooms: {
    listKey: 'other_rooms',
    title: 'অন্যান্য কক্ষের বিস্তারিত তথ্য (Other Rooms)',
    addLabel: '+ নতুন কক্ষ যুক্ত করুন',
    columns: [
      { key: 'name', label: 'কক্ষের নাম' },
      { key: 'category', label: 'কক্ষের ধরন' },
      { key: 'loc', label: 'ভবন ও কক্ষ নং', render: (r) => `${r.building_name || '—'} • কক্ষ ${r.room_no || '—'} (${r.floor || ''})` },
      { key: 'area_sqft', label: 'আয়তন (বর্গফুট)', render: (r) => `${toBn(r.area_sqft)} ব.ফু.` },
      { key: 'furniture_summary', label: 'আসবাবপত্র ও সরঞ্জাম' },
      { key: 'condition', label: 'অবস্থা' }
    ],
    fields: [
      { key: 'name', label: 'কক্ষের নাম', placeholder: 'যেমন: প্রধান শিক্ষকের কক্ষ / স্কাউট কক্ষ' },
      { key: 'category', label: 'কক্ষের ক্যাটাগরি', type: 'select', options: ['প্রশাসনিক কক্ষ', 'অফিস কক্ষ', 'পরীক্ষা ও স্টোর রুম', 'অডিটোরিয়াম / হল রুম', 'ধর্মীয় ও সহশিক্ষা কক্ষ', 'চিকিৎসা / ফাস্ট এইড রুম', 'অন্যান্য'] },
      { key: 'building_name', label: 'ভবনের নাম' },
      { key: 'floor', label: 'তলা', type: 'select', options: ['নিচতলা', '২য় তলা', '৩য় তলা', '৪র্থ তলা'] },
      { key: 'room_no', label: 'কক্ষ নং' },
      { key: 'area_sqft', label: 'আয়তন (বর্গফুট)', type: 'number' },
      { key: 'furniture_summary', label: 'আসবাবপত্র ও ব্যবহার্য সরঞ্জাম' },
      { key: 'condition', label: 'অবস্থা', type: 'select', options: ['উত্তম', 'ভালো', 'ব্যবহারযোগ্য', 'মেরামত প্রয়োজন'] }
    ],
    defaultItem: { name: '', category: 'প্রশাসনিক কক্ষ', building_name: 'ভবন-০১', floor: 'নিচতলা', room_no: '', area_sqft: 300, furniture_summary: 'অফিস টেবিল, চেয়ার ও আলমারি', condition: 'ভালো' },
    summarize: (rows) => [
      { label: 'মোট অন্যান্য কক্ষ', value: `${toBn(rows.length)} টি` },
      { label: 'প্রশাসনিক ও অফিস', value: `${toBn(rows.filter(r => String(r.category || '').includes('প্রশাসনিক') || String(r.category || '').includes('অফিস')).length)} টি`, accent: '#0284c7', bg: '#f0f9ff', border: '#bae6fd' },
      { label: 'সহশিক্ষা ও অডিটোরিয়াম', value: `${toBn(rows.filter(r => String(r.category || '').includes('অডিটোরিয়াম') || String(r.category || '').includes('সহশিক্ষা')).length)} টি`, accent: '#7c3aed', bg: '#f5f3ff', border: '#ddd6fe' },
      { label: 'মোট আয়তন', value: `${toBn(rows.reduce((s, r) => s + toNum(r.area_sqft), 0))} বর্গফুট`, accent: '#b45309', bg: '#fffbeb', border: '#fde68a' }
    ]
  }
};

function renderTablePrintHtml(cfg, rows) {
  const ths = cfg.columns.map(c => `<th>${escHtml(c.label)}</th>`).join('');
  const trs = rows.map((r, i) => {
    const tds = cfg.columns.map(c => {
      const v = c.render ? c.render(r) : (r[c.key] ?? '—');
      return `<td>${escHtml(v)}</td>`;
    }).join('');
    return `<tr><td style="text-align:center;">${toBn(i + 1)}</td>${tds}</tr>`;
  }).join('');
  const sums = cfg.summarize(rows).map(s => `<div class="kpi-box"><b>${escHtml(s.value)}</b><small>${escHtml(s.label)}</small></div>`).join('');
  return `
    <div class="kpi-row">${sums}</div>
    <table>
      <thead><tr><th style="width:40px;text-align:center;">ক্রম</th>${ths}</tr></thead>
      <tbody>${trs || `<tr><td colspan="${cfg.columns.length + 1}" style="text-align:center;color:#64748b;">কোনো তথ্য যুক্ত করা হয়নি</td></tr>`}</tbody>
    </table>
  `;
}

function buildInfrastructurePrintHtml(infra) {
  const land = infra.land || {};
  const landT = computeLandTotals(land);
  const san = infra.sanitation || {};
  const sanT = computeSanitationTotals(san);
  const wb = infra.wash_block || {};
  const blocks = Array.isArray(wb.blocks) ? wb.blocks : [];
  const oth = infra.others || {};
  const deeds = Array.isArray(land.deeds) ? land.deeds : [];
  const facList = Array.isArray(oth.facilities_list) ? oth.facilities_list : [];

  return `
    <div class="kpi-row">
      <div class="kpi-box"><b>${toBn(landT.totalDecimal)} শতক (${toBn(landT.totalAcres)} একর)</b><small>মোট ভূমির পরিমাণ</small></div>
      <div class="kpi-box"><b>${toBn(sanT.totalToilets)} টি (সচল ${toBn(sanT.totalUsable)})</b><small>মোট শৌচাগার</small></div>
      <div class="kpi-box"><b>${toBn(blocks.length)} টি</b><small>ওয়াশ ব্লক সংখ্যা</small></div>
      <div class="kpi-box"><b>${toBn(san.water_active_taps || 0)} টি ট্যাপ / ${toBn(san.water_deep_tubewell || 0)} গভীর নলকূপ</b><small>পানীয় জলের ব্যবস্থা</small></div>
    </div>

    <div class="sec-title">১. ভূমির বিবরণ (Land Information)</div>
    <table>
      <tbody>
        <tr><th>মৌজার নাম ও জে.এল. নং</th><td>${escHtml(land.mouza_name || '—')} (জে.এল: ${escHtml(land.jl_no || '—')})</td><th>মালিকানার ধরন</th><td>${escHtml(land.ownership_type || '—')}</td></tr>
        <tr><th>খতিয়ান নম্বর</th><td>${escHtml(land.khatian_no || '—')}</td><th>দাগ নম্বর</th><td>${escHtml(land.dag_no || '—')}</td></tr>
        <tr><th>নামজারি ও খাজনা</th><td>${escHtml(land.mutation_status || '—')} • ${escHtml(land.khajna_year || '—')}</td><th>সীমানা প্রাচীর</th><td>${escHtml(land.boundary_wall || '—')}</td></tr>
        <tr><th>ব্যবহারভিত্তিক ভূমি (শতক)</th><td colspan="3">ভবন ও প্রাঙ্গণ: <b>${toBn(landT.bld)}</b> • খেলার মাঠ: <b>${toBn(landT.play)}</b> • পুকুর: <b>${toBn(landT.pond)}</b> • বাগান: <b>${toBn(landT.garden)}</b> • আবাসিক: <b>${toBn(landT.hostel)}</b> • পতিত/অন্যান্য: <b>${toBn(landT.other)}</b> (সর্বমোট: <b>${toBn(landT.totalDecimal)} শতক</b>)</td></tr>
      </tbody>
    </table>
    ${deeds.length ? `
    <table>
      <thead><tr><th>ক্রম</th><th>খতিয়ান নং</th><th>দাগ নং</th><th>দলিল নং ও তারিখ</th><th>জমি (শতক)</th><th>ব্যবহার ও দাতা/সূত্র</th></tr></thead>
      <tbody>${deeds.map((d, i) => `<tr><td>${toBn(i + 1)}</td><td>${escHtml(d.khatian_no)}</td><td>${escHtml(d.dag_no)}</td><td>${escHtml(d.deed_no)} (${escHtml(d.deed_date)})</td><td>${toBn(d.area_decimal)} শতক</td><td>${escHtml(d.usage_type)} — ${escHtml(d.donor_or_source)}</td></tr>`).join('')}</tbody>
    </table>` : ''}

    <div class="sec-title">২. স্যানিটেশন / শৌচাগার ও পানীয় জল (Sanitation)</div>
    <table>
      <thead><tr><th>ক্যাটাগরি</th><th>মোট সংখ্যা</th><th>ব্যবহারযোগ্য</th><th>অন্যান্য তথ্য</th></tr></thead>
      <tbody>
        <tr><td>ছাত্রদের শৌচাগার</td><td>${toBn(san.student_boys_total)}</td><td>${toBn(san.student_boys_usable)}</td><td>ধরন: ${escHtml(san.sanitation_type || '—')}</td></tr>
        <tr><td>ছাত্রীদের পৃথক শৌচাগার</td><td>${toBn(san.student_girls_total)}</td><td>${toBn(san.student_girls_usable)}</td><td>ন্যাপকিন/হাইজিন ব্যবস্থা: ${escHtml(san.girls_hygiene_disposal || '—')}</td></tr>
        <tr><td>শিক্ষক শৌচাগার (পুরুষ)</td><td>${toBn(san.teacher_male_total)}</td><td>${toBn(san.teacher_male_usable)}</td><td>পানির উৎস: ${escHtml(san.water_source || '—')}</td></tr>
        <tr><td>শিক্ষিকা শৌচাগার (মহিলা)</td><td>${toBn(san.teacher_female_total)}</td><td>${toBn(san.teacher_female_usable)}</td><td>গভীর নলকূপ: ${toBn(san.water_deep_tubewell)}টি, অগভীর: ${toBn(san.water_shallow_tubewell)}টি</td></tr>
        <tr><td>প্রতিবন্ধী বান্ধব শৌচাগার</td><td>${toBn(san.disabled_friendly_count)}</td><td>${toBn(san.disabled_friendly_count)}</td><td>আর্সেনিকমুক্ত: ${escHtml(san.arsenic_free || '—')}</td></tr>
      </tbody>
    </table>

    <div class="sec-title">৩. ওয়াশ ব্লক (Wash Block)</div>
    <table>
      <thead><tr><th>ক্রম</th><th>ওয়াশ ব্লকের নাম</th><th>ব্যবহারকারী</th><th>সাল ও সংস্থা</th><th>টয়লেট ও বেসিন/ট্যাপ</th><th>প্রতিবন্ধী ও MHM সুবিধা</th><th>অবস্থা</th></tr></thead>
      <tbody>${blocks.map((b, i) => `<tr><td>${toBn(i + 1)}</td><td><b>${escHtml(b.name)}</b></td><td>${escHtml(b.category)}</td><td>${escHtml(b.built_year)} • ${escHtml(b.agency)}</td><td>টয়লেট: ${toBn(b.toilet_units)}টি, ট্যাপ: ${toBn(b.basin_taps)}টি</td><td>প্রতিবন্ধী: ${escHtml(b.disabled_friendly)} • MHM: ${escHtml(b.mhm_facility)}</td><td>${escHtml(b.condition)}</td></tr>`).join('') || '<tr><td colspan="7" style="text-align:center;">কোনো ওয়াশ ব্লক নেই</td></tr>'}</tbody>
    </table>

    <div class="sec-title">৪. অন্যান্য অবকাঠামোগত সুযোগ-সুবিধা (Others)</div>
    <table>
      <tbody>
        <tr><th>বিদ্যুৎ সংযোগ</th><td>${escHtml(oth.electricity || '—')}</td><th>ইন্টারনেট সংযোগ</th><td>${escHtml(oth.internet || '—')}</td></tr>
        <tr><th>অগ্নিনির্বাপণ ও ফাস্ট এইড</th><td>অগ্নি-যন্ত্র: ${toBn(oth.fire_extinguisher_count)}টি, ফার্স্ট এইড: ${toBn(oth.first_aid_boxes)}টি</td><th>সিসিটিভি নিরাপত্তা</th><td>${toBn(oth.cctv_cameras)}টি সক্রিয় ক্যামেরা</td></tr>
        <tr><th>সমাবেশ মাঠ ও শহিদ মিনার</th><td>${escHtml(oth.assembly_ground || '—')}</td><th>বাইসাইকেল শেড ও প্রার্থনা কক্ষ</th><td>শেড: ${escHtml(oth.cycle_shed || '—')} • প্রার্থনা কক্ষ: ${escHtml(oth.prayer_room || '—')}</td></tr>
        ${facList.map(f => `<tr><th>${escHtml(f.title)}</th><td colspan="3"><b>[${escHtml(f.status)}]</b> ${escHtml(f.detail)}</td></tr>`).join('')}
      </tbody>
    </table>
  `;
}

// ===========================================================================
// 1A. Public View: বিদ্যালয়ের অবকাঠামোগত সুযোগ-সুবিধা (EMIS Building 4 Tabs)
// ===========================================================================
export function InfrastructurePublicView({ data }) {
  const [tab, setTab] = useState('land');
  const infra = data || {};
  const land = infra.land || {};
  const landT = computeLandTotals(land);
  const san = infra.sanitation || {};
  const sanT = computeSanitationTotals(san);
  const wb = infra.wash_block || {};
  const blocks = Array.isArray(wb.blocks) ? wb.blocks : [];
  const oth = infra.others || {};

  return (
    <div className="submenu-content">
      <div className="modal-hero-badge" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
        <span>🏗️ বিদ্যালয়ের অবকাঠামোগত সুযোগ-সুবিধা (EMIS স্ট্যান্ডার্ড)</span>
        <button
          type="button"
          onClick={() => printEmisPadReport('বিদ্যালয়ের অবকাঠামোগত সুযোগ-সুবিধা প্রতিবেদন', 'ভূমি, স্যানিটেশন, ওয়াশ ব্লক ও অন্যান্য সুযোগ-সুবিধা', buildInfrastructurePrintHtml(infra), false)}
          style={{ background: '#ffffff', color: '#065f46', border: '1.5px solid #047857', borderRadius: '6px', padding: '5px 12px', fontSize: '12px', fontWeight: 800, cursor: 'pointer' }}
        >
          🖨️ বিদ্যালয়ের প্যাডে প্রিন্ট / PDF
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '10px', marginBottom: '14px' }}>
        <StatCard label="মোট জমির পরিমাণ" value={`${toBn(landT.totalDecimal)} শতক (${toBn(landT.totalAcres)} একর)`} />
        <StatCard label="মোট শৌচাগার" value={`${toBn(sanT.totalToilets)} টি (সচল ${toBn(sanT.totalUsable)} টি)`} accent="#0284c7" bg="#f0f9ff" border="#bae6fd" />
        <StatCard label="ওয়াশ ব্লক" value={`${toBn(blocks.length)} টি`} accent="#7c3aed" bg="#f5f3ff" border="#ddd6fe" />
        <StatCard label="সিসিটিভি ও নিরাপত্তা" value={`${toBn(oth.cctv_cameras || 0)} টি ক্যামেরা`} accent="#b45309" bg="#fffbeb" border="#fde68a" />
      </div>

      <SubTabBar tabs={INFRA_TABS} activeKey={tab} onSelect={setTab} />

      {tab === 'land' && (
        <div style={{ display: 'grid', gap: '14px' }}>
          <div style={{ background: '#f8fafc', padding: '14px', borderRadius: '10px', border: '1px solid #cbd5e1' }}>
            <h4 style={{ margin: '0 0 10px', color: '#065f46', fontSize: '14.5px' }}>🗺️ জমির মৌজা, খতিয়ান ও মালিকানা তথ্য</h4>
            <div style={{ overflowX: 'auto' }}>
              <table style={tableStyle}>
                <tbody>
                  <tr><th style={thStyle}>মৌজা ও জে.এল. নং</th><td style={tdStyle}>{land.mouza_name || '—'} (জে.এল: {land.jl_no || '—'})</td><th style={thStyle}>মালিকানার ধরন</th><td style={tdStyle}>{land.ownership_type || '—'}</td></tr>
                  <tr><th style={thStyle}>খতিয়ান নম্বর</th><td style={tdStyle}>{land.khatian_no || '—'}</td><th style={thStyle}>দাগ নম্বর</th><td style={tdStyle}>{land.dag_no || '—'}</td></tr>
                  <tr><th style={thStyle}>নামজারি (Mutation)</th><td style={tdStyle}>{land.mutation_status || '—'}</td><th style={thStyle}>খাজনা পরিশোধ</th><td style={tdStyle}>{land.khajna_year || '—'}</td></tr>
                  <tr><th style={thStyle}>সীমানা প্রাচীর</th><td style={tdStyle} colSpan={3}>{land.boundary_wall || '—'}</td></tr>
                </tbody>
              </table>
            </div>
          </div>

          <div style={{ background: '#ffffff', padding: '14px', borderRadius: '10px', border: '1px solid #cbd5e1' }}>
            <h4 style={{ margin: '0 0 10px', color: '#065f46', fontSize: '14.5px' }}>📊 জমির ব্যবহারভিত্তিক হিসাব (শতক ও একরে)</h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(165px, 1fr))', gap: '10px' }}>
              <StatCard label="মূল ভবন ও প্রাঙ্গণ" value={`${toBn(landT.bld)} শতক`} />
              <StatCard label="খেলার মাঠ" value={`${toBn(landT.play)} শতক`} accent="#0284c7" bg="#f0f9ff" border="#bae6fd" />
              <StatCard label="পুকুর / জলাশয়" value={`${toBn(landT.pond)} শতক`} accent="#0d9488" bg="#f0fdfa" border="#99f6e4" />
              <StatCard label="বাগান ও বৃক্ষরোপণ" value={`${toBn(landT.garden)} শতক`} accent="#16a34a" bg="#f0fdf4" border="#bbf7d0" />
              <StatCard label="আবাসিক / ছাত্রাবাস" value={`${toBn(landT.hostel)} শতক`} accent="#7c3aed" bg="#f5f3ff" border="#ddd6fe" />
              <StatCard label="পতিত / সম্প্রসারণযোগ্য" value={`${toBn(landT.other)} শতক`} accent="#b45309" bg="#fffbeb" border="#fde68a" />
            </div>
          </div>

          <div style={{ background: '#ffffff', padding: '14px', borderRadius: '10px', border: '1px solid #cbd5e1', overflowX: 'auto' }}>
            <h4 style={{ margin: '0 0 10px', color: '#065f46', fontSize: '14.5px' }}>📜 জমির দলিল ও খতিয়ানভিত্তিক তালিকা ({toBn((land.deeds || []).length)} টি)</h4>
            <table style={tableStyle}>
              <thead>
                <tr><th style={thStyle}>ক্রম</th><th style={thStyle}>খতিয়ান নং</th><th style={thStyle}>দাগ নং</th><th style={thStyle}>দলিল নং ও তারিখ</th><th style={thStyle}>পরিমাণ (শতক)</th><th style={thStyle}>ব্যবহারের ধরন</th><th style={thStyle}>দাতা / উৎস</th></tr>
              </thead>
              <tbody>
                {(land.deeds || []).map((d, i) => (
                  <tr key={d.id || i}>
                    <td style={tdStyle}>{toBn(i + 1)}</td>
                    <td style={tdStyle}>{d.khatian_no}</td>
                    <td style={tdStyle}>{d.dag_no}</td>
                    <td style={tdStyle}>{d.deed_no} ({d.deed_date})</td>
                    <td style={tdStyle}><b>{toBn(d.area_decimal)} শতক</b></td>
                    <td style={tdStyle}>{d.usage_type}</td>
                    <td style={tdStyle}>{d.donor_or_source}</td>
                  </tr>
                ))}
                {!(land.deeds || []).length && <tr><td colSpan={7} style={{ ...tdStyle, textAlign: 'center', color: '#64748b' }}>কোনো দলিলের তথ্য যুক্ত নেই।</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'sanitation' && (
        <div style={{ display: 'grid', gap: '14px' }}>
          <div style={{ overflowX: 'auto', background: '#ffffff', padding: '14px', borderRadius: '10px', border: '1px solid #cbd5e1' }}>
            <h4 style={{ margin: '0 0 10px', color: '#065f46', fontSize: '14.5px' }}>🚿 শৌচাগারের শ্রেণিভিত্তিক হিসাব (EMIS Sanitation)</h4>
            <table style={tableStyle}>
              <thead>
                <tr><th style={thStyle}>ব্যবহারকারীর ধরন</th><th style={thStyle}>মোট শৌচাগার</th><th style={thStyle}>ব্যবহারযোগ্য (সচল)</th><th style={thStyle}>অকেজো / মেরামত প্রয়োজন</th></tr>
              </thead>
              <tbody>
                <tr><td style={tdStyle}><b>ছাত্রদের শৌচাগার</b></td><td style={tdStyle}>{toBn(san.student_boys_total)} টি</td><td style={tdStyle}>{toBn(san.student_boys_usable)} টি</td><td style={tdStyle}>{toBn(Math.max(0, toNum(san.student_boys_total) - toNum(san.student_boys_usable)))} টি</td></tr>
                <tr><td style={tdStyle}><b>ছাত্রীদের পৃথক শৌচাগার</b></td><td style={tdStyle}>{toBn(san.student_girls_total)} টি</td><td style={tdStyle}>{toBn(san.student_girls_usable)} টি</td><td style={tdStyle}>{toBn(Math.max(0, toNum(san.student_girls_total) - toNum(san.student_girls_usable)))} টি</td></tr>
                <tr><td style={tdStyle}><b>পুরুষ শিক্ষক শৌচাগার</b></td><td style={tdStyle}>{toBn(san.teacher_male_total)} টি</td><td style={tdStyle}>{toBn(san.teacher_male_usable)} টি</td><td style={tdStyle}>{toBn(Math.max(0, toNum(san.teacher_male_total) - toNum(san.teacher_male_usable)))} টি</td></tr>
                <tr><td style={tdStyle}><b>মহিলা শিক্ষিকা শৌচাগার</b></td><td style={tdStyle}>{toBn(san.teacher_female_total)} টি</td><td style={tdStyle}>{toBn(san.teacher_female_usable)} টি</td><td style={tdStyle}>{toBn(Math.max(0, toNum(san.teacher_female_total) - toNum(san.teacher_female_usable)))} টি</td></tr>
                <tr><td style={tdStyle}><b>বিশেষ চাহিদাসম্পন্ন (প্রতিবন্ধী বান্ধব)</b></td><td style={tdStyle}>{toBn(san.disabled_friendly_count)} টি</td><td style={tdStyle}>{toBn(san.disabled_friendly_count)} টি</td><td style={tdStyle}>০ টি</td></tr>
              </tbody>
            </table>
          </div>
          <div style={{ background: '#f8fafc', padding: '14px', borderRadius: '10px', border: '1px solid #cbd5e1', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '10px', fontSize: '13px' }}>
            <div><b>স্যানিটেশনের ধরন:</b> {san.sanitation_type || '—'}</div>
            <div><b>ছাত্রী হাইজিন/ডিসপোজাল:</b> {san.girls_hygiene_disposal || '—'}</div>
            <div><b>নিরাপদ পানীয় জলের উৎস:</b> {san.water_source || '—'}</div>
            <div><b>নলকূপ ও ট্যাপ:</b> গভীর {toBn(san.water_deep_tubewell)}টি, অগভীর {toBn(san.water_shallow_tubewell)}টি, ট্যাপ {toBn(san.water_active_taps)}টি</div>
            <div><b>আর্সেনিক পরীক্ষা:</b> {san.arsenic_free || '—'}</div>
            <div><b>ড্রেনেজ ও বর্জ্য ব্যবস্থা:</b> {san.drainage_system || '—'}</div>
          </div>
        </div>
      )}

      {tab === 'wash_block' && (
        <div style={{ display: 'grid', gap: '12px' }}>
          <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', padding: '10px 14px', borderRadius: '8px', fontSize: '13px', color: '#1e3a8a', fontWeight: 700 }}>
            🧼 ওয়াশ ব্লক স্থিতি: {wb.has_wash_block || 'হ্যাঁ'} • রিজার্ভ ট্যাংক ও পানি: {wb.running_water_tank || '—'}
          </div>
          <div style={{ overflowX: 'auto', background: '#ffffff', borderRadius: '10px', border: '1px solid #cbd5e1', padding: '12px' }}>
            <table style={tableStyle}>
              <thead>
                <tr><th style={thStyle}>ক্রম</th><th style={thStyle}>ওয়াশ ব্লকের নাম</th><th style={thStyle}>ক্যাটাগরি</th><th style={thStyle}>নির্মাণ সন ও সংস্থা</th><th style={thStyle}>তলা / টয়লেট / বেসিন-ট্যাপ</th><th style={thStyle}>প্রতিবন্ধী / MHM</th><th style={thStyle}>অবস্থা</th></tr>
              </thead>
              <tbody>
                {blocks.map((b, i) => (
                  <tr key={b.id || i}>
                    <td style={tdStyle}>{toBn(i + 1)}</td>
                    <td style={tdStyle}><b>{b.name}</b>{b.remarks && <div style={{ fontSize: '11.5px', color: '#64748b' }}>{b.remarks}</div>}</td>
                    <td style={tdStyle}>{b.category}</td>
                    <td style={tdStyle}>{b.built_year} • {b.agency}</td>
                    <td style={tdStyle}>{toBn(b.floors)} তলা • টয়লেট {toBn(b.toilet_units)}টি • ট্যাপ {toBn(b.basin_taps)}টি</td>
                    <td style={tdStyle}>প্রতিবন্ধী: {b.disabled_friendly}<br />MHM: {b.mhm_facility}</td>
                    <td style={tdStyle}><span style={{ background: '#dcfce7', color: '#166534', padding: '2px 8px', borderRadius: '99px', fontSize: '11.5px', fontWeight: 700 }}>{b.condition}</span></td>
                  </tr>
                ))}
                {!blocks.length && <tr><td colSpan={7} style={{ ...tdStyle, textAlign: 'center', color: '#64748b' }}>কোনো ওয়াশ ব্লকের তথ্য যুক্ত নেই।</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'others' && (
        <div style={{ display: 'grid', gap: '14px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '10px' }}>
            <StatCard label="বিদ্যুৎ ব্যবস্থা" value={oth.electricity || '—'} />
            <StatCard label="ইন্টারনেট / ব্রডব্যান্ড" value={oth.internet || '—'} accent="#0284c7" bg="#f0f9ff" border="#bae6fd" />
            <StatCard label="অগ্নি-নিরাপত্তা ও ফার্স্ট এইড" value={`সিলিন্ডার ${toBn(oth.fire_extinguisher_count)}টি • ফার্স্ট এইড ${toBn(oth.first_aid_boxes)}টি`} accent="#dc2626" bg="#fef2f2" border="#fecaca" />
            <StatCard label="বৃক্ষরোপণ ও সবুজ ক্যাম্পাস" value={`${toBn(oth.tree_plantation_count)} টি বৃক্ষ`} accent="#15803d" bg="#f0fdf4" border="#bbf7d0" />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '12px' }}>
            {(oth.facilities_list || []).map((f, idx) => (
              <div key={f.id || idx} style={{ background: '#f8fafc', padding: '12px 14px', borderRadius: '8px', border: '1px solid #cbd5e1' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                  <b style={{ color: '#0f172a', fontSize: '13.5px' }}>{f.title}</b>
                  <span style={{ background: '#dcfce7', color: '#166534', fontSize: '11px', fontWeight: 700, padding: '2px 8px', borderRadius: '99px' }}>{f.status || 'সচল'}</span>
                </div>
                <p style={{ margin: 0, fontSize: '12.5px', color: '#475569', lineHeight: 1.55 }}>{f.detail}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ===========================================================================
// 1B. Public View: ভবনের বিস্তারিত তথ্য (EMIS BuildingDetail 7 Tabs)
// ===========================================================================
export function BuildingDetailsPublicView({ data }) {
  const [tab, setTab] = useState('buildings');
  const bld = data || {};
  const cfg = BUILDING_TAB_CONFIGS[tab] || BUILDING_TAB_CONFIGS.buildings;
  const rows = Array.isArray(bld[cfg.listKey]) ? bld[cfg.listKey] : [];
  const sums = cfg.summarize(rows);

  const printAllTabsHtml = () => {
    const html = BUILDING_TABS.map((t, idx) => {
      const c = BUILDING_TAB_CONFIGS[t.key];
      const list = Array.isArray(bld[c.listKey]) ? bld[c.listKey] : [];
      return `<div class="sec-title">${toBn(idx + 1)}. ${escHtml(t.label)} (${toBn(list.length)} টি)</div>${renderTablePrintHtml(c, list)}`;
    }).join('');
    printEmisPadReport('বিদ্যালয়ের ভবন ও কক্ষসমূহের পূর্ণাঙ্গ প্রতিবেদন', 'ভবন, শ্রেণিকক্ষ, বিজ্ঞানাগার, গ্রন্থাগার, কম্পিউটার ল্যাব, কমন রুম ও অন্যান্য রুম', html, true);
  };

  return (
    <div className="submenu-content">
      <div className="modal-hero-badge" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
        <span>🏢 ভবনের বিস্তারিত তথ্য (EMIS Building Detail)</span>
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => printEmisPadReport(cfg.title, `মোট এন্ট্রি: ${toBn(rows.length)} টি`, renderTablePrintHtml(cfg, rows), true)}
            style={{ background: '#ffffff', color: '#065f46', border: '1.5px solid #047857', borderRadius: '6px', padding: '5px 11px', fontSize: '12px', fontWeight: 800, cursor: 'pointer' }}
          >
            🖨️ বর্তমান ট্যাব প্রিন্ট
          </button>
          <button
            type="button"
            onClick={printAllTabsHtml}
            style={{ background: '#0f172a', color: '#ffffff', border: 'none', borderRadius: '6px', padding: '5px 11px', fontSize: '12px', fontWeight: 800, cursor: 'pointer' }}
          >
            📥 পূর্ণাঙ্গ ৭-ট্যাব প্রিন্ট / PDF
          </button>
        </div>
      </div>

      <SubTabBar tabs={BUILDING_TABS} activeKey={tab} onSelect={setTab} />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '10px', marginBottom: '14px' }}>
        {sums.map((s, idx) => <StatCard key={idx} {...s} />)}
      </div>

      <div style={{ overflowX: 'auto', background: '#ffffff', borderRadius: '10px', border: '1px solid #cbd5e1', padding: '12px' }}>
        <table style={tableStyle}>
          <thead>
            <tr>
              <th style={{ ...thStyle, width: '42px', textAlign: 'center' }}>ক্রম</th>
              {cfg.columns.map(c => <th key={c.key} style={thStyle}>{c.label}</th>)}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={r.id || i}>
                <td style={{ ...tdStyle, textAlign: 'center', fontWeight: 700 }}>{toBn(i + 1)}</td>
                {cfg.columns.map(c => (
                  <td key={c.key} style={tdStyle}>{c.render ? c.render(r) : (r[c.key] || '—')}</td>
                ))}
              </tr>
            ))}
            {!rows.length && (
              <tr><td colSpan={cfg.columns.length + 1} style={{ ...tdStyle, textAlign: 'center', color: '#64748b' }}>এই বিভাগে কোনো তথ্য যুক্ত নেই।</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ===========================================================================
// 2A. Admin Editor: বিদ্যালয়ের অবকাঠামোগত সুযোগ-সুবিধা
// ===========================================================================
export function InfrastructureAdminSection({ data, onChange, onSave, onReset, onPreview }) {
  const [tab, setTab] = useState('land');
  const infra = data || {};
  const land = infra.land || {};
  const landT = computeLandTotals(land);
  const san = infra.sanitation || {};
  const sanT = computeSanitationTotals(san);
  const wb = infra.wash_block || {};
  const blocks = Array.isArray(wb.blocks) ? wb.blocks : [];
  const oth = infra.others || {};

  const updateSection = (subKey, patch) => {
    onChange({ ...infra, [subKey]: { ...(infra[subKey] || {}), ...patch } });
  };

  // Deed CRUD
  const [deedDraft, setDeedDraft] = useState({ khatian_no: '', dag_no: '', deed_no: '', deed_date: '', area_decimal: 0, usage_type: '', donor_or_source: '' });
  const [editingDeedId, setEditingDeedId] = useState(null);
  const saveDeed = () => {
    if (!deedDraft.khatian_no && !deedDraft.deed_no) return;
    const list = [...(land.deeds || [])];
    if (editingDeedId) {
      const idx = list.findIndex(d => d.id === editingDeedId);
      if (idx >= 0) list[idx] = { ...deedDraft, id: editingDeedId };
    } else {
      list.push({ ...deedDraft, id: 'deed-' + Date.now() });
    }
    updateSection('land', { deeds: list });
    setDeedDraft({ khatian_no: '', dag_no: '', deed_no: '', deed_date: '', area_decimal: 0, usage_type: '', donor_or_source: '' });
    setEditingDeedId(null);
  };

  // Wash block CRUD
  const emptyWb = { name: '', category: 'ছাত্রীদের জন্য', built_year: '২০২৬', agency: 'EED', floors: 1, toilet_units: 2, basin_taps: 4, disabled_friendly: 'হ্যাঁ', mhm_facility: 'হ্যাঁ', condition: 'সচল ও পরিচ্ছন্ন', remarks: '' };
  const [wbDraft, setWbDraft] = useState(emptyWb);
  const [editingWbId, setEditingWbId] = useState(null);
  const saveWb = () => {
    if (!wbDraft.name.trim()) return;
    const list = [...blocks];
    if (editingWbId) {
      const idx = list.findIndex(b => b.id === editingWbId);
      if (idx >= 0) list[idx] = { ...wbDraft, id: editingWbId };
    } else {
      list.push({ ...wbDraft, id: 'wb-' + Date.now() });
    }
    updateSection('wash_block', { blocks: list });
    setWbDraft(emptyWb);
    setEditingWbId(null);
  };

  // Other facilities list CRUD
  const [facDraft, setFacDraft] = useState({ title: '', status: 'সচল', detail: '' });
  const [editingFacId, setEditingFacId] = useState(null);
  const saveFac = () => {
    if (!facDraft.title.trim()) return;
    const list = [...(oth.facilities_list || [])];
    if (editingFacId) {
      const idx = list.findIndex(f => f.id === editingFacId);
      if (idx >= 0) list[idx] = { ...facDraft, id: editingFacId };
    } else {
      list.push({ ...facDraft, id: 'fac-' + Date.now() });
    }
    updateSection('others', { facilities_list: list });
    setFacDraft({ title: '', status: 'সচল', detail: '' });
    setEditingFacId(null);
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', flexWrap: 'wrap', gap: '8px' }}>
        <div>
          <h3 style={{ margin: 0, color: '#065f46', fontSize: '17px' }}>🏗️ বিদ্যালয়ের অবকাঠামোগত সুযোগ-সুবিধা (EMIS স্ট্যান্ডার্ড)</h3>
          <p style={{ margin: '2px 0 0', fontSize: '12px', color: '#64748b' }}>ভূমি, স্যানিটেশন/শৌচাগার, ওয়াশ ব্লক ও অন্যান্য অবকাঠামোগত তথ্য এন্ট্রি ও হালনাগাদ</p>
        </div>
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
          <button type="button" className="btn mini" onClick={() => printEmisPadReport('বিদ্যালয়ের অবকাঠামোগত সুযোগ-সুবিধা প্রতিবেদন', 'ভূমি, স্যানিটেশন, ওয়াশ ব্লক ও অন্যান্য সুযোগ-সুবিধা', buildInfrastructurePrintHtml(infra), false)} style={{ background: '#0f172a', color: '#fff' }}>🖨️ প্যাডে প্রিন্ট</button>
          <button type="button" className="btn mini" onClick={onPreview} style={{ background: '#0284c7', color: '#fff' }}>👁️ প্রিভিউ</button>
          <button type="button" className="btn mini" onClick={onReset} style={{ background: '#f1f5f9', color: '#475569' }}>🔄 রিসেট</button>
          <button type="button" className="btn mini" onClick={() => onSave(infra)} style={{ background: '#059669', color: '#fff', fontWeight: 700 }}>💾 সংরক্ষণ</button>
        </div>
      </div>

      <SubTabBar tabs={INFRA_TABS} activeKey={tab} onSelect={setTab} />

      {tab === 'land' && (
        <div style={{ display: 'grid', gap: '14px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '10px' }}>
            <StatCard label="স্বয়ংক্রিয় মোট ভূমি (শতক)" value={`${toBn(landT.totalDecimal)} শতক`} />
            <StatCard label="একর হিসাব" value={`${toBn(landT.totalAcres)} একর`} accent="#0284c7" bg="#f0f9ff" border="#bae6fd" />
            <StatCard label="দলিল এন্ট্রি সংখ্যা" value={`${toBn((land.deeds || []).length)} টি`} accent="#7c3aed" bg="#f5f3ff" border="#ddd6fe" />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '10px' }}>
            <div><label style={labelStyle}>মৌজার নাম:</label><input style={inputStyle} value={land.mouza_name || ''} onChange={e => updateSection('land', { mouza_name: e.target.value })} /></div>
            <div><label style={labelStyle}>জে.এল. নম্বর:</label><input style={inputStyle} value={land.jl_no || ''} onChange={e => updateSection('land', { jl_no: e.target.value })} /></div>
            <div><label style={labelStyle}>খতিয়ান নম্বর (সিএস/এসএ/আরএস):</label><input style={inputStyle} value={land.khatian_no || ''} onChange={e => updateSection('land', { khatian_no: e.target.value })} /></div>
            <div><label style={labelStyle}>দাগ নম্বরসমূহ:</label><input style={inputStyle} value={land.dag_no || ''} onChange={e => updateSection('land', { dag_no: e.target.value })} /></div>
            <div><label style={labelStyle}>জমির মালিকানা ধরন:</label><input style={inputStyle} value={land.ownership_type || ''} onChange={e => updateSection('land', { ownership_type: e.target.value })} /></div>
            <div><label style={labelStyle}>নামজারি (Mutation) অবস্থা:</label><input style={inputStyle} value={land.mutation_status || ''} onChange={e => updateSection('land', { mutation_status: e.target.value })} /></div>
            <div><label style={labelStyle}>খাজনা পরিশোধের সন:</label><input style={inputStyle} value={land.khajna_year || ''} onChange={e => updateSection('land', { khajna_year: e.target.value })} /></div>
            <div><label style={labelStyle}>সীমানা প্রাচীরের অবস্থা:</label><input style={inputStyle} value={land.boundary_wall || ''} onChange={e => updateSection('land', { boundary_wall: e.target.value })} /></div>
          </div>

          <h4 style={{ margin: '6px 0 2px', color: '#047857', fontSize: '13.5px' }}>জমির ব্যবহারভিত্তিক পরিমাণ (শতক অনুযায়ী লিখুন):</h4>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '10px' }}>
            <div><label style={labelStyle}>মূল ভবন ও প্রাঙ্গণ (শতক):</label><input type="number" style={inputStyle} value={land.building_campus_decimal ?? 0} onChange={e => updateSection('land', { building_campus_decimal: Number(e.target.value) })} /></div>
            <div><label style={labelStyle}>খেলার মাঠ (শতক):</label><input type="number" style={inputStyle} value={land.playground_decimal ?? 0} onChange={e => updateSection('land', { playground_decimal: Number(e.target.value) })} /></div>
            <div><label style={labelStyle}>পুকুর / জলাশয় (শতক):</label><input type="number" style={inputStyle} value={land.pond_decimal ?? 0} onChange={e => updateSection('land', { pond_decimal: Number(e.target.value) })} /></div>
            <div><label style={labelStyle}>বাগান ও বৃক্ষরোপণ (শতক):</label><input type="number" style={inputStyle} value={land.garden_decimal ?? 0} onChange={e => updateSection('land', { garden_decimal: Number(e.target.value) })} /></div>
            <div><label style={labelStyle}>আবাসিক / ছাত্রাবাস (শতক):</label><input type="number" style={inputStyle} value={land.hostel_residential_decimal ?? 0} onChange={e => updateSection('land', { hostel_residential_decimal: Number(e.target.value) })} /></div>
            <div><label style={labelStyle}>পতিত / সম্প্রসারণযোগ্য (শতক):</label><input type="number" style={inputStyle} value={land.fallow_other_decimal ?? 0} onChange={e => updateSection('land', { fallow_other_decimal: Number(e.target.value) })} /></div>
          </div>

          <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1' }}>
            <h4 style={{ margin: '0 0 8px', color: '#065f46', fontSize: '13.5px' }}>📜 দলিল ও খতিয়ানের সারি যোগ/সম্পাদনা করুন:</h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '8px', marginBottom: '8px' }}>
              <input placeholder="খতিয়ান নং" style={inputStyle} value={deedDraft.khatian_no} onChange={e => setDeedDraft({ ...deedDraft, khatian_no: e.target.value })} />
              <input placeholder="দাগ নং" style={inputStyle} value={deedDraft.dag_no} onChange={e => setDeedDraft({ ...deedDraft, dag_no: e.target.value })} />
              <input placeholder="দলিল নং" style={inputStyle} value={deedDraft.deed_no} onChange={e => setDeedDraft({ ...deedDraft, deed_no: e.target.value })} />
              <input placeholder="তারিখ" style={inputStyle} value={deedDraft.deed_date} onChange={e => setDeedDraft({ ...deedDraft, deed_date: e.target.value })} />
              <input type="number" placeholder="জমি (শতক)" style={inputStyle} value={deedDraft.area_decimal} onChange={e => setDeedDraft({ ...deedDraft, area_decimal: Number(e.target.value) })} />
              <input placeholder="ব্যবহারের ধরন" style={inputStyle} value={deedDraft.usage_type} onChange={e => setDeedDraft({ ...deedDraft, usage_type: e.target.value })} />
              <input placeholder="দাতা / উৎস" style={inputStyle} value={deedDraft.donor_or_source} onChange={e => setDeedDraft({ ...deedDraft, donor_or_source: e.target.value })} />
              <button type="button" onClick={saveDeed} style={{ background: '#047857', color: '#fff', border: 'none', borderRadius: '6px', padding: '7px 12px', fontWeight: 700, cursor: 'pointer' }}>{editingDeedId ? '✓ আপডেট' : '+ দলিল যোগ'}</button>
            </div>
            <div style={{ overflowX: 'auto' }}>
              <table style={tableStyle}>
                <thead><tr><th style={thStyle}>খতিয়ান</th><th style={thStyle}>দাগ</th><th style={thStyle}>দলিল ও তারিখ</th><th style={thStyle}>শতক</th><th style={thStyle}>ব্যবহার ও উৎস</th><th style={thStyle}>অ্যাকশন</th></tr></thead>
                <tbody>
                  {(land.deeds || []).map(d => (
                    <tr key={d.id}>
                      <td style={tdStyle}>{d.khatian_no}</td><td style={tdStyle}>{d.dag_no}</td><td style={tdStyle}>{d.deed_no} ({d.deed_date})</td><td style={tdStyle}>{toBn(d.area_decimal)}</td><td style={tdStyle}>{d.usage_type} • {d.donor_or_source}</td>
                      <td style={tdStyle}>
                        <button type="button" className="btn mini" onClick={() => { setDeedDraft({ ...d }); setEditingDeedId(d.id); }} style={{ marginRight: '4px' }}>✏️</button>
                        <button type="button" className="btn mini" onClick={() => updateSection('land', { deeds: (land.deeds || []).filter(x => x.id !== d.id) })} style={{ background: '#fee2e2', color: '#b91c1c' }}>🗑️</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {tab === 'sanitation' && (
        <div style={{ display: 'grid', gap: '12px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))', gap: '10px' }}>
            <StatCard label="মোট শৌচাগার" value={`${toBn(sanT.totalToilets)} টি`} />
            <StatCard label="ব্যবহারযোগ্য (সচল)" value={`${toBn(sanT.totalUsable)} টি`} accent="#0284c7" bg="#f0f9ff" border="#bae6fd" />
            <StatCard label="গভীর ও অগভীর নলকূপ" value={`${toBn(toNum(san.water_deep_tubewell) + toNum(san.water_shallow_tubewell))} টি`} accent="#7c3aed" bg="#f5f3ff" border="#ddd6fe" />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(185px, 1fr))', gap: '10px' }}>
            <div><label style={labelStyle}>ছাত্র শৌচাগার (মোট):</label><input type="number" style={inputStyle} value={san.student_boys_total ?? 0} onChange={e => updateSection('sanitation', { student_boys_total: Number(e.target.value) })} /></div>
            <div><label style={labelStyle}>ছাত্র শৌচাগার (ব্যবহারযোগ্য):</label><input type="number" style={inputStyle} value={san.student_boys_usable ?? 0} onChange={e => updateSection('sanitation', { student_boys_usable: Number(e.target.value) })} /></div>
            <div><label style={labelStyle}>ছাত্রী শৌচাগার (মোট):</label><input type="number" style={inputStyle} value={san.student_girls_total ?? 0} onChange={e => updateSection('sanitation', { student_girls_total: Number(e.target.value) })} /></div>
            <div><label style={labelStyle}>ছাত্রী শৌচাগার (ব্যবহারযোগ্য):</label><input type="number" style={inputStyle} value={san.student_girls_usable ?? 0} onChange={e => updateSection('sanitation', { student_girls_usable: Number(e.target.value) })} /></div>
            <div><label style={labelStyle}>পুরুষ শিক্ষক শৌচাগার (মোট):</label><input type="number" style={inputStyle} value={san.teacher_male_total ?? 0} onChange={e => updateSection('sanitation', { teacher_male_total: Number(e.target.value) })} /></div>
            <div><label style={labelStyle}>পুরুষ শিক্ষক (ব্যবহারযোগ্য):</label><input type="number" style={inputStyle} value={san.teacher_male_usable ?? 0} onChange={e => updateSection('sanitation', { teacher_male_usable: Number(e.target.value) })} /></div>
            <div><label style={labelStyle}>মহিলা শিক্ষিকা (মোট):</label><input type="number" style={inputStyle} value={san.teacher_female_total ?? 0} onChange={e => updateSection('sanitation', { teacher_female_total: Number(e.target.value) })} /></div>
            <div><label style={labelStyle}>মহিলা শিক্ষিকা (ব্যবহারযোগ্য):</label><input type="number" style={inputStyle} value={san.teacher_female_usable ?? 0} onChange={e => updateSection('sanitation', { teacher_female_usable: Number(e.target.value) })} /></div>
            <div><label style={labelStyle}>প্রতিবন্ধী বান্ধব শৌচাগার:</label><input type="number" style={inputStyle} value={san.disabled_friendly_count ?? 0} onChange={e => updateSection('sanitation', { disabled_friendly_count: Number(e.target.value) })} /></div>
            <div><label style={labelStyle}>গভীর নলকূপ সংখ্যা:</label><input type="number" style={inputStyle} value={san.water_deep_tubewell ?? 0} onChange={e => updateSection('sanitation', { water_deep_tubewell: Number(e.target.value) })} /></div>
            <div><label style={labelStyle}>অগভীর নলকূপ সংখ্যা:</label><input type="number" style={inputStyle} value={san.water_shallow_tubewell ?? 0} onChange={e => updateSection('sanitation', { water_shallow_tubewell: Number(e.target.value) })} /></div>
            <div><label style={labelStyle}>সক্রিয় পানির ট্যাপ:</label><input type="number" style={inputStyle} value={san.water_active_taps ?? 0} onChange={e => updateSection('sanitation', { water_active_taps: Number(e.target.value) })} /></div>
            <div><label style={labelStyle}>স্যানিটেশনের ধরন:</label><input style={inputStyle} value={san.sanitation_type || ''} onChange={e => updateSection('sanitation', { sanitation_type: e.target.value })} /></div>
            <div><label style={labelStyle}>ছাত্রীদের হাইজিন/বিন ব্যবস্থা:</label><input style={inputStyle} value={san.girls_hygiene_disposal || ''} onChange={e => updateSection('sanitation', { girls_hygiene_disposal: e.target.value })} /></div>
            <div><label style={labelStyle}>পানীয় জলের উৎস:</label><input style={inputStyle} value={san.water_source || ''} onChange={e => updateSection('sanitation', { water_source: e.target.value })} /></div>
            <div><label style={labelStyle}>আর্সেনিক পরীক্ষা অবস্থা:</label><input style={inputStyle} value={san.arsenic_free || ''} onChange={e => updateSection('sanitation', { arsenic_free: e.target.value })} /></div>
            <div><label style={labelStyle}>ড্রেনেজ ও বর্জ্য ব্যবস্থা:</label><input style={inputStyle} value={san.drainage_system || ''} onChange={e => updateSection('sanitation', { drainage_system: e.target.value })} /></div>
            <div><label style={labelStyle}>মন্তব্য:</label><input style={inputStyle} value={san.remarks || ''} onChange={e => updateSection('sanitation', { remarks: e.target.value })} /></div>
          </div>
        </div>
      )}

      {tab === 'wash_block' && (
        <div style={{ display: 'grid', gap: '12px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '10px' }}>
            <div><label style={labelStyle}>ওয়াশ ব্লক আছে কি?</label><select style={inputStyle} value={wb.has_wash_block || 'হ্যাঁ'} onChange={e => updateSection('wash_block', { has_wash_block: e.target.value })}><option value="হ্যাঁ">হ্যাঁ</option><option value="না">না</option></select></div>
            <div><label style={labelStyle}>রানিং ওয়াটার ও রিজার্ভ ট্যাংক:</label><input style={inputStyle} value={wb.running_water_tank || ''} onChange={e => updateSection('wash_block', { running_water_tank: e.target.value })} /></div>
          </div>

          <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1' }}>
            <h4 style={{ margin: '0 0 8px', color: '#065f46', fontSize: '13.5px' }}>🧼 ওয়াশ ব্লক যুক্ত / সম্পাদনা করুন:</h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '8px', marginBottom: '8px' }}>
              <input placeholder="ওয়াশ ব্লকের নাম" style={inputStyle} value={wbDraft.name} onChange={e => setWbDraft({ ...wbDraft, name: e.target.value })} />
              <select style={inputStyle} value={wbDraft.category} onChange={e => setWbDraft({ ...wbDraft, category: e.target.value })}>
                <option value="ছাত্রীদের জন্য">ছাত্রীদের জন্য</option>
                <option value="ছাত্রদের জন্য">ছাত্রদের জন্য</option>
                <option value="শিক্ষক-শিক্ষিকা">শিক্ষক-শিক্ষিকা</option>
                <option value="সম্মিলিত">সম্মিলিত</option>
              </select>
              <input placeholder="নির্মাণ সন" style={inputStyle} value={wbDraft.built_year} onChange={e => setWbDraft({ ...wbDraft, built_year: e.target.value })} />
              <input placeholder="বাস্তবায়নকারী সংস্থা" style={inputStyle} value={wbDraft.agency} onChange={e => setWbDraft({ ...wbDraft, agency: e.target.value })} />
              <input type="number" placeholder="টয়লেট ইউনিট" style={inputStyle} value={wbDraft.toilet_units} onChange={e => setWbDraft({ ...wbDraft, toilet_units: Number(e.target.value) })} />
              <input type="number" placeholder="বেসিন/ট্যাপ" style={inputStyle} value={wbDraft.basin_taps} onChange={e => setWbDraft({ ...wbDraft, basin_taps: Number(e.target.value) })} />
              <select style={inputStyle} value={wbDraft.disabled_friendly} onChange={e => setWbDraft({ ...wbDraft, disabled_friendly: e.target.value })}><option value="হ্যাঁ">প্রতিবন্ধী বান্ধব: হ্যাঁ</option><option value="না">প্রতিবন্ধী বান্ধব: না</option></select>
              <select style={inputStyle} value={wbDraft.mhm_facility} onChange={e => setWbDraft({ ...wbDraft, mhm_facility: e.target.value })}><option value="হ্যাঁ">MHM সুবিধা: হ্যাঁ</option><option value="না">MHM সুবিধা: না</option><option value="প্রযোজ্য নয়">প্রযোজ্য নয়</option></select>
              <input placeholder="বর্তমান অবস্থা" style={inputStyle} value={wbDraft.condition} onChange={e => setWbDraft({ ...wbDraft, condition: e.target.value })} />
              <button type="button" onClick={saveWb} style={{ background: '#047857', color: '#fff', border: 'none', borderRadius: '6px', padding: '7px 12px', fontWeight: 700, cursor: 'pointer' }}>{editingWbId ? '✓ আপডেট' : '+ ওয়াশ ব্লক যোগ'}</button>
            </div>
            <div style={{ overflowX: 'auto' }}>
              <table style={tableStyle}>
                <thead><tr><th style={thStyle}>নাম</th><th style={thStyle}>ক্যাটাগরি</th><th style={thStyle}>সন ও সংস্থা</th><th style={thStyle}>টয়লেট/ট্যাপ</th><th style={thStyle}>অবস্থা</th><th style={thStyle}>অ্যাকশন</th></tr></thead>
                <tbody>
                  {blocks.map(b => (
                    <tr key={b.id}>
                      <td style={tdStyle}><b>{b.name}</b></td><td style={tdStyle}>{b.category}</td><td style={tdStyle}>{b.built_year} • {b.agency}</td><td style={tdStyle}>{toBn(b.toilet_units)} / {toBn(b.basin_taps)}</td><td style={tdStyle}>{b.condition}</td>
                      <td style={tdStyle}>
                        <button type="button" className="btn mini" onClick={() => { setWbDraft({ ...b }); setEditingWbId(b.id); }} style={{ marginRight: '4px' }}>✏️</button>
                        <button type="button" className="btn mini" onClick={() => updateSection('wash_block', { blocks: blocks.filter(x => x.id !== b.id) })} style={{ background: '#fee2e2', color: '#b91c1c' }}>🗑️</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {tab === 'others' && (
        <div style={{ display: 'grid', gap: '12px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '10px' }}>
            <div><label style={labelStyle}>বিদ্যুৎ সংযোগ ও বিকল্প:</label><input style={inputStyle} value={oth.electricity || ''} onChange={e => updateSection('others', { electricity: e.target.value })} /></div>
            <div><label style={labelStyle}>ইন্টারনেট ও ওয়াই-ফাই:</label><input style={inputStyle} value={oth.internet || ''} onChange={e => updateSection('others', { internet: e.target.value })} /></div>
            <div><label style={labelStyle}>অগ্নিনির্বাপণ যন্ত্র সংখ্যা:</label><input type="number" style={inputStyle} value={oth.fire_extinguisher_count ?? 0} onChange={e => updateSection('others', { fire_extinguisher_count: Number(e.target.value) })} /></div>
            <div><label style={labelStyle}>ফার্স্ট এইড বক্স সংখ্যা:</label><input type="number" style={inputStyle} value={oth.first_aid_boxes ?? 0} onChange={e => updateSection('others', { first_aid_boxes: Number(e.target.value) })} /></div>
            <div><label style={labelStyle}>সিসিটিভি ক্যামেরা সংখ্যা:</label><input type="number" style={inputStyle} value={oth.cctv_cameras ?? 0} onChange={e => updateSection('others', { cctv_cameras: Number(e.target.value) })} /></div>
            <div><label style={labelStyle}>বৃক্ষরোপণ সংখ্যা:</label><input type="number" style={inputStyle} value={oth.tree_plantation_count ?? 0} onChange={e => updateSection('others', { tree_plantation_count: Number(e.target.value) })} /></div>
            <div><label style={labelStyle}>সমাবেশ মাঠ ও শহিদ মিনার:</label><input style={inputStyle} value={oth.assembly_ground || ''} onChange={e => updateSection('others', { assembly_ground: e.target.value })} /></div>
            <div><label style={labelStyle}>বাইসাইকেল শেড:</label><input style={inputStyle} value={oth.cycle_shed || ''} onChange={e => updateSection('others', { cycle_shed: e.target.value })} /></div>
            <div><label style={labelStyle}>প্রার্থনা কক্ষ:</label><input style={inputStyle} value={oth.prayer_room || ''} onChange={e => updateSection('others', { prayer_room: e.target.value })} /></div>
            <div><label style={labelStyle}>ক্যান্টিন / টিফিন ব্যবস্থা:</label><input style={inputStyle} value={oth.canteen || ''} onChange={e => updateSection('others', { canteen: e.target.value })} /></div>
          </div>

          <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1' }}>
            <h4 style={{ margin: '0 0 8px', color: '#065f46', fontSize: '13.5px' }}>➕ অন্যান্য সুযোগ-সুবিধা কার্ড যোগ/সম্পাদনা করুন:</h4>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 130px 2fr auto', gap: '8px', marginBottom: '8px' }}>
              <input placeholder="সুবিধার শিরোনাম" style={inputStyle} value={facDraft.title} onChange={e => setFacDraft({ ...facDraft, title: e.target.value })} />
              <select style={inputStyle} value={facDraft.status} onChange={e => setFacDraft({ ...facDraft, status: e.target.value })}><option value="সচল">সচল</option><option value="প্রস্তাবিত">প্রস্তাবিত</option><option value="মেরামতযোগ্য">মেরামতযোগ্য</option></select>
              <input placeholder="বিস্তারিত বিবরণ" style={inputStyle} value={facDraft.detail} onChange={e => setFacDraft({ ...facDraft, detail: e.target.value })} />
              <button type="button" onClick={saveFac} style={{ background: '#047857', color: '#fff', border: 'none', borderRadius: '6px', padding: '7px 14px', fontWeight: 700, cursor: 'pointer' }}>{editingFacId ? '✓ আপডেট' : '+ যোগ করুন'}</button>
            </div>
            {(oth.facilities_list || []).map(f => (
              <div key={f.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#fff', border: '1px solid #e2e8f0', borderRadius: '6px', padding: '7px 10px', marginBottom: '6px', gap: '8px' }}>
                <div style={{ fontSize: '12.5px' }}><b>{f.title}</b> <span style={{ color: '#047857', fontWeight: 700 }}>[{f.status}]</span> — {f.detail}</div>
                <div style={{ display: 'flex', gap: '4px' }}>
                  <button type="button" className="btn mini" onClick={() => { setFacDraft({ ...f }); setEditingFacId(f.id); }}>✏️</button>
                  <button type="button" className="btn mini" onClick={() => updateSection('others', { facilities_list: (oth.facilities_list || []).filter(x => x.id !== f.id) })} style={{ background: '#fee2e2', color: '#b91c1c' }}>🗑️</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ===========================================================================
// 2B. Admin Editor: ভবনের বিস্তারিত তথ্য (EMIS BuildingDetail 7 Tabs)
// ===========================================================================
export function BuildingDetailsAdminSection({ data, onChange, onSave, onReset, onPreview }) {
  const [tab, setTab] = useState('buildings');
  const bld = data || {};
  const cfg = BUILDING_TAB_CONFIGS[tab] || BUILDING_TAB_CONFIGS.buildings;
  const rows = Array.isArray(bld[cfg.listKey]) ? bld[cfg.listKey] : [];

  const [draft, setDraft] = useState(() => ({ ...BUILDING_TAB_CONFIGS.buildings.defaultItem }));
  const [editingId, setEditingId] = useState(null);

  const switchTab = (nextKey) => {
    setTab(nextKey);
    const nextCfg = BUILDING_TAB_CONFIGS[nextKey];
    setDraft({ ...(nextCfg?.defaultItem || {}) });
    setEditingId(null);
  };

  const handleAddOrUpdate = () => {
    const updatedList = [...rows];
    if (editingId) {
      const idx = updatedList.findIndex(r => r.id === editingId);
      if (idx >= 0) updatedList[idx] = { ...draft, id: editingId };
    } else {
      updatedList.push({ ...draft, id: `${tab}-${Date.now()}` });
    }
    onChange({ ...bld, [cfg.listKey]: updatedList });
    setDraft({ ...cfg.defaultItem });
    setEditingId(null);
  };

  const handleDelete = (id) => {
    if (!confirm('আপনি কি এই তথ্যটি তালিকা থেকে মুছে ফেলতে চান?')) return;
    onChange({ ...bld, [cfg.listKey]: rows.filter(r => r.id !== id) });
    if (editingId === id) {
      setDraft({ ...cfg.defaultItem });
      setEditingId(null);
    }
  };

  const printAllTabsHtml = () => {
    const html = BUILDING_TABS.map((t, idx) => {
      const c = BUILDING_TAB_CONFIGS[t.key];
      const list = Array.isArray(bld[c.listKey]) ? bld[c.listKey] : [];
      return `<div class="sec-title">${toBn(idx + 1)}. ${escHtml(t.label)} (${toBn(list.length)} টি)</div>${renderTablePrintHtml(c, list)}`;
    }).join('');
    printEmisPadReport('বিদ্যালয়ের ভবন ও কক্ষসমূহের পূর্ণাঙ্গ প্রতিবেদন', 'ভবন, শ্রেণিকক্ষ, বিজ্ঞানাগার, গ্রন্থাগার, কম্পিউটার ল্যাব, কমন রুম ও অন্যান্য রুম', html, true);
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', flexWrap: 'wrap', gap: '8px' }}>
        <div>
          <h3 style={{ margin: 0, color: '#065f46', fontSize: '17px' }}>🏢 ভবনের বিস্তারিত তথ্য (EMIS স্ট্যান্ডার্ড — ৭টি উপ-বিভাগ)</h3>
          <p style={{ margin: '2px 0 0', fontSize: '12px', color: '#64748b' }}>ভবন, শ্রেণিকক্ষ, বিজ্ঞানাগার, গ্রন্থাগার, কম্পিউটার ল্যাব, কমন রুম ও অন্যান্য রুম ব্যবস্থাপনা</p>
        </div>
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
          <button type="button" className="btn mini" onClick={() => printEmisPadReport(cfg.title, `মোট এন্ট্রি: ${toBn(rows.length)} টি`, renderTablePrintHtml(cfg, rows), true)} style={{ background: '#0f172a', color: '#fff' }}>🖨️ বর্তমান ট্যাব প্রিন্ট</button>
          <button type="button" className="btn mini" onClick={printAllTabsHtml} style={{ background: '#1e3a8a', color: '#fff' }}>📥 ৭-ট্যাব পূর্ণাঙ্গ প্রিন্ট</button>
          <button type="button" className="btn mini" onClick={onPreview} style={{ background: '#0284c7', color: '#fff' }}>👁️ প্রিভিউ</button>
          <button type="button" className="btn mini" onClick={onReset} style={{ background: '#f1f5f9', color: '#475569' }}>🔄 রিসেট</button>
          <button type="button" className="btn mini" onClick={() => onSave(bld)} style={{ background: '#059669', color: '#fff', fontWeight: 700 }}>💾 সংরক্ষণ</button>
        </div>
      </div>

      <SubTabBar tabs={BUILDING_TABS} activeKey={tab} onSelect={switchTab} />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '10px', marginBottom: '14px' }}>
        {cfg.summarize(rows).map((s, idx) => <StatCard key={idx} {...s} />)}
      </div>

      <div style={{ background: '#f8fafc', padding: '14px', borderRadius: '10px', border: '1px solid #cbd5e1', marginBottom: '14px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
          <h4 style={{ margin: 0, color: '#065f46', fontSize: '14px' }}>{editingId ? '✏️ নির্বাচিত তথ্য হালনাগাদ করুন' : cfg.addLabel}</h4>
          {editingId && (
            <button type="button" className="btn mini" onClick={() => { setEditingId(null); setDraft({ ...cfg.defaultItem }); }} style={{ background: '#e2e8f0', color: '#334155' }}>✕ বাতিল</button>
          )}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))', gap: '9px' }}>
          {cfg.fields.map(f => (
            <div key={f.key}>
              <label style={labelStyle}>{f.label}:</label>
              {f.type === 'select' ? (
                <select style={inputStyle} value={draft[f.key] ?? ''} onChange={e => setDraft({ ...draft, [f.key]: e.target.value })}>
                  {f.options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                </select>
              ) : (
                <input
                  type={f.type === 'number' ? 'number' : 'text'}
                  placeholder={f.placeholder || ''}
                  style={inputStyle}
                  value={draft[f.key] ?? ''}
                  onChange={e => {
                    const val = f.type === 'number' ? Number(e.target.value) : e.target.value;
                    const next = { ...draft, [f.key]: val };
                    if (tab === 'classrooms' && (f.key === 'length_ft' || f.key === 'width_ft')) {
                      const len = f.key === 'length_ft' ? val : toNum(draft.length_ft);
                      const wid = f.key === 'width_ft' ? val : toNum(draft.width_ft);
                      if (len > 0 && wid > 0) next.area_sqft = Math.round(len * wid);
                    }
                    setDraft(next);
                  }}
                />
              )}
            </div>
          ))}
        </div>
        <div style={{ marginTop: '10px', display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
          <button type="button" onClick={handleAddOrUpdate} style={{ background: '#047857', color: '#ffffff', border: 'none', borderRadius: '6px', padding: '8px 16px', fontWeight: 800, fontSize: '12.5px', cursor: 'pointer' }}>
            {editingId ? '✓ পরিবর্তন তালিকাভুক্ত করুন' : cfg.addLabel}
          </button>
        </div>
      </div>

      <div style={{ overflowX: 'auto', background: '#ffffff', borderRadius: '10px', border: '1px solid #cbd5e1', padding: '12px' }}>
        <table style={tableStyle}>
          <thead>
            <tr>
              <th style={{ ...thStyle, width: '40px', textAlign: 'center' }}>ক্রম</th>
              {cfg.columns.map(c => <th key={c.key} style={thStyle}>{c.label}</th>)}
              <th style={{ ...thStyle, width: '88px', textAlign: 'center' }}>অ্যাকশন</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={r.id || i}>
                <td style={{ ...tdStyle, textAlign: 'center', fontWeight: 700 }}>{toBn(i + 1)}</td>
                {cfg.columns.map(c => <td key={c.key} style={tdStyle}>{c.render ? c.render(r) : (r[c.key] || '—')}</td>)}
                <td style={{ ...tdStyle, textAlign: 'center', whiteSpace: 'nowrap' }}>
                  <button type="button" className="btn mini" onClick={() => { setDraft({ ...cfg.defaultItem, ...r }); setEditingId(r.id); }} style={{ marginRight: '4px' }} title="সম্পাদনা">✏️</button>
                  <button type="button" className="btn mini" onClick={() => handleDelete(r.id)} style={{ background: '#fee2e2', color: '#b91c1c' }} title="মুছুন">🗑️</button>
                </td>
              </tr>
            ))}
            {!rows.length && (
              <tr><td colSpan={cfg.columns.length + 2} style={{ ...tdStyle, textAlign: 'center', color: '#64748b' }}>এই ট্যাবে কোনো রেকর্ড নেই। উপরের ফরম থেকে যুক্ত করুন।</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
