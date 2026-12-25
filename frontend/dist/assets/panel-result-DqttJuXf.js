import{r as e}from"./rolldown-runtime-hePW80VL.js";import{D as t,G as n,K as r,M as i,O as a,c as o,k as s,l as c,o as l,u}from"./panel-admission-CBBXjEZS.js";import{g as d}from"./data-mock-BHkRWKvG.js";var f=e(n(),1),p=r();function m({selectedYear:e,academicYears:t=[],exams:n=[],selectedExam:r,className:a,showNotification:o}){let[s,l]=(0,f.useState)(`annual_promotion`),[u,m]=(0,f.useState)(e||`2026`),[h,g]=(0,f.useState)(r||``),[_,ee]=(0,f.useState)(a&&a!==`10`?a:`6`),[v,y]=(0,f.useState)(String(Number(e||`2026`)+1)),[te,b]=(0,f.useState)(`all`),[x,S]=(0,f.useState)(``),[C,w]=(0,f.useState)(`all`),[ne,re]=(0,f.useState)([]),[ie,ae]=(0,f.useState)([]),[T,oe]=(0,f.useState)([]),[se,ce]=(0,f.useState)([]),[E,D]=(0,f.useState)([]),[O,k]=(0,f.useState)(0),[A,j]=(0,f.useState)(!1),[le,M]=(0,f.useState)(!1),[ue,N]=(0,f.useState)(!1),[de,fe]=(0,f.useState)([]),[pe,me]=(0,f.useState)([]);(0,f.useEffect)(()=>{let e=()=>{c(`/academic-years`).then(e=>{Array.isArray(e)&&fe(e)}).catch(()=>{})};return(!t||!t.length)&&e(),(!n||!n.length)&&c(`/exams`).then(e=>{Array.isArray(e)&&me(e)}).catch(()=>{}),window.addEventListener(`magra_academic_years_updated`,e),()=>window.removeEventListener(`magra_academic_years_updated`,e)},[t,n]);let he=t&&t.length?t:de,P=n&&n.length?n:pe,ge=(0,f.useMemo)(()=>({6:`7`,7:`8`,8:`9`,9:`10`,10:`10`})[_]||`7`,[_]);(0,f.useEffect)(()=>{let e=parseInt(u,10);isNaN(e)||y(String(e+1))},[u]),(0,f.useEffect)(()=>{_===`10`&&l(`ssc_form_fillup`)},[_]);let F=(0,f.useMemo)(()=>(P||[]).filter(e=>String(e.academic_year)===String(u)),[P,u]);(0,f.useEffect)(()=>{if(F.length){if(s===`annual_promotion`){let e=F.find(e=>e.id===`ex-annual-2026`)||F.find(e=>e.name_bn&&e.name_bn.includes(`বার্ষিক`)&&!e.name_bn.includes(`অর্ধ`))||F.find(e=>e.exam_type===`বার্ষিক পরীক্ষা`||e.exam_type===`চূড়ান্ত পরীক্ষা`);if(e){g(e.id);return}}else if(s===`ssc_form_fillup`){let e=F.find(e=>e.id===`ex-test-2026`)||F.find(e=>e.name_bn&&!e.name_bn.includes(`প্রাক`)&&(e.name_bn.includes(`নির্বাচনি`)||e.name_bn.includes(`নির্বাচনী`)||e.name_bn.includes(`টেস্ট`)))||F.find(e=>e.exam_type===`নির্বাচনি পরীক্ষা`||e.exam_type===`নির্বাচনী পরীক্ষা`);if(e){g(e.id);return}}(!h||!F.some(e=>e.id===h))&&g(F[0].id)}},[F,s]);let _e=e=>{if(!e)return!1;if(e.is_all_absent===!0)return!0;let t=Array.isArray(e.subjects)?e.subjects:[];return!!(t.length>0&&Number(e.total_marks||0)===0&&t.every(e=>e.absent===!0))},I=async()=>{j(!0);try{let e=_,t={6:`7`,7:`8`,8:`9`,9:`10`,10:`10`}[e]||`7`,n=await c(`/students?class_name=${e}`),r=t=>!v||String(v)===String(u)||String(t.academic_year||``)!==String(v)?!1:(Array.isArray(t.extended_profile?.promotion_history)?t.extended_profile.promotion_history:[]).some(t=>t.action===`promote`&&String(t.to_year)===String(v)&&String(t.to_class)===String(e)),i=(Array.isArray(n)?n:[]).filter(e=>!r(e));re(i);try{let n=await c(`/students?class_name=${t}&academic_year=${encodeURIComponent(v)}`),r=(Array.isArray(n)?n:[]).filter(t=>String(t.academic_year||``)===String(v)&&Array.isArray(t.extended_profile?.promotion_history)&&t.extended_profile.promotion_history.some(t=>t.action===`promote`&&String(t.to_year)===String(v)&&String(t.from_class)===String(e))).length;k(r)}catch{k(0)}let a=await c(`/subjects?class_name=${e}`);ae(Array.isArray(a)?a:[]);let o=[];if(h)try{let t=await c(`/results/summary?exam_id=${h}&class_name=${e}&force=1`);if(Array.isArray(t)&&t.length)o=t;else{let t=await c(`/results/process`,{method:`POST`,body:JSON.stringify({exam_id:h,class_name:e})});Array.isArray(t.summary)&&(o=t.summary)}}catch(e){console.warn(`Could not load summary:`,e)}let l=new Map;if(o.forEach(e=>{e.student_id&&l.set(String(e.student_id),e),e.id&&l.set(String(e.id),e)}),s===`annual_promotion`){let e=(i||[]).map(e=>{let t=l.get(String(e.student_id))||l.get(String(e.id))||{},n=t.is_pass===!0,r=!n&&_e(t),i=t.merit||999,a=t.gpa||`0.00`,o=t.final_grade||`F`,s=t.total_marks||0,c=Array.isArray(t.failed_subjects)?t.failed_subjects:[],u=n?0:c.length>0?c.length:typeof t.failed_count==`number`&&t.failed_count>0?t.failed_count:1;return{id:e.id,student_id:e.student_id,name_bn:e.name_bn,current_roll:e.roll_no||0,department:e.department||e.group_name||`সাধারণ`,target_department:e.department||`বিজ্ঞান`,merit_position:i,gpa:a,final_grade:o,total_marks:s,is_pass:n,is_all_absent:r,failed_count:u,failed_subjects:c,promotion_action:n?`promote`:`repeat`,promotion_method:n?`merit`:`repeat`,head_teacher_approved:n,approval_note:n?`মেধানুযায়ী উত্তীর্ণ`:r?`সকল বিষয়ে অনুপস্থিত`:``,new_roll:``}}),t=ve(e);oe(t)}else if(s===`ssc_form_fillup`){let e=(i||[]).map(e=>{let t=l.get(String(e.student_id))||l.get(String(e.id))||{},n=t.is_pass===!0,r=t.gpa||`0.00`,i=t.final_grade||`F`,a=t.total_marks||0,o=t.failed_count||+!n,s=Array.isArray(t.failed_subjects)?t.failed_subjects:[],c=e.ssc_candidate_status,u=e.ssc_approval_type,d=e.ssc_approval_note,f=`detained`,p=`none`,m=``,h=!1;return c?(f=c,p=u||(f===`approved`?`regular`:`head_teacher_special`),m=d||``,h=f===`approved`||f===`special_approved`):n?(f=`approved`,p=`regular`,m=`নিয়মিত উত্তীর্ণ (সকল বিষয়ে পাস)`,h=!0):(f=`detained`,p=`none`,m=s.length?`অকৃতকার্য বিষয়: ${s.join(`, `)}`:`টেস্ট পরীক্ষায় অকৃতকার্য`,h=!1),{id:e.id,student_id:e.student_id,roll_no:e.roll_no||0,name_bn:e.name_bn,department:e.department||e.group_name||`বিজ্ঞান`,gpa:r,final_grade:i,total_marks:a,is_pass:n,failed_count:o,failed_subjects:s,guardian_phone:e.father_mobile||e.guardian_phone||e.mother_mobile||`—`,ssc_status:f,approval_type:p,head_teacher_approved:h,approval_note:m}});e.sort((e,t)=>(Number(e.roll_no)||0)-(Number(t.roll_no)||0)),ce(e)}let d=await c(`/promotion/history`);Array.isArray(d)&&D(d)}catch(e){console.error(`Failed to load promotion data:`,e),o&&o(`ডেটা লোড করতে ব্যর্থ: `+e.message,`error`)}finally{j(!1)}};(0,f.useEffect)(()=>{I()},[u,h,_,s]);let ve=e=>{let t=e.filter(e=>e.promotion_action===`promote`&&e.promotion_method===`merit`),n=e.filter(e=>e.promotion_action===`promote`&&e.promotion_method===`special_approval`),r=e.filter(e=>e.promotion_action===`repeat`);t.sort((e,t)=>{let n=(e.merit_position||999)-(t.merit_position||999);if(n!==0)return n;let r=(Number(t.total_marks)||0)-(Number(e.total_marks)||0);return r===0?(Number(e.current_roll)||0)-(Number(t.current_roll)||0):r}),n.sort((e,t)=>{let n=+!!e.is_all_absent-!!t.is_all_absent;if(n!==0)return n;let r=Number(e.failed_count)||1,i=Number(t.failed_count)||1;if(r!==i)return r-i;let a=(Number(t.total_marks)||0)-(Number(e.total_marks)||0);return a===0?(Number(e.current_roll)||0)-(Number(t.current_roll)||0):a}),r.sort((e,t)=>{let n=+!!e.is_all_absent-!!t.is_all_absent;if(n!==0)return n;let r=Number(e.failed_count)||1,i=Number(t.failed_count)||1;if(r!==i)return r-i;let a=(Number(t.total_marks)||0)-(Number(e.total_marks)||0);return a===0?(Number(e.current_roll)||0)-(Number(t.current_roll)||0):a});let i=1;t.forEach((e,t)=>{e.tier_serial=t+1,e.new_roll=i++});let a={};return n.forEach(e=>{let t=e.is_all_absent?`absent`:String(Number(e.failed_count)||1);a[t]=(a[t]||0)+1,e.tier_serial=a[t],e.new_roll=i++}),r.forEach(e=>{e.tier_serial=null,e.new_roll=e.current_roll}),[...t,...n,...r]},L=(e,t)=>{oe(n=>{let r=n.map(n=>n.id===e?t?{...n,head_teacher_approved:!0,promotion_action:`promote`,promotion_method:n.is_pass?`merit`:`special_approval`,approval_note:n.is_pass?`মেধানুযায়ী উত্তীর্ণ`:n.approval_note||`প্রধান শিক্ষকের বিশেষ বিবেচনায় উত্তীর্ণ (অনুমোদিত)`}:{...n,head_teacher_approved:!1,promotion_action:`repeat`,promotion_method:`repeat`,approval_note:`একই শ্রেণিতে পুনরাবৃত্তি`}:n);return ve(r)})},ye=(e,t)=>{oe(n=>{let r=n.map(n=>n.id===e?t===`promote`?{...n,promotion_action:`promote`,head_teacher_approved:!0,promotion_method:n.is_pass?`merit`:`special_approval`,approval_note:n.is_pass?`মেধানুযায়ী উত্তীর্ণ`:`প্রধান শিক্ষকের বিশেষ বিবেচনা ও অনুমতি`}:{...n,promotion_action:`repeat`,head_teacher_approved:!1,promotion_method:`repeat`,approval_note:`একই শ্রেণিতে পুনরাবৃত্তি`}:n);return ve(r)})},R=(e,t)=>{oe(n=>n.map(n=>n.id===e?{...n,approval_note:t}:n))},z=(e,t)=>{oe(n=>n.map(n=>n.id===e?{...n,new_roll:t}:n))},be=(e,t)=>{oe(n=>n.map(n=>n.id===e?{...n,target_department:t}:n))},xe=e=>{let t=T.filter(t=>!t.is_pass&&!t.is_all_absent&&Number(t.failed_count)===e);if(!t.length){o&&o(`${i(e)} বিষয়ে অকৃতকার্য কোনো শিক্ষার্থী পাওয়া যায়নি।`,`info`);return}let n=t.every(e=>e.promotion_action===`promote`&&e.head_teacher_approved)?`repeat`:`promote`;oe(t=>{let r=t.map(t=>!t.is_pass&&!t.is_all_absent&&Number(t.failed_count)===e?n===`promote`?{...t,head_teacher_approved:!0,promotion_action:`promote`,promotion_method:`special_approval`,approval_note:`প্রধান শিক্ষকের অনুমতিক্রমে ${i(e)} বিষয়ে অকৃতকার্য (মোট নাম্বার ভিত্তিতে যুক্ত)`}:{...t,head_teacher_approved:!1,promotion_action:`repeat`,promotion_method:`repeat`,approval_note:``}:t);return ve(r)}),n===`promote`?o&&o(`প্রধান শিক্ষকের অনুমতিক্রমে ${i(e)} বিষয়ে অকৃতকার্য ${i(t.length)} জন শিক্ষার্থী মোট নাম্বারের ভিত্তিতে ${i(v)} শিক্ষাবর্ষের পরবর্তী শ্রেণিতে যুক্ত হয়েছে!`,`success`):o&&o(`${i(e)} বিষয়ে অকৃতকার্য ${i(t.length)} জন শিক্ষার্থীর প্রমোশন প্রত্যাহার করা হয়েছে।`,`info`)},B=()=>{let e=0;oe(t=>{let n=t.map(t=>!t.is_pass&&!t.is_all_absent&&t.failed_count>0&&t.failed_count<=2?(e++,{...t,head_teacher_approved:!0,promotion_action:`promote`,promotion_method:`special_approval`,approval_note:`প্রধান শিক্ষকের বিশেষ বিবেচনায় উত্তীর্ণ (${i(t.failed_count)} বিষয়ে ছাড়)`}):t);return ve(n)}),e>0?o&&o(`১ বা ২ বিষয়ে অনুত্তীর্ণ ${i(e)} জন শিক্ষার্থীকে প্রধান শিক্ষকের বিশেষ বিবেচনায় প্রমোশন দেওয়া হয়েছে!`,`success`):o&&o(`১ বা ২ বিষয়ে অনুত্তীর্ণ কোনো নতুন শিক্ষার্থী পাওয়া যায়নি।`,`info`)},Se=()=>{oe(e=>{let t=e.map(e=>({...e,head_teacher_approved:e.is_pass,promotion_action:e.is_pass?`promote`:`repeat`,promotion_method:e.is_pass?`merit`:`repeat`,approval_note:e.is_pass?`মেধানুযায়ী উত্তীর্ণ`:``}));return ve(t)}),o&&o(`মেধাতালিকা অনুযায়ী রোল নম্বর ও প্রমোশন তালিকা পুনরায় বিন্যস্ত করা হয়েছে।`,`info`)},Ce=async()=>{if(!h){o&&o(`অনুগ্রহ করে আগে পরীক্ষা নির্বাচন করুন`,`error`);return}try{j(!0);let e=ie.length?ie:await c(`/subjects?class_name=${_}`),t=ne.length?ne:await c(`/students?class_name=${_}`);if(!e.length||!t.length){o&&o(`শিক্ষার্থী বা বিষয়ের তালিকা পাওয়া যায়নি`,`error`);return}let n=[];t.forEach((t,r)=>{e.forEach(e=>{let i=e.written_max||0,a=e.mcq_max||0,o=e.practical_max||0,s=Math.max(.35,Math.min(.98,1-r*.015+Math.sin(r+Number(e.code||1))*.1));r>=24&&r<=28&&e.code===`109`&&(s=.25);let c=i>0?Math.round(i*s):0,l=a>0?Math.round(a*s):0,u=o>0?Math.round(o*s):0;n.push({student_id:t.id,subject_id:e.id,subject_code:e.code,written:c,mcq:l,practical:u,absent:!1})})}),await c(`/marks/bulk`,{method:`POST`,body:JSON.stringify({exam_id:h,records:n})}),await c(`/results/process`,{method:`POST`,body:JSON.stringify({exam_id:h,class_name:_})}),o&&o(`পরীক্ষামূলক ডেমো ফলাফল তৈরি ও প্রসেস সফল হয়েছে! মেধা ও বিশেষ বিবেচনা তালিকা লোড করা হলো।`,`success`),I()}catch(e){o&&o(`ডেমো নম্বর তৈরি ব্যর্থ: `+e.message,`error`)}finally{j(!1)}},we=async()=>{M(!0),N(!1);try{let e={source_year:u,target_year:v,source_class:_,target_class:ge,promotions:T.map(e=>({id:e.id,student_id:e.student_id,action:e.promotion_action,method:e.promotion_method,new_roll:e.new_roll,department:_===`8`?e.target_department:e.department,approval_note:e.approval_note}))},t=await c(`/promotion/execute`,{method:`POST`,body:JSON.stringify(e)});o&&o(`🎉 অভিনন্দন! শ্রেণি ${i(_)} থেকে শ্রেণি ${i(ge)} এ ${i(t.count)} জন শিক্ষার্থীর প্রমোশন সফলভাবে সম্পন্ন ও ডাটাবেসে সংরক্ষিত হয়েছে!`,`success`),I()}catch(e){o&&o(`প্রমোশন কার্যকর করতে ব্যর্থ: `+e.message,`error`)}finally{M(!1)}},Te=()=>{let e=[`Merit_Rank`,`Current_Roll`,`Student_ID`,`Student_Name`,`Current_Class`,`Target_Class`,`Target_Group`,`GPA`,`Grade`,`Total_Marks`,`Pass_Status`,`Failed_Subjects`,`Promotion_Action`,`Promotion_Method`,`Head_Teacher_Approved`,`New_Roll`,`Approval_Remarks`],t=e=>`"${(e==null?``:String(e)).replace(/"/g,`""`)}"`,n=T.map(e=>[t(e.merit_position),t(e.current_roll),t(e.student_id),t(e.name_bn),t(_),t(ge),t(_===`8`?e.target_department:e.department),t(e.gpa),t(e.final_grade),t(e.total_marks),t(e.is_pass?`উত্তীর্ণ`:`অকৃতকার্য`),t(e.failed_subjects.join(`, `)),t(e.promotion_action===`promote`?`প্রমোশন`:`পুনরাবৃত্তি`),t(e.promotion_method===`merit`?`মেধাক্রম`:e.promotion_method===`special_approval`?`বিশেষ বিবেচনা`:`—`),t(e.head_teacher_approved?`হ্যাঁ`:`না`),t(e.new_roll),t(e.approval_note)]),r=[e.join(`,`),...n.map(e=>e.join(`,`))],i=new Blob([`﻿`+r.join(`
`)],{type:`text/csv;charset=utf-8`}),a=URL.createObjectURL(i),s=document.createElement(`a`);s.href=a,s.download=`Promotion_Class_${_}_to_${ge}_${u}.csv`,s.click(),URL.revokeObjectURL(a),o&&o(`প্রমোশন শিট এক্সেল/CSV সফলভাবে ডাউনলোড হয়েছে!`,`success`)},V=()=>{window.print()},H=(0,f.useMemo)(()=>{let e=T.filter(e=>e.is_pass),t={};[1,2,3,4,5].forEach(e=>{let n=T.filter(t=>!t.is_pass&&!t.is_all_absent&&Number(t.failed_count)===e);t[e]={total:n.length,approved:n.filter(e=>e.promotion_action===`promote`).length,allApproved:n.length>0&&n.every(e=>e.promotion_action===`promote`&&e.head_teacher_approved)}});let n=T.filter(e=>!e.is_pass&&!e.is_all_absent&&Number(e.failed_count)>=6),r=T.filter(e=>!e.is_pass&&e.is_all_absent);return{meritCount:e.length,tierMap:t,sixPlusCount:n.length,allAbsentCount:r.length}},[T]),Ee=(0,f.useMemo)(()=>T.filter(e=>{if(C===`merit`&&!e.is_pass||[`1`,`2`,`3`,`4`,`5`].includes(C)&&(e.is_pass||e.is_all_absent||Number(e.failed_count)!==Number(C))||C===`6+`&&(e.is_pass||e.is_all_absent||Number(e.failed_count)<6)||C===`all_absent`&&!e.is_all_absent||C===`repeat`&&e.promotion_action!==`repeat`)return!1;if(x){let t=x.toLowerCase();if(!((e.name_bn||``).toLowerCase().includes(t)||(e.student_id||``).toLowerCase().includes(t)||String(e.current_roll).includes(t)||String(e.new_roll).includes(t)))return!1}return!0}),[T,x,C]),U=(0,f.useMemo)(()=>{let e=T.length,t=T.filter(e=>e.promotion_action===`promote`&&e.promotion_method===`merit`).length,n=T.filter(e=>e.promotion_action===`promote`&&e.promotion_method===`special_approval`).length;return{total:e,meritPromoted:t,specialPromoted:n,repeat:T.filter(e=>e.promotion_action===`repeat`).length,targetTotal:t+n}},[T]);return(0,p.jsxs)(`div`,{className:`promotion-panel-container`,children:[(0,p.jsx)(`div`,{className:`promo-top-nav no-print`,children:(0,p.jsxs)(`div`,{className:`promo-modes-switch`,children:[(0,p.jsx)(`button`,{type:`button`,className:`promo-mode-btn ${s===`annual_promotion`?`active`:``}`,onClick:()=>{l(`annual_promotion`),_===`10`&&ee(`6`)},children:`🏆 ৬ষ্ঠ - ৯ম শ্রেণির বার্ষিক প্রমোশন`}),(0,p.jsx)(`button`,{type:`button`,className:`promo-mode-btn ${s===`ssc_form_fillup`?`active`:``}`,onClick:()=>{l(`ssc_form_fillup`),ee(`10`)},children:`🎓 ১০ম শ্রেণির এসএসসি পরীক্ষার ফরমপূরণ নির্বাচন`}),(0,p.jsx)(`button`,{type:`button`,className:`promo-mode-btn ${s===`history`?`active`:``}`,onClick:()=>l(`history`),children:`📜 প্রমোশন হিস্ট্রি ও অডিট লগ`})]})}),s===`annual_promotion`&&(0,p.jsxs)(`div`,{className:`promo-content-wrapper`,children:[(0,p.jsxs)(`div`,{className:`promo-context-card no-print`,children:[(0,p.jsxs)(`div`,{className:`promo-context-grid`,children:[(0,p.jsxs)(`div`,{className:`context-item`,children:[(0,p.jsx)(`label`,{children:`শিক্ষাবর্ষ (চলমান):`}),(0,p.jsx)(`select`,{value:u,onChange:e=>m(e.target.value),children:he.map(e=>(0,p.jsxs)(`option`,{value:e.year,children:[e.title_bn||e.year,` `,e.is_current?`★`:``]},e.id||e.year))})]}),(0,p.jsxs)(`div`,{className:`context-item`,children:[(0,p.jsx)(`label`,{children:`বার্ষিক পরীক্ষা:`}),(0,p.jsx)(`select`,{value:h,onChange:e=>g(e.target.value),children:F.length===0?(0,p.jsx)(`option`,{value:``,children:`কোনো পরীক্ষা নেই`}):F.map(e=>(0,p.jsxs)(`option`,{value:e.id,children:[e.name_bn,` (`,e.exam_type,`)`]},e.id))})]}),(0,p.jsxs)(`div`,{className:`context-item`,children:[(0,p.jsx)(`label`,{children:`বর্তমান শ্রেণি:`}),(0,p.jsx)(`select`,{value:_,onChange:e=>ee(e.target.value),children:[`6`,`7`,`8`,`9`].map(e=>(0,p.jsxs)(`option`,{value:e,children:[`শ্রেণি `,i(e)]},e))})]}),(0,p.jsxs)(`div`,{className:`context-item highlight-box`,children:[(0,p.jsx)(`label`,{children:`পরবর্তী শ্রেণি (প্রমোশন):`}),(0,p.jsxs)(`div`,{className:`badge-target-class`,children:[`শ্রেণি `,(0,p.jsx)(`b`,{children:i(ge)}),O>0&&(0,p.jsxs)(`small`,{style:{display:`block`,fontSize:`10px`,color:`#0369a1`,fontWeight:700},children:[`(পূর্বে যুক্ত: `,i(O),` জন)`]})]})]}),(0,p.jsxs)(`div`,{className:`context-item`,children:[(0,p.jsx)(`label`,{children:`পরবর্তী শিক্ষাবর্ষ:`}),(0,p.jsx)(`input`,{type:`text`,list:`promo-target-year-list`,className:`input-compact`,value:v,onChange:e=>y(e.target.value),placeholder:`2027`}),(0,p.jsx)(`datalist`,{id:`promo-target-year-list`,children:he.map(e=>(0,p.jsx)(`option`,{value:e.year,children:e.title_bn||e.year},e.year))})]})]}),(0,p.jsxs)(`div`,{className:`promo-action-toolbar`,children:[(0,p.jsx)(`div`,{className:`toolbar-left`,children:(0,p.jsx)(`input`,{type:`text`,className:`promo-search-input`,placeholder:`🔍 শিক্ষার্থী খুঁজুন (রোল, আইডি, নাম)...`,value:x,onChange:e=>S(e.target.value)})}),(0,p.jsxs)(`div`,{className:`toolbar-right`,children:[(0,p.jsx)(`button`,{type:`button`,className:`btn-promo-action`,onClick:B,title:`১ বা ২ বিষয়ে অকৃতকার্য শিক্ষার্থীদের প্রধান শিক্ষকের বিশেষ বিবেচনায় প্রমোশন`,children:`⚖️ প্রধান শিক্ষকের বিশেষ বাল্ক অনুমোদন`}),(0,p.jsx)(`button`,{type:`button`,className:`btn-promo-action`,onClick:Se,title:`কেবলমাত্র মেধা তালিকায় উত্তীর্ণদের প্রমোশন ও রোল ১..N নির্ধারণ`,children:`⚡ মেধানুযায়ী রোল বিন্যাস`}),(0,p.jsx)(`button`,{type:`button`,className:`btn-promo-action secondary`,onClick:Ce,title:`ফলাফল খালি থাকলে ডেমো নম্বর দিয়ে পরীক্ষা করুন`,children:`🎲 ডেমো ফলাফল তৈরি`}),(0,p.jsx)(`button`,{type:`button`,className:`btn-promo-action`,onClick:Te,children:`📥 CSV/Excel ডাউনলোড`}),(0,p.jsx)(`button`,{type:`button`,className:`btn-promo-action secondary`,onClick:V,children:`🖨️ প্রমোশন শিট প্রিন্ট`}),(0,p.jsx)(`button`,{type:`button`,className:`btn-promo-primary`,onClick:()=>N(!0),disabled:le||!T.length,children:`🚀 প্রমোশন চূড়ান্ত কার্যকর করুন`})]})]})]}),(0,p.jsxs)(`div`,{className:`promo-stats-cards no-print`,children:[(0,p.jsxs)(`div`,{className:`promo-card`,children:[(0,p.jsx)(`span`,{className:`card-lbl`,children:`শ্রেণির মোট শিক্ষার্থী`}),(0,p.jsx)(`b`,{className:`card-val`,children:i(U.total)}),(0,p.jsxs)(`small`,{children:[`শ্রেণি `,i(_)]})]}),(0,p.jsxs)(`div`,{className:`promo-card card-green`,children:[(0,p.jsx)(`span`,{className:`card-lbl`,children:`মেধানুযায়ী প্রমোশন`}),(0,p.jsx)(`b`,{className:`card-val`,children:i(U.meritPromoted)}),(0,p.jsx)(`small`,{children:`পাসকৃত মেধা তালিকা`})]}),(0,p.jsxs)(`div`,{className:`promo-card card-amber`,children:[(0,p.jsx)(`span`,{className:`card-lbl`,children:`প্রধান শিক্ষকের বিশেষ বিবেচনা`}),(0,p.jsx)(`b`,{className:`card-val`,children:i(U.specialPromoted)}),(0,p.jsx)(`small`,{children:`অনুমোদিত বিশেষ প্রমোশন`})]}),(0,p.jsxs)(`div`,{className:`promo-card card-red`,children:[(0,p.jsx)(`span`,{className:`card-lbl`,children:`একই শ্রেণিতে পুনরাবৃত্তি`}),(0,p.jsx)(`b`,{className:`card-val`,children:i(U.repeat)}),(0,p.jsx)(`small`,{children:`প্রমোশন স্থগিত (Repeat)`})]}),(0,p.jsxs)(`div`,{className:`promo-card card-blue`,children:[(0,p.jsx)(`span`,{className:`card-lbl`,children:`পরবর্তী শ্রেণির মোট শিক্ষার্থী`}),(0,p.jsx)(`b`,{className:`card-val`,children:i(U.targetTotal)}),(0,p.jsxs)(`small`,{children:[`শ্রেণি `,i(ge),` এ উত্তীর্ণ`]})]})]}),(0,p.jsxs)(`div`,{className:`no-print`,style:{background:`#ffffff`,border:`1px solid #cbd5e1`,borderRadius:`10px`,padding:`12px 14px`,marginBottom:`14px`,boxShadow:`0 1px 3px rgba(0,0,0,0.04)`},children:[(0,p.jsxs)(`div`,{style:{display:`flex`,justifyContent:`space-between`,alignItems:`center`,flexWrap:`wrap`,gap:`8px`,marginBottom:`10px`},children:[(0,p.jsxs)(`div`,{children:[(0,p.jsxs)(`h4`,{style:{margin:0,fontSize:`14px`,fontWeight:800,color:`#0f172a`},children:[`🎯 `,i(u),` ➔ `,i(v),` শিক্ষাবর্ষে ধাপে ধাপে প্রমোশন অনুমোদন (শ্রেণি `,i(_),` ➔ `,i(ge),`)`]}),(0,p.jsx)(`small`,{style:{color:`#475569`,fontSize:`11.5px`},children:`ক্রম: প্রথমে মেধা তালিকার কৃতকার্যরা (মেধাভিত্তিক) ➔ এরপর প্রধান শিক্ষকের অনুমতিক্রমে ১, ২, ৩, ৪, ৫ বিষয়ে অকৃতকার্যরা (প্রতিটি ধাপে মোট নাম্বারের ভিত্তিতে)`})]}),H.allAbsentCount>0&&(0,p.jsxs)(`span`,{style:{fontSize:`11.5px`,background:`#f1f5f9`,border:`1px solid #cbd5e1`,padding:`4px 10px`,borderRadius:`999px`,color:`#334155`,fontWeight:700},children:[`🚫 সকল বিষয়ে অনুপস্থিত (আলাদা): `,i(H.allAbsentCount),` জন`]})]}),(0,p.jsxs)(`div`,{style:{display:`grid`,gridTemplateColumns:`repeat(auto-fit, minmax(155px, 1fr))`,gap:`8px`},children:[(0,p.jsxs)(`div`,{style:{background:`#f0fdf4`,border:`1px solid #86efac`,borderRadius:`8px`,padding:`8px 10px`},children:[(0,p.jsx)(`div`,{style:{fontSize:`11px`,fontWeight:700,color:`#166534`},children:`ধাপ ০: মেধা তালিকা (কৃতকার্য)`}),(0,p.jsxs)(`div`,{style:{fontSize:`14px`,fontWeight:800,color:`#15803d`,margin:`2px 0 4px 0`},children:[i(H.meritCount),` জন (মেধাভিত্তিক)`]}),(0,p.jsx)(`span`,{style:{display:`inline-block`,fontSize:`10.5px`,background:`#dcfce7`,color:`#166534`,padding:`2px 7px`,borderRadius:`4px`,fontWeight:700},children:`✓ স্বয়ংক্রিয়ভাবে যুক্ত`})]}),[1,2,3,4,5].map(e=>{let t=H.tierMap[e]||{total:0,approved:0,allApproved:!1};return(0,p.jsxs)(`div`,{style:{background:t.approved>0?`#fffbeb`:`#f8fafc`,border:`1px solid ${t.allApproved?`#f59e0b`:`#e2e8f0`}`,borderRadius:`8px`,padding:`8px 10px`,display:`flex`,flexDirection:`column`,justifyContent:`space-between`,gap:`5px`},children:[(0,p.jsxs)(`div`,{children:[(0,p.jsxs)(`div`,{style:{fontSize:`11px`,fontWeight:700,color:`#78350f`},children:[`ধাপ `,i(e),`: `,i(e),` বিষয়ে অকৃতকার্য`]}),(0,p.jsxs)(`div`,{style:{fontSize:`13px`,fontWeight:800,color:`#0f172a`,marginTop:`2px`},children:[i(t.total),` জন `,(0,p.jsxs)(`small`,{style:{fontWeight:600,color:`#64748b`},children:[`(যুক্ত: `,i(t.approved),`)`]})]})]}),(0,p.jsx)(`button`,{type:`button`,disabled:t.total===0,onClick:()=>xe(e),style:{border:`none`,borderRadius:`6px`,padding:`5px 8px`,fontSize:`11px`,fontWeight:700,cursor:t.total>0?`pointer`:`not-allowed`,background:t.total===0?`#e2e8f0`:t.allApproved?`#d97706`:`#0284c7`,color:t.total===0?`#94a3b8`:`#ffffff`},title:`প্রধান শিক্ষকের অনুমতিক্রমে ${i(e)} বিষয়ে অকৃতকার্যদের মোট নাম্বারের ভিত্তিতে পরবর্তী শ্রেণিতে যুক্ত/প্রত্যাহার করুন`,children:t.total===0?`শিক্ষার্থী নেই`:t.allApproved?`✓ যুক্ত হয়েছে (সরান)`:`+ অনুমতিক্রমে যুক্ত করুন`})]},e)})]}),(0,p.jsxs)(`div`,{style:{display:`flex`,gap:`6px`,flexWrap:`wrap`,marginTop:`10px`,paddingTop:`8px`,borderTop:`1px dashed #e2e8f0`,alignItems:`center`},children:[(0,p.jsx)(`span`,{style:{fontSize:`11.5px`,fontWeight:700,color:`#475569`},children:`তালিকা ফিল্টার:`}),[{key:`all`,label:`সবাই (${i(T.length)})`},{key:`merit`,label:`মেধা কৃতকার্য (${i(H.meritCount)})`},{key:`1`,label:`১ বিষয় ফেল (${i(H.tierMap[1]?.total||0)})`},{key:`2`,label:`২ বিষয় ফেল (${i(H.tierMap[2]?.total||0)})`},{key:`3`,label:`৩ বিষয় ফেল (${i(H.tierMap[3]?.total||0)})`},{key:`4`,label:`৪ বিষয় ফেল (${i(H.tierMap[4]?.total||0)})`},{key:`5`,label:`৫ বিষয় ফেল (${i(H.tierMap[5]?.total||0)})`},{key:`all_absent`,label:`সকল বিষয়ে অনুপস্থিত (${i(H.allAbsentCount)})`},{key:`repeat`,label:`অপেক্ষমাণ/Repeat (${i(U.repeat)})`}].map(e=>(0,p.jsx)(`button`,{type:`button`,onClick:()=>w(e.key),style:{border:C===e.key?`1px solid #0b8050`:`1px solid #cbd5e1`,background:C===e.key?`#0b8050`:`#f8fafc`,color:C===e.key?`#ffffff`:`#334155`,borderRadius:`999px`,padding:`3px 10px`,fontSize:`11px`,fontWeight:700,cursor:`pointer`},children:e.label},e.key))]})]}),(0,p.jsxs)(`div`,{className:`print-official-header print-only`,children:[(0,p.jsx)(`h2`,{children:d.nameBn||d.name||`মগড়া পালস্ ইউনিয়ন উচ্চ বিদ্যালয়`}),(0,p.jsxs)(`h4`,{children:[`EIIN: `,d.eiin,` • মগড়া, কালিহাতি, টাঙ্গাইল`]}),(0,p.jsxs)(`h3`,{children:[`বার্ষিক পরীক্ষা `,i(u),` শেষে শ্রেণি প্রমোশন ও মেধা তালিকা শিট`]}),(0,p.jsxs)(`p`,{children:[`বর্তমান শ্রেণি: `,(0,p.jsx)(`b`,{children:i(_)}),` ➔ পরবর্তী উত্তীর্ণ শ্রেণি: `,(0,p.jsxs)(`b`,{children:[i(ge),` (`,i(v),` শিক্ষাবর্ষ)`]})]})]}),(0,p.jsxs)(`div`,{className:`promo-table-card`,children:[(0,p.jsxs)(`div`,{className:`table-header-flex no-print`,children:[(0,p.jsxs)(`h3`,{children:[`📋 শ্রেণি `,i(_),` থেকে শ্রেণি `,i(ge),` এ প্রমোশন তালিকা (`,i(Ee.length),` জন)`]}),(0,p.jsxs)(`div`,{className:`table-legend`,children:[(0,p.jsxs)(`span`,{className:`legend-item`,children:[(0,p.jsx)(`span`,{className:`dot dot-green`}),` মেধানুযায়ী প্রমোশন`]}),(0,p.jsxs)(`span`,{className:`legend-item`,children:[(0,p.jsx)(`span`,{className:`dot dot-amber`}),` প্রধান শিক্ষকের বিশেষ বিবেচনা`]}),(0,p.jsxs)(`span`,{className:`legend-item`,children:[(0,p.jsx)(`span`,{className:`dot dot-red`}),` পুনরাবৃত্তি (Repeat)`]})]})]}),(0,p.jsx)(`div`,{className:`table-responsive-wrapper`,children:(0,p.jsxs)(`table`,{className:`modern-exam-table promo-table`,children:[(0,p.jsx)(`thead`,{children:(0,p.jsxs)(`tr`,{children:[(0,p.jsx)(`th`,{style:{width:`60px`},children:`মেধা স্থান`}),(0,p.jsx)(`th`,{style:{width:`60px`},children:`বর্তমান রোল`}),(0,p.jsx)(`th`,{children:`শিক্ষার্থী আইডি`}),(0,p.jsx)(`th`,{children:`শিক্ষার্থীর নাম`}),(0,p.jsx)(`th`,{children:`বিভাগ`}),(0,p.jsx)(`th`,{style:{width:`70px`},children:`মোট নম্বর`}),(0,p.jsx)(`th`,{style:{width:`80px`},children:`GPA / গ্রেড`}),(0,p.jsx)(`th`,{children:`পরীক্ষার ফলাফল`}),(0,p.jsx)(`th`,{style:{width:`150px`},children:`প্রমোশন অবস্থা`}),(0,p.jsx)(`th`,{style:{width:`180px`},children:`প্রধান শিক্ষকের অনুমোদন`}),_===`8`&&(0,p.jsx)(`th`,{style:{width:`130px`},children:`৯ম শ্রেণির বিভাগ`}),(0,p.jsx)(`th`,{style:{width:`90px`},children:`পরবর্তী শ্রেণির নতুন রোল`})]})}),(0,p.jsx)(`tbody`,{children:Ee.length===0?(0,p.jsx)(`tr`,{children:(0,p.jsx)(`td`,{colSpan:_===`8`?12:11,className:`text-center py-4`,children:A?`⏳ তথ্য লোড হচ্ছে...`:`কোনো শিক্ষার্থী পাওয়া যায়নি।`})}):Ee.map(e=>{let t=e.promotion_action===`promote`,n=e.promotion_method===`special_approval`;return(0,p.jsxs)(`tr`,{className:`promo-row ${n?`row-special`:t?`row-promoted`:`row-repeat`}`,children:[(0,p.jsx)(`td`,{className:`text-center`,children:(0,p.jsx)(`span`,{className:`rank-badge ${e.merit_position<=3?`top-three`:``}`,children:i(e.merit_position)})}),(0,p.jsx)(`td`,{className:`text-center`,children:(0,p.jsx)(`b`,{children:i(e.current_roll)})}),(0,p.jsx)(`td`,{children:(0,p.jsx)(`span`,{className:`code-pill`,children:e.student_id})}),(0,p.jsx)(`td`,{children:(0,p.jsx)(`b`,{children:e.name_bn})}),(0,p.jsx)(`td`,{children:(0,p.jsx)(`span`,{className:`sub-tag-compulsory`,children:e.department})}),(0,p.jsx)(`td`,{className:`text-center`,children:(0,p.jsx)(`b`,{children:i(e.total_marks)})}),(0,p.jsxs)(`td`,{className:`text-center`,children:[(0,p.jsx)(`b`,{className:e.final_grade===`F`?`text-danger`:`text-success`,children:i(e.gpa)}),(0,p.jsx)(`span`,{className:`grade-badge ml-1`,children:e.final_grade})]}),(0,p.jsx)(`td`,{children:e.is_pass?(0,p.jsx)(`span`,{className:`status-badge-pass`,children:`✓ উত্তীর্ণ`}):e.is_all_absent?(0,p.jsx)(`span`,{className:`status-badge-fail`,style:{background:`#e2e8f0`,color:`#334155`,borderColor:`#cbd5e1`},children:`🚫 সকল বিষয়ে অনুপস্থিত`}):(0,p.jsxs)(`span`,{className:`status-badge-fail`,children:[`⚠ `,i(e.failed_count),` বিষয়ে অকৃতকার্য`,n&&e.tier_serial?(0,p.jsxs)(`small`,{style:{display:`inline-block`,marginLeft:`5px`,background:`#fef3c7`,color:`#92400e`,padding:`1px 5px`,borderRadius:`4px`,fontWeight:800},children:[`সিরিয়াল #`,i(e.tier_serial)]}):null,(0,p.jsx)(`small`,{className:`d-block text-muted`,children:e.failed_subjects.slice(0,2).join(`, `)})]})}),(0,p.jsx)(`td`,{children:(0,p.jsxs)(`select`,{className:`promo-select ${n?`select-amber`:t?`select-green`:`select-red`}`,value:e.promotion_action,onChange:t=>ye(e.id,t.target.value),children:[(0,p.jsx)(`option`,{value:`promote`,children:e.is_pass?`🟢 উত্তীর্ণ (প্রমোশন)`:`🟡 বিশেষ বিবেচনা (প্রমোশন)`}),(0,p.jsx)(`option`,{value:`repeat`,children:`🔴 একই ক্লাসে (Repeat)`})]})}),(0,p.jsx)(`td`,{children:(0,p.jsxs)(`div`,{className:`approval-control-group`,children:[(0,p.jsxs)(`label`,{className:`checkbox-label`,children:[(0,p.jsx)(`input`,{type:`checkbox`,checked:e.head_teacher_approved,onChange:t=>L(e.id,t.target.checked)}),(0,p.jsx)(`span`,{children:e.head_teacher_approved?`অনুমোদিত`:`অনুমোদনহীন`})]}),(0,p.jsx)(`input`,{type:`text`,className:`input-approval-note`,placeholder:`অনুমোদনের নোট...`,value:e.approval_note,onChange:t=>R(e.id,t.target.value)})]})}),_===`8`&&(0,p.jsx)(`td`,{children:(0,p.jsxs)(`select`,{className:`dept-select`,value:e.target_department,onChange:t=>be(e.id,t.target.value),children:[(0,p.jsx)(`option`,{value:`বিজ্ঞান`,children:`বিজ্ঞান`}),(0,p.jsx)(`option`,{value:`মানবিক`,children:`মানবিক`}),(0,p.jsx)(`option`,{value:`ব্যবসায় শিক্ষা`,children:`ব্যবসায় শিক্ষা`})]})}),(0,p.jsx)(`td`,{className:`text-center`,children:(0,p.jsx)(`input`,{type:`number`,className:`input-new-roll ${t?`roll-active`:`roll-disabled`}`,value:e.new_roll,onChange:t=>z(e.id,t.target.value),disabled:!t,title:`পরবর্তী ক্লাসের নতুন রোল`})})]},e.id)})})]})}),(0,p.jsx)(`div`,{className:`print-official-footer print-only`,children:(0,p.jsxs)(`div`,{className:`sig-row`,children:[(0,p.jsxs)(`div`,{className:`sig-block`,children:[(0,p.jsx)(`div`,{className:`sig-line`}),(0,p.jsx)(`span`,{children:`শ্রেণি শিক্ষকের স্বাক্ষর`})]}),(0,p.jsxs)(`div`,{className:`sig-block`,children:[(0,p.jsx)(`div`,{className:`sig-line`}),(0,p.jsx)(`span`,{children:`পরীক্ষা কমিটির আহ্বায়ক`})]}),(0,p.jsxs)(`div`,{className:`sig-block`,children:[(0,p.jsx)(`div`,{className:`sig-line`}),(0,p.jsx)(`span`,{children:`প্রধান শিক্ষকের স্বাক্ষর ও সিল`}),(0,p.jsx)(`b`,{children:d.headTeacher})]})]})})]})]}),s===`history`&&(0,p.jsx)(`div`,{className:`promo-content-wrapper`,children:(0,p.jsxs)(`div`,{className:`promo-table-card`,children:[(0,p.jsxs)(`div`,{className:`table-header-flex no-print`,children:[(0,p.jsxs)(`h3`,{children:[`📜 বিগত প্রমোশন হিস্ট্রি ও অডিট ট্রেইল (`,i(E.length),` রেকর্ড)`]}),(0,p.jsx)(`button`,{type:`button`,className:`btn-promo-action secondary`,onClick:I,children:`🔄 রিফ্রেশ`})]}),(0,p.jsx)(`div`,{className:`table-responsive-wrapper`,children:(0,p.jsxs)(`table`,{className:`modern-exam-table`,children:[(0,p.jsx)(`thead`,{children:(0,p.jsxs)(`tr`,{children:[(0,p.jsx)(`th`,{children:`তারিখ`}),(0,p.jsx)(`th`,{children:`শিক্ষার্থী আইডি`}),(0,p.jsx)(`th`,{children:`শিক্ষার্থীর নাম`}),(0,p.jsx)(`th`,{children:`সেশন পরিবর্তন`}),(0,p.jsx)(`th`,{children:`শ্রেণি পরিবর্তন`}),(0,p.jsx)(`th`,{children:`রোল পরিবর্তন`}),(0,p.jsx)(`th`,{children:`প্রমোশন পদ্ধতি`}),(0,p.jsx)(`th`,{children:`অনুমোদনের নোট`})]})}),(0,p.jsx)(`tbody`,{children:E.length===0?(0,p.jsx)(`tr`,{children:(0,p.jsx)(`td`,{colSpan:8,className:`text-center py-4`,children:`এখনও কোনো প্রমোশন হিস্ট্রি রেকর্ড নেই।`})}):E.map((e,t)=>(0,p.jsxs)(`tr`,{children:[(0,p.jsx)(`td`,{children:e.date||`—`}),(0,p.jsx)(`td`,{children:(0,p.jsx)(`span`,{className:`code-pill`,children:e.student_id})}),(0,p.jsx)(`td`,{children:(0,p.jsx)(`b`,{children:e.name_bn})}),(0,p.jsxs)(`td`,{children:[i(e.from_year),` ➔ `,i(e.to_year)]}),(0,p.jsxs)(`td`,{children:[(0,p.jsxs)(`b`,{children:[`শ্রেণি `,i(e.from_class)]}),` ➔ `,(0,p.jsxs)(`b`,{children:[`শ্রেণি `,i(e.to_class)]})]}),(0,p.jsxs)(`td`,{children:[`রোল `,i(e.from_roll),` ➔ `,(0,p.jsxs)(`b`,{children:[`রোল `,i(e.to_roll)]})]}),(0,p.jsx)(`td`,{children:(0,p.jsx)(`span`,{className:e.method===`merit`?`status-badge-pass`:`status-badge-special`,children:e.method===`merit`?`মেধাক্রম`:e.method===`special_approval`?`প্রধান শিক্ষকের বিশেষ বিবেচনা`:`পুনরাবৃত্তি`})}),(0,p.jsx)(`td`,{children:e.approval_note||`—`})]},t))})]})})]})}),ue&&(0,p.jsx)(`div`,{className:`promo-modal-backdrop`,children:(0,p.jsxs)(`div`,{className:`promo-modal-content`,children:[(0,p.jsxs)(`div`,{className:`promo-modal-header`,children:[(0,p.jsx)(`h3`,{children:`⚠️ প্রমোশন চূড়ান্ত অনুমোদনের নিশ্চিতকরণ`}),(0,p.jsx)(`button`,{type:`button`,className:`close-btn`,onClick:()=>N(!1),children:`✕`})]}),(0,p.jsxs)(`div`,{className:`promo-modal-body`,children:[(0,p.jsxs)(`p`,{className:`lead-text`,children:[`আপনি কি নিশ্চিত যে `,(0,p.jsxs)(`b`,{children:[`শ্রেণি `,i(_)]}),` এর শিক্ষার্থীদের ফলাফল অনুযায়ী `,(0,p.jsxs)(`b`,{children:[`শ্রেণি `,i(ge)]}),` (`,i(v),` শিক্ষাবর্ষ) এ প্রমোশন কার্যকর করতে চান?`]}),(0,p.jsxs)(`div`,{className:`promo-summary-breakdown`,children:[(0,p.jsxs)(`div`,{className:`breakdown-item text-success`,children:[(0,p.jsx)(`span`,{children:`🏆 মেধানুযায়ী প্রমোশন:`}),(0,p.jsxs)(`b`,{children:[i(U.meritPromoted),` জন`]})]}),(0,p.jsxs)(`div`,{className:`breakdown-item text-amber`,children:[(0,p.jsx)(`span`,{children:`⚖️ প্রধান শিক্ষকের বিশেষ বিবেচনায় প্রমোশন:`}),(0,p.jsxs)(`b`,{children:[i(U.specialPromoted),` জন`]})]}),(0,p.jsxs)(`div`,{className:`breakdown-item text-danger`,children:[(0,p.jsx)(`span`,{children:`🔴 একই শ্রেণিতে অবস্থান (Repeat):`}),(0,p.jsxs)(`b`,{children:[i(U.repeat),` জন`]})]}),(0,p.jsxs)(`div`,{className:`breakdown-total`,children:[(0,p.jsx)(`span`,{children:`🎓 পরবর্তী শ্রেণিতে সর্বমোট নতুন শিক্ষার্থী:`}),(0,p.jsxs)(`b`,{children:[i(U.targetTotal),` জন`]})]})]}),(0,p.jsxs)(`div`,{className:`safety-note`,children:[`ℹ️ `,(0,p.jsx)(`b`,{children:`নিরাপত্তা নোট:`}),` এই শিক্ষার্থীদের বর্তমান শ্রেণি ও রোল নম্বর আপডেট হবে এবং পূর্বের তথ্য শিক্ষার্থীর প্রোফাইলের `,(0,p.jsx)(`code`,{children:`promotion_history`}),`-তে স্থায়ীভাবে সংরক্ষিত থাকবে।`]})]}),(0,p.jsxs)(`div`,{className:`promo-modal-footer`,children:[(0,p.jsx)(`button`,{type:`button`,className:`btn-cancel`,onClick:()=>N(!1),children:`বাতিল করুন`}),(0,p.jsx)(`button`,{type:`button`,className:`btn-confirm-execute`,onClick:we,disabled:le,children:le?`⏳ প্রমোশন কার্যকর হচ্ছে...`:`✓ হ্যাঁ, প্রমোশন কার্যকর করুন`})]})]})})]})}var h=c;function g(e,t){if(!e)return!1;if(!t||t===`all`||t===`সকল বিভাগ`)return!0;let n=String(t).toLowerCase().trim(),r=n.includes(`বিজ্ঞান`)||n.includes(`science`)||n.includes(`sci`),i=n.includes(`মানবিক`)||n.includes(`humanities`)||n.includes(`hum`)||n.includes(`arts`),a=n.includes(`ব্যবসা`)||n.includes(`ব্যবসায়`)||n.includes(`ব্যবসায়`)||n.includes(`বাণিজ্য`)||n.includes(`business`)||n.includes(`commerce`)||n.includes(`bs`),s=e.student||e,c=String(s.department||s.group_name||s.group||s.section||s.student_code||s.student_id||s.id||``).toLowerCase(),l=c.includes(`বিজ্ঞান`)||c.includes(`science`)||c.includes(`sci`)||s.student_id&&String(s.student_id).toLowerCase().includes(`sci`)||s.student_code&&String(s.student_code).toLowerCase().includes(`sci`),u=c.includes(`মানবিক`)||c.includes(`humanities`)||c.includes(`hum`)||c.includes(`arts`)||s.student_id&&String(s.student_id).toLowerCase().includes(`hum`)||s.student_code&&String(s.student_code).toLowerCase().includes(`hum`),d=c.includes(`ব্যবসা`)||c.includes(`ব্যবসায়`)||c.includes(`ব্যবসায়`)||c.includes(`বাণিজ্য`)||c.includes(`business`)||c.includes(`commerce`)||c.includes(`bs`)||s.student_id&&String(s.student_id).toLowerCase().includes(`bs`)||s.student_code&&String(s.student_code).toLowerCase().includes(`bs`);if(r)return!(!l||u||d);if(i)return!(!u||l||d);if(a)return!(!d||l||u);let f=o(s);return r?f===1:i?f===2:a?f===3:f===4}function _(e,t){if(!e||!t)return!1;let n=String(t.class_name||``),r=[`9`,`10`,`৯`,`১০`].includes(n),i=String(e.code||``),a=String(e.name_bn||``);if([`111`,`112`,`113`,`114`].includes(i)||a.includes(`ধর্ম`)){let e=(t.religion||`ইসলাম`).trim();return e.includes(`হিন্দু`)||e.toLowerCase().includes(`hindu`)?i===`112`||a.includes(`হিন্দু`):e.includes(`বৌদ্ধ`)||e.toLowerCase().includes(`buddhist`)?i===`113`||a.includes(`বৌদ্ধ`):e.includes(`খ্রিষ্টান`)||e.toLowerCase().includes(`christian`)?i===`114`||a.includes(`খ্রিষ্টান`):i===`111`||a.includes(`ইসলাম`)}if(!r)return!0;let o=(t.department||t.group_name||t.group||`বিজ্ঞান`).trim().replace(/\u09AF\u09BC/g,`য়`),s=o.toLowerCase(),c=String(t.id||t.student_id||``).toLowerCase(),l=o.includes(`মানবিক`)||s.includes(`humanities`)||o.includes(`আর্টস`)||s.includes(`arts`)||c.includes(`-hum-`),u=o.includes(`ব্যবসায়`)||o.includes(`ব্যবসা`)||s.includes(`commerce`)||s.includes(`business`)||o.includes(`বাণিজ্য`)||/(^|[^a-z])(bs|bstu)([^a-z]|$)/.test(s)||c.includes(`-bs-`)||c.includes(`-bstu-`);if(!l&&!u&&(i===`126`||i===`134`)){let e=(t.fourth_subject||t.fourth_subject_code||t.optional_subject||t.optional_subject_name||t.elective_subject||``).toString().toLowerCase();if(e){if(e.includes(`134`)||e.includes(`কৃষি`)||e.includes(`agri`))return i===`134`;if(e.includes(`126`)||e.includes(`উচ্চতর`)||e.includes(`গণিত`)||e.includes(`higher`)||e.includes(`math`))return i===`126`}}let d=(e.department||`আবশ্যিক`).trim();return d===`আবশ্যিক`||d===`সাধারণ`||d===`all`||!d||g(t,d)}var ee=[`6`,`7`,`8`,`9`,`10`],v=[{name_bn:`১ম সাময়িক পরীক্ষা`,name_en:`1st Terminal Examination`,exam_type:`সাময়িক পরীক্ষা`},{name_bn:`অর্ধ-বার্ষিক পরীক্ষা`,name_en:`Half Yearly Examination`,exam_type:`অর্ধবার্ষিক পরীক্ষা`},{name_bn:`২য় সাময়িক পরীক্ষা`,name_en:`2nd Terminal Examination`,exam_type:`সাময়িক পরীক্ষা`},{name_bn:`প্রাক-নির্বাচনী পরীক্ষা`,name_en:`Pre-Test Examination`,exam_type:`প্রাক-নির্বাচনী পরীক্ষা`},{name_bn:`নির্বাচনী পরীক্ষা`,name_en:`Test Examination`,exam_type:`নির্বাচনী পরীক্ষা`},{name_bn:`বার্ষিক পরীক্ষা`,name_en:`Annual Examination`,exam_type:`বার্ষিক পরীক্ষা`},{name_bn:`মডেল টেস্ট / ক্লাস টেস্ট`,name_en:`Model Test / Class Assessment`,exam_type:`মডেল টেস্ট / ক্লাস টেস্ট`}],y=[{year:`2026`,title_bn:`২০২৬ শিক্ষাবর্ষ`,is_current:!0,status:`active`,remarks:`চলমান প্রধান শিক্ষাবর্ষ`},{year:`2027`,title_bn:`২০২৭ শিক্ষাবর্ষ`,is_current:!1,status:`upcoming`,remarks:`আসন্ন শিক্ষাবর্ষ`},{year:`2025`,title_bn:`২০২৫ শিক্ষাবর্ষ`,is_current:!1,status:`completed`,remarks:`বিগত শিক্ষাবর্ষ`},{year:`2024`,title_bn:`২০২৪ শিক্ষাবর্ষ`,is_current:!1,status:`completed`,remarks:`আর্কাইভ শিক্ষাবর্ষ`}];function te({sub:e,userRole:n}){let r=(0,f.useMemo)(()=>{try{return JSON.parse(localStorage.getItem(`magra_user`)||`{}`)}catch{return{}}},[]),c=n||r?.role_name||r?.role||`super_admin`,d=c===`teacher`||c===`librarian`,te=e=>d?`marks`:!e||e===`academic_year`||e===`academic_years`?`academic_year`:e===`exam_names`||e===`exam_setup`||e===`setup`?`exam_names`:e===`subjects`?`subjects`:e===`marks`?`marks`:e===`grading`?`grading`:e===`processing`?`processing`:e===`merit`?`merit`:e===`failed_list`||e===`failed`?`failed_list`:e===`tabulation`?`tabulation`:e===`marksheet`||e===`progress`?`marksheet`:e===`analysis`?`analysis`:e===`promotion`||e===`promotions`||e===`ssc_form_fillup`?`promotion`:`academic_year`,[b,x]=(0,f.useState)(te(e));(0,f.useEffect)(()=>{e&&x(te(e))},[e]);let[S,C]=(0,f.useState)([]),[w,ne]=(0,f.useState)([]),[re,ie]=(0,f.useState)([]),[ae,T]=(0,f.useState)([]),[oe,se]=(0,f.useState)(``),[ce,E]=(0,f.useState)(`info`),[D,O]=(0,f.useState)(`2026`),[k,A]=(0,f.useState)(()=>{try{return localStorage.getItem(`magra_selected_exam_id`)||``}catch{return``}}),j=(0,f.useRef)(k);j.current=k;let le=(0,f.useRef)(!1),[M,ue]=(0,f.useState)(`6`),[N,de]=(0,f.useState)(`all`);(0,f.useEffect)(()=>{![`9`,`10`,`৯`,`১০`].includes(String(M))&&N!==`all`&&de(`all`)},[M]);let[fe,pe]=(0,f.useState)(``),[me,he]=(0,f.useState)([]),[P,ge]=(0,f.useState)([]),[F,_e]=(0,f.useState)([]),[I,ve]=(0,f.useState)(0),[L,ye]=(0,f.useState)(0),[R,z]=(0,f.useState)(null),[be,xe]=(0,f.useState)(!1),[B,Se]=(0,f.useState)(`all`),[Ce,we]=(0,f.useState)(``),[Te,V]=(0,f.useState)(``),[H,Ee]=(0,f.useState)(`all`),[U,De]=(0,f.useState)(`auto`),[Oe,ke]=(0,f.useState)(null),[Ae,je]=(0,f.useState)({year:`2026`,title_bn:`২০২৬ শিক্ষাবর্ষ`,is_current:!0,status:`active`,remarks:`চলমান শিক্ষাবর্ষ`}),[Me,Ne]=(0,f.useState)(null),[Pe,Fe]=(0,f.useState)(`all`),[Ie,Le]=(0,f.useState)({academic_year:`2026`,name_bn:``,name_en:``,exam_type:`সাময়িক পরীক্ষা`,status:`active`,remarks:``}),[Re,ze]=(0,f.useState)(null),[Be,Ve]=(0,f.useState)({code:``,name_bn:``,name_en:``,class_name:`6`,department:`সাধারণ`,full_marks:100,written_max:70,written_pass:23,mcq_max:30,mcq_pass:10,practical_max:0,practical_pass:0,pass_marks:33,is_optional:!1}),W=(e,t=`success`)=>{se(e),E(t),setTimeout(()=>se(``),4500)},He=async()=>{try{let e=await h(`/academic-years`);if(Array.isArray(e)&&e.length){C(e);let t=e.find(e=>e.is_current)||e[0];t&&(O(String(t.year)),Le(e=>({...e,academic_year:String(t.year)})))}let t=await h(`/exams`);if(Array.isArray(t)){let e=t.filter(Boolean);ne(e);let n=null;try{let t=localStorage.getItem(`magra_selected_exam_type`);t===`half_yearly`?n=e.find(e=>e.name_bn&&e.name_bn.includes(`অর্ধ`)||e.exam_type&&e.exam_type.includes(`অর্ধ`)):t===`annual`?n=e.find(e=>e.name_bn&&e.name_bn.includes(`বার্ষিক`)&&!e.name_bn.includes(`অর্ধ`)||e.exam_type&&e.exam_type.includes(`বার্ষিক`)&&!e.exam_type.includes(`অর্ধ`)):t===`pre_test`?n=e.find(e=>e.name_bn&&e.name_bn.includes(`প্রাক`)||e.exam_type&&e.exam_type.includes(`প্রাক`)):t===`test`&&(n=e.find(e=>e.name_bn&&!e.name_bn.includes(`প্রাক`)&&e.name_bn.includes(`নির্বাচন`)||e.name_en&&e.name_en.toLowerCase().includes(`test`))),n&&localStorage.removeItem(`magra_selected_exam_type`)}catch{}let r=j.current||localStorage.getItem(`magra_selected_exam_id`);if(n){A(n.id),j.current=n.id;try{localStorage.setItem(`magra_selected_exam_id`,n.id)}catch{}}else if(r&&e.some(e=>String(e.id)===String(r)))A(r),j.current=r;else if(e.length&&!r){A(e[0].id),j.current=e[0].id;try{localStorage.setItem(`magra_selected_exam_id`,e[0].id)}catch{}}else e.length||(A(``),j.current=``)}let n=await h(`/subjects`);Array.isArray(n)&&ie(n)}catch(e){console.warn(`Load master data warning:`,e)}};(0,f.useEffect)(()=>{He();let e=e=>{(!e.detail||e.detail.key===`magra_db_exams`||e.detail.key===`magra_db_marks`)&&He(),e.detail&&e.detail.key===`magra_db_marks`&&ve(e=>e+1)},t=()=>ve(e=>e+1);return window.addEventListener(`magra_data_sync`,e),window.addEventListener(`magra_exams_updated`,He),window.addEventListener(`magra_marks_updated`,t),()=>{window.removeEventListener(`magra_data_sync`,e),window.removeEventListener(`magra_exams_updated`,He),window.removeEventListener(`magra_marks_updated`,t)}},[]);let G=[`9`,`10`,`৯`,`১০`].includes(String(M)),Ue=(0,f.useMemo)(()=>S.find(e=>e.is_current)||S[0]||null,[S]),We=(0,f.useMemo)(()=>{let e=w.filter(Boolean);return Pe===`all`?e:e.filter(e=>String(e.academic_year)===String(Pe))},[w,Pe]),Ge=(0,f.useMemo)(()=>{let e=w.filter(Boolean);return!D||D===`all`?e:e.filter(e=>String(e.academic_year)===String(D))},[w,D]);(0,f.useEffect)(()=>{if(Ge.length>0){let e=j.current||localStorage.getItem(`magra_selected_exam_id`)||k,t=Ge.find(t=>String(t.id)===String(e));if(t)k!==t.id&&A(t.id),j.current=t.id;else{A(Ge[0].id),j.current=Ge[0].id;try{localStorage.setItem(`magra_selected_exam_id`,Ge[0].id)}catch{}}}else A(``),j.current=``},[D,Ge]),(0,f.useEffect)(()=>{if(k){let e=w.find(e=>String(e.id)===String(k)),t=(e?.name_bn||``).toLowerCase(),n=(e?.remarks||``).toLowerCase(),r=String(k).toLowerCase();(r.includes(`test`)||r.includes(`pre-test`)||t.includes(`নির্বাচন`)||n.includes(`১০ম`)||n.includes(`ssc`))&&M!==`10`&&ue(`10`)}},[k]);let K=(0,f.useMemo)(()=>w.find(e=>String(e.id)===String(k)),[w,k]),Ke=(0,f.useMemo)(()=>{let e=(K?.name_bn||``).trim(),t=(K?.exam_type||``).trim().toLowerCase();return e.includes(`অর্ধ`)||e.includes(`প্রাক`)||e.includes(`সাময়িক`)||e.includes(`সাময়িক`)||e.includes(`টিউটোরিয়াল`)||e.includes(`টিউটোরিয়াল`)||e.includes(`মাসিক`)||t.includes(`half`)||t.includes(`mid`)||t.includes(`pre`)},[K]),q=(0,f.useMemo)(()=>{if(Ke)return!1;let e=(K?.name_bn||``).trim(),t=(K?.exam_type||``).trim().toLowerCase();return e.includes(`বার্ষিক`)||e.includes(`নির্বাচন`)||e.includes(`টেস্ট`)||e.includes(`test`)||e.includes(`মডেল`)||e.includes(`সমাপনী`)||t.includes(`annual`)||t.includes(`final`)||!0},[Ke,K]),qe=(0,f.useMemo)(()=>U===`both`?!0:U===`preparer`||U===`guardian`?!1:Ke,[U,Ke]),Je=(0,f.useMemo)(()=>!qe&&U===`guardian`?`শ্রেণি শিক্ষকের স্বাক্ষর`:`প্রস্তুতকারীর স্বাক্ষর`,[qe,U]),Ye=(0,f.useMemo)(()=>U===`guardian`?`অভিভাবকের স্বাক্ষর`:`শ্রেণি শিক্ষকের স্বাক্ষর`,[U]),Xe=(0,f.useMemo)(()=>qe?`..............................`:`...........................................`,[qe]),Ze=(0,f.useMemo)(()=>{let e=K?K.name_bn:q?`নির্বাচনী পরীক্ষা`:`অর্ধ-বার্ষিক পরীক্ষা`;return q?`একাডেমিক ট্রান্সক্রিপ্ট / মার্কশিট (ACADEMIC TRANSCRIPT) — ${e} ${i(D)}`:`শিক্ষার্থীর প্রোগ্রেস রিপোর্ট (STUDENT PROGRESS REPORT) — ${e} ${i(D)}`},[K,q,D]),Qe=(0,f.useMemo)(()=>q?`একাডেমিক ট্রান্সক্রিপ্ট`:`প্রোগ্রেস রিপোর্ট`,[q]),J=(0,f.useMemo)(()=>re.filter(e=>e.class_name&&String(e.class_name)!==String(M)?!1:G?String(e.code)===`151`||N&&(N.includes(`মানবিক`)||N.includes(`humanities`))&&String(e.code)===`140`?!1:N===`all`||N===`সকল বিভাগ`||e.department===`আবশ্যিক`||g({department:e.department},N):!0),[re,M,N,G]),$e=(0,f.useMemo)(()=>{let e=[],t=new Set,n=J.some(e=>String(e.code)===`111`),r=J.some(e=>String(e.code)===`112`),i=n||r,a=J.some(e=>String(e.code)===`126`),o=J.some(e=>String(e.code)===`134`),s=a&&o;return J.forEach(n=>{let r=String(n.code);if(!t.has(r)){if([`111`,`112`,`113`,`114`].includes(r)&&i){t.has(`rel_merged`)||(t.add(`rel_merged`),t.add(`111`),t.add(`112`),t.add(`113`),t.add(`114`),e.push({isMerged:!0,type:`religion`,code:`111/112`,codes:[`111`,`112`,`113`,`114`],name_bn:`ইসলাম ধর্ম / হিন্দু ধর্ম`,headerTitle:`[111/112] ইসলাম ধর্ম / হিন্দু ধর্ম`,written_max:n.written_max||70,mcq_max:n.mcq_max||30,practical_max:n.practical_max||0,full_marks:100}));return}if((r===`126`||r===`134`)&&s||(r===`134`||r===`151`)&&!s&&o&&J.some(e=>String(e.code)===`151`)){t.has(`fourth_merged`)||(t.add(`fourth_merged`),s?(t.add(`126`),t.add(`134`),e.push({isMerged:!0,type:`fourth_subject`,code:`126/134`,codes:[`126`,`134`],name_bn:`উচ্চতর গণিত / কৃষি শিক্ষা`,headerTitle:`[126/134] উচ্চতর গণিত / কৃষি শিক্ষা`,written_max:50,mcq_max:25,practical_max:25,full_marks:100})):(t.add(`134`),t.add(`151`),e.push({isMerged:!0,type:`fourth_subject`,code:`134/151`,codes:[`134`,`151`],name_bn:`কৃষি শিক্ষা / গার্হস্থ্য বিজ্ঞান`,headerTitle:`[134/151] কৃষি শিক্ষা / গার্হস্থ্য বিজ্ঞান`,written_max:30,mcq_max:20,practical_max:0,full_marks:50})));return}t.add(r),e.push({isMerged:!1,id:n.id,code:n.code,codes:[r],name_bn:n.name_bn,headerTitle:`[${n.code}] ${n.name_bn}`,written_max:n.written_max,mcq_max:n.mcq_max,practical_max:n.practical_max,full_marks:n.full_marks})}}),e},[J]),et=(e,t)=>{if(!e||!e.subjects||!e.subjects.length)return null;if(t.isMerged){for(let n of t.codes){let t=e.subjects.find(e=>String(e.code)===String(n));if(t)return t}if(t.type===`religion`){let t=e.subjects.find(e=>[`111`,`112`,`113`,`114`].includes(String(e.code))||String(e.name_bn||``).includes(`ধর্ম`)||String(e.name_bn||``).includes(`ইসলাম`)||String(e.name_bn||``).includes(`হিন্দু`));if(t)return t}if(t.type===`fourth_subject`){let t=e.subjects.find(e=>[`126`,`134`,`151`].includes(String(e.code))||String(e.name_bn||``).includes(`উচ্চতর`)||String(e.name_bn||``).includes(`কৃষি`)||String(e.name_bn||``).includes(`গার্হস্থ্য`));if(t)return t}return null}return e.subjects.find(e=>String(e.code)===String(t.code)||t.id&&String(e.subject_id)===String(t.id))||null};(0,f.useEffect)(()=>{if(J.length>0){if(!J.find(e=>String(e.id)===String(fe))){let e=String(r?.subject||``).trim().toLowerCase(),t=null;if(e&&d){let n=e=>String(e||``).toLowerCase().replace(/ী/g,`ি`).replace(/ূ/g,`ু`).replace(/ণ/g,`ন`).trim(),r=n(e);t=J.find(e=>{let t=String(e.name_bn||``).toLowerCase(),i=n(t),a=String(e.name_en||``).toLowerCase();return!!(i.includes(r)||r.includes(i)||a&&r.includes(a)||(r.includes(`ইংরে`)||r.includes(`english`))&&(i.includes(`ইংরে`)||a.includes(`english`))||(r.includes(`ভৌত`)||r.includes(`বিজ্ঞান`)||r.includes(`পদার্থ`)||r.includes(`রসায়ন`))&&(i.includes(`বিজ্ঞান`)||i.includes(`পদার্থ`)||i.includes(`রসায়ন`))||(r.includes(`ব্যবসায়`)||r.includes(`হিসাব`))&&(i.includes(`ব্যবসায়`)||i.includes(`হিসাব`)||i.includes(`উদ্যোগ`)))})}pe(t?t.id:J[0].id)}}else pe(``)},[J,r,d]);let Y=(0,f.useMemo)(()=>re.find(e=>String(e.id)===String(fe))||J[0]||null,[re,fe,J]),tt=async()=>{if(!k){W(`অনুগ্রহ করে আগে পরীক্ষা নির্বাচন করুন`,`error`);return}if(!Y){W(`অনুগ্রহ করে বিষয় নির্বাচন করুন`,`error`);return}try{let e=`/students?class_name=`+M+(D?`&academic_year=`+encodeURIComponent(D):``);G&&N&&N!==`all`&&N!==`সকল বিভাগ`&&(e+=`&department=`+encodeURIComponent(N));let t=await h(e),n=(Array.isArray(t)?t:[]).filter(e=>!(!_(Y,e)||G&&N&&N!==`all`&&N!==`সকল বিভাগ`&&!g(e,N))),r=u(n);he(r);let a=await h(`/marks?exam_id=`+k+`&class_name=`+M),o=new Map;(Array.isArray(a)?a:[]).forEach(e=>{o.set(`${e.student_id}_${e.subject_id}`,e),o.set(`${e.student_id}_${e.subject_code}`,e),e.student_code&&(o.set(`${e.student_code}_${e.subject_id}`,e),o.set(`${e.student_code}_${e.subject_code}`,e))});let s=r.map(e=>{let t=`${e.id}_${Y.id}`,n=`${e.student_id}_${Y.id}`,r=`${e.id}_${Y.code}`,i=`${e.student_id}_${Y.code}`,a=o.get(t)||o.get(n)||o.get(r)||o.get(i)||{};return{student_id:e.id,student_code:e.student_id||e.id||`STU-`+e.roll_no,roll_no:e.roll_no!==void 0&&e.roll_no!==null?e.roll_no:``,name_bn:e.name_bn||e.name_en||``,department:e.department||e.group_name||e.group||`সাধারণ`,subject_id:Y.id,subject_code:Y.code,written:a.written!==null&&a.written!==void 0?a.written:``,mcq:a.mcq!==null&&a.mcq!==void 0?a.mcq:``,practical:a.practical!==null&&a.practical!==void 0?a.practical:``,absent:!!a.absent,remarks:a.remarks||``}});ge(s);let c=G&&N&&N!==`all`&&N!==`সকল বিভাগ`?` (${N} বিভাগ)`:``;W(`শ্রেণি ${i(M)}${c} এর ${i(s.length)} জন শিক্ষার্থীর নম্বর এন্ট্রি ঘর প্রস্তুত হয়েছে।`,`success`)}catch(e){W(`শিক্ষার্থী তালিকা লোড ব্যর্থ: `+e.message,`error`)}};(0,f.useEffect)(()=>{if(le.current){le.current=!1;return}b===`marks`&&k&&Y&&tt()},[b,k,M,fe,N]);let nt=(0,f.useMemo)(()=>!G||!N||N===`all`||N===`সকল বিভাগ`?P:P.filter(e=>g(e,N)),[P,G,N]),rt=e=>{if(e==null)return``;let t=String(e);t=t.replace(/[০-৯]/g,e=>`০১২৩৪৫৬৭৮৯`.indexOf(e)),t=t.replace(/[^0-9.]/g,``);let n=t.split(`.`);return n.length>2&&(t=n[0]+`.`+n.slice(1).join(``)),t},it=(e,t,n,r)=>{let i=n;if([`written`,`mcq`,`practical`].includes(t)&&(i=rt(n),i!==``&&r!=null&&r>0)){let e=parseFloat(i);!isNaN(e)&&e>r&&(i=String(r))}ge(n=>n.map((n,r)=>typeof e==`number`&&r===e||e&&(n.student_id===e||n.student_code===e)?{...n,[t]:i}:n))},at=(e,t,n)=>{if(e.key===`Enter`||e.key===`ArrowDown`){e.preventDefault();let r=document.getElementById(`roster-mark-${n}-${t+1}`);r&&(r.focus(),r.select())}else if(e.key===`ArrowUp`){e.preventDefault();let r=document.getElementById(`roster-mark-${n}-${t-1}`);r&&(r.focus(),r.select())}},ot=async()=>{if(!k){W(`পরীক্ষা নির্বাচন করুন`,`error`);return}let e=nt.length?nt:P;if(!e.length){W(`সংরক্ষণ করার মতো কোনো শিক্ষার্থীর নম্বর নেই`,`error`);return}try{let t=e.map(e=>({exam_id:k,class_name:M,student_id:e.student_id,student_code:e.student_code||e.student_id,roll_no:e.roll_no,department:e.department||N,subject_id:Y?.id||e.subject_id,subject_code:Y?.code||e.subject_code,written:e.written,mcq:e.mcq,practical:e.practical,absent:e.absent,remarks:e.remarks}));await h(`/marks/bulk`,{method:`POST`,body:JSON.stringify({exam_id:k,records:t})}),await h(`/results/process`,{method:`POST`,body:JSON.stringify({exam_id:k,class_name:M})}),xt(!0);let n=G&&N&&N!==`all`&&N!==`সকল বিভাগ`?` (${N} বিভাগ)`:``;W(`${Y?.name_bn||`নির্বাচিত`} বিষয়ের${n} ${i(t.length)} জন শিক্ষার্থীর নম্বর সফলভাবে সংরক্ষিত ও প্রসেস হয়েছে! ✓`,`success`)}catch(e){W(`নম্বর সংরক্ষণ ব্যর্থ: `+e.message,`error`)}},st=()=>{if(!Y)return;let e=Y.written_max||0,t=Y.mcq_max||0,n=Y.practical_max||0,r=nt.length?nt:P,i=new Set(r.map(e=>e.student_id||e.student_code));ge(r=>r.map((r,a)=>{if(i.size>0&&!i.has(r.student_id||r.student_code))return r;let o=a%7==6?.3:a%5==0?.92:a%3==0?.82:.68,s=e?Math.round(e*o):0,c=t?Math.round(t*o):0,l=n?Math.round(n*(o>.5?.95:.7)):0;return{...r,written:s,mcq:c,practical:l,absent:!1}})),W(`নমুনা নম্বর সফলভাবে পূরণ করা হয়েছে। সংরক্ষণ করতে "💾 সব নম্বর সংরক্ষণ" বাটনে চাপুন।`,`info`)},ct=e=>{let t=[],n=[],r=``,i=!1;for(let a=0;a<e.length;a++){let o=e[a],s=e[a+1];o===`"`?i&&s===`"`?(r+=`"`,a++):i=!i:o===`,`&&!i?(n.push(r),r=``):(o===`
`||o===`\r`)&&!i?(o===`\r`&&s===`
`&&a++,n.push(r),n.some(e=>e.trim()!==``)&&t.push(n),n=[],r=``):r+=o}return(r!==``||n.length)&&(n.push(r),n.some(e=>e.trim()!==``)&&t.push(n)),t},lt=()=>{if(!k){W(`অনুগ্রহ করে আগে পরীক্ষা নির্বাচন করুন`,`error`);return}if(!Y){W(`অনুগ্রহ করে বিষয় নির্বাচন করুন`,`error`);return}if(!P.length){W(`ডাউনলোড করার মতো কোনো শিক্ষার্থী পাওয়া যায়নি। তালিকা রিফ্রেশ করুন।`,`error`);return}let e=e=>{let t=e==null?``:String(e);return t.includes(`,`)||t.includes(`"`)||t.includes(`
`)||t.includes(`\r`)?`"${t.replace(/"/g,`""`)}"`:t},t=Y.written_max||0,n=Y.mcq_max||0,r=Y.practical_max||0,a=[`Roll`,`Student_ID`,`Student_Name`,`Department`,`Exam_Name`,`Subject_Code`,`Subject_Name`,`Written_CQ_max_${t}`,`MCQ_max_${n}`,`Practical_max_${r}`,`Absent`,`Remarks`],o=(nt.length?nt:P).map(t=>[e(t.roll_no!==void 0&&t.roll_no!==null?t.roll_no:``),e(t.student_code||t.student_id||``),e(t.name_bn||``),e(t.department||`সাধারণ`),e(K?K.name_bn:``),e(Y.code||``),e(Y.name_bn||``),e(t.written!==null&&t.written!==void 0?t.written:``),e(t.mcq!==null&&t.mcq!==void 0?t.mcq:``),e(t.practical!==null&&t.practical!==void 0?t.practical:``),e(t.absent?`Yes`:`No`),e(t.remarks||``)]),s=`﻿`+[a.join(`,`),...o.map(e=>e.join(`,`))].join(`\r
`),c=new Blob([s],{type:`text/csv;charset=utf-8;`}),l=URL.createObjectURL(c),u=document.createElement(`a`),d=G&&N&&N!==`all`&&N!==`সকল বিভাগ`?`_${N}`:``,f=(Y.name_bn||`Subject`).replace(/[^\w\u0980-\u09FF]/g,`_`),p=(K?.name_bn||`Exam`).replace(/[^\w\u0980-\u09FF]/g,`_`);u.href=l,u.download=`Marks_Class_${M}${d}_${f}_Code${Y.code}_${p}_${D}.csv`,document.body.appendChild(u),u.click(),document.body.removeChild(u),URL.revokeObjectURL(l),W(`শ্রেণি ${i(M)} এর "${Y.name_bn}" বিষয়ের মার্কস এন্ট্রি CSV সফলভাবে ডাউনলোড হয়েছে! ✓`,`success`)},ut=()=>{if(!k){W(`অনুগ্রহ করে আগে পরীক্ষা নির্বাচন করুন`,`error`);return}if(!$e.length){W(`কোনো বিষয় পাওয়া যায়নি।`,`error`);return}let e=e=>{let t=e==null?``:String(e);return t.includes(`,`)||t.includes(`"`)||t.includes(`
`)||t.includes(`\r`)?`"${t.replace(/"/g,`""`)}"`:t},t=[`Roll`,`Student_Name`];$e.forEach(e=>{e.written_max>0&&t.push(`${e.headerTitle} (CQ max ${e.written_max})`),e.mcq_max>0&&t.push(`${e.headerTitle} (MCQ max ${e.mcq_max})`),e.practical_max>0&&t.push(`${e.headerTitle} (Prac max ${e.practical_max})`),t.push(`${e.headerTitle} (Total)`),t.push(`${e.headerTitle} (Grade)`)}),t.push(`Total_Marks`,`GPA`,`Grade`,`Result`);let n=[...X.length?X:me].sort((e,t)=>{let n=Number(e.roll_no)||0,r=Number(t.roll_no)||0;return n===r?(e.student_id||``).localeCompare(t.student_id||``):n-r}).map(t=>{let n=[e(t.roll_no===void 0?``:t.roll_no),e(t.name_bn||t.name_en||``)];return $e.forEach(r=>{let i=et(t,r);r.written_max>0&&n.push(e(i?.written!==void 0&&i?.written!==null?i.written:``)),r.mcq_max>0&&n.push(e(i?.mcq!==void 0&&i?.mcq!==null?i.mcq:``)),r.practical_max>0&&n.push(e(i?.practical!==void 0&&i?.practical!==null?i.practical:``)),n.push(e(i?.total!==void 0&&i?.total!==null?i.total:``)),n.push(e(i?.letter_grade||``))}),n.push(e(t.total_marks===void 0?``:t.total_marks),e(t.gpa===void 0?``:t.gpa),e(t.final_grade||``),e(t.result_status||(t.is_pass?`উত্তীর্ণ`:`অনুত্তীর্ণ`))),n}),r=`﻿`+[t.join(`,`),...n.map(e=>e.join(`,`))].join(`\r
`),a=new Blob([r],{type:`text/csv;charset=utf-8;`}),o=URL.createObjectURL(a),s=document.createElement(`a`),c=(K?.name_bn||`Exam`).replace(/[^\w\u0980-\u09FF]/g,`_`);s.href=o,s.download=`Master_Tabulation_Class_${M}_${c}_${D}.csv`,document.body.appendChild(s),s.click(),document.body.removeChild(s),URL.revokeObjectURL(o),W(`শ্রেণি ${i(M)} এর মাস্টার ট্যাবুলেশন শিট CSV সফলভাবে ডাউনলোড হয়েছে! ✓`,`success`)},dt=()=>{if(!k){W(`অনুগ্রহ করে আগে পরীক্ষা নির্বাচন করুন`,`error`);return}if(!X.length){W(`ট্যাবুলেশন শিটে প্রদর্শনের মতো কোনো শিক্ষার্থীর ফলাফল নেই`,`error`);return}let e=window.open(``,`_blank`);if(!e){alert(`পপ-আপ উইন্ডো ব্লক করা হয়েছে। দয়া করে ব্রাউজারের পপ-আপ অনুমোদন করুন।`),window.print();return}let t=K?K.name_bn:`পরীক্ষা`,n=G&&N&&N!==`all`&&N!==`সকল বিভাগ`?`${N} বিভাগ`:`সকল বিভাগ/শাখা`,r=X.length,a=X.filter(e=>e.is_pass).length,o=r-a,s=X.filter(e=>Number(e.gpa)>=5&&e.is_pass).length,c=r?(a/r*100).toFixed(1):`0`,l=$e.map(e=>`
      <th colspan="4" class="sub-head-cell">
        ${e.headerTitle}
      </th>
    `).join(``),u=$e.map(()=>`
      <th class="col-sub">CQ</th>
      <th class="col-sub">MCQ</th>
      <th class="col-sub">Prac</th>
      <th class="col-sub">মোট</th>
    `).join(``),d=[...X].sort((e,t)=>{let n=Number(e.roll_no)||0,r=Number(t.roll_no)||0;return n===r?(e.student_id||``).localeCompare(t.student_id||``):n-r}).map(e=>{let t=e.is_pass,n=i(e.roll_no),r=e.name_bn||`—`,a=$e.map(t=>{let n=et(e,t);if(!n)return`
            <td class="cell-muted">—</td>
            <td class="cell-muted">—</td>
            <td class="cell-muted">—</td>
            <td class="cell-muted">—</td>
          `;let r=n.written_max>0&&n.written!==null&&n.written!==void 0?n.written:`—`,i=n.mcq_max>0&&n.mcq!==null&&n.mcq!==void 0?n.mcq:`—`,a=n.practical_max>0&&n.practical!==null&&n.practical!==void 0?n.practical:`—`,o=n.total!==null&&n.total!==void 0?n.total:`—`,s=n.letter_grade||`F`,c=n.is_pass?`cell-pass`:`cell-fail`,l=``;return t.isMerged&&(String(n.code)===`111`?l=`<br><span style="font-size:7px;color:#047857;font-weight:600;">ইসলাম</span>`:String(n.code)===`112`?l=`<br><span style="font-size:7px;color:#b45309;font-weight:600;">হিন্দু</span>`:String(n.code)===`126`?l=`<br><span style="font-size:7px;color:#1d4ed8;font-weight:600;">উ: গণিত</span>`:String(n.code)===`134`?l=`<br><span style="font-size:7px;color:#15803d;font-weight:600;">কৃষি</span>`:String(n.code)===`151`&&(l=`<br><span style="font-size:7px;color:#be185d;font-weight:600;">গার্হস্থ্য</span>`)),`
          <td>${r}</td>
          <td>${i}</td>
          <td>${a}</td>
          <td class="${c}"><b>${o}</b><br><small style="font-size:7.5px;">${s}</small>${l}</td>
        `}).join(``),o=e.total_marks===void 0?`—`:e.total_marks,s=e.gpa===void 0?`0.00`:e.gpa,c=e.final_grade||`F`;return`
        <tr>
          <td><b>${n}</b></td>
          <td style="text-align:left;white-space:nowrap;padding-left:4px;"><b>${r}</b></td>
          ${a}
          <td><b>${o}</b></td>
          <td style="font-weight:700;color:${t?`#065f46`:`#dc2626`};">${s}</td>
          <td><b>${c}</b></td>
          <td><span class="${t?`badge-pass`:`badge-fail`}">${t?`উত্তীর্ণ`:`অনুত্তীর্ণ`}</span></td>
        </tr>
      `}).join(``),f=$e.length>13,p=`<!DOCTYPE html>
<html lang="bn">
<head>
  <meta charset="utf-8">
  <title>ট্যাবুলেশন_শিট_${M}_${n}_${D}.pdf</title>
  <style>
    @page {
      size: legal landscape;
      margin: 14mm 6mm 14mm 6mm;
    }
    * {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    body {
      font-family: 'SolaimanLipi', Arial, 'Noto Sans Bengali', sans-serif;
      margin: 0;
      padding: 4px;
      color: #0f172a;
      background: #ffffff;
      font-size: ${f?`7.5px`:`8.5px`};
      line-height: 1.15;
    }
    thead { display: table-header-group; }
    tbody tr { page-break-inside: avoid; break-inside: avoid; }
    .no-print-bar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      background: #064e3b;
      color: #ffffff;
      padding: 8px 16px;
      border-radius: 6px;
      margin-bottom: 8px;
    }
    .btn-action {
      background: #ffffff;
      color: #064e3b;
      border: none;
      padding: 6px 14px;
      border-radius: 4px;
      font-weight: 700;
      cursor: pointer;
      font-size: 12px;
    }
    .btn-action:hover { background: #e2e8f0; }
    @media print {
      .no-print-bar { display: none !important; }
      body { margin: 0; padding: 0; }
    }

    /* Header */
    .sheet-header {
      text-align: center;
      border-bottom: 2px solid #064e3b;
      padding: 6px 0 8px 0;
      margin-bottom: 10px;
    }
    .school-title {
      font-size: 18px;
      font-weight: 900;
      color: #064e3b;
      margin: 0 0 4px 0;
      letter-spacing: 0.5px;
    }
    .school-address, .school-sub {
      font-size: 10px;
      color: #334155;
      margin: 0 0 6px 0;
    }
    .sheet-title-badge {
      display: inline-block;
      background: #f1f5f9;
      border: 1.5px solid #065f46;
      color: #064e3b;
      padding: 3px 16px;
      border-radius: 4px;
      font-size: 12.5px;
      font-weight: 800;
      margin-bottom: 6px;
    }
    .meta-line {
      display: flex;
      justify-content: space-between;
      font-size: 9px;
      font-weight: 700;
      color: #1e293b;
      padding: 4px 6px 2px 6px;
    }

    /* Table Matrix */
    table.tab-matrix {
      width: 100%;
      border-collapse: collapse;
      table-layout: auto;
      margin-top: 8px;
    }
    table.tab-matrix th, table.tab-matrix td {
      border: 1px solid #334155;
      padding: 2px 1px;
      text-align: center;
      font-size: 8px;
    }
    table.tab-matrix th {
      background: #e2e8f0;
      color: #0f172a;
      font-weight: 700;
    }
    .sub-head-cell {
      background: #cbd5e1 !important;
      font-size: 8.5px;
      padding: 3px 1px;
    }
    .col-sub {
      width: 20px;
      font-size: 7.5px;
    }
    .cell-pass {
      color: #065f46;
      font-weight: 700;
      background: #f0fdf4;
    }
    .cell-fail {
      color: #b91c1c;
      font-weight: 800;
      background: #fee2e2 !important;
    }
    .cell-muted {
      color: #94a3b8;
    }
    .badge-pass {
      display: inline-block;
      padding: 1px 3px;
      background: #dcfce7;
      color: #15803d;
      border-radius: 2px;
      font-weight: 700;
      font-size: 7.5px;
    }
    .badge-fail {
      display: inline-block;
      padding: 1px 3px;
      background: #fee2e2;
      color: #b91c1c;
      border-radius: 2px;
      font-weight: 700;
      font-size: 7.5px;
    }

    /* Signatures */
    .signatures-grid {
      margin-top: 48px;
      padding-top: 12px;
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 28px;
      text-align: center;
      font-size: 9.5px;
      page-break-inside: avoid;
      break-inside: avoid;
    }
    .signature-space {
      height: 36px;
    }
    .signature-item {
      border-top: 1px dashed #334155;
      padding-top: 5px;
      font-weight: 700;
      color: #0f172a;
    }
    .sheet-footer-line {
      margin-top: 16px;
      padding-top: 6px;
      padding-bottom: 4px;
      border-top: 1px dotted #cbd5e1;
      display: flex;
      justify-content: space-between;
      font-size: 8px;
      color: #64748b;
      page-break-inside: avoid;
      break-inside: avoid;
    }
  </style>
</head>
<body>
  <div class="no-print-bar">
    <div>
      <b>📄 মাস্টার ট্যাবুলেশন শিট — Legal Landscape প্রিন্ট ও PDF প্রিভিউ</b>
      <span style="font-size:11px;opacity:0.9;margin-left:10px;">(📌 PDF হিসেবে সংরক্ষণ করতে Destination-এ <b>"Save as PDF"</b> এবং Paper Size: <b>Legal Landscape</b> নির্বাচন করুন)</span>
    </div>
    <div style="display:flex;gap:8px;">
      <button type="button" class="btn-action" style="background:#0284c7;color:#fff;" onclick="window.print()">📥 PDF ডাউনলোড / সেভ করুন</button>
      <button type="button" class="btn-action" style="background:#059669;color:#fff;" onclick="window.print()">🖨️ প্রিন্ট করুন</button>
      <button type="button" class="btn-action" onclick="window.close()" style="background:#e2e8f0;color:#0f172a;">✕ বন্ধ করুন</button>
    </div>
  </div>

  <div class="sheet-header">
    <div class="school-title">মগড়া পালস্ ইউনিয়ন উচ্চ বিদ্যালয়</div>
    <div class="school-sub">ডাকঘর: মগড়া, উপজেলা: কালিহাতী, জেলা: টাঙ্গাইল • স্থাপিত: ১৯৪৬ • EIIN: 114290</div>
    <div class="sheet-title-badge">মাস্টার ট্যাবুলেশন শিট — ${t}</div>
    <div class="meta-line">
      <span><b>শিক্ষাবর্ষ:</b> ${i(D)}</span>
      <span><b>শ্রেণি:</b> শ্রেণি ${i(M)}</span>
      <span><b>বিভাগ/শাখা:</b> ${n}</span>
      <span><b>মোট পরীক্ষার্থী:</b> ${i(r)} জন</span>
      <span><b>উত্তীর্ণ:</b> <span style="color:#059669">${i(a)} জন (${i(c)}%)</span></span>
      <span><b>অনুত্তীর্ণ:</b> <span style="color:#dc2626">${i(o)} জন</span></span>
      <span><b>GPA-5:</b> <span style="color:#d97706">${i(s)} জন</span></span>
    </div>
  </div>

  <table class="tab-matrix">
    <thead>
      <tr>
        <th rowspan="2" style="width:36px;">রোল</th>
        <th rowspan="2" style="width:145px;text-align:left;padding-left:6px;">শিক্ষার্থীর নাম</th>
        ${l}
        <th rowspan="2" style="width:38px;">সর্বমোট</th>
        <th rowspan="2" style="width:32px;">GPA</th>
        <th rowspan="2" style="width:28px;">গ্রেড</th>
        <th rowspan="2" style="width:40px;">ফলাফল</th>
      </tr>
      <tr>
        ${u}
      </tr>
    </thead>
    <tbody>
      ${d}
    </tbody>
  </table>

  <div class="signatures-grid">
    <div>
      <div class="signature-space"></div>
      <div class="signature-item">প্রস্তুতকারীর স্বাক্ষর</div>
    </div>
    <div>
      <div class="signature-space"></div>
      <div class="signature-item">শ্রেণি শিক্ষকের স্বাক্ষর</div>
    </div>
    <div>
      <div class="signature-space"></div>
      <div class="signature-item">পরীক্ষা কমিটির আহ্বায়কের স্বাক্ষর</div>
    </div>
    <div>
      <div class="signature-space"></div>
      <div class="signature-item">প্রধান শিক্ষকের স্বাক্ষর ও সিলমোহর</div>
    </div>
  </div>

  <div class="sheet-footer-line">
    <span>সফটওয়্যার প্রস্তুতকারক: মগড়া পালস ইউনিয়ন উচ্চ বিদ্যালয় ডিজিটাল ম্যানেজমেন্ট সিস্টেম • প্রিন্টের তারিখ ও সময়: ${new Date().toLocaleDateString(`bn-BD`,{year:`numeric`,month:`long`,day:`numeric`,hour:`2-digit`,minute:`2-digit`})}</span>
    <span>পৃষ্ঠা সাইজ: Legal (8.5 × 14 ইঞ্চি) Landscape</span>
  </div>

  <script>
    window.onload = function() {
      setTimeout(function() {
        window.print();
      }, 350);
    };
  <\/script>
</body>
</html>`;e.document.open(),e.document.write(p),e.document.close()},ft=(e=null)=>{if(!k){W(`অনুগ্রহ করে আগে পরীক্ষা নির্বাচন করুন`,`error`);return}let t=typeof e==`string`?e:H,n=kt(t);if(!n.length){let e=t===`all_absent`?`নির্বাচিত শ্রেণি ও বিভাগে সকল বিষয়ে অনুপস্থিত কোনো শিক্ষার্থী নেই`:t===`6+`?`নির্বাচিত শ্রেণি ও বিভাগে ৬ বা ততোধিক বিষয়ে অকৃতকার্য কোনো শিক্ষার্থী পাওয়া যায়নি`:[`1`,`2`,`3`,`4`,`5`].includes(t)?`${i(t)} বিষয়ে অকৃতকার্য কোনো শিক্ষার্থী পাওয়া যায়নি`:`নির্বাচিত বিভাগ/শ্রেণিতে কোনো অকৃতকার্য শিক্ষার্থী নেই`;W(e,`info`);return}let r=window.open(``,`_blank`);if(!r){alert(`পপ-আপ উইন্ডো ব্লক করা হয়েছে। দয়া করে ব্রাউজারের পপ-আপ অনুমোদন করুন।`),window.print();return}let a=K?K.name_bn:`পরীক্ষা`,o=G&&N&&N!==`all`&&N!==`সকল বিভাগ`?`${N} বিভাগ`:`সকল বিভাগ/শাখা`,s=X.length,c=Z.length,l=s?(c/s*100).toFixed(1):`0`,{c1:u,c2:d,c3:f,c4:p,c5:m,c6Plus:h,cAllAbsent:g}=Q,_=t===`all_absent`?`🚫 সকল বিষয়ে অনুপস্থিত শিক্ষার্থীদের তালিকা (আলাদা খতিয়ান)`:[`1`,`2`,`3`,`4`,`5`].includes(t)?`⚠️ ${i(t)} বিষয়ে অকৃতকার্য শিক্ষার্থীদের তালিকা (মোট নাম্বারের ভিত্তিতে)`:t===`6+`?`⚠️ ৬ বা ততোধিক বিষয়ে অকৃতকার্য শিক্ষার্থীদের তালিকা (মোট নাম্বারের ভিত্তিতে)`:`⚠️ অকৃতকার্য শিক্ষার্থীদের তালিকা ও প্রতিকারমূলক মূল্যায়ন খতিয়ান (মোট নাম্বারের ভিত্তিতে)`,ee=t===`all_absent`?`সকল_বিষয়ে_অনুপস্থিত`:[`1`,`2`,`3`,`4`,`5`].includes(t)?`${t}_বিষয়ে_অকৃতকার্য`:t===`6+`?`৬_অধিক_বিষয়ে_অকৃতকার্য`:`অকৃতকার্য_তালিকা`,v=null,y=n.map((e,n)=>{let r=t===`all_absent`||Et(e),a=r?0:e._fail_count_val||Dt(e),o=r||[`1`,`2`,`3`,`4`,`5`,`6+`].includes(t)?n+1:e.tier_serial||n+1,s=i(o),c=i(e.roll_no),l=e.name_bn||`—`,u=e.student_id||`—`,d=e.department||`সাধারণ`,f=e.student?.guardian_phone||e.student?.phone||e.guardian_phone||`—`,p=e.total_marks===void 0?`—`:e.total_marks,m=e.gpa===void 0?`0.00`:e.gpa,h=wt(e),g=r?`সকল`:i(a),_=r?`<b>সকল বিষয়ে অনুপস্থিত</b>`:h.length?h.map(e=>`<b>${e.name}</b>`+(e.total===``?``:` (প্রাপ্ত: ${e.total})`)+(e.reason?` <small>[${e.reason}]</small>`:``)).join(`<br>`):e.failed_subjects&&e.failed_subjects.length?e.failed_subjects.join(`, `):`সকল বিষয়`,ee=``;return t===`all`&&!r&&a!==v&&(v=a,ee=`
          <tr style="background:#fef2f2;">
            <td colspan="11" style="text-align:left;padding:5px 8px;font-weight:800;color:#991b1b;font-size:11px;border:1px solid #94a3b8;">
              📌 ${i(a)} বিষয়ে অকৃতকার্য তালিকা (মোট নাম্বারের ভিত্তিতে সিরিয়াল নং)
            </td>
          </tr>
        `),`${ee}
        <tr>
          <td style="text-align:center;"><b>${s}</b></td>
          <td style="text-align:center;"><b>${c}</b></td>
          <td style="text-align:center;font-size:10px;">${u}</td>
          <td style="text-align:left;padding-left:6px;"><b>${l}</b></td>
          <td style="text-align:center;">${d}</td>
          <td style="text-align:center;"><span class="badge-fail-count" style="${r?`background:#475569;`:``}">${r?`অনুপস্থিত`:`${g}টি`}</span></td>
          <td style="text-align:left;padding-left:6px;font-size:10px;line-height:1.4;">${_}</td>
          <td style="text-align:center;"><b>${p}</b></td>
          <td style="text-align:center;color:${r?`#475569`:`#dc2626`};font-weight:700;">${m}</td>
          <td style="text-align:center;font-size:10.5px;">${f}</td>
          <td style="min-width:65px;">&nbsp;</td>
        </tr>
      `}).join(``),te=`<!DOCTYPE html>
<html lang="bn">
<head>
  <meta charset="utf-8">
  <title>${ee}_${M}_${o}_${D}.pdf</title>
  <style>
    @page {
      size: A4 portrait;
      margin: 10mm 10mm 12mm 10mm;
    }
    * {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    body {
      font-family: 'SolaimanLipi', 'Kalpurush', 'Nikosh', 'Arial', sans-serif;
      margin: 0;
      padding: 0;
      color: #0f172a;
      background: #fff;
      font-size: 11px;
    }
    .print-container {
      width: 100%;
      max-width: 100%;
      margin: 0 auto;
    }
    .transcript-official-header {
      text-align: center;
      margin-bottom: 6px;
    }
    .transcript-school-name {
      font-size: 24px;
      font-weight: 900;
      color: #0b8050;
      margin: 0 0 2px 0;
      letter-spacing: 0.5px;
      line-height: 1.15;
    }
    .transcript-school-line {
      font-size: 12px;
      color: #334155;
      font-weight: 600;
      line-height: 1.35;
      margin: 0;
    }
    .transcript-school-eiin {
      font-size: 11.5px;
      color: #0f172a;
      font-weight: 700;
      line-height: 1.35;
      margin: 0;
    }
    .marksheet-exam-title-badge {
      text-align: center;
      margin: 6px 0 10px 0;
    }
    .marksheet-exam-title-badge span {
      display: inline-block;
      background: #0f172a;
      color: #ffffff;
      padding: 4px 22px;
      border-radius: 9999px;
      font-size: 12.5px;
      font-weight: 800;
      letter-spacing: 0.4px;
      box-shadow: 0 1px 3px rgba(0,0,0,0.15);
    }
    .meta-bar {
      display: flex;
      justify-content: space-between;
      flex-wrap: wrap;
      background: #f8fafc;
      border: 1px solid #cbd5e1;
      padding: 5px 10px;
      border-radius: 4px;
      font-size: 11px;
      margin-bottom: 8px;
      font-weight: 600;
    }
    .stats-bar {
      display: flex;
      justify-content: space-around;
      background: #fff1f2;
      border: 1px dashed #f43f5e;
      padding: 4px 8px;
      border-radius: 4px;
      font-size: 10.5px;
      margin-bottom: 10px;
      color: #9f1239;
      font-weight: 600;
    }
    .failed-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 10.5px;
      margin-bottom: 20px;
    }
    .failed-table th {
      background: #f1f5f9;
      color: #0f172a;
      font-weight: 700;
      border: 1px solid #64748b;
      padding: 5px 4px;
      text-align: center;
    }
    .failed-table td {
      border: 1px solid #94a3b8;
      padding: 4px 4px;
      vertical-align: middle;
    }
    .badge-fail-count {
      display: inline-block;
      background: #dc2626;
      color: #fff;
      font-size: 9.5px;
      font-weight: 700;
      padding: 1px 5px;
      border-radius: 3px;
    }
    .signatures-grid {
      display: flex;
      justify-content: space-between;
      margin-top: 35px;
      padding: 0 10px;
      page-break-inside: avoid;
    }
    .sig-col {
      text-align: center;
      width: 23%;
    }
    .sig-dots {
      border-top: 1px dashed #64748b;
      margin-bottom: 4px;
    }
    .sig-title {
      font-size: 11px;
      font-weight: 600;
      color: #334155;
    }
    .no-print-bar {
      position: sticky;
      top: 0;
      z-index: 1000;
      background: #0f172a;
      color: #fff;
      padding: 8px 14px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      box-shadow: 0 2px 8px rgba(0,0,0,0.2);
      margin-bottom: 12px;
    }
    .no-print-bar .btn-action {
      border: none;
      padding: 6px 14px;
      border-radius: 5px;
      font-weight: 700;
      cursor: pointer;
      font-size: 12px;
    }
    @media print {
      body { margin: 0; padding: 0; }
      thead { display: table-header-group; }
      tr { page-break-inside: avoid; }
      .no-print { display: none !important; }
      .no-print-bar { display: none !important; }
    }
  </style>
</head>
<body>
  <div class="no-print-bar">
    <div>
      <b>⚠️ অকৃতকার্য শিক্ষার্থীর তালিকা — PDF ও প্রিন্ট প্রিভিউ</b>
      <span style="font-size:11px;opacity:0.9;margin-left:10px;">(📌 PDF ডাউনলোড করতে Destination-এ <b>"Save as PDF"</b> নির্বাচন করুন)</span>
    </div>
    <div style="display:flex;gap:8px;">
      <button type="button" class="btn-action" style="background:#0284c7;color:#fff;" onclick="window.print()">📥 PDF ডাউনলোড / সেভ করুন</button>
      <button type="button" class="btn-action" style="background:#b91c1c;color:#fff;" onclick="window.print()">🖨️ প্রিন্ট করুন</button>
      <button type="button" class="btn-action" onclick="window.close()" style="background:#e2e8f0;color:#0f172a;">✕ বন্ধ করুন</button>
    </div>
  </div>
  <div class="print-container">
    <div class="transcript-official-header">
      <h1 class="transcript-school-name">মগড়া পালস্ ইউনিয়ন উচ্চ বিদ্যালয়</h1>
      <div class="transcript-school-line">ডাকঘর: মগড়া, উপজেলা: কালিহাতী, জেলা: টাঙ্গাইল</div>
      <div class="transcript-school-line">স্থাপিত: ১৯৪৬</div>
      <div class="transcript-school-eiin">EIIN: 114290</div>
    </div>

    <div class="marksheet-exam-title-badge">
      <span>${_}</span>
    </div>

    <div class="meta-bar">
      <span><b>শিক্ষাবর্ষ:</b> ${i(D)}</span>
      <span><b>শ্রেণি:</b> ${i(M)}</span>
      <span><b>বিভাগ/শাখা:</b> ${o}</span>
      <span><b>পরীক্ষা:</b> ${a}</span>
      <span><b>মোট তালিকাভুক্ত:</b> ${i(n.length)} জন</span>
      <span><b>তারিখ:</b> ${i(new Date().toLocaleDateString(`bn-BD`))}</span>
    </div>

    <div class="stats-bar" style="flex-wrap:wrap;gap:6px;">
      <span>মোট পরীক্ষার্থী: <b>${i(s)} জন</b></span>
      <span>মোট অকৃতকার্য (অনুপস্থিত বাদে): <b style="color:#b91c1c;">${i(c)} জন (${i(l)}%)</b></span>
      <span>১ বিষয়: <b>${i(u)}</b></span>
      <span>২ বিষয়: <b>${i(d)}</b></span>
      <span>৩ বিষয়: <b>${i(f)}</b></span>
      <span>৪ বিষয়: <b>${i(p)}</b></span>
      <span>৫ বিষয়: <b>${i(m)}</b></span>
      <span>৬+ বিষয়: <b>${i(h)}</b></span>
      <span>সকল বিষয়ে অনুপস্থিত (আলাদা): <b>${i(g)}</b> জন</span>
    </div>

    <table class="failed-table">
      <thead>
        <tr>
          <th style="width:30px;">ক্র.</th>
          <th style="width:38px;">রোল</th>
          <th style="width:65px;">আইডি</th>
          <th style="width:130px;text-align:left;padding-left:6px;">শিক্ষার্থীর নাম</th>
          <th style="width:70px;">বিভাগ/গ্রুপ</th>
          <th style="width:50px;">ফেল সংখ্যা</th>
          <th style="min-width:160px;text-align:left;padding-left:6px;">অকৃতকার্য বিষয়ের বিবরণ ও নম্বর</th>
          <th style="width:45px;">মোট নম্বর</th>
          <th style="width:35px;">GPA</th>
          <th style="width:75px;">অভিভাবকের ফোন</th>
          <th style="width:65px;">মন্তব্য/স্বাক্ষর</th>
        </tr>
      </thead>
      <tbody>
        ${y}
      </tbody>
    </table>

    <div class="signatures-grid">
      <div class="sig-col">
        <div class="sig-dots"></div>
        <div class="sig-title">প্রস্তুতকারীর স্বাক্ষর</div>
      </div>
      <div class="sig-col">
        <div class="sig-dots"></div>
        <div class="sig-title">শ্রেণি শিক্ষকের স্বাক্ষর</div>
      </div>
      <div class="sig-col">
        <div class="sig-dots"></div>
        <div class="sig-title">পরীক্ষা কমিটির আহ্বায়কের স্বাক্ষর</div>
      </div>
      <div class="sig-col">
        <div class="sig-dots"></div>
        <div class="sig-title">প্রধান শিক্ষকের স্বাক্ষর ও সিলমোহর</div>
      </div>
    </div>
  </div>
  <script>
    window.onload = function() {
      setTimeout(function() {
        window.print();
      }, 500);
    };
  <\/script>
</body>
</html>`;r.document.open(),r.document.open(),r.document.write(te),r.document.close()},pt=()=>{let e=At.length?At:Z;if(!e.length){W(`ডাউনলোড করার মতো কোনো অকৃতকার্য শিক্ষার্থী নেই`,`info`);return}let t=e=>{if(e==null)return``;let t=String(e);return t.includes(`,`)||t.includes(`"`)||t.includes(`
`)||t.includes(`\r`)?`"${t.replace(/"/g,`""`)}"`:t},n=[`SL`,`Roll`,`Student_ID`,`Student_Name`,`Department`,`Failed_Count`,`Failed_Subjects`,`Total_Marks`,`GPA`,`Grade`,`Guardian_Phone`],r=e.map((e,n)=>{let r=wt(e),i=Et(e),a=i?`সকল বিষয়ে অনুপস্থিত`:r.length?r.map(e=>`${e.name}${e.total===``?``:` (${e.total})`}`).join(`; `):(e.failed_subjects||[]).join(`; `);return[n+1,t(e.roll_no),t(e.student_id),t(e.name_bn||e.name_en),t(e.department||`সাধারণ`),t(i?`All Absent`:Dt(e)),t(a),t(e.total_marks),t(e.gpa),t(e.final_grade||`F`),t(e.student?.guardian_phone||e.student?.phone||e.guardian_phone||``)].join(`,`)}),i=`﻿`+[n.join(`,`),...r].join(`\r
`),a=new Blob([i],{type:`text/csv;charset=utf-8;`}),o=URL.createObjectURL(a),s=document.createElement(`a`);s.href=o;let c=N&&N!==`all`&&N!==`সকল বিভাগ`?N:`All_Dept`;s.setAttribute(`download`,`failed_students_${M}_${c}_${D}.csv`),document.body.appendChild(s),s.click(),document.body.removeChild(s),URL.revokeObjectURL(o),W(`অকৃতকার্য শিক্ষার্থীদের তালিকা CSV সফলভাবে ডাউনলোড হয়েছে! ✓`,`success`)},mt=()=>{if(!k){W(`অনুগ্রহ করে আগে পরীক্ষা নির্বাচন করুন`,`error`);return}if(!X.length){W(`মেধা তালিকায় প্রদর্শনের মতো কোনো শিক্ষার্থীর ফলাফল নেই`,`error`);return}let e=window.open(``,`_blank`);if(!e){alert(`পপ-আপ উইন্ডো ব্লক করা হয়েছে। দয়া করে ব্রাউজারের পপ-আপ অনুমোদন করুন।`),window.print();return}let t=K?K.name_bn:`পরীক্ষা`,n=G&&N&&N!==`all`&&N!==`সকল বিভাগ`?`${N} বিভাগ`:`সকল বিভাগ/শাখা`,r=X.length,a=X.filter(e=>e.is_pass).length,o=r-a,s=X.filter(e=>Number(e.gpa)>=5&&e.is_pass).length,c=r?(a/r*100).toFixed(1):`0`,l=X.filter(e=>e.is_pass&&e.final_grade!==`F`&&e.result_status===`উত্তীর্ণ`),u=l.length?l.map((e,t)=>{let n=e.display_merit||e.dept_merit||e.merit||t+1,r=i(n),a=i(e.roll_no||`—`),o=e.student_id||`—`,s=e.name_bn||`—`,c=e.department||`সাধারণ`,l=e.total_marks===void 0?`—`:e.total_marks,u=e.percentage===void 0?`—`:`${e.percentage}%`,d=e.gpa===void 0?`0.00`:e.gpa,f=e.final_grade||`F`,p=e.result_status||`উত্তীর্ণ`,m=e.failed_subjects&&e.failed_subjects.length>0?e.failed_subjects.join(`, `):`সব পাস`;return`
        <tr>
          <td style="text-align:center;"><b class="rank-badge ${n===1?`rank-gold`:n===2?`rank-silver`:n===3?`rank-bronze`:``}">${r}</b></td>
          <td style="text-align:center;"><b>${a}</b></td>
          <td style="text-align:center;font-size:10px;">${o}</td>
          <td style="text-align:left;padding-left:6px;"><b>${s}</b></td>
          <td style="text-align:center;">${c}</td>
          <td style="text-align:center;"><b>${l}</b></td>
          <td style="text-align:center;">${u}</td>
          <td style="text-align:center;font-weight:700;color:#047857;">${d}</td>
          <td style="text-align:center;"><b>${f}</b></td>
          <td style="text-align:center;"><span class="badge-pass">${p}</span></td>
          <td style="text-align:left;padding-left:6px;font-size:10px;color:#475569;">${m}</td>
        </tr>
      `}).join(``):`<tr><td colspan="11" style="text-align:center;padding:16px;color:#dc2626;font-weight:700;">মেধা তালিকায় প্রদর্শনের মতো কোনো উত্তীর্ণ শিক্ষার্থী পাওয়া যায়নি।</td></tr>`,d=`<!DOCTYPE html>
<html lang="bn">
<head>
  <meta charset="utf-8">
  <title>মেধা_তালিকা_${M}_${n}_${D}.pdf</title>
  <style>
    @page {
      size: A4 portrait;
      margin: 10mm 10mm 12mm 10mm;
    }
    * {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    body {
      font-family: 'SolaimanLipi', 'Kalpurush', 'Nikosh', 'Arial', sans-serif;
      margin: 0;
      padding: 0;
      color: #0f172a;
      background: #fff;
      font-size: 11px;
    }
    .no-print-bar {
      position: sticky;
      top: 0;
      z-index: 1000;
      background: #0f172a;
      color: #fff;
      padding: 8px 14px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      box-shadow: 0 2px 8px rgba(0,0,0,0.2);
      margin-bottom: 12px;
    }
    .no-print-bar .btn-action {
      border: none;
      padding: 6px 14px;
      border-radius: 5px;
      font-weight: 700;
      cursor: pointer;
      font-size: 12px;
    }
    .transcript-official-header {
      text-align: center;
      margin-bottom: 6px;
    }
    .transcript-school-name {
      font-size: 24px;
      font-weight: 900;
      color: #0b8050;
      margin: 0 0 2px 0;
      letter-spacing: 0.5px;
      line-height: 1.15;
    }
    .transcript-school-line {
      font-size: 12px;
      color: #334155;
      font-weight: 600;
      line-height: 1.35;
      margin: 0;
    }
    .transcript-school-eiin {
      font-size: 11.5px;
      color: #0f172a;
      font-weight: 700;
      line-height: 1.35;
      margin: 0;
    }
    .marksheet-exam-title-badge {
      text-align: center;
      margin: 6px 0 10px 0;
    }
    .marksheet-exam-title-badge span {
      display: inline-block;
      background: #0f172a;
      color: #ffffff;
      padding: 4px 22px;
      border-radius: 9999px;
      font-size: 12.5px;
      font-weight: 800;
      letter-spacing: 0.4px;
      box-shadow: 0 1px 3px rgba(0,0,0,0.15);
    }
    .meta-bar {
      display: flex;
      justify-content: space-between;
      flex-wrap: wrap;
      background: #f8fafc;
      border: 1px solid #cbd5e1;
      padding: 5px 10px;
      border-radius: 4px;
      font-size: 11px;
      margin-bottom: 8px;
      font-weight: 600;
    }
    .stats-bar {
      display: flex;
      justify-content: space-around;
      background: #f1f5f9;
      border: 1px dashed #64748b;
      padding: 4px 8px;
      border-radius: 4px;
      font-size: 10.5px;
      margin-bottom: 10px;
      color: #1e293b;
      font-weight: 600;
    }
    .merit-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 10.5px;
      margin-bottom: 20px;
    }
    .merit-table th {
      background: #f1f5f9;
      color: #0f172a;
      font-weight: 700;
      border: 1px solid #64748b;
      padding: 5px 4px;
      text-align: center;
    }
    .merit-table td {
      border: 1px solid #94a3b8;
      padding: 4px 4px;
      vertical-align: middle;
    }
    .rank-badge {
      display: inline-block;
      padding: 1px 6px;
      border-radius: 3px;
      font-size: 11px;
    }
    .rank-gold { background: #fef08a; color: #854d0e; border: 1px solid #eab308; }
    .rank-silver { background: #e2e8f0; color: #334155; border: 1px solid #94a3b8; }
    .rank-bronze { background: #ffedd5; color: #9a3412; border: 1px solid #f97316; }
    .badge-pass { color: #047857; font-weight: 700; }
    .badge-fail { color: #dc2626; font-weight: 700; }
    .signatures-grid {
      display: flex;
      justify-content: space-between;
      margin-top: 35px;
      padding: 0 10px;
      page-break-inside: avoid;
    }
    .sig-col {
      text-align: center;
      width: 23%;
    }
    .sig-dots {
      border-top: 1px dashed #64748b;
      margin-bottom: 4px;
    }
    .sig-title {
      font-size: 11px;
      font-weight: 600;
      color: #334155;
    }
    @media print {
      body { margin: 0; padding: 0; }
      thead { display: table-header-group; }
      tr { page-break-inside: avoid; }
      .no-print { display: none !important; }
      .no-print-bar { display: none !important; }
    }
  </style>
</head>
<body>
  <div class="no-print-bar">
    <div>
      <b>🏆 মেধা তালিকা ও ফলাফল বিবরণী — PDF ও প্রিন্ট প্রিভিউ</b>
      <span style="font-size:11px;opacity:0.9;margin-left:10px;">(📌 PDF ডাউনলোড করতে Destination-এ <b>"Save as PDF"</b> নির্বাচন করুন)</span>
    </div>
    <div style="display:flex;gap:8px;">
      <button type="button" class="btn-action" style="background:#0284c7;color:#fff;" onclick="window.print()">📥 PDF ডাউনলোড / সেভ করুন</button>
      <button type="button" class="btn-action" style="background:#059669;color:#fff;" onclick="window.print()">🖨️ প্রিন্ট করুন</button>
      <button type="button" class="btn-action" onclick="window.close()" style="background:#e2e8f0;color:#0f172a;">✕ বন্ধ করুন</button>
    </div>
  </div>

  <div class="print-container">
    <div class="transcript-official-header">
      <h1 class="transcript-school-name">মগড়া পালস্ ইউনিয়ন উচ্চ বিদ্যালয়</h1>
      <div class="transcript-school-line">ডাকঘর: মগড়া, উপজেলা: কালিহাতী, জেলা: টাঙ্গাইল</div>
      <div class="transcript-school-line">স্থাপিত: ১৯৪৬</div>
      <div class="transcript-school-eiin">EIIN: 114290</div>
    </div>

    <div class="marksheet-exam-title-badge">
      <span>🏆 চূড়ান্ত মেধা ও ফলাফল বিবরণী — ${t}</span>
    </div>

    <div class="meta-bar">
      <span><b>শিক্ষাবর্ষ:</b> ${i(D)}</span>
      <span><b>শ্রেণি:</b> শ্রেণি ${i(M)}</span>
      <span><b>বিভাগ/শাখা:</b> ${n}</span>
      <span><b>পরীক্ষা:</b> ${t}</span>
      <span><b>তারিখ:</b> ${i(new Date().toLocaleDateString(`bn-BD`))}</span>
    </div>

    <div class="stats-bar">
      <span>মোট পরীক্ষার্থী: <b>${i(r)} জন</b></span>
      <span>উত্তীর্ণ: <b style="color:#047857;">${i(a)} জন (${i(c)}%)</b></span>
      <span>অনুত্তীর্ণ: <b style="color:#dc2626;">${i(o)} জন</b></span>
      <span>GPA-5.0: <b style="color:#d97706;">${i(s)} জন</b></span>
    </div>

    <table class="merit-table">
      <thead>
        <tr>
          <th style="width:50px;">মেধা স্থান</th>
          <th style="width:40px;">রোল</th>
          <th style="width:65px;">আইডি</th>
          <th style="width:140px;text-align:left;padding-left:6px;">শিক্ষার্থীর নাম</th>
          <th style="width:70px;">বিভাগ/গ্রুপ</th>
          <th style="width:50px;">মোট নম্বর</th>
          <th style="width:45px;">শতকরা</th>
          <th style="width:38px;">GPA</th>
          <th style="width:35px;">গ্রেড</th>
          <th style="width:55px;">ফলাফল</th>
          <th style="min-width:130px;text-align:left;padding-left:6px;">অকৃতকার্য বিষয়</th>
        </tr>
      </thead>
      <tbody>
        ${u}
      </tbody>
    </table>

    <div class="signatures-grid">
      <div class="sig-col">
        <div class="sig-dots"></div>
        <div class="sig-title">প্রস্তুতকারীর স্বাক্ষর</div>
      </div>
      <div class="sig-col">
        <div class="sig-dots"></div>
        <div class="sig-title">শ্রেণি শিক্ষকের স্বাক্ষর</div>
      </div>
      <div class="sig-col">
        <div class="sig-dots"></div>
        <div class="sig-title">পরীক্ষা কমিটির আহ্বায়কের স্বাক্ষর</div>
      </div>
      <div class="sig-col">
        <div class="sig-dots"></div>
        <div class="sig-title">প্রধান শিক্ষকের স্বাক্ষর ও সিলমোহর</div>
      </div>
    </div>
  </div>

  <script>
    window.onload = function() {
      setTimeout(function() {
        window.print();
      }, 400);
    };
  <\/script>
</body>
</html>`;e.document.open(),e.document.open(),e.document.write(d),e.document.close()},ht=(e=[])=>{let t=Array.isArray(e)?e:[],n=t.length,r=t.filter(e=>e&&e.is_pass&&e.final_grade!==`F`&&e.result_status===`উত্তীর্ণ`),i=t.filter(e=>e&&(!e.is_pass||e.final_grade===`F`||e.result_status!==`উত্তীর্ণ`)&&Et(e)),a=t.filter(e=>e&&(!e.is_pass||e.final_grade===`F`||e.result_status!==`উত্তীর্ণ`)&&!Et(e)),o={"A+":0,A:0,"A-":0,B:0,C:0,D:0};r.forEach(e=>{let t=(e.final_grade||``).trim();Object.prototype.hasOwnProperty.call(o,t)?o[t]++:o.D++});let s={c1:0,c2:0,c3:0,c4:0,c5:0,c6Plus:0};a.forEach(e=>{let t=Dt(e);t===1?s.c1++:t===2?s.c2++:t===3?s.c3++:t===4?s.c4++:t===5?s.c5++:t>=6&&s.c6Plus++});let c=r.length,l=i.length,u=a.length,d=Math.max(0,n-l);return{total:n,present:d,absent:l,passed:c,failed:u,grades:o,failCounts:s,passRateAll:n>0?(c/n*100).toFixed(1):`0.0`,passRatePresent:d>0?(c/d*100).toFixed(1):`0.0`}},gt=(e=`passed_grades`)=>{if(!k){W(`অনুগ্রহ করে আগে পরীক্ষা নির্বাচন করুন`,`error`);return}if(!X.length){W(`এক নজরে ফলাফল শিট প্রিন্টের জন্য কোনো শিক্ষার্থীর প্রসেসকৃত ফলাফল পাওয়া যায়নি`,`info`);return}let t=window.open(``,`_blank`);if(!t){alert(`পপ-আপ উইন্ডো ব্লক করা হয়েছে। দয়া করে ব্রাউজারের পপ-আপ অনুমোদন করুন।`),window.print();return}let n=e===`combined`,r=e===`passed_grades`,a=K?K.name_bn:`পরীক্ষা`,o=!G||!N||N===`all`||N===`সকল বিভাগ`,s=G&&!o?`${N} বিভাগ`:`সকল বিভাগ/শাখা`,c=ht(X),l=!n&&G&&o?[`বিজ্ঞান`,`মানবিক`,`ব্যবসায় শিক্ষা`].map(e=>({name:e,...ht(F.filter(t=>g(t.student||t,e)))})).filter(e=>e.total>0):[],u=[{grade:`A+`,gp:`৫.০০`,range:`৮০% - ১০০%`,note:`অসাধারণ (Outstanding)`},{grade:`A`,gp:`৪.০০`,range:`৭০% - ৭৯%`,note:`অতি উত্তম (Excellent)`},{grade:`A-`,gp:`৩.৫০`,range:`৬০% - ৬৯%`,note:`উত্তম (Very Good)`},{grade:`B`,gp:`৩.০০`,range:`৫০% - ৫৯%`,note:`সন্তোষজনক (Good)`},{grade:`C`,gp:`২.০০`,range:`৪০% - ৪৯%`,note:`চলতি মান (Satisfactory)`},{grade:`D`,gp:`১.০০`,range:`৩৩% - ৩৯%`,note:`সাধারণ পাস (Pass)`}],d=[{key:`c1`,label:`১ বিষয়ে অকৃতকার্য সংখ্যা`,note:`১টি বিষয়ে অকৃতকার্য (পুনঃমূল্যায়ন/বিবেচনাযোগ্য)`},{key:`c2`,label:`২ বিষয়ে অকৃতকার্য সংখ্যা`,note:`২টি বিষয়ে অকৃতকার্য (সংশোধনমূলক সহায়তা আবশ্যক)`},{key:`c3`,label:`৩ বিষয়ে অকৃতকার্য সংখ্যা`,note:`৩টি বিষয়ে অকৃতকার্য (বিশেষ তত্ত্বাবধান প্রয়োজন)`},{key:`c4`,label:`৪ বিষয়ে অকৃতকার্য সংখ্যা`,note:`৪টি বিষয়ে অকৃতকার্য`},{key:`c5`,label:`৫ বিষয়ে অকৃতকার্য সংখ্যা`,note:`৫টি বিষয়ে অকৃতকার্য`},{key:`c6Plus`,label:`৬+ বিষয়ে অকৃতকার্য সংখ্যা`,note:`৬ বা ততোধিক বিষয়ে অকৃতকার্য`}],f=n?`📋 এক নজরে শিট-৩: সমন্বিত পূর্ণাঙ্গ ফলাফল শিট (${a})`:r?`📊 এক নজরে ফলাফল শিট — সকল বিষয়ে উত্তীর্ণ গ্রেড-ভিত্তিক হিসাব (${a})`:`⚠️ এক নজরে ফলাফল শিট — অকৃতকার্য সংখ্যা-ভিত্তিক হিসাব (১–৬+ বিষয়) — ${a}`,p=n?`এক_নজরে_শিট_৩_সমন্বিত_শ্রেণি_${M}_${D}`:r?`এক_নজরে_গ্রেড_ভিত্তিক_শ্রেণি_${M}_${D}`:`এক_নজরে_অকৃতকার্য_সংখ্যা_শ্রেণি_${M}_${D}`,m=n?`
        <table class="summary-table combined-table">
          <thead>
            <tr>
              <th style="width:28px;">ক্র.</th>
              <th style="text-align:left;padding-left:6px;min-width:175px;white-space:nowrap;">গ্রেড / অকৃতকার্য ক্যাটাগরি ও বিবরণ</th>
              <th style="width:86px;font-size:10px;">GP ও নম্বর সীমা</th>
              <th style="width:68px;font-size:10px;">শিক্ষার্থী সংখ্যা</th>
              <th style="width:68px;font-size:10px;">স্ব-ক্যাটাগরি %</th>
              <th style="width:68px;font-size:10px;">মোট শিক্ষার্থীর %</th>
              <th style="text-align:left;padding-left:6px;">মন্তব্য</th>
            </tr>
          </thead>
          <tbody>
            <tr class="group-subhead-pass">
              <td colspan="7" style="text-align:left;padding:5px 8px;font-weight:800;color:#065f46;background:#ecfdf5;">
                ১. সকল বিষয়ে পাস করা শিক্ষার্থীদের গ্রেড-ভিত্তিক হিসাব
              </td>
            </tr>
            ${u.map((e,t)=>{let n=c.grades[e.grade]||0,r=c.passed>0?(n/c.passed*100).toFixed(1):`0.0`,a=c.total>0?(n/c.total*100).toFixed(1):`0.0`;return`
                <tr>
                  <td><b>${i(t+1)}</b></td>
                  <td style="text-align:left;padding-left:6px;white-space:nowrap;"><span class="grade-chip ${e.grade===`A+`?`chip-aplus`:``}">${e.grade}</span></td>
                  <td style="font-size:9.5px;line-height:1.2;"><b>${e.gp}</b><br><span style="color:#475569;">(${e.range.replace(/\s+/g,``)})</span></td>
                  <td style="white-space:nowrap;"><b style="color:#0f172a;">${i(n)} জন</b></td>
                  <td>${i(r)}%</td>
                  <td>${i(a)}%</td>
                  <td style="text-align:left;padding-left:6px;">${e.note}</td>
                </tr>
              `}).join(``)}
            <tr class="total-row">
              <td colspan="3" style="text-align:right;padding-right:8px;"><b>✅ সকল বিষয়ে সর্বমোট উত্তীর্ণ (A+ থেকে D):</b></td>
              <td style="white-space:nowrap;"><b style="color:#047857;">${i(c.passed)} জন</b></td>
              <td><b>${c.passed>0?`১০০.০`:`০.০`}%</b></td>
              <td><b>${i(c.passRateAll)}%</b></td>
              <td style="text-align:left;padding-left:6px;"><b>অংশগ্রহণকারীদের মধ্যে পাস: ${i(c.passRatePresent)}%</b></td>
            </tr>
            <tr class="group-subhead-fail">
              <td colspan="7" style="text-align:left;padding:5px 8px;font-weight:800;color:#991b1b;background:#fef2f2;">
                ২. বিষয়-সংখ্যার ভিত্তিতে অকৃতকার্য শিক্ষার্থীদের হিসাব (১ থেকে ৬+ বিষয়)
              </td>
            </tr>
            ${d.map((e,t)=>{let n=c.failCounts[e.key]||0,r=c.failed>0?(n/c.failed*100).toFixed(1):`0.0`,a=c.total>0?(n/c.total*100).toFixed(1):`0.0`;return`
                <tr>
                  <td><b>${i(t+7)}</b></td>
                  <td style="text-align:left;padding-left:6px;white-space:nowrap;"><b>${e.label}</b></td>
                  <td>—</td>
                  <td style="white-space:nowrap;"><b style="color:${n>0?`#991b1b`:`#64748b`};">${i(n)} জন</b></td>
                  <td>${i(r)}%</td>
                  <td>${i(a)}%</td>
                  <td style="text-align:left;padding-left:6px;">${e.note}</td>
                </tr>
              `}).join(``)}
            <tr style="background:#fef2f2;">
              <td colspan="3" style="text-align:right;padding-right:8px;"><b>⚠️ সর্বমোট অকৃতকার্য (১–৬+ বিষয়, অনুপস্থিত বাদে):</b></td>
              <td style="white-space:nowrap;"><b style="color:#b91c1c;">${i(c.failed)} জন</b></td>
              <td><b>${c.failed>0?`১০০.০`:`০.০`}%</b></td>
              <td><b>${i(c.total>0?(c.failed/c.total*100).toFixed(1):`0.0`)}%</b></td>
              <td style="text-align:left;padding-left:6px;">অংশগ্রহণকারী ${i(c.present)} জনের মধ্যে</td>
            </tr>
            <tr style="background:#f8fafc;">
              <td><b>১৩</b></td>
              <td style="text-align:left;padding-left:6px;white-space:nowrap;"><b>🚫 সকল বিষয়ে অনুপস্থিত সংখ্যা</b></td>
              <td>—</td>
              <td style="white-space:nowrap;"><b style="color:#475569;">${i(c.absent)} জন</b></td>
              <td>—</td>
              <td>${i(c.total>0?(c.absent/c.total*100).toFixed(1):`0.0`)}%</td>
              <td style="text-align:left;padding-left:6px;">পরীক্ষায় অংশ নেয়নি</td>
            </tr>
            <tr style="background:#e2e8f0;font-weight:800;">
              <td colspan="3" style="text-align:right;padding-right:8px;"><b>📊 সর্বমোট শিক্ষার্থী:</b></td>
              <td style="white-space:nowrap;"><b style="font-size:12px;color:#0f172a;">${i(c.total)} জন</b></td>
              <td>—</td>
              <td><b>১০০.০%</b></td>
              <td style="text-align:left;padding-left:6px;">উত্তীর্ণ + অকৃতকার্য + অনুপস্থিত (অংশগ্রহণকারী: ${i(c.present)} জন)</td>
            </tr>
          </tbody>
        </table>
      `:r?`
        <h3 class="sec-title">১. সকল বিষয়ে পাস করা শিক্ষার্থীদের গ্রেড-ভিত্তিক হিসাব</h3>
        <table class="summary-table">
          <thead>
            <tr>
              <th style="width:45px;">ক্র.</th>
              <th style="width:90px;">লেটার গ্রেড</th>
              <th style="width:85px;">গ্রেড পয়েন্ট</th>
              <th style="width:110px;">নম্বর সীমা</th>
              <th style="width:115px;">উত্তীর্ণ সংখ্যা</th>
              <th style="width:110px;">উত্তীর্ণদের মধ্যে %</th>
              <th style="width:110px;">মোট শিক্ষার্থীর %</th>
              <th style="text-align:left;padding-left:8px;">মন্তব্য</th>
            </tr>
          </thead>
          <tbody>
            ${u.map((e,t)=>{let n=c.grades[e.grade]||0,r=c.passed>0?(n/c.passed*100).toFixed(1):`0.0`,a=c.total>0?(n/c.total*100).toFixed(1):`0.0`;return`
                <tr>
                  <td><b>${i(t+1)}</b></td>
                  <td><span class="grade-chip ${e.grade===`A+`?`chip-aplus`:``}">${e.grade}</span></td>
                  <td><b>${e.gp}</b></td>
                  <td>${e.range}</td>
                  <td><b style="font-size:13px;color:#0f172a;">${i(n)} জন</b></td>
                  <td>${i(r)}%</td>
                  <td>${i(a)}%</td>
                  <td style="text-align:left;padding-left:8px;">${e.note}</td>
                </tr>
              `}).join(``)}
            <tr class="total-row">
              <td colspan="4" style="text-align:right;padding-right:10px;"><b>✅ সকল বিষয়ে সর্বমোট উত্তীর্ণ (A+ থেকে D):</b></td>
              <td><b style="font-size:13.5px;color:#047857;">${i(c.passed)} জন</b></td>
              <td><b>${c.passed>0?`১০০.০`:`০.০`}%</b></td>
              <td><b>${i(c.passRateAll)}%</b></td>
              <td style="text-align:left;padding-left:8px;"><b>অংশগ্রহণকারীদের মধ্যে পাস: ${i(c.passRatePresent)}%</b></td>
            </tr>
            <tr style="background:#fffbeb;">
              <td colspan="4" style="text-align:right;padding-right:10px;">অকৃতকার্য (পরীক্ষায় অংশগ্রহণকারীদের মধ্যে):</td>
              <td><b style="color:#b91c1c;">${i(c.failed)} জন</b></td>
              <td>—</td>
              <td>${i(c.total>0?(c.failed/c.total*100).toFixed(1):`0.0`)}%</td>
              <td style="text-align:left;padding-left:8px;">১ বা ততোধিক বিষয়ে অকৃতকার্য</td>
            </tr>
            <tr style="background:#f8fafc;">
              <td colspan="4" style="text-align:right;padding-right:10px;">সকল বিষয়ে অনুপস্থিত:</td>
              <td><b style="color:#475569;">${i(c.absent)} জন</b></td>
              <td>—</td>
              <td>${i(c.total>0?(c.absent/c.total*100).toFixed(1):`0.0`)}%</td>
              <td style="text-align:left;padding-left:8px;">পরীক্ষায় অংশ নেয়নি</td>
            </tr>
            <tr style="background:#e2e8f0;">
              <td colspan="4" style="text-align:right;padding-right:10px;"><b>সর্বমোট শিক্ষার্থী (উত্তীর্ণ + অকৃতকার্য + অনুপস্থিত):</b></td>
              <td><b>${i(c.total)} জন</b></td>
              <td>—</td>
              <td><b>১০০.০%</b></td>
              <td style="text-align:left;padding-left:8px;">মোট অংশগ্রহণকারী: ${i(c.present)} জন</td>
            </tr>
          </tbody>
        </table>
      `:`
        <h3 class="sec-title">১. বিষয়-সংখ্যার ভিত্তিতে অকৃতকার্য শিক্ষার্থীদের হিসাব (১ থেকে ৬+ বিষয়)</h3>
        <table class="summary-table">
          <thead>
            <tr>
              <th style="width:45px;">ক্র.</th>
              <th style="text-align:left;padding-left:10px;width:210px;">অকৃতকার্য ক্যাটাগরি</th>
              <th style="width:115px;">শিক্ষার্থী সংখ্যা</th>
              <th style="width:115px;">মোট অকৃতকার্যের %</th>
              <th style="width:115px;">মোট শিক্ষার্থীর %</th>
              <th style="text-align:left;padding-left:8px;">মন্তব্য</th>
            </tr>
          </thead>
          <tbody>
            ${d.map((e,t)=>{let n=c.failCounts[e.key]||0,r=c.failed>0?(n/c.failed*100).toFixed(1):`0.0`,a=c.total>0?(n/c.total*100).toFixed(1):`0.0`;return`
                <tr>
                  <td><b>${i(t+1)}</b></td>
                  <td style="text-align:left;padding-left:10px;"><b>${e.label}</b></td>
                  <td><b style="font-size:13px;color:${n>0?`#991b1b`:`#64748b`};">${i(n)} জন</b></td>
                  <td>${i(r)}%</td>
                  <td>${i(a)}%</td>
                  <td style="text-align:left;padding-left:8px;">${e.note}</td>
                </tr>
              `}).join(``)}
            <tr class="total-row" style="background:#fef2f2;">
              <td colspan="2" style="text-align:right;padding-right:10px;"><b>⚠️ সর্বমোট অকৃতকার্য (১–৬+ বিষয়, অনুপস্থিত বাদে):</b></td>
              <td><b style="font-size:13.5px;color:#b91c1c;">${i(c.failed)} জন</b></td>
              <td><b>${c.failed>0?`১০০.০`:`০.০`}%</b></td>
              <td><b>${i(c.total>0?(c.failed/c.total*100).toFixed(1):`0.0`)}%</b></td>
              <td style="text-align:left;padding-left:8px;">অংশগ্রহণকারী ${i(c.present)} জনের মধ্যে</td>
            </tr>
            <tr style="background:#f8fafc;">
              <td colspan="2" style="text-align:right;padding-right:10px;">🚫 সকল বিষয়ে অনুপস্থিত (আলাদা):</td>
              <td><b style="color:#475569;">${i(c.absent)} জন</b></td>
              <td>—</td>
              <td>${i(c.total>0?(c.absent/c.total*100).toFixed(1):`0.0`)}%</td>
              <td style="text-align:left;padding-left:8px;">সকল বিষয়ে অনুপস্থিত</td>
            </tr>
            <tr style="background:#ecfdf5;">
              <td colspan="2" style="text-align:right;padding-right:10px;">✅ সকল বিষয়ে উত্তীর্ণ শিক্ষার্থী:</td>
              <td><b style="color:#047857;">${i(c.passed)} জন</b></td>
              <td>—</td>
              <td><b>${i(c.passRateAll)}%</b></td>
              <td style="text-align:left;padding-left:8px;">অংশগ্রহণকারীদের মধ্যে পাস: ${i(c.passRatePresent)}%</td>
            </tr>
            <tr style="background:#e2e8f0;">
              <td colspan="2" style="text-align:right;padding-right:10px;"><b>সর্বমোট শিক্ষার্থী:</b></td>
              <td><b>${i(c.total)} জন</b></td>
              <td>—</td>
              <td><b>১০০.০%</b></td>
              <td style="text-align:left;padding-left:8px;">মোট উত্তীর্ণ + অকৃতকার্য + অনুপস্থিত</td>
            </tr>
          </tbody>
        </table>
      `,h=l.length>0?r?`
          <h3 class="sec-title" style="margin-top:16px;">২. বিভাগভিত্তিক সকল বিষয়ে উত্তীর্ণ গ্রেড-ভিত্তিক হিসাব</h3>
          <table class="summary-table">
            <thead>
              <tr>
                <th style="text-align:left;padding-left:8px;">বিভাগ / শাখা</th>
                <th>মোট</th>
                <th>অংশগ্রহণ</th>
                <th>অনুপস্থিত</th>
                <th>A+</th>
                <th>A</th>
                <th>A-</th>
                <th>B</th>
                <th>C</th>
                <th>D</th>
                <th>মোট উত্তীর্ণ</th>
                <th>পাসের হার</th>
              </tr>
            </thead>
            <tbody>
              ${l.map(e=>`
                <tr>
                  <td style="text-align:left;padding-left:8px;"><b>${e.name}</b></td>
                  <td>${i(e.total)}</td>
                  <td>${i(e.present)}</td>
                  <td>${i(e.absent)}</td>
                  <td><b>${i(e.grades[`A+`])}</b></td>
                  <td>${i(e.grades.A)}</td>
                  <td>${i(e.grades[`A-`])}</td>
                  <td>${i(e.grades.B)}</td>
                  <td>${i(e.grades.C)}</td>
                  <td>${i(e.grades.D)}</td>
                  <td><b style="color:#047857;">${i(e.passed)}</b></td>
                  <td><b>${i(e.passRateAll)}%</b></td>
                </tr>
              `).join(``)}
              <tr class="total-row">
                <td style="text-align:left;padding-left:8px;"><b>সর্বমোট</b></td>
                <td><b>${i(c.total)}</b></td>
                <td><b>${i(c.present)}</b></td>
                <td><b>${i(c.absent)}</b></td>
                <td><b>${i(c.grades[`A+`])}</b></td>
                <td><b>${i(c.grades.A)}</b></td>
                <td><b>${i(c.grades[`A-`])}</b></td>
                <td><b>${i(c.grades.B)}</b></td>
                <td><b>${i(c.grades.C)}</b></td>
                <td><b>${i(c.grades.D)}</b></td>
                <td><b style="color:#047857;">${i(c.passed)}</b></td>
                <td><b>${i(c.passRateAll)}%</b></td>
              </tr>
            </tbody>
          </table>
        `:`
          <h3 class="sec-title" style="margin-top:16px;">২. বিভাগভিত্তিক অকৃতকার্য সংখ্যা-ভিত্তিক হিসাব (১–৬+ বিষয়)</h3>
          <table class="summary-table">
            <thead>
              <tr>
                <th style="text-align:left;padding-left:8px;">বিভাগ / শাখা</th>
                <th>মোট</th>
                <th>অংশগ্রহণ</th>
                <th>উত্তীর্ণ</th>
                <th>১ বিষয়</th>
                <th>২ বিষয়</th>
                <th>৩ বিষয়</th>
                <th>৪ বিষয়</th>
                <th>৫ বিষয়</th>
                <th>৬+ বিষয়</th>
                <th>মোট অকৃতকার্য</th>
                <th>অনুপস্থিত</th>
              </tr>
            </thead>
            <tbody>
              ${l.map(e=>`
                <tr>
                  <td style="text-align:left;padding-left:8px;"><b>${e.name}</b></td>
                  <td>${i(e.total)}</td>
                  <td>${i(e.present)}</td>
                  <td style="color:#047857;"><b>${i(e.passed)}</b></td>
                  <td>${i(e.failCounts.c1)}</td>
                  <td>${i(e.failCounts.c2)}</td>
                  <td>${i(e.failCounts.c3)}</td>
                  <td>${i(e.failCounts.c4)}</td>
                  <td>${i(e.failCounts.c5)}</td>
                  <td>${i(e.failCounts.c6Plus)}</td>
                  <td><b style="color:#b91c1c;">${i(e.failed)}</b></td>
                  <td>${i(e.absent)}</td>
                </tr>
              `).join(``)}
              <tr class="total-row" style="background:#fef2f2;">
                <td style="text-align:left;padding-left:8px;"><b>সর্বমোট</b></td>
                <td><b>${i(c.total)}</b></td>
                <td><b>${i(c.present)}</b></td>
                <td><b style="color:#047857;">${i(c.passed)}</b></td>
                <td><b>${i(c.failCounts.c1)}</b></td>
                <td><b>${i(c.failCounts.c2)}</b></td>
                <td><b>${i(c.failCounts.c3)}</b></td>
                <td><b>${i(c.failCounts.c4)}</b></td>
                <td><b>${i(c.failCounts.c5)}</b></td>
                <td><b>${i(c.failCounts.c6Plus)}</b></td>
                <td><b style="color:#b91c1c;">${i(c.failed)}</b></td>
                <td><b>${i(c.absent)}</b></td>
              </tr>
            </tbody>
          </table>
        `:``,_=`<!DOCTYPE html>
<html lang="bn">
<head>
  <meta charset="utf-8">
  <title>${p}.pdf</title>
  <style>
    @page { size: A4 portrait; margin: ${n?`9mm 10mm 10mm 10mm`:`12mm 12mm 14mm 12mm`}; }
    * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    body { font-family: 'SolaimanLipi', 'Kalpurush', 'Nikosh', 'Arial', sans-serif; margin: 0; padding: 0; color: #0f172a; background: #fff; font-size: ${n?`10.5px`:`11.5px`}; }
    .print-container { width: 100%; max-width: 100%; margin: 0 auto; }
    .transcript-official-header { text-align: center; margin-bottom: ${n?`4px`:`6px`}; }
    .transcript-school-name { font-size: ${n?`21px`:`23px`}; font-weight: 900; color: #0b8050; margin: 0 0 2px 0; line-height: 1.15; }
    .transcript-school-line { font-size: 11.5px; color: #334155; font-weight: 600; line-height: 1.3; margin: 0; }
    .transcript-school-eiin { font-size: 11px; color: #0f172a; font-weight: 700; line-height: 1.3; margin: 0; }
    .marksheet-exam-title-badge { text-align: center; margin: ${n?`5px 0 7px 0`:`8px 0 10px 0`}; }
    .marksheet-exam-title-badge span { display: inline-block; background: ${n?`#1d4ed8`:r?`#0b8050`:`#991b1b`}; color: #fff; padding: 4px 18px; border-radius: 9999px; font-size: 12px; font-weight: 800; }
    .meta-bar { display: flex; justify-content: space-between; flex-wrap: wrap; background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 5px; padding: ${n?`5px 10px`:`6px 12px`}; margin-bottom: ${n?`7px`:`10px`}; font-size: 11px; gap: 8px; }
    .stats-bar { display: flex; justify-content: space-between; flex-wrap: wrap; gap: 8px; background: ${n?`#eff6ff`:r?`#ecfdf5`:`#fef2f2`}; border: 1px solid ${n?`#bfdbfe`:r?`#a7f3d0`:`#fecaca`}; border-radius: 5px; padding: ${n?`5px 10px`:`7px 12px`}; margin-bottom: ${n?`8px`:`12px`}; font-size: 11px; }
    .sec-title { font-size: 13px; font-weight: 800; color: #0f172a; margin: 6px 0 6px 0; border-left: 4px solid ${r?`#0b8050`:`#dc2626`}; padding-left: 8px; }
    table.summary-table { width: 100%; border-collapse: collapse; font-size: ${n?`10.5px`:`11.5px`}; margin-bottom: 8px; }
    table.summary-table th { background: ${n?`#dbeafe`:r?`#e2e8f0`:`#fee2e2`}; color: #0f172a; font-weight: 800; border: 1px solid #94a3b8; padding: ${n?`5px 4px`:`6px 5px`}; text-align: center; }
    table.summary-table td { border: 1px solid #94a3b8; padding: ${n?`4px 4px`:`6px 5px`}; text-align: center; vertical-align: middle; }
    table.summary-table tr.total-row { background: #ecfdf5; font-weight: 700; }
    .grade-chip { display: inline-block; padding: 1px 8px; border-radius: 4px; background: #e2e8f0; color: #0f172a; font-weight: 800; font-size: 11.5px; }
    .grade-chip.chip-aplus { background: #0b8050; color: #fff; }
    .signatures-grid { display: flex; justify-content: space-between; margin-top: ${n?`56px`:`84px`}; padding: 0 10px; page-break-inside: avoid; }
    .sig-col { text-align: center; width: 23%; }
    .sig-dots { border-top: 1px dashed #64748b; margin-bottom: 4px; }
    .sig-title { font-size: 11px; font-weight: 600; color: #334155; }
    .no-print-bar { position: sticky; top: 0; z-index: 1000; background: #0f172a; color: #fff; padding: 8px 14px; display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
    .no-print-bar .btn-action { border: none; padding: 6px 14px; border-radius: 5px; font-weight: 700; cursor: pointer; font-size: 12px; }
    @media print { .no-print-bar { display: none !important; } }
  </style>
</head>
<body>
  <div class="no-print-bar">
    <div><b>${f} — PDF ও প্রিন্ট প্রিভিউ</b></div>
    <div style="display:flex;gap:8px;">
      <button type="button" class="btn-action" style="background:#0284c7;color:#fff;" onclick="window.print()">📥 PDF ডাউনলোড / সেভ করুন</button>
      <button type="button" class="btn-action" style="background:#059669;color:#fff;" onclick="window.print()">🖨️ প্রিন্ট করুন</button>
      <button type="button" class="btn-action" onclick="window.close()" style="background:#e2e8f0;color:#0f172a;">✕ বন্ধ করুন</button>
    </div>
  </div>
  <div class="print-container">
    <div class="transcript-official-header">
      <h1 class="transcript-school-name">মগড়া পালস্ ইউনিয়ন উচ্চ বিদ্যালয়</h1>
      <div class="transcript-school-line">ডাকঘর: মগড়া, উপজেলা: কালিহাতী, জেলা: টাঙ্গাইল</div>
      <div class="transcript-school-line">স্থাপিত: ১৯৪৬</div>
      <div class="transcript-school-eiin">EIIN: 114290</div>
    </div>
    <div class="marksheet-exam-title-badge"><span>${f}</span></div>
    <div class="meta-bar">
      <span><b>শিক্ষাবর্ষ:</b> ${i(D)}</span>
      <span><b>শ্রেণি:</b> শ্রেণি ${i(M)}</span>
      <span><b>বিভাগ/শাখা:</b> ${s}</span>
      <span><b>পরীক্ষা:</b> ${a}</span>
      <span><b>তারিখ:</b> ${i(new Date().toLocaleDateString(`bn-BD`))}</span>
    </div>
    <div class="stats-bar">
      <span>মোট শিক্ষার্থী: <b>${i(c.total)} জন</b></span>
      <span>অংশগ্রহণকারী: <b>${i(c.present)} জন</b></span>
      <span>উত্তীর্ণ: <b style="color:#047857;">${i(c.passed)} জন</b></span>
      <span>অকৃতকার্য (১–৬+ বিষয়): <b style="color:#b91c1c;">${i(c.failed)} জন</b></span>
      <span>সকল বিষয়ে অনুপস্থিত: <b>${i(c.absent)} জন</b></span>
      <span>পাসের হার: <b>${i(c.passRateAll)}%</b></span>
    </div>
    ${m}
    ${h}
    <div class="signatures-grid">
      <div class="sig-col"><div class="sig-dots"></div><div class="sig-title">প্রস্তুতকারীর স্বাক্ষর</div></div>
      <div class="sig-col"><div class="sig-dots"></div><div class="sig-title">শ্রেণি শিক্ষকের স্বাক্ষর</div></div>
      <div class="sig-col"><div class="sig-dots"></div><div class="sig-title">পরীক্ষা কমিটির আহ্বায়কের স্বাক্ষর</div></div>
      <div class="sig-col"><div class="sig-dots"></div><div class="sig-title">প্রধান শিক্ষকের স্বাক্ষর ও সিলমোহর</div></div>
    </div>
  </div>
  <script>window.onload = function() { setTimeout(function() { window.print(); }, 450); };<\/script>
</body>
</html>`;t.document.open(),t.document.write(_),t.document.close()},_t=()=>{if(!k){W(`অনুগ্রহ করে আগে পরীক্ষা নির্বাচন করুন`,`error`);return}let e=X.length>0?s(X,re)?.subjects||[]:R?.subjects||[];if(!e.length){W(`বিষয়ভিত্তিক ফলাফল বিশ্লেষণ প্রিন্টের জন্য কোনো প্রসেসকৃত ফলাফল পাওয়া যায়নি`,`info`);return}let t=window.open(``,`_blank`);if(!t){alert(`পপ-আপ উইন্ডো ব্লক করা হয়েছে। দয়া করে ব্রাউজারের পপ-আপ অনুমোদন করুন।`),window.print();return}let n=K?K.name_bn:`পরীক্ষা`,r=G&&G&&N&&N!==`all`&&N!==`সকল বিভাগ`?`${N} বিভাগ`:`সকল বিভাগ/শাখা`,a=ht(X),o=e.map((e,t)=>`
      <tr>
        <td><b>${i(t+1)}</b></td>
        <td><b>${e.code||`—`}</b></td>
        <td style="text-align:left;padding-left:8px;"><b>${e.subject_name||`—`}</b></td>
        <td>${e.department||`সাধারণ`}</td>
        <td>${i(e.avg_marks)}</td>
        <td>${i(e.avg_percentage)}%</td>
        <td style="color:#047857;"><b>${i(e.passed)}</b></td>
        <td style="color:${Number(e.failed)>0?`#b91c1c`:`#64748b`};"><b>${i(e.failed)}</b></td>
        <td><b>${i(e.pass_rate)}%</b></td>
      </tr>
    `).join(``),c=`<!DOCTYPE html>
<html lang="bn">
<head>
  <meta charset="utf-8">
  <title>বিষয়ভিত্তিক_ফলাফল_বিশ্লেষণ_শ্রেণি_${M}_${D}.pdf</title>
  <style>
    @page { size: A4 portrait; margin: 11mm 12mm 12mm 12mm; }
    * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    body { font-family: 'SolaimanLipi', 'Kalpurush', 'Nikosh', 'Arial', sans-serif; margin: 0; padding: 0; color: #0f172a; background: #fff; font-size: 11.5px; }
    .print-container { width: 100%; max-width: 100%; margin: 0 auto; }
    .transcript-official-header { text-align: center; margin-bottom: 6px; }
    .transcript-school-name { font-size: 22px; font-weight: 900; color: #0b8050; margin: 0 0 2px 0; line-height: 1.15; }
    .transcript-school-line { font-size: 12px; color: #334155; font-weight: 600; line-height: 1.3; margin: 0; }
    .transcript-school-eiin { font-size: 11.5px; color: #0f172a; font-weight: 700; line-height: 1.3; margin: 0; }
    .marksheet-exam-title-badge { text-align: center; margin: 7px 0 9px 0; }
    .marksheet-exam-title-badge span { display: inline-block; background: #0f766e; color: #fff; padding: 5px 20px; border-radius: 9999px; font-size: 12.5px; font-weight: 800; }
    .meta-bar { display: flex; justify-content: space-between; flex-wrap: wrap; background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 5px; padding: 6px 12px; margin-bottom: 9px; font-size: 11.5px; gap: 8px; }
    .stats-bar { display: flex; justify-content: space-between; flex-wrap: wrap; gap: 8px; background: #f0fdfa; border: 1px solid #99f6e4; border-radius: 5px; padding: 6px 12px; margin-bottom: 11px; font-size: 11.5px; }
    table.sub-analysis-table { width: 100%; border-collapse: collapse; font-size: 11.5px; }
    table.sub-analysis-table th { background: #e2e8f0; color: #0f172a; font-weight: 800; border: 1px solid #94a3b8; padding: 6px 5px; text-align: center; }
    table.sub-analysis-table td { border: 1px solid #94a3b8; padding: 5.5px 5px; text-align: center; vertical-align: middle; }
    table.sub-analysis-table tr:nth-child(even) { background: #f8fafc; }
    .signatures-grid { display: flex; justify-content: space-between; margin-top: 84px; padding: 0 10px; page-break-inside: avoid; }
    .sig-col { text-align: center; width: 23%; }
    .sig-dots { border-top: 1px dashed #64748b; margin-bottom: 4px; }
    .sig-title { font-size: 11px; font-weight: 600; color: #334155; }
    .no-print-bar { position: sticky; top: 0; z-index: 1000; background: #0f172a; color: #fff; padding: 8px 14px; display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
    .no-print-bar .btn-action { border: none; padding: 6px 14px; border-radius: 5px; font-weight: 700; cursor: pointer; font-size: 12px; }
    @media print { .no-print-bar { display: none !important; } }
  </style>
</head>
<body>
  <div class="no-print-bar">
    <div><b>📊 বিষয়ভিত্তিক ফলাফল বিশ্লেষণ — PDF ও প্রিন্ট প্রিভিউ</b></div>
    <div style="display:flex;gap:8px;">
      <button type="button" class="btn-action" style="background:#0284c7;color:#fff;" onclick="window.print()">📥 PDF ডাউনলোড / সেভ করুন</button>
      <button type="button" class="btn-action" style="background:#059669;color:#fff;" onclick="window.print()">🖨️ প্রিন্ট করুন</button>
      <button type="button" class="btn-action" onclick="window.close()" style="background:#e2e8f0;color:#0f172a;">✕ বন্ধ করুন</button>
    </div>
  </div>
  <div class="print-container">
    <div class="transcript-official-header">
      <h1 class="transcript-school-name">মগড়া পালস্ ইউনিয়ন উচ্চ বিদ্যালয়</h1>
      <div class="transcript-school-line">ডাকঘর: মগড়া, উপজেলা: কালিহাতী, জেলা: টাঙ্গাইল</div>
      <div class="transcript-school-line">স্থাপিত: ১৯৪৬</div>
      <div class="transcript-school-eiin">EIIN: 114290</div>
    </div>
    <div class="marksheet-exam-title-badge"><span>📊 বিষয়ভিত্তিক ফলাফল বিশ্লেষণ — ${n}</span></div>
    <div class="meta-bar">
      <span><b>শিক্ষাবর্ষ:</b> ${i(D)}</span>
      <span><b>শ্রেণি:</b> শ্রেণি ${i(M)}</span>
      <span><b>বিভাগ/শাখা:</b> ${r}</span>
      <span><b>পরীক্ষা:</b> ${n}</span>
      <span><b>মোট বিষয়:</b> ${i(e.length)} টি</span>
      <span><b>তারিখ:</b> ${i(new Date().toLocaleDateString(`bn-BD`))}</span>
    </div>
    <div class="stats-bar">
      <span>মোট শিক্ষার্থী: <b>${i(a.total)} জন</b></span>
      <span>অংশগ্রহণকারী: <b>${i(a.present)} জন</b></span>
      <span>উত্তীর্ণ: <b style="color:#047857;">${i(a.passed)} জন</b></span>
      <span>অকৃতকার্য: <b style="color:#b91c1c;">${i(a.failed)} জন</b></span>
      <span>অনুপস্থিত: <b>${i(a.absent)} জন</b></span>
      <span>সার্বিক পাসের হার: <b>${i(a.passRateAll)}%</b></span>
    </div>
    <table class="sub-analysis-table">
      <thead>
        <tr>
          <th style="width:36px;">ক্র.</th>
          <th style="width:65px;">বিষয় কোড</th>
          <th style="text-align:left;padding-left:8px;">বিষয়ের নাম</th>
          <th style="width:85px;">বিভাগ</th>
          <th style="width:68px;">গড় নম্বর</th>
          <th style="width:65px;">গড় %</th>
          <th style="width:65px;">উত্তীর্ণ</th>
          <th style="width:65px;">অকৃতকার্য</th>
          <th style="width:85px;">পাসের হার (%)</th>
        </tr>
      </thead>
      <tbody>
        ${o}
      </tbody>
    </table>
    <div class="signatures-grid">
      <div class="sig-col"><div class="sig-dots"></div><div class="sig-title">প্রস্তুতকারীর স্বাক্ষর</div></div>
      <div class="sig-col"><div class="sig-dots"></div><div class="sig-title">শ্রেণি শিক্ষকের স্বাক্ষর</div></div>
      <div class="sig-col"><div class="sig-dots"></div><div class="sig-title">পরীক্ষা কমিটির আহ্বায়কের স্বাক্ষর</div></div>
      <div class="sig-col"><div class="sig-dots"></div><div class="sig-title">প্রধান শিক্ষকের স্বাক্ষর ও সিলমোহর</div></div>
    </div>
  </div>
  <script>window.onload = function() { setTimeout(function() { window.print(); }, 450); };<\/script>
</body>
</html>`;t.document.open(),t.document.write(c),t.document.close()},vt=()=>{let e=X.filter(e=>e.is_pass&&e.final_grade!==`F`&&e.result_status===`উত্তীর্ণ`);if(!e.length){W(`ডাউনলোড করার মতো কোনো উত্তীর্ণ শিক্ষার্থীর মেধা তালিকা নেই`,`info`);return}let t=e=>{if(e==null)return``;let t=String(e);return t.includes(`,`)||t.includes(`"`)||t.includes(`
`)||t.includes(`\r`)?`"${t.replace(/"/g,`""`)}"`:t},n=[`Merit_Rank`,`Roll`,`Student_ID`,`Student_Name`,`Department`,`Total_Marks`,`Percentage`,`GPA`,`Grade`,`Result`,`Failed_Subjects`],r=e.map((e,n)=>{let r=e.display_merit||e.dept_merit||e.merit||n+1;return[t(r),t(e.roll_no),t(e.student_id),t(e.name_bn||e.name_en),t(e.department||`সাধারণ`),t(e.total_marks),t(e.percentage),t(e.gpa),t(e.final_grade||`A+`),t(e.result_status||`উত্তীর্ণ`),t((e.failed_subjects||[]).join(`; `))].join(`,`)}),i=`﻿`+[n.join(`,`),...r].join(`\r
`),a=new Blob([i],{type:`text/csv;charset=utf-8;`}),o=URL.createObjectURL(a),s=document.createElement(`a`);s.href=o;let c=N&&N!==`all`&&N!==`সকল বিভাগ`?N:`All_Dept`;s.setAttribute(`download`,`merit_list_${M}_${c}_${D}.csv`),document.body.appendChild(s),s.click(),document.body.removeChild(s),URL.revokeObjectURL(o),W(`মেধা তালিকা CSV সফলভাবে ডাউনলোড হয়েছে! ✓`,`success`)},yt=async e=>{let t=e.target.files?.[0];if(e.target.value=``,t)try{let e=(await t.text()).replace(/^\uFEFF/,``),n=ct(e);if(n.length<2){W(`CSV ফাইলে কোনো ডেটা পাওয়া যায়নি। সঠিক ফাইল নির্বাচন করুন।`,`error`);return}let r=n[0].map(e=>(e||``).trim()),a=e=>(e||``).toLowerCase().replace(/[\u09AF][\u09BC]/g,`য়`).replace(/[\u09DF]/g,`য়`).replace(/[\u09A1][\u09BC]/g,`ড়`).replace(/[\u09A2][\u09BC]/g,`ঢ়`).replace(/ী/g,`ি`).replace(/ূ/g,`ু`).replace(/ণ/g,`ন`).replace(/[০-৯]/g,e=>`০১২৩৪৫৬৭৮৯`.indexOf(e)).replace(/[\s_\-\/\(\)\.]+/g,``),s=r.map(e=>a(e)),c=e=>{if(!e)return!1;let t=a(String(e).toLowerCase());return t.includes(`102`)||/sub(?:6|7|8|9|10)102/.test(t)?!0:t.includes(`বাংলা`)||t.includes(`bangla`)||t.includes(`ban`)?t.includes(`2nd`)||t.includes(`২য়`)||t.includes(`২`)||t.includes(`2`)||t.includes(`ii`)||t.includes(`second`):!1},l=e=>{if(!e||c(e))return!1;let t=a(String(e).toLowerCase());return t.includes(`101`)||/sub(?:6|7|8|9|10)101/.test(t)?!0:t.includes(`বাংলা`)||t.includes(`bangla`)||t.includes(`ban`)?t.includes(`1st`)||t.includes(`১ম`)||t.includes(`১`)||t.includes(`1`)||t.includes(`i`)||t.includes(`first`)||!t.includes(`2`):!1},d=e=>{if(!e)return!1;let t=String(e).toLowerCase(),n=a(t);return n.includes(`108`)||/sub(?:6|7|8|9|10)108/.test(n)?!0:n.includes(`ইংরেজি`)||n.includes(`ইংরেজী`)||n.includes(`english`)||n.includes(`eng`)?n.includes(`2nd`)||n.includes(`২য়`)||n.includes(`২`)||n.includes(`2`)||n.includes(`ii`)||n.includes(`second`):!1},f=e=>{if(!e||d(e))return!1;let t=String(e).toLowerCase(),n=a(t);return n.includes(`107`)||/sub(?:6|7|8|9|10)107/.test(n)?!0:n.includes(`ইংরেজি`)||n.includes(`ইংরেজী`)||n.includes(`english`)||n.includes(`eng`)?n.includes(`1st`)||n.includes(`১ম`)||n.includes(`১`)||n.includes(`1`)||n.includes(`i`)||n.includes(`first`)||!n.includes(`2`):!1},p={109:[`mathematics`,`math`,`generalmath`,`generalmathematics`,`গণিত`,`সাধারনগণিত`],110:[`geographyandenvironment`,`geography`,`ভুগোলওপরিবেশ`,`ভূগোলওপরিবেশ`,`ভূগোল`,`ভুগোল`],111:[`islamandmoraleducation`,`islamandmoral`,`islam`,`ইসলামওনৈতিকশিক্ষা`,`ইসলামধর্ম`],112:[`hindureligionandmoraleducation`,`hindureligion`,`hindu`,`হিন্দুধর্মওনৈতিকশিক্ষা`,`হিন্দুধর্ম`],126:[`highermathematics`,`highermath`,`উচ্চতরগণিত`],127:[`generalscience`,`বিজ্ঞানসাধারন`,`সাধারণবিজ্ঞান`,`বিজ্ঞান`],134:[`agriculturestudies`,`agriculturalstudies`,`agriculture`,`কৃষিশিক্ষা`,`কৃষি`],136:[`physics`,`পদার্থবিজ্ঞান`,`পদার্থ`],137:[`chemistry`,`রসায়ন`],138:[`biology`,`জিববিজ্ঞান`,`জীববিজ্ঞান`],140:[`civicsandcitizenship`,`civics`,`পৌরনিতিওনাগরিকতা`,`পৌরনীতিওনাগরিকতা`,`পৌরনীতি`],141:[`economics`,`econ`,`অর্থনিতি`,`অর্থনীতি`],143:[`businessentrepreneurship`,`entrepreneurship`,`ব্যবসায়উদ্যোগ`],146:[`accounting`,`হিসাববিজ্ঞান`],150:[`bangladeshandglobalstudies`,`bgs`,`বাংলাদেশওবিশ্বপরিচয়`,`বাবিপ্র`],151:[`homescience`,`গার্হস্থ্যবিজ্ঞান`,`গার্হস্থ্য`],152:[`financeandbanking`,`financebanking`,`finance`,`ফিন্যান্সওব্যাংকিং`,`ফিন্যান্স`],153:[`historyofbangladeshandworldcivilization`,`historyofbdworldciv`,`history`,`বাংলাদেশেরইতিহাসওবিশ্বসভ্যতা`,`ইতিহাস`],154:[`ict`,`informationandcommunicationtechnology`,`informationcommunicationtechnology`,`infocomtech`,`তথ্যওযোগাযোগপ্রযুক্তি`,`তথ্যপ্রযুক্তি`,`আইসিটি`]},m=(e,t,n=!1)=>{if(!e||!t)return!1;let r=String(e.code||``).replace(/[০-৯]/g,e=>`০১২৩৪৫৬৭৮৯`.indexOf(e)).trim(),o=i(r),s=String(t).toLowerCase(),u=a(s);if(!u)return!1;if(r===`101`)return l(t);if(r===`102`)return c(t);if(r===`107`)return f(t);if(r===`108`)return d(t);if(r===`109`&&(u.includes(`higher`)||u.includes(`উচ্চতর`))||r===`127`&&(u.includes(`home`)||u.includes(`গার্হস্থ্য`)||u.includes(`agri`)||u.includes(`কৃষি`)))return!1;let m=s.replace(/[০-৯]/g,e=>`০১২৩৪৫৬৭৮৯`.indexOf(e));if(r&&(RegExp(`(?:^|[^\\d])${r}(?:[^\\d]|$)`).test(m)||u.includes(r)||u.includes(o)))return!0;let h=a(e.name_bn||``),g=a(e.name_en||``);return h.length>=4&&(u.includes(h)||h.includes(u))||g.length>=4&&(u.includes(g)||g.includes(u))?!0:(p[r]||[]).some(e=>{let t=a(e);return t?t.length<=3?n?RegExp(`(?:^|[^a-z0-9\\u0980-\\u09ff])${e}(?:[^a-z0-9\\u0980-\\u09ff]|$)`,`i`).test(s)||u===t:!1:u.includes(t)||t.includes(u):!1})},ee=(e,t=null)=>{let n=e.map(e=>a(e)),r=s.findIndex((e,r)=>t&&t.has(r)?!1:n.includes(e));return r===-1?s.findIndex((e,r)=>t&&t.has(r)?!1:n.some(t=>t.length>=2&&e.includes(t))):r},v=new Set,y=e=>{let t=ee(e,v);return t!==-1&&v.add(t),t},te=y([`roll`,`রোল`,`ক্লাসরোল`,`rollno`,`roll_no`]),b=y([`studentid`,`student_id`,`স্টুডেন্টআইডি`,`শিক্ষার্থীরআইডি`,`আইডি`,`id`]),x=y([`studentname`,`শিক্ষার্থীরনাম`,`student_name`,`নাম`,`name`]),S=y([`department`,`dept`,`বিভাগ`,`শাখা`,`গ্রুপ`,`group`]),C=y([`class`,`classname`,`class_name`,`শ্রেণি`,`শ্রেণী`]),ne=y([`examname`,`exam_name`,`পরীক্ষারনাম`,`পরীক্ষা`,`exam`]),ie=y([`absent`,`অনুপস্থিত`,`abs`]),ae=y([`remarks`,`মন্তব্য`,`remark`]),T=y([`subjectcode`,`subject_code`,`বিষয়কোড`,`সাবজেক্টকোড`,`subcode`,`code`,`কোড`]),oe=y([`subjectname`,`subject_name`,`বিষয়েরনাম`,`সাবজেক্টনেম`,`বিষয়`,`subject`]);if(te===-1&&b===-1){W(`CSV ফাইলে Roll বা Student ID কলাম পাওয়া যায়নি। অনুগ্রহ করে ডাউনলোড করা টেমপ্লেট ব্যবহার করুন।`,`error`);return}let se=e=>{if(!e)return``;let t=String(e).trim().replace(/^(class|শ্রেণি|শ্রেণী)\s*/i,``).replace(/[thstndrdমষ্ঠর্থ]/gi,``).trim().replace(/[০-৯]/g,e=>`০১২৩৪৫৬৭৮৯`.indexOf(e));return[`6`,`7`,`8`,`9`,`10`].includes(t)?t:``},ce=e=>{let t=String(e||``).trim().replace(/\u09AF\u09BC/g,`য়`).toLowerCase();return!t||t===`সাধারণ`||t===`general`||t===`all`||t===`সকল বিভাগ`?``:t.includes(`মানবিক`)||t.includes(`hum`)||t.includes(`arts`)?`মানবিক`:t.includes(`ব্যবসায়`)||t.includes(`ব্যবসা`)||t.includes(`commerce`)||t.includes(`business`)||t.includes(`bstu`)||/(^|[-_.\s])bs([-_.\s]|$)/.test(t)?`ব্যবসায় শিক্ষা`:t.includes(`বিজ্ঞান`)||t.includes(`science`)||/(^|[-_.\s])sci([-_.\s]|$)/.test(t)?`বিজ্ঞান`:``},E=(t.name||``).toLowerCase(),O=``;if(C!==-1)for(let e=1;e<Math.min(n.length,15);e++){let t=se(n[e]?.[C]);if(t){O=t;break}}if(!O){let e=E.match(/(?:class[_\-\s]*)(10|9|8|7|6)(?![0-9])/i);e?O=e[1]:E.includes(`১০ম`)?O=`10`:E.includes(`৯ম`)?O=`9`:E.includes(`৮ম`)?O=`8`:E.includes(`৭ম`)?O=`7`:E.includes(`৬ষ্ঠ`)&&(O=`6`)}if(!O&&b!==-1){let e={};n.slice(1,20).forEach(t=>{let n=String(t?.[b]||``).match(/-(10|0?9|0?8|0?7|0?6)(?:-|$)/i);if(n){let t=String(Number(n[1]));e[t]=(e[t]||0)+1}});let t=Object.entries(e).sort((e,t)=>t[1]-e[1])[0];t&&(O=t[0])}let j=O||M,P=[`9`,`10`].includes(String(j)),F=k;if(!F){let e=``;if(ne!==-1&&n[1]&&n[1][ne]&&(e=n[1][ne].trim()),e){let t=e.includes(`প্রাক`),n=e.includes(`অর্ধ`),r=w.find(r=>{if(!r)return!1;let i=r.name_bn||``;return t!==i.includes(`প্রাক`)||n!==i.includes(`অর্ধ`)?!1:i===e||i.includes(e)||e.includes(i)});r&&(F=r.id,A(r.id))}!F&&w.length>0&&(F=w[0].id,A(F))}let I=``;if(P){if(S!==-1)for(let e=1;e<Math.min(n.length,15);e++){let t=ce(n[e]?.[S]);if(t){I=t;break}}if(!I&&b!==-1){let e=n.slice(1,15).map(e=>String(e?.[b]||``).toLowerCase()).join(` `);/(^|[\s_-])hum([\s_-]|$)/.test(e)?I=`মানবিক`:/(^|[\s_-])(bstu|bs|com)([\s_-]|$)/.test(e)?I=`ব্যবসায় শিক্ষা`:/(^|[\s_-])sci([\s_-]|$)/.test(e)&&(I=`বিজ্ঞান`)}I||=ce(E.replace(/সাধারণ[_\-\s]*বিজ্ঞান/g,``).replace(/গার্হস্থ্য[_\-\s]*বিজ্ঞান/g,``).replace(/তথ্য[_\-\s]*ও[_\-\s]*যোগাযোগ[_\-\s]*প্রযুক্তি/g,``)),!I&&N&&N!==`all`&&N!==`সকল বিভাগ`&&(I=N)}let ve=[];try{let e=await h(`/students?class_name=`+j+(D?`&academic_year=`+encodeURIComponent(D):``));Array.isArray(e)&&e.length&&(ve=e)}catch{}ve.length||(ve=(Array.isArray(me)?me:[]).filter(e=>e&&se(e.class_name)===String(j)));let L=re.filter(e=>!e.class_name||String(e.class_name)===String(j)),ye=e=>{if(!e)return 0;let t=(e.department||``).trim();return P&&I&&t===I?3:t===`আবশ্যিক`||t===`সাধারণ`||P&&!I?2:1},R=e=>!e||!e.length?null:[...e].sort((e,t)=>ye(t)-ye(e))[0],z=new Map;ve.forEach(e=>{e.id&&z.set(`id:${e.id.toLowerCase()}`,e),e.student_id&&z.set(`id:${e.student_id.toLowerCase()}`,e),e.student_code&&z.set(`id:${e.student_code.toLowerCase()}`,e);let t=(e.department||e.group_name||e.group||e.section||``).toLowerCase();(e.id===`stu-10-sci-37`||Number(e.roll_no)===38&&t.includes(`বিজ্ঞান`))&&(z.set(`id:stu-10-sci-38`,e),z.set(`id:stu-10-sci-37`,e),z.set(`ID:STU-10-SCI-38`,e),z.set(`ID:STU-10-SCI-37`,e));let n=(e.department||e.group_name||e.group||e.section||``).replace(/\u09AF\u09BC/g,`য়`).toLowerCase(),r=n.includes(`মানবিক`)||n.includes(`hum`)||n.includes(`arts`)?`মানবিক`:n.includes(`ব্যবসায়`)||n.includes(`ব্যবসা`)||n.includes(`com`)||n.includes(`business`)||n.includes(`bs`)?`ব্যবসায় শিক্ষা`:n.includes(`বিজ্ঞান`)||n.includes(`sci`)?`বিজ্ঞান`:``;if(e.name_bn){let t=e.name_bn.trim().toLowerCase(),i=e.name_bn.replace(/\s+/g,``).toLowerCase();z.set(`name:${t}`,e),z.set(`name_clean:${i}`,e),n&&z.set(`dept_name:${n}_${t}`,e),r&&(z.set(`dept_name:${r}_${t}`,e),z.set(`dept_name_clean:${r}_${i}`,e))}if(e.name_en){let t=e.name_en.trim().toLowerCase(),i=e.name_en.replace(/\s+/g,``).toLowerCase();z.set(`name:${t}`,e),z.set(`name_clean:${i}`,e),n&&z.set(`dept_name:${n}_${t}`,e),r&&(z.set(`dept_name:${r}_${t}`,e),z.set(`dept_name_clean:${r}_${i}`,e))}if(e.roll_no!==void 0&&e.roll_no!==null){let t=String(e.roll_no).trim(),r=String(Number(t));n&&(z.set(`dept_roll:${n}_${t}`,e),r&&r!==`NaN`&&z.set(`dept_roll:${n}_${r}`,e),n.includes(`বিজ্ঞান`)||n.includes(`sci`)?(z.set(`dept_roll:বিজ্ঞান_${t}`,e),z.set(`dept_roll:বিজ্ঞান বিভাগ_${t}`,e),z.set(`dept_roll:science_${t}`,e),z.set(`dept_roll:sci_${t}`,e),z.set(`roll_বিজ্ঞান_${t}`,e),z.set(`roll_sci_${t}`,e),z.set(`roll_বিজ্ঞান_${Number(t)}`,e),z.set(`roll_sci_${Number(t)}`,e)):n.includes(`মানবিক`)||n.includes(`hum`)||n.includes(`arts`)?(z.set(`dept_roll:মানবিক_${t}`,e),z.set(`dept_roll:মানবিক বিভাগ_${t}`,e),z.set(`dept_roll:মানবিক শাখা_${t}`,e),z.set(`dept_roll:humanities_${t}`,e),z.set(`dept_roll:arts_${t}`,e),z.set(`roll_মানবিক_${t}`,e),z.set(`roll_hum_${t}`,e),z.set(`roll_মানবিক_${Number(t)}`,e),z.set(`roll_hum_${Number(t)}`,e)):(n.includes(`ব্যবসায়`)||n.includes(`ব্যবসা`)||n.includes(`com`)||n.includes(`business`)||n.includes(`bs`))&&(z.set(`dept_roll:ব্যবসায় শিক্ষা_${t}`,e),z.set(`dept_roll:ব্যবসায় শিক্ষা বিভাগ_${t}`,e),z.set(`dept_roll:ব্যবসা শিক্ষা_${t}`,e),z.set(`dept_roll:commerce_${t}`,e),z.set(`dept_roll:business_${t}`,e),z.set(`roll_ব্যবসায় শিক্ষা_${t}`,e),z.set(`roll_bs_${t}`,e),z.set(`roll_ব্যবসায় শিক্ষা_${Number(t)}`,e),z.set(`roll_bs_${Number(t)}`,e)));let i=o({department:e.department||e.group_name});i<4&&z.set(`prio_roll:${i}_${t}`,e),z.has(`roll:${t}`)||z.set(`roll:${t}`,e),r&&r!==`NaN`&&!z.has(`roll:${r}`)&&z.set(`roll:${r}`,e)}});let be=new Map,xe=new Set([te,b,x,S,C,ne,T,oe,ie,ae].filter(e=>e!==-1));[...L].sort((e,t)=>ye(t)-ye(e)).forEach(e=>{let t=String(e.code);i(t),(e.name_bn||``).toLowerCase().replace(/[\s_\-]+/g,``),(e.name_en||``).toLowerCase().replace(/[\s_\-]+/g,``);let n=-1,o=-1,c=-1,l=-1;s.forEach((t,i)=>{if(xe.has(i)||t.includes(`grade`)||t.includes(`গ্রেড`)||t===`gpa`||t.includes(`(gp)`)||!m(e,r[i],!0))return;let s=t.includes(`practical`)||t.includes(`prac`)||t.includes(a(`ব্যবহারিক`)),u=t.includes(`mcq`)||t.includes(a(`এমসিকিউ`))||t.includes(a(`বহুনির্বাচনি`))||t.includes(a(`বহুনির্বাচনী`))||t.includes(a(`নৈর্ব্যক্তিক`)),d=t.includes(`cq`)||t.includes(`written`)||t.includes(a(`লিখিত`))||t.includes(a(`সৃজনশীল`))||t.includes(a(`রচনামূলক`))||t.includes(a(`তত্ত্বীয়`))||t.includes(a(`তত্ত্বীয়`)),f=t.includes(`total`)||t.includes(a(`মোট`));s?c=i:u?o=i:d?n=i:f?l=i:(e.mcq_max===0&&e.practical_max===0||n===-1)&&(n=i)}),n===-1&&o===-1&&c===-1&&l!==-1&&(n=l),(n!==-1||o!==-1||c!==-1)&&be.set(e.id,{sub:e,writtenIdx:n,mcqIdx:o,practicalIdx:c})});let B=[],Se=new Set,Ce=[],we=Y;if(be.size>=2){Ce=Array.from(be.values()).map(e=>e.sub.name_bn),we=Array.from(be.values())[0]?.sub||Y;for(let e=1;e<n.length;e++){let t=n[e];if(!t||!t.length||t.every(e=>!e.trim()))continue;let r=te!==-1&&t[te]?rt(t[te].trim()):``,i=b!==-1&&t[b]?t[b].trim().toLowerCase():``,a=x!==-1&&t[x]?t[x].trim().toLowerCase():``,s=a.replace(/\s+/g,``),c=(S!==-1&&t[S]?t[S].trim().toLowerCase():``)||(I&&I!==`all`&&I!==`সকল বিভাগ`?I.toLowerCase():``);if(i.includes(`-hum-`)||i.includes(`hum`)?c=`মানবিক`:i.includes(`-sci-`)||i.includes(`sci`)?c=`বিজ্ঞান`:(i.includes(`-bs-`)||i.includes(`bs`))&&(c=`ব্যবসায় শিক্ষা`),!c&&a){let e=z.get(`name:${a}`)||z.get(`name_clean:${s}`);e&&e.department&&(c=e.department.toLowerCase())}let l=``;c.includes(`বিজ্ঞান`)||c.includes(`sci`)||i.includes(`-sci-`)?l=`বিজ্ঞান`:c.includes(`মানবিক`)||c.includes(`hum`)||c.includes(`arts`)||i.includes(`-hum-`)?l=`মানবিক`:(c.includes(`ব্যবসায়`)||c.includes(`ব্যবসা`)||c.includes(`com`)||c.includes(`bs`)||i.includes(`-bs-`))&&(l=`ব্যবসায় শিক্ষা`);let u=l?o({department:l}):c?o({department:c}):99,d=i&&z.get(`id:${i}`)||a&&l&&z.get(`dept_name:${l}_${a}`)||r&&l&&(z.get(`roll_${l}_${r}`)||z.get(`roll_${l}_${Number(r)}`))||r&&c&&z.get(`dept_roll:${c}_${r}`)||i&&z.get(`id:${i.replace(/-/g,``)}`)||a&&z.get(`name:${a}`)||s&&z.get(`name_clean:${s}`)||r&&u<4&&z.get(`prio_roll:${u}_${r}`)||!l&&r&&z.get(`roll:${r}`);if(!d)continue;Se.add(d.id);let f=ie!==-1&&t[ie]?t[ie].trim().toLowerCase():``,p=[`yes`,`হ্যাঁ`,`1`,`true`,`abs`,`absent`,`অনুপস্থিত`,`অনু`].some(e=>f.includes(e)),m=ae!==-1&&t[ae]?t[ae].trim():``;be.forEach(({sub:e,writtenIdx:n,mcqIdx:i,practicalIdx:a})=>{let o=n!==-1&&t[n]!==void 0?String(t[n]).trim().toLowerCase():``,s=p||o.includes(`অনু`)||o.includes(`অনুপস্থিত`)||o.includes(`abs`),u=n!==-1&&t[n]!==void 0?rt(t[n]):``,f=i!==-1&&t[i]!==void 0?rt(t[i]):``,h=a!==-1&&t[a]!==void 0?rt(t[a]):``;if(e.written_max===0&&e.mcq_max>0){if(u!==``&&(f===``||f==null)){let t=parseFloat(u)||0;if(h!==``&&h!=null)f=String(Math.min(t,e.mcq_max)),u=`0`;else if(t>e.mcq_max){let n=e.practical_max>0?Math.min(e.practical_max,25):0,r=Math.min(e.mcq_max,Math.max(0,t-n));f=String(r),h=String(t-r),u=`0`}else f=String(t),u=`0`}else u!==``&&(h===``||h==null)&&f!==``&&(h=String(Math.min(parseFloat(u)||0,e.practical_max||0)),u=`0`)}u!==``&&e.written_max>0&&parseFloat(u)>e.written_max&&(u=String(e.written_max)),f!==``&&e.mcq_max>0&&parseFloat(f)>e.mcq_max&&(f=String(e.mcq_max)),h!==``&&e.practical_max>0&&parseFloat(h)>e.practical_max&&(h=String(e.practical_max)),(u!==``||f!==``||h!==``||s)&&B.push({exam_id:F,class_name:j,student_id:d.id,student_code:d.student_id||d.id,roll_no:d.roll_no!==void 0&&d.roll_no!==null?d.roll_no:r,department:d.department||c||l||(P?`মানবিক`:`সাধারণ`),subject_id:e.id,subject_code:e.code,written:s?0:u,mcq:s?0:f,practical:s?0:h,absent:s,remarks:m})})}}else{let e=T,t=oe,i=null;if(e===-1&&t===-1&&E){let e=E.replace(/[০-৯]/g,e=>`০১২৩৪৫৬৭৮৯`.indexOf(e));if(a(e),c(e)?i=R(L.filter(e=>String(e.code)===`102`)):l(e)?i=R(L.filter(e=>String(e.code)===`101`)):d(e)?i=R(L.filter(e=>String(e.code)===`108`)):f(e)&&(i=R(L.filter(e=>String(e.code)===`107`))),!i){let t=L.filter(t=>{let n=String(t.code||``).trim();return n.length>=3&&RegExp(`(?:^|[^\\d])${n}(?:[^\\d]|$)`).test(e)});t.length&&(i=R(t))}if(!i){let t=L.filter(t=>m(t,e,!0));t.length&&(i=R(t))}}let u=Y?.code?L.filter(e=>String(e.code)===String(Y.code)):[],p=Y&&String(Y.class_name)===String(j)&&(!P||!I||!Y.department||[`আবশ্যিক`,`সাধারণ`,I].includes(Y.department))?Y:R(u)||L[0]||Y,h=i||p,g=[`english`,`english1`,`english2`,`english1st`,`english2nd`,`eng`,`eng1`,`eng2`,`ইংরেজি`,`ইংরেজী`,`ইংরেজি১ম`,`ইংরেজি২য়`,`ইংরেজী১ম`,`ইংরেজী২য়`,`ইংরেজি১মপত্র`,`ইংরেজি২য়পত্র`,`ইংরেজী১মপত্র`,`ইংরেজী২য়পত্র`,`107`,`108`,`sub10107`,`sub10108`],_=new Set(v),y=ee([`mcq`,`এমসিকিউ`,`বহুনির্বাচনি`,`বহুনির্বাচনী`,`নৈর্ব্যক্তিক`,`নৈর্ব্যক্তিক_নম্বর`,`objective`],_);y!==-1&&_.add(y);let w=ee([`practical`,`ব্যবহারিক`,`ব্যবহারিক_নম্বর`,`prac`],_);w!==-1&&_.add(w);let se=ee([`writtencq`,`written`,`cq`,`লিখিত`,`সৃজনশীল`,`রচনামূলক`,`বর্ণনামূলক`,`তত্ত্বীয়`,`তত্ত্বীয়`,`theory`,`sub1`,`mark`,`marks`,`নম্বর`,`প্রাপ্তনম্বর`,`প্রাপ্ত_নম্বর`,`obttotal`,`total`,...g],_);if(se===-1&&h){let i=s.findIndex((n,i)=>i===te||i===b||i===x||i===S||i===C||i===e||i===t||i===y||i===w?!1:m(h,r[i],!0));if(i!==-1)se=i;else if(y===-1&&w===-1){let r=s.findIndex((r,i)=>i===te||i===b||i===x||i===S||i===C||i===e||i===t||i===ne||i===ie||i===ae?!1:n.slice(1,5).some(e=>e[i]&&!isNaN(parseFloat(rt(e[i])))));r!==-1&&(se=r)}}let ce=new Set;for(let r=1;r<n.length;r++){let i=n[r];if(!i||!i.length||i.every(e=>!e.trim()))continue;let a=h,s=(e!==-1&&i[e]?String(i[e]).trim():``).replace(/[০-৯]/g,e=>`০১২৩৪৫৬৭৮৯`.indexOf(e)).trim(),c=t!==-1&&i[t]?String(i[t]).trim():``;if(s){let e=R(L.filter(e=>String(e.code)===s||String(e.code).replace(/[০-৯]/g,e=>`০১২৩৪৫৬৭৮৯`.indexOf(e))===s))||R(re.filter(e=>(String(e.code)===s||String(e.code).replace(/[০-৯]/g,e=>`০১২৩৪৫৬৭৮৯`.indexOf(e))===s)&&String(e.class_name)===j));e&&(a=e)}else if(c){let e=R(L.filter(e=>m(e,c,!0)));e&&(a=e)}if(a||=h||Y,!a)continue;ce.add(a.id);let l=te!==-1&&i[te]?rt(i[te].trim()):``,u=b!==-1&&i[b]?i[b].trim().toLowerCase():``,d=x!==-1&&i[x]?i[x].trim().toLowerCase():``,f=d.replace(/\s+/g,``),p=S!==-1&&i[S]?i[S].trim().toLowerCase():``;if(u.includes(`-hum-`)||u.includes(`hum`)?p=`মানবিক`:u.includes(`-sci-`)||u.includes(`sci`)?p=`বিজ্ঞান`:(u.includes(`-bs-`)||u.includes(`bs`))&&(p=`ব্যবসায় শিক্ষা`),!p&&d){let e=z.get(`name:${d}`)||z.get(`name_clean:${f}`);e&&e.department&&(p=e.department.toLowerCase())}if(!p&&a?.department&&![`আবশ্যিক`,`সাধারণ`].includes(a.department)&&(p=a.department.toLowerCase()),P&&!p&&a?.code){let e=String(a.code);[`136`,`137`,`138`,`126`].includes(e)?p=`বিজ্ঞান`:[`146`,`152`,`143`].includes(e)?p=`ব্যবসায় শিক্ষা`:[`153`,`110`,`141`,`140`,`151`].includes(e)&&(p=`মানবিক`)}!p&&I&&I!==`all`&&I!==`সকল বিভাগ`&&(p=I.toLowerCase());let g=p.replace(/\u09AF\u09BC/g,`য়`),_=``;g.includes(`বিজ্ঞান`)||g.includes(`sci`)||u.includes(`-sci-`)?_=`বিজ্ঞান`:g.includes(`মানবিক`)||g.includes(`hum`)||g.includes(`arts`)||u.includes(`-hum-`)?_=`মানবিক`:(g.includes(`ব্যবসায়`)||g.includes(`ব্যবসা`)||g.includes(`business`)||g.includes(`com`)||g.includes(`bs`)||u.includes(`-bs-`))&&(_=`ব্যবসায় শিক্ষা`);let ee=_?o({department:_}):g?o({department:g}):99,v=u&&z.get(`id:${u}`)||d&&_&&z.get(`dept_name:${_}_${d}`)||f&&_&&z.get(`dept_name_clean:${_}_${f}`)||l&&_&&(z.get(`roll_${_}_${l}`)||z.get(`roll_${_}_${Number(l)}`))||l&&g&&z.get(`dept_roll:${g}_${l}`)||u&&z.get(`id:${u.replace(/-/g,``)}`)||l&&ee<4&&z.get(`prio_roll:${ee}_${l}`)||d&&z.get(`name:${d}`)||f&&z.get(`name_clean:${f}`)||!_&&l&&z.get(`roll:${l}`);if(!v)continue;Se.add(v.id);let C=ie!==-1&&i[ie]?i[ie].trim().toLowerCase():``,ne=se!==-1&&i[se]!==void 0?String(i[se]).trim().toLowerCase():``,T=[`yes`,`হ্যাঁ`,`1`,`true`,`abs`,`absent`,`অনুপস্থিত`,`অনু`].some(e=>C.includes(e))||ne.includes(`অনু`)||ne.includes(`অনুপস্থিত`)||ne.includes(`abs`),oe=ae!==-1&&i[ae]?i[ae].trim():``,E=T?`0`:se!==-1&&i[se]!==void 0?rt(i[se]):``,D=T?`0`:y!==-1&&i[y]!==void 0?rt(i[y]):``,O=T?`0`:w!==-1&&i[w]!==void 0?rt(i[w]):``,k=Number(a.written_max)||0,A=Number(a.mcq_max)||0,le=Number(a.practical_max)||0;if(!T&&k===0&&A>0){let e=parseFloat(E)||0;if(E!==``&&e>0&&(D===``||D==null)){if(O!==``&&O!=null)D=String(Math.min(e,A)),E=`0`;else if(e>A){let t=Math.min(A,Math.max(0,e-(le>0?Math.min(le,25):0)));D=String(t),O=String(e-t),E=`0`}else D=String(e),E=`0`}else E!==``&&e>0&&(O===``||O==null)&&D!==``&&(O=String(Math.min(e,le)),E=`0`)}E!==``&&k>0&&parseFloat(E)>k&&(E=String(k)),D!==``&&A>0&&parseFloat(D)>A&&(D=String(A)),O!==``&&le>0&&parseFloat(O)>le&&(O=String(le)),B.push({exam_id:F,class_name:j,student_id:v.id,student_code:v.student_id||v.id,roll_no:v.roll_no!==void 0&&v.roll_no!==null?v.roll_no:l,department:v.department||p||_||(P?`মানবিক`:`সাধারণ`),subject_id:a.id,subject_code:a.code,written:T?0:E,mcq:T?0:D,practical:T?0:O,absent:T,remarks:oe,updated_at:new Date().toISOString()})}let D=Array.from(ce);if(Ce=D.map(e=>L.find(t=>t.id===e)?.name_bn||``).filter(Boolean),D.length===1){let e=L.find(e=>e.id===D[0]);e&&(we=e)}}if(!B.length||Se.size===0){W(`CSV ফাইলের রোলের সাথে বর্তমান শ্রেণির কোনো শিক্ষার্থীর রোল বা আইডি মেলেনি। সঠিক শ্রেণির CSV আপলোড করুন।`,`error`);return}await h(`/marks/bulk`,{method:`POST`,body:JSON.stringify({exam_id:F,records:B})}),k&&String(k)!==String(F)&&await h(`/marks/bulk`,{method:`POST`,body:JSON.stringify({exam_id:k,records:B.map(e=>({...e,exam_id:k}))})});let Te=await h(`/results/process`,{method:`POST`,body:JSON.stringify({exam_id:F,class_name:j})});k&&String(k)!==String(F)&&await h(`/results/process`,{method:`POST`,body:JSON.stringify({exam_id:k,class_name:j})}),Array.isArray(Te.summary)&&_e(Te.summary);let V=we||Y,H=P&&I||`all`,Ee=ve.filter(e=>!(V&&!_(V,e)||P&&I&&I!==`all`&&I!==`সকল বিভাগ`&&!g(e,I))),U=u(Ee),De=new Map;if(B.forEach(e=>{if(V&&String(e.subject_code)!==String(V.code)&&String(e.subject_id)!==String(V.id))return;let t=String(e.student_id).toLowerCase();De.set(t,e),e.student_code&&De.set(String(e.student_code).toLowerCase(),e)}),(String(j)!==String(M)||String(H)!==String(N)||V&&String(V.id)!==String(fe))&&(le.current=!0,String(j)!==String(M)&&ue(j),String(H)!==String(N)&&de(H),V&&String(V.id)!==String(fe)&&pe(V.id)),he(U),V){let e=U.map(e=>{let t=String(e.id||``).toLowerCase(),n=String(e.student_id||e.id||``).toLowerCase(),r=De.get(t)||De.get(n)||{};return{student_id:e.id,student_code:e.student_id||e.id||`STU-`+e.roll_no,roll_no:e.roll_no!==void 0&&e.roll_no!==null?e.roll_no:``,name_bn:e.name_bn||e.name_en||``,department:e.department||e.group_name||e.group||`সাধারণ`,subject_id:V.id,subject_code:V.code,written:r.written!==null&&r.written!==void 0?r.written:``,mcq:r.mcq!==null&&r.mcq!==void 0?r.mcq:``,practical:r.practical!==null&&r.practical!==void 0?r.practical:``,absent:!!r.absent,remarks:r.remarks||``}});ge(e)}await xt(!0,j,F);let Oe=Ce.length>1?`${i(Ce.length)}টি বিষয় (${Ce.slice(0,3).join(`, `)}${Ce.length>3?`...`:``})`:`"${V?.name_bn||Ce[0]||`বিষয়`}"`;W(`🎉 অভিনন্দন! CSV ফাইল থেকে ${Oe} এর ${i(Se.size)} জন শিক্ষার্থীর নম্বর সফলভাবে সেভ ও মাস্টার শিটে প্রসেস করা হয়েছে! ✓`,`success`)}catch(e){console.error(`CSV import error:`,e),W(`CSV ফাইল আপলোড ব্যর্থ: `+e.message,`error`)}},bt=async()=>{if(!k){W(`অনুগ্রহ করে আগে পরীক্ষা নির্বাচন করুন`,`error`);return}try{let e=await h(`/results/process`,{method:`POST`,body:JSON.stringify({exam_id:k,class_name:M})}),t=Array.isArray(e.summary)?e.summary:[];_e(t);let n=await h(`/results/analysis?exam_id=${k}&class_name=${M}&force=1`);z(n),W(`ফলাফল প্রসেসিং সফল! শ্রেণি ${i(M)} এর ${i(e.count)} জন শিক্ষার্থীর গ্রেড ও মেধা তালিকা প্রস্তুত।`,`success`)}catch(e){W(`ফলাফল প্রসেসিং ব্যর্থ: `+e.message,`error`)}},xt=async(e=!1,t=M,n=k)=>{let r=n||k,i=t||M;if(r)try{if(e){let e=await h(`/results/process`,{method:`POST`,body:JSON.stringify({exam_id:r,class_name:i})});Array.isArray(e.summary)&&_e(e.summary)}else{let e=await h(`/results/summary?exam_id=${r}&class_name=${i}&force=1`);if(Array.isArray(e)&&e.length)_e(e);else{let e=await h(`/results/process`,{method:`POST`,body:JSON.stringify({exam_id:r,class_name:i})});Array.isArray(e.summary)&&_e(e.summary)}}let t=await h(`/results/analysis?exam_id=${r}&class_name=${i}&force=1`);z(t)}catch(e){console.warn(`Load processed results warning:`,e)}};(0,f.useEffect)(()=>{[`merit`,`failed_list`,`tabulation`,`marksheet`,`analysis`,`processing`].includes(b)&&k&&xt(!0)},[b,k,M,N,I]),(0,f.useEffect)(()=>{ye(0)},[N,M,k]);let X=(0,f.useMemo)(()=>{let e=G&&N&&N!==`all`&&N!==`সকল বিভাগ`,t=F;e&&(t=F.filter(e=>g(e.student||e,N)));let n=t.map(e=>({...e}));if(e){let e=n.filter(e=>e.is_pass),t=n.filter(e=>!e.is_pass);e.sort((e,t)=>{let n=Number(t.gpa)-Number(e.gpa);if(Math.abs(n)>.001)return n;let r=(Number(t.total_marks)||0)-(Number(e.total_marks)||0);return r===0?(Number(e.roll_no)||0)-(Number(t.roll_no)||0):r}),t.sort((e,t)=>{let n=(Number(t.total_marks)||0)-(Number(e.total_marks)||0);return n===0?(Number(e.roll_no)||0)-(Number(t.roll_no)||0):n});let r=1;return e.forEach(e=>{e.dept_merit=r,e.display_merit=r,e.dept_total=n.length,r++}),t.forEach(e=>{e.dept_merit=null,e.display_merit=null,e.dept_total=n.length}),[...e,...t]}{let e=1;return n.forEach(t=>{t.is_pass?(t.display_merit=t.merit||e,t.dept_merit=t.merit||e,e++):(t.display_merit=null,t.dept_merit=null)}),n}},[F,G,N]),St=(0,f.useMemo)(()=>[...X].sort((e,t)=>{let n=Number(e.roll_no)||0,r=Number(t.roll_no)||0;return n===r?(e.student_id||``).localeCompare(t.student_id||``):n-r}),[X]),Ct=(0,f.useMemo)(()=>X.filter(e=>e.is_pass&&e.final_grade!==`F`&&e.result_status===`উত্তীর্ণ`),[X]),wt=e=>{if(!e)return[];if(Array.isArray(e.subjects)&&e.subjects.length>0){let t=e.subjects.filter(e=>!e.is_pass||e.letter_grade===`F`);if(t.length>0){let e=new Set,n=[];return t.forEach(t=>{if(t.is_combined&&t.combined_title){if(e.has(t.combined_title))return;e.add(t.combined_title),n.push({name:t.combined_title,code:t.code,total:t.combined_total!==null&&t.combined_total!==void 0?t.combined_total:t.total,grade:t.letter_grade||`F`,written:t.written,mcq:t.mcq,practical:t.practical,reason:t.fail_reason||``})}else n.push({name:t.subject_name||t.name_bn||t.code,code:t.code,total:t.total!==null&&t.total!==void 0?t.total:``,grade:t.letter_grade||`F`,written:t.written,mcq:t.mcq,practical:t.practical,reason:t.fail_reason||``})}),n}}return Array.isArray(e.failed_subjects)&&e.failed_subjects.length>0?e.failed_subjects.map(e=>({name:e,total:``,grade:`F`,reason:``})):[]},Tt=(0,f.useMemo)(()=>(X||[]).some(e=>Number(e.total_marks||0)>0),[X]),Et=e=>e?!!(e.is_all_absent===!0||Array.isArray(e.subjects)&&e.subjects.length>0&&Number(e.total_marks||0)===0&&(e.subjects.every(e=>e.absent===!0)||!e.is_pass&&Tt)):!1,Dt=e=>{if(!e)return 0;let t=wt(e);return t.length>0?t.length:typeof e.failed_count==`number`&&e.failed_count>0?e.failed_count:Array.isArray(e.failed_subjects)&&e.failed_subjects.length>0?e.failed_subjects.length:+(!e.is_pass||e.final_grade===`F`||e.result_status!==`উত্তীর্ণ`)},Ot=(0,f.useMemo)(()=>X.filter(e=>(!e.is_pass||e.final_grade===`F`||e.result_status!==`উত্তীর্ণ`)&&Et(e)).sort((e,t)=>{let n=Number(e.roll_no)||0,r=Number(t.roll_no)||0;return n===r?(e.student_id||``).localeCompare(t.student_id||``):n-r}),[X]),Z=(0,f.useMemo)(()=>{let e=X.filter(e=>(!e.is_pass||e.final_grade===`F`||e.result_status!==`উত্তীর্ণ`)&&!Et(e)).sort((e,t)=>{let n=Dt(e)-Dt(t);if(n!==0)return n;let r=(Number(t.total_marks)||0)-(Number(e.total_marks)||0);if(r!==0)return r;let i=Number(e.roll_no)||0,a=Number(t.roll_no)||0;return i===a?(e.student_id||``).localeCompare(t.student_id||``):i-a}),t={};return e.map(e=>{let n=Dt(e);return t[n]=(t[n]||0)+1,{...e,_fail_count_val:n,tier_serial:t[n]}})},[X,Tt]),Q=(0,f.useMemo)(()=>{let e={c1:0,c2:0,c3:0,c4:0,c5:0,c6Plus:0,cAllAbsent:Ot.length};return Z.forEach(t=>{let n=Dt(t);n===1?e.c1++:n===2?e.c2++:n===3?e.c3++:n===4?e.c4++:n===5?e.c5++:n>=6&&e.c6Plus++}),e},[Z,Ot]),kt=e=>{if(e===`all_absent`)return Ot;if([`1`,`2`,`3`,`4`,`5`].includes(String(e))){let t=Number(e);return Z.filter(e=>Dt(e)===t)}return e===`6+`?Z.filter(e=>Dt(e)>=6).sort((e,t)=>{let n=(Number(t.total_marks)||0)-(Number(e.total_marks)||0);return n===0?(Number(e.roll_no)||0)-(Number(t.roll_no)||0):n}):Z},At=(0,f.useMemo)(()=>kt(H),[Z,Ot,H]),$=(0,f.useMemo)(()=>{if(!X.length)return null;let e=Math.max(0,Math.min(L,X.length-1));return X[e]},[X,L]),jt={101:`BANGLA-I`,102:`BANGLA-II`,107:`ENGLISH-I`,108:`ENGLISH-II`,109:`MATHEMATICS`,110:`GEOGRAPHY AND ENVIRONMENT`,111:`ISLAM AND MORAL EDUCATION`,112:`HINDU RELIGION AND MORAL EDUCATION`,113:`BUDDHIST RELIGION AND MORAL EDUCATION`,114:`CHRISTIAN RELIGION AND MORAL EDUCATION`,126:`HIGHER MATHEMATICS`,127:`GENERAL SCIENCE`,134:`AGRICULTURE STUDIES`,136:`PHYSICS`,137:`CHEMISTRY`,138:`BIOLOGY`,140:`CIVICS AND CITIZENSHIP`,141:`ECONOMICS`,142:`CIVICS AND CITIZENSHIP`,143:`BUSINESS ENTREPRENEURSHIP`,146:`ACCOUNTING`,147:`FINANCE AND BANKING`,150:`BANGLADESH AND GLOBAL STUDIES`,151:`HOME SCIENCE`,152:`FINANCE AND BANKING`,153:`HISTORY OF BANGLADESH AND WORLD CIVILIZATION`,154:`INFORMATION AND COMMUNICATION TECHNOLOGY`},Mt=e=>{if(!e)return``;let t=String(e.code||``).trim().replace(/[০-৯]/g,e=>`০১২৩৪৫৬৭৮৯`.indexOf(e));return jt[t]?jt[t]:e.name_en&&e.name_en.trim()?e.name_en.trim().toUpperCase():e.name_bn||``},Nt=e=>{if(!e?.subjects)return[];let t=[...e.subjects],n=t.some(e=>String(e.code)===`126`),r=t.some(e=>String(e.code)===`134`);if(n&&r){let n=t.find(e=>String(e.code)===`126`),r=t.find(e=>String(e.code)===`134`),i=e.student||e,a=(i.fourth_subject||i.fourth_subject_code||i.optional_subject||``).toString().toLowerCase(),o=`126`;if(a.includes(`134`)||a.includes(`কৃষি`))o=`134`;else if(a.includes(`126`)||a.includes(`উচ্চতর`)||a.includes(`গণিত`))o=`126`;else{let e=!n?.absent&&(Number(n?.total)>0||Number(n?.written)>0||Number(n?.mcq)>0||Number(n?.practical)>0);o=!r?.absent&&(Number(r?.total)>0||Number(r?.written)>0||Number(r?.mcq)>0||Number(r?.practical)>0)&&!e?`134`:`126`}t=t.filter(e=>{let t=String(e.code);return t===`126`||t===`134`?t===o:!0})}let i=t.some(e=>String(e.code)===`151`);if(r&&i){let n=t.find(e=>String(e.code)===`134`),r=t.find(e=>String(e.code)===`151`),i=e.student||e,a=(i.fourth_subject||i.fourth_subject_code||i.optional_subject||``).toString().toLowerCase(),o=`134`;if(a.includes(`151`)||a.includes(`গার্হস্থ্য`)||a.includes(`home`))o=`151`;else{let e=!n?.absent&&(Number(n?.total)>0||Number(n?.written)>0||Number(n?.mcq)>0||Number(n?.practical)>0);o=!r?.absent&&(Number(r?.total)>0||Number(r?.written)>0||Number(r?.mcq)>0||Number(r?.practical)>0)&&!e?`151`:`134`}t=t.filter(e=>{let t=String(e.code);return t===`134`||t===`151`?t===o:!0})}let a=(e.department||e.student?.department||``).toLowerCase();return(a.includes(`মানবিক`)||a.includes(`humanities`)||a.includes(`arts`)||a.includes(`আর্টস`))&&(t=t.filter(e=>String(e.code)!==`140`||!e.absent&&(Number(e.total)>0||Number(e.written)>0||Number(e.mcq)>0||Number(e.practical)>0))),t.sort((e,t)=>e.is_optional&&!t.is_optional?1:!e.is_optional&&t.is_optional?-1:(Number(String(e.code||``).replace(/[০-৯]/g,e=>`০১২৩৪৫৬৭৮৯`.indexOf(e)))||999)-(Number(String(t.code||``).replace(/[০-৯]/g,e=>`০১২৩৪৫৬৭৮৯`.indexOf(e)))||999))},Pt=(0,f.useMemo)(()=>Nt($),[$]),Ft=Pt.some(e=>String(e.code)===`101`)&&Pt.some(e=>String(e.code)===`102`),It=Pt.some(e=>String(e.code)===`107`)&&Pt.some(e=>String(e.code)===`108`),Lt=Pt.find(e=>String(e.code)===`101`),Rt=Pt.find(e=>String(e.code)===`102`),zt=(Lt&&!Lt.absent?Number(Lt.total||0):0)+(Rt&&!Rt.absent?Number(Rt.total||0):0),Bt=Pt.find(e=>String(e.code)===`107`),Vt=Pt.find(e=>String(e.code)===`108`),Ht=(Bt&&!Bt.absent?Number(Bt.total||0):0)+(Vt&&!Vt.absent?Number(Vt.total||0):0),Ut=e=>{if(!e)return``;let t=Nt(e),n=t.some(e=>String(e.code)===`101`)&&t.some(e=>String(e.code)===`102`),r=t.some(e=>String(e.code)===`107`)&&t.some(e=>String(e.code)===`108`),a=t.find(e=>String(e.code)===`101`),o=t.find(e=>String(e.code)===`102`),s=(a&&!a.absent?Number(a.total||0):0)+(o&&!o.absent?Number(o.total||0):0),c=t.find(e=>String(e.code)===`107`),l=t.find(e=>String(e.code)===`108`),u=(c&&!c.absent?Number(c.total||0):0)+(l&&!l.absent?Number(l.total||0):0),d=t.map(e=>{let t=String(e.code||``);if(t===`101`)return`
          <tr>
            <td><b>101</b></td>
            <td class="text-left"><b>BANGLA-I</b></td>
            <td>${e.absent?`অনুপস্থিত`:e.written!==``&&e.written!==null&&e.written!==void 0?e.written:0}</td>
            <td>${e.mcq_max>0?e.absent?`অনুপস্থিত`:e.mcq!==``&&e.mcq!==null&&e.mcq!==void 0?e.mcq:0:`—`}</td>
            <td rowspan="${n?2:1}">—</td>
            <td rowspan="${n?2:1}"><b>${n?s:e.absent?0:e.total}</b></td>
            <td rowspan="${n?2:1}" class="transcript-grade-cell">
              <div class="grade-letter">${e.letter_grade||`F`}</div>
              <div class="grade-gp">GP ${Number(e.gp||0).toFixed(2)}</div>
            </td>
          </tr>
        `;if(t===`102`)return`
          <tr>
            <td><b>102</b></td>
            <td class="text-left"><b>BANGLA-II</b></td>
            <td>${e.absent?`অনুপস্থিত`:e.written!==``&&e.written!==null&&e.written!==void 0?e.written:0}</td>
            <td>${e.mcq_max>0?e.absent?`অনুপস্থিত`:e.mcq!==``&&e.mcq!==null&&e.mcq!==void 0?e.mcq:0:`—`}</td>
            ${n?``:`
              <td>—</td>
              <td><b>${e.absent?0:e.total}</b></td>
              <td class="transcript-grade-cell">
                <div class="grade-letter">${e.letter_grade||`F`}</div>
                <div class="grade-gp">GP ${Number(e.gp||0).toFixed(2)}</div>
              </td>
            `}
          </tr>
        `;if(t===`107`)return`
          <tr>
            <td><b>107</b></td>
            <td class="text-left"><b>ENGLISH-I</b></td>
            <td>${e.absent?`অনুপস্থিত`:e.written!==``&&e.written!==null&&e.written!==void 0?e.written:e.total}</td>
            <td rowspan="${r?2:1}">—</td>
            <td rowspan="${r?2:1}">—</td>
            <td rowspan="${r?2:1}"><b>${r?u:e.absent?0:e.total}</b></td>
            <td rowspan="${r?2:1}" class="transcript-grade-cell">
              <div class="grade-letter">${e.letter_grade||`F`}</div>
              <div class="grade-gp">GP ${Number(e.gp||0).toFixed(2)}</div>
            </td>
          </tr>
        `;if(t===`108`)return`
          <tr>
            <td><b>108</b></td>
            <td class="text-left"><b>ENGLISH-II</b></td>
            <td>${e.absent?`অনুপস্থিত`:e.written!==``&&e.written!==null&&e.written!==void 0?e.written:e.total}</td>
            ${r?``:`
              <td>—</td>
              <td>—</td>
              <td><b>${e.absent?0:e.total}</b></td>
              <td class="transcript-grade-cell">
                <div class="grade-letter">${e.letter_grade||`F`}</div>
                <div class="grade-gp">GP ${Number(e.gp||0).toFixed(2)}</div>
              </td>
            `}
          </tr>
        `;let i=!!e.absent,a=i?`অনুপস্থিত`:e.written_max>0?e.written!==``&&e.written!==null&&e.written!==void 0?e.written:0:`—`,o=i?`অনুপস্থিত`:e.mcq_max>0?e.mcq!==``&&e.mcq!==null&&e.mcq!==void 0?e.mcq:0:`—`,c=i?`—`:e.practical_max>0?e.practical!==``&&e.practical!==null&&e.practical!==void 0?e.practical:0:`—`;return`
        <tr>
          <td><b>${e.code}</b></td>
          <td class="text-left"><b>${Mt(e)}</b></td>
          <td>${a}</td>
          <td>${o}</td>
          <td>${c}</td>
          <td><b>${i?0:e.total}</b></td>
          <td class="transcript-grade-cell">
            <div class="grade-letter">${e.letter_grade||`F`}</div>
            <div class="grade-gp">GP ${Number(e.gp||0).toFixed(2)}</div>
          </td>
        </tr>
      `}).join(``);return`
      <div class="official-marksheet-wrapper">
        <div class="transcript-top-content">
          <div class="transcript-official-header">
            <h1 class="transcript-school-name">মগড়া পালস্ ইউনিয়ন উচ্চ বিদ্যালয়</h1>
            <div class="transcript-school-line">ডাকঘর: মগড়া, উপজেলা: কালিহাতী, জেলা: টাঙ্গাইল</div>
            <div class="transcript-school-line">স্থাপিত: ১৯৪৬</div>
            <div class="transcript-school-eiin">EIIN: 114290</div>
          </div>

          <div class="marksheet-exam-title-badge">
            <span>${Ze}</span>
          </div>

          <div class="marksheet-top-info-grid">
            <div class="marksheet-student-card">
              <div class="info-row"><b>শিক্ষার্থীর নাম:</b> ${e.name_bn} ${e.name_en?`(${e.name_en.toUpperCase()})`:``}</div>
              <div class="info-row"><b>Student ID:</b> ${e.student_id} | <b>রোল নম্বর:</b> ${i(e.roll_no)}</div>
              <div class="info-row"><b>শ্রেণি:</b> শ্রেণি ${i(M)} | <b>শাখা:</b> ${e.section||(G?`বিজ্ঞান বিভাগ`:`A`)}</div>
              <div class="info-row"><b>বিভাগ / গ্রুপ:</b> ${e.department||(G?`বিজ্ঞান`:`সাধারণ`)}</div>
            </div>
            <div class="marksheet-student-card">
              <div class="info-row"><b>পিতার নাম:</b> ${e.student?.father_name||e.father_name||`মুহাম্মদ আবুবকর সিদ্দিক`}</div>
              <div class="info-row"><b>মাতার নাম:</b> ${e.student?.mother_name||e.mother_name||`তাহমিনা`}</div>
              <div class="info-row"><b>শিক্ষাবর্ষ:</b> ${i(D)} খ্রি.</div>
              <div class="info-row"><b>পরীক্ষার নাম:</b> ${K?K.name_bn:q?`নির্বাচনী পরীক্ষা`:`অর্ধ-বার্ষিক পরীক্ষা`}</div>
            </div>
          </div>

          <table class="marksheet-subjects-table marksheet-board-table">
            <thead>
              <tr>
                <th rowspan="2" style="width: 75px;">Subject Code</th>
                <th rowspan="2" style="text-align: center;">Subject Name</th>
                <th colspan="4">Marks</th>
                <th rowspan="2" style="width: 80px;">Grade</th>
              </tr>
              <tr>
                <th style="width: 75px;">CQ/Theory</th>
                <th style="width: 65px;">MCQ</th>
                <th style="width: 65px;">Practical</th>
                <th style="width: 70px;">Total</th>
              </tr>
            </thead>
            <tbody>
              ${d}
            </tbody>
          </table>

          <div class="transcript-summary-box">
            <div>
              <div class="summary-label">সর্বমোট প্রাপ্ত নম্বর</div>
              <div class="summary-val">${e.total_marks||0}</div>
            </div>
            <div>
              <div class="summary-label">প্রাপ্ত শতকরা (%)</div>
              <div class="summary-val">${e.percentage||0}%</div>
            </div>
            <div>
              <div class="summary-label">গ্রেড পয়েন্ট (GPA)</div>
              <div class="summary-val green-text">${e.gpa||`0.00`}</div>
            </div>
            <div>
              <div class="summary-label">চূড়ান্ত লেটার গ্রেড</div>
              <div class="summary-val green-text">${e.final_grade||`F`}</div>
            </div>
            <div>
              <div class="summary-label">ফলাফল স্ট্যাটাস</div>
              <div class="summary-val green-text status-text">${e.result_status||`অকৃতকার্য`}</div>
            </div>
            <div>
              <div class="summary-label">${G&&N&&N!==`all`&&N!==`সকল বিভাগ`?`${N} মেধা স্থান`:`শ্রেণি মেধা স্থান`}</div>
              <div class="summary-val">${e.display_merit||e.dept_merit||e.merit?`${i(e.display_merit||e.dept_merit||e.merit)} তম`:`—`}</div>
            </div>
          </div>
        </div>

        <div class="transcript-bottom-content">
          <div class="transcript-signatures-zone ${qe?`four-columns`:`three-columns`}">
            <div class="sig-column">
              <div class="sig-dots">${Xe}</div>
              <div class="sig-title">${Je}</div>
            </div>
            ${qe?`
              <div class="sig-column">
                <div class="sig-dots">${Xe}</div>
                <div class="sig-title">শ্রেণি শিক্ষকের স্বাক্ষর</div>
              </div>
              <div class="sig-column">
                <div class="sig-dots">${Xe}</div>
                <div class="sig-title">অভিভাবকের স্বাক্ষর</div>
              </div>
            `:`
              <div class="sig-column">
                <div class="sig-dots">${Xe}</div>
                <div class="sig-title">${Ye}</div>
              </div>
            `}
            <div class="sig-column">
              <div class="sig-dots">${Xe}</div>
              <div class="sig-title">প্রধান শিক্ষকের স্বাক্ষর ও সিলমোহর</div>
            </div>
          </div>

          <!-- স্বাক্ষরের নিচে সিলদেয়ার জায়গা (Space for Official Seal below Signature) -->
          <div class="transcript-seal-space" style="height: 52px; margin: 6px 0 8px 0;"></div>

          <div class="transcript-footer-line">
            <span>ফলাফল প্রকাশের তারিখ: ${i(new Date().toLocaleDateString(`bn-BD`))} খ্রি.</span>
            <span>মগড়া পালস্ ইউনিয়ন উচ্চ বিদ্যালয়, কালিহাতী, টাঙ্গাইল — কম্পিউটার প্রস্তুতকৃত ${Qe}</span>
          </div>
        </div>
      </div>
    `},Wt=e=>{let t=e&&e.length?e:X;if(!t||!t.length){W(`প্রিন্ট করার মতো কোনো শিক্ষার্থী পাওয়া যায়নি।`,`error`);return}let n=window.open(``,`_blank`,`width=950,height=900`);if(!n){alert(`পপ-আপ উইন্ডো ব্লক করা রয়েছে। অনুগ্রহ করে ব্রাউজার পপ-আপ অনুমোদন করুন।`);return}let r=t.map(e=>Ut(e)).join(`
`);n.document.write(`<!DOCTYPE html>
<html lang="bn">
<head>
  <meta charset="utf-8">
  <title>${q?`একাডেমিক_ট্রান্সক্রিপ্ট`:`মার্কশিট_ও_প্রোগ্রেস_রিপোর্ট`}_${M}_${D}.pdf</title>
  <style>
    @page { 
      size: A4 portrait; 
      margin: 5mm 6mm; 
    }
    * { 
      box-sizing: border-box; 
      -webkit-print-color-adjust: exact !important; 
      print-color-adjust: exact !important; 
    }
    body { 
      margin: 0; 
      padding: 0; 
      font-family: 'Noto Sans Bengali', system-ui, -apple-system, sans-serif; 
      background: #fff; 
      color: #000; 
    }
    .official-marksheet-wrapper { 
      width: 100%; 
      max-width: 194mm; 
      height: 284mm; 
      min-height: 284mm; 
      max-height: 284mm; 
      margin: 0 auto; 
      background: #fff; 
      border: 1.5px solid #000; 
      border-radius: 4px; 
      padding: 5mm 8mm; 
      box-sizing: border-box; 
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      page-break-inside: avoid !important; 
      break-inside: avoid !important; 
      page-break-after: always; 
      break-after: page; 
      overflow: hidden;
    }
    .official-marksheet-wrapper:last-child { 
      page-break-after: auto; 
      break-after: auto; 
      margin-bottom: 0; 
    }
    .transcript-top-content {
      display: flex;
      flex-direction: column;
    }
    .transcript-official-header { 
      text-align: center; 
      margin-bottom: 6px; 
    }
    .transcript-school-name { 
      margin: 0 0 2px 0; 
      font-size: 22px; 
      color: #0b8050; 
      font-weight: 800; 
      letter-spacing: 0.3px; 
      line-height: 1.2; 
    }
    .transcript-school-line { 
      margin: 1.5px 0; 
      font-size: 11.5px; 
      color: #1e293b; 
      font-weight: 500; 
      line-height: 1.25; 
    }
    .transcript-school-eiin { 
      margin: 1.5px 0 0 0; 
      font-size: 11.5px; 
      color: #1e293b; 
      font-weight: 700; 
      line-height: 1.25; 
    }
    .marksheet-exam-title-badge { 
      text-align: center; 
      margin: 6px 0 8px 0; 
    }
    .marksheet-exam-title-badge span { 
      display: inline-block; 
      background: #1e293b; 
      color: #fff; 
      padding: 4px 22px; 
      border-radius: 9999px; 
      font-size: 12.5px; 
      font-weight: 700; 
      letter-spacing: 0.4px; 
    }
    .marksheet-top-info-grid { 
      display: grid; 
      grid-template-columns: 1.15fr 0.85fr; 
      gap: 10px; 
      margin-bottom: 8px; 
    }
    .marksheet-student-card { 
      background: #f8fafc; 
      border: 1px solid #cbd5e1; 
      border-radius: 5px; 
      padding: 6px 12px; 
      font-size: 11.5px; 
      line-height: 1.55; 
      color: #0f172a; 
    }
    .marksheet-student-card .info-row { 
      margin: 1px 0; 
    }
    .marksheet-subjects-table { 
      width: 100%; 
      border-collapse: collapse; 
      margin: 8px 0; 
      font-size: 11.5px; 
      border: 1px solid #000; 
    }
    .marksheet-subjects-table th, .marksheet-subjects-table td { 
      border: 1px solid #000; 
      padding: 7px 6px; 
      text-align: center; 
      line-height: 1.35; 
    }
    .marksheet-subjects-table th { 
      background: #fff; 
      color: #000; 
      font-weight: 700; 
      font-size: 11.5px; 
      padding: 6.5px 6px;
    }
    .marksheet-subjects-table td.text-left { 
      text-align: left; 
      padding-left: 8px; 
      font-weight: 700; 
    }
    .transcript-grade-cell { 
      vertical-align: middle; 
      text-align: center; 
      background: #fff; 
    }
    .grade-letter { 
      font-size: 13px; 
      font-weight: 800; 
      color: #0b8050; 
      line-height: 1.15; 
    }
    .grade-gp { 
      font-size: 10px; 
      font-weight: 700; 
      color: #000; 
      margin-top: 1px; 
    }
    .transcript-summary-box { 
      display: grid; 
      grid-template-columns: repeat(6, 1fr); 
      gap: 5px; 
      background: #f8fafc; 
      border: 1px solid #cbd5e1; 
      border-radius: 5px; 
      padding: 6px 5px; 
      margin-top: 8px; 
      text-align: center; 
    }
    .transcript-summary-box .summary-label { 
      font-size: 10px; 
      color: #64748b; 
      font-weight: 600; 
      margin-bottom: 2px; 
    }
    .transcript-summary-box .summary-val { 
      font-size: 14.5px; 
      font-weight: 800; 
      color: #000; 
    }
    .transcript-summary-box .summary-val.green-text { 
      color: #0b8050; 
    }
    .transcript-summary-box .summary-val.status-text { 
      font-size: 14.5px; 
    }
    .transcript-bottom-content {
      margin-top: auto;
      padding-top: 10px;
    }
    .transcript-signatures-zone { 
      display: flex; 
      justify-content: space-between; 
      font-size: 11px; 
      color: #334155; 
      text-align: center; 
      margin-bottom: 4px;
    }
    .transcript-signatures-zone .sig-column { 
      min-width: 140px; 
    }
    .transcript-signatures-zone.four-columns .sig-column { 
      min-width: 105px; 
      flex: 1;
      padding: 0 4px;
    }
    .transcript-signatures-zone .sig-dots { 
      letter-spacing: 1px; 
      color: #94a3b8; 
      margin-bottom: 5px; 
    }
    .transcript-signatures-zone .sig-title { 
      font-weight: 600; 
      color: #1e293b; 
    }
    .transcript-footer-line { 
      display: flex; 
      justify-content: space-between; 
      font-size: 9px; 
      color: #64748b; 
      border-top: 1px dotted #cbd5e1; 
      padding-top: 4px; 
    }
    @media print {
      body { padding: 0; }
      .no-print-bar { display: none !important; }
      .official-marksheet-wrapper { 
        page-break-after: always !important; 
        break-after: page !important; 
        page-break-inside: avoid !important; 
        break-inside: avoid !important; 
        height: 284mm !important;
        min-height: 284mm !important;
        max-height: 284mm !important;
        overflow: hidden !important;
      }
      .official-marksheet-wrapper:last-child { page-break-after: auto !important; break-after: auto !important; }
    }
  </style>
</head>
<body>
  <div class="no-print-bar" style="position:sticky;top:0;z-index:1000;background:#0f172a;color:#fff;padding:8px 14px;display:flex;justify-content:space-between;align-items:center;box-shadow:0 2px 8px rgba(0,0,0,0.2);margin-bottom:12px;">
    <div>
      <b>📄 ${q?`একাডেমিক ট্রান্সক্রিপ্ট / মার্কশিট`:`মার্কশিট ও প্রোগ্রেস রিপোর্ট`} — প্রিন্ট ও PDF প্রিভিউ (${i(t.length)} জন)</b>
      <span style="font-size:11px;opacity:0.9;margin-left:10px;">(📌 PDF হিসেবে ডাউনলোড করতে Destination-এ <b>"Save as PDF"</b> নির্বাচন করুন)</span>
    </div>
    <div style="display:flex;gap:8px;">
      <button type="button" style="background:#0284c7;color:#fff;border:none;padding:6px 14px;border-radius:5px;font-weight:700;cursor:pointer;font-size:12px;" onclick="window.print()">📥 PDF ডাউনলোড / সেভ করুন</button>
      <button type="button" style="background:#047857;color:#fff;border:none;padding:6px 14px;border-radius:5px;font-weight:700;cursor:pointer;font-size:12px;" onclick="window.print()">🖨️ প্রিন্ট করুন</button>
      <button type="button" onclick="window.close()" style="background:#e2e8f0;color:#0f172a;border:none;padding:6px 14px;border-radius:5px;font-weight:700;cursor:pointer;font-size:12px;">✕ বন্ধ করুন</button>
    </div>
  </div>
  ${r}
  <script>
    window.onload = function() {
      setTimeout(function() {
        window.print();
      }, 400);
    };
  <\/script>
</body>
</html>`),n.document.close()},Gt=()=>{if(!$){W(`প্রিন্ট করার জন্য কোনো শিক্ষার্থী নির্বাচিত নেই।`,`error`);return}Wt([$])},Kt=()=>{if(B===`all`)return X;if(B===`passed`)return X.filter(e=>e.result_status===`উত্তীর্ণ`||e.final_grade!==`F`);if(B===`failed`)return X.filter(e=>e.result_status!==`উত্তীর্ণ`&&e.final_grade===`F`);if(B===`range`){let e=Number(Ce)||0,t=Number(Te)||999999;return X.filter(n=>{let r=Number(n.roll_no)||0;return r>=e&&r<=t})}return X},qt=()=>{let e=Kt();if(!e.length){alert(`নির্বাচিত শর্তে কোনো শিক্ষার্থী পাওয়া যায়নি।`);return}Wt(e)},Jt=async()=>{if(window.confirm(`আপনি কি ঢাকা শিক্ষা বোর্ডের প্রমিত বিষয় ও নম্বর বণ্টন পুনরায় লোড করতে চান?`))try{await h(`/subjects/reset-dhaka-board`,{method:`POST`});let e=await h(`/subjects`);ie(e),W(`ঢাকা শিক্ষা বোর্ডের প্রমিত বিষয় ও নম্বর বণ্টন সফলভাবে লোড হয়েছে! ✓`,`success`)}catch(e){W(`সিলেবাস লোড ব্যর্থ: `+e.message,`error`)}},Yt=async e=>{if(e.preventDefault(),!Ae.year||!Ae.year.trim()){W(`শিক্ষাবর্ষ উল্লেখ করুন (যেমন: 2026)`,`error`);return}try{Oe?(await h(`/academic-years/${Oe}`,{method:`PUT`,body:JSON.stringify(Ae)}),W(`শিক্ষাবর্ষ সফলভাবে আপডেট করা হয়েছে।`,`success`)):(await h(`/academic-years`,{method:`POST`,body:JSON.stringify(Ae)}),W(`নতুন শিক্ষাবর্ষ সফলভাবে সংরক্ষণ করা হয়েছে।`,`success`)),ke(null),je({year:``,title_bn:``,is_current:!1,status:`active`,remarks:``}),He()}catch(e){W(e.message||`শিক্ষাবর্ষ সংরক্ষণ ব্যর্থ`,`error`)}},Xt=e=>{ke(e.id||e.year),je({year:e.year||``,title_bn:e.title_bn||``,is_current:!!e.is_current,status:e.status||`active`,remarks:e.remarks||``})},Zt=async e=>{if(window.confirm(`আপনি কি নিশ্চিত যে "${e.title_bn||e.year}" শিক্ষাবর্ষটি মুছে ফেলতে চান?`))try{await h(`/academic-years/${e.id||e.year}`,{method:`DELETE`}),W(`শিক্ষাবর্ষটি সফলভাবে মুছে ফেলা হয়েছে।`,`success`),He()}catch(e){W(e.message||`শিক্ষাবর্ষ মুছতে ব্যর্থ`,`error`)}},Qt=async e=>{try{await h(`/academic-years/${e.id||e.year}`,{method:`PUT`,body:JSON.stringify({...e,is_current:!0,status:`active`})}),W(`"${e.title_bn||e.year}" শিক্ষাবর্ষকে সক্রিয় শিক্ষাবর্ষ হিসেবে নির্ধারণ করা হয়েছে।`,`success`),He()}catch(e){W(e.message||`সক্রিয়করণ ব্যর্থ`,`error`)}},$t=async e=>{if(e.preventDefault(),!Ie.name_bn||!Ie.name_bn.trim()){W(`পরীক্ষার নাম (বাংলা) আবশ্যক`,`error`);return}try{if(Me)await h(`/exams/${Me}`,{method:`PUT`,body:JSON.stringify(Ie)}),W(`পরীক্ষার তথ্য সফলভাবে আপডেট হয়েছে।`,`success`);else{let e=await h(`/exams`,{method:`POST`,body:JSON.stringify(Ie)});if(W(`নতুন পরীক্ষা সফলভাবে তৈরি হয়েছে।`,`success`),e&&e.id){A(e.id),j.current=e.id;try{localStorage.setItem(`magra_selected_exam_id`,e.id)}catch{}}}Ne(null),Le({academic_year:D,name_bn:``,name_en:``,exam_type:`সাময়িক পরীক্ষা`,status:`active`,remarks:``}),await He()}catch(e){W(e.message||`পরীক্ষা সংরক্ষণ ব্যর্থ`,`error`)}},en=e=>{Ne(e.id),Le({academic_year:String(e.academic_year||D),name_bn:e.name_bn||``,name_en:e.name_en||``,exam_type:e.exam_type||`সাময়িক পরীক্ষা`,status:e.status||`active`,remarks:e.remarks||``})},tn=async e=>{if(window.confirm(`আপনি কি নিশ্চিত যে "${e.name_bn}" পরীক্ষাটি মুছে ফেলতে চান?`))try{await h(`/exams/${e.id}`,{method:`DELETE`}),W(`পরীক্ষাটি সফলভাবে মুছে ফেলা হয়েছে।`,`success`),He()}catch(e){W(e.message||`পরীক্ষা মুছতে ব্যর্থ`,`error`)}},nn=e=>{A(e),j.current=e;try{localStorage.setItem(`magra_selected_exam_id`,e)}catch{}x(`marks`)};return(0,p.jsxs)(`div`,{className:`result-panel exam-modern-wrapper`,children:[(0,p.jsxs)(`div`,{className:`exam-kpi-banner`,children:[(0,p.jsxs)(`div`,{className:`exam-kpi-card highlight-card`,children:[(0,p.jsx)(`div`,{className:`kpi-icon`,children:`🗓️`}),(0,p.jsxs)(`div`,{className:`kpi-body`,children:[(0,p.jsx)(`span`,{className:`kpi-label`,children:`বর্তমান শিক্ষাবর্ষ`}),(0,p.jsx)(`div`,{className:`kpi-val`,children:Ue?Ue.title_bn:`২০২৬ শিক্ষাবর্ষ`}),(0,p.jsx)(`span`,{className:`kpi-badge badge-active`,children:`সক্রিয় চলমান সেশন`})]})]}),(0,p.jsxs)(`div`,{className:`exam-kpi-card`,children:[(0,p.jsx)(`div`,{className:`kpi-icon`,children:`📝`}),(0,p.jsxs)(`div`,{className:`kpi-body`,children:[(0,p.jsx)(`span`,{className:`kpi-label`,children:`নির্ধারিত পরীক্ষা`}),(0,p.jsxs)(`div`,{className:`kpi-val`,children:[i(w.length),` টি`]}),(0,p.jsxs)(`span`,{className:`kpi-sub`,children:[i(Ge.length),`টি (`,i(D),` শিক্ষাবর্ষ)`]})]})]}),(0,p.jsxs)(`div`,{className:`exam-kpi-card`,children:[(0,p.jsx)(`div`,{className:`kpi-icon`,children:`🎯`}),(0,p.jsxs)(`div`,{className:`kpi-body`,children:[(0,p.jsx)(`span`,{className:`kpi-label`,children:`চলমান পরীক্ষা`}),(0,p.jsx)(`div`,{className:`kpi-val exam-name-truncate`,children:K?K.name_bn:`পরীক্ষা নির্বাচন করুন`}),(0,p.jsx)(`span`,{className:`kpi-sub`,children:K?.exam_type||`অভ্যন্তরীণ পরীক্ষা`})]})]}),(0,p.jsxs)(`div`,{className:`exam-kpi-card`,children:[(0,p.jsx)(`div`,{className:`kpi-icon`,children:`📊`}),(0,p.jsxs)(`div`,{className:`kpi-body`,children:[(0,p.jsx)(`span`,{className:`kpi-label`,children:`শ্রেণি স্তর`}),(0,p.jsx)(`div`,{className:`kpi-val`,children:G?`৯ম-১০ম শ্রেণি`:`৬ষ্ঠ-৮ম শ্রেণি`}),(0,p.jsx)(`span`,{className:`kpi-badge badge-pub`,children:G?`বিভাগভিত্তিক`:`সাধারণ প্রমিত`})]})]})]}),oe&&(0,p.jsxs)(`div`,{className:`exam-alert-box alert-${ce}`,children:[(0,p.jsx)(`span`,{className:`alert-icon`,children:ce===`success`?`✓`:ce===`error`?`⚠`:`ℹ`}),(0,p.jsx)(`span`,{className:`alert-text`,children:oe})]}),(0,p.jsx)(l,{selectedYear:D,onSelectYear:e=>O(String(e)),showAllOption:!1,title:`📅 শিক্ষাবর্ষ অনুযায়ী পরীক্ষা ও ফলাফল পরিচালনা (Session Switcher):`}),(0,p.jsx)(`div`,{className:`exam-tab-bar`,children:(()=>{let e=[[`academic_year`,`🗓️ ১. একাডেমিক ইয়ার`],[`exam_names`,`📝 ২. পরীক্ষার নাম`],[`subjects`,`📚 ৩. বিষয় ও নম্বর বণ্টন`],[`marks`,`✍️ ৪. বিষয়ভিত্তিক মার্ক এন্ট্রি`],[`grading`,`🎯 ৫. গ্রেডিং পলিসি`],[`processing`,`⚙️ ৬. ফলাফল প্রসেসিং`],[`tabulation`,`📋 ৭. ট্যাবুলেশন শিট`],[`marksheet`,`📄 ৮. মার্কশিট ও প্রোগ্রেস রিপোর্ট`],[`merit`,`🏆 ৯. মেধা তালিকা`],[`failed_list`,`⚠️ ১০. অকৃতকার্য তালিকা`],[`analysis`,`📊 ১১. ফলাফল বিশ্লেষণ`],[`promotion`,`🎓 ১২. শিক্ষার্থী প্রমোশন`]],t=d?e.filter(([e])=>e===`marks`):c===`co_admin`?e.filter(([e])=>[`marks`,`tabulation`,`marksheet`,`merit`,`failed_list`].includes(e)):e;if(t.length<=4)return(0,p.jsx)(`div`,{className:`exam-tab-row`,children:t.map(([e,t])=>(0,p.jsx)(`button`,{type:`button`,className:`exam-tab-btn ${b===e?`active`:``}`,onClick:()=>x(e),children:t},e))});let n=Math.min(6,Math.ceil(t.length/2)),r=t.slice(0,n),i=t.slice(n);return(0,p.jsxs)(`div`,{className:`exam-tab-two-rows`,children:[(0,p.jsx)(`div`,{className:`exam-tab-row`,children:r.map(([e,t])=>(0,p.jsx)(`button`,{type:`button`,className:`exam-tab-btn ${b===e?`active`:``}`,onClick:()=>x(e),children:t},e))}),(0,p.jsx)(`div`,{className:`exam-tab-row`,children:i.map(([e,t])=>(0,p.jsx)(`button`,{type:`button`,className:`exam-tab-btn ${b===e?`active`:``}`,onClick:()=>x(e),children:t},e))})]})})()}),[`subjects`,`marks`,`processing`,`merit`,`failed_list`,`tabulation`,`marksheet`,`analysis`].includes(b)&&(0,p.jsxs)(`div`,{className:`exam-context-toolbar`,children:[(0,p.jsxs)(`div`,{className:`toolbar-group`,children:[(0,p.jsx)(`label`,{children:`শিক্ষাবর্ষ:`}),(0,p.jsx)(`select`,{value:D,onChange:e=>{O(e.target.value),Le(t=>({...t,academic_year:e.target.value}))},children:S.map(e=>(0,p.jsxs)(`option`,{value:e.year,children:[e.title_bn||e.year,` `,e.is_current?` ★ (সক্রিয়)`:``]},e.id||e.year))})]}),(0,p.jsxs)(`div`,{className:`toolbar-group`,children:[(0,p.jsx)(`label`,{children:`পরীক্ষা:`}),(0,p.jsx)(`select`,{value:k,onChange:e=>{let t=e.target.value;A(t),j.current=t;try{localStorage.setItem(`magra_selected_exam_id`,t)}catch{}},disabled:!Ge.length,children:Ge.length===0?(0,p.jsx)(`option`,{value:``,children:`কোনো পরীক্ষা সেটআপ নেই`}):Ge.map(e=>(0,p.jsxs)(`option`,{value:e.id,children:[e.name_bn,` `,e.status===`published`?`✓ (প্রকাশিত)`:``]},e.id))})]}),(0,p.jsxs)(`div`,{className:`toolbar-group`,children:[(0,p.jsx)(`label`,{children:`শ্রেণি:`}),(0,p.jsx)(`select`,{value:M,onChange:e=>ue(e.target.value),children:ee.map(e=>(0,p.jsxs)(`option`,{value:e,children:[`শ্রেণি `,i(e)]},e))})]}),G&&(0,p.jsxs)(`div`,{className:`toolbar-group`,children:[(0,p.jsx)(`label`,{children:`বিভাগ/গ্রুপ:`}),(0,p.jsxs)(`select`,{value:N,onChange:e=>de(e.target.value),children:[(0,p.jsx)(`option`,{value:`all`,children:`সকল বিভাগ (All)`}),(0,p.jsx)(`option`,{value:`বিজ্ঞান`,children:`বিজ্ঞান বিভাগ (Science)`}),(0,p.jsx)(`option`,{value:`মানবিক`,children:`মানবিক বিভাগ (Humanities)`}),(0,p.jsx)(`option`,{value:`ব্যবসায় শিক্ষা`,children:`ব্যবসায় শিক্ষা (Commerce)`})]})]}),b===`marks`&&(0,p.jsxs)(`div`,{className:`toolbar-group`,children:[(0,p.jsx)(`label`,{children:`বিষয়:`}),(0,p.jsx)(`select`,{value:fe,onChange:e=>pe(e.target.value),children:J.map(e=>(0,p.jsxs)(`option`,{value:e.id,children:[`[`,e.code,`] `,e.name_bn,` `,e.is_optional?` (৪র্থ বিষয়)`:``]},e.id))})]}),(0,p.jsxs)(`div`,{className:`toolbar-actions`,children:[b===`marks`&&(0,p.jsxs)(p.Fragment,{children:[(0,p.jsx)(`button`,{type:`button`,className:`btn-modern-action`,onClick:tt,children:`🔄 লোড`}),(0,p.jsx)(`button`,{type:`button`,className:`btn-modern-primary`,onClick:ot,children:`💾 সংরক্ষণ`}),(0,p.jsx)(`button`,{type:`button`,className:`btn-modern-secondary`,onClick:st,title:`দ্রুত ডেমো নম্বর পূরণ করুন`,children:`🎲 ডেমো ফিল`})]}),b===`processing`&&(0,p.jsx)(`button`,{type:`button`,className:`btn-modern-primary`,onClick:bt,children:`🧮 Result Process চালান`}),b===`failed_list`?(0,p.jsxs)(`div`,{style:{display:`inline-flex`,gap:`6px`},children:[(0,p.jsx)(`button`,{type:`button`,className:`btn-modern-primary`,style:{background:`#b91c1c`,color:`#fff`,borderColor:`#b91c1c`,fontWeight:700},onClick:ft,title:`অকৃতকার্য শিক্ষার্থীদের তালিকা PDF ডাউনলোড করুন`,children:`📥 অকৃতকার্য PDF`}),(0,p.jsx)(`button`,{type:`button`,className:`btn-modern-secondary`,onClick:ft,title:`অকৃতকার্য শিক্ষার্থীদের তালিকা প্রিন্ট করুন`,children:`🖨️ প্রিন্ট`})]}):b===`tabulation`?(0,p.jsxs)(`div`,{style:{display:`inline-flex`,gap:`6px`},children:[(0,p.jsx)(`button`,{type:`button`,className:`btn-modern-primary`,style:{background:`#0284c7`,color:`#fff`,borderColor:`#0284c7`,fontWeight:700},onClick:dt,title:`ট্যাবুলেশন শিট PDF ডাউনলোড করুন (Legal Landscape)`,children:`📥 ট্যাবুলেশন PDF`}),(0,p.jsx)(`button`,{type:`button`,className:`btn-modern-primary`,style:{background:`#047857`,color:`#fff`,borderColor:`#047857`,fontWeight:700},onClick:dt,title:`Legal Landscape (লিগ্যাল পেজ ল্যান্ডস্কেপ) সাইজে প্রিন্ট করুন`,children:`🖨️ প্রিন্ট শিট`})]}):b===`merit`?(0,p.jsxs)(`div`,{style:{display:`inline-flex`,gap:`6px`},children:[(0,p.jsx)(`button`,{type:`button`,className:`btn-modern-primary`,style:{background:`#0284c7`,color:`#fff`,borderColor:`#0284c7`,fontWeight:700},onClick:mt,title:`মেধা তালিকা PDF ডাউনলোড করুন`,children:`📥 মেধা তালিকা PDF`}),(0,p.jsx)(`button`,{type:`button`,className:`btn-modern-secondary`,onClick:mt,title:`অফিশিয়াল মেধা তালিকা প্রিন্ট করুন`,children:`🖨️ প্রিন্ট`})]}):b===`marksheet`?(0,p.jsxs)(`div`,{style:{display:`inline-flex`,gap:`6px`},children:[(0,p.jsxs)(`button`,{type:`button`,className:`btn-modern-primary`,style:{background:`#0284c7`,color:`#fff`,borderColor:`#0284c7`,fontWeight:700},onClick:Gt,title:`নির্বাচিত শিক্ষার্থীর ${Qe} PDF ডাউনলোড করুন`,children:[`📥 `,q?`ট্রান্সক্রিপ্ট PDF`:`প্রোগ্রেস PDF`]}),(0,p.jsx)(`button`,{type:`button`,className:`btn-modern-secondary`,onClick:Gt,title:`${Qe} প্রিন্ট করুন`,children:`🖨️ প্রিন্ট`})]}):b===`analysis`?(0,p.jsxs)(`div`,{style:{display:`inline-flex`,gap:`6px`,flexWrap:`wrap`},children:[(0,p.jsx)(`button`,{type:`button`,className:`btn-modern-primary`,style:{background:`#0b8050`,color:`#fff`,borderColor:`#0b8050`,fontWeight:700},onClick:()=>gt(`passed_grades`),title:`সকল বিষয়ে পাস করা গ্রেড-ভিত্তিক এক নজরে ফলাফল শিট প্রিন্ট/PDF করুন`,children:`📥 এক নজরে শিট (গ্রেড) PDF`}),(0,p.jsx)(`button`,{type:`button`,className:`btn-modern-primary`,style:{background:`#b91c1c`,color:`#fff`,borderColor:`#b91c1c`,fontWeight:700},onClick:()=>gt(`failed_counts`),title:`১, ২, ৩, ৪, ৫ ও ৬+ বিষয়ে অকৃতকার্য সংখ্যার এক নজরে ফলাফল শিট প্রিন্ট/PDF করুন`,children:`📥 এক নজরে শিট (১–৬+ ফেল) PDF`}),(0,p.jsx)(`button`,{type:`button`,className:`btn-modern-primary`,style:{background:`#1d4ed8`,color:`#fff`,borderColor:`#1d4ed8`,fontWeight:700},onClick:()=>gt(`combined`),title:`উত্তীর্ণ গ্রেড, অকৃতকার্য (১–৬+), অনুপস্থিত ও সর্বমোট এক টেবিলে এক নজরে শিট-৩ প্রিন্ট/PDF করুন`,children:`📥 এক নজরে শিট-৩ PDF`}),(0,p.jsx)(`button`,{type:`button`,className:`btn-modern-primary`,style:{background:`#0f766e`,color:`#fff`,borderColor:`#0f766e`,fontWeight:700},onClick:_t,title:`বিষয়ভিত্তিক ফলাফল বিশ্লেষণ প্রিন্ট/PDF করুন`,children:`📥 বিষয়ভিত্তিক বিশ্লেষণ PDF`})]}):null]})]}),b===`academic_year`&&(0,p.jsxs)(`div`,{className:`exam-section-grid`,children:[(0,p.jsxs)(`div`,{className:`exam-card-form`,children:[(0,p.jsxs)(`div`,{className:`card-header-styled`,children:[(0,p.jsxs)(`div`,{children:[(0,p.jsx)(`span`,{className:`card-badge`,children:`সেটআপ পর্ব - ১`}),(0,p.jsx)(`h3`,{children:Oe?`✏️ শিক্ষাবর্ষ সম্পাদনা`:`➕ নতুন শিক্ষাবর্ষ সেটআপ`})]}),Oe&&(0,p.jsx)(`button`,{type:`button`,className:`btn-text-cancel`,onClick:()=>{ke(null),je({year:``,title_bn:``,is_current:!1,status:`active`,remarks:``})},children:`বাতিল করুন`})]}),(0,p.jsx)(`p`,{className:`card-desc`,children:`বিদ্যালয়ের বিভিন্ন শিক্ষাবর্ষ নির্ধারণ করুন। নির্ধারিত শিক্ষাবর্ষের অধীনেই বিভিন্ন পরীক্ষা এবং মার্ক এন্ট্রি পরিচালিত হবে।`}),!Oe&&(0,p.jsxs)(`div`,{className:`preset-chip-shelf`,children:[(0,p.jsx)(`span`,{className:`preset-label`,children:`দ্রুত প্রিসেট:`}),y.map(e=>(0,p.jsxs)(`button`,{type:`button`,className:`preset-chip`,onClick:()=>{je({year:e.year,title_bn:e.title_bn,is_current:e.is_current,status:e.status,remarks:e.remarks})},children:[`+ `,e.title_bn]},e.year))]}),(0,p.jsxs)(`form`,{onSubmit:Yt,className:`exam-form-body`,children:[(0,p.jsxs)(`div`,{className:`form-group-row`,children:[(0,p.jsxs)(`div`,{className:`form-field-unit`,children:[(0,p.jsx)(`label`,{children:`শিক্ষাবর্ষ (বছর) *`}),(0,p.jsx)(`input`,{type:`number`,placeholder:`যেমন: 2026`,value:Ae.year,onChange:e=>{let t=e.target.value;je(e=>({...e,year:t,title_bn:t?`${i(t)} শিক্ষাবর্ষ`:``}))},required:!0})]}),(0,p.jsxs)(`div`,{className:`form-field-unit`,children:[(0,p.jsx)(`label`,{children:`শিরোনাম (বাংলা) *`}),(0,p.jsx)(`input`,{type:`text`,placeholder:`যেমন: ২০২৬ শিক্ষাবর্ষ`,value:Ae.title_bn,onChange:e=>je(t=>({...t,title_bn:e.target.value})),required:!0})]})]}),(0,p.jsxs)(`div`,{className:`form-group-row`,children:[(0,p.jsxs)(`div`,{className:`form-field-unit`,children:[(0,p.jsx)(`label`,{children:`অবস্থা (Status)`}),(0,p.jsxs)(`select`,{value:Ae.status,onChange:e=>je(t=>({...t,status:e.target.value})),children:[(0,p.jsx)(`option`,{value:`active`,children:`🟢 সক্রিয় (Active)`}),(0,p.jsx)(`option`,{value:`upcoming`,children:`🟡 আসন্ন (Upcoming)`}),(0,p.jsx)(`option`,{value:`completed`,children:`⚪ সম্পন্ন/আর্কাইভ (Completed)`})]})]}),(0,p.jsxs)(`div`,{className:`form-field-unit`,children:[(0,p.jsx)(`label`,{children:`প্রধান সক্রিয় শিক্ষাবর্ষ হিসেবে নির্ধারণ`}),(0,p.jsxs)(`div`,{className:`checkbox-toggle-wrap`,children:[(0,p.jsx)(`input`,{type:`checkbox`,id:`isCurrentYear`,checked:Ae.is_current,onChange:e=>je(t=>({...t,is_current:e.target.checked}))}),(0,p.jsx)(`label`,{htmlFor:`isCurrentYear`,className:`checkbox-label-text`,children:`এটি বিদ্যালয়ের বর্তমান চলমান প্রধান শিক্ষাবর্ষ`})]})]})]}),(0,p.jsxs)(`div`,{className:`form-field-unit`,children:[(0,p.jsx)(`label`,{children:`মন্তব্য / বিবরণ`}),(0,p.jsx)(`input`,{type:`text`,placeholder:`যেমন: চলমান শিক্ষাবর্ষ`,value:Ae.remarks,onChange:e=>je(t=>({...t,remarks:e.target.value}))})]}),(0,p.jsx)(`button`,{type:`submit`,className:`btn-modern-submit`,children:Oe?`💾 শিক্ষাবর্ষ আপডেট করুন`:`➕ শিক্ষাবর্ষ সংরক্ষণ করুন`})]})]}),(0,p.jsxs)(`div`,{className:`exam-card-table`,children:[(0,p.jsxs)(`div`,{className:`card-header-styled`,children:[(0,p.jsxs)(`div`,{children:[(0,p.jsx)(`span`,{className:`card-badge`,children:`তালিকা`}),(0,p.jsx)(`h3`,{children:`নির্ধারিত শিক্ষাবর্ষের তালিকা`})]}),(0,p.jsxs)(`span`,{className:`table-count-badge`,children:[`মোট: `,i(S.length),` টি`]})]}),(0,p.jsx)(`div`,{className:`table-responsive-wrapper`,children:(0,p.jsxs)(`table`,{className:`modern-exam-table`,children:[(0,p.jsx)(`thead`,{children:(0,p.jsxs)(`tr`,{children:[(0,p.jsx)(`th`,{children:`শিক্ষাবর্ষ`}),(0,p.jsx)(`th`,{children:`বাংলা শিরোনাম`}),(0,p.jsx)(`th`,{children:`স্ট্যাটাস`}),(0,p.jsx)(`th`,{children:`পরীক্ষার সংখ্যা`}),(0,p.jsx)(`th`,{style:{textAlign:`right`},children:`কাজ`})]})}),(0,p.jsx)(`tbody`,{children:S.map(e=>{let t=w.filter(t=>String(t.academic_year)===String(e.year)).length;return(0,p.jsxs)(`tr`,{className:e.is_current?`active-year-row`:``,children:[(0,p.jsxs)(`td`,{children:[(0,p.jsx)(`b`,{children:i(e.year)}),e.is_current&&(0,p.jsx)(`span`,{className:`active-star-badge`,title:`সক্রিয় চলমান শিক্ষাবর্ষ`,children:`★ প্রধান`})]}),(0,p.jsx)(`td`,{children:e.title_bn}),(0,p.jsx)(`td`,{children:(0,p.jsx)(`span`,{className:`status-pill ${e.status===`active`?`status-active`:`status-completed`}`,children:e.status===`active`?`সক্রিয়`:e.status===`upcoming`?`আসন্ন`:`আর্কাইভ`})}),(0,p.jsx)(`td`,{children:(0,p.jsxs)(`span`,{className:`exam-count-chip`,children:[i(t),` টি পরীক্ষা`]})}),(0,p.jsx)(`td`,{style:{textAlign:`right`},children:(0,p.jsxs)(`div`,{className:`table-action-group`,children:[!e.is_current&&(0,p.jsx)(`button`,{type:`button`,className:`btn-action-icon activate`,onClick:()=>Qt(e),title:`চলমান শিক্ষাবর্ষ হিসেবে সেট করুন`,children:`★`}),(0,p.jsx)(`button`,{type:`button`,className:`btn-action-icon edit`,onClick:()=>Xt(e),title:`সম্পাদনা`,children:`✏️`}),(0,p.jsx)(`button`,{type:`button`,className:`btn-action-icon delete`,onClick:()=>Zt(e),title:`মুছুন`,children:`🗑️`})]})})]},e.id||e.year)})})]})})]})]}),b===`exam_names`&&(0,p.jsxs)(`div`,{className:`exam-section-grid`,children:[(0,p.jsxs)(`div`,{className:`exam-card-form`,children:[(0,p.jsxs)(`div`,{className:`card-header-styled`,children:[(0,p.jsxs)(`div`,{children:[(0,p.jsx)(`span`,{className:`card-badge`,children:`সেটআপ পর্ব - ২`}),(0,p.jsx)(`h3`,{children:Me?`✏️ পরীক্ষার নাম সম্পাদনা`:`➕ পরীক্ষার নাম স্থাপন`})]}),Me&&(0,p.jsx)(`button`,{type:`button`,className:`btn-text-cancel`,onClick:()=>{Ne(null),Le({academic_year:D,name_bn:``,name_en:``,exam_type:`সাময়িক পরীক্ষা`,status:`active`,remarks:``})},children:`বাতিল করুন`})]}),(0,p.jsxs)(`p`,{className:`card-desc`,children:[`মার্ক এন্ট্রির জন্য বিভিন্ন পরীক্ষার নাম ও শিক্ষাবর্ষ নির্ধারণ করুন। `,(0,p.jsx)(`i`,{children:`(রুটিন সংক্রান্ত নয়, তাই এখানে তারিখের কোনো ফিল্ড রাখা হয়নি।)`})]}),!Me&&(0,p.jsxs)(`div`,{className:`preset-chip-shelf`,children:[(0,p.jsx)(`span`,{className:`preset-label`,children:`প্রমিত প্রিসেট:`}),v.map(e=>(0,p.jsxs)(`button`,{type:`button`,className:`preset-chip`,onClick:()=>{Le(t=>({...t,name_bn:e.name_bn,name_en:e.name_en,exam_type:e.exam_type}))},children:[`+ `,e.name_bn]},e.name_bn))]}),(0,p.jsxs)(`form`,{onSubmit:$t,className:`exam-form-body`,children:[(0,p.jsxs)(`div`,{className:`form-group-row`,children:[(0,p.jsxs)(`div`,{className:`form-field-unit`,children:[(0,p.jsx)(`label`,{children:`শিক্ষাবর্ষ *`}),(0,p.jsx)(`select`,{value:Ie.academic_year,onChange:e=>Le(t=>({...t,academic_year:e.target.value})),required:!0,children:S.map(e=>(0,p.jsxs)(`option`,{value:e.year,children:[e.title_bn||e.year,` `,e.is_current?` ★`:``]},e.id||e.year))})]}),(0,p.jsxs)(`div`,{className:`form-field-unit`,children:[(0,p.jsx)(`label`,{children:`পরীক্ষার ধরন (Category) *`}),(0,p.jsxs)(`select`,{value:Ie.exam_type,onChange:e=>Le(t=>({...t,exam_type:e.target.value})),children:[(0,p.jsx)(`option`,{value:`সাময়িক পরীক্ষা`,children:`সাময়িক পরীক্ষা (Terminal)`}),(0,p.jsx)(`option`,{value:`অর্ধবার্ষিক পরীক্ষা`,children:`অর্ধ-বার্ষিক পরীক্ষা (Half Yearly)`}),(0,p.jsx)(`option`,{value:`বার্ষিক পরীক্ষা`,children:`বার্ষিক পরীক্ষা (Annual)`}),(0,p.jsx)(`option`,{value:`চূড়ান্ত পরীক্ষা`,children:`চূড়ান্ত পরীক্ষা`}),(0,p.jsx)(`option`,{value:`প্রাক-নির্বাচনী পরীক্ষা`,children:`প্রাক-নির্বাচনী পরীক্ষা (Pre-Test)`}),(0,p.jsx)(`option`,{value:`নির্বাচনী পরীক্ষা`,children:`নির্বাচনী পরীক্ষা (Test - SSC)`}),(0,p.jsx)(`option`,{value:`নির্বাচনী পরীক্ষা (Test)`,children:`নির্বাচনী পরীক্ষা (Test)`}),(0,p.jsx)(`option`,{value:`মডেল টেস্ট / ক্লাস টেস্ট`,children:`মডেল টেস্ট / ক্লাস টেস্ট`})]})]})]}),(0,p.jsxs)(`div`,{className:`form-field-unit`,children:[(0,p.jsx)(`label`,{children:`পরীক্ষার নাম (বাংলা) *`}),(0,p.jsx)(`input`,{type:`text`,placeholder:`যেমন: ১ম সাময়িক পরীক্ষা ২০২৬ বা নির্বাচনী পরীক্ষা`,value:Ie.name_bn,onChange:e=>Le(t=>({...t,name_bn:e.target.value})),required:!0})]}),(0,p.jsxs)(`div`,{className:`form-group-row`,children:[(0,p.jsxs)(`div`,{className:`form-field-unit`,children:[(0,p.jsx)(`label`,{children:`পরীক্ষার নাম (English - ঐচ্ছিক)`}),(0,p.jsx)(`input`,{type:`text`,placeholder:`e.g. 1st Terminal Examination`,value:Ie.name_en,onChange:e=>Le(t=>({...t,name_en:e.target.value}))})]}),(0,p.jsxs)(`div`,{className:`form-field-unit`,children:[(0,p.jsx)(`label`,{children:`এন্ট্রি অবস্থা (Status)`}),(0,p.jsxs)(`select`,{value:Ie.status,onChange:e=>Le(t=>({...t,status:e.target.value})),children:[(0,p.jsx)(`option`,{value:`active`,children:`🟢 সক্রিয় (নম্বর এন্ট্রি উন্মুক্ত)`}),(0,p.jsx)(`option`,{value:`draft`,children:`🟡 খসড়া / প্রস্তুতি চলছে`}),(0,p.jsx)(`option`,{value:`published`,children:`🟣 ফলাফল প্রকাশিত ও সংরক্ষিত`})]})]})]}),(0,p.jsxs)(`div`,{className:`form-field-unit`,children:[(0,p.jsx)(`label`,{children:`মন্তব্য / অতিরিক্ত তথ্য`}),(0,p.jsx)(`input`,{type:`text`,placeholder:`যেমন: সকল শ্রেণির লিখিত ও MCQ নম্বর এন্ট্রি`,value:Ie.remarks,onChange:e=>Le(t=>({...t,remarks:e.target.value}))})]}),(0,p.jsx)(`button`,{type:`submit`,className:`btn-modern-submit`,children:Me?`💾 পরীক্ষার তথ্য আপডেট করুন`:`➕ পরীক্ষার নাম সংরক্ষণ করুন`})]})]}),(0,p.jsxs)(`div`,{className:`exam-card-table`,children:[(0,p.jsxs)(`div`,{className:`card-header-styled`,children:[(0,p.jsxs)(`div`,{children:[(0,p.jsx)(`span`,{className:`card-badge`,children:`পরীক্ষার তালিকা`}),(0,p.jsx)(`h3`,{children:`স্থাপিত পরীক্ষার নামসমূহ`})]}),(0,p.jsxs)(`div`,{className:`filter-shelf-mini`,children:[(0,p.jsx)(`label`,{children:`শিক্ষাবর্ষ ফিল্টার:`}),(0,p.jsxs)(`select`,{value:Pe,onChange:e=>Fe(e.target.value),children:[(0,p.jsx)(`option`,{value:`all`,children:`সব শিক্ষাবর্ষ`}),S.map(e=>(0,p.jsx)(`option`,{value:e.year,children:e.title_bn||e.year},e.id||e.year))]})]})]}),(0,p.jsx)(`div`,{className:`table-responsive-wrapper`,children:(0,p.jsxs)(`table`,{className:`modern-exam-table`,children:[(0,p.jsx)(`thead`,{children:(0,p.jsxs)(`tr`,{children:[(0,p.jsx)(`th`,{children:`শিক্ষাবর্ষ`}),(0,p.jsx)(`th`,{children:`পরীক্ষার নাম`}),(0,p.jsx)(`th`,{children:`ধরন`}),(0,p.jsx)(`th`,{children:`অবস্থা`}),(0,p.jsx)(`th`,{style:{textAlign:`right`},children:`কাজ`})]})}),(0,p.jsxs)(`tbody`,{children:[We.map(e=>(0,p.jsxs)(`tr`,{children:[(0,p.jsx)(`td`,{children:(0,p.jsx)(`span`,{className:`code-pill`,children:i(e.academic_year)})}),(0,p.jsxs)(`td`,{children:[(0,p.jsx)(`b`,{children:e.name_bn}),e.name_en&&(0,p.jsx)(`div`,{className:`sub-text-en`,children:e.name_en})]}),(0,p.jsx)(`td`,{children:(0,p.jsx)(`span`,{className:`type-badge`,children:e.exam_type||`অভ্যন্তরীণ`})}),(0,p.jsx)(`td`,{children:(0,p.jsx)(`span`,{className:`status-pill ${e.status===`active`?`status-active`:e.status===`published`?`status-pub`:`status-completed`}`,children:e.status===`active`?`🟢 এন্ট্রি উন্মুক্ত`:e.status===`published`?`🟣 প্রকাশিত`:`🟡 প্রস্তুত`})}),(0,p.jsx)(`td`,{style:{textAlign:`right`},children:(0,p.jsxs)(`div`,{className:`table-action-group`,children:[(0,p.jsx)(`button`,{type:`button`,className:`btn-action-jump-marks`,onClick:()=>nn(e.id),title:`এই পরীক্ষায় নম্বর এন্ট্রি করুন`,children:`✍️ মার্ক এন্ট্রি ➜`}),(0,p.jsx)(`button`,{type:`button`,className:`btn-action-icon edit`,onClick:()=>en(e),title:`সম্পাদনা`,children:`✏️`}),(0,p.jsx)(`button`,{type:`button`,className:`btn-action-icon delete`,onClick:()=>tn(e),title:`মুছুন`,children:`🗑️`})]})})]},e.id)),!We.length&&(0,p.jsx)(`tr`,{children:(0,p.jsx)(`td`,{colSpan:`5`,className:`empty-table-cell`,children:`এই শিক্ষাবর্ষের জন্য কোনো পরীক্ষা তৈরি করা হয়নি।`})})]})]})})]})]}),b===`subjects`&&(0,p.jsxs)(`div`,{className:`exam-card-table`,children:[(0,p.jsxs)(`div`,{className:`board-pattern-banner`,children:[(0,p.jsxs)(`div`,{children:[(0,p.jsx)(`span`,{className:`pattern-badge-pill`,children:G?`🏛️ ঢাকা শিক্ষা বোর্ড প্রমিত কাঠামো (৯ম ও ১০ম শ্রেণি)`:`📋 ঢাকা শিক্ষা বোর্ড প্রমিত কাঠামো (৬ষ্ঠ - ৮ম শ্রেণি)`}),(0,p.jsx)(`p`,{className:`pattern-desc`,children:G?`৯ম ও ১০ম শ্রেণি: আবশ্যিক বিষয়সমূহ + বিজ্ঞান, মানবিক, ব্যবসায় শিক্ষা বিভাগভিত্তিক ৩টি মূল বিষয় + ৪র্থ বিষয় (ঐচ্ছিক)। পূর্ণমান ১৩০০। CQ, MCQ ও ব্যবহারিকে পৃথক পাস প্রযোজ্য।`:`৬ষ্ঠ থেকে ৮ম শ্রেণি: বাংলা (১ম ১০০ [৭০+৩০] + ২য় ৫০ [৩৫+১৫] = ১৫০), ইংরেজি (১ম ১০০ + ২য় ৫০ = ১৫০), গণিত, বিজ্ঞান, বাবিপ, ধর্ম, আইসিটি (৫০) ও কৃষি শিক্ষা / গার্হস্থ্য বিজ্ঞান (সৃজনশীল ৩০ + MCQ ২০ = ৫০, ব্যবহারিক নেই)। CQ ও MCQ-তে আলাদা পাস নয় — ১০০ নম্বরে মোট ৩৩, ৫০ নম্বরের বিষয়ে মোট ১৭ এবং বাংলা/ইংরেজিতে ১৫০ নম্বরে মোট ৫০ পেলেই পাস।`})]}),(0,p.jsx)(`button`,{type:`button`,className:`btn-modern-secondary`,onClick:Jt,title:`ঢাকা শিক্ষা বোর্ডের প্রমিত বিষয় ও নম্বর বণ্টন পুনরায় লোড করুন`,children:`🏛️ বোর্ডের সিলেবাস রিসেট / লোড`})]}),(0,p.jsxs)(`div`,{className:`card-header-styled`,children:[(0,p.jsxs)(`div`,{children:[(0,p.jsx)(`span`,{className:`card-badge`,children:`সিলেবাস ও বিষয় কাঠামো`}),(0,p.jsxs)(`h3`,{children:[`📚 শ্রেণি `,i(M),` — বিষয় ও নম্বর বণ্টন`,G&&N!==`all`?` (${N})`:``]})]}),(0,p.jsxs)(`span`,{className:`table-count-badge`,children:[`মোট বিষয়: `,i(J.length),` টি`]})]}),(0,p.jsx)(`div`,{className:`table-responsive-wrapper`,children:(0,p.jsxs)(`table`,{className:`modern-exam-table`,children:[(0,p.jsx)(`thead`,{children:(0,p.jsxs)(`tr`,{children:[(0,p.jsx)(`th`,{style:{width:`80px`},children:`বিষয় কোড`}),(0,p.jsx)(`th`,{children:`বিষয়ের নাম`}),(0,p.jsx)(`th`,{children:`বিভাগ / ধরন`}),(0,p.jsx)(`th`,{children:`পূর্ণমান`}),(0,p.jsx)(`th`,{children:G?`লিখিত / CQ (পাস)`:`লিখিত / CQ`}),(0,p.jsx)(`th`,{children:G?`MCQ (পাস)`:`MCQ`}),(0,p.jsx)(`th`,{children:G?`ব্যবহারিক (পাস)`:`ব্যবহারিক`}),(0,p.jsx)(`th`,{children:G?`সর্বমোট পাস`:`সর্বমোট পাস (৩৩%)`}),(0,p.jsx)(`th`,{children:`৪র্থ বিষয় (ঐচ্ছিক)`})]})}),(0,p.jsxs)(`tbody`,{children:[J.map(e=>(0,p.jsxs)(`tr`,{children:[(0,p.jsx)(`td`,{children:(0,p.jsx)(`span`,{className:`code-pill`,children:(0,p.jsx)(`b`,{children:e.code})})}),(0,p.jsxs)(`td`,{children:[(0,p.jsx)(`b`,{children:e.name_bn}),e.name_en&&(0,p.jsx)(`div`,{className:`sub-text-en`,children:e.name_en})]}),(0,p.jsx)(`td`,{children:(0,p.jsx)(`span`,{className:e.department===`বিজ্ঞান`?`sub-tag-sci`:e.department===`মানবিক`?`sub-tag-hum`:e.department===`ব্যবসায় শিক্ষা`?`sub-tag-bus`:`sub-tag-compulsory`,children:e.department||`সাধারণ`})}),(0,p.jsx)(`td`,{children:(0,p.jsx)(`b`,{children:i(e.full_marks||100)})}),(0,p.jsx)(`td`,{children:e.written_max>0?G?(0,p.jsxs)(`span`,{children:[i(e.written_max),` `,(0,p.jsxs)(`small`,{className:`text-muted`,children:[`(`,i(e.written_pass||23),`)`]})]}):(0,p.jsx)(`span`,{children:i(e.written_max)}):`—`}),(0,p.jsx)(`td`,{children:e.mcq_max>0?G?(0,p.jsxs)(`span`,{children:[i(e.mcq_max),` `,(0,p.jsxs)(`small`,{className:`text-muted`,children:[`(`,i(e.mcq_pass||10),`)`]})]}):(0,p.jsx)(`span`,{children:i(e.mcq_max)}):`—`}),(0,p.jsx)(`td`,{children:e.practical_max>0?G?(0,p.jsxs)(`span`,{children:[i(e.practical_max),` `,(0,p.jsxs)(`small`,{className:`text-muted`,children:[`(`,i(e.practical_pass||8),`)`]})]}):(0,p.jsx)(`span`,{children:i(e.practical_max)}):`—`}),(0,p.jsxs)(`td`,{children:[(0,p.jsx)(`b`,{className:`tab-pass-cell`,children:i(e.pass_marks||33)}),!G&&[`101`,`102`,`107`,`108`].includes(String(e.code))&&(0,p.jsx)(`small`,{style:{display:`block`,fontSize:`10px`,color:`#0369a1`,fontWeight:600},children:`(১ম+২য় মিলিয়ে ১৫০-তে ৫০)`})]}),(0,p.jsx)(`td`,{children:e.is_optional?(0,p.jsx)(`span`,{className:`sub-tag-opt`,children:`★ ৪র্থ বিষয়`}):(0,p.jsx)(`span`,{className:`text-muted`,children:`আবশ্যিক/মূল`})})]},e.id||e.code)),!J.length&&(0,p.jsx)(`tr`,{children:(0,p.jsx)(`td`,{colSpan:`9`,className:`empty-table-cell`,children:`এই শ্রেণি ও বিভাগের জন্য কোনো বিষয় পাওয়া যায়নি। উপরের "বোর্ডের সিলেবাস রিসেট" বাটনে ক্লিক করুন।`})})]})]})})]}),b===`marks`&&(0,p.jsxs)(`div`,{className:`exam-card-table`,children:[(0,p.jsxs)(`div`,{className:`card-header-styled`,children:[(0,p.jsxs)(`div`,{children:[(0,p.jsx)(`span`,{className:`card-badge`,children:`নম্বর এন্ট্রি কনসোল`}),(0,p.jsxs)(`h3`,{children:[`✍️ `,K?K.name_bn:`পরীক্ষা`,` — শ্রেণি `,i(M),`: [`,Y?.code,`] `,Y?.name_bn,G&&N&&N!==`all`&&N!==`সকল বিভাগ`?` (${N} বিভাগ)`:``,(0,p.jsxs)(`span`,{style:{fontSize:`13px`,fontWeight:600,color:`#0369a1`,background:`#e0f2fe`,padding:`3px 9px`,borderRadius:`12px`,marginLeft:`10px`},children:[i(nt.length),` জন শিক্ষার্থী`]})]})]}),(0,p.jsxs)(`div`,{className:`table-action-group`,children:[(0,p.jsx)(`button`,{type:`button`,className:`btn-modern-action`,onClick:tt,children:`🔄 তালিকা রিফ্রেশ`}),(0,p.jsx)(`button`,{type:`button`,className:`btn-modern-action`,style:{background:`#0284c7`,color:`#fff`,borderColor:`#0284c7`,fontWeight:600},onClick:lt,title:`বর্তমান বিষয়ের শিক্ষার্থীদের নম্বর এন্ট্রি শিট CSV ফাইল হিসেবে ডাউনলোড করুন (Excel Compatible)`,children:`📥 CSV Download`}),(0,p.jsxs)(`label`,{className:`btn-modern-action`,style:{background:`#059669`,color:`#fff`,borderColor:`#059669`,fontWeight:600,cursor:`pointer`,display:`inline-flex`,alignItems:`center`,gap:`5px`},title:`এক্সেলে পূরণকৃত মার্কস CSV ফাইল আপলোড করে এক ক্লিকে সকল নম্বর যুক্ত করুন`,children:[`📤 CSV Upload`,(0,p.jsx)(`input`,{type:`file`,accept:`.csv,text/csv`,style:{display:`none`},onChange:yt})]}),(0,p.jsx)(`button`,{type:`button`,className:`btn-modern-secondary`,onClick:st,title:`বর্তমান নির্বাচিত বিষয়ের নমুনা নম্বর পূরণ`,children:`🎲 ডেমো ফিল`}),(0,p.jsx)(`button`,{type:`button`,className:`btn-modern-primary`,onClick:ot,children:`💾 সব নম্বর সংরক্ষণ`})]})]}),Y&&(0,p.jsxs)(`div`,{className:`subject-meta-strip`,style:{display:`flex`,flexWrap:`wrap`,gap:`16px`,alignItems:`center`},children:[(0,p.jsxs)(`span`,{children:[(0,p.jsx)(`b`,{children:`পূর্ণমান:`}),` `,i(Y.full_marks)]}),Y.written_max>0&&(0,p.jsxs)(`span`,{children:[(0,p.jsx)(`b`,{children:`লিখিত/CQ:`}),` সর্বোচ্চ `,i(Y.written_max),G?` (পাস: ${i(Y.written_pass||23)})`:``]}),Y.mcq_max>0&&(0,p.jsxs)(`span`,{children:[(0,p.jsx)(`b`,{children:`MCQ:`}),` সর্বোচ্চ `,i(Y.mcq_max),G?` (পাস: ${i(Y.mcq_pass||10)})`:``]}),Y.practical_max>0&&(0,p.jsxs)(`span`,{children:[(0,p.jsx)(`b`,{children:`ব্যবহারিক:`}),` সর্বোচ্চ `,i(Y.practical_max),G?` (পাস: ${i(Y.practical_pass||8)})`:``]}),(0,p.jsxs)(`span`,{children:[(0,p.jsx)(`b`,{children:`মোট পাস:`}),` `,i(Y.pass_marks||33),G?``:` (৬ষ্ঠ–৮মে CQ ও MCQ-তে আলাদা পাস নেই)`]})]}),(0,p.jsxs)(`div`,{className:`marks-quick-tip-banner`,style:{display:`flex`,justifyContent:`space-between`,alignItems:`center`,flexWrap:`wrap`,gap:`8px`},children:[(0,p.jsxs)(`span`,{children:[`⚡ `,(0,p.jsx)(`b`,{children:`সরাসরি দ্রুত মার্ক এন্ট্রি:`}),` সরাসরি কীবোর্ডে নম্বর লিখুন (Enter বা ↓ চাপলে পরের ঘরে যাবে)। অথবা `,(0,p.jsx)(`b`,{children:`CSV Download`}),` করে অফলাইনে এক্সেলে নম্বর বসিয়ে `,(0,p.jsx)(`b`,{children:`CSV Upload`}),` করতে পারেন।`]}),(0,p.jsxs)(`div`,{style:{display:`flex`,gap:`6px`,alignItems:`center`},children:[(0,p.jsx)(`button`,{type:`button`,onClick:lt,style:{background:`#0284c7`,color:`#fff`,border:`none`,padding:`5px 12px`,borderRadius:`6px`,fontSize:`12px`,fontWeight:700,cursor:`pointer`,display:`inline-flex`,alignItems:`center`,gap:`4px`},title:`বর্তমান বিষয়ের CSV শিট ডাউনলোড`,children:`📥 CSV Download`}),(0,p.jsxs)(`label`,{style:{background:`#059669`,color:`#fff`,border:`none`,padding:`5px 12px`,borderRadius:`6px`,fontSize:`12px`,fontWeight:700,cursor:`pointer`,display:`inline-flex`,alignItems:`center`,gap:`4px`},title:`পূরণকৃত CSV শিট আপলোড`,children:[`📤 CSV Upload`,(0,p.jsx)(`input`,{type:`file`,accept:`.csv,text/csv`,style:{display:`none`},onChange:yt})]})]})]}),(0,p.jsx)(`div`,{className:`table-responsive-wrapper`,children:(0,p.jsxs)(`table`,{className:`modern-exam-table marks-table`,children:[(0,p.jsx)(`thead`,{children:(0,p.jsxs)(`tr`,{children:[(0,p.jsx)(`th`,{style:{width:`60px`},children:`রোল`}),(0,p.jsx)(`th`,{children:`Student ID`}),(0,p.jsx)(`th`,{children:`শিক্ষার্থীর নাম`}),(0,p.jsx)(`th`,{children:`বিভাগ/শাখা`}),(0,p.jsx)(`th`,{style:{width:`95px`},children:`লিখিত / CQ`}),(0,p.jsx)(`th`,{style:{width:`95px`},children:`MCQ`}),(0,p.jsx)(`th`,{style:{width:`95px`},children:`ব্যবহারিক`}),(0,p.jsx)(`th`,{style:{width:`90px`},children:`মোট`}),(0,p.jsx)(`th`,{style:{width:`90px`},children:`গ্রেড (GP)`}),(0,p.jsx)(`th`,{style:{width:`70px`,textAlign:`center`},children:`অনুপস্থিত`}),(0,p.jsx)(`th`,{children:`মন্তব্য`})]})}),(0,p.jsxs)(`tbody`,{children:[nt.map((e,t)=>{let n=a(Y,e),r=e.student_id||e.student_code||t;return(0,p.jsxs)(`tr`,{children:[(0,p.jsx)(`td`,{children:(0,p.jsx)(`span`,{className:`roll-pill`,children:i(e.roll_no||`—`)})}),(0,p.jsx)(`td`,{children:(0,p.jsx)(`span`,{className:`code-pill`,children:e.student_code||`—`})}),(0,p.jsx)(`td`,{children:(0,p.jsx)(`b`,{children:e.name_bn})}),(0,p.jsx)(`td`,{children:(0,p.jsx)(`span`,{className:`sub-tag-compulsory`,children:e.department})}),(0,p.jsx)(`td`,{children:(0,p.jsx)(`input`,{id:`roster-mark-written-${t}`,type:`text`,inputMode:`decimal`,className:`mark-input-box`,autoComplete:`off`,autoCorrect:`off`,spellCheck:`false`,disabled:e.absent||Y?.written_max===0,placeholder:Y?.written_max?`সর্বোচ্চ ${i(Y.written_max)}`:`—`,value:e.written,onChange:e=>it(r,`written`,e.target.value,Y?.written_max),onFocus:e=>e.target.select(),onKeyDown:e=>at(e,t,`written`)})}),(0,p.jsx)(`td`,{children:(0,p.jsx)(`input`,{id:`roster-mark-mcq-${t}`,type:`text`,inputMode:`decimal`,className:`mark-input-box`,autoComplete:`off`,autoCorrect:`off`,spellCheck:`false`,disabled:e.absent||Y?.mcq_max===0,placeholder:Y?.mcq_max?`সর্বোচ্চ ${i(Y.mcq_max)}`:`—`,value:e.mcq,onChange:e=>it(r,`mcq`,e.target.value,Y?.mcq_max),onFocus:e=>e.target.select(),onKeyDown:e=>at(e,t,`mcq`)})}),(0,p.jsx)(`td`,{children:(0,p.jsx)(`input`,{id:`roster-mark-practical-${t}`,type:`text`,inputMode:`decimal`,className:`mark-input-box`,autoComplete:`off`,autoCorrect:`off`,spellCheck:`false`,disabled:e.absent||Y?.practical_max===0,placeholder:Y?.practical_max?`সর্বোচ্চ ${i(Y.practical_max)}`:`—`,value:e.practical,onChange:e=>it(r,`practical`,e.target.value,Y?.practical_max),onFocus:e=>e.target.select(),onKeyDown:e=>at(e,t,`practical`)})}),(0,p.jsx)(`td`,{children:(0,p.jsx)(`b`,{className:`mark-total-display ${e.absent?`absent`:``}`,children:e.absent?`Abs`:n.total})}),(0,p.jsx)(`td`,{children:(0,p.jsxs)(`span`,{className:`grade-pill ${n.is_pass?`grade-pass`:`grade-fail`}`,title:n.fail_reason,children:[n.letter_grade,` (`,n.gp.toFixed(1),`)`]})}),(0,p.jsx)(`td`,{style:{textAlign:`center`},children:(0,p.jsx)(`input`,{type:`checkbox`,checked:!!e.absent,onChange:e=>it(r,`absent`,e.target.checked)})}),(0,p.jsx)(`td`,{children:(0,p.jsx)(`input`,{type:`text`,className:`remarks-input-box`,placeholder:`মন্তব্য`,value:e.remarks,onChange:e=>it(r,`remarks`,e.target.value)})})]},e.student_id||e.student_code||t)}),!nt.length&&(0,p.jsx)(`tr`,{children:(0,p.jsx)(`td`,{colSpan:`11`,className:`empty-table-cell`,children:G&&N&&N!==`all`&&N!==`সকল বিভাগ`?`শ্রেণি ${i(M)} এর "${N} বিভাগ"-এ কোনো শিক্ষার্থী পাওয়া যায়নি অথবা উপরের "🔄 লোড" বাটনে ক্লিক করুন।`:`শিক্ষার্থী তালিকা প্রস্তুত করতে উপরের "🔄 লোড" বাটনে ক্লিক করুন।`})})]})]})})]}),b===`grading`&&(0,p.jsxs)(`div`,{className:`exam-card-form full-width-card`,children:[(0,p.jsx)(`div`,{className:`card-header-styled`,children:(0,p.jsxs)(`div`,{children:[(0,p.jsx)(`span`,{className:`card-badge`,children:`মূল্যায়ন পলিসি`}),(0,p.jsx)(`h3`,{children:`🎯 ঢাকা শিক্ষা বোর্ড প্রমিত গ্রেডিং পদ্ধতি ও মূল্যায়ন নিয়মাবলী`})]})}),(0,p.jsxs)(`div`,{className:`grading-grid-cards`,children:[(0,p.jsxs)(`div`,{className:`grading-policy-card`,children:[(0,p.jsx)(`h4`,{children:`📊 ঢাকা শিক্ষা বোর্ড লেটার গ্রেড ও জিপিএ স্কেল (GPA 5.0)`}),(0,p.jsxs)(`table`,{className:`modern-exam-table marksheet-scale-table`,children:[(0,p.jsx)(`thead`,{children:(0,p.jsxs)(`tr`,{children:[(0,p.jsx)(`th`,{children:`প্রাপ্ত নম্বর শতকরা (%)`}),(0,p.jsx)(`th`,{children:`লেটার গ্রেড`}),(0,p.jsx)(`th`,{children:`গ্রেড পয়েন্ট (GP)`}),(0,p.jsx)(`th`,{children:`মন্তব্য`})]})}),(0,p.jsx)(`tbody`,{children:t.map(e=>(0,p.jsxs)(`tr`,{children:[(0,p.jsxs)(`td`,{children:[i(e.min_pct),`% - `,i(Math.floor(e.max_pct)),`%`]}),(0,p.jsx)(`td`,{children:(0,p.jsx)(`b`,{className:`code-pill`,children:e.letter_grade})}),(0,p.jsx)(`td`,{children:(0,p.jsx)(`b`,{children:i(e.gpa.toFixed(1))})}),(0,p.jsx)(`td`,{children:e.label_bn})]},e.letter_grade))})]})]}),(0,p.jsxs)(`div`,{className:`grading-policy-card`,children:[(0,p.jsx)(`h4`,{children:`🏛️ মূল্যায়ন নীতি (৯ম ও ১০ম শ্রেণি)`}),(0,p.jsxs)(`ul`,{className:`policy-list`,children:[(0,p.jsxs)(`li`,{children:[(0,p.jsx)(`b`,{children:`বিভাগভিত্তিক ৩টি মূল বিষয়:`}),` বিজ্ঞান, মানবিক ও ব্যবসায় শিক্ষা শাখার নির্দিষ্ট ৩টি মূল বিষয়ে পৃথকভাবে পাস বাধ্যতামূলক।`]}),(0,p.jsxs)(`li`,{children:[(0,p.jsx)(`b`,{children:`৪র্থ বিষয় (ঐচ্ছিক) নিয়ম:`}),` ৪র্থ বিষয়ে প্রাপ্ত জিপিএ থেকে ২.০০ বাদ দিয়ে অতিরিক্ত পয়েন্ট (সর্বোচ্চ ৩.০০) মূল জিপিএ-তে যোগ হবে।`]}),(0,p.jsxs)(`li`,{children:[(0,p.jsx)(`b`,{children:`সূত্র:`}),` `,(0,p.jsx)(`code`,{children:`জিপিএ = (মূল বিষয়সমূহের জিপিএ যোগফল + অতিরিক্ত পয়েন্ট) ÷ মূল বিষয়ের সংখ্যা`}),` (সর্বোচ্চ ৫.০০)।`]}),(0,p.jsxs)(`li`,{children:[(0,p.jsx)(`b`,{children:`৪র্থ বিষয়ে ফেল প্রভাব:`}),` ৪র্থ বিষয়ে ফেল করলেও মূল বিষয়সমূহে পাস থাকলে সামগ্রিক ফলাফল ফেল হবে না।`]}),(0,p.jsxs)(`li`,{children:[(0,p.jsx)(`b`,{children:`আবশ্যিক বিষয় ফেল:`}),` বাংলা, ইংরেজি, গণিত বা অন্য কোনো মূল বিষয়ে ফেল করলে সামগ্রিক ফল অকৃতকার্য (F / ০.০০)।`]})]})]}),(0,p.jsxs)(`div`,{className:`grading-policy-card`,children:[(0,p.jsx)(`h4`,{children:`📋 মূল্যায়ন নীতি (৬ষ্ঠ - ৮ম শ্রেণি)`}),(0,p.jsxs)(`ul`,{className:`policy-list`,children:[(0,p.jsxs)(`li`,{children:[(0,p.jsx)(`b`,{children:`বাংলা (১৫০ নম্বর — ১ম ১০০ [৭০+৩০] + ২য় ৫০ [সৃজনশীল ৩৫ + MCQ ১৫]):`}),` উভয় পত্র মিলিয়ে ১৫০ নম্বরে মোট `,(0,p.jsx)(`b`,{children:`৫০`}),` পেলেই পাস; আলাদা CQ/MCQ পাস প্রযোজ্য নয় এবং ১৫০ নম্বরের ভিত্তিতে সম্মিলিত গ্রেড ও GP নির্ধারিত।`]}),(0,p.jsxs)(`li`,{children:[(0,p.jsx)(`b`,{children:`ইংরেজি (১৫০ নম্বর — ১ম ১০০ + ২য় ৫০):`}),` উভয় পত্র মিলিয়ে ১৫০ নম্বরে মোট `,(0,p.jsx)(`b`,{children:`৫০`}),` পেলেই পাস এবং ১৫০ নম্বরের ভিত্তিতে সম্মিলিত গ্রেড ও GP নির্ধারিত।`]}),(0,p.jsxs)(`li`,{children:[(0,p.jsx)(`b`,{children:`মোট নম্বরে পাস (পৃথক CQ/MCQ পাস নেই):`}),` ৬ষ্ঠ থেকে ৮ম শ্রেণিতে সৃজনশীল (CQ) ও বহুনির্বাচনি (MCQ)-তে আলাদা পাস নেই — ১০০ নম্বরের বিষয়ে মোট `,(0,p.jsx)(`b`,{children:`৩৩`}),` এবং ৫০ নম্বরের আইসিটি, কৃষি শিক্ষা (সৃজনশীল ৩০ + MCQ ২০ = ৫০) ও গার্হস্থ্য বিজ্ঞানে (সৃজনশীল ৩০ + MCQ ২০ = ৫০) মোট `,(0,p.jsx)(`b`,{children:`১৭`}),` পেলেই পাস।`]}),(0,p.jsxs)(`li`,{children:[(0,p.jsx)(`b`,{children:`৪র্থ বিষয় (কৃষি / গার্হস্থ্য):`}),` ঐচ্ছিক বিষয়ে জিপিএ ২.০০ এর অতিরিক্ত পয়েন্ট মূল জিপিএ-তে যোগ হবে এবং ঐচ্ছিক বিষয়ে ফেল সামগ্রিক ফলে প্রভাব ফেলবে না।`]})]})]})]})]}),b===`processing`&&(0,p.jsxs)(`div`,{className:`exam-card-form full-width-card`,children:[(0,p.jsx)(`div`,{className:`card-header-styled`,children:(0,p.jsxs)(`div`,{children:[(0,p.jsx)(`span`,{className:`card-badge`,children:`অটো প্রসেসিং ইঞ্জিন`}),(0,p.jsx)(`h3`,{children:`⚙️ ফলাফল প্রক্রিয়াকরণ ও মেধা তালিকা গণনা (Result Processing)`})]})}),(0,p.jsx)(`p`,{className:`card-desc`,children:`নির্বাচিত পরীক্ষা ও শ্রেণির সকল শিক্ষার্থীর সংগৃহীত নম্বর থেকে ঢাকা শিক্ষা বোর্ডের নিয়ম অনুযায়ী স্বয়ংক্রিয়ভাবে জিপিএ, লেটার গ্রেড, পাশ-ফেল এবং মেধা তালিকা প্রস্তুত করুন।`}),(0,p.jsxs)(`div`,{className:`exam-processing-box`,children:[(0,p.jsxs)(`div`,{className:`proc-info-line`,children:[(0,p.jsx)(`b`,{children:`নির্বাচিত পরীক্ষা:`}),` `,K?K.name_bn:`পরীক্ষা নির্বাচিত নেই`]}),(0,p.jsxs)(`div`,{className:`proc-info-line`,children:[(0,p.jsx)(`b`,{children:`শিক্ষাবর্ষ:`}),` `,i(D),` | `,(0,p.jsx)(`b`,{children:`শ্রেণি:`}),` শ্রেণি `,i(M)]}),(0,p.jsxs)(`div`,{className:`proc-info-line`,children:[(0,p.jsx)(`b`,{children:`মূল্যায়ন নীতি:`}),` `,G?`বাংলা ও ইংরেজি ২০০ নম্বরে সম্মিলিত মূল্যায়ন + ৪র্থ বিষয় বোনাস`:`বাংলা ও ইংরেজি ১৫০ নম্বরে (১ম ১০০ + ২য় ৫০) সম্মিলিত মূল্যায়ন + ৪র্থ বিষয় বোনাস`]}),(0,p.jsx)(`button`,{type:`button`,className:`btn-modern-primary btn-large`,onClick:bt,disabled:!k,children:`🧮 Result Process চালান`})]}),R?.overall&&(0,p.jsxs)(`div`,{className:`report-cards`,style:{marginTop:`20px`},children:[(0,p.jsxs)(`div`,{children:[(0,p.jsx)(`b`,{children:i(R.overall.students||0)}),(0,p.jsx)(`span`,{children:`মোট পরীক্ষার্থী`})]}),(0,p.jsxs)(`div`,{children:[(0,p.jsx)(`b`,{children:i(R.overall.passed||0)}),(0,p.jsx)(`span`,{children:`উত্তীর্ণ শিক্ষার্থী`})]}),(0,p.jsxs)(`div`,{children:[(0,p.jsx)(`b`,{children:i(R.overall.failed||0)}),(0,p.jsx)(`span`,{children:`অকৃতকার্য`})]}),(0,p.jsxs)(`div`,{children:[(0,p.jsxs)(`b`,{children:[i(R.overall.pass_rate||0),`%`]}),(0,p.jsx)(`span`,{children:`পাসের হার`})]}),(0,p.jsxs)(`div`,{children:[(0,p.jsx)(`b`,{children:i(R.overall.avg_gpa||0)}),(0,p.jsx)(`span`,{children:`গড় GPA`})]}),(0,p.jsxs)(`div`,{children:[(0,p.jsx)(`b`,{children:i(R.overall.gpa5_count||0)}),(0,p.jsx)(`span`,{children:`GPA 5.00 (A+)`})]})]}),(0,p.jsxs)(`div`,{className:`preset-chip-shelf`,style:{marginTop:`20px`},children:[(0,p.jsx)(`span`,{className:`preset-label`,children:`পরবর্তী ধাপে যান:`}),(0,p.jsx)(`button`,{type:`button`,className:`preset-chip`,onClick:()=>x(`tabulation`),children:`📋 ট্যাবুলেশন শিট দেখুন ➜`}),(0,p.jsx)(`button`,{type:`button`,className:`preset-chip`,onClick:()=>x(`marksheet`),children:`📄 মার্কশিট ও প্রোগ্রেস রিপোর্ট দেখুন ➜`}),(0,p.jsx)(`button`,{type:`button`,className:`preset-chip`,onClick:()=>x(`merit`),children:`🏆 মেধা তালিকা দেখুন ➜`}),(0,p.jsx)(`button`,{type:`button`,className:`preset-chip`,style:{color:`#b91c1c`},onClick:()=>x(`failed_list`),children:`⚠️ অকৃতকার্য তালিকা দেখুন ➜`})]})]}),b===`merit`&&(0,p.jsxs)(`div`,{className:`exam-card-table`,children:[(0,p.jsxs)(`div`,{className:`card-header-styled`,children:[(0,p.jsxs)(`div`,{children:[(0,p.jsx)(`span`,{className:`card-badge`,children:G&&N&&N!==`all`&&N!==`সকল বিভাগ`?`${N} চূড়ান্ত মেধা তালিকা`:`চূড়ান্ত মেধা তালিকা`}),(0,p.jsxs)(`h3`,{children:[`🏆 মেধা ও ফলাফল তালিকা — শ্রেণি `,i(M),` `,G&&N&&N!==`all`&&N!==`সকল বিভাগ`?`(${N} — উত্তীর্ণ ${i(Ct.length)} জন)`:`(উত্তীর্ণ ${i(Ct.length)} জন)`,` (`,K?K.name_bn:`পরীক্ষা`,`)`]})]}),(0,p.jsxs)(`div`,{className:`table-action-group`,children:[(0,p.jsx)(`button`,{type:`button`,className:`btn-modern-primary`,style:{background:`#0284c7`,color:`#fff`,borderColor:`#0284c7`,fontWeight:700},onClick:mt,title:`মেধা তালিকা অফিশিয়াল PDF ফরম্যাটে ডাউনলোড করুন`,children:`📥 মেধা তালিকা PDF ডাউনলোড`}),(0,p.jsx)(`button`,{type:`button`,className:`btn-modern-secondary`,onClick:mt,title:`অফিশিয়াল মেধা তালিকা প্রিন্ট করুন`,children:`🖨️ মেধা তালিকা প্রিন্ট`}),(0,p.jsx)(`button`,{type:`button`,className:`btn-modern-action`,onClick:vt,title:`মেধা তালিকা CSV ফাইল ডাউনলোড করুন`,children:`📥 মেধা তালিকা CSV`}),(0,p.jsx)(`button`,{type:`button`,className:`btn-modern-action`,onClick:()=>xt(!0),title:`সর্বশেষ সংরক্ষিত নম্বর থেকে ফলাফল রিফ্রেশ করুন`,children:`🔄 রিফ্রেশ`})]})]}),(0,p.jsx)(`div`,{className:`table-responsive-wrapper`,children:(0,p.jsxs)(`table`,{className:`modern-exam-table`,children:[(0,p.jsx)(`thead`,{children:(0,p.jsxs)(`tr`,{children:[(0,p.jsx)(`th`,{style:{width:`85px`},children:G&&N&&N!==`all`&&N!==`সকল বিভাগ`?`${N} মেধা`:`মেধা স্থান`}),(0,p.jsx)(`th`,{style:{width:`60px`},children:`রোল`}),(0,p.jsx)(`th`,{children:`Student ID`}),(0,p.jsx)(`th`,{children:`শিক্ষার্থীর নাম`}),(0,p.jsx)(`th`,{children:`বিভাগ/গ্রুপ`}),(0,p.jsx)(`th`,{children:`মোট নম্বর`}),(0,p.jsx)(`th`,{children:`শতকরা`}),(0,p.jsx)(`th`,{children:`GPA`}),(0,p.jsx)(`th`,{children:`লেটার গ্রেড`}),(0,p.jsx)(`th`,{children:`ফলাফল`}),(0,p.jsx)(`th`,{children:`অকৃতকার্য বিষয়`})]})}),(0,p.jsxs)(`tbody`,{children:[Ct.map(e=>{let t=e.display_merit||e.dept_merit||e.merit;return(0,p.jsxs)(`tr`,{children:[(0,p.jsx)(`td`,{children:(0,p.jsx)(`b`,{className:`merit-badge ${t===1?`merit-gold`:t===2?`merit-silver`:t===3?`merit-bronze`:``}`,children:i(t)})}),(0,p.jsx)(`td`,{children:(0,p.jsx)(`span`,{className:`roll-pill`,children:i(e.roll_no||`—`)})}),(0,p.jsx)(`td`,{children:(0,p.jsx)(`span`,{className:`code-pill`,children:e.student_id})}),(0,p.jsx)(`td`,{children:(0,p.jsx)(`b`,{children:e.name_bn})}),(0,p.jsx)(`td`,{children:(0,p.jsx)(`span`,{className:`sub-tag-compulsory`,children:e.department||`সাধারণ`})}),(0,p.jsxs)(`td`,{children:[(0,p.jsx)(`b`,{children:e.total_marks}),` `,(0,p.jsxs)(`small`,{className:`text-muted`,children:[`/ `,e.total_full_marks]})]}),(0,p.jsxs)(`td`,{children:[e.percentage,`%`]}),(0,p.jsx)(`td`,{children:(0,p.jsx)(`b`,{style:{fontSize:`15px`,color:`#0b8050`},children:e.gpa})}),(0,p.jsx)(`td`,{children:(0,p.jsx)(`span`,{className:`grade-pill grade-pass`,children:e.final_grade})}),(0,p.jsx)(`td`,{children:(0,p.jsx)(`span`,{className:`status-pill status-active`,children:e.result_status})}),(0,p.jsx)(`td`,{children:e.failed_subjects&&e.failed_subjects.length>0?(0,p.jsx)(`span`,{className:`tab-fail-cell`,style:{padding:`2px 6px`,borderRadius:`4px`},children:e.failed_subjects.join(`, `)}):(0,p.jsx)(`span`,{className:`text-muted`,children:`সব পাস`})})]},e.id||e.student_id)}),!Ct.length&&(0,p.jsx)(`tr`,{children:(0,p.jsx)(`td`,{colSpan:`11`,className:`empty-table-cell`,children:`মেধা তালিকায় প্রদর্শনের মতো কোনো উত্তীর্ণ শিক্ষার্থী পাওয়া যায়নি।`})})]})]})}),(0,p.jsxs)(`div`,{style:{display:`grid`,gridTemplateColumns:`repeat(4, 1fr)`,gap:`16px`,padding:`24px 20px 16px 20px`,borderTop:`1px solid #e2e8f0`,marginTop:`16px`,textAlign:`center`,background:`#fafafa`},children:[(0,p.jsxs)(`div`,{children:[(0,p.jsx)(`div`,{style:{borderTop:`1px dashed #94a3b8`,width:`80%`,margin:`0 auto 6px auto`}}),(0,p.jsx)(`div`,{style:{fontSize:`12px`,fontWeight:600,color:`#334155`},children:`প্রস্তুতকারীর স্বাক্ষর`})]}),(0,p.jsxs)(`div`,{children:[(0,p.jsx)(`div`,{style:{borderTop:`1px dashed #94a3b8`,width:`80%`,margin:`0 auto 6px auto`}}),(0,p.jsx)(`div`,{style:{fontSize:`12px`,fontWeight:600,color:`#334155`},children:`শ্রেণি শিক্ষকের স্বাক্ষর`})]}),(0,p.jsxs)(`div`,{children:[(0,p.jsx)(`div`,{style:{borderTop:`1px dashed #94a3b8`,width:`80%`,margin:`0 auto 6px auto`}}),(0,p.jsx)(`div`,{style:{fontSize:`12px`,fontWeight:600,color:`#334155`},children:`পরীক্ষা কমিটির আহ্বায়কের স্বাক্ষর`})]}),(0,p.jsxs)(`div`,{children:[(0,p.jsx)(`div`,{style:{borderTop:`1px dashed #94a3b8`,width:`80%`,margin:`0 auto 6px auto`}}),(0,p.jsx)(`div`,{style:{fontSize:`12px`,fontWeight:600,color:`#334155`},children:`প্রধান শিক্ষকের স্বাক্ষর ও সিলমোহর`})]})]})]}),b===`failed_list`&&(0,p.jsxs)(`div`,{className:`exam-card-table`,children:[(0,p.jsxs)(`div`,{className:`card-header-styled`,children:[(0,p.jsxs)(`div`,{children:[(0,p.jsx)(`span`,{className:`card-badge`,style:{background:`#fee2e2`,color:`#991b1b`,border:`1px solid #fecaca`},children:G&&N&&N!==`all`&&N!==`সকল বিভাগ`?`${N} অকৃতকার্য তালিকা`:`অকৃতকার্য শিক্ষার্থী তালিকা`}),(0,p.jsxs)(`h3`,{children:[`⚠️ অকৃতকার্য শিক্ষার্থীর তালিকা — শ্রেণি `,i(M),` `,G&&N&&N!==`all`&&N!==`সকল বিভাগ`?`(${N} — মোট ${i(Z.length)} জন)`:`(মোট ${i(Z.length)} জন)`,` (`,K?K.name_bn:`পরীক্ষা`,`)`]})]}),(0,p.jsxs)(`div`,{className:`table-action-group`,children:[(0,p.jsx)(`button`,{type:`button`,className:`btn-modern-primary`,style:{background:`#b91c1c`,color:`#fff`,borderColor:`#b91c1c`,fontWeight:700},onClick:ft,title:`অকৃতকার্য শিক্ষার্থীদের তালিকা অফিশিয়াল PDF ফরম্যাটে ডাউনলোড করুন`,children:`📥 অকৃতকার্য তালিকা PDF ডাউনলোড`}),(0,p.jsx)(`button`,{type:`button`,className:`btn-modern-secondary`,onClick:ft,title:`বিভাগভিত্তিক অকৃতকার্য শিক্ষার্থীদের তালিকা অফিশিয়াল ফরম্যাটে প্রিন্ট করুন`,children:`🖨️ অকৃতকার্য তালিকা প্রিন্ট`}),(0,p.jsx)(`button`,{type:`button`,className:`btn-modern-action`,style:{background:`#0284c7`,color:`#fff`,borderColor:`#0284c7`,fontWeight:600},onClick:pt,title:`অকৃতকার্য শিক্ষার্থীদের তালিকা CSV ফাইল ডাউনলোড করুন`,children:`📥 অকৃতকার্য তালিকা CSV`}),(0,p.jsx)(`button`,{type:`button`,className:`btn-modern-action`,onClick:()=>xt(!0),title:`সর্বশেষ সংরক্ষিত নম্বর থেকে ফলাফল রিফ্রেশ করুন`,children:`🔄 রিফ্রেশ`})]})]}),(0,p.jsxs)(`div`,{style:{display:`flex`,gap:`8px`,flexWrap:`wrap`,padding:`12px 16px`,background:`#f8fafc`,borderBottom:`1px solid #e2e8f0`},children:[(0,p.jsxs)(`div`,{style:{flex:`1 1 110px`,background:`#fff`,border:`1px solid #e2e8f0`,borderRadius:`8px`,padding:`8px 10px`,textAlign:`center`},children:[(0,p.jsx)(`div`,{style:{fontSize:`11px`,color:`#64748b`,fontWeight:600},children:`মোট পরীক্ষার্থী`}),(0,p.jsxs)(`div`,{style:{fontSize:`17px`,fontWeight:800,color:`#0f172a`},children:[i(X.length),` জন`]})]}),(0,p.jsxs)(`div`,{style:{flex:`1 1 125px`,background:`#fef2f2`,border:`1px solid #fecaca`,borderRadius:`8px`,padding:`8px 10px`,textAlign:`center`},children:[(0,p.jsx)(`div`,{style:{fontSize:`11px`,color:`#991b1b`,fontWeight:600},children:`মোট অকৃতকার্য (উপস্থিত)`}),(0,p.jsxs)(`div`,{style:{fontSize:`17px`,fontWeight:800,color:`#dc2626`},children:[i(Z.length),` জন`]})]}),(0,p.jsxs)(`div`,{style:{flex:`1 1 95px`,background:`#fff`,border:`1px solid #e2e8f0`,borderRadius:`8px`,padding:`8px 10px`,textAlign:`center`},children:[(0,p.jsx)(`div`,{style:{fontSize:`11px`,color:`#64748b`,fontWeight:600},children:`অকৃতকার্যের হার`}),(0,p.jsxs)(`div`,{style:{fontSize:`17px`,fontWeight:800,color:`#b91c1c`},children:[i(X.length?(Z.length/X.length*100).toFixed(1):`0`),`%`]})]}),[{key:`1`,label:`১ বিষয়ে ফেল`,val:Q.c1,color:`#d97706`},{key:`2`,label:`২ বিষয়ে ফেল`,val:Q.c2,color:`#ea580c`},{key:`3`,label:`৩ বিষয়ে ফেল`,val:Q.c3,color:`#dc2626`},{key:`4`,label:`৪ বিষয়ে ফেল`,val:Q.c4,color:`#b91c1c`},{key:`5`,label:`৫ বিষয়ে ফেল`,val:Q.c5,color:`#991b1b`}].map(e=>(0,p.jsxs)(`div`,{onClick:()=>Ee(e.key),style:{flex:`1 1 90px`,background:H===e.key?`#fff7ed`:`#fff`,border:H===e.key?`2px solid ${e.color}`:`1px solid #e2e8f0`,borderRadius:`8px`,padding:`8px 8px`,textAlign:`center`,cursor:`pointer`},title:`${e.label} ফিল্টার করতে ক্লিক করুন`,children:[(0,p.jsx)(`div`,{style:{fontSize:`11px`,color:`#64748b`,fontWeight:600},children:e.label}),(0,p.jsxs)(`div`,{style:{fontSize:`17px`,fontWeight:800,color:e.color},children:[i(e.val),` জন`]})]},e.key)),(0,p.jsxs)(`div`,{onClick:()=>Ee(`all_absent`),style:{flex:`1 1 130px`,background:H===`all_absent`?`#f1f5f9`:`#f8fafc`,border:H===`all_absent`?`2px solid #475569`:`1px solid #cbd5e1`,borderRadius:`8px`,padding:`8px 10px`,textAlign:`center`,cursor:`pointer`},title:`সকল বিষয়ে অনুপস্থিত আলাদা তালিকা দেখুন`,children:[(0,p.jsx)(`div`,{style:{fontSize:`11px`,color:`#475569`,fontWeight:700},children:`সকল বিষয়ে অনুপস্থিত (আলাদা)`}),(0,p.jsxs)(`div`,{style:{fontSize:`17px`,fontWeight:800,color:`#334155`},children:[i(Q.cAllAbsent),` জন`]})]})]}),(0,p.jsxs)(`div`,{style:{display:`flex`,flexDirection:`column`,gap:`8px`,padding:`10px 16px`,background:`#fff`,borderBottom:`1px solid #f1f5f9`},children:[(0,p.jsxs)(`div`,{style:{display:`flex`,gap:`10px`,alignItems:`center`,justifyContent:`space-between`,flexWrap:`wrap`},children:[(0,p.jsxs)(`div`,{style:{display:`flex`,gap:`8px`,alignItems:`center`,flexWrap:`wrap`},children:[(0,p.jsx)(`span`,{style:{fontSize:`12px`,fontWeight:600,color:`#475569`},children:`🔍 ফিল্টার:`}),(0,p.jsxs)(`select`,{value:H,onChange:e=>Ee(e.target.value),style:{padding:`5px 10px`,borderRadius:`6px`,border:`1px solid #cbd5e1`,fontSize:`12px`,fontWeight:600},children:[(0,p.jsxs)(`option`,{value:`all`,children:[`সকল অকৃতকার্য (অনুপস্থিত বাদে — `,i(Z.length),` জন)`]}),(0,p.jsxs)(`option`,{value:`1`,children:[`১ বিষয়ে অকৃতকার্য (`,i(Q.c1),` জন)`]}),(0,p.jsxs)(`option`,{value:`2`,children:[`২ বিষয়ে অকৃতকার্য (`,i(Q.c2),` জন)`]}),(0,p.jsxs)(`option`,{value:`3`,children:[`৩ বিষয়ে অকৃতকার্য (`,i(Q.c3),` জন)`]}),(0,p.jsxs)(`option`,{value:`4`,children:[`৪ বিষয়ে অকৃতকার্য (`,i(Q.c4),` জন)`]}),(0,p.jsxs)(`option`,{value:`5`,children:[`৫ বিষয়ে অকৃতকার্য (`,i(Q.c5),` জন)`]}),(0,p.jsxs)(`option`,{value:`6+`,children:[`৬ বা ততোধিক বিষয়ে অকৃতকার্য (`,i(Q.c6Plus),` জন)`]}),(0,p.jsxs)(`option`,{value:`all_absent`,children:[`🚫 সকল বিষয়ে অনুপস্থিত (`,i(Q.cAllAbsent),` জন)`]})]}),(0,p.jsx)(`span`,{style:{fontSize:`11px`,color:`#0369a1`,background:`#f0f9ff`,padding:`3px 8px`,borderRadius:`6px`,border:`1px solid #bae6fd`},children:H===`all_absent`?`রোল ক্রমানুসারে বিন্যস্ত`:`মোট নাম্বারের ভিত্তিতে (সর্বোচ্চ থেকে সর্বনিম্ন)`})]}),(0,p.jsxs)(`div`,{style:{fontSize:`12px`,color:`#64748b`},children:[`প্রদর্শিত হচ্ছে: `,(0,p.jsx)(`b`,{children:i(At.length)}),` জন`]})]}),(0,p.jsxs)(`div`,{style:{display:`flex`,gap:`6px`,alignItems:`center`,flexWrap:`wrap`,paddingTop:`4px`},children:[(0,p.jsx)(`span`,{style:{fontSize:`11.5px`,fontWeight:700,color:`#334155`,marginRight:`4px`},children:`🖨️ আলাদা প্রিন্ট / PDF:`}),[{key:`1`,label:`১ বিষয় PDF`,title:`১ বিষয়ে অকৃতকার্য`,count:Q.c1},{key:`2`,label:`২ বিষয় PDF`,title:`২ বিষয়ে অকৃতকার্য`,count:Q.c2},{key:`3`,label:`৩ বিষয় PDF`,title:`৩ বিষয়ে অকৃতকার্য`,count:Q.c3},{key:`4`,label:`৪ বিষয় PDF`,title:`৪ বিষয়ে অকৃতকার্য`,count:Q.c4},{key:`5`,label:`৫ বিষয় PDF`,title:`৫ বিষয়ে অকৃতকার্য`,count:Q.c5},{key:`6+`,label:`৬+ বিষয় PDF`,title:`৬ বা ততোধিক বিষয়ে অকৃতকার্য`,count:Q.c6Plus}].map(({key:e,label:t,title:n,count:r})=>(0,p.jsxs)(`button`,{type:`button`,className:`btn-modern-action`,disabled:r===0,onClick:()=>ft(e),style:{fontSize:`11.5px`,padding:`4px 10px`,background:r>0?`#fff1f2`:`#f8fafc`,color:r>0?`#991b1b`:`#94a3b8`,border:`1px solid ${r>0?`#fda4af`:`#e2e8f0`}`,fontWeight:700,opacity:r>0?1:.65},title:`${n} শিক্ষার্থীদের তালিকা মোট নাম্বারের ভিত্তিতে আলাদা প্রিন্ট/PDF করুন`,children:[`🖨️ `,t,` (`,i(r),`)`]},e)),(0,p.jsxs)(`button`,{type:`button`,className:`btn-modern-action`,disabled:Q.cAllAbsent===0,onClick:()=>ft(`all_absent`),style:{fontSize:`11.5px`,padding:`4px 10px`,background:Q.cAllAbsent>0?`#f1f5f9`:`#f8fafc`,color:Q.cAllAbsent>0?`#1e293b`:`#94a3b8`,border:`1px solid ${Q.cAllAbsent>0?`#94a3b8`:`#e2e8f0`}`,fontWeight:700,opacity:Q.cAllAbsent>0?1:.65},title:`সকল বিষয়ে অনুপস্থিত শিক্ষার্থীদের আলাদা তালিকা প্রিন্ট/PDF করুন`,children:[`🚫 সকল বিষয়ে অনুপস্থিত PDF (`,i(Q.cAllAbsent),`)`]})]})]}),(0,p.jsx)(`div`,{className:`table-responsive-wrapper`,children:(0,p.jsxs)(`table`,{className:`modern-exam-table`,children:[(0,p.jsx)(`thead`,{children:(0,p.jsxs)(`tr`,{children:[(0,p.jsx)(`th`,{style:{width:`58px`},children:`সিরিয়াল`}),(0,p.jsx)(`th`,{style:{width:`55px`},children:`রোল`}),(0,p.jsx)(`th`,{style:{width:`90px`},children:`Student ID`}),(0,p.jsx)(`th`,{children:`শিক্ষার্থীর নাম`}),(0,p.jsx)(`th`,{children:`বিভাগ/গ্রুপ`}),(0,p.jsx)(`th`,{style:{width:`85px`},children:`ফেল সংখ্যা`}),(0,p.jsx)(`th`,{style:{minWidth:`220px`},children:`অকৃতকার্য বিষয় ও বিবরণ`}),(0,p.jsx)(`th`,{style:{width:`80px`},children:`মোট নম্বর`}),(0,p.jsx)(`th`,{style:{width:`60px`},children:`GPA`}),(0,p.jsx)(`th`,{style:{width:`60px`},children:`গ্রেড`}),(0,p.jsx)(`th`,{children:`অভিভাবকের ফোন`})]})}),(0,p.jsxs)(`tbody`,{children:[(()=>{let e=null;return At.map((t,n)=>{let r=Et(t),a=wt(t),o=t._fail_count_val||Dt(t),s=r||[`1`,`2`,`3`,`4`,`5`,`6+`].includes(H)?n+1:t.tier_serial||n+1,c=t.student?.guardian_phone||t.student?.phone||t.guardian_phone||``,l=H===`all`&&!r&&o!==e;return H===`all`&&!r&&(e=o),(0,p.jsxs)(f.Fragment,{children:[l&&(0,p.jsx)(`tr`,{style:{background:`#fef2f2`},children:(0,p.jsxs)(`td`,{colSpan:`11`,style:{textAlign:`left`,padding:`7px 12px`,fontWeight:800,color:`#991b1b`,fontSize:`12.5px`,borderBottom:`1px solid #fecaca`},children:[`📌 `,i(o),` বিষয়ে অকৃতকার্য তালিকা (মোট নাম্বারের ভিত্তিতে সিরিয়াল ১ থেকে শুরু)`]})}),(0,p.jsxs)(`tr`,{children:[(0,p.jsx)(`td`,{children:(0,p.jsx)(`span`,{style:{fontWeight:800,color:`#0f172a`},children:i(s)})}),(0,p.jsx)(`td`,{children:(0,p.jsx)(`span`,{className:`roll-pill`,children:i(t.roll_no||`—`)})}),(0,p.jsx)(`td`,{children:(0,p.jsx)(`span`,{className:`code-pill`,children:t.student_id})}),(0,p.jsx)(`td`,{children:(0,p.jsx)(`b`,{children:t.name_bn})}),(0,p.jsx)(`td`,{children:(0,p.jsx)(`span`,{className:`sub-tag-compulsory`,children:t.department||`সাধারণ`})}),(0,p.jsx)(`td`,{children:(0,p.jsx)(`span`,{style:{display:`inline-block`,padding:`2px 8px`,borderRadius:`12px`,fontSize:`11px`,fontWeight:700,background:r?`#e2e8f0`:`#fee2e2`,color:r?`#334155`:`#991b1b`,border:`1px solid ${r?`#cbd5e1`:`#fecaca`}`},children:r?`সকল অনুপস্থিত`:`${i(o)}টি বিষয়`})}),(0,p.jsx)(`td`,{children:r?(0,p.jsx)(`span`,{style:{fontSize:`11.5px`,background:`#f1f5f9`,border:`1px solid #cbd5e1`,borderRadius:`4px`,padding:`3px 8px`,color:`#334155`,fontWeight:700},children:`🚫 সকল বিষয়ে অনুপস্থিত`}):a.length>0?(0,p.jsx)(`div`,{style:{display:`flex`,flexDirection:`column`,gap:`4px`},children:a.map((e,t)=>(0,p.jsxs)(`div`,{style:{fontSize:`11px`,background:`#fef2f2`,border:`1px solid #fecaca`,borderRadius:`4px`,padding:`3px 6px`,color:`#991b1b`,textAlign:`left`},children:[(0,p.jsx)(`b`,{children:e.name}),` `,e.total!==``&&(0,p.jsxs)(`span`,{style:{color:`#b91c1c`,fontWeight:600},children:[`(`,e.total,` নম্বর, `,e.grade,`)`]}),e.reason&&(0,p.jsx)(`small`,{style:{display:`block`,color:`#7f1d1d`},children:e.reason})]},t))}):(0,p.jsx)(`span`,{className:`tab-fail-cell`,style:{padding:`2px 6px`,borderRadius:`4px`},children:t.failed_subjects&&t.failed_subjects.length?t.failed_subjects.join(`, `):`সকল বিষয়`})}),(0,p.jsxs)(`td`,{children:[(0,p.jsx)(`b`,{children:t.total_marks}),` `,(0,p.jsxs)(`small`,{className:`text-muted`,children:[`/ `,t.total_full_marks]})]}),(0,p.jsx)(`td`,{children:(0,p.jsx)(`b`,{style:{fontSize:`15px`,color:r?`#475569`:`#dc2626`},children:t.gpa})}),(0,p.jsx)(`td`,{children:(0,p.jsx)(`span`,{className:`grade-pill grade-fail`,children:t.final_grade||`F`})}),(0,p.jsx)(`td`,{children:c?(0,p.jsxs)(`a`,{href:`tel:${c}`,style:{color:`#0369a1`,textDecoration:`none`,fontWeight:600,fontSize:`12px`},children:[`📞 `,c]}):(0,p.jsx)(`span`,{className:`text-muted`,children:`—`})})]})]},t.id||t.student_id)})})(),!Z.length&&!Ot.length&&(0,p.jsx)(`tr`,{children:(0,p.jsxs)(`td`,{colSpan:`11`,className:`empty-table-cell`,style:{padding:`32px 16px`,background:`#f0fdf4`,color:`#166534`},children:[(0,p.jsx)(`div`,{style:{fontSize:`24px`,marginBottom:`8px`},children:`🎉`}),(0,p.jsx)(`b`,{children:`অভিনন্দন! নির্বাচিত শ্রেণি ও বিভাগে কোনো অকৃতকার্য শিক্ষার্থী নেই।`}),(0,p.jsx)(`div`,{style:{fontSize:`12px`,color:`#15803d`,marginTop:`4px`},children:`শতভাগ (১০০%) শিক্ষার্থী সফলভাবে উত্তীর্ণ হয়েছে।`})]})}),(Z.length>0||Ot.length>0)&&!At.length&&(0,p.jsx)(`tr`,{children:(0,p.jsx)(`td`,{colSpan:`11`,className:`empty-table-cell`,children:H===`all_absent`?`নির্বাচিত শ্রেণি ও বিভাগে সকল বিষয়ে অনুপস্থিত কোনো শিক্ষার্থী নেই।`:`নির্বাচিত ফিল্টারে কোনো অকৃতকার্য শিক্ষার্থী পাওয়া যায়নি।`})})]})]})}),Ot.length>0&&H!==`all_absent`&&(0,p.jsxs)(`div`,{style:{margin:`18px 16px 8px 16px`,border:`1px solid #cbd5e1`,borderRadius:`10px`,overflow:`hidden`,background:`#f8fafc`},children:[(0,p.jsxs)(`div`,{style:{display:`flex`,justifyContent:`space-between`,alignItems:`center`,flexWrap:`wrap`,gap:`8px`,padding:`10px 14px`,background:`#e2e8f0`,borderBottom:`1px solid #cbd5e1`},children:[(0,p.jsxs)(`div`,{children:[(0,p.jsxs)(`h4`,{style:{margin:0,fontSize:`14px`,color:`#1e293b`,fontWeight:800},children:[`🚫 সকল বিষয়ে অনুপস্থিত শিক্ষার্থী (`,i(Ot.length),` জন) — অকৃতকার্য তালিকা থেকে আলাদা`]}),(0,p.jsx)(`small`,{style:{color:`#475569`},children:`কোনো বিষয়ের পরীক্ষায় অংশগ্রহণ না করায় এদের মূল অকৃতকার্য তালিকা থেকে পৃথক রাখা হয়েছে।`})]}),(0,p.jsx)(`button`,{type:`button`,className:`btn-modern-secondary`,onClick:()=>ft(`all_absent`),style:{fontSize:`12px`,padding:`5px 12px`,fontWeight:700},children:`🖨️ অনুপস্থিত তালিকা PDF / প্রিন্ট`})]}),(0,p.jsx)(`div`,{className:`table-responsive-wrapper`,children:(0,p.jsxs)(`table`,{className:`modern-exam-table`,style:{marginBottom:0},children:[(0,p.jsx)(`thead`,{children:(0,p.jsxs)(`tr`,{children:[(0,p.jsx)(`th`,{style:{width:`45px`},children:`ক্র.`}),(0,p.jsx)(`th`,{style:{width:`55px`},children:`রোল`}),(0,p.jsx)(`th`,{style:{width:`95px`},children:`Student ID`}),(0,p.jsx)(`th`,{children:`শিক্ষার্থীর নাম`}),(0,p.jsx)(`th`,{children:`বিভাগ/গ্রুপ`}),(0,p.jsx)(`th`,{children:`অবস্থা`}),(0,p.jsx)(`th`,{children:`মোট নম্বর`}),(0,p.jsx)(`th`,{children:`অভিভাবকের ফোন`})]})}),(0,p.jsx)(`tbody`,{children:Ot.map((e,t)=>{let n=e.student?.guardian_phone||e.student?.phone||e.guardian_phone||``;return(0,p.jsxs)(`tr`,{children:[(0,p.jsx)(`td`,{children:(0,p.jsx)(`span`,{className:`text-muted`,children:i(t+1)})}),(0,p.jsx)(`td`,{children:(0,p.jsx)(`span`,{className:`roll-pill`,children:i(e.roll_no||`—`)})}),(0,p.jsx)(`td`,{children:(0,p.jsx)(`span`,{className:`code-pill`,children:e.student_id})}),(0,p.jsx)(`td`,{children:(0,p.jsx)(`b`,{children:e.name_bn})}),(0,p.jsx)(`td`,{children:(0,p.jsx)(`span`,{className:`sub-tag-compulsory`,children:e.department||`সাধারণ`})}),(0,p.jsx)(`td`,{children:(0,p.jsx)(`span`,{style:{display:`inline-block`,padding:`2px 8px`,borderRadius:`10px`,background:`#e2e8f0`,color:`#334155`,fontWeight:700,fontSize:`11px`},children:`সকল বিষয়ে অনুপস্থিত`})}),(0,p.jsx)(`td`,{children:(0,p.jsx)(`b`,{children:i(e.total_marks||0)})}),(0,p.jsx)(`td`,{children:n?(0,p.jsx)(`a`,{href:`tel:${n}`,style:{color:`#0369a1`,fontWeight:600},children:n}):(0,p.jsx)(`span`,{className:`text-muted`,children:`—`})})]},e.id||e.student_id)})})]})})]}),(0,p.jsxs)(`div`,{style:{display:`grid`,gridTemplateColumns:`repeat(4, 1fr)`,gap:`16px`,padding:`24px 20px 16px 20px`,borderTop:`1px solid #fee2e2`,marginTop:`16px`,textAlign:`center`,background:`#fef2f2`},children:[(0,p.jsxs)(`div`,{children:[(0,p.jsx)(`div`,{style:{borderTop:`1px dashed #b91c1c`,width:`80%`,margin:`0 auto 6px auto`}}),(0,p.jsx)(`div`,{style:{fontSize:`12px`,fontWeight:600,color:`#991b1b`},children:`প্রস্তুতকারীর স্বাক্ষর`})]}),(0,p.jsxs)(`div`,{children:[(0,p.jsx)(`div`,{style:{borderTop:`1px dashed #b91c1c`,width:`80%`,margin:`0 auto 6px auto`}}),(0,p.jsx)(`div`,{style:{fontSize:`12px`,fontWeight:600,color:`#991b1b`},children:`শ্রেণি শিক্ষকের স্বাক্ষর`})]}),(0,p.jsxs)(`div`,{children:[(0,p.jsx)(`div`,{style:{borderTop:`1px dashed #b91c1c`,width:`80%`,margin:`0 auto 6px auto`}}),(0,p.jsx)(`div`,{style:{fontSize:`12px`,fontWeight:600,color:`#991b1b`},children:`পরীক্ষা কমিটির আহ্বায়কের স্বাক্ষর`})]}),(0,p.jsxs)(`div`,{children:[(0,p.jsx)(`div`,{style:{borderTop:`1px dashed #b91c1c`,width:`80%`,margin:`0 auto 6px auto`}}),(0,p.jsx)(`div`,{style:{fontSize:`12px`,fontWeight:600,color:`#991b1b`},children:`প্রধান শিক্ষকের স্বাক্ষর ও সিলমোহর`})]})]})]}),b===`tabulation`&&(0,p.jsxs)(`div`,{className:`exam-card-table tabulation-legal-print-card`,children:[(0,p.jsx)(`style`,{children:`
            @media print {
              @page {
                size: legal landscape;
                margin: 14mm 6mm 14mm 6mm;
              }
              .tabulation-legal-print-card .card-header-styled {
                padding-bottom: 10px !important;
                margin-bottom: 10px !important;
              }
              .tabulation-legal-print-card {
                border: none !important;
                box-shadow: none !important;
                padding: 0 !important;
              }
              .tabulation-legal-print-card .table-action-group,
              .tabulation-legal-print-card .card-badge {
                display: none !important;
              }
              .tabulation-legal-print-card .tabulation-matrix-container {
                overflow: visible !important;
              }
              .tabulation-legal-print-card .tabulation-table {
                width: 100% !important;
                font-size: 7.5px !important;
              }
              .tabulation-legal-print-card .tabulation-table th,
              .tabulation-legal-print-card .tabulation-table td {
                padding: 2px 1px !important;
              }
            }
          `}),(0,p.jsxs)(`div`,{className:`card-header-styled`,children:[(0,p.jsxs)(`div`,{children:[(0,p.jsx)(`span`,{className:`card-badge`,children:`মাস্টার ট্যাবুলেশন শিট`}),(0,p.jsxs)(`h3`,{children:[`📋 মাস্টার ট্যাবুলেশন শিট — শ্রেণি `,i(M),` (`,K?K.name_bn:`পরীক্ষা`,`)`]})]}),(0,p.jsxs)(`div`,{className:`table-action-group`,children:[(0,p.jsx)(`button`,{type:`button`,className:`btn-modern-action`,style:{background:`#0284c7`,color:`#fff`,borderColor:`#0284c7`,fontWeight:600},onClick:ut,title:`শ্রেণির সকল বিষয়ের মাস্টার ট্যাবুলেশন শিট CSV ফাইল ডাউনলোড করুন`,children:`📥 মাস্টার শিট CSV`}),(0,p.jsxs)(`label`,{className:`btn-modern-action`,style:{background:`#059669`,color:`#fff`,borderColor:`#059669`,fontWeight:600,cursor:`pointer`,display:`inline-flex`,alignItems:`center`,gap:`5px`},title:`সকল বিষয়ের মার্কস পূরণকৃত CSV আপলোড করে মাস্টার শিট হালনাগাদ করুন`,children:[`📤 মাস্টার শিট CSV আপলোড`,(0,p.jsx)(`input`,{type:`file`,accept:`.csv,text/csv`,style:{display:`none`},onChange:yt})]}),(0,p.jsx)(`button`,{type:`button`,className:`btn-modern-action`,onClick:()=>xt(!0),title:`সর্বশেষ সংরক্ষিত নম্বর থেকে ফলাফল রিফ্রেশ করুন`,children:`🔄 রিফ্রেশ`}),(0,p.jsx)(`button`,{type:`button`,className:`btn-modern-primary`,style:{background:`#0284c7`,color:`#fff`,borderColor:`#0284c7`,fontWeight:700},onClick:dt,title:`ট্যাবুলেশন শিট সরাসরি PDF ডাউনলোড ও সংরক্ষণ করুন (Legal Landscape)`,children:`📥 ট্যাবুলেশন শিট PDF ডাউনলোড`}),(0,p.jsx)(`button`,{type:`button`,className:`btn-modern-primary`,style:{background:`#047857`,color:`#fff`,borderColor:`#047857`,fontWeight:700},onClick:dt,title:`Legal Landscape (লিগ্যাল পেজ ল্যান্ডস্কেপ) সাইজে প্রিন্ট করুন`,children:`🖨️ প্রিন্ট মাস্টার শিট (Legal Landscape)`})]})]}),(0,p.jsx)(`div`,{style:{padding:`8px 16px`,background:`#eff6ff`,border:`1px solid #bfdbfe`,borderRadius:`8px`,marginBottom:`12px`,fontSize:`13px`,color:`#1e3a8a`,display:`flex`,alignItems:`center`,gap:`8px`},children:G?(0,p.jsxs)(`span`,{children:[`📌 `,(0,p.jsx)(`b`,{children:`৯ম ও ১০ম শ্রেণি বোর্ড গ্রেডিং নিয়ম:`}),` বাংলা (১ম ও ২য় পত্র মিলিয়ে ২০০ নম্বরে CQ পাস ৪৬, MCQ পাস ২০, মোট পাস ৬৬) এবং ইংরেজি (১ম ও ২য় পত্র মিলিয়ে ২০০ নম্বরে মোট পাস ৬৬)। উভয় পত্রের সমন্বিত নম্বরের ভিত্তিতে গ্রেড ও জিপিএ নির্ধারিত।`]}):(0,p.jsxs)(`span`,{children:[`📌 `,(0,p.jsx)(`b`,{children:`৬ষ্ঠ - ৮ম শ্রেণি বোর্ড গ্রেডিং নিয়ম:`}),` ৬ষ্ঠ থেকে ৮ম শ্রেণিতে CQ ও MCQ-তে আলাদা পাস নেই — ১০০ নম্বরের বিষয়ে মোট ৩৩ এবং বাংলা (১ম ১০০ + ২য় ৫০ [সৃজনশীল ৩৫ + MCQ ১৫] = ১৫০) ও ইংরেজি (১ম ১০০ + ২য় ৫০ = ১৫০) বিষয়ে উভয় পত্র মিলিয়ে মোট ৫০ পেলেই পাস।`]})}),(0,p.jsx)(`div`,{className:`tabulation-matrix-container`,children:(0,p.jsxs)(`table`,{className:`tabulation-table`,children:[(0,p.jsxs)(`thead`,{children:[(0,p.jsxs)(`tr`,{children:[(0,p.jsx)(`th`,{rowSpan:`2`,style:{width:`50px`},children:`রোল`}),(0,p.jsx)(`th`,{rowSpan:`2`,style:{minWidth:`150px`},children:`শিক্ষার্থীর নাম`}),$e.map(e=>(0,p.jsx)(`th`,{colSpan:`4`,className:`tab-sub-head`,children:e.headerTitle},e.code)),(0,p.jsx)(`th`,{rowSpan:`2`,children:`সর্বমোট`}),(0,p.jsx)(`th`,{rowSpan:`2`,children:`GPA`}),(0,p.jsx)(`th`,{rowSpan:`2`,children:`গ্রেড`}),(0,p.jsx)(`th`,{rowSpan:`2`,children:`ফলাফল`})]}),(0,p.jsx)(`tr`,{children:$e.map(e=>(0,p.jsxs)(f.Fragment,{children:[(0,p.jsx)(`th`,{className:`tab-sub-col`,children:`CQ`}),(0,p.jsx)(`th`,{className:`tab-sub-col`,children:`MCQ`}),(0,p.jsx)(`th`,{className:`tab-sub-col`,children:`Prac`}),(0,p.jsx)(`th`,{className:`tab-sub-col`,children:`মোট`})]},`${e.code}-heads`))})]}),(0,p.jsxs)(`tbody`,{children:[St.map(e=>(0,p.jsxs)(`tr`,{children:[(0,p.jsx)(`td`,{children:(0,p.jsx)(`span`,{className:`roll-pill`,children:i(e.roll_no)})}),(0,p.jsx)(`td`,{style:{textAlign:`left`},children:(0,p.jsx)(`b`,{children:e.name_bn})}),$e.map(t=>{let n=et(e,t);if(!n)return(0,p.jsxs)(f.Fragment,{children:[(0,p.jsx)(`td`,{className:`text-muted tab-sub-col`,children:`—`}),(0,p.jsx)(`td`,{className:`text-muted tab-sub-col`,children:`—`}),(0,p.jsx)(`td`,{className:`text-muted tab-sub-col`,children:`—`}),(0,p.jsx)(`td`,{className:`text-muted tab-sub-col`,children:`—`})]},`${e.id}-${t.code}-na`);let r=null;return t.isMerged&&(String(n.code)===`111`?r=(0,p.jsx)(`span`,{style:{fontSize:`9px`,color:`#047857`,display:`block`,fontWeight:600},children:`ইসলাম`}):String(n.code)===`112`?r=(0,p.jsx)(`span`,{style:{fontSize:`9px`,color:`#b45309`,display:`block`,fontWeight:600},children:`হিন্দু`}):String(n.code)===`126`?r=(0,p.jsx)(`span`,{style:{fontSize:`9px`,color:`#1d4ed8`,display:`block`,fontWeight:600},children:`উ: গণিত`}):String(n.code)===`134`?r=(0,p.jsx)(`span`,{style:{fontSize:`9px`,color:`#15803d`,display:`block`,fontWeight:600},children:`কৃষি`}):String(n.code)===`151`&&(r=(0,p.jsx)(`span`,{style:{fontSize:`9px`,color:`#be185d`,display:`block`,fontWeight:600},children:`গার্হস্থ্য`}))),(0,p.jsxs)(f.Fragment,{children:[(0,p.jsx)(`td`,{className:`tab-sub-col`,children:n.written_max>0&&n.written!==null&&n.written!==void 0?n.written:`—`}),(0,p.jsx)(`td`,{className:`tab-sub-col`,children:n.mcq_max>0&&n.mcq!==null&&n.mcq!==void 0?n.mcq:`—`}),(0,p.jsx)(`td`,{className:`tab-sub-col`,children:n.practical_max>0&&n.practical!==null&&n.practical!==void 0?n.practical:`—`}),(0,p.jsxs)(`td`,{className:`tab-sub-col ${n.is_pass?`tab-pass-cell`:`tab-fail-cell`}`,title:n.is_combined?`${n.combined_title}: মোট প্রাপ্ত ${n.combined_total}, গ্রেড ${n.letter_grade}`:``,children:[(0,p.jsx)(`b`,{children:n.total}),(0,p.jsx)(`div`,{style:{fontSize:`10px`},children:n.letter_grade}),r]})]},`${e.id}-${t.code}`)}),(0,p.jsx)(`td`,{children:(0,p.jsx)(`b`,{children:e.total_marks})}),(0,p.jsx)(`td`,{children:(0,p.jsx)(`b`,{style:{color:e.is_pass?`#0b8050`:`#dc2626`},children:e.gpa})}),(0,p.jsx)(`td`,{children:(0,p.jsx)(`span`,{className:`grade-pill ${e.is_pass?`grade-pass`:`grade-fail`}`,children:e.final_grade})}),(0,p.jsx)(`td`,{children:(0,p.jsx)(`span`,{className:`status-pill ${e.is_pass?`status-active`:`status-completed`}`,children:e.result_status})})]},e.id||e.student_id)),!St.length&&(0,p.jsx)(`tr`,{children:(0,p.jsx)(`td`,{colSpan:2+$e.length*4+4,className:`empty-table-cell`,children:`ট্যাবুলেশন শিট দেখতে আগে ফলাফল প্রসেস সম্পন্ন করুন।`})})]})]})})]}),b===`marksheet`&&(0,p.jsxs)(`div`,{className:`marksheet-console-wrapper`,children:[(0,p.jsxs)(`div`,{className:`marksheet-nav-toolbar no-print`,style:{display:`flex`,flexWrap:`wrap`,gap:`10px`,alignItems:`center`,justifyContent:`space-between`,marginBottom:`14px`,background:`#f8fafc`,padding:`10px 14px`,borderRadius:`8px`,border:`1px solid #e2e8f0`},children:[(0,p.jsxs)(`div`,{className:`student-selector-box`,style:{display:`flex`,alignItems:`center`,gap:`8px`},children:[(0,p.jsx)(`label`,{style:{fontWeight:700,whiteSpace:`nowrap`,fontSize:`13px`},children:`শিক্ষার্থী নির্বাচন:`}),(0,p.jsx)(`select`,{value:L,onChange:e=>ye(Number(e.target.value)),style:{padding:`6px 12px`,borderRadius:`6px`,border:`1px solid #cbd5e1`,fontWeight:600,fontSize:`13px`,background:`#fff`},children:X.map((e,t)=>(0,p.jsxs)(`option`,{value:t,children:[`রোল: `,i(e.roll_no),` — `,e.name_bn,` (`,e.student_id,`) — জিপিএ: `,i(e.gpa)]},e.id||t))})]}),(0,p.jsxs)(`div`,{className:`signature-type-selector-box`,style:{display:`inline-flex`,alignItems:`center`,gap:`5px`,background:`#fff`,padding:`4px 8px`,borderRadius:`6px`,border:`1px solid #cbd5e1`},children:[(0,p.jsx)(`span`,{style:{fontWeight:700,whiteSpace:`nowrap`,fontSize:`12px`,color:`#334155`},children:`✍️ স্বাক্ষর:`}),(0,p.jsxs)(`button`,{type:`button`,onClick:()=>De(`auto`),style:{padding:`3px 8px`,fontSize:`11px`,fontWeight:U===`auto`?700:500,background:U===`auto`?`#0284c7`:`#f1f5f9`,color:U===`auto`?`#fff`:`#475569`,border:`1px solid`,borderColor:U===`auto`?`#0284c7`:`#cbd5e1`,borderRadius:`4px`,cursor:`pointer`},title:`স্বয়ংক্রিয় প্রমিত নিয়ম: প্রোগ্রেস রিপোর্টে ৪টি স্বাক্ষর (প্রস্তুতকারী ও অভিভাবক উভয়ই), একাডেমিক ট্রান্সক্রিপ্টে ৩টি স্বাক্ষর (প্রস্তুতকারী)`,children:[`স্বয়ংক্রিয় (`,qe?`৪টি`:`৩টি`,`)`]}),(0,p.jsx)(`button`,{type:`button`,onClick:()=>De(`both`),style:{padding:`3px 8px`,fontSize:`11px`,fontWeight:U===`both`?700:500,background:U===`both`?`#0284c7`:`#f1f5f9`,color:U===`both`?`#fff`:`#475569`,border:`1px solid`,borderColor:U===`both`?`#0284c7`:`#cbd5e1`,borderRadius:`4px`,cursor:`pointer`},title:`প্রস্তুতকারী | শ্রেণি শিক্ষক | অভিভাবক | প্রধান শিক্ষক (৪ কলাম)`,children:`৪টি স্বাক্ষর (উভয়ই)`}),(0,p.jsx)(`button`,{type:`button`,onClick:()=>De(`preparer`),style:{padding:`3px 8px`,fontSize:`11px`,fontWeight:U===`preparer`?700:500,background:U===`preparer`?`#0284c7`:`#f1f5f9`,color:U===`preparer`?`#fff`:`#475569`,border:`1px solid`,borderColor:U===`preparer`?`#0284c7`:`#cbd5e1`,borderRadius:`4px`,cursor:`pointer`},title:`প্রস্তুতকারী | শ্রেণি শিক্ষক | প্রধান শিক্ষক (৩ কলাম)`,children:`প্রস্তুতকারী (৩টি)`}),(0,p.jsx)(`button`,{type:`button`,onClick:()=>De(`guardian`),style:{padding:`3px 8px`,fontSize:`11px`,fontWeight:U===`guardian`?700:500,background:U===`guardian`?`#0284c7`:`#f1f5f9`,color:U===`guardian`?`#fff`:`#475569`,border:`1px solid`,borderColor:U===`guardian`?`#0284c7`:`#cbd5e1`,borderRadius:`4px`,cursor:`pointer`},title:`শ্রেণি শিক্ষক | অভিভাবক | প্রধান শিক্ষক (৩ কলাম)`,children:`অভিভাবক (৩টি)`})]}),(0,p.jsxs)(`div`,{className:`nav-buttons-group`,style:{display:`flex`,gap:`8px`,flexWrap:`wrap`,alignItems:`center`},children:[(0,p.jsx)(`button`,{type:`button`,className:`btn-modern-action`,onClick:()=>xt(!0),title:`সর্বশেষ সংরক্ষিত নম্বর থেকে ফলাফল রিফ্রেশ করুন`,style:{background:`#f0fdf4`,color:`#166534`,borderColor:`#bbf7d0`,fontWeight:600},children:`🔄 রিফ্রেশ`}),(0,p.jsx)(`button`,{type:`button`,className:`btn-modern-action`,disabled:L<=0,onClick:()=>ye(e=>Math.max(0,e-1)),children:`⬅ পূর্ববর্তী`}),(0,p.jsx)(`button`,{type:`button`,className:`btn-modern-action`,disabled:L>=X.length-1,onClick:()=>ye(e=>Math.min(X.length-1,e+1)),children:`পরবর্তী ➜`}),(0,p.jsxs)(`button`,{type:`button`,className:`btn-modern-primary`,onClick:Gt,title:`বর্তমানে নির্বাচিত একক শিক্ষার্থীর ${Qe} সরাসরি PDF ডাউনলোড ও সংরক্ষণ করুন`,style:{background:`#0284c7`,borderColor:`#0284c7`,color:`#fff`,padding:`6px 14px`,borderRadius:`6px`,fontWeight:700,fontSize:`13px`},children:[`📥 এই `,q?`ট্রান্সক্রিপ্ট`:`মার্কশিট`,` PDF ডাউনলোড`]}),(0,p.jsxs)(`button`,{type:`button`,className:`btn-modern-secondary`,onClick:Gt,title:`বর্তমানে নির্বাচিত একক শিক্ষার্থীর ${Qe} প্রিন্ট করুন (A4)`,style:{padding:`6px 14px`,borderRadius:`6px`,fontWeight:700,fontSize:`13px`},children:[`🖨️ এই `,q?`ট্রান্সক্রিপ্ট`:`প্রোগ্রেস রিপোর্ট`,` প্রিন্ট (A4)`]}),(0,p.jsxs)(`button`,{type:`button`,onClick:()=>Wt(X),title:`শ্রেণির সকল শিক্ষার্থীর ${Qe} একসাথে PDF ডাউনলোড ও সেভ করুন`,style:{background:`#0284c7`,color:`#fff`,border:`none`,padding:`6px 14px`,borderRadius:`6px`,fontWeight:800,cursor:`pointer`,fontSize:`13px`,display:`inline-flex`,alignItems:`center`,gap:`6px`,boxShadow:`0 2px 4px rgba(2, 132, 199, 0.25)`},children:[`📥 সকল `,q?`একাডেমিক ট্রান্সক্রিপ্ট`:`প্রোগ্রেস রিপোর্ট`,` PDF (`,i(X.length),` জন)`]}),(0,p.jsxs)(`button`,{type:`button`,onClick:()=>Wt(X),title:`শ্রেণির সকল শিক্ষার্থীর ${Qe} একসাথে একের পর এক আলাদা পৃষ্ঠায় প্রিন্ট করুন`,style:{background:`#047857`,color:`#fff`,border:`none`,padding:`6px 14px`,borderRadius:`6px`,fontWeight:800,cursor:`pointer`,fontSize:`13px`,display:`inline-flex`,alignItems:`center`,gap:`6px`,boxShadow:`0 2px 4px rgba(4, 120, 87, 0.25)`},children:[`🖨️ সকল `,q?`একাডেমিক ট্রান্সক্রিপ্ট`:`প্রোগ্রেস রিপোর্ট`,` প্রিন্ট`]}),(0,p.jsxs)(`button`,{type:`button`,onClick:()=>xe(!be),title:`রোল নম্বর রেঞ্জ বা পাস/ফেল অনুসারে একাধিক প্রগ্রেস রিপোর্ট প্রিন্ট`,style:{background:be?`#334155`:`#fff`,color:be?`#fff`:`#334155`,border:`1px solid #cbd5e1`,padding:`6px 12px`,borderRadius:`6px`,fontWeight:600,cursor:`pointer`,fontSize:`12.5px`},children:[`⚙️ রোল রেঞ্জ / কাস্টম ব্যাচ `,be?`▲`:`▼`]})]})]}),be&&(0,p.jsxs)(`div`,{style:{background:`#f0fdf4`,border:`1.5px solid #059669`,borderRadius:`8px`,padding:`12px 18px`,marginBottom:`16px`,animation:`fadeIn 0.2s ease`},className:`no-print`,children:[(0,p.jsxs)(`div`,{style:{display:`flex`,justifyContent:`space-between`,alignItems:`center`,marginBottom:`10px`,borderBottom:`1px dashed #a7f3d0`,paddingBottom:`6px`},children:[(0,p.jsxs)(`b`,{style:{color:`#065f46`,fontSize:`13.5px`,display:`flex`,alignItems:`center`,gap:`6px`},children:[`📑 একাধিক শিক্ষার্থীর `,q?`একাডেমিক ট্রান্সক্রিপ্ট`:`প্রোগ্রেস রিপোর্ট`,` একসাথে প্রিন্ট অপশন (ব্যাচ প্রিন্ট)`]}),(0,p.jsxs)(`span`,{style:{fontSize:`12px`,color:`#047857`},children:[`* প্রতিটি শিক্ষার্থীর `,q?`ট্রান্সক্রিপ্ট`:`প্রোগ্রেস রিপোর্ট`,` স্বয়ংক্রিয়ভাবে আলাদা আলাদা A4 পেজে প্রিন্ট হবে`]})]}),(0,p.jsxs)(`div`,{style:{display:`flex`,flexWrap:`wrap`,gap:`16px`,alignItems:`center`},children:[(0,p.jsxs)(`label`,{style:{display:`inline-flex`,alignItems:`center`,gap:`6px`,cursor:`pointer`,fontSize:`13px`,fontWeight:600,color:`#1e293b`},children:[(0,p.jsx)(`input`,{type:`radio`,name:`batchMode`,value:`all`,checked:B===`all`,onChange:()=>Se(`all`)}),`শ্রেণির সকল শিক্ষার্থী (`,i(X.length),` জন)`]}),(0,p.jsxs)(`label`,{style:{display:`inline-flex`,alignItems:`center`,gap:`6px`,cursor:`pointer`,fontSize:`13px`,fontWeight:600,color:`#1e293b`},children:[(0,p.jsx)(`input`,{type:`radio`,name:`batchMode`,value:`range`,checked:B===`range`,onChange:()=>Se(`range`)}),`রোল নম্বর রেঞ্জ:`]}),B===`range`&&(0,p.jsxs)(`div`,{style:{display:`inline-flex`,alignItems:`center`,gap:`6px`,background:`#fff`,padding:`3px 8px`,borderRadius:`5px`,border:`1px solid #cbd5e1`},children:[(0,p.jsx)(`span`,{style:{fontSize:`12px`,color:`#64748b`},children:`রোল হতে:`}),(0,p.jsx)(`input`,{type:`number`,placeholder:`যেমন: ১`,value:Ce,onChange:e=>we(e.target.value),style:{width:`65px`,padding:`3px 6px`,border:`1px solid #cbd5e1`,borderRadius:`4px`,fontSize:`12.5px`}}),(0,p.jsx)(`span`,{style:{fontSize:`12px`,color:`#64748b`},children:`পর্যন্ত:`}),(0,p.jsx)(`input`,{type:`number`,placeholder:`যেমন: ২৫`,value:Te,onChange:e=>V(e.target.value),style:{width:`65px`,padding:`3px 6px`,border:`1px solid #cbd5e1`,borderRadius:`4px`,fontSize:`12.5px`}})]}),(0,p.jsxs)(`label`,{style:{display:`inline-flex`,alignItems:`center`,gap:`6px`,cursor:`pointer`,fontSize:`13px`,fontWeight:600,color:`#1e293b`},children:[(0,p.jsx)(`input`,{type:`radio`,name:`batchMode`,value:`passed`,checked:B===`passed`,onChange:()=>Se(`passed`)}),`শুধুমাত্র উত্তীর্ণ / পাস (`,i(X.filter(e=>e.result_status===`উত্তীর্ণ`||e.final_grade!==`F`).length),` জন)`]}),(0,p.jsxs)(`label`,{style:{display:`inline-flex`,alignItems:`center`,gap:`6px`,cursor:`pointer`,fontSize:`13px`,fontWeight:600,color:`#1e293b`},children:[(0,p.jsx)(`input`,{type:`radio`,name:`batchMode`,value:`failed`,checked:B===`failed`,onChange:()=>Se(`failed`)}),`অনুত্তীর্ণ / ফেল (`,i(X.filter(e=>e.result_status!==`উত্তীর্ণ`&&e.final_grade===`F`).length),` জন)`]}),(0,p.jsxs)(`div`,{style:{display:`inline-flex`,gap:`8px`,marginLeft:`auto`},children:[(0,p.jsxs)(`button`,{type:`button`,onClick:qt,style:{background:`#0284c7`,color:`#fff`,border:`none`,padding:`7px 16px`,borderRadius:`6px`,fontWeight:700,cursor:`pointer`,fontSize:`13px`,boxShadow:`0 2px 4px rgba(2, 132, 199, 0.25)`},title:`নির্বাচিত শিক্ষার্থীদের ${Qe} PDF হিসেবে সেভ করুন`,children:[`📥 নির্বাচিত `,q?`ট্রান্সক্রিপ্ট`:`প্রোগ্রেস রিপোর্ট`,` PDF (`,i(Kt().length),` জন)`]}),(0,p.jsx)(`button`,{type:`button`,onClick:qt,style:{background:`#047857`,color:`#fff`,border:`none`,padding:`7px 16px`,borderRadius:`6px`,fontWeight:700,cursor:`pointer`,fontSize:`13px`,boxShadow:`0 2px 4px rgba(4, 120, 87, 0.25)`},title:`নির্বাচিত শিক্ষার্থীদের প্রগ্রেস রিপোর্ট সরাসরি প্রিন্ট করুন`,children:`🖨️ প্রিন্ট করুন`})]})]})]}),$?(0,p.jsxs)(`div`,{className:`official-marksheet-wrapper`,id:`official-academic-transcript`,children:[(0,p.jsxs)(`div`,{className:`transcript-top-content`,children:[(0,p.jsxs)(`div`,{className:`transcript-official-header`,children:[(0,p.jsx)(`h1`,{className:`transcript-school-name`,children:`মগড়া পালস্ ইউনিয়ন উচ্চ বিদ্যালয়`}),(0,p.jsx)(`div`,{className:`transcript-school-line`,children:`ডাকঘর: মগড়া, উপজেলা: কালিহাতী, জেলা: টাঙ্গাইল`}),(0,p.jsx)(`div`,{className:`transcript-school-line`,children:`স্থাপিত: ১৯৪৬`}),(0,p.jsx)(`div`,{className:`transcript-school-eiin`,children:`EIIN: 114290`})]}),(0,p.jsx)(`div`,{className:`marksheet-exam-title-badge`,children:(0,p.jsx)(`span`,{children:Ze})}),(0,p.jsxs)(`div`,{className:`marksheet-top-info-grid`,children:[(0,p.jsxs)(`div`,{className:`marksheet-student-card`,children:[(0,p.jsxs)(`div`,{className:`info-row`,children:[(0,p.jsx)(`b`,{children:`শিক্ষার্থীর নাম:`}),` `,$.name_bn,` `,$.name_en?`(${$.name_en.toUpperCase()})`:``]}),(0,p.jsxs)(`div`,{className:`info-row`,children:[(0,p.jsx)(`b`,{children:`Student ID:`}),` `,$.student_id,` | `,(0,p.jsx)(`b`,{children:`রোল নম্বর:`}),` `,i($.roll_no)]}),(0,p.jsxs)(`div`,{className:`info-row`,children:[(0,p.jsx)(`b`,{children:`শ্রেণি:`}),` শ্রেণি `,i(M),` | `,(0,p.jsx)(`b`,{children:`শাখা:`}),` `,$.section||(G?`বিজ্ঞান বিভাগ`:`A`)]}),(0,p.jsxs)(`div`,{className:`info-row`,children:[(0,p.jsx)(`b`,{children:`বিভাগ / গ্রুপ:`}),` `,$.department||(G?`বিজ্ঞান`:`সাধারণ`)]})]}),(0,p.jsxs)(`div`,{className:`marksheet-student-card`,children:[(0,p.jsxs)(`div`,{className:`info-row`,children:[(0,p.jsx)(`b`,{children:`পিতার নাম:`}),` `,$.student?.father_name||$.father_name||`মুহাম্মদ আবুবকর সিদ্দিক`]}),(0,p.jsxs)(`div`,{className:`info-row`,children:[(0,p.jsx)(`b`,{children:`মাতার নাম:`}),` `,$.student?.mother_name||$.mother_name||`তাহমিনা`]}),(0,p.jsxs)(`div`,{className:`info-row`,children:[(0,p.jsx)(`b`,{children:`শিক্ষাবর্ষ:`}),` `,i(D),` খ্রি.`]}),(0,p.jsxs)(`div`,{className:`info-row`,children:[(0,p.jsx)(`b`,{children:`পরীক্ষার নাম:`}),` `,K?K.name_bn:q?`নির্বাচনী পরীক্ষা`:`অর্ধ-বার্ষিক পরীক্ষা`]})]})]}),(0,p.jsxs)(`table`,{className:`marksheet-subjects-table marksheet-board-table`,children:[(0,p.jsxs)(`thead`,{children:[(0,p.jsxs)(`tr`,{children:[(0,p.jsx)(`th`,{rowSpan:`2`,style:{width:`75px`},children:`Subject Code`}),(0,p.jsx)(`th`,{rowSpan:`2`,style:{textAlign:`center`},children:`Subject Name`}),(0,p.jsx)(`th`,{colSpan:`4`,children:`Marks`}),(0,p.jsx)(`th`,{rowSpan:`2`,style:{width:`80px`},children:`Grade`})]}),(0,p.jsxs)(`tr`,{children:[(0,p.jsx)(`th`,{style:{width:`75px`},children:`CQ/Theory`}),(0,p.jsx)(`th`,{style:{width:`65px`},children:`MCQ`}),(0,p.jsx)(`th`,{style:{width:`65px`},children:`Practical`}),(0,p.jsx)(`th`,{style:{width:`70px`},children:`Total`})]})]}),(0,p.jsx)(`tbody`,{children:Pt.map(e=>{let t=String(e.code||``);if(t===`101`)return(0,p.jsxs)(`tr`,{children:[(0,p.jsx)(`td`,{children:(0,p.jsx)(`b`,{children:`101`})}),(0,p.jsx)(`td`,{className:`text-left`,children:(0,p.jsx)(`b`,{children:`BANGLA-I`})}),(0,p.jsx)(`td`,{children:e.absent?`অনুপস্থিত`:e.written!==``&&e.written!==null&&e.written!==void 0?e.written:0}),(0,p.jsx)(`td`,{children:e.mcq_max>0?e.absent?`অনুপস্থিত`:e.mcq!==``&&e.mcq!==null&&e.mcq!==void 0?e.mcq:0:`—`}),(0,p.jsx)(`td`,{rowSpan:Ft?2:1,children:`—`}),(0,p.jsx)(`td`,{rowSpan:Ft?2:1,children:(0,p.jsx)(`b`,{children:Ft?zt:e.absent?0:e.total})}),(0,p.jsxs)(`td`,{rowSpan:Ft?2:1,className:`transcript-grade-cell`,children:[(0,p.jsx)(`div`,{className:`grade-letter`,children:e.letter_grade}),(0,p.jsxs)(`div`,{className:`grade-gp`,children:[`GP `,e.gp.toFixed(2)]})]})]},e.code||e.subject_id);if(t===`102`)return(0,p.jsxs)(`tr`,{children:[(0,p.jsx)(`td`,{children:(0,p.jsx)(`b`,{children:`102`})}),(0,p.jsx)(`td`,{className:`text-left`,children:(0,p.jsx)(`b`,{children:`BANGLA-II`})}),(0,p.jsx)(`td`,{children:e.absent?`অনুপস্থিত`:e.written!==``&&e.written!==null&&e.written!==void 0?e.written:0}),(0,p.jsx)(`td`,{children:e.mcq_max>0?e.absent?`অনুপস্থিত`:e.mcq!==``&&e.mcq!==null&&e.mcq!==void 0?e.mcq:0:`—`}),!Ft&&(0,p.jsxs)(p.Fragment,{children:[(0,p.jsx)(`td`,{children:`—`}),(0,p.jsx)(`td`,{children:(0,p.jsx)(`b`,{children:e.absent?0:e.total})}),(0,p.jsxs)(`td`,{className:`transcript-grade-cell`,children:[(0,p.jsx)(`div`,{className:`grade-letter`,children:e.letter_grade}),(0,p.jsxs)(`div`,{className:`grade-gp`,children:[`GP `,e.gp.toFixed(2)]})]})]})]},e.code||e.subject_id);if(t===`107`)return(0,p.jsxs)(`tr`,{children:[(0,p.jsx)(`td`,{children:(0,p.jsx)(`b`,{children:`107`})}),(0,p.jsx)(`td`,{className:`text-left`,children:(0,p.jsx)(`b`,{children:`ENGLISH-I`})}),(0,p.jsx)(`td`,{children:e.absent?`অনুপস্থিত`:e.written!==``&&e.written!==null&&e.written!==void 0?e.written:e.total}),(0,p.jsx)(`td`,{rowSpan:It?2:1,children:`—`}),(0,p.jsx)(`td`,{rowSpan:It?2:1,children:`—`}),(0,p.jsx)(`td`,{rowSpan:It?2:1,children:(0,p.jsx)(`b`,{children:It?Ht:e.absent?0:e.total})}),(0,p.jsxs)(`td`,{rowSpan:It?2:1,className:`transcript-grade-cell`,children:[(0,p.jsx)(`div`,{className:`grade-letter`,children:e.letter_grade}),(0,p.jsxs)(`div`,{className:`grade-gp`,children:[`GP `,e.gp.toFixed(2)]})]})]},e.code||e.subject_id);if(t===`108`)return(0,p.jsxs)(`tr`,{children:[(0,p.jsx)(`td`,{children:(0,p.jsx)(`b`,{children:`108`})}),(0,p.jsx)(`td`,{className:`text-left`,children:(0,p.jsx)(`b`,{children:`ENGLISH-II`})}),(0,p.jsx)(`td`,{children:e.absent?`অনুপস্থিত`:e.written!==``&&e.written!==null&&e.written!==void 0?e.written:e.total}),!It&&(0,p.jsxs)(p.Fragment,{children:[(0,p.jsx)(`td`,{children:`—`}),(0,p.jsx)(`td`,{children:`—`}),(0,p.jsx)(`td`,{children:(0,p.jsx)(`b`,{children:e.absent?0:e.total})}),(0,p.jsxs)(`td`,{className:`transcript-grade-cell`,children:[(0,p.jsx)(`div`,{className:`grade-letter`,children:e.letter_grade}),(0,p.jsxs)(`div`,{className:`grade-gp`,children:[`GP `,e.gp.toFixed(2)]})]})]})]},e.code||e.subject_id);let n=!!e.absent,r=n?`অনুপস্থিত`:e.written_max>0?e.written!==``&&e.written!==null&&e.written!==void 0?e.written:0:`—`,i=n?`অনুপস্থিত`:e.mcq_max>0?e.mcq!==``&&e.mcq!==null&&e.mcq!==void 0?e.mcq:0:`—`,a=n?`—`:e.practical_max>0?e.practical!==``&&e.practical!==null&&e.practical!==void 0?e.practical:0:`—`;return(0,p.jsxs)(`tr`,{children:[(0,p.jsx)(`td`,{children:(0,p.jsx)(`b`,{children:e.code})}),(0,p.jsx)(`td`,{className:`text-left`,children:(0,p.jsx)(`b`,{children:Mt(e)})}),(0,p.jsx)(`td`,{children:r}),(0,p.jsx)(`td`,{children:i}),(0,p.jsx)(`td`,{children:a}),(0,p.jsx)(`td`,{children:(0,p.jsx)(`b`,{children:n?0:e.total})}),(0,p.jsxs)(`td`,{className:`transcript-grade-cell`,children:[(0,p.jsx)(`div`,{className:`grade-letter`,children:e.letter_grade}),(0,p.jsxs)(`div`,{className:`grade-gp`,children:[`GP `,e.gp.toFixed(2)]})]})]},e.code||e.subject_id)})})]}),(0,p.jsxs)(`div`,{className:`transcript-summary-box`,children:[(0,p.jsxs)(`div`,{children:[(0,p.jsx)(`div`,{className:`summary-label`,children:`সর্বমোট প্রাপ্ত নম্বর`}),(0,p.jsx)(`div`,{className:`summary-val`,children:$.total_marks})]}),(0,p.jsxs)(`div`,{children:[(0,p.jsx)(`div`,{className:`summary-label`,children:`প্রাপ্ত শতকরা (%)`}),(0,p.jsxs)(`div`,{className:`summary-val`,children:[$.percentage,`%`]})]}),(0,p.jsxs)(`div`,{children:[(0,p.jsx)(`div`,{className:`summary-label`,children:`গ্রেড পয়েন্ট (GPA)`}),(0,p.jsx)(`div`,{className:`summary-val green-text`,children:$.gpa})]}),(0,p.jsxs)(`div`,{children:[(0,p.jsx)(`div`,{className:`summary-label`,children:`চূড়ান্ত লেটার গ্রেড`}),(0,p.jsx)(`div`,{className:`summary-val green-text`,children:$.final_grade})]}),(0,p.jsxs)(`div`,{children:[(0,p.jsx)(`div`,{className:`summary-label`,children:`ফলাফল স্ট্যাটাস`}),(0,p.jsx)(`div`,{className:`summary-val green-text status-text`,children:$.result_status})]}),(0,p.jsxs)(`div`,{children:[(0,p.jsx)(`div`,{className:`summary-label`,children:G&&N&&N!==`all`&&N!==`সকল বিভাগ`?`${N} মেধা স্থান`:`শ্রেণি মেধা স্থান`}),(0,p.jsx)(`div`,{className:`summary-val`,children:$.display_merit||$.dept_merit||$.merit?`${i($.display_merit||$.dept_merit||$.merit)} তম`:`—`})]})]})]}),(0,p.jsxs)(`div`,{className:`transcript-bottom-content`,children:[(0,p.jsxs)(`div`,{className:`transcript-signatures-zone ${qe?`four-columns`:`three-columns`}`,children:[(0,p.jsxs)(`div`,{className:`sig-column`,children:[(0,p.jsx)(`div`,{className:`sig-dots`,children:Xe}),(0,p.jsx)(`div`,{children:Je})]}),qe?(0,p.jsxs)(p.Fragment,{children:[(0,p.jsxs)(`div`,{className:`sig-column`,children:[(0,p.jsx)(`div`,{className:`sig-dots`,children:Xe}),(0,p.jsx)(`div`,{children:`শ্রেণি শিক্ষকের স্বাক্ষর`})]}),(0,p.jsxs)(`div`,{className:`sig-column`,children:[(0,p.jsx)(`div`,{className:`sig-dots`,children:Xe}),(0,p.jsx)(`div`,{children:`অভিভাবকের স্বাক্ষর`})]})]}):(0,p.jsxs)(`div`,{className:`sig-column`,children:[(0,p.jsx)(`div`,{className:`sig-dots`,children:Xe}),(0,p.jsx)(`div`,{children:Ye})]}),(0,p.jsxs)(`div`,{className:`sig-column`,children:[(0,p.jsx)(`div`,{className:`sig-dots`,children:Xe}),(0,p.jsx)(`div`,{children:`প্রধান শিক্ষকের স্বাক্ষর ও সিলমোহর`})]})]}),(0,p.jsx)(`div`,{className:`transcript-seal-space`,style:{height:`52px`,margin:`6px 0 8px 0`}}),(0,p.jsxs)(`div`,{className:`transcript-footer-line`,children:[(0,p.jsxs)(`span`,{children:[`ফলাফল প্রকাশের তারিখ: `,i(new Date().toLocaleDateString(`bn-BD`)),` খ্রি.`]}),(0,p.jsxs)(`span`,{children:[`মগড়া পালস্ ইউনিয়ন উচ্চ বিদ্যালয়, কালিহাতী, টাঙ্গাইল — কম্পিউটার প্রস্তুতকৃত `,Qe]})]})]})]}):(0,p.jsxs)(`div`,{className:`exam-card-form text-center`,children:[(0,p.jsx)(`h3`,{children:`📄 কোনো মার্কশিট তৈরি নেই`}),(0,p.jsx)(`p`,{children:`মার্কশিট দেখার জন্য আগে "ফলাফল প্রসেসিং" সম্পন্ন করুন।`}),(0,p.jsx)(`button`,{type:`button`,className:`btn-modern-primary`,onClick:bt,children:`🧮 Result Process চালান`})]})]}),b===`analysis`&&(0,p.jsx)(`div`,{className:`analysis-panel`,children:R?(()=>{let e=ht(X);return(0,p.jsxs)(p.Fragment,{children:[(0,p.jsxs)(`div`,{className:`report-cards`,children:[(0,p.jsxs)(`div`,{children:[(0,p.jsx)(`b`,{children:i(e.total)}),(0,p.jsx)(`span`,{children:`মোট শিক্ষার্থী`})]}),(0,p.jsxs)(`div`,{children:[(0,p.jsx)(`b`,{children:i(e.passed)}),(0,p.jsx)(`span`,{children:`সকল বিষয়ে উত্তীর্ণ`})]}),(0,p.jsxs)(`div`,{children:[(0,p.jsx)(`b`,{children:i(e.failed)}),(0,p.jsx)(`span`,{children:`অকৃতকার্য (১–৬+ বিষয়)`})]}),(0,p.jsxs)(`div`,{children:[(0,p.jsx)(`b`,{children:i(e.absent)}),(0,p.jsx)(`span`,{children:`সকল বিষয়ে অনুপস্থিত`})]}),(0,p.jsxs)(`div`,{children:[(0,p.jsxs)(`b`,{children:[i(e.passRateAll),`%`]}),(0,p.jsx)(`span`,{children:`পাসের হার`})]}),(0,p.jsxs)(`div`,{children:[(0,p.jsx)(`b`,{children:i(e.grades[`A+`])}),(0,p.jsx)(`span`,{children:`GPA 5.0 (A+)`})]})]}),(0,p.jsxs)(`div`,{style:{display:`grid`,gridTemplateColumns:`repeat(auto-fit, minmax(320px, 1fr))`,gap:`16px`,marginTop:`16px`},children:[(0,p.jsxs)(`div`,{className:`exam-card-form`,style:{margin:0,borderTop:`4px solid #0b8050`},children:[(0,p.jsxs)(`div`,{style:{display:`flex`,justifyContent:`space-between`,alignItems:`flex-start`,gap:`10px`,flexWrap:`wrap`},children:[(0,p.jsxs)(`div`,{children:[(0,p.jsx)(`h4`,{style:{margin:`0 0 4px 0`,color:`#065f46`},children:`🎯 এক নজরে শিট-১: সকল বিষয়ে উত্তীর্ণ গ্রেড-ভিত্তিক হিসাব`}),(0,p.jsx)(`div`,{style:{fontSize:`12px`,color:`#64748b`},children:`সকল বিষয়ে পাস করা শিক্ষার্থীদের গ্রেড (A+ থেকে D) অনুযায়ী সংখ্যা`})]}),(0,p.jsx)(`div`,{style:{display:`flex`,gap:`6px`},children:(0,p.jsx)(`button`,{type:`button`,className:`btn-modern-primary`,style:{background:`#0b8050`,borderColor:`#0b8050`,fontSize:`12px`,padding:`6px 12px`,fontWeight:700},onClick:()=>gt(`passed_grades`),children:`📥 PDF / 🖨️ প্রিন্ট`})})]}),(0,p.jsxs)(`div`,{style:{display:`flex`,gap:`10px`,flexWrap:`wrap`,marginTop:`12px`},children:[[`A+`,`A`,`A-`,`B`,`C`,`D`].map(t=>(0,p.jsxs)(`div`,{style:{background:t===`A+`?`#ecfdf5`:`#f8fafc`,border:`1px solid ${t===`A+`?`#6ee7b7`:`#cbd5e1`}`,borderRadius:`8px`,padding:`8px 14px`,textAlign:`center`,minWidth:`72px`},children:[(0,p.jsxs)(`span`,{style:{fontSize:`12px`,color:`#475569`,fontWeight:700},children:[`গ্রেড `,t]}),(0,p.jsxs)(`div`,{style:{fontSize:`17px`,fontWeight:800,color:t===`A+`?`#0b8050`:`#1e293b`},children:[i(e.grades[t]||0),` জন`]})]},t)),(0,p.jsxs)(`div`,{style:{background:`#f0fdf4`,border:`1px solid #86efac`,borderRadius:`8px`,padding:`8px 14px`,textAlign:`center`,minWidth:`90px`},children:[(0,p.jsx)(`span`,{style:{fontSize:`12px`,color:`#065f46`,fontWeight:700},children:`মোট উত্তীর্ণ`}),(0,p.jsxs)(`div`,{style:{fontSize:`17px`,fontWeight:800,color:`#047857`},children:[i(e.passed),` জন`]})]})]})]}),(0,p.jsxs)(`div`,{className:`exam-card-form`,style:{margin:0,borderTop:`4px solid #b91c1c`},children:[(0,p.jsxs)(`div`,{style:{display:`flex`,justifyContent:`space-between`,alignItems:`flex-start`,gap:`10px`,flexWrap:`wrap`},children:[(0,p.jsxs)(`div`,{children:[(0,p.jsx)(`h4`,{style:{margin:`0 0 4px 0`,color:`#991b1b`},children:`⚠️ এক নজরে শিট-২: অকৃতকার্য সংখ্যা-ভিত্তিক হিসাব (১–৬+ বিষয়)`}),(0,p.jsx)(`div`,{style:{fontSize:`12px`,color:`#64748b`},children:`১, ২, ৩, ৪, ৫ ও ৬+ বিষয়ে অকৃতকার্য শিক্ষার্থীদের সংখ্যা (অনুপস্থিত আলাদা)`})]}),(0,p.jsx)(`div`,{style:{display:`flex`,gap:`6px`},children:(0,p.jsx)(`button`,{type:`button`,className:`btn-modern-primary`,style:{background:`#b91c1c`,borderColor:`#b91c1c`,fontSize:`12px`,padding:`6px 12px`,fontWeight:700},onClick:()=>gt(`failed_counts`),children:`📥 PDF / 🖨️ প্রিন্ট`})})]}),(0,p.jsxs)(`div`,{style:{display:`flex`,gap:`10px`,flexWrap:`wrap`,marginTop:`12px`},children:[[{k:`c1`,label:`১ বিষয়ে ফেল`},{k:`c2`,label:`২ বিষয়ে ফেল`},{k:`c3`,label:`৩ বিষয়ে ফেল`},{k:`c4`,label:`৪ বিষয়ে ফেল`},{k:`c5`,label:`৫ বিষয়ে ফেল`},{k:`c6Plus`,label:`৬+ বিষয়ে ফেল`}].map(({k:t,label:n})=>(0,p.jsxs)(`div`,{style:{background:`#fef2f2`,border:`1px solid #fecaca`,borderRadius:`8px`,padding:`8px 12px`,textAlign:`center`,minWidth:`82px`},children:[(0,p.jsx)(`span`,{style:{fontSize:`12px`,color:`#7f1d1d`,fontWeight:700},children:n}),(0,p.jsxs)(`div`,{style:{fontSize:`17px`,fontWeight:800,color:`#b91c1c`},children:[i(e.failCounts[t]||0),` জন`]})]},t)),(0,p.jsxs)(`div`,{style:{background:`#fff1f2`,border:`1px solid #fda4af`,borderRadius:`8px`,padding:`8px 12px`,textAlign:`center`,minWidth:`90px`},children:[(0,p.jsx)(`span`,{style:{fontSize:`12px`,color:`#881337`,fontWeight:700},children:`মোট অকৃতকার্য`}),(0,p.jsxs)(`div`,{style:{fontSize:`17px`,fontWeight:800,color:`#991b1b`},children:[i(e.failed),` জন`]})]})]})]})]}),(0,p.jsx)(`div`,{className:`exam-card-form`,style:{marginTop:`16px`,borderTop:`4px solid #1d4ed8`,background:`#f8fafc`},children:(0,p.jsxs)(`div`,{style:{display:`flex`,justifyContent:`space-between`,alignItems:`center`,gap:`12px`,flexWrap:`wrap`},children:[(0,p.jsxs)(`div`,{children:[(0,p.jsx)(`h4`,{style:{margin:`0 0 4px 0`,color:`#1e3a8a`},children:`📋 এক নজরে শিট-৩: সমন্বিত পূর্ণাঙ্গ শিট (একই টেবিলে উত্তীর্ণ গ্রেড + অকৃতকার্য ১–৬+ + অনুপস্থিত + সর্বমোট)`}),(0,p.jsxs)(`div`,{style:{fontSize:`12.5px`,color:`#475569`},children:[`মোট উত্তীর্ণ: `,(0,p.jsxs)(`b`,{style:{color:`#047857`},children:[i(e.passed),` জন`]}),` | অকৃতকার্য (১–৬+ বিষয়): `,(0,p.jsxs)(`b`,{style:{color:`#b91c1c`},children:[` `,i(e.failed),` জন`]}),` | সকল বিষয়ে অনুপস্থিত: `,(0,p.jsxs)(`b`,{style:{color:`#475569`},children:[` `,i(e.absent),` জন`]}),` | সর্বমোট শিক্ষার্থী: `,(0,p.jsxs)(`b`,{children:[` `,i(e.total),` জন`]})]})]}),(0,p.jsx)(`button`,{type:`button`,className:`btn-modern-primary`,style:{background:`#1d4ed8`,borderColor:`#1d4ed8`,fontSize:`12.5px`,padding:`7px 14px`,fontWeight:700},onClick:()=>gt(`combined`),children:`📥 শিট-৩ PDF / 🖨️ প্রিন্ট`})]})}),(0,p.jsxs)(`div`,{className:`exam-card-table`,style:{marginTop:`16px`},children:[(0,p.jsxs)(`div`,{className:`card-header-styled`,children:[(0,p.jsx)(`h3`,{children:`বিষয়ভিত্তিক ফলাফল বিশ্লেষণ`}),(0,p.jsxs)(`div`,{style:{display:`flex`,gap:`8px`,alignItems:`center`,flexWrap:`wrap`},children:[(0,p.jsx)(`button`,{type:`button`,className:`btn-modern-primary`,style:{background:`#0f766e`,borderColor:`#0f766e`,fontSize:`12px`,padding:`6px 12px`,fontWeight:700},onClick:_t,title:`বিষয়ভিত্তিক ফলাফল বিশ্লেষণ প্রিন্ট ও PDF ডাউনলোড করুন`,children:`📥 PDF / 🖨️ প্রিন্ট`}),(0,p.jsx)(`button`,{type:`button`,className:`btn-text-action`,onClick:xt,children:`🔄 রিফ্রেশ`})]})]}),(0,p.jsx)(`div`,{className:`table-responsive-wrapper`,children:(0,p.jsxs)(`table`,{className:`modern-exam-table`,children:[(0,p.jsx)(`thead`,{children:(0,p.jsxs)(`tr`,{children:[(0,p.jsx)(`th`,{children:`বিষয় কোড`}),(0,p.jsx)(`th`,{children:`বিষয়ের নাম`}),(0,p.jsx)(`th`,{children:`বিভাগ`}),(0,p.jsx)(`th`,{children:`গড় নম্বর`}),(0,p.jsx)(`th`,{children:`গড় %`}),(0,p.jsx)(`th`,{children:`উত্তীর্ণ`}),(0,p.jsx)(`th`,{children:`অকৃতকার্য`}),(0,p.jsx)(`th`,{children:`পাসের হার (Pass Rate)`})]})}),(0,p.jsx)(`tbody`,{children:(X.length>0?s(X,re)?.subjects||[]:R.subjects||[]).map(e=>(0,p.jsxs)(`tr`,{children:[(0,p.jsx)(`td`,{children:(0,p.jsx)(`span`,{className:`code-pill`,children:(0,p.jsx)(`b`,{children:e.code})})}),(0,p.jsx)(`td`,{children:(0,p.jsx)(`b`,{children:e.subject_name})}),(0,p.jsx)(`td`,{children:(0,p.jsx)(`span`,{className:`sub-tag-compulsory`,children:e.department||`সাধারণ`})}),(0,p.jsx)(`td`,{children:i(e.avg_marks)}),(0,p.jsxs)(`td`,{children:[i(e.avg_percentage),`%`]}),(0,p.jsx)(`td`,{children:(0,p.jsx)(`b`,{className:`tab-pass-cell`,children:i(e.passed)})}),(0,p.jsx)(`td`,{children:(0,p.jsx)(`b`,{className:e.failed>0?`tab-fail-cell`:`text-muted`,children:i(e.failed)})}),(0,p.jsx)(`td`,{children:(0,p.jsxs)(`b`,{children:[i(e.pass_rate),`%`]})})]},e.code))})]})})]})]})})():(0,p.jsxs)(`div`,{className:`exam-card-form text-center`,children:[(0,p.jsx)(`h3`,{children:`📊 ফলাফল বিশ্লেষণ প্রস্তুত করুন`}),(0,p.jsx)(`p`,{children:`নির্বাচিত পরীক্ষা ও শ্রেণির সার্বিক ফলাফল এবং বিষয়ভিত্তিক পরিসংখ্যান দেখতে নিচের বাটনে ক্লিক করুন।`}),(0,p.jsx)(`button`,{type:`button`,className:`btn-modern-primary`,onClick:xt,children:`ফলাফল বিশ্লেষণ প্রস্তুত করুন`})]})}),b===`promotion`&&(0,p.jsx)(m,{selectedYear:D,academicYears:S,exams:w,selectedExam:k,className:M,showNotification:W})]})}export{te as t};