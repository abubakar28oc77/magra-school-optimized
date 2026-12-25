import React, { useState, useEffect, useMemo } from 'react';
import { requestApi } from './apiClient';
import {
  getStoredAcademicYears,
  getActiveAcademicYear,
  toBnDigitsYear,
  normalizeYearStr
} from './academicYearUtils';

/**
 * Unified 1-click Academic Year Switcher, Archive View & Quick-Add Bar
 * Reusable across Students, Admission, Attendance, Results, and Finance modules.
 */
export function AcademicYearSwitcherBar({
  selectedYear,
  onSelectYear,
  title = '📅 শিক্ষাবর্ষ অনুযায়ী তথ্য দেখুন (Session Switcher):',
  showAllOption = true,
  showSnapshotButton = true,
  onSaveSnapshot = null,
  style = {}
}) {
  const [academicYearsList, setAcademicYearsList] = useState(() => getStoredAcademicYears());
  const [showAddYearBox, setShowAddYearBox] = useState(false);
  const [newYearVal, setNewYearVal] = useState('');
  const [newYearTitle, setNewYearTitle] = useState('');
  const [actionMsg, setActionMsg] = useState('');

  useEffect(() => {
    const syncYears = () => {
      requestApi('/academic-years')
        .then(yrs => {
          if (Array.isArray(yrs) && yrs.length) setAcademicYearsList(yrs);
        })
        .catch(() => setAcademicYearsList(getStoredAcademicYears()));
    };
    syncYears();
    window.addEventListener('magra_academic_years_updated', syncYears);
    return () => window.removeEventListener('magra_academic_years_updated', syncYears);
  }, []);

  const activeCurrentYear = useMemo(() => getActiveAcademicYear(academicYearsList), [academicYearsList]);

  const showTempMsg = (txt) => {
    setActionMsg(txt);
    setTimeout(() => setActionMsg(''), 4000);
  };

  const handleQuickAddYear = async (e) => {
    e.preventDefault();
    const yr = normalizeYearStr(newYearVal, '');
    if (!yr || yr.length < 4) {
      showTempMsg('⚠️ সঠিক ৪ অঙ্কের শিক্ষাবর্ষ লিখুন (যেমন: 2031)');
      return;
    }
    try {
      await requestApi('/academic-years', {
        method: 'POST',
        body: JSON.stringify({
          year: yr,
          title_bn: newYearTitle.trim() || `${toBnDigitsYear(yr)} শিক্ষাবর্ষ`,
          status: 'active',
          remarks: 'নতুন যোগকৃত শিক্ষাবর্ষ'
        })
      });
      if (onSelectYear) onSelectYear(yr);
      setNewYearVal('');
      setNewYearTitle('');
      setShowAddYearBox(false);
      showTempMsg(`✓ "${toBnDigitsYear(yr)} শিক্ষাবর্ষ" তৈরি ও সক্রিয় করা হয়েছে!`);
    } catch (err) {
      showTempMsg('⚠️ ' + (err?.message || 'শিক্ষাবর্ষ তৈরি ব্যর্থ হয়েছে'));
    }
  };

  const handleSnapshotClick = async () => {
    const targetYr = selectedYear && selectedYear !== 'all' ? String(selectedYear) : activeCurrentYear;
    if (typeof onSaveSnapshot === 'function') {
      await onSaveSnapshot(targetYr, showTempMsg);
      return;
    }
    try {
      const res = await requestApi('/student-archives/snapshot', {
        method: 'POST',
        body: JSON.stringify({ academic_year: targetYr, replace_all: true })
      });
      showTempMsg(`✓ ${res?.message || `${toBnDigitsYear(targetYr)} শিক্ষাবর্ষের স্ন্যাপশট সংরক্ষিত হয়েছে!`}`);
    } catch (err) {
      showTempMsg('⚠️ ' + (err?.message || 'স্ন্যাপশট সংরক্ষণ ব্যর্থ হয়েছে'));
    }
  };

  const selStr = selectedYear !== undefined && selectedYear !== null ? String(selectedYear) : activeCurrentYear;

  return (
    <div
      className="no-print academic-year-switcher-bar"
      style={{
        background: 'linear-gradient(135deg, #f0fdf4 0%, #eff6ff 100%)',
        border: '1.5px solid #bfdbfe',
        borderRadius: '10px',
        padding: '10px 14px',
        marginBottom: '14px',
        ...style
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '9px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '7px', flexWrap: 'wrap', width: '100%' }}>
          <span style={{ fontWeight: 800, fontSize: '13px', color: '#0f172a', whiteSpace: 'nowrap' }}>{title}</span>
          {academicYearsList.map(ay => {
            const yr = String(ay.year);
            const selected = selStr === yr;
            return (
              <button
                key={ay.id || yr}
                type="button"
                onClick={() => onSelectYear && onSelectYear(yr)}
                style={{
                  padding: '5px 12px',
                  borderRadius: '999px',
                  border: selected ? '2px solid #047857' : '1px solid #cbd5e1',
                  background: selected ? '#047857' : '#ffffff',
                  color: selected ? '#ffffff' : '#1e293b',
                  fontWeight: selected ? 800 : 700,
                  fontSize: '12px',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  whiteSpace: 'nowrap',
                  boxShadow: selected ? '0 2px 6px rgba(4,120,87,0.22)' : 'none'
                }}
              >
                <span>{ay.title_bn || `${toBnDigitsYear(yr)} শিক্ষাবর্ষ`}</span>
                {ay.is_current && (
                  <span style={{
                    fontSize: '10px',
                    background: selected ? 'rgba(255,255,255,0.25)' : '#dcfce7',
                    color: selected ? '#ffffff' : '#166534',
                    padding: '1px 6px',
                    borderRadius: '8px'
                  }}>
                    চলমান
                  </span>
                )}
              </button>
            );
          })}
          {showAllOption && (
            <button
              type="button"
              onClick={() => onSelectYear && onSelectYear('all')}
              style={{
                padding: '5px 12px',
                borderRadius: '999px',
                border: selStr === 'all' ? '2px solid #1d4ed8' : '1px solid #cbd5e1',
                background: selStr === 'all' ? '#1d4ed8' : '#ffffff',
                color: selStr === 'all' ? '#ffffff' : '#334155',
                fontWeight: 700,
                fontSize: '12px',
                cursor: 'pointer',
                whiteSpace: 'nowrap'
              }}
            >
              সকল শিক্ষাবর্ষ
            </button>
          )}
        </div>

        <div className="academic-year-switcher-actions" style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
          <button
            type="button"
            className="mini"
            onClick={() => setShowAddYearBox(v => !v)}
            style={{
              background: '#ffffff',
              color: '#047857',
              border: '1px solid #16a34a',
              fontWeight: 700,
              padding: '5px 12px',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '12px',
              whiteSpace: 'nowrap'
            }}
          >
            + নতুন শিক্ষাবর্ষ
          </button>
          {showSnapshotButton && (
            <button
              type="button"
              className="mini"
              onClick={handleSnapshotClick}
              style={{
                background: '#0284c7',
                color: '#ffffff',
                border: 'none',
                fontWeight: 700,
                padding: '5px 12px',
                borderRadius: '8px',
                cursor: 'pointer',
                fontSize: '12px',
                whiteSpace: 'nowrap'
              }}
              title="বর্তমান শিক্ষাবর্ষের শ্রেণি-রোল ও রেকর্ড স্ন্যাপশট সংরক্ষণ করুন"
            >
              📸 স্ন্যাপশট সেভ
            </button>
          )}
        </div>
      </div>

      {selStr && selStr !== 'all' && selStr !== activeCurrentYear && (
        <div style={{
          fontSize: '12px',
          fontWeight: 700,
          color: '#92400e',
          background: '#fef3c7',
          border: '1px solid #fcd34d',
          borderRadius: '6px',
          padding: '5px 10px',
          marginTop: '8px'
        }}>
          📁 আর্কাইভ/সেশন ভিউ: <b>{toBnDigitsYear(selStr)} শিক্ষাবর্ষ</b>-এর সংরক্ষিত তথ্য ও রেকর্ড প্রদর্শিত হচ্ছে।
        </div>
      )}

      {actionMsg && (
        <div style={{
          fontSize: '12px',
          fontWeight: 700,
          color: '#065f46',
          background: '#dcfce7',
          border: '1px solid #86efac',
          borderRadius: '6px',
          padding: '5px 10px',
          marginTop: '8px'
        }}>
          {actionMsg}
        </div>
      )}

      {showAddYearBox && (
        <form
          onSubmit={handleQuickAddYear}
          style={{
            display: 'flex',
            gap: '8px',
            flexWrap: 'wrap',
            marginTop: '8px',
            alignItems: 'center',
            background: '#ffffff',
            padding: '8px 10px',
            borderRadius: '8px',
            border: '1px solid #cbd5e1'
          }}
        >
          <input
            type="text"
            placeholder="সাল (যেমন: 2031)"
            value={newYearVal}
            onChange={e => setNewYearVal(e.target.value)}
            style={{ maxWidth: '140px' }}
            required
          />
          <input
            type="text"
            placeholder="শিরোনাম (যেমন: ২০৩১ শিক্ষাবর্ষ)"
            value={newYearTitle}
            onChange={e => setNewYearTitle(e.target.value)}
            style={{ minWidth: '190px' }}
          />
          <button
            type="submit"
            className="mini"
            style={{
              background: '#16a34a',
              color: '#fff',
              fontWeight: 700,
              border: 'none',
              padding: '6px 14px',
              borderRadius: '6px',
              cursor: 'pointer'
            }}
          >
            ✓ যোগ করুন
          </button>
          <button type="button" className="mini" onClick={() => setShowAddYearBox(false)}>
            বাতিল
          </button>
        </form>
      )}
    </div>
  );
}
