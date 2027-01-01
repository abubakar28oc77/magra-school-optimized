import { getActiveAcademicYear, normalizeYearStr } from './academicYearUtils';
import { pushKeyToCloud } from './supabaseClient';

const STORAGE_KEY = 'magra_sports_culture_admin_v2';
const STORAGE_BY_YEAR_KEY = 'magra_sports_culture_by_year';
const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

export const CANONICAL_LAB_CATEGORIES = [
  'ল্যাপটপ',
  'ডেস্কটপ',
  'প্রিন্টার',
  'স্ক্যানার',
  'স্মার্ট টিভি',
  'প্রজেক্টর',
  'আইপিএস / ইউপিএস',
  'মনিটর',
  'নেটওয়ার্ক ইকুইপমেন্ট'
];

export function toBnCount(n) {
  return String(n ?? 0).replace(/\d/g, d => BN_DIGITS[Number(d)] ?? d);
}

export function parseFeatureCount(val) {
  if (val === null || val === undefined || val === '') return 0;
  if (typeof val === 'number') return Number.isFinite(val) && val > 0 ? Math.min(500, Math.round(val)) : 0;
  const raw = String(val).trim();
  if (!raw) return 0;
  if (/^(না|নেই|নাই|no|none|নাই)$/i.test(raw)) return 0;
  const en = raw.replace(/[০-৯]/g, d => String(BN_DIGITS.indexOf(d)));
  const m = en.match(/\d+/);
  if (m) {
    const parsed = parseInt(m[0], 10);
    return Number.isFinite(parsed) && parsed > 0 ? Math.min(500, parsed) : 0;
  }
  if (/^(হ্যাঁ|সচল|yes|active)$/i.test(raw)) return 1;
  return 0;
}

export function mapFeatureLabelToCategory(label) {
  const lbl = String(label || '').trim();
  if (!lbl) return '';
  if (/টেলিভিশন|টিভি|smart\s*tv/i.test(lbl)) return 'স্মার্ট টিভি';
  if (/স্ক্যানার|scanner/i.test(lbl)) return 'স্ক্যানার';
  if (/প্রজেক্টর|projector/i.test(lbl)) return 'প্রজেক্টর';
  if (/মনিটর|monitor/i.test(lbl)) return 'মনিটর';
  if (/ল্যাপটপ|laptop/i.test(lbl)) return 'ল্যাপটপ';
  if (/ডেস্কটপ|desktop/i.test(lbl)) return 'ডেস্কটপ';
  if (/প্রিন্টার|printer/i.test(lbl)) return 'প্রিন্টার';
  if (/আইপিএস|ইউপিএস|\bips\b|\bups\b/i.test(lbl)) return 'আইপিএস / ইউপিএস';
  if (/মডেম|রাউটার|সুইচ|নেটওয়ার্ক|modem|router/i.test(lbl)) return 'নেটওয়ার্ক ইকুইপমেন্ট';
  return lbl;
}

const CATEGORY_TAG_PREFIX = {
  'ল্যাপটপ': 'LP',
  'ডেস্কটপ': 'PC',
  'প্রিন্টার': 'PRN',
  'স্ক্যানার': 'SCN',
  'স্মার্ট টিভি': 'TV',
  'প্রজেক্টর': 'PRJ',
  'আইপিএস / ইউপিএস': 'UPS',
  'মনিটর': 'MON',
  'নেটওয়ার্ক ইকুইপমেন্ট': 'NET'
};

const KNOWN_LEGACY_MOCK_SPEC_MODELS = new Set([
  'HP ProDesk 400 G7 Microtower',
  'Dell OptiPlex 3080 Micro',
  'Acer TravelMate P214 Core i5',
  'HP ProBook 450 G8',
  'Dell Vostro 3510',
  'Lenovo ThinkPad E14 Gen 2',
  'HP 22f 21.5" Full HD IPS Display',
  'Walton 65" 4K UHD Smart Google TV',
  'Epson EB-685Wi Ultra Short Throw',
  'Canon imageCLASS LBP2900B',
  'HP LaserJet Pro MFP M126nw (Print/Scan/Copy)',
  'Canon CanoScan LiDE 300 2400x2400 dpi',
  'Santak Castle Online 5KVA UPS',
  'MikroTik Cloud Router Switch 24-Port 1Gbps',
  'ল্যাব ল্যাপটপ',
  'ল্যাব ডেস্কটপ পিসি',
  'নেটওয়ার্ক লেজার প্রিন্টার',
  'ফ্ল্যাটবেড স্ক্যানার',
  'ইন্টারেক্টিভ স্মার্ট টেলিভিশন',
  'মাল্টিমিডিয়া প্রজেক্টর',
  'অনলাইন ইউপিএস / আইপিএস',
  'এলইডি / আইপিএস মনিটর',
  'মডেম / রাউটার ও নেটওয়ার্ক সুইচ'
]);

const KNOWN_LEGACY_MOCK_ID_RE = /^(pc|lp|mon|tv|prj|prn|scn|ups|net|rep|scr)-\d{2}$/;

/**
 * Strip fake prefilled demo specs (Acer/HP/Dell/Intel/IP/mock source) from devices once,
 * keeping clean room/category slots ready for real school hardware entry.
 */
export function stripFakeLabDefaults(devices = [], computerLabs = []) {
  const list = Array.isArray(devices) ? devices : [];
  const cleanSlots = list.filter((d) => {
    if (!d || typeof d !== 'object') return false;
    // Remove legacy mock repair/scrap sample items
    if (/^(rep|scr)-\d{2}$/.test(String(d.id || ''))) return false;
    return true;
  }).map((d) => {
    const isMockId = KNOWN_LEGACY_MOCK_ID_RE.test(String(d.id || ''));
    const isAutoPlaceholder =
      Boolean(d.autoSyncedFromLab) &&
      (KNOWN_LEGACY_MOCK_SPEC_MODELS.has(String(d.model || '')) ||
        String(d.source || '') === 'বিদ্যালয় কম্পিউটার ল্যাব (১ম স্টক রেজিস্টার)');
    const isFakeDemoSpec = KNOWN_LEGACY_MOCK_SPEC_MODELS.has(String(d.model || ''));
    if (!isMockId && !isAutoPlaceholder && !isFakeDemoSpec) {
      return d;
    }
    return {
      ...d,
      model: '',
      cpu: '',
      ram: '',
      storage: '',
      deviceName: '',
      deviceId: '',
      productId: '',
      systemType: '',
      osEdition: '',
      osVersion: '',
      osInstalledOn: '',
      osBuild: '',
      ip: '',
      source: '',
      procurementYear: '',
      condition: (d.registerType || 'active') === 'active' ? 'সক্রিয়' : d.condition,
      autoSyncedFromLab: true
    };
  });
  return reconcileLabDevicesFromRooms(computerLabs, cleanSlots).devices;
}

/**
 * Return true for custom room metadata (capacity/dimensions/furniture/utilities)
 * that belongs in Building Details room info rather than the hardware Stock Register.
 */
export function isNonEquipmentLabFeature(ef) {
  if (!ef || !ef.label) return true;
  if (['size', 'furniture', 'utilities'].includes(ef.section)) return true;
  return /ধারণক্ষমতা|আসন|ক্ষেত্রফল|আয়তন|দৈর্ঘ্য|প্রস্থ|capacity|টেবিল|চেয়ার|সোফা|আলমারি|কেবিনেট|বেঞ্চ|ডেস্ক|তাক|র‍্যাক/i.test(String(ef.label));
}

/**
 * Extract desired per-category active equipment slots from Building Details `computer_labs`.
 */
export function extractDesiredLabEquipment(computerLabs = []) {
  const labs = Array.isArray(computerLabs) ? computerLabs : [];
  const slots = new Map(); // category -> [{ labLabel, labNo, displayName }]

  const addSlots = (category, count, labLabel, labNo, displayName) => {
    if (!category || count <= 0) return;
    if (!slots.has(category)) slots.set(category, []);
    const arr = slots.get(category);
    for (let i = 0; i < count; i++) {
      arr.push({ labLabel, labNo, displayName: displayName || category });
    }
  };

  labs.forEach((lab, labIdx) => {
    if (!lab || typeof lab !== 'object') return;
    const hidden = new Set(Array.isArray(lab.hidden_fields) ? lab.hidden_fields : []);
    const labNo = String(lab.room_no || (labIdx + 1)).trim();
    const labLabel = `${lab.room_no ? 'কক্ষ ' + lab.room_no + ' — ' : ''}${lab.name || 'কম্পিউটার ল্যাব'}`;

    if (!hidden.has('laptop_count')) addSlots('ল্যাপটপ', parseFeatureCount(lab.laptop_count), labLabel, labNo, 'কম্পিউটার ল্যাব ল্যাপটপ');
    if (!hidden.has('desktop_count')) addSlots('ডেস্কটপ', parseFeatureCount(lab.desktop_count), labLabel, labNo, 'কম্পিউটার ল্যাব ডেস্কটপ');
    if (!hidden.has('printers_count')) addSlots('প্রিন্টার', parseFeatureCount(lab.printers_count), labLabel, labNo, 'ল্যাব প্রিন্টার');
    if (!hidden.has('ips_count')) addSlots('আইপিএস / ইউপিএস', parseFeatureCount(lab.ips_count), labLabel, labNo, 'ল্যাব আইপিএস / ইউপিএস');
    if (!hidden.has('modem_count')) addSlots('নেটওয়ার্ক ইকুইপমেন্ট', parseFeatureCount(lab.modem_count), labLabel, labNo, 'মডেম / নেটওয়ার্ক ইকুইপমেন্ট');

    if (Array.isArray(lab.extra_features)) {
      lab.extra_features.forEach((ef) => {
        if (isNonEquipmentLabFeature(ef)) return;
        const cnt = parseFeatureCount(ef.value);
        if (cnt <= 0) return;
        const cat = mapFeatureLabelToCategory(ef.label);
        addSlots(cat, cnt, labLabel, labNo, ef.label.trim());
      });
    }
  });

  return slots;
}

/**
 * Reconcile 1st Stock Register (`registerType === 'active'`) with `building_details.computer_labs`.
 * Preserves existing `repairable` (2nd book) and `scrap` (3rd book) items untouched.
 */
export function reconcileLabDevicesFromRooms(computerLabs, currentDevices = []) {
  const existing = Array.isArray(currentDevices) ? currentDevices : [];
  const desiredSlots = extractDesiredLabEquipment(computerLabs);

  const trackedCategories = new Set([
    ...CANONICAL_LAB_CATEGORIES,
    ...desiredSlots.keys(),
    ...existing.filter(d => (d.registerType || 'active') === 'active' && d.autoSyncedFromLab).map(d => d.category)
  ]);

  const activeByCat = new Map();
  const nonActiveItems = [];
  const untrackedActiveItems = [];

  existing.forEach((dev) => {
    const regType = dev?.registerType || 'active';
    if (regType !== 'active') {
      nonActiveItems.push(dev);
      return;
    }
    const cat = dev.category || 'অন্যান্য';
    if (!trackedCategories.has(cat)) {
      untrackedActiveItems.push(dev);
      return;
    }
    if (!activeByCat.has(cat)) activeByCat.set(cat, []);
    activeByCat.get(cat).push(dev);
  });

  const nextActiveItems = [];
  let changed = false;

  const orderedCategories = [
    ...CANONICAL_LAB_CATEGORIES,
    ...[...desiredSlots.keys()].filter(c => !CANONICAL_LAB_CATEGORIES.includes(c))
  ];

  orderedCategories.forEach((cat) => {
    const want = desiredSlots.get(cat) || [];
    const curList = activeByCat.get(cat) || [];
    if (curList.length !== want.length) changed = true;

    for (let i = 0; i < want.length; i++) {
      const slot = want[i];
      const numStr = String(i + 1).padStart(2, '0');
      const prefix = CATEGORY_TAG_PREFIX[cat] || 'EQP';
      if (i < curList.length) {
        const prev = curList[i];
        const nextDesk = prev.autoSyncedFromLab ? slot.labLabel : (prev.desk || slot.labLabel);
        const isCleanPlaceholder =
          prev.autoSyncedFromLab &&
          !prev.model && !prev.cpu && !prev.ram && !prev.storage && !prev.source &&
          !prev.deviceName && !prev.deviceId && !prev.productId && !prev.systemType &&
          !prev.osEdition && !prev.osVersion && !prev.osInstalledOn && !prev.osBuild;
        const nextTag = isCleanPlaceholder ? `MP-LAB${slot.labNo}-${prefix}-${numStr}` : prev.assetTag;
        const nextName = isCleanPlaceholder ? `${slot.displayName} #${toBnCount(numStr)}` : prev.name;
        if (nextDesk !== prev.desk || nextTag !== prev.assetTag || nextName !== prev.name) changed = true;
        nextActiveItems.push({ ...prev, assetTag: nextTag, name: nextName, desk: nextDesk });
      } else {
        nextActiveItems.push({
          id: `sync-${prefix.toLowerCase()}-${slot.labNo}-${i + 1}-${Date.now().toString(36)}`,
          assetTag: `MP-LAB${slot.labNo}-${prefix}-${numStr}`,
          name: `${slot.displayName} #${toBnCount(numStr)}`,
          category: cat,
          model: '',
          cpu: '',
          ram: '',
          storage: '',
          deviceName: '',
          deviceId: '',
          productId: '',
          systemType: '',
          osEdition: '',
          osVersion: '',
          osInstalledOn: '',
          osBuild: '',
          source: '',
          procurementYear: '',
          condition: 'সক্রিয়',
          ip: '',
          desk: slot.labLabel,
          registerType: 'active',
          autoSyncedFromLab: true
        });
      }
    }
  });

  return {
    devices: [...nextActiveItems, ...untrackedActiveItems, ...nonActiveItems],
    changed
  };
}

/**
 * Persist reconciled 1st Book Stock Register devices from `building_details.computer_labs`
 * into Sports & Culture storage (`magra_sports_culture_admin_v2` & `magra_sports_culture_by_year`).
 */
export function syncComputerLabsToStockStorage(computerLabs) {
  if (typeof window === 'undefined' || !Array.isArray(computerLabs)) return null;
  try {
    const activeYr = getActiveAcademicYear();
    const rawMap = localStorage.getItem(STORAGE_BY_YEAR_KEY);
    const map = rawMap ? JSON.parse(rawMap) : {};
    const rawV2 = localStorage.getItem(STORAGE_KEY);
    const v2 = rawV2 ? JSON.parse(rawV2) : null;

    const currentYearData = (map && map[activeYr]) ? map[activeYr] : v2;
    const existingDevices = Array.isArray(currentYearData?.lab?.devices) ? currentYearData.lab.devices : null;
    if (!currentYearData) {
      // Write a lightweight override map entry so SportsCultureAdminEngine loads reconciled devices immediately
      localStorage.setItem('magra_lab_pending_infra_sync', JSON.stringify(computerLabs));
      window.dispatchEvent(new CustomEvent('magra_lab_stock_changed', { detail: { computerLabs } }));
      return null;
    }

    const nextDevices = !currentYearData.lab?.cleanedFakeSpecsV2
      ? stripFakeLabDefaults(existingDevices || [], computerLabs)
      : reconcileLabDevicesFromRooms(computerLabs, existingDevices || []).devices;
    const updatedYearData = {
      ...currentYearData,
      lab: {
        ...(currentYearData.lab || {}),
        devices: nextDevices,
        syncedWithComputerLabs: true,
        cleanedFakeSpecsV2: true
      }
    };

    const nextMap = (map && typeof map === 'object') ? { ...map, [activeYr]: updatedYearData } : { [activeYr]: updatedYearData };
    localStorage.setItem(STORAGE_BY_YEAR_KEY, JSON.stringify(nextMap));
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedYearData));
    pushKeyToCloud(STORAGE_BY_YEAR_KEY, nextMap);
    pushKeyToCloud(STORAGE_KEY, updatedYearData);
    window.dispatchEvent(new CustomEvent('magra_lab_stock_changed', { detail: { updatedData: updatedYearData } }));
    return updatedYearData;
  } catch (e) {
    console.warn('Lab stock auto-sync warning:', e);
    return null;
  }
}

/**
 * Push manual 1st Stock Register edits back to `building_details.computer_labs[0]`.
 */
export function buildUpdatedComputerLabsFromDevices(computerLabs, allDevices) {
  const labs = Array.isArray(computerLabs) ? [...computerLabs] : [];
  if (!labs.length) return labs;
  const activeOnly = (Array.isArray(allDevices) ? allDevices : []).filter(d => (d?.registerType || 'active') === 'active');

  const countCat = (cat) => activeOnly.filter(d => d.category === cat).length;
  const desktopCnt = countCat('ডেস্কটপ');
  const laptopCnt = countCat('ল্যাপটপ');
  const printerCnt = countCat('প্রিন্টার');
  const ipsCnt = countCat('আইপিএস / ইউপিএস');
  const modemCnt = countCat('নেটওয়ার্ক ইকুইপমেন্ট');

  const target = { ...labs[0] };
  const hidden = new Set(Array.isArray(target.hidden_fields) ? target.hidden_fields : []);

  if (!hidden.has('desktop_count') || desktopCnt > 0) target.desktop_count = desktopCnt;
  if (!hidden.has('laptop_count') || laptopCnt > 0) target.laptop_count = laptopCnt;
  target.active_devices = desktopCnt + laptopCnt;
  if (!hidden.has('printers_count') || printerCnt > 0) target.printers_count = printerCnt;
  if (!hidden.has('ips_count') || ipsCnt > 0) target.ips_count = ipsCnt;
  if (!hidden.has('modem_count') || modemCnt > 0) target.modem_count = modemCnt;

  if (desktopCnt > 0) target.hidden_fields = (target.hidden_fields || []).filter(k => k !== 'desktop_count');
  if (laptopCnt > 0) target.hidden_fields = (target.hidden_fields || []).filter(k => k !== 'laptop_count');
  if (printerCnt > 0) target.hidden_fields = (target.hidden_fields || []).filter(k => k !== 'printers_count');
  if (ipsCnt > 0) target.hidden_fields = (target.hidden_fields || []).filter(k => k !== 'ips_count');
  if (modemCnt > 0) target.hidden_fields = (target.hidden_fields || []).filter(k => k !== 'modem_count');

  const handledBase = new Set(['ডেস্কটপ', 'ল্যাপটপ', 'প্রিন্টার', 'আইপিএস / ইউপিএস', 'নেটওয়ার্ক ইকুইপমেন্ট']);
  const extraCats = [...new Set(activeOnly.map(d => d.category).filter(c => c && !handledBase.has(c)))];
  const existingExtras = Array.isArray(target.extra_features) ? [...target.extra_features] : [];

  const nextExtras = [];
  // Keep non-numeric / non-equipment extras if any, update mapped equipment extras, append new dynamic ones
  const handledExtraCats = new Set();
  existingExtras.forEach((ef) => {
    const prevNum = parseFeatureCount(ef.value);
    if (isNonEquipmentLabFeature(ef) || prevNum <= 0) {
      nextExtras.push(ef);
      return;
    }
    const mapped = mapFeatureLabelToCategory(ef.label);
    const cnt = countCat(mapped);
    handledExtraCats.add(mapped);
    if (cnt > 0) {
      nextExtras.push(cnt === prevNum ? ef : { ...ef, value: String(cnt).padStart(2, '0') });
    }
  });
  extraCats.forEach((cat) => {
    if (!handledExtraCats.has(cat)) {
      const cnt = countCat(cat);
      if (cnt > 0) {
        nextExtras.push({
          id: `ef-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
          label: cat,
          value: String(cnt).padStart(2, '0')
        });
      }
    }
  });

  target.extra_features = nextExtras;
  labs[0] = target;
  return labs;
}

export function getAllEquipmentCategories(devices = []) {
  const seen = new Set(CANONICAL_LAB_CATEGORIES);
  (Array.isArray(devices) ? devices : []).forEach((d) => {
    if (d?.category) seen.add(d.category);
  });
  return [...seen];
}
