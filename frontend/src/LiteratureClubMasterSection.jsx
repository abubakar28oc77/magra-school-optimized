import React, { useState, useEffect, useRef } from 'react';
import {
  MOCK_TEACHERS,
  MOCK_STUDENTS,
  PHOTO_HEAD_TEACHER,
  PHOTO_PRESIDENT,
  getTeacherPhoto,
  getLeadershipData
} from './mockData';
import { ClubCompetitionEngine } from './ClubCompetitionEngine';
import { SCHOOL_PAD_HEADER_HTML, SCHOOL_PAD_STYLES } from './schoolPadHeader';
import {
  ClubStudentEntryPicker,
  toBn,
  getClubSectionOptionsForClass,
  formatTeacherDesignationForClub,
  stripJudgeOrdinal,
  loadStudentsForClub,
  buildClubPrintSignatures,
  buildClubPrintDocumentHtml,
  openClubPrintWindow
} from './ClubStudentEntryPicker';

import {
  LIT_PANEL_KEY,
  LIT_EXEC_KEY,
  LIT_MEMBERSHIPS_KEY,
  LIT_SUBMISSIONS_KEY,
  LIT_OBJECTIVES_KEY,
  LIT_QUARTERLY_KEY,
  LIT_MONTHLY_KEY,
  DEFAULT_PANEL,
  DEFAULT_EXEC,
  DEFAULT_KISHALAYA_ITEMS,
  DEFAULT_LIT_OBJECTIVES,
  DEFAULT_LIT_QUARTERLY,
  DEFAULT_LIT_MONTHLY
} from './clubs/literature/literatureData';

export function LiteratureClubMasterSection({
  teachers = [],
  dynamicContent = [],
  onBackToHub,
  initialTab = 'identity'
}) {
  const mapInitialTab = (tab) => {
    if (!tab) return 'identity';
    if (tab === 'overview') return 'identity';
    if (tab === 'advisors') return 'coordinators';
    if (tab === 'competitions') return 'competitions';
    if (tab === 'kisholoy') return 'showcase';
    if (tab === 'calendar') return 'programs';
    if (tab === 'gallery') return 'achievements';
    if (tab === 'apply') return 'membership';
    if (tab === 'write') return 'submission';
    return tab;
  };

  // Active feature tab: default 'identity' (ক্লাব পরিচিতি)
  const [litTab, setLitTab] = useState(() => mapInitialTab(initialTab));

  useEffect(() => {
    if (initialTab) {
      setLitTab(mapInitialTab(initialTab));
    }
  }, [initialTab]);

  // Teachers Fallback
  const activeTeachers = teachers && teachers.length ? teachers : MOCK_TEACHERS;

  // Teacher Photo Resolver (pulls direct raster photo from teacher entry form or IDB custom vault)
  const getResolvedTeacherPhoto = (teacherId, teacherName) => {
    if (!activeTeachers || !activeTeachers.length) return getTeacherPhoto(null);
    let found = null;
    if (teacherId) {
      found = activeTeachers.find(t =>
        t && (
          String(t.id) === String(teacherId) ||
          String(t.teacher_id) === String(teacherId) ||
          String(t.employee_id) === String(teacherId)
        )
      );
    }
    if (!found && teacherName) {
      const cleanName = String(teacherName).trim().toLowerCase();
      found = activeTeachers.find(t => {
        if (!t) return false;
        const bn = (t.name_bn || '').trim().toLowerCase();
        const en = (t.name_en || t.name || '').trim().toLowerCase();
        return bn === cleanName || en === cleanName || cleanName.includes(bn) || (bn && bn.includes(cleanName));
      });
    }
    if (!found && typeof teacherId === 'object' && teacherId !== null) {
      found = teacherId;
    }
    return getTeacherPhoto(found);
  };

  const leadershipInfo = getLeadershipData(undefined, activeTeachers);
  const resolvedPresidentPhoto = leadershipInfo.president?.photo || PHOTO_PRESIDENT;
  const resolvedHeadPhoto = leadershipInfo.head?.photo || PHOTO_HEAD_TEACHER;

  const normalizeLitPanelData = (rawPanel) => {
    const base = rawPanel || DEFAULT_PANEL;
    return {
      ...base,
      coordinators: (base.coordinators || DEFAULT_PANEL.coordinators).map((c) => ({
        ...c,
        designation: formatTeacherDesignationForClub(c, activeTeachers)
      })),
      chiefJudge: base.chiefJudge
        ? {
            ...base.chiefJudge,
            designation: formatTeacherDesignationForClub(base.chiefJudge, activeTeachers),
            role: stripJudgeOrdinal(base.chiefJudge.role, 'প্রধান বিচারক')
          }
        : DEFAULT_PANEL.chiefJudge,
      judge1: base.judge1
        ? {
            ...base.judge1,
            designation: formatTeacherDesignationForClub(base.judge1, activeTeachers),
            role: stripJudgeOrdinal(base.judge1.role)
          }
        : DEFAULT_PANEL.judge1,
      judge2: base.judge2
        ? {
            ...base.judge2,
            designation: formatTeacherDesignationForClub(base.judge2, activeTeachers),
            role: stripJudgeOrdinal(base.judge2.role)
          }
        : DEFAULT_PANEL.judge2
    };
  };

  // Students List from Student Entry Store
  const [allStudents, setAllStudents] = useState([]);
  useEffect(() => {
    setAllStudents(loadStudentsForClub(MOCK_STUDENTS));
  }, []);

  // Objectives State (Editable / Deletable / Addable)
  const [objectives, setObjectives] = useState(() => {
    try {
      const raw = localStorage.getItem(LIT_OBJECTIVES_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {}
    return DEFAULT_LIT_OBJECTIVES;
  });

  const persistObjectives = (updated) => {
    try {
      localStorage.setItem(LIT_OBJECTIVES_KEY, JSON.stringify(updated));
    } catch {}
  };

  const [editingObjective, setEditingObjective] = useState(null);
  const [objectiveEditForm, setObjectiveEditForm] = useState({ id: '', icon: '🎯', title: '', text: '' });

  // Quarterly Plans & Monthly Calendar State
  const [quarterlyPlans, setQuarterlyPlans] = useState(() => {
    try {
      const raw = localStorage.getItem(LIT_QUARTERLY_KEY);
      if (raw) return JSON.parse(raw);
    } catch {}
    return DEFAULT_LIT_QUARTERLY;
  });

  const persistQuarterlyPlans = (updated) => {
    try {
      localStorage.setItem(LIT_QUARTERLY_KEY, JSON.stringify(updated));
    } catch {}
  };

  const [editingQuarter, setEditingQuarter] = useState(null);
  const [quarterEditForm, setQuarterEditForm] = useState({ id: '', quarter: '', title: '', color: '#059669', itemsText: '' });

  const [monthlyCalendar, setMonthlyCalendar] = useState(() => {
    try {
      const raw = localStorage.getItem(LIT_MONTHLY_KEY);
      if (raw) return JSON.parse(raw);
    } catch {}
    return DEFAULT_LIT_MONTHLY;
  });

  const persistMonthlyCalendar = (updated) => {
    try {
      localStorage.setItem(LIT_MONTHLY_KEY, JSON.stringify(updated));
    } catch {}
  };

  const [editingMonth, setEditingMonth] = useState(null);
  const [monthEditForm, setMonthEditForm] = useState({ id: '', month: '', title: '', date: '', tag: 'সাহিত্য আসর', coordinator: '' });

  // Inline Core Post Assignment State
  const [inlinePostKey, setInlinePostKey] = useState('president');
  const [inlinePostName, setInlinePostName] = useState('');
  const [inlinePostClass, setInlinePostClass] = useState('১০ম');
  const [inlinePostSection, setInlinePostSection] = useState('বিজ্ঞান');
  const [inlinePostRoll, setInlinePostRoll] = useState('');
  const [inlinePostPhone, setInlinePostPhone] = useState('');

  // Panel State (Coordinators & Judges)
  const [panelData, setPanelData] = useState(() => {
    try {
      const raw = localStorage.getItem(LIT_PANEL_KEY);
      if (raw) return normalizeLitPanelData(JSON.parse(raw));
    } catch {}
    return normalizeLitPanelData(DEFAULT_PANEL);
  });

  // Executive Committee State
  const [execData, setExecData] = useState(() => {
    try {
      const raw = localStorage.getItem(LIT_EXEC_KEY);
      if (raw) return JSON.parse(raw);
    } catch {}
    return DEFAULT_EXEC;
  });

  // Coordinator Add Form
  const [newCoordTeacherId, setNewCoordTeacherId] = useState(activeTeachers[0]?.id || activeTeachers[0]?.employee_id || 'T01');
  const [newCoordRole, setNewCoordRole] = useState('সহকারী সমন্বয়ক (বাংলা সাহিত্য)');

  // Member Add Form (Executive)
  const [newMemberName, setNewMemberName] = useState('');
  const [newMemberClass, setNewMemberClass] = useState('৮ম');
  const [newMemberSection, setNewMemberSection] = useState('শাখা ক');
  const [newMemberRoll, setNewMemberRoll] = useState('');

  // Editing Executive Post Modal
  const [editingExecPost, setEditingExecPost] = useState(null); // 'president' | 'vicePresident' etc.
  const [execEditForm, setExecEditForm] = useState({ name: '', class: '', section: '', roll: '', phone: '' });

  // Editing General Executive Member Modal
  const [editingExecMember, setEditingExecMember] = useState(null);
  const [memberEditForm, setMemberEditForm] = useState({ id: '', name: '', class: '', section: '', roll: '' });

  const getSectionOptionsForClass = (cls) => {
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

  const handleMemberClassChange = (cls) => {
    setNewMemberClass(cls);
    if (cls === '৯ম' || cls === '১০ম') {
      if (!['বিজ্ঞান', 'মানবিক', 'ব্যবসায় শিক্ষা'].includes(newMemberSection)) {
        setNewMemberSection('বিজ্ঞান');
      }
    } else {
      if (!['শাখা ক', 'শাখা খ', 'সাধারণ'].includes(newMemberSection)) {
        setNewMemberSection('শাখা ক');
      }
    }
  };

  // Membership Application Form State
  const [memberForm, setMemberForm] = useState({
    student_name: '',
    class_name: '৯',
    roll_no: '',
    department: 'বিজ্ঞান',
    mobile: '',
    interests: 'কবিতা ও দেয়াল পত্রিকা'
  });
  const [memberReceipt, setMemberReceipt] = useState(null);

  // Writing Submission Form State
  const [writeForm, setWriteForm] = useState({
    student_name: '',
    class_name: '৯',
    section: 'বিজ্ঞান',
    department: 'বিজ্ঞান',
    roll_no: '',
    mobile: '',
    type: 'poem',
    title: '',
    content: '',
    file_name: '',
    file_size: '',
    file_type: '',
    file_data: ''
  });
  const [writeReceipt, setWriteReceipt] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const writeFileInputRef = useRef(null);

  // Kishalaya Wall Magazine State
  const [readingItem, setReadingItem] = useState(null);
  const [toastMsg, setToastMsg] = useState('');

  // Save Panel Data
  const persistPanel = (data) => {
    try {
      localStorage.setItem(LIT_PANEL_KEY, JSON.stringify(data));
      setToastMsg('সমন্বয়ক ও বিচারক প্যানেলের তথ্য সফলভাবে সংরক্ষিত হয়েছে!');
      setTimeout(() => setToastMsg(''), 3500);
    } catch {}
  };

  // Save Exec Data
  const persistExec = (data) => {
    try {
      localStorage.setItem(LIT_EXEC_KEY, JSON.stringify(data));
      setToastMsg('কার্যনির্বাহী পরিষদের তথ্য সফলভাবে সংরক্ষিত হয়েছে!');
      setTimeout(() => setToastMsg(''), 3500);
    } catch {}
  };

  // Add Coordinator
  const handleAddCoordinator = (e) => {
    e.preventDefault();
    const t = activeTeachers.find(x => (x.id === newCoordTeacherId || x.employee_id === newCoordTeacherId)) || activeTeachers[0];
    const newCoord = {
      id: 'coord-' + Date.now(),
      teacherId: t.id || t.employee_id,
      name: t.name_bn || t.name_en,
      designation: formatTeacherDesignationForClub(t, activeTeachers),
      role: newCoordRole.trim() || 'ক্লাব সমন্বয়ক',
      phone: t.phone || '—'
    };
    const updated = {
      ...panelData,
      coordinators: [...(panelData.coordinators || []), newCoord]
    };
    setPanelData(updated);
    persistPanel(updated);
  };

  // Remove Coordinator
  const handleRemoveCoordinator = (id) => {
    if (!window.confirm('আপনি কি এই সমন্বয়ককে তালিকা থেকে অপসারণ করতে চান?')) return;
    const updated = {
      ...panelData,
      coordinators: (panelData.coordinators || []).filter(c => c.id !== id)
    };
    setPanelData(updated);
    persistPanel(updated);
  };

  // Change Judge
  const handleChangeJudge = (slot, teacherId) => {
    const t = activeTeachers.find(x => (x.id === teacherId || x.employee_id === teacherId)) || activeTeachers[0];
    const updated = {
      ...panelData,
      [slot]: {
        teacherId: t.id || t.employee_id,
        name: t.name_bn || t.name_en,
        designation: formatTeacherDesignationForClub(t, activeTeachers),
        role: slot === 'chiefJudge' ? 'প্রধান বিচারক' : 'বিচারক'
      }
    };
    setPanelData(updated);
    persistPanel(updated);
  };

  // Add Executive Member
  const handleAddExecMember = (e) => {
    e.preventDefault();
    if (!newMemberName.trim()) return;
    const newM = {
      id: 'm-' + Date.now(),
      name: newMemberName.trim(),
      class: newMemberClass,
      section: newMemberSection,
      roll: newMemberRoll.trim() || '—',
      note: 'কার্যনির্বাহী সদস্য'
    };
    const updated = {
      ...execData,
      members: [...(execData.members || []), newM]
    };
    setExecData(updated);
    persistExec(updated);
    setNewMemberName('');
    setNewMemberRoll('');
    setToastMsg(`সদস্য "${newM.name}" সফলভাবে যুক্ত হয়েছে!`);
    setTimeout(() => setToastMsg(''), 3000);
  };

  // Remove Exec Member
  const handleRemoveExecMember = (id) => {
    if (!window.confirm('আপনি কি এই কার্যনির্বাহী সদস্যকে অপসারণ করতে চান?')) return;
    const updated = {
      ...execData,
      members: (execData.members || []).filter(m => m.id !== id)
    };
    setExecData(updated);
    persistExec(updated);
    setToastMsg('কার্যনির্বাহী সদস্য অপসারিত হয়েছে!');
    setTimeout(() => setToastMsg(''), 3000);
  };

  // Start Edit Member
  const handleStartEditMember = (m) => {
    setEditingExecMember(m);
    const mClass = m.class || '৮ম';
    const defaultSec = (mClass === '৯ম' || mClass === '১০ম') ? 'বিজ্ঞান' : 'শাখা ক';
    setMemberEditForm({
      id: m.id,
      name: m.name || '',
      class: mClass,
      section: m.section || defaultSec,
      roll: m.roll || ''
    });
  };

  // Save Edit Member
  const handleSaveMemberEdit = (e) => {
    e.preventDefault();
    if (!editingExecMember) return;
    const updatedMembers = (execData.members || []).map(m => {
      if (m.id === editingExecMember.id) {
        return {
          ...m,
          name: memberEditForm.name.trim(),
          class: memberEditForm.class,
          section: memberEditForm.section,
          roll: memberEditForm.roll.trim() || '—'
        };
      }
      return m;
    });
    const updated = {
      ...execData,
      members: updatedMembers
    };
    setExecData(updated);
    persistExec(updated);
    setEditingExecMember(null);
    setToastMsg(`সদস্য "${memberEditForm.name.trim()}"-এর তথ্য সফলভাবে আপডেট হয়েছে!`);
    setTimeout(() => setToastMsg(''), 3000);
  };

  // Start Edit Post
  const handleStartEditPost = (postKey, current) => {
    setEditingExecPost(postKey);
    const postClass = current.class || '১০ম';
    const defaultSec = (postClass === '৯ম' || postClass === '১০ম') ? 'বিজ্ঞান' : 'শাখা ক';
    setExecEditForm({
      name: current.name || '',
      class: postClass,
      section: current.section || defaultSec,
      roll: current.roll || '',
      phone: current.phone || ''
    });
  };

  // Save Edit Post
  const handleSavePostEdit = (e) => {
    e.preventDefault();
    if (!editingExecPost) return;
    const updated = {
      ...execData,
      [editingExecPost]: {
        ...execData[editingExecPost],
        name: execEditForm.name.trim(),
        class: execEditForm.class.trim(),
        section: execEditForm.section.trim(),
        roll: execEditForm.roll.trim(),
        phone: execEditForm.phone.trim(),
        isDeleted: false
      }
    };
    setExecData(updated);
    persistExec(updated);
    setEditingExecPost(null);
    setToastMsg('পদাধিকারীর তথ্য সফলভাবে আপডেট করা হয়েছে!');
    setTimeout(() => setToastMsg(''), 3000);
  };

  // Delete Core Executive Post
  const handleDeleteExecPost = (postKey, roleLabel) => {
    if (!window.confirm(`আপনি কি নিশ্চিত যে "${roleLabel}" পদের তথ্য মুছে ফেলতে চান?`)) return;
    const updated = {
      ...execData,
      [postKey]: {
        ...(execData[postKey] || {}),
        isDeleted: true
      }
    };
    setExecData(updated);
    persistExec(updated);
    setToastMsg(`"${roleLabel}" পদটি তালিকা থেকে মুছে ফেলা হয়েছে।`);
    setTimeout(() => setToastMsg(''), 3000);
  };

  const handleInlinePostClassChange = (cls) => {
    setInlinePostClass(cls);
    if (cls === '৯ম' || cls === '১০ম') {
      if (!['বিজ্ঞান', 'মানবিক', 'ব্যবসায় শিক্ষা'].includes(inlinePostSection)) setInlinePostSection('বিজ্ঞান');
    } else if (!['শাখা ক', 'শাখা খ', 'সাধারণ'].includes(inlinePostSection)) {
      setInlinePostSection('শাখা ক');
    }
  };

  const handleAssignCorePostInline = (e) => {
    e.preventDefault();
    if (!inlinePostName.trim()) return;
    const updated = {
      ...execData,
      [inlinePostKey]: {
        ...(execData[inlinePostKey] || {}),
        name: inlinePostName.trim(),
        class: inlinePostClass,
        section: inlinePostSection,
        roll: inlinePostRoll.trim() || '—',
        phone: inlinePostPhone.trim() || execData[inlinePostKey]?.phone || '',
        isDeleted: false
      }
    };
    setExecData(updated);
    persistExec(updated);
    setInlinePostName('');
    setInlinePostRoll('');
    setInlinePostPhone('');
    setToastMsg(`"${inlinePostName.trim()}"-কে মূল কার্যনির্বাহী পদে যুক্ত/হালনাগাদ করা হয়েছে!`);
    setTimeout(() => setToastMsg(''), 3000);
  };

  // Objectives CRUD
  const handleStartEditObjective = (obj) => {
    setEditingObjective(obj);
    setObjectiveEditForm({ id: obj.id, icon: obj.icon || '🎯', title: obj.title || '', text: obj.text || '' });
  };

  const handleAddNewObjective = () => {
    const newObj = { id: 'lobj-' + Date.now(), icon: '🎯', title: '', text: '', isNew: true };
    setEditingObjective(newObj);
    setObjectiveEditForm({ id: newObj.id, icon: '🎯', title: '', text: '' });
  };

  const handleSaveObjectiveEdit = (e) => {
    e.preventDefault();
    if (!objectiveEditForm.title.trim() || !objectiveEditForm.text.trim()) return;
    const exists = objectives.some(o => o.id === objectiveEditForm.id);
    const nextItem = {
      id: objectiveEditForm.id,
      icon: objectiveEditForm.icon.trim() || '🎯',
      title: objectiveEditForm.title.trim(),
      text: objectiveEditForm.text.trim()
    };
    const updated = exists
      ? objectives.map(o => (o.id === objectiveEditForm.id ? nextItem : o))
      : [...objectives, nextItem];
    setObjectives(updated);
    persistObjectives(updated);
    setEditingObjective(null);
    setToastMsg(exists ? 'লক্ষ্য ও উদ্দেশ্য হালনাগাদ করা হয়েছে!' : 'নতুন লক্ষ্য ও উদ্দেশ্য যুক্ত করা হয়েছে!');
    setTimeout(() => setToastMsg(''), 3000);
  };

  const handleDeleteObjective = (objId) => {
    if (!window.confirm('আপনি কি এই লক্ষ্য ও উদ্দেশ্যটি মুছে ফেলতে চান?')) return;
    const updated = objectives.filter(o => o.id !== objId);
    setObjectives(updated);
    persistObjectives(updated);
    setToastMsg('লক্ষ্য ও উদ্দেশ্য মুছে ফেলা হয়েছে।');
    setTimeout(() => setToastMsg(''), 3000);
  };

  // Quarterly & Monthly CRUD
  const handleStartEditQuarter = (q, idx) => {
    setEditingQuarter({ ...q, _idx: idx });
    setQuarterEditForm({
      id: q.id || `lq-${idx}`,
      quarter: q.quarter || '',
      title: q.title || '',
      color: q.color || '#059669',
      itemsText: (q.items || []).join('\n')
    });
  };

  const handleAddNewQuarter = () => {
    const newQ = {
      id: 'lq-' + Date.now(),
      quarter: 'বিশেষ ত্রৈমাসিক',
      title: 'সাহিত্য ও বিতর্ক কর্মশালা',
      color: '#059669',
      items: ['কার্যক্রম ১']
    };
    const updated = [...quarterlyPlans, newQ];
    setQuarterlyPlans(updated);
    persistQuarterlyPlans(updated);
    handleStartEditQuarter(newQ, updated.length - 1);
  };

  const handleSaveQuarterEdit = (e) => {
    e.preventDefault();
    if (!editingQuarter) return;
    const itemsList = quarterEditForm.itemsText.split('\n').map(s => s.trim()).filter(Boolean);
    const updated = quarterlyPlans.map((q, idx) => (
      (q.id && q.id === editingQuarter.id) || idx === editingQuarter._idx
        ? { ...q, quarter: quarterEditForm.quarter.trim(), title: quarterEditForm.title.trim(), color: quarterEditForm.color, items: itemsList }
        : q
    ));
    setQuarterlyPlans(updated);
    persistQuarterlyPlans(updated);
    setEditingQuarter(null);
    setToastMsg('ত্রৈমাসিক রোডম্যাপ সংরক্ষিত হয়েছে!');
    setTimeout(() => setToastMsg(''), 3000);
  };

  const handleDeleteQuarter = (targetId) => {
    if (!window.confirm('আপনি কি এই ত্রৈমাসিক রোডম্যাপটি মুছে ফেলতে চান?')) return;
    const updated = quarterlyPlans.filter((q, idx) => q.id !== targetId && idx !== targetId);
    setQuarterlyPlans(updated);
    persistQuarterlyPlans(updated);
  };

  const handleStartEditMonth = (m, idx) => {
    setEditingMonth({ ...m, _idx: idx });
    setMonthEditForm({
      id: m.id || `lm-${idx}`,
      month: m.month || '',
      title: m.title || '',
      date: m.date || '',
      tag: m.tag || 'সাহিত্য আসর',
      coordinator: m.coordinator || ''
    });
  };

  const handleAddNewMonth = () => {
    const newM = {
      id: 'lm-' + Date.now(),
      month: 'নতুন মাস',
      title: 'বিশেষ সাহিত্য ও বিতর্ক অনুষ্ঠান',
      date: '১ম সপ্তাহ',
      tag: 'সাহিত্য আসর',
      coordinator: 'মোঃ আব্দুল খালেক'
    };
    const updated = [...monthlyCalendar, newM];
    setMonthlyCalendar(updated);
    persistMonthlyCalendar(updated);
    handleStartEditMonth(newM, updated.length - 1);
  };

  const handleSaveMonthEdit = (e) => {
    e.preventDefault();
    if (!editingMonth) return;
    const updated = monthlyCalendar.map((m, idx) => (
      (m.id && m.id === editingMonth.id) || idx === editingMonth._idx
        ? { ...m, month: monthEditForm.month.trim(), title: monthEditForm.title.trim(), date: monthEditForm.date.trim(), tag: monthEditForm.tag.trim() || 'সাহিত্য আসর', coordinator: monthEditForm.coordinator.trim() }
        : m
    ));
    setMonthlyCalendar(updated);
    persistMonthlyCalendar(updated);
    setEditingMonth(null);
    setToastMsg('মাসিক ক্যালেন্ডারের তথ্য সংরক্ষিত হয়েছে!');
    setTimeout(() => setToastMsg(''), 3000);
  };

  const handleDeleteMonth = (targetId) => {
    if (!window.confirm('আপনি কি এই মাসের কর্মসূচিটি মুছে ফেলতে চান?')) return;
    const updated = monthlyCalendar.filter((m, idx) => m.id !== targetId && idx !== targetId);
    setMonthlyCalendar(updated);
    persistMonthlyCalendar(updated);
  };

  // Handle Membership Application Submit
  const handleMemberSubmit = (e) => {
    e.preventDefault();
    const receipt = {
      tracking_id: 'LIT-MEM-' + Math.floor(100000 + Math.random() * 900000),
      date: new Date().toLocaleDateString('bn-BD'),
      ...memberForm
    };
    try {
      const existing = JSON.parse(localStorage.getItem(LIT_MEMBERSHIPS_KEY) || '[]');
      existing.unshift(receipt);
      localStorage.setItem(LIT_MEMBERSHIPS_KEY, JSON.stringify(existing));
    } catch {}
    setMemberReceipt(receipt);
    setToastMsg('সদস্যপদের আবেদন সফলভাবে গৃহীত হয়েছে!');
    setTimeout(() => setToastMsg(''), 3500);
  };

  const handleWriteClassChange = (cls) => {
    const isNineOrTen = cls === '৯' || cls === '১০' || cls === '৯ম' || cls === '১০ম';
    let newSec = writeForm.section;
    if (isNineOrTen) {
      if (!['বিজ্ঞান', 'মানবিক', 'ব্যবসায় শিক্ষা', 'শাখা ক', 'শাখা খ'].includes(newSec)) {
        newSec = 'বিজ্ঞান';
      }
    } else {
      if (!['শাখা ক', 'শাখা খ', 'সাধারণ'].includes(newSec)) {
        newSec = 'শাখা ক';
      }
    }
    setWriteForm(prev => ({
      ...prev,
      class_name: cls,
      section: newSec,
      department: newSec
    }));
  };

  const handleFileProcess = (file) => {
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      alert('ফাইলের সাইজ ১০ মেগাবাইটের বেশি হতে পারবে না।');
      return;
    }
    const formattedSize = file.size > 1024 * 1024
      ? (file.size / (1024 * 1024)).toFixed(2) + ' MB'
      : (file.size / 1024).toFixed(1) + ' KB';

    if (file.name.endsWith('.txt') || file.type === 'text/plain') {
      const textReader = new FileReader();
      textReader.onload = (ev) => {
        const textContent = ev.target?.result;
        if (typeof textContent === 'string' && !writeForm.content.trim()) {
          setWriteForm(prev => ({
            ...prev,
            content: textContent,
            file_name: file.name,
            file_size: formattedSize,
            file_type: file.type || 'text/plain',
            file_data: textContent
          }));
          setToastMsg(`✓ "${file.name}" টেক্সট ফাইল আপলোড ও মূল লেখায় যুক্ত হয়েছে!`);
          setTimeout(() => setToastMsg(''), 3500);
          return;
        }
      };
      textReader.readAsText(file);
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result;
      setWriteForm(prev => ({
        ...prev,
        file_name: file.name,
        file_size: formattedSize,
        file_type: file.type || 'document',
        file_data: typeof result === 'string' ? result : ''
      }));
      setToastMsg(`✓ "${file.name}" ফাইলটি সফলভাবে সংযুক্ত হয়েছে!`);
      setTimeout(() => setToastMsg(''), 3500);
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveFile = () => {
    setWriteForm(prev => ({
      ...prev,
      file_name: '',
      file_size: '',
      file_type: '',
      file_data: ''
    }));
    if (writeFileInputRef.current) {
      writeFileInputRef.current.value = '';
    }
  };

  // Handle Writing Submit
  const handleWriteSubmit = (e) => {
    e.preventDefault();
    if (!writeForm.content.trim() && !writeForm.file_name) {
      alert('অনুগ্রহ করে লেখার মূল বিষয়বস্তু টাইপ করুন অথবা ফাইল/ছবি আপলোড করুন।');
      return;
    }
    const receipt = {
      tracking_id: 'LIT-WRITE-' + Math.floor(100000 + Math.random() * 900000),
      date: new Date().toLocaleDateString('bn-BD'),
      ...writeForm,
      section: writeForm.section || 'বিজ্ঞান',
      department: writeForm.section || 'বিজ্ঞান'
    };
    try {
      const existing = JSON.parse(localStorage.getItem(LIT_SUBMISSIONS_KEY) || '[]');
      existing.unshift(receipt);
      localStorage.setItem(LIT_SUBMISSIONS_KEY, JSON.stringify(existing));
    } catch {}
    setWriteReceipt(receipt);
    setToastMsg('লেখা সফলভাবে কিশলয় প্রকাশনা বিভাগে জমা হয়েছে!');
    setTimeout(() => setToastMsg(''), 3500);
  };

  // Demo fillers
  const fillMemberDemo = () => {
    setMemberForm({
      student_name: 'ফাতেমা আক্তার',
      class_name: '৯',
      roll_no: '২',
      department: 'বিজ্ঞান',
      mobile: '01712-998877',
      interests: 'স্বরচিত কবিতা, প্রমিত বাচন ও দেয়াল পত্রিকা'
    });
  };

  const fillWriteDemo = () => {
    setWriteForm({
      student_name: 'ফারজানা মেহজাবীন',
      class_name: '৯',
      section: 'বিজ্ঞান',
      department: 'বিজ্ঞান',
      roll_no: '৩',
      mobile: '01715-443322',
      type: 'poem',
      title: 'শব্দের খেয়ায় পদ্মা পার',
      content: `কুয়াশা ভেজা নদীর চরে রোদ উঠেছে সোনালী,
মাঠের বুকে দুলছে যেন সবুজ পাতার অঞ্জলি।
বর্ণমালার হাতটি ধরে হাটছি মোরা বহুদূর,
বাংলা ভাষার দোলায় বাজে আনন্দেরই সুর।`,
      file_name: 'shobder_kheyay_podma_par.docx',
      file_size: '28.4 KB',
      file_type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      file_data: ''
    });
  };

  const LIT_CLUB_PRINT_BADGE = '<span class="doc-badge">📚 মগড়া স্কুল ভাষা সাহিত্য ও বিতর্ক ক্লাব</span>';
  const LIT_CLUB_PRINT_SIGNATURES = buildClubPrintSignatures({
    coordinatorName: 'মোঃ আব্দুল খালেক',
    coordinatorRoleTitle: 'প্রধান সমন্বয়ক, মগড়া স্কুল ভাষা সাহিত্য ও বিতর্ক ক্লাব'
  });

  // Official Pad Print: Club Identity & Overview
  const handlePrintOverviewPad = () => {
    const w = window.open('', '_blank');
    if (!w) return;
    w.document.write(`
      <!DOCTYPE html>
      <html lang="bn">
      <head>
        <meta charset="utf-8">
        <title>ক্লাব পরিচিতি — মগড়া স্কুল ভাষা সাহিত্য ও বিতর্ক ক্লাব</title>
        <style>
          ${SCHOOL_PAD_STYLES}
          @page { size: A4 portrait; margin: 6mm 12mm 12mm 12mm; }
          body { font-family: 'SolaimanLipi', Arial, sans-serif; padding: 6px 12px 15px 12px; margin: 0; color: #0f172a; }
          .doc-badge { display: inline-block; background: #ecfdf5; color: #065f46; border: 1px solid #a7f3d0; padding: 4px 14px; border-radius: 20px; font-size: 13px; font-weight: 800; margin-bottom: 6px; }
          table { width: 100%; border-collapse: collapse; margin-top: 12px; font-size: 13px; }
          td { border: 1px solid #94a3b8; padding: 8px 12px; }
          td.lbl { width: 175px; font-weight: 800; background: #f0fdf4; color: #065f46; }
          .sig-grid { margin-top: 45px; display: grid; grid-template-columns: 1fr 1fr; font-size: 13px; text-align: center; }
          .sig-line { border-top: 1.5px dashed #334155; width: 190px; margin: 0 auto 6px auto; }
        </style>
      </head>
      <body>
        ${SCHOOL_PAD_HEADER_HTML}
        <div style="text-align:center; margin: 14px 0 10px 0;">
          ${LIT_CLUB_PRINT_BADGE}
          <h2 style="margin:4px 0; color:#065f46; font-size:18px;">ক্লাব পরিচিতি ও প্রাতিষ্ঠানিক কাঠামো</h2>
          <div style="font-size:12px; color:#475569;">মগড়া পালস্ ইউনিয়ন উচ্চ বিদ্যালয় • শিক্ষাবর্ষ: ২০২৬</div>
        </div>

        <table>
          <tr><td class="lbl">ক্লাবের নাম</td><td><b>মগড়া স্কুল ভাষা সাহিত্য ও বিতর্ক ক্লাব</b></td></tr>
          <tr><td class="lbl">ইংরেজি নাম</td><td><b>Magra School Language, Literature &amp; Debating Club</b></td></tr>
          <tr><td class="lbl">প্রতিষ্ঠানের নাম</td><td>মগড়া পালস্ ইউনিয়ন উচ্চ বিদ্যালয়</td></tr>
          <tr><td class="lbl">পরিচালনা</td><td>পৃষ্ঠপোষক ও কেন্দ্রীয় উপদেষ্টা পরিষদের তত্ত্বাবধানে</td></tr>
          <tr><td class="lbl">ক্লাব সমন্বয়ক</td><td>বাংলা ও ইংরেজি বিষয়ের শিক্ষকবৃন্দ</td></tr>
          <tr><td class="lbl">সদস্য যোগ্যতা</td><td>ষষ্ঠ থেকে দশম শ্রেণির সকল নিয়মিত শিক্ষার্থী</td></tr>
          <tr><td class="lbl">কার্যক্রম</td><td>ভাষা শিক্ষা, সাহিত্যচর্চা, লেখালেখি, আবৃত্তি, দেয়ালিকা ‘কিশলয়’ প্রকাশ, সংসদীয় ও বারোয়ারি বিতর্ক</td></tr>
          <tr><td class="lbl">মূলনীতি</td><td><b>শুদ্ধ ভাষা, সুন্দর প্রকাশ, সৃজনশীল মনন</b></td></tr>
        </table>

        ${LIT_CLUB_PRINT_SIGNATURES}
      </body>
      </html>
    `);
    w.document.close();
    w.focus();
    setTimeout(() => w.print(), 400);
  };

  // Official Pad Print: Objectives
  const handlePrintObjectivesPad = () => {
    const w = window.open('', '_blank');
    if (!w) return;
    const cardsHtml = objectives.map((obj, idx) => `
      <div class="goal-card"><b>${toBn(idx + 1)}. ${obj.title}:</b> ${obj.text}</div>
    `).join('');

    w.document.write(`
      <!DOCTYPE html>
      <html lang="bn">
      <head>
        <meta charset="utf-8">
        <title>মূল লক্ষ্য ও উদ্দেশ্য — মগড়া স্কুল ভাষা সাহিত্য ও বিতর্ক ক্লাব</title>
        <style>
          ${SCHOOL_PAD_STYLES}
          @page { size: A4 portrait; margin: 6mm 12mm 12mm 12mm; }
          body { font-family: 'SolaimanLipi', Arial, sans-serif; padding: 6px 12px 15px 12px; margin: 0; color: #0f172a; }
          .doc-badge { display: inline-block; background: #ecfdf5; color: #065f46; border: 1px solid #a7f3d0; padding: 4px 14px; border-radius: 20px; font-size: 13px; font-weight: 800; margin-bottom: 6px; }
          .goal-card { margin-bottom: 9px; padding: 9px 13px; background: #f0fdf4; border-left: 4px solid #059669; border-radius: 4px; font-size: 12.5px; }
          .sig-grid { margin-top: 40px; display: grid; grid-template-columns: 1fr 1fr; font-size: 13px; text-align: center; }
          .sig-line { border-top: 1.5px dashed #334155; width: 190px; margin: 0 auto 6px auto; }
        </style>
      </head>
      <body>
        ${SCHOOL_PAD_HEADER_HTML}
        <div style="text-align:center; margin: 14px 0 10px 0;">
          ${LIT_CLUB_PRINT_BADGE}
          <h2 style="margin:4px 0; color:#065f46; font-size:18px;">মূল লক্ষ্য ও উদ্দেশ্য (${toBn(objectives.length)}টি দিকনির্দেশনা)</h2>
          <div style="font-size:12px; color:#475569;">মগড়া পালস্ ইউনিয়ন উচ্চ বিদ্যালয় • শিক্ষাবর্ষ: ২০২৬</div>
        </div>

        <div style="margin-top:12px;">
          ${cardsHtml}
        </div>

        ${LIT_CLUB_PRINT_SIGNATURES}
      </body>
      </html>
    `);
    w.document.close();
    w.focus();
    setTimeout(() => w.print(), 400);
  };

  // Official Pad Print: Coordinators & Judges
  const handlePrintPanelPad = () => {
    const w = window.open('', '_blank');
    if (!w) return;

    const coords = (panelData.coordinators || []).map((c, i) => `
      <tr>
        <td style="text-align:center;font-weight:700;">${toBn(i + 1)}.</td>
        <td><b>${c.name}</b><br><small style="color:#64748b;">${formatTeacherDesignationForClub(c, activeTeachers)}</small></td>
        <td style="color:#047857;font-weight:700;">${c.role}</td>
        <td style="text-align:center;">${c.phone}</td>
      </tr>
    `).join('');

    w.document.write(`
      <!DOCTYPE html>
      <html lang="bn">
      <head>
        <meta charset="utf-8">
        <title>সমন্বয়ক ও বিচারক প্যানেল — মগড়া স্কুল ভাষা সাহিত্য ও বিতর্ক ক্লাব</title>
        <style>
          ${SCHOOL_PAD_STYLES}
          @page { size: A4 portrait; margin: 6mm 12mm 12mm 12mm; }
          body { font-family: 'SolaimanLipi', Arial, sans-serif; padding: 6px 12px 15px 12px; margin: 0; color: #0f172a; }
          .doc-badge { display: inline-block; background: #ecfdf5; color: #065f46; border: 1px solid #a7f3d0; padding: 4px 14px; border-radius: 20px; font-size: 13px; font-weight: 800; margin-bottom: 6px; }
          table { width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 12.5px; }
          th, td { border: 1px solid #94a3b8; padding: 7px 10px; text-align: left; vertical-align: middle; }
          th { background: #f0fdf4; color: #166534; font-weight: 800; }
          .sig-grid { margin-top: 50px; display: grid; grid-template-columns: 1fr 1fr; font-size: 13px; text-align: center; }
          .sig-line { border-top: 1.5px dashed #334155; width: 190px; margin: 0 auto 6px auto; }
        </style>
      </head>
      <body>
        ${SCHOOL_PAD_HEADER_HTML}
        <div style="text-align:center; margin: 14px 0 10px 0;">
          ${LIT_CLUB_PRINT_BADGE}
          <h2 style="margin:4px 0; color:#065f46; font-size:18px;">সমন্বয়ক পরিষদ ও স্থায়ী বিচারক প্যানেল</h2>
          <div style="font-size:12px; color:#475569;">অনুমোদনের তারিখ: ${toBn(new Date().toLocaleDateString('bn-BD'))} খ্রি. • শিক্ষাবর্ষ: ২০২৬</div>
        </div>

        <h3 style="font-size:14px; color:#166534; margin:16px 0 6px 0;">👨‍🏫 সম্মানিত সমন্বয়কমণ্ডলী</h3>
        <table>
          <thead>
            <tr>
              <th style="width:36px; text-align:center;">ক্র.</th>
              <th>শিক্ষকের নাম ও মূল পদবী</th>
              <th>ক্লাবে অর্পিত সমন্বয়ক দায়িত্ব</th>
              <th style="width:110px; text-align:center;">যোগাযোগ</th>
            </tr>
          </thead>
          <tbody>
            ${coords}
          </tbody>
        </table>

        <h3 style="font-size:14px; color:#1e1b4b; margin:20px 0 6px 0;">⚖️ সাহিত্য ও বিতর্ক প্রতিযোগিতা বিচারক প্যানেল (৩ সদস্য)</h3>
        <table>
          <thead>
            <tr>
              <th style="width:115px;">প্যানেল পদবী</th>
              <th>শিক্ষকের নাম</th>
              <th>মূল পদবী</th>
              <th>দায়িত্বের ক্ষেত্র</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style="font-weight:800; color:#1e1b4b;">প্রধান বিচারক</td>
              <td><b>${panelData.chiefJudge?.name}</b></td>
              <td>${formatTeacherDesignationForClub(panelData.chiefJudge, activeTeachers)}</td>
              <td>চূড়ান্ত ফলাফল ও বিচারিক দিকনির্দেশনা</td>
            </tr>
            <tr>
              <td style="font-weight:800; color:#047857;">${stripJudgeOrdinal(panelData.judge1?.role)}</td>
              <td><b>${panelData.judge1?.name}</b></td>
              <td>${formatTeacherDesignationForClub(panelData.judge1, activeTeachers)}</td>
              <td>কবিতা, আবৃত্তি ও ব্যাকরণ মূল্যায়ন</td>
            </tr>
            <tr>
              <td style="font-weight:800; color:#b45309;">${stripJudgeOrdinal(panelData.judge2?.role)}</td>
              <td><b>${panelData.judge2?.name}</b></td>
              <td>${formatTeacherDesignationForClub(panelData.judge2, activeTeachers)}</td>
              <td>রচনাশৈলী, বিতর্ক যুক্তি ও উপস্থাপন</td>
            </tr>
          </tbody>
        </table>

        ${LIT_CLUB_PRINT_SIGNATURES}
      </body>
      </html>
    `);
    w.document.close();
    w.focus();
    setTimeout(() => w.print(), 450);
  };

  // Official Pad Print: Executive Committee
  const handlePrintExecPad = () => {
    const w = window.open('', '_blank');
    if (!w) return;

    const posts = [
      { role: 'সভাপতি', ...execData.president },
      { role: 'সহ-সভাপতি', ...execData.vicePresident },
      { role: 'সাধারণ সম্পাদক', ...execData.generalSecretary },
      { role: 'যুগ্ম সম্পাদক', ...execData.jointSecretary },
      { role: 'সাংগঠনিক সম্পাদক', ...execData.organizingSecretary },
      { role: 'প্রচার ও প্রকাশনা সম্পাদক', ...execData.publicitySecretary },
      { role: 'অর্থ সম্পাদক', ...execData.financeSecretary }
    ].filter(p => p && !p.isDeleted);

    const postRows = posts.map((p, i) => `
      <tr>
        <td style="text-align:center;font-weight:700;">${toBn(i + 1)}.</td>
        <td style="font-weight:800;color:#065f46;">${p.role}</td>
        <td><b>${p.name || '—'}</b></td>
        <td style="text-align:center;">${p.class || '—'}</td>
        <td style="text-align:center;">${p.section || '—'}</td>
        <td style="text-align:center;">${toBn(p.roll || '—')}</td>
        <td style="text-align:center;">${p.phone || '—'}</td>
      </tr>
    `).join('');

    const memberRows = (execData.members || []).map((m, i) => `
      <tr>
        <td style="text-align:center;">${toBn(i + 1)}.</td>
        <td><b>${m.name}</b></td>
        <td style="text-align:center;">${m.class || '—'}</td>
        <td style="text-align:center;">${m.section || '—'}</td>
        <td style="text-align:center;">${toBn(m.roll || '—')}</td>
        <td>কার্যনির্বাহী সদস্য</td>
      </tr>
    `).join('');

    w.document.write(`
      <!DOCTYPE html>
      <html lang="bn">
      <head>
        <meta charset="utf-8">
        <title>শিক্ষার্থী কার্যনির্বাহী পরিষদ — মগড়া স্কুল ভাষা সাহিত্য ও বিতর্ক ক্লাব</title>
        <style>
          ${SCHOOL_PAD_STYLES}
          @page { size: A4 portrait; margin: 6mm 12mm 12mm 12mm; }
          body { font-family: 'SolaimanLipi', Arial, sans-serif; padding: 6px 12px 15px 12px; margin: 0; color: #0f172a; }
          .doc-badge { display: inline-block; background: #ecfdf5; color: #065f46; border: 1px solid #a7f3d0; padding: 4px 14px; border-radius: 20px; font-size: 13px; font-weight: 800; margin-bottom: 6px; }
          table { width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 12px; }
          th, td { border: 1px solid #94a3b8; padding: 6px 9px; text-align: left; vertical-align: middle; }
          th { background: #f0fdf4; color: #166534; font-weight: 800; }
          .sig-grid { margin-top: 45px; display: grid; grid-template-columns: 1fr 1fr; font-size: 13px; text-align: center; }
          .sig-line { border-top: 1.5px dashed #334155; width: 190px; margin: 0 auto 6px auto; }
        </style>
      </head>
      <body>
        ${SCHOOL_PAD_HEADER_HTML}
        <div style="text-align:center; margin: 14px 0 10px 0;">
          ${LIT_CLUB_PRINT_BADGE}
          <h2 style="margin:4px 0; color:#065f46; font-size:18px;">কার্যনির্বাহী পরিষদ (২০২৬)</h2>
          <div style="font-size:12px; color:#475569;">অনুমোদনের তারিখ: ${toBn(new Date().toLocaleDateString('bn-BD'))} খ্রি. • শিক্ষাবর্ষ: ২০২৬</div>
        </div>

        <h3 style="font-size:13.5px; color:#166534; margin:14px 0 4px 0;">🌟 মূল কার্যনির্বাহী পদাধিকারীবৃন্দ</h3>
        <table>
          <thead>
            <tr>
              <th style="width:30px; text-align:center;">ক্র.</th>
              <th>পদের নাম</th>
              <th>শিক্ষার্থীর নাম</th>
              <th style="text-align:center;">শ্রেণি</th>
              <th style="text-align:center;">শাখা/বিভাগ</th>
              <th style="text-align:center;">রোল</th>
              <th style="text-align:center;">মোবাইল</th>
            </tr>
          </thead>
          <tbody>
            ${postRows}
          </tbody>
        </table>

        ${memberRows ? `
          <h3 style="font-size:13.5px; color:#1e1b4b; margin:16px 0 4px 0;">👥 সাধারণ কার্যনির্বাহী সদস্যবৃন্দ</h3>
          <table>
            <thead>
              <tr>
                <th style="width:30px; text-align:center;">ক্র.</th>
                <th>শিক্ষার্থীর নাম</th>
                <th style="text-align:center;">শ্রেণি</th>
                <th style="text-align:center;">শাখা/বিভাগ</th>
                <th style="text-align:center;">রোল</th>
                <th>দায়িত্ব</th>
              </tr>
            </thead>
            <tbody>
              ${memberRows}
            </tbody>
          </table>
        ` : ''}

        ${LIT_CLUB_PRINT_SIGNATURES}
      </body>
      </html>
    `);
    w.document.close();
    w.focus();
    setTimeout(() => w.print(), 450);
  };

  // Official Pad Print: Member Registration Receipt
  const handlePrintMemberReceipt = (receipt) => {
    if (!receipt) return;
    const w = window.open('', '_blank');
    if (!w) return;
    w.document.write(`
      <!DOCTYPE html>
      <html lang="bn">
      <head>
        <meta charset="utf-8">
        <title>সদস্যপদ আবেদন কপি — মগড়া স্কুল ভাষা সাহিত্য ও বিতর্ক ক্লাব</title>
        <style>
          ${SCHOOL_PAD_STYLES}
          @page { size: A4 portrait; margin: 6mm 12mm 12mm 12mm; }
          body { font-family: 'SolaimanLipi', Arial, sans-serif; padding: 6px 12px 15px 12px; margin: 0; color: #0f172a; }
          .doc-badge { display: inline-block; background: #ecfdf5; color: #065f46; border: 1px solid #a7f3d0; padding: 4px 14px; border-radius: 20px; font-size: 13px; font-weight: 800; margin-bottom: 6px; }
          .receipt-box { border: 1.5px solid #059669; border-radius: 8px; padding: 16px; margin: 14px 0; background: #f8fafc; }
          table { width: 100%; border-collapse: collapse; margin-top: 8px; font-size: 13px; }
          td { border: 1px solid #cbd5e1; padding: 8px 12px; }
          .label-col { background: #f0fdf4; font-weight: 700; width: 32%; color: #166534; }
          .sig-grid { margin-top: 55px; display: grid; grid-template-columns: 1fr 1fr; font-size: 13px; text-align: center; }
          .sig-line { border-top: 1.5px dashed #334155; width: 190px; margin: 0 auto 6px auto; }
        </style>
      </head>
      <body>
        ${SCHOOL_PAD_HEADER_HTML}
        <div style="text-align:center; margin: 12px 0 10px 0;">
          ${LIT_CLUB_PRINT_BADGE}
          <h2 style="margin:4px 0; color:#065f46; font-size:18px;">সদস্যপদ আবেদন ও স্বীকৃতি কপি</h2>
          <div style="font-size:12px; color:#475569;">নিবন্ধন ট্র্যাকিং আইডি: <b>${receipt.tracking_id || '—'}</b> • শিক্ষাবর্ষ: ২০২৬</div>
        </div>

        <div class="receipt-box">
          <table>
            <tbody>
              <tr>
                <td class="label-col">শিক্ষার্থীর পূর্ণ নাম</td>
                <td><b style="font-size:14.5px; color:#0f172a;">${receipt.student_name || '—'}</b></td>
              </tr>
              <tr>
                <td class="label-col">শ্রেণি ও রোল নং</td>
                <td>শ্রেণি: <b>${receipt.class_name || '—'}</b> | রোল: <b>${toBn(receipt.roll_no || '—')}</b></td>
              </tr>
              <tr>
                <td class="label-col">শাখা / বিভাগ</td>
                <td><b>${receipt.department || 'সাধারণ'}</b></td>
              </tr>
              <tr>
                <td class="label-col">যোগাযোগের মোবাইল নম্বর</td>
                <td>${receipt.mobile || '—'}</td>
              </tr>
              <tr>
                <td class="label-col">সাহিত্য ও বিতর্ক আগ্রহের ক্ষেত্র</td>
                <td>${receipt.interests || 'কবিতা, গল্প, আবৃত্তি, বিতর্ক, দেয়ালিকা প্রকাশ'}</td>
              </tr>
              <tr>
                <td class="label-col">আবেদনের তারিখ ও স্থিতি</td>
                <td>${receipt.date || toBn(new Date().toLocaleDateString('bn-BD'))} • <span style="color:#059669; font-weight:700;">প্রাথমিক নিবন্ধন সক্রিয় ও নিশ্চিতকৃত</span></td>
              </tr>
            </tbody>
          </table>
        </div>

        <div style="background:#f0fdf4; border:1px solid #86efac; border-radius:6px; padding:10px 14px; font-size:12px; color:#166534; line-height:1.6;">
          📌 <b>সদস্যদের জ্ঞাতব্য:</b> উক্ত শিক্ষার্থী <b>মগড়া স্কুল ভাষা সাহিত্য ও বিতর্ক ক্লাব</b>-এর একজন নিয়মিত শিক্ষার্থী সদস্য হিসেবে তালিকাভুক্ত হলেন। তিনি প্রতি বৃহস্পতিবারের সাপ্তাহিক পাঠচক্র, সাহিত্য ও বিতর্ক প্রতিযোগিতা ও ত্রৈমাসিক দেয়াল পত্রিকা ‘কিশলয়’-এ নিয়মিত অংশগ্রহণের সুযোগ পাবেন।
        </div>

        ${LIT_CLUB_PRINT_SIGNATURES}
      </body>
      </html>
    `);
    w.document.close();
    w.focus();
    setTimeout(() => w.print(), 450);
  };

  // Official Pad Print: Writing Submission Slip
  const handlePrintWriteReceipt = (receipt) => {
    if (!receipt) return;
    const w = window.open('', '_blank');
    if (!w) return;
    const typeBn = receipt.type === 'poem' ? 'কবিতা' : receipt.type === 'story' ? 'ছোটগল্প' : receipt.type === 'essay' ? 'প্রবন্ধ' : receipt.type === 'rhyme' ? 'ছড়া' : receipt.type;
    w.document.write(`
      <!DOCTYPE html>
      <html lang="bn">
      <head>
        <meta charset="utf-8">
        <title>লেখা জমা রসিদ — মগড়া স্কুল ভাষা সাহিত্য ও বিতর্ক ক্লাব</title>
        <style>
          ${SCHOOL_PAD_STYLES}
          @page { size: A4 portrait; margin: 6mm 12mm 12mm 12mm; }
          body { font-family: 'SolaimanLipi', Arial, sans-serif; padding: 6px 12px 15px 12px; margin: 0; color: #0f172a; }
          .doc-badge { display: inline-block; background: #ecfdf5; color: #065f46; border: 1px solid #a7f3d0; padding: 4px 14px; border-radius: 20px; font-size: 13px; font-weight: 800; margin-bottom: 6px; }
          .receipt-box { border: 1.5px solid #059669; border-radius: 8px; padding: 16px; margin: 14px 0; background: #f8fafc; }
          table { width: 100%; border-collapse: collapse; margin-top: 8px; font-size: 13px; }
          td { border: 1px solid #cbd5e1; padding: 8px 12px; }
          .label-col { background: #f0fdf4; font-weight: 700; width: 32%; color: #166534; }
          .sig-grid { margin-top: 55px; display: grid; grid-template-columns: 1fr 1fr; font-size: 13px; text-align: center; }
          .sig-line { border-top: 1.5px dashed #334155; width: 190px; margin: 0 auto 6px auto; }
        </style>
      </head>
      <body>
        ${SCHOOL_PAD_HEADER_HTML}
        <div style="text-align:center; margin: 12px 0 10px 0;">
          ${LIT_CLUB_PRINT_BADGE}
          <h2 style="margin:4px 0; color:#065f46; font-size:18px;">লেখা জমা প্রাপ্তিস্বীকার রসিদ (দেয়াল পত্রিকা ‘কিশলয়’)</h2>
          <div style="font-size:12px; color:#475569;">ট্র্যাকিং নম্বর: <b>${receipt.tracking_id || '—'}</b> • শিক্ষাবর্ষ: ২০২৬</div>
        </div>

        <div class="receipt-box">
          <table>
            <tbody>
              <tr>
                <td class="label-col">লেখার শিরোনাম</td>
                <td><b style="font-size:14.5px; color:#0f172a;">${receipt.title || '—'}</b></td>
              </tr>
              <tr>
                <td class="label-col">সাহিত্য শাখার ধরন</td>
                <td><b>${typeBn}</b></td>
              </tr>
              <tr>
                <td class="label-col">লেখক শিক্ষার্থীর নাম</td>
                <td><b>${receipt.student_name || '—'}</b></td>
              </tr>
              <tr>
                <td class="label-col">শ্রেণি, বিভাগ ও রোল নং</td>
                <td>শ্রেণি: <b>${receipt.class_name || '—'}</b> | শাখা/বিভাগ: <b>${receipt.section || receipt.department || 'সাধারণ'}</b> | রোল: <b>${toBn(receipt.roll_no || '—')}</b></td>
              </tr>
              ${receipt.file_name ? `
              <tr>
                <td class="label-col">সংযুক্ত ফাইল / পান্ডুলিপি</td>
                <td><b>📎 ${receipt.file_name}</b> <small style="color:#64748b;">(${receipt.file_size || 'সংযুক্ত'})</small></td>
              </tr>
              ` : ''}
              <tr>
                <td class="label-col">জমা দানের তারিখ</td>
                <td>${toBn(new Date().toLocaleDateString('bn-BD'))} খ্রি.</td>
              </tr>
              <tr>
                <td class="label-col">বর্তমান স্থিতি</td>
                <td><span style="color:#d97706; font-weight:700;">সম্পাদনা ও জুরি পরিষদে অপেক্ষমাণ (দেয়াল পত্রিকা ‘কিশলয়’)</span></td>
              </tr>
            </tbody>
          </table>
        </div>

        <div style="background:#f0fdf4; border:1px solid #86efac; border-radius:6px; padding:10px 14px; font-size:12px; color:#166534; line-height:1.6;">
          📌 <b>বিশেষ দ্রষ্টব্য:</b> জমাকৃত লেখাটি ক্লাব সমন্বয়ক ও শিক্ষার্থী সম্পাদনা পর্ষদ কর্তৃক যাচাই-বাছাই শেষে ত্রৈমাসিক দেয়াল পত্রিকা ‘কিশলয়’-এ প্রকাশ অথবা বাৎসরিক সাহিত্য প্রতিযোগিতায় বিবেচনার জন্য গৃহীত হবে।
        </div>

        ${LIT_CLUB_PRINT_SIGNATURES}
      </body>
      </html>
    `);
    w.document.close();
    w.focus();
    setTimeout(() => w.print(), 450);
  };

  // Official Pad Print: Yearly Programs & Calendar (SPLIT QUARTERLY & 12-MONTH PAGES)
  const buildQuarterlyRoadmapSectionHtml = () => {
    const quarters = (quarterlyPlans || []).map(q => `
      <div style="border:1px solid #86efac; border-radius:6px; padding:8px 12px; margin-bottom:8px; background:#f0fdf4; border-left:5px solid ${q.color || '#059669'}; break-inside:avoid;">
        <b style="color:${q.color || '#065f46'}; font-size:12.5px;">${q.quarter} : ${q.title}</b>
        <ul style="margin:4px 0 0 18px; padding:0; font-size:11.5px; color:#334155; line-height:1.45;">
          ${(q.items || []).map(it => `<li>${it}</li>`).join('')}
        </ul>
      </div>
    `).join('');

    return `
      <div class="print-page-section">
        ${SCHOOL_PAD_HEADER_HTML}
        <div style="text-align:center; margin: 8px 0 6px 0;">
          ${LIT_CLUB_PRINT_BADGE}
          <h2 style="margin:4px 0; color:#065f46; font-size:17px;">🎯 ত্রৈমাসিক কর্মপরিকল্পনা (Quarterly Roadmap — ২০২৬)</h2>
          <div style="font-size:11.5px; color:#475569;">শিক্ষাবর্ষ: ২০২৬ • মগড়া পালস্ ইউনিয়ন উচ্চ বিদ্যালয়</div>
        </div>
        ${quarters}
        ${LIT_CLUB_PRINT_SIGNATURES}
      </div>
    `;
  };

  const buildMonthlyCalendarSectionHtml = () => {
    const rows = (monthlyCalendar || []).map((p, i) => `
      <tr>
        <td style="text-align:center;font-weight:700;">${toBn(i + 1)}.</td>
        <td style="font-weight:700;color:#065f46;">${p.month}</td>
        <td style="font-weight:700;color:#0f172a;">${p.title}</td>
        <td style="text-align:center;">${p.date}</td>
        <td>${p.coordinator || 'মোঃ আব্দুল খালেক'}</td>
      </tr>
    `).join('');

    return `
      <div class="print-page-section">
        ${SCHOOL_PAD_HEADER_HTML}
        <div style="text-align:center; margin: 10px 0 6px 0;">
          ${LIT_CLUB_PRINT_BADGE}
          <h2 style="margin:4px 0; color:#065f46; font-size:17px;">🗓️ ১২ মাসের ধারাবাহিক ইভেন্ট ক্যালেন্ডার (২০২৬)</h2>
          <div style="font-size:11.5px; color:#475569;">শিক্ষাবর্ষ: ২০২৬ • মগড়া পালস্ ইউনিয়ন উচ্চ বিদ্যালয়</div>
        </div>

        <div style="background:#f0fdf4; border:1px solid #86efac; border-radius:6px; padding:6px 10px; margin-bottom:8px; font-size:11.5px; color:#166534;">
          📖 <b>সাপ্তাহিক লাইব্রেরি পাঠচক্র:</b> প্রতি সপ্তাহের <b>বৃহস্পতিবার বিকাল ৩:৩০ মি.</b> বিদ্যালয় লাইব্রেরি কক্ষে নিয়মিত সাহিত্য ও বিতর্ক আড্ডা অনুষ্ঠিত হয়।
        </div>

        <table>
          <thead>
            <tr>
              <th style="width:30px; text-align:center;">ক্র.</th>
              <th style="width:72px;">মাস</th>
              <th>কর্মসূচি ও ইভেন্টের বিবরণ</th>
              <th style="width:105px; text-align:center;">সম্ভাব্য তারিখ</th>
              <th style="width:130px;">দায়িত্বপ্রাপ্ত শিক্ষক</th>
            </tr>
          </thead>
          <tbody>
            ${rows}
          </tbody>
        </table>
        ${LIT_CLUB_PRINT_SIGNATURES}
      </div>
    `;
  };

  const handlePrintQuarterlyPad = () => {
    openClubPrintWindow(
      buildClubPrintDocumentHtml({
        docTitle: 'ত্রৈমাসিক কর্মপরিকল্পনা — মগড়া স্কুল ভাষা সাহিত্য ও বিতর্ক ক্লাব',
        bodyHtml: buildQuarterlyRoadmapSectionHtml(),
        badgeBg: '#ecfdf5',
        badgeColor: '#065f46',
        badgeBorder: '#a7f3d0',
        thBg: '#f0fdf4',
        thColor: '#065f46'
      })
    );
  };

  const handlePrintMonthlyCalendarPad = () => {
    openClubPrintWindow(
      buildClubPrintDocumentHtml({
        docTitle: '১২ মাসের ধারাবাহিক ইভেন্ট ক্যালেন্ডার — মগড়া স্কুল ভাষা সাহিত্য ও বিতর্ক ক্লাব',
        bodyHtml: buildMonthlyCalendarSectionHtml(),
        badgeBg: '#ecfdf5',
        badgeColor: '#065f46',
        badgeBorder: '#a7f3d0',
        thBg: '#f0fdf4',
        thColor: '#065f46'
      })
    );
  };

  const handlePrintProgramsPad = () => {
    openClubPrintWindow(
      buildClubPrintDocumentHtml({
        docTitle: 'বাৎসরিক কর্মপরিকল্পনা ও ক্যালেন্ডার — মগড়া স্কুল ভাষা সাহিত্য ও বিতর্ক ক্লাব',
        bodyHtml: `${buildQuarterlyRoadmapSectionHtml()}<div class="print-page-break"></div>${buildMonthlyCalendarSectionHtml()}`,
        badgeBg: '#ecfdf5',
        badgeColor: '#065f46',
        badgeBorder: '#a7f3d0',
        thBg: '#f0fdf4',
        thColor: '#065f46'
      })
    );
  };

  // Official Pad Print: Code of Conduct & Student Pledge
  const handlePrintConductPad = () => {
    const w = window.open('', '_blank');
    if (!w) return;
    const rulesList = [
      { num: '১', rule: 'বাংলা ও ইংরেজি উভয় ভাষার প্রতি সম্মান প্রদর্শন করতে হবে।' },
      { num: '২', rule: 'ভাষা ব্যবহারে শালীনতা ও শুদ্ধতা বজায় রাখতে হবে।' },
      { num: '৩', rule: 'অন্যের লেখা অনুমতি ছাড়া নিজের নামে প্রকাশ করা যাবে না।' },
      { num: '৪', rule: 'সাহিত্যচর্চায় ধর্ম, বর্ণ, লিঙ্গ বা ব্যক্তিগত পরিচয় নিয়ে বিদ্বেষমূলক বক্তব্য দেওয়া যাবে না।' },
      { num: '৫', rule: 'অন্যের মতামত ও সৃজনশীলতাকে সম্মান করতে হবে।' },
      { num: '৬', rule: 'নিয়মিত ক্লাব কার্যক্রমে অংশগ্রহণ করতে হবে।' },
      { num: '৭', rule: 'ক্লাব ও বিদ্যালয়ের নিয়ম-শৃঙ্খলা কঠোরভাবে মেনে চলতে হবে।' }
    ];

    const ruleRows = rulesList.map(r => `
      <tr>
        <td style="text-align:center;font-weight:800;color:#065f46;width:40px;padding:7px 10px;">${r.num}</td>
        <td style="font-size:13px;font-weight:600;padding:7px 12px;color:#0f172a;">${r.rule}</td>
      </tr>
    `).join('');

    w.document.write(`
      <!DOCTYPE html>
      <html lang="bn">
      <head>
        <meta charset="utf-8">
        <title>শৃংখলা ও আচরণ বিধি — মগড়া স্কুল ভাষা সাহিত্য ও বিতর্ক ক্লাব</title>
        <style>
          ${SCHOOL_PAD_STYLES}
          @page { size: A4 portrait; margin: 6mm 12mm 12mm 12mm; }
          body { font-family: 'SolaimanLipi', Arial, sans-serif; padding: 6px 12px 15px 12px; margin: 0; color: #0f172a; }
          .doc-badge { display: inline-block; background: #ecfdf5; color: #065f46; border: 1px solid #a7f3d0; padding: 4px 14px; border-radius: 20px; font-size: 13px; font-weight: 800; margin-bottom: 6px; }
          table { width: 100%; border-collapse: collapse; margin-top: 8px; font-size: 12.5px; }
          td { border: 1px solid #94a3b8; }
          .sig-grid { margin-top: 45px; display: grid; grid-template-columns: 1fr 1fr 1fr; font-size: 12.5px; }
          .sig-line { border-top: 1.5px dashed #334155; width: 160px; margin: 0 auto 6px auto; }
        </style>
      </head>
      <body>
        ${SCHOOL_PAD_HEADER_HTML}
        <div style="text-align:center; margin: 12px 0 10px 0;">
          ${LIT_CLUB_PRINT_BADGE}
          <h2 style="margin:4px 0; color:#065f46; font-size:18px;">শৃংখলা ও আচরণ বিধি (Code of Conduct)</h2>
          <div style="font-size:12px; color:#475569;">অনুমোদনের তারিখ: ${toBn(new Date().toLocaleDateString('bn-BD'))} খ্রি. • শিক্ষাবর্ষ: ২০২৬</div>
        </div>

        <p style="font-size:12.5px; line-height:1.6; margin-bottom:8px;">
          <b>মগড়া স্কুল ভাষা সাহিত্য ও বিতর্ক ক্লাব</b>-এর প্রত্যেক সাধারণ শিক্ষার্থী সদস্য ও কার্যনির্বাহী পরিষদ সদস্যের জন্য নিম্নোক্ত ৭টি শৃঙ্খলা ও আচরণ বিধি অবশ্য পালনীয়:
        </p>

        <table>
          <tbody>
            ${ruleRows}
          </tbody>
        </table>

        <div style="margin-top:14px; border:1.5px dashed #059669; border-radius:8px; padding:12px; background:#f0fdf4;">
          <b style="color:#065f46; font-size:13px;">📜 সদস্যের অঙ্গীকারনামা (Student Pledge):</b>
          <p style="margin:4px 0 0 0; font-size:12px; color:#166534; line-height:1.6;">
            “আমি মগড়া স্কুল ভাষা সাহিত্য ও বিতর্ক ক্লাবের সদস্য হিসেবে ক্লাবের আদর্শ, লক্ষ্য ও শৃংখলা বিধি পূর্ণাঙ্গভাবে মেনে চলব। মাতৃভাষা বাংলার প্রমিত রূপ ও বৈশ্বিক ভাষা ইংরেজির যথাযথ চর্চায় নিবেদিত থাকব এবং বিদ্যালয়ের সুনাম অক্ষুণ্ণ রাখব।”
          </p>
        </div>

        <div class="sig-grid">
          <div style="text-align:center;">
            <div class="sig-line"></div>
            <b>মোঃ আব্দুল খালেক</b><br>
            <small>প্রধান সমন্বয়ক, মগড়া স্কুল ভাষা সাহিত্য ও বিতর্ক ক্লাব</small><br>
            <small style="color:#64748b;">মগড়া পালস্‌ ইউনিয়ন উচ্চ বিদ্যালয়</small>
          </div>
          <div style="text-align:center;">
            <div class="sig-line"></div>
            <b>সদস্য / শিক্ষার্থীর স্বাক্ষর</b><br>
            <small>মগড়া স্কুল ভাষা সাহিত্য ও বিতর্ক ক্লাব</small>
          </div>
          <div style="text-align:center;">
            <div class="sig-line"></div>
            <b>মুহাম্মদ শফিকুল ইসলাম</b><br>
            <small>প্রধান শিক্ষক ও প্রধান পৃষ্ঠপোষক</small><br>
            <small style="color:#64748b;">মগড়া পালস্‌ ইউনিয়ন উচ্চ বিদ্যালয়</small>
          </div>
        </div>
      </body>
      </html>
    `);
    w.document.close();
    w.focus();
    setTimeout(() => w.print(), 450);
  };

  // Official Pad Print: Wall Magazine Reading Item
  const handlePrintReadingItem = (item) => {
    if (!item) return;
    const w = window.open('', '_blank');
    if (!w) return;
    w.document.write(`
      <!DOCTYPE html>
      <html lang="bn">
      <head>
        <meta charset="utf-8">
        <title>${item.title} — দেয়াল পত্রিকা ‘কিশলয়’</title>
        <style>
          ${SCHOOL_PAD_STYLES}
          @page { size: A4 portrait; margin: 6mm 12mm 12mm 12mm; }
          body { font-family: 'SolaimanLipi', Arial, sans-serif; padding: 6px 12px 15px 12px; margin: 0; color: #0f172a; }
          .doc-badge { display: inline-block; background: #ecfdf5; color: #065f46; border: 1px solid #a7f3d0; padding: 4px 14px; border-radius: 20px; font-size: 13px; font-weight: 800; margin-bottom: 6px; }
          .item-box { border: 1.5px solid #059669; border-radius: 8px; padding: 18px; margin: 14px 0; background: #fff; }
          .sig-grid { margin-top: 50px; display: grid; grid-template-columns: 1fr 1fr; font-size: 13px; text-align: center; }
          .sig-line { border-top: 1.5px dashed #334155; width: 190px; margin: 0 auto 6px auto; }
        </style>
      </head>
      <body>
        ${SCHOOL_PAD_HEADER_HTML}
        <div style="text-align:center; margin: 12px 0 10px 0;">
          ${LIT_CLUB_PRINT_BADGE}
          <h2 style="margin:4px 0; color:#065f46; font-size:18px;">ত্রৈমাসিক দেয়াল পত্রিকা ‘কিশলয়’ — সাহিত্য শোকেস</h2>
          <div style="font-size:12px; color:#475569;">সংখ্যা: ${item.issue || '—'} • প্রকাশনার তারিখ: ${item.date || '—'}</div>
        </div>

        <div class="item-box">
          <div style="text-align:center; border-bottom:1px dashed #cbd5e1; padding-bottom:10px; margin-bottom:14px;">
            <span style="background:#dcfce7; color:#166534; font-size:11px; font-weight:800; padding:2px 8px; border-radius:4px;">${item.type}</span>
            <h1 style="font-size:22px; color:#0f172a; margin:8px 0 4px 0;">${item.title}</h1>
            <div style="font-size:13px; color:#047857; font-weight:700;">
              ✍️ লেখক: ${item.author} (${item.class_info})
            </div>
          </div>

          <div style="font-size:14.5px; line-height:2; color:#1e293b; white-space:pre-line; padding:8px 12px; font-family:${item.type?.includes('English') ? 'Arial, sans-serif' : "'SolaimanLipi', sans-serif"};">
            ${item.full_text || item.excerpt}
          </div>
        </div>

        ${LIT_CLUB_PRINT_SIGNATURES}
      </body>
      </html>
    `);
    w.document.close();
    w.focus();
    setTimeout(() => w.print(), 450);
  };

  // 11 Navigation Tabs
  const NAV_TABS = [
    { key: 'identity', label: '১. ক্লাব পরিচিতি', icon: '📖' },
    { key: 'objectives', label: '২. মূল লক্ষ্য ও উদ্দেশ্য', icon: '🎯' },
    { key: 'coordinators', label: '৩. সমন্বয়ক ও বিচারক প্যানেল', icon: '👨‍🏫' },
    { key: 'executive', label: '৪. কার্যনির্বাহী পরিষদ', icon: '👥' },
    { key: 'membership', label: '৫. সদস্যপদের আবেদন', icon: '📋' },
    { key: 'programs', label: '৬. বাৎসরিক কর্মসূচি ও ক্যালেন্ডার', icon: '🗓️' },
    { key: 'submission', label: '৭. লেখা জমা ও বিতর্ক প্রস্তাবনা', icon: '✍️' },
    { key: 'competitions', label: '৮. সাহিত্য ও বিতর্ক প্রতিযোগিতা', icon: '📜' },
    { key: 'showcase', label: '৯. দেয়াল পত্রিকা প্রকাশ', icon: '📰' },
    { key: 'achievements', label: '১০. অর্জন ও ট্রফি গ্যালারি', icon: '🏆' },
    { key: 'conduct', label: '১১. শৃংখলা ও আচরণ বিধি', icon: '⚖️' }
  ];

  return (
    <div style={{ fontFamily: "'Hind Siliguri', 'SolaimanLipi', Arial, sans-serif" }}>
      {/* Toast Alert */}
      {toastMsg && (
        <div style={{
          position: 'fixed',
          top: '20px',
          right: '20px',
          background: '#065f46',
          color: '#ffffff',
          padding: '12px 20px',
          borderRadius: '8px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
          zIndex: 99999,
          fontWeight: 700,
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          animation: 'fadeIn 0.2s ease-out'
        }}>
          <span>✅</span>
          <span>{toastMsg}</span>
        </div>
      )}

      {/* TOP HERO BANNER FROM USER IMAGE */}
      <div style={{
        background: 'linear-gradient(135deg, #064e3b 0%, #065f46 50%, #047857 100%)',
        color: '#ffffff',
        padding: '22px 24px',
        borderRadius: '14px',
        marginBottom: '18px',
        boxShadow: '0 4px 14px rgba(6, 95, 70, 0.15)'
      }}>
        <div style={{ display: 'inline-block', background: 'rgba(255,255,255,0.15)', padding: '3px 12px', borderRadius: '20px', fontSize: '11.5px', fontWeight: 800, marginBottom: '6px' }}>
          ✨ ঐতিহ্যবাহী মগড়া পালস্ ইউনিয়ন উচ্চ বিদ্যালয় • সাহিত্য ও যুক্তিবাদী চর্চার সমন্বিত অঙ্গন
        </div>
        <h2 style={{ margin: '0 0 6px 0', fontSize: '24px', fontWeight: 900 }}>
          মগড়া স্কুল ভাষা সাহিত্য ও বিতর্ক ক্লাব
        </h2>
        <p style={{ margin: 0, fontSize: '13px', color: '#d1fae5', lineHeight: '1.6' }}>
          “শব্দের শক্তিতে বিকশিত মেধা, যুক্তি ও সাহিত্যের আলোয় আলোকিত চেতনা” — মাতৃভাষার শুদ্ধ উচ্চারণ, সৃজনশীল লেখালেখি, কবিতা আবৃত্তি, দেয়াল পত্রিকা ‘কিশলয়’ এবং সংসদীয় ও সনাতনী বিতর্কচর্চায় শিক্ষার্থীদের আত্মবিশ্বাসী করে তোলার সমন্বিত অঙ্গন।
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '12px' }}>
          <span style={{ background: 'rgba(255,255,255,0.15)', padding: '3px 10px', borderRadius: '4px', fontSize: '11.5px', fontWeight: 700 }}>🏛️ স্থাপিত: ২০১৯ খ্রি.</span>
          <span style={{ background: 'rgba(255,255,255,0.15)', padding: '3px 10px', borderRadius: '4px', fontSize: '11.5px', fontWeight: 700 }}>📰 ত্রৈমাসিক দেয়াল পত্রিকা: 'কিশলয়'</span>
          <span style={{ background: 'rgba(255,255,255,0.15)', padding: '3px 10px', borderRadius: '4px', fontSize: '11.5px', fontWeight: 700 }}>🎤 সংসদীয় ও বারোয়ারি বিতর্কচর্চা</span>
          <span style={{ background: 'rgba(255,255,255,0.15)', padding: '3px 10px', borderRadius: '4px', fontSize: '11.5px', fontWeight: 700 }}>🏆 জেলা ও উপজেলা চ্যাম্পিয়নশিপ জয়ী</span>
          <span style={{ background: 'rgba(255,255,255,0.15)', padding: '3px 10px', borderRadius: '4px', fontSize: '11.5px', fontWeight: 700 }}>👥 সমন্বিত সদস্যবর্গ</span>
        </div>
        <div style={{ marginTop: '14px', display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
          <button
            type="button"
            onClick={() => setLitTab('competitions')}
            style={{
              background: '#ffffff',
              color: '#065f46',
              border: 'none',
              padding: '8px 18px',
              borderRadius: '6px',
              fontSize: '13px',
              fontWeight: 800,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              boxShadow: '0 2px 6px rgba(0,0,0,0.1)'
            }}
          >
            📜 সাহিত্য ও বিতর্ক প্রতিযোগিতা ও ফলাফল প্রস্তুত ➔
          </button>
          <button
            type="button"
            onClick={() => setLitTab('submission')}
            style={{
              background: '#064e3b',
              color: '#ffffff',
              border: '1px solid #34d399',
              padding: '8px 16px',
              borderRadius: '6px',
              fontSize: '13px',
              fontWeight: 800,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            ✍️ লেখা জমা দিন (কিশলয়) ➔
          </button>
        </div>
      </div>

      {/* 11-FEATURE WRAPPED DIRECTORY TAB BAR (MATCHING APPROVED UX) */}
      <div style={{
        background: '#ffffff',
        border: '1.5px solid #cbd5e1',
        borderRadius: '10px',
        padding: '12px 14px',
        marginBottom: '20px',
        boxShadow: '0 2px 6px rgba(0,0,0,0.03)'
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '8px',
          marginBottom: '10px',
          paddingBottom: '8px',
          borderBottom: '1px solid #e2e8f0'
        }}>
          <span style={{ fontSize: '13px', fontWeight: 900, color: '#0f172a' }}>
            মগড়া স্কুল ভাষা সাহিত্য ও বিতর্ক ক্লাবের ১১টি মূল ফিচার ডিরেক্টরি:
          </span>
          <span style={{ fontSize: '11px', color: '#64748b' }}>
            যেকোনো ফিচারে ক্লিক করে সরাসরি পরিচালনা ও প্রিন্ট করুন
          </span>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
          gap: '8px'
        }}>
          {NAV_TABS.map(tab => {
            const isActive = litTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setLitTab(tab.key)}
                style={{
                  width: '100%',
                  minHeight: '44px',
                  padding: '9px 12px',
                  borderRadius: '8px',
                  border: isActive ? '1.5px solid #059669' : '1px solid #cbd5e1',
                  background: isActive ? '#ecfdf5' : '#ffffff',
                  color: isActive ? '#065f46' : '#334155',
                  fontWeight: isActive ? 800 : 700,
                  fontSize: '12.5px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                  boxShadow: isActive ? '0 2px 6px rgba(5,150,105,0.15)' : 'none',
                  transition: 'all 0.15s ease'
                }}
                onMouseEnter={e => { if (!isActive) e.currentTarget.style.background = '#f8fafc'; }}
                onMouseLeave={e => { if (!isActive) e.currentTarget.style.background = '#ffffff'; }}
              >
                <span>{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* FEATURE 1: ক্লাব পরিচিতি */}
      {/* ========================================================================= */}
      {litTab === 'identity' && (
        <div style={{
          background: '#ffffff',
          border: '1.5px solid #bbf7d0',
          borderRadius: '12px',
          padding: '20px',
          boxShadow: '0 3px 10px rgba(4,120,87,0.05)'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <div>
              <span style={{ background: '#ecfdf5', color: '#065f46', border: '1px solid #86efac', padding: '2px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: 800 }}>
                ফিচার ১
              </span>
              <h3 style={{ margin: '4px 0 2px 0', fontSize: '18px', fontWeight: 900, color: '#065f46' }}>
                📖 ক্লাব পরিচিতি (Profile & Identity)
              </h3>
            </div>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={handlePrintOverviewPad}
                style={{ background: '#047857', color: '#ffffff', border: 'none', padding: '7px 14px', borderRadius: '6px', fontSize: '12.5px', fontWeight: 800, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
              >
                <span>🖨️</span>
                <span>বিদ্যালয়ের প্যাডে প্রিন্ট করুন</span>
              </button>
              <div style={{ background: '#f0fdf4', padding: '6px 14px', borderRadius: '6px', border: '1px solid #86efac', fontSize: '12px', color: '#166534', fontWeight: 800 }}>
                মগড়া পালস্ সহশিক্ষা একাডেমি
              </div>
            </div>
          </div>

          <div style={{
            background: '#f8fafc',
            border: '1.5px solid #cbd5e1',
            borderRadius: '10px',
            overflow: 'hidden',
            marginBottom: '16px'
          }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13.5px' }}>
              <tbody>
                <tr style={{ borderBottom: '1px solid #e2e8f0', background: '#ffffff' }}>
                  <td style={{ width: '220px', padding: '10px 14px', fontWeight: 800, color: '#1e293b', background: '#f1f5f9' }}>ক্লাবের নাম</td>
                  <td style={{ padding: '10px 14px', fontWeight: 900, color: '#065f46', fontSize: '15px' }}>মগড়া স্কুল ভাষা সাহিত্য ও বিতর্ক ক্লাব</td>
                </tr>
                <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
                  <td style={{ padding: '10px 14px', fontWeight: 800, color: '#1e293b', background: '#f1f5f9' }}>ইংরেজি নাম</td>
                  <td style={{ padding: '10px 14px', fontWeight: 800, color: '#334155' }}>Magra School Language, Literature &amp; Debating Club</td>
                </tr>
                <tr style={{ borderBottom: '1px solid #e2e8f0', background: '#ffffff' }}>
                  <td style={{ padding: '10px 14px', fontWeight: 800, color: '#1e293b', background: '#f1f5f9' }}>প্রতিষ্ঠানের নাম</td>
                  <td style={{ padding: '10px 14px', fontWeight: 800, color: '#0f172a' }}>মগড়া পালস্ ইউনিয়ন উচ্চ বিদ্যালয়</td>
                </tr>
                <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
                  <td style={{ padding: '10px 14px', fontWeight: 800, color: '#1e293b', background: '#f1f5f9' }}>পরিচালনা</td>
                  <td style={{ padding: '10px 14px', color: '#334155' }}>পৃষ্ঠপোষক ও কেন্দ্রীয় উপদেষ্টা পরিষদের তত্ত্বাবধানে</td>
                </tr>
                <tr style={{ borderBottom: '1px solid #e2e8f0', background: '#ffffff' }}>
                  <td style={{ padding: '10px 14px', fontWeight: 800, color: '#1e293b', background: '#f1f5f9' }}>ক্লাব সমন্বয়ক</td>
                  <td style={{ padding: '10px 14px', color: '#047857', fontWeight: 700 }}>বাংলা ও ইংরেজি বিষয়ের শিক্ষকবৃন্দ</td>
                </tr>
                <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
                  <td style={{ padding: '10px 14px', fontWeight: 800, color: '#1e293b', background: '#f1f5f9' }}>সদস্য</td>
                  <td style={{ padding: '10px 14px', color: '#1e293b', fontWeight: 700 }}>ষষ্ঠ থেকে দশম শ্রেণির শিক্ষার্থী</td>
                </tr>
                <tr style={{ borderBottom: '1px solid #e2e8f0', background: '#ffffff' }}>
                  <td style={{ padding: '10px 14px', fontWeight: 800, color: '#1e293b', background: '#f1f5f9' }}>কার্যক্রম</td>
                  <td style={{ padding: '10px 14px', color: '#334155', lineHeight: '1.6' }}>
                    ভাষা শিক্ষা, সাহিত্যচর্চা, লেখালেখি ও আবৃত্তি, দেয়ালিকা ‘কিশলয়’ প্রকাশ, সংসদীয় ও বারোয়ারি বিতর্ক এবং উপস্থিত বক্তৃতা
                  </td>
                </tr>
                <tr style={{ background: '#ecfdf5' }}>
                  <td style={{ padding: '10px 14px', fontWeight: 900, color: '#065f46', background: '#dcfce7' }}>মূলনীতি</td>
                  <td style={{ padding: '10px 14px', fontWeight: 900, color: '#065f46', fontSize: '14.5px' }}>
                    “শুদ্ধ ভাষা, সুন্দর প্রকাশ, সৃজনশীল মনন”
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* 4 Pillars Summary */}
          <div style={{ marginTop: '18px' }}>
            <h4 style={{ margin: '0 0 10px 0', fontSize: '15px', color: '#0f172a' }}>
              🌟 ক্লাবের ৪টি মূল স্তম্ভ
            </h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
              <div style={{ background: '#f0fdf4', border: '1px solid #86efac', borderRadius: '8px', padding: '12px' }}>
                <span style={{ fontSize: '24px' }}>🗣️</span>
                <b style={{ display: 'block', margin: '4px 0 2px 0', color: '#166534', fontSize: '13.5px' }}>শুদ্ধ উচ্চারণ ও প্রমিত বাচন</b>
                <p style={{ margin: 0, fontSize: '11.5px', color: '#475569', lineHeight: '1.5' }}>প্রমিত বাংলা ভাষার নির্ভুল উচ্চারণ, স্বরভঙ্গি ও জড়তা দূরীকরণের নিয়মিত প্রশিক্ষণ।</p>
              </div>
              <div style={{ background: '#f0fdf4', border: '1px solid #86efac', borderRadius: '8px', padding: '12px' }}>
                <span style={{ fontSize: '24px' }}>✍️</span>
                <b style={{ display: 'block', margin: '4px 0 2px 0', color: '#166534', fontSize: '13.5px' }}>সৃজনশীল সাহিত্যচর্চা</b>
                <p style={{ margin: 0, fontSize: '11.5px', color: '#475569', lineHeight: '1.5' }}>কবিতা, গল্প, ছড়া ও প্রবন্ধ রচনায় শিক্ষার্থীদের মৌলিক কল্পনাশক্তির বিকাশ।</p>
              </div>
              <div style={{ background: '#f0fdf4', border: '1px solid #86efac', borderRadius: '8px', padding: '12px' }}>
                <span style={{ fontSize: '24px' }}>🇬🇧</span>
                <b style={{ display: 'block', margin: '4px 0 2px 0', color: '#166534', fontSize: '13.5px' }}>English & Vocabulary</b>
                <p style={{ margin: 0, fontSize: '11.5px', color: '#475569', lineHeight: '1.5' }}>Spoken English, শব্দভাণ্ডার বৃদ্ধি ও ইংরেজিতে সাবলীল উপস্থাপনার চর্চা।</p>
              </div>
              <div style={{ background: '#f0fdf4', border: '1px solid #86efac', borderRadius: '8px', padding: '12px' }}>
                <span style={{ fontSize: '24px' }}>📖</span>
                <b style={{ display: 'block', margin: '4px 0 2px 0', color: '#166534', fontSize: '13.5px' }}>বৃহস্পতিবারের পাঠচক্র</b>
                <p style={{ margin: 0, fontSize: '11.5px', color: '#475569', lineHeight: '1.5' }}>লাইব্রেরিতে প্রতি বৃহস্পতিবার পছন্দের বই পাঠ, বুক রিভিউ ও সাহিত্য আড্ডা।</p>
              </div>
            </div>
          </div>

          {/* শীর্ষ পৃষ্ঠপোষক ও সমন্বয়ক পরিষদ */}
          <div style={{ marginTop: '18px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '12px' }}>
            <div style={{ border: '1px solid #86efac', borderRadius: '10px', padding: '14px', background: '#f0fdf4' }}>
              <span style={{ fontSize: '11px', fontWeight: 800, color: '#047857', textTransform: 'uppercase' }}>প্রধান পৃষ্ঠপোষক</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '6px' }}>
                <img
                  src={resolvedHeadPhoto}
                  alt="প্রধান শিক্ষক"
                  style={{ width: '48px', height: '48px', borderRadius: '50%', objectFit: 'cover', border: '2px solid #059669' }}
                  onError={(e) => { e.target.src = getTeacherPhoto(null); }}
                />
                <div>
                  <h4 style={{ margin: 0, fontSize: '14px', color: '#0f172a' }}>{leadershipInfo.head?.name || 'মুহাম্মদ শফিকুল ইসলাম'}</h4>
                  <p style={{ margin: 0, fontSize: '12px', color: '#64748b' }}>প্রধান শিক্ষক ও প্রধান পৃষ্ঠপোষক</p>
                </div>
              </div>
            </div>

            <div style={{ border: '1px solid #86efac', borderRadius: '10px', padding: '14px', background: '#f0fdf4' }}>
              <span style={{ fontSize: '11px', fontWeight: 800, color: '#b45309', textTransform: 'uppercase' }}>সার্বিক পৃষ্ঠপোষকতা</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '6px' }}>
                <img
                  src={resolvedPresidentPhoto}
                  alt="ম্যানেজিং কমিটি সভাপতি"
                  style={{ width: '48px', height: '48px', borderRadius: '50%', objectFit: 'cover', border: '2px solid #b45309' }}
                  onError={(e) => { e.target.src = PHOTO_PRESIDENT; }}
                />
                <div>
                  <h4 style={{ margin: 0, fontSize: '14px', color: '#0f172a' }}>{leadershipInfo.president?.name || 'নেয়ামুল হক খান'}</h4>
                  <p style={{ margin: 0, fontSize: '12px', color: '#64748b' }}>সভাপতি, বিদ্যালয় পরিচালনা পর্ষদ</p>
                </div>
              </div>
            </div>

            <div style={{ border: '1px solid #86efac', borderRadius: '10px', padding: '14px', background: '#f0fdf4' }}>
              <span style={{ fontSize: '11px', fontWeight: 800, color: '#047857', textTransform: 'uppercase' }}>প্রধান সমন্বয়ক</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '6px' }}>
                <img
                  src={getResolvedTeacherPhoto(panelData.coordinators[0]?.teacherId, panelData.coordinators[0]?.name)}
                  alt="প্রধান সমন্বয়ক"
                  style={{ width: '48px', height: '48px', borderRadius: '50%', objectFit: 'cover', border: '2px solid #059669' }}
                  onError={(e) => { e.target.src = getTeacherPhoto(null); }}
                />
                <div>
                  <h4 style={{ margin: 0, fontSize: '14px', color: '#0f172a' }}>{panelData.coordinators[0]?.name || 'মোঃ আব্দুল খালেক'}</h4>
                  <p style={{ margin: 0, fontSize: '12px', color: '#64748b' }}>{formatTeacherDesignationForClub(panelData.coordinators[0], activeTeachers) || 'সহকারী শিক্ষক (বাংলা)'}</p>
                </div>
              </div>
            </div>
          </div>

          <div style={{ marginTop: '16px', display: 'flex', justifyContent: 'flex-end' }}>
            <button
              type="button"
              onClick={() => setLitTab('objectives')}
              style={{ background: '#047857', color: '#ffffff', border: 'none', padding: '8px 18px', borderRadius: '6px', fontSize: '13px', fontWeight: 800, cursor: 'pointer' }}
            >
              পরবর্তী ফিচার: মূল লক্ষ্য ও উদ্দেশ্য ➔
            </button>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* FEATURE 2: ক্লাবের মূল লক্ষ্য ও উদ্দেশ্য */}
      {/* ========================================================================= */}
      {litTab === 'objectives' && (
        <div style={{
          background: '#ffffff',
          border: '1.5px solid #bbf7d0',
          borderRadius: '12px',
          padding: '20px',
          boxShadow: '0 3px 10px rgba(4,120,87,0.05)'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '16px' }}>
            <div>
              <span style={{ background: '#ecfdf5', color: '#065f46', border: '1px solid #86efac', padding: '2px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: 800 }}>
                ফিচার ২
              </span>
              <h3 style={{ margin: '4px 0 2px 0', fontSize: '18px', fontWeight: 900, color: '#065f46' }}>
                🎯 ক্লাবের মূল লক্ষ্য ও উদ্দেশ্য ({toBn(objectives.length)}টি দিকনির্দেশনা)
              </h3>
              <p style={{ margin: 0, fontSize: '12.5px', color: '#64748b' }}>
                শিক্ষার্থীদের ভাষা দক্ষতা বৃদ্ধি, সৃজনশীল মনন গঠন এবং সাহিত্যের আলোয় আলোকিত করার মূল অঙ্গীকার
              </p>
            </div>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={handlePrintObjectivesPad}
                style={{ background: '#f0fdf4', color: '#065f46', border: '1.5px solid #86efac', padding: '7px 14px', borderRadius: '6px', fontSize: '12.5px', fontWeight: 800, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
              >
                <span>🖨️</span>
                <span>বিদ্যালয়ের প্যাডে প্রিন্ট করুন</span>
              </button>
              <button
                type="button"
                onClick={handleAddNewObjective}
                style={{ background: '#16a34a', color: '#ffffff', border: 'none', padding: '7px 15px', borderRadius: '6px', fontSize: '12.5px', fontWeight: 800, cursor: 'pointer' }}
              >
                ➕ নতুন লক্ষ্য ও উদ্দেশ্য যুক্ত করুন
              </button>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '12px' }}>
            {objectives.map((obj, idx) => (
              <div
                key={obj.id || idx}
                style={{
                  background: '#f8fafc',
                  border: '1px solid #cbd5e1',
                  borderRadius: '9px',
                  padding: '14px',
                  display: 'flex',
                  alignItems: 'flex-start',
                  justifyContent: 'space-between',
                  gap: '10px',
                  boxShadow: '0 1px 4px rgba(0,0,0,0.02)'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', flex: 1 }}>
                  <div style={{
                    background: '#dcfce7',
                    color: '#065f46',
                    fontWeight: 900,
                    fontSize: '16px',
                    width: '34px',
                    height: '34px',
                    borderRadius: '8px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0
                  }}>
                    {obj.icon || '🎯'}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '2px' }}>
                      <span style={{ background: '#047857', color: '#ffffff', borderRadius: '12px', padding: '1px 8px', fontSize: '11px', fontWeight: 800 }}>
                        লক্ষ্য {toBn(idx + 1)}
                      </span>
                      <b style={{ fontSize: '13.5px', color: '#0f172a' }}>
                        {obj.title}
                      </b>
                    </div>
                    <p style={{ margin: 0, fontSize: '12px', color: '#475569', lineHeight: '1.5' }}>
                      {obj.text}
                    </p>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '4px', flexShrink: 0 }}>
                  <button
                    type="button"
                    onClick={() => handleStartEditObjective(obj)}
                    style={{ background: '#ecfdf5', color: '#065f46', border: '1px solid #86efac', padding: '4px 8px', borderRadius: '5px', fontSize: '11.5px', fontWeight: 700, cursor: 'pointer' }}
                    title="সম্পাদনা করুন"
                  >
                    ✏️
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteObjective(obj.id)}
                    style={{ background: '#fef2f2', color: '#b91c1c', border: '1px solid #fca5a5', padding: '4px 8px', borderRadius: '5px', fontSize: '11.5px', fontWeight: 700, cursor: 'pointer' }}
                    title="মুছে ফেলুন"
                  >
                    🗑️
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div style={{ marginTop: '16px', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
            <button
              type="button"
              onClick={() => setLitTab('identity')}
              style={{ background: '#f1f5f9', color: '#334155', border: '1px solid #cbd5e1', padding: '8px 16px', borderRadius: '6px', fontSize: '12.5px', fontWeight: 700, cursor: 'pointer' }}
            >
              ⬅️ পূর্ববর্তী: ক্লাব পরিচিতি
            </button>
            <button
              type="button"
              onClick={() => setLitTab('coordinators')}
              style={{ background: '#047857', color: '#ffffff', border: 'none', padding: '8px 18px', borderRadius: '6px', fontSize: '13px', fontWeight: 800, cursor: 'pointer' }}
            >
              পরবর্তী ফিচার: সমন্বয়ক ও বিচারক প্যানেল ➔
            </button>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* FEATURE 3: সমন্বয়ক ও বিচারক প্যানেল */}
      {/* ========================================================================= */}
      {litTab === 'coordinators' && (
        <div style={{
          background: '#ffffff',
          border: '1.5px solid #bbf7d0',
          borderRadius: '12px',
          padding: '20px',
          boxShadow: '0 3px 10px rgba(4,120,87,0.05)'
        }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
            <div>
              <span style={{ background: '#ecfdf5', color: '#065f46', border: '1px solid #86efac', padding: '2px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: 800 }}>
                ফিচার ৩
              </span>
              <h3 style={{ margin: '4px 0 2px 0', fontSize: '18px', fontWeight: 900, color: '#065f46' }}>
                👨‍🏫 সমন্বয়ক ও বিচারক প্যানেল ব্যবস্থাপনা
              </h3>
              <p style={{ margin: 0, fontSize: '12.5px', color: '#64748b' }}>
                শিক্ষকদের ড্রপ-ডাউন থেকে এক বা একাধিক সমন্বয়ক এবং ৩ সদস্যের বিচারক প্যানেল (প্রধান বিচারক ১ জন, বিচারক ২ জন) নির্বাচন করুন
              </p>
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                type="button"
                onClick={handlePrintPanelPad}
                style={{ background: '#047857', color: '#ffffff', border: 'none', padding: '8px 14px', borderRadius: '6px', fontSize: '12.5px', fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
              >
                <span>🖨️</span>
                <span>অফিসিয়াল প্যাডে প্রিন্ট</span>
              </button>
            </div>
          </div>

          {/* SECTION A: COORDINATORS (এক বা একাধিক যুক্ত করার ব্যবস্থা) */}
          <div style={{ background: '#f8fafc', border: '1.5px solid #cbd5e1', borderRadius: '10px', padding: '16px', marginBottom: '20px' }}>
            <div style={{ fontSize: '14px', fontWeight: 800, color: '#166534', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span>👥</span>
              <span>ক্লাব সমন্বয়ক পরিষদ (Coordinators)</span>
            </div>

            {/* Add Coordinator Form */}
            <form onSubmit={handleAddCoordinator} style={{
              background: '#ffffff',
              border: '1px solid #cbd5e1',
              borderRadius: '8px',
              padding: '12px',
              marginBottom: '14px',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '10px',
              alignItems: 'flex-end'
            }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 800, color: '#334155', marginBottom: '4px' }}>
                  শিক্ষক নির্বাচন (ড্রপ-ডাউন):
                </label>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <img
                    src={getResolvedTeacherPhoto(newCoordTeacherId)}
                    alt="নির্বাচিত শিক্ষক"
                    style={{ width: '36px', height: '36px', borderRadius: '50%', objectFit: 'cover', border: '1.5px solid #059669', flexShrink: 0 }}
                    onError={(e) => { e.target.src = getTeacherPhoto(null); }}
                  />
                  <select
                    value={newCoordTeacherId}
                    onChange={e => setNewCoordTeacherId(e.target.value)}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #94a3b8', fontSize: '12.5px' }}
                  >
                    {activeTeachers.map(t => (
                      <option key={t.id || t.employee_id} value={t.id || t.employee_id}>
                        {t.name_bn || t.name_en} — {formatTeacherDesignationForClub(t, activeTeachers)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 800, color: '#334155', marginBottom: '4px' }}>
                  সমন্বয়ক দায়িত্ব / পদবী:
                </label>
                <input
                  type="text"
                  value={newCoordRole}
                  onChange={e => setNewCoordRole(e.target.value)}
                  placeholder="যেমন: সহকারী সমন্বয়ক (ইংরেজি সাহিত্য)"
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #94a3b8', fontSize: '12.5px' }}
                />
              </div>

              <div>
                <button
                  type="submit"
                  style={{ width: '100%', background: '#047857', color: '#ffffff', border: 'none', padding: '9px 16px', borderRadius: '6px', fontSize: '13px', fontWeight: 800, cursor: 'pointer' }}
                >
                  ➕ সমন্বয়ক যুক্ত করুন
                </button>
              </div>
            </form>

            {/* List of Coordinators */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '12px' }}>
              {(panelData.coordinators || []).map(coord => (
                <div
                  key={coord.id}
                  style={{
                    background: '#ffffff',
                    border: '1px solid #86efac',
                    borderRadius: '8px',
                    padding: '12px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '10px'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <img
                      src={getResolvedTeacherPhoto(coord.teacherId, coord.name)}
                      alt={coord.name}
                      style={{ width: '44px', height: '44px', borderRadius: '50%', objectFit: 'cover', border: '2px solid #059669', flexShrink: 0 }}
                      onError={(e) => { e.target.src = getTeacherPhoto(null); }}
                    />
                    <div>
                      <span style={{ background: '#dcfce7', color: '#166534', fontSize: '10px', fontWeight: 800, padding: '1px 6px', borderRadius: '4px' }}>
                        {coord.role}
                      </span>
                      <div style={{ fontSize: '14px', fontWeight: 900, color: '#0f172a', marginTop: '2px' }}>
                        {coord.name}
                      </div>
                      <div style={{ fontSize: '11.5px', color: '#64748b' }}>
                        {formatTeacherDesignationForClub(coord, activeTeachers)} {coord.phone && coord.phone !== '—' ? `• 📱 ${coord.phone}` : ''}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleRemoveCoordinator(coord.id)}
                    style={{ background: '#fee2e2', color: '#b91c1c', border: '1px solid #fca5a5', padding: '5px 8px', borderRadius: '4px', fontSize: '11px', cursor: 'pointer' }}
                    title="অপসারণ করুন"
                  >
                    🗑️
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* SECTION B: JUDGES PANEL (প্রধান বিচারক ও বিচারকমণ্ডলী) */}
          <div style={{ background: '#f0fdf4', border: '1.5px solid #86efac', borderRadius: '10px', padding: '16px' }}>
            <div style={{ fontSize: '14px', fontWeight: 800, color: '#166534', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span>⚖️</span>
              <span>স্থায়ী বিচারক প্যানেল (প্রধান বিচারক ও বিচারকমণ্ডলী)</span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '14px' }}>
              {/* Chief Judge */}
              <div style={{ background: '#ffffff', border: '2px solid #312e81', borderRadius: '10px', padding: '14px' }}>
                <span style={{ background: '#e0e7ff', color: '#3730a3', fontSize: '11px', fontWeight: 800, padding: '2px 8px', borderRadius: '4px' }}>
                  ⭐ প্রধান বিচারক
                </span>
                <div style={{ margin: '8px 0 10px 0' }}>
                  <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 700, color: '#475569', marginBottom: '3px' }}>শিক্ষক ড্রপ-ডাউন থেকে নির্বাচন:</label>
                  <select
                    value={panelData.chiefJudge?.teacherId || ''}
                    onChange={e => handleChangeJudge('chiefJudge', e.target.value)}
                    style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1.5px solid #312e81', fontSize: '12.5px', fontWeight: 700, color: '#312e81' }}
                  >
                    {activeTeachers.map(t => (
                      <option key={t.id || t.employee_id} value={t.id || t.employee_id}>
                        {t.name_bn || t.name_en} — {formatTeacherDesignationForClub(t, activeTeachers)}
                      </option>
                    ))}
                  </select>
                </div>
                <div style={{ background: '#f8fafc', padding: '10px 12px', borderRadius: '6px', border: '1px solid #e2e8f0', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <img
                    src={getResolvedTeacherPhoto(panelData.chiefJudge?.teacherId, panelData.chiefJudge?.name)}
                    alt={panelData.chiefJudge?.name || 'প্রধান বিচারক'}
                    style={{ width: '46px', height: '46px', borderRadius: '50%', objectFit: 'cover', border: '2px solid #312e81', flexShrink: 0 }}
                    onError={(e) => { e.target.src = getTeacherPhoto(null); }}
                  />
                  <div>
                    <b>বর্তমান প্রধান বিচারক:</b> {panelData.chiefJudge?.name || '—'}
                    <div style={{ color: '#64748b', fontSize: '11px' }}>{formatTeacherDesignationForClub(panelData.chiefJudge, activeTeachers)}</div>
                  </div>
                </div>
              </div>

              {/* Judge 1 */}
              <div style={{ background: '#ffffff', border: '2px solid #059669', borderRadius: '10px', padding: '14px' }}>
                <span style={{ background: '#dcfce7', color: '#166534', fontSize: '11px', fontWeight: 800, padding: '2px 8px', borderRadius: '4px' }}>
                  ⚖️ {stripJudgeOrdinal(panelData.judge1?.role)}
                </span>
                <div style={{ margin: '8px 0 10px 0' }}>
                  <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 700, color: '#475569', marginBottom: '3px' }}>শিক্ষক ড্রপ-ডাউন থেকে নির্বাচন:</label>
                  <select
                    value={panelData.judge1?.teacherId || ''}
                    onChange={e => handleChangeJudge('judge1', e.target.value)}
                    style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1.5px solid #059669', fontSize: '12.5px', fontWeight: 700, color: '#065f46' }}
                  >
                    {activeTeachers.map(t => (
                      <option key={t.id || t.employee_id} value={t.id || t.employee_id}>
                        {t.name_bn || t.name_en} — {formatTeacherDesignationForClub(t, activeTeachers)}
                      </option>
                    ))}
                  </select>
                </div>
                <div style={{ background: '#f8fafc', padding: '10px 12px', borderRadius: '6px', border: '1px solid #e2e8f0', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <img
                    src={getResolvedTeacherPhoto(panelData.judge1?.teacherId, panelData.judge1?.name)}
                    alt={panelData.judge1?.name || 'বিচারক'}
                    style={{ width: '46px', height: '46px', borderRadius: '50%', objectFit: 'cover', border: '2px solid #059669', flexShrink: 0 }}
                    onError={(e) => { e.target.src = getTeacherPhoto(null); }}
                  />
                  <div>
                    <b>বর্তমান বিচারক:</b> {panelData.judge1?.name || '—'}
                    <div style={{ color: '#64748b', fontSize: '11px' }}>{formatTeacherDesignationForClub(panelData.judge1, activeTeachers)}</div>
                  </div>
                </div>
              </div>

              {/* Judge 2 */}
              <div style={{ background: '#ffffff', border: '2px solid #d97706', borderRadius: '10px', padding: '14px' }}>
                <span style={{ background: '#fef3c7', color: '#92400e', fontSize: '11px', fontWeight: 800, padding: '2px 8px', borderRadius: '4px' }}>
                  ⚖️ {stripJudgeOrdinal(panelData.judge2?.role)}
                </span>
                <div style={{ margin: '8px 0 10px 0' }}>
                  <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 700, color: '#475569', marginBottom: '3px' }}>শিক্ষক ড্রপ-ডাউন থেকে নির্বাচন:</label>
                  <select
                    value={panelData.judge2?.teacherId || ''}
                    onChange={e => handleChangeJudge('judge2', e.target.value)}
                    style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1.5px solid #d97706', fontSize: '12.5px', fontWeight: 700, color: '#92400e' }}
                  >
                    {activeTeachers.map(t => (
                      <option key={t.id || t.employee_id} value={t.id || t.employee_id}>
                        {t.name_bn || t.name_en} — {formatTeacherDesignationForClub(t, activeTeachers)}
                      </option>
                    ))}
                  </select>
                </div>
                <div style={{ background: '#f8fafc', padding: '10px 12px', borderRadius: '6px', border: '1px solid #e2e8f0', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <img
                    src={getResolvedTeacherPhoto(panelData.judge2?.teacherId, panelData.judge2?.name)}
                    alt={panelData.judge2?.name || 'বিচারক'}
                    style={{ width: '46px', height: '46px', borderRadius: '50%', objectFit: 'cover', border: '2px solid #d97706', flexShrink: 0 }}
                    onError={(e) => { e.target.src = getTeacherPhoto(null); }}
                  />
                  <div>
                    <b>বর্তমান বিচারক:</b> {panelData.judge2?.name || '—'}
                    <div style={{ color: '#64748b', fontSize: '11px' }}>{formatTeacherDesignationForClub(panelData.judge2, activeTeachers)}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div style={{ marginTop: '16px', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
            <button
              type="button"
              onClick={() => setLitTab('objectives')}
              style={{ background: '#f1f5f9', color: '#334155', border: '1px solid #cbd5e1', padding: '8px 16px', borderRadius: '6px', fontSize: '12.5px', fontWeight: 700, cursor: 'pointer' }}
            >
              ⬅️ পূর্ববর্তী: মূল লক্ষ্য ও উদ্দেশ্য
            </button>
            <button
              type="button"
              onClick={() => setLitTab('executive')}
              style={{ background: '#047857', color: '#ffffff', border: 'none', padding: '8px 18px', borderRadius: '6px', fontSize: '13px', fontWeight: 800, cursor: 'pointer' }}
            >
              পরবর্তী ফিচার: কার্যনির্বাহী পরিষদ ➔
            </button>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* FEATURE 4: কার্যনির্বাহী পরিষদ */}
      {/* ========================================================================= */}
      {litTab === 'executive' && (
        <div style={{
          background: '#ffffff',
          border: '1.5px solid #bbf7d0',
          borderRadius: '12px',
          padding: '20px',
          boxShadow: '0 3px 10px rgba(4,120,87,0.05)'
        }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
            <div>
              <span style={{ background: '#ecfdf5', color: '#065f46', border: '1px solid #86efac', padding: '2px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: 800 }}>
                ফিচার ৪
              </span>
              <h3 style={{ margin: '4px 0 2px 0', fontSize: '18px', fontWeight: 900, color: '#065f46' }}>
                👥 শিক্ষার্থী কার্যনির্বাহী পরিষদ (২০২৬)
              </h3>
              <p style={{ margin: 0, fontSize: '12.5px', color: '#64748b' }}>
                সভাপতি, সহ-সভাপতি, সাধারণ সম্পাদক, যুগ্ম সম্পাদক, সাংগঠনিক, প্রচার-প্রকাশনা ও অর্থ সম্পাদক এবং কার্যনির্বাহী সদস্যবৃন্দ
              </p>
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                type="button"
                onClick={handlePrintExecPad}
                style={{ background: '#047857', color: '#ffffff', border: 'none', padding: '8px 14px', borderRadius: '6px', fontSize: '12.5px', fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
              >
                <span>🖨️</span>
                <span>অফিসিয়াল প্যাডে প্রিন্ট</span>
              </button>
            </div>
          </div>

          {/* 7 OFFICIAL POSTS GRID */}
          {(() => {
            const corePostDefs = [
              { key: 'president', label: 'সভাপতি', icon: '👑', data: execData.president, badgeColor: '#312e81', badgeBg: '#e0e7ff' },
              { key: 'vicePresident', label: 'সহ-সভাপতি', icon: '⭐', data: execData.vicePresident, badgeColor: '#1d4ed8', badgeBg: '#dbeafe' },
              { key: 'generalSecretary', label: 'সাধারণ সম্পাদক', icon: '📜', data: execData.generalSecretary, badgeColor: '#047857', badgeBg: '#dcfce7' },
              { key: 'jointSecretary', label: 'যুগ্ম সম্পাদক', icon: '🤝', data: execData.jointSecretary, badgeColor: '#0284c7', badgeBg: '#e0f2fe' },
              { key: 'organizingSecretary', label: 'সাংগঠনিক সম্পাদক', icon: '🎯', data: execData.organizingSecretary, badgeColor: '#b45309', badgeBg: '#fef3c7' },
              { key: 'publicitySecretary', label: 'প্রচার ও প্রকাশনা সম্পাদক', icon: '📢', data: execData.publicitySecretary, badgeColor: '#c2410c', badgeBg: '#ffedd5' },
              { key: 'financeSecretary', label: 'অর্থ সম্পাদক', icon: '💰', data: execData.financeSecretary, badgeColor: '#4f46e5', badgeBg: '#e0e7ff' }
            ];
            const activeCorePosts = corePostDefs.filter(p => p.data && !p.data.isDeleted);
            const removedCorePosts = corePostDefs.filter(p => !p.data || p.data.isDeleted);
            return (
              <>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '10px' }}>
                  <div style={{ fontSize: '13.5px', fontWeight: 800, color: '#1e293b' }}>
                    🏛️ মূল কার্যনির্বাহী পদাধিকারী ({toBn(activeCorePosts.length)}টি পদ — এডিট, ডিলিট ও শিক্ষার্থী নির্বাচন):
                  </div>
                  {removedCorePosts.length > 0 && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                      {removedCorePosts.map(rp => (
                        <button
                          key={rp.key}
                          type="button"
                          onClick={() => handleStartEditPost(rp.key, { name: '', class: '১০ম', section: 'বিজ্ঞান', roll: '', phone: '' })}
                          style={{ background: '#dcfce7', color: '#166534', border: '1px solid #86efac', borderRadius: '6px', padding: '4px 10px', fontSize: '11.5px', fontWeight: 700, cursor: 'pointer' }}
                        >
                          ➕ {rp.label} যুক্ত করুন
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Inline Core Executive Officer Assignment Box */}
                <div style={{
                  background: '#f0fdf4',
                  border: '1px solid #bbf7d0',
                  borderRadius: '10px',
                  padding: '16px',
                  marginBottom: '16px'
                }}>
                  <h4 style={{ margin: '0 0 10px 0', fontSize: '14px', color: '#065f46', fontWeight: 800 }}>
                    🏛️ মূল কার্যনির্বাহী পদাধিকারী নির্ধারণ / পরিবর্তন (শিক্ষার্থী এন্ট্রি তালিকা থেকে নির্বাচন বা সরাসরি যুক্ত করুন):
                  </h4>
                  <ClubStudentEntryPicker
                    students={allStudents}
                    accentColor="#065f46"
                    onSelect={(picked) => {
                      setInlinePostName(picked.name);
                      setInlinePostClass(picked.class);
                      setInlinePostSection(picked.section);
                      setInlinePostRoll(picked.roll);
                      setInlinePostPhone(picked.phone);
                    }}
                  />
                  <form onSubmit={handleAssignCorePostInline} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '10px', alignItems: 'flex-end' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>পদবী:</label>
                      <select
                        value={inlinePostKey}
                        onChange={e => setInlinePostKey(e.target.value)}
                        style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px', background: '#fff' }}
                      >
                        {corePostDefs.map(cp => (
                          <option key={cp.key} value={cp.key}>{cp.icon} {cp.label}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>শিক্ষার্থীর নাম:</label>
                      <input
                        type="text"
                        required
                        value={inlinePostName}
                        onChange={e => setInlinePostName(e.target.value)}
                        placeholder="শিক্ষার্থীর নাম"
                        style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>শ্রেণি:</label>
                      <select
                        value={inlinePostClass}
                        onChange={e => handleInlinePostClassChange(e.target.value)}
                        style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', background: '#fff' }}
                      >
                        <option value="৬ষ্ঠ">৬ষ্ঠ শ্রেণি</option>
                        <option value="৭ম">৭ম শ্রেণি</option>
                        <option value="৮ম">৮ম শ্রেণি</option>
                        <option value="৯ম">৯ম শ্রেণি</option>
                        <option value="১০ম">১০ম শ্রেণি</option>
                      </select>
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>শাখা / বিভাগ:</label>
                      <select
                        value={inlinePostSection}
                        onChange={e => setInlinePostSection(e.target.value)}
                        style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', background: '#fff' }}
                      >
                        {getClubSectionOptionsForClass(inlinePostClass).map(opt => (
                          <option key={opt.value} value={opt.value}>{opt.label}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>রোল নং:</label>
                      <input
                        type="text"
                        value={inlinePostRoll}
                        onChange={e => setInlinePostRoll(e.target.value)}
                        placeholder="রোল"
                        style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>মোবাইল:</label>
                      <input
                        type="text"
                        value={inlinePostPhone}
                        onChange={e => setInlinePostPhone(e.target.value)}
                        placeholder="017..."
                        style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                      />
                    </div>
                    <div>
                      <button
                        type="submit"
                        style={{ width: '100%', background: '#047857', color: '#ffffff', border: 'none', padding: '9px 14px', borderRadius: '6px', fontSize: '12.5px', fontWeight: 800, cursor: 'pointer' }}
                      >
                        ✓ পদাধিকারী যুক্ত/আপডেট
                      </button>
                    </div>
                  </form>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '12px', marginBottom: '20px' }}>
                  {activeCorePosts.map(post => (
                    <div
                      key={post.key}
                      style={{
                        background: '#f8fafc',
                        border: '1.5px solid #cbd5e1',
                        borderRadius: '10px',
                        padding: '12px 14px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '8px',
                        boxShadow: '0 1px 3px rgba(0,0,0,0.03)'
                      }}
                    >
                      <div>
                        <span style={{ background: post.badgeBg, color: post.badgeColor, fontSize: '11px', fontWeight: 800, padding: '2px 8px', borderRadius: '4px' }}>
                          {post.icon} {post.label}
                        </span>
                        <div style={{ fontSize: '15px', fontWeight: 900, color: '#0f172a', margin: '4px 0 2px 0' }}>
                          {post.data?.name || '—'}
                        </div>
                        <div style={{ fontSize: '12px', color: '#64748b' }}>
                          শ্রেণি: {post.data?.class || '—'} {post.data?.section ? `• ${post.data.section}` : ''} • রোল: {toBn(post.data?.roll || '—')}
                        </div>
                        {post.data?.phone && (
                          <div style={{ fontSize: '11px', color: '#047857', marginTop: '2px' }}>
                            📱 {post.data.phone}
                          </div>
                        )}
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', flexShrink: 0 }}>
                        <button
                          type="button"
                          onClick={() => handleStartEditPost(post.key, post.data)}
                          style={{ background: '#eff6ff', color: '#1d4ed8', border: '1px solid #bfdbfe', padding: '4px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 800, cursor: 'pointer' }}
                          title="তথ্য পরিবর্তন করুন"
                        >
                          ✏️ এডিট
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteExecPost(post.key, post.label)}
                          style={{ background: '#fef2f2', color: '#b91c1c', border: '1px solid #fca5a5', padding: '4px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 800, cursor: 'pointer' }}
                          title="পদ মুছে ফেলুন"
                        >
                          🗑️ ডিলিট
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            );
          })()}

          {/* SECTION B: MULTIPLE EXECUTIVE MEMBERS */}
          <div style={{ background: '#f0fdf4', border: '1.5px solid #86efac', borderRadius: '10px', padding: '16px' }}>
            <div style={{ fontSize: '14px', fontWeight: 800, color: '#166534', marginBottom: '10px' }}>
              👥 কার্যনির্বাহী সদস্যবৃন্দ (শিক্ষার্থী এন্ট্রি তালিকা থেকে নির্বাচন বা সরাসরি যুক্ত করুন):
            </div>

            <ClubStudentEntryPicker
              students={allStudents}
              accentColor="#065f46"
              onSelect={(picked) => {
                setNewMemberName(picked.name);
                setNewMemberClass(picked.class);
                setNewMemberSection(picked.section);
                setNewMemberRoll(picked.roll);
              }}
            />

            {/* Add Member Form */}
            <form onSubmit={handleAddExecMember} style={{
              background: '#ffffff',
              border: '1px solid #cbd5e1',
              borderRadius: '8px',
              padding: '12px',
              marginBottom: '14px',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
              gap: '10px',
              alignItems: 'flex-end'
            }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 800, color: '#334155', marginBottom: '3px' }}>শিক্ষার্থীর নাম:</label>
                <input
                  type="text"
                  required
                  value={newMemberName}
                  onChange={e => setNewMemberName(e.target.value)}
                  placeholder="যেমন: আফরিন সুলতানা"
                  style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #94a3b8', fontSize: '12.5px' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 800, color: '#334155', marginBottom: '3px' }}>শ্রেণি:</label>
                <select
                  value={newMemberClass}
                  onChange={e => handleMemberClassChange(e.target.value)}
                  style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #94a3b8', fontSize: '12.5px' }}
                >
                  <option value="৬ষ্ঠ">৬ষ্ঠ শ্রেণি</option>
                  <option value="৭ম">৭ম শ্রেণি</option>
                  <option value="৮ম">৮ম শ্রেণি</option>
                  <option value="৯ম">৯ম শ্রেণি</option>
                  <option value="১০ম">১০ম শ্রেণি</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 800, color: '#334155', marginBottom: '3px' }}>শাখা / বিভাগ:</label>
                <select
                  value={newMemberSection}
                  onChange={e => setNewMemberSection(e.target.value)}
                  style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #94a3b8', fontSize: '12.5px' }}
                >
                  {getSectionOptionsForClass(newMemberClass).map(opt => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 800, color: '#334155', marginBottom: '3px' }}>রোল নং:</label>
                <input
                  type="text"
                  value={newMemberRoll}
                  onChange={e => setNewMemberRoll(e.target.value)}
                  placeholder="যেমন: ৩"
                  style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #94a3b8', fontSize: '12.5px' }}
                />
              </div>

              <div>
                <button
                  type="submit"
                  style={{ width: '100%', background: '#047857', color: '#ffffff', border: 'none', padding: '8px 14px', borderRadius: '6px', fontSize: '12.5px', fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}
                >
                  <span>➕</span>
                  <span>সদস্য যুক্ত করুন</span>
                </button>
              </div>
            </form>

            {/* Members Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '10px' }}>
              {(execData.members || []).map(m => (
                <div
                  key={m.id}
                  style={{
                    background: '#ffffff',
                    border: '1px solid #cbd5e1',
                    borderRadius: '8px',
                    padding: '10px 12px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '8px'
                  }}
                >
                  <div>
                    <b style={{ fontSize: '13.5px', color: '#0f172a' }}>{m.name}</b>
                    <div style={{ fontSize: '11.5px', color: '#64748b' }}>
                      শ্রেণি: {m.class} {m.section ? `• ${m.section}` : ''} • রোল: {toBn(m.roll)}
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <button
                      type="button"
                      onClick={() => handleStartEditMember(m)}
                      style={{
                        background: '#eff6ff',
                        color: '#1d4ed8',
                        border: '1px solid #bfdbfe',
                        padding: '4px 8px',
                        borderRadius: '4px',
                        fontSize: '11px',
                        fontWeight: 800,
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '3px'
                      }}
                      title="সদস্য তথ্য এডিট করুন"
                    >
                      <span>✏️</span>
                      <span>এডিট</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemoveExecMember(m.id)}
                      style={{
                        background: '#fee2e2',
                        color: '#b91c1c',
                        border: '1px solid #fca5a5',
                        padding: '4px 7px',
                        borderRadius: '4px',
                        fontSize: '10.5px',
                        cursor: 'pointer'
                      }}
                      title="অপসারণ করুন"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div style={{ marginTop: '16px', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
            <button
              type="button"
              onClick={() => setLitTab('coordinators')}
              style={{ background: '#f1f5f9', color: '#334155', border: '1px solid #cbd5e1', padding: '8px 16px', borderRadius: '6px', fontSize: '12.5px', fontWeight: 700, cursor: 'pointer' }}
            >
              ⬅️ পূর্ববর্তী: সমন্বয়ক ও বিচারক প্যানেল
            </button>
            <button
              type="button"
              onClick={() => setLitTab('membership')}
              style={{ background: '#047857', color: '#ffffff', border: 'none', padding: '8px 18px', borderRadius: '6px', fontSize: '13px', fontWeight: 800, cursor: 'pointer' }}
            >
              পরবর্তী ফিচার: সদস্যপদের আবেদন ➔
            </button>
          </div>
        </div>
      )}

      {/* MODAL: EDIT EXECUTIVE POST */}
      {editingExecPost && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(15, 23, 42, 0.65)',
          backdropFilter: 'blur(3px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 99999,
          padding: '16px'
        }}>
          <div style={{
            background: '#ffffff',
            borderRadius: '12px',
            maxWidth: '460px',
            width: '100%',
            boxShadow: '0 20px 25px -5px rgba(0,0,0,0.25)',
            border: '2px solid #065f46',
            overflow: 'hidden'
          }}>
            <div style={{ background: '#065f46', color: '#ffffff', padding: '14px 18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <b style={{ fontSize: '15px' }}>✏️ পদাধিকারী তথ্য সম্পাদনা</b>
              <button
                type="button"
                onClick={() => setEditingExecPost(null)}
                style={{ background: 'none', border: 'none', color: '#ffffff', fontSize: '16px', cursor: 'pointer' }}
              >
                ✕
              </button>
            </div>
            <form onSubmit={handleSavePostEdit} style={{ padding: '16px' }}>
              <ClubStudentEntryPicker
                students={allStudents}
                accentColor="#065f46"
                onSelect={(picked) => setExecEditForm({
                  name: picked.name,
                  class: picked.class,
                  section: picked.section,
                  roll: picked.roll,
                  phone: picked.phone || execEditForm.phone
                })}
              />
              <div style={{ marginBottom: '10px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 800, marginBottom: '3px' }}>শিক্ষার্থীর নাম:</label>
                <input
                  type="text"
                  required
                  value={execEditForm.name}
                  onChange={e => setExecEditForm({ ...execEditForm, name: e.target.value })}
                  style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px', marginBottom: '10px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 800, marginBottom: '3px' }}>শ্রেণি:</label>
                  <select
                    value={execEditForm.class}
                    onChange={e => {
                      const cls = e.target.value;
                      const isNineOrTen = cls === '৯ম' || cls === '১০ম';
                      setExecEditForm({ ...execEditForm, class: cls, section: isNineOrTen ? 'বিজ্ঞান' : 'শাখা ক' });
                    }}
                    style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', background: '#fff' }}
                  >
                    <option value="৬ষ্ঠ">৬ষ্ঠ শ্রেণি</option>
                    <option value="৭ম">৭ম শ্রেণি</option>
                    <option value="৮ম">৮ম শ্রেণি</option>
                    <option value="৯ম">৯ম শ্রেণি</option>
                    <option value="১০ম">১০ম শ্রেণি</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 800, marginBottom: '3px' }}>শাখা/বিভাগ:</label>
                  <select
                    value={execEditForm.section}
                    onChange={e => setExecEditForm({ ...execEditForm, section: e.target.value })}
                    style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', background: '#fff' }}
                  >
                    {getClubSectionOptionsForClass(execEditForm.class).map(opt => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 800, marginBottom: '3px' }}>রোল:</label>
                  <input
                    type="text"
                    value={execEditForm.roll}
                    onChange={e => setExecEditForm({ ...execEditForm, roll: e.target.value })}
                    style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                  />
                </div>
              </div>
              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 800, marginBottom: '3px' }}>মোবাইল (ঐচ্ছিক):</label>
                <input
                  type="text"
                  value={execEditForm.phone}
                  onChange={e => setExecEditForm({ ...execEditForm, phone: e.target.value })}
                  style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                <button
                  type="button"
                  onClick={() => setEditingExecPost(null)}
                  style={{ background: '#f1f5f9', color: '#475569', border: '1px solid #cbd5e1', padding: '8px 14px', borderRadius: '6px', fontSize: '12.5px', cursor: 'pointer' }}
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  style={{ background: '#065f46', color: '#ffffff', border: 'none', padding: '8px 18px', borderRadius: '6px', fontSize: '12.5px', fontWeight: 800, cursor: 'pointer' }}
                >
                  💾 সংরক্ষণ করুন
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: EDIT GENERAL EXECUTIVE MEMBER */}
      {editingExecMember && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(15, 23, 42, 0.65)',
          backdropFilter: 'blur(3px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 99999,
          padding: '16px'
        }}>
          <div style={{
            background: '#ffffff',
            borderRadius: '12px',
            maxWidth: '460px',
            width: '100%',
            boxShadow: '0 20px 25px -5px rgba(0,0,0,0.25)',
            border: '2px solid #065f46',
            overflow: 'hidden'
          }}>
            <div style={{ background: '#065f46', color: '#ffffff', padding: '14px 18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <b style={{ fontSize: '15px' }}>✏️ কার্যনির্বাহী সদস্য তথ্য এডিট</b>
              <button
                type="button"
                onClick={() => setEditingExecMember(null)}
                style={{ background: 'none', border: 'none', color: '#ffffff', fontSize: '16px', cursor: 'pointer' }}
              >
                ✕
              </button>
            </div>
            <form onSubmit={handleSaveMemberEdit} style={{ padding: '16px' }}>
              <ClubStudentEntryPicker
                students={allStudents}
                accentColor="#065f46"
                onSelect={(picked) => setMemberEditForm(prev => ({
                  ...prev,
                  name: picked.name,
                  class: picked.class,
                  section: picked.section,
                  roll: picked.roll
                }))}
              />
              <div style={{ marginBottom: '10px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 800, marginBottom: '3px' }}>শিক্ষার্থীর নাম:</label>
                <input
                  type="text"
                  required
                  value={memberEditForm.name}
                  onChange={e => setMemberEditForm({ ...memberEditForm, name: e.target.value })}
                  style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '10px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 800, marginBottom: '3px' }}>শ্রেণি:</label>
                  <select
                    value={memberEditForm.class}
                    onChange={e => {
                      const c = e.target.value;
                      let sec = memberEditForm.section;
                      if ((c === '৯ম' || c === '১০ম') && !['বিজ্ঞান', 'মানবিক', 'ব্যবসায় শিক্ষা'].includes(sec)) {
                        sec = 'বিজ্ঞান';
                      } else if (c !== '৯ম' && c !== '১০ম' && !['শাখা ক', 'শাখা খ', 'সাধারণ'].includes(sec)) {
                        sec = 'শাখা ক';
                      }
                      setMemberEditForm({ ...memberEditForm, class: c, section: sec });
                    }}
                    style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px' }}
                  >
                    <option value="৬ষ্ঠ">৬ষ্ঠ শ্রেণি</option>
                    <option value="৭ম">৭ম শ্রেণি</option>
                    <option value="৮ম">৮ম শ্রেণি</option>
                    <option value="৯ম">৯ম শ্রেণি</option>
                    <option value="১০ম">১০ম শ্রেণি</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 800, marginBottom: '3px' }}>শাখা / বিভাগ:</label>
                  <select
                    value={memberEditForm.section}
                    onChange={e => setMemberEditForm({ ...memberEditForm, section: e.target.value })}
                    style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px' }}
                  >
                    {getSectionOptionsForClass(memberEditForm.class).map(opt => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 800, marginBottom: '3px' }}>রোল নং:</label>
                <input
                  type="text"
                  value={memberEditForm.roll}
                  onChange={e => setMemberEditForm({ ...memberEditForm, roll: e.target.value })}
                  style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                <button
                  type="button"
                  onClick={() => setEditingExecMember(null)}
                  style={{ background: '#f1f5f9', color: '#475569', border: '1px solid #cbd5e1', padding: '8px 14px', borderRadius: '6px', fontSize: '12.5px', cursor: 'pointer' }}
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  style={{ background: '#065f46', color: '#ffffff', border: 'none', padding: '8px 18px', borderRadius: '6px', fontSize: '12.5px', fontWeight: 800, cursor: 'pointer' }}
                >
                  💾 আপডেট সংরক্ষণ করুন
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* FEATURE 5: সদস্যপদের আবেদন */}
      {/* ========================================================================= */}
      {litTab === 'membership' && (
        <div style={{
          background: '#ffffff',
          border: '1.5px solid #bbf7d0',
          borderRadius: '12px',
          padding: '20px',
          boxShadow: '0 3px 10px rgba(4,120,87,0.05)'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '8px' }}>
            <div>
              <span style={{ background: '#ecfdf5', color: '#065f46', border: '1px solid #86efac', padding: '2px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: 800 }}>
                ফিচার ৫
              </span>
              <h3 style={{ margin: '4px 0 2px 0', fontSize: '18px', fontWeight: 900, color: '#065f46' }}>
                📋 মগড়া স্কুল ভাষা সাহিত্য ও বিতর্ক ক্লাব সদস্যপদের আবেদন ফরম
              </h3>
              <p style={{ margin: 0, fontSize: '12.5px', color: '#64748b' }}>
                ৬ষ্ঠ থেকে ১০ম শ্রেণির যে কোনো শিক্ষার্থী ক্লাবের নিয়মিত সদস্য হিসেবে অনলাইনে আবেদন করতে পারবে
              </p>
            </div>
            <button
              type="button"
              onClick={fillMemberDemo}
              style={{ background: '#f1f5f9', border: '1px solid #cbd5e1', padding: '6px 12px', borderRadius: '6px', fontSize: '12px', fontWeight: 700, cursor: 'pointer' }}
            >
              🪄 ডেমো তথ্য পূরণ
            </button>
          </div>

          {memberReceipt ? (
            <div style={{ background: '#ecfdf5', border: '2px solid #059669', borderRadius: '10px', padding: '18px', textAlign: 'center', marginBottom: '16px' }}>
              <div style={{ fontSize: '38px', marginBottom: '4px' }}>🎉</div>
              <h4 style={{ margin: '0 0 4px 0', color: '#065f46', fontSize: '17px' }}>সদস্যপদের আবেদন সফলভাবে গৃহীত হয়েছে!</h4>
              <p style={{ margin: '0 0 12px 0', fontSize: '12.5px', color: '#047857' }}>
                ট্র্যাকিং আইডি: <b style={{ background: '#ffffff', padding: '2px 8px', borderRadius: '4px', border: '1px solid #86efac' }}>{memberReceipt.tracking_id}</b>
              </p>
              <div style={{ maxWidth: '460px', margin: '0 auto 14px auto', background: '#ffffff', padding: '12px', borderRadius: '8px', border: '1px solid #bbf7d0', textAlign: 'left', fontSize: '12.5px' }}>
                <div><b>নাম:</b> {memberReceipt.student_name} (শ্রেণি {memberReceipt.class_name}, রোল {toBn(memberReceipt.roll_no)})</div>
                <div><b>বিভাগ:</b> {memberReceipt.department} • <b>মোবাইল:</b> {memberReceipt.mobile}</div>
                <div><b>আগ্রহের ক্ষেত্র:</b> {memberReceipt.interests}</div>
                <div><b>তারিখ:</b> {memberReceipt.date}</div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'center', gap: '8px' }}>
                <button
                  type="button"
                  onClick={() => handlePrintMemberReceipt(memberReceipt)}
                  style={{ background: '#065f46', color: '#ffffff', border: 'none', padding: '7px 16px', borderRadius: '6px', fontSize: '12.5px', fontWeight: 700, cursor: 'pointer' }}
                >
                  🖨️ আবেদন কপি প্রিন্ট
                </button>
                <button
                  type="button"
                  onClick={() => setMemberReceipt(null)}
                  style={{ background: '#f1f5f9', color: '#334155', border: '1px solid #cbd5e1', padding: '7px 14px', borderRadius: '6px', fontSize: '12.5px', cursor: 'pointer' }}
                >
                  নতুন আবেদন
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleMemberSubmit} style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '10px', padding: '18px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px', marginBottom: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 800, marginBottom: '4px' }}>শিক্ষার্থীর পূর্ণ নাম *</label>
                  <input
                    type="text"
                    required
                    value={memberForm.student_name}
                    onChange={e => setMemberForm({ ...memberForm, student_name: e.target.value })}
                    placeholder="যেমন: ফাতেমা আক্তার"
                    style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 800, marginBottom: '4px' }}>শ্রেণি *</label>
                  <select
                    value={memberForm.class_name}
                    onChange={e => setMemberForm({ ...memberForm, class_name: e.target.value })}
                    style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                  >
                    <option value="৬">৬ষ্ঠ শ্রেণি</option>
                    <option value="৭">৭ম শ্রেণি</option>
                    <option value="৮">৮ম শ্রেণি</option>
                    <option value="৯">৯ম শ্রেণি</option>
                    <option value="১০">১০ম শ্রেণি</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 800, marginBottom: '4px' }}>শ্রেণি রোল নং *</label>
                  <input
                    type="text"
                    required
                    value={memberForm.roll_no}
                    onChange={e => setMemberForm({ ...memberForm, roll_no: e.target.value })}
                    placeholder="যেমন: ২"
                    style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px', marginBottom: '14px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 800, marginBottom: '4px' }}>শাখা / বিভাগ</label>
                  <select
                    value={memberForm.department}
                    onChange={e => setMemberForm({ ...memberForm, department: e.target.value })}
                    style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                  >
                    <option value="সাধারণ">সাধারণ (৬ষ্ঠ-৮ম)</option>
                    <option value="বিজ্ঞান">বিজ্ঞান</option>
                    <option value="মানবিক">মানবিক</option>
                    <option value="ব্যবসায় শিক্ষা">ব্যবসায় শিক্ষা</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 800, marginBottom: '4px' }}>যোগাযোগের মোবাইল নম্বর *</label>
                  <input
                    type="text"
                    required
                    value={memberForm.mobile}
                    onChange={e => setMemberForm({ ...memberForm, mobile: e.target.value })}
                    placeholder="যেমন: 01712-998877"
                    style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 800, marginBottom: '4px' }}>আগ্রহের ক্ষেত্র</label>
                  <input
                    type="text"
                    value={memberForm.interests}
                    onChange={e => setMemberForm({ ...memberForm, interests: e.target.value })}
                    placeholder="যেমন: কবিতা, গল্প, আবৃত্তি, বাচনভঙ্গি"
                    style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                  />
                </div>
              </div>

              <button
                type="submit"
                style={{ background: '#047857', color: '#ffffff', border: 'none', padding: '10px 24px', borderRadius: '6px', fontSize: '13.5px', fontWeight: 800, cursor: 'pointer' }}
              >
                📝 সদস্যপদ আবেদন জমা দিন
              </button>
            </form>
          )}

          <div style={{ marginTop: '16px', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
            <button
              type="button"
              onClick={() => setLitTab('executive')}
              style={{ background: '#f1f5f9', color: '#334155', border: '1px solid #cbd5e1', padding: '8px 16px', borderRadius: '6px', fontSize: '12.5px', fontWeight: 700, cursor: 'pointer' }}
            >
              ⬅️ পূর্ববর্তী: কার্যনির্বাহী পরিষদ
            </button>
            <button
              type="button"
              onClick={() => setLitTab('programs')}
              style={{ background: '#047857', color: '#ffffff', border: 'none', padding: '8px 18px', borderRadius: '6px', fontSize: '13px', fontWeight: 800, cursor: 'pointer' }}
            >
              পরবর্তী ফিচার: বাৎসরিক কর্মসূচি ও ক্যালেন্ডার ➔
            </button>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* FEATURE 6: বাৎসরিক কর্মসূচি ও ক্যালেন্ডার */}
      {/* ========================================================================= */}
      {litTab === 'programs' && (
        <div style={{
          background: '#ffffff',
          border: '1.5px solid #bbf7d0',
          borderRadius: '12px',
          padding: '20px',
          boxShadow: '0 3px 10px rgba(4,120,87,0.05)'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '8px' }}>
            <div>
              <span style={{ background: '#ecfdf5', color: '#065f46', border: '1px solid #86efac', padding: '2px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: 800 }}>
                ফিচার ৬
              </span>
              <h3 style={{ margin: '4px 0 2px 0', fontSize: '18px', fontWeight: 900, color: '#065f46' }}>
                🗓️ বাৎসরিক সাহিত্য কর্মসূচি ও ইভেন্ট ক্যালেন্ডার (২০২৬)
              </h3>
              <p style={{ margin: 0, fontSize: '12.5px', color: '#64748b' }}>
                ১২ মাসের সুবিন্যস্ত সাহিত্য উৎসব, প্রতিযোগিতা, পাঠচক্র ও দেয়াল পত্রিকা প্রকাশের সময়সূচি
              </p>
            </div>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={handlePrintQuarterlyPad}
                style={{ background: '#f0fdf4', color: '#065f46', border: '1.5px solid #86efac', padding: '7px 13px', borderRadius: '6px', fontSize: '12px', fontWeight: 800, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '5px' }}
              >
                <span>🖨️</span>
                <span>ত্রৈমাসিক পরিকল্পনা প্রিন্ট</span>
              </button>
              <button
                type="button"
                onClick={handlePrintMonthlyCalendarPad}
                style={{ background: '#ecfdf5', color: '#047857', border: '1.5px solid #6ee7b7', padding: '7px 13px', borderRadius: '6px', fontSize: '12px', fontWeight: 800, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '5px' }}
              >
                <span>🖨️</span>
                <span>১২ মাসের ক্যালেন্ডার প্রিন্ট</span>
              </button>
              <button
                type="button"
                onClick={handlePrintProgramsPad}
                style={{ background: '#047857', color: '#ffffff', border: 'none', padding: '7px 14px', borderRadius: '6px', fontSize: '12px', fontWeight: 800, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '5px' }}
              >
                <span>🖨️</span>
                <span>২ পাতায় পূর্ণাঙ্গ প্যাড প্রিন্ট</span>
              </button>
            </div>
          </div>

          <div style={{
            background: '#ecfdf5',
            border: '1px solid #86efac',
            borderRadius: '8px',
            padding: '12px 16px',
            marginBottom: '16px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px'
          }}>
            <span style={{ fontSize: '28px' }}>📖</span>
            <div>
              <b style={{ color: '#065f46', fontSize: '14px' }}>সাপ্তাহিক লাইব্রেরি পাঠচক্র ও সাহিত্য আড্ডা</b>
              <div style={{ fontSize: '12.5px', color: '#166534' }}>
                প্রতি সপ্তাহের <b>বৃহস্পতিবার বিকাল ৩:৩০ মি.</b> বিদ্যালয় লাইব্রেরি কক্ষে অনুষ্ঠিত হয়।
              </div>
            </div>
          </div>

          {/* Quarterly Roadmap */}
          <div style={{ marginBottom: '22px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', flexWrap: 'wrap', gap: '8px' }}>
              <h4 style={{ margin: 0, fontSize: '15px', color: '#065f46', fontWeight: 800 }}>
                🎯 ত্রৈমাসিক কর্মপরিকল্পনা রোডম্যাপ (Quarterly Roadmap):
              </h4>
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={handlePrintQuarterlyPad}
                  style={{ background: '#f0fdf4', color: '#065f46', border: '1px solid #86efac', padding: '5px 12px', borderRadius: '6px', fontSize: '12px', fontWeight: 800, cursor: 'pointer' }}
                >
                  🖨️ ত্রৈমাসিক পরিকল্পনা প্যাডে প্রিন্ট
                </button>
                <button
                  type="button"
                  onClick={handleAddNewQuarter}
                  style={{ background: '#f0fdf4', color: '#047857', border: '1px solid #86efac', padding: '5px 12px', borderRadius: '6px', fontSize: '12px', fontWeight: 800, cursor: 'pointer' }}
                >
                  ➕ নতুন ত্রৈমাসিক রোডম্যাপ যুক্ত করুন
                </button>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '12px' }}>
              {quarterlyPlans.map((q, idx) => (
                <div key={q.id || idx} style={{
                  border: '1px solid #bbf7d0',
                  borderRadius: '10px',
                  padding: '14px',
                  background: '#f0fdf4',
                  borderTop: `4px solid ${q.color || '#059669'}`
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '6px' }}>
                    <span style={{ background: q.color || '#059669', color: '#ffffff', padding: '2px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 800 }}>
                      {q.quarter}
                    </span>
                    <div style={{ display: 'flex', gap: '4px' }}>
                      <button
                        type="button"
                        onClick={() => handleStartEditQuarter(q, idx)}
                        style={{ background: '#ffffff', border: '1px solid #bbf7d0', borderRadius: '4px', padding: '2px 6px', fontSize: '11px', cursor: 'pointer', color: '#047857' }}
                      >
                        ✏️ এডিট
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteQuarter(q.id || idx)}
                        style={{ background: '#fff1f2', border: '1px solid #fecdd3', borderRadius: '4px', padding: '2px 6px', fontSize: '11px', color: '#e11d48', cursor: 'pointer' }}
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                  <b style={{ fontSize: '13.5px', color: '#0f172a', display: 'block', marginBottom: '6px' }}>{q.title}</b>
                  <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '12px', color: '#334155', lineHeight: '1.5' }}>
                    {(q.items || []).map((it, i) => <li key={i}>{it}</li>)}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          {/* 12 Months Calendar */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', flexWrap: 'wrap', gap: '8px' }}>
              <h4 style={{ margin: 0, fontSize: '15px', color: '#065f46', fontWeight: 800 }}>
                🗓️ ১২ মাসের ধারাবাহিক ইভেন্ট ক্যালেন্ডার:
              </h4>
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={handlePrintMonthlyCalendarPad}
                  style={{ background: '#ecfdf5', color: '#065f46', border: '1px solid #6ee7b7', padding: '5px 12px', borderRadius: '6px', fontSize: '12px', fontWeight: 800, cursor: 'pointer' }}
                >
                  🖨️ ১২ মাসের ক্যালেন্ডার প্যাডে প্রিন্ট
                </button>
                <button
                  type="button"
                  onClick={handleAddNewMonth}
                  style={{ background: '#f0fdf4', color: '#047857', border: '1px solid #86efac', padding: '5px 12px', borderRadius: '6px', fontSize: '12px', fontWeight: 800, cursor: 'pointer' }}
                >
                  ➕ নতুন মাসের কর্মসূচি যুক্ত করুন
                </button>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '10px' }}>
              {monthlyCalendar.map((item, idx) => (
                <div
                  key={item.id || idx}
                  style={{
                    background: '#f8fafc',
                    border: '1px solid #cbd5e1',
                    borderRadius: '8px',
                    padding: '12px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: '6px'
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                      <span style={{ background: '#dcfce7', color: '#166534', fontSize: '10.5px', fontWeight: 800, padding: '1px 6px', borderRadius: '4px' }}>
                        {item.month} {item.tag ? `• ${item.tag}` : ''}
                      </span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <span style={{ fontSize: '11px', color: '#64748b' }}>{item.date}</span>
                        <button
                          type="button"
                          onClick={() => handleStartEditMonth(item, idx)}
                          style={{ background: '#ffffff', border: '1px solid #bbf7d0', borderRadius: '4px', padding: '1px 5px', fontSize: '10.5px', cursor: 'pointer', color: '#047857' }}
                        >
                          ✏️
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteMonth(item.id || idx)}
                          style={{ background: '#fff1f2', border: '1px solid #fecdd3', borderRadius: '4px', padding: '1px 5px', fontSize: '10.5px', color: '#e11d48', cursor: 'pointer' }}
                        >
                          🗑️
                        </button>
                      </div>
                    </div>
                    <div style={{ fontSize: '13px', fontWeight: 800, color: '#0f172a', marginTop: '3px' }}>
                      {item.title}
                    </div>
                  </div>
                  <div style={{ fontSize: '11px', color: '#475569', borderTop: '1px dashed #e2e8f0', paddingTop: '4px' }}>
                    👨‍🏫 দায়িত্বে: {item.coordinator || 'মোঃ আব্দুল খালেক'}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div style={{ marginTop: '16px', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
            <button
              type="button"
              onClick={() => setLitTab('membership')}
              style={{ background: '#f1f5f9', color: '#334155', border: '1px solid #cbd5e1', padding: '8px 16px', borderRadius: '6px', fontSize: '12.5px', fontWeight: 700, cursor: 'pointer' }}
            >
              ⬅️ পূর্ববর্তী: সদস্যপদের আবেদন
            </button>
            <button
              type="button"
              onClick={() => setLitTab('submission')}
              style={{ background: '#047857', color: '#ffffff', border: 'none', padding: '8px 18px', borderRadius: '6px', fontSize: '13px', fontWeight: 800, cursor: 'pointer' }}
            >
              পরবর্তী ফিচার: লেখা জমা ➔
            </button>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* FEATURE 7: লেখা জমা */}
      {/* ========================================================================= */}
      {litTab === 'submission' && (
        <div style={{
          background: '#ffffff',
          border: '1.5px solid #bbf7d0',
          borderRadius: '12px',
          padding: '20px',
          boxShadow: '0 3px 10px rgba(4,120,87,0.05)'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '8px' }}>
            <div>
              <span style={{ background: '#ecfdf5', color: '#065f46', border: '1px solid #86efac', padding: '2px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: 800 }}>
                ফিচার ৭
              </span>
              <h3 style={{ margin: '4px 0 2px 0', fontSize: '18px', fontWeight: 900, color: '#065f46' }}>
                ✍️ স্বরচিত লেখা জমা দিন (দেয়াল পত্রিকা ‘কিশলয়’)
              </h3>
              <p style={{ margin: 0, fontSize: '12.5px', color: '#64748b' }}>
                কবিতা, ছোটগল্প, ছড়া, প্রবন্ধ, বুক রিভিউ ও ক্রিয়েটিভ ইংলিশ রাইটিং জমা দিলে সম্পাদনা পরিষদ কর্তৃক কিশলয়ে প্রকাশিত হবে
              </p>
            </div>
            <button
              type="button"
              onClick={fillWriteDemo}
              style={{ background: '#f1f5f9', border: '1px solid #cbd5e1', padding: '6px 12px', borderRadius: '6px', fontSize: '12px', fontWeight: 700, cursor: 'pointer' }}
            >
              🪄 ডেমো লেখা পূরণ
            </button>
          </div>

          {writeReceipt ? (
            <div style={{ background: '#ecfdf5', border: '2px solid #059669', borderRadius: '10px', padding: '18px', textAlign: 'center', marginBottom: '16px' }}>
              <div style={{ fontSize: '38px', marginBottom: '4px' }}>📜</div>
              <h4 style={{ margin: '0 0 4px 0', color: '#065f46', fontSize: '17px' }}>তোমার লেখা সফলভাবে জমা হয়েছে!</h4>
              <p style={{ margin: '0 0 12px 0', fontSize: '12.5px', color: '#047857' }}>
                ট্র্যাকিং নম্বর: <b style={{ background: '#ffffff', padding: '2px 8px', borderRadius: '4px', border: '1px solid #86efac' }}>{writeReceipt.tracking_id}</b>
              </p>
              <div style={{ maxWidth: '480px', margin: '0 auto 14px auto', background: '#ffffff', padding: '14px', borderRadius: '8px', border: '1px solid #bbf7d0', textAlign: 'left', fontSize: '12.5px', lineHeight: '1.6' }}>
                <div><b>শিরোনাম:</b> {writeReceipt.title}</div>
                <div><b>লেখক:</b> {writeReceipt.student_name} (শ্রেণি {writeReceipt.class_name}, শাখা/বিভাগ: <b>{writeReceipt.section || writeReceipt.department || 'সাধারণ'}</b>, রোল {toBn(writeReceipt.roll_no)})</div>
                <div><b>ধরন:</b> {writeReceipt.type === 'poem' ? 'স্বরচিত কবিতা' : writeReceipt.type === 'story' ? 'ছোটগল্প' : writeReceipt.type === 'essay' ? 'প্রবন্ধ' : writeReceipt.type === 'rhyme' ? 'ছড়া' : writeReceipt.type}</div>
                {writeReceipt.file_name && (
                  <div style={{ marginTop: '4px', color: '#065f46', fontWeight: 700 }}>
                    <b>সংযুক্ত ফাইল:</b> 📎 {writeReceipt.file_name} <span style={{ color: '#64748b', fontWeight: 'normal' }}>({writeReceipt.file_size})</span>
                  </div>
                )}
                <div><b>স্থিতি:</b> <span style={{ color: '#d97706', fontWeight: 700 }}>সম্পাদনা পরিষদে অপেক্ষমাণ</span></div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'center', gap: '8px' }}>
                <button
                  type="button"
                  onClick={() => handlePrintWriteReceipt(writeReceipt)}
                  style={{ background: '#065f46', color: '#ffffff', border: 'none', padding: '7px 16px', borderRadius: '6px', fontSize: '12.5px', fontWeight: 700, cursor: 'pointer' }}
                >
                  🖨️ জমা রসিদ প্রিন্ট
                </button>
                <button
                  type="button"
                  onClick={() => setWriteReceipt(null)}
                  style={{ background: '#f1f5f9', color: '#334155', border: '1px solid #cbd5e1', padding: '7px 14px', borderRadius: '6px', fontSize: '12.5px', cursor: 'pointer' }}
                >
                  আরেকটি লেখা জমা দিন
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleWriteSubmit} style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '10px', padding: '18px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '12px', marginBottom: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 800, marginBottom: '4px' }}>লেখকের নাম *</label>
                  <input
                    type="text"
                    required
                    value={writeForm.student_name}
                    onChange={e => setWriteForm({ ...writeForm, student_name: e.target.value })}
                    placeholder="যেমন: ফারজানা মেহজাবীন"
                    style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 800, marginBottom: '4px' }}>শ্রেণি *</label>
                  <select
                    value={writeForm.class_name}
                    onChange={e => handleWriteClassChange(e.target.value)}
                    style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  >
                    <option value="৬">৬ষ্ঠ শ্রেণি</option>
                    <option value="৭">৭ম শ্রেণি</option>
                    <option value="৮">৮ম শ্রেণি</option>
                    <option value="৯">৯ম শ্রেণি</option>
                    <option value="১০">১০ম শ্রেণি</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 800, marginBottom: '4px' }}>শাখা / বিভাগ *</label>
                  <select
                    value={writeForm.section}
                    onChange={e => setWriteForm({ ...writeForm, section: e.target.value, department: e.target.value })}
                    style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  >
                    {getSectionOptionsForClass(writeForm.class_name).map(opt => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 800, marginBottom: '4px' }}>রোল নং</label>
                  <input
                    type="text"
                    value={writeForm.roll_no}
                    onChange={e => setWriteForm({ ...writeForm, roll_no: e.target.value })}
                    placeholder="যেমন: ৩"
                    style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 800, marginBottom: '4px' }}>লেখার ধরন *</label>
                  <select
                    value={writeForm.type}
                    onChange={e => setWriteForm({ ...writeForm, type: e.target.value })}
                    style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  >
                    <option value="poem">📜 স্বরচিত কবিতা</option>
                    <option value="story">📖 ছোটগল্প</option>
                    <option value="rhyme">🌸 ছড়া</option>
                    <option value="essay">💡 প্রবন্ধ / নিবন্ধ</option>
                    <option value="book_review">📝 বুক রিভিউ</option>
                    <option value="english">🇬🇧 Creative English Writing</option>
                  </select>
                </div>
              </div>

              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 800, marginBottom: '4px' }}>লেখার শিরোনাম *</label>
                <input
                  type="text"
                  required
                  value={writeForm.title}
                  onChange={e => setWriteForm({ ...writeForm, title: e.target.value })}
                  placeholder="যেমন: শব্দের খেয়ায় পদ্মা পার"
                  style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px', fontWeight: 800, marginBottom: '4px' }}>
                  <span>লেখার মূল বিষয়বস্তু (কবিতা/গল্প/প্রবন্ধ)</span>
                  <span style={{ fontSize: '11px', color: '#64748b', fontWeight: 'normal' }}>সরাসরি টাইপ করুন অথবা নিচে ফাইল আপলোড করুন</span>
                </label>
                <textarea
                  rows="6"
                  value={writeForm.content}
                  onChange={e => setWriteForm({ ...writeForm, content: e.target.value })}
                  placeholder="তোমার লেখাটি এখানে নির্ভুল বানানে টাইপ করো (অথবা সরাসরি খাতার ছবি / ওয়ার্ড / পিডিএফ ফাইল নিচে আপলোড করুন)..."
                  style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', lineHeight: '1.6', boxSizing: 'border-box' }}
                />
              </div>

              {/* FILE UPLOAD ATTACHMENT AREA */}
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px', fontWeight: 800, marginBottom: '6px' }}>
                  <span style={{ color: '#065f46', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span>📎 স্বরচিত লেখার ফাইল আপলোড (File Upload)</span>
                    <span style={{ fontSize: '11px', color: '#64748b', fontWeight: 600 }}>[হাতে লেখার ছবি / ওয়ার্ড / পিডিএফ]</span>
                  </span>
                  <span style={{ fontSize: '11px', color: '#047857', fontWeight: 600 }}>
                    সমর্থিত: PDF, Word (docx/doc), Text (txt), ছবি (jpg/png) • সর্বোচ্চ ১০MB
                  </span>
                </label>

                {!writeForm.file_name ? (
                  <div
                    onClick={() => writeFileInputRef.current?.click()}
                    onDragOver={e => { e.preventDefault(); setIsDragging(true); }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={e => {
                      e.preventDefault();
                      setIsDragging(false);
                      if (e.dataTransfer.files?.[0]) handleFileProcess(e.dataTransfer.files[0]);
                    }}
                    style={{
                      border: isDragging ? '2px dashed #059669' : '2px dashed #94a3b8',
                      background: isDragging ? '#ecfdf5' : '#ffffff',
                      borderRadius: '8px',
                      padding: '16px 14px',
                      textAlign: 'center',
                      cursor: 'pointer',
                      transition: 'all 0.2s'
                    }}
                  >
                    <input
                      type="file"
                      ref={writeFileInputRef}
                      onChange={e => { if (e.target.files?.[0]) handleFileProcess(e.target.files[0]); }}
                      accept=".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png,.webp"
                      style={{ display: 'none' }}
                    />
                    <div style={{ fontSize: '26px', marginBottom: '4px' }}>📄 📤</div>
                    <div style={{ fontSize: '13.5px', fontWeight: 800, color: '#1e293b' }}>
                      ফাইল নির্বাচন করতে এখানে ক্লিক করুন অথবা ফাইলটি ড্র্যাগ করে ছেড়ে দিন
                    </div>
                    <div style={{ fontSize: '11.5px', color: '#64748b', marginTop: '3px' }}>
                      খাতায় স্বহস্তে লেখা কবিতা/গল্পের ছবি (.jpg, .png), মাইক্রোসফট ওয়ার্ড (.docx), অথবা পিডিএফ (.pdf)
                    </div>
                  </div>
                ) : (
                  <div style={{
                    background: '#ecfdf5',
                    border: '1.5px solid #059669',
                    borderRadius: '8px',
                    padding: '12px 16px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '12px',
                    flexWrap: 'wrap'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <span style={{ fontSize: '26px' }}>
                        {writeForm.file_type?.includes('image') ? '🖼️' : writeForm.file_name.endsWith('.pdf') ? '📕' : '📝'}
                      </span>
                      <div>
                        <div style={{ fontSize: '13.5px', fontWeight: 800, color: '#065f46' }}>
                          {writeForm.file_name}
                        </div>
                        <div style={{ fontSize: '11.5px', color: '#047857' }}>
                          সাইজ: {writeForm.file_size} • ফাইল সফলভাবে সংযুক্ত হয়েছে
                        </div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      {writeForm.file_data && writeForm.file_type?.includes('image') && (
                        <img
                          src={writeForm.file_data}
                          alt="সংযুক্ত প্রিভিউ"
                          style={{ width: '42px', height: '42px', objectFit: 'cover', borderRadius: '4px', border: '1px solid #86efac' }}
                        />
                      )}
                      <button
                        type="button"
                        onClick={handleRemoveFile}
                        style={{ background: '#fee2e2', color: '#dc2626', border: '1px solid #fca5a5', padding: '6px 12px', borderRadius: '6px', fontSize: '12px', fontWeight: 700, cursor: 'pointer' }}
                      >
                        ✕ ফাইল বাতিল
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <button
                type="submit"
                style={{ background: '#047857', color: '#ffffff', border: 'none', padding: '10px 24px', borderRadius: '6px', fontSize: '13.5px', fontWeight: 800, cursor: 'pointer' }}
              >
                🚀 লেখা জমা দিন
              </button>
            </form>
          )}

          <div style={{ marginTop: '16px', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
            <button
              type="button"
              onClick={() => setLitTab('programs')}
              style={{ background: '#f1f5f9', color: '#334155', border: '1px solid #cbd5e1', padding: '8px 16px', borderRadius: '6px', fontSize: '12.5px', fontWeight: 700, cursor: 'pointer' }}
            >
              ⬅️ পূর্ববর্তী: বাৎসরিক কর্মসূচি
            </button>
            <button
              type="button"
              onClick={() => setLitTab('competitions')}
              style={{ background: '#047857', color: '#ffffff', border: 'none', padding: '8px 18px', borderRadius: '6px', fontSize: '13px', fontWeight: 800, cursor: 'pointer' }}
            >
              পরবর্তী ফিচার: সাহিত্য প্রতিযোগিতা ও ফলাফল ➔
            </button>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* FEATURE 8: সাহিত্য প্রতিযোগিতা ও ফলাফল */}
      {/* ========================================================================= */}
      {litTab === 'competitions' && (
        <div>
          <div style={{
            background: '#ffffff',
            border: '1.5px solid #bbf7d0',
            borderRadius: '12px',
            padding: '16px',
            marginBottom: '16px'
          }}>
            <span style={{ background: '#ecfdf5', color: '#065f46', border: '1px solid #86efac', padding: '2px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: 800 }}>
              ফিচার ৮
            </span>
            <h3 style={{ margin: '4px 0 2px 0', fontSize: '18px', fontWeight: 900, color: '#065f46' }}>
              📜 সাহিত্য প্রতিযোগিতা আয়োজন, বিচারকমণ্ডলীর স্কোরিং ও ফলাফল প্রস্তুত
            </h3>
            <p style={{ margin: 0, fontSize: '12.5px', color: '#64748b' }}>
              আবৃত্তি, রচনা, উপস্থিত বক্তৃতা ও সুন্দর হাতের লেখা প্রতিযোগিতা নিয়ন্ত্রণ ও চূড়ান্ত মেধা তালিকা প্রকাশ
            </p>
          </div>

          <ClubCompetitionEngine activeClub="literature" teachers={teachers} />

          <div style={{ marginTop: '16px', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
            <button
              type="button"
              onClick={() => setLitTab('submission')}
              style={{ background: '#f1f5f9', color: '#334155', border: '1px solid #cbd5e1', padding: '8px 16px', borderRadius: '6px', fontSize: '12.5px', fontWeight: 700, cursor: 'pointer' }}
            >
              ⬅️ পূর্ববর্তী: লেখা জমা
            </button>
            <button
              type="button"
              onClick={() => setLitTab('showcase')}
              style={{ background: '#047857', color: '#ffffff', border: 'none', padding: '8px 18px', borderRadius: '6px', fontSize: '13px', fontWeight: 800, cursor: 'pointer' }}
            >
              পরবর্তী ফিচার: দেয়াল পত্রিকা প্রকাশ ➔
            </button>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* FEATURE 9: দেয়াল পত্রিকা প্রকাশ (কিশলয়) */}
      {/* ========================================================================= */}
      {litTab === 'showcase' && (
        <div style={{
          background: '#ffffff',
          border: '1.5px solid #bbf7d0',
          borderRadius: '12px',
          padding: '20px',
          boxShadow: '0 3px 10px rgba(4,120,87,0.05)'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '8px' }}>
            <div>
              <span style={{ background: '#ecfdf5', color: '#065f46', border: '1px solid #86efac', padding: '2px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: 800 }}>
                ফিচার ৯
              </span>
              <h3 style={{ margin: '4px 0 2px 0', fontSize: '18px', fontWeight: 900, color: '#065f46' }}>
                📰 দেয়াল পত্রিকা ‘কিশলয়’ — প্রকাশনা ও সাহিত্য শোকেস
              </h3>
              <p style={{ margin: 0, fontSize: '12.5px', color: '#64748b' }}>
                মগড়া পালস্ ইউনিয়ন উচ্চ বিদ্যালয়ের শিক্ষার্থীদের স্বহস্তে রচিত কবিতা, গল্প ও চিত্রাঙ্কনের ত্রৈমাসিক সংকলন
              </p>
            </div>
            <button
              type="button"
              onClick={() => setLitTab('submission')}
              style={{ background: '#047857', color: '#ffffff', border: 'none', padding: '8px 16px', borderRadius: '6px', fontSize: '12.5px', fontWeight: 800, cursor: 'pointer' }}
            >
              ➕ নতুন লেখা জমা দিন ➔
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '16px' }}>
            {DEFAULT_KISHALAYA_ITEMS.map(item => (
              <div
                key={item.id}
                style={{
                  background: '#f8fafc',
                  border: '1.5px solid #cbd5e1',
                  borderRadius: '10px',
                  padding: '16px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between'
                }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <span style={{ background: '#dcfce7', color: '#166534', fontSize: '11px', fontWeight: 800, padding: '2px 8px', borderRadius: '4px' }}>
                      {item.type}
                    </span>
                    <span style={{ fontSize: '11px', color: '#64748b' }}>{item.date}</span>
                  </div>
                  <h4 style={{ margin: '4px 0', fontSize: '16.5px', color: '#0f172a', fontWeight: 900 }}>
                    {item.title}
                  </h4>
                  <div style={{ fontSize: '12px', color: '#047857', fontWeight: 700, marginBottom: '8px' }}>
                    ✍️ {item.author} ({item.class_info})
                  </div>
                  <p style={{ margin: 0, fontSize: '12.5px', color: '#475569', lineHeight: '1.6', fontStyle: 'italic' }}>
                    “{item.excerpt}”
                  </p>
                </div>

                <div style={{ marginTop: '14px', paddingTop: '10px', borderTop: '1px dashed #cbd5e1', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <small style={{ color: '#64748b', fontSize: '11px' }}>{item.issue}</small>
                  <button
                    type="button"
                    onClick={() => setReadingItem(item)}
                    style={{ background: '#047857', color: '#ffffff', border: 'none', padding: '5px 12px', borderRadius: '5px', fontSize: '12px', fontWeight: 700, cursor: 'pointer' }}
                  >
                    📖 সম্পূর্ণ পড়ুন
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div style={{ marginTop: '16px', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
            <button
              type="button"
              onClick={() => setLitTab('competitions')}
              style={{ background: '#f1f5f9', color: '#334155', border: '1px solid #cbd5e1', padding: '8px 16px', borderRadius: '6px', fontSize: '12.5px', fontWeight: 700, cursor: 'pointer' }}
            >
              ⬅️ পূর্ববর্তী: সাহিত্য প্রতিযোগিতা
            </button>
            <button
              type="button"
              onClick={() => setLitTab('achievements')}
              style={{ background: '#047857', color: '#ffffff', border: 'none', padding: '8px 18px', borderRadius: '6px', fontSize: '13px', fontWeight: 800, cursor: 'pointer' }}
            >
              পরবর্তী ফিচার: অর্জন ও ট্রফি গ্যালারি ➔
            </button>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* FEATURE 10: অর্জন ও ট্রফি গ্যালারি */}
      {/* ========================================================================= */}
      {litTab === 'achievements' && (
        <div style={{
          background: '#ffffff',
          border: '1.5px solid #bbf7d0',
          borderRadius: '12px',
          padding: '20px',
          boxShadow: '0 3px 10px rgba(4,120,87,0.05)'
        }}>
          <div style={{ marginBottom: '16px' }}>
            <span style={{ background: '#ecfdf5', color: '#065f46', border: '1px solid #86efac', padding: '2px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: 800 }}>
              ফিচার ১০
            </span>
            <h3 style={{ margin: '4px 0 2px 0', fontSize: '18px', fontWeight: 900, color: '#065f46' }}>
              🏆 ক্লাবের গৌরবময় অর্জন ও ট্রফি গ্যালারি
            </h3>
            <p style={{ margin: 0, fontSize: '12.5px', color: '#64748b' }}>
              উপজেলা, জেলা ও জাতীয় পর্যায়ে মগড়া স্কুল ভাষা সাহিত্য ও বিতর্ক ক্লাবের অবিস্মরণীয় সাফল্যগাথা
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '14px' }}>
            {[
              {
                icon: '🏆',
                year: '২০২৫',
                title: 'কালিহাতি উপজেলা সাহিত্য সপ্তাহ — সামগ্রিক চ্যাম্পিয়ন',
                desc: 'আবৃত্তি ও স্বরচিত গল্প প্রতিযোগিতায় উপজেলার সকল বিদ্যালয়ের মধ্যে সর্বোচ্চ পয়েন্ট অর্জন।',
                status: 'চ্যাম্পিয়ন ট্রফি'
              },
              {
                icon: '🥇',
                year: '২০২৫',
                title: 'টাঙ্গাইল জেলা সৃজনশীল মেধা অন্বেষণ — ১ম স্থান',
                desc: '‘ভাষা ও সাহিত্য’ বিভাগে ১০ম শ্রেণির শিক্ষার্থী তানভীর আহমেদ জেলা পর্যায়ে প্রথম স্থান অধিকার করেন।',
                status: 'স্বর্ণপদক ও সনদ'
              },
              {
                icon: '🥈',
                year: '২০২৪',
                title: 'জাতীয় রবীন্দ্র-নজরুল জন্মজয়ন্তী কবিতা আবৃত্তি — ২য় স্থান',
                desc: 'উপজেলা পর্যায়ের চূড়ান্ত পর্বে ৯ম শ্রেণির ছাত্রী ফাতেমা আক্তার নজরুলের ‘বিদ্রোহী’ আবৃত্তি করে রানার্স-আপ হন।',
                status: 'রৌপ্যপদক'
              },
              {
                icon: '🎖️',
                year: '২০২৪',
                title: 'জেলা পর্যায়ে ‘সেরা দেয়াল পত্রিকা’ বিশেষ স্বীকৃতি',
                desc: 'মগড়া পালস্ স্কুলের ত্রৈমাসিক দেয়াল পত্রিকা ‘কিশলয়’ টাঙ্গাইল জেলার মধ্যে শ্রেষ্ঠ দেয়াল পত্রিকা হিসেবে পুরস্কৃত।',
                status: 'বিশেষ স্মারক'
              }
            ].map((ach, idx) => (
              <div
                key={idx}
                style={{
                  background: 'linear-gradient(135deg, #f0fdf4 0%, #ecfdf5 100%)',
                  border: '1.5px solid #86efac',
                  borderRadius: '10px',
                  padding: '16px',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '12px'
                }}
              >
                <div style={{ fontSize: '32px' }}>{ach.icon}</div>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                    <span style={{ background: '#dcfce7', color: '#166534', fontSize: '10.5px', fontWeight: 800, padding: '1px 6px', borderRadius: '4px' }}>
                      {ach.year}
                    </span>
                    <span style={{ background: '#fef3c7', color: '#92400e', fontSize: '10.5px', fontWeight: 800, padding: '1px 6px', borderRadius: '4px' }}>
                      {ach.status}
                    </span>
                  </div>
                  <h4 style={{ margin: '0 0 4px 0', fontSize: '14.5px', color: '#0f172a', fontWeight: 800 }}>
                    {ach.title}
                  </h4>
                  <p style={{ margin: 0, fontSize: '12px', color: '#475569', lineHeight: '1.5' }}>
                    {ach.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div style={{ marginTop: '16px', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
            <button
              type="button"
              onClick={() => setLitTab('showcase')}
              style={{ background: '#f1f5f9', color: '#334155', border: '1px solid #cbd5e1', padding: '8px 16px', borderRadius: '6px', fontSize: '12.5px', fontWeight: 700, cursor: 'pointer' }}
            >
              ⬅️ পূর্ববর্তী: দেয়াল পত্রিকা প্রকাশ
            </button>
            <button
              type="button"
              onClick={() => setLitTab('conduct')}
              style={{ background: '#047857', color: '#ffffff', border: 'none', padding: '8px 18px', borderRadius: '6px', fontSize: '13px', fontWeight: 800, cursor: 'pointer' }}
            >
              পরবর্তী ফিচার: শৃংখলা ও আচরণ বিধি ➔
            </button>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* FEATURE 11: শৃংখলা ও আচরণ বিধি */}
      {/* ========================================================================= */}
      {litTab === 'conduct' && (
        <div style={{
          background: '#ffffff',
          border: '1.5px solid #bbf7d0',
          borderRadius: '12px',
          padding: '22px',
          boxShadow: '0 3px 10px rgba(4,120,87,0.05)'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '8px' }}>
            <div>
              <span style={{ background: '#ecfdf5', color: '#065f46', border: '1px solid #86efac', padding: '2px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: 800 }}>
                ফিচার ১১
              </span>
              <h3 style={{ margin: '4px 0 2px 0', fontSize: '19px', fontWeight: 900, color: '#065f46' }}>
                ⚖️ মগড়া স্কুল ভাষা সাহিত্য ও বিতর্ক ক্লাব — শৃংখলা ও আচরণ বিধি (Code of Conduct)
              </h3>
              <p style={{ margin: 0, fontSize: '12.5px', color: '#64748b' }}>
                ক্লাবের প্রত্যেক সদস্য ও কার্যনির্বাহী পরিষদ সদস্যের জন্য অবশ্য পালনীয় ৭টি শৃঙ্খলা বিধি
              </p>
            </div>
            <button
              type="button"
              onClick={handlePrintConductPad}
              style={{ background: '#047857', color: '#ffffff', border: 'none', padding: '8px 14px', borderRadius: '6px', fontSize: '12.5px', fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
            >
              <span>🖨️</span>
              <span>আচরণ বিধি প্রিন্ট</span>
            </button>
          </div>

          {/* 7 Rules Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '10px', marginBottom: '20px' }}>
            {[
              { num: '১', rule: 'বাংলা ও ইংরেজি উভয় ভাষার প্রতি সম্মান প্রদর্শন করতে হবে।' },
              { num: '২', rule: 'ভাষা ব্যবহারে শালীনতা ও শুদ্ধতা বজায় রাখতে হবে।' },
              { num: '৩', rule: 'অন্যের লেখা অনুমতি ছাড়া নিজের নামে প্রকাশ করা যাবে না।' },
              { num: '৪', rule: 'সাহিত্যচর্চায় ধর্ম, বর্ণ, লিঙ্গ বা ব্যক্তিগত পরিচয় নিয়ে বিদ্বেষমূলক বক্তব্য দেওয়া যাবে না।' },
              { num: '৫', rule: 'অন্যের মতামত ও সৃজনশীলতাকে সম্মান করতে হবে।' },
              { num: '৬', rule: 'সাহিত্য ও প্রকাশনার ক্ষেত্রে তথ্যের সত্যতা যাচাই করতে হবে।' },
              { num: '৭', rule: 'ক্লাবের কার্যক্রমে নিয়মিত অংশগ্রহণ করতে হবে।' }
            ].map(r => (
              <div
                key={r.num}
                style={{
                  background: '#f8fafc',
                  border: '1.5px solid #cbd5e1',
                  borderRadius: '8px',
                  padding: '12px 16px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.02)'
                }}
              >
                <div style={{
                  background: '#047857',
                  color: '#ffffff',
                  fontWeight: 900,
                  fontSize: '13px',
                  width: '30px',
                  height: '30px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}>
                  {r.num}
                </div>
                <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#1e293b', lineHeight: '1.5' }}>
                  {r.rule}
                </div>
              </div>
            ))}
          </div>

          {/* Member Pledge Box */}
          <div style={{
            background: 'linear-gradient(135deg, #f0fdf4 0%, #ecfdf5 100%)',
            border: '2px dashed #059669',
            borderRadius: '10px',
            padding: '16px 20px',
            textAlign: 'center'
          }}>
            <b style={{ color: '#065f46', fontSize: '14px', display: 'block', marginBottom: '4px' }}>
              📜 ক্লাবের সদস্যের নৈতিক অঙ্গীকার (Student Pledge)
            </b>
            <p style={{ margin: 0, fontSize: '13px', color: '#166534', lineHeight: '1.7', fontStyle: 'italic' }}>
              “আমি শপথ করছি যে, আমি মগড়া স্কুল ভাষা সাহিত্য ও বিতর্ক ক্লাবের প্রতিটি নিয়ম ও শৃংখলা নিষ্ঠার সাথে মেনে চলব। মাতৃভাষার শুদ্ধতা রক্ষা করব, সকল ভাষার প্রতি শ্রদ্ধাশীল হব এবং আমার সৃজনশীল মনন দিয়ে সমাজ ও দেশের কল্যাণে অবদান রাখব।”
            </p>
          </div>

          <div style={{ marginTop: '16px', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
            <button
              type="button"
              onClick={() => setLitTab('achievements')}
              style={{ background: '#f1f5f9', color: '#334155', border: '1px solid #cbd5e1', padding: '8px 16px', borderRadius: '6px', fontSize: '12.5px', fontWeight: 700, cursor: 'pointer' }}
            >
              ⬅️ পূর্ববর্তী: অর্জন ও ট্রফি গ্যালারি
            </button>
            <button
              type="button"
              onClick={() => setLitTab('identity')}
              style={{ background: '#047857', color: '#ffffff', border: 'none', padding: '8px 18px', borderRadius: '6px', fontSize: '13px', fontWeight: 800, cursor: 'pointer' }}
            >
              ১ম ফিচার: ক্লাব পরিচিতি ➔
            </button>
          </div>
        </div>
      )}

      {/* READING MODAL FOR KISHALAYA ARTICLES */}
      {readingItem && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(15, 23, 42, 0.7)',
          backdropFilter: 'blur(3px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 99999,
          padding: '16px'
        }}>
          <div style={{
            background: '#ffffff',
            borderRadius: '14px',
            maxWidth: '600px',
            width: '100%',
            maxHeight: '85vh',
            overflowY: 'auto',
            boxShadow: '0 20px 25px -5px rgba(0,0,0,0.3)',
            border: '2px solid #059669'
          }}>
            <div style={{ background: '#065f46', color: '#ffffff', padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <span style={{ background: '#dcfce7', color: '#166534', fontSize: '11px', fontWeight: 800, padding: '2px 8px', borderRadius: '4px' }}>
                  {readingItem.type}
                </span>
                <h3 style={{ margin: '4px 0 0 0', fontSize: '18px', fontWeight: 900 }}>
                  {readingItem.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setReadingItem(null)}
                style={{ background: 'none', border: 'none', color: '#ffffff', fontSize: '20px', cursor: 'pointer' }}
              >
                ✕
              </button>
            </div>

            <div style={{ padding: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px dashed #cbd5e1', paddingBottom: '10px', marginBottom: '14px', fontSize: '12.5px' }}>
                <div>
                  <b>লেখক:</b> {readingItem.author} ({readingItem.class_info})
                </div>
                <div style={{ color: '#64748b' }}>
                  📅 {readingItem.date}
                </div>
              </div>

              <div style={{
                background: '#f8fafc',
                border: '1px solid #e2e8f0',
                borderRadius: '8px',
                padding: '16px',
                fontSize: '14px',
                lineHeight: '1.8',
                color: '#1e293b',
                whiteSpace: 'pre-line',
                fontFamily: readingItem.type.includes('English') ? 'Arial, sans-serif' : "'SolaimanLipi', sans-serif"
              }}>
                {readingItem.full_text}
              </div>

              <div style={{ marginTop: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <small style={{ color: '#64748b' }}>দেয়াল পত্রিকা ‘কিশলয়’ • মগড়া স্কুল ভাষা সাহিত্য ও বিতর্ক ক্লাব</small>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    type="button"
                    onClick={() => handlePrintReadingItem(readingItem)}
                    style={{ background: '#047857', color: '#ffffff', border: 'none', padding: '7px 14px', borderRadius: '6px', fontSize: '12.5px', fontWeight: 800, cursor: 'pointer' }}
                  >
                    🖨️ অফিসিয়াল প্যাডে প্রিন্ট
                  </button>
                  <button
                    type="button"
                    onClick={() => setReadingItem(null)}
                    style={{ background: '#f1f5f9', color: '#334155', border: '1px solid #cbd5e1', padding: '7px 14px', borderRadius: '6px', fontSize: '12.5px', fontWeight: 700, cursor: 'pointer' }}
                  >
                    বন্ধ করুন
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* EDIT/ADD OBJECTIVE MODAL */}
      {editingObjective && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(15, 23, 42, 0.65)', zIndex: 100001,
          display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px'
        }}>
          <div style={{ background: '#ffffff', borderRadius: '12px', maxWidth: '480px', width: '100%', padding: '24px', borderTop: '5px solid #047857' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <h3 style={{ margin: 0, fontSize: '17px', color: '#065f46', fontWeight: 900 }}>
                {editingObjective.isNew ? '➕ নতুন লক্ষ্য ও উদ্দেশ্য যুক্ত করুন' : '✏️ লক্ষ্য ও উদ্দেশ্য সম্পাদনা'}
              </h3>
              <button type="button" onClick={() => setEditingObjective(null)} style={{ background: 'none', border: 'none', fontSize: '18px', cursor: 'pointer', color: '#64748b' }}>✕</button>
            </div>
            <form onSubmit={handleSaveObjectiveEdit}>
              <div style={{ display: 'grid', gridTemplateColumns: '80px 1fr', gap: '10px', marginBottom: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, marginBottom: '4px' }}>আইকন:</label>
                  <input type="text" value={objectiveEditForm.icon} onChange={e => setObjectiveEditForm({ ...objectiveEditForm, icon: e.target.value })} style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', textAlign: 'center' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, marginBottom: '4px' }}>লক্ষ্যের শিরোনাম: *</label>
                  <input type="text" required value={objectiveEditForm.title} onChange={e => setObjectiveEditForm({ ...objectiveEditForm, title: e.target.value })} style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px' }} />
                </div>
              </div>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, marginBottom: '4px' }}>বিস্তারিত বিবরণ: *</label>
                <textarea rows="3" required value={objectiveEditForm.text} onChange={e => setObjectiveEditForm({ ...objectiveEditForm, text: e.target.value })} style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px' }} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                <button type="button" onClick={() => setEditingObjective(null)} style={{ background: '#f1f5f9', color: '#475569', border: '1px solid #cbd5e1', padding: '8px 16px', borderRadius: '6px', fontSize: '13px', fontWeight: 700, cursor: 'pointer' }}>বাতিল</button>
                <button type="submit" style={{ background: '#047857', color: '#ffffff', border: 'none', padding: '8px 18px', borderRadius: '6px', fontSize: '13px', fontWeight: 800, cursor: 'pointer' }}>সংরক্ষণ করুন</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT QUARTERLY ROADMAP MODAL */}
      {editingQuarter && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(15, 23, 42, 0.65)', zIndex: 100001,
          display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px'
        }}>
          <div style={{ background: '#ffffff', borderRadius: '12px', maxWidth: '520px', width: '100%', padding: '24px', borderTop: '5px solid #047857' }}>
            <h3 style={{ margin: '0 0 14px 0', fontSize: '17px', color: '#065f46', fontWeight: 900 }}>✏️ ত্রৈমাসিক কর্মপরিকল্পনা সম্পাদনা</h3>
            <form onSubmit={handleSaveQuarterEdit}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, marginBottom: '4px' }}>সময়কাল / কোয়ার্টার:</label>
                  <input type="text" required value={quarterEditForm.quarter} onChange={e => setQuarterEditForm({ ...quarterEditForm, quarter: e.target.value })} style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, marginBottom: '4px' }}>শিরোনাম:</label>
                  <input type="text" required value={quarterEditForm.title} onChange={e => setQuarterEditForm({ ...quarterEditForm, title: e.target.value })} style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px' }} />
                </div>
              </div>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, marginBottom: '4px' }}>কার্যক্রমসমূহ (প্রতি লাইনে একটি):</label>
                <textarea rows="4" value={quarterEditForm.itemsText} onChange={e => setQuarterEditForm({ ...quarterEditForm, itemsText: e.target.value })} style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px' }} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                <button type="button" onClick={() => setEditingQuarter(null)} style={{ background: '#f1f5f9', color: '#475569', border: '1px solid #cbd5e1', padding: '8px 16px', borderRadius: '6px', fontSize: '13px', fontWeight: 700, cursor: 'pointer' }}>বাতিল</button>
                <button type="submit" style={{ background: '#047857', color: '#ffffff', border: 'none', padding: '8px 18px', borderRadius: '6px', fontSize: '13px', fontWeight: 800, cursor: 'pointer' }}>সংরক্ষণ করুন</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT MONTHLY CALENDAR MODAL */}
      {editingMonth && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(15, 23, 42, 0.65)', zIndex: 100001,
          display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px'
        }}>
          <div style={{ background: '#ffffff', borderRadius: '12px', maxWidth: '480px', width: '100%', padding: '24px', borderTop: '5px solid #047857' }}>
            <h3 style={{ margin: '0 0 14px 0', fontSize: '17px', color: '#065f46', fontWeight: 900 }}>✏️ মাসিক ইভেন্ট ক্যালেন্ডার সম্পাদনা</h3>
            <form onSubmit={handleSaveMonthEdit}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, marginBottom: '4px' }}>মাসের নাম:</label>
                  <input type="text" required value={monthEditForm.month} onChange={e => setMonthEditForm({ ...monthEditForm, month: e.target.value })} style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, marginBottom: '4px' }}>সম্ভাব্য তারিখ:</label>
                  <input type="text" value={monthEditForm.date} onChange={e => setMonthEditForm({ ...monthEditForm, date: e.target.value })} style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px' }} />
                </div>
              </div>
              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, marginBottom: '4px' }}>কর্মসূচি / ইভেন্ট:</label>
                <input type="text" required value={monthEditForm.title} onChange={e => setMonthEditForm({ ...monthEditForm, title: e.target.value })} style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px' }} />
              </div>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, marginBottom: '4px' }}>দায়িত্বপ্রাপ্ত শিক্ষক:</label>
                <input type="text" value={monthEditForm.coordinator} onChange={e => setMonthEditForm({ ...monthEditForm, coordinator: e.target.value })} style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px' }} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                <button type="button" onClick={() => setEditingMonth(null)} style={{ background: '#f1f5f9', color: '#475569', border: '1px solid #cbd5e1', padding: '8px 16px', borderRadius: '6px', fontSize: '13px', fontWeight: 700, cursor: 'pointer' }}>বাতিল</button>
                <button type="submit" style={{ background: '#047857', color: '#ffffff', border: 'none', padding: '8px 18px', borderRadius: '6px', fontSize: '13px', fontWeight: 800, cursor: 'pointer' }}>সংরক্ষণ করুন</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

