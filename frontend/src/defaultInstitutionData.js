// Default Institutional Data for Magra Pals Union High School
// Covers all 12 submenus of "প্রাতিষ্ঠানিক তথ্য"
import { pushKeyToCloud } from './supabaseClient.js';
import { getActiveAcademicYear, resolveStudentsForYear, toBnDigitsYear } from './academicYearUtils.js';
import { MOCK_STUDENTS, MOCK_TEACHERS, MOCK_STAFF, isLegacyClass7SeedStudent } from './mockData.js';
import { syncComputerLabsToStockStorage } from './labStockSync.js';

/**
 * Computes live totals from entered student, active teacher, and active staff lists.
 */
export function getLiveInstitutionPersonCounts() {
  let studentList = [];
  try {
    const rawSt = localStorage.getItem('magra_db_students');
    if (rawSt === null) {
      studentList = Array.isArray(MOCK_STUDENTS) ? MOCK_STUDENTS : [];
    } else {
      const parsed = JSON.parse(rawSt);
      studentList = Array.isArray(parsed) ? parsed : [];
    }
  } catch {
    studentList = Array.isArray(MOCK_STUDENTS) ? MOCK_STUDENTS : [];
  }

  const activeYear = getActiveAcademicYear();
  const activeStudents = resolveStudentsForYear(studentList, activeYear).filter(s => {
    if (!s || isLegacyClass7SeedStudent(s)) return false;
    const st = String(s.status || 'active').trim().toLowerCase();
    return st !== 'inactive' && st !== 'tc' && st !== 'archived' && st !== 'নিষ্ক্রিয়';
  });

  let teacherList = [];
  try {
    const rawT = localStorage.getItem('magra_db_teachers');
    if (rawT === null) {
      teacherList = Array.isArray(MOCK_TEACHERS) ? MOCK_TEACHERS : [];
    } else {
      const parsed = JSON.parse(rawT);
      teacherList = Array.isArray(parsed) ? parsed : [];
    }
  } catch {
    teacherList = Array.isArray(MOCK_TEACHERS) ? MOCK_TEACHERS : [];
  }

  const activeTeachers = teacherList.filter(t => {
    if (!t) return false;
    const statusStr = String(t.status || 'active').trim().toLowerCase();
    const isAct = statusStr === 'active' || statusStr === 'সক্রিয়' || !t.status;
    const desig = (t.designation || '').toLowerCase();
    const role = (t.role || t.public_contact_role || '').toLowerCase();
    const empId = (t.employee_id || '').toUpperCase();
    const isPresident = desig.includes('সভাপতি') || role.includes('president') || role === 'সভাপতি';
    const isStaff = empId.startsWith('STF') || desig.includes('অফিস সহকারী') || desig.includes('হিসাব সহকারী') || desig.includes('অফিস সহায়ক') || desig.includes('এমএলএসএস') || desig.includes('mlss') || role.includes('staff');
    return isAct && !isPresident && !isStaff;
  });

  let staffList = [];
  try {
    const rawS = localStorage.getItem('magra_db_staff');
    if (rawS === null) {
      staffList = Array.isArray(MOCK_STAFF) ? MOCK_STAFF : [];
    } else {
      const parsed = JSON.parse(rawS);
      staffList = Array.isArray(parsed) ? parsed : [];
    }
  } catch {
    staffList = Array.isArray(MOCK_STAFF) ? MOCK_STAFF : [];
  }

  const activeStaff = staffList.filter(s => {
    if (!s) return false;
    const st = String(s.status || 'active').trim().toLowerCase();
    return st !== 'inactive' && st !== 'নিষ্ক্রিয়';
  });

  return {
    students: activeStudents.length,
    teachers: activeTeachers.length,
    staff: activeStaff.length,
    activeYear
  };
}

function applyLivePersonCountsToInstitutionData(instData) {
  const counts = getLiveInstitutionPersonCounts();
  const baseAbout = (instData && instData.about) ? instData.about : DEFAULT_INSTITUTION_DATA.about;
  const baseStats = (baseAbout && baseAbout.stats) ? baseAbout.stats : DEFAULT_INSTITUTION_DATA.about.stats;
  return {
    ...DEFAULT_INSTITUTION_DATA,
    ...instData,
    about: {
      ...DEFAULT_INSTITUTION_DATA.about,
      ...baseAbout,
      stats: {
        ...DEFAULT_INSTITUTION_DATA.about.stats,
        ...baseStats,
        students: `${toBnDigitsYear(counts.students)} জন`,
        teachers: `${toBnDigitsYear(counts.teachers)} জন`,
        staff: `${toBnDigitsYear(counts.staff)} জন`
      }
    }
  };
}

export const DEFAULT_INSTITUTION_DATA = {
  about: {
    name_bn: 'মগড়া পালস্ ইউনিয়ন উচ্চ বিদ্যালয়',
    name_en: 'Magra Pals Union High School',
    institution_type: 'স্কুল',
    eiin: '১১৪২৯০',
    mpo: '৪২০৬০৭১৩০২',
    board_code: '৪৮৭৭',
    stipend_code: '১০৮৬৪০১',
    established: '১৯৪৬',
    region: 'MYMENSINGH - ময়মনসিংহ',
    district: 'TANGAIL - টাঙ্গাইল',
    upazila: 'KALIHATI - কালিহাতী',
    constituency: 'Tangail-৪ (১৩৩)',
    village_road: 'MAGRA',
    mouza_name: 'MAGRA',
    dag_no: '২০৫১',
    union_name: 'DASSOKIA',
    post_office: 'MAGRA',
    post_code: '১৯৭৪',
    head_name: 'MUHAMMAD SHAFIQUL ISLAM',
    head_mobile: '০১৭৫৩৫৩৯৬৮০',
    address: 'গ্রাম ও ডাকঘর: মগড়া, উপজেলা: কালিহাতি, জেলা: টাঙ্গাইল',
    phone: '১৩০৯১১৪২৯০',
    email: 'magrapuhs.46@gmail.com',
    website: 'magrapalshs.edu.bd',
    profile_text: 'টাঙ্গাইল জেলার কালিহাতি উপজেলার ঐতিহ্যবাহী বিদ্যাপীঠ মগড়া পালস্ ইউনিয়ন উচ্চ বিদ্যালয় ১৯৪৬ খ্রিষ্টাব্দে প্রতিষ্ঠিত হয়ে দীর্ঘ আট দশক ধরে এই জনপদে শিক্ষার আলো ছড়িয়ে আসছে। মানসম্মত শিক্ষা, সুশৃঙ্খল পরিবেশ, আধুনিক তথ্যপ্রযুক্তির ব্যবহার এবং সহশিক্ষা কার্যক্রমে অত্র বিদ্যালয়টি একটি শীর্ষস্থানীয় আদর্শ প্রতিষ্ঠান।',
    stats: {
      students: '১২৫০+',
      teachers: '২৮',
      staff: '৬',
      land_area: '৩.৫০ একর',
      buildings: '৩টি বহুতল ভবন',
      classrooms: '২৪টি',
      pass_rate: '৯৮.৫%'
    }
  },
  history: {
    founding_story: 'ব্রিটিশ শাসনামলের শেষলগ্নে ১৯৪৬ খ্রিষ্টাব্দে টাঙ্গাইল জেলার কালিহাতি উপজেলার মগড়া ইউনিয়নের শিক্ষানুরাগী ও বিশিষ্ট ব্যক্তিবর্গের ঐকান্তিক প্রচেষ্টায় এই বিদ্যাপীঠ প্রতিষ্ঠিত হয়। তৎকালীন সময়ে এলাকার সাধারণ পরিবারগুলোর মাঝে শিক্ষার আলো পৌঁছে দেওয়ার লক্ষ্যে স্থানীয় দানশীল ও বিদ্যোৎসাহী ব্যক্তিবর্গ নিজেদের ভূমি ও সম্পদ দান করে এই বিদ্যালয়ের সূচনা করেন।',
    liberation_war: '১৯৭১ সালের মহান মুক্তিযুদ্ধে অত্র বিদ্যালয়ের শিক্ষক, তৎকালীন ছাত্র ও স্থানীয় বীর মুক্তিযোদ্ধারা সক্রিয়ভাবে পাকিস্তানি হানাদার বাহিনীর বিরুদ্ধে প্রতিরোধ গড়ে তোলেন। বিদ্যালয় ক্যাম্পাসটি মুক্তিবাহিনীর অন্যতম আশ্রয় ও যোগাযোগ কেন্দ্র হিসেবে ব্যবহৃত হয়েছিল। মুক্তিযুদ্ধে এই প্রতিষ্ঠানের ত্যাগ চিরস্মরণীয়।',
    modernization: 'কাঁচা টিনশেড ঘর থেকে আজ সুবিশাল বহুতল একাডেমিক ভবন, আধুনিক বিজ্ঞানাগার, শেখ রাসেল ডিজিটাল কম্পিউটার ল্যাব ও সম্পূর্ণ স্বয়ংক্রিয় অনলাইন স্কুল ম্যানেজমেন্ট সিস্টেম সমৃদ্ধ প্রতিষ্ঠানে রূপান্তর লাভ করেছে। আধুনিক তথ্যপ্রযুক্তিভিত্তিক শিক্ষাদানে প্রতিষ্ঠানটি অত্র অঞ্চলে পথিকৃৎ।',
    milestones: [
      { year: '১৯৪৬', title: 'বিদ্যালয় প্রতিষ্ঠা', desc: 'স্থানীয় বিদ্যোৎসাহী ব্যক্তিবর্গের ঐকান্তিক প্রচেষ্টায় যাত্রা শুরু।' },
      { year: '১৯৭১', title: 'মহান মুক্তিযুদ্ধে ঐতিহাসিক ভূমিকা', desc: 'মুক্তিযোদ্ধাদের ক্যাম্প ও প্রতিরোধ কেন্দ্র হিসেবে অনন্য অবদান।' },
      { year: '১৯৮২', title: 'এমপিওভুক্তি ও স্বীকৃতি', desc: 'মাধ্যমিক শিক্ষা কার্যক্রমে পূর্ণ সরকারি এমপিওভুক্তি লাভ।' },
      { year: '২০১৬', title: 'শেখ রাসেল ডিজিটাল ল্যাব স্থাপন', desc: 'আধুনিক কম্পিউটার ল্যাব ও আইসিটি ক্লাসরুম উদ্বোধন।' },
      { year: '২০২৬', title: 'স্মার্ট স্কুল ম্যানেজমেন্ট ও অটোমেশন', desc: 'অনলাইন ভর্তি, ডিজিটাল উপস্থিতি ও স্বয়ংক্রিয় ফলাফল ব্যবস্থা প্রবর্তন।' }
    ]
  },
  committee: {
    active_type: 'regular',
    tenure: '২০২৪–২০২৬',
    regular: {
      title: 'নিয়মিত ম্যানেজিং কমিটি',
      tenure: '২০২৪–২০২৬',
      approval_memo: 'মাউশি/বোর্ড স্মারক নং: ৩৭.০২.০০০০.১০৬... তারিখ: ১৫-০১-২০২৪',
      members: [
        { name_bn: 'নেয়ামুল হক খান', role: 'সভাপতি', designation: 'বিশিষ্ট শিক্ষানুরাগী ও সমাজসেবক', mobile: '01711-XXXXXX', photo: '' },
        { name_bn: 'মুহাম্মদ শফিকুল ইসলাম', role: 'সদস্য সচিব', designation: 'প্রধান শিক্ষক, মগড়া পালস্ ইউনিয়ন উচ্চ বিদ্যালয়', mobile: '01712-XXXXXX', photo: '' },
        { name_bn: 'আলহাজ্ব মোঃ আব্দুল লতিফ', role: 'দাতা সদস্য', designation: 'ভূমি ও তহবিল দাতা', mobile: '01713-XXXXXX', photo: '' },
        { name_bn: 'মোঃ রফিকুল ইসলাম তালুকদার', role: 'অভিভাবক প্রতিনিধি', designation: 'সম্মানিত অভিভাবক', mobile: '01714-XXXXXX', photo: '' },
        { name_bn: 'বেগম ফরিদা ইয়াসমিন', role: 'সংরক্ষিত মহিলা অভিভাবক প্রতিনিধি', designation: 'সম্মানিত অভিভাবক', mobile: '01715-XXXXXX', photo: '' },
        { name_bn: 'তাপসী সরকার', role: 'শিক্ষক প্রতিনিধি', designation: 'সহকারী প্রধান শিক্ষক', mobile: '01716-XXXXXX', photo: '' },
        { name_bn: 'মুহাম্মদ আবুবকর সিদ্দিক', role: 'শিক্ষক প্রতিনিধি', designation: 'সহকারী শিক্ষক (আইসিটি)', mobile: '01717-XXXXXX', photo: '' },
        { name_bn: 'ডাঃ আশরাফুল আলম', role: 'হিতৈষী সদস্য', designation: 'বিশিষ্ট চিকিৎসক ও সমাজসেবক', mobile: '01718-XXXXXX', photo: '' }
      ]
    },
    adhoc: {
      title: 'এডহক কমিটি',
      tenure: '২০২৬ (৬ মাস মেয়াদি)',
      approval_memo: 'শিক্ষা বোর্ড অনুমোদন স্মারক নং: ১৮.০৪.০০০... তারিখ: ১০-০১-২০২৬',
      members: [
        { name_bn: 'মোঃ খোরশেদ আলম', role: 'সভাপতি', designation: 'উপজেলা নির্বাহী কর্মকর্তা / মনোনীত সভাপতি', mobile: '01710-XXXXXX', photo: '' },
        { name_bn: 'মুহাম্মদ শফিকুল ইসলাম', role: 'সদস্য সচিব', designation: 'প্রধান শিক্ষক, মগড়া পালস্ ইউনিয়ন উচ্চ বিদ্যালয়', mobile: '01712-XXXXXX', photo: '' },
        { name_bn: 'মোঃ মজিবুর রহমান', role: 'অভিভাবক সদস্য', designation: 'মনোনীত অভিভাবক প্রতিনিধি', mobile: '01719-XXXXXX', photo: '' },
        { name_bn: 'তাপসী সরকার', role: 'শিক্ষক প্রতিনিধি', designation: 'সহকারী প্রধান শিক্ষক', mobile: '01716-XXXXXX', photo: '' }
      ]
    },
    members: [
      { name_bn: 'নেয়ামুল হক খান', role: 'সভাপতি', designation: 'বিশিষ্ট শিক্ষানুরাগী ও সমাজসেবক', mobile: '01711-XXXXXX', photo: '' },
      { name_bn: 'মুহাম্মদ শফিকুল ইসলাম', role: 'সদস্য সচিব', designation: 'প্রধান শিক্ষক, মগড়া পালস্ ইউনিয়ন উচ্চ বিদ্যালয়', mobile: '01712-XXXXXX', photo: '' },
      { name_bn: 'আলহাজ্ব মোঃ আব্দুল লতিফ', role: 'দাতা সদস্য', designation: 'ভূমি ও তহবিল দাতা', mobile: '01713-XXXXXX', photo: '' },
      { name_bn: 'মোঃ রফিকুল ইসলাম তালুকদার', role: 'অভিভাবক প্রতিনিধি', designation: 'সম্মানিত অভিভাবক', mobile: '01714-XXXXXX', photo: '' },
      { name_bn: 'বেগম ফরিদা ইয়াসমিন', role: 'সংরক্ষিত মহিলা অভিভাবক প্রতিনিধি', designation: 'সম্মানিত অভিভাবক', mobile: '01715-XXXXXX', photo: '' },
      { name_bn: 'তাপসী সরকার', role: 'শিক্ষক প্রতিনিধি', designation: 'সহকারী প্রধান শিক্ষক', mobile: '01716-XXXXXX', photo: '' },
      { name_bn: 'মুহাম্মদ আবুবকর সিদ্দিক', role: 'শিক্ষক প্রতিনিধি', designation: 'সহকারী শিক্ষক (আইসিটি)', mobile: '01717-XXXXXX', photo: '' },
      { name_bn: 'ডাঃ আশরাফুল আলম', role: 'হিতৈষী সদস্য', designation: 'বিশিষ্ট চিকিৎসক ও সমাজসেবক', mobile: '01718-XXXXXX', photo: '' }
    ]
  },
  donors: {
    active_type: 'life',
    life_donors: [
      {
        id: 'ld-1',
        name_bn: 'আলহাজ্ব মোঃ আব্দুল লতিফ',
        name_en: 'Alhaj Md. Abdul Latif',
        designation: 'বিশিষ্ট দানবীর ও শিক্ষানুরাগী',
        donation_amount: '১,০০,০০০/- টাকা ও ৫০ শতক জমি',
        year: '১৯৮২',
        address: 'মগড়া, টাঙ্গাইল সদর',
        mobile: '01713-XXXXXX',
        status: 'আজীবন দাতা সদস্য',
        remarks: 'বিদ্যালয় প্রতিষ্ঠার প্রাথমিক পর্যায়ে ক্যাম্পাস সম্প্রসারণে জমি ও স্থায়ী তহবিল অনুদান প্রদান করেন।',
        photo: ''
      },
      {
        id: 'ld-2',
        name_bn: 'হাজী মোঃ নুরুল ইসলাম',
        name_en: 'Haji Md. Nurul Islam',
        designation: 'বিশিষ্ট সমাজসেবক ও প্রবাসী হিতৈষী',
        donation_amount: '২,৫০,০০০/- টাকা',
        year: '১৯৯৫',
        address: 'রসুলপুর, মগড়া, টাঙ্গাইল',
        mobile: '01715-XXXXXX',
        status: 'আজীবন দাতা সদস্য',
        remarks: 'বিদ্যালয়ের একাডেমিক ভবন নির্মাণ ও দরিদ্র শিক্ষার্থী তহবিল গঠনে বিশেষ অবদান।',
        photo: ''
      },
      {
        id: 'ld-3',
        name_bn: 'বেগম রাবেয়া খাতুন',
        name_en: 'Begum Rabeya Khatun',
        designation: 'শিক্ষানুরাগী ও সাবেক শিক্ষিকা',
        donation_amount: '৩০ শতক জমি ও ১,৫০,০০০/- টাকা',
        year: '২০০৫',
        address: 'মগড়া পূর্ব পাড়া, টাঙ্গাইল',
        mobile: '01718-XXXXXX',
        status: 'আজীবন দাতা সদস্য',
        remarks: 'ছাত্রীদের বিজ্ঞান শিক্ষা ও খেলাধুলার মাঠ সম্প্রসারণে জমি দান করেন।',
        photo: ''
      }
    ],
    one_time_donors: [
      {
        id: 'otd-1',
        name_bn: 'ডাঃ আশরাফুল আলম',
        name_en: 'Dr. Ashraful Alam',
        designation: 'বিশিষ্ট চিকিৎসক ও সমাজসেবক',
        donation_amount: '১,০০,০০০/- টাকা',
        year: '২০২৩',
        address: 'টাঙ্গাইল শহর',
        mobile: '01718-XXXXXX',
        status: 'এককালীন দাতা সদস্য',
        remarks: 'বিদ্যালয়ের শিক্ষার্থীদের জন্য বিনামূল্যে স্বাস্থ্য পরীক্ষা ক্যাম্প ও বিজ্ঞান ল্যাবে আধুনিক যন্ত্রপাতি অনুদান।',
        photo: ''
      },
      {
        id: 'otd-2',
        name_bn: 'প্রকৌশলী মশিউর রহমান',
        name_en: 'Engr. Moshiur Rahman',
        designation: 'উপদেষ্টা প্রকৌশলী ও প্রাক্তন ছাত্র',
        donation_amount: '১,৫০,০০০/- টাকা',
        year: '২০২৪',
        address: 'ঢাকা (স্থায়ী: মগড়া)',
        mobile: '01719-XXXXXX',
        status: 'এককালীন দাতা সদস্য',
        remarks: 'আইসিটি ক্লাসরুমে ৫টি উচ্চক্ষমতাসম্পন্ন কম্পিউটার ও ইউপিএস প্রদান করেন।',
        photo: ''
      },
      {
        id: 'otd-3',
        name_bn: 'জনাব কাজী আনোয়ার হোসেন',
        name_en: 'Mr. Kazi Anwar Hossain',
        designation: 'বিশিষ্ট ব্যবসায়ী ও সমাজসেবক',
        donation_amount: '৭৫,০০০/- টাকা',
        year: '২০২৫',
        address: 'মগড়া বাজার, টাঙ্গাইল',
        mobile: '01720-XXXXXX',
        status: 'এককালীন দাতা সদস্য',
        remarks: 'বঙ্গবন্ধু ও মুক্তিযুদ্ধ কর্নার এবং শিক্ষার্থীদের সহপাঠ্য বইয়ের জন্য বিশেষ অনুদান।',
        photo: ''
      },
      {
        id: 'otd-4',
        name_bn: 'আলহাজ্ব মোকাররম হোসেন',
        name_en: 'Alhaj Mokarram Hossain',
        designation: 'প্রবাসী দানবীর ও সমাজহিতৈষী',
        donation_amount: '৮০,০০০/- টাকা',
        year: '২০২৫',
        address: 'কুয়েত প্রবাসী (গ্রাম: মগড়া)',
        mobile: '01722-XXXXXX',
        status: 'এককালীন দাতা সদস্য',
        remarks: 'ক্যাম্পাসে শিক্ষার্থীদের জন্য সার্বক্ষণিক নিরাপদ ও সুপেয় পানির প্ল্যান্ট স্থাপন।',
        photo: ''
      }
    ]
  },
  regulations: {
    overview: 'মাধ্যমিক ও উচ্চশিক্ষা অধিদপ্তর (মাউশি) এবং মাধ্যমিক ও উচ্চ মাধ্যমিক শিক্ষা বোর্ড, ঢাকার সর্বশেষ বিধিমালা অনুযায়ী পরিচালিত প্রাতিষ্ঠানিক নীতিসমূহ:',
    rules: [
      { title: 'ভর্তি নীতিমালা', detail: 'সরকারি প্রজ্ঞাপন অনুযায়ী নির্ধারিত সময়সীমার মধ্যে অনলাইন ও ম্যানুয়াল পদ্ধতিতে স্বচ্ছতার সাথে ভর্তি কার্যক্রম পরিচালিত হয়।' },
      { title: 'উপস্থিতি ও হাজিরা বিধি', detail: 'প্রতিটি শিক্ষার্থীর বার্ষিক পরীক্ষায় অংশগ্রহণের জন্য ন্যূনতম ৭৫% ক্লাসে উপস্থিতি বাধ্যতামূলক। বিনা অনুমতিতে অনুপস্থিতি গ্রহণযোগ্য নয়।' },
      { title: 'পরীক্ষা ও মূল্যায়ন বিধি', detail: 'জাতীয় শিক্ষাক্রমের আলোকে শিখনকালীন ধারাবাহিক মূল্যায়ন (CA) এবং সামষ্টিক পরীক্ষা সুষ্ঠুভাবে গ্রহণ করা হয়।' },
      { title: 'ফি ও আর্থিক স্বচ্ছতা', detail: 'সকল প্রকার টিউশন ফি ও পরীক্ষা ফি রসিদের মাধ্যমে ও ডিজিটাল ট্র্যাকারে নথিভুক্ত করা হয়। অতিরিক্ত কোনো ফি নেওয়া হয় না।' },
      { title: 'সনদ ও ছাড়পত্র (TC) প্রদান', detail: 'যাবতীয় বকেয়া পরিশোধ সাপেক্ষে প্রধান শিক্ষকের অনুমোদনক্রমে বিধি মোতাবেক অফিশিয়াল ছাড়পত্র ও প্রশংসাপত্র প্রদান করা হয়।' }
    ]
  },
  code_of_conduct: {
    student_conduct: [
      'নির্ধারিত স্কুল ইউনিফর্ম ও পরিচয়পত্র (আইডি কার্ড) পরিধান করে ক্যাম্পাসে প্রবেশ বাধ্যতামূলক।',
      'প্রতিদিন সকাল ৯:৪৫ মিনিটের মধ্যে প্রাত্যহিক সমাবেশে (অ্যাসেম্বলি) উপস্থিত থাকতে হবে।',
      'শ্রেণিকক্ষে এবং ক্যাম্পাস প্রাঙ্গণে মোবাইল ফোন বা কোনো ইলেকট্রনিক ডিভাইস আনা সম্পূর্ণ নিষিদ্ধ।',
      'শিক্ষক, কর্মচারী এবং সহপাঠীদের প্রতি সর্বদা মার্জিত ও সম্মানজনক আচরণ প্রদর্শন করতে হবে।',
      'বিদ্যালয়ের আসবাবপত্র, ল্যাব ও লাইব্রেরির সম্পদ রক্ষা করা প্রতিটি শিক্ষার্থীর দায়িত্ব।'
    ],
    guardian_conduct: [
      'সন্তানের নিয়মিত উপস্থিতি ও বাড়ির কাজের প্রতি প্রতিদিন খেয়াল রাখুন।',
      'ত্রৈমাসিক অভিভাবক-শিক্ষক মতবিনিময় সভায় নিয়মিত উপস্থিত থাকুন।',
      'যেকোনো জরুরি বিষয়ে সরাসরি প্রধান শিক্ষক বা শ্রেণি শিক্ষকের সাথে যোগাযোগ করুন।'
    ],
    teacher_conduct: [
      'নির্দিষ্ট সময়ের পূর্বে বিদ্যালয়ে উপস্থিতি এবং আন্তরিকতার সাথে পাঠদান সম্পন্ন করা।',
      'সকল শিক্ষার্থীর প্রতি স্নেহশীল ও নিরপেক্ষ দৃষ্টিভঙ্গি বজায় রাখা।'
    ]
  },
  master_plan: {
    overview: 'আগামী শিক্ষাবর্ষগুলোতে গুণগত শিক্ষা ও ক্যাম্পাস উন্নয়নে গৃহীত প্রাতিষ্ঠানিক মহাপরিকল্পনা:',
    plans: [
      { icon: '💻', title: '১০০% স্মার্ট ক্লাসরুম রূপান্তর', desc: 'সকল শ্রেণিকক্ষে প্রজেক্টর, ইন্টারেক্টিভ স্মার্ট ডিসপ্লে ও দ্রুতগতির ইন্টারনেট নিশ্চিতকরণ।' },
      { icon: '🔬', title: 'বিজ্ঞানাগার ও ইনোভেশন ল্যাব সম্প্রসারণ', desc: 'হাতে-কলমে আধুনিক বিজ্ঞানচর্চা, রোবোটিক্স ও কোডিং ল্যাব সম্প্রসারণ।' },
      { icon: '🏆', title: 'শতভাগ জিপিএ-৫ লক্ষ্যমাত্রা', desc: 'দুর্বল শিক্ষার্থীদের নিবিড় প্রতিকারমূলক ক্লাস (Remedial Class) ও ধারাবাহিক মডেল টেস্ট।' },
      { icon: '🏛️', title: 'আধুনিক অডিটোরিয়াম ও ক্রীড়া কমপ্লেক্স', desc: 'সাংস্কৃতিক চর্চা ও আন্তঃস্কুল টুর্নামেন্ট আয়োজনের জন্য বহুমুখী মিলনায়তন স্থাপন।' },
      { icon: '🌿', title: 'সবুজ ও পরিবেশবান্ধব ইকো-ক্যাম্পাস', desc: 'বৃক্ষরোপণ, বর্জ্য ব্যবস্থাপনা ও সোলার এনার্জি চালুর মাধ্যমে পরিবেশবান্ধব সবুজ ক্যাম্পাস গড়া।' }
    ]
  },
  library: {
    summary: 'বিদ্যালয়ের সমৃদ্ধ কেন্দ্রীয় লাইব্রেরিতে পাঠ্যবই, রেফারেন্স বই, সাহিত্য, বিজ্ঞান ও মুক্তিযুদ্ধ বিষয়ক সহস্রাধিক মূল্যবান গ্রন্থ রয়েছে।',
    reading_hours: 'সকাল ১০:০০ টা হতে বিকাল ৪:০০ টা (কর্মদিবসে)',
    total_books: '৩,৫০০+ টি',
    sections: [
      { name: 'বঙ্গবন্ধু ও মুক্তিযুদ্ধ কর্নার', count: '৩৫০ টি' },
      { name: 'বাংলা ও বিশ্ব সাহিত্য', count: '১২০০ টি' },
      { name: 'বিজ্ঞান, গণিত ও প্রযুক্তি', count: '৮৫০ টি' },
      { name: 'সাধারণ জ্ঞান ও রেফারেন্স বুক', count: '৬০০ টি' },
      { name: 'ধর্ম ও নৈতিক শিক্ষা', count: '৫০০ টি' }
    ],
    rules: 'লাইব্রেরি কার্ডের মাধ্যমে শিক্ষার্থীরা এককালীন ২টি বই সর্বোচ্চ ৭ দিনের জন্য ধার নিতে পারবে। বইয়ের কোনো পৃষ্ঠা ছেঁড়া বা দাগ দেওয়া সম্পূর্ণ নিষিদ্ধ।'
  },
  curriculum: {
    overview: 'জাতীয় শিক্ষাক্রম ও পাঠ্যপুস্তক বোর্ড (NCTB) অনুমোদিত আধুনিক শিক্ষাক্রম রূপরেখা অনুযায়ী শ্রেণিভিত্তিক পাঠদান ও শিখনফল মূল্যায়ন পরিচালিত হয়:',
    lower_secondary: '৬ষ্ঠ হতে ৮ম শ্রেণি: বাংলা, ইংরেজি, গণিত, বিজ্ঞান, ইতিহাস ও সামাজিক বিজ্ঞান, ডিজিটাল প্রযুক্তি, জীবন ও জীবিকা, স্বাস্থ্য সুরক্ষা, ধর্ম ও নৈতিক শিক্ষা, শিল্প ও সংস্কৃতি।',
    secondary_science: '৯ম ও ১০ম শ্রেণি (বিজ্ঞান বিভাগ): বাংলা, ইংরেজি, গণিত, পদার্থবিজ্ঞান, রসায়ন, জীববিজ্ঞান, উচ্চতর গণিত/কৃষি শিক্ষা, তথ্য ও যোগাযোগ প্রযুক্তি, ধর্ম ও নৈতিক শিক্ষা।',
    secondary_humanities: '৯ম ও ১০ম শ্রেণি (মানবিক বিভাগ): বাংলা, ইংরেজি, গণিত, বাংলাদেশের ইতিহাস ও বিশ্বসভ্যতা, ভূগোল ও পরিবেশ, পৌরনীতি ও নাগরিকতা, অর্থনীতি/কৃষি শিক্ষা, সাধারণ বিজ্ঞান, ধর্ম।',
    secondary_business: '৯ম ও ১০ম শ্রেণি (ব্যবসায় শিক্ষা শাখা): বাংলা, ইংরেজি, গণিত, হিসাববিজ্ঞান, ফিন্যান্স ও ব্যাংকিং, ব্যবসায় উদ্যোগ, সাধারণ বিজ্ঞান, তথ্য ও যোগাযোগ প্রযুক্তি, ধর্ম।'
  },
  syllabus: {
    year: '২০২৬',
    classes: [
      { class_name: '৬ষ্ঠ শ্রেণি', syllabus_title: '২০২৬ শিক্ষাবর্ষের ৬ষ্ঠ শ্রেণির বাৎসরিক শিখন পরিকল্পনা ও সিলেবাস', pdf_link: '#', status: 'অনুমোদিত' },
      { class_name: '৭ম শ্রেণি', syllabus_title: '২০২৬ শিক্ষাবর্ষের ৭ম শ্রেণির বাৎসরিক শিখন পরিকল্পনা ও সিলেবাস', pdf_link: '#', status: 'অনুমোদিত' },
      { class_name: '৮ম শ্রেণি', syllabus_title: '২০২৬ শিক্ষাবর্ষের ৮ম শ্রেণির বাৎসরিক শিখন পরিকল্পনা ও সিলেবাস', pdf_link: '#', status: 'অনুমোদিত' },
      { class_name: '৯ম শ্রেণি', syllabus_title: '২০২৬ শিক্ষাবর্ষের ৯ম শ্রেণির বিভাগভিত্তিক পাঠ্যতালিকা ও প্রাক-নির্বাচনী সিলেবাস', pdf_link: '#', status: 'অনুমোদিত' },
      { class_name: '১০ম শ্রেণি (SSC)', syllabus_title: '২০২৬ সালের এসএসসি নির্বাচনি ও চূড়ান্ত প্রস্তুতিমূলক টেস্ট সিলেবাস', pdf_link: '#', status: 'অনুমোদিত' }
    ]
  },
  publications: {
    summary: 'শিক্ষার্থীদের সৃজনশীল লেখালেখি, কবিতা, চিত্রাঙ্কন ও প্রাতিষ্ঠানিক স্মরণিকা প্রকাশের নিয়মিত উদ্যোগ:',
    items: [
      { title: "বার্ষিক স্কুল ম্যাগাজিন 'মগড়া প্রভাত'", type: 'বার্ষিকী', desc: 'শিক্ষক ও ছাত্র-ছাত্রীদের সৃজনশীল সাহিত্যকর্ম, বিদ্যালয় বার্ষিকী ও ফলাফলের স্মারক প্রকাশনা।' },
      { title: "ত্রৈমাসিক দেয়াল পত্রিকা 'কিশোর আলো'", type: 'দেয়াল পত্রিকা', desc: 'ভাষা ও সাহিত্য ক্লাবের উদ্যোগে প্রতি তিন মাস অন্তর দেয়াল পত্রিকা ও বিশেষ ক্রোড়পত্র উন্মোচন।' },
      { title: "জাতীয় দিবস বিশেষ স্মরণিকা 'স্মৃতি অম্লান'", type: 'স্মরণিকা', desc: '২১শে ফেব্রুয়ারি, ২৬শে মার্চ ও ১৬ই ডিসেম্বর উপলক্ষে বিশেষ প্রবন্ধ ও স্মৃতিচারণ প্রকাশনা।' }
    ]
  },
  hostel: {
    name: 'মগড়া পালস্ ইউনিয়ন উচ্চ বিদ্যালয় আবাসিক ছাত্রাবাস',
    superintendent: 'মোঃ আব্দুল কাদের (সিনিয়র শিক্ষক) • মোবাইল: 01713-XXXXXX',
    capacity: '৬০ জন শিক্ষার্থী',
    features: [
      { title: 'আবাসন ও নিরিবিলি পড়ার পরিবেশ', desc: 'পর্যাপ্ত আলো-বাতাসপূর্ণ পরিচ্ছন্ন কক্ষ, পৃথক পড়ার টেবিল ও নিরিবিলি পড়ার সুব্যবস্থা।' },
      { title: 'স্বাস্থ্যসম্মত খাবার', desc: 'পুষ্টিকর ও স্বাস্থ্যসম্মত খাবারের সার্বক্ষণিক ডাইনিং ব্যবস্থা এবং বিশুদ্ধ পানীয় জল।' },
      { title: 'সার্বক্ষণিক নিরাপত্তা', desc: 'হোস্টেল সুপারিনটেনডেন্ট কর্তৃক নিবিড় তত্ত্বাবধান ও সার্বক্ষণিক নিরাপত্তা কর্মী নিয়োজিত।' },
      { title: 'সান্ধ্যকালীন বিশেষ কোচিং', desc: 'নিয়মিত শিক্ষকবৃন্দের তত্ত্বাবধানে সান্ধ্যকালীন স্টাডি আওয়ার ও পড়ালেখার মনিটরিং।' }
    ],
    fees: 'আবাসিক সিট ভাড়া ও মিল চার্জ সাশ্রয়ী ও ভর্তুকিমূল্যে নির্ধারিত।'
  },
  transport: {
    road_connectivity: 'কালিহাতি উপজেলার মগড়া ইউনিয়ন ও পার্শ্ববর্তী গ্রামগুলো থেকে পাকা সড়কপথে সুলভ যোগাযোগের সুবিধা বিদ্যমান।',
    bicycle_shed: 'দূরদূরান্ত থেকে বাইসাইকেলে আগত শিক্ষার্থীদের জন্য ক্যাম্পাসে নিরাপদ ও সুপরিসর সাইকেল শেড ব্যবস্থা রয়েছে।',
    safety_guidelines: [
      'ক্যাম্পাস সংলগ্ন যোগাযোগ: পাকা সড়কপথে সুলভ যোগাযোগের সুব্যবস্থা।',
      'সাইকেল ও ব্যক্তিগত যানবাহন শেড: শিক্ষার্থীদের জন্য ক্যাম্পাসে নিরাপদ ও সুপরিসর শেড ব্যবস্থা রয়েছে।',
      'সড়ক নিরাপত্তা ও ট্রাফিক শৃঙ্খলা: বিদ্যালয় শুরু ও ছুটির সময় রাস্তা পারাপারে বিশেষ সতর্কতামূলক নিরাপত্তা নির্দেশনা নিশ্চিত করা হয়।',
      'ভবিষ্যৎ বাস সার্ভিস পরিকল্পনা: শিক্ষার্থীদের সুবিধার্থে প্রাতিষ্ঠানিক মিনিবাস/পরিবহণ সার্ভিস চালুর উদ্যোগ প্রক্রিয়াধীন রয়েছে।'
    ]
  },
  infrastructure: {
    land: {
      // ১০.(ক) প্রতিষ্ঠানটির জমির ধরন, পরিমাণ ও মালিকানা (শতাংশ)
      purchased_decimal: 217.00,
      govt_received_decimal: 0,
      waqf_donated_decimal: 217.00,
      ownership_other_decimal: 62.00,
      // ১০.(খ) প্রতিষ্ঠানের জমির পরিমাণ (শতাংশ)
      main_campus_akhanda_decimal: 183.00,
      total_occupied_decimal: 496.00,
      total_dispossessed_decimal: 0,
      // ১১. জমির ব্যবহার ও পরিমাণ (শতাংশ)
      building_campus_decimal: 89.00,
      teacher_residential_decimal: 0,
      hostel_residential_decimal: 0,
      playground_decimal: 126.00,
      arable_land_decimal: 30.00,
      garden_decimal: 2.00,
      pond_decimal: 181.00,
      unused_decimal: 68.00,
      fallow_other_decimal: 0,
      // মৌজা ও খতিয়ান সংক্রান্ত তথ্য
      mouza_name: 'মগড়া',
      jl_no: '১২৪',
      khatian_no: 'সিএস-৪৫, এসএ-১১২, আরএস-২৪৮',
      dag_no: '১০১২, ১০১৩, ১০১৫, ১০১৮',
      ownership_type: 'প্রতিষ্ঠানের নিজস্ব (ক্রয়সূত্রে, ওয়াকফ ও দানসূত্রে)',
      mutation_status: 'হ্যাঁ (নামজারি সম্পন্ন)',
      khajna_year: '২০২৬ খ্রি. (হালনাগাদ)',
      boundary_wall: 'সম্পূর্ণ পাকা সীমানা প্রাচীর ও প্রধান গেট আছে',
      remarks: 'মোট ৪৯৬.০০ শতাংশ ভূমি সম্পূর্ণ প্রতিষ্ঠানের দখলে রয়েছে।',
      deeds: [
        { id: 'deed-1', khatian_no: 'আরএস-২৪৮', dag_no: '১০১২, ১০১৩', deed_no: '৪৫২১/১৯৪৬', deed_date: '১৯৪৬-০৩-১৫', area_decimal: 217.00, usage_type: 'ওয়াকফ ও দানসূত্রে (মূল ভবন ও মাঠ)', donor_or_source: 'স্থানীয় দানবীর ও এলাকাবাসী' },
        { id: 'deed-2', khatian_no: 'আরএস-২৪৯', dag_no: '১০১৫, ১০১৮', deed_no: '৭৮১২/১৯৮২', deed_date: '১৯৮২-০৬-২০', area_decimal: 217.00, usage_type: 'ক্রয়সূত্রে (পুকুর, আবাদযোগ্য ও বাগান)', donor_or_source: 'বিদ্যালয় তহবিল কর্তৃক ক্রয়' },
        { id: 'deed-3', khatian_no: 'আরএস-২৫০', dag_no: '১০২০', deed_no: 'অন্যান্য-৯০২', deed_date: '১৯৯৫-০১-১০', area_decimal: 62.00, usage_type: 'অন্যান্য প্রাপ্ত জমি', donor_or_source: 'প্রতিষ্ঠানের অনুকূলে প্রাপ্ত' }
      ]
    },
    sanitation: {
      student_boys_total: 4,
      student_boys_usable: 4,
      student_boys_tap: 'হ্যাঁ',
      student_boys_soap: 'হ্যাঁ',
      student_boys_tissue: 'না',
      student_girls_total: 5,
      student_girls_usable: 5,
      student_girls_tap: 'হ্যাঁ',
      student_girls_soap: 'হ্যাঁ',
      student_girls_tissue: 'হ্যাঁ',
      teacher_male_total: 2,
      teacher_male_usable: 2,
      teacher_male_tap: 'হ্যাঁ',
      teacher_male_soap: 'হ্যাঁ',
      teacher_male_tissue: 'হ্যাঁ',
      teacher_female_total: 2,
      teacher_female_usable: 2,
      teacher_female_tap: 'হ্যাঁ',
      teacher_female_soap: 'হ্যাঁ',
      teacher_female_tissue: 'হ্যাঁ',
      disabled_friendly_count: 1,
      disabled_friendly_usable: 1,
      disabled_friendly_tap: 'হ্যাঁ',
      disabled_friendly_soap: 'হ্যাঁ',
      disabled_friendly_tissue: 'হ্যাঁ',
      girls_hygiene_disposal: 'হ্যাঁ (পৃথক ভেন্ডিং/বিন ও পানি ব্যবস্থা রয়েছে)',
      sanitation_type: 'স্বাস্থ্যসম্মত স্ল্যাব ও রানিং ওয়াটার সংযুক্ত সেপটিক ট্যাংক',
      drainage_system: 'পাকা ড্রেনেজ ব্যবস্থা ও ঢাকনাযুক্ত ডাস্টবিন চালু আছে',
      remarks: 'প্রতিদিন পরিচ্ছন্নতাকর্মী দ্বারা শৌচাগার পরিষ্কার ও সাবান-পানির ব্যবস্থা তদারকি করা হয়।'
    },
    drinking_water: {
      deep_tubewell: 2,
      shallow_tubewell: 1,
      active_taps: 14,
      overhead_tanks: 2,
      water_source: 'গভীর নলকূপ + সাব-মার্সিবল পাম্প ও ওভারহেড ট্যাংক',
      arsenic_status: 'হ্যাঁ (আর্সেনিকমুক্ত — পরীক্ষিত ও সম্পূর্ণ নিরাপদ)',
      purification_method: 'রোটারি / পিউরিফায়েড নিরাপদ পানীয় জলের বুথ',
      remarks: 'শিক্ষার্থী ও শিক্ষকদের জন্য সার্বক্ষণিক বিশুদ্ধ পানীয় জলের ব্যবস্থা চালু আছে।',
      custom_options: [
        { id: 'dw-1', title: 'বিশুদ্ধ ও ঠান্ডা পানির ফিল্টার বুথ', value: '১টি বুথ চালু আছে', status: 'সচল', remarks: 'নিয়মিত ফিল্টার কার্টিজ পরিবর্তন করা হয়' }
      ]
    },
    wash_block: {
      has_wash_block: 'হ্যাঁ',
      running_water_tank: 'হ্যাঁ (সাব-মার্সিবল পাম্প ও ২০০০ লিটার রিজার্ভ ট্যাংক)',
      blocks: [
        { id: 'wb-1', name: 'ওয়াশ ব্লক-১ (ছাত্রী শাখা)', category: 'ছাত্রীদের জন্য', built_year: '২০২২', agency: 'শিক্ষা প্রকৌশল অধিদপ্তর (EED)', floors: 1, toilet_units: 4, basin_taps: 6, disabled_friendly: 'হ্যাঁ', mhm_facility: 'হ্যাঁ', condition: 'সচল ও পরিচ্ছন্ন', remarks: 'ছাত্রীদের স্বাস্থ্যসম্মত মেনস্ট্রুয়াল হাইজিন সুবিধা সংযুক্ত' },
        { id: 'wb-2', name: 'ওয়াশ ব্লক-২ (ছাত্র ও সাধারণ শাখা)', category: 'ছাত্রদের জন্য', built_year: '২০২২', agency: 'জনস্বাস্থ্য প্রকৌশল (DPHE)', floors: 1, toilet_units: 3, basin_taps: 6, disabled_friendly: 'না', mhm_facility: 'প্রযোজ্য নয়', condition: 'সচল ও পরিচ্ছন্ন', remarks: 'সার্বক্ষণিক পানির সরবরাহ রয়েছে' }
      ]
    },
    others: {
      electricity: 'আছে (পল্লী বিদ্যুৎ জাতীয় গ্রিড + সোলার/আইপিএস ব্যাকআপ)',
      internet: 'আছে (ফাইবার ব্রডব্যান্ড ওয়াই-ফাই, ৫০ Mbps)',
      fire_extinguisher_count: 6,
      first_aid_boxes: 4,
      cctv_cameras: 12,
      assembly_ground: 'আছে (সুপ্রশস্ত পাকা/সবুজ সমাবেশ প্রাঙ্গণ ও শহিদ মিনার)',
      shaheed_minar: 'আছে',
      cycle_shed: 'আছে (শিক্ষার্থীদের বাইসাইকেল গ্যারেজ শেড)',
      prayer_room: 'আছে (নামাজ ও ধর্মীয় প্রার্থনা কক্ষ)',
      canteen: 'আছে (স্বাস্থ্যসম্মত টিফিন কর্নার)',
      rainwater_harvesting: 'পরিকল্পনাধীন',
      tree_plantation_count: 85,
      facilities_list: [
        { id: 'fac-1', title: 'সার্বক্ষণিক সিসিটিভি ও নিরাপত্তা', status: 'সচল', detail: 'ক্যাম্পাস, প্রধান ফটক ও করিডোরে ১২টি নাইট-ভিশন সিসিটিভি ক্যামেরা চালু রয়েছে।' },
        { id: 'fac-2', title: 'অগ্নিনির্বাপণ ও প্রাথমিক চিকিৎসা', status: 'সচল', detail: 'প্রতিটি ভবনে অগ্নিনির্বাপণ সিলিন্ডার ও অফিস কক্ষে জরুরি ফার্স্ট এইড বক্স সংরক্ষিত।' },
        { id: 'fac-3', title: 'প্রাত্যহিক সমাবেশ মাঠ ও শহিদ মিনার', status: 'সচল', detail: 'ক্যাম্পাসের সম্মুখভাগে পাকা বেদীসহ দৃষ্টিনন্দন শহিদ মিনার ও সমাবেশ মাঠ রয়েছে।' },
        { id: 'fac-4', title: 'বিশুদ্ধ ও ঠান্ডা পানির ফিল্টারিং', status: 'সচল', detail: 'শিক্ষার্থীদের জন্য রোটারি/পিউরিফাইড নিরাপদ পানীয় জলের বুথ চালু আছে।' }
      ]
    }
  },
  building_details: {
    buildings: [
      {
        id: 'bld-1', code: 'ভবন-০১', name: 'মূল প্রশাসনিক ও একাডেমিক ভবন (পুরাতন)', ownership: 'প্রতিষ্ঠানের নিজস্ব',
        foundation_floors: 2, well_maintained: 'হ্যাঁ', area_sqft: 4200, current_floors: 2, built_year: '১৯৯৮',
        type: 'পাকা (RCC)', condition: 'ভালো / ব্যবহারযোগ্য', agency: 'শিক্ষা প্রকৌশল অধিদপ্তর (EED)', ramp_access: 'হ্যাঁ',
        total_rooms: 8, images: [], remarks: 'প্রধান শিক্ষকের কক্ষ, অফিস, শিক্ষক মিলনায়তন ও শ্রেণিকক্ষ',
        floor_constructions: [
          { id: 'fc-1', year: '১৯৯৮', floor_range: '১ - ২ তলা', cost: 2800000, funding_source: 'শিক্ষা প্রকৌশল অধিদপ্তর (EED)', construction_type: 'পাকা (RCC)' }
        ]
      },
      {
        id: 'bld-2', code: 'ভবন-০২', name: 'নতুন ৪-তলা একাডেমিক ভবন', ownership: 'প্রতিষ্ঠানের নিজস্ব',
        foundation_floors: 4, well_maintained: 'হ্যাঁ', area_sqft: 6800, current_floors: 3, built_year: '২০১৯',
        type: 'পাকা (RCC)', condition: 'অতি উত্তম', agency: 'শিক্ষা প্রকৌশল অধিদপ্তর (EED)', ramp_access: 'হ্যাঁ',
        total_rooms: 9, images: [], remarks: '৬ষ্ঠ–১০ম শ্রেণির মূল শ্রেণিকক্ষ ও মাল্টিমিডিয়া কক্ষ',
        floor_constructions: [
          { id: 'fc-2', year: '২০১৯', floor_range: '১ - ৩ তলা', cost: 14500000, funding_source: 'শিক্ষা প্রকৌশল অধিদপ্তর (EED)', construction_type: 'পাকা (RCC)' }
        ]
      },
      {
        id: 'bld-3', code: 'ভবন-০৩', name: 'বিজ্ঞান ও শেখ রাসেল ডিজিটাল ল্যাব ভবন', ownership: 'প্রতিষ্ঠানের নিজস্ব',
        foundation_floors: 2, well_maintained: 'হ্যাঁ', area_sqft: 2400, current_floors: 1, built_year: '২০১৬',
        type: 'পাকা (RCC)', condition: 'অতি উত্তম', agency: 'তথ্য ও যোগাযোগ প্রযুক্তি অধিদপ্তর / EED', ramp_access: 'হ্যাঁ',
        total_rooms: 4, images: [], remarks: 'বিজ্ঞানাগার, আইসিটি ল্যাব ও গ্রন্থাগার কক্ষ',
        floor_constructions: [
          { id: 'fc-3', year: '২০১৬', floor_range: '১ তলা', cost: 3500000, funding_source: 'সরকারি প্রকল্প (EED)', construction_type: 'পাকা (RCC)' }
        ]
      },
      {
        id: 'bld-4', code: 'ভবন-০৪', name: 'মিলনায়তন ও সহশিক্ষা ভবন (আধা-পাকা)', ownership: 'প্রতিষ্ঠানের নিজস্ব',
        foundation_floors: 1, well_maintained: 'হ্যাঁ', area_sqft: 1850, current_floors: 1, built_year: '২০১০',
        type: 'আধা-পাকা', condition: 'ব্যবহারযোগ্য', agency: 'বিদ্যালয় নিজস্ব তহবিল', ramp_access: 'না',
        total_rooms: 3, images: [], remarks: 'অডিটোরিয়াম, ছাত্রী কমন রুম ও স্কাউট/স্টোর কক্ষ',
        floor_constructions: [
          { id: 'fc-4', year: '২০১০', floor_range: '১ তলা', cost: 950000, funding_source: 'নিজস্ব তহবিল', construction_type: 'আধা-পাকা' }
        ]
      }
    ],
    classrooms: [
      {
        id: 'cr-1', room_no: '১০১', length_ft: 28, width_ft: 22, area_sqft: 616, room_name: '৬ষ্ঠ শ্রেণির কক্ষ',
        building_name: 'ভবন-০২ (নতুন একাডেমিক)', floor: 'নিচতলা', assigned_class: '৬ষ্ঠ শ্রেণি',
        ac_count: 0, table_count: 1, chair_count: 1, board_count: 2, fan_count: 4, light_count: 4,
        window_count: 4, door_count: 2, ventilator_count: 4, has_cctv: 'হ্যাঁ', multimedia: 'হ্যাঁ',
        has_electricity: 'হ্যাঁ', has_dustbin: 'হ্যাঁ', partition_type: 'পাকা ইটের দেয়াল',
        board_types: ['White board - হোয়াইট বোর্ড', 'Smart board - স্মার্ট বোর্ড'],
        class_sections: [{ id: 'cs-1', class_name: '৬ষ্ঠ শ্রেণি', section_name: 'সাধারণ' }],
        benches: [{ id: 'bn-1', pairs: 25, length_ft: 5 }],
        seat_capacity: 60, bench_pairs: 25, fans_lights: '৪টি ফ্যান, ৪টি লাইট', condition: 'উত্তম'
      },
      {
        id: 'cr-2', room_no: '১০২', length_ft: 28, width_ft: 22, area_sqft: 616, room_name: '৭ম শ্রেণির কক্ষ',
        building_name: 'ভবন-০২ (নতুন একাডেমিক)', floor: 'নিচতলা', assigned_class: '৭ম শ্রেণি',
        ac_count: 0, table_count: 1, chair_count: 1, board_count: 1, fan_count: 4, light_count: 4,
        window_count: 4, door_count: 2, ventilator_count: 4, has_cctv: 'হ্যাঁ', multimedia: 'হ্যাঁ',
        has_electricity: 'হ্যাঁ', has_dustbin: 'হ্যাঁ', partition_type: 'পাকা ইটের দেয়াল',
        board_types: ['White board - হোয়াইট বোর্ড'],
        class_sections: [{ id: 'cs-2', class_name: '৭ম শ্রেণি', section_name: 'সাধারণ' }],
        benches: [{ id: 'bn-2', pairs: 25, length_ft: 5 }],
        seat_capacity: 60, bench_pairs: 25, fans_lights: '৪টি ফ্যান, ৪টি লাইট', condition: 'উত্তম'
      },
      {
        id: 'cr-3', room_no: '২০১', length_ft: 30, width_ft: 22, area_sqft: 660, room_name: '৮ম শ্রেণির কক্ষ',
        building_name: 'ভবন-০২ (নতুন একাডেমিক)', floor: '২য় তলা', assigned_class: '৮ম শ্রেণি',
        ac_count: 0, table_count: 1, chair_count: 1, board_count: 1, fan_count: 4, light_count: 4,
        window_count: 4, door_count: 2, ventilator_count: 4, has_cctv: 'হ্যাঁ', multimedia: 'হ্যাঁ',
        has_electricity: 'হ্যাঁ', has_dustbin: 'হ্যাঁ', partition_type: 'পাকা ইটের দেয়াল',
        board_types: ['White board - হোয়াইট বোর্ড'],
        class_sections: [{ id: 'cs-3', class_name: '৮ম শ্রেণি', section_name: 'সাধারণ' }],
        benches: [{ id: 'bn-3', pairs: 28, length_ft: 5 }],
        seat_capacity: 65, bench_pairs: 28, fans_lights: '৪টি ফ্যান, ৪টি লাইট', condition: 'উত্তম'
      },
      {
        id: 'cr-4', room_no: '২০২', length_ft: 28, width_ft: 22, area_sqft: 616, room_name: '৯ম শ্রেণি (বিজ্ঞান)',
        building_name: 'ভবন-০২ (নতুন একাডেমিক)', floor: '২য় তলা', assigned_class: '৯ম শ্রেণি (বিজ্ঞান)',
        ac_count: 0, table_count: 1, chair_count: 1, board_count: 1, fan_count: 4, light_count: 4,
        window_count: 4, door_count: 2, ventilator_count: 4, has_cctv: 'হ্যাঁ', multimedia: 'হ্যাঁ',
        has_electricity: 'হ্যাঁ', has_dustbin: 'হ্যাঁ', partition_type: 'পাকা ইটের দেয়াল',
        board_types: ['White board - হোয়াইট বোর্ড'],
        class_sections: [{ id: 'cs-4', class_name: '৯ম শ্রেণি', section_name: 'বিজ্ঞান' }],
        benches: [{ id: 'bn-4', pairs: 24, length_ft: 5 }],
        seat_capacity: 55, bench_pairs: 24, fans_lights: '৪টি ফ্যান, ৪টি লাইট', condition: 'উত্তম'
      },
      {
        id: 'cr-5', room_no: '৩০১', length_ft: 28, width_ft: 22, area_sqft: 616, room_name: '৯ম শ্রেণি (মানবিক ও ব্যবসায়)',
        building_name: 'ভবন-০২ (নতুন একাডেমিক)', floor: '৩য় তলা', assigned_class: '৯ম শ্রেণি (মানবিক ও ব্যবসায়)',
        ac_count: 0, table_count: 1, chair_count: 1, board_count: 1, fan_count: 4, light_count: 4,
        window_count: 4, door_count: 2, ventilator_count: 4, has_cctv: 'না', multimedia: 'না',
        has_electricity: 'হ্যাঁ', has_dustbin: 'হ্যাঁ', partition_type: 'পাকা ইটের দেয়াল',
        board_types: ['Black board - ব্ল্যাক বোর্ড', 'White board - হোয়াইট বোর্ড'],
        class_sections: [{ id: 'cs-5', class_name: '৯ম শ্রেণি', section_name: 'মানবিক ও ব্যবসায়' }],
        benches: [{ id: 'bn-5', pairs: 24, length_ft: 5 }],
        seat_capacity: 55, bench_pairs: 24, fans_lights: '৪টি ফ্যান, ৪টি লাইট', condition: 'ভালো'
      },
      {
        id: 'cr-6', room_no: '৩০২', length_ft: 28, width_ft: 22, area_sqft: 616, room_name: '১০ম শ্রেণি (বিজ্ঞান)',
        building_name: 'ভবন-০২ (নতুন একাডেমিক)', floor: '৩য় তলা', assigned_class: '১০ম শ্রেণি (বিজ্ঞান)',
        ac_count: 0, table_count: 1, chair_count: 1, board_count: 1, fan_count: 4, light_count: 4,
        window_count: 4, door_count: 2, ventilator_count: 4, has_cctv: 'হ্যাঁ', multimedia: 'হ্যাঁ',
        has_electricity: 'হ্যাঁ', has_dustbin: 'হ্যাঁ', partition_type: 'পাকা ইটের দেয়াল',
        board_types: ['White board - হোয়াইট বোর্ড'],
        class_sections: [{ id: 'cs-6', class_name: '১০ম শ্রেণি', section_name: 'বিজ্ঞান' }],
        benches: [{ id: 'bn-6', pairs: 24, length_ft: 5 }],
        seat_capacity: 55, bench_pairs: 24, fans_lights: '৪টি ফ্যান, ৪টি লাইট', condition: 'উত্তম'
      },
      {
        id: 'cr-7', room_no: '২০৪', length_ft: 26, width_ft: 20, area_sqft: 520, room_name: '১০ম শ্রেণি (মানবিক)',
        building_name: 'ভবন-০১ (মূল প্রশাসনিক)', floor: '২য় তলা', assigned_class: '১০ম শ্রেণি (মানবিক)',
        ac_count: 0, table_count: 1, chair_count: 1, board_count: 1, fan_count: 4, light_count: 3,
        window_count: 4, door_count: 2, ventilator_count: 4, has_cctv: 'না', multimedia: 'না',
        has_electricity: 'হ্যাঁ', has_dustbin: 'হ্যাঁ', partition_type: 'পাকা ইটের দেয়াল',
        board_types: ['Black board - ব্ল্যাক বোর্ড'],
        class_sections: [{ id: 'cs-7', class_name: '১০ম শ্রেণি', section_name: 'মানবিক' }],
        benches: [{ id: 'bn-7', pairs: 22, length_ft: 5 }],
        seat_capacity: 50, bench_pairs: 22, fans_lights: '৪টি ফ্যান, ৩টি লাইট', condition: 'ভালো'
      },
      {
        id: 'cr-8', room_no: '২০৫', length_ft: 26, width_ft: 20, area_sqft: 520, room_name: '১০ম শ্রেণি (ব্যবসায় শিক্ষা)',
        building_name: 'ভবন-০১ (মূল প্রশাসনিক)', floor: '২য় তলা', assigned_class: '১০ম শ্রেণি (ব্যবসায় শিক্ষা)',
        ac_count: 0, table_count: 1, chair_count: 1, board_count: 1, fan_count: 4, light_count: 3,
        window_count: 4, door_count: 2, ventilator_count: 4, has_cctv: 'না', multimedia: 'না',
        has_electricity: 'হ্যাঁ', has_dustbin: 'হ্যাঁ', partition_type: 'পাকা ইটের দেয়াল',
        board_types: ['Black board - ব্ল্যাক বোর্ড'],
        class_sections: [{ id: 'cs-8', class_name: '১০ম শ্রেণি', section_name: 'ব্যবসায় শিক্ষা' }],
        benches: [{ id: 'bn-8', pairs: 22, length_ft: 5 }],
        seat_capacity: 50, bench_pairs: 22, fans_lights: '৪টি ফ্যান, ৩টি লাইট', condition: 'ভালো'
      }
    ],
    science_labs: [
      {
        id: 'sl-1', room_no: '১০৫', lab_type: 'সমন্বিত বিজ্ঞানাগার (পদার্থ, রসায়ন ও জীববিজ্ঞান)',
        name: 'কেন্দ্রীয় সমন্বিত বিজ্ঞানাগার', building_name: 'ভবন-০৩ (বিজ্ঞান ও ল্যাব ভবন)', floor: 'নিচতলা',
        length_ft: 30, width_ft: 24, area_sqft: 720, fan_count: 6, light_count: 6,
        has_electricity: 'হ্যাঁ', has_equipment: 'হ্যাঁ (পর্যাপ্ত)', has_dustbin: 'হ্যাঁ',
        capacity: 40, subjects: 'পদার্থবিজ্ঞান, রসায়ন, জীববিজ্ঞান ও সাধারণ বিজ্ঞান',
        equipment_status: 'পর্যাপ্ত (মাইক্রোস্কোপ, রাসায়নিক রিএজেন্ট, মানব কঙ্কাল ও প্র্যাকটিক্যাল সেট)',
        water_gas: 'রানিং ওয়াটার বেসিন ও গ্যাস বার্নার সংযোগ আছে', incharge: 'সিনিয়র শিক্ষক (ভৌত বিজ্ঞান)', condition: 'উত্তম'
      }
    ],
    library_rooms: [
      {
        id: 'lb-1', room_no: '১০৬', length_ft: 30, width_ft: 20, area_sqft: 600,
        name: 'কেন্দ্রীয় গ্রন্থাগার ও পাঠকক্ষ', building_name: 'ভবন-০৩ (বিজ্ঞান ও ল্যাব ভবন)', floor: 'নিচতলা',
        textbooks_count: 1100, reference_books_count: 2400, light_count: 6, fan_count: 5,
        reading_tables: 6, chair_count: 35, bookshelves_count: 14, has_electricity: 'হ্যাঁ',
        room_type: 'স্বতন্ত্র পাকা গ্রন্থাগার কক্ষ', has_map: 'হ্যাঁ', has_globe: 'হ্যাঁ',
        has_internet: 'হ্যাঁ', has_dustbin: 'হ্যাঁ', catalog_maintained: 'হ্যাঁ',
        seat_capacity: 35, total_books: 3500, digital_catalog: 'হ্যাঁ (সফটওয়্যার সমন্বিত)',
        incharge: 'মোঃ শাহিন মিয়া (সহকারী শিক্ষক - গ্রন্থাগার)', condition: 'উত্তম',
        book_categories: [
          { id: 'bc-1', count: 1100, book_type: 'পাঠ্যবই (NCTB ও অনুশীলনমূলক)' },
          { id: 'bc-2', count: 1200, book_type: 'বাংলা ও বিশ্ব সাহিত্য' },
          { id: 'bc-3', count: 850, book_type: 'বিজ্ঞান, গণিত ও তথ্যপ্রযুক্তি' },
          { id: 'bc-4', count: 350, book_type: 'মুক্তিযুদ্ধ, ইতিহাস ও সাধারণ জ্ঞান' }
        ],
        benches: [{ id: 'lbn-1', pairs: 6, length_ft: 6 }]
      }
    ],
    computer_labs: [
      {
        id: 'cl-1', room_no: '১০৭', name: 'শেখ রাসেল ডিজিটাল ল্যাব (আইসিটি ল্যাব-১)',
        building_name: 'ভবন-০৩ (বিজ্ঞান ও ল্যাব ভবন)', floor: 'নিচতলা',
        length_ft: 34, width_ft: 20, area_sqft: 680, has_electricity: 'হ্যাঁ', has_board: 'হ্যাঁ',
        chair_count: 28, table_count: 14, desk_count: 12, shelf_count: 3, almirah_count: 2, cabinet_count: 2,
        desktop_count: 16, laptop_count: 10, active_devices: 25, nonfunctional_devices: 1,
        printers_count: 2, printers_scanners: 2, ips_count: 2, modem_count: 1,
        light_count: 8, fan_count: 6, has_dustbin: 'হ্যাঁ', lab_type: 'শেখ রাসেল ডিজিটাল ল্যাব',
        projectors: 2, internet: 'হ্যাঁ (৫০ Mbps ব্রডব্যান্ড ওয়াই-ফাই)', power_backup: 'আইপিএস ও সোলার ব্যাকআপ',
        ac_status: '২টি এসি সচল', incharge: 'মুহাম্মদ আবুবকর সিদ্দিক (সিনিয়র শিক্ষক - আইসিটি)', condition: 'অতি উত্তম'
      }
    ],
    common_rooms: [
      {
        id: 'cm-1', room_no: '১০৮', length_ft: 25, width_ft: 18, area_sqft: 450,
        has_electricity: 'হ্যাঁ', room_type: 'ছাত্রী কমন রুম', name: 'ছাত্রী কমন রুম ও স্বাস্থ্য কর্নার',
        building_name: 'ভবন-০৪', floor: 'নিচতলা', desk_count: 6, table_count: 3, cabinet_count: 1, almirah_count: 2,
        carrom_count: 2, tt_count: 0, chess_count: 3, ludo_count: 4, light_count: 4, fan_count: 4,
        chair_count: 20, shelf_count: 2, has_dustbin: 'হ্যাঁ', sanitary_napkin_facility: 'হ্যাঁ',
        capacity: 45, facilities: 'বসার বেঞ্চ, ইনডোর গেমস, বিশুদ্ধ পানি, স্যানিটারি ন্যাপকিন ও ফার্স্ট এইড', condition: 'ভালো'
      },
      {
        id: 'cm-2', room_no: '১০৩', length_ft: 28, width_ft: 20, area_sqft: 560,
        has_electricity: 'হ্যাঁ', room_type: 'শিক্ষক কমন রুম', name: 'শিক্ষক মিলনায়তন (Teachers Lounge)',
        building_name: 'ভবন-০১ (মূল প্রশাসনিক)', floor: 'নিচতলা', desk_count: 2, table_count: 3, cabinet_count: 2, almirah_count: 3,
        carrom_count: 0, tt_count: 0, chess_count: 1, ludo_count: 0, light_count: 6, fan_count: 5,
        chair_count: 26, shelf_count: 2, has_dustbin: 'হ্যাঁ', sanitary_napkin_facility: 'হ্যাঁ',
        capacity: 25, facilities: 'কনফারেন্স টেবিল, চেয়ার-সোফা, লকার আলমারি, প্রজেক্টর ও সংযুক্ত ওয়াশরুম', condition: 'উত্তম'
      },
      {
        id: 'cm-3', room_no: '১০৯', length_ft: 25, width_ft: 16, area_sqft: 400,
        has_electricity: 'হ্যাঁ', room_type: 'ছাত্র কমন রুম', name: 'ছাত্র কমন রুম ও ইনডোর ক্রীড়া কক্ষ',
        building_name: 'ভবন-০৪', floor: 'নিচতলা', desk_count: 4, table_count: 2, cabinet_count: 1, almirah_count: 1,
        carrom_count: 2, tt_count: 1, chess_count: 3, ludo_count: 3, light_count: 4, fan_count: 4,
        chair_count: 18, shelf_count: 1, has_dustbin: 'হ্যাঁ', sanitary_napkin_facility: 'প্রযোজ্য নয়',
        capacity: 40, facilities: 'টেবিল টেনিস, ক্যারম, দাবা, পত্রিকা স্ট্যান্ড ও বিশুদ্ধ পানি', condition: 'ভালো'
      }
    ],
    other_rooms: [
      {
        id: 'or-1', room_no: '১০০', name: 'প্রধান শিক্ষকের কক্ষ', length_ft: 20, width_ft: 18, area_sqft: 360,
        category: 'প্রশাসনিক কক্ষ', building_name: 'ভবন-০১', floor: 'নিচতলা',
        desk_count: 1, table_count: 2, shelf_count: 2, chair_count: 10, almirah_count: 3, cabinet_count: 2,
        printer_count: 1, light_count: 4, fan_count: 2, computer_count: 1, has_electricity: 'হ্যাঁ', has_dustbin: 'হ্যাঁ',
        furniture_summary: 'অফিস টেবিল, চেয়ার, মিটিং সোফা, আলমারি, সিসিটিভি মনিটর ও কম্পিউটার', condition: 'উত্তম'
      },
      {
        id: 'or-2', room_no: '১০১-এ', name: 'সহকারী প্রধান শিক্ষকের কক্ষ', length_ft: 16, width_ft: 15, area_sqft: 240,
        category: 'প্রশাসনিক কক্ষ', building_name: 'ভবন-০১', floor: 'নিচতলা',
        desk_count: 1, table_count: 1, shelf_count: 2, chair_count: 6, almirah_count: 2, cabinet_count: 1,
        printer_count: 1, light_count: 2, fan_count: 2, computer_count: 1, has_electricity: 'হ্যাঁ', has_dustbin: 'হ্যাঁ',
        furniture_summary: 'টেবিল, চেয়ার, আলমারি ও একাডেমিক ফাইল র‍্যাক', condition: 'উত্তম'
      },
      {
        id: 'or-3', room_no: '১০২-এ', name: 'অফিস ও হিসাব কক্ষ (ফ্রন্ট ডেস্ক)', length_ft: 20, width_ft: 20, area_sqft: 400,
        category: 'অফিস কক্ষ', building_name: 'ভবন-০১', floor: 'নিচতলা',
        desk_count: 2, table_count: 3, shelf_count: 3, chair_count: 8, almirah_count: 4, cabinet_count: 2,
        printer_count: 2, light_count: 4, fan_count: 3, computer_count: 2, has_electricity: 'হ্যাঁ', has_dustbin: 'হ্যাঁ',
        furniture_summary: 'কম্পিউটার, প্রিন্টার, স্ক্যানার, ক্যাশ কাউন্টার ও রেজিস্টার আলমারি', condition: 'উত্তম'
      },
      {
        id: 'or-4', room_no: '১০৪', name: 'পরীক্ষা নিয়ন্ত্রণ ও স্টোর রুম', length_ft: 20, width_ft: 15, area_sqft: 300,
        category: 'পরীক্ষা ও স্টোর রুম', building_name: 'ভবন-০২', floor: 'নিচতলা',
        desk_count: 1, table_count: 2, shelf_count: 4, chair_count: 6, almirah_count: 4, cabinet_count: 2,
        printer_count: 1, light_count: 3, fan_count: 2, computer_count: 1, has_electricity: 'হ্যাঁ', has_dustbin: 'হ্যাঁ',
        furniture_summary: 'স্টিল আলমারি, প্রশ্নপত্র ও খাতা সংরক্ষণ লকার', condition: 'ভালো'
      },
      {
        id: 'or-5', room_no: '১১০', name: 'মিলনায়তন ও সাংস্কৃতিক হলরুম', length_ft: 40, width_ft: 25, area_sqft: 1000,
        category: 'অডিটোরিয়াম / হল রুম', building_name: 'ভবন-০৪', floor: 'নিচতলা',
        desk_count: 2, table_count: 4, shelf_count: 1, chair_count: 150, almirah_count: 1, cabinet_count: 1,
        printer_count: 0, light_count: 10, fan_count: 8, computer_count: 1, has_electricity: 'হ্যাঁ', has_dustbin: 'হ্যাঁ',
        furniture_summary: 'মঞ্চ, সাউন্ড সিস্টেম ও ১৫০ জন বসার চেয়ার', condition: 'ব্যবহারযোগ্য'
      },
      {
        id: 'or-6', room_no: '১০৮-এ', name: 'নামাজ ও প্রার্থনা কক্ষ / স্কাউট ডেন', length_ft: 20, width_ft: 16, area_sqft: 320,
        category: 'ধর্মীয় ও সহশিক্ষা কক্ষ', building_name: 'ভবন-০৩', floor: 'নিচতলা',
        desk_count: 0, table_count: 1, shelf_count: 2, chair_count: 4, almirah_count: 2, cabinet_count: 1,
        printer_count: 0, light_count: 3, fan_count: 2, computer_count: 0, has_electricity: 'হ্যাঁ', has_dustbin: 'হ্যাঁ',
        furniture_summary: 'কার্পেট, জায়নামাজ, অজু ব্যবস্থা ও স্কাউট সরঞ্জাম', condition: 'ভালো'
      }
    ],
    head_teacher_offices: [
      {
        id: 'hto-1', room_no: '১০০', name: 'প্রধান শিক্ষকের অফিসরুম',
        building_name: 'ভবন-০১ (মূল প্রশাসনিক)', floor: 'নিচতলা',
        length_ft: 20, width_ft: 18, area_sqft: 360,
        room_type: 'প্রধান শিক্ষকের অফিসরুম', incharge: 'প্রধান শিক্ষক',
        seat_capacity: 10, table_count: 2, chair_count: 10, desk_count: 1,
        almirah_count: 3, cabinet_count: 2, shelf_count: 2,
        computer_count: 1, printer_count: 1, fan_count: 2, light_count: 4, ac_count: 0,
        window_count: 2, door_count: 1, has_electricity: 'হ্যাঁ', has_internet: 'হ্যাঁ',
        has_cctv: 'হ্যাঁ', has_dustbin: 'হ্যাঁ', condition: 'উত্তম',
        remarks: 'অফিস টেবিল, মিটিং সোফা ও প্রশাসনিক সিসিটিভি মনিটর',
        hidden_fields: [], extra_features: []
      }
    ],
    teachers_lounges: [
      {
        id: 'tl-1', room_no: '১০৩', name: 'শিক্ষক মিলনায়তন',
        building_name: 'ভবন-০১ (মূল প্রশাসনিক)', floor: 'নিচতলা',
        length_ft: 28, width_ft: 20, area_sqft: 560,
        room_type: 'শিক্ষক মিলনায়তন', incharge: 'সহকারী প্রধান শিক্ষক / জ্যেষ্ঠ শিক্ষক',
        seat_capacity: 26, table_count: 3, chair_count: 26, desk_count: 2,
        almirah_count: 3, cabinet_count: 2, shelf_count: 2,
        computer_count: 1, printer_count: 0, fan_count: 5, light_count: 6, ac_count: 0,
        window_count: 4, door_count: 2, has_electricity: 'হ্যাঁ', has_internet: 'হ্যাঁ',
        has_cctv: 'হ্যাঁ', has_dustbin: 'হ্যাঁ', condition: 'উত্তম',
        remarks: 'কনফারেন্স টেবিল, শিক্ষক লকার ও সংযুক্ত ওয়াশরুম',
        hidden_fields: [], extra_features: []
      }
    ],
    girls_common_rooms: [
      {
        id: 'gcr-1', room_no: '১০৮', name: 'ছাত্রী কমনরুম',
        building_name: 'ভবন-০৪', floor: 'নিচতলা',
        length_ft: 25, width_ft: 18, area_sqft: 450,
        room_type: 'ছাত্রী কমনরুম', incharge: 'মহিলা শিক্ষিকা (কমন রুম ও গাইড)',
        seat_capacity: 45, table_count: 3, chair_count: 20, desk_count: 6,
        almirah_count: 2, cabinet_count: 1, shelf_count: 2,
        computer_count: 0, printer_count: 0, fan_count: 4, light_count: 4, ac_count: 0,
        window_count: 3, door_count: 1, has_electricity: 'হ্যাঁ', has_internet: 'না',
        has_cctv: 'না', has_dustbin: 'হ্যাঁ', sanitary_napkin_facility: 'হ্যাঁ', condition: 'ভালো',
        remarks: 'বিশ্রাম বেঞ্চ, ইনডোর গেমস, বিশুদ্ধ পানি ও স্যানিটারি ন্যাপকিন কর্নার',
        hidden_fields: [], extra_features: []
      }
    ],
    language_clubs: [
      {
        id: 'lc-1', room_no: '১০৯-এ', name: 'ল্যাংগুয়েজ ক্লাব কক্ষ',
        building_name: 'ভবন-০২', floor: 'নিচতলা',
        length_ft: 22, width_ft: 18, area_sqft: 396,
        room_type: 'বাংলা ও ইংরেজি ল্যাংগুয়েজ ক্লাব', incharge: 'সিনিয়র শিক্ষক (ইংরেজি / বাংলা)',
        seat_capacity: 30, table_count: 4, chair_count: 30, desk_count: 2,
        almirah_count: 2, cabinet_count: 1, shelf_count: 3,
        computer_count: 2, printer_count: 0, fan_count: 4, light_count: 4, ac_count: 0,
        window_count: 3, door_count: 1, has_electricity: 'হ্যাঁ', has_internet: 'হ্যাঁ',
        has_cctv: 'না', has_dustbin: 'হ্যাঁ', condition: 'ভালো',
        remarks: 'স্পিকিং প্র্যাকটিস, অডিও-ভিজ্যুয়াল, অভিধান ও বিতর্ক অনুশীলন কর্নার',
        hidden_fields: [], extra_features: []
      }
    ],
    store_rooms: [
      {
        id: 'sr-1', room_no: '১০৪', name: 'স্টোররুম (কেন্দ্রীয় ভাণ্ডার)',
        building_name: 'ভবন-০২', floor: 'নিচতলা',
        length_ft: 20, width_ft: 15, area_sqft: 300,
        room_type: 'কেন্দ্রীয় স্টোররুম ও পরীক্ষা উপকরণ কক্ষ', incharge: 'অফিস সহকারী / স্টোর ইনচার্জ',
        seat_capacity: 4, table_count: 1, chair_count: 2, desk_count: 0,
        almirah_count: 5, cabinet_count: 3, shelf_count: 6,
        computer_count: 0, printer_count: 0, fan_count: 2, light_count: 3, ac_count: 0,
        window_count: 2, door_count: 1, has_electricity: 'হ্যাঁ', has_internet: 'না',
        has_cctv: 'হ্যাঁ', has_dustbin: 'হ্যাঁ', condition: 'ভালো',
        remarks: 'পাঠ্যবই, ক্রীড়া সামগ্রী, আসবাব ও পরীক্ষা সরঞ্জাম সংরক্ষণ র‍্যাক',
        hidden_fields: [], extra_features: []
      }
    ],
    auditoriums: [
      {
        id: 'aud-1', room_no: '১১০', name: 'বিদ্যালয় অডিটোরিয়াম ও সাংস্কৃতিক হলরুম',
        building_name: 'ভবন-০৪', floor: 'নিচতলা',
        length_ft: 40, width_ft: 25, area_sqft: 1000,
        room_type: 'বিদ্যালয় অডিটোরিয়াম / মিলনায়তন', incharge: 'সাংস্কৃতিক ও অনুষ্ঠান উপ-কমিটি',
        seat_capacity: 150, table_count: 4, chair_count: 150, desk_count: 2,
        almirah_count: 1, cabinet_count: 1, shelf_count: 1,
        computer_count: 1, printer_count: 0, fan_count: 8, light_count: 10, ac_count: 0,
        window_count: 6, door_count: 3, has_electricity: 'হ্যাঁ', has_internet: 'হ্যাঁ',
        has_cctv: 'হ্যাঁ', has_dustbin: 'হ্যাঁ', stage_sound_system: 'হ্যাঁ', condition: 'ব্যবহারযোগ্য',
        remarks: 'মঞ্চ, পোডিয়াম, প্রজেক্টর স্ক্রিন, সাউন্ড সিস্টেম ও ১৫০ জন বসার চেয়ার',
        hidden_fields: [], extra_features: []
      }
    ],
    multimedia_classrooms: [
      {
        id: 'mmc-1', room_no: '২০৫', name: 'ডিজিটাল মাল্টিমিডিয়া ক্লাসরুম',
        building_name: 'ভবন-০২ (নতুন একাডেমিক)', floor: '২য় তলা',
        length_ft: 28, width_ft: 22, area_sqft: 616,
        has_electricity: 'হ্যাঁ', has_board: 'হ্যাঁ',
        chair_count: 2, table_count: 1, desk_count: 25, shelf_count: 1, almirah_count: 1, cabinet_count: 1,
        desktop_count: 0, laptop_count: 1, active_devices: 1,
        printers_count: 0, ips_count: 1, modem_count: 1, projector_count: 1,
        light_count: 4, fan_count: 4, has_dustbin: 'হ্যাঁ',
        lab_type: 'ডিজিটাল মাল্টিমিডিয়া ক্লাসরুম',
        incharge: 'সিনিয়র শিক্ষক (আইসিটি / মাল্টিমিডিয়া)',
        condition: 'উত্তম',
        hidden_fields: [], extra_features: []
      }
    ]
  }
};

export function getStoredInstitutionData() {
  try {
    let raw = null;
    try {
      raw = localStorage.getItem('magra_institution_info');
    } catch (_) {}
    if (!raw) {
      try {
        raw = sessionStorage.getItem('magra_institution_info');
      } catch (_) {}
    }

    if (raw) {
      const parsed = JSON.parse(raw);
      const merged = { ...DEFAULT_INSTITUTION_DATA, ...parsed };

      // Ensure about fields include all official metadata while preserving manual user edits
      const savedAbout = (parsed.about && typeof parsed.about === 'object') ? { ...parsed.about } : {};
      if (!savedAbout.board_code || savedAbout.board_code === '4621') savedAbout.board_code = DEFAULT_INSTITUTION_DATA.about.board_code;
      if (!savedAbout.phone || savedAbout.phone === '01712-345678') savedAbout.phone = DEFAULT_INSTITUTION_DATA.about.phone;
      if (!savedAbout.website || String(savedAbout.website).includes('github.io')) savedAbout.website = DEFAULT_INSTITUTION_DATA.about.website;
      if (!savedAbout.eiin || savedAbout.eiin === '114290') savedAbout.eiin = DEFAULT_INSTITUTION_DATA.about.eiin;
      if (!savedAbout.mpo || savedAbout.mpo === '4206071302') savedAbout.mpo = DEFAULT_INSTITUTION_DATA.about.mpo;
      merged.about = {
        ...DEFAULT_INSTITUTION_DATA.about,
        ...savedAbout,
        stats: {
          ...DEFAULT_INSTITUTION_DATA.about.stats,
          ...(savedAbout.stats || {})
        }
      };

      // Normalize committee structure to guarantee both ad-hoc and regular divisions exist
      if (merged.committee) {
        if (!merged.committee.regular) {
          merged.committee.regular = {
            title: 'নিয়মিত ম্যানেজিং কমিটি',
            tenure: merged.committee.tenure || DEFAULT_INSTITUTION_DATA.committee.regular.tenure,
            approval_memo: DEFAULT_INSTITUTION_DATA.committee.regular.approval_memo,
            members: Array.isArray(merged.committee.members) && merged.committee.members.length
              ? merged.committee.members
              : JSON.parse(JSON.stringify(DEFAULT_INSTITUTION_DATA.committee.regular.members))
          };
        }
        if (!merged.committee.adhoc) {
          merged.committee.adhoc = JSON.parse(JSON.stringify(DEFAULT_INSTITUTION_DATA.committee.adhoc));
        }
        if (!merged.committee.active_type) {
          merged.committee.active_type = 'regular';
        }

        // Mirror active members to committee.members and committee.tenure for backward compatibility
        const activeGroup = merged.committee.active_type === 'adhoc' ? merged.committee.adhoc : merged.committee.regular;
        merged.committee.members = activeGroup?.members || [];
        merged.committee.tenure = activeGroup?.tenure || merged.committee.tenure;
      }

      // Ensure donors structure exists while preserving intentionally empty arrays ([])
      if (!merged.donors || !Array.isArray(merged.donors.life_donors) || !Array.isArray(merged.donors.one_time_donors)) {
        merged.donors = {
          active_type: merged.donors?.active_type || DEFAULT_INSTITUTION_DATA.donors.active_type,
          life_donors: Array.isArray(merged.donors?.life_donors)
            ? merged.donors.life_donors
            : JSON.parse(JSON.stringify(DEFAULT_INSTITUTION_DATA.donors.life_donors)),
          one_time_donors: Array.isArray(merged.donors?.one_time_donors)
            ? merged.donors.one_time_donors
            : JSON.parse(JSON.stringify(DEFAULT_INSTITUTION_DATA.donors.one_time_donors))
        };
      }

      // Ensure EMIS infrastructure structure exists while preserving user edits & empty tables
      const defInfra = DEFAULT_INSTITUTION_DATA.infrastructure;
      const savedInfra = (parsed.infrastructure && typeof parsed.infrastructure === 'object') ? parsed.infrastructure : {};
      merged.infrastructure = {
        land: {
          ...defInfra.land,
          ...(savedInfra.land || {}),
          deeds: Array.isArray(savedInfra.land?.deeds)
            ? savedInfra.land.deeds
            : JSON.parse(JSON.stringify(defInfra.land.deeds))
        },
        sanitation: {
          ...defInfra.sanitation,
          ...(savedInfra.sanitation || {}),
          disabled_friendly_usable: savedInfra.sanitation?.disabled_friendly_usable ?? savedInfra.sanitation?.disabled_friendly_count ?? defInfra.sanitation.disabled_friendly_usable
        },
        drinking_water: {
          ...defInfra.drinking_water,
          ...(savedInfra.drinking_water || {
            deep_tubewell: savedInfra.sanitation?.water_deep_tubewell ?? defInfra.drinking_water.deep_tubewell,
            shallow_tubewell: savedInfra.sanitation?.water_shallow_tubewell ?? defInfra.drinking_water.shallow_tubewell,
            active_taps: savedInfra.sanitation?.water_active_taps ?? defInfra.drinking_water.active_taps,
            water_source: savedInfra.sanitation?.water_source || defInfra.drinking_water.water_source,
            arsenic_status: savedInfra.sanitation?.arsenic_free || defInfra.drinking_water.arsenic_status
          }),
          custom_options: Array.isArray(savedInfra.drinking_water?.custom_options)
            ? savedInfra.drinking_water.custom_options
            : JSON.parse(JSON.stringify(defInfra.drinking_water.custom_options))
        },
        wash_block: {
          ...defInfra.wash_block,
          ...(savedInfra.wash_block || {}),
          blocks: Array.isArray(savedInfra.wash_block?.blocks)
            ? savedInfra.wash_block.blocks
            : JSON.parse(JSON.stringify(defInfra.wash_block.blocks))
        },
        others: {
          ...defInfra.others,
          ...(savedInfra.others || {}),
          facilities_list: Array.isArray(savedInfra.others?.facilities_list)
            ? savedInfra.others.facilities_list
            : JSON.parse(JSON.stringify(defInfra.others.facilities_list))
        }
      };

      // Ensure building_details structure exists while preserving user edits & empty tables
      const defBld = DEFAULT_INSTITUTION_DATA.building_details;
      const savedBld = (parsed.building_details && typeof parsed.building_details === 'object') ? parsed.building_details : {};
      const ensureRowArrays = (savedRows, defRows, arrayKeys = []) => {
        if (!Array.isArray(savedRows)) return JSON.parse(JSON.stringify(defRows));
        return savedRows.map(row => {
          if (!row || typeof row !== 'object') return row;
          const patched = { ...row };
          arrayKeys.forEach(k => {
            if (!Array.isArray(patched[k])) patched[k] = [];
          });
          return patched;
        });
      };
      merged.building_details = {
        buildings: ensureRowArrays(savedBld.buildings, defBld.buildings, ['images', 'floor_constructions', 'hidden_fields', 'extra_features']),
        classrooms: ensureRowArrays(savedBld.classrooms, defBld.classrooms, ['board_types', 'class_sections', 'benches', 'hidden_fields', 'extra_features']),
        science_labs: ensureRowArrays(savedBld.science_labs, defBld.science_labs, ['hidden_fields', 'extra_features']),
        library_rooms: ensureRowArrays(savedBld.library_rooms, defBld.library_rooms, ['book_categories', 'benches', 'hidden_fields', 'extra_features']),
        computer_labs: ensureRowArrays(savedBld.computer_labs, defBld.computer_labs, ['hidden_fields', 'extra_features']),
        common_rooms: ensureRowArrays(savedBld.common_rooms, defBld.common_rooms, ['hidden_fields', 'extra_features']),
        other_rooms: ensureRowArrays(savedBld.other_rooms, defBld.other_rooms, ['hidden_fields', 'extra_features']),
        head_teacher_offices: ensureRowArrays(savedBld.head_teacher_offices, defBld.head_teacher_offices, ['hidden_fields', 'extra_features']),
        teachers_lounges: ensureRowArrays(savedBld.teachers_lounges, defBld.teachers_lounges, ['hidden_fields', 'extra_features']),
        girls_common_rooms: ensureRowArrays(savedBld.girls_common_rooms, defBld.girls_common_rooms, ['hidden_fields', 'extra_features']),
        multimedia_classrooms: ensureRowArrays(savedBld.multimedia_classrooms, defBld.multimedia_classrooms, ['hidden_fields', 'extra_features']),
        auditoriums: ensureRowArrays(savedBld.auditoriums, defBld.auditoriums, ['hidden_fields', 'extra_features']),
        language_clubs: ensureRowArrays(savedBld.language_clubs, defBld.language_clubs, ['hidden_fields', 'extra_features']),
        store_rooms: ensureRowArrays(savedBld.store_rooms, defBld.store_rooms, ['hidden_fields', 'extra_features'])
      };

      return applyLivePersonCountsToInstitutionData(merged);
    }
  } catch (e) {
    console.error('Failed to load institution data from localStorage', e);
  }
  return applyLivePersonCountsToInstitutionData(DEFAULT_INSTITUTION_DATA);
}

export function saveStoredInstitutionData(data, options = {}) {
  if (!data || typeof data !== 'object') {
    return false;
  }
  try {
    const counts = getLiveInstitutionPersonCounts();
    if (data.about) {
      data.about = {
        ...data.about,
        stats: {
          ...(data.about.stats || {}),
          students: `${toBnDigitsYear(counts.students)} জন`,
          teachers: `${toBnDigitsYear(counts.teachers)} জন`,
          staff: `${toBnDigitsYear(counts.staff)} জন`
        }
      };
    }
    // Keep committee.members and committee.tenure mirrored to active committee
    if (data && data.committee) {
      const c = data.committee;
      const activeGroup = c.active_type === 'adhoc' ? c.adhoc : c.regular;
      if (activeGroup) {
        c.members = activeGroup.members || [];
        c.tenure = activeGroup.tenure || c.tenure;
      }
    }

    // Ensure donors structure is complete
    if (data && data.donors) {
      if (!Array.isArray(data.donors.life_donors)) {
        data.donors.life_donors = JSON.parse(JSON.stringify(DEFAULT_INSTITUTION_DATA.donors.life_donors));
      }
      if (!Array.isArray(data.donors.one_time_donors)) {
        data.donors.one_time_donors = JSON.parse(JSON.stringify(DEFAULT_INSTITUTION_DATA.donors.one_time_donors));
      }
    }

    const jsonStr = JSON.stringify(data);
    let savedSuccessfully = false;

    // 1. Direct attempt to localStorage
    try {
      localStorage.setItem('magra_institution_info', jsonStr);
      savedSuccessfully = true;
    } catch (quotaErr) {
      console.warn('Direct localStorage save failed (QuotaExceeded). Pruning temporary caches...', quotaErr);

      // Quota Recovery: prune transient student photo caches and temp data
      try {
        const keysToPrune = [];
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i);
          if (k && (
            k.startsWith('magra_photo_') ||
            k.startsWith('magra_temp_') ||
            k.startsWith('magra_cache_') ||
            k.startsWith('magra_db_results_')
          )) {
            keysToPrune.push(k);
          }
        }
        for (const k of keysToPrune) {
          try { localStorage.removeItem(k); } catch (_) {}
        }

        // Retry saving after pruning caches
        localStorage.setItem('magra_institution_info', jsonStr);
        savedSuccessfully = true;
      } catch (retryErr) {
        console.warn('Storage still full. Pruning oversized base64 images from payload...', retryErr);

        // Strip oversized base64 images (>50KB) to ensure all core textual records are preserved
        try {
          const stripped = JSON.parse(jsonStr, (key, value) => {
            if (typeof value === 'string' && value.startsWith('data:image') && value.length > 50000) {
              return '';
            }
            return value;
          });
          localStorage.setItem('magra_institution_info', JSON.stringify(stripped));
          savedSuccessfully = true;
        } catch (strippedErr) {
          console.error('localStorage completely exhausted. Using sessionStorage fallback.', strippedErr);
        }
      }
    }

    // Always mirror to sessionStorage as secondary storage
    try {
      sessionStorage.setItem('magra_institution_info', jsonStr);
      savedSuccessfully = true;
    } catch (_) {}

    // Sync to Supabase cloud store
    try {
      pushKeyToCloud('magra_institution_info', data);
    } catch (_) {}

    // Auto-sync Building Details computer_labs equipment -> Sports & Culture 1st Stock Register
    try {
      if (!options?.skipStockSync && Array.isArray(data?.building_details?.computer_labs)) {
        syncComputerLabsToStockStorage(data.building_details.computer_labs);
      }
    } catch (_) {}

    // Dispatch custom event to notify all active views/modals
    try {
      window.dispatchEvent(new CustomEvent('magra_institution_change', {
        detail: options?.source ? { ...data, __syncSource: options.source } : data
      }));
    } catch (_) {}

    return savedSuccessfully;
  } catch (e) {
    console.error('Failed to save institution data', e);
    return false;
  }
}
