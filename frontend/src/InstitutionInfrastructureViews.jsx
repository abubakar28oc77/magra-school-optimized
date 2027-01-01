import React, { useState, useEffect, useRef } from 'react';
import { SCHOOL_PAD_HEADER_HTML, SCHOOL_PAD_STYLES } from './schoolPadHeader';
import { getStoredInstitutionData, saveStoredInstitutionData, DEFAULT_INSTITUTION_DATA } from './defaultInstitutionData';

const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
export const toBn = (val) => {
  if (val === null || val === undefined || val === '') return '—';
  return String(val).replace(/\d/g, d => BN_DIGITS[Number(d)] ?? d);
};

const toBnDecimal = (val) => {
  const n = toNum(val);
  return toBn(n.toFixed(2));
};

const toNum = (v) => {
  if (v === null || v === undefined || v === '') return 0;
  const en = String(v).replace(/[০-৯]/g, d => String(BN_DIGITS.indexOf(d))).replace(/[^0-9.]/g, '');
  const n = parseFloat(en);
  return Number.isFinite(n) ? n : 0;
};

export const escHtml = (str) => String(str ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');

const INFRA_TABS = [
  { key: 'land', label: 'ভূমি', icon: '🗺️' },
  { key: 'sanitation', label: 'স্যানিটেশন/শৌচাগার', icon: '🚿' },
  { key: 'drinking_water', label: 'পানীয় জল', icon: '🚰' },
  { key: 'wash_block', label: 'ওয়াশ ব্লক', icon: '🧼' },
  { key: 'others', label: 'অন্যান্য', icon: '⚡' }
];

const BUILDING_TABS = [
  { key: 'buildings', label: 'ভবনের বিস্তারিত তথ্য', icon: '🏢' },
  { key: 'head_teacher_offices', label: 'প্রধান শিক্ষকের অফিসরুম', icon: '🏛️' },
  { key: 'teachers_lounges', label: 'শিক্ষক মিলনায়তন', icon: '👨‍🏫' },
  { key: 'girls_common_rooms', label: 'ছাত্রী কমনরুম', icon: '🌸' },
  { key: 'classrooms', label: 'শ্রেণিকক্ষ', icon: '🏫' },
  { key: 'science_labs', label: 'বিজ্ঞানাগার', icon: '🔬' },
  { key: 'library_rooms', label: 'গ্রন্থাগার', icon: '📚' },
  { key: 'computer_labs', label: 'কম্পিউটার ল্যাব', icon: '💻' },
  { key: 'multimedia_classrooms', label: 'মাল্টিমিডিয়া ক্লাসরুম', icon: '📽️' },
  { key: 'auditoriums', label: 'অডিটোরিয়াম', icon: '🎭' },
  { key: 'language_clubs', label: 'ল্যাংগুয়েজ ক্লাব', icon: '🗣️' },
  { key: 'store_rooms', label: 'স্টোররুম', icon: '📦' },
  { key: 'other_rooms', label: 'অন্যান্য রুম', icon: '🚪' }
];

const YES_NO = ['হ্যাঁ', 'না'];
const YES_NO_NA = ['হ্যাঁ', 'না', 'প্রযোজ্য নয়'];

function buildInteractiveResizeBundle({ layoutKey, initialMode, tableSelector, defaultsByMode }) {
  const defInit = defaultsByMode[initialMode] || defaultsByMode.portrait;
  const styles = `
    .resize-tools-row { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; width: 100%; padding-top: 6px; margin-top: 6px; border-top: 1px dashed #99f6e4; font-size: 11.5px; color: #0f172a; }
    .rt-tip { font-size: 11px; font-weight: 700; color: #0f766e; background: #ecfdf5; border: 1px solid #a7f3d0; padding: 2px 8px; border-radius: 5px; }
    .rt-ctrl { display: inline-flex; align-items: center; gap: 5px; font-weight: 700; color: #334155; background: #ffffff; border: 1px solid #cbd5e1; border-radius: 6px; padding: 2px 8px; }
    .rt-ctrl input[type="range"] { width: 92px; accent-color: #047857; cursor: pointer; vertical-align: middle; }
    .rt-ctrl b { min-width: 34px; text-align: right; color: #047857; font-size: 11px; }
    th.resizable-th { position: relative; }
    ${tableSelector} th, ${tableSelector} td { box-sizing: border-box; }
    body.has-table-col-resized ${tableSelector} { table-layout: fixed !important; width: 100% !important; }
    body.has-table-col-resized ${tableSelector} th,
    body.has-table-col-resized ${tableSelector} td { box-sizing: border-box !important; overflow-wrap: anywhere !important; word-break: break-word !important; }
    .col-resizer { position: absolute; top: 0; right: -3px; width: 7px; height: 100%; cursor: col-resize; z-index: 6; user-select: none; touch-action: none; }
    .col-resizer::after { content: ''; position: absolute; top: 18%; bottom: 18%; left: 2.5px; width: 2px; background: rgba(15, 118, 110, 0.38); border-radius: 2px; transition: all 0.12s; }
    th.resizable-th:hover .col-resizer::after, .col-resizer.dragging::after { background: #047857; width: 3px; left: 2px; top: 6%; bottom: 6%; }
    body.has-table-custom-font ${tableSelector} th,
    body.has-table-custom-font ${tableSelector} td,
    body.has-table-custom-font ${tableSelector} .cell-kv-row { font-size: var(--tbl-font) !important; }
    body.has-table-custom-rows ${tableSelector} th { padding-top: var(--tbl-pad-v) !important; padding-bottom: var(--tbl-pad-v) !important; }
    body.has-table-custom-rows ${tableSelector} tbody td:not(.kv-cell),
    body.has-table-custom-rows ${tableSelector} .cell-kv-row { padding-top: var(--tbl-pad-v) !important; padding-bottom: var(--tbl-pad-v) !important; min-height: var(--tbl-row-min) !important; }
    body.has-table-custom-rows ${tableSelector} tbody tr { height: var(--tbl-tr-min, auto); }
    @media print {
      .resize-tools-row, .col-resizer { display: none !important; }
    }
  `;

  const controlsHtml = `
    <div class="resize-tools-row">
      <span class="rt-tip">↔️ টেবিল হেডারের ডান প্রান্ত টেনে কলাম ছোট-বড় করুন</span>
      <label class="rt-ctrl">
        <span>↕️ রো উচ্চতা:</span>
        <input type="range" id="rng-row-pad" min="2" max="24" step="1" value="${defInit.padV}" oninput="onLabRowRangeChange(this.value)" />
        <b id="val-row-pad">${defInit.padV}px</b>
      </label>
      <label class="rt-ctrl">
        <span>🔠 ফন্ট:</span>
        <input type="range" id="rng-font-px" min="7.5" max="14" step="0.5" value="${defInit.fontPx}" oninput="onLabFontRangeChange(this.value)" />
        <b id="val-font-px">${defInit.fontPx}px</b>
      </label>
      <button type="button" class="btn-mode" onclick="saveInteractiveTableLayout()">💾 মাপ সেভ করুন</button>
      <button type="button" class="btn-mode" onclick="resetInteractiveTableLayout()">🔄 রিসেট</button>
      <span id="layout-save-status" style="font-size:11px;font-weight:800;color:#047857;"></span>
    </div>
  `;

  const script = `
    var __LAYOUT_KEY_PREFIX = 'magra_print_layout_${String(layoutKey).replace(/[^a-zA-Z0-9_-]/g, '_')}';
    var __MODE_DEFAULTS = ${JSON.stringify(defaultsByMode)};
    var __CUR_RESIZE_MODE = '${initialMode}';
    var __CUSTOM_COL_PCTS = null;

    function getTargetTable() {
      return document.querySelector('${tableSelector}');
    }
    function snapshotOrigThStyles(tbl) {
      if (!tbl || tbl.dataset.origSnap) return;
      var ths = tbl.querySelectorAll('thead th');
      for (var i = 0; i < ths.length; i++) {
        ths[i].dataset.origStyleWidth = ths[i].style.width || '';
      }
      tbl.dataset.origLayout = tbl.style.tableLayout || '';
      tbl.dataset.origSnap = '1';
    }
    function applyColPctsToTable(tbl, pcts) {
      if (!tbl || !Array.isArray(pcts) || !pcts.length) return;
      snapshotOrigThStyles(tbl);
      var ths = tbl.querySelectorAll('thead th');
      if (ths.length !== pcts.length) return;
      document.body.classList.add('has-table-col-resized');
      tbl.style.setProperty('table-layout', 'fixed', 'important');
      tbl.style.setProperty('width', '100%', 'important');
      for (var i = 0; i < ths.length; i++) {
        ths[i].style.setProperty('width', Number(pcts[i]).toFixed(4) + '%', 'important');
      }
      __CUSTOM_COL_PCTS = pcts.slice();
    }
    function clearCustomColPcts(tbl) {
      document.body.classList.remove('has-table-col-resized');
      if (!tbl) return;
      var ths = tbl.querySelectorAll('thead th');
      for (var i = 0; i < ths.length; i++) {
        ths[i].style.removeProperty('width');
        if (ths[i].dataset.origStyleWidth) {
          ths[i].style.width = ths[i].dataset.origStyleWidth;
        }
      }
      tbl.style.removeProperty('table-layout');
      tbl.style.removeProperty('width');
      if (tbl.dataset.origLayout) tbl.style.tableLayout = tbl.dataset.origLayout;
      __CUSTOM_COL_PCTS = null;
    }
    function onLabRowRangeChange(val) {
      var v = parseFloat(val);
      if (!isFinite(v)) return;
      document.body.classList.add('has-table-custom-rows');
      document.documentElement.style.setProperty('--tbl-pad-v', v + 'px');
      document.documentElement.style.setProperty('--tbl-row-min', Math.round(v * 2.2 + 12) + 'px');
      document.documentElement.style.setProperty('--tbl-tr-min', Math.round(v * 3.8 + 14) + 'px');
      var lbl = document.getElementById('val-row-pad');
      if (lbl) lbl.textContent = v + 'px';
      if (typeof equalizeKvRows === 'function') equalizeKvRows();
    }
    function onLabFontRangeChange(val) {
      var v = parseFloat(val);
      if (!isFinite(v)) return;
      document.body.classList.add('has-table-custom-font');
      document.documentElement.style.setProperty('--tbl-font', v + 'px');
      var lbl = document.getElementById('val-font-px');
      if (lbl) lbl.textContent = v + 'px';
      if (typeof equalizeKvRows === 'function') equalizeKvRows();
    }
    function flashLayoutStatus(msg) {
      var el = document.getElementById('layout-save-status');
      if (!el) return;
      el.textContent = msg;
      clearTimeout(window.__layoutStatusTimer);
      window.__layoutStatusTimer = setTimeout(function() { if (el) el.textContent = ''; }, 2400);
    }
    function saveInteractiveTableLayout() {
      try {
        var rEl = document.getElementById('rng-row-pad');
        var fEl = document.getElementById('rng-font-px');
        var payload = {
          colPcts: __CUSTOM_COL_PCTS,
          padV: document.body.classList.contains('has-table-custom-rows') && rEl ? parseFloat(rEl.value) : null,
          fontPx: document.body.classList.contains('has-table-custom-font') && fEl ? parseFloat(fEl.value) : null
        };
        localStorage.setItem(__LAYOUT_KEY_PREFIX + '_' + __CUR_RESIZE_MODE, JSON.stringify(payload));
        flashLayoutStatus('✓ মাপ সেভ হয়েছে!');
      } catch (e) {
        flashLayoutStatus('সেভ ব্যর্থ');
      }
    }
    function resetInteractiveTableLayout() {
      try { localStorage.removeItem(__LAYOUT_KEY_PREFIX + '_' + __CUR_RESIZE_MODE); } catch (e) {}
      var tbl = getTargetTable();
      clearCustomColPcts(tbl);
      document.body.classList.remove('has-table-custom-rows', 'has-table-custom-font');
      document.documentElement.style.removeProperty('--tbl-pad-v');
      document.documentElement.style.removeProperty('--tbl-row-min');
      document.documentElement.style.removeProperty('--tbl-tr-min');
      document.documentElement.style.removeProperty('--tbl-font');
      var def = __MODE_DEFAULTS[__CUR_RESIZE_MODE] || __MODE_DEFAULTS.portrait;
      var rEl = document.getElementById('rng-row-pad');
      var fEl = document.getElementById('rng-font-px');
      var rLbl = document.getElementById('val-row-pad');
      var fLbl = document.getElementById('val-font-px');
      if (rEl) rEl.value = def.padV;
      if (fEl) fEl.value = def.fontPx;
      if (rLbl) rLbl.textContent = def.padV + 'px';
      if (fLbl) fLbl.textContent = def.fontPx + 'px';
      if (typeof equalizeKvRows === 'function') equalizeKvRows();
      flashLayoutStatus('🔄 ডিফল্ট হয়েছে');
    }
    function loadSavedTableLayoutForMode(mode) {
      __CUR_RESIZE_MODE = mode || 'portrait';
      var tbl = getTargetTable();
      clearCustomColPcts(tbl);
      document.body.classList.remove('has-table-custom-rows', 'has-table-custom-font');
      document.documentElement.style.removeProperty('--tbl-pad-v');
      document.documentElement.style.removeProperty('--tbl-row-min');
      document.documentElement.style.removeProperty('--tbl-tr-min');
      document.documentElement.style.removeProperty('--tbl-font');
      var def = __MODE_DEFAULTS[__CUR_RESIZE_MODE] || __MODE_DEFAULTS.portrait;
      var rEl = document.getElementById('rng-row-pad');
      var fEl = document.getElementById('rng-font-px');
      var rLbl = document.getElementById('val-row-pad');
      var fLbl = document.getElementById('val-font-px');
      if (rEl) rEl.value = def.padV;
      if (fEl) fEl.value = def.fontPx;
      if (rLbl) rLbl.textContent = def.padV + 'px';
      if (fLbl) fLbl.textContent = def.fontPx + 'px';
      try {
        var raw = localStorage.getItem(__LAYOUT_KEY_PREFIX + '_' + __CUR_RESIZE_MODE);
        if (raw) {
          var saved = JSON.parse(raw);
          if (saved && Array.isArray(saved.colPcts)) applyColPctsToTable(tbl, saved.colPcts);
          if (saved && saved.padV !== null && saved.padV !== undefined) {
            if (rEl) rEl.value = saved.padV;
            onLabRowRangeChange(saved.padV);
          }
          if (saved && saved.fontPx !== null && saved.fontPx !== undefined) {
            if (fEl) fEl.value = saved.fontPx;
            onLabFontRangeChange(saved.fontPx);
          }
        }
      } catch (e) {}
      if (typeof equalizeKvRows === 'function') equalizeKvRows();
    }
    function attachColumnResizers() {
      var tbl = getTargetTable();
      if (!tbl) return;
      snapshotOrigThStyles(tbl);
      var ths = tbl.querySelectorAll('thead th');
      for (var i = 0; i < ths.length - 1; i++) {
        (function(colIdx) {
          var th = ths[colIdx];
          if (th.querySelector('.col-resizer')) return;
          th.classList.add('resizable-th');
          var handle = document.createElement('span');
          handle.className = 'col-resizer';
          handle.title = 'ডান-বাম টেনে কলাম ছোট-বড় করুন';
          handle.addEventListener('mousedown', function(e) {
            e.preventDefault();
            e.stopPropagation();
            var totW = tbl.getBoundingClientRect().width;
            if (totW <= 0) return;
            if (!__CUSTOM_COL_PCTS) {
              var curThs = tbl.querySelectorAll('thead th');
              var pxWidths = [];
              var sumW = 0;
              for (var k = 0; k < curThs.length; k++) {
                var w = curThs[k].getBoundingClientRect().width;
                pxWidths.push(w);
                sumW += w;
              }
              if (sumW <= 0) return;
              var initPcts = pxWidths.map(function(w) { return (w / sumW) * 100; });
              applyColPctsToTable(tbl, initPcts);
            }
            var basePcts = __CUSTOM_COL_PCTS.slice();
            var startX = e.clientX;
            var pctA = basePcts[colIdx];
            var pctB = basePcts[colIdx + 1];
            var pairPct = pctA + pctB;
            var minPct = Math.min(pairPct * 0.45, (22 / totW) * 100);
            handle.classList.add('dragging');
            document.body.style.userSelect = 'none';
            document.body.style.cursor = 'col-resize';
            function onMove(ev) {
              var dxPct = ((ev.clientX - startX) / totW) * 100;
              var nextA = Math.max(minPct, Math.min(pairPct - minPct, pctA + dxPct));
              var nextB = pairPct - nextA;
              var pcts = basePcts.slice();
              pcts[colIdx] = nextA;
              pcts[colIdx + 1] = nextB;
              applyColPctsToTable(tbl, pcts);
              flashLayoutStatus('কলাম: ' + pcts[colIdx].toFixed(1) + '% ↔ ' + pcts[colIdx + 1].toFixed(1) + '%');
              if (typeof equalizeKvRows === 'function') equalizeKvRows();
            }
            function onUp() {
              handle.classList.remove('dragging');
              document.body.style.userSelect = '';
              document.body.style.cursor = '';
              document.removeEventListener('mousemove', onMove);
              document.removeEventListener('mouseup', onUp);
            }
            document.addEventListener('mousemove', onMove);
            document.addEventListener('mouseup', onUp);
          });
          th.appendChild(handle);
        })(i);
      }
    }
  `;

  return { styles, controlsHtml, script };
}

export function printEmisPadReport(reportTitle, subtitle, bodyHtml, landscape = false, options = {}) {
  const { interactiveResize = false, layoutKey = 'emis_pad_report' } = options || {};
  const win = window.open('', '_blank');
  if (!win) {
    alert('পপ-আপ উইন্ডো ব্লক করা হয়েছে। অনুগ্রহ করে ব্রাউজারের পপ-আপ অনুমতি দিন।');
    return;
  }
  const todayBn = new Date().toLocaleDateString('bn-BD', { year: 'numeric', month: 'long', day: 'numeric' });
  const initialMode = landscape ? 'landscape' : 'portrait';
  const resizeBundle = interactiveResize
    ? buildInteractiveResizeBundle({
        layoutKey,
        initialMode,
        tableSelector: 'table.kv-report-table',
        defaultsByMode: { portrait: { padV: 3, fontPx: 8.5 }, landscape: { padV: 5, fontPx: 9.8 } }
      })
    : { styles: '', controlsHtml: '', script: '' };
  win.document.write(`<!DOCTYPE html>
<html lang="bn">
<head>
  <meta charset="UTF-8" />
  <title>${escHtml(reportTitle)}</title>
  <style id="page-orientation-style">@page { size: A4 ${initialMode}; margin: ${landscape ? '6mm 7mm' : '8mm 9mm'}; }</style>
  <style>
    html, body { font-family: 'SolaimanLipi', 'Kalpurush', 'Noto Sans Bengali', Arial, sans-serif; color: #0f172a; margin: 0; padding: 0; font-size: 11.5px; }
    ${SCHOOL_PAD_STYLES}
    .print-orientation-bar { ${interactiveResize ? 'position: sticky; top: 0; z-index: 9999; margin-bottom: 10px;' : 'position: fixed; top: 8px; right: 12px; z-index: 9999;'} display: flex; flex-wrap: wrap; gap: 6px; align-items: center; justify-content: space-between; background: rgba(240,253,250,0.98); border: 1.5px solid #047857; border-radius: 8px; padding: 6px 10px; box-shadow: 0 4px 12px rgba(0,0,0,0.12); }
    .print-orientation-bar button, .print-orientation-bar .btn-mode { border: 1px solid #cbd5e1; background: #ffffff; color: #0f172a; padding: 4px 10px; border-radius: 5px; font-weight: 700; font-size: 11.5px; cursor: pointer; font-family: inherit; }
    .print-orientation-bar button.active, .print-orientation-bar .btn-mode.active { background: #047857; color: #ffffff; border-color: #047857; }
    .print-orientation-bar .btn-print { background: #0f766e; color: #ffffff; border-color: #0f766e; font-weight: 800; }
    @media print { .print-orientation-bar { display: none !important; } }
    ${resizeBundle.styles}
    .print-sheet { display: flex; flex-direction: column; box-sizing: border-box; }
    .print-body { flex: 1 0 auto; display: flex; flex-direction: column; }
    body.mode-landscape .print-sheet { min-height: 188mm; }
    body.mode-portrait .print-sheet { min-height: 277mm; }
    body.mode-landscape .pad-logo-img { width: 66px !important; height: 66px !important; }
    body.mode-landscape .pad-title-bn { font-size: 21.5px !important; line-height: 1.1 !important; }
    body.mode-landscape .pad-location-bn, body.mode-landscape .pad-estd-bn { font-size: 11.5px !important; line-height: 1.18 !important; }
    body.mode-landscape .pad-contact-email, body.mode-landscape .pad-contact-web, body.mode-landscape .pad-code-item { font-size: 10.5px !important; line-height: 1.18 !important; }
    body.mode-landscape .pad-eiin-title { font-size: 12px !important; }
    body.mode-landscape .pad-bottom-double-line { margin: 3px 0 4px !important; }
    body.mode-portrait .pad-logo-img { width: 60px !important; height: 60px !important; }
    body.mode-portrait .pad-title-bn { font-size: 19px !important; line-height: 1.12 !important; }
    body.mode-portrait .pad-location-bn, body.mode-portrait .pad-estd-bn { font-size: 10.5px !important; line-height: 1.18 !important; }
    body.mode-portrait .pad-contact-email, body.mode-portrait .pad-contact-web, body.mode-portrait .pad-code-item { font-size: 9.5px !important; line-height: 1.18 !important; }
    body.mode-portrait .pad-eiin-title { font-size: 11px !important; }
    body.mode-portrait .pad-bottom-double-line { margin: 3px 0 4px !important; }
    .report-badge { text-align: center; margin: 4px 0 2px; }
    .report-badge span { display: inline-block; background: #ecfdf5; border: 1.5px solid #047857; color: #065f46; padding: 3px 16px; border-radius: 20px; font-weight: 800; font-size: 12px; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    .report-sub { text-align: center; color: #475569; font-size: 10.5px; margin-bottom: 5px; }
    .kpi-row { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin-bottom: 5px; }
    .kpi-box { border: 1px solid #cbd5e1; border-radius: 6px; padding: 4px 8px; background: #f8fafc; text-align: center; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    .kpi-box b { display: block; font-size: 12px; color: #065f46; }
    .kpi-box small { font-size: 9.5px; color: #475569; font-weight: 700; }
    body.mode-portrait .kpi-box { padding: 3.5px 5px; }
    body.mode-portrait .kpi-box b { font-size: 10.5px; }
    body.mode-portrait .kpi-box small { font-size: 8.8px; }
    .sec-title { font-size: 12px; font-weight: 800; color: #065f46; margin: 8px 0 4px; border-left: 4px solid #047857; padding-left: 8px; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 4px; page-break-inside: auto; }
    table.kv-report-table { table-layout: fixed; width: 100%; }
    th, td { border: 1px solid #cbd5e1; padding: 4.5px 5px; text-align: left; vertical-align: middle; font-size: 9.8px; }
    table.kv-report-table th, table.kv-report-table td { overflow-wrap: break-word; word-break: break-word; }
    th { background: #ecfdf5; color: #065f46; font-weight: 800; font-size: 9.5px; line-height: 1.2; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    body.mode-portrait th, body.mode-portrait td { padding: 3.2px 3.5px; font-size: 8.5px; }
    body.mode-portrait th { font-size: 8.2px; line-height: 1.15; }
    tr { page-break-inside: avoid; }
    td.kv-cell { padding: 0 !important; vertical-align: top; }
    .kv-cell-inner { display: flex; flex-direction: column; width: 100%; }
    .cell-kv-list { flex: 1 1 auto; display: flex; flex-direction: column; width: 100%; }
    .cell-kv-row { flex: 1 1 auto; display: flex; justify-content: space-between; align-items: center; gap: 4px; padding: 3px 5px; border-bottom: 1px solid #cbd5e1; font-size: 9.5px; line-height: 1.2; }
    body.mode-portrait .cell-kv-row { padding: 2.2px 3.5px; gap: 2px; font-size: 8.1px; line-height: 1.15; }
    .cell-kv-row:last-child { border-bottom: none; }
    .cell-kv-k { color: #334155; font-weight: 700; min-width: 0; }
    .cell-kv-v { color: #0f172a; font-weight: 700; text-align: right; min-width: 0; }
    .cell-kv-extra { padding: 3.5px 5px; border-top: 1px solid #cbd5e1; background: #f8fafc; font-size: 9.2px; line-height: 1.22; }
    table.kv-report-roomy th { padding: 6.5px 7px; font-size: 10.5px; }
    table.kv-report-roomy td { font-size: 10.5px; }
    table.kv-report-roomy .cell-kv-row { padding: 7.5px 7px; font-size: 10.8px; line-height: 1.35; min-height: 31px; box-sizing: border-box; }
    table.kv-report-roomy .cell-kv-extra { padding: 5px 7px; font-size: 10px; line-height: 1.3; }
    table.kv-report-roomy-sm th { padding: 5.5px 6px; font-size: 10px; }
    table.kv-report-roomy-sm .cell-kv-row { padding: 5px 6px; font-size: 10px; line-height: 1.28; min-height: 23px; box-sizing: border-box; }
    .sign-footer { display: flex; justify-content: space-between; gap: 16px; margin-top: auto; padding: 44px 20px 10px; page-break-inside: avoid; break-inside: avoid; }
    body.mode-portrait .sign-footer { gap: 10px; padding: 48px 12px 12px; }
    .sign-col { text-align: center; min-width: 195px; border-top: 1px solid #334155; padding-top: 6px; font-weight: 700; font-size: 11px; line-height: 1.35; }
    body.mode-portrait .sign-col { min-width: 155px; font-size: 10.2px; }
    .page-break-block { page-break-before: always; break-before: page; }
  </style>
</head>
<body class="mode-${initialMode}">
  <div class="print-orientation-bar">
    <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
      <span style="font-size:11px;font-weight:800;color:#065f46;">পেজ:</span>
      <button type="button" id="btn-portrait" class="${!landscape ? 'active' : ''}" onclick="switchPrintMode('portrait')">▯ A4 Portrait</button>
      <button type="button" id="btn-landscape" class="${landscape ? 'active' : ''}" onclick="switchPrintMode('landscape')">▭ A4 Landscape</button>
    </div>
    ${interactiveResize ? `<button type="button" class="btn-print" onclick="window.print()">🖨️ এখনই প্রিন্ট করুন / Save as PDF</button>` : ''}
    ${resizeBundle.controlsHtml}
  </div>
  <div class="print-sheet">
    ${SCHOOL_PAD_HEADER_HTML}
    <div class="report-badge"><span>${escHtml(reportTitle)}</span></div>
    <div class="report-sub">${escHtml(subtitle)} • প্রিন্টের তারিখ: ${escHtml(todayBn)}</div>
    <div class="print-body">${bodyHtml}</div>
    <div class="sign-footer">
      <div class="sign-col">প্রস্তুতকারীর স্বাক্ষর<br/><small>অফিস সহকারী / দায়িত্বপ্রাপ্ত শিক্ষক</small></div>
      <div class="sign-col">যাচাইকারীর স্বাক্ষর<br/><small>সহকারী প্রধান শিক্ষক</small></div>
      <div class="sign-col">প্রধান শিক্ষকের স্বাক্ষর ও সিল<br/><small>মগড়া পালস্ ইউনিয়ন উচ্চ বিদ্যালয়</small></div>
    </div>
  </div>
  <script>
    function equalizeKvRows() {
      var tables = document.querySelectorAll('table.kv-report-table');
      for (var t = 0; t < tables.length; t++) {
        var rows = tables[t].querySelectorAll('tbody tr');
        for (var r = 0; r < rows.length; r++) {
          var boxes = rows[r].querySelectorAll('td.kv-cell .kv-cell-inner');
          for (var b = 0; b < boxes.length; b++) boxes[b].style.minHeight = '';
          var tds = rows[r].children;
          var maxH = 0;
          for (var d = 0; d < tds.length; d++) {
            var ch = tds[d].clientHeight;
            if (ch > maxH) maxH = ch;
          }
          if (maxH > 0) {
            for (var b2 = 0; b2 < boxes.length; b2++) boxes[b2].style.minHeight = maxH + 'px';
          }
        }
      }
    }
    ${resizeBundle.script}
    function switchPrintMode(mode) {
      var isLand = mode === 'landscape';
      document.body.className = 'mode-' + mode;
      var styleEl = document.getElementById('page-orientation-style');
      if (styleEl) styleEl.textContent = '@page { size: A4 ' + mode + '; margin: ' + (isLand ? '6mm 7mm' : '8mm 9mm') + '; }';
      var bp = document.getElementById('btn-portrait');
      var bl = document.getElementById('btn-landscape');
      if (bp) bp.className = isLand ? '' : 'active';
      if (bl) bl.className = isLand ? 'active' : '';
      if (typeof loadSavedTableLayoutForMode === 'function') loadSavedTableLayoutForMode(mode);
      equalizeKvRows();
      ${interactiveResize ? '' : 'window.print();'}
    }
    equalizeKvRows();
    if (typeof attachColumnResizers === 'function') attachColumnResizers();
    if (typeof loadSavedTableLayoutForMode === 'function') loadSavedTableLayoutForMode('${initialMode}');
    window.addEventListener('beforeprint', equalizeKvRows);
    window.onload = function(){ equalizeKvRows(); ${interactiveResize ? '' : 'window.print();'} };
  </script>
</body>
</html>`);
  win.document.close();
}

function SubTabBar({ tabs, activeKey, onSelect }) {
  const isDense = tabs.length >= 10;
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: isDense ? '4px' : '6px', background: '#f8fafc', padding: isDense ? '6px' : '8px', borderRadius: '10px', border: '1px solid #cbd5e1', marginBottom: '16px' }}>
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
              gap: isDense ? '4px' : '6px',
              padding: isDense ? '6px 8px' : '7px 13px',
              borderRadius: '7px',
              border: active ? '1.5px solid #047857' : '1px solid #cbd5e1',
              background: active ? '#047857' : '#ffffff',
              color: active ? '#ffffff' : '#334155',
              fontWeight: active ? 800 : 600,
              fontSize: isDense ? '11.5px' : '12.5px',
              whiteSpace: 'nowrap',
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
      <div style={{ fontSize: '15.5px', fontWeight: 900, color: accent }}>{value}</div>
    </div>
  );
}

const inputStyle = { width: '100%', padding: '7px 9px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px', boxSizing: 'border-box', background: '#fff' };
const totalInputStyle = { ...inputStyle, background: '#ecfdf5', border: '1.5px solid #34d399', fontWeight: 800, color: '#065f46' };
const labelStyle = { display: 'block', fontSize: '11.5px', fontWeight: 700, color: '#334155', marginBottom: '3px' };
const sectionHeadingStyle = { margin: '0 0 10px', color: '#b45309', fontSize: '13.5px', fontWeight: 800, borderBottom: '2px solid #cbd5e1', paddingBottom: '5px' };
const tableStyle = { width: '100%', borderCollapse: 'collapse', fontSize: '12px' };
const thStyle = { background: '#ecfdf5', color: '#065f46', padding: '7px 9px', border: '1px solid #cbd5e1', textAlign: 'left', fontWeight: 800, fontSize: '11.5px' };
const tdStyle = { padding: '7px 9px', border: '1px solid #e2e8f0', verticalAlign: 'top', color: '#1e293b' };

function computeLandTotals(land = {}) {
  const purchased = toNum(land.purchased_decimal);
  const govt = toNum(land.govt_received_decimal);
  const waqf = toNum(land.waqf_donated_decimal);
  const otherOwn = toNum(land.ownership_other_decimal);
  const ownershipSum = purchased + govt + waqf + otherOwn;
  const ownershipTotal = (land.manual_ownership_total !== undefined && land.manual_ownership_total !== '' && land.manual_ownership_total !== null)
    ? toNum(land.manual_ownership_total)
    : ownershipSum;

  const bld = toNum(land.building_campus_decimal);
  const teacherRes = toNum(land.teacher_residential_decimal);
  const hostel = toNum(land.hostel_residential_decimal);
  const play = toNum(land.playground_decimal);
  const arable = toNum(land.arable_land_decimal);
  const garden = toNum(land.garden_decimal);
  const pond = toNum(land.pond_decimal);
  const unused = toNum(land.unused_decimal);
  const fallow = toNum(land.fallow_other_decimal);
  const usageSum = bld + teacherRes + hostel + play + arable + garden + pond + unused + fallow;
  const usageTotal = (land.manual_usage_total !== undefined && land.manual_usage_total !== '' && land.manual_usage_total !== null)
    ? toNum(land.manual_usage_total)
    : usageSum;

  const totalDecimal = usageTotal > 0 ? usageTotal : ownershipTotal;
  const totalAcres = (totalDecimal / 100).toFixed(2);
  return {
    purchased, govt, waqf, otherOwn, ownershipTotal,
    akhanda: toNum(land.main_campus_akhanda_decimal),
    occupied: toNum(land.total_occupied_decimal),
    dispossessed: toNum(land.total_dispossessed_decimal),
    bld, teacherRes, hostel, play, arable, garden, pond, unused, fallow, usageTotal,
    totalDecimal, totalAcres
  };
}

const SANITATION_CATEGORIES = [
  { key: 'student_boys', label: 'ছাত্রদের শৌচাগার', totalKey: 'student_boys_total', usableKey: 'student_boys_usable', tapKey: 'student_boys_tap', soapKey: 'student_boys_soap', tissueKey: 'student_boys_tissue', defTap: 'হ্যাঁ', defSoap: 'হ্যাঁ', defTissue: 'না' },
  { key: 'student_girls', label: 'ছাত্রীদের পৃথক শৌচাগার', totalKey: 'student_girls_total', usableKey: 'student_girls_usable', tapKey: 'student_girls_tap', soapKey: 'student_girls_soap', tissueKey: 'student_girls_tissue', defTap: 'হ্যাঁ', defSoap: 'হ্যাঁ', defTissue: 'হ্যাঁ' },
  { key: 'teacher_male', label: 'পুরুষ শিক্ষক শৌচাগার', totalKey: 'teacher_male_total', usableKey: 'teacher_male_usable', tapKey: 'teacher_male_tap', soapKey: 'teacher_male_soap', tissueKey: 'teacher_male_tissue', defTap: 'হ্যাঁ', defSoap: 'হ্যাঁ', defTissue: 'হ্যাঁ' },
  { key: 'teacher_female', label: 'মহিলা শিক্ষিকা শৌচাগার', totalKey: 'teacher_female_total', usableKey: 'teacher_female_usable', tapKey: 'teacher_female_tap', soapKey: 'teacher_female_soap', tissueKey: 'teacher_female_tissue', defTap: 'হ্যাঁ', defSoap: 'হ্যাঁ', defTissue: 'হ্যাঁ' },
  { key: 'disabled_friendly', label: 'বিশেষ চাহিদাসম্পন্ন (প্রতিবন্ধী বান্ধব)', totalKey: 'disabled_friendly_count', usableKey: 'disabled_friendly_usable', tapKey: 'disabled_friendly_tap', soapKey: 'disabled_friendly_soap', tissueKey: 'disabled_friendly_tissue', defTap: 'হ্যাঁ', defSoap: 'হ্যাঁ', defTissue: 'হ্যাঁ' }
];

function getSanitationRows(san = {}) {
  return SANITATION_CATEGORIES.map(c => {
    const total = toNum(san[c.totalKey]);
    const rawUsable = c.key === 'disabled_friendly' && san[c.usableKey] === undefined ? total : san[c.usableKey];
    const usable = toNum(rawUsable);
    return {
      ...c,
      total,
      usable,
      unusable: Math.max(0, total - usable),
      hasTap: san[c.tapKey] || c.defTap,
      hasSoap: san[c.soapKey] || c.defSoap,
      hasTissue: san[c.tissueKey] || c.defTissue
    };
  });
}

function computeSanitationTotals(san = {}) {
  const rows = getSanitationRows(san);
  const totalToilets = rows.reduce((s, r) => s + r.total, 0);
  const totalUsable = rows.reduce((s, r) => s + r.usable, 0);
  return { totalToilets, totalUsable, totalUnusable: Math.max(0, totalToilets - totalUsable) };
}

function resolveDrinkingWater(infra = {}) {
  const dw = infra.drinking_water || {};
  const san = infra.sanitation || {};
  return {
    deep_tubewell: dw.deep_tubewell ?? san.water_deep_tubewell ?? 0,
    shallow_tubewell: dw.shallow_tubewell ?? san.water_shallow_tubewell ?? 0,
    active_taps: dw.active_taps ?? san.water_active_taps ?? 0,
    overhead_tanks: dw.overhead_tanks ?? 0,
    water_source: dw.water_source ?? san.water_source ?? '',
    arsenic_status: dw.arsenic_status ?? san.arsenic_free ?? '',
    purification_method: dw.purification_method ?? '',
    remarks: dw.remarks ?? '',
    custom_options: Array.isArray(dw.custom_options) ? dw.custom_options : []
  };
}

// ===========================================================================
// BuildingDetail Schemas — Editable fields across all 7 sub-sections
// ===========================================================================
const isFieldHidden = (r, key) => Array.isArray(r?.hidden_fields) && r.hidden_fields.includes(key);
const visibleKeyPairs = (r, items) => items.filter(([, , key]) => !isFieldHidden(r, key));
const FURNITURE_FEATURE_RE = /টেবিল|চেয়ার|সোফা|আলমারি|কেবিনেট|বেঞ্চ|ডেস্ক|তাক|র‍্যাক|পোডিয়াম|ডাইস|আসবাব/i;
const SIZE_CAPACITY_FEATURE_RE = /ধারণক্ষমতা|আসন|ক্ষেত্রফল|আয়তন|দৈর্ঘ্য|প্রস্থ|capacity/i;
const getExtraFeatureSection = (ef) => {
  if (['furniture', 'it', 'utilities', 'size', 'devices'].includes(ef?.section)) return ef.section;
  const lbl = String(ef?.label || '');
  if (SIZE_CAPACITY_FEATURE_RE.test(lbl)) return 'size';
  if (FURNITURE_FEATURE_RE.test(lbl)) return 'furniture';
  return 'utilities';
};
const getExtraFeaturesBySection = (r, section) =>
  (Array.isArray(r?.extra_features) ? r.extra_features : []).filter(ef => getExtraFeatureSection(ef) === section);

function createStandardRoomTabConfig({
  listKey,
  title,
  addLabel,
  summaryLabel,
  roomNamePlaceholder,
  roomTypeOptions,
  defaultRoomName,
  defaultRoomType,
  defaultIncharge = '',
  extraFields = [],
  defaultExtras = {}
}) {
  return {
    listKey,
    title,
    addLabel,
    allowCustomFeatures: true,
    allowFieldHide: true,
    hasInlineExtraColumn: true,
    columns: [
      { key: 'room_no', label: 'কক্ষ নম্বর ও নাম', render: (r) => `${r.room_no || '—'} — ${r.name || ''}`, printRows: (r) => [['কক্ষ নম্বর', r.room_no || '—'], ['কক্ষের নাম', r.name || '—'], ...(isFieldHidden(r, 'room_type') ? [] : [['ধরন', r.room_type || '—']])] },
      { key: 'building_name', label: 'ভবন ও তলা', render: (r) => {
        const items = visibleKeyPairs(r, [['ভবন', r.building_name || '—', 'building_name'], ['তলা', r.floor || '—', 'floor']]);
        return items.length ? items.map(([, v]) => v).join(' • ') : '—';
      }, printRows: (r) => visibleKeyPairs(r, [['ভবন', r.building_name || '—', 'building_name'], ['তলা', r.floor || '—', 'floor']]).map(([k, v]) => [k, v]) },
      { key: 'size', label: 'দৈর্ঘ্য × প্রস্থ ও আসন', render: (r) => {
        const items = visibleKeyPairs(r, [['দৈ', `${toBn(r.length_ft)} ফু.`, 'length_ft'], ['প্র', `${toBn(r.width_ft)} ফু.`, 'width_ft'], ['আয়তন', `${toBn(r.area_sqft)} ব.ফু.`, 'area_sqft'], ['আসন', `${toBn(r.seat_capacity ?? 0)} জন`, 'seat_capacity']]).map(([k, v]) => `${k}: ${v}`);
        const sizeExtra = getExtraFeaturesBySection(r, 'size').map(ef => `${ef.label || 'বিবরণ'}: ${ef.value || '—'}`);
        const all = [...items, ...sizeExtra];
        return all.length ? all.join(' • ') : '—';
      }, printRows: (r) => {
        const std = visibleKeyPairs(r, [['দৈর্ঘ্য', `${toBn(r.length_ft)} ফু.`, 'length_ft'], ['প্রস্থ', `${toBn(r.width_ft)} ফু.`, 'width_ft'], ['আয়তন', `${toBn(r.area_sqft)} ব.ফু.`, 'area_sqft'], ['আসন', `${toBn(r.seat_capacity ?? 0)} জন`, 'seat_capacity']]).map(([k, v]) => [k, v]);
        const sizeExtra = getExtraFeaturesBySection(r, 'size').map(ef => [ef.label || 'বিবরণ', ef.value || '—']);
        return [...std, ...sizeExtra];
      } },
      { key: 'furniture', label: 'আসবাবপত্র (টেবিল/চেয়ার/আলমারি)', render: (r) => {
        const furnExtra = getExtraFeaturesBySection(r, 'furniture').map(ef => `${ef.label || 'আসবাব'}: ${ef.value || 'হ্যাঁ'}`);
        const items = visibleKeyPairs(r, [['টে', toBn(r.table_count ?? 0), 'table_count'], ['চে', toBn(r.chair_count ?? 0), 'chair_count'], ['ডে', toBn(r.desk_count ?? 0), 'desk_count'], ['আল', toBn(r.almirah_count ?? 0), 'almirah_count'], ['কে', toBn(r.cabinet_count ?? 0), 'cabinet_count'], ['তাক', toBn(r.shelf_count ?? 0), 'shelf_count']]).map(([k, v]) => `${k}:${v}`);
        const all = [...furnExtra, ...items];
        return all.length ? all.join(', ') : '—';
      }, printRows: (r) => {
        const furnExtra = getExtraFeaturesBySection(r, 'furniture').map(ef => [ef.label || 'আসবাব', ef.value || 'হ্যাঁ']);
        const std = visibleKeyPairs(r, [['টেবিল', toBn(r.table_count ?? 0), 'table_count'], ['চেয়ার', toBn(r.chair_count ?? 0), 'chair_count'], ['ডেস্ক', toBn(r.desk_count ?? 0), 'desk_count'], ['আলমারি', toBn(r.almirah_count ?? 0), 'almirah_count'], ['কেবিনেট', toBn(r.cabinet_count ?? 0), 'cabinet_count'], ['তাক', toBn(r.shelf_count ?? 0), 'shelf_count']]).map(([k, v]) => [k, v]);
        return [...furnExtra, ...std];
      } },
      { key: 'it_fixtures', label: 'আইটি ও অবকাঠামো', render: (r) => {
        const itExtra = getExtraFeaturesBySection(r, 'it').map(ef => `${ef.label || 'ফিচার'}: ${ef.value || 'হ্যাঁ'}`);
        const items = visibleKeyPairs(r, [['কম্পি', toBn(r.computer_count ?? 0), 'computer_count'], ['প্রি', toBn(r.printer_count ?? 0), 'printer_count'], ['ফ্যা', toBn(r.fan_count ?? 0), 'fan_count'], ['লা', toBn(r.light_count ?? 0), 'light_count'], ['AC', toBn(r.ac_count ?? 0), 'ac_count'], ['জা', toBn(r.window_count ?? 0), 'window_count'], ['দ', toBn(r.door_count ?? 0), 'door_count']]).map(([k, v]) => `${k}:${v}`);
        const all = [...items, ...itExtra];
        return all.length ? all.join(' • ') : '—';
      }, printRows: (r) => {
        const std = visibleKeyPairs(r, [['কম্পিউটার', toBn(r.computer_count ?? 0), 'computer_count'], ['প্রিন্টার', toBn(r.printer_count ?? 0), 'printer_count'], ['ফ্যান', toBn(r.fan_count ?? 0), 'fan_count'], ['লাইট', toBn(r.light_count ?? 0), 'light_count'], ['এসি', toBn(r.ac_count ?? 0), 'ac_count'], ['জানালা', toBn(r.window_count ?? 0), 'window_count'], ['দরজা', toBn(r.door_count ?? 0), 'door_count']]).map(([k, v]) => [k, v]);
        const itExtra = getExtraFeaturesBySection(r, 'it').map(ef => [ef.label || 'ফিচার', ef.value || 'হ্যাঁ']);
        return [...std, ...itExtra];
      } },
      { key: 'utilities_extras', label: 'সুবিধা ও অতিরিক্ত ফিচার', render: (r) => {
        const std = visibleKeyPairs(r, [
          ['বিদ্যুৎ', r.has_electricity || '—', 'has_electricity'],
          ['নেট', r.has_internet || '—', 'has_internet'],
          ['CCTV', r.has_cctv || '—', 'has_cctv'],
          ['ঝুড়ি', r.has_dustbin || '—', 'has_dustbin'],
          ...extraFields.map(ef => [ef.shortLabel || ef.label, r[ef.key] || '—', ef.key]),
          ['দায়িত্বে', r.incharge || '—', 'incharge'],
          ['অবস্থা', r.condition || '—', 'condition']
        ]).map(([k, v]) => `${k}: ${v}`);
        const extra = getExtraFeaturesBySection(r, 'utilities').map(ef => `${ef.label || 'ফিচার'}: ${ef.value || 'হ্যাঁ'}`);
        const all = [...std, ...extra];
        return all.length ? all.join(' • ') : '—';
      }, printRows: (r) => {
        const std = visibleKeyPairs(r, [
          ['বিদ্যুৎ', r.has_electricity || '—', 'has_electricity'],
          ['ইন্টারনেট', r.has_internet || '—', 'has_internet'],
          ['CCTV', r.has_cctv || '—', 'has_cctv'],
          ['ঝুড়ি', r.has_dustbin || '—', 'has_dustbin'],
          ...extraFields.map(ef => [ef.shortLabel || ef.label, r[ef.key] || '—', ef.key]),
          ['দায়িত্বপ্রাপ্ত', r.incharge || '—', 'incharge'],
          ['অবস্থা', r.condition || '—', 'condition']
        ]).map(([k, v]) => [k, v]);
        const extra = getExtraFeaturesBySection(r, 'utilities').map(ef => [ef.label || 'ফিচার', ef.value || 'হ্যাঁ']);
        return [...std, ...extra];
      } }
    ],
    fields: [
      { key: 'room_no', label: 'কক্ষ নম্বর', required: true },
      { key: 'name', label: 'কক্ষের নাম', placeholder: roomNamePlaceholder, required: true },
      { key: 'building_name', label: 'ভবনের নাম', type: 'building_select' },
      { key: 'floor', label: 'তলা', type: 'combobox', options: ['নিচতলা', '২য় তলা', '৩য় তলা', '৪র্থ তলা', '৫ম তলা'] },
      { key: 'length_ft', label: 'দৈর্ঘ্য (ফুট)', type: 'number' },
      { key: 'width_ft', label: 'প্রস্থ (ফুট)', type: 'number' },
      { key: 'area_sqft', label: 'আয়তন (বর্গফুট)', type: 'number' },
      { key: 'room_type', label: 'কক্ষের ধরন', type: 'combobox', options: roomTypeOptions },
      { key: 'incharge', label: 'দায়িত্বপ্রাপ্ত ব্যক্তি / শিক্ষক' },
      { key: 'seat_capacity', label: 'ধারণক্ষমতা (জন)', type: 'number' },
      { key: 'table_count', label: 'টেবিল সংখ্যা', type: 'number' },
      { key: 'chair_count', label: 'চেয়ার সংখ্যা', type: 'number' },
      { key: 'desk_count', label: 'ডেস্ক / বেঞ্চ সংখ্যা', type: 'number' },
      { key: 'almirah_count', label: 'আলমারি সংখ্যা', type: 'number' },
      { key: 'cabinet_count', label: 'কেবিনেট / লকার সংখ্যা', type: 'number' },
      { key: 'shelf_count', label: 'তাক / র‍্যাক সংখ্যা', type: 'number' },
      { key: 'computer_count', label: 'কম্পিউটার সংখ্যা', type: 'number' },
      { key: 'printer_count', label: 'প্রিন্টার সংখ্যা', type: 'number' },
      { key: 'fan_count', label: 'ফ্যানের সংখ্যা', type: 'number' },
      { key: 'light_count', label: 'লাইটের সংখ্যা', type: 'number' },
      { key: 'ac_count', label: 'এসি সংখ্যা', type: 'number' },
      { key: 'window_count', label: 'জানালার সংখ্যা', type: 'number' },
      { key: 'door_count', label: 'দরজার সংখ্যা', type: 'number' },
      { key: 'has_electricity', label: 'বিদ্যুৎ আছে কিনা?', type: 'select', options: YES_NO },
      { key: 'has_internet', label: 'ইন্টারনেট / Wi-Fi আছে কিনা?', type: 'select', options: YES_NO },
      { key: 'has_cctv', label: 'সিসি ক্যামেরা আছে কিনা?', type: 'select', options: YES_NO },
      { key: 'has_dustbin', label: 'ময়লা ফেলার ঝুড়ি আছে কিনা?', type: 'select', options: YES_NO },
      ...extraFields,
      { key: 'condition', label: 'বর্তমান অবস্থা', type: 'combobox', options: ['অতি উত্তম', 'উত্তম', 'ভালো', 'ব্যবহারযোগ্য', 'মেরামত প্রয়োজন'] },
      { key: 'remarks', label: 'বিশেষ বিবরণ / মন্তব্য', placeholder: 'কক্ষের অতিরিক্ত বিবরণ বা মন্তব্য' }
    ],
    defaultItem: {
      room_no: '', name: defaultRoomName, building_name: '', floor: 'নিচতলা',
      length_ft: 22, width_ft: 16, area_sqft: 352, room_type: defaultRoomType, incharge: defaultIncharge,
      seat_capacity: 20, table_count: 2, chair_count: 10, desk_count: 1,
      almirah_count: 2, cabinet_count: 1, shelf_count: 2,
      computer_count: 0, printer_count: 0, fan_count: 3, light_count: 4, ac_count: 0,
      window_count: 3, door_count: 1,
      has_electricity: 'হ্যাঁ', has_internet: 'না', has_cctv: 'না', has_dustbin: 'হ্যাঁ',
      ...defaultExtras,
      condition: 'উত্তম', remarks: '', hidden_fields: [], extra_features: []
    },
    summarize: (rows) => [
      { label: summaryLabel, value: `${toBn(rows.length)} টি` },
      { label: 'মোট চেয়ার ও টেবিল', value: `চেয়ার ${toBn(rows.reduce((s, r) => s + (isFieldHidden(r, 'chair_count') ? 0 : toNum(r.chair_count)), 0))} • টেবিল ${toBn(rows.reduce((s, r) => s + (isFieldHidden(r, 'table_count') ? 0 : toNum(r.table_count)), 0))}`, accent: '#0284c7', bg: '#f0f9ff', border: '#bae6fd' },
      { label: 'আলমারি ও কম্পিউটার', value: `আল ${toBn(rows.reduce((s, r) => s + (isFieldHidden(r, 'almirah_count') ? 0 : toNum(r.almirah_count)), 0))} • কম্পি ${toBn(rows.reduce((s, r) => s + (isFieldHidden(r, 'computer_count') ? 0 : toNum(r.computer_count)), 0))}`, accent: '#047857', bg: '#ecfdf5', border: '#a7f3d0' },
      { label: 'মোট আয়তন', value: `${toBn(rows.reduce((s, r) => s + toNum(r.area_sqft), 0))} বর্গফুট`, accent: '#7c3aed', bg: '#f5f3ff', border: '#ddd6fe' }
    ]
  };
}

function createLabOrMultimediaConfig({
  listKey,
  title,
  addLabel,
  summaryTotalLabel,
  roomNamePlaceholder,
  typeLabel,
  typeOptions,
  inchargeLabel,
  includeProjector = false,
  defaultName,
  defaultType,
  defaultIncharge,
  defaultCounts = {}
}) {
  return {
    listKey,
    title,
    addLabel,
    allowCustomFeatures: true,
    allowFieldHide: true,
    hasInlineExtraColumn: true,
    columns: [
      { key: 'room_no', label: 'কক্ষ নম্বর ও নাম', render: (r) => `${r.room_no || '—'} — ${r.name || ''}`, printRows: (r) => [['কক্ষ নম্বর', r.room_no || '—'], ['কক্ষের নাম', r.name || '—']] },
      { key: 'building_name', label: 'ভবন ও তলা', render: (r) => r.building_name ? `${r.building_name}${r.floor ? ' (' + r.floor + ')' : ''}` : (r.floor || '—'), printRows: (r) => visibleKeyPairs(r, [['ভবন', r.building_name || '—', 'building_name'], ['তলা', r.floor || '—', 'floor']]).map(([k, v]) => [k, v]) },
      { key: 'lab_type', label: typeLabel },
      { key: 'size', label: 'দৈর্ঘ্য × প্রস্থ', render: (r) => {
        const parts = visibleKeyPairs(r, [['দৈ', `${toBn(r.length_ft)} ফু.`, 'length_ft'], ['প্র', `${toBn(r.width_ft)} ফু.`, 'width_ft'], ['আয়তন', `${toBn(r.area_sqft)} ব.ফু.`, 'area_sqft']]).map(([k, v]) => `${k}: ${v}`);
        const sizeExtra = getExtraFeaturesBySection(r, 'size').map(ef => `${ef.label || 'বিবরণ'}: ${ef.value || '—'}`);
        const all = [...parts, ...sizeExtra];
        return all.length ? all.join(' • ') : '—';
      }, printRows: (r) => {
        const std = visibleKeyPairs(r, [['দৈর্ঘ্য', `${toBn(r.length_ft)} ফু.`, 'length_ft'], ['প্রস্থ', `${toBn(r.width_ft)} ফু.`, 'width_ft'], ['আয়তন', `${toBn(r.area_sqft)} ব.ফু.`, 'area_sqft']]).map(([k, v]) => [k, v]);
        const sizeExtra = getExtraFeaturesBySection(r, 'size').map(ef => [ef.label || 'বিবরণ', ef.value || '—']);
        return [...std, ...sizeExtra];
      } },
      { key: 'pcs', label: 'কম্পিউটার/ল্যাপটপ ও সচল', render: (r) => {
        const items = visibleKeyPairs(r, [['ডে', toBn(r.desktop_count ?? 0), 'desktop_count'], ['ল্যা', toBn(r.laptop_count ?? 0), 'laptop_count'], ['সচল', toBn(r.active_devices ?? 0), 'active_devices']]);
        return items.length ? items.map(([k, v]) => `${k}: ${v}`).join(' • ') : '—';
      }, printRows: (r) => visibleKeyPairs(r, [['ডেস্কটপ', toBn(r.desktop_count ?? 0), 'desktop_count'], ['ল্যাপটপ', toBn(r.laptop_count ?? 0), 'laptop_count'], ['সচল', toBn(r.active_devices ?? 0), 'active_devices']]).map(([k, v]) => [k, v]) },
      { key: 'devices', label: 'অন্যান্য যন্ত্রপাতি', render: (r) => {
        const devItems = [
          ['প্রিন্টার', toBn(r.printers_count ?? 0), 'printers_count'],
          ['IPS', toBn(r.ips_count ?? 0), 'ips_count'],
          ['মডেম', toBn(r.modem_count ?? 0), 'modem_count'],
          ...(includeProjector ? [['প্রজেক্টর/টিভি', toBn(r.projector_count ?? 0), 'projector_count']] : [])
        ];
        const std = visibleKeyPairs(r, devItems);
        const extra = (Array.isArray(r.extra_features) ? r.extra_features : []).filter(ef => !['size', 'furniture'].includes(getExtraFeatureSection(ef))).map(ef => `${ef.label || 'ফিচার'}: ${ef.value || 'হ্যাঁ'}`);
        const all = [...std.map(([k, v]) => `${k}: ${v}`), ...extra];
        return all.length ? all.join(', ') : '—';
      }, printRows: (r) => {
        const devItems = [
          ['প্রিন্টার', toBn(r.printers_count ?? 0), 'printers_count'],
          ['আইপিএস', toBn(r.ips_count ?? 0), 'ips_count'],
          ['মডেম', toBn(r.modem_count ?? 0), 'modem_count'],
          ...(includeProjector ? [['প্রজেক্টর / স্মার্ট টিভি', toBn(r.projector_count ?? 0), 'projector_count']] : [])
        ];
        const std = visibleKeyPairs(r, devItems).map(([k, v]) => [k, v]);
        const extra = (Array.isArray(r.extra_features) ? r.extra_features : []).filter(ef => !['size', 'furniture'].includes(getExtraFeatureSection(ef))).map(ef => [ef.label || 'ফিচার', ef.value || 'হ্যাঁ']);
        return [...std, ...extra];
      } },
      { key: 'furniture', label: 'আসবাবপত্র', render: (r) => {
        const furnExtra = getExtraFeaturesBySection(r, 'furniture').map(ef => `${ef.label || 'আসবাব'}: ${ef.value || 'হ্যাঁ'}`);
        const items = visibleKeyPairs(r, [['চে', toBn(r.chair_count ?? 0), 'chair_count'], ['টে', toBn(r.table_count ?? 0), 'table_count'], ['ডে', toBn(r.desk_count ?? 0), 'desk_count'], ['আল', toBn(r.almirah_count ?? 0), 'almirah_count'], ['কে', toBn(r.cabinet_count ?? 0), 'cabinet_count'], ['তা', toBn(r.shelf_count ?? 0), 'shelf_count']]).map(([k, v]) => `${k}:${v}`);
        const all = [...furnExtra, ...items];
        return all.length ? all.join(', ') : '—';
      }, printRows: (r) => {
        const furnExtra = getExtraFeaturesBySection(r, 'furniture').map(ef => [ef.label || 'আসবাব', ef.value || 'হ্যাঁ']);
        const std = visibleKeyPairs(r, [['চেয়ার', toBn(r.chair_count ?? 0), 'chair_count'], ['টেবিল', toBn(r.table_count ?? 0), 'table_count'], ['ডেস্ক', toBn(r.desk_count ?? 0), 'desk_count'], ['আলমারি', toBn(r.almirah_count ?? 0), 'almirah_count'], ['কেবিনেট', toBn(r.cabinet_count ?? 0), 'cabinet_count'], ['তাক', toBn(r.shelf_count ?? 0), 'shelf_count']]).map(([k, v]) => [k, v]);
        return [...furnExtra, ...std];
      } },
      { key: 'fixtures', label: 'বিদ্যুৎ/বোর্ড/লাইট/ফ্যান/ঝুড়ি', render: (r) => {
        const items = visibleKeyPairs(r, [['বি', r.has_electricity || '—', 'has_electricity'], ['বো', r.has_board || '—', 'has_board'], ['লা', toBn(r.light_count ?? 0), 'light_count'], ['ফ্যা', toBn(r.fan_count ?? 0), 'fan_count'], ['ঝু', r.has_dustbin || '—', 'has_dustbin']]);
        return items.length ? items.map(([k, v]) => `${k}:${v}`).join(' • ') : '—';
      }, printRows: (r) => visibleKeyPairs(r, [['বিদ্যুৎ', r.has_electricity || '—', 'has_electricity'], ['বোর্ড', r.has_board || '—', 'has_board'], ['লাইট', toBn(r.light_count ?? 0), 'light_count'], ['ফ্যান', toBn(r.fan_count ?? 0), 'fan_count'], ['ঝুড়ি', r.has_dustbin || '—', 'has_dustbin']]).map(([k, v]) => [k, v]) }
    ],
    fields: [
      { key: 'room_no', label: 'কক্ষ নম্বর', required: true },
      { key: 'name', label: 'কক্ষের নাম', placeholder: roomNamePlaceholder, required: true },
      { key: 'building_name', label: 'ভবনের নাম', type: 'building_select' },
      { key: 'floor', label: 'তলা', type: 'combobox', options: ['নিচতলা', '২য় তলা', '৩য় তলা', '৪র্থ তলা'] },
      { key: 'length_ft', label: 'দৈর্ঘ্য (ফুট)', type: 'number' },
      { key: 'width_ft', label: 'প্রস্থ (ফুট)', type: 'number' },
      { key: 'area_sqft', label: 'আয়তন (বর্গফুট)', type: 'number' },
      { key: 'has_electricity', label: 'বিদ্যুৎ আছে কিনা?', type: 'select', options: YES_NO },
      { key: 'has_board', label: 'বোর্ড সুবিধা আছে কিনা?', type: 'select', options: YES_NO },
      { key: 'chair_count', label: 'চেয়ার সংখ্যা', type: 'number' },
      { key: 'table_count', label: 'টেবিল সংখ্যা', type: 'number' },
      { key: 'desk_count', label: 'ডেস্ক সংখ্যা', type: 'number' },
      { key: 'shelf_count', label: 'তাক সংখ্যা', type: 'number' },
      { key: 'almirah_count', label: 'আলমারি সংখ্যা', type: 'number' },
      { key: 'cabinet_count', label: 'কেবিনেট সংখ্যা', type: 'number' },
      { key: 'desktop_count', label: 'ডেস্কটপ কম্পিউটার সংখ্যা', type: 'number' },
      { key: 'laptop_count', label: 'ল্যাপটপ সংখ্যা', type: 'number' },
      { key: 'active_devices', label: 'সচল কম্পিউটার/ল্যাপটপ', type: 'number' },
      { key: 'printers_count', label: 'প্রিন্টার সংখ্যা', type: 'number' },
      { key: 'ips_count', label: 'আইপিএস সংখ্যা', type: 'number' },
      { key: 'modem_count', label: 'মডেম সংখ্যা', type: 'number' },
      ...(includeProjector ? [{ key: 'projector_count', label: 'প্রজেক্টর / স্মার্ট টিভি সংখ্যা', type: 'number' }] : []),
      { key: 'light_count', label: 'লাইটের সংখ্যা', type: 'number' },
      { key: 'fan_count', label: 'ফ্যানের সংখ্যা', type: 'number' },
      { key: 'has_dustbin', label: 'ময়লা ফেলার ঝুড়ি আছে কিনা?', type: 'select', options: YES_NO },
      { key: 'lab_type', label: typeLabel, type: 'combobox', options: typeOptions, required: true },
      { key: 'incharge', label: inchargeLabel },
      { key: 'condition', label: 'বর্তমান অবস্থা', type: 'combobox', options: ['অতি উত্তম', 'উত্তম', 'ভালো', 'মেরামত প্রয়োজন'] }
    ],
    defaultItem: {
      room_no: '', name: defaultName, building_name: '', floor: 'নিচতলা',
      length_ft: 30, width_ft: 20, area_sqft: 600, has_electricity: 'হ্যাঁ', has_board: 'হ্যাঁ',
      chair_count: 25, table_count: 12, desk_count: 10, shelf_count: 2, almirah_count: 2, cabinet_count: 1,
      desktop_count: 15, laptop_count: 5, active_devices: 20, nonfunctional_devices: 0,
      printers_count: 1, ips_count: 1, modem_count: 1,
      ...(includeProjector ? { projector_count: 1 } : {}),
      light_count: 6, fan_count: 5, has_dustbin: 'হ্যাঁ',
      lab_type: defaultType, incharge: defaultIncharge, condition: 'উত্তম',
      hidden_fields: [], extra_features: [],
      ...defaultCounts
    },
    summarize: (rows) => {
      const showDesktop = rows.length === 0 || rows.some(r => !isFieldHidden(r, 'desktop_count'));
      const showLaptop = rows.length === 0 || rows.some(r => !isFieldHidden(r, 'laptop_count'));
      const showPrinter = rows.length === 0 || rows.some(r => !isFieldHidden(r, 'printers_count'));
      const showIps = rows.length === 0 || rows.some(r => !isFieldHidden(r, 'ips_count'));
      const showModem = rows.length === 0 || rows.some(r => !isFieldHidden(r, 'modem_count'));
      const pcTotal = rows.reduce((s, r) => s + (isFieldHidden(r, 'desktop_count') ? 0 : toNum(r.desktop_count)) + (isFieldHidden(r, 'laptop_count') ? 0 : toNum(r.laptop_count)), 0);
      const pcLabel = showDesktop && showLaptop ? 'মোট কম্পিউটার/ল্যাপটপ' : (showLaptop ? 'মোট ল্যাপটপ' : 'মোট কম্পিউটার');
      const devLabels = [showPrinter && 'প্রিন্টার', showIps && 'IPS', showModem && 'মডেম'].filter(Boolean);
      const devVals = [
        showPrinter && `প্রি:${toBn(rows.reduce((s, r) => s + toNum(r.printers_count), 0))}`,
        showIps && `IPS:${toBn(rows.reduce((s, r) => s + toNum(r.ips_count), 0))}`,
        showModem && `মডেম:${toBn(rows.reduce((s, r) => s + toNum(r.modem_count), 0))}`
      ].filter(Boolean);
      return [
        { label: summaryTotalLabel, value: `${toBn(rows.length)} টি` },
        { label: pcLabel, value: `${toBn(pcTotal)} টি (সচল ${toBn(rows.reduce((s, r) => s + toNum(r.active_devices), 0))})`, accent: '#0284c7', bg: '#f0f9ff', border: '#bae6fd' },
        { label: devLabels.join(' / ') || 'অন্যান্য যন্ত্রপাতি', value: devVals.join(' • ') || '—', accent: '#047857', bg: '#ecfdf5', border: '#a7f3d0' },
        { label: 'মোট আয়তন', value: `${toBn(rows.reduce((s, r) => s + toNum(r.area_sqft), 0))} বর্গফুট`, accent: '#7c3aed', bg: '#f5f3ff', border: '#ddd6fe' }
      ];
    }
  };
}

const isBuildingDimFeature = (ef) => /দৈর্ঘ্য|প্রস্থ|length|width/i.test(String(ef?.label || ''));
const BUILDING_TAB_CONFIGS = {
  buildings: {
    listKey: 'buildings',
    title: 'ভবনের বিস্তারিত তথ্য',
    addLabel: '+ নতুন ভবন যুক্ত করুন',
    allowCustomFeatures: true,
    allowFieldHide: true,
    hasInlineExtraColumn: true,
    columns: [
      { key: 'code', label: 'ভবন নম্বর ও নাম', render: (r) => `${r.code || '—'} — ${r.name || ''}`, printRows: (r) => [['ভবন নম্বর', r.code || '—'], ['ভবনের নাম', r.name || '—'], ...(r.remarks ? [['ব্যবহার', r.remarks]] : [])] },
      { key: 'ownership', label: 'মালিকানা' },
      { key: 'type', label: 'ভবনের ধরন' },
      { key: 'built_year', label: 'নির্মাণ বছর' },
      { key: 'floors_display', label: 'তলা (মোট / ফাউন্ডেশন)', render: (r) => `${toBn(r.current_floors)} তলা (ফাউ: ${toBn(r.foundation_floors)})`, printRows: (r) => [['মোট তলা', `${toBn(r.current_floors)} তলা`], ['ফাউন্ডেশন', `${toBn(r.foundation_floors)} তলা`], ['মোট কক্ষ', `${toBn(r.total_rooms)} টি`]] },
      { key: 'area_sqft', label: 'ভূমির আয়তন (বর্গফুট)', render: (r) => {
        const dims = (Array.isArray(r.extra_features) ? r.extra_features : []).filter(isBuildingDimFeature).map(ef => `${ef.label}: ${ef.value || '—'}`);
        return `${dims.length ? dims.join(' × ') + ' = ' : ''}${toBn(r.area_sqft)} বর্গফুট`;
      }, printRows: (r) => [
        ...(Array.isArray(r.extra_features) ? r.extra_features.filter(isBuildingDimFeature).map(ef => [ef.label || 'পরিমাপ', ef.value || '—']) : []),
        ['আয়তন', `${toBn(r.area_sqft)} বর্গফুট`]
      ] },
      { key: 'agency', label: 'অর্থায়নের উৎস' },
      { key: 'well_maintained', label: 'রক্ষণাবেক্ষণ ও সুবিধা', render: (r) => {
        const extra = Array.isArray(r.extra_features) ? r.extra_features.filter(ef => !isBuildingDimFeature(ef)).map(ef => `${ef.label || 'ফিচার'}: ${ef.value || 'হ্যাঁ'}`).join(' • ') : '';
        return `রক্ষ: ${r.well_maintained || '—'} • RAMP: ${r.ramp_access || '—'}${extra ? ' • ' + extra : ''}`;
      }, printRows: (r) => [
        ['রক্ষণাবেক্ষণ', r.well_maintained || '—'],
        ['RAMP সুবিধা', r.ramp_access || '—'],
        ...(Array.isArray(r.extra_features) ? r.extra_features.filter(ef => !isBuildingDimFeature(ef)).map(ef => [ef.label || 'ফিচার', ef.value || 'হ্যাঁ']) : [])
      ] },
      { key: 'floor_constructions', label: 'তলা নির্মাণ', render: (r) => `${toBn((r.floor_constructions || []).length)} টি ধাপ`, printRows: (r) => (Array.isArray(r.floor_constructions) && r.floor_constructions.length ? r.floor_constructions.map((fc, idx) => [`ধাপ ${toBn(idx + 1)}`, `${fc.floor_range || '—'} (${fc.year || '—'})`]) : [['তলা নির্মাণ', 'কোনো ধাপ নেই']]) },
      { key: 'condition', label: 'ভবনের অবস্থা' }
    ],
    fields: [
      { key: 'code', label: 'ভবন নম্বর', placeholder: 'যেমন: ভবন-০১', required: true },
      { key: 'name', label: 'ভবন নাম', placeholder: 'যেমন: মূল একাডেমিক ভবন', required: true },
      { key: 'ownership', label: 'মালিকানা', type: 'combobox', options: ['প্রতিষ্ঠানের নিজস্ব', 'সরকারি', 'ভাড়াকৃত', 'দানকৃত / ট্রাস্ট', 'অন্যান্য'] },
      { key: 'foundation_floors', label: 'বিল্ডিং ফাউন্ডেশন (তলা)', type: 'number' },
      { key: 'well_maintained', label: 'ভালভাবে রক্ষণাবেক্ষণ আছে কিনা?', type: 'select', options: YES_NO },
      { key: 'area_sqft', label: 'ভবনের ভূমির আয়তন (বর্গফুট)', type: 'number' },
      { key: 'current_floors', label: 'মোট তলার সংখ্যা', type: 'number' },
      { key: 'built_year', label: 'ভবন নির্মাণের বছর', placeholder: 'যেমন: ২০২২' },
      { key: 'type', label: 'ভবনের ধরন', type: 'combobox', options: ['পাকা (RCC)', 'আধা-পাকা', 'কাঁচা / টিনশেড'] },
      { key: 'condition', label: 'ভবনের অবস্থা', type: 'combobox', options: ['অতি উত্তম', 'ভালো / ব্যবহারযোগ্য', 'ব্যবহারযোগ্য', 'মেরামতযোগ্য', 'জরাজীর্ণ / ঝুঁকিপূর্ণ'] },
      { key: 'agency', label: 'অর্থায়নের উৎস', type: 'combobox', options: ['শিক্ষা প্রকৌশল অধিদপ্তর (EED)', 'সরকারি প্রকল্প (EED)', 'তথ্য ও যোগাযোগ প্রযুক্তি অধিদপ্তর / EED', 'এলজিইডি (LGED)', 'বিদ্যালয় নিজস্ব তহবিল', 'দাতা / স্থানীয় অনুদান'] },
      { key: 'ramp_access', label: 'RAMP আছে কিনা?', type: 'select', options: YES_NO },
      { key: 'total_rooms', label: 'মোট কক্ষ সংখ্যা', type: 'number' },
      { key: 'remarks', label: 'মন্তব্য / ব্যবহার', placeholder: 'ভবনটির মূল ব্যবহার' },
      { key: 'images', label: 'বিল্ডিং ছবি (সর্বোচ্চ ৫টি, প্রতিটি < ৩০০ KB)', type: 'images', fullWidth: true },
      {
        key: 'floor_constructions',
        label: 'তলা নির্মাণের তথ্য (ভবনটির তলা নির্মাণের বছর, তলার নং, ব্যয় ও উৎস)',
        type: 'subtable',
        addBtnLabel: '+ ভবনটির তলা নির্মাণের তথ্য',
        fullWidth: true,
        subColumns: [
          { key: 'year', label: 'তলা নির্মাণের বছর', placeholder: 'যেমন: ২০১৯' },
          { key: 'floor_range', label: 'তলার নং [from - to]', placeholder: 'যেমন: ১ - ৩ তলা' },
          { key: 'cost', label: 'নির্মাণ ব্যয় (টাকায়)', type: 'number', placeholder: 'টাকা' },
          { key: 'funding_source', label: 'অর্থায়নের উৎস', placeholder: 'EED / নিজস্ব' },
          { key: 'construction_type', label: 'তলা নির্মাণের ধরন', type: 'combobox', options: ['পাকা (RCC)', 'আধা-পাকা', 'কাঁচা / টিনশেড'] }
        ]
      }
    ],
    defaultItem: {
      code: '', name: '', ownership: 'প্রতিষ্ঠানের নিজস্ব', foundation_floors: 2, well_maintained: 'হ্যাঁ',
      area_sqft: 2000, current_floors: 1, built_year: '২০২৬', type: 'পাকা (RCC)', condition: 'ভালো / ব্যবহারযোগ্য',
      agency: 'শিক্ষা প্রকৌশল অধিদপ্তর (EED)', ramp_access: 'হ্যাঁ', total_rooms: 4, remarks: '', images: [], floor_constructions: [],
      hidden_fields: [], extra_features: []
    },
    summarize: (rows) => [
      { label: 'মোট ভবন সংখ্যা', value: `${toBn(rows.length)} টি` },
      { label: 'পাকা (RCC) ভবন', value: `${toBn(rows.filter(r => String(r.type || '').includes('পাকা') && !String(r.type || '').includes('আধা')).length)} টি`, accent: '#0284c7', bg: '#f0f9ff', border: '#bae6fd' },
      { label: 'মোট আয়তন', value: `${toBn(rows.reduce((s, r) => s + toNum(r.area_sqft), 0))} বর্গফুট`, accent: '#7c3aed', bg: '#f5f3ff', border: '#ddd6fe' },
      { label: 'সর্বমোট কক্ষ', value: `${toBn(rows.reduce((s, r) => s + toNum(r.total_rooms), 0))} টি`, accent: '#b45309', bg: '#fffbeb', border: '#fde68a' }
    ]
  },

  classrooms: {
    listKey: 'classrooms',
    title: 'শ্রেণিকক্ষের বর্ণনা',
    addLabel: '+ নতুন শ্রেণিকক্ষ যুক্ত করুন',
    allowCustomFeatures: true,
    allowFieldHide: true,
    columns: [
      { key: 'room_no', label: 'কক্ষ নম্বর' },
      { key: 'building_name', label: 'ভবন ও তলা', render: (r) => r.building_name ? `${r.building_name}${r.floor ? ' (' + r.floor + ')' : ''}` : (r.floor || '—'), printRows: (r) => [['ভবন', r.building_name || '—'], ['তলা', r.floor || '—']] },
      { key: 'room_name', label: 'শ্রেণিকক্ষের নাম ও শ্রেণি/শাখা', render: (r) => `${r.room_name || r.assigned_class || '—'}${Array.isArray(r.class_sections) && r.class_sections.length ? ' [' + r.class_sections.map(cs => `${cs.class_name}${cs.section_name ? '-' + cs.section_name : ''}`).join(', ') + ']' : ''}`, printRows: (r) => [['শ্রেণিকক্ষ', r.room_name || r.assigned_class || '—'], ...(Array.isArray(r.class_sections) && r.class_sections.length ? r.class_sections.map((cs, i) => [`শ্রেণি/শাখা ${toBn(i + 1)}`, `${cs.class_name || '—'}${cs.section_name ? ' (' + cs.section_name + ')' : ''}`]) : []), ...(r.seat_capacity ? [['আসন ক্ষমতা', `${toBn(r.seat_capacity)} জন`]] : [])] },
      { key: 'size', label: 'দৈর্ঘ্য × প্রস্থ (ফুট)', render: (r) => `${toBn(r.length_ft)}×${toBn(r.width_ft)} ফু. (${toBn(r.area_sqft)} ব.ফু.)`, printRows: (r) => [['দৈর্ঘ্য', `${toBn(r.length_ft)} ফু.`], ['প্রস্থ', `${toBn(r.width_ft)} ফু.`], ['ক্ষেত্রফল', `${toBn(r.area_sqft)} ব.ফু.`]] },
      { key: 'furniture', label: 'টেবিল/চেয়ার/বোর্ড', render: (r) => `টে: ${toBn(r.table_count)}, চে: ${toBn(r.chair_count)}, বো: ${toBn(r.board_count)}`, printRows: (r) => [['টেবিল', toBn(r.table_count ?? 0)], ['চেয়ার', toBn(r.chair_count ?? 0)], ['বোর্ড', toBn(r.board_count ?? 0)]] },
      { key: 'fixtures', label: 'ফ্যান/লাইট/এসি', render: (r) => `ফ্যা: ${toBn(r.fan_count)}, লা: ${toBn(r.light_count)}, AC: ${toBn(r.ac_count)}`, printRows: (r) => [['ফ্যান', toBn(r.fan_count ?? 0)], ['লাইট', toBn(r.light_count ?? 0)], ['এসি', toBn(r.ac_count ?? 0)]] },
      { key: 'openings', label: 'জানালা/দরজা/ভেন্টিলেটর', render: (r) => `জা: ${toBn(r.window_count)}, দ: ${toBn(r.door_count)}, ভে: ${toBn(r.ventilator_count)}`, printRows: (r) => [['জানালা', toBn(r.window_count ?? 0)], ['দরজা', toBn(r.door_count ?? 0)], ['ভেন্টিলেটর', toBn(r.ventilator_count ?? 0)]] },
      { key: 'facilities', label: 'CCTV / মাল্টি / বিদ্যুৎ', render: (r) => `CCTV:${r.has_cctv || '—'} • ম:${r.multimedia || '—'} • বি:${r.has_electricity || '—'}`, printRows: (r) => [['CCTV', r.has_cctv || '—'], ['মাল্টিমিডিয়া', r.multimedia || '—'], ['বিদ্যুৎ', r.has_electricity || '—']] },
      { key: 'benches', label: 'বেঞ্চ ও ঝুড়ি', render: (r) => `${Array.isArray(r.benches) && r.benches.length ? r.benches.map(b => `${toBn(b.pairs)} জোড়া (${toBn(b.length_ft)} ফু.)`).join(', ') : `${toBn(r.bench_pairs)} জোড়া`} • ঝুড়ি:${r.has_dustbin || '—'}`, printRows: (r) => [...(Array.isArray(r.benches) && r.benches.length ? r.benches.map((b, i) => [`বেঞ্চ (${toBn(i + 1)})`, `${toBn(b.pairs)} জোড়া (${toBn(b.length_ft)} ফু.)`]) : [['মোট বেঞ্চ', `${toBn(r.bench_pairs ?? 0)} জোড়া`]]), ['ময়লার ঝুড়ি', r.has_dustbin || '—']] }
    ],
    fields: [
      { key: 'room_no', label: 'কক্ষ নম্বর', placeholder: 'যেমন: ১০১', required: true },
      { key: 'length_ft', label: 'দৈর্ঘ্য (ফুট)', type: 'number' },
      { key: 'width_ft', label: 'প্রস্থ (ফুট)', type: 'number' },
      { key: 'area_sqft', label: 'ক্ষেত্রফল (বর্গফুট)', type: 'number' },
      { key: 'room_name', label: 'শ্রেণিকক্ষের নাম', placeholder: 'যেমন: ৬ষ্ঠ শ্রেণির কক্ষ' },
      { key: 'building_name', label: 'ভবনের নাম', type: 'building_select' },
      { key: 'floor', label: 'তলা', type: 'combobox', options: ['নিচতলা', '২য় তলা', '৩য় তলা', '৪র্থ তলা', '৫ম তলা'] },
      { key: 'ac_count', label: 'এসি সংখ্যা', type: 'number' },
      { key: 'table_count', label: 'টেবিল সংখ্যা', type: 'number' },
      { key: 'chair_count', label: 'চেয়ার সংখ্যা', type: 'number' },
      { key: 'board_count', label: 'বোর্ড সংখ্যা', type: 'number' },
      { key: 'fan_count', label: 'ফ্যানের সংখ্যা', type: 'number' },
      { key: 'light_count', label: 'লাইট সংখ্যা', type: 'number' },
      { key: 'window_count', label: 'জানালার সংখ্যা', type: 'number' },
      { key: 'door_count', label: 'দরজার সংখ্যা', type: 'number' },
      { key: 'ventilator_count', label: 'ভেন্টিলেটর সংখ্যা', type: 'number' },
      { key: 'has_cctv', label: 'সিসি ক্যামেরা আছে কিনা?', type: 'select', options: YES_NO },
      { key: 'multimedia', label: 'মাল্টিমিডিয়া ক্লাস কিনা?', type: 'select', options: YES_NO },
      { key: 'has_electricity', label: 'বিদ্যুৎ আছে কিনা?', type: 'select', options: YES_NO },
      { key: 'has_dustbin', label: 'ময়লা ফেলার ঝুড়ি আছে কিনা?', type: 'select', options: YES_NO },
      { key: 'partition_type', label: 'পার্টিশনের ধরন', type: 'combobox', options: ['পাকা ইটের দেয়াল', 'আধা-পাকা পার্টিশন', 'কাঠ / প্লাইবোর্ড', 'টিন / বাঁশ', 'পার্টিশন নেই'] },
      { key: 'board_types', label: 'বোর্ডের ধরন', type: 'multicheck', options: ['Black board - ব্ল্যাক বোর্ড', 'Smart board - স্মার্ট বোর্ড', 'White board - হোয়াইট বোর্ড'], fullWidth: true },
      { key: 'seat_capacity', label: 'আসন ধারণক্ষমতা', type: 'number' },
      { key: 'condition', label: 'কক্ষের অবস্থা', type: 'combobox', options: ['উত্তম', 'ভালো', 'মেরামত প্রয়োজন', 'জরাজীর্ণ'] },
      {
        key: 'class_sections',
        label: 'শ্রেণি/শাখা (বিল্ডিং ক্লাস / সেকশন অনুযায়ী কক্ষ)',
        type: 'subtable',
        addBtnLabel: '+ বিল্ডিং ক্লাস / সেকশন অনুযায়ী কক্ষ',
        fullWidth: true,
        subColumns: [
          { key: 'class_name', label: 'শ্রেণি', placeholder: 'যেমন: ৬ষ্ঠ শ্রেণি' },
          { key: 'section_name', label: 'শাখা', placeholder: 'যেমন: ক / বিজ্ঞান / সাধারণ' }
        ]
      },
      {
        key: 'benches',
        label: 'বেঞ্চ তথ্য',
        type: 'subtable',
        addBtnLabel: '+ বেঞ্চ তথ্য',
        fullWidth: true,
        subColumns: [
          { key: 'pairs', label: 'বেঞ্চ সংখ্যা (জোড়া)', type: 'number', placeholder: 'যেমন: ২৫' },
          { key: 'length_ft', label: 'দৈর্ঘ্য (ফুট)', type: 'number', placeholder: 'যেমন: ৫' }
        ]
      }
    ],
    defaultItem: {
      room_no: '', length_ft: 28, width_ft: 22, area_sqft: 616, room_name: '', building_name: '', floor: 'নিচতলা',
      assigned_class: '', ac_count: 0, table_count: 1, chair_count: 1, board_count: 1, fan_count: 4, light_count: 4,
      window_count: 4, door_count: 2, ventilator_count: 4, has_cctv: 'হ্যাঁ', multimedia: 'না', has_electricity: 'হ্যাঁ',
      has_dustbin: 'হ্যাঁ', partition_type: 'পাকা ইটের দেয়াল', board_types: ['White board - হোয়াইট বোর্ড'],
      class_sections: [], benches: [{ id: 'bn-new', pairs: 24, length_ft: 5 }], seat_capacity: 55, bench_pairs: 24, condition: 'ভালো'
    },
    summarize: (rows) => [
      { label: 'মোট শ্রেণিকক্ষ', value: `${toBn(rows.length)} টি` },
      { label: 'মোট আসন ক্ষমতা', value: `${toBn(rows.reduce((s, r) => s + toNum(r.seat_capacity), 0))} জন`, accent: '#0284c7', bg: '#f0f9ff', border: '#bae6fd' },
      { label: 'মাল্টিমিডিয়া ও CCTV', value: `${toBn(rows.filter(r => r.multimedia === 'হ্যাঁ').length)} মাল্টি / ${toBn(rows.filter(r => r.has_cctv === 'হ্যাঁ').length)} CCTV`, accent: '#7c3aed', bg: '#f5f3ff', border: '#ddd6fe' },
      { label: 'মোট আয়তন', value: `${toBn(rows.reduce((s, r) => s + toNum(r.area_sqft), 0))} বর্গফুট`, accent: '#b45309', bg: '#fffbeb', border: '#fde68a' }
    ]
  },

  science_labs: {
    listKey: 'science_labs',
    title: 'বিজ্ঞানাগারের বিস্তারিত তথ্য',
    addLabel: '+ নতুন বিজ্ঞানাগার যুক্ত করুন',
    allowCustomFeatures: true,
    allowFieldHide: true,
    columns: [
      { key: 'room_no', label: 'কক্ষ নম্বর' },
      { key: 'building_name', label: 'ভবন ও তলা', render: (r) => r.building_name ? `${r.building_name}${r.floor ? ' (' + r.floor + ')' : ''}` : (r.floor || '—'), printRows: (r) => [['ভবন', r.building_name || '—'], ['তলা', r.floor || '—']] },
      { key: 'lab_type', label: 'বিজ্ঞানাগারের ধরন' },
      { key: 'size', label: 'দৈর্ঘ্য × প্রস্থ (ফুট)', render: (r) => `${toBn(r.length_ft)}×${toBn(r.width_ft)} ফু. (${toBn(r.area_sqft)} ব.ফু.)`, printRows: (r) => [['দৈর্ঘ্য', `${toBn(r.length_ft)} ফু.`], ['প্রস্থ', `${toBn(r.width_ft)} ফু.`], ['আয়তন', `${toBn(r.area_sqft)} ব.ফু.`]] },
      { key: 'fixtures', label: 'ফ্যান ও লাইট সংখ্যা', render: (r) => `ফ্যান: ${toBn(r.fan_count)}, লাইট: ${toBn(r.light_count)}`, printRows: (r) => [['ফ্যান', toBn(r.fan_count ?? 0)], ['লাইট', toBn(r.light_count ?? 0)]] },
      { key: 'has_electricity', label: 'বিদ্যুৎ' },
      { key: 'has_equipment', label: 'বিজ্ঞানাগারের উপকরণ' },
      { key: 'has_dustbin', label: 'ময়লা ফেলার ঝুড়ি' },
      { key: 'incharge', label: 'দায়িত্বপ্রাপ্ত শিক্ষক ও অবস্থা', render: (r) => `${r.incharge || '—'} (${r.condition || '—'})`, printRows: (r) => [['দায়িত্বপ্রাপ্ত শিক্ষক', r.incharge || '—'], ['বর্তমান অবস্থা', r.condition || '—']] }
    ],
    fields: [
      { key: 'room_no', label: 'কক্ষ নম্বর', required: true },
      { key: 'lab_type', label: 'বিজ্ঞানাগারের ধরন', type: 'combobox', options: ['সমন্বিত বিজ্ঞানাগার (পদার্থ, রসায়ন ও জীববিজ্ঞান)', 'পদার্থবিজ্ঞান ল্যাব', 'রসায়ন ল্যাব', 'জীববিজ্ঞান ল্যাব', 'সাধারণ বিজ্ঞান ল্যাব'] },
      { key: 'name', label: 'ল্যাবের নাম', placeholder: 'যেমন: কেন্দ্রীয় সমন্বিত বিজ্ঞানাগার' },
      { key: 'building_name', label: 'ভবনের নাম', type: 'building_select' },
      { key: 'floor', label: 'তলা', type: 'combobox', options: ['নিচতলা', '২য় তলা', '৩য় তলা', '৪র্থ তলা'] },
      { key: 'length_ft', label: 'দৈর্ঘ্য (ফুট)', type: 'number' },
      { key: 'width_ft', label: 'প্রস্থ (ফুট)', type: 'number' },
      { key: 'area_sqft', label: 'আয়তন (বর্গফুট)', type: 'number' },
      { key: 'fan_count', label: 'ফ্যানের সংখ্যা', type: 'number' },
      { key: 'light_count', label: 'লাইট সংখ্যা', type: 'number' },
      { key: 'has_electricity', label: 'বিদ্যুৎ আছে কিনা?', type: 'select', options: YES_NO },
      { key: 'has_equipment', label: 'বিজ্ঞানাগারের উপকরণ আছে কিনা?', type: 'combobox', options: ['হ্যাঁ (পর্যাপ্ত)', 'হ্যাঁ (আংশিক)', 'না'] },
      { key: 'has_dustbin', label: 'ময়লা ফেলার ঝুড়ি আছে কিনা?', type: 'select', options: YES_NO },
      { key: 'capacity', label: 'শিক্ষার্থী ধারণক্ষমতা', type: 'number' },
      { key: 'subjects', label: 'ব্যবহৃত বিষয়সমূহ' },
      { key: 'equipment_status', label: 'যন্ত্রপাতি ও রাসায়নিক দ্রব্যের বিবরণ' },
      { key: 'water_gas', label: 'পানি, বেসিন ও গ্যাস সংযোগ' },
      { key: 'incharge', label: 'দায়িত্বপ্রাপ্ত শিক্ষক' },
      { key: 'condition', label: 'বর্তমান অবস্থা', type: 'combobox', options: ['উত্তম', 'ভালো', 'মেরামত প্রয়োজন'] }
    ],
    defaultItem: {
      room_no: '', lab_type: 'সমন্বিত বিজ্ঞানাগার (পদার্থ, রসায়ন ও জীববিজ্ঞান)', name: '', building_name: '', floor: 'নিচতলা',
      length_ft: 30, width_ft: 24, area_sqft: 720, fan_count: 6, light_count: 6, has_electricity: 'হ্যাঁ', has_equipment: 'হ্যাঁ (পর্যাপ্ত)',
      has_dustbin: 'হ্যাঁ', capacity: 40, subjects: 'পদার্থ, রসায়ন ও জীববিজ্ঞান', equipment_status: 'পর্যাপ্ত', water_gas: 'পানি ও বেসিন সংযুক্ত', incharge: '', condition: 'উত্তম'
    },
    summarize: (rows) => [
      { label: 'মোট বিজ্ঞানাগার', value: `${toBn(rows.length)} টি` },
      { label: 'মোট শিক্ষার্থী আসন', value: `${toBn(rows.reduce((s, r) => s + toNum(r.capacity), 0))} জন`, accent: '#0284c7', bg: '#f0f9ff', border: '#bae6fd' },
      { label: 'ফ্যান ও লাইট', value: `${toBn(rows.reduce((s, r) => s + toNum(r.fan_count), 0))} ফ্যান / ${toBn(rows.reduce((s, r) => s + toNum(r.light_count), 0))} লাইট`, accent: '#7c3aed', bg: '#f5f3ff', border: '#ddd6fe' },
      { label: 'উপকরণ সম্পন্ন', value: `${toBn(rows.filter(r => String(r.has_equipment || '').includes('হ্যাঁ')).length)} টি`, accent: '#047857', bg: '#ecfdf5', border: '#a7f3d0' }
    ]
  },

  library_rooms: {
    listKey: 'library_rooms',
    title: 'গ্রন্থাগারের রুমের বর্ণনা ও বই সম্পর্কিত তথ্য',
    addLabel: '+ গ্রন্থাগার কক্ষ যুক্ত করুন',
    allowCustomFeatures: true,
    allowFieldHide: true,
    columns: [
      { key: 'room_no', label: 'কক্ষ নম্বর ও ধরন', render: (r) => `${r.room_no || '—'} (${r.room_type || '—'})`, printRows: (r) => [['কক্ষ নম্বর', r.room_no || '—'], ['রুমের ধরন', r.room_type || '—']] },
      { key: 'building_name', label: 'ভবন ও তলা', render: (r) => r.building_name ? `${r.building_name}${r.floor ? ' (' + r.floor + ')' : ''}` : (r.floor || '—'), printRows: (r) => [['ভবন', r.building_name || '—'], ['তলা', r.floor || '—']] },
      { key: 'size', label: 'দৈর্ঘ্য × প্রস্থ (ফুট)', render: (r) => `${toBn(r.length_ft)}×${toBn(r.width_ft)} ফু. (${toBn(r.area_sqft)} ব.ফু.)`, printRows: (r) => [['দৈর্ঘ্য', `${toBn(r.length_ft)} ফু.`], ['প্রস্থ', `${toBn(r.width_ft)} ফু.`], ['আয়তন', `${toBn(r.area_sqft)} ব.ফু.`]] },
      { key: 'books', label: 'পাঠ্যবই ও সহায়ক বই', render: (r) => `পাঠ্য: ${toBn(r.textbooks_count)} • সহায়ক: ${toBn(r.reference_books_count)}`, printRows: (r) => [['পাঠ্যবই', toBn(r.textbooks_count ?? 0)], ['সহায়ক বই', toBn(r.reference_books_count ?? 0)]] },
      { key: 'furniture', label: 'টেবিল/চেয়ার/তাক', render: (r) => `টে:${toBn(r.reading_tables)}, চে:${toBn(r.chair_count)}, তাক:${toBn(r.bookshelves_count)}`, printRows: (r) => [['টেবিল', toBn(r.reading_tables ?? 0)], ['চেয়ার', toBn(r.chair_count ?? 0)], ['তাক', toBn(r.bookshelves_count ?? 0)]] },
      { key: 'fixtures', label: 'লাইট ও ফ্যান', render: (r) => `লা:${toBn(r.light_count)}, ফ্যা:${toBn(r.fan_count)}, বি:${r.has_electricity || '—'}`, printRows: (r) => [['লাইট', toBn(r.light_count ?? 0)], ['ফ্যান', toBn(r.fan_count ?? 0)], ['বিদ্যুৎ', r.has_electricity || '—']] },
      { key: 'extras', label: 'মানচিত্র/গ্লোব/ইন্টারনেট/ঝুড়ি/ক্যাটালগ', render: (r) => `মান:${r.has_map || '—'} • গ্লো:${r.has_globe || '—'} • নেট:${r.has_internet || '—'} • ঝু:${r.has_dustbin || '—'} • ক্যা:${r.catalog_maintained || '—'}`, printRows: (r) => [['মানচিত্র', r.has_map || '—'], ['গ্লোব', r.has_globe || '—'], ['ইন্টারনেট', r.has_internet || '—'], ['ঝুড়ি', r.has_dustbin || '—'], ['ক্যাটালগ', r.catalog_maintained || '—']] },
      { key: 'book_categories', label: 'বইয়ের ক্যাটাগরি ও বেঞ্চ', render: (r) => `${toBn((r.book_categories || []).length)} ধরন • ${toBn((r.benches || []).length)} বেঞ্চ সারি`, printRows: (r) => [...(Array.isArray(r.book_categories) && r.book_categories.length ? r.book_categories.map(bc => [bc.book_type || 'বই', `${toBn(bc.count)} টি`]) : [['বই ক্যাটাগরি', '০ টি']]), ...(Array.isArray(r.benches) && r.benches.length ? r.benches.map((b, i) => [`বেঞ্চ (${toBn(i + 1)})`, `${toBn(b.pairs)} জোড়া (${toBn(b.length_ft)} ফু.)`]) : [['বেঞ্চ', '০ সারি']])] }
    ],
    fields: [
      { key: 'room_no', label: 'কক্ষ নম্বর', required: true },
      { key: 'building_name', label: 'ভবনের নাম', type: 'building_select' },
      { key: 'floor', label: 'তলা', type: 'combobox', options: ['নিচতলা', '২য় তলা', '৩য় তলা', '৪র্থ তলা'] },
      { key: 'length_ft', label: 'দৈর্ঘ্য (ফুট)', type: 'number' },
      { key: 'width_ft', label: 'প্রস্থ (ফুট)', type: 'number' },
      { key: 'area_sqft', label: 'আয়তন (বর্গফুট)', type: 'number' },
      { key: 'textbooks_count', label: 'পাঠ্যবইয়ের সংখ্যা', type: 'number' },
      { key: 'reference_books_count', label: 'সহায়ক বইয়ের সংখ্যা', type: 'number' },
      { key: 'light_count', label: 'লাইটের সংখ্যা', type: 'number' },
      { key: 'fan_count', label: 'ফ্যানের সংখ্যা', type: 'number' },
      { key: 'reading_tables', label: 'টেবিল সংখ্যা', type: 'number' },
      { key: 'chair_count', label: 'চেয়ার সংখ্যা', type: 'number' },
      { key: 'bookshelves_count', label: 'তাক সংখ্যা', type: 'number' },
      { key: 'has_electricity', label: 'বিদ্যুৎ আছে কিনা?', type: 'select', options: YES_NO },
      { key: 'room_type', label: 'রুমের ধরন', type: 'combobox', options: ['স্বতন্ত্র পাকা গ্রন্থাগার কক্ষ', 'আধা-পাকা গ্রন্থাগার কক্ষ', 'শ্রেণিকক্ষ সংলগ্ন লাইব্রেরি', 'কমন রুম/অফিস সংলগ্ন'], required: true },
      { key: 'has_map', label: 'মানচিত্র আছে কিনা?', type: 'select', options: YES_NO },
      { key: 'has_globe', label: 'গ্লোব আছে কিনা?', type: 'select', options: YES_NO },
      { key: 'has_internet', label: 'ইন্টারনেট আছে কিনা?', type: 'select', options: YES_NO },
      { key: 'has_dustbin', label: 'ময়লা ফেলার ঝুড়ি আছে কিনা?', type: 'select', options: YES_NO },
      { key: 'catalog_maintained', label: 'ক্যাটালগ রক্ষণাবেক্ষণ করা হয়?', type: 'select', options: YES_NO },
      { key: 'incharge', label: 'দায়িত্বপ্রাপ্ত গ্রন্থাগারিক/শিক্ষক' },
      { key: 'condition', label: 'কক্ষের অবস্থা', type: 'combobox', options: ['উত্তম', 'ভালো', 'মেরামত প্রয়োজন'] },
      {
        key: 'book_categories',
        label: 'গ্রন্থাগারে/প্রতিষ্ঠানে বই সম্পর্কিত তথ্য (সংখ্যা ও বইয়ের ধরন)',
        type: 'subtable',
        addBtnLabel: '+ বইয়ের তথ্য',
        fullWidth: true,
        subColumns: [
          { key: 'count', label: 'বই সংখ্যা', type: 'number', placeholder: 'যেমন: ৫০০' },
          { key: 'book_type', label: 'বইয়ের ধরন', placeholder: 'যেমন: পাঠ্যবই / সাহিত্য / বিজ্ঞান / ইতিহাস' }
        ]
      },
      {
        key: 'benches',
        label: 'বেঞ্চ তথ্য',
        type: 'subtable',
        addBtnLabel: '+ বেঞ্চ তথ্য',
        fullWidth: true,
        subColumns: [
          { key: 'pairs', label: 'বেঞ্চ সংখ্যা (জোড়া)', type: 'number', placeholder: 'যেমন: ৬' },
          { key: 'length_ft', label: 'দৈর্ঘ্য (ফুট)', type: 'number', placeholder: 'যেমন: ৬' }
        ]
      }
    ],
    defaultItem: {
      room_no: '', name: 'কেন্দ্রীয় গ্রন্থাগার কক্ষ', building_name: '', floor: 'নিচতলা',
      length_ft: 30, width_ft: 20, area_sqft: 600, textbooks_count: 1000, reference_books_count: 2000,
      light_count: 6, fan_count: 4, reading_tables: 6, chair_count: 30, bookshelves_count: 12,
      has_electricity: 'হ্যাঁ', room_type: 'স্বতন্ত্র পাকা গ্রন্থাগার কক্ষ', has_map: 'হ্যাঁ', has_globe: 'হ্যাঁ',
      has_internet: 'হ্যাঁ', has_dustbin: 'হ্যাঁ', catalog_maintained: 'হ্যাঁ', incharge: '', condition: 'উত্তম',
      book_categories: [], benches: []
    },
    summarize: (rows) => [
      { label: 'মোট গ্রন্থাগার কক্ষ', value: `${toBn(rows.length)} টি` },
      { label: 'মোট পাঠ্যবই ও সহায়ক বই', value: `${toBn(rows.reduce((s, r) => s + toNum(r.textbooks_count) + toNum(r.reference_books_count), 0))} টি`, accent: '#0284c7', bg: '#f0f9ff', border: '#bae6fd' },
      { label: 'মোট তাক / টেবিল / চেয়ার', value: `তাক ${toBn(rows.reduce((s, r) => s + toNum(r.bookshelves_count), 0))} • চেয়ার ${toBn(rows.reduce((s, r) => s + toNum(r.chair_count), 0))}`, accent: '#7c3aed', bg: '#f5f3ff', border: '#ddd6fe' },
      { label: 'মানচিত্র / গ্লোব / ক্যাটালগ', value: `${toBn(rows.filter(r => r.catalog_maintained === 'হ্যাঁ').length)} টি ক্যাটালগযুক্ত`, accent: '#b45309', bg: '#fffbeb', border: '#fde68a' }
    ]
  },

  computer_labs: createLabOrMultimediaConfig({
    listKey: 'computer_labs',
    title: 'কম্পিউটার ল্যাবের বিবরণ',
    addLabel: '+ নতুন কম্পিউটার ল্যাব যুক্ত করুন',
    summaryTotalLabel: 'মোট কম্পিউটার ল্যাব',
    roomNamePlaceholder: 'যেমন: আইসিটিডি ডিজিটাল ল্যাব',
    typeLabel: 'কম্পিউটার ল্যাবের ধরন',
    typeOptions: ['আইসিটিডি ডিজিটাল ল্যাব', 'সাধারণ কম্পিউটার ল্যাব', 'বিসিসি / মাল্টিমিডিয়া আইসিটি ল্যাব', 'অন্যান্য'],
    inchargeLabel: 'দায়িত্বপ্রাপ্ত আইসিটি শিক্ষক',
    defaultName: 'আইসিটি ও কম্পিউটার ল্যাব',
    defaultType: 'আইসিটিডি ডিজিটাল ল্যাব',
    defaultIncharge: 'সিনিয়র শিক্ষক (আইসিটি)'
  }),

  multimedia_classrooms: createLabOrMultimediaConfig({
    listKey: 'multimedia_classrooms',
    title: 'মাল্টিমিডিয়া ক্লাসরুমের বিবরণ',
    addLabel: '+ নতুন মাল্টিমিডিয়া ক্লাসরুম যুক্ত করুন',
    summaryTotalLabel: 'মোট মাল্টিমিডিয়া ক্লাসরুম',
    roomNamePlaceholder: 'যেমন: ডিজিটাল মাল্টিমিডিয়া ক্লাসরুম',
    typeLabel: 'মাল্টিমিডিয়া ক্লাসরুমের ধরন',
    typeOptions: ['ডিজিটাল মাল্টিমিডিয়া ক্লাসরুম', 'স্মার্ট বোর্ড ও প্রজেক্টর ক্লাসরুম', 'আইসিটি সমন্বিত শ্রেণিকক্ষ', 'অন্যান্য'],
    inchargeLabel: 'দায়িত্বপ্রাপ্ত শিক্ষক',
    includeProjector: true,
    defaultName: 'ডিজিটাল মাল্টিমিডিয়া ক্লাসরুম',
    defaultType: 'ডিজিটাল মাল্টিমিডিয়া ক্লাসরুম',
    defaultIncharge: 'সিনিয়র শিক্ষক (আইসিটি / মাল্টিমিডিয়া)',
    defaultCounts: {
      length_ft: 28, width_ft: 22, area_sqft: 616, floor: '২য় তলা',
      chair_count: 2, table_count: 1, desk_count: 25, shelf_count: 1, almirah_count: 1, cabinet_count: 1,
      desktop_count: 0, laptop_count: 1, active_devices: 1, printers_count: 0, ips_count: 1, modem_count: 1, projector_count: 1,
      light_count: 4, fan_count: 4
    }
  }),

  common_rooms: {
    listKey: 'common_rooms',
    title: 'কমন রুমের বিবরণ',
    addLabel: '+ নতুন কমন রুম যুক্ত করুন',
    allowCustomFeatures: true,
    allowFieldHide: true,
    columns: [
      { key: 'room_no', label: 'কক্ষ নম্বর ও নাম', render: (r) => `${r.room_no || '—'} — ${r.name || ''}`, printRows: (r) => [['কক্ষ নম্বর', r.room_no || '—'], ['নাম', r.name || '—']] },
      { key: 'building_name', label: 'ভবন ও তলা', render: (r) => r.building_name ? `${r.building_name}${r.floor ? ' (' + r.floor + ')' : ''}` : (r.floor || '—'), printRows: (r) => [['ভবন', r.building_name || '—'], ['তলা', r.floor || '—']] },
      { key: 'room_type', label: 'কমন রুমের ধরন' },
      { key: 'size', label: 'দৈর্ঘ্য × প্রস্থ', render: (r) => `${toBn(r.length_ft)}×${toBn(r.width_ft)} ফু. (${toBn(r.area_sqft)} ব.ফু.)`, printRows: (r) => [['দৈর্ঘ্য', `${toBn(r.length_ft)} ফু.`], ['প্রস্থ', `${toBn(r.width_ft)} ফু.`], ['আয়তন', `${toBn(r.area_sqft)} ব.ফু.`]] },
      { key: 'furniture', label: 'ডেস্ক/টেবিল/চেয়ার/আলমারি/কেবিনেট/তাক', render: (r) => `ডে:${toBn(r.desk_count)}, টে:${toBn(r.table_count)}, চে:${toBn(r.chair_count)}, আল:${toBn(r.almirah_count)}, কে:${toBn(r.cabinet_count)}, তা:${toBn(r.shelf_count)}`, printRows: (r) => [['ডেস্ক', toBn(r.desk_count ?? 0)], ['টেবিল', toBn(r.table_count ?? 0)], ['চেয়ার', toBn(r.chair_count ?? 0)], ['আলমারি', toBn(r.almirah_count ?? 0)], ['কেবিনেট', toBn(r.cabinet_count ?? 0)], ['তাক', toBn(r.shelf_count ?? 0)]] },
      { key: 'games', label: 'ইনডোর গেমস (ক্যারাম/TT/দাবা/লুডু)', render: (r) => `ক্যা:${toBn(r.carrom_count)}, TT:${toBn(r.tt_count)}, দা:${toBn(r.chess_count)}, লু:${toBn(r.ludo_count)}`, printRows: (r) => [['ক্যারাম', toBn(r.carrom_count ?? 0)], ['টেবিল টেনিস', toBn(r.tt_count ?? 0)], ['দাবা', toBn(r.chess_count ?? 0)], ['লুডু', toBn(r.ludo_count ?? 0)]] },
      { key: 'fixtures', label: 'বিদ্যুৎ/লাইট/ফ্যান/ঝুড়ি/ন্যাপকিন', render: (r) => `বি:${r.has_electricity || '—'} • লা:${toBn(r.light_count)} • ফ্যা:${toBn(r.fan_count)} • ঝু:${r.has_dustbin || '—'} • ন্যা:${r.sanitary_napkin_facility || '—'}`, printRows: (r) => [['বিদ্যুৎ', r.has_electricity || '—'], ['লাইট', toBn(r.light_count ?? 0)], ['ফ্যান', toBn(r.fan_count ?? 0)], ['ঝুড়ি', r.has_dustbin || '—'], ['ন্যাপকিন', r.sanitary_napkin_facility || '—']] }
    ],
    fields: [
      { key: 'room_no', label: 'কক্ষ নম্বর', required: true },
      { key: 'name', label: 'কমন রুমের নাম', placeholder: 'যেমন: ছাত্রী কমন রুম' },
      { key: 'building_name', label: 'ভবনের নাম', type: 'building_select' },
      { key: 'floor', label: 'তলা', type: 'combobox', options: ['নিচতলা', '২য় তলা', '৩য় তলা', '৪র্থ তলা'] },
      { key: 'length_ft', label: 'দৈর্ঘ্য (ফুট)', type: 'number' },
      { key: 'width_ft', label: 'প্রস্থ (ফুট)', type: 'number' },
      { key: 'area_sqft', label: 'আয়তন (বর্গফুট)', type: 'number' },
      { key: 'has_electricity', label: 'বিদ্যুৎ আছে কিনা?', type: 'select', options: YES_NO },
      { key: 'room_type', label: 'কমন রুমের ধরন', type: 'combobox', options: ['ছাত্রী কমন রুম', 'ছাত্র কমন রুম', 'শিক্ষক কমন রুম', 'যৌথ কমন রুম'], required: true },
      { key: 'desk_count', label: 'ডেস্ক সংখ্যা', type: 'number' },
      { key: 'table_count', label: 'টেবিল সংখ্যা', type: 'number' },
      { key: 'cabinet_count', label: 'কেবিনেট সংখ্যা', type: 'number' },
      { key: 'almirah_count', label: 'আলমারি সংখ্যা', type: 'number' },
      { key: 'carrom_count', label: 'ক্যারাম বোর্ড সেট সংখ্যা', type: 'number' },
      { key: 'tt_count', label: 'টেবিল টেনিস সেট সংখ্যা', type: 'number' },
      { key: 'chess_count', label: 'দাবা সেটের সংখ্যা', type: 'number' },
      { key: 'ludo_count', label: 'লুডু সেটের সংখ্যা', type: 'number' },
      { key: 'light_count', label: 'লাইটের সংখ্যা', type: 'number' },
      { key: 'fan_count', label: 'ফ্যানের সংখ্যা', type: 'number' },
      { key: 'chair_count', label: 'চেয়ার সংখ্যা', type: 'number' },
      { key: 'shelf_count', label: 'তাক সংখ্যা', type: 'number' },
      { key: 'has_dustbin', label: 'ময়লা ফেলার ঝুড়ি আছে কিনা?', type: 'select', options: YES_NO },
      { key: 'sanitary_napkin_facility', label: 'স্যানিটারি ন্যাপকিনের সুবিধা আছে কিনা?', type: 'select', options: YES_NO_NA },
      { key: 'condition', label: 'বর্তমান অবস্থা', type: 'combobox', options: ['উত্তম', 'ভালো', 'মেরামত প্রয়োজন'] }
    ],
    defaultItem: {
      room_no: '', name: '', building_name: '', floor: 'নিচতলা',
      length_ft: 24, width_ft: 16, area_sqft: 384, has_electricity: 'হ্যাঁ', room_type: 'ছাত্রী কমন রুম',
      desk_count: 4, table_count: 2, cabinet_count: 1, almirah_count: 1,
      carrom_count: 1, tt_count: 0, chess_count: 2, ludo_count: 2,
      light_count: 4, fan_count: 3, chair_count: 16, shelf_count: 1,
      has_dustbin: 'হ্যাঁ', sanitary_napkin_facility: 'হ্যাঁ', capacity: 35, condition: 'ভালো'
    },
    summarize: (rows) => [
      { label: 'মোট কমন রুম', value: `${toBn(rows.length)} টি` },
      { label: 'ছাত্রী কমন রুম', value: `${toBn(rows.filter(r => String(r.room_type || '').includes('ছাত্রী')).length)} টি`, accent: '#db2777', bg: '#fdf2f8', border: '#fbcfe8' },
      { label: 'ইনডোর গেমস সেট (মোট)', value: `${toBn(rows.reduce((s, r) => s + toNum(r.carrom_count) + toNum(r.tt_count) + toNum(r.chess_count) + toNum(r.ludo_count), 0))} সেট`, accent: '#0284c7', bg: '#f0f9ff', border: '#bae6fd' },
      { label: 'ন্যাপকিন সুবিধাযুক্ত কক্ষ', value: `${toBn(rows.filter(r => r.sanitary_napkin_facility === 'হ্যাঁ').length)} টি`, accent: '#047857', bg: '#ecfdf5', border: '#a7f3d0' }
    ]
  },

  other_rooms: {
    listKey: 'other_rooms',
    title: 'অন্যান্য রুমের তথ্য',
    addLabel: '+ নতুন কক্ষ যুক্ত করুন',
    allowCustomFeatures: true,
    allowFieldHide: true,
    columns: [
      { key: 'room_no', label: 'কক্ষ নম্বর' },
      { key: 'building_name', label: 'ভবন ও তলা', render: (r) => r.building_name ? `${r.building_name}${r.floor ? ' (' + r.floor + ')' : ''}` : (r.floor || '—'), printRows: (r) => [['ভবন', r.building_name || '—'], ['তলা', r.floor || '—']] },
      { key: 'name', label: 'কক্ষের নাম' },
      { key: 'category', label: 'রুমের ধরন' },
      { key: 'size', label: 'দৈর্ঘ্য × প্রস্থ', render: (r) => `${toBn(r.length_ft)}×${toBn(r.width_ft)} ফু. (${toBn(r.area_sqft)} ব.ফু.)`, printRows: (r) => [['দৈর্ঘ্য', `${toBn(r.length_ft)} ফু.`], ['প্রস্থ', `${toBn(r.width_ft)} ফু.`], ['আয়তন', `${toBn(r.area_sqft)} ব.ফু.`]] },
      { key: 'furniture', label: 'ডেস্ক/টেবিল/তাক/চেয়ার/আলমারি/কেবিনেট', render: (r) => `ডে:${toBn(r.desk_count)}, টে:${toBn(r.table_count)}, তা:${toBn(r.shelf_count)}, চে:${toBn(r.chair_count)}, আল:${toBn(r.almirah_count)}, কে:${toBn(r.cabinet_count)}`, printRows: (r) => [['ডেস্ক', toBn(r.desk_count ?? 0)], ['টেবিল', toBn(r.table_count ?? 0)], ['তাক', toBn(r.shelf_count ?? 0)], ['চেয়ার', toBn(r.chair_count ?? 0)], ['আলমারি', toBn(r.almirah_count ?? 0)], ['কেবিনেট', toBn(r.cabinet_count ?? 0)]] },
      { key: 'it', label: 'কম্পিউটার ও প্রিন্টার', render: (r) => `কম্পি: ${toBn(r.computer_count)} • প্রি: ${toBn(r.printer_count)}`, printRows: (r) => [['কম্পিউটার', toBn(r.computer_count ?? 0)], ['প্রিন্টার', toBn(r.printer_count ?? 0)]] },
      { key: 'fixtures', label: 'লাইট/ফ্যান/বিদ্যুৎ/ঝুড়ি', render: (r) => `লা:${toBn(r.light_count)}, ফ্যা:${toBn(r.fan_count)} • বি:${r.has_electricity || '—'} • ঝু:${r.has_dustbin || '—'}`, printRows: (r) => [['লাইট', toBn(r.light_count ?? 0)], ['ফ্যান', toBn(r.fan_count ?? 0)], ['বিদ্যুৎ', r.has_electricity || '—'], ['ঝুড়ি', r.has_dustbin || '—']] }
    ],
    fields: [
      { key: 'room_no', label: 'কক্ষ নম্বর', required: true },
      { key: 'name', label: 'কক্ষের নাম', placeholder: 'যেমন: প্রধান শিক্ষকের কক্ষ / অফিস কক্ষ', required: true },
      { key: 'building_name', label: 'ভবনের নাম', type: 'building_select' },
      { key: 'floor', label: 'তলা', type: 'combobox', options: ['নিচতলা', '২য় তলা', '৩য় তলা', '৪র্থ তলা'] },
      { key: 'length_ft', label: 'দৈর্ঘ্য (ফুট)', type: 'number' },
      { key: 'width_ft', label: 'প্রস্থ (ফুট)', type: 'number' },
      { key: 'area_sqft', label: 'আয়তন (বর্গফুট)', type: 'number' },
      { key: 'category', label: 'রুমের ধরন', type: 'combobox', options: ['প্রশাসনিক কক্ষ', 'অফিস কক্ষ', 'পরীক্ষা ও স্টোর রুম', 'অডিটোরিয়াম / হল রুম', 'ধর্মীয় ও সহশিক্ষা কক্ষ', 'চিকিৎসা / ফাস্ট এইড রুম', 'অন্যান্য'], required: true },
      { key: 'desk_count', label: 'ডেস্ক সংখ্যা', type: 'number' },
      { key: 'table_count', label: 'টেবিল সংখ্যা', type: 'number' },
      { key: 'shelf_count', label: 'তাক সংখ্যা', type: 'number' },
      { key: 'chair_count', label: 'চেয়ার সংখ্যা', type: 'number' },
      { key: 'almirah_count', label: 'আলমারি সংখ্যা', type: 'number' },
      { key: 'cabinet_count', label: 'কেবিনেট সংখ্যা', type: 'number' },
      { key: 'printer_count', label: 'প্রিন্টার সংখ্যা', type: 'number' },
      { key: 'light_count', label: 'লাইটের সংখ্যা', type: 'number' },
      { key: 'fan_count', label: 'ফ্যানের সংখ্যা', type: 'number' },
      { key: 'computer_count', label: 'কম্পিউটার সংখ্যা', type: 'number' },
      { key: 'has_electricity', label: 'বিদ্যুৎ আছে কিনা?', type: 'select', options: YES_NO },
      { key: 'has_dustbin', label: 'ময়লা ফেলার ঝুড়ি আছে কিনা?', type: 'select', options: YES_NO },
      { key: 'condition', label: 'বর্তমান অবস্থা', type: 'combobox', options: ['উত্তম', 'ভালো', 'ব্যবহারযোগ্য', 'মেরামত প্রয়োজন'] }
    ],
    defaultItem: {
      room_no: '', name: '', length_ft: 20, width_ft: 15, area_sqft: 300, category: 'প্রশাসনিক কক্ষ',
      building_name: '', floor: 'নিচতলা', desk_count: 1, table_count: 1, shelf_count: 1, chair_count: 5,
      almirah_count: 2, cabinet_count: 1, printer_count: 0, light_count: 3, fan_count: 2, computer_count: 0,
      has_electricity: 'হ্যাঁ', has_dustbin: 'হ্যাঁ', condition: 'ভালো'
    },
    summarize: (rows) => [
      { label: 'মোট অন্যান্য কক্ষ', value: `${toBn(rows.length)} টি` },
      { label: 'মোট কম্পিউটার ও প্রিন্টার', value: `কম্পি ${toBn(rows.reduce((s, r) => s + toNum(r.computer_count), 0))} • প্রি ${toBn(rows.reduce((s, r) => s + toNum(r.printer_count), 0))}`, accent: '#0284c7', bg: '#f0f9ff', border: '#bae6fd' },
      { label: 'মোট চেয়ার ও টেবিল', value: `চেয়ার ${toBn(rows.reduce((s, r) => s + toNum(r.chair_count), 0))} • টেবিল ${toBn(rows.reduce((s, r) => s + toNum(r.table_count), 0))}`, accent: '#7c3aed', bg: '#f5f3ff', border: '#ddd6fe' },
      { label: 'মোট আয়তন', value: `${toBn(rows.reduce((s, r) => s + toNum(r.area_sqft), 0))} বর্গফুট`, accent: '#b45309', bg: '#fffbeb', border: '#fde68a' }
    ]
  },

  head_teacher_offices: createStandardRoomTabConfig({
    listKey: 'head_teacher_offices',
    title: 'প্রধান শিক্ষকের অফিসরুমের বিবরণ',
    addLabel: '+ নতুন অফিসরুম যুক্ত করুন',
    summaryLabel: 'মোট প্রধান শিক্ষকের অফিসরুম',
    roomNamePlaceholder: 'যেমন: প্রধান শিক্ষকের অফিসরুম',
    roomTypeOptions: ['প্রধান শিক্ষকের অফিসরুম', 'সহকারী প্রধান শিক্ষকের অফিসরুম', 'প্রশাসনিক কার্যালয়'],
    defaultRoomName: 'প্রধান শিক্ষকের অফিসরুম',
    defaultRoomType: 'প্রধান শিক্ষকের অফিসরুম',
    defaultIncharge: 'প্রধান শিক্ষক'
  }),

  teachers_lounges: createStandardRoomTabConfig({
    listKey: 'teachers_lounges',
    title: 'শিক্ষক মিলনায়তনের বিবরণ',
    addLabel: '+ নতুন শিক্ষক মিলনায়তন যুক্ত করুন',
    summaryLabel: 'মোট শিক্ষক মিলনায়তন',
    roomNamePlaceholder: 'যেমন: শিক্ষক মিলনায়তন',
    roomTypeOptions: ['শিক্ষক মিলনায়তন', 'শিক্ষক কমন রুম ও মিটিং কক্ষ', 'সিনিয়র শিক্ষক লাউঞ্জ'],
    defaultRoomName: 'শিক্ষক মিলনায়তন',
    defaultRoomType: 'শিক্ষক মিলনায়তন',
    defaultIncharge: 'সহকারী প্রধান শিক্ষক / জ্যেষ্ঠ শিক্ষক'
  }),

  girls_common_rooms: createStandardRoomTabConfig({
    listKey: 'girls_common_rooms',
    title: 'ছাত্রী কমনরুমের বিবরণ',
    addLabel: '+ নতুন ছাত্রী কমনরুম যুক্ত করুন',
    summaryLabel: 'মোট ছাত্রী কমনরুম',
    roomNamePlaceholder: 'যেমন: ছাত্রী কমনরুম',
    roomTypeOptions: ['ছাত্রী কমনরুম', 'ছাত্রী কমনরুম ও স্বাস্থ্য কর্নার', 'বিশ্রাম ও ইনডোর ক্রীড়া কক্ষ'],
    defaultRoomName: 'ছাত্রী কমনরুম',
    defaultRoomType: 'ছাত্রী কমনরুম',
    defaultIncharge: 'মহিলা শিক্ষিকা (কমন রুম ও গাইড)',
    extraFields: [
      { key: 'sanitary_napkin_facility', shortLabel: 'ন্যাপকিন', label: 'স্যানিটারি ন্যাপকিনের সুবিধা আছে কিনা?', type: 'select', options: YES_NO_NA }
    ],
    defaultExtras: { sanitary_napkin_facility: 'হ্যাঁ' }
  }),

  language_clubs: createStandardRoomTabConfig({
    listKey: 'language_clubs',
    title: 'ল্যাংগুয়েজ ক্লাবের বিবরণ',
    addLabel: '+ নতুন ল্যাংগুয়েজ ক্লাব কক্ষ যুক্ত করুন',
    summaryLabel: 'মোট ল্যাংগুয়েজ ক্লাব কক্ষ',
    roomNamePlaceholder: 'যেমন: ল্যাংগুয়েজ ক্লাব কক্ষ',
    roomTypeOptions: ['বাংলা ও ইংরেজি ল্যাংগুয়েজ ক্লাব', 'ইংলিশ ল্যাংগুয়েজ ক্লাব', 'সাহিত্য, বিতর্ক ও ল্যাংগুয়েজ ক্লাব'],
    defaultRoomName: 'ল্যাংগুয়েজ ক্লাব কক্ষ',
    defaultRoomType: 'বাংলা ও ইংরেজি ল্যাংগুয়েজ ক্লাব',
    defaultIncharge: 'সিনিয়র শিক্ষক (ইংরেজি / বাংলা)'
  }),

  store_rooms: createStandardRoomTabConfig({
    listKey: 'store_rooms',
    title: 'স্টোররুমের বিবরণ',
    addLabel: '+ নতুন স্টোররুম যুক্ত করুন',
    summaryLabel: 'মোট স্টোররুম',
    roomNamePlaceholder: 'যেমন: স্টোররুম (কেন্দ্রীয় ভাণ্ডার)',
    roomTypeOptions: ['কেন্দ্রীয় স্টোররুম ও পরীক্ষা উপকরণ কক্ষ', 'আসবাবপত্র ও ক্রীড়া সামগ্রী স্টোররুম', 'বই ও স্টেশনারি স্টোররুম'],
    defaultRoomName: 'স্টোররুম',
    defaultRoomType: 'কেন্দ্রীয় স্টোররুম ও পরীক্ষা উপকরণ কক্ষ',
    defaultIncharge: 'অফিস সহকারী / স্টোর ইনচার্জ'
  }),

  auditoriums: createStandardRoomTabConfig({
    listKey: 'auditoriums',
    title: 'অডিটোরিয়ামের বিবরণ',
    addLabel: '+ নতুন অডিটোরিয়াম যুক্ত করুন',
    summaryLabel: 'মোট অডিটোরিয়াম',
    roomNamePlaceholder: 'যেমন: বিদ্যালয় অডিটোরিয়াম ও সাংস্কৃতিক হলরুম',
    roomTypeOptions: ['বিদ্যালয় অডিটোরিয়াম / মিলনায়তন', 'সাংস্কৃতিক হলরুম ও সভা কক্ষ', 'মাল্টিমিডিয়া কনফারেন্স হল'],
    defaultRoomName: 'বিদ্যালয় অডিটোরিয়াম',
    defaultRoomType: 'বিদ্যালয় অডিটোরিয়াম / মিলনায়তন',
    defaultIncharge: 'সাংস্কৃতিক ও অনুষ্ঠান উপ-কমিটি',
    extraFields: [
      { key: 'stage_sound_system', shortLabel: 'মঞ্চ/সাউন্ড', label: 'মঞ্চ ও সাউন্ড সিস্টেম আছে কিনা?', type: 'select', options: YES_NO_NA }
    ],
    defaultExtras: { stage_sound_system: 'হ্যাঁ' }
  })
};

function renderRowExtraDetailHtml(tabKey, r) {
  const blocks = [];
  if (tabKey === 'buildings') {
    const fcs = Array.isArray(r.floor_constructions) ? r.floor_constructions : [];
    if (fcs.length) {
      blocks.push(`<div style="margin-top:4px;font-size:10.5px;"><b>তলা নির্মাণ:</b> ${fcs.map(fc => `${escHtml(fc.floor_range || '')} (${escHtml(fc.year || '')}, ব্যয় ${toBn(fc.cost || 0)}/-, ${escHtml(fc.funding_source || '')}, ${escHtml(fc.construction_type || '')})`).join(' | ')}</div>`);
    }
  }
  if (tabKey === 'classrooms') {
    if (Array.isArray(r.board_types) && r.board_types.length) {
      const boards = r.board_types.map(b => String(b).includes(' - ') ? String(b).split(' - ').pop() : String(b)).join(', ');
      blocks.push(`<div style="font-size:9.5px;line-height:1.25;"><b>বোর্ড:</b> ${escHtml(boards)} • <b>পার্টিশন:</b> ${escHtml(r.partition_type || '—')}</div>`);
    }
  }
  if (tabKey === 'library_rooms') {
    const bcs = Array.isArray(r.book_categories) ? r.book_categories : [];
    if (bcs.length) {
      blocks.push(`<div style="font-size:10.5px;"><b>বইয়ের বিবরণ:</b> ${bcs.map(bc => `${escHtml(bc.book_type)}: ${toBn(bc.count)}টি`).join(' | ')}</div>`);
    }
  }
  const tabCfg = BUILDING_TAB_CONFIGS[tabKey];
  if (!tabCfg?.hasInlineExtraColumn && tabKey !== 'computer_labs' && Array.isArray(r.extra_features) && r.extra_features.length > 0) {
    blocks.push(`<div style="font-size:9.5px;line-height:1.25;"><b>অতিরিক্ত ফিচার:</b> ${r.extra_features.map(ef => `${escHtml(String(ef.label || 'ফিচার').replace(/[:ঃ]+\s*$/, ''))}: ${escHtml(ef.value || 'হ্যাঁ')}`).join(' • ')}</div>`);
  }
  return blocks.join('');
}

function renderPrintCellHtml(c, r, tabKey, idx) {
  const extra = idx === 1 ? renderRowExtraDetailHtml(tabKey, r) : '';
  if (typeof c.printRows === 'function') {
    const pairs = c.printRows(r).filter(([k, v]) => k !== undefined && k !== null);
    if (pairs.length > 0) {
      const inner = pairs.map(([k, v]) =>
        `<div class="cell-kv-row"><span class="cell-kv-k">${escHtml(k)}</span><span class="cell-kv-v">${escHtml(v)}</span></div>`
      ).join('');
      return `<td class="kv-cell"><div class="kv-cell-inner"><div class="cell-kv-list">${inner}</div>${extra ? `<div class="cell-kv-extra">${extra}</div>` : ''}</div></td>`;
    }
  }
  const v = c.render ? c.render(r) : (r[c.key] ?? '—');
  return `<td>${escHtml(v)}${extra}</td>`;
}

function renderTablePrintHtml(cfg, rows, tabKey = '', hideSummary = false) {
  const isNarrowCol = (c) => !c.printRows && c.key === 'room_no';
  const fixedTotalPx = 32 + cfg.columns.reduce((s, c) => s + (isNarrowCol(c) ? 44 : 0), 0);
  const equalCount = cfg.columns.filter(c => !isNarrowCol(c)).length || 1;
  const equalColWidth = `calc((100% - ${fixedTotalPx}px) / ${equalCount})`;
  const ths = cfg.columns.map(c => `<th style="width:${isNarrowCol(c) ? '44px' : equalColWidth};">${escHtml(c.label)}</th>`).join('');
  const trs = rows.map((r, i) => {
    const tds = cfg.columns.map((c, idx) => renderPrintCellHtml(c, r, tabKey, idx)).join('');
    return `<tr><td style="text-align:center;">${toBn(i + 1)}</td>${tds}</tr>`;
  }).join('');
  const sums = hideSummary ? '' : `<div class="kpi-row">${cfg.summarize(rows).map(s => `<div class="kpi-box"><b>${escHtml(s.value)}</b><small>${escHtml(s.label)}</small></div>`).join('')}</div>`;
  const roomyClass = (!hideSummary && tabKey !== 'buildings')
    ? (rows.length === 1 ? ' kv-report-roomy' : (rows.length === 2 ? ' kv-report-roomy-sm' : ''))
    : '';
  return `
    ${sums}
    <table class="kv-report-table${roomyClass}">
      <thead><tr><th style="width:32px;text-align:center;">ক্রম</th>${ths}</tr></thead>
      <tbody>${trs || `<tr><td colspan="${cfg.columns.length + 1}" style="text-align:center;color:#64748b;">কোনো তথ্য যুক্ত করা হয়নি</td></tr>`}</tbody>
    </table>
  `;
}

function escapeRegExpStr(s) {
  return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function doesRoomBelongToBuilding(room, b) {
  if (!room || !b) return false;
  const roomBld = String(room.building_name || '').replace(/\s+/g, ' ').trim();
  if (!roomBld) return false;
  const code = String(b.code || '').replace(/\s+/g, ' ').trim();
  const name = String(b.name || '').replace(/\s+/g, ' ').trim();
  const combined = code && name && code !== name ? `${code} — ${name}` : (name || code);
  if (combined && roomBld === combined) return true;
  if (name && (roomBld === name || roomBld.includes(name))) return true;
  if (code) {
    if (roomBld === code) return true;
    const re = new RegExp(`(?:^|[^0-9০-৯])${escapeRegExpStr(code)}(?:$|[^0-9০-৯])`);
    if (re.test(roomBld)) return true;
  }
  return false;
}

function buildSingleBuildingReportHtml(b, bld) {
  const roomTabs = BUILDING_TABS.slice(1);
  const matchedGroups = roomTabs.map(t => {
    const cfg = BUILDING_TAB_CONFIGS[t.key];
    const allList = Array.isArray(bld?.[cfg.listKey]) ? bld[cfg.listKey] : [];
    const matched = allList.filter(r => doesRoomBelongToBuilding(r, b));
    return { tab: t, cfg, matched };
  });
  const totalMatchedRooms = matchedGroups.reduce((s, g) => s + g.matched.length, 0);
  const byKey = (k) => matchedGroups.find(g => g.tab.key === k)?.matched.length || 0;
  const crCount = byKey('classrooms') + byKey('multimedia_classrooms');
  const labCount = byKey('science_labs') + byKey('computer_labs') + byKey('language_clubs');
  const otherRoomCount = matchedGroups.filter(g => !['classrooms', 'multimedia_classrooms', 'science_labs', 'computer_labs', 'language_clubs'].includes(g.tab.key)).reduce((s, g) => s + g.matched.length, 0);
  const fcs = Array.isArray(b.floor_constructions) ? b.floor_constructions : [];

  const summaryHtml = `
    <div class="kpi-row">
      <div class="kpi-box"><b>${escHtml(b.type || '—')}</b><small>ভবনের ধরন ও অবস্থা (${escHtml(b.condition || '—')})</small></div>
      <div class="kpi-box"><b>${toBn(b.current_floors ?? 0)} তলা • ${toBn(b.area_sqft ?? 0)} ব.ফু.</b><small>ফাউন্ডেশন: ${toBn(b.foundation_floors ?? 0)} তলা</small></div>
      <div class="kpi-box"><b>${toBn(totalMatchedRooms)} টি এন্ট্রিকৃত কক্ষ</b><small>ভবনের মোট ঘোষিত কক্ষ: ${toBn(b.total_rooms ?? 0)} টি</small></div>
      <div class="kpi-box"><b>শ্রেণি ${toBn(crCount)} • ল্যাব ${toBn(labCount)} • অন্যান্য ${toBn(otherRoomCount)}</b><small>কক্ষসমূহের শ্রেণিবিভাগ</small></div>
    </div>
    <table>
      <tbody>
        <tr>
          <th>ভবন নম্বর ও নাম</th><td><b>${escHtml(b.code || '—')} — ${escHtml(b.name || '—')}</b></td>
          <th>মালিকানা</th><td>${escHtml(b.ownership || '—')}</td>
          <th>নির্মাণ বছর</th><td>${escHtml(toBn(b.built_year || '—'))}</td>
        </tr>
        <tr>
          <th>অর্থায়নের উৎস</th><td>${escHtml(b.agency || '—')}</td>
          <th>ভালভাবে রক্ষণাবেক্ষণ ও RAMP</th><td>রক্ষ: ${escHtml(b.well_maintained || '—')} • RAMP: ${escHtml(b.ramp_access || '—')}</td>
          <th>মন্তব্য / ব্যবহার</th><td>${escHtml(b.remarks || '—')}</td>
        </tr>
        ${Array.isArray(b.extra_features) && b.extra_features.length ? `<tr><th>অতিরিক্ত ফিচার / সুবিধা</th><td colspan="5">${b.extra_features.map(ef => `<b>${escHtml(ef.label || 'ফিচার')}:</b> ${escHtml(ef.value || 'হ্যাঁ')}`).join(' • ')}</td></tr>` : ''}
      </tbody>
    </table>
    ${fcs.length ? `
      <div class="sec-title">তলা নির্মাণের তথ্য (${toBn(fcs.length)} টি ধাপ)</div>
      <table>
        <thead><tr><th>ক্রম</th><th>তলার নং</th><th>নির্মাণ বছর</th><th>নির্মাণ ব্যয় (টাকায়)</th><th>অর্থায়নের উৎস</th><th>ধরন</th></tr></thead>
        <tbody>${fcs.map((fc, i) => `<tr><td>${toBn(i + 1)}</td><td>${escHtml(fc.floor_range || '—')}</td><td>${escHtml(toBn(fc.year || '—'))}</td><td>${toBn(fc.cost || 0)}/-</td><td>${escHtml(fc.funding_source || '—')}</td><td>${escHtml(fc.construction_type || '—')}</td></tr>`).join('')}</tbody>
      </table>
    ` : ''}
  `;

  const nonEmptyRoomsHtml = matchedGroups
    .filter(g => g.matched.length > 0)
    .map(g => `<div class="sec-title">${escHtml(g.tab.icon)} ${escHtml(g.tab.label)} (${toBn(g.matched.length)} টি)</div>${renderTablePrintHtml(g.cfg, g.matched, g.tab.key, true)}`)
    .join('');

  const emptyNote = nonEmptyRoomsHtml
    ? nonEmptyRoomsHtml
    : `<div style="border:1px solid #cbd5e1;border-radius:6px;padding:10px;text-align:center;color:#64748b;margin-top:6px;">এই ভবনের অধীনে এখন পর্যন্ত কোনো শ্রেণিকক্ষ বা অন্যান্য কক্ষ যুক্ত করা হয়নি।</div>`;

  return summaryHtml + emptyNote;
}

function printBuildingWiseReport(bld, selectedKey, landscape = true) {
  const list = Array.isArray(bld?.buildings) ? bld.buildings : [];
  if (!list.length) {
    alert('প্রিন্ট করার জন্য কোনো ভবনের তথ্য পাওয়া যায়নি।');
    return;
  }
  if (selectedKey === '__ALL__') {
    const html = list.map((b, idx) => `
      <div class="${idx > 0 ? 'page-break-block' : ''}">
        <div style="background:#065f46;color:#fff;padding:5px 12px;border-radius:6px;font-weight:800;font-size:13px;margin-bottom:6px;-webkit-print-color-adjust:exact;print-color-adjust:exact;">
          🏢 ভবন ${toBn(idx + 1)}: ${escHtml(b.code || '—')} — ${escHtml(b.name || '—')}
        </div>
        ${buildSingleBuildingReportHtml(b, bld)}
      </div>
    `).join('');
    printEmisPadReport('সকল ভবনের পৃথক ভবনভিত্তিক পূর্ণাঙ্গ প্রতিবেদন', `মোট ভবন: ${toBn(list.length)} টি`, html, landscape);
    return;
  }
  const target = list.find(b => (b.id || b.code) === selectedKey) || list[0];
  const titleLabel = target.code && target.name ? `${target.code} — ${target.name}` : (target.name || target.code || '');
  printEmisPadReport(`ভবনভিত্তিক বিস্তারিত প্রতিবেদন — ${titleLabel}`, `ভবনের নিজস্ব তথ্য ও সংশ্লিষ্ট সকল কক্ষের বিবরণ`, buildSingleBuildingReportHtml(target, bld), landscape);
}

export function PrintOrientationToggle({ value, onChange }) {
  return (
    <div
      role="group"
      aria-label="প্রিন্ট পেজ ওরিয়েন্টেশন"
      style={{ display: 'inline-flex', alignItems: 'center', gap: '2px', background: '#f1f5f9', border: '1px solid #cbd5e1', borderRadius: '6px', padding: '2px' }}
    >
      {[
        { key: 'portrait', label: '▯ A4 Portrait' },
        { key: 'landscape', label: '▭ A4 Landscape' }
      ].map(opt => {
        const active = value === opt.key;
        return (
          <button
            key={opt.key}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(opt.key)}
            style={{
              background: active ? '#047857' : 'transparent',
              color: active ? '#ffffff' : '#334155',
              border: 'none',
              borderRadius: '4px',
              padding: '4px 8px',
              fontSize: '11.5px',
              fontWeight: active ? 800 : 700,
              cursor: 'pointer',
              whiteSpace: 'nowrap'
            }}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

function BuildingWisePrintBar({ bld, selectedId, onChangeId, landscape = true }) {
  const list = Array.isArray(bld?.buildings) ? bld.buildings : [];
  const activeId = (selectedId === '__ALL__' || list.some(b => (b.id || b.code) === selectedId))
    ? selectedId
    : ((list[0]?.id || list[0]?.code) || '');
  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', background: '#f5f3ff', border: '1px solid #c4b5fd', borderRadius: '6px', padding: '2px 4px' }}>
      <select
        aria-label="ভবনভিত্তিক প্রিন্ট নির্বাচন"
        value={activeId}
        onChange={e => onChangeId(e.target.value)}
        style={{ padding: '4px 6px', borderRadius: '4px', border: '1px solid #cbd5e1', fontSize: '11.5px', fontWeight: 700, color: '#1e293b', background: '#ffffff', maxWidth: '215px' }}
      >
        {list.map((b, i) => {
          const val = b.id || b.code || `b-${i}`;
          const lbl = b.code && b.name ? `${b.code} — ${b.name}` : (b.name || b.code || `ভবন ${toBn(i + 1)}`);
          return <option key={val} value={val}>🏢 {lbl}</option>;
        })}
        {list.length > 1 && <option value="__ALL__">📚 সকল ভবন (আলাদা পাতায়)</option>}
        {!list.length && <option value="">-- কোনো ভবন নেই --</option>}
      </select>
      <button
        type="button"
        className="btn mini"
        onClick={() => printBuildingWiseReport(bld, activeId, landscape)}
        style={{ background: '#7c3aed', color: '#ffffff', fontWeight: 700, whiteSpace: 'nowrap' }}
        title="নির্বাচিত ভবনের নিজস্ব তথ্য ও সংশ্লিষ্ট সব কক্ষ একত্রে প্রিন্ট করুন"
      >
        🖨️ ভবনভিত্তিক প্রিন্ট
      </button>
    </div>
  );
}

function buildInfrastructurePrintHtml(infra) {
  const land = infra.land || {};
  const landT = computeLandTotals(land);
  const san = infra.sanitation || {};
  const sanRows = getSanitationRows(san);
  const sanT = computeSanitationTotals(san);
  const dw = resolveDrinkingWater(infra);
  const wb = infra.wash_block || {};
  const blocks = Array.isArray(wb.blocks) ? wb.blocks : [];
  const oth = infra.others || {};
  const deeds = Array.isArray(land.deeds) ? land.deeds : [];
  const facList = Array.isArray(oth.facilities_list) ? oth.facilities_list : [];

  return `
    <div class="kpi-row">
      <div class="kpi-box"><b>${toBnDecimal(landT.ownershipTotal)} শতাংশ</b><small>শিক্ষাপ্রতিষ্ঠানের মোট ভূমি</small></div>
      <div class="kpi-box"><b>${toBn(sanT.totalToilets)} টি (সচল ${toBn(sanT.totalUsable)})</b><small>মোট শৌচাগার</small></div>
      <div class="kpi-box"><b>গভীর ${toBn(dw.deep_tubewell)} • অগভীর ${toBn(dw.shallow_tubewell)} • ট্যাপ ${toBn(dw.active_taps)}</b><small>নিরাপদ পানীয় জল</small></div>
      <div class="kpi-box"><b>${toBn(blocks.length)} টি</b><small>ওয়াশ ব্লক সংখ্যা</small></div>
    </div>

    <div class="sec-title">প্রতিষ্ঠানটির জমির ধরন, পরিমাণ ও মালিকানা (শতাংশ)</div>
    <table>
      <tbody>
        <tr><th>ক্রয়সূত্রে</th><td>${toBnDecimal(landT.purchased)} শতাংশ</td><th>সরকার থেকে প্রাপ্ত</th><td>${toBnDecimal(landT.govt)} শতাংশ</td><th>ওয়াকফ ও দানসূত্রে</th><td>${toBnDecimal(landT.waqf)} শতাংশ</td></tr>
        <tr><th>অন্যান্য</th><td>${toBnDecimal(landT.otherOwn)} শতাংশ</td><th>শিক্ষাপ্রতিষ্ঠানের মোট ভূমি</th><td colspan="3"><b>${toBnDecimal(landT.ownershipTotal)} শতাংশ</b></td></tr>
      </tbody>
    </table>

    <div class="sec-title">প্রতিষ্ঠানের জমির পরিমাণ (শতাংশ)</div>
    <table>
      <tbody>
        <tr><th>মূল ভবন সংলগ্ন (অখন্ড)</th><td>${toBnDecimal(landT.akhanda)} শতাংশ</td><th>মোট দখল</th><td><b>${toBnDecimal(landT.occupied)} শতাংশ</b></td><th>মোট বেদখল</th><td>${toBnDecimal(landT.dispossessed)} শতাংশ</td></tr>
      </tbody>
    </table>

    <div class="sec-title">জমির ব্যবহার ও পরিমাণ (শতাংশ)</div>
    <table>
      <tbody>
        <tr><th>শিক্ষাপ্রতিষ্ঠানের ভবনসমূহ</th><td>${toBnDecimal(landT.bld)}</td><th>শিক্ষক আবাসিক ভবন</th><td>${toBnDecimal(landT.teacherRes)}</td><th>ছাত্রাবাস</th><td>${toBnDecimal(landT.hostel)}</td></tr>
        <tr><th>খেলার মাঠ</th><td>${toBnDecimal(landT.play)}</td><th>আবাদযোগ্য জমি</th><td>${toBnDecimal(landT.arable)}</td><th>বাগান</th><td>${toBnDecimal(landT.garden)}</td></tr>
        <tr><th>পুকুর</th><td>${toBnDecimal(landT.pond)}</td><th>অব্যবহৃত</th><td>${toBnDecimal(landT.unused)}</td><th>অন্যান্য</th><td>${toBnDecimal(landT.fallow)}</td></tr>
        <tr><th>মোট (সর্বমোট)</th><td colspan="5"><b>${toBnDecimal(landT.usageTotal)} শতাংশ</b></td></tr>
      </tbody>
    </table>

    <div class="sec-title">মৌজা, খতিয়ান ও দলিলের তথ্য</div>
    <table>
      <tbody>
        <tr><th>মৌজার নাম ও জে.এল. নং</th><td>${escHtml(land.mouza_name || '—')} (${escHtml(land.jl_no || '—')})</td><th>নামজারি ও খাজনা</th><td>${escHtml(land.mutation_status || '—')} • ${escHtml(land.khajna_year || '—')}</td></tr>
        <tr><th>খতিয়ান নম্বর</th><td>${escHtml(land.khatian_no || '—')}</td><th>দাগ নম্বর</th><td>${escHtml(land.dag_no || '—')}</td></tr>
      </tbody>
    </table>
    ${deeds.length ? `
    <table>
      <thead><tr><th>ক্রম</th><th>খতিয়ান নং</th><th>দাগ নং</th><th>দলিল নং ও তারিখ</th><th>জমি (শতাংশ)</th><th>ব্যবহার ও দাতা/সূত্র</th></tr></thead>
      <tbody>${deeds.map((d, i) => `<tr><td>${toBn(i + 1)}</td><td>${escHtml(d.khatian_no)}</td><td>${escHtml(d.dag_no)}</td><td>${escHtml(d.deed_no)} (${escHtml(d.deed_date)})</td><td>${toBnDecimal(d.area_decimal)}</td><td>${escHtml(d.usage_type)} — ${escHtml(d.donor_or_source)}</td></tr>`).join('')}</tbody>
    </table>` : ''}

    <div class="sec-title">২. স্যানিটেশন / শৌচাগার (শৌচাগারের শ্রেণিভিত্তিক হিসাব)</div>
    <table>
      <thead>
        <tr>
          <th>ব্যবহারকারীর ধরন</th>
          <th>মোট শৌচাগার</th>
          <th>ব্যবহারযোগ্য (সচল)</th>
          <th>অকেজো / মেরামত প্রয়োজন</th>
          <th>সক্রিয় পানির ট্যাপ আছে কিনা?</th>
          <th>সাবানের ব্যবস্থা আছে কিনা?</th>
          <th>টিস্যু আছে কিনা?</th>
        </tr>
      </thead>
      <tbody>
        ${sanRows.map(r => `<tr>
          <td><b>${escHtml(r.label)}</b></td>
          <td>${toBn(r.total)} টি</td>
          <td>${toBn(r.usable)} টি</td>
          <td>${toBn(r.unusable)} টি</td>
          <td>${escHtml(r.hasTap)}</td>
          <td>${escHtml(r.hasSoap)}</td>
          <td>${escHtml(r.hasTissue)}</td>
        </tr>`).join('')}
      </tbody>
    </table>
    <table>
      <tbody>
        <tr><th>স্যানিটেশনের ধরন</th><td>${escHtml(san.sanitation_type || '—')}</td><th>ছাত্রী হাইজিন/ডিসপোজাল</th><td>${escHtml(san.girls_hygiene_disposal || '—')}</td></tr>
        <tr><th>ড্রেনেজ ও বর্জ্য ব্যবস্থা</th><td>${escHtml(san.drainage_system || '—')}</td><th>মন্তব্য</th><td>${escHtml(san.remarks || '—')}</td></tr>
      </tbody>
    </table>

    <div class="sec-title">৩. পানীয় জল ব্যবস্থা</div>
    <table>
      <tbody>
        <tr><th>গভীর নলকূপ সংখ্যা</th><td>${toBn(dw.deep_tubewell)} টি</td><th>অগভীর নলকূপ সংখ্যা</th><td>${toBn(dw.shallow_tubewell)} টি</td></tr>
        <tr><th>সক্রিয় পানির ট্যাপ সংখ্যা</th><td>${toBn(dw.active_taps)} টি</td><th>ওভারহেড ট্যাংক / রিজার্ভার</th><td>${toBn(dw.overhead_tanks)} টি</td></tr>
        <tr><th>পানীয় জলের উৎস</th><td>${escHtml(dw.water_source || '—')}</td><th>আর্সেনিক পরীক্ষা অবস্থা</th><td>${escHtml(dw.arsenic_status || '—')}</td></tr>
        <tr><th>পানি বিশুদ্ধকরণ ব্যবস্থা</th><td>${escHtml(dw.purification_method || '—')}</td><th>মন্তব্য</th><td>${escHtml(dw.remarks || '—')}</td></tr>
        ${dw.custom_options.map(o => `<tr><th>${escHtml(o.title)}</th><td colspan="3"><b>[${escHtml(o.status || 'সচল')}]</b> ${escHtml(o.value || '')}${o.remarks ? ` — ${escHtml(o.remarks)}` : ''}</td></tr>`).join('')}
      </tbody>
    </table>

    <div class="sec-title">৪. ওয়াশ ব্লক</div>
    <table>
      <thead><tr><th>ক্রম</th><th>ওয়াশ ব্লকের নাম</th><th>ব্যবহারকারী</th><th>সাল ও সংস্থা</th><th>টয়লেট ও ট্যাপ</th><th>প্রতিবন্ধী ও MHM</th><th>অবস্থা</th></tr></thead>
      <tbody>${blocks.map((b, i) => `<tr><td>${toBn(i + 1)}</td><td><b>${escHtml(b.name)}</b></td><td>${escHtml(b.category)}</td><td>${escHtml(b.built_year)} • ${escHtml(b.agency)}</td><td>${toBn(b.toilet_units)}টি • ${toBn(b.basin_taps)}টি</td><td>${escHtml(b.disabled_friendly)} • ${escHtml(b.mhm_facility)}</td><td>${escHtml(b.condition)}</td></tr>`).join('') || '<tr><td colspan="7" style="text-align:center;">কোনো ওয়াশ ব্লক নেই</td></tr>'}</tbody>
    </table>

    <div class="sec-title">৫. অন্যান্য অবকাঠামোগত সুযোগ-সুবিধা</div>
    <table>
      <tbody>
        <tr><th>বিদ্যুৎ সংযোগ</th><td>${escHtml(oth.electricity || '—')}</td><th>ইন্টারনেট সংযোগ</th><td>${escHtml(oth.internet || '—')}</td></tr>
        <tr><th>অগ্নিনির্বাপণ ও ফাস্ট এইড</th><td>অগ্নি-যন্ত্র: ${toBn(oth.fire_extinguisher_count)}টি, ফার্স্ট এইড: ${toBn(oth.first_aid_boxes)}টি</td><th>সিসিটিভি নিরাপত্তা</th><td>${toBn(oth.cctv_cameras)}টি ক্যামেরা</td></tr>
        ${facList.map(f => `<tr><th>${escHtml(f.title)}</th><td colspan="3"><b>[${escHtml(f.status)}]</b> ${escHtml(f.detail)}</td></tr>`).join('')}
      </tbody>
    </table>
  `;
}

// ===========================================================================
// 1A. Public View: বিদ্যালয়ের অবকাঠামোগত সুযোগ-সুবিধা
// ===========================================================================
export function InfrastructurePublicView({ data }) {
  const [tab, setTab] = useState('land');
  const [printOrientation, setPrintOrientation] = useState('portrait');
  const infra = data || {};
  const land = infra.land || {};
  const landT = computeLandTotals(land);
  const san = infra.sanitation || {};
  const sanRows = getSanitationRows(san);
  const sanT = computeSanitationTotals(san);
  const dw = resolveDrinkingWater(infra);
  const wb = infra.wash_block || {};
  const blocks = Array.isArray(wb.blocks) ? wb.blocks : [];
  const oth = infra.others || {};

  return (
    <div className="submenu-content">
      <div className="modal-hero-badge" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
        <span>🏗️ বিদ্যালয়ের অবকাঠামোগত সুযোগ-সুবিধা</span>
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' }}>
          <PrintOrientationToggle value={printOrientation} onChange={setPrintOrientation} />
          <button
            type="button"
            onClick={() => printEmisPadReport('বিদ্যালয়ের অবকাঠামোগত সুযোগ-সুবিধা প্রতিবেদন', 'ভূমি, স্যানিটেশন/শৌচাগার, পানীয় জল, ওয়াশ ব্লক ও অন্যান্য সুযোগ-সুবিধা', buildInfrastructurePrintHtml(infra), printOrientation === 'landscape')}
            style={{ background: '#ffffff', color: '#065f46', border: '1.5px solid #047857', borderRadius: '6px', padding: '5px 12px', fontSize: '12px', fontWeight: 800, cursor: 'pointer' }}
          >
            🖨️ বিদ্যালয়ের প্যাডে প্রিন্ট / PDF
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '10px', marginBottom: '14px' }}>
        <StatCard label="শিক্ষাপ্রতিষ্ঠানের মোট ভূমি" value={`${toBnDecimal(landT.ownershipTotal)} শতাংশ (${toBn((landT.ownershipTotal / 100).toFixed(2))} একর)`} />
        <StatCard label="মোট শৌচাগার" value={`${toBn(sanT.totalToilets)} টি (সচল ${toBn(sanT.totalUsable)} টি)`} accent="#0284c7" bg="#f0f9ff" border="#bae6fd" />
        <StatCard label="পানীয় জল (নলকূপ ও ট্যাপ)" value={`নলকূপ ${toBn(toNum(dw.deep_tubewell) + toNum(dw.shallow_tubewell))}টি • ট্যাপ ${toBn(dw.active_taps)}টি`} accent="#0d9488" bg="#f0fdfa" border="#99f6e4" />
        <StatCard label="ওয়াশ ব্লক" value={`${toBn(blocks.length)} টি`} accent="#7c3aed" bg="#f5f3ff" border="#ddd6fe" />
      </div>

      <SubTabBar tabs={INFRA_TABS} activeKey={tab} onSelect={setTab} />

      {tab === 'land' && (
        <div style={{ display: 'grid', gap: '14px' }}>
          <div style={{ background: '#ffffff', padding: '14px', borderRadius: '10px', border: '1px solid #cbd5e1' }}>
            <h4 style={sectionHeadingStyle}>প্রতিষ্ঠানটির জমির ধরন, পরিমাণ ও মালিকানা (শতাংশ)</h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(165px, 1fr))', gap: '10px' }}>
              <StatCard label="ক্রয়সূত্রে" value={`${toBnDecimal(landT.purchased)} শতাংশ`} />
              <StatCard label="সরকার থেকে প্রাপ্ত" value={`${toBnDecimal(landT.govt)} শতাংশ`} accent="#0284c7" bg="#f0f9ff" border="#bae6fd" />
              <StatCard label="ওয়াকফ ও দানসূত্রে" value={`${toBnDecimal(landT.waqf)} শতাংশ`} accent="#7c3aed" bg="#f5f3ff" border="#ddd6fe" />
              <StatCard label="অন্যান্য" value={`${toBnDecimal(landT.otherOwn)} শতাংশ`} accent="#b45309" bg="#fffbeb" border="#fde68a" />
              <StatCard label="শিক্ষাপ্রতিষ্ঠানের মোট ভূমি" value={`${toBnDecimal(landT.ownershipTotal)} শতাংশ`} accent="#065f46" bg="#dcfce7" border="#86efac" />
            </div>
          </div>

          <div style={{ background: '#ffffff', padding: '14px', borderRadius: '10px', border: '1px solid #cbd5e1' }}>
            <h4 style={sectionHeadingStyle}>প্রতিষ্ঠানের জমির পরিমাণ (শতাংশ)</h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(185px, 1fr))', gap: '10px' }}>
              <StatCard label="মূল ভবন সংলগ্ন (অখন্ড)" value={`${toBnDecimal(landT.akhanda)} শতাংশ`} />
              <StatCard label="মোট দখল" value={`${toBnDecimal(landT.occupied)} শতাংশ`} accent="#0284c7" bg="#f0f9ff" border="#bae6fd" />
              <StatCard label="মোট বেদখল" value={`${toBnDecimal(landT.dispossessed)} শতাংশ`} accent={landT.dispossessed > 0 ? '#dc2626' : '#475569'} bg="#f8fafc" border="#cbd5e1" />
            </div>
          </div>

          <div style={{ background: '#ffffff', padding: '14px', borderRadius: '10px', border: '1px solid #cbd5e1' }}>
            <h4 style={sectionHeadingStyle}>জমির ব্যবহার ও পরিমাণ (শতাংশ)</h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '10px' }}>
              <StatCard label="শিক্ষাপ্রতিষ্ঠানের ভবনসমূহ" value={`${toBnDecimal(landT.bld)}`} />
              <StatCard label="শিক্ষক আবাসিক ভবন" value={`${toBnDecimal(landT.teacherRes)}`} accent="#475569" bg="#f8fafc" border="#cbd5e1" />
              <StatCard label="ছাত্রাবাস" value={`${toBnDecimal(landT.hostel)}`} accent="#7c3aed" bg="#f5f3ff" border="#ddd6fe" />
              <StatCard label="খেলার মাঠ" value={`${toBnDecimal(landT.play)}`} accent="#0284c7" bg="#f0f9ff" border="#bae6fd" />
              <StatCard label="আবাদযোগ্য জমি" value={`${toBnDecimal(landT.arable)}`} accent="#15803d" bg="#f0fdf4" border="#bbf7d0" />
              <StatCard label="বাগান" value={`${toBnDecimal(landT.garden)}`} accent="#16a34a" bg="#f0fdf4" border="#bbf7d0" />
              <StatCard label="পুকুর" value={`${toBnDecimal(landT.pond)}`} accent="#0d9488" bg="#f0fdfa" border="#99f6e4" />
              <StatCard label="অব্যবহৃত" value={`${toBnDecimal(landT.unused)}`} accent="#b45309" bg="#fffbeb" border="#fde68a" />
              <StatCard label="অন্যান্য" value={`${toBnDecimal(landT.fallow)}`} accent="#475569" bg="#f8fafc" border="#cbd5e1" />
              <StatCard label="মোট" value={`${toBnDecimal(landT.usageTotal)} শতাংশ`} accent="#065f46" bg="#dcfce7" border="#86efac" />
            </div>
          </div>

          <div style={{ background: '#f8fafc', padding: '14px', borderRadius: '10px', border: '1px solid #cbd5e1', overflowX: 'auto' }}>
            <h4 style={{ margin: '0 0 10px', color: '#065f46', fontSize: '14px' }}>🗺️ জমির মৌজা, খতিয়ান ও দলিলের তথ্য ({toBn((land.deeds || []).length)} টি)</h4>
            <table style={{ ...tableStyle, marginBottom: '10px' }}>
              <tbody>
                <tr><th style={thStyle}>মৌজা ও জে.এল. নং</th><td style={tdStyle}>{land.mouza_name || '—'} (জে.এল: {land.jl_no || '—'})</td><th style={thStyle}>নামজারি ও খাজনা</th><td style={tdStyle}>{land.mutation_status || '—'} • {land.khajna_year || '—'}</td></tr>
                <tr><th style={thStyle}>খতিয়ান নম্বর</th><td style={tdStyle}>{land.khatian_no || '—'}</td><th style={thStyle}>দাগ নম্বর</th><td style={tdStyle}>{land.dag_no || '—'}</td></tr>
                <tr><th style={thStyle}>মালিকানা ও সীমানা প্রাচীর</th><td style={tdStyle} colSpan={3}>{land.ownership_type || '—'} • {land.boundary_wall || '—'}</td></tr>
              </tbody>
            </table>
            <table style={tableStyle}>
              <thead><tr><th style={thStyle}>ক্রম</th><th style={thStyle}>খতিয়ান নং</th><th style={thStyle}>দাগ নং</th><th style={thStyle}>দলিল নং ও তারিখ</th><th style={thStyle}>পরিমাণ (শতাংশ)</th><th style={thStyle}>ব্যবহারের ধরন</th><th style={thStyle}>দাতা / উৎস</th></tr></thead>
              <tbody>
                {(land.deeds || []).map((d, i) => (
                  <tr key={d.id || i}>
                    <td style={tdStyle}>{toBn(i + 1)}</td><td style={tdStyle}>{d.khatian_no}</td><td style={tdStyle}>{d.dag_no}</td>
                    <td style={tdStyle}>{d.deed_no} ({d.deed_date})</td><td style={tdStyle}><b>{toBnDecimal(d.area_decimal)}</b></td>
                    <td style={tdStyle}>{d.usage_type}</td><td style={tdStyle}>{d.donor_or_source}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'sanitation' && (
        <div style={{ display: 'grid', gap: '14px' }}>
          <div style={{ overflowX: 'auto', background: '#ffffff', padding: '14px', borderRadius: '10px', border: '1px solid #cbd5e1' }}>
            <h4 style={{ margin: '0 0 10px', color: '#065f46', fontSize: '14px' }}>🚿 শৌচাগারের শ্রেণিভিত্তিক হিসাব</h4>
            <table style={tableStyle}>
              <thead>
                <tr>
                  <th style={thStyle}>ব্যবহারকারীর ধরন</th>
                  <th style={thStyle}>মোট শৌচাগার</th>
                  <th style={thStyle}>ব্যবহারযোগ্য (সচল)</th>
                  <th style={thStyle}>অকেজো / মেরামত প্রয়োজন</th>
                  <th style={thStyle}>সক্রিয় পানির ট্যাপ আছে কিনা?</th>
                  <th style={thStyle}>সাবানের ব্যবস্থা আছে কিনা?</th>
                  <th style={thStyle}>টিস্যু আছে কিনা?</th>
                </tr>
              </thead>
              <tbody>
                {sanRows.map(r => (
                  <tr key={r.key}>
                    <td style={tdStyle}><b>{r.label}</b></td>
                    <td style={tdStyle}>{toBn(r.total)} টি</td>
                    <td style={tdStyle}>{toBn(r.usable)} টি</td>
                    <td style={tdStyle}>{toBn(r.unusable)} টি</td>
                    <td style={tdStyle}>{r.hasTap}</td>
                    <td style={tdStyle}>{r.hasSoap}</td>
                    <td style={tdStyle}>{r.hasTissue}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div style={{ background: '#f8fafc', padding: '14px', borderRadius: '10px', border: '1px solid #cbd5e1', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '10px', fontSize: '13px' }}>
            <div><b>স্যানিটেশনের ধরন:</b> {san.sanitation_type || '—'}</div>
            <div><b>ছাত্রী হাইজিন/ডিসপোজাল:</b> {san.girls_hygiene_disposal || '—'}</div>
            <div><b>ড্রেনেজ ও বর্জ্য ব্যবস্থা:</b> {san.drainage_system || '—'}</div>
            <div><b>মন্তব্য:</b> {san.remarks || '—'}</div>
          </div>
        </div>
      )}

      {tab === 'drinking_water' && (
        <div style={{ display: 'grid', gap: '14px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))', gap: '10px' }}>
            <StatCard label="গভীর নলকূপ সংখ্যা" value={`${toBn(dw.deep_tubewell)} টি`} />
            <StatCard label="অগভীর নলকূপ সংখ্যা" value={`${toBn(dw.shallow_tubewell)} টি`} accent="#0284c7" bg="#f0f9ff" border="#bae6fd" />
            <StatCard label="সক্রিয় পানির ট্যাপ সংখ্যা" value={`${toBn(dw.active_taps)} টি`} accent="#0d9488" bg="#f0fdfa" border="#99f6e4" />
            <StatCard label="ওভারহেড ট্যাংক" value={`${toBn(dw.overhead_tanks)} টি`} accent="#7c3aed" bg="#f5f3ff" border="#ddd6fe" />
          </div>
          <div style={{ background: '#ffffff', padding: '14px', borderRadius: '10px', border: '1px solid #cbd5e1' }}>
            <h4 style={sectionHeadingStyle}>🚰 পানীয় জলের বিস্তারিত বিবরণ</h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '10px', fontSize: '13px' }}>
              <div style={{ background: '#f8fafc', padding: '8px 12px', borderRadius: '6px', border: '1px solid #e2e8f0' }}><b>পানীয় জলের উৎস:</b> {dw.water_source || '—'}</div>
              <div style={{ background: '#f8fafc', padding: '8px 12px', borderRadius: '6px', border: '1px solid #e2e8f0' }}><b>আর্সেনিক পরীক্ষা অবস্থা:</b> {dw.arsenic_status || '—'}</div>
              <div style={{ background: '#f8fafc', padding: '8px 12px', borderRadius: '6px', border: '1px solid #e2e8f0' }}><b>পানি বিশুদ্ধকরণ ব্যবস্থা:</b> {dw.purification_method || '—'}</div>
              <div style={{ background: '#f8fafc', padding: '8px 12px', borderRadius: '6px', border: '1px solid #e2e8f0' }}><b>মন্তব্য:</b> {dw.remarks || '—'}</div>
            </div>
          </div>
          {dw.custom_options.length > 0 && (
            <div style={{ background: '#ffffff', padding: '14px', borderRadius: '10px', border: '1px solid #cbd5e1', overflowX: 'auto' }}>
              <h4 style={{ margin: '0 0 10px', color: '#065f46', fontSize: '14px' }}>📋 পানীয় জলের অতিরিক্ত তথ্য ও সুবিধাসমূহ</h4>
              <table style={tableStyle}>
                <thead><tr><th style={thStyle}>ক্রম</th><th style={thStyle}>অপশন / তথ্যের নাম</th><th style={thStyle}>বিবরণ / পরিমাণ</th><th style={thStyle}>অবস্থা</th><th style={thStyle}>মন্তব্য</th></tr></thead>
                <tbody>
                  {dw.custom_options.map((opt, idx) => (
                    <tr key={opt.id || idx}>
                      <td style={tdStyle}>{toBn(idx + 1)}</td>
                      <td style={tdStyle}><b>{opt.title}</b></td>
                      <td style={tdStyle}>{opt.value || '—'}</td>
                      <td style={tdStyle}><span style={{ background: '#dcfce7', color: '#166534', padding: '2px 8px', borderRadius: '99px', fontSize: '11.5px', fontWeight: 700 }}>{opt.status || 'সচল'}</span></td>
                      <td style={tdStyle}>{opt.remarks || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {tab === 'wash_block' && (
        <div style={{ display: 'grid', gap: '12px' }}>
          <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', padding: '10px 14px', borderRadius: '8px', fontSize: '13px', color: '#1e3a8a', fontWeight: 700 }}>
            🧼 ওয়াশ ব্লক স্থিতি: {wb.has_wash_block || 'হ্যাঁ'} • রিজার্ভ ট্যাংক ও পানি: {wb.running_water_tank || '—'}
          </div>
          <div style={{ overflowX: 'auto', background: '#ffffff', borderRadius: '10px', border: '1px solid #cbd5e1', padding: '12px' }}>
            <table style={tableStyle}>
              <thead><tr><th style={thStyle}>ক্রম</th><th style={thStyle}>ওয়াশ ব্লকের নাম</th><th style={thStyle}>ক্যাটাগরি</th><th style={thStyle}>নির্মাণ সন ও সংস্থা</th><th style={thStyle}>তলা / টয়লেট / বেসিন-ট্যাপ</th><th style={thStyle}>প্রতিবন্ধী / MHM</th><th style={thStyle}>অবস্থা</th></tr></thead>
              <tbody>
                {blocks.map((b, i) => (
                  <tr key={b.id || i}>
                    <td style={tdStyle}>{toBn(i + 1)}</td>
                    <td style={tdStyle}><b>{b.name}</b>{b.remarks && <div style={{ fontSize: '11.5px', color: '#64748b' }}>{b.remarks}</div>}</td>
                    <td style={tdStyle}>{b.category}</td><td style={tdStyle}>{b.built_year} • {b.agency}</td>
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
// Expanded Row Detail Panel (Shows ALL EMIS fields, Subtables & Photos)
// ===========================================================================
function RoomExpandedDetail({ tabKey, row }) {
  const cfg = BUILDING_TAB_CONFIGS[tabKey];
  if (!cfg || !row) return null;
  const hiddenSet = new Set(Array.isArray(row.hidden_fields) ? row.hidden_fields : []);
  const extraFeatures = Array.isArray(row.extra_features) ? row.extra_features : [];
  return (
    <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', display: 'grid', gap: '10px' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '8px', fontSize: '12px' }}>
        {cfg.fields.filter(f => !['subtable', 'images'].includes(f.type) && !hiddenSet.has(f.key)).map(f => {
          const val = row[f.key];
          const disp = f.type === 'multicheck'
            ? (Array.isArray(val) && val.length ? val.join(', ') : '—')
            : (f.type === 'number' ? toBn(val ?? 0) : (val || '—'));
          return (
            <div key={f.key} style={{ background: '#fff', padding: '6px 9px', borderRadius: '6px', border: '1px solid #e2e8f0' }}>
              <span style={{ color: '#64748b', fontWeight: 700, display: 'block', fontSize: '11px' }}>{f.label}</span>
              <b style={{ color: '#0f172a' }}>{disp}</b>
            </div>
          );
        })}
        {extraFeatures.map((ef, idx) => (
          <div key={ef.id || idx} style={{ background: '#ecfdf5', padding: '6px 9px', borderRadius: '6px', border: '1px solid #a7f3d0' }}>
            <span style={{ color: '#047857', fontWeight: 700, display: 'block', fontSize: '11px' }}>{ef.label}</span>
            <b style={{ color: '#065f46' }}>{ef.value || 'হ্যাঁ'}</b>
          </div>
        ))}
      </div>
      {cfg.fields.filter(f => f.type === 'subtable').map(f => {
        const subRows = Array.isArray(row[f.key]) ? row[f.key] : [];
        return (
          <div key={f.key} style={{ background: '#fff', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}>
            <div style={{ fontWeight: 800, fontSize: '12px', color: '#065f46', marginBottom: '6px' }}>{f.label} ({toBn(subRows.length)} টি)</div>
            <table style={tableStyle}>
              <thead>
                <tr>
                  <th style={{ ...thStyle, width: '36px' }}>#</th>
                  {f.subColumns.map(sc => <th key={sc.key} style={thStyle}>{sc.label}</th>)}
                </tr>
              </thead>
              <tbody>
                {subRows.map((sr, i) => (
                  <tr key={sr.id || i}>
                    <td style={tdStyle}>{toBn(i + 1)}</td>
                    {f.subColumns.map(sc => <td key={sc.key} style={tdStyle}>{sc.type === 'number' ? toBn(sr[sc.key] ?? 0) : (sr[sc.key] || '—')}</td>)}
                  </tr>
                ))}
                {!subRows.length && <tr><td colSpan={f.subColumns.length + 1} style={{ ...tdStyle, textAlign: 'center', color: '#64748b' }}>কোনো সারি যুক্ত নেই</td></tr>}
              </tbody>
            </table>
          </div>
        );
      })}
      {Array.isArray(row.images) && row.images.length > 0 && (
        <div>
          <div style={{ fontWeight: 800, fontSize: '12px', color: '#065f46', marginBottom: '6px' }}>📷 বিল্ডিং ছবি ({toBn(row.images.length)} টি):</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {row.images.map((img, i) => (
              <img key={i} src={img.dataUrl || img} alt={img.name || `Building ${i + 1}`} style={{ width: '110px', height: '80px', objectFit: 'cover', borderRadius: '6px', border: '1px solid #cbd5e1' }} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ===========================================================================
// 1B. Public View: ভবনের বিস্তারিত তথ্য (7 Tabs + Full Detail Expand)
// ===========================================================================
export function BuildingDetailsPublicView({ data, lockedTab = null }) {
  const [tabState, setTab] = useState(lockedTab || 'buildings');
  const tab = lockedTab || tabState;
  const [expandedId, setExpandedId] = useState(null);
  const [printBldId, setPrintBldId] = useState('');
  const [printOrientation, setPrintOrientation] = useState('landscape');
  const isLandscape = printOrientation === 'landscape';
  const bld = data || {};
  const cfg = BUILDING_TAB_CONFIGS[tab] || BUILDING_TAB_CONFIGS.buildings;
  const rows = Array.isArray(bld[cfg.listKey]) ? bld[cfg.listKey] : [];
  const sums = cfg.summarize(rows);

  const printAllTabsHtml = () => {
    const html = BUILDING_TABS.map((t, idx) => {
      const c = BUILDING_TAB_CONFIGS[t.key];
      const list = Array.isArray(bld[c.listKey]) ? bld[c.listKey] : [];
      return `<div class="sec-title">${toBn(idx + 1)}. ${escHtml(t.label)} (${toBn(list.length)} টি)</div>${renderTablePrintHtml(c, list, t.key)}`;
    }).join('');
    printEmisPadReport('বিদ্যালয়ের ভবন ও কক্ষসমূহের পূর্ণাঙ্গ প্রতিবেদন', 'ভবন, প্রধান শিক্ষকের অফিসরুম, শিক্ষক মিলনায়তন, ছাত্রী কমনরুম, শ্রেণিকক্ষ, বিজ্ঞানাগার, গ্রন্থাগার, কম্পিউটার ল্যাব, মাল্টিমিডিয়া ক্লাসরুম, অডিটোরিয়াম, ল্যাংগুয়েজ ক্লাব, স্টোররুম ও অন্যান্য রুম', html, isLandscape);
  };

  return (
    <div className="submenu-content">
      <div className="modal-hero-badge" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
        <span>
          {lockedTab === 'multimedia_classrooms'
            ? `📽️ ${cfg.title}`
            : lockedTab
              ? `💻 ${cfg.title}`
              : '🏢 ভবনের বিস্তারিত তথ্য'}
        </span>
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' }}>
          <PrintOrientationToggle value={printOrientation} onChange={setPrintOrientation} />
          <button
            type="button"
            onClick={() => printEmisPadReport(cfg.title, `মোট এন্ট্রি: ${toBn(rows.length)} টি`, renderTablePrintHtml(cfg, rows, tab), isLandscape, ['computer_labs', 'multimedia_classrooms'].includes(tab) ? { interactiveResize: true, layoutKey: `${tab}_room` } : undefined)}
            style={{ background: '#ffffff', color: '#065f46', border: '1.5px solid #047857', borderRadius: '6px', padding: '5px 11px', fontSize: '12px', fontWeight: 800, cursor: 'pointer' }}
          >
            {lockedTab ? '🖨️ বিদ্যালয়ের প্যাডে প্রিন্ট / PDF' : '🖨️ বর্তমান ট্যাব প্রিন্ট'}
          </button>
          {!lockedTab && (
            <>
              <button
                type="button"
                onClick={printAllTabsHtml}
                style={{ background: '#0f172a', color: '#ffffff', border: 'none', borderRadius: '6px', padding: '5px 11px', fontSize: '12px', fontWeight: 800, cursor: 'pointer' }}
              >
                📥 পূর্ণাঙ্গ ১৩-ট্যাব প্রিন্ট / PDF
              </button>
              <BuildingWisePrintBar bld={bld} selectedId={printBldId} onChangeId={setPrintBldId} landscape={isLandscape} />
            </>
          )}
        </div>
      </div>

      {!lockedTab && <SubTabBar tabs={BUILDING_TABS} activeKey={tab} onSelect={(k) => { setTab(k); setExpandedId(null); }} />}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '10px', marginBottom: '14px' }}>
        {sums.map((s, idx) => <StatCard key={idx} {...s} />)}
      </div>

      <div style={{ overflowX: 'auto', background: '#ffffff', borderRadius: '10px', border: '1px solid #cbd5e1', padding: '12px' }}>
        <table style={tableStyle}>
          <thead>
            <tr>
              <th style={{ ...thStyle, width: '38px', textAlign: 'center' }}>ক্রম</th>
              {cfg.columns.map(c => <th key={c.key} style={thStyle}>{c.label}</th>)}
              <th style={{ ...thStyle, width: '82px', textAlign: 'center' }}>বিস্তারিত</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => {
              const rowKey = r.id || `${tab}-${i}`;
              const isExp = expandedId === rowKey;
              return (
                <React.Fragment key={rowKey}>
                  <tr>
                    <td style={{ ...tdStyle, textAlign: 'center', fontWeight: 700 }}>{toBn(i + 1)}</td>
                    {cfg.columns.map(c => {
                      const baseVal = c.render ? c.render(r) : (r[c.key] || '—');
                      const extraBadge = (!cfg.hasInlineExtraColumn && tab !== 'computer_labs' && c.key === cfg.columns[cfg.columns.length - 1]?.key && Array.isArray(r.extra_features) && r.extra_features.length > 0)
                        ? ` • [অতিরিক্ত: ${r.extra_features.map(ef => `${ef.label}: ${ef.value}`).join(', ')}]`
                        : '';
                      return <td key={c.key} style={tdStyle}>{baseVal}{extraBadge}</td>;
                    })}
                    <td style={{ ...tdStyle, textAlign: 'center' }}>
                      <button
                        type="button"
                        onClick={() => setExpandedId(isExp ? null : rowKey)}
                        style={{ background: isExp ? '#047857' : '#ecfdf5', color: isExp ? '#fff' : '#065f46', border: '1px solid #86efac', borderRadius: '5px', padding: '3px 8px', fontSize: '11px', fontWeight: 700, cursor: 'pointer' }}
                      >
                        {isExp ? '▲ বন্ধ' : '▼ দেখুন'}
                      </button>
                    </td>
                  </tr>
                  {isExp && (
                    <tr>
                      <td colSpan={cfg.columns.length + 2} style={{ ...tdStyle, background: '#f1f5f9', padding: '10px' }}>
                        <RoomExpandedDetail tabKey={tab} row={r} />
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              );
            })}
            {!rows.length && (
              <tr><td colSpan={cfg.columns.length + 2} style={{ ...tdStyle, textAlign: 'center', color: '#64748b' }}>এই বিভাগে কোনো তথ্য যুক্ত নেই।</td></tr>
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
  const [printOrientation, setPrintOrientation] = useState('portrait');
  const infra = data || {};
  const land = infra.land || {};
  const landT = computeLandTotals(land);
  const san = infra.sanitation || {};
  const sanRows = getSanitationRows(san);
  const sanT = computeSanitationTotals(san);
  const dw = resolveDrinkingWater(infra);
  const wb = infra.wash_block || {};
  const blocks = Array.isArray(wb.blocks) ? wb.blocks : [];
  const oth = infra.others || {};

  const updateSection = (subKey, patch) => {
    const base = subKey === 'drinking_water' ? dw : (infra[subKey] || {});
    onChange({ ...infra, [subKey]: { ...base, ...patch } });
  };

  // Drinking water custom option CRUD
  const [dwDraft, setDwDraft] = useState({ title: '', value: '', status: 'সচল', remarks: '' });
  const [editingDwId, setEditingDwId] = useState(null);
  const saveDwOption = () => {
    if (!dwDraft.title.trim()) return;
    const list = [...(dw.custom_options || [])];
    if (editingDwId) {
      const idx = list.findIndex(x => x.id === editingDwId);
      if (idx >= 0) list[idx] = { ...dwDraft, id: editingDwId };
    } else {
      list.push({ ...dwDraft, id: 'dw-' + Date.now() });
    }
    updateSection('drinking_water', { custom_options: list });
    setDwDraft({ title: '', value: '', status: 'সচল', remarks: '' });
    setEditingDwId(null);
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

  const handleSaveInfra = () => {
    let nextInfra = infra;
    if (tab === 'drinking_water' && dwDraft.title.trim()) {
      const list = [...(dw.custom_options || [])];
      if (editingDwId) {
        const idx = list.findIndex(x => x.id === editingDwId);
        if (idx >= 0) list[idx] = { ...dwDraft, id: editingDwId };
      } else {
        list.push({ ...dwDraft, id: 'dw-' + Date.now() });
      }
      nextInfra = { ...infra, drinking_water: { ...dw, custom_options: list } };
      onChange(nextInfra);
      setDwDraft({ title: '', value: '', status: 'সচল', remarks: '' });
      setEditingDwId(null);
    }
    onSave(nextInfra);
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', flexWrap: 'wrap', gap: '8px' }}>
        <div>
          <h3 style={{ margin: 0, color: '#065f46', fontSize: '17px' }}>🏗️ বিদ্যালয়ের অবকাঠামোগত সুযোগ-সুবিধা</h3>
          <p style={{ margin: '2px 0 0', fontSize: '12px', color: '#64748b' }}>ভূমি, স্যানিটেশন/শৌচাগার, পানীয় জল, ওয়াশ ব্লক ও অন্যান্য অবকাঠামোগত তথ্য</p>
        </div>
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' }}>
          <PrintOrientationToggle value={printOrientation} onChange={setPrintOrientation} />
          <button type="button" className="btn mini" onClick={() => printEmisPadReport('বিদ্যালয়ের অবকাঠামোগত সুযোগ-সুবিধা প্রতিবেদন', 'ভূমি, স্যানিটেশন/শৌচাগার, পানীয় জল, ওয়াশ ব্লক ও অন্যান্য সুযোগ-সুবিধা', buildInfrastructurePrintHtml(infra), printOrientation === 'landscape')} style={{ background: '#0f172a', color: '#fff' }}>🖨️ প্যাডে প্রিন্ট</button>
          <button type="button" className="btn mini" onClick={onPreview} style={{ background: '#0284c7', color: '#fff' }}>👁️ প্রিভিউ</button>
          <button type="button" className="btn mini" onClick={onReset} style={{ background: '#f1f5f9', color: '#475569' }}>🔄 রিসেট</button>
          <button type="button" className="btn mini" onClick={handleSaveInfra} style={{ background: '#059669', color: '#fff', fontWeight: 700 }}>💾 সংরক্ষণ</button>
        </div>
      </div>

      <SubTabBar tabs={INFRA_TABS} activeKey={tab} onSelect={setTab} />

      {tab === 'land' && (
        <div style={{ display: 'grid', gap: '16px' }}>
          <div style={{ background: '#ffffff', padding: '14px', borderRadius: '10px', border: '1px solid #cbd5e1' }}>
            <h4 style={sectionHeadingStyle}>প্রতিষ্ঠানটির জমির ধরন, পরিমাণ ও মালিকানা (শতাংশ)</h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '10px' }}>
              <div><label style={labelStyle}>ক্রয়সূত্রে:</label><input type="number" step="0.01" placeholder="শতাংশে লিখুন" style={inputStyle} value={land.purchased_decimal ?? 0} onChange={e => updateSection('land', { purchased_decimal: Number(e.target.value), manual_ownership_total: '' })} /></div>
              <div><label style={labelStyle}>সরকার থেকে প্রাপ্ত:</label><input type="number" step="0.01" placeholder="শতাংশে লিখুন" style={inputStyle} value={land.govt_received_decimal ?? 0} onChange={e => updateSection('land', { govt_received_decimal: Number(e.target.value), manual_ownership_total: '' })} /></div>
              <div><label style={labelStyle}>ওয়াকফ ও দানসূত্রে:</label><input type="number" step="0.01" placeholder="শতাংশে লিখুন" style={inputStyle} value={land.waqf_donated_decimal ?? 0} onChange={e => updateSection('land', { waqf_donated_decimal: Number(e.target.value), manual_ownership_total: '' })} /></div>
              <div><label style={labelStyle}>অন্যান্য:</label><input type="number" step="0.01" placeholder="শতাংশে লিখুন" style={inputStyle} value={land.ownership_other_decimal ?? 0} onChange={e => updateSection('land', { ownership_other_decimal: Number(e.target.value), manual_ownership_total: '' })} /></div>
              <div><label style={{ ...labelStyle, color: '#065f46' }}>শিক্ষাপ্রতিষ্ঠানের মোট ভূমি:</label><input type="number" step="0.01" style={totalInputStyle} value={land.manual_ownership_total !== undefined && land.manual_ownership_total !== '' && land.manual_ownership_total !== null ? land.manual_ownership_total : landT.ownershipTotal} onChange={e => updateSection('land', { manual_ownership_total: e.target.value === '' ? '' : Number(e.target.value) })} /></div>
            </div>
          </div>

          <div style={{ background: '#ffffff', padding: '14px', borderRadius: '10px', border: '1px solid #cbd5e1' }}>
            <h4 style={sectionHeadingStyle}>প্রতিষ্ঠানের জমির পরিমাণ (শতাংশ)</h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '10px' }}>
              <div><label style={labelStyle}>মূল ভবন সংলগ্ন (অখন্ড):</label><input type="number" step="0.01" placeholder="শতাংশে লিখুন" style={inputStyle} value={land.main_campus_akhanda_decimal ?? 0} onChange={e => updateSection('land', { main_campus_akhanda_decimal: Number(e.target.value) })} /></div>
              <div><label style={labelStyle}>মোট দখল:</label><input type="number" step="0.01" placeholder="শতাংশে লিখুন" style={inputStyle} value={land.total_occupied_decimal ?? 0} onChange={e => updateSection('land', { total_occupied_decimal: Number(e.target.value) })} /></div>
              <div><label style={labelStyle}>মোট বেদখল:</label><input type="number" step="0.01" placeholder="শতাংশে লিখুন" style={inputStyle} value={land.total_dispossessed_decimal ?? 0} onChange={e => updateSection('land', { total_dispossessed_decimal: Number(e.target.value) })} /></div>
            </div>
          </div>

          <div style={{ background: '#ffffff', padding: '14px', borderRadius: '10px', border: '1px solid #cbd5e1' }}>
            <h4 style={sectionHeadingStyle}>জমির ব্যবহার ও পরিমাণ (শতাংশ)</h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(185px, 1fr))', gap: '10px' }}>
              <div><label style={labelStyle}>শিক্ষাপ্রতিষ্ঠানের ভবনসমূহ:</label><input type="number" step="0.01" placeholder="শতাংশে লিখুন" style={inputStyle} value={land.building_campus_decimal ?? 0} onChange={e => updateSection('land', { building_campus_decimal: Number(e.target.value), manual_usage_total: '' })} /></div>
              <div><label style={labelStyle}>শিক্ষক আবাসিক ভবন:</label><input type="number" step="0.01" placeholder="শতাংশে লিখুন" style={inputStyle} value={land.teacher_residential_decimal ?? 0} onChange={e => updateSection('land', { teacher_residential_decimal: Number(e.target.value), manual_usage_total: '' })} /></div>
              <div><label style={labelStyle}>ছাত্রাবাস:</label><input type="number" step="0.01" placeholder="শতাংশে লিখুন" style={inputStyle} value={land.hostel_residential_decimal ?? 0} onChange={e => updateSection('land', { hostel_residential_decimal: Number(e.target.value), manual_usage_total: '' })} /></div>
              <div><label style={labelStyle}>খেলার মাঠ:</label><input type="number" step="0.01" placeholder="শতাংশে লিখুন" style={inputStyle} value={land.playground_decimal ?? 0} onChange={e => updateSection('land', { playground_decimal: Number(e.target.value), manual_usage_total: '' })} /></div>
              <div><label style={labelStyle}>আবাদযোগ্য জমি:</label><input type="number" step="0.01" placeholder="শতাংশে লিখুন" style={inputStyle} value={land.arable_land_decimal ?? 0} onChange={e => updateSection('land', { arable_land_decimal: Number(e.target.value), manual_usage_total: '' })} /></div>
              <div><label style={labelStyle}>বাগান:</label><input type="number" step="0.01" placeholder="শতাংশে লিখুন" style={inputStyle} value={land.garden_decimal ?? 0} onChange={e => updateSection('land', { garden_decimal: Number(e.target.value), manual_usage_total: '' })} /></div>
              <div><label style={labelStyle}>পুকুর:</label><input type="number" step="0.01" placeholder="শতাংশে লিখুন" style={inputStyle} value={land.pond_decimal ?? 0} onChange={e => updateSection('land', { pond_decimal: Number(e.target.value), manual_usage_total: '' })} /></div>
              <div><label style={labelStyle}>অব্যবহৃত:</label><input type="number" step="0.01" placeholder="শতাংশে লিখুন" style={inputStyle} value={land.unused_decimal ?? 0} onChange={e => updateSection('land', { unused_decimal: Number(e.target.value), manual_usage_total: '' })} /></div>
              <div><label style={labelStyle}>অন্যান্য:</label><input type="number" step="0.01" placeholder="শতাংশে লিখুন" style={inputStyle} value={land.fallow_other_decimal ?? 0} onChange={e => updateSection('land', { fallow_other_decimal: Number(e.target.value), manual_usage_total: '' })} /></div>
              <div><label style={{ ...labelStyle, color: '#065f46' }}>মোট:</label><input type="number" step="0.01" style={totalInputStyle} value={land.manual_usage_total !== undefined && land.manual_usage_total !== '' && land.manual_usage_total !== null ? land.manual_usage_total : landT.usageTotal} onChange={e => updateSection('land', { manual_usage_total: e.target.value === '' ? '' : Number(e.target.value) })} /></div>
            </div>
          </div>

          {/* মৌজা, খতিয়ান ও দলিল */}
          <div style={{ background: '#f8fafc', padding: '14px', borderRadius: '10px', border: '1px solid #cbd5e1' }}>
            <h4 style={{ margin: '0 0 10px', color: '#065f46', fontSize: '13.5px' }}>📜 মৌজা, খতিয়ান ও দলিলের তথ্য:</h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(195px, 1fr))', gap: '10px', marginBottom: '12px' }}>
              <div><label style={labelStyle}>মৌজার নাম:</label><input style={inputStyle} value={land.mouza_name || ''} onChange={e => updateSection('land', { mouza_name: e.target.value })} /></div>
              <div><label style={labelStyle}>জে.এল. নম্বর:</label><input style={inputStyle} value={land.jl_no || ''} onChange={e => updateSection('land', { jl_no: e.target.value })} /></div>
              <div><label style={labelStyle}>খতিয়ান নম্বর:</label><input style={inputStyle} value={land.khatian_no || ''} onChange={e => updateSection('land', { khatian_no: e.target.value })} /></div>
              <div><label style={labelStyle}>দাগ নম্বর:</label><input style={inputStyle} value={land.dag_no || ''} onChange={e => updateSection('land', { dag_no: e.target.value })} /></div>
              <div><label style={labelStyle}>নামজারি অবস্থা:</label><input style={inputStyle} value={land.mutation_status || ''} onChange={e => updateSection('land', { mutation_status: e.target.value })} /></div>
              <div><label style={labelStyle}>খাজনা পরিশোধের সন:</label><input style={inputStyle} value={land.khajna_year || ''} onChange={e => updateSection('land', { khajna_year: e.target.value })} /></div>
              <div><label style={labelStyle}>সীমানা প্রাচীর:</label><input style={inputStyle} value={land.boundary_wall || ''} onChange={e => updateSection('land', { boundary_wall: e.target.value })} /></div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(145px, 1fr))', gap: '8px', marginBottom: '8px' }}>
              <input placeholder="খতিয়ান নং" style={inputStyle} value={deedDraft.khatian_no} onChange={e => setDeedDraft({ ...deedDraft, khatian_no: e.target.value })} />
              <input placeholder="দাগ নং" style={inputStyle} value={deedDraft.dag_no} onChange={e => setDeedDraft({ ...deedDraft, dag_no: e.target.value })} />
              <input placeholder="দলিল নং" style={inputStyle} value={deedDraft.deed_no} onChange={e => setDeedDraft({ ...deedDraft, deed_no: e.target.value })} />
              <input placeholder="তারিখ" style={inputStyle} value={deedDraft.deed_date} onChange={e => setDeedDraft({ ...deedDraft, deed_date: e.target.value })} />
              <input type="number" step="0.01" placeholder="জমি (শতাংশ)" style={inputStyle} value={deedDraft.area_decimal} onChange={e => setDeedDraft({ ...deedDraft, area_decimal: Number(e.target.value) })} />
              <input placeholder="ব্যবহারের ধরন" style={inputStyle} value={deedDraft.usage_type} onChange={e => setDeedDraft({ ...deedDraft, usage_type: e.target.value })} />
              <input placeholder="দাতা / উৎস" style={inputStyle} value={deedDraft.donor_or_source} onChange={e => setDeedDraft({ ...deedDraft, donor_or_source: e.target.value })} />
              <button type="button" onClick={saveDeed} style={{ background: '#047857', color: '#fff', border: 'none', borderRadius: '6px', padding: '7px 12px', fontWeight: 700, cursor: 'pointer' }}>{editingDeedId ? '✓ আপডেট' : '+ দলিল যোগ'}</button>
            </div>
            <div style={{ overflowX: 'auto' }}>
              <table style={tableStyle}>
                <thead><tr><th style={thStyle}>খতিয়ান</th><th style={thStyle}>দাগ</th><th style={thStyle}>দলিল ও তারিখ</th><th style={thStyle}>শতাংশ</th><th style={thStyle}>ব্যবহার ও উৎস</th><th style={thStyle}>অ্যাকশন</th></tr></thead>
                <tbody>
                  {(land.deeds || []).map(d => (
                    <tr key={d.id}>
                      <td style={tdStyle}>{d.khatian_no}</td><td style={tdStyle}>{d.dag_no}</td><td style={tdStyle}>{d.deed_no} ({d.deed_date})</td><td style={tdStyle}>{toBnDecimal(d.area_decimal)}</td><td style={tdStyle}>{d.usage_type} • {d.donor_or_source}</td>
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
        <div style={{ display: 'grid', gap: '14px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))', gap: '10px' }}>
            <StatCard label="মোট শৌচাগার" value={`${toBn(sanT.totalToilets)} টি`} />
            <StatCard label="ব্যবহারযোগ্য (সচল)" value={`${toBn(sanT.totalUsable)} টি`} accent="#0284c7" bg="#f0f9ff" border="#bae6fd" />
            <StatCard label="অকেজো / মেরামত প্রয়োজন" value={`${toBn(sanT.totalUnusable)} টি`} accent={sanT.totalUnusable > 0 ? '#dc2626' : '#047857'} bg="#f8fafc" border="#cbd5e1" />
          </div>

          <div style={{ overflowX: 'auto', background: '#ffffff', padding: '14px', borderRadius: '10px', border: '1px solid #cbd5e1' }}>
            <h4 style={sectionHeadingStyle}>🚿 শৌচাগারের শ্রেণিভিত্তিক হিসাব ও সুবিধা (সরাসরি এডিট করুন)</h4>
            <table style={tableStyle}>
              <thead>
                <tr>
                  <th style={thStyle}>ব্যবহারকারীর ধরন</th>
                  <th style={thStyle}>মোট শৌচাগার</th>
                  <th style={thStyle}>ব্যবহারযোগ্য (সচল)</th>
                  <th style={thStyle}>অকেজো / মেরামত প্রয়োজন</th>
                  <th style={thStyle}>সক্রিয় পানির ট্যাপ আছে কিনা?</th>
                  <th style={thStyle}>সাবানের ব্যবস্থা আছে কিনা?</th>
                  <th style={thStyle}>টিস্যু আছে কিনা?</th>
                </tr>
              </thead>
              <tbody>
                {sanRows.map(r => (
                  <tr key={r.key}>
                    <td style={tdStyle}><b>{r.label}</b></td>
                    <td style={tdStyle}>
                      <input type="number" min="0" style={{ ...inputStyle, width: '78px' }} value={r.total} onChange={e => updateSection('sanitation', { [r.totalKey]: Number(e.target.value) })} />
                    </td>
                    <td style={tdStyle}>
                      <input type="number" min="0" style={{ ...inputStyle, width: '78px' }} value={r.usable} onChange={e => updateSection('sanitation', { [r.usableKey]: Number(e.target.value) })} />
                    </td>
                    <td style={tdStyle}><b>{toBn(r.unusable)} টি</b></td>
                    <td style={tdStyle}>
                      <select style={{ ...inputStyle, width: '82px' }} value={r.hasTap} onChange={e => updateSection('sanitation', { [r.tapKey]: e.target.value })}>
                        <option value="হ্যাঁ">হ্যাঁ</option><option value="না">না</option>
                      </select>
                    </td>
                    <td style={tdStyle}>
                      <select style={{ ...inputStyle, width: '82px' }} value={r.hasSoap} onChange={e => updateSection('sanitation', { [r.soapKey]: e.target.value })}>
                        <option value="হ্যাঁ">হ্যাঁ</option><option value="না">না</option>
                      </select>
                    </td>
                    <td style={tdStyle}>
                      <select style={{ ...inputStyle, width: '82px' }} value={r.hasTissue} onChange={e => updateSection('sanitation', { [r.tissueKey]: e.target.value })}>
                        <option value="হ্যাঁ">হ্যাঁ</option><option value="না">না</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '10px', background: '#f8fafc', padding: '14px', borderRadius: '10px', border: '1px solid #cbd5e1' }}>
            <div><label style={labelStyle}>স্যানিটেশনের ধরন:</label><input style={inputStyle} value={san.sanitation_type || ''} onChange={e => updateSection('sanitation', { sanitation_type: e.target.value })} /></div>
            <div><label style={labelStyle}>ছাত্রীদের হাইজিন/বিন ব্যবস্থা:</label><input style={inputStyle} value={san.girls_hygiene_disposal || ''} onChange={e => updateSection('sanitation', { girls_hygiene_disposal: e.target.value })} /></div>
            <div><label style={labelStyle}>ড্রেনেজ ও বর্জ্য ব্যবস্থা:</label><input style={inputStyle} value={san.drainage_system || ''} onChange={e => updateSection('sanitation', { drainage_system: e.target.value })} /></div>
            <div><label style={labelStyle}>মন্তব্য:</label><input style={inputStyle} value={san.remarks || ''} onChange={e => updateSection('sanitation', { remarks: e.target.value })} /></div>
          </div>
        </div>
      )}

      {tab === 'drinking_water' && (
        <div style={{ display: 'grid', gap: '14px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))', gap: '10px' }}>
            <StatCard label="গভীর নলকূপ সংখ্যা" value={`${toBn(dw.deep_tubewell)} টি`} />
            <StatCard label="অগভীর নলকূপ সংখ্যা" value={`${toBn(dw.shallow_tubewell)} টি`} accent="#0284c7" bg="#f0f9ff" border="#bae6fd" />
            <StatCard label="সক্রিয় পানির ট্যাপ সংখ্যা" value={`${toBn(dw.active_taps)} টি`} accent="#0d9488" bg="#f0fdfa" border="#99f6e4" />
            <StatCard label="অতিরিক্ত অপশন" value={`${toBn(dw.custom_options.length)} টি`} accent="#7c3aed" bg="#f5f3ff" border="#ddd6fe" />
          </div>

          <div style={{ background: '#ffffff', padding: '14px', borderRadius: '10px', border: '1px solid #cbd5e1' }}>
            <h4 style={sectionHeadingStyle}>🚰 পানীয় জলের মূল তথ্যাবলি</h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '10px' }}>
              <div><label style={labelStyle}>গভীর নলকূপ সংখ্যা:</label><input type="number" min="0" style={inputStyle} value={dw.deep_tubewell ?? 0} onChange={e => updateSection('drinking_water', { deep_tubewell: Number(e.target.value) })} /></div>
              <div><label style={labelStyle}>অগভীর নলকূপ সংখ্যা:</label><input type="number" min="0" style={inputStyle} value={dw.shallow_tubewell ?? 0} onChange={e => updateSection('drinking_water', { shallow_tubewell: Number(e.target.value) })} /></div>
              <div><label style={labelStyle}>সক্রিয় পানির ট্যাপ সংখ্যা:</label><input type="number" min="0" style={inputStyle} value={dw.active_taps ?? 0} onChange={e => updateSection('drinking_water', { active_taps: Number(e.target.value) })} /></div>
              <div><label style={labelStyle}>ওভারহেড ট্যাংক / রিজার্ভার সংখ্যা:</label><input type="number" min="0" style={inputStyle} value={dw.overhead_tanks ?? 0} onChange={e => updateSection('drinking_water', { overhead_tanks: Number(e.target.value) })} /></div>
              <div>
                <label style={labelStyle}>পানীয় জলের উৎস:</label>
                <input list="dl-dw-source" style={inputStyle} value={dw.water_source || ''} onChange={e => updateSection('drinking_water', { water_source: e.target.value })} placeholder="যেমন: গভীর নলকূপ + সাব-মার্সিবল পাম্প" />
                <datalist id="dl-dw-source">
                  <option value="গভীর নলকূপ + সাব-মার্সিবল পাম্প ও ওভারহেড ট্যাংক" />
                  <option value="গভীর নলকূপ" />
                  <option value="অগভীর নলকূপ" />
                  <option value="পৌর / সরকারি সাপ্লাই পানি" />
                  <option value="বৃষ্টির পানি সংরক্ষণ ও ফিল্টার" />
                </datalist>
              </div>
              <div>
                <label style={labelStyle}>আর্সেনিক পরীক্ষা অবস্থা:</label>
                <input list="dl-dw-arsenic" style={inputStyle} value={dw.arsenic_status || ''} onChange={e => updateSection('drinking_water', { arsenic_status: e.target.value })} placeholder="যেমন: আর্সেনিকমুক্ত (পরীক্ষিত ও নিরাপদ)" />
                <datalist id="dl-dw-arsenic">
                  <option value="হ্যাঁ (আর্সেনিকমুক্ত — পরীক্ষিত ও সম্পূর্ণ নিরাপদ)" />
                  <option value="পরীক্ষা চলমান / অপেক্ষমাণ" />
                  <option value="আর্সেনিকযুক্ত — বিকল্প ফিল্টার ব্যবহৃত" />
                </datalist>
              </div>
              <div><label style={labelStyle}>পানি বিশুদ্ধকরণ / ফিল্টারিং ব্যবস্থা:</label><input style={inputStyle} value={dw.purification_method || ''} onChange={e => updateSection('drinking_water', { purification_method: e.target.value })} /></div>
              <div><label style={labelStyle}>মন্তব্য:</label><input style={inputStyle} value={dw.remarks || ''} onChange={e => updateSection('drinking_water', { remarks: e.target.value })} /></div>
            </div>
          </div>

          <div style={{ background: '#f8fafc', padding: '14px', borderRadius: '10px', border: '1px solid #cbd5e1' }}>
            <h4 style={{ margin: '0 0 8px', color: '#065f46', fontSize: '13.5px' }}>➕ নতুন পানীয় জলের অপশন / তথ্য যুক্ত করুন:</h4>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 140px 1.2fr auto', gap: '8px', marginBottom: '10px' }}>
              <input placeholder="অপশন / তথ্যের নাম (যেমন: পানির ফিল্টার)" style={inputStyle} value={dwDraft.title} onChange={e => setDwDraft({ ...dwDraft, title: e.target.value })} />
              <input placeholder="মান / পরিমাণ / বিবরণ" style={inputStyle} value={dwDraft.value} onChange={e => setDwDraft({ ...dwDraft, value: e.target.value })} />
              <select style={inputStyle} value={dwDraft.status} onChange={e => setDwDraft({ ...dwDraft, status: e.target.value })}>
                <option value="সচল">সচল</option><option value="পরীক্ষিত">পরীক্ষিত</option><option value="মেরামত প্রয়োজন">মেরামত প্রয়োজন</option><option value="পরিকল্পনাধীন">পরিকল্পনাধীন</option>
              </select>
              <input placeholder="মন্তব্য (ঐচ্ছিক)" style={inputStyle} value={dwDraft.remarks} onChange={e => setDwDraft({ ...dwDraft, remarks: e.target.value })} />
              <button type="button" onClick={saveDwOption} style={{ background: '#047857', color: '#fff', border: 'none', borderRadius: '6px', padding: '7px 14px', fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap' }}>
                {editingDwId ? '✓ আপডেট করুন' : '+ নতুন অপশন যোগ'}
              </button>
            </div>
            <div style={{ overflowX: 'auto' }}>
              <table style={tableStyle}>
                <thead><tr><th style={thStyle}>ক্রম</th><th style={thStyle}>অপশন / তথ্যের নাম</th><th style={thStyle}>মান / বিবরণ</th><th style={thStyle}>অবস্থা</th><th style={thStyle}>মন্তব্য</th><th style={thStyle}>অ্যাকশন</th></tr></thead>
                <tbody>
                  {dw.custom_options.map((opt, idx) => (
                    <tr key={opt.id || idx}>
                      <td style={tdStyle}>{toBn(idx + 1)}</td>
                      <td style={tdStyle}><b>{opt.title}</b></td>
                      <td style={tdStyle}>{opt.value || '—'}</td>
                      <td style={tdStyle}>{opt.status || 'সচল'}</td>
                      <td style={tdStyle}>{opt.remarks || '—'}</td>
                      <td style={tdStyle} >
                        <button type="button" className="btn mini" onClick={() => { setDwDraft({ ...opt }); setEditingDwId(opt.id); }} style={{ marginRight: '4px' }}>✏️</button>
                        <button type="button" className="btn mini" onClick={() => updateSection('drinking_water', { custom_options: dw.custom_options.filter(x => x.id !== opt.id) })} style={{ background: '#fee2e2', color: '#b91c1c' }}>🗑️</button>
                      </td>
                    </tr>
                  ))}
                  {!dw.custom_options.length && <tr><td colSpan={6} style={{ ...tdStyle, textAlign: 'center', color: '#64748b' }}>এখনও কোনো অতিরিক্ত পানীয় জলের অপশন যুক্ত হয়নি</td></tr>}
                </tbody>
              </table>
            </div>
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
                <option value="ছাত্রীদের জন্য">ছাত্রীদের জন্য</option><option value="ছাত্রদের জন্য">ছাত্রদের জন্য</option>
                <option value="শিক্ষক-শিক্ষিকা">শিক্ষক-শিক্ষিকা</option><option value="সম্মিলিত">সম্মিলিত</option>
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
// Reusable Nested Sub-table Editor (for floor_constructions, class_sections, benches, book_categories)
// ===========================================================================
function SubtableFieldEditor({ field, value = [], onChange, registerFlush }) {
  const makeEmpty = () => {
    const o = {};
    field.subColumns.forEach(sc => { o[sc.key] = sc.type === 'number' ? '' : (sc.options ? sc.options[0] : ''); });
    return o;
  };
  const [subDraft, setSubDraft] = useState(makeEmpty);
  const rows = Array.isArray(value) ? value : [];

  const hasTypedSubtableRow = () => field.subColumns.some(sc => {
    const v = subDraft[sc.key];
    const initV = sc.type === 'number' ? '' : (sc.options ? sc.options[0] : '');
    return v !== initV && v !== '' && v !== undefined && v !== null;
  });

  const addRow = () => {
    const hasAny = field.subColumns.some(sc => subDraft[sc.key] !== '' && subDraft[sc.key] !== undefined);
    if (!hasAny) return;
    onChange([...rows, { ...subDraft, id: 'sub-' + Date.now() }]);
    setSubDraft(makeEmpty());
  };

  const flushRef = useRef(null);
  flushRef.current = () => {
    if (!hasTypedSubtableRow()) return rows;
    const nextRows = [...rows, { ...subDraft, id: 'sub-' + Date.now() }];
    onChange(nextRows);
    setSubDraft(makeEmpty());
    return nextRows;
  };

  useEffect(() => {
    if (typeof registerFlush === 'function') {
      registerFlush(() => flushRef.current?.() ?? rows);
    }
  });

  const updateRowCell = (rowIdx, colKey, nextVal) => {
    const nextRows = rows.map((r, idx) => idx === rowIdx ? { ...r, [colKey]: nextVal } : r);
    onChange(nextRows);
  };

  return (
    <div style={{ background: '#ffffff', padding: '10px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', gridColumn: '1 / -1' }}>
      <div style={{ fontWeight: 800, fontSize: '12.5px', color: '#b45309', borderBottom: '1.5px solid #e2e8f0', paddingBottom: '4px', marginBottom: '8px' }}>
        {field.label}
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'flex-end', marginBottom: '8px' }}>
        {field.subColumns.map(sc => {
          const listId = sc.options ? `dl-sub-${field.key}-${sc.key}` : undefined;
          return (
            <div key={sc.key} style={{ flex: '1 1 130px' }}>
              <label style={labelStyle}>{sc.label}:</label>
              <input
                type={sc.type === 'number' ? 'number' : 'text'}
                list={listId}
                placeholder={sc.placeholder || ''}
                style={inputStyle}
                value={subDraft[sc.key] ?? ''}
                onChange={e => setSubDraft({ ...subDraft, [sc.key]: sc.type === 'number' ? Number(e.target.value) : e.target.value })}
              />
              {listId && (
                <datalist id={listId}>
                  {sc.options.map(o => <option key={o} value={o} />)}
                </datalist>
              )}
            </div>
          );
        })}
        <button type="button" onClick={addRow} style={{ background: '#047857', color: '#fff', border: 'none', borderRadius: '6px', padding: '7px 12px', fontWeight: 700, fontSize: '12px', cursor: 'pointer', whiteSpace: 'nowrap' }}>
          {field.addBtnLabel || '+ সারি যোগ'}
        </button>
      </div>
      <div style={{ overflowX: 'auto' }}>
        <table style={tableStyle}>
          <thead>
            <tr>
              <th style={{ ...thStyle, width: '34px' }}>#</th>
              {field.subColumns.map(sc => <th key={sc.key} style={thStyle}>{sc.label}</th>)}
              <th style={{ ...thStyle, width: '54px', textAlign: 'center' }}>মুছুন</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={r.id || i}>
                <td style={tdStyle}>{toBn(i + 1)}</td>
                {field.subColumns.map(sc => {
                  const rowListId = sc.options ? `dl-sub-row-${field.key}-${sc.key}` : undefined;
                  return (
                    <td key={sc.key} style={tdStyle}>
                      <input
                        type={sc.type === 'number' ? 'number' : 'text'}
                        list={rowListId}
                        style={{ ...inputStyle, padding: '4px 6px', fontSize: '12px' }}
                        value={r[sc.key] ?? ''}
                        onChange={e => updateRowCell(i, sc.key, sc.type === 'number' ? Number(e.target.value) : e.target.value)}
                      />
                    </td>
                  );
                })}
                <td style={{ ...tdStyle, textAlign: 'center' }}>
                  <button type="button" className="btn mini" onClick={() => onChange(rows.filter((_, idx) => idx !== i))} style={{ background: '#fee2e2', color: '#b91c1c' }}>🗑️</button>
                </td>
              </tr>
            ))}
            {!rows.length && <tr><td colSpan={field.subColumns.length + 2} style={{ ...tdStyle, textAlign: 'center', color: '#64748b' }}>এখনও কোনো সারি যুক্ত হয়নি</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ===========================================================================
// 2B. Admin Editor: ভবনের বিস্তারিত তথ্য (7 Tabs — All Fields Editable)
// ===========================================================================
export function BuildingDetailsAdminSection({ data, onChange, onSave, onReset, onPreview, registerSavePrep, lockedTab = null }) {
  const [tabState, setTab] = useState(lockedTab || 'buildings');
  const tab = lockedTab || tabState;
  const bld = data || {};
  const cfg = BUILDING_TAB_CONFIGS[tab] || BUILDING_TAB_CONFIGS.buildings;
  const rows = Array.isArray(bld[cfg.listKey]) ? bld[cfg.listKey] : [];
  const subFlushersRef = useRef({});

  const getInitialRowState = (tabKey, bldData) => {
    const c = BUILDING_TAB_CONFIGS[tabKey] || BUILDING_TAB_CONFIGS.buildings;
    const list = Array.isArray(bldData?.[c.listKey]) ? bldData[c.listKey] : [];
    if (list.length > 0 && list[0]?.id) {
      return {
        draft: { ...JSON.parse(JSON.stringify(c.defaultItem)), ...JSON.parse(JSON.stringify(list[0])) },
        editingId: list[0].id
      };
    }
    return {
      draft: JSON.parse(JSON.stringify(c.defaultItem)),
      editingId: null
    };
  };

  const init = getInitialRowState(lockedTab || 'buildings', bld);
  const [draft, setDraft] = useState(() => init.draft);
  const [editingId, setEditingId] = useState(() => init.editingId);
  const [printBldId, setPrintBldId] = useState('');
  const [printOrientation, setPrintOrientation] = useState('landscape');
  const isLandscape = printOrientation === 'landscape';
  const [featDraft, setFeatDraft] = useState({ label: '', value: '', section: 'auto' });

  const hasMeaningfulNewDraft = (d) => {
    if (!d) return false;
    const idFields = ['code', 'room_no', 'name', 'room_name', 'assigned_class', 'remarks', 'subjects', 'equipment_status', 'facilities', 'librarian', 'incharge', 'category'];
    const hasText = idFields.some(k => {
      const val = String(d[k] ?? '').trim();
      const defVal = String(cfg.defaultItem?.[k] ?? '').trim();
      return val !== '' && val !== defVal;
    });
    if (hasText) return true;
    return cfg.fields.some(f => (f.type === 'subtable' || f.type === 'images') && Array.isArray(d[f.key]) && d[f.key].length > 0);
  };

  const buildCleanDraft = () => {
    const cleanDraft = { ...draft };
    if (cfg.allowCustomFeatures && featDraft.label.trim()) {
      const existingEf = Array.isArray(cleanDraft.extra_features) ? cleanDraft.extra_features : [];
      cleanDraft.extra_features = [
        ...existingEf,
        { id: 'ef-' + Date.now(), label: featDraft.label.trim(), value: featDraft.value.trim() || 'হ্যাঁ' }
      ];
      setFeatDraft({ label: '', value: '', section: 'auto' });
    }
    cfg.fields.forEach(f => {
      if (f.type === 'subtable') {
        const flusher = subFlushersRef.current[`${tab}:${f.key}`];
        if (typeof flusher === 'function') {
          cleanDraft[f.key] = flusher();
        }
      }
    });
    if (tab === 'classrooms') {
      if (Array.isArray(cleanDraft.benches) && cleanDraft.benches.length) {
        cleanDraft.bench_pairs = cleanDraft.benches.reduce((s, b) => s + toNum(b.pairs), 0);
      }
      if (Array.isArray(cleanDraft.class_sections) && cleanDraft.class_sections.length) {
        cleanDraft.assigned_class = cleanDraft.class_sections.map(cs => `${cs.class_name}${cs.section_name ? ' (' + cs.section_name + ')' : ''}`).join(', ');
      }
      cleanDraft.fans_lights = `${toBn(cleanDraft.fan_count || 0)}টি ফ্যান, ${toBn(cleanDraft.light_count || 0)}টি লাইট`;
    }
    return cleanDraft;
  };

  const commitDraft = ({ requireIfNew = false, persist = false } = {}) => {
    const cleanDraft = buildCleanDraft();
    const updatedList = [...rows];
    let nextEditId = editingId;
    let mutated = false;

    if (editingId) {
      const idx = updatedList.findIndex(r => r.id === editingId);
      if (idx >= 0) {
        updatedList[idx] = { ...cleanDraft, id: editingId };
        mutated = true;
      } else if (requireIfNew || hasMeaningfulNewDraft(cleanDraft)) {
        const newId = `${tab}-${Date.now()}`;
        updatedList.push({ ...cleanDraft, id: newId });
        nextEditId = newId;
        mutated = true;
      }
    } else if (requireIfNew || hasMeaningfulNewDraft(cleanDraft)) {
      if (requireIfNew && !hasMeaningfulNewDraft(cleanDraft)) {
        alert('অনুগ্রহ করে ভবন/কক্ষ নম্বর বা নাম সহ অন্তত একটি তথ্য পূরণ করুন।');
        return bld;
      }
      const newId = `${tab}-${Date.now()}`;
      updatedList.push({ ...cleanDraft, id: newId });
      nextEditId = newId;
      mutated = true;
    }

    const nextBld = mutated ? { ...bld, [cfg.listKey]: updatedList } : bld;
    if (mutated) {
      onChange(nextBld);
      if (!editingId && nextEditId) {
        setDraft({ ...JSON.parse(JSON.stringify(cfg.defaultItem)), ...cleanDraft, id: nextEditId });
        setEditingId(nextEditId);
      }
    }
    if (persist && typeof onSave === 'function') {
      onSave(nextBld);
    }
    return nextBld;
  };

  const commitPrepRef = useRef(null);
  commitPrepRef.current = () => commitDraft({ requireIfNew: false, persist: false });

  useEffect(() => {
    if (typeof registerSavePrep === 'function') {
      registerSavePrep(() => commitPrepRef.current?.());
    }
  });

  useEffect(() => () => {
    if (typeof registerSavePrep === 'function') {
      registerSavePrep(null);
    }
  }, []);

  const switchTab = (nextKey) => {
    setTab(nextKey);
    const nextState = getInitialRowState(nextKey, bld);
    setDraft(nextState.draft);
    setEditingId(nextState.editingId);
    setFeatDraft({ label: '', value: '', section: 'auto' });
  };

  const startNewItem = () => {
    setDraft(JSON.parse(JSON.stringify(cfg.defaultItem)));
    setEditingId(null);
    setFeatDraft({ label: '', value: '', section: 'auto' });
  };

  const addExtraFeature = () => {
    if (!featDraft.label.trim()) return;
    const newFeat = {
      id: 'ef-' + Date.now(),
      label: featDraft.label.trim(),
      value: featDraft.value.trim() || 'হ্যাঁ'
    };
    if (featDraft.section && featDraft.section !== 'auto') {
      newFeat.section = featDraft.section;
    }
    setDraft(prev => ({
      ...prev,
      extra_features: [
        ...(Array.isArray(prev.extra_features) ? prev.extra_features : []),
        newFeat
      ]
    }));
    setFeatDraft({ label: '', value: '', section: 'auto' });
  };

  const hideDraftField = (fieldKey) => {
    setDraft(prev => ({
      ...prev,
      hidden_fields: [...new Set([...(Array.isArray(prev.hidden_fields) ? prev.hidden_fields : []), fieldKey])]
    }));
  };

  const restoreDraftField = (fieldKey) => {
    setDraft(prev => ({
      ...prev,
      hidden_fields: (Array.isArray(prev.hidden_fields) ? prev.hidden_fields : []).filter(k => k !== fieldKey)
    }));
  };

  const handleAddOrUpdate = () => {
    commitDraft({ requireIfNew: true, persist: true });
  };

  const handleDelete = (id) => {
    if (!confirm('আপনি কি এই তথ্যটি তালিকা থেকে মুছে ফেলতে চান?')) return;
    const remaining = rows.filter(r => r.id !== id);
    const nextBld = { ...bld, [cfg.listKey]: remaining };
    onChange(nextBld);
    if (typeof onSave === 'function') onSave(nextBld);
    if (editingId === id) {
      if (remaining.length > 0 && remaining[0]?.id) {
        setDraft({ ...JSON.parse(JSON.stringify(cfg.defaultItem)), ...JSON.parse(JSON.stringify(remaining[0])) });
        setEditingId(remaining[0].id);
      } else {
        setDraft(JSON.parse(JSON.stringify(cfg.defaultItem)));
        setEditingId(null);
      }
    }
  };

  const handleBuildingImageUpload = (files, fieldKey) => {
    const current = Array.isArray(draft[fieldKey]) ? [...draft[fieldKey]] : [];
    const remaining = 5 - current.length;
    if (remaining <= 0) {
      alert('সর্বোচ্চ ৫টি ছবি আপলোড করা যাবে।');
      return;
    }
    Array.from(files).slice(0, remaining).forEach(file => {
      if (file.size > 300 * 1024) {
        alert(`"${file.name}" ফাইলের সাইজ ৩০০ কিলোবাইট-এর কম হতে হবে!`);
        return;
      }
      const reader = new FileReader();
      reader.onload = (ev) => {
        setDraft(prev => ({
          ...prev,
          [fieldKey]: [...(Array.isArray(prev[fieldKey]) ? prev[fieldKey] : []), { name: file.name, dataUrl: ev.target.result }].slice(0, 5)
        }));
      };
      reader.readAsDataURL(file);
    });
  };

  const printAllTabsHtml = () => {
    const html = BUILDING_TABS.map((t, idx) => {
      const c = BUILDING_TAB_CONFIGS[t.key];
      const list = Array.isArray(bld[c.listKey]) ? bld[c.listKey] : [];
      return `<div class="sec-title">${toBn(idx + 1)}. ${escHtml(t.label)} (${toBn(list.length)} টি)</div>${renderTablePrintHtml(c, list, t.key)}`;
    }).join('');
    printEmisPadReport('বিদ্যালয়ের ভবন ও কক্ষসমূহের পূর্ণাঙ্গ প্রতিবেদন', 'ভবন, প্রধান শিক্ষকের অফিসরুম, শিক্ষক মিলনায়তন, ছাত্রী কমনরুম, শ্রেণিকক্ষ, বিজ্ঞানাগার, গ্রন্থাগার, কম্পিউটার ল্যাব, মাল্টিমিডিয়া ক্লাসরুম, অডিটোরিয়াম, ল্যাংগুয়েজ ক্লাব, স্টোররুম ও অন্যান্য রুম', html, isLandscape);
  };

  const renderExtraFeatureInputs = () => (
    cfg.allowCustomFeatures && Array.isArray(draft.extra_features) && draft.extra_features.map((ef, idx) => (
      <div key={ef.id || `ef-${idx}`}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '4px', marginBottom: '2px' }}>
          <label style={{ ...labelStyle, marginBottom: 0, color: '#065f46' }}>
            {ef.label}:
          </label>
          <button
            type="button"
            onClick={() => setDraft(prev => ({ ...prev, extra_features: prev.extra_features.filter((_, i) => i !== idx) }))}
            style={{ background: '#fee2e2', color: '#b91c1c', border: '1px solid #fca5a5', borderRadius: '4px', padding: '0 5px', fontSize: '10px', fontWeight: 700, cursor: 'pointer', lineHeight: 1.5 }}
            title={`"${ef.label}" ফিচারটি মুছুন`}
          >
            🗑️ মুছুন
          </button>
        </div>
        <input
          type="text"
          style={inputStyle}
          value={ef.value ?? ''}
          onChange={e => {
            const val = e.target.value;
            setDraft(prev => {
              const nextEf = (prev.extra_features || []).map((item, i) => i === idx ? { ...item, value: val } : item);
              const next = { ...prev, extra_features: nextEf };
              if (tab === 'buildings') {
                const pureUnitNum = (s) => /^\s*[0-9০-৯.]+\s*(?:ফুট|ফু\.|ft)?\s*$/i.test(String(s || ''));
                const lenEf = nextEf.find(x => /দৈর্ঘ্য|length/i.test(String(x?.label || '')));
                const widEf = nextEf.find(x => /প্রস্থ|width/i.test(String(x?.label || '')));
                if (lenEf && widEf && pureUnitNum(lenEf.value) && pureUnitNum(widEf.value)) {
                  const l = toNum(lenEf.value);
                  const w = toNum(widEf.value);
                  if (l > 0 && w > 0) next.area_sqft = Math.round(l * w);
                }
              }
              return next;
            });
          }}
        />
      </div>
    ))
  );
  const placeExtraBeforeBuildingArea = tab === 'buildings' && !(cfg.allowFieldHide && Array.isArray(draft.hidden_fields) && draft.hidden_fields.includes('area_sqft'));

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', flexWrap: 'wrap', gap: '8px' }}>
        <div>
          <h3 style={{ margin: 0, color: '#065f46', fontSize: '17px' }}>
            {lockedTab === 'multimedia_classrooms'
              ? '📽️ মাল্টিমিডিয়া ক্লাসরুমের বিবরণ ও অবকাঠামো ব্যবস্থাপনা'
              : lockedTab === 'computer_labs'
                ? '💻 কম্পিউটার ল্যাবের বিবরণ ও অবকাঠামো ব্যবস্থাপনা'
                : '🏢 ভবনের বিস্তারিত তথ্য'}
          </h3>
          <p style={{ margin: '2px 0 0', fontSize: '12px', color: '#64748b' }}>
            {lockedTab === 'multimedia_classrooms'
              ? 'মাল্টিমিডিয়া কক্ষ, প্রজেক্টর/স্মার্ট টিভি, কম্পিউটার/ল্যাপটপ, যন্ত্রপাতি, আসবাবপত্র ও নতুন ফিচার এন্ট্রি ও সম্পাদনা (ভবনের বিস্তারিত তথ্যের সাথে সরাসরি যুক্ত)'
              : lockedTab === 'computer_labs'
                ? 'ল্যাব কক্ষ, কম্পিউটার/ল্যাপটপ, যন্ত্রপাতি, আসবাবপত্র ও নতুন ফিচার এন্ট্রি ও সম্পাদনা (ভবনের বিস্তারিত তথ্যের সাথে সরাসরি যুক্ত)'
                : 'ভবন, প্রধান শিক্ষকের অফিসরুম, শিক্ষক মিলনায়তন, ছাত্রী কমনরুম, শ্রেণিকক্ষ, বিজ্ঞানাগার, গ্রন্থাগার, কম্পিউটার ল্যাব, মাল্টিমিডিয়া ক্লাসরুম, অডিটোরিয়াম, ল্যাংগুয়েজ ক্লাব, স্টোররুম ও অন্যান্য রুমের সম্পূর্ণ তথ্য এন্ট্রি ও সম্পাদনা'}
          </p>
        </div>
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' }}>
          <PrintOrientationToggle value={printOrientation} onChange={setPrintOrientation} />
          <button type="button" className="btn mini" onClick={() => printEmisPadReport(cfg.title, `মোট এন্ট্রি: ${toBn(rows.length)} টি`, renderTablePrintHtml(cfg, rows, tab), isLandscape, ['computer_labs', 'multimedia_classrooms'].includes(tab) ? { interactiveResize: true, layoutKey: `${tab}_room` } : undefined)} style={{ background: '#0f172a', color: '#fff' }}>
            {lockedTab === 'multimedia_classrooms'
              ? '🖨️ ক্লাসরুম প্রতিবেদন প্রিন্ট / PDF'
              : lockedTab
                ? '🖨️ ল্যাব প্রতিবেদন প্রিন্ট / PDF'
                : '🖨️ বর্তমান ট্যাব প্রিন্ট'}
          </button>
          {!lockedTab && (
            <>
              <button type="button" className="btn mini" onClick={printAllTabsHtml} style={{ background: '#1e3a8a', color: '#fff' }}>📥 ১৩-ট্যাব পূর্ণাঙ্গ প্রিন্ট</button>
              <BuildingWisePrintBar bld={bld} selectedId={printBldId} onChangeId={setPrintBldId} landscape={isLandscape} />
            </>
          )}
          <button type="button" className="btn mini" onClick={onPreview} style={{ background: '#0284c7', color: '#fff' }}>👁️ প্রিভিউ</button>
          <button type="button" className="btn mini" onClick={onReset} style={{ background: '#f1f5f9', color: '#475569' }}>🔄 রিসেট</button>
          <button type="button" className="btn mini" onClick={() => commitDraft({ requireIfNew: false, persist: true })} style={{ background: '#059669', color: '#fff', fontWeight: 700 }}>💾 সংরক্ষণ</button>
        </div>
      </div>

      {!lockedTab && <SubTabBar tabs={BUILDING_TABS} activeKey={tab} onSelect={switchTab} />}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '10px', marginBottom: '14px' }}>
        {cfg.summarize(rows).map((s, idx) => <StatCard key={idx} {...s} />)}
      </div>

      {/* বিদ্যমান রেকর্ড সরাসরি এডিট বা নতুন যুক্ত করার দ্রুত নির্বাচন বার */}
      <div style={{ background: '#ecfdf5', border: '1px solid #a7f3d0', borderRadius: '8px', padding: '10px 12px', marginBottom: '12px', display: 'flex', flexWrap: 'wrap', gap: '6px', alignItems: 'center' }}>
        <span style={{ fontSize: '12px', fontWeight: 800, color: '#065f46', marginRight: '4px' }}>✏️ সম্পাদনার জন্য নির্বাচন করুন:</span>
        {rows.map((r, i) => {
          const isSel = editingId === r.id;
          const chipLabel = r.code || r.room_no || r.name || `#${toBn(i + 1)}`;
          const chipSub = r.room_name || r.assigned_class || r.name || r.room_type || r.lab_type || r.category || '';
          return (
            <button
              key={r.id || i}
              type="button"
              onClick={() => { setDraft({ ...JSON.parse(JSON.stringify(cfg.defaultItem)), ...JSON.parse(JSON.stringify(r)) }); setEditingId(r.id); setFeatDraft({ label: '', value: '', section: 'auto' }); }}
              style={{
                padding: '4px 10px',
                borderRadius: '6px',
                border: isSel ? '1.5px solid #047857' : '1px solid #cbd5e1',
                background: isSel ? '#047857' : '#ffffff',
                color: isSel ? '#ffffff' : '#1e293b',
                fontWeight: isSel ? 800 : 600,
                fontSize: '11.5px',
                cursor: 'pointer'
              }}
            >
              ✏️ {chipLabel}{chipSub && chipSub !== chipLabel ? ` (${chipSub.slice(0, 18)})` : ''}
            </button>
          );
        })}
        <button
          type="button"
          onClick={startNewItem}
          style={{
            padding: '4px 10px',
            borderRadius: '6px',
            border: !editingId ? '1.5px solid #0284c7' : '1px solid #93c5fd',
            background: !editingId ? '#0284c7' : '#eff6ff',
            color: !editingId ? '#ffffff' : '#1d4ed8',
            fontWeight: 800,
            fontSize: '11.5px',
            cursor: 'pointer'
          }}
        >
          {cfg.addLabel}
        </button>
      </div>

      <div style={{ background: '#f8fafc', padding: '14px', borderRadius: '10px', border: '1px solid #cbd5e1', marginBottom: '14px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', flexWrap: 'wrap', gap: '8px' }}>
          <h4 style={{ margin: 0, color: '#065f46', fontSize: '14px' }}>
            {editingId ? `✏️ তথ্য সম্পাদনা ও হালনাগাদ (${draft.code || draft.room_no || draft.name || 'নির্বাচিত রেকর্ড'})` : cfg.addLabel}
          </h4>
          {editingId && (
            <button type="button" className="btn mini" onClick={startNewItem} style={{ background: '#eff6ff', color: '#1d4ed8', fontWeight: 700 }}>{cfg.addLabel}</button>
          )}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '10px' }}>
          {cfg.fields.map(f => {
            if (cfg.allowFieldHide && Array.isArray(draft.hidden_fields) && draft.hidden_fields.includes(f.key)) {
              return null;
            }
            if (f.type === 'subtable') {
              return (
                <SubtableFieldEditor
                  key={`${tab}-${f.key}`}
                  field={f}
                  value={draft[f.key] || []}
                  onChange={nextVal => setDraft(prev => ({ ...prev, [f.key]: nextVal }))}
                  registerFlush={(fn) => { subFlushersRef.current[`${tab}:${f.key}`] = fn; }}
                />
              );
            }
            if (f.type === 'images') {
              const imgs = Array.isArray(draft[f.key]) ? draft[f.key] : [];
              return (
                <div key={f.key} style={{ gridColumn: '1 / -1', background: '#fff', padding: '10px 12px', borderRadius: '8px', border: '1px solid #cbd5e1' }}>
                  <label style={labelStyle}>{f.label}:</label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginTop: '4px' }}>
                    <input type="file" accept="image/*" multiple onChange={e => handleBuildingImageUpload(e.target.files, f.key)} />
                    <span style={{ color: '#dc2626', fontSize: '11.5px', fontWeight: 700 }}>ফাইলের সাইজ ৩০০ কিলোবাইট-এর কম হতে হবে! সর্বোচ্চ ৫টি ছবি! ({toBn(imgs.length)}/৫)</span>
                  </div>
                  {imgs.length > 0 && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '8px' }}>
                      {imgs.map((img, i) => (
                        <div key={i} style={{ position: 'relative' }}>
                          <img src={img.dataUrl || img} alt={img.name || 'building'} style={{ width: '88px', height: '64px', objectFit: 'cover', borderRadius: '6px', border: '1px solid #cbd5e1' }} />
                          <button type="button" onClick={() => setDraft(prev => ({ ...prev, [f.key]: imgs.filter((_, idx) => idx !== i) }))} style={{ position: 'absolute', top: '-6px', right: '-6px', background: '#dc2626', color: '#fff', border: 'none', borderRadius: '99px', width: '18px', height: '18px', fontSize: '11px', cursor: 'pointer' }}>×</button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            }
            if (f.type === 'multicheck') {
              const selected = Array.isArray(draft[f.key]) ? draft[f.key] : [];
              return (
                <div key={f.key} style={{ gridColumn: '1 / -1', background: '#fff', padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1' }}>
                  <label style={labelStyle}>{f.label}:</label>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px', marginTop: '4px' }}>
                    {f.options.map(opt => {
                      const checked = selected.includes(opt);
                      return (
                        <label key={opt} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '12.5px', fontWeight: 600, cursor: 'pointer' }}>
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={e => {
                              const next = e.target.checked ? [...selected, opt] : selected.filter(x => x !== opt);
                              setDraft({ ...draft, [f.key]: next });
                            }}
                          />
                          <span>{opt}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              );
            }
            const fieldBox = (
              <div key={f.key} style={f.fullWidth ? { gridColumn: '1 / -1' } : undefined}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '4px', marginBottom: '2px' }}>
                  <label style={{ ...labelStyle, marginBottom: 0, color: f.required ? '#991b1b' : '#334155' }}>
                    {f.label}{f.required ? ' *' : ''}:
                  </label>
                  {cfg.allowFieldHide && !f.required && (
                    <button
                      type="button"
                      onClick={() => hideDraftField(f.key)}
                      style={{ background: '#fee2e2', color: '#b91c1c', border: '1px solid #fca5a5', borderRadius: '4px', padding: '0 5px', fontSize: '10px', fontWeight: 700, cursor: 'pointer', lineHeight: 1.5 }}
                      title={`এই কক্ষে "${f.label}" না থাকলে মুছে দিন`}
                    >
                      🗑️ মুছুন
                    </button>
                  )}
                </div>
                {f.type === 'select' ? (
                  <select style={inputStyle} value={draft[f.key] ?? ''} onChange={e => setDraft({ ...draft, [f.key]: e.target.value })}>
                    {f.options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                  </select>
                ) : f.type === 'building_select' ? (() => {
                  const bldOpts = [...new Set(
                    (Array.isArray(bld.buildings) ? bld.buildings : [])
                      .map(b => {
                        const code = String(b?.code || '').trim();
                        const name = String(b?.name || '').trim();
                        if (code && name && code !== name) return `${code} — ${name}`;
                        return name || code;
                      })
                      .filter(Boolean)
                  )];
                  const curVal = String(draft[f.key] ?? '').trim();
                  const opts = curVal && !bldOpts.includes(curVal) ? [curVal, ...bldOpts] : bldOpts;
                  return (
                    <select style={inputStyle} value={draft[f.key] ?? ''} onChange={e => setDraft({ ...draft, [f.key]: e.target.value })}>
                      <option value="">{bldOpts.length ? '-- ভবন নির্বাচন করুন --' : '-- আগে ১নং ট্যাবে ভবন যুক্ত করুন --'}</option>
                      {opts.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                    </select>
                  );
                })() : f.type === 'combobox' ? (
                  <>
                    <input
                      type="text"
                      list={`dl-field-${tab}-${f.key}`}
                      placeholder={f.placeholder || 'লিখুন বা তালিকা থেকে বেছে নিন'}
                      style={inputStyle}
                      value={draft[f.key] ?? ''}
                      onChange={e => setDraft({ ...draft, [f.key]: e.target.value })}
                    />
                    <datalist id={`dl-field-${tab}-${f.key}`}>
                      {(f.options || []).map(opt => <option key={opt} value={opt} />)}
                    </datalist>
                  </>
                ) : (
                  <input
                    type={f.type === 'number' ? 'number' : 'text'}
                    placeholder={f.placeholder || ''}
                    style={inputStyle}
                    value={draft[f.key] ?? ''}
                    onChange={e => {
                      const val = f.type === 'number' ? Number(e.target.value) : e.target.value;
                      const next = { ...draft, [f.key]: val };
                      if (f.key === 'length_ft' || f.key === 'width_ft') {
                        const len = f.key === 'length_ft' ? val : toNum(draft.length_ft);
                        const wid = f.key === 'width_ft' ? val : toNum(draft.width_ft);
                        if (len > 0 && wid > 0) next.area_sqft = Math.round(len * wid);
                      }
                      setDraft(next);
                    }}
                  />
                )}
              </div>
            );
            if (placeExtraBeforeBuildingArea && f.key === 'area_sqft') {
              return (
                <React.Fragment key={f.key}>
                  {renderExtraFeatureInputs()}
                  {fieldBox}
                </React.Fragment>
              );
            }
            return fieldBox;
          })}
          {!placeExtraBeforeBuildingArea && renderExtraFeatureInputs()}
        </div>

        {cfg.allowFieldHide && Array.isArray(draft.hidden_fields) && draft.hidden_fields.length > 0 && (
          <div style={{ marginTop: '10px', background: '#fffbeb', border: '1px solid #fde68a', borderRadius: '8px', padding: '8px 10px', display: 'flex', flexWrap: 'wrap', gap: '6px', alignItems: 'center' }}>
            <span style={{ fontSize: '11.5px', fontWeight: 800, color: '#92400e' }}>মুছে ফেলা ফিচার (পুনরায় যুক্ত করতে ক্লিক করুন):</span>
            {draft.hidden_fields.map(fk => {
              const fObj = cfg.fields.find(x => x.key === fk);
              return (
                <button
                  key={fk}
                  type="button"
                  onClick={() => restoreDraftField(fk)}
                  style={{ background: '#ffffff', color: '#065f46', border: '1px solid #86efac', borderRadius: '6px', padding: '3px 8px', fontSize: '11px', fontWeight: 700, cursor: 'pointer' }}
                >
                  + {fObj?.label || fk}
                </button>
              );
            })}
          </div>
        )}

        {cfg.allowCustomFeatures && (
          <div style={{ marginTop: '12px', background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '8px', padding: '10px 12px' }}>
            <div style={{ fontWeight: 800, fontSize: '12.5px', color: '#065f46', marginBottom: '8px' }}>
              ➕ নতুন ফিচার / সরঞ্জাম যুক্ত করুন (যোগ করলে উপরের ফরমে যুক্ত হবে):
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: tab === 'buildings' ? '1fr 1fr auto' : '1fr 1fr 180px auto', gap: '8px' }}>
              <input
                type="text"
                placeholder="নতুন ফিচারের নাম"
                style={inputStyle}
                value={featDraft.label}
                onChange={e => { const v = e.target.value; setFeatDraft(prev => ({ ...prev, label: v })); }}
              />
              <input
                type="text"
                placeholder="সংখ্যা বা বিবরণ (যেমন: ১টি / হ্যাঁ / সচল)"
                style={inputStyle}
                value={featDraft.value}
                onChange={e => { const v = e.target.value; setFeatDraft(prev => ({ ...prev, value: v })); }}
              />
              {tab !== 'buildings' && (
                <select
                  style={inputStyle}
                  value={featDraft.section || 'auto'}
                  onChange={e => { const v = e.target.value; setFeatDraft(prev => ({ ...prev, section: v })); }}
                  title="প্রিন্ট টেবিলের কোন কলামে দেখাবেন"
                >
                  <option value="auto">স্বয়ংক্রিয় কলাম</option>
                  <option value="size">দৈর্ঘ্য × প্রস্থ (আয়তনের নিচে)</option>
                  <option value="furniture">আসবাবপত্র কলাম (উপরে)</option>
                  <option value="it">আইটি ও অবকাঠামো / যন্ত্রপাতি কলাম</option>
                  <option value="utilities">সুবিধা ও অতিরিক্ত কলাম</option>
                </select>
              )}
              <button
                type="button"
                onClick={addExtraFeature}
                style={{ background: '#047857', color: '#ffffff', border: 'none', borderRadius: '6px', padding: '7px 14px', fontWeight: 700, fontSize: '12px', cursor: 'pointer', whiteSpace: 'nowrap' }}
              >
                + নতুন ফিচার যুক্ত করুন
              </button>
            </div>
          </div>
        )}

        <div style={{ marginTop: '12px', display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
          <button type="button" onClick={handleAddOrUpdate} style={{ background: '#047857', color: '#ffffff', border: 'none', borderRadius: '6px', padding: '8px 18px', fontWeight: 800, fontSize: '12.5px', cursor: 'pointer' }}>
            {editingId ? '✓ পরিবর্তন তালিকাভুক্ত করুন ও রাখুন' : cfg.addLabel}
          </button>
          <button type="button" onClick={() => commitDraft({ requireIfNew: false, persist: true })} style={{ background: '#0284c7', color: '#ffffff', border: 'none', borderRadius: '6px', padding: '8px 18px', fontWeight: 800, fontSize: '12.5px', cursor: 'pointer' }}>
            💾 সরাসরি আপডেট ও সংরক্ষণ করুন
          </button>
        </div>
      </div>

      <div style={{ overflowX: 'auto', background: '#ffffff', borderRadius: '10px', border: '1px solid #cbd5e1', padding: '12px' }}>
        <table style={tableStyle}>
          <thead>
            <tr>
              <th style={{ ...thStyle, width: '38px', textAlign: 'center' }}>ক্রম</th>
              {cfg.columns.map(c => <th key={c.key} style={thStyle}>{c.label}</th>)}
              <th style={{ ...thStyle, width: '88px', textAlign: 'center' }}>অ্যাকশন</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={r.id || i} style={editingId === r.id ? { background: '#ecfdf5' } : undefined}>
                <td style={{ ...tdStyle, textAlign: 'center', fontWeight: 700 }}>{toBn(i + 1)}</td>
                {cfg.columns.map(c => {
                  const baseVal = c.render ? c.render(r) : (r[c.key] || '—');
                  const extraBadge = (!cfg.hasInlineExtraColumn && tab !== 'computer_labs' && c.key === cfg.columns[cfg.columns.length - 1]?.key && Array.isArray(r.extra_features) && r.extra_features.length > 0)
                    ? ` • [অতিরিক্ত: ${r.extra_features.map(ef => `${ef.label}: ${ef.value}`).join(', ')}]`
                    : '';
                  return <td key={c.key} style={tdStyle}>{baseVal}{extraBadge}</td>;
                })}
                <td style={{ ...tdStyle, textAlign: 'center', whiteSpace: 'nowrap' }}>
                  <button type="button" className="btn mini" onClick={() => { setDraft({ ...JSON.parse(JSON.stringify(cfg.defaultItem)), ...JSON.parse(JSON.stringify(r)) }); setEditingId(r.id); setFeatDraft({ label: '', value: '', section: 'auto' }); }} style={{ marginRight: '4px', background: '#eff6ff', color: '#1d4ed8', fontWeight: 700 }} title="সম্পাদনা">✏️ এডিট</button>
                  <button type="button" className="btn mini" onClick={() => handleDelete(r.id)} style={{ background: '#fee2e2', color: '#b91c1c', fontWeight: 700 }} title="মুছুন">🗑️ ডিলিট</button>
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

// ===========================================================================
// 3. Synced Standalone Lab & Multimedia Views (for Sports & Culture)
// ===========================================================================
function SyncedBuildingTabAdminSection({ lockedTab, listKey, entityLabel, onPreview, onToast, embedded = false }) {
  const [instData, setInstData] = useState(getStoredInstitutionData);
  const [resetVersion, setResetVersion] = useState(0);

  useEffect(() => {
    const onSync = (e) => {
      if (e?.detail && typeof e.detail === 'object') {
        setInstData(e.detail);
      } else {
        setInstData(getStoredInstitutionData());
      }
    };
    window.addEventListener('magra_institution_change', onSync);
    return () => window.removeEventListener('magra_institution_change', onSync);
  }, []);

  const handleChange = (nextBld) => {
    setInstData((prev) => ({ ...prev, building_details: nextBld }));
  };

  const handleSave = (committedBld) => {
    const freshInst = getStoredInstitutionData();
    const toSave = {
      ...freshInst,
      building_details: committedBld && typeof committedBld === 'object' ? committedBld : instData.building_details
    };
    setInstData(toSave);
    const ok = saveStoredInstitutionData(toSave);
    if (typeof onToast === 'function') {
      onToast(ok
        ? `✓ ${entityLabel} তথ্য সংরক্ষিত হয়েছে এবং ভবনের বিস্তারিত ও ভিউ পেজে সিঙ্ক হয়েছে!`
        : '❌ তথ্য সংরক্ষণে ত্রুটি দেখা দিয়েছে। মেমোরি খালি করে পুনরায় চেষ্টা করুন।');
    }
  };

  const handleReset = () => {
    if (!confirm(`আপনি কি ${entityLabel} তথ্য ডিফল্ট অবস্থায় ফিরিয়ে নিতে চান?`)) return;
    const freshInst = getStoredInstitutionData();
    const nextBld = {
      ...(freshInst.building_details || {}),
      [listKey]: JSON.parse(JSON.stringify(DEFAULT_INSTITUTION_DATA.building_details?.[listKey] || []))
    };
    const toSave = { ...freshInst, building_details: nextBld };
    setInstData(toSave);
    saveStoredInstitutionData(toSave);
    setResetVersion((v) => v + 1);
    if (typeof onToast === 'function') {
      onToast(`✓ ${entityLabel} তথ্য ডিফল্ট অবস্থায় ফিরিয়ে আনা হয়েছে।`);
    }
  };

  const inner = (
    <BuildingDetailsAdminSection
      key={resetVersion}
      lockedTab={lockedTab}
      data={instData.building_details}
      onChange={handleChange}
      onSave={handleSave}
      onReset={handleReset}
      onPreview={onPreview}
    />
  );

  if (embedded) return inner;

  return (
    <div style={{ background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '14px', padding: '16px', marginBottom: '20px', boxShadow: '0 4px 14px rgba(15, 118, 110, 0.06)' }}>
      {inner}
    </div>
  );
}

function SyncedBuildingTabPublicView({ lockedTab }) {
  const [instData, setInstData] = useState(getStoredInstitutionData);

  useEffect(() => {
    const onSync = (e) => {
      if (e?.detail && typeof e.detail === 'object') {
        setInstData(e.detail);
      } else {
        setInstData(getStoredInstitutionData());
      }
    };
    window.addEventListener('magra_institution_change', onSync);
    return () => window.removeEventListener('magra_institution_change', onSync);
  }, []);

  return <BuildingDetailsPublicView data={instData.building_details} lockedTab={lockedTab} />;
}

export function SyncedComputerLabAdminSection(props) {
  return <SyncedBuildingTabAdminSection {...props} lockedTab="computer_labs" listKey="computer_labs" entityLabel="কম্পিউটার ল্যাবের" />;
}

export function SyncedComputerLabPublicView() {
  return <SyncedBuildingTabPublicView lockedTab="computer_labs" />;
}

export function SyncedMultimediaClassroomAdminSection(props) {
  return <SyncedBuildingTabAdminSection {...props} lockedTab="multimedia_classrooms" listKey="multimedia_classrooms" entityLabel="মাল্টিমিডিয়া ক্লাসরুমের" />;
}

export function SyncedMultimediaClassroomPublicView() {
  return <SyncedBuildingTabPublicView lockedTab="multimedia_classrooms" />;
}

export function getSyncedMultimediaRoomsList(instData) {
  const rawList = instData?.building_details?.multimedia_classrooms;
  if (!Array.isArray(rawList) || rawList.length === 0) return [];
  return rawList.map((rm, idx) => {
    const extraParts = Array.isArray(rm.extra_features)
      ? rm.extra_features.map(ef => `${String(ef.label || 'ফিচার').replace(/[:ঃ]+\s*$/, '')}: ${ef.value || 'হ্যাঁ'}`)
      : [];
    const loc = rm.building_name ? ` (${rm.building_name}${rm.floor ? ', ' + rm.floor : ''})` : (rm.floor ? ` (${rm.floor})` : '');
    return {
      id: rm.id || `mmc-${idx + 1}`,
      room_no: rm.room_no || '',
      rawName: rm.name || 'মাল্টিমিডিয়া ক্লাসরুম',
      name: `${rm.room_no ? `কক্ষ ${rm.room_no} — ` : ''}${rm.name || 'মাল্টিমিডিয়া ক্লাসরুম'}${loc}`,
      projector: `প্রজেক্টর / স্মার্ট টিভি ${toBn(rm.projector_count ?? 0)}টি • ডেস্কটপ ${toBn(rm.desktop_count ?? 0)} • ল্যাপটপ ${toBn(rm.laptop_count ?? 0)} (সচল ${toBn(rm.active_devices ?? 0)})`,
      sound: `বোর্ড: ${rm.has_board || 'হ্যাঁ'} • মডেম ${toBn(rm.modem_count ?? 0)} • প্রিন্টার ${toBn(rm.printers_count ?? 0)}`,
      backup: `বিদ্যুৎ: ${rm.has_electricity || 'হ্যাঁ'} • IPS ${toBn(rm.ips_count ?? 0)} • ফ্যান ${toBn(rm.fan_count ?? 0)} • লাইট ${toBn(rm.light_count ?? 0)}`,
      capacity: `${rm.area_sqft ? `${toBn(rm.area_sqft)} ব.ফু.` : '—'} • ডেস্ক ${toBn(rm.desk_count ?? 0)} • চেয়ার ${toBn(rm.chair_count ?? 0)}`,
      status: rm.condition || 'উত্তম',
      incharge: rm.incharge || 'সিনিয়র শিক্ষক (আইসিটি / মাল্টিমিডিয়া)',
      projector_count: toNum(rm.projector_count),
      laptop_count: toNum(rm.laptop_count),
      desktop_count: toNum(rm.desktop_count),
      active_devices: toNum(rm.active_devices),
      extra_features: extraParts
    };
  });
}

/**
 * Shared official stock register print / PDF generator for Computer Lab (1st/2nd/3rd books).
 * Supports both A4 Portrait and A4 Landscape with in-toolbar and in-popup switching.
 */
export function openLabStockRegisterPrintWindow({
  allDevs = [],
  targetRegister = 'active',
  landscape = false,
  locationText = '',
  inchargeText = '',
  schoolSubExtra = '',
  includeFormalIntro = false
}) {
  const devs = Array.isArray(allDevs) ? allDevs : [];
  const targetDevs = devs.filter(d => (d.registerType || 'active') === targetRegister);
  const activeCount = devs.filter(d => (d.registerType || 'active') === 'active').length;
  const repairCount = devs.filter(d => d.registerType === 'repairable').length;
  const scrapCount = devs.filter(d => d.registerType === 'scrap').length;
  const totalCount = devs.length;

  const bookTitles = {
    active: {
      title: '১ম বুক: সচল ষ্টক রেজিষ্টার প্রতিবেদন (Active Equipment Register)',
      subject: 'কম্পিউটার ল্যাবের সকল সচল যন্ত্রপাতি ও ডিজিটাল সরঞ্জামাদির অফিশিয়াল স্টক রেজিস্টার বিবরণী পেশ প্রসঙ্গে।',
      badgeColor: '#059669',
      badgeBg: '#ecfdf5'
    },
    repairable: {
      title: '২য় বুক: মেরামতযোগ্য যন্ত্রপাতির ষ্টক রেজিষ্টার বিবরণী (Repairable Equipment Register)',
      subject: 'কম্পিউটার ল্যাবের ত্রুটিযুক্ত ও তাৎক্ষণিক মেরামতযোগ্য যন্ত্রপাতির বিবরণ, প্রাক্কলিত বাজেট ও সুপারিশ পেশ প্রসঙ্গে।',
      badgeColor: '#d97706',
      badgeBg: '#fffbeb'
    },
    scrap: {
      title: '৩য় বুক: অচল ও অমেরামতযোগ্য যন্ত্রপাতির স্থায়ী ষ্টক রেজিষ্টার (Condemned & Scrap Register)',
      subject: 'কম্পিউটার ল্যাবের স্থায়ীভাবে অচল, প্রযুক্তিগতভাবে বাতিল ও নিলামযোগ্য যন্ত্রপাতির চূড়ান্ত কন্ডেমনেশন রেজিস্টার প্রসঙ্গে।',
      badgeColor: '#dc2626',
      badgeBg: '#fef2f2'
    }
  };

  const currentMeta = bookTitles[targetRegister] || bookTitles.active;
  const memoNum = `মপাউবি/আইসিটি-ল্যাব/${String(targetRegister).toUpperCase()}/২০২৬/${Math.floor(100 + Math.random() * 900)}`;
  const todayBn = new Date().toLocaleDateString('bn-BD', { year: 'numeric', month: 'long', day: 'numeric' });
  const initialMode = landscape ? 'landscape' : 'portrait';
  const stockResizeBundle = buildInteractiveResizeBundle({
    layoutKey: `lab_stock_${targetRegister}`,
    initialMode,
    tableSelector: 'table.stock-register-table',
    defaultsByMode: { portrait: { padV: 5, fontPx: 9 }, landscape: { padV: 6, fontPx: 10.5 } }
  });

  const w = window.open('', '_blank', 'width=1100,height=850');
  if (!w) {
    alert('পপ-আপ উইন্ডো ব্লক করা রয়েছে। ব্রাউজারের পপ-আপ অনুমোদন করে পুনরায় চেষ্টা করুন।');
    return;
  }

  const tableRows = targetDevs.map((d, idx) => `
    <tr style="border-bottom: 1px solid #cbd5e1; page-break-inside: avoid; background: ${idx % 2 === 0 ? '#ffffff' : '#f8fafc'};">
      <td class="col-sl" style="text-align: center; font-weight: 700;">${idx + 1}</td>
      <td class="col-tag" style="font-weight: 800; color: #0f766e;">${escHtml(d.assetTag || 'MP-ICT-' + (idx + 1))}</td>
      <td>
        <div style="font-weight: 800; color: #0f172a;">${escHtml(d.name || 'ডিভাইস')}</div>
        <div style="font-size: 9.5px; color: #64748b;">${escHtml(d.model || '—')}</div>
      </td>
      <td style="font-weight: 700; color: #0369a1;">${escHtml(d.category || 'অন্যান্য')}</td>
      <td class="col-spec" style="color: #334155; line-height: 1.38;">
        ${d.deviceName ? `<div><b>Device name:</b> ${escHtml(d.deviceName)}</div>` : ''}
        ${d.cpu ? `<div><b>Processor:</b> ${escHtml(d.cpu)}</div>` : ''}
        ${d.ram || d.storage ? `<div><b>RAM / Storage:</b> ${escHtml(d.ram || '—')}${d.storage ? ` • ${escHtml(d.storage)}` : ''}</div>` : ''}
        ${d.systemType ? `<div><b>System type:</b> ${escHtml(d.systemType)}</div>` : ''}
        ${d.deviceId ? `<div><b>Device ID:</b> ${escHtml(d.deviceId)}</div>` : ''}
        ${d.productId ? `<div><b>Product ID:</b> ${escHtml(d.productId)}</div>` : ''}
        ${(d.osEdition || d.osVersion || d.osBuild || d.osInstalledOn) ? `<div><b>Windows:</b> ${escHtml([d.osEdition, d.osVersion ? `v${d.osVersion}` : '', d.osBuild ? `Build ${d.osBuild}` : '', d.osInstalledOn ? `Installed ${d.osInstalledOn}` : ''].filter(Boolean).join(' • '))}</div>` : ''}
        ${d.ip && d.ip !== 'N/A' ? `<div><b>IP:</b> ${escHtml(d.ip)}</div>` : ''}
      </td>
      <td style="color: #475569;">
        <div>${escHtml(d.source || '—')}</div>
        ${d.procurementYear ? `<div style="font-size: 9px; color: #94a3b8;">সাল: ${escHtml(d.procurementYear)}</div>` : ''}
      </td>
      <td style="font-weight: 600; color: #334155;">${escHtml(d.desk || 'ল্যাব রুম')}</td>
      <td>
        ${targetRegister === 'active' ? `
          <span style="display: inline-block; background: #ecfdf5; color: #065f46; padding: 2px 6px; border-radius: 4px; font-weight: 700; font-size: 9.5px;">● ${escHtml(d.condition || 'সক্রিয়')}</span>
        ` : targetRegister === 'repairable' ? `
          <div style="color: #b45309; font-weight: 700;">⚠️ ${escHtml(d.defectDetails || 'ত্রুটি বিদ্যমান')}</div>
          <div style="font-size: 9px; color: #64748b; margin-top: 2px;">প্রেরণ: ${escHtml(d.sentForRepairDate || '—')} • খরচ: ${escHtml(d.estimatedCost || '—')}</div>
          ${d.serviceCenter ? `<div style="font-size: 9px; color: #0284c7;">সার্ভিস: ${escHtml(d.serviceCenter)}</div>` : ''}
        ` : `
          <div style="color: #b91c1c; font-weight: 700;">🚫 ${escHtml(d.condemnReason || 'অচল')}</div>
          <div style="font-size: 9px; color: #64748b; margin-top: 2px;">তারিখ: ${escHtml(d.condemnDate || '—')}</div>
          <div style="font-size: 9px; color: #475569; font-weight: 600;">অবস্থা: ${escHtml(d.disposalStatus || 'সংরক্ষিত')}</div>
        `}
      </td>
    </tr>
  `).join('');

  const htmlContent = `<!DOCTYPE html>
<html lang="bn">
<head>
  <meta charset="utf-8">
  <title>${escHtml(currentMeta.title)} — মগড়া পালস্ ইউনিয়ন উচ্চ বিদ্যালয়</title>
  <style id="lab-page-orientation-style">
    @page { size: A4 ${initialMode}; margin: ${landscape ? '8mm 9mm 10mm 9mm' : '10mm 8mm 13mm 8mm'}; }
  </style>
  <style>
    body {
      font-family: 'Segoe UI', 'SutonnyMJ', 'Nikosh', 'SolaimanLipi', sans-serif;
      color: #0f172a;
      margin: 0;
      padding: 16px;
      background: #ffffff;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .no-print {
      background: #f0fdfa;
      border: 1px solid #99f6e4;
      padding: 10px 14px;
      border-radius: 8px;
      margin-bottom: 14px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 8px;
    }
    .btn-print {
      background: #0f766e;
      color: #ffffff;
      border: none;
      padding: 7px 14px;
      border-radius: 6px;
      font-weight: 800;
      font-size: 12px;
      cursor: pointer;
    }
    .btn-mode {
      border: 1px solid #cbd5e1;
      background: #ffffff;
      color: #0f172a;
      padding: 6px 11px;
      border-radius: 6px;
      font-weight: 700;
      font-size: 12px;
      cursor: pointer;
    }
    .btn-mode.active {
      background: #047857;
      color: #ffffff;
      border-color: #047857;
    }
    .header-box {
      text-align: center;
      border-bottom: 2px solid #0f766e;
      padding-bottom: 8px;
      margin-bottom: 12px;
    }
    .school-gov { font-size: 12px; color: #475569; font-weight: 700; letter-spacing: 0.5px; }
    .school-title { margin: 3px 0 2px; font-size: 22px; color: #0f766e; font-weight: 900; letter-spacing: 0.3px; }
    .school-sub { margin: 0 0 4px; font-size: 12px; color: #334155; }
    .lab-title-badge {
      display: inline-block;
      background: ${currentMeta.badgeBg};
      color: ${currentMeta.badgeColor};
      border: 1px solid ${currentMeta.badgeColor};
      padding: 3px 14px;
      border-radius: 20px;
      font-weight: 800;
      font-size: 12.5px;
      margin-top: 4px;
    }
    .meta-bar {
      display: flex;
      justify-content: space-between;
      font-size: 11.5px;
      color: #1e293b;
      margin-bottom: 8px;
      padding: 6px 8px;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 6px;
    }
    .subject-box {
      background: #ffffff;
      border-left: 3px solid #0f766e;
      padding: 6px 10px;
      margin-bottom: 10px;
      font-size: 11.5px;
      color: #1e293b;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 10.5px;
      margin-bottom: 12px;
    }
    th {
      background: #f1f5f9;
      border: 1px solid #cbd5e1;
      padding: 7px;
      font-weight: 800;
      color: #0f172a;
      text-align: left;
    }
    td {
      border: 1px solid #cbd5e1;
      padding: 6px 7px;
      vertical-align: top;
      overflow-wrap: anywhere;
      word-break: break-word;
    }
    body.mode-portrait table { table-layout: fixed; font-size: 9px; }
    body.mode-portrait th { padding: 5px 4px; font-size: 8.8px; }
    body.mode-portrait td { padding: 4.5px 4px; font-size: 8.8px; }
    body.mode-portrait:not(.has-table-col-resized) .th-sl { width: 24px !important; }
    body.mode-portrait:not(.has-table-col-resized) .th-tag { width: 68px !important; }
    body.mode-portrait:not(.has-table-col-resized) .th-cat { width: 58px !important; }
    body.mode-portrait:not(.has-table-col-resized) .th-src { width: 78px !important; }
    body.mode-portrait:not(.has-table-col-resized) .th-loc { width: 62px !important; }
    body.mode-portrait:not(.has-table-col-resized) .th-st { width: 72px !important; }
    .matrix-summary {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
      margin-bottom: 20px;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 6px;
      padding: 8px 12px;
      font-size: 11px;
    }
    .sig-row {
      display: flex;
      justify-content: space-between;
      margin-top: 48px;
      padding: 10px 20px 6px;
      page-break-inside: avoid;
      break-inside: avoid;
    }
    .sig-box {
      text-align: center;
      min-width: 190px;
      border-top: 1px dashed #64748b;
      padding-top: 6px;
      font-size: 11.5px;
      line-height: 1.4;
    }
    @media print {
      .no-print { display: none !important; }
      body { padding: 0; }
    }
    ${stockResizeBundle.styles}
  </style>
</head>
<body class="mode-${initialMode}">
  <div class="no-print">
    <span style="font-weight: 700; color: #0f766e; font-size: 12.5px;">
      🖨️ কম্পিউটার ল্যাব প্রিন্ট প্রিভিউ — কলাম ও রো ছোট-বড় করে তারপর প্রিন্ট করুন।
    </span>
    <div style="display: flex; gap: 6px; align-items: center; flex-wrap: wrap;">
      <button type="button" id="lab-btn-portrait" class="btn-mode ${!landscape ? 'active' : ''}" onclick="switchLabPrintMode('portrait')">▯ A4 Portrait</button>
      <button type="button" id="lab-btn-landscape" class="btn-mode ${landscape ? 'active' : ''}" onclick="switchLabPrintMode('landscape')">▭ A4 Landscape</button>
      <button type="button" class="btn-print" onclick="window.print()">🖨️ এখনই প্রিন্ট করুন / Save as PDF</button>
    </div>
    ${stockResizeBundle.controlsHtml}
  </div>

  <div class="header-box">
    <div class="school-gov">গণপ্রজাতন্ত্রী বাংলাদেশ সরকার অনুমোদিত • শিক্ষা ও তথ্য মন্ত্রণালয়</div>
    <h1 class="school-title">মগড়া পালস্ ইউনিয়ন উচ্চ বিদ্যালয়</h1>
    <div class="school-sub">পোস্ট: মগড়া, উপজেলা: কালিহাতী / টাঙ্গাইল সদর, জেলা: টাঙ্গাইল • স্থাপিত: ১৯৫৮ • EIIN: 114290${escHtml(schoolSubExtra)}</div>
    <div style="font-weight: 800; font-size: 13.5px; color: #0f766e; margin-top: 3px;">💻 আইসিটিডি ডিজিটাল ল্যাব ও কম্পিউটার সেন্টার${locationText ? ` (${escHtml(locationText)})` : ''}</div>
    ${inchargeText ? `<div style="font-size: 11.5px; color: #334155; margin-top: 2px;">দায়িত্বপ্রাপ্ত: ${escHtml(inchargeText)}</div>` : ''}
    <div class="lab-title-badge">${escHtml(currentMeta.title)}</div>
  </div>

  <div class="meta-bar">
    <div><b>স্মারক নংঃ</b> ${escHtml(memoNum)}</div>
    <div><b>প্রতিবেদনের তারিখ:</b> ${escHtml(todayBn)} খ্রি.</div>
  </div>

  <div class="subject-box">
    <div><b>বরাবর:</b> প্রধান শিক্ষক, মগড়া পালস্ ইউনিয়ন উচ্চ বিদ্যালয়, টাঙ্গাইল সদর, টাঙ্গাইল।</div>
    <div style="margin-top: 3px;"><b>বিষয়:</b> <span style="font-weight: 800;">${escHtml(currentMeta.subject)}</span></div>
    ${includeFormalIntro ? `
      <div style="margin-top: 3px; font-size: 11px; color: #475569;">
        মহোদয়, আপনার সদয় অবগতি ও প্রয়োজনীয় প্রাতিষ্ঠানিক কার্যক্রমের নিমিত্তে আমাদের বিদ্যালয়ের কম্পিউটার ল্যাব ও আইসিটি সেন্টারের হালনাগাদ সংরক্ষিত তথ্যের ভিত্তিতে প্রস্তুতকৃত বিবরণী ছক নিম্নে পেশ করা হলো:
      </div>
    ` : ''}
  </div>

  <table class="stock-register-table">
    <thead>
      <tr>
        <th class="th-sl" style="width: 30px; text-align: center;">ক্র.</th>
        <th class="th-tag" style="width: 92px;">Asset Tag ID</th>
        <th>যন্ত্রপাতির নাম ও মডেল</th>
        <th class="th-cat" style="width: 80px;">ক্যাটাগরি</th>
        <th>স্পেসিফিকেশন ও বিবরণ</th>
        <th class="th-src" style="width: 115px;">উৎস ও প্রাপ্তির সাল</th>
        <th class="th-loc" style="width: 82px;">অবস্থান</th>
        <th class="th-st" style="width: 125px;">বর্তমান অবস্থা / মন্তব্য</th>
      </tr>
    </thead>
    <tbody>
      ${tableRows || '<tr><td colspan="8" style="text-align: center; padding: 12px; color: #64748b;">এই রেজিস্টার বুকে কোনো তথ্য সংরক্ষিত নেই।</td></tr>'}
    </tbody>
  </table>

  <div class="matrix-summary">
    <div><b>সারসংক্ষেপ ট্যালি:</b> মোট রেজিস্টারভুক্ত যন্ত্রপাতি: <b>${totalCount}</b> টি</div>
    <div style="color: #059669;">🟢 সচল স্টক: <b>${activeCount}</b> টি</div>
    <div style="color: #d97706;">🟡 মেরামতযোগ্য স্টক: <b>${repairCount}</b> টি</div>
    <div style="color: #dc2626;">🔴 অচল ও স্ক্র্যাপ স্টক: <b>${scrapCount}</b> টি</div>
    <div style="margin-left: auto; color: #64748b;">এই পৃষ্ঠায় প্রদর্শিত: <b>${targetDevs.length}</b> টি</div>
  </div>

  <div class="sig-row">
    <div class="sig-box">
      <b>মুহাম্মদ আবুবকর সিদ্দিক</b><br>
      সহকারী শিক্ষক (তথ্য ও যোগাযোগ প্রযুক্তি)<br>
      ও ল্যাব ইনচার্জ<br>
      মগড়া পালস্ ইউনিয়ন উচ্চ বিদ্যালয়
    </div>
    <div class="sig-box">
      <b>প্রধান শিক্ষক</b><br>
      মগড়া পালস্ ইউনিয়ন উচ্চ বিদ্যালয়<br>
      টাঙ্গাইল সদর, টাঙ্গাইল।
    </div>
  </div>

  <script>
    ${stockResizeBundle.script}
    function switchLabPrintMode(mode) {
      var isLand = mode === 'landscape';
      document.body.className = 'mode-' + mode;
      var styleEl = document.getElementById('lab-page-orientation-style');
      if (styleEl) {
        styleEl.textContent = '@page { size: A4 ' + mode + '; margin: ' + (isLand ? '8mm 9mm 10mm 9mm' : '10mm 8mm 13mm 8mm') + '; }';
      }
      var bp = document.getElementById('lab-btn-portrait');
      var bl = document.getElementById('lab-btn-landscape');
      if (bp) bp.className = isLand ? 'btn-mode' : 'btn-mode active';
      if (bl) bl.className = isLand ? 'btn-mode active' : 'btn-mode';
      if (typeof loadSavedTableLayoutForMode === 'function') loadSavedTableLayoutForMode(mode);
    }
    window.onload = function() {
      if (typeof attachColumnResizers === 'function') attachColumnResizers();
      if (typeof loadSavedTableLayoutForMode === 'function') loadSavedTableLayoutForMode('${initialMode}');
    };
  </script>
</body>
</html>`;

  w.document.open();
  w.document.write(htmlContent);
  w.document.close();
}
