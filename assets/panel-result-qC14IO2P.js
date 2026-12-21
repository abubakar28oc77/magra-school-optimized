import{r as e}from"./rolldown-runtime-hePW80VL.js";import{A as t,D as n,E as r,L as i,R as a,c as o,l as s,s as c}from"./panel-admission-HpoQHGeh.js";import{g as l}from"./data-mock-D0J8lFDE.js";var u=e(i(),1),d=a();function f({selectedYear:e,academicYears:n=[],exams:r=[],selectedExam:i,className:a,showNotification:s}){let[c,f]=(0,u.useState)(`annual_promotion`),[p,m]=(0,u.useState)(e||`2026`),[h,g]=(0,u.useState)(i||``),[_,v]=(0,u.useState)(a&&a!==`10`?a:`6`),[y,b]=(0,u.useState)(String(Number(e||`2026`)+1)),[x,S]=(0,u.useState)(`all`),[C,w]=(0,u.useState)(``),[T,ee]=(0,u.useState)(`all`),[te,ne]=(0,u.useState)([]),[E,D]=(0,u.useState)([]),[O,re]=(0,u.useState)([]),[ie,k]=(0,u.useState)([]),[A,j]=(0,u.useState)([]),[M,N]=(0,u.useState)(0),[ae,P]=(0,u.useState)(!1),[F,I]=(0,u.useState)(!1),[oe,se]=(0,u.useState)(!1),[ce,le]=(0,u.useState)([]),[ue,L]=(0,u.useState)([]);(0,u.useEffect)(()=>{(!n||!n.length)&&o(`/academic-years`).then(e=>{Array.isArray(e)&&le(e)}).catch(()=>{}),(!r||!r.length)&&o(`/exams`).then(e=>{Array.isArray(e)&&L(e)}).catch(()=>{})},[n,r]);let de=n&&n.length?n:ce,R=r&&r.length?r:ue,fe=(0,u.useMemo)(()=>({6:`7`,7:`8`,8:`9`,9:`10`,10:`10`})[_]||`7`,[_]);(0,u.useEffect)(()=>{let e=parseInt(p,10);isNaN(e)||b(String(e+1))},[p]),(0,u.useEffect)(()=>{_===`10`&&f(`ssc_form_fillup`)},[_]);let z=(0,u.useMemo)(()=>(R||[]).filter(e=>String(e.academic_year)===String(p)),[R,p]);(0,u.useEffect)(()=>{if(z.length){if(c===`annual_promotion`){let e=z.find(e=>e.id===`ex-annual-2026`)||z.find(e=>e.name_bn&&e.name_bn.includes(`বার্ষিক`)&&!e.name_bn.includes(`অর্ধ`))||z.find(e=>e.exam_type===`বার্ষিক পরীক্ষা`||e.exam_type===`চূড়ান্ত পরীক্ষা`);if(e){g(e.id);return}}else if(c===`ssc_form_fillup`){let e=z.find(e=>e.id===`ex-test-2026`)||z.find(e=>e.name_bn&&!e.name_bn.includes(`প্রাক`)&&(e.name_bn.includes(`নির্বাচনি`)||e.name_bn.includes(`নির্বাচনী`)||e.name_bn.includes(`টেস্ট`)))||z.find(e=>e.exam_type===`নির্বাচনি পরীক্ষা`||e.exam_type===`নির্বাচনী পরীক্ষা`);if(e){g(e.id);return}}(!h||!z.some(e=>e.id===h))&&g(z[0].id)}},[z,c]);let B=e=>{if(!e)return!1;if(e.is_all_absent===!0)return!0;let t=Array.isArray(e.subjects)?e.subjects:[];return!!(t.length>0&&Number(e.total_marks||0)===0&&t.every(e=>e.absent===!0))},pe=async()=>{P(!0);try{let e=_,t={6:`7`,7:`8`,8:`9`,9:`10`,10:`10`}[e]||`7`,n=await o(`/students?class_name=${e}`),r=t=>!y||String(y)===String(p)||String(t.academic_year||``)!==String(y)?!1:(Array.isArray(t.extended_profile?.promotion_history)?t.extended_profile.promotion_history:[]).some(t=>t.action===`promote`&&String(t.to_year)===String(y)&&String(t.to_class)===String(e)),i=(Array.isArray(n)?n:[]).filter(e=>!r(e));ne(i);try{let n=await o(`/students?class_name=${t}`),r=(Array.isArray(n)?n:[]).filter(t=>String(t.academic_year||``)===String(y)&&Array.isArray(t.extended_profile?.promotion_history)&&t.extended_profile.promotion_history.some(t=>t.action===`promote`&&String(t.to_year)===String(y)&&String(t.from_class)===String(e))).length;N(r)}catch{N(0)}let a=await o(`/subjects?class_name=${e}`);D(Array.isArray(a)?a:[]);let s=[];if(h)try{let t=await o(`/results/summary?exam_id=${h}&class_name=${e}&force=1`);if(Array.isArray(t)&&t.length)s=t;else{let t=await o(`/results/process`,{method:`POST`,body:JSON.stringify({exam_id:h,class_name:e})});Array.isArray(t.summary)&&(s=t.summary)}}catch(e){console.warn(`Could not load summary:`,e)}let l=new Map;if(s.forEach(e=>{e.student_id&&l.set(String(e.student_id),e),e.id&&l.set(String(e.id),e)}),c===`annual_promotion`){let e=(i||[]).map(e=>{let t=l.get(String(e.student_id))||l.get(String(e.id))||{},n=t.is_pass===!0,r=!n&&B(t),i=t.merit||999,a=t.gpa||`0.00`,o=t.final_grade||`F`,s=t.total_marks||0,c=Array.isArray(t.failed_subjects)?t.failed_subjects:[],u=n?0:c.length>0?c.length:typeof t.failed_count==`number`&&t.failed_count>0?t.failed_count:1;return{id:e.id,student_id:e.student_id,name_bn:e.name_bn,current_roll:e.roll_no||0,department:e.department||e.group_name||`সাধারণ`,target_department:e.department||`বিজ্ঞান`,merit_position:i,gpa:a,final_grade:o,total_marks:s,is_pass:n,is_all_absent:r,failed_count:u,failed_subjects:c,promotion_action:n?`promote`:`repeat`,promotion_method:n?`merit`:`repeat`,head_teacher_approved:n,approval_note:n?`মেধানুযায়ী উত্তীর্ণ`:r?`সকল বিষয়ে অনুপস্থিত`:``,new_roll:``}}),t=V(e);re(t)}else if(c===`ssc_form_fillup`){let e=(i||[]).map(e=>{let t=l.get(String(e.student_id))||l.get(String(e.id))||{},n=t.is_pass===!0,r=t.gpa||`0.00`,i=t.final_grade||`F`,a=t.total_marks||0,o=t.failed_count||+!n,s=Array.isArray(t.failed_subjects)?t.failed_subjects:[],c=e.ssc_candidate_status,u=e.ssc_approval_type,d=e.ssc_approval_note,f=`detained`,p=`none`,m=``,h=!1;return c?(f=c,p=u||(f===`approved`?`regular`:`head_teacher_special`),m=d||``,h=f===`approved`||f===`special_approved`):n?(f=`approved`,p=`regular`,m=`নিয়মিত উত্তীর্ণ (সকল বিষয়ে পাস)`,h=!0):(f=`detained`,p=`none`,m=s.length?`অকৃতকার্য বিষয়: ${s.join(`, `)}`:`টেস্ট পরীক্ষায় অকৃতকার্য`,h=!1),{id:e.id,student_id:e.student_id,roll_no:e.roll_no||0,name_bn:e.name_bn,department:e.department||e.group_name||`বিজ্ঞান`,gpa:r,final_grade:i,total_marks:a,is_pass:n,failed_count:o,failed_subjects:s,guardian_phone:e.father_mobile||e.guardian_phone||e.mother_mobile||`—`,ssc_status:f,approval_type:p,head_teacher_approved:h,approval_note:m}});e.sort((e,t)=>(Number(e.roll_no)||0)-(Number(t.roll_no)||0)),k(e)}let u=await o(`/promotion/history`);Array.isArray(u)&&j(u)}catch(e){console.error(`Failed to load promotion data:`,e),s&&s(`ডেটা লোড করতে ব্যর্থ: `+e.message,`error`)}finally{P(!1)}};(0,u.useEffect)(()=>{pe()},[p,h,_,c]);let V=e=>{let t=e.filter(e=>e.promotion_action===`promote`&&e.promotion_method===`merit`),n=e.filter(e=>e.promotion_action===`promote`&&e.promotion_method===`special_approval`),r=e.filter(e=>e.promotion_action===`repeat`);t.sort((e,t)=>{let n=(e.merit_position||999)-(t.merit_position||999);if(n!==0)return n;let r=(Number(t.total_marks)||0)-(Number(e.total_marks)||0);return r===0?(Number(e.current_roll)||0)-(Number(t.current_roll)||0):r}),n.sort((e,t)=>{let n=+!!e.is_all_absent-!!t.is_all_absent;if(n!==0)return n;let r=Number(e.failed_count)||1,i=Number(t.failed_count)||1;if(r!==i)return r-i;let a=(Number(t.total_marks)||0)-(Number(e.total_marks)||0);return a===0?(Number(e.current_roll)||0)-(Number(t.current_roll)||0):a}),r.sort((e,t)=>{let n=+!!e.is_all_absent-!!t.is_all_absent;if(n!==0)return n;let r=Number(e.failed_count)||1,i=Number(t.failed_count)||1;if(r!==i)return r-i;let a=(Number(t.total_marks)||0)-(Number(e.total_marks)||0);return a===0?(Number(e.current_roll)||0)-(Number(t.current_roll)||0):a});let i=1;t.forEach((e,t)=>{e.tier_serial=t+1,e.new_roll=i++});let a={};return n.forEach(e=>{let t=e.is_all_absent?`absent`:String(Number(e.failed_count)||1);a[t]=(a[t]||0)+1,e.tier_serial=a[t],e.new_roll=i++}),r.forEach(e=>{e.tier_serial=null,e.new_roll=e.current_roll}),[...t,...n,...r]},H=(e,t)=>{re(n=>{let r=n.map(n=>n.id===e?t?{...n,head_teacher_approved:!0,promotion_action:`promote`,promotion_method:n.is_pass?`merit`:`special_approval`,approval_note:n.is_pass?`মেধানুযায়ী উত্তীর্ণ`:n.approval_note||`প্রধান শিক্ষকের বিশেষ বিবেচনায় উত্তীর্ণ (অনুমোদিত)`}:{...n,head_teacher_approved:!1,promotion_action:`repeat`,promotion_method:`repeat`,approval_note:`একই শ্রেণিতে পুনরাবৃত্তি`}:n);return V(r)})},me=(e,t)=>{re(n=>{let r=n.map(n=>n.id===e?t===`promote`?{...n,promotion_action:`promote`,head_teacher_approved:!0,promotion_method:n.is_pass?`merit`:`special_approval`,approval_note:n.is_pass?`মেধানুযায়ী উত্তীর্ণ`:`প্রধান শিক্ষকের বিশেষ বিবেচনা ও অনুমতি`}:{...n,promotion_action:`repeat`,head_teacher_approved:!1,promotion_method:`repeat`,approval_note:`একই শ্রেণিতে পুনরাবৃত্তি`}:n);return V(r)})},he=(e,t)=>{re(n=>n.map(n=>n.id===e?{...n,approval_note:t}:n))},ge=(e,t)=>{re(n=>n.map(n=>n.id===e?{...n,new_roll:t}:n))},_e=(e,t)=>{re(n=>n.map(n=>n.id===e?{...n,target_department:t}:n))},ve=e=>{let n=O.filter(t=>!t.is_pass&&!t.is_all_absent&&Number(t.failed_count)===e);if(!n.length){s&&s(`${t(e)} বিষয়ে অকৃতকার্য কোনো শিক্ষার্থী পাওয়া যায়নি।`,`info`);return}let r=n.every(e=>e.promotion_action===`promote`&&e.head_teacher_approved)?`repeat`:`promote`;re(n=>{let i=n.map(n=>!n.is_pass&&!n.is_all_absent&&Number(n.failed_count)===e?r===`promote`?{...n,head_teacher_approved:!0,promotion_action:`promote`,promotion_method:`special_approval`,approval_note:`প্রধান শিক্ষকের অনুমতিক্রমে ${t(e)} বিষয়ে অকৃতকার্য (মোট নাম্বার ভিত্তিতে যুক্ত)`}:{...n,head_teacher_approved:!1,promotion_action:`repeat`,promotion_method:`repeat`,approval_note:``}:n);return V(i)}),r===`promote`?s&&s(`প্রধান শিক্ষকের অনুমতিক্রমে ${t(e)} বিষয়ে অকৃতকার্য ${t(n.length)} জন শিক্ষার্থী মোট নাম্বারের ভিত্তিতে ${t(y)} শিক্ষাবর্ষের পরবর্তী শ্রেণিতে যুক্ত হয়েছে!`,`success`):s&&s(`${t(e)} বিষয়ে অকৃতকার্য ${t(n.length)} জন শিক্ষার্থীর প্রমোশন প্রত্যাহার করা হয়েছে।`,`info`)},ye=()=>{let e=0;re(n=>{let r=n.map(n=>!n.is_pass&&!n.is_all_absent&&n.failed_count>0&&n.failed_count<=2?(e++,{...n,head_teacher_approved:!0,promotion_action:`promote`,promotion_method:`special_approval`,approval_note:`প্রধান শিক্ষকের বিশেষ বিবেচনায় উত্তীর্ণ (${t(n.failed_count)} বিষয়ে ছাড়)`}):n);return V(r)}),e>0?s&&s(`১ বা ২ বিষয়ে অনুত্তীর্ণ ${t(e)} জন শিক্ষার্থীকে প্রধান শিক্ষকের বিশেষ বিবেচনায় প্রমোশন দেওয়া হয়েছে!`,`success`):s&&s(`১ বা ২ বিষয়ে অনুত্তীর্ণ কোনো নতুন শিক্ষার্থী পাওয়া যায়নি।`,`info`)},be=()=>{re(e=>{let t=e.map(e=>({...e,head_teacher_approved:e.is_pass,promotion_action:e.is_pass?`promote`:`repeat`,promotion_method:e.is_pass?`merit`:`repeat`,approval_note:e.is_pass?`মেধানুযায়ী উত্তীর্ণ`:``}));return V(t)}),s&&s(`মেধাতালিকা অনুযায়ী রোল নম্বর ও প্রমোশন তালিকা পুনরায় বিন্যস্ত করা হয়েছে।`,`info`)},U=async()=>{if(!h){s&&s(`অনুগ্রহ করে আগে পরীক্ষা নির্বাচন করুন`,`error`);return}try{P(!0);let e=E.length?E:await o(`/subjects?class_name=${_}`),t=te.length?te:await o(`/students?class_name=${_}`);if(!e.length||!t.length){s&&s(`শিক্ষার্থী বা বিষয়ের তালিকা পাওয়া যায়নি`,`error`);return}let n=[];t.forEach((t,r)=>{e.forEach(e=>{let i=e.written_max||0,a=e.mcq_max||0,o=e.practical_max||0,s=Math.max(.35,Math.min(.98,1-r*.015+Math.sin(r+Number(e.code||1))*.1));r>=24&&r<=28&&e.code===`109`&&(s=.25);let c=i>0?Math.round(i*s):0,l=a>0?Math.round(a*s):0,u=o>0?Math.round(o*s):0;n.push({student_id:t.id,subject_id:e.id,subject_code:e.code,written:c,mcq:l,practical:u,absent:!1})})}),await o(`/marks/bulk`,{method:`POST`,body:JSON.stringify({exam_id:h,records:n})}),await o(`/results/process`,{method:`POST`,body:JSON.stringify({exam_id:h,class_name:_})}),s&&s(`পরীক্ষামূলক ডেমো ফলাফল তৈরি ও প্রসেস সফল হয়েছে! মেধা ও বিশেষ বিবেচনা তালিকা লোড করা হলো।`,`success`),pe()}catch(e){s&&s(`ডেমো নম্বর তৈরি ব্যর্থ: `+e.message,`error`)}finally{P(!1)}},xe=async()=>{I(!0),se(!1);try{let e={source_year:p,target_year:y,source_class:_,target_class:fe,promotions:O.map(e=>({id:e.id,student_id:e.student_id,action:e.promotion_action,method:e.promotion_method,new_roll:e.new_roll,department:_===`8`?e.target_department:e.department,approval_note:e.approval_note}))},n=await o(`/promotion/execute`,{method:`POST`,body:JSON.stringify(e)});s&&s(`🎉 অভিনন্দন! শ্রেণি ${t(_)} থেকে শ্রেণি ${t(fe)} এ ${t(n.count)} জন শিক্ষার্থীর প্রমোশন সফলভাবে সম্পন্ন ও ডাটাবেসে সংরক্ষিত হয়েছে!`,`success`),pe()}catch(e){s&&s(`প্রমোশন কার্যকর করতে ব্যর্থ: `+e.message,`error`)}finally{I(!1)}},Se=()=>{let e=[`Merit_Rank`,`Current_Roll`,`Student_ID`,`Student_Name`,`Current_Class`,`Target_Class`,`Target_Group`,`GPA`,`Grade`,`Total_Marks`,`Pass_Status`,`Failed_Subjects`,`Promotion_Action`,`Promotion_Method`,`Head_Teacher_Approved`,`New_Roll`,`Approval_Remarks`],t=e=>`"${(e==null?``:String(e)).replace(/"/g,`""`)}"`,n=O.map(e=>[t(e.merit_position),t(e.current_roll),t(e.student_id),t(e.name_bn),t(_),t(fe),t(_===`8`?e.target_department:e.department),t(e.gpa),t(e.final_grade),t(e.total_marks),t(e.is_pass?`উত্তীর্ণ`:`অকৃতকার্য`),t(e.failed_subjects.join(`, `)),t(e.promotion_action===`promote`?`প্রমোশন`:`পুনরাবৃত্তি`),t(e.promotion_method===`merit`?`মেধাক্রম`:e.promotion_method===`special_approval`?`বিশেষ বিবেচনা`:`—`),t(e.head_teacher_approved?`হ্যাঁ`:`না`),t(e.new_roll),t(e.approval_note)]),r=[e.join(`,`),...n.map(e=>e.join(`,`))],i=new Blob([`﻿`+r.join(`
`)],{type:`text/csv;charset=utf-8`}),a=URL.createObjectURL(i),o=document.createElement(`a`);o.href=a,o.download=`Promotion_Class_${_}_to_${fe}_${p}.csv`,o.click(),URL.revokeObjectURL(a),s&&s(`প্রমোশন শিট এক্সেল/CSV সফলভাবে ডাউনলোড হয়েছে!`,`success`)},Ce=()=>{window.print()},W=(0,u.useMemo)(()=>{let e=O.filter(e=>e.is_pass),t={};[1,2,3,4,5].forEach(e=>{let n=O.filter(t=>!t.is_pass&&!t.is_all_absent&&Number(t.failed_count)===e);t[e]={total:n.length,approved:n.filter(e=>e.promotion_action===`promote`).length,allApproved:n.length>0&&n.every(e=>e.promotion_action===`promote`&&e.head_teacher_approved)}});let n=O.filter(e=>!e.is_pass&&!e.is_all_absent&&Number(e.failed_count)>=6),r=O.filter(e=>!e.is_pass&&e.is_all_absent);return{meritCount:e.length,tierMap:t,sixPlusCount:n.length,allAbsentCount:r.length}},[O]),we=(0,u.useMemo)(()=>O.filter(e=>{if(T===`merit`&&!e.is_pass||[`1`,`2`,`3`,`4`,`5`].includes(T)&&(e.is_pass||e.is_all_absent||Number(e.failed_count)!==Number(T))||T===`6+`&&(e.is_pass||e.is_all_absent||Number(e.failed_count)<6)||T===`all_absent`&&!e.is_all_absent||T===`repeat`&&e.promotion_action!==`repeat`)return!1;if(C){let t=C.toLowerCase();if(!((e.name_bn||``).toLowerCase().includes(t)||(e.student_id||``).toLowerCase().includes(t)||String(e.current_roll).includes(t)||String(e.new_roll).includes(t)))return!1}return!0}),[O,C,T]),Te=(0,u.useMemo)(()=>{let e=O.length,t=O.filter(e=>e.promotion_action===`promote`&&e.promotion_method===`merit`).length,n=O.filter(e=>e.promotion_action===`promote`&&e.promotion_method===`special_approval`).length;return{total:e,meritPromoted:t,specialPromoted:n,repeat:O.filter(e=>e.promotion_action===`repeat`).length,targetTotal:t+n}},[O]);return(0,d.jsxs)(`div`,{className:`promotion-panel-container`,children:[(0,d.jsx)(`div`,{className:`promo-top-nav no-print`,children:(0,d.jsxs)(`div`,{className:`promo-modes-switch`,children:[(0,d.jsx)(`button`,{type:`button`,className:`promo-mode-btn ${c===`annual_promotion`?`active`:``}`,onClick:()=>{f(`annual_promotion`),_===`10`&&v(`6`)},children:`🏆 ৬ষ্ঠ - ৯ম শ্রেণির বার্ষিক প্রমোশন`}),(0,d.jsx)(`button`,{type:`button`,className:`promo-mode-btn ${c===`ssc_form_fillup`?`active`:``}`,onClick:()=>{f(`ssc_form_fillup`),v(`10`)},children:`🎓 ১০ম শ্রেণির এসএসসি পরীক্ষার ফরমপূরণ নির্বাচন`}),(0,d.jsx)(`button`,{type:`button`,className:`promo-mode-btn ${c===`history`?`active`:``}`,onClick:()=>f(`history`),children:`📜 প্রমোশন হিস্ট্রি ও অডিট লগ`})]})}),c===`annual_promotion`&&(0,d.jsxs)(`div`,{className:`promo-content-wrapper`,children:[(0,d.jsxs)(`div`,{className:`promo-context-card no-print`,children:[(0,d.jsxs)(`div`,{className:`promo-context-grid`,children:[(0,d.jsxs)(`div`,{className:`context-item`,children:[(0,d.jsx)(`label`,{children:`শিক্ষাবর্ষ (চলমান):`}),(0,d.jsx)(`select`,{value:p,onChange:e=>m(e.target.value),children:de.map(e=>(0,d.jsxs)(`option`,{value:e.year,children:[e.title_bn||e.year,` `,e.is_current?`★`:``]},e.id||e.year))})]}),(0,d.jsxs)(`div`,{className:`context-item`,children:[(0,d.jsx)(`label`,{children:`বার্ষিক পরীক্ষা:`}),(0,d.jsx)(`select`,{value:h,onChange:e=>g(e.target.value),children:z.length===0?(0,d.jsx)(`option`,{value:``,children:`কোনো পরীক্ষা নেই`}):z.map(e=>(0,d.jsxs)(`option`,{value:e.id,children:[e.name_bn,` (`,e.exam_type,`)`]},e.id))})]}),(0,d.jsxs)(`div`,{className:`context-item`,children:[(0,d.jsx)(`label`,{children:`বর্তমান শ্রেণি:`}),(0,d.jsx)(`select`,{value:_,onChange:e=>v(e.target.value),children:[`6`,`7`,`8`,`9`].map(e=>(0,d.jsxs)(`option`,{value:e,children:[`শ্রেণি `,t(e)]},e))})]}),(0,d.jsxs)(`div`,{className:`context-item highlight-box`,children:[(0,d.jsx)(`label`,{children:`পরবর্তী শ্রেণি (প্রমোশন):`}),(0,d.jsxs)(`div`,{className:`badge-target-class`,children:[`শ্রেণি `,(0,d.jsx)(`b`,{children:t(fe)}),M>0&&(0,d.jsxs)(`small`,{style:{display:`block`,fontSize:`10px`,color:`#0369a1`,fontWeight:700},children:[`(পূর্বে যুক্ত: `,t(M),` জন)`]})]})]}),(0,d.jsxs)(`div`,{className:`context-item`,children:[(0,d.jsx)(`label`,{children:`পরবর্তী শিক্ষাবর্ষ:`}),(0,d.jsx)(`input`,{type:`text`,className:`input-compact`,value:y,onChange:e=>b(e.target.value),placeholder:`2027`})]})]}),(0,d.jsxs)(`div`,{className:`promo-action-toolbar`,children:[(0,d.jsx)(`div`,{className:`toolbar-left`,children:(0,d.jsx)(`input`,{type:`text`,className:`promo-search-input`,placeholder:`🔍 শিক্ষার্থী খুঁজুন (রোল, আইডি, নাম)...`,value:C,onChange:e=>w(e.target.value)})}),(0,d.jsxs)(`div`,{className:`toolbar-right`,children:[(0,d.jsx)(`button`,{type:`button`,className:`btn-promo-action`,onClick:ye,title:`১ বা ২ বিষয়ে অকৃতকার্য শিক্ষার্থীদের প্রধান শিক্ষকের বিশেষ বিবেচনায় প্রমোশন`,children:`⚖️ প্রধান শিক্ষকের বিশেষ বাল্ক অনুমোদন`}),(0,d.jsx)(`button`,{type:`button`,className:`btn-promo-action`,onClick:be,title:`কেবলমাত্র মেধা তালিকায় উত্তীর্ণদের প্রমোশন ও রোল ১..N নির্ধারণ`,children:`⚡ মেধানুযায়ী রোল বিন্যাস`}),(0,d.jsx)(`button`,{type:`button`,className:`btn-promo-action secondary`,onClick:U,title:`ফলাফল খালি থাকলে ডেমো নম্বর দিয়ে পরীক্ষা করুন`,children:`🎲 ডেমো ফলাফল তৈরি`}),(0,d.jsx)(`button`,{type:`button`,className:`btn-promo-action`,onClick:Se,children:`📥 CSV/Excel ডাউনলোড`}),(0,d.jsx)(`button`,{type:`button`,className:`btn-promo-action secondary`,onClick:Ce,children:`🖨️ প্রমোশন শিট প্রিন্ট`}),(0,d.jsx)(`button`,{type:`button`,className:`btn-promo-primary`,onClick:()=>se(!0),disabled:F||!O.length,children:`🚀 প্রমোশন চূড়ান্ত কার্যকর করুন`})]})]})]}),(0,d.jsxs)(`div`,{className:`promo-stats-cards no-print`,children:[(0,d.jsxs)(`div`,{className:`promo-card`,children:[(0,d.jsx)(`span`,{className:`card-lbl`,children:`শ্রেণির মোট শিক্ষার্থী`}),(0,d.jsx)(`b`,{className:`card-val`,children:t(Te.total)}),(0,d.jsxs)(`small`,{children:[`শ্রেণি `,t(_)]})]}),(0,d.jsxs)(`div`,{className:`promo-card card-green`,children:[(0,d.jsx)(`span`,{className:`card-lbl`,children:`মেধানুযায়ী প্রমোশন`}),(0,d.jsx)(`b`,{className:`card-val`,children:t(Te.meritPromoted)}),(0,d.jsx)(`small`,{children:`পাসকৃত মেধা তালিকা`})]}),(0,d.jsxs)(`div`,{className:`promo-card card-amber`,children:[(0,d.jsx)(`span`,{className:`card-lbl`,children:`প্রধান শিক্ষকের বিশেষ বিবেচনা`}),(0,d.jsx)(`b`,{className:`card-val`,children:t(Te.specialPromoted)}),(0,d.jsx)(`small`,{children:`অনুমোদিত বিশেষ প্রমোশন`})]}),(0,d.jsxs)(`div`,{className:`promo-card card-red`,children:[(0,d.jsx)(`span`,{className:`card-lbl`,children:`একই শ্রেণিতে পুনরাবৃত্তি`}),(0,d.jsx)(`b`,{className:`card-val`,children:t(Te.repeat)}),(0,d.jsx)(`small`,{children:`প্রমোশন স্থগিত (Repeat)`})]}),(0,d.jsxs)(`div`,{className:`promo-card card-blue`,children:[(0,d.jsx)(`span`,{className:`card-lbl`,children:`পরবর্তী শ্রেণির মোট শিক্ষার্থী`}),(0,d.jsx)(`b`,{className:`card-val`,children:t(Te.targetTotal)}),(0,d.jsxs)(`small`,{children:[`শ্রেণি `,t(fe),` এ উত্তীর্ণ`]})]})]}),(0,d.jsxs)(`div`,{className:`no-print`,style:{background:`#ffffff`,border:`1px solid #cbd5e1`,borderRadius:`10px`,padding:`12px 14px`,marginBottom:`14px`,boxShadow:`0 1px 3px rgba(0,0,0,0.04)`},children:[(0,d.jsxs)(`div`,{style:{display:`flex`,justifyContent:`space-between`,alignItems:`center`,flexWrap:`wrap`,gap:`8px`,marginBottom:`10px`},children:[(0,d.jsxs)(`div`,{children:[(0,d.jsxs)(`h4`,{style:{margin:0,fontSize:`14px`,fontWeight:800,color:`#0f172a`},children:[`🎯 `,t(p),` ➔ `,t(y),` শিক্ষাবর্ষে ধাপে ধাপে প্রমোশন অনুমোদন (শ্রেণি `,t(_),` ➔ `,t(fe),`)`]}),(0,d.jsx)(`small`,{style:{color:`#475569`,fontSize:`11.5px`},children:`ক্রম: প্রথমে মেধা তালিকার কৃতকার্যরা (মেধাভিত্তিক) ➔ এরপর প্রধান শিক্ষকের অনুমতিক্রমে ১, ২, ৩, ৪, ৫ বিষয়ে অকৃতকার্যরা (প্রতিটি ধাপে মোট নাম্বারের ভিত্তিতে)`})]}),W.allAbsentCount>0&&(0,d.jsxs)(`span`,{style:{fontSize:`11.5px`,background:`#f1f5f9`,border:`1px solid #cbd5e1`,padding:`4px 10px`,borderRadius:`999px`,color:`#334155`,fontWeight:700},children:[`🚫 সকল বিষয়ে অনুপস্থিত (আলাদা): `,t(W.allAbsentCount),` জন`]})]}),(0,d.jsxs)(`div`,{style:{display:`grid`,gridTemplateColumns:`repeat(auto-fit, minmax(155px, 1fr))`,gap:`8px`},children:[(0,d.jsxs)(`div`,{style:{background:`#f0fdf4`,border:`1px solid #86efac`,borderRadius:`8px`,padding:`8px 10px`},children:[(0,d.jsx)(`div`,{style:{fontSize:`11px`,fontWeight:700,color:`#166534`},children:`ধাপ ০: মেধা তালিকা (কৃতকার্য)`}),(0,d.jsxs)(`div`,{style:{fontSize:`14px`,fontWeight:800,color:`#15803d`,margin:`2px 0 4px 0`},children:[t(W.meritCount),` জন (মেধাভিত্তিক)`]}),(0,d.jsx)(`span`,{style:{display:`inline-block`,fontSize:`10.5px`,background:`#dcfce7`,color:`#166534`,padding:`2px 7px`,borderRadius:`4px`,fontWeight:700},children:`✓ স্বয়ংক্রিয়ভাবে যুক্ত`})]}),[1,2,3,4,5].map(e=>{let n=W.tierMap[e]||{total:0,approved:0,allApproved:!1};return(0,d.jsxs)(`div`,{style:{background:n.approved>0?`#fffbeb`:`#f8fafc`,border:`1px solid ${n.allApproved?`#f59e0b`:`#e2e8f0`}`,borderRadius:`8px`,padding:`8px 10px`,display:`flex`,flexDirection:`column`,justifyContent:`space-between`,gap:`5px`},children:[(0,d.jsxs)(`div`,{children:[(0,d.jsxs)(`div`,{style:{fontSize:`11px`,fontWeight:700,color:`#78350f`},children:[`ধাপ `,t(e),`: `,t(e),` বিষয়ে অকৃতকার্য`]}),(0,d.jsxs)(`div`,{style:{fontSize:`13px`,fontWeight:800,color:`#0f172a`,marginTop:`2px`},children:[t(n.total),` জন `,(0,d.jsxs)(`small`,{style:{fontWeight:600,color:`#64748b`},children:[`(যুক্ত: `,t(n.approved),`)`]})]})]}),(0,d.jsx)(`button`,{type:`button`,disabled:n.total===0,onClick:()=>ve(e),style:{border:`none`,borderRadius:`6px`,padding:`5px 8px`,fontSize:`11px`,fontWeight:700,cursor:n.total>0?`pointer`:`not-allowed`,background:n.total===0?`#e2e8f0`:n.allApproved?`#d97706`:`#0284c7`,color:n.total===0?`#94a3b8`:`#ffffff`},title:`প্রধান শিক্ষকের অনুমতিক্রমে ${t(e)} বিষয়ে অকৃতকার্যদের মোট নাম্বারের ভিত্তিতে পরবর্তী শ্রেণিতে যুক্ত/প্রত্যাহার করুন`,children:n.total===0?`শিক্ষার্থী নেই`:n.allApproved?`✓ যুক্ত হয়েছে (সরান)`:`+ অনুমতিক্রমে যুক্ত করুন`})]},e)})]}),(0,d.jsxs)(`div`,{style:{display:`flex`,gap:`6px`,flexWrap:`wrap`,marginTop:`10px`,paddingTop:`8px`,borderTop:`1px dashed #e2e8f0`,alignItems:`center`},children:[(0,d.jsx)(`span`,{style:{fontSize:`11.5px`,fontWeight:700,color:`#475569`},children:`তালিকা ফিল্টার:`}),[{key:`all`,label:`সবাই (${t(O.length)})`},{key:`merit`,label:`মেধা কৃতকার্য (${t(W.meritCount)})`},{key:`1`,label:`১ বিষয় ফেল (${t(W.tierMap[1]?.total||0)})`},{key:`2`,label:`২ বিষয় ফেল (${t(W.tierMap[2]?.total||0)})`},{key:`3`,label:`৩ বিষয় ফেল (${t(W.tierMap[3]?.total||0)})`},{key:`4`,label:`৪ বিষয় ফেল (${t(W.tierMap[4]?.total||0)})`},{key:`5`,label:`৫ বিষয় ফেল (${t(W.tierMap[5]?.total||0)})`},{key:`all_absent`,label:`সকল বিষয়ে অনুপস্থিত (${t(W.allAbsentCount)})`},{key:`repeat`,label:`অপেক্ষমাণ/Repeat (${t(Te.repeat)})`}].map(e=>(0,d.jsx)(`button`,{type:`button`,onClick:()=>ee(e.key),style:{border:T===e.key?`1px solid #0b8050`:`1px solid #cbd5e1`,background:T===e.key?`#0b8050`:`#f8fafc`,color:T===e.key?`#ffffff`:`#334155`,borderRadius:`999px`,padding:`3px 10px`,fontSize:`11px`,fontWeight:700,cursor:`pointer`},children:e.label},e.key))]})]}),(0,d.jsxs)(`div`,{className:`print-official-header print-only`,children:[(0,d.jsx)(`h2`,{children:l.nameBn||l.name||`মগড়া পালস্ ইউনিয়ন উচ্চ বিদ্যালয়`}),(0,d.jsxs)(`h4`,{children:[`EIIN: `,l.eiin,` • মগড়া, কালিহাতি, টাঙ্গাইল`]}),(0,d.jsxs)(`h3`,{children:[`বার্ষিক পরীক্ষা `,t(p),` শেষে শ্রেণি প্রমোশন ও মেধা তালিকা শিট`]}),(0,d.jsxs)(`p`,{children:[`বর্তমান শ্রেণি: `,(0,d.jsx)(`b`,{children:t(_)}),` ➔ পরবর্তী উত্তীর্ণ শ্রেণি: `,(0,d.jsxs)(`b`,{children:[t(fe),` (`,t(y),` শিক্ষাবর্ষ)`]})]})]}),(0,d.jsxs)(`div`,{className:`promo-table-card`,children:[(0,d.jsxs)(`div`,{className:`table-header-flex no-print`,children:[(0,d.jsxs)(`h3`,{children:[`📋 শ্রেণি `,t(_),` থেকে শ্রেণি `,t(fe),` এ প্রমোশন তালিকা (`,t(we.length),` জন)`]}),(0,d.jsxs)(`div`,{className:`table-legend`,children:[(0,d.jsxs)(`span`,{className:`legend-item`,children:[(0,d.jsx)(`span`,{className:`dot dot-green`}),` মেধানুযায়ী প্রমোশন`]}),(0,d.jsxs)(`span`,{className:`legend-item`,children:[(0,d.jsx)(`span`,{className:`dot dot-amber`}),` প্রধান শিক্ষকের বিশেষ বিবেচনা`]}),(0,d.jsxs)(`span`,{className:`legend-item`,children:[(0,d.jsx)(`span`,{className:`dot dot-red`}),` পুনরাবৃত্তি (Repeat)`]})]})]}),(0,d.jsx)(`div`,{className:`table-responsive-wrapper`,children:(0,d.jsxs)(`table`,{className:`modern-exam-table promo-table`,children:[(0,d.jsx)(`thead`,{children:(0,d.jsxs)(`tr`,{children:[(0,d.jsx)(`th`,{style:{width:`60px`},children:`মেধা স্থান`}),(0,d.jsx)(`th`,{style:{width:`60px`},children:`বর্তমান রোল`}),(0,d.jsx)(`th`,{children:`শিক্ষার্থী আইডি`}),(0,d.jsx)(`th`,{children:`শিক্ষার্থীর নাম`}),(0,d.jsx)(`th`,{children:`বিভাগ`}),(0,d.jsx)(`th`,{style:{width:`70px`},children:`মোট নম্বর`}),(0,d.jsx)(`th`,{style:{width:`80px`},children:`GPA / গ্রেড`}),(0,d.jsx)(`th`,{children:`পরীক্ষার ফলাফল`}),(0,d.jsx)(`th`,{style:{width:`150px`},children:`প্রমোশন অবস্থা`}),(0,d.jsx)(`th`,{style:{width:`180px`},children:`প্রধান শিক্ষকের অনুমোদন`}),_===`8`&&(0,d.jsx)(`th`,{style:{width:`130px`},children:`৯ম শ্রেণির বিভাগ`}),(0,d.jsx)(`th`,{style:{width:`90px`},children:`পরবর্তী শ্রেণির নতুন রোল`})]})}),(0,d.jsx)(`tbody`,{children:we.length===0?(0,d.jsx)(`tr`,{children:(0,d.jsx)(`td`,{colSpan:_===`8`?12:11,className:`text-center py-4`,children:ae?`⏳ তথ্য লোড হচ্ছে...`:`কোনো শিক্ষার্থী পাওয়া যায়নি।`})}):we.map(e=>{let n=e.promotion_action===`promote`,r=e.promotion_method===`special_approval`;return(0,d.jsxs)(`tr`,{className:`promo-row ${r?`row-special`:n?`row-promoted`:`row-repeat`}`,children:[(0,d.jsx)(`td`,{className:`text-center`,children:(0,d.jsx)(`span`,{className:`rank-badge ${e.merit_position<=3?`top-three`:``}`,children:t(e.merit_position)})}),(0,d.jsx)(`td`,{className:`text-center`,children:(0,d.jsx)(`b`,{children:t(e.current_roll)})}),(0,d.jsx)(`td`,{children:(0,d.jsx)(`span`,{className:`code-pill`,children:e.student_id})}),(0,d.jsx)(`td`,{children:(0,d.jsx)(`b`,{children:e.name_bn})}),(0,d.jsx)(`td`,{children:(0,d.jsx)(`span`,{className:`sub-tag-compulsory`,children:e.department})}),(0,d.jsx)(`td`,{className:`text-center`,children:(0,d.jsx)(`b`,{children:t(e.total_marks)})}),(0,d.jsxs)(`td`,{className:`text-center`,children:[(0,d.jsx)(`b`,{className:e.final_grade===`F`?`text-danger`:`text-success`,children:t(e.gpa)}),(0,d.jsx)(`span`,{className:`grade-badge ml-1`,children:e.final_grade})]}),(0,d.jsx)(`td`,{children:e.is_pass?(0,d.jsx)(`span`,{className:`status-badge-pass`,children:`✓ উত্তীর্ণ`}):e.is_all_absent?(0,d.jsx)(`span`,{className:`status-badge-fail`,style:{background:`#e2e8f0`,color:`#334155`,borderColor:`#cbd5e1`},children:`🚫 সকল বিষয়ে অনুপস্থিত`}):(0,d.jsxs)(`span`,{className:`status-badge-fail`,children:[`⚠ `,t(e.failed_count),` বিষয়ে অকৃতকার্য`,r&&e.tier_serial?(0,d.jsxs)(`small`,{style:{display:`inline-block`,marginLeft:`5px`,background:`#fef3c7`,color:`#92400e`,padding:`1px 5px`,borderRadius:`4px`,fontWeight:800},children:[`সিরিয়াল #`,t(e.tier_serial)]}):null,(0,d.jsx)(`small`,{className:`d-block text-muted`,children:e.failed_subjects.slice(0,2).join(`, `)})]})}),(0,d.jsx)(`td`,{children:(0,d.jsxs)(`select`,{className:`promo-select ${r?`select-amber`:n?`select-green`:`select-red`}`,value:e.promotion_action,onChange:t=>me(e.id,t.target.value),children:[(0,d.jsx)(`option`,{value:`promote`,children:e.is_pass?`🟢 উত্তীর্ণ (প্রমোশন)`:`🟡 বিশেষ বিবেচনা (প্রমোশন)`}),(0,d.jsx)(`option`,{value:`repeat`,children:`🔴 একই ক্লাসে (Repeat)`})]})}),(0,d.jsx)(`td`,{children:(0,d.jsxs)(`div`,{className:`approval-control-group`,children:[(0,d.jsxs)(`label`,{className:`checkbox-label`,children:[(0,d.jsx)(`input`,{type:`checkbox`,checked:e.head_teacher_approved,onChange:t=>H(e.id,t.target.checked)}),(0,d.jsx)(`span`,{children:e.head_teacher_approved?`অনুমোদিত`:`অনুমোদনহীন`})]}),(0,d.jsx)(`input`,{type:`text`,className:`input-approval-note`,placeholder:`অনুমোদনের নোট...`,value:e.approval_note,onChange:t=>he(e.id,t.target.value)})]})}),_===`8`&&(0,d.jsx)(`td`,{children:(0,d.jsxs)(`select`,{className:`dept-select`,value:e.target_department,onChange:t=>_e(e.id,t.target.value),children:[(0,d.jsx)(`option`,{value:`বিজ্ঞান`,children:`বিজ্ঞান`}),(0,d.jsx)(`option`,{value:`মানবিক`,children:`মানবিক`}),(0,d.jsx)(`option`,{value:`ব্যবসায় শিক্ষা`,children:`ব্যবসায় শিক্ষা`})]})}),(0,d.jsx)(`td`,{className:`text-center`,children:(0,d.jsx)(`input`,{type:`number`,className:`input-new-roll ${n?`roll-active`:`roll-disabled`}`,value:e.new_roll,onChange:t=>ge(e.id,t.target.value),disabled:!n,title:`পরবর্তী ক্লাসের নতুন রোল`})})]},e.id)})})]})}),(0,d.jsx)(`div`,{className:`print-official-footer print-only`,children:(0,d.jsxs)(`div`,{className:`sig-row`,children:[(0,d.jsxs)(`div`,{className:`sig-block`,children:[(0,d.jsx)(`div`,{className:`sig-line`}),(0,d.jsx)(`span`,{children:`শ্রেণি শিক্ষকের স্বাক্ষর`})]}),(0,d.jsxs)(`div`,{className:`sig-block`,children:[(0,d.jsx)(`div`,{className:`sig-line`}),(0,d.jsx)(`span`,{children:`পরীক্ষা কমিটির আহ্বায়ক`})]}),(0,d.jsxs)(`div`,{className:`sig-block`,children:[(0,d.jsx)(`div`,{className:`sig-line`}),(0,d.jsx)(`span`,{children:`প্রধান শিক্ষকের স্বাক্ষর ও সিল`}),(0,d.jsx)(`b`,{children:l.headTeacher})]})]})})]})]}),c===`history`&&(0,d.jsx)(`div`,{className:`promo-content-wrapper`,children:(0,d.jsxs)(`div`,{className:`promo-table-card`,children:[(0,d.jsxs)(`div`,{className:`table-header-flex no-print`,children:[(0,d.jsxs)(`h3`,{children:[`📜 বিগত প্রমোশন হিস্ট্রি ও অডিট ট্রেইল (`,t(A.length),` রেকর্ড)`]}),(0,d.jsx)(`button`,{type:`button`,className:`btn-promo-action secondary`,onClick:pe,children:`🔄 রিফ্রেশ`})]}),(0,d.jsx)(`div`,{className:`table-responsive-wrapper`,children:(0,d.jsxs)(`table`,{className:`modern-exam-table`,children:[(0,d.jsx)(`thead`,{children:(0,d.jsxs)(`tr`,{children:[(0,d.jsx)(`th`,{children:`তারিখ`}),(0,d.jsx)(`th`,{children:`শিক্ষার্থী আইডি`}),(0,d.jsx)(`th`,{children:`শিক্ষার্থীর নাম`}),(0,d.jsx)(`th`,{children:`সেশন পরিবর্তন`}),(0,d.jsx)(`th`,{children:`শ্রেণি পরিবর্তন`}),(0,d.jsx)(`th`,{children:`রোল পরিবর্তন`}),(0,d.jsx)(`th`,{children:`প্রমোশন পদ্ধতি`}),(0,d.jsx)(`th`,{children:`অনুমোদনের নোট`})]})}),(0,d.jsx)(`tbody`,{children:A.length===0?(0,d.jsx)(`tr`,{children:(0,d.jsx)(`td`,{colSpan:8,className:`text-center py-4`,children:`এখনও কোনো প্রমোশন হিস্ট্রি রেকর্ড নেই।`})}):A.map((e,n)=>(0,d.jsxs)(`tr`,{children:[(0,d.jsx)(`td`,{children:e.date||`—`}),(0,d.jsx)(`td`,{children:(0,d.jsx)(`span`,{className:`code-pill`,children:e.student_id})}),(0,d.jsx)(`td`,{children:(0,d.jsx)(`b`,{children:e.name_bn})}),(0,d.jsxs)(`td`,{children:[t(e.from_year),` ➔ `,t(e.to_year)]}),(0,d.jsxs)(`td`,{children:[(0,d.jsxs)(`b`,{children:[`শ্রেণি `,t(e.from_class)]}),` ➔ `,(0,d.jsxs)(`b`,{children:[`শ্রেণি `,t(e.to_class)]})]}),(0,d.jsxs)(`td`,{children:[`রোল `,t(e.from_roll),` ➔ `,(0,d.jsxs)(`b`,{children:[`রোল `,t(e.to_roll)]})]}),(0,d.jsx)(`td`,{children:(0,d.jsx)(`span`,{className:e.method===`merit`?`status-badge-pass`:`status-badge-special`,children:e.method===`merit`?`মেধাক্রম`:e.method===`special_approval`?`প্রধান শিক্ষকের বিশেষ বিবেচনা`:`পুনরাবৃত্তি`})}),(0,d.jsx)(`td`,{children:e.approval_note||`—`})]},n))})]})})]})}),oe&&(0,d.jsx)(`div`,{className:`promo-modal-backdrop`,children:(0,d.jsxs)(`div`,{className:`promo-modal-content`,children:[(0,d.jsxs)(`div`,{className:`promo-modal-header`,children:[(0,d.jsx)(`h3`,{children:`⚠️ প্রমোশন চূড়ান্ত অনুমোদনের নিশ্চিতকরণ`}),(0,d.jsx)(`button`,{type:`button`,className:`close-btn`,onClick:()=>se(!1),children:`✕`})]}),(0,d.jsxs)(`div`,{className:`promo-modal-body`,children:[(0,d.jsxs)(`p`,{className:`lead-text`,children:[`আপনি কি নিশ্চিত যে `,(0,d.jsxs)(`b`,{children:[`শ্রেণি `,t(_)]}),` এর শিক্ষার্থীদের ফলাফল অনুযায়ী `,(0,d.jsxs)(`b`,{children:[`শ্রেণি `,t(fe)]}),` (`,t(y),` শিক্ষাবর্ষ) এ প্রমোশন কার্যকর করতে চান?`]}),(0,d.jsxs)(`div`,{className:`promo-summary-breakdown`,children:[(0,d.jsxs)(`div`,{className:`breakdown-item text-success`,children:[(0,d.jsx)(`span`,{children:`🏆 মেধানুযায়ী প্রমোশন:`}),(0,d.jsxs)(`b`,{children:[t(Te.meritPromoted),` জন`]})]}),(0,d.jsxs)(`div`,{className:`breakdown-item text-amber`,children:[(0,d.jsx)(`span`,{children:`⚖️ প্রধান শিক্ষকের বিশেষ বিবেচনায় প্রমোশন:`}),(0,d.jsxs)(`b`,{children:[t(Te.specialPromoted),` জন`]})]}),(0,d.jsxs)(`div`,{className:`breakdown-item text-danger`,children:[(0,d.jsx)(`span`,{children:`🔴 একই শ্রেণিতে অবস্থান (Repeat):`}),(0,d.jsxs)(`b`,{children:[t(Te.repeat),` জন`]})]}),(0,d.jsxs)(`div`,{className:`breakdown-total`,children:[(0,d.jsx)(`span`,{children:`🎓 পরবর্তী শ্রেণিতে সর্বমোট নতুন শিক্ষার্থী:`}),(0,d.jsxs)(`b`,{children:[t(Te.targetTotal),` জন`]})]})]}),(0,d.jsxs)(`div`,{className:`safety-note`,children:[`ℹ️ `,(0,d.jsx)(`b`,{children:`নিরাপত্তা নোট:`}),` এই শিক্ষার্থীদের বর্তমান শ্রেণি ও রোল নম্বর আপডেট হবে এবং পূর্বের তথ্য শিক্ষার্থীর প্রোফাইলের `,(0,d.jsx)(`code`,{children:`promotion_history`}),`-তে স্থায়ীভাবে সংরক্ষিত থাকবে।`]})]}),(0,d.jsxs)(`div`,{className:`promo-modal-footer`,children:[(0,d.jsx)(`button`,{type:`button`,className:`btn-cancel`,onClick:()=>se(!1),children:`বাতিল করুন`}),(0,d.jsx)(`button`,{type:`button`,className:`btn-confirm-execute`,onClick:xe,disabled:F,children:F?`⏳ প্রমোশন কার্যকর হচ্ছে...`:`✓ হ্যাঁ, প্রমোশন কার্যকর করুন`})]})]})})]})}var p=o;function m(e,t){if(!e)return!1;if(!t||t===`all`||t===`সকল বিভাগ`)return!0;let n=String(t).toLowerCase().trim(),r=n.includes(`বিজ্ঞান`)||n.includes(`science`)||n.includes(`sci`),i=n.includes(`মানবিক`)||n.includes(`humanities`)||n.includes(`hum`)||n.includes(`arts`),a=n.includes(`ব্যবসা`)||n.includes(`ব্যবসায়`)||n.includes(`ব্যবসায়`)||n.includes(`বাণিজ্য`)||n.includes(`business`)||n.includes(`commerce`)||n.includes(`bs`),o=e.student||e,s=String(o.department||o.group_name||o.group||o.section||o.student_code||o.student_id||o.id||``).toLowerCase(),l=s.includes(`বিজ্ঞান`)||s.includes(`science`)||s.includes(`sci`)||o.student_id&&String(o.student_id).toLowerCase().includes(`sci`)||o.student_code&&String(o.student_code).toLowerCase().includes(`sci`),u=s.includes(`মানবিক`)||s.includes(`humanities`)||s.includes(`hum`)||s.includes(`arts`)||o.student_id&&String(o.student_id).toLowerCase().includes(`hum`)||o.student_code&&String(o.student_code).toLowerCase().includes(`hum`),d=s.includes(`ব্যবসা`)||s.includes(`ব্যবসায়`)||s.includes(`ব্যবসায়`)||s.includes(`বাণিজ্য`)||s.includes(`business`)||s.includes(`commerce`)||s.includes(`bs`)||o.student_id&&String(o.student_id).toLowerCase().includes(`bs`)||o.student_code&&String(o.student_code).toLowerCase().includes(`bs`);if(r)return!(!l||u||d);if(i)return!(!u||l||d);if(a)return!(!d||l||u);let f=c(o);return r?f===1:i?f===2:a?f===3:f===4}function h(e,t){if(!e||!t)return!1;let n=String(t.class_name||``),r=[`9`,`10`,`৯`,`১০`].includes(n),i=String(e.code||``),a=String(e.name_bn||``);if([`111`,`112`,`113`,`114`].includes(i)||a.includes(`ধর্ম`)){let e=(t.religion||`ইসলাম`).trim();return e.includes(`হিন্দু`)||e.toLowerCase().includes(`hindu`)?i===`112`||a.includes(`হিন্দু`):e.includes(`বৌদ্ধ`)||e.toLowerCase().includes(`buddhist`)?i===`113`||a.includes(`বৌদ্ধ`):e.includes(`খ্রিষ্টান`)||e.toLowerCase().includes(`christian`)?i===`114`||a.includes(`খ্রিষ্টান`):i===`111`||a.includes(`ইসলাম`)}if(!r)return!0;let o=(t.department||t.group_name||t.group||`বিজ্ঞান`).trim(),s=o.includes(`মানবিক`)||o.toLowerCase().includes(`humanities`)||o.includes(`আর্টস`),c=o.includes(`ব্যবসায়`)||o.toLowerCase().includes(`commerce`)||o.includes(`বাণিজ্য`);if(!s&&!c&&(i===`126`||i===`134`)){let e=(t.fourth_subject||t.fourth_subject_code||t.optional_subject||t.optional_subject_name||t.elective_subject||``).toString().toLowerCase();if(e){if(e.includes(`134`)||e.includes(`কৃষি`)||e.includes(`agri`))return i===`134`;if(e.includes(`126`)||e.includes(`উচ্চতর`)||e.includes(`গণিত`)||e.includes(`higher`)||e.includes(`math`))return i===`126`}}let l=(e.department||`আবশ্যিক`).trim();return l===`আবশ্যিক`||l===`সাধারণ`||l===`all`||!l||m(t,l)}var g=[`6`,`7`,`8`,`9`,`10`],_=[{name_bn:`১ম সাময়িক পরীক্ষা`,name_en:`1st Terminal Examination`,exam_type:`সাময়িক পরীক্ষা`},{name_bn:`অর্ধ-বার্ষিক পরীক্ষা`,name_en:`Half Yearly Examination`,exam_type:`অর্ধবার্ষিক পরীক্ষা`},{name_bn:`২য় সাময়িক পরীক্ষা`,name_en:`2nd Terminal Examination`,exam_type:`সাময়িক পরীক্ষা`},{name_bn:`প্রাক-নির্বাচনী পরীক্ষা`,name_en:`Pre-Test Examination`,exam_type:`প্রাক-নির্বাচনী পরীক্ষা`},{name_bn:`নির্বাচনী পরীক্ষা`,name_en:`Test Examination`,exam_type:`নির্বাচনী পরীক্ষা`},{name_bn:`বার্ষিক পরীক্ষা`,name_en:`Annual Examination`,exam_type:`বার্ষিক পরীক্ষা`},{name_bn:`মডেল টেস্ট / ক্লাস টেস্ট`,name_en:`Model Test / Class Assessment`,exam_type:`মডেল টেস্ট / ক্লাস টেস্ট`}],v=[{year:`2026`,title_bn:`২০২৬ শিক্ষাবর্ষ`,is_current:!0,status:`active`,remarks:`চলমান প্রধান শিক্ষাবর্ষ`},{year:`2027`,title_bn:`২০২৭ শিক্ষাবর্ষ`,is_current:!1,status:`upcoming`,remarks:`আসন্ন শিক্ষাবর্ষ`},{year:`2025`,title_bn:`২০২৫ শিক্ষাবর্ষ`,is_current:!1,status:`completed`,remarks:`বিগত শিক্ষাবর্ষ`},{year:`2024`,title_bn:`২০২৪ শিক্ষাবর্ষ`,is_current:!1,status:`completed`,remarks:`আর্কাইভ শিক্ষাবর্ষ`}];function y({sub:e,userRole:i}){let a=(0,u.useMemo)(()=>{try{return JSON.parse(localStorage.getItem(`magra_user`)||`{}`)}catch{return{}}},[]),o=i||a?.role_name||a?.role||`super_admin`,l=o===`teacher`||o===`librarian`,y=e=>l?`marks`:!e||e===`academic_year`||e===`academic_years`?`academic_year`:e===`exam_names`||e===`exam_setup`||e===`setup`?`exam_names`:e===`subjects`?`subjects`:e===`marks`?`marks`:e===`grading`?`grading`:e===`processing`?`processing`:e===`merit`?`merit`:e===`failed_list`||e===`failed`?`failed_list`:e===`tabulation`?`tabulation`:e===`marksheet`||e===`progress`?`marksheet`:e===`analysis`?`analysis`:e===`promotion`||e===`promotions`||e===`ssc_form_fillup`?`promotion`:`academic_year`,[b,x]=(0,u.useState)(y(e));(0,u.useEffect)(()=>{e&&x(y(e))},[e]);let[S,C]=(0,u.useState)([]),[w,T]=(0,u.useState)([]),[ee,te]=(0,u.useState)([]),[ne,E]=(0,u.useState)([]),[D,O]=(0,u.useState)(``),[re,ie]=(0,u.useState)(`info`),[k,A]=(0,u.useState)(`2026`),[j,M]=(0,u.useState)(()=>{try{return localStorage.getItem(`magra_selected_exam_id`)||``}catch{return``}}),N=(0,u.useRef)(j);N.current=j;let ae=(0,u.useRef)(!1),[P,F]=(0,u.useState)(`6`),[I,oe]=(0,u.useState)(`all`);(0,u.useEffect)(()=>{![`9`,`10`,`৯`,`১০`].includes(String(P))&&I!==`all`&&oe(`all`)},[P]);let[se,ce]=(0,u.useState)(``),[le,ue]=(0,u.useState)([]),[L,de]=(0,u.useState)([]),[R,fe]=(0,u.useState)([]),[z,B]=(0,u.useState)(0),[pe,V]=(0,u.useState)(0),[H,me]=(0,u.useState)(null),[he,ge]=(0,u.useState)(!1),[_e,ve]=(0,u.useState)(`all`),[ye,be]=(0,u.useState)(``),[U,xe]=(0,u.useState)(``),[Se,Ce]=(0,u.useState)(`all`),[W,we]=(0,u.useState)(`auto`),[Te,Ee]=(0,u.useState)(null),[De,Oe]=(0,u.useState)({year:`2026`,title_bn:`২০২৬ শিক্ষাবর্ষ`,is_current:!0,status:`active`,remarks:`চলমান শিক্ষাবর্ষ`}),[ke,Ae]=(0,u.useState)(null),[je,Me]=(0,u.useState)(`all`),[Ne,Pe]=(0,u.useState)({academic_year:`2026`,name_bn:``,name_en:``,exam_type:`সাময়িক পরীক্ষা`,status:`active`,remarks:``}),[Fe,Ie]=(0,u.useState)(null),[Le,Re]=(0,u.useState)({code:``,name_bn:``,name_en:``,class_name:`6`,department:`সাধারণ`,full_marks:100,written_max:70,written_pass:23,mcq_max:30,mcq_pass:10,practical_max:0,practical_pass:0,pass_marks:33,is_optional:!1}),G=(e,t=`success`)=>{O(e),ie(t),setTimeout(()=>O(``),4500)},ze=async()=>{try{let e=await p(`/academic-years`);if(Array.isArray(e)&&e.length){C(e);let t=e.find(e=>e.is_current)||e[0];t&&(A(String(t.year)),Pe(e=>({...e,academic_year:String(t.year)})))}let t=await p(`/exams`);if(Array.isArray(t)){let e=t.filter(Boolean);T(e);let n=null;try{let t=localStorage.getItem(`magra_selected_exam_type`);t===`half_yearly`?n=e.find(e=>e.name_bn&&e.name_bn.includes(`অর্ধ`)||e.exam_type&&e.exam_type.includes(`অর্ধ`)):t===`annual`?n=e.find(e=>e.name_bn&&e.name_bn.includes(`বার্ষিক`)&&!e.name_bn.includes(`অর্ধ`)||e.exam_type&&e.exam_type.includes(`বার্ষিক`)&&!e.exam_type.includes(`অর্ধ`)):t===`pre_test`?n=e.find(e=>e.name_bn&&e.name_bn.includes(`প্রাক`)||e.exam_type&&e.exam_type.includes(`প্রাক`)):t===`test`&&(n=e.find(e=>e.name_bn&&!e.name_bn.includes(`প্রাক`)&&e.name_bn.includes(`নির্বাচন`)||e.name_en&&e.name_en.toLowerCase().includes(`test`))),n&&localStorage.removeItem(`magra_selected_exam_type`)}catch{}let r=N.current||localStorage.getItem(`magra_selected_exam_id`);if(n){M(n.id),N.current=n.id;try{localStorage.setItem(`magra_selected_exam_id`,n.id)}catch{}}else if(r&&e.some(e=>String(e.id)===String(r)))M(r),N.current=r;else if(e.length&&!r){M(e[0].id),N.current=e[0].id;try{localStorage.setItem(`magra_selected_exam_id`,e[0].id)}catch{}}else e.length||(M(``),N.current=``)}let n=await p(`/subjects`);Array.isArray(n)&&te(n)}catch(e){console.warn(`Load master data warning:`,e)}};(0,u.useEffect)(()=>{ze();let e=e=>{(!e.detail||e.detail.key===`magra_db_exams`||e.detail.key===`magra_db_marks`)&&ze(),e.detail&&e.detail.key===`magra_db_marks`&&B(e=>e+1)},t=()=>B(e=>e+1);return window.addEventListener(`magra_data_sync`,e),window.addEventListener(`magra_exams_updated`,ze),window.addEventListener(`magra_marks_updated`,t),()=>{window.removeEventListener(`magra_data_sync`,e),window.removeEventListener(`magra_exams_updated`,ze),window.removeEventListener(`magra_marks_updated`,t)}},[]);let K=[`9`,`10`,`৯`,`১০`].includes(String(P)),Be=(0,u.useMemo)(()=>S.find(e=>e.is_current)||S[0]||null,[S]),Ve=(0,u.useMemo)(()=>{let e=w.filter(Boolean);return je===`all`?e:e.filter(e=>String(e.academic_year)===String(je))},[w,je]),He=(0,u.useMemo)(()=>{let e=w.filter(Boolean);return!k||k===`all`?e:e.filter(e=>String(e.academic_year)===String(k))},[w,k]);(0,u.useEffect)(()=>{if(He.length>0){let e=N.current||localStorage.getItem(`magra_selected_exam_id`)||j,t=He.find(t=>String(t.id)===String(e));if(t)j!==t.id&&M(t.id),N.current=t.id;else{M(He[0].id),N.current=He[0].id;try{localStorage.setItem(`magra_selected_exam_id`,He[0].id)}catch{}}}else M(``),N.current=``},[k,He]),(0,u.useEffect)(()=>{if(j){let e=w.find(e=>String(e.id)===String(j)),t=(e?.name_bn||``).toLowerCase(),n=(e?.remarks||``).toLowerCase(),r=String(j).toLowerCase();(r.includes(`test`)||r.includes(`pre-test`)||t.includes(`নির্বাচন`)||n.includes(`১০ম`)||n.includes(`ssc`))&&P!==`10`&&F(`10`)}},[j]);let q=(0,u.useMemo)(()=>w.find(e=>String(e.id)===String(j)),[w,j]),Ue=(0,u.useMemo)(()=>{let e=(q?.name_bn||``).trim(),t=(q?.exam_type||``).trim().toLowerCase();return e.includes(`অর্ধ`)||e.includes(`প্রাক`)||e.includes(`সাময়িক`)||e.includes(`সাময়িক`)||e.includes(`টিউটোরিয়াল`)||e.includes(`টিউটোরিয়াল`)||e.includes(`মাসিক`)||t.includes(`half`)||t.includes(`mid`)||t.includes(`pre`)},[q]),J=(0,u.useMemo)(()=>{if(Ue)return!1;let e=(q?.name_bn||``).trim(),t=(q?.exam_type||``).trim().toLowerCase();return e.includes(`বার্ষিক`)||e.includes(`নির্বাচন`)||e.includes(`টেস্ট`)||e.includes(`test`)||e.includes(`মডেল`)||e.includes(`সমাপনী`)||t.includes(`annual`)||t.includes(`final`)||!0},[Ue,q]),We=(0,u.useMemo)(()=>W===`both`?!0:W===`preparer`||W===`guardian`?!1:Ue,[W,Ue]),Ge=(0,u.useMemo)(()=>!We&&W===`guardian`?`শ্রেণি শিক্ষকের স্বাক্ষর`:`প্রস্তুতকারীর স্বাক্ষর`,[We,W]),Ke=(0,u.useMemo)(()=>W===`guardian`?`অভিভাবকের স্বাক্ষর`:`শ্রেণি শিক্ষকের স্বাক্ষর`,[W]),qe=(0,u.useMemo)(()=>We?`..............................`:`...........................................`,[We]),Je=(0,u.useMemo)(()=>{let e=q?q.name_bn:J?`নির্বাচনী পরীক্ষা`:`অর্ধ-বার্ষিক পরীক্ষা`;return J?`একাডেমিক ট্রান্সক্রিপ্ট / মার্কশিট (ACADEMIC TRANSCRIPT) — ${e} ${t(k)}`:`শিক্ষার্থীর প্রোগ্রেস রিপোর্ট (STUDENT PROGRESS REPORT) — ${e} ${t(k)}`},[q,J,k]),Ye=(0,u.useMemo)(()=>J?`একাডেমিক ট্রান্সক্রিপ্ট`:`প্রোগ্রেস রিপোর্ট`,[J]),Y=(0,u.useMemo)(()=>ee.filter(e=>e.class_name&&String(e.class_name)!==String(P)?!1:K?String(e.code)===`151`||I&&(I.includes(`মানবিক`)||I.includes(`humanities`))&&String(e.code)===`140`?!1:I===`all`||I===`সকল বিভাগ`||e.department===`আবশ্যিক`||m({department:e.department},I):!0),[ee,P,I,K]),Xe=(0,u.useMemo)(()=>{let e=[],t=new Set,n=Y.some(e=>String(e.code)===`111`),r=Y.some(e=>String(e.code)===`112`),i=n||r,a=Y.some(e=>String(e.code)===`126`),o=Y.some(e=>String(e.code)===`134`),s=a&&o;return Y.forEach(n=>{let r=String(n.code);if(!t.has(r)){if([`111`,`112`,`113`,`114`].includes(r)&&i){t.has(`rel_merged`)||(t.add(`rel_merged`),t.add(`111`),t.add(`112`),t.add(`113`),t.add(`114`),e.push({isMerged:!0,type:`religion`,code:`111/112`,codes:[`111`,`112`,`113`,`114`],name_bn:`ইসলাম ধর্ম / হিন্দু ধর্ম`,headerTitle:`[111/112] ইসলাম ধর্ম / হিন্দু ধর্ম`,written_max:n.written_max||70,mcq_max:n.mcq_max||30,practical_max:n.practical_max||0,full_marks:100}));return}if((r===`126`||r===`134`)&&s||(r===`134`||r===`151`)&&!s&&o&&Y.some(e=>String(e.code)===`151`)){t.has(`fourth_merged`)||(t.add(`fourth_merged`),s?(t.add(`126`),t.add(`134`),e.push({isMerged:!0,type:`fourth_subject`,code:`126/134`,codes:[`126`,`134`],name_bn:`উচ্চতর গণিত / কৃষি শিক্ষা`,headerTitle:`[126/134] উচ্চতর গণিত / কৃষি শিক্ষা`,written_max:50,mcq_max:25,practical_max:25,full_marks:100})):(t.add(`134`),t.add(`151`),e.push({isMerged:!0,type:`fourth_subject`,code:`134/151`,codes:[`134`,`151`],name_bn:`কৃষি শিক্ষা / গার্হস্থ্য বিজ্ঞান`,headerTitle:`[134/151] কৃষি শিক্ষা / গার্হস্থ্য বিজ্ঞান`,written_max:30,mcq_max:20,practical_max:0,full_marks:50})));return}t.add(r),e.push({isMerged:!1,id:n.id,code:n.code,codes:[r],name_bn:n.name_bn,headerTitle:`[${n.code}] ${n.name_bn}`,written_max:n.written_max,mcq_max:n.mcq_max,practical_max:n.practical_max,full_marks:n.full_marks})}}),e},[Y]),Ze=(e,t)=>{if(!e||!e.subjects||!e.subjects.length)return null;if(t.isMerged){for(let n of t.codes){let t=e.subjects.find(e=>String(e.code)===String(n));if(t)return t}if(t.type===`religion`){let t=e.subjects.find(e=>[`111`,`112`,`113`,`114`].includes(String(e.code))||String(e.name_bn||``).includes(`ধর্ম`)||String(e.name_bn||``).includes(`ইসলাম`)||String(e.name_bn||``).includes(`হিন্দু`));if(t)return t}if(t.type===`fourth_subject`){let t=e.subjects.find(e=>[`126`,`134`,`151`].includes(String(e.code))||String(e.name_bn||``).includes(`উচ্চতর`)||String(e.name_bn||``).includes(`গণিত`)||String(e.name_bn||``).includes(`কৃষি`)||String(e.name_bn||``).includes(`গার্হস্থ্য`));if(t)return t}return null}return e.subjects.find(e=>String(e.code)===String(t.code)||t.id&&String(e.subject_id)===String(t.id))||null};(0,u.useEffect)(()=>{if(Y.length>0){if(!Y.find(e=>String(e.id)===String(se))){let e=String(a?.subject||``).trim().toLowerCase(),t=null;if(e&&l){let n=e=>String(e||``).toLowerCase().replace(/ী/g,`ি`).replace(/ূ/g,`ু`).replace(/ণ/g,`ন`).trim(),r=n(e);t=Y.find(e=>{let t=String(e.name_bn||``).toLowerCase(),i=n(t),a=String(e.name_en||``).toLowerCase();return!!(i.includes(r)||r.includes(i)||a&&r.includes(a)||(r.includes(`ইংরে`)||r.includes(`english`))&&(i.includes(`ইংরে`)||a.includes(`english`))||(r.includes(`ভৌত`)||r.includes(`বিজ্ঞান`)||r.includes(`পদার্থ`)||r.includes(`রসায়ন`))&&(i.includes(`বিজ্ঞান`)||i.includes(`পদার্থ`)||i.includes(`রসায়ন`))||(r.includes(`ব্যবসায়`)||r.includes(`হিসাব`))&&(i.includes(`ব্যবসায়`)||i.includes(`হিসাব`)||i.includes(`উদ্যোগ`)))})}ce(t?t.id:Y[0].id)}}else ce(``)},[Y,a,l]);let X=(0,u.useMemo)(()=>ee.find(e=>String(e.id)===String(se))||Y[0]||null,[ee,se,Y]),Qe=async()=>{if(!j){G(`অনুগ্রহ করে আগে পরীক্ষা নির্বাচন করুন`,`error`);return}if(!X){G(`অনুগ্রহ করে বিষয় নির্বাচন করুন`,`error`);return}try{let e=`/students?class_name=`+P;K&&I&&I!==`all`&&I!==`সকল বিভাগ`&&(e+=`&department=`+encodeURIComponent(I));let n=await p(e),r=(Array.isArray(n)?n:[]).filter(e=>!(!h(X,e)||K&&I&&I!==`all`&&I!==`সকল বিভাগ`&&!m(e,I))),i=s(r);ue(i);let a=await p(`/marks?exam_id=`+j+`&class_name=`+P),o=new Map;(Array.isArray(a)?a:[]).forEach(e=>{o.set(`${e.student_id}_${e.subject_id}`,e),o.set(`${e.student_id}_${e.subject_code}`,e),e.student_code&&(o.set(`${e.student_code}_${e.subject_id}`,e),o.set(`${e.student_code}_${e.subject_code}`,e))});let c=i.map(e=>{let t=`${e.id}_${X.id}`,n=`${e.student_id}_${X.id}`,r=`${e.id}_${X.code}`,i=`${e.student_id}_${X.code}`,a=o.get(t)||o.get(n)||o.get(r)||o.get(i)||{};return{student_id:e.id,student_code:e.student_id||e.id||`STU-`+e.roll_no,roll_no:e.roll_no!==void 0&&e.roll_no!==null?e.roll_no:``,name_bn:e.name_bn||e.name_en||``,department:e.department||e.group_name||e.group||`সাধারণ`,subject_id:X.id,subject_code:X.code,written:a.written!==null&&a.written!==void 0?a.written:``,mcq:a.mcq!==null&&a.mcq!==void 0?a.mcq:``,practical:a.practical!==null&&a.practical!==void 0?a.practical:``,absent:!!a.absent,remarks:a.remarks||``}});de(c);let l=K&&I&&I!==`all`&&I!==`সকল বিভাগ`?` (${I} বিভাগ)`:``;G(`শ্রেণি ${t(P)}${l} এর ${t(c.length)} জন শিক্ষার্থীর নম্বর এন্ট্রি ঘর প্রস্তুত হয়েছে।`,`success`)}catch(e){G(`শিক্ষার্থী তালিকা লোড ব্যর্থ: `+e.message,`error`)}};(0,u.useEffect)(()=>{if(ae.current){ae.current=!1;return}b===`marks`&&j&&X&&Qe()},[b,j,P,se,I]);let $e=(0,u.useMemo)(()=>!K||!I||I===`all`||I===`সকল বিভাগ`?L:L.filter(e=>m(e,I)),[L,K,I]),et=e=>{if(e==null)return``;let t=String(e);t=t.replace(/[০-৯]/g,e=>`০১২৩৪৫৬৭৮৯`.indexOf(e)),t=t.replace(/[^0-9.]/g,``);let n=t.split(`.`);return n.length>2&&(t=n[0]+`.`+n.slice(1).join(``)),t},tt=(e,t,n,r)=>{let i=n;if([`written`,`mcq`,`practical`].includes(t)&&(i=et(n),i!==``&&r!=null&&r>0)){let e=parseFloat(i);!isNaN(e)&&e>r&&(i=String(r))}de(n=>n.map((n,r)=>typeof e==`number`&&r===e||e&&(n.student_id===e||n.student_code===e)?{...n,[t]:i}:n))},nt=(e,t,n)=>{if(e.key===`Enter`||e.key===`ArrowDown`){e.preventDefault();let r=document.getElementById(`roster-mark-${n}-${t+1}`);r&&(r.focus(),r.select())}else if(e.key===`ArrowUp`){e.preventDefault();let r=document.getElementById(`roster-mark-${n}-${t-1}`);r&&(r.focus(),r.select())}},rt=async()=>{if(!j){G(`পরীক্ষা নির্বাচন করুন`,`error`);return}let e=$e.length?$e:L;if(!e.length){G(`সংরক্ষণ করার মতো কোনো শিক্ষার্থীর নম্বর নেই`,`error`);return}try{let n=e.map(e=>({exam_id:j,class_name:P,student_id:e.student_id,student_code:e.student_code||e.student_id,roll_no:e.roll_no,department:e.department||I,subject_id:X?.id||e.subject_id,subject_code:X?.code||e.subject_code,written:e.written,mcq:e.mcq,practical:e.practical,absent:e.absent,remarks:e.remarks}));await p(`/marks/bulk`,{method:`POST`,body:JSON.stringify({exam_id:j,records:n})}),await p(`/results/process`,{method:`POST`,body:JSON.stringify({exam_id:j,class_name:P})}),ht(!0);let r=K&&I&&I!==`all`&&I!==`সকল বিভাগ`?` (${I} বিভাগ)`:``;G(`${X?.name_bn||`নির্বাচিত`} বিষয়ের${r} ${t(n.length)} জন শিক্ষার্থীর নম্বর সফলভাবে সংরক্ষিত ও প্রসেস হয়েছে! ✓`,`success`)}catch(e){G(`নম্বর সংরক্ষণ ব্যর্থ: `+e.message,`error`)}},it=()=>{if(!X)return;let e=X.written_max||0,t=X.mcq_max||0,n=X.practical_max||0,r=$e.length?$e:L,i=new Set(r.map(e=>e.student_id||e.student_code));de(r=>r.map((r,a)=>{if(i.size>0&&!i.has(r.student_id||r.student_code))return r;let o=a%7==6?.3:a%5==0?.92:a%3==0?.82:.68,s=e?Math.round(e*o):0,c=t?Math.round(t*o):0,l=n?Math.round(n*(o>.5?.95:.7)):0;return{...r,written:s,mcq:c,practical:l,absent:!1}})),G(`নমুনা নম্বর সফলভাবে পূরণ করা হয়েছে। সংরক্ষণ করতে "💾 সব নম্বর সংরক্ষণ" বাটনে চাপুন।`,`info`)},at=e=>{let t=[],n=[],r=``,i=!1;for(let a=0;a<e.length;a++){let o=e[a],s=e[a+1];o===`"`?i&&s===`"`?(r+=`"`,a++):i=!i:o===`,`&&!i?(n.push(r),r=``):(o===`
`||o===`\r`)&&!i?(o===`\r`&&s===`
`&&a++,n.push(r),n.some(e=>e.trim()!==``)&&t.push(n),n=[],r=``):r+=o}return(r!==``||n.length)&&(n.push(r),n.some(e=>e.trim()!==``)&&t.push(n)),t},ot=()=>{if(!j){G(`অনুগ্রহ করে আগে পরীক্ষা নির্বাচন করুন`,`error`);return}if(!X){G(`অনুগ্রহ করে বিষয় নির্বাচন করুন`,`error`);return}if(!L.length){G(`ডাউনলোড করার মতো কোনো শিক্ষার্থী পাওয়া যায়নি। তালিকা রিফ্রেশ করুন।`,`error`);return}let e=e=>{let t=e==null?``:String(e);return t.includes(`,`)||t.includes(`"`)||t.includes(`
`)||t.includes(`\r`)?`"${t.replace(/"/g,`""`)}"`:t},n=X.written_max||0,r=X.mcq_max||0,i=X.practical_max||0,a=[`Roll`,`Student_ID`,`Student_Name`,`Department`,`Exam_Name`,`Subject_Code`,`Subject_Name`,`Written_CQ_max_${n}`,`MCQ_max_${r}`,`Practical_max_${i}`,`Absent`,`Remarks`],o=($e.length?$e:L).map(t=>[e(t.roll_no!==void 0&&t.roll_no!==null?t.roll_no:``),e(t.student_code||t.student_id||``),e(t.name_bn||``),e(t.department||`সাধারণ`),e(q?q.name_bn:``),e(X.code||``),e(X.name_bn||``),e(t.written!==null&&t.written!==void 0?t.written:``),e(t.mcq!==null&&t.mcq!==void 0?t.mcq:``),e(t.practical!==null&&t.practical!==void 0?t.practical:``),e(t.absent?`Yes`:`No`),e(t.remarks||``)]),s=`﻿`+[a.join(`,`),...o.map(e=>e.join(`,`))].join(`\r
`),c=new Blob([s],{type:`text/csv;charset=utf-8;`}),l=URL.createObjectURL(c),u=document.createElement(`a`),d=K&&I&&I!==`all`&&I!==`সকল বিভাগ`?`_${I}`:``,f=(X.name_bn||`Subject`).replace(/[^\w\u0980-\u09FF]/g,`_`),p=(q?.name_bn||`Exam`).replace(/[^\w\u0980-\u09FF]/g,`_`);u.href=l,u.download=`Marks_Class_${P}${d}_${f}_Code${X.code}_${p}_${k}.csv`,document.body.appendChild(u),u.click(),document.body.removeChild(u),URL.revokeObjectURL(l),G(`শ্রেণি ${t(P)} এর "${X.name_bn}" বিষয়ের মার্কস এন্ট্রি CSV সফলভাবে ডাউনলোড হয়েছে! ✓`,`success`)},st=()=>{if(!j){G(`অনুগ্রহ করে আগে পরীক্ষা নির্বাচন করুন`,`error`);return}if(!Xe.length){G(`কোনো বিষয় পাওয়া যায়নি।`,`error`);return}let e=e=>{let t=e==null?``:String(e);return t.includes(`,`)||t.includes(`"`)||t.includes(`
`)||t.includes(`\r`)?`"${t.replace(/"/g,`""`)}"`:t},n=[`Roll`,`Student_Name`];Xe.forEach(e=>{e.written_max>0&&n.push(`${e.headerTitle} (CQ max ${e.written_max})`),e.mcq_max>0&&n.push(`${e.headerTitle} (MCQ max ${e.mcq_max})`),e.practical_max>0&&n.push(`${e.headerTitle} (Prac max ${e.practical_max})`),n.push(`${e.headerTitle} (Total)`),n.push(`${e.headerTitle} (Grade)`)}),n.push(`Total_Marks`,`GPA`,`Grade`,`Result`);let r=[...Z.length?Z:le].sort((e,t)=>{let n=Number(e.roll_no)||0,r=Number(t.roll_no)||0;return n===r?(e.student_id||``).localeCompare(t.student_id||``):n-r}).map(t=>{let n=[e(t.roll_no===void 0?``:t.roll_no),e(t.name_bn||t.name_en||``)];return Xe.forEach(r=>{let i=Ze(t,r);r.written_max>0&&n.push(e(i?.written!==void 0&&i?.written!==null?i.written:``)),r.mcq_max>0&&n.push(e(i?.mcq!==void 0&&i?.mcq!==null?i.mcq:``)),r.practical_max>0&&n.push(e(i?.practical!==void 0&&i?.practical!==null?i.practical:``)),n.push(e(i?.total!==void 0&&i?.total!==null?i.total:``)),n.push(e(i?.letter_grade||``))}),n.push(e(t.total_marks===void 0?``:t.total_marks),e(t.gpa===void 0?``:t.gpa),e(t.final_grade||``),e(t.result_status||(t.is_pass?`উত্তীর্ণ`:`অনুত্তীর্ণ`))),n}),i=`﻿`+[n.join(`,`),...r.map(e=>e.join(`,`))].join(`\r
`),a=new Blob([i],{type:`text/csv;charset=utf-8;`}),o=URL.createObjectURL(a),s=document.createElement(`a`),c=(q?.name_bn||`Exam`).replace(/[^\w\u0980-\u09FF]/g,`_`);s.href=o,s.download=`Master_Tabulation_Class_${P}_${c}_${k}.csv`,document.body.appendChild(s),s.click(),document.body.removeChild(s),URL.revokeObjectURL(o),G(`শ্রেণি ${t(P)} এর মাস্টার ট্যাবুলেশন শিট CSV সফলভাবে ডাউনলোড হয়েছে! ✓`,`success`)},ct=()=>{if(!j){G(`অনুগ্রহ করে আগে পরীক্ষা নির্বাচন করুন`,`error`);return}if(!Z.length){G(`ট্যাবুলেশন শিটে প্রদর্শনের মতো কোনো শিক্ষার্থীর ফলাফল নেই`,`error`);return}let e=window.open(``,`_blank`);if(!e){alert(`পপ-আপ উইন্ডো ব্লক করা হয়েছে। দয়া করে ব্রাউজারের পপ-আপ অনুমোদন করুন।`),window.print();return}let n=q?q.name_bn:`পরীক্ষা`,r=K&&I&&I!==`all`&&I!==`সকল বিভাগ`?`${I} বিভাগ`:`সকল বিভাগ/শাখা`,i=Z.length,a=Z.filter(e=>e.is_pass).length,o=i-a,s=Z.filter(e=>Number(e.gpa)>=5&&e.is_pass).length,c=i?(a/i*100).toFixed(1):`0`,l=Xe.map(e=>`
      <th colspan="4" class="sub-head-cell">
        ${e.headerTitle}
      </th>
    `).join(``),u=Xe.map(()=>`
      <th class="col-sub">CQ</th>
      <th class="col-sub">MCQ</th>
      <th class="col-sub">Prac</th>
      <th class="col-sub">মোট</th>
    `).join(``),d=[...Z].sort((e,t)=>{let n=Number(e.roll_no)||0,r=Number(t.roll_no)||0;return n===r?(e.student_id||``).localeCompare(t.student_id||``):n-r}).map(e=>{let n=e.is_pass,r=t(e.roll_no),i=e.name_bn||`—`,a=Xe.map(t=>{let n=Ze(e,t);if(!n)return`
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
          <td><b>${r}</b></td>
          <td style="text-align:left;white-space:nowrap;padding-left:4px;"><b>${i}</b></td>
          ${a}
          <td><b>${o}</b></td>
          <td style="font-weight:700;color:${n?`#065f46`:`#dc2626`};">${s}</td>
          <td><b>${c}</b></td>
          <td><span class="${n?`badge-pass`:`badge-fail`}">${n?`উত্তীর্ণ`:`অনুত্তীর্ণ`}</span></td>
        </tr>
      `}).join(``),f=Xe.length>13,p=`<!DOCTYPE html>
<html lang="bn">
<head>
  <meta charset="utf-8">
  <title>ট্যাবুলেশন_শিট_${P}_${r}_${k}.pdf</title>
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
    <div class="sheet-title-badge">মাস্টার ট্যাবুলেশন শিট — ${n}</div>
    <div class="meta-line">
      <span><b>শিক্ষাবর্ষ:</b> ${t(k)}</span>
      <span><b>শ্রেণি:</b> শ্রেণি ${t(P)}</span>
      <span><b>বিভাগ/শাখা:</b> ${r}</span>
      <span><b>মোট পরীক্ষার্থী:</b> ${t(i)} জন</span>
      <span><b>উত্তীর্ণ:</b> <span style="color:#059669">${t(a)} জন (${t(c)}%)</span></span>
      <span><b>অনুত্তীর্ণ:</b> <span style="color:#dc2626">${t(o)} জন</span></span>
      <span><b>GPA-5:</b> <span style="color:#d97706">${t(s)} জন</span></span>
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
      <div class="signature-item">শ্রেণি শিক্ষকের স্বাক্ষর</div>
    </div>
    <div>
      <div class="signature-space"></div>
      <div class="signature-item">যাচাইকারীর স্বাক্ষর</div>
    </div>
    <div>
      <div class="signature-space"></div>
      <div class="signature-item">প্রস্তুতকারীর স্বাক্ষর</div>
    </div>
    <div>
      <div class="signature-space"></div>
      <div class="signature-item">প্রধান শিক্ষকের স্বাক্ষর ও সীল</div>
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
</html>`;e.document.open(),e.document.write(p),e.document.close()},lt=(e=null)=>{if(!j){G(`অনুগ্রহ করে আগে পরীক্ষা নির্বাচন করুন`,`error`);return}let n=typeof e==`string`?e:Se,r=wt(n);if(!r.length){let e=n===`all_absent`?`নির্বাচিত শ্রেণি ও বিভাগে সকল বিষয়ে অনুপস্থিত কোনো শিক্ষার্থী নেই`:[`1`,`2`,`3`,`4`,`5`].includes(n)?`${t(n)} বিষয়ে অকৃতকার্য কোনো শিক্ষার্থী পাওয়া যায়নি`:`নির্বাচিত বিভাগ/শ্রেণিতে কোনো অকৃতকার্য শিক্ষার্থী নেই`;G(e,`info`);return}let i=window.open(``,`_blank`);if(!i){alert(`পপ-আপ উইন্ডো ব্লক করা হয়েছে। দয়া করে ব্রাউজারের পপ-আপ অনুমোদন করুন।`),window.print();return}let a=q?q.name_bn:`পরীক্ষা`,o=K&&I&&I!==`all`&&I!==`সকল বিভাগ`?`${I} বিভাগ`:`সকল বিভাগ/শাখা`,s=Z.length,c=Ct.length,l=s?(c/s*100).toFixed(1):`0`,{c1:u,c2:d,c3:f,c4:p,c5:m,cAllAbsent:h}=Q,g=n===`all_absent`?`🚫 সকল বিষয়ে অনুপস্থিত শিক্ষার্থীদের তালিকা (আলাদা খতিয়ান)`:[`1`,`2`,`3`,`4`,`5`].includes(n)?`⚠️ ${t(n)} বিষয়ে অকৃতকার্য শিক্ষার্থীদের তালিকা (মোট নাম্বারের ভিত্তিতে)`:n===`6+`?`⚠️ ৬ বা ততোধিক বিষয়ে অকৃতকার্য শিক্ষার্থীদের তালিকা (মোট নাম্বারের ভিত্তিতে)`:`⚠️ অকৃতকার্য শিক্ষার্থীদের তালিকা ও প্রতিকারমূলক মূল্যায়ন খতিয়ান (মোট নাম্বারের ভিত্তিতে)`,_=n===`all_absent`?`সকল_বিষয়ে_অনুপস্থিত`:[`1`,`2`,`3`,`4`,`5`].includes(n)?`${n}_বিষয়ে_অকৃতকার্য`:n===`6+`?`৬_অধিক_বিষয়ে_অকৃতকার্য`:`অকৃতকার্য_তালিকা`,v=null,y=r.map((e,r)=>{let i=n===`all_absent`||bt(e),a=i?0:e._fail_count_val||xt(e),o=i||[`1`,`2`,`3`,`4`,`5`].includes(n)?r+1:e.tier_serial||r+1,s=t(o),c=t(e.roll_no),l=e.name_bn||`—`,u=e.student_id||`—`,d=e.department||`সাধারণ`,f=e.student?.guardian_phone||e.student?.phone||e.guardian_phone||`—`,p=e.total_marks===void 0?`—`:e.total_marks,m=e.gpa===void 0?`0.00`:e.gpa,h=vt(e),g=i?`সকল`:t(a),_=i?`<b>সকল বিষয়ে অনুপস্থিত</b>`:h.length?h.map(e=>`<b>${e.name}</b>`+(e.total===``?``:` (প্রাপ্ত: ${e.total})`)+(e.reason?` <small>[${e.reason}]</small>`:``)).join(`<br>`):e.failed_subjects&&e.failed_subjects.length?e.failed_subjects.join(`, `):`সকল বিষয়`,y=``;return n===`all`&&!i&&a!==v&&(v=a,y=`
          <tr style="background:#fef2f2;">
            <td colspan="11" style="text-align:left;padding:5px 8px;font-weight:800;color:#991b1b;font-size:11px;border:1px solid #94a3b8;">
              📌 ${t(a)} বিষয়ে অকৃতকার্য তালিকা (মোট নাম্বারের ভিত্তিতে সিরিয়াল নং)
            </td>
          </tr>
        `),`${y}
        <tr>
          <td style="text-align:center;"><b>${s}</b></td>
          <td style="text-align:center;"><b>${c}</b></td>
          <td style="text-align:center;font-size:10px;">${u}</td>
          <td style="text-align:left;padding-left:6px;"><b>${l}</b></td>
          <td style="text-align:center;">${d}</td>
          <td style="text-align:center;"><span class="badge-fail-count" style="${i?`background:#475569;`:``}">${i?`অনুপস্থিত`:`${g}টি`}</span></td>
          <td style="text-align:left;padding-left:6px;font-size:10px;line-height:1.4;">${_}</td>
          <td style="text-align:center;"><b>${p}</b></td>
          <td style="text-align:center;color:${i?`#475569`:`#dc2626`};font-weight:700;">${m}</td>
          <td style="text-align:center;font-size:10.5px;">${f}</td>
          <td style="min-width:65px;">&nbsp;</td>
        </tr>
      `}).join(``),b=`<!DOCTYPE html>
<html lang="bn">
<head>
  <meta charset="utf-8">
  <title>${_}_${P}_${o}_${k}.pdf</title>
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
      <span>${g}</span>
    </div>

    <div class="meta-bar">
      <span><b>শিক্ষাবর্ষ:</b> ${t(k)}</span>
      <span><b>শ্রেণি:</b> ${t(P)}</span>
      <span><b>বিভাগ/শাখা:</b> ${o}</span>
      <span><b>পরীক্ষা:</b> ${a}</span>
      <span><b>মোট তালিকাভুক্ত:</b> ${t(r.length)} জন</span>
      <span><b>তারিখ:</b> ${t(new Date().toLocaleDateString(`bn-BD`))}</span>
    </div>

    <div class="stats-bar" style="flex-wrap:wrap;gap:6px;">
      <span>মোট পরীক্ষার্থী: <b>${t(s)} জন</b></span>
      <span>মোট অকৃতকার্য (অনুপস্থিত বাদে): <b style="color:#b91c1c;">${t(c)} জন (${t(l)}%)</b></span>
      <span>১ বিষয়: <b>${t(u)}</b></span>
      <span>২ বিষয়: <b>${t(d)}</b></span>
      <span>৩ বিষয়: <b>${t(f)}</b></span>
      <span>৪ বিষয়: <b>${t(p)}</b></span>
      <span>৫ বিষয়: <b>${t(m)}</b></span>
      <span>সকল বিষয়ে অনুপস্থিত (আলাদা): <b>${t(h)} জন</b></span>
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
</html>`;i.document.open(),i.document.open(),i.document.write(b),i.document.close()},ut=()=>{let e=Tt.length?Tt:Ct;if(!e.length){G(`ডাউনলোড করার মতো কোনো অকৃতকার্য শিক্ষার্থী নেই`,`info`);return}let t=e=>{if(e==null)return``;let t=String(e);return t.includes(`,`)||t.includes(`"`)||t.includes(`
`)||t.includes(`\r`)?`"${t.replace(/"/g,`""`)}"`:t},n=[`SL`,`Roll`,`Student_ID`,`Student_Name`,`Department`,`Failed_Count`,`Failed_Subjects`,`Total_Marks`,`GPA`,`Grade`,`Guardian_Phone`],r=e.map((e,n)=>{let r=vt(e),i=bt(e),a=i?`সকল বিষয়ে অনুপস্থিত`:r.length?r.map(e=>`${e.name}${e.total===``?``:` (${e.total})`}`).join(`; `):(e.failed_subjects||[]).join(`; `);return[n+1,t(e.roll_no),t(e.student_id),t(e.name_bn||e.name_en),t(e.department||`সাধারণ`),t(i?`All Absent`:xt(e)),t(a),t(e.total_marks),t(e.gpa),t(e.final_grade||`F`),t(e.student?.guardian_phone||e.student?.phone||e.guardian_phone||``)].join(`,`)}),i=`﻿`+[n.join(`,`),...r].join(`\r
`),a=new Blob([i],{type:`text/csv;charset=utf-8;`}),o=URL.createObjectURL(a),s=document.createElement(`a`);s.href=o;let c=I&&I!==`all`&&I!==`সকল বিভাগ`?I:`All_Dept`;s.setAttribute(`download`,`failed_students_${P}_${c}_${k}.csv`),document.body.appendChild(s),s.click(),document.body.removeChild(s),URL.revokeObjectURL(o),G(`অকৃতকার্য শিক্ষার্থীদের তালিকা CSV সফলভাবে ডাউনলোড হয়েছে! ✓`,`success`)},dt=()=>{if(!j){G(`অনুগ্রহ করে আগে পরীক্ষা নির্বাচন করুন`,`error`);return}if(!Z.length){G(`মেধা তালিকায় প্রদর্শনের মতো কোনো শিক্ষার্থীর ফলাফল নেই`,`error`);return}let e=window.open(``,`_blank`);if(!e){alert(`পপ-আপ উইন্ডো ব্লক করা হয়েছে। দয়া করে ব্রাউজারের পপ-আপ অনুমোদন করুন।`),window.print();return}let n=q?q.name_bn:`পরীক্ষা`,r=K&&I&&I!==`all`&&I!==`সকল বিভাগ`?`${I} বিভাগ`:`সকল বিভাগ/শাখা`,i=Z.length,a=Z.filter(e=>e.is_pass).length,o=i-a,s=Z.filter(e=>Number(e.gpa)>=5&&e.is_pass).length,c=i?(a/i*100).toFixed(1):`0`,l=Z.filter(e=>e.is_pass&&e.final_grade!==`F`&&e.result_status===`উত্তীর্ণ`),u=l.length?l.map((e,n)=>{let r=e.display_merit||e.dept_merit||e.merit||n+1,i=t(r),a=t(e.roll_no||`—`),o=e.student_id||`—`,s=e.name_bn||`—`,c=e.department||`সাধারণ`,l=e.total_marks===void 0?`—`:e.total_marks,u=e.percentage===void 0?`—`:`${e.percentage}%`,d=e.gpa===void 0?`0.00`:e.gpa,f=e.final_grade||`F`,p=e.result_status||`উত্তীর্ণ`,m=e.failed_subjects&&e.failed_subjects.length>0?e.failed_subjects.join(`, `):`সব পাস`;return`
        <tr>
          <td style="text-align:center;"><b class="rank-badge ${r===1?`rank-gold`:r===2?`rank-silver`:r===3?`rank-bronze`:``}">${i}</b></td>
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
  <title>মেধা_তালিকা_${P}_${r}_${k}.pdf</title>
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
      <span>🏆 চূড়ান্ত মেধা ও ফলাফল বিবরণী — ${n}</span>
    </div>

    <div class="meta-bar">
      <span><b>শিক্ষাবর্ষ:</b> ${t(k)}</span>
      <span><b>শ্রেণি:</b> শ্রেণি ${t(P)}</span>
      <span><b>বিভাগ/শাখা:</b> ${r}</span>
      <span><b>পরীক্ষা:</b> ${n}</span>
      <span><b>তারিখ:</b> ${t(new Date().toLocaleDateString(`bn-BD`))}</span>
    </div>

    <div class="stats-bar">
      <span>মোট পরীক্ষার্থী: <b>${t(i)} জন</b></span>
      <span>উত্তীর্ণ: <b style="color:#047857;">${t(a)} জন (${t(c)}%)</b></span>
      <span>অনুত্তীর্ণ: <b style="color:#dc2626;">${t(o)} জন</b></span>
      <span>GPA-5.0: <b style="color:#d97706;">${t(s)} জন</b></span>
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
</html>`;e.document.open(),e.document.open(),e.document.write(d),e.document.close()},ft=()=>{let e=Z.filter(e=>e.is_pass&&e.final_grade!==`F`&&e.result_status===`উত্তীর্ণ`);if(!e.length){G(`ডাউনলোড করার মতো কোনো উত্তীর্ণ শিক্ষার্থীর মেধা তালিকা নেই`,`info`);return}let t=e=>{if(e==null)return``;let t=String(e);return t.includes(`,`)||t.includes(`"`)||t.includes(`
`)||t.includes(`\r`)?`"${t.replace(/"/g,`""`)}"`:t},n=[`Merit_Rank`,`Roll`,`Student_ID`,`Student_Name`,`Department`,`Total_Marks`,`Percentage`,`GPA`,`Grade`,`Result`,`Failed_Subjects`],r=e.map((e,n)=>{let r=e.display_merit||e.dept_merit||e.merit||n+1;return[t(r),t(e.roll_no),t(e.student_id),t(e.name_bn||e.name_en),t(e.department||`সাধারণ`),t(e.total_marks),t(e.percentage),t(e.gpa),t(e.final_grade||`A+`),t(e.result_status||`উত্তীর্ণ`),t((e.failed_subjects||[]).join(`; `))].join(`,`)}),i=`﻿`+[n.join(`,`),...r].join(`\r
`),a=new Blob([i],{type:`text/csv;charset=utf-8;`}),o=URL.createObjectURL(a),s=document.createElement(`a`);s.href=o;let c=I&&I!==`all`&&I!==`সকল বিভাগ`?I:`All_Dept`;s.setAttribute(`download`,`merit_list_${P}_${c}_${k}.csv`),document.body.appendChild(s),s.click(),document.body.removeChild(s),URL.revokeObjectURL(o),G(`মেধা তালিকা CSV সফলভাবে ডাউনলোড হয়েছে! ✓`,`success`)},pt=async e=>{let n=e.target.files?.[0];if(e.target.value=``,n)try{let e=(await n.text()).replace(/^\uFEFF/,``),r=at(e);if(r.length<2){G(`CSV ফাইলে কোনো ডেটা পাওয়া যায়নি। সঠিক ফাইল নির্বাচন করুন।`,`error`);return}let i=r[0].map(e=>(e||``).trim()),a=e=>(e||``).toLowerCase().replace(/[\u09AF][\u09BC]/g,`য়`).replace(/[\u09DF]/g,`য়`).replace(/[\u09A1][\u09BC]/g,`ড়`).replace(/[\u09A2][\u09BC]/g,`ঢ়`).replace(/ী/g,`ি`).replace(/ূ/g,`ু`).replace(/ণ/g,`ন`).replace(/[০-৯]/g,e=>`০১২৩৪৫৬৭৮৯`.indexOf(e)).replace(/[\s_\-\/\(\)\.]+/g,``),o=i.map(e=>a(e)),l=e=>{if(!e)return!1;let t=a(String(e).toLowerCase());return t.includes(`102`)||/sub(?:6|7|8|9|10)102/.test(t)?!0:t.includes(`বাংলা`)||t.includes(`bangla`)||t.includes(`ban`)?t.includes(`2nd`)||t.includes(`২য়`)||t.includes(`২`)||t.includes(`2`)||t.includes(`ii`)||t.includes(`second`):!1},u=e=>{if(!e||l(e))return!1;let t=a(String(e).toLowerCase());return t.includes(`101`)||/sub(?:6|7|8|9|10)101/.test(t)?!0:t.includes(`বাংলা`)||t.includes(`bangla`)||t.includes(`ban`)?t.includes(`1st`)||t.includes(`১ম`)||t.includes(`১`)||t.includes(`1`)||t.includes(`i`)||t.includes(`first`)||!t.includes(`2`):!1},d=e=>{if(!e)return!1;let t=String(e).toLowerCase(),n=a(t);return n.includes(`108`)||/sub(?:6|7|8|9|10)108/.test(n)?!0:n.includes(`ইংরেজি`)||n.includes(`ইংরেজী`)||n.includes(`english`)||n.includes(`eng`)?n.includes(`2nd`)||n.includes(`২য়`)||n.includes(`২`)||n.includes(`2`)||n.includes(`ii`)||n.includes(`second`):!1},f=e=>{if(!e||d(e))return!1;let t=String(e).toLowerCase(),n=a(t);return n.includes(`107`)||/sub(?:6|7|8|9|10)107/.test(n)?!0:n.includes(`ইংরেজি`)||n.includes(`ইংরেজী`)||n.includes(`english`)||n.includes(`eng`)?n.includes(`1st`)||n.includes(`১ম`)||n.includes(`১`)||n.includes(`1`)||n.includes(`i`)||n.includes(`first`)||!n.includes(`2`):!1},g=(e,t=null)=>{let n=e.map(e=>a(e)),r=o.findIndex((e,r)=>t&&t.has(r)?!1:n.includes(e));return r===-1?o.findIndex((e,r)=>t&&t.has(r)?!1:n.some(t=>t.length>=2&&e.includes(t))):r},_=new Set,v=e=>{let t=g(e,_);return t!==-1&&_.add(t),t},y=v([`roll`,`রোল`,`ক্লাসরোল`,`rollno`,`roll_no`]),b=v([`studentid`,`student_id`,`স্টুডেন্টআইডি`,`শিক্ষার্থীরআইডি`,`আইডি`,`id`]),x=v([`studentname`,`শিক্ষার্থীরনাম`,`student_name`,`নাম`,`name`]),S=v([`department`,`dept`,`বিভাগ`,`শাখা`,`গ্রুপ`,`group`]),C=v([`class`,`classname`,`class_name`,`শ্রেণি`,`শ্রেণী`]),T=v([`examname`,`exam_name`,`পরীক্ষারনাম`,`পরীক্ষা`,`exam`]),te=v([`absent`,`অনুপস্থিত`,`abs`]),ne=v([`remarks`,`মন্তব্য`,`remark`]),E=v([`subjectcode`,`subject_code`,`বিষয়কোড`,`সাবজেক্টকোড`,`subcode`,`code`,`কোড`]),D=v([`subjectname`,`subject_name`,`বিষয়েরনাম`,`সাবজেক্টনেম`,`বিষয়`,`subject`]);if(y===-1&&b===-1){G(`CSV ফাইলে Roll বা Student ID কলাম পাওয়া যায়নি। অনুগ্রহ করে ডাউনলোড করা টেমপ্লেট ব্যবহার করুন।`,`error`);return}let O=e=>{if(!e)return``;let t=String(e).trim().replace(/^(class|শ্রেণি|শ্রেণী)\s*/i,``).replace(/[thstndrdমষ্ঠর্থ]/gi,``).trim().replace(/[০-৯]/g,e=>`০১২৩৪৫৬৭৮৯`.indexOf(e));return[`6`,`7`,`8`,`9`,`10`].includes(t)?t:``},re=e=>{let t=String(e||``).trim().toLowerCase();return!t||t===`সাধারণ`||t===`general`||t===`all`||t===`সকল বিভাগ`?``:t.includes(`মানবিক`)||t.includes(`hum`)||t.includes(`arts`)?`মানবিক`:t.includes(`ব্যবসায়`)||t.includes(`ব্যবসা`)||t.includes(`commerce`)||t.includes(`business`)||t.includes(`bstu`)||/(^|[-_\s])bs([-_\s]|$)/.test(t)?`ব্যবসায় শিক্ষা`:t.includes(`বিজ্ঞান`)||t.includes(`science`)||/(^|[-_\s])sci([-_\s]|$)/.test(t)?`বিজ্ঞান`:``},ie=(n.name||``).toLowerCase(),k=``;if(C!==-1)for(let e=1;e<Math.min(r.length,15);e++){let t=O(r[e]?.[C]);if(t){k=t;break}}if(!k){let e=ie.match(/(?:class[_\-\s]*)(10|9|8|7|6)(?![0-9])/i);e?k=e[1]:ie.includes(`১০ম`)?k=`10`:ie.includes(`৯ম`)?k=`9`:ie.includes(`৮ম`)?k=`8`:ie.includes(`৭ম`)?k=`7`:ie.includes(`৬ষ্ঠ`)&&(k=`6`)}if(!k&&b!==-1){let e={};r.slice(1,20).forEach(t=>{let n=String(t?.[b]||``).match(/-(10|0?9|0?8|0?7|0?6)(?:-|$)/i);if(n){let t=String(Number(n[1]));e[t]=(e[t]||0)+1}});let t=Object.entries(e).sort((e,t)=>t[1]-e[1])[0];t&&(k=t[0])}let A=k||P,N=[`9`,`10`].includes(String(A)),L=j;if(!L){let e=``;if(T!==-1&&r[1]&&r[1][T]&&(e=r[1][T].trim()),e){let t=e.includes(`প্রাক`),n=e.includes(`অর্ধ`),r=w.find(r=>{if(!r)return!1;let i=r.name_bn||``;return t!==i.includes(`প্রাক`)||n!==i.includes(`অর্ধ`)?!1:i===e||i.includes(e)||e.includes(i)});r&&(L=r.id,M(r.id))}!L&&w.length>0&&(L=w[0].id,M(L))}let R=``;if(N){if(S!==-1)for(let e=1;e<Math.min(r.length,15);e++){let t=re(r[e]?.[S]);if(t){R=t;break}}if(!R&&b!==-1){let e=r.slice(1,15).map(e=>String(e?.[b]||``).toLowerCase()).join(` `);/(^|[\s_-])hum([\s_-]|$)/.test(e)?R=`মানবিক`:/(^|[\s_-])(bstu|bs|com)([\s_-]|$)/.test(e)?R=`ব্যবসায় শিক্ষা`:/(^|[\s_-])sci([\s_-]|$)/.test(e)&&(R=`বিজ্ঞান`)}R||=re(ie.replace(/সাধারণ[_\-\s]*বিজ্ঞান/g,``).replace(/গার্হস্থ্য[_\-\s]*বিজ্ঞান/g,``).replace(/তথ্য[_\-\s]*ও[_\-\s]*যোগাযোগ[_\-\s]*প্রযুক্তি/g,``)),!R&&I&&I!==`all`&&I!==`সকল বিভাগ`&&(R=I)}let z=[];try{let e=await p(`/students?class_name=`+A);Array.isArray(e)&&e.length&&(z=e)}catch{}z.length||(z=(Array.isArray(le)?le:[]).filter(e=>e&&O(e.class_name)===String(A)));let B=ee.filter(e=>!e.class_name||String(e.class_name)===String(A)),pe=e=>{if(!e)return 0;let t=(e.department||``).trim();return N&&R&&t===R?3:t===`আবশ্যিক`||t===`সাধারণ`||N&&!R?2:1},V=e=>!e||!e.length?null:[...e].sort((e,t)=>pe(t)-pe(e))[0],H=new Map;z.forEach(e=>{e.id&&H.set(`id:${e.id.toLowerCase()}`,e),e.student_id&&H.set(`id:${e.student_id.toLowerCase()}`,e),e.student_code&&H.set(`id:${e.student_code.toLowerCase()}`,e);let t=(e.department||e.group_name||e.group||e.section||``).toLowerCase();(e.id===`stu-10-sci-37`||Number(e.roll_no)===38&&t.includes(`বিজ্ঞান`))&&(H.set(`id:stu-10-sci-38`,e),H.set(`id:stu-10-sci-37`,e),H.set(`ID:STU-10-SCI-38`,e),H.set(`ID:STU-10-SCI-37`,e));let n=(e.department||e.group_name||e.group||e.section||``).toLowerCase();if(e.name_bn){let t=e.name_bn.trim().toLowerCase();H.set(`name:${t}`,e),H.set(`name_clean:${e.name_bn.replace(/\s+/g,``).toLowerCase()}`,e),n&&H.set(`dept_name:${n}_${t}`,e)}if(e.name_en){let t=e.name_en.trim().toLowerCase();H.set(`name:${t}`,e),H.set(`name_clean:${e.name_en.replace(/\s+/g,``).toLowerCase()}`,e),n&&H.set(`dept_name:${n}_${t}`,e)}if(e.roll_no!==void 0&&e.roll_no!==null){let t=String(e.roll_no).trim(),r=String(Number(t));n&&(H.set(`dept_roll:${n}_${t}`,e),r&&r!==`NaN`&&H.set(`dept_roll:${n}_${r}`,e),n.includes(`বিজ্ঞান`)||n.includes(`sci`)?(H.set(`dept_roll:বিজ্ঞান_${t}`,e),H.set(`dept_roll:বিজ্ঞান বিভাগ_${t}`,e),H.set(`dept_roll:science_${t}`,e),H.set(`dept_roll:sci_${t}`,e),H.set(`roll_বিজ্ঞান_${t}`,e),H.set(`roll_sci_${t}`,e),H.set(`roll_বিজ্ঞান_${Number(t)}`,e),H.set(`roll_sci_${Number(t)}`,e)):n.includes(`মানবিক`)||n.includes(`hum`)||n.includes(`arts`)?(H.set(`dept_roll:মানবিক_${t}`,e),H.set(`dept_roll:মানবিক বিভাগ_${t}`,e),H.set(`dept_roll:মানবিক শাখা_${t}`,e),H.set(`dept_roll:humanities_${t}`,e),H.set(`dept_roll:arts_${t}`,e),H.set(`roll_মানবিক_${t}`,e),H.set(`roll_hum_${t}`,e),H.set(`roll_মানবিক_${Number(t)}`,e),H.set(`roll_hum_${Number(t)}`,e)):(n.includes(`ব্যবসায়`)||n.includes(`ব্যবসা`)||n.includes(`com`)||n.includes(`business`)||n.includes(`bs`))&&(H.set(`dept_roll:ব্যবসায় শিক্ষা_${t}`,e),H.set(`dept_roll:ব্যবসায় শিক্ষা বিভাগ_${t}`,e),H.set(`dept_roll:ব্যবসা শিক্ষা_${t}`,e),H.set(`dept_roll:commerce_${t}`,e),H.set(`dept_roll:business_${t}`,e),H.set(`roll_ব্যবসায় শিক্ষা_${t}`,e),H.set(`roll_bs_${t}`,e),H.set(`roll_ব্যবসায় শিক্ষা_${Number(t)}`,e),H.set(`roll_bs_${Number(t)}`,e)));let i=c({department:e.department||e.group_name});i<4&&H.set(`prio_roll:${i}_${t}`,e),H.has(`roll:${t}`)||H.set(`roll:${t}`,e),r&&r!==`NaN`&&!H.has(`roll:${r}`)&&H.set(`roll:${r}`,e)}});let me=new Map,he=new Set([y,b,x,S,C,T,E,D,te,ne].filter(e=>e!==-1));[...B].sort((e,t)=>pe(t)-pe(e)).forEach(e=>{let n=String(e.code),r=t(n),s=(e.name_bn||``).toLowerCase().replace(/[\s_\-]+/g,``),c=(e.name_en||``).toLowerCase().replace(/[\s_\-]+/g,``),p=-1,m=-1,h=-1;o.forEach((t,o)=>{if(he.has(o))return;let g=!1;if(g=e.code===`101`?u(i[o])||u(t):e.code===`102`?l(i[o])||l(t):e.code===`107`?f(i[o])||f(t):e.code===`108`?d(i[o])||d(t):t.includes(n)||t.includes(r)||s.length>=4&&(t.includes(a(s))||a(s).includes(t))||c.length>=4&&(t.includes(a(c))||a(c).includes(t)),!g)return;let _=t.includes(`practical`)||t.includes(`prac`)||t.includes(a(`ব্যবহারিক`)),v=t.includes(`mcq`)||t.includes(a(`এমসিকিউ`))||t.includes(a(`বহুনির্বাচনি`))||t.includes(a(`বহুনির্বাচনী`))||t.includes(a(`নৈর্ব্যক্তিক`)),y=t.includes(`cq`)||t.includes(`written`)||t.includes(a(`লিখিত`))||t.includes(a(`সৃজনশীল`))||t.includes(a(`রচনামূলক`))||t.includes(a(`তত্ত্বীয়`))||t.includes(a(`তত্ত্বীয়`));_?h=o:v?m=o:(y||e.mcq_max===0&&e.practical_max===0||p===-1)&&(p=o)}),(p!==-1||m!==-1||h!==-1)&&me.set(e.id,{sub:e,writtenIdx:p,mcqIdx:m,practicalIdx:h})});let ge=[],_e=new Set,ve=[],ye=X;if(me.size>=2){ve=Array.from(me.values()).map(e=>e.sub.name_bn),ye=Array.from(me.values())[0]?.sub||X;for(let e=1;e<r.length;e++){let t=r[e];if(!t||!t.length||t.every(e=>!e.trim()))continue;let n=y!==-1&&t[y]?et(t[y].trim()):``,i=b!==-1&&t[b]?t[b].trim().toLowerCase():``,a=x!==-1&&t[x]?t[x].trim().toLowerCase():``,o=a.replace(/\s+/g,``),s=(S!==-1&&t[S]?t[S].trim().toLowerCase():``)||(R&&R!==`all`&&R!==`সকল বিভাগ`?R.toLowerCase():``);if(i.includes(`-hum-`)||i.includes(`hum`)?s=`মানবিক`:i.includes(`-sci-`)||i.includes(`sci`)?s=`বিজ্ঞান`:(i.includes(`-bs-`)||i.includes(`bs`))&&(s=`ব্যবসায় শিক্ষা`),!s&&a){let e=H.get(`name:${a}`)||H.get(`name_clean:${o}`);e&&e.department&&(s=e.department.toLowerCase())}let l=``;s.includes(`বিজ্ঞান`)||s.includes(`sci`)||i.includes(`-sci-`)?l=`বিজ্ঞান`:s.includes(`মানবিক`)||s.includes(`hum`)||s.includes(`arts`)||i.includes(`-hum-`)?l=`মানবিক`:(s.includes(`ব্যবসায়`)||s.includes(`ব্যবসা`)||s.includes(`com`)||s.includes(`bs`)||i.includes(`-bs-`))&&(l=`ব্যবসায় শিক্ষা`);let u=l?c({department:l}):s?c({department:s}):99,d=i&&H.get(`id:${i}`)||a&&l&&H.get(`dept_name:${l}_${a}`)||n&&l&&(H.get(`roll_${l}_${n}`)||H.get(`roll_${l}_${Number(n)}`))||n&&s&&H.get(`dept_roll:${s}_${n}`)||i&&H.get(`id:${i.replace(/-/g,``)}`)||a&&H.get(`name:${a}`)||o&&H.get(`name_clean:${o}`)||n&&u<4&&H.get(`prio_roll:${u}_${n}`)||!l&&n&&H.get(`roll:${n}`);if(!d)continue;_e.add(d.id);let f=te!==-1&&t[te]?t[te].trim().toLowerCase():``,p=[`yes`,`হ্যাঁ`,`1`,`true`,`abs`,`absent`,`অনুপস্থিত`,`অনু`].some(e=>f.includes(e)),m=ne!==-1&&t[ne]?t[ne].trim():``;me.forEach(({sub:e,writtenIdx:r,mcqIdx:i,practicalIdx:a})=>{let o=r!==-1&&t[r]!==void 0?String(t[r]).trim().toLowerCase():``,c=p||o.includes(`অনু`)||o.includes(`অনুপস্থিত`)||o.includes(`abs`),u=r!==-1&&t[r]!==void 0?et(t[r]):``,f=i!==-1&&t[i]!==void 0?et(t[i]):``,h=a!==-1&&t[a]!==void 0?et(t[a]):``;if(e.written_max===0&&e.mcq_max>0){if(u!==``&&(f===``||f==null)){let t=parseFloat(u)||0;if(h!==``&&h!=null)f=String(Math.min(t,e.mcq_max)),u=`0`;else if(t>e.mcq_max){let n=e.practical_max>0?Math.min(e.practical_max,25):0,r=Math.min(e.mcq_max,Math.max(0,t-n));f=String(r),h=String(t-r),u=`0`}else f=String(t),u=`0`}else u!==``&&(h===``||h==null)&&f!==``&&(h=String(Math.min(parseFloat(u)||0,e.practical_max||0)),u=`0`)}u!==``&&e.written_max>0&&parseFloat(u)>e.written_max&&(u=String(e.written_max)),f!==``&&e.mcq_max>0&&parseFloat(f)>e.mcq_max&&(f=String(e.mcq_max)),h!==``&&e.practical_max>0&&parseFloat(h)>e.practical_max&&(h=String(e.practical_max)),(u!==``||f!==``||h!==``||c)&&ge.push({exam_id:L,class_name:A,student_id:d.id,student_code:d.student_id||d.id,roll_no:d.roll_no!==void 0&&d.roll_no!==null?d.roll_no:n,department:d.department||s||l||(N?`মানবিক`:`সাধারণ`),subject_id:e.id,subject_code:e.code,written:c?0:u,mcq:c?0:f,practical:c?0:h,absent:c,remarks:m})})}}else{let e=E,t=D,n=null;if(e===-1&&t===-1&&ie){let e=ie.replace(/[০-৯]/g,e=>`০১২৩৪৫৬৭৮৯`.indexOf(e)),t=a(e);if(l(e)?n=V(B.filter(e=>String(e.code)===`102`)):u(e)?n=V(B.filter(e=>String(e.code)===`101`)):d(e)?n=V(B.filter(e=>String(e.code)===`108`)):f(e)&&(n=V(B.filter(e=>String(e.code)===`107`))),!n){let t=B.filter(t=>{let n=String(t.code||``).trim();return n.length>=3&&RegExp(`(?:^|[^\\d])${n}(?:[^\\d]|$)`).test(e)});t.length&&(n=V(t))}if(!n){let e=B.filter(e=>{let n=a(e.name_bn||``),r=a(e.name_en||``);return n.length>=4&&t.includes(n)||r.length>=4&&t.includes(r)});e.length&&(n=V(e))}}let i=X?.code?B.filter(e=>String(e.code)===String(X.code)):[],s=X&&String(X.class_name)===String(A)&&(!N||!R||!X.department||[`আবশ্যিক`,`সাধারণ`,R].includes(X.department))?X:V(i)||B[0]||X,p=n||s,m=[`english`,`english1`,`english2`,`english1st`,`english2nd`,`eng`,`eng1`,`eng2`,`ইংরেজি`,`ইংরেজী`,`ইংরেজি১ম`,`ইংরেজি২য়`,`ইংরেজী১ম`,`ইংরেজী২য়`,`ইংরেজি১মপত্র`,`ইংরেজি২য়পত্র`,`ইংরেজী১মপত্র`,`ইংরেজী২য়পত্র`,`107`,`108`,`sub10107`,`sub10108`],h=new Set(_),v=g([`mcq`,`এমসিকিউ`,`বহুনির্বাচনি`,`বহুনির্বাচনী`,`নৈর্ব্যক্তিক`,`নৈর্ব্যক্তিক_নম্বর`,`objective`],h);v!==-1&&h.add(v);let w=g([`practical`,`ব্যবহারিক`,`ব্যবহারিক_নম্বর`,`prac`],h);w!==-1&&h.add(w);let O=g([`writtencq`,`written`,`cq`,`লিখিত`,`সৃজনশীল`,`রচনামূলক`,`বর্ণনামূলক`,`তত্ত্বীয়`,`তত্ত্বীয়`,`theory`,`sub1`,`mark`,`marks`,`নম্বর`,`প্রাপ্তনম্বর`,`প্রাপ্ত_নম্বর`,`obttotal`,`total`,...m],h);if(O===-1&&p){let n=a(p.name_bn||``),i=a(p.name_en||``),s=a(String(p.code||``)),c=o.findIndex((r,a)=>a===y||a===b||a===x||a===S||a===C||a===e||a===t||a===v||a===w?!1:s&&r.includes(s)||n&&(r.includes(n)||n.includes(r))||i&&(r.includes(i)||i.includes(r)));if(c!==-1)O=c;else if(v===-1&&w===-1){let n=o.findIndex((n,i)=>i===y||i===b||i===x||i===S||i===C||i===e||i===t||i===T||i===te||i===ne?!1:r.slice(1,5).some(e=>e[i]&&!isNaN(parseFloat(et(e[i])))));n!==-1&&(O=n)}}let re=new Set;for(let n=1;n<r.length;n++){let i=r[n];if(!i||!i.length||i.every(e=>!e.trim()))continue;let o=p,s=(e!==-1&&i[e]?String(i[e]).trim():``).replace(/[০-৯]/g,e=>`০১২৩৪৫৬৭৮৯`.indexOf(e)).trim(),m=t!==-1&&i[t]?String(i[t]).trim():``,h=a(m);if(s){let e=V(B.filter(e=>String(e.code)===s||String(e.code).replace(/[০-৯]/g,e=>`০১২৩৪৫৬৭৮৯`.indexOf(e))===s))||V(ee.filter(e=>(String(e.code)===s||String(e.code).replace(/[০-৯]/g,e=>`০১২৩৪৫৬৭৮৯`.indexOf(e))===s)&&String(e.class_name)===A));e&&(o=e)}else if(m){if(l(m))o=V(B.filter(e=>String(e.code)===`102`))||o;else if(u(m))o=V(B.filter(e=>String(e.code)===`101`))||o;else if(d(m))o=V(B.filter(e=>String(e.code)===`108`))||o;else if(f(m))o=V(B.filter(e=>String(e.code)===`107`))||o;else{let e=V(B.filter(e=>{let t=a(e.name_bn||``),n=a(e.name_en||``);return t&&(t.includes(h)||h.includes(t))||n&&(n.includes(h)||h.includes(n))}));e&&(o=e)}}if(o||=p||X,!o)continue;re.add(o.id);let g=y!==-1&&i[y]?et(i[y].trim()):``,_=b!==-1&&i[b]?i[b].trim().toLowerCase():``,C=x!==-1&&i[x]?i[x].trim().toLowerCase():``,T=C.replace(/\s+/g,``),E=S!==-1&&i[S]?i[S].trim().toLowerCase():``;if(_.includes(`-hum-`)||_.includes(`hum`)?E=`মানবিক`:_.includes(`-sci-`)||_.includes(`sci`)?E=`বিজ্ঞান`:(_.includes(`-bs-`)||_.includes(`bs`))&&(E=`ব্যবসায় শিক্ষা`),!E&&C){let e=H.get(`name:${C}`)||H.get(`name_clean:${T}`);e&&e.department&&(E=e.department.toLowerCase())}if(!E&&o?.department&&![`আবশ্যিক`,`সাধারণ`].includes(o.department)&&(E=o.department.toLowerCase()),N&&!E&&o?.code){let e=String(o.code);[`136`,`137`,`138`,`126`].includes(e)?E=`বিজ্ঞান`:[`146`,`152`,`143`].includes(e)?E=`ব্যবসায় শিক্ষা`:[`153`,`110`,`141`,`140`,`151`].includes(e)&&(E=`মানবিক`)}!E&&R&&R!==`all`&&R!==`সকল বিভাগ`&&(E=R.toLowerCase());let D=``;E.includes(`বিজ্ঞান`)||E.includes(`sci`)||_.includes(`-sci-`)?D=`বিজ্ঞান`:E.includes(`মানবিক`)||E.includes(`hum`)||E.includes(`arts`)||_.includes(`-hum-`)?D=`মানবিক`:(E.includes(`ব্যবসায়`)||E.includes(`ব্যবসা`)||E.includes(`com`)||E.includes(`bs`)||_.includes(`-bs-`))&&(D=`ব্যবসায় শিক্ষা`);let ie=D?c({department:D}):E?c({department:E}):99,k=_&&H.get(`id:${_}`)||C&&D&&H.get(`dept_name:${D}_${C}`)||C&&H.get(`name:${C}`)||T&&H.get(`name_clean:${T}`)||g&&D&&(H.get(`roll_${D}_${g}`)||H.get(`roll_${D}_${Number(g)}`))||g&&E&&H.get(`dept_roll:${E}_${g}`)||_&&H.get(`id:${_.replace(/-/g,``)}`)||g&&ie<4&&H.get(`prio_roll:${ie}_${g}`)||!D&&g&&H.get(`roll:${g}`);if(!k)continue;_e.add(k.id);let j=te!==-1&&i[te]?i[te].trim().toLowerCase():``,M=O!==-1&&i[O]!==void 0?String(i[O]).trim().toLowerCase():``,ae=[`yes`,`হ্যাঁ`,`1`,`true`,`abs`,`absent`,`অনুপস্থিত`,`অনু`].some(e=>j.includes(e))||M.includes(`অনু`)||M.includes(`অনুপস্থিত`)||M.includes(`abs`),P=ne!==-1&&i[ne]?i[ne].trim():``,F=ae?`0`:O!==-1&&i[O]!==void 0?et(i[O]):``,I=ae?`0`:v!==-1&&i[v]!==void 0?et(i[v]):``,oe=ae?`0`:w!==-1&&i[w]!==void 0?et(i[w]):``,se=Number(o.written_max)||0,ce=Number(o.mcq_max)||0,le=Number(o.practical_max)||0;if(!ae&&se===0&&ce>0){let e=parseFloat(F)||0;if(F!==``&&e>0&&(I===``||I==null)){if(oe!==``&&oe!=null)I=String(Math.min(e,ce)),F=`0`;else if(e>ce){let t=Math.min(ce,Math.max(0,e-(le>0?Math.min(le,25):0)));I=String(t),oe=String(e-t),F=`0`}else I=String(e),F=`0`}else F!==``&&e>0&&(oe===``||oe==null)&&I!==``&&(oe=String(Math.min(e,le)),F=`0`)}F!==``&&se>0&&parseFloat(F)>se&&(F=String(se)),I!==``&&ce>0&&parseFloat(I)>ce&&(I=String(ce)),oe!==``&&le>0&&parseFloat(oe)>le&&(oe=String(le)),ge.push({exam_id:L,class_name:A,student_id:k.id,student_code:k.student_id||k.id,roll_no:k.roll_no!==void 0&&k.roll_no!==null?k.roll_no:g,department:k.department||E||D||(N?`মানবিক`:`সাধারণ`),subject_id:o.id,subject_code:o.code,written:ae?0:F,mcq:ae?0:I,practical:ae?0:oe,absent:ae,remarks:P,updated_at:new Date().toISOString()})}let k=Array.from(re);if(ve=k.map(e=>B.find(t=>t.id===e)?.name_bn||``).filter(Boolean),k.length===1){let e=B.find(e=>e.id===k[0]);e&&(ye=e)}}if(!ge.length||_e.size===0){G(`CSV ফাইলের রোলের সাথে বর্তমান শ্রেণির কোনো শিক্ষার্থীর রোল বা আইডি মেলেনি। সঠিক শ্রেণির CSV আপলোড করুন।`,`error`);return}await p(`/marks/bulk`,{method:`POST`,body:JSON.stringify({exam_id:L,records:ge})}),j&&String(j)!==String(L)&&await p(`/marks/bulk`,{method:`POST`,body:JSON.stringify({exam_id:j,records:ge.map(e=>({...e,exam_id:j}))})});let be=await p(`/results/process`,{method:`POST`,body:JSON.stringify({exam_id:L,class_name:A})});j&&String(j)!==String(L)&&await p(`/results/process`,{method:`POST`,body:JSON.stringify({exam_id:j,class_name:A})}),Array.isArray(be.summary)&&fe(be.summary);let U=ye||X,xe=N&&R||`all`,Se=z.filter(e=>!(U&&!h(U,e)||N&&R&&R!==`all`&&R!==`সকল বিভাগ`&&!m(e,R))),Ce=s(Se),W=new Map;if(ge.forEach(e=>{if(U&&String(e.subject_code)!==String(U.code)&&String(e.subject_id)!==String(U.id))return;let t=String(e.student_id).toLowerCase();W.set(t,e),e.student_code&&W.set(String(e.student_code).toLowerCase(),e)}),(String(A)!==String(P)||String(xe)!==String(I)||U&&String(U.id)!==String(se))&&(ae.current=!0,String(A)!==String(P)&&F(A),String(xe)!==String(I)&&oe(xe),U&&String(U.id)!==String(se)&&ce(U.id)),ue(Ce),U){let e=Ce.map(e=>{let t=String(e.id||``).toLowerCase(),n=String(e.student_id||e.id||``).toLowerCase(),r=W.get(t)||W.get(n)||{};return{student_id:e.id,student_code:e.student_id||e.id||`STU-`+e.roll_no,roll_no:e.roll_no!==void 0&&e.roll_no!==null?e.roll_no:``,name_bn:e.name_bn||e.name_en||``,department:e.department||e.group_name||e.group||`সাধারণ`,subject_id:U.id,subject_code:U.code,written:r.written!==null&&r.written!==void 0?r.written:``,mcq:r.mcq!==null&&r.mcq!==void 0?r.mcq:``,practical:r.practical!==null&&r.practical!==void 0?r.practical:``,absent:!!r.absent,remarks:r.remarks||``}});de(e)}await ht(!0,A,L);let we=ve.length>1?`${t(ve.length)}টি বিষয় (${ve.slice(0,3).join(`, `)}${ve.length>3?`...`:``})`:`"${U?.name_bn||ve[0]||`বিষয়`}"`;G(`🎉 অভিনন্দন! CSV ফাইল থেকে ${we} এর ${t(_e.size)} জন শিক্ষার্থীর নম্বর সফলভাবে সেভ ও মাস্টার শিটে প্রসেস করা হয়েছে! ✓`,`success`)}catch(e){console.error(`CSV import error:`,e),G(`CSV ফাইল আপলোড ব্যর্থ: `+e.message,`error`)}},mt=async()=>{if(!j){G(`অনুগ্রহ করে আগে পরীক্ষা নির্বাচন করুন`,`error`);return}try{let e=await p(`/results/process`,{method:`POST`,body:JSON.stringify({exam_id:j,class_name:P})}),n=Array.isArray(e.summary)?e.summary:[];fe(n);let r=await p(`/results/analysis?exam_id=${j}&class_name=${P}&force=1`);me(r),G(`ফলাফল প্রসেসিং সফল! শ্রেণি ${t(P)} এর ${t(e.count)} জন শিক্ষার্থীর গ্রেড ও মেধা তালিকা প্রস্তুত।`,`success`)}catch(e){G(`ফলাফল প্রসেসিং ব্যর্থ: `+e.message,`error`)}},ht=async(e=!1,t=P,n=j)=>{let r=n||j,i=t||P;if(r)try{if(e){let e=await p(`/results/process`,{method:`POST`,body:JSON.stringify({exam_id:r,class_name:i})});Array.isArray(e.summary)&&fe(e.summary)}else{let e=await p(`/results/summary?exam_id=${r}&class_name=${i}&force=1`);if(Array.isArray(e)&&e.length)fe(e);else{let e=await p(`/results/process`,{method:`POST`,body:JSON.stringify({exam_id:r,class_name:i})});Array.isArray(e.summary)&&fe(e.summary)}}let t=await p(`/results/analysis?exam_id=${r}&class_name=${i}&force=1`);me(t)}catch(e){console.warn(`Load processed results warning:`,e)}};(0,u.useEffect)(()=>{[`merit`,`failed_list`,`tabulation`,`marksheet`,`analysis`,`processing`].includes(b)&&j&&ht(!0)},[b,j,P,I,z]),(0,u.useEffect)(()=>{V(0)},[I,P,j]);let Z=(0,u.useMemo)(()=>{let e=K&&I&&I!==`all`&&I!==`সকল বিভাগ`,t=R;e&&(t=R.filter(e=>m(e.student||e,I)));let n=t.map(e=>({...e}));if(e){let e=n.filter(e=>e.is_pass),t=n.filter(e=>!e.is_pass);e.sort((e,t)=>{let n=Number(t.gpa)-Number(e.gpa);if(Math.abs(n)>.001)return n;let r=(Number(t.total_marks)||0)-(Number(e.total_marks)||0);return r===0?(Number(e.roll_no)||0)-(Number(t.roll_no)||0):r}),t.sort((e,t)=>{let n=(Number(t.total_marks)||0)-(Number(e.total_marks)||0);return n===0?(Number(e.roll_no)||0)-(Number(t.roll_no)||0):n});let r=1;return e.forEach(e=>{e.dept_merit=r,e.display_merit=r,e.dept_total=n.length,r++}),t.forEach(e=>{e.dept_merit=null,e.display_merit=null,e.dept_total=n.length}),[...e,...t]}{let e=1;return n.forEach(t=>{t.is_pass?(t.display_merit=t.merit||e,t.dept_merit=t.merit||e,e++):(t.display_merit=null,t.dept_merit=null)}),n}},[R,K,I]),gt=(0,u.useMemo)(()=>[...Z].sort((e,t)=>{let n=Number(e.roll_no)||0,r=Number(t.roll_no)||0;return n===r?(e.student_id||``).localeCompare(t.student_id||``):n-r}),[Z]),_t=(0,u.useMemo)(()=>Z.filter(e=>e.is_pass&&e.final_grade!==`F`&&e.result_status===`উত্তীর্ণ`),[Z]),vt=e=>{if(!e)return[];if(Array.isArray(e.subjects)&&e.subjects.length>0){let t=e.subjects.filter(e=>!e.is_pass||e.letter_grade===`F`);if(t.length>0){let e=new Set,n=[];return t.forEach(t=>{if(t.is_combined&&t.combined_title){if(e.has(t.combined_title))return;e.add(t.combined_title),n.push({name:t.combined_title,code:t.code,total:t.combined_total!==null&&t.combined_total!==void 0?t.combined_total:t.total,grade:t.letter_grade||`F`,written:t.written,mcq:t.mcq,practical:t.practical,reason:t.fail_reason||``})}else n.push({name:t.subject_name||t.name_bn||t.code,code:t.code,total:t.total!==null&&t.total!==void 0?t.total:``,grade:t.letter_grade||`F`,written:t.written,mcq:t.mcq,practical:t.practical,reason:t.fail_reason||``})}),n}}return Array.isArray(e.failed_subjects)&&e.failed_subjects.length>0?e.failed_subjects.map(e=>({name:e,total:``,grade:`F`,reason:``})):[]},yt=(0,u.useMemo)(()=>(Z||[]).some(e=>Number(e.total_marks||0)>0),[Z]),bt=e=>e?!!(e.is_all_absent===!0||Array.isArray(e.subjects)&&e.subjects.length>0&&Number(e.total_marks||0)===0&&(e.subjects.every(e=>e.absent===!0)||!e.is_pass&&yt)):!1,xt=e=>{if(!e)return 0;let t=vt(e);return t.length>0?t.length:typeof e.failed_count==`number`&&e.failed_count>0?e.failed_count:Array.isArray(e.failed_subjects)&&e.failed_subjects.length>0?e.failed_subjects.length:+(!e.is_pass||e.final_grade===`F`||e.result_status!==`উত্তীর্ণ`)},St=(0,u.useMemo)(()=>Z.filter(e=>(!e.is_pass||e.final_grade===`F`||e.result_status!==`উত্তীর্ণ`)&&bt(e)).sort((e,t)=>{let n=Number(e.roll_no)||0,r=Number(t.roll_no)||0;return n===r?(e.student_id||``).localeCompare(t.student_id||``):n-r}),[Z]),Ct=(0,u.useMemo)(()=>{let e=Z.filter(e=>(!e.is_pass||e.final_grade===`F`||e.result_status!==`উত্তীর্ণ`)&&!bt(e)).sort((e,t)=>{let n=xt(e)-xt(t);if(n!==0)return n;let r=(Number(t.total_marks)||0)-(Number(e.total_marks)||0);if(r!==0)return r;let i=Number(e.roll_no)||0,a=Number(t.roll_no)||0;return i===a?(e.student_id||``).localeCompare(t.student_id||``):i-a}),t={};return e.map(e=>{let n=xt(e);return t[n]=(t[n]||0)+1,{...e,_fail_count_val:n,tier_serial:t[n]}})},[Z,yt]),Q=(0,u.useMemo)(()=>{let e={c1:0,c2:0,c3:0,c4:0,c5:0,c6Plus:0,cAllAbsent:St.length};return Ct.forEach(t=>{let n=xt(t);n===1?e.c1++:n===2?e.c2++:n===3?e.c3++:n===4?e.c4++:n===5?e.c5++:n>=6&&e.c6Plus++}),e},[Ct,St]),wt=e=>{if(e===`all_absent`)return St;if([`1`,`2`,`3`,`4`,`5`].includes(String(e))){let t=Number(e);return Ct.filter(e=>xt(e)===t)}return e===`6+`?Ct.filter(e=>xt(e)>=6):Ct},Tt=(0,u.useMemo)(()=>wt(Se),[Ct,St,Se]),$=(0,u.useMemo)(()=>{if(!Z.length)return null;let e=Math.max(0,Math.min(pe,Z.length-1));return Z[e]},[Z,pe]),Et={101:`BANGLA-I`,102:`BANGLA-II`,107:`ENGLISH-I`,108:`ENGLISH-II`,109:`MATHEMATICS`,110:`GEOGRAPHY AND ENVIRONMENT`,111:`ISLAM AND MORAL EDUCATION`,112:`HINDU RELIGION AND MORAL EDUCATION`,113:`BUDDHIST RELIGION AND MORAL EDUCATION`,114:`CHRISTIAN RELIGION AND MORAL EDUCATION`,126:`HIGHER MATHEMATICS`,127:`GENERAL SCIENCE`,134:`AGRICULTURE STUDIES`,136:`PHYSICS`,137:`CHEMISTRY`,138:`BIOLOGY`,140:`CIVICS AND CITIZENSHIP`,141:`ECONOMICS`,142:`CIVICS AND CITIZENSHIP`,143:`HISTORY OF BANGLADESH AND WORLD CIVILIZATION`,146:`ACCOUNTING`,147:`FINANCE AND BANKING`,150:`BANGLADESH AND GLOBAL STUDIES`,151:`HOME SCIENCE`,152:`BUSINESS ENTREPRENEURSHIP`,153:`HISTORY OF BANGLADESH AND WORLD CIVILIZATION`,154:`INFORMATION AND COMMUNICATION TECHNOLOGY`},Dt=e=>{if(!e)return``;let t=String(e.code||``).trim().replace(/[০-৯]/g,e=>`০১২৩৪৫৬৭৮৯`.indexOf(e));return Et[t]?Et[t]:e.name_en&&e.name_en.trim()?e.name_en.trim().toUpperCase():e.name_bn||``},Ot=e=>{if(!e?.subjects)return[];let t=[...e.subjects],n=t.some(e=>String(e.code)===`126`),r=t.some(e=>String(e.code)===`134`);if(n&&r){let n=t.find(e=>String(e.code)===`126`),r=t.find(e=>String(e.code)===`134`),i=e.student||e,a=(i.fourth_subject||i.fourth_subject_code||i.optional_subject||``).toString().toLowerCase(),o=`126`;if(a.includes(`134`)||a.includes(`কৃষি`))o=`134`;else if(a.includes(`126`)||a.includes(`উচ্চতর`)||a.includes(`গণিত`))o=`126`;else{let e=!n?.absent&&(Number(n?.total)>0||Number(n?.written)>0||Number(n?.mcq)>0||Number(n?.practical)>0);o=!r?.absent&&(Number(r?.total)>0||Number(r?.written)>0||Number(r?.mcq)>0||Number(r?.practical)>0)&&!e?`134`:`126`}t=t.filter(e=>{let t=String(e.code);return t===`126`||t===`134`?t===o:!0})}let i=t.some(e=>String(e.code)===`151`);if(r&&i){let n=t.find(e=>String(e.code)===`134`),r=t.find(e=>String(e.code)===`151`),i=e.student||e,a=(i.fourth_subject||i.fourth_subject_code||i.optional_subject||``).toString().toLowerCase(),o=`134`;if(a.includes(`151`)||a.includes(`গার্হস্থ্য`)||a.includes(`home`))o=`151`;else{let e=!n?.absent&&(Number(n?.total)>0||Number(n?.written)>0||Number(n?.mcq)>0||Number(n?.practical)>0);o=!r?.absent&&(Number(r?.total)>0||Number(r?.written)>0||Number(r?.mcq)>0||Number(r?.practical)>0)&&!e?`151`:`134`}t=t.filter(e=>{let t=String(e.code);return t===`134`||t===`151`?t===o:!0})}let a=(e.department||e.student?.department||``).toLowerCase();return(a.includes(`মানবিক`)||a.includes(`humanities`)||a.includes(`arts`)||a.includes(`আর্টস`))&&(t=t.filter(e=>String(e.code)!==`140`||!e.absent&&(Number(e.total)>0||Number(e.written)>0||Number(e.mcq)>0||Number(e.practical)>0))),t.sort((e,t)=>e.is_optional&&!t.is_optional?1:!e.is_optional&&t.is_optional?-1:(Number(String(e.code||``).replace(/[০-৯]/g,e=>`০১২৩৪৫৬৭৮৯`.indexOf(e)))||999)-(Number(String(t.code||``).replace(/[০-৯]/g,e=>`০১২৩৪৫৬৭৮৯`.indexOf(e)))||999))},kt=(0,u.useMemo)(()=>Ot($),[$]),At=kt.some(e=>String(e.code)===`101`)&&kt.some(e=>String(e.code)===`102`),jt=kt.some(e=>String(e.code)===`107`)&&kt.some(e=>String(e.code)===`108`),Mt=kt.find(e=>String(e.code)===`101`),Nt=kt.find(e=>String(e.code)===`102`),Pt=(Mt&&!Mt.absent?Number(Mt.total||0):0)+(Nt&&!Nt.absent?Number(Nt.total||0):0),Ft=kt.find(e=>String(e.code)===`107`),It=kt.find(e=>String(e.code)===`108`),Lt=(Ft&&!Ft.absent?Number(Ft.total||0):0)+(It&&!It.absent?Number(It.total||0):0),Rt=e=>{if(!e)return``;let n=Ot(e),r=n.some(e=>String(e.code)===`101`)&&n.some(e=>String(e.code)===`102`),i=n.some(e=>String(e.code)===`107`)&&n.some(e=>String(e.code)===`108`),a=n.find(e=>String(e.code)===`101`),o=n.find(e=>String(e.code)===`102`),s=(a&&!a.absent?Number(a.total||0):0)+(o&&!o.absent?Number(o.total||0):0),c=n.find(e=>String(e.code)===`107`),l=n.find(e=>String(e.code)===`108`),u=(c&&!c.absent?Number(c.total||0):0)+(l&&!l.absent?Number(l.total||0):0),d=n.map(e=>{let t=String(e.code||``);if(t===`101`)return`
          <tr>
            <td><b>101</b></td>
            <td class="text-left"><b>BANGLA-I</b></td>
            <td>${e.absent?`অনুপস্থিত`:e.written!==``&&e.written!==null&&e.written!==void 0?e.written:0}</td>
            <td>${e.mcq_max>0?e.absent?`অনুপস্থিত`:e.mcq!==``&&e.mcq!==null&&e.mcq!==void 0?e.mcq:0:`—`}</td>
            <td rowspan="${r?2:1}">—</td>
            <td rowspan="${r?2:1}"><b>${r?s:e.absent?0:e.total}</b></td>
            <td rowspan="${r?2:1}" class="transcript-grade-cell">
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
            ${r?``:`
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
            <td rowspan="${i?2:1}">—</td>
            <td rowspan="${i?2:1}">—</td>
            <td rowspan="${i?2:1}"><b>${i?u:e.absent?0:e.total}</b></td>
            <td rowspan="${i?2:1}" class="transcript-grade-cell">
              <div class="grade-letter">${e.letter_grade||`F`}</div>
              <div class="grade-gp">GP ${Number(e.gp||0).toFixed(2)}</div>
            </td>
          </tr>
        `;if(t===`108`)return`
          <tr>
            <td><b>108</b></td>
            <td class="text-left"><b>ENGLISH-II</b></td>
            <td>${e.absent?`অনুপস্থিত`:e.written!==``&&e.written!==null&&e.written!==void 0?e.written:e.total}</td>
            ${i?``:`
              <td>—</td>
              <td>—</td>
              <td><b>${e.absent?0:e.total}</b></td>
              <td class="transcript-grade-cell">
                <div class="grade-letter">${e.letter_grade||`F`}</div>
                <div class="grade-gp">GP ${Number(e.gp||0).toFixed(2)}</div>
              </td>
            `}
          </tr>
        `;let n=!!e.absent,a=n?`অনুপস্থিত`:e.written_max>0?e.written!==``&&e.written!==null&&e.written!==void 0?e.written:0:`—`,o=n?`অনুপস্থিত`:e.mcq_max>0?e.mcq!==``&&e.mcq!==null&&e.mcq!==void 0?e.mcq:0:`—`,c=n?`—`:e.practical_max>0?e.practical!==``&&e.practical!==null&&e.practical!==void 0?e.practical:0:`—`;return`
        <tr>
          <td><b>${e.code}</b></td>
          <td class="text-left"><b>${Dt(e)}</b></td>
          <td>${a}</td>
          <td>${o}</td>
          <td>${c}</td>
          <td><b>${n?0:e.total}</b></td>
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
            <span>${Je}</span>
          </div>

          <div class="marksheet-top-info-grid">
            <div class="marksheet-student-card">
              <div class="info-row"><b>শিক্ষার্থীর নাম:</b> ${e.name_bn} ${e.name_en?`(${e.name_en.toUpperCase()})`:``}</div>
              <div class="info-row"><b>Student ID:</b> ${e.student_id} | <b>রোল নম্বর:</b> ${t(e.roll_no)}</div>
              <div class="info-row"><b>শ্রেণি:</b> শ্রেণি ${t(P)} | <b>শাখা:</b> ${e.section||(K?`বিজ্ঞান বিভাগ`:`A`)}</div>
              <div class="info-row"><b>বিভাগ / গ্রুপ:</b> ${e.department||(K?`বিজ্ঞান`:`সাধারণ`)}</div>
            </div>
            <div class="marksheet-student-card">
              <div class="info-row"><b>পিতার নাম:</b> ${e.student?.father_name||e.father_name||`মুহাম্মদ আবুবকর সিদ্দিক`}</div>
              <div class="info-row"><b>মাতার নাম:</b> ${e.student?.mother_name||e.mother_name||`তাহমিনা`}</div>
              <div class="info-row"><b>শিক্ষাবর্ষ:</b> ${t(k)} খ্রি.</div>
              <div class="info-row"><b>পরীক্ষার নাম:</b> ${q?q.name_bn:J?`নির্বাচনী পরীক্ষা`:`অর্ধ-বার্ষিক পরীক্ষা`}</div>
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
              <div class="summary-label">${K&&I&&I!==`all`&&I!==`সকল বিভাগ`?`${I} মেধা স্থান`:`শ্রেণি মেধা স্থান`}</div>
              <div class="summary-val">${e.display_merit||e.dept_merit||e.merit?`${t(e.display_merit||e.dept_merit||e.merit)} তম`:`—`}</div>
            </div>
          </div>
        </div>

        <div class="transcript-bottom-content">
          <div class="transcript-signatures-zone ${We?`four-columns`:`three-columns`}">
            <div class="sig-column">
              <div class="sig-dots">${qe}</div>
              <div class="sig-title">${Ge}</div>
            </div>
            ${We?`
              <div class="sig-column">
                <div class="sig-dots">${qe}</div>
                <div class="sig-title">শ্রেণি শিক্ষকের স্বাক্ষর</div>
              </div>
              <div class="sig-column">
                <div class="sig-dots">${qe}</div>
                <div class="sig-title">অভিভাবকের স্বাক্ষর</div>
              </div>
            `:`
              <div class="sig-column">
                <div class="sig-dots">${qe}</div>
                <div class="sig-title">${Ke}</div>
              </div>
            `}
            <div class="sig-column">
              <div class="sig-dots">${qe}</div>
              <div class="sig-title">প্রধান শিক্ষকের স্বাক্ষর ও সিলমোহর</div>
            </div>
          </div>

          <!-- স্বাক্ষরের নিচে সিলদেয়ার জায়গা (Space for Official Seal below Signature) -->
          <div class="transcript-seal-space" style="height: 52px; margin: 6px 0 8px 0;"></div>

          <div class="transcript-footer-line">
            <span>ফলাফল প্রকাশের তারিখ: ${t(new Date().toLocaleDateString(`bn-BD`))} খ্রি.</span>
            <span>মগড়া পালস্ ইউনিয়ন উচ্চ বিদ্যালয়, কালিহাতী, টাঙ্গাইল — কম্পিউটার প্রস্তুতকৃত ${Ye}</span>
          </div>
        </div>
      </div>
    `},zt=e=>{let n=e&&e.length?e:Z;if(!n||!n.length){G(`প্রিন্ট করার মতো কোনো শিক্ষার্থী পাওয়া যায়নি।`,`error`);return}let r=window.open(``,`_blank`,`width=950,height=900`);if(!r){alert(`পপ-আপ উইন্ডো ব্লক করা রয়েছে। অনুগ্রহ করে ব্রাউজার পপ-আপ অনুমোদন করুন।`);return}let i=n.map(e=>Rt(e)).join(`
`);r.document.write(`<!DOCTYPE html>
<html lang="bn">
<head>
  <meta charset="utf-8">
  <title>${J?`একাডেমিক_ট্রান্সক্রিপ্ট`:`মার্কশিট_ও_প্রোগ্রেস_রিপোর্ট`}_${P}_${k}.pdf</title>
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
      <b>📄 ${J?`একাডেমিক ট্রান্সক্রিপ্ট / মার্কশিট`:`মার্কশিট ও প্রোগ্রেস রিপোর্ট`} — প্রিন্ট ও PDF প্রিভিউ (${t(n.length)} জন)</b>
      <span style="font-size:11px;opacity:0.9;margin-left:10px;">(📌 PDF হিসেবে ডাউনলোড করতে Destination-এ <b>"Save as PDF"</b> নির্বাচন করুন)</span>
    </div>
    <div style="display:flex;gap:8px;">
      <button type="button" style="background:#0284c7;color:#fff;border:none;padding:6px 14px;border-radius:5px;font-weight:700;cursor:pointer;font-size:12px;" onclick="window.print()">📥 PDF ডাউনলোড / সেভ করুন</button>
      <button type="button" style="background:#047857;color:#fff;border:none;padding:6px 14px;border-radius:5px;font-weight:700;cursor:pointer;font-size:12px;" onclick="window.print()">🖨️ প্রিন্ট করুন</button>
      <button type="button" onclick="window.close()" style="background:#e2e8f0;color:#0f172a;border:none;padding:6px 14px;border-radius:5px;font-weight:700;cursor:pointer;font-size:12px;">✕ বন্ধ করুন</button>
    </div>
  </div>
  ${i}
  <script>
    window.onload = function() {
      setTimeout(function() {
        window.print();
      }, 400);
    };
  <\/script>
</body>
</html>`),r.document.close()},Bt=()=>{if(!$){G(`প্রিন্ট করার জন্য কোনো শিক্ষার্থী নির্বাচিত নেই।`,`error`);return}zt([$])},Vt=()=>{if(_e===`all`)return Z;if(_e===`passed`)return Z.filter(e=>e.result_status===`উত্তীর্ণ`||e.final_grade!==`F`);if(_e===`failed`)return Z.filter(e=>e.result_status!==`উত্তীর্ণ`&&e.final_grade===`F`);if(_e===`range`){let e=Number(ye)||0,t=Number(U)||999999;return Z.filter(n=>{let r=Number(n.roll_no)||0;return r>=e&&r<=t})}return Z},Ht=()=>{let e=Vt();if(!e.length){alert(`নির্বাচিত শর্তে কোনো শিক্ষার্থী পাওয়া যায়নি।`);return}zt(e)},Ut=async()=>{if(window.confirm(`আপনি কি ঢাকা শিক্ষা বোর্ডের প্রমিত বিষয় ও নম্বর বণ্টন পুনরায় লোড করতে চান?`))try{await p(`/subjects/reset-dhaka-board`,{method:`POST`});let e=await p(`/subjects`);te(e),G(`ঢাকা শিক্ষা বোর্ডের প্রমিত বিষয় ও নম্বর বণ্টন সফলভাবে লোড হয়েছে! ✓`,`success`)}catch(e){G(`সিলেবাস লোড ব্যর্থ: `+e.message,`error`)}},Wt=async e=>{if(e.preventDefault(),!De.year||!De.year.trim()){G(`শিক্ষাবর্ষ উল্লেখ করুন (যেমন: 2026)`,`error`);return}try{Te?(await p(`/academic-years/${Te}`,{method:`PUT`,body:JSON.stringify(De)}),G(`শিক্ষাবর্ষ সফলভাবে আপডেট করা হয়েছে।`,`success`)):(await p(`/academic-years`,{method:`POST`,body:JSON.stringify(De)}),G(`নতুন শিক্ষাবর্ষ সফলভাবে সংরক্ষণ করা হয়েছে।`,`success`)),Ee(null),Oe({year:``,title_bn:``,is_current:!1,status:`active`,remarks:``}),ze()}catch(e){G(e.message||`শিক্ষাবর্ষ সংরক্ষণ ব্যর্থ`,`error`)}},Gt=e=>{Ee(e.id||e.year),Oe({year:e.year||``,title_bn:e.title_bn||``,is_current:!!e.is_current,status:e.status||`active`,remarks:e.remarks||``})},Kt=async e=>{if(window.confirm(`আপনি কি নিশ্চিত যে "${e.title_bn||e.year}" শিক্ষাবর্ষটি মুছে ফেলতে চান?`))try{await p(`/academic-years/${e.id||e.year}`,{method:`DELETE`}),G(`শিক্ষাবর্ষটি সফলভাবে মুছে ফেলা হয়েছে।`,`success`),ze()}catch(e){G(e.message||`শিক্ষাবর্ষ মুছতে ব্যর্থ`,`error`)}},qt=async e=>{try{await p(`/academic-years/${e.id||e.year}`,{method:`PUT`,body:JSON.stringify({...e,is_current:!0,status:`active`})}),G(`"${e.title_bn||e.year}" শিক্ষাবর্ষকে সক্রিয় শিক্ষাবর্ষ হিসেবে নির্ধারণ করা হয়েছে।`,`success`),ze()}catch(e){G(e.message||`সক্রিয়করণ ব্যর্থ`,`error`)}},Jt=async e=>{if(e.preventDefault(),!Ne.name_bn||!Ne.name_bn.trim()){G(`পরীক্ষার নাম (বাংলা) আবশ্যক`,`error`);return}try{if(ke)await p(`/exams/${ke}`,{method:`PUT`,body:JSON.stringify(Ne)}),G(`পরীক্ষার তথ্য সফলভাবে আপডেট হয়েছে।`,`success`);else{let e=await p(`/exams`,{method:`POST`,body:JSON.stringify(Ne)});if(G(`নতুন পরীক্ষা সফলভাবে তৈরি হয়েছে।`,`success`),e&&e.id){M(e.id),N.current=e.id;try{localStorage.setItem(`magra_selected_exam_id`,e.id)}catch{}}}Ae(null),Pe({academic_year:k,name_bn:``,name_en:``,exam_type:`সাময়িক পরীক্ষা`,status:`active`,remarks:``}),await ze()}catch(e){G(e.message||`পরীক্ষা সংরক্ষণ ব্যর্থ`,`error`)}},Yt=e=>{Ae(e.id),Pe({academic_year:String(e.academic_year||k),name_bn:e.name_bn||``,name_en:e.name_en||``,exam_type:e.exam_type||`সাময়িক পরীক্ষা`,status:e.status||`active`,remarks:e.remarks||``})},Xt=async e=>{if(window.confirm(`আপনি কি নিশ্চিত যে "${e.name_bn}" পরীক্ষাটি মুছে ফেলতে চান?`))try{await p(`/exams/${e.id}`,{method:`DELETE`}),G(`পরীক্ষাটি সফলভাবে মুছে ফেলা হয়েছে।`,`success`),ze()}catch(e){G(e.message||`পরীক্ষা মুছতে ব্যর্থ`,`error`)}},Zt=e=>{M(e),N.current=e;try{localStorage.setItem(`magra_selected_exam_id`,e)}catch{}x(`marks`)};return(0,d.jsxs)(`div`,{className:`result-panel exam-modern-wrapper`,children:[(0,d.jsxs)(`div`,{className:`exam-kpi-banner`,children:[(0,d.jsxs)(`div`,{className:`exam-kpi-card highlight-card`,children:[(0,d.jsx)(`div`,{className:`kpi-icon`,children:`🗓️`}),(0,d.jsxs)(`div`,{className:`kpi-body`,children:[(0,d.jsx)(`span`,{className:`kpi-label`,children:`বর্তমান শিক্ষাবর্ষ`}),(0,d.jsx)(`div`,{className:`kpi-val`,children:Be?Be.title_bn:`২০২৬ শিক্ষাবর্ষ`}),(0,d.jsx)(`span`,{className:`kpi-badge badge-active`,children:`সক্রিয় চলমান সেশন`})]})]}),(0,d.jsxs)(`div`,{className:`exam-kpi-card`,children:[(0,d.jsx)(`div`,{className:`kpi-icon`,children:`📝`}),(0,d.jsxs)(`div`,{className:`kpi-body`,children:[(0,d.jsx)(`span`,{className:`kpi-label`,children:`নির্ধারিত পরীক্ষা`}),(0,d.jsxs)(`div`,{className:`kpi-val`,children:[t(w.length),` টি`]}),(0,d.jsxs)(`span`,{className:`kpi-sub`,children:[t(He.length),`টি (`,t(k),` শিক্ষাবর্ষ)`]})]})]}),(0,d.jsxs)(`div`,{className:`exam-kpi-card`,children:[(0,d.jsx)(`div`,{className:`kpi-icon`,children:`🎯`}),(0,d.jsxs)(`div`,{className:`kpi-body`,children:[(0,d.jsx)(`span`,{className:`kpi-label`,children:`চলমান পরীক্ষা`}),(0,d.jsx)(`div`,{className:`kpi-val exam-name-truncate`,children:q?q.name_bn:`পরীক্ষা নির্বাচন করুন`}),(0,d.jsx)(`span`,{className:`kpi-sub`,children:q?.exam_type||`অভ্যন্তরীণ পরীক্ষা`})]})]}),(0,d.jsxs)(`div`,{className:`exam-kpi-card`,children:[(0,d.jsx)(`div`,{className:`kpi-icon`,children:`📊`}),(0,d.jsxs)(`div`,{className:`kpi-body`,children:[(0,d.jsx)(`span`,{className:`kpi-label`,children:`শ্রেণি স্তর`}),(0,d.jsx)(`div`,{className:`kpi-val`,children:K?`৯ম-১০ম শ্রেণি`:`৬ষ্ঠ-৮ম শ্রেণি`}),(0,d.jsx)(`span`,{className:`kpi-badge badge-pub`,children:K?`বিভাগভিত্তিক`:`সাধারণ প্রমিত`})]})]})]}),D&&(0,d.jsxs)(`div`,{className:`exam-alert-box alert-${re}`,children:[(0,d.jsx)(`span`,{className:`alert-icon`,children:re===`success`?`✓`:re===`error`?`⚠`:`ℹ`}),(0,d.jsx)(`span`,{className:`alert-text`,children:D})]}),(0,d.jsx)(`div`,{className:`exam-tab-bar`,children:(()=>{let e=[[`academic_year`,`🗓️ ১. একাডেমিক ইয়ার`],[`exam_names`,`📝 ২. পরীক্ষার নাম`],[`subjects`,`📚 ৩. বিষয় ও নম্বর বণ্টন`],[`marks`,`✍️ ৪. বিষয়ভিত্তিক মার্ক এন্ট্রি`],[`grading`,`🎯 ৫. গ্রেডিং পলিসি`],[`processing`,`⚙️ ৬. ফলাফল প্রসেসিং`],[`tabulation`,`📋 ৭. ট্যাবুলেশন শিট`],[`marksheet`,`📄 ৮. মার্কশিট ও প্রোগ্রেস রিপোর্ট`],[`merit`,`🏆 ৯. মেধা তালিকা`],[`failed_list`,`⚠️ ১০. অকৃতকার্য তালিকা`],[`analysis`,`📊 ১১. ফলাফল বিশ্লেষণ`],[`promotion`,`🎓 ১২. শিক্ষার্থী প্রমোশন`]],t=l?e.filter(([e])=>e===`marks`):o===`co_admin`?e.filter(([e])=>[`marks`,`tabulation`,`marksheet`,`merit`,`failed_list`].includes(e)):e;if(t.length<=4)return(0,d.jsx)(`div`,{className:`exam-tab-row`,children:t.map(([e,t])=>(0,d.jsx)(`button`,{type:`button`,className:`exam-tab-btn ${b===e?`active`:``}`,onClick:()=>x(e),children:t},e))});let n=Math.min(6,Math.ceil(t.length/2)),r=t.slice(0,n),i=t.slice(n);return(0,d.jsxs)(`div`,{className:`exam-tab-two-rows`,children:[(0,d.jsx)(`div`,{className:`exam-tab-row`,children:r.map(([e,t])=>(0,d.jsx)(`button`,{type:`button`,className:`exam-tab-btn ${b===e?`active`:``}`,onClick:()=>x(e),children:t},e))}),(0,d.jsx)(`div`,{className:`exam-tab-row`,children:i.map(([e,t])=>(0,d.jsx)(`button`,{type:`button`,className:`exam-tab-btn ${b===e?`active`:``}`,onClick:()=>x(e),children:t},e))})]})})()}),[`subjects`,`marks`,`processing`,`merit`,`failed_list`,`tabulation`,`marksheet`,`analysis`].includes(b)&&(0,d.jsxs)(`div`,{className:`exam-context-toolbar`,children:[(0,d.jsxs)(`div`,{className:`toolbar-group`,children:[(0,d.jsx)(`label`,{children:`শিক্ষাবর্ষ:`}),(0,d.jsx)(`select`,{value:k,onChange:e=>{A(e.target.value),Pe(t=>({...t,academic_year:e.target.value}))},children:S.map(e=>(0,d.jsxs)(`option`,{value:e.year,children:[e.title_bn||e.year,` `,e.is_current?` ★ (সক্রিয়)`:``]},e.id||e.year))})]}),(0,d.jsxs)(`div`,{className:`toolbar-group`,children:[(0,d.jsx)(`label`,{children:`পরীক্ষা:`}),(0,d.jsx)(`select`,{value:j,onChange:e=>{let t=e.target.value;M(t),N.current=t;try{localStorage.setItem(`magra_selected_exam_id`,t)}catch{}},disabled:!He.length,children:He.length===0?(0,d.jsx)(`option`,{value:``,children:`কোনো পরীক্ষা সেটআপ নেই`}):He.map(e=>(0,d.jsxs)(`option`,{value:e.id,children:[e.name_bn,` `,e.status===`published`?`✓ (প্রকাশিত)`:``]},e.id))})]}),(0,d.jsxs)(`div`,{className:`toolbar-group`,children:[(0,d.jsx)(`label`,{children:`শ্রেণি:`}),(0,d.jsx)(`select`,{value:P,onChange:e=>F(e.target.value),children:g.map(e=>(0,d.jsxs)(`option`,{value:e,children:[`শ্রেণি `,t(e)]},e))})]}),K&&(0,d.jsxs)(`div`,{className:`toolbar-group`,children:[(0,d.jsx)(`label`,{children:`বিভাগ/গ্রুপ:`}),(0,d.jsxs)(`select`,{value:I,onChange:e=>oe(e.target.value),children:[(0,d.jsx)(`option`,{value:`all`,children:`সকল বিভাগ (All)`}),(0,d.jsx)(`option`,{value:`বিজ্ঞান`,children:`বিজ্ঞান বিভাগ (Science)`}),(0,d.jsx)(`option`,{value:`মানবিক`,children:`মানবিক বিভাগ (Humanities)`}),(0,d.jsx)(`option`,{value:`ব্যবসায় শিক্ষা`,children:`ব্যবসায় শিক্ষা (Commerce)`})]})]}),b===`marks`&&(0,d.jsxs)(`div`,{className:`toolbar-group`,children:[(0,d.jsx)(`label`,{children:`বিষয়:`}),(0,d.jsx)(`select`,{value:se,onChange:e=>ce(e.target.value),children:Y.map(e=>(0,d.jsxs)(`option`,{value:e.id,children:[`[`,e.code,`] `,e.name_bn,` `,e.is_optional?` (৪র্থ বিষয়)`:``]},e.id))})]}),(0,d.jsxs)(`div`,{className:`toolbar-actions`,children:[b===`marks`&&(0,d.jsxs)(d.Fragment,{children:[(0,d.jsx)(`button`,{type:`button`,className:`btn-modern-action`,onClick:Qe,children:`🔄 লোড`}),(0,d.jsx)(`button`,{type:`button`,className:`btn-modern-primary`,onClick:rt,children:`💾 সংরক্ষণ`}),(0,d.jsx)(`button`,{type:`button`,className:`btn-modern-secondary`,onClick:it,title:`দ্রুত ডেমো নম্বর পূরণ করুন`,children:`🎲 ডেমো ফিল`})]}),b===`processing`&&(0,d.jsx)(`button`,{type:`button`,className:`btn-modern-primary`,onClick:mt,children:`🧮 Result Process চালান`}),b===`failed_list`?(0,d.jsxs)(`div`,{style:{display:`inline-flex`,gap:`6px`},children:[(0,d.jsx)(`button`,{type:`button`,className:`btn-modern-primary`,style:{background:`#b91c1c`,color:`#fff`,borderColor:`#b91c1c`,fontWeight:700},onClick:lt,title:`অকৃতকার্য শিক্ষার্থীদের তালিকা PDF ডাউনলোড করুন`,children:`📥 অকৃতকার্য PDF`}),(0,d.jsx)(`button`,{type:`button`,className:`btn-modern-secondary`,onClick:lt,title:`অকৃতকার্য শিক্ষার্থীদের তালিকা প্রিন্ট করুন`,children:`🖨️ প্রিন্ট`})]}):b===`tabulation`?(0,d.jsxs)(`div`,{style:{display:`inline-flex`,gap:`6px`},children:[(0,d.jsx)(`button`,{type:`button`,className:`btn-modern-primary`,style:{background:`#0284c7`,color:`#fff`,borderColor:`#0284c7`,fontWeight:700},onClick:ct,title:`ট্যাবুলেশন শিট PDF ডাউনলোড করুন (Legal Landscape)`,children:`📥 ট্যাবুলেশন PDF`}),(0,d.jsx)(`button`,{type:`button`,className:`btn-modern-primary`,style:{background:`#047857`,color:`#fff`,borderColor:`#047857`,fontWeight:700},onClick:ct,title:`Legal Landscape (লিগ্যাল পেজ ল্যান্ডস্কেপ) সাইজে প্রিন্ট করুন`,children:`🖨️ প্রিন্ট শিট`})]}):b===`merit`?(0,d.jsxs)(`div`,{style:{display:`inline-flex`,gap:`6px`},children:[(0,d.jsx)(`button`,{type:`button`,className:`btn-modern-primary`,style:{background:`#0284c7`,color:`#fff`,borderColor:`#0284c7`,fontWeight:700},onClick:dt,title:`মেধা তালিকা PDF ডাউনলোড করুন`,children:`📥 মেধা তালিকা PDF`}),(0,d.jsx)(`button`,{type:`button`,className:`btn-modern-secondary`,onClick:dt,title:`অফিশিয়াল মেধা তালিকা প্রিন্ট করুন`,children:`🖨️ প্রিন্ট`})]}):b===`marksheet`?(0,d.jsxs)(`div`,{style:{display:`inline-flex`,gap:`6px`},children:[(0,d.jsxs)(`button`,{type:`button`,className:`btn-modern-primary`,style:{background:`#0284c7`,color:`#fff`,borderColor:`#0284c7`,fontWeight:700},onClick:Bt,title:`নির্বাচিত শিক্ষার্থীর ${Ye} PDF ডাউনলোড করুন`,children:[`📥 `,J?`ট্রান্সক্রিপ্ট PDF`:`প্রোগ্রেস PDF`]}),(0,d.jsx)(`button`,{type:`button`,className:`btn-modern-secondary`,onClick:Bt,title:`${Ye} প্রিন্ট করুন`,children:`🖨️ প্রিন্ট`})]}):null]})]}),b===`academic_year`&&(0,d.jsxs)(`div`,{className:`exam-section-grid`,children:[(0,d.jsxs)(`div`,{className:`exam-card-form`,children:[(0,d.jsxs)(`div`,{className:`card-header-styled`,children:[(0,d.jsxs)(`div`,{children:[(0,d.jsx)(`span`,{className:`card-badge`,children:`সেটআপ পর্ব - ১`}),(0,d.jsx)(`h3`,{children:Te?`✏️ শিক্ষাবর্ষ সম্পাদনা`:`➕ নতুন শিক্ষাবর্ষ সেটআপ`})]}),Te&&(0,d.jsx)(`button`,{type:`button`,className:`btn-text-cancel`,onClick:()=>{Ee(null),Oe({year:``,title_bn:``,is_current:!1,status:`active`,remarks:``})},children:`বাতিল করুন`})]}),(0,d.jsx)(`p`,{className:`card-desc`,children:`বিদ্যালয়ের বিভিন্ন শিক্ষাবর্ষ নির্ধারণ করুন। নির্ধারিত শিক্ষাবর্ষের অধীনেই বিভিন্ন পরীক্ষা এবং মার্ক এন্ট্রি পরিচালিত হবে।`}),!Te&&(0,d.jsxs)(`div`,{className:`preset-chip-shelf`,children:[(0,d.jsx)(`span`,{className:`preset-label`,children:`দ্রুত প্রিসেট:`}),v.map(e=>(0,d.jsxs)(`button`,{type:`button`,className:`preset-chip`,onClick:()=>{Oe({year:e.year,title_bn:e.title_bn,is_current:e.is_current,status:e.status,remarks:e.remarks})},children:[`+ `,e.title_bn]},e.year))]}),(0,d.jsxs)(`form`,{onSubmit:Wt,className:`exam-form-body`,children:[(0,d.jsxs)(`div`,{className:`form-group-row`,children:[(0,d.jsxs)(`div`,{className:`form-field-unit`,children:[(0,d.jsx)(`label`,{children:`শিক্ষাবর্ষ (বছর) *`}),(0,d.jsx)(`input`,{type:`number`,placeholder:`যেমন: 2026`,value:De.year,onChange:e=>{let n=e.target.value;Oe(e=>({...e,year:n,title_bn:n?`${t(n)} শিক্ষাবর্ষ`:``}))},required:!0})]}),(0,d.jsxs)(`div`,{className:`form-field-unit`,children:[(0,d.jsx)(`label`,{children:`শিরোনাম (বাংলা) *`}),(0,d.jsx)(`input`,{type:`text`,placeholder:`যেমন: ২০২৬ শিক্ষাবর্ষ`,value:De.title_bn,onChange:e=>Oe(t=>({...t,title_bn:e.target.value})),required:!0})]})]}),(0,d.jsxs)(`div`,{className:`form-group-row`,children:[(0,d.jsxs)(`div`,{className:`form-field-unit`,children:[(0,d.jsx)(`label`,{children:`অবস্থা (Status)`}),(0,d.jsxs)(`select`,{value:De.status,onChange:e=>Oe(t=>({...t,status:e.target.value})),children:[(0,d.jsx)(`option`,{value:`active`,children:`🟢 সক্রিয় (Active)`}),(0,d.jsx)(`option`,{value:`upcoming`,children:`🟡 আসন্ন (Upcoming)`}),(0,d.jsx)(`option`,{value:`completed`,children:`⚪ সম্পন্ন/আর্কাইভ (Completed)`})]})]}),(0,d.jsxs)(`div`,{className:`form-field-unit`,children:[(0,d.jsx)(`label`,{children:`প্রধান সক্রিয় শিক্ষাবর্ষ হিসেবে নির্ধারণ`}),(0,d.jsxs)(`div`,{className:`checkbox-toggle-wrap`,children:[(0,d.jsx)(`input`,{type:`checkbox`,id:`isCurrentYear`,checked:De.is_current,onChange:e=>Oe(t=>({...t,is_current:e.target.checked}))}),(0,d.jsx)(`label`,{htmlFor:`isCurrentYear`,className:`checkbox-label-text`,children:`এটি বিদ্যালয়ের বর্তমান চলমান প্রধান শিক্ষাবর্ষ`})]})]})]}),(0,d.jsxs)(`div`,{className:`form-field-unit`,children:[(0,d.jsx)(`label`,{children:`মন্তব্য / বিবরণ`}),(0,d.jsx)(`input`,{type:`text`,placeholder:`যেমন: চলমান শিক্ষাবর্ষ`,value:De.remarks,onChange:e=>Oe(t=>({...t,remarks:e.target.value}))})]}),(0,d.jsx)(`button`,{type:`submit`,className:`btn-modern-submit`,children:Te?`💾 শিক্ষাবর্ষ আপডেট করুন`:`➕ শিক্ষাবর্ষ সংরক্ষণ করুন`})]})]}),(0,d.jsxs)(`div`,{className:`exam-card-table`,children:[(0,d.jsxs)(`div`,{className:`card-header-styled`,children:[(0,d.jsxs)(`div`,{children:[(0,d.jsx)(`span`,{className:`card-badge`,children:`তালিকা`}),(0,d.jsx)(`h3`,{children:`নির্ধারিত শিক্ষাবর্ষের তালিকা`})]}),(0,d.jsxs)(`span`,{className:`table-count-badge`,children:[`মোট: `,t(S.length),` টি`]})]}),(0,d.jsx)(`div`,{className:`table-responsive-wrapper`,children:(0,d.jsxs)(`table`,{className:`modern-exam-table`,children:[(0,d.jsx)(`thead`,{children:(0,d.jsxs)(`tr`,{children:[(0,d.jsx)(`th`,{children:`শিক্ষাবর্ষ`}),(0,d.jsx)(`th`,{children:`বাংলা শিরোনাম`}),(0,d.jsx)(`th`,{children:`স্ট্যাটাস`}),(0,d.jsx)(`th`,{children:`পরীক্ষার সংখ্যা`}),(0,d.jsx)(`th`,{style:{textAlign:`right`},children:`কাজ`})]})}),(0,d.jsx)(`tbody`,{children:S.map(e=>{let n=w.filter(t=>String(t.academic_year)===String(e.year)).length;return(0,d.jsxs)(`tr`,{className:e.is_current?`active-year-row`:``,children:[(0,d.jsxs)(`td`,{children:[(0,d.jsx)(`b`,{children:t(e.year)}),e.is_current&&(0,d.jsx)(`span`,{className:`active-star-badge`,title:`সক্রিয় চলমান শিক্ষাবর্ষ`,children:`★ প্রধান`})]}),(0,d.jsx)(`td`,{children:e.title_bn}),(0,d.jsx)(`td`,{children:(0,d.jsx)(`span`,{className:`status-pill ${e.status===`active`?`status-active`:`status-completed`}`,children:e.status===`active`?`সক্রিয়`:e.status===`upcoming`?`আসন্ন`:`আর্কাইভ`})}),(0,d.jsx)(`td`,{children:(0,d.jsxs)(`span`,{className:`exam-count-chip`,children:[t(n),` টি পরীক্ষা`]})}),(0,d.jsx)(`td`,{style:{textAlign:`right`},children:(0,d.jsxs)(`div`,{className:`table-action-group`,children:[!e.is_current&&(0,d.jsx)(`button`,{type:`button`,className:`btn-action-icon activate`,onClick:()=>qt(e),title:`চলমান শিক্ষাবর্ষ হিসেবে সেট করুন`,children:`★`}),(0,d.jsx)(`button`,{type:`button`,className:`btn-action-icon edit`,onClick:()=>Gt(e),title:`সম্পাদনা`,children:`✏️`}),(0,d.jsx)(`button`,{type:`button`,className:`btn-action-icon delete`,onClick:()=>Kt(e),title:`মুছুন`,children:`🗑️`})]})})]},e.id||e.year)})})]})})]})]}),b===`exam_names`&&(0,d.jsxs)(`div`,{className:`exam-section-grid`,children:[(0,d.jsxs)(`div`,{className:`exam-card-form`,children:[(0,d.jsxs)(`div`,{className:`card-header-styled`,children:[(0,d.jsxs)(`div`,{children:[(0,d.jsx)(`span`,{className:`card-badge`,children:`সেটআপ পর্ব - ২`}),(0,d.jsx)(`h3`,{children:ke?`✏️ পরীক্ষার নাম সম্পাদনা`:`➕ পরীক্ষার নাম স্থাপন`})]}),ke&&(0,d.jsx)(`button`,{type:`button`,className:`btn-text-cancel`,onClick:()=>{Ae(null),Pe({academic_year:k,name_bn:``,name_en:``,exam_type:`সাময়িক পরীক্ষা`,status:`active`,remarks:``})},children:`বাতিল করুন`})]}),(0,d.jsxs)(`p`,{className:`card-desc`,children:[`মার্ক এন্ট্রির জন্য বিভিন্ন পরীক্ষার নাম ও শিক্ষাবর্ষ নির্ধারণ করুন। `,(0,d.jsx)(`i`,{children:`(রুটিন সংক্রান্ত নয়, তাই এখানে তারিখের কোনো ফিল্ড রাখা হয়নি।)`})]}),!ke&&(0,d.jsxs)(`div`,{className:`preset-chip-shelf`,children:[(0,d.jsx)(`span`,{className:`preset-label`,children:`প্রমিত প্রিসেট:`}),_.map(e=>(0,d.jsxs)(`button`,{type:`button`,className:`preset-chip`,onClick:()=>{Pe(t=>({...t,name_bn:e.name_bn,name_en:e.name_en,exam_type:e.exam_type}))},children:[`+ `,e.name_bn]},e.name_bn))]}),(0,d.jsxs)(`form`,{onSubmit:Jt,className:`exam-form-body`,children:[(0,d.jsxs)(`div`,{className:`form-group-row`,children:[(0,d.jsxs)(`div`,{className:`form-field-unit`,children:[(0,d.jsx)(`label`,{children:`শিক্ষাবর্ষ *`}),(0,d.jsx)(`select`,{value:Ne.academic_year,onChange:e=>Pe(t=>({...t,academic_year:e.target.value})),required:!0,children:S.map(e=>(0,d.jsxs)(`option`,{value:e.year,children:[e.title_bn||e.year,` `,e.is_current?` ★`:``]},e.id||e.year))})]}),(0,d.jsxs)(`div`,{className:`form-field-unit`,children:[(0,d.jsx)(`label`,{children:`পরীক্ষার ধরন (Category) *`}),(0,d.jsxs)(`select`,{value:Ne.exam_type,onChange:e=>Pe(t=>({...t,exam_type:e.target.value})),children:[(0,d.jsx)(`option`,{value:`সাময়িক পরীক্ষা`,children:`সাময়িক পরীক্ষা (Terminal)`}),(0,d.jsx)(`option`,{value:`অর্ধবার্ষিক পরীক্ষা`,children:`অর্ধ-বার্ষিক পরীক্ষা (Half Yearly)`}),(0,d.jsx)(`option`,{value:`বার্ষিক পরীক্ষা`,children:`বার্ষিক পরীক্ষা (Annual)`}),(0,d.jsx)(`option`,{value:`চূড়ান্ত পরীক্ষা`,children:`চূড়ান্ত পরীক্ষা`}),(0,d.jsx)(`option`,{value:`প্রাক-নির্বাচনী পরীক্ষা`,children:`প্রাক-নির্বাচনী পরীক্ষা (Pre-Test)`}),(0,d.jsx)(`option`,{value:`নির্বাচনী পরীক্ষা`,children:`নির্বাচনী পরীক্ষা (Test - SSC)`}),(0,d.jsx)(`option`,{value:`নির্বাচনী পরীক্ষা (Test)`,children:`নির্বাচনী পরীক্ষা (Test)`}),(0,d.jsx)(`option`,{value:`মডেল টেস্ট / ক্লাস টেস্ট`,children:`মডেল টেস্ট / ক্লাস টেস্ট`})]})]})]}),(0,d.jsxs)(`div`,{className:`form-field-unit`,children:[(0,d.jsx)(`label`,{children:`পরীক্ষার নাম (বাংলা) *`}),(0,d.jsx)(`input`,{type:`text`,placeholder:`যেমন: ১ম সাময়িক পরীক্ষা ২০২৬ বা নির্বাচনী পরীক্ষা`,value:Ne.name_bn,onChange:e=>Pe(t=>({...t,name_bn:e.target.value})),required:!0})]}),(0,d.jsxs)(`div`,{className:`form-group-row`,children:[(0,d.jsxs)(`div`,{className:`form-field-unit`,children:[(0,d.jsx)(`label`,{children:`পরীক্ষার নাম (English - ঐচ্ছিক)`}),(0,d.jsx)(`input`,{type:`text`,placeholder:`e.g. 1st Terminal Examination`,value:Ne.name_en,onChange:e=>Pe(t=>({...t,name_en:e.target.value}))})]}),(0,d.jsxs)(`div`,{className:`form-field-unit`,children:[(0,d.jsx)(`label`,{children:`এন্ট্রি অবস্থা (Status)`}),(0,d.jsxs)(`select`,{value:Ne.status,onChange:e=>Pe(t=>({...t,status:e.target.value})),children:[(0,d.jsx)(`option`,{value:`active`,children:`🟢 সক্রিয় (নম্বর এন্ট্রি উন্মুক্ত)`}),(0,d.jsx)(`option`,{value:`draft`,children:`🟡 খসড়া / প্রস্তুতি চলছে`}),(0,d.jsx)(`option`,{value:`published`,children:`🟣 ফলাফল প্রকাশিত ও সংরক্ষিত`})]})]})]}),(0,d.jsxs)(`div`,{className:`form-field-unit`,children:[(0,d.jsx)(`label`,{children:`মন্তব্য / অতিরিক্ত তথ্য`}),(0,d.jsx)(`input`,{type:`text`,placeholder:`যেমন: সকল শ্রেণির লিখিত ও MCQ নম্বর এন্ট্রি`,value:Ne.remarks,onChange:e=>Pe(t=>({...t,remarks:e.target.value}))})]}),(0,d.jsx)(`button`,{type:`submit`,className:`btn-modern-submit`,children:ke?`💾 পরীক্ষার তথ্য আপডেট করুন`:`➕ পরীক্ষার নাম সংরক্ষণ করুন`})]})]}),(0,d.jsxs)(`div`,{className:`exam-card-table`,children:[(0,d.jsxs)(`div`,{className:`card-header-styled`,children:[(0,d.jsxs)(`div`,{children:[(0,d.jsx)(`span`,{className:`card-badge`,children:`পরীক্ষার তালিকা`}),(0,d.jsx)(`h3`,{children:`স্থাপিত পরীক্ষার নামসমূহ`})]}),(0,d.jsxs)(`div`,{className:`filter-shelf-mini`,children:[(0,d.jsx)(`label`,{children:`শিক্ষাবর্ষ ফিল্টার:`}),(0,d.jsxs)(`select`,{value:je,onChange:e=>Me(e.target.value),children:[(0,d.jsx)(`option`,{value:`all`,children:`সব শিক্ষাবর্ষ`}),S.map(e=>(0,d.jsx)(`option`,{value:e.year,children:e.title_bn||e.year},e.id||e.year))]})]})]}),(0,d.jsx)(`div`,{className:`table-responsive-wrapper`,children:(0,d.jsxs)(`table`,{className:`modern-exam-table`,children:[(0,d.jsx)(`thead`,{children:(0,d.jsxs)(`tr`,{children:[(0,d.jsx)(`th`,{children:`শিক্ষাবর্ষ`}),(0,d.jsx)(`th`,{children:`পরীক্ষার নাম`}),(0,d.jsx)(`th`,{children:`ধরন`}),(0,d.jsx)(`th`,{children:`অবস্থা`}),(0,d.jsx)(`th`,{style:{textAlign:`right`},children:`কাজ`})]})}),(0,d.jsxs)(`tbody`,{children:[Ve.map(e=>(0,d.jsxs)(`tr`,{children:[(0,d.jsx)(`td`,{children:(0,d.jsx)(`span`,{className:`code-pill`,children:t(e.academic_year)})}),(0,d.jsxs)(`td`,{children:[(0,d.jsx)(`b`,{children:e.name_bn}),e.name_en&&(0,d.jsx)(`div`,{className:`sub-text-en`,children:e.name_en})]}),(0,d.jsx)(`td`,{children:(0,d.jsx)(`span`,{className:`type-badge`,children:e.exam_type||`অভ্যন্তরীণ`})}),(0,d.jsx)(`td`,{children:(0,d.jsx)(`span`,{className:`status-pill ${e.status===`active`?`status-active`:e.status===`published`?`status-pub`:`status-completed`}`,children:e.status===`active`?`🟢 এন্ট্রি উন্মুক্ত`:e.status===`published`?`🟣 প্রকাশিত`:`🟡 প্রস্তুত`})}),(0,d.jsx)(`td`,{style:{textAlign:`right`},children:(0,d.jsxs)(`div`,{className:`table-action-group`,children:[(0,d.jsx)(`button`,{type:`button`,className:`btn-action-jump-marks`,onClick:()=>Zt(e.id),title:`এই পরীক্ষায় নম্বর এন্ট্রি করুন`,children:`✍️ মার্ক এন্ট্রি ➜`}),(0,d.jsx)(`button`,{type:`button`,className:`btn-action-icon edit`,onClick:()=>Yt(e),title:`সম্পাদনা`,children:`✏️`}),(0,d.jsx)(`button`,{type:`button`,className:`btn-action-icon delete`,onClick:()=>Xt(e),title:`মুছুন`,children:`🗑️`})]})})]},e.id)),!Ve.length&&(0,d.jsx)(`tr`,{children:(0,d.jsx)(`td`,{colSpan:`5`,className:`empty-table-cell`,children:`এই শিক্ষাবর্ষের জন্য কোনো পরীক্ষা তৈরি করা হয়নি।`})})]})]})})]})]}),b===`subjects`&&(0,d.jsxs)(`div`,{className:`exam-card-table`,children:[(0,d.jsxs)(`div`,{className:`board-pattern-banner`,children:[(0,d.jsxs)(`div`,{children:[(0,d.jsx)(`span`,{className:`pattern-badge-pill`,children:K?`🏛️ ঢাকা শিক্ষা বোর্ড প্রমিত কাঠামো (৯ম ও ১০ম শ্রেণি)`:`📋 ঢাকা শিক্ষা বোর্ড প্রমিত কাঠামো (৬ষ্ঠ - ৮ম শ্রেণি)`}),(0,d.jsx)(`p`,{className:`pattern-desc`,children:K?`৯ম ও ১০ম শ্রেণি: আবশ্যিক বিষয়সমূহ + বিজ্ঞান, মানবিক, ব্যবসায় শিক্ষা বিভাগভিত্তিক ৩টি মূল বিষয় + ৪র্থ বিষয় (ঐচ্ছিক)। পূর্ণমান ১৩০০। CQ, MCQ ও ব্যবহারিকে পৃথক পাস প্রযোজ্য।`:`৬ষ্ঠ থেকে ৮ম শ্রেণি: বাংলা (১ম ১০০ [৭০+৩০] + ২য় ৫০ [৩৫+১৫] = ১৫০), ইংরেজি (১ম ১০০ + ২য় ৫০ = ১৫০), গণিত, বিজ্ঞান, বাবিপ, ধর্ম, আইসিটি (৫০) ও কৃষি শিক্ষা / গার্হস্থ্য বিজ্ঞান (সৃজনশীল ৩০ + MCQ ২০ = ৫০, ব্যবহারিক নেই)। CQ ও MCQ-তে আলাদা পাস নয় — ১০০ নম্বরে মোট ৩৩, ৫০ নম্বরের বিষয়ে মোট ১৭ এবং বাংলা/ইংরেজিতে ১৫০ নম্বরে মোট ৫০ পেলেই পাস।`})]}),(0,d.jsx)(`button`,{type:`button`,className:`btn-modern-secondary`,onClick:Ut,title:`ঢাকা শিক্ষা বোর্ডের প্রমিত বিষয় ও নম্বর বণ্টন পুনরায় লোড করুন`,children:`🏛️ বোর্ডের সিলেবাস রিসেট / লোড`})]}),(0,d.jsxs)(`div`,{className:`card-header-styled`,children:[(0,d.jsxs)(`div`,{children:[(0,d.jsx)(`span`,{className:`card-badge`,children:`সিলেবাস ও বিষয় কাঠামো`}),(0,d.jsxs)(`h3`,{children:[`📚 শ্রেণি `,t(P),` — বিষয় ও নম্বর বণ্টন`,K&&I!==`all`?` (${I})`:``]})]}),(0,d.jsxs)(`span`,{className:`table-count-badge`,children:[`মোট বিষয়: `,t(Y.length),` টি`]})]}),(0,d.jsx)(`div`,{className:`table-responsive-wrapper`,children:(0,d.jsxs)(`table`,{className:`modern-exam-table`,children:[(0,d.jsx)(`thead`,{children:(0,d.jsxs)(`tr`,{children:[(0,d.jsx)(`th`,{style:{width:`80px`},children:`বিষয় কোড`}),(0,d.jsx)(`th`,{children:`বিষয়ের নাম`}),(0,d.jsx)(`th`,{children:`বিভাগ / ধরন`}),(0,d.jsx)(`th`,{children:`পূর্ণমান`}),(0,d.jsx)(`th`,{children:K?`লিখিত / CQ (পাস)`:`লিখিত / CQ`}),(0,d.jsx)(`th`,{children:K?`MCQ (পাস)`:`MCQ`}),(0,d.jsx)(`th`,{children:K?`ব্যবহারিক (পাস)`:`ব্যবহারিক`}),(0,d.jsx)(`th`,{children:K?`সর্বমোট পাস`:`সর্বমোট পাস (৩৩%)`}),(0,d.jsx)(`th`,{children:`৪র্থ বিষয় (ঐচ্ছিক)`})]})}),(0,d.jsxs)(`tbody`,{children:[Y.map(e=>(0,d.jsxs)(`tr`,{children:[(0,d.jsx)(`td`,{children:(0,d.jsx)(`span`,{className:`code-pill`,children:(0,d.jsx)(`b`,{children:e.code})})}),(0,d.jsxs)(`td`,{children:[(0,d.jsx)(`b`,{children:e.name_bn}),e.name_en&&(0,d.jsx)(`div`,{className:`sub-text-en`,children:e.name_en})]}),(0,d.jsx)(`td`,{children:(0,d.jsx)(`span`,{className:e.department===`বিজ্ঞান`?`sub-tag-sci`:e.department===`মানবিক`?`sub-tag-hum`:e.department===`ব্যবসায় শিক্ষা`?`sub-tag-bus`:`sub-tag-compulsory`,children:e.department||`সাধারণ`})}),(0,d.jsx)(`td`,{children:(0,d.jsx)(`b`,{children:t(e.full_marks||100)})}),(0,d.jsx)(`td`,{children:e.written_max>0?K?(0,d.jsxs)(`span`,{children:[t(e.written_max),` `,(0,d.jsxs)(`small`,{className:`text-muted`,children:[`(`,t(e.written_pass||23),`)`]})]}):(0,d.jsx)(`span`,{children:t(e.written_max)}):`—`}),(0,d.jsx)(`td`,{children:e.mcq_max>0?K?(0,d.jsxs)(`span`,{children:[t(e.mcq_max),` `,(0,d.jsxs)(`small`,{className:`text-muted`,children:[`(`,t(e.mcq_pass||10),`)`]})]}):(0,d.jsx)(`span`,{children:t(e.mcq_max)}):`—`}),(0,d.jsx)(`td`,{children:e.practical_max>0?K?(0,d.jsxs)(`span`,{children:[t(e.practical_max),` `,(0,d.jsxs)(`small`,{className:`text-muted`,children:[`(`,t(e.practical_pass||8),`)`]})]}):(0,d.jsx)(`span`,{children:t(e.practical_max)}):`—`}),(0,d.jsxs)(`td`,{children:[(0,d.jsx)(`b`,{className:`tab-pass-cell`,children:t(e.pass_marks||33)}),!K&&[`101`,`102`,`107`,`108`].includes(String(e.code))&&(0,d.jsx)(`small`,{style:{display:`block`,fontSize:`10px`,color:`#0369a1`,fontWeight:600},children:`(১ম+২য় মিলিয়ে ১৫০-তে ৫০)`})]}),(0,d.jsx)(`td`,{children:e.is_optional?(0,d.jsx)(`span`,{className:`sub-tag-opt`,children:`★ ৪র্থ বিষয়`}):(0,d.jsx)(`span`,{className:`text-muted`,children:`আবশ্যিক/মূল`})})]},e.id||e.code)),!Y.length&&(0,d.jsx)(`tr`,{children:(0,d.jsx)(`td`,{colSpan:`9`,className:`empty-table-cell`,children:`এই শ্রেণি ও বিভাগের জন্য কোনো বিষয় পাওয়া যায়নি। উপরের "বোর্ডের সিলেবাস রিসেট" বাটনে ক্লিক করুন।`})})]})]})})]}),b===`marks`&&(0,d.jsxs)(`div`,{className:`exam-card-table`,children:[(0,d.jsxs)(`div`,{className:`card-header-styled`,children:[(0,d.jsxs)(`div`,{children:[(0,d.jsx)(`span`,{className:`card-badge`,children:`নম্বর এন্ট্রি কনসোল`}),(0,d.jsxs)(`h3`,{children:[`✍️ `,q?q.name_bn:`পরীক্ষা`,` — শ্রেণি `,t(P),`: [`,X?.code,`] `,X?.name_bn,K&&I&&I!==`all`&&I!==`সকল বিভাগ`?` (${I} বিভাগ)`:``,(0,d.jsxs)(`span`,{style:{fontSize:`13px`,fontWeight:600,color:`#0369a1`,background:`#e0f2fe`,padding:`3px 9px`,borderRadius:`12px`,marginLeft:`10px`},children:[t($e.length),` জন শিক্ষার্থী`]})]})]}),(0,d.jsxs)(`div`,{className:`table-action-group`,children:[(0,d.jsx)(`button`,{type:`button`,className:`btn-modern-action`,onClick:Qe,children:`🔄 তালিকা রিফ্রেশ`}),(0,d.jsx)(`button`,{type:`button`,className:`btn-modern-action`,style:{background:`#0284c7`,color:`#fff`,borderColor:`#0284c7`,fontWeight:600},onClick:ot,title:`বর্তমান বিষয়ের শিক্ষার্থীদের নম্বর এন্ট্রি শিট CSV ফাইল হিসেবে ডাউনলোড করুন (Excel Compatible)`,children:`📥 CSV Download`}),(0,d.jsxs)(`label`,{className:`btn-modern-action`,style:{background:`#059669`,color:`#fff`,borderColor:`#059669`,fontWeight:600,cursor:`pointer`,display:`inline-flex`,alignItems:`center`,gap:`5px`},title:`এক্সেলে পূরণকৃত মার্কস CSV ফাইল আপলোড করে এক ক্লিকে সকল নম্বর যুক্ত করুন`,children:[`📤 CSV Upload`,(0,d.jsx)(`input`,{type:`file`,accept:`.csv,text/csv`,style:{display:`none`},onChange:pt})]}),(0,d.jsx)(`button`,{type:`button`,className:`btn-modern-secondary`,onClick:it,title:`বর্তমান নির্বাচিত বিষয়ের নমুনা নম্বর পূরণ`,children:`🎲 ডেমো ফিল`}),(0,d.jsx)(`button`,{type:`button`,className:`btn-modern-primary`,onClick:rt,children:`💾 সব নম্বর সংরক্ষণ`})]})]}),X&&(0,d.jsxs)(`div`,{className:`subject-meta-strip`,style:{display:`flex`,flexWrap:`wrap`,gap:`16px`,alignItems:`center`},children:[(0,d.jsxs)(`span`,{children:[(0,d.jsx)(`b`,{children:`পূর্ণমান:`}),` `,t(X.full_marks)]}),X.written_max>0&&(0,d.jsxs)(`span`,{children:[(0,d.jsx)(`b`,{children:`লিখিত/CQ:`}),` সর্বোচ্চ `,t(X.written_max),K?` (পাস: ${t(X.written_pass||23)})`:``]}),X.mcq_max>0&&(0,d.jsxs)(`span`,{children:[(0,d.jsx)(`b`,{children:`MCQ:`}),` সর্বোচ্চ `,t(X.mcq_max),K?` (পাস: ${t(X.mcq_pass||10)})`:``]}),X.practical_max>0&&(0,d.jsxs)(`span`,{children:[(0,d.jsx)(`b`,{children:`ব্যবহারিক:`}),` সর্বোচ্চ `,t(X.practical_max),K?` (পাস: ${t(X.practical_pass||8)})`:``]}),(0,d.jsxs)(`span`,{children:[(0,d.jsx)(`b`,{children:`মোট পাস:`}),` `,t(X.pass_marks||33),K?``:` (৬ষ্ঠ–৮মে CQ ও MCQ-তে আলাদা পাস নেই)`]})]}),(0,d.jsxs)(`div`,{className:`marks-quick-tip-banner`,style:{display:`flex`,justifyContent:`space-between`,alignItems:`center`,flexWrap:`wrap`,gap:`8px`},children:[(0,d.jsxs)(`span`,{children:[`⚡ `,(0,d.jsx)(`b`,{children:`সরাসরি দ্রুত মার্ক এন্ট্রি:`}),` সরাসরি কীবোর্ডে নম্বর লিখুন (Enter বা ↓ চাপলে পরের ঘরে যাবে)। অথবা `,(0,d.jsx)(`b`,{children:`CSV Download`}),` করে অফলাইনে এক্সেলে নম্বর বসিয়ে `,(0,d.jsx)(`b`,{children:`CSV Upload`}),` করতে পারেন।`]}),(0,d.jsxs)(`div`,{style:{display:`flex`,gap:`6px`,alignItems:`center`},children:[(0,d.jsx)(`button`,{type:`button`,onClick:ot,style:{background:`#0284c7`,color:`#fff`,border:`none`,padding:`5px 12px`,borderRadius:`6px`,fontSize:`12px`,fontWeight:700,cursor:`pointer`,display:`inline-flex`,alignItems:`center`,gap:`4px`},title:`বর্তমান বিষয়ের CSV শিট ডাউনলোড`,children:`📥 CSV Download`}),(0,d.jsxs)(`label`,{style:{background:`#059669`,color:`#fff`,border:`none`,padding:`5px 12px`,borderRadius:`6px`,fontSize:`12px`,fontWeight:700,cursor:`pointer`,display:`inline-flex`,alignItems:`center`,gap:`4px`},title:`পূরণকৃত CSV শিট আপলোড`,children:[`📤 CSV Upload`,(0,d.jsx)(`input`,{type:`file`,accept:`.csv,text/csv`,style:{display:`none`},onChange:pt})]})]})]}),(0,d.jsx)(`div`,{className:`table-responsive-wrapper`,children:(0,d.jsxs)(`table`,{className:`modern-exam-table marks-table`,children:[(0,d.jsx)(`thead`,{children:(0,d.jsxs)(`tr`,{children:[(0,d.jsx)(`th`,{style:{width:`60px`},children:`রোল`}),(0,d.jsx)(`th`,{children:`Student ID`}),(0,d.jsx)(`th`,{children:`শিক্ষার্থীর নাম`}),(0,d.jsx)(`th`,{children:`বিভাগ/শাখা`}),(0,d.jsx)(`th`,{style:{width:`95px`},children:`লিখিত / CQ`}),(0,d.jsx)(`th`,{style:{width:`95px`},children:`MCQ`}),(0,d.jsx)(`th`,{style:{width:`95px`},children:`ব্যবহারিক`}),(0,d.jsx)(`th`,{style:{width:`90px`},children:`মোট`}),(0,d.jsx)(`th`,{style:{width:`90px`},children:`গ্রেড (GP)`}),(0,d.jsx)(`th`,{style:{width:`70px`,textAlign:`center`},children:`অনুপস্থিত`}),(0,d.jsx)(`th`,{children:`মন্তব্য`})]})}),(0,d.jsxs)(`tbody`,{children:[$e.map((e,r)=>{let i=n(X,e),a=e.student_id||e.student_code||r;return(0,d.jsxs)(`tr`,{children:[(0,d.jsx)(`td`,{children:(0,d.jsx)(`span`,{className:`roll-pill`,children:t(e.roll_no||`—`)})}),(0,d.jsx)(`td`,{children:(0,d.jsx)(`span`,{className:`code-pill`,children:e.student_code||`—`})}),(0,d.jsx)(`td`,{children:(0,d.jsx)(`b`,{children:e.name_bn})}),(0,d.jsx)(`td`,{children:(0,d.jsx)(`span`,{className:`sub-tag-compulsory`,children:e.department})}),(0,d.jsx)(`td`,{children:(0,d.jsx)(`input`,{id:`roster-mark-written-${r}`,type:`text`,inputMode:`decimal`,className:`mark-input-box`,autoComplete:`off`,autoCorrect:`off`,spellCheck:`false`,disabled:e.absent||X?.written_max===0,placeholder:X?.written_max?`সর্বোচ্চ ${t(X.written_max)}`:`—`,value:e.written,onChange:e=>tt(a,`written`,e.target.value,X?.written_max),onFocus:e=>e.target.select(),onKeyDown:e=>nt(e,r,`written`)})}),(0,d.jsx)(`td`,{children:(0,d.jsx)(`input`,{id:`roster-mark-mcq-${r}`,type:`text`,inputMode:`decimal`,className:`mark-input-box`,autoComplete:`off`,autoCorrect:`off`,spellCheck:`false`,disabled:e.absent||X?.mcq_max===0,placeholder:X?.mcq_max?`সর্বোচ্চ ${t(X.mcq_max)}`:`—`,value:e.mcq,onChange:e=>tt(a,`mcq`,e.target.value,X?.mcq_max),onFocus:e=>e.target.select(),onKeyDown:e=>nt(e,r,`mcq`)})}),(0,d.jsx)(`td`,{children:(0,d.jsx)(`input`,{id:`roster-mark-practical-${r}`,type:`text`,inputMode:`decimal`,className:`mark-input-box`,autoComplete:`off`,autoCorrect:`off`,spellCheck:`false`,disabled:e.absent||X?.practical_max===0,placeholder:X?.practical_max?`সর্বোচ্চ ${t(X.practical_max)}`:`—`,value:e.practical,onChange:e=>tt(a,`practical`,e.target.value,X?.practical_max),onFocus:e=>e.target.select(),onKeyDown:e=>nt(e,r,`practical`)})}),(0,d.jsx)(`td`,{children:(0,d.jsx)(`b`,{className:`mark-total-display ${e.absent?`absent`:``}`,children:e.absent?`Abs`:i.total})}),(0,d.jsx)(`td`,{children:(0,d.jsxs)(`span`,{className:`grade-pill ${i.is_pass?`grade-pass`:`grade-fail`}`,title:i.fail_reason,children:[i.letter_grade,` (`,i.gp.toFixed(1),`)`]})}),(0,d.jsx)(`td`,{style:{textAlign:`center`},children:(0,d.jsx)(`input`,{type:`checkbox`,checked:!!e.absent,onChange:e=>tt(a,`absent`,e.target.checked)})}),(0,d.jsx)(`td`,{children:(0,d.jsx)(`input`,{type:`text`,className:`remarks-input-box`,placeholder:`মন্তব্য`,value:e.remarks,onChange:e=>tt(a,`remarks`,e.target.value)})})]},e.student_id||e.student_code||r)}),!$e.length&&(0,d.jsx)(`tr`,{children:(0,d.jsx)(`td`,{colSpan:`11`,className:`empty-table-cell`,children:K&&I&&I!==`all`&&I!==`সকল বিভাগ`?`শ্রেণি ${t(P)} এর "${I} বিভাগ"-এ কোনো শিক্ষার্থী পাওয়া যায়নি অথবা উপরের "🔄 লোড" বাটনে ক্লিক করুন।`:`শিক্ষার্থী তালিকা প্রস্তুত করতে উপরের "🔄 লোড" বাটনে ক্লিক করুন।`})})]})]})})]}),b===`grading`&&(0,d.jsxs)(`div`,{className:`exam-card-form full-width-card`,children:[(0,d.jsx)(`div`,{className:`card-header-styled`,children:(0,d.jsxs)(`div`,{children:[(0,d.jsx)(`span`,{className:`card-badge`,children:`মূল্যায়ন পলিসি`}),(0,d.jsx)(`h3`,{children:`🎯 ঢাকা শিক্ষা বোর্ড প্রমিত গ্রেডিং পদ্ধতি ও মূল্যায়ন নিয়মাবলী`})]})}),(0,d.jsxs)(`div`,{className:`grading-grid-cards`,children:[(0,d.jsxs)(`div`,{className:`grading-policy-card`,children:[(0,d.jsx)(`h4`,{children:`📊 ঢাকা শিক্ষা বোর্ড লেটার গ্রেড ও জিপিএ স্কেল (GPA 5.0)`}),(0,d.jsxs)(`table`,{className:`modern-exam-table marksheet-scale-table`,children:[(0,d.jsx)(`thead`,{children:(0,d.jsxs)(`tr`,{children:[(0,d.jsx)(`th`,{children:`প্রাপ্ত নম্বর শতকরা (%)`}),(0,d.jsx)(`th`,{children:`লেটার গ্রেড`}),(0,d.jsx)(`th`,{children:`গ্রেড পয়েন্ট (GP)`}),(0,d.jsx)(`th`,{children:`মন্তব্য`})]})}),(0,d.jsx)(`tbody`,{children:r.map(e=>(0,d.jsxs)(`tr`,{children:[(0,d.jsxs)(`td`,{children:[t(e.min_pct),`% - `,t(Math.floor(e.max_pct)),`%`]}),(0,d.jsx)(`td`,{children:(0,d.jsx)(`b`,{className:`code-pill`,children:e.letter_grade})}),(0,d.jsx)(`td`,{children:(0,d.jsx)(`b`,{children:t(e.gpa.toFixed(1))})}),(0,d.jsx)(`td`,{children:e.label_bn})]},e.letter_grade))})]})]}),(0,d.jsxs)(`div`,{className:`grading-policy-card`,children:[(0,d.jsx)(`h4`,{children:`🏛️ মূল্যায়ন নীতি (৯ম ও ১০ম শ্রেণি)`}),(0,d.jsxs)(`ul`,{className:`policy-list`,children:[(0,d.jsxs)(`li`,{children:[(0,d.jsx)(`b`,{children:`বিভাগভিত্তিক ৩টি মূল বিষয়:`}),` বিজ্ঞান, মানবিক ও ব্যবসায় শিক্ষা শাখার নির্দিষ্ট ৩টি মূল বিষয়ে পৃথকভাবে পাস বাধ্যতামূলক।`]}),(0,d.jsxs)(`li`,{children:[(0,d.jsx)(`b`,{children:`৪র্থ বিষয় (ঐচ্ছিক) নিয়ম:`}),` ৪র্থ বিষয়ে প্রাপ্ত জিপিএ থেকে ২.০০ বাদ দিয়ে অতিরিক্ত পয়েন্ট (সর্বোচ্চ ৩.০০) মূল জিপিএ-তে যোগ হবে।`]}),(0,d.jsxs)(`li`,{children:[(0,d.jsx)(`b`,{children:`সূত্র:`}),` `,(0,d.jsx)(`code`,{children:`জিপিএ = (মূল বিষয়সমূহের জিপিএ যোগফল + অতিরিক্ত পয়েন্ট) ÷ মূল বিষয়ের সংখ্যা`}),` (সর্বোচ্চ ৫.০০)।`]}),(0,d.jsxs)(`li`,{children:[(0,d.jsx)(`b`,{children:`৪র্থ বিষয়ে ফেল প্রভাব:`}),` ৪র্থ বিষয়ে ফেল করলেও মূল বিষয়সমূহে পাস থাকলে সামগ্রিক ফলাফল ফেল হবে না।`]}),(0,d.jsxs)(`li`,{children:[(0,d.jsx)(`b`,{children:`আবশ্যিক বিষয় ফেল:`}),` বাংলা, ইংরেজি, গণিত বা অন্য কোনো মূল বিষয়ে ফেল করলে সামগ্রিক ফল অকৃতকার্য (F / ০.০০)।`]})]})]}),(0,d.jsxs)(`div`,{className:`grading-policy-card`,children:[(0,d.jsx)(`h4`,{children:`📋 মূল্যায়ন নীতি (৬ষ্ঠ - ৮ম শ্রেণি)`}),(0,d.jsxs)(`ul`,{className:`policy-list`,children:[(0,d.jsxs)(`li`,{children:[(0,d.jsx)(`b`,{children:`বাংলা (১৫০ নম্বর — ১ম ১০০ [৭০+৩০] + ২য় ৫০ [সৃজনশীল ৩৫ + MCQ ১৫]):`}),` উভয় পত্র মিলিয়ে ১৫০ নম্বরে মোট `,(0,d.jsx)(`b`,{children:`৫০`}),` পেলেই পাস; আলাদা CQ/MCQ পাস প্রযোজ্য নয় এবং ১৫০ নম্বরের ভিত্তিতে সম্মিলিত গ্রেড ও GP নির্ধারিত।`]}),(0,d.jsxs)(`li`,{children:[(0,d.jsx)(`b`,{children:`ইংরেজি (১৫০ নম্বর — ১ম ১০০ + ২য় ৫০):`}),` উভয় পত্র মিলিয়ে ১৫০ নম্বরে মোট `,(0,d.jsx)(`b`,{children:`৫০`}),` পেলেই পাস এবং ১৫০ নম্বরের ভিত্তিতে সম্মিলিত গ্রেড ও GP নির্ধারিত।`]}),(0,d.jsxs)(`li`,{children:[(0,d.jsx)(`b`,{children:`মোট নম্বরে পাস (পৃথক CQ/MCQ পাস নেই):`}),` ৬ষ্ঠ থেকে ৮ম শ্রেণিতে সৃজনশীল (CQ) ও বহুনির্বাচনি (MCQ)-তে আলাদা পাস নেই — ১০০ নম্বরের বিষয়ে মোট `,(0,d.jsx)(`b`,{children:`৩৩`}),` এবং ৫০ নম্বরের আইসিটি, কৃষি শিক্ষা (সৃজনশীল ৩০ + MCQ ২০ = ৫০) ও গার্হস্থ্য বিজ্ঞানে (সৃজনশীল ৩০ + MCQ ২০ = ৫০) মোট `,(0,d.jsx)(`b`,{children:`১৭`}),` পেলেই পাস।`]}),(0,d.jsxs)(`li`,{children:[(0,d.jsx)(`b`,{children:`৪র্থ বিষয় (কৃষি / গার্হস্থ্য):`}),` ঐচ্ছিক বিষয়ে জিপিএ ২.০০ এর অতিরিক্ত পয়েন্ট মূল জিপিএ-তে যোগ হবে এবং ঐচ্ছিক বিষয়ে ফেল সামগ্রিক ফলে প্রভাব ফেলবে না।`]})]})]})]})]}),b===`processing`&&(0,d.jsxs)(`div`,{className:`exam-card-form full-width-card`,children:[(0,d.jsx)(`div`,{className:`card-header-styled`,children:(0,d.jsxs)(`div`,{children:[(0,d.jsx)(`span`,{className:`card-badge`,children:`অটো প্রসেসিং ইঞ্জিন`}),(0,d.jsx)(`h3`,{children:`⚙️ ফলাফল প্রক্রিয়াকরণ ও মেধা তালিকা গণনা (Result Processing)`})]})}),(0,d.jsx)(`p`,{className:`card-desc`,children:`নির্বাচিত পরীক্ষা ও শ্রেণির সকল শিক্ষার্থীর সংগৃহীত নম্বর থেকে ঢাকা শিক্ষা বোর্ডের নিয়ম অনুযায়ী স্বয়ংক্রিয়ভাবে জিপিএ, লেটার গ্রেড, পাশ-ফেল এবং মেধা তালিকা প্রস্তুত করুন।`}),(0,d.jsxs)(`div`,{className:`exam-processing-box`,children:[(0,d.jsxs)(`div`,{className:`proc-info-line`,children:[(0,d.jsx)(`b`,{children:`নির্বাচিত পরীক্ষা:`}),` `,q?q.name_bn:`পরীক্ষা নির্বাচিত নেই`]}),(0,d.jsxs)(`div`,{className:`proc-info-line`,children:[(0,d.jsx)(`b`,{children:`শিক্ষাবর্ষ:`}),` `,t(k),` | `,(0,d.jsx)(`b`,{children:`শ্রেণি:`}),` শ্রেণি `,t(P)]}),(0,d.jsxs)(`div`,{className:`proc-info-line`,children:[(0,d.jsx)(`b`,{children:`মূল্যায়ন নীতি:`}),` `,K?`বাংলা ও ইংরেজি ২০০ নম্বরে সম্মিলিত মূল্যায়ন + ৪র্থ বিষয় বোনাস`:`বাংলা ও ইংরেজি ১৫০ নম্বরে (১ম ১০০ + ২য় ৫০) সম্মিলিত মূল্যায়ন + ৪র্থ বিষয় বোনাস`]}),(0,d.jsx)(`button`,{type:`button`,className:`btn-modern-primary btn-large`,onClick:mt,disabled:!j,children:`🧮 Result Process চালান`})]}),H?.overall&&(0,d.jsxs)(`div`,{className:`report-cards`,style:{marginTop:`20px`},children:[(0,d.jsxs)(`div`,{children:[(0,d.jsx)(`b`,{children:t(H.overall.students||0)}),(0,d.jsx)(`span`,{children:`মোট পরীক্ষার্থী`})]}),(0,d.jsxs)(`div`,{children:[(0,d.jsx)(`b`,{children:t(H.overall.passed||0)}),(0,d.jsx)(`span`,{children:`উত্তীর্ণ শিক্ষার্থী`})]}),(0,d.jsxs)(`div`,{children:[(0,d.jsx)(`b`,{children:t(H.overall.failed||0)}),(0,d.jsx)(`span`,{children:`অকৃতকার্য`})]}),(0,d.jsxs)(`div`,{children:[(0,d.jsxs)(`b`,{children:[t(H.overall.pass_rate||0),`%`]}),(0,d.jsx)(`span`,{children:`পাসের হার`})]}),(0,d.jsxs)(`div`,{children:[(0,d.jsx)(`b`,{children:t(H.overall.avg_gpa||0)}),(0,d.jsx)(`span`,{children:`গড় GPA`})]}),(0,d.jsxs)(`div`,{children:[(0,d.jsx)(`b`,{children:t(H.overall.gpa5_count||0)}),(0,d.jsx)(`span`,{children:`GPA 5.00 (A+)`})]})]}),(0,d.jsxs)(`div`,{className:`preset-chip-shelf`,style:{marginTop:`20px`},children:[(0,d.jsx)(`span`,{className:`preset-label`,children:`পরবর্তী ধাপে যান:`}),(0,d.jsx)(`button`,{type:`button`,className:`preset-chip`,onClick:()=>x(`tabulation`),children:`📋 ট্যাবুলেশন শিট দেখুন ➜`}),(0,d.jsx)(`button`,{type:`button`,className:`preset-chip`,onClick:()=>x(`marksheet`),children:`📄 মার্কশিট ও প্রোগ্রেস রিপোর্ট দেখুন ➜`}),(0,d.jsx)(`button`,{type:`button`,className:`preset-chip`,onClick:()=>x(`merit`),children:`🏆 মেধা তালিকা দেখুন ➜`}),(0,d.jsx)(`button`,{type:`button`,className:`preset-chip`,style:{color:`#b91c1c`},onClick:()=>x(`failed_list`),children:`⚠️ অকৃতকার্য তালিকা দেখুন ➜`})]})]}),b===`merit`&&(0,d.jsxs)(`div`,{className:`exam-card-table`,children:[(0,d.jsxs)(`div`,{className:`card-header-styled`,children:[(0,d.jsxs)(`div`,{children:[(0,d.jsx)(`span`,{className:`card-badge`,children:K&&I&&I!==`all`&&I!==`সকল বিভাগ`?`${I} চূড়ান্ত মেধা তালিকা`:`চূড়ান্ত মেধা তালিকা`}),(0,d.jsxs)(`h3`,{children:[`🏆 মেধা ও ফলাফল তালিকা — শ্রেণি `,t(P),` `,K&&I&&I!==`all`&&I!==`সকল বিভাগ`?`(${I} — উত্তীর্ণ ${t(_t.length)} জন)`:`(উত্তীর্ণ ${t(_t.length)} জন)`,` (`,q?q.name_bn:`পরীক্ষা`,`)`]})]}),(0,d.jsxs)(`div`,{className:`table-action-group`,children:[(0,d.jsx)(`button`,{type:`button`,className:`btn-modern-primary`,style:{background:`#0284c7`,color:`#fff`,borderColor:`#0284c7`,fontWeight:700},onClick:dt,title:`মেধা তালিকা অফিশিয়াল PDF ফরম্যাটে ডাউনলোড করুন`,children:`📥 মেধা তালিকা PDF ডাউনলোড`}),(0,d.jsx)(`button`,{type:`button`,className:`btn-modern-secondary`,onClick:dt,title:`অফিশিয়াল মেধা তালিকা প্রিন্ট করুন`,children:`🖨️ মেধা তালিকা প্রিন্ট`}),(0,d.jsx)(`button`,{type:`button`,className:`btn-modern-action`,onClick:ft,title:`মেধা তালিকা CSV ফাইল ডাউনলোড করুন`,children:`📥 মেধা তালিকা CSV`}),(0,d.jsx)(`button`,{type:`button`,className:`btn-modern-action`,onClick:()=>ht(!0),title:`সর্বশেষ সংরক্ষিত নম্বর থেকে ফলাফল রিফ্রেশ করুন`,children:`🔄 রিফ্রেশ`})]})]}),(0,d.jsx)(`div`,{className:`table-responsive-wrapper`,children:(0,d.jsxs)(`table`,{className:`modern-exam-table`,children:[(0,d.jsx)(`thead`,{children:(0,d.jsxs)(`tr`,{children:[(0,d.jsx)(`th`,{style:{width:`85px`},children:K&&I&&I!==`all`&&I!==`সকল বিভাগ`?`${I} মেধা`:`মেধা স্থান`}),(0,d.jsx)(`th`,{style:{width:`60px`},children:`রোল`}),(0,d.jsx)(`th`,{children:`Student ID`}),(0,d.jsx)(`th`,{children:`শিক্ষার্থীর নাম`}),(0,d.jsx)(`th`,{children:`বিভাগ/গ্রুপ`}),(0,d.jsx)(`th`,{children:`মোট নম্বর`}),(0,d.jsx)(`th`,{children:`শতকরা`}),(0,d.jsx)(`th`,{children:`GPA`}),(0,d.jsx)(`th`,{children:`লেটার গ্রেড`}),(0,d.jsx)(`th`,{children:`ফলাফল`}),(0,d.jsx)(`th`,{children:`অকৃতকার্য বিষয়`})]})}),(0,d.jsxs)(`tbody`,{children:[_t.map(e=>{let n=e.display_merit||e.dept_merit||e.merit;return(0,d.jsxs)(`tr`,{children:[(0,d.jsx)(`td`,{children:(0,d.jsx)(`b`,{className:`merit-badge ${n===1?`merit-gold`:n===2?`merit-silver`:n===3?`merit-bronze`:``}`,children:t(n)})}),(0,d.jsx)(`td`,{children:(0,d.jsx)(`span`,{className:`roll-pill`,children:t(e.roll_no||`—`)})}),(0,d.jsx)(`td`,{children:(0,d.jsx)(`span`,{className:`code-pill`,children:e.student_id})}),(0,d.jsx)(`td`,{children:(0,d.jsx)(`b`,{children:e.name_bn})}),(0,d.jsx)(`td`,{children:(0,d.jsx)(`span`,{className:`sub-tag-compulsory`,children:e.department||`সাধারণ`})}),(0,d.jsxs)(`td`,{children:[(0,d.jsx)(`b`,{children:e.total_marks}),` `,(0,d.jsxs)(`small`,{className:`text-muted`,children:[`/ `,e.total_full_marks]})]}),(0,d.jsxs)(`td`,{children:[e.percentage,`%`]}),(0,d.jsx)(`td`,{children:(0,d.jsx)(`b`,{style:{fontSize:`15px`,color:`#0b8050`},children:e.gpa})}),(0,d.jsx)(`td`,{children:(0,d.jsx)(`span`,{className:`grade-pill grade-pass`,children:e.final_grade})}),(0,d.jsx)(`td`,{children:(0,d.jsx)(`span`,{className:`status-pill status-active`,children:e.result_status})}),(0,d.jsx)(`td`,{children:e.failed_subjects&&e.failed_subjects.length>0?(0,d.jsx)(`span`,{className:`tab-fail-cell`,style:{padding:`2px 6px`,borderRadius:`4px`},children:e.failed_subjects.join(`, `)}):(0,d.jsx)(`span`,{className:`text-muted`,children:`সব পাস`})})]},e.id||e.student_id)}),!_t.length&&(0,d.jsx)(`tr`,{children:(0,d.jsx)(`td`,{colSpan:`11`,className:`empty-table-cell`,children:`মেধা তালিকায় প্রদর্শনের মতো কোনো উত্তীর্ণ শিক্ষার্থী পাওয়া যায়নি।`})})]})]})}),(0,d.jsxs)(`div`,{style:{display:`grid`,gridTemplateColumns:`repeat(4, 1fr)`,gap:`16px`,padding:`24px 20px 16px 20px`,borderTop:`1px solid #e2e8f0`,marginTop:`16px`,textAlign:`center`,background:`#fafafa`},children:[(0,d.jsxs)(`div`,{children:[(0,d.jsx)(`div`,{style:{borderTop:`1px dashed #94a3b8`,width:`80%`,margin:`0 auto 6px auto`}}),(0,d.jsx)(`div`,{style:{fontSize:`12px`,fontWeight:600,color:`#334155`},children:`প্রস্তুতকারীর স্বাক্ষর`})]}),(0,d.jsxs)(`div`,{children:[(0,d.jsx)(`div`,{style:{borderTop:`1px dashed #94a3b8`,width:`80%`,margin:`0 auto 6px auto`}}),(0,d.jsx)(`div`,{style:{fontSize:`12px`,fontWeight:600,color:`#334155`},children:`শ্রেণি শিক্ষকের স্বাক্ষর`})]}),(0,d.jsxs)(`div`,{children:[(0,d.jsx)(`div`,{style:{borderTop:`1px dashed #94a3b8`,width:`80%`,margin:`0 auto 6px auto`}}),(0,d.jsx)(`div`,{style:{fontSize:`12px`,fontWeight:600,color:`#334155`},children:`পরীক্ষা কমিটির আহ্বায়কের স্বাক্ষর`})]}),(0,d.jsxs)(`div`,{children:[(0,d.jsx)(`div`,{style:{borderTop:`1px dashed #94a3b8`,width:`80%`,margin:`0 auto 6px auto`}}),(0,d.jsx)(`div`,{style:{fontSize:`12px`,fontWeight:600,color:`#334155`},children:`প্রধান শিক্ষকের স্বাক্ষর ও সিলমোহর`})]})]})]}),b===`failed_list`&&(0,d.jsxs)(`div`,{className:`exam-card-table`,children:[(0,d.jsxs)(`div`,{className:`card-header-styled`,children:[(0,d.jsxs)(`div`,{children:[(0,d.jsx)(`span`,{className:`card-badge`,style:{background:`#fee2e2`,color:`#991b1b`,border:`1px solid #fecaca`},children:K&&I&&I!==`all`&&I!==`সকল বিভাগ`?`${I} অকৃতকার্য তালিকা`:`অকৃতকার্য শিক্ষার্থী তালিকা`}),(0,d.jsxs)(`h3`,{children:[`⚠️ অকৃতকার্য শিক্ষার্থীর তালিকা — শ্রেণি `,t(P),` `,K&&I&&I!==`all`&&I!==`সকল বিভাগ`?`(${I} — মোট ${t(Ct.length)} জন)`:`(মোট ${t(Ct.length)} জন)`,` (`,q?q.name_bn:`পরীক্ষা`,`)`]})]}),(0,d.jsxs)(`div`,{className:`table-action-group`,children:[(0,d.jsx)(`button`,{type:`button`,className:`btn-modern-primary`,style:{background:`#b91c1c`,color:`#fff`,borderColor:`#b91c1c`,fontWeight:700},onClick:lt,title:`অকৃতকার্য শিক্ষার্থীদের তালিকা অফিশিয়াল PDF ফরম্যাটে ডাউনলোড করুন`,children:`📥 অকৃতকার্য তালিকা PDF ডাউনলোড`}),(0,d.jsx)(`button`,{type:`button`,className:`btn-modern-secondary`,onClick:lt,title:`বিভাগভিত্তিক অকৃতকার্য শিক্ষার্থীদের তালিকা অফিশিয়াল ফরম্যাটে প্রিন্ট করুন`,children:`🖨️ অকৃতকার্য তালিকা প্রিন্ট`}),(0,d.jsx)(`button`,{type:`button`,className:`btn-modern-action`,style:{background:`#0284c7`,color:`#fff`,borderColor:`#0284c7`,fontWeight:600},onClick:ut,title:`অকৃতকার্য শিক্ষার্থীদের তালিকা CSV ফাইল ডাউনলোড করুন`,children:`📥 অকৃতকার্য তালিকা CSV`}),(0,d.jsx)(`button`,{type:`button`,className:`btn-modern-action`,onClick:()=>ht(!0),title:`সর্বশেষ সংরক্ষিত নম্বর থেকে ফলাফল রিফ্রেশ করুন`,children:`🔄 রিফ্রেশ`})]})]}),(0,d.jsxs)(`div`,{style:{display:`flex`,gap:`8px`,flexWrap:`wrap`,padding:`12px 16px`,background:`#f8fafc`,borderBottom:`1px solid #e2e8f0`},children:[(0,d.jsxs)(`div`,{style:{flex:`1 1 110px`,background:`#fff`,border:`1px solid #e2e8f0`,borderRadius:`8px`,padding:`8px 10px`,textAlign:`center`},children:[(0,d.jsx)(`div`,{style:{fontSize:`11px`,color:`#64748b`,fontWeight:600},children:`মোট পরীক্ষার্থী`}),(0,d.jsxs)(`div`,{style:{fontSize:`17px`,fontWeight:800,color:`#0f172a`},children:[t(Z.length),` জন`]})]}),(0,d.jsxs)(`div`,{style:{flex:`1 1 125px`,background:`#fef2f2`,border:`1px solid #fecaca`,borderRadius:`8px`,padding:`8px 10px`,textAlign:`center`},children:[(0,d.jsx)(`div`,{style:{fontSize:`11px`,color:`#991b1b`,fontWeight:600},children:`মোট অকৃতকার্য (উপস্থিত)`}),(0,d.jsxs)(`div`,{style:{fontSize:`17px`,fontWeight:800,color:`#dc2626`},children:[t(Ct.length),` জন`]})]}),(0,d.jsxs)(`div`,{style:{flex:`1 1 95px`,background:`#fff`,border:`1px solid #e2e8f0`,borderRadius:`8px`,padding:`8px 10px`,textAlign:`center`},children:[(0,d.jsx)(`div`,{style:{fontSize:`11px`,color:`#64748b`,fontWeight:600},children:`অকৃতকার্যের হার`}),(0,d.jsxs)(`div`,{style:{fontSize:`17px`,fontWeight:800,color:`#b91c1c`},children:[t(Z.length?(Ct.length/Z.length*100).toFixed(1):`0`),`%`]})]}),[{key:`1`,label:`১ বিষয়ে ফেল`,val:Q.c1,color:`#d97706`},{key:`2`,label:`২ বিষয়ে ফেল`,val:Q.c2,color:`#ea580c`},{key:`3`,label:`৩ বিষয়ে ফেল`,val:Q.c3,color:`#dc2626`},{key:`4`,label:`৪ বিষয়ে ফেল`,val:Q.c4,color:`#b91c1c`},{key:`5`,label:`৫ বিষয়ে ফেল`,val:Q.c5,color:`#991b1b`}].map(e=>(0,d.jsxs)(`div`,{onClick:()=>Ce(e.key),style:{flex:`1 1 90px`,background:Se===e.key?`#fff7ed`:`#fff`,border:Se===e.key?`2px solid ${e.color}`:`1px solid #e2e8f0`,borderRadius:`8px`,padding:`8px 8px`,textAlign:`center`,cursor:`pointer`},title:`${e.label} ফিল্টার করতে ক্লিক করুন`,children:[(0,d.jsx)(`div`,{style:{fontSize:`11px`,color:`#64748b`,fontWeight:600},children:e.label}),(0,d.jsxs)(`div`,{style:{fontSize:`17px`,fontWeight:800,color:e.color},children:[t(e.val),` জন`]})]},e.key)),(0,d.jsxs)(`div`,{onClick:()=>Ce(`all_absent`),style:{flex:`1 1 130px`,background:Se===`all_absent`?`#f1f5f9`:`#f8fafc`,border:Se===`all_absent`?`2px solid #475569`:`1px solid #cbd5e1`,borderRadius:`8px`,padding:`8px 10px`,textAlign:`center`,cursor:`pointer`},title:`সকল বিষয়ে অনুপস্থিত আলাদা তালিকা দেখুন`,children:[(0,d.jsx)(`div`,{style:{fontSize:`11px`,color:`#475569`,fontWeight:700},children:`সকল বিষয়ে অনুপস্থিত (আলাদা)`}),(0,d.jsxs)(`div`,{style:{fontSize:`17px`,fontWeight:800,color:`#334155`},children:[t(Q.cAllAbsent),` জন`]})]})]}),(0,d.jsxs)(`div`,{style:{display:`flex`,flexDirection:`column`,gap:`8px`,padding:`10px 16px`,background:`#fff`,borderBottom:`1px solid #f1f5f9`},children:[(0,d.jsxs)(`div`,{style:{display:`flex`,gap:`10px`,alignItems:`center`,justifyContent:`space-between`,flexWrap:`wrap`},children:[(0,d.jsxs)(`div`,{style:{display:`flex`,gap:`8px`,alignItems:`center`,flexWrap:`wrap`},children:[(0,d.jsx)(`span`,{style:{fontSize:`12px`,fontWeight:600,color:`#475569`},children:`🔍 ফিল্টার:`}),(0,d.jsxs)(`select`,{value:Se,onChange:e=>Ce(e.target.value),style:{padding:`5px 10px`,borderRadius:`6px`,border:`1px solid #cbd5e1`,fontSize:`12px`,fontWeight:600},children:[(0,d.jsxs)(`option`,{value:`all`,children:[`সকল অকৃতকার্য (অনুপস্থিত বাদে — `,t(Ct.length),` জন)`]}),(0,d.jsxs)(`option`,{value:`1`,children:[`১ বিষয়ে অকৃতকার্য (`,t(Q.c1),` জন)`]}),(0,d.jsxs)(`option`,{value:`2`,children:[`২ বিষয়ে অকৃতকার্য (`,t(Q.c2),` জন)`]}),(0,d.jsxs)(`option`,{value:`3`,children:[`৩ বিষয়ে অকৃতকার্য (`,t(Q.c3),` জন)`]}),(0,d.jsxs)(`option`,{value:`4`,children:[`৪ বিষয়ে অকৃতকার্য (`,t(Q.c4),` জন)`]}),(0,d.jsxs)(`option`,{value:`5`,children:[`৫ বিষয়ে অকৃতকার্য (`,t(Q.c5),` জন)`]}),(0,d.jsxs)(`option`,{value:`6+`,children:[`৬ বা ততোধিক বিষয়ে অকৃতকার্য (`,t(Q.c6Plus),` জন)`]}),(0,d.jsxs)(`option`,{value:`all_absent`,children:[`🚫 সকল বিষয়ে অনুপস্থিত (`,t(Q.cAllAbsent),` জন)`]})]}),(0,d.jsx)(`span`,{style:{fontSize:`11px`,color:`#0369a1`,background:`#f0f9ff`,padding:`3px 8px`,borderRadius:`6px`,border:`1px solid #bae6fd`},children:Se===`all_absent`?`রোল ক্রমানুসারে বিন্যস্ত`:`মোট নাম্বারের ভিত্তিতে (সর্বোচ্চ থেকে সর্বনিম্ন)`})]}),(0,d.jsxs)(`div`,{style:{fontSize:`12px`,color:`#64748b`},children:[`প্রদর্শিত হচ্ছে: `,(0,d.jsx)(`b`,{children:t(Tt.length)}),` জন`]})]}),(0,d.jsxs)(`div`,{style:{display:`flex`,gap:`6px`,alignItems:`center`,flexWrap:`wrap`,paddingTop:`4px`},children:[(0,d.jsx)(`span`,{style:{fontSize:`11.5px`,fontWeight:700,color:`#334155`,marginRight:`4px`},children:`🖨️ আলাদা প্রিন্ট / PDF:`}),[`1`,`2`,`3`,`4`,`5`].map(e=>{let n=Q[`c${e}`]||0;return(0,d.jsxs)(`button`,{type:`button`,className:`btn-modern-action`,disabled:n===0,onClick:()=>lt(e),style:{fontSize:`11.5px`,padding:`4px 10px`,background:n>0?`#fff1f2`:`#f8fafc`,color:n>0?`#991b1b`:`#94a3b8`,border:`1px solid ${n>0?`#fda4af`:`#e2e8f0`}`,fontWeight:700,opacity:n>0?1:.65},title:`${t(e)} বিষয়ে অকৃতকার্য শিক্ষার্থীদের তালিকা মোট নাম্বারের ভিত্তিতে আলাদা প্রিন্ট/PDF করুন`,children:[`🖨️ `,t(e),` বিষয় PDF (`,t(n),`)`]},e)}),(0,d.jsxs)(`button`,{type:`button`,className:`btn-modern-action`,disabled:Q.cAllAbsent===0,onClick:()=>lt(`all_absent`),style:{fontSize:`11.5px`,padding:`4px 10px`,background:Q.cAllAbsent>0?`#f1f5f9`:`#f8fafc`,color:Q.cAllAbsent>0?`#1e293b`:`#94a3b8`,border:`1px solid ${Q.cAllAbsent>0?`#94a3b8`:`#e2e8f0`}`,fontWeight:700,opacity:Q.cAllAbsent>0?1:.65},title:`সকল বিষয়ে অনুপস্থিত শিক্ষার্থীদের আলাদা তালিকা প্রিন্ট/PDF করুন`,children:[`🚫 সকল বিষয়ে অনুপস্থিত PDF (`,t(Q.cAllAbsent),`)`]})]})]}),(0,d.jsx)(`div`,{className:`table-responsive-wrapper`,children:(0,d.jsxs)(`table`,{className:`modern-exam-table`,children:[(0,d.jsx)(`thead`,{children:(0,d.jsxs)(`tr`,{children:[(0,d.jsx)(`th`,{style:{width:`58px`},children:`সিরিয়াল`}),(0,d.jsx)(`th`,{style:{width:`55px`},children:`রোল`}),(0,d.jsx)(`th`,{style:{width:`90px`},children:`Student ID`}),(0,d.jsx)(`th`,{children:`শিক্ষার্থীর নাম`}),(0,d.jsx)(`th`,{children:`বিভাগ/গ্রুপ`}),(0,d.jsx)(`th`,{style:{width:`85px`},children:`ফেল সংখ্যা`}),(0,d.jsx)(`th`,{style:{minWidth:`220px`},children:`অকৃতকার্য বিষয় ও বিবরণ`}),(0,d.jsx)(`th`,{style:{width:`80px`},children:`মোট নম্বর`}),(0,d.jsx)(`th`,{style:{width:`60px`},children:`GPA`}),(0,d.jsx)(`th`,{style:{width:`60px`},children:`গ্রেড`}),(0,d.jsx)(`th`,{children:`অভিভাবকের ফোন`})]})}),(0,d.jsxs)(`tbody`,{children:[(()=>{let e=null;return Tt.map((n,r)=>{let i=bt(n),a=vt(n),o=n._fail_count_val||xt(n),s=i||[`1`,`2`,`3`,`4`,`5`].includes(Se)?r+1:n.tier_serial||r+1,c=n.student?.guardian_phone||n.student?.phone||n.guardian_phone||``,l=Se===`all`&&!i&&o!==e;return Se===`all`&&!i&&(e=o),(0,d.jsxs)(u.Fragment,{children:[l&&(0,d.jsx)(`tr`,{style:{background:`#fef2f2`},children:(0,d.jsxs)(`td`,{colSpan:`11`,style:{textAlign:`left`,padding:`7px 12px`,fontWeight:800,color:`#991b1b`,fontSize:`12.5px`,borderBottom:`1px solid #fecaca`},children:[`📌 `,t(o),` বিষয়ে অকৃতকার্য তালিকা (মোট নাম্বারের ভিত্তিতে সিরিয়াল ১ থেকে শুরু)`]})}),(0,d.jsxs)(`tr`,{children:[(0,d.jsx)(`td`,{children:(0,d.jsx)(`span`,{style:{fontWeight:800,color:`#0f172a`},children:t(s)})}),(0,d.jsx)(`td`,{children:(0,d.jsx)(`span`,{className:`roll-pill`,children:t(n.roll_no||`—`)})}),(0,d.jsx)(`td`,{children:(0,d.jsx)(`span`,{className:`code-pill`,children:n.student_id})}),(0,d.jsx)(`td`,{children:(0,d.jsx)(`b`,{children:n.name_bn})}),(0,d.jsx)(`td`,{children:(0,d.jsx)(`span`,{className:`sub-tag-compulsory`,children:n.department||`সাধারণ`})}),(0,d.jsx)(`td`,{children:(0,d.jsx)(`span`,{style:{display:`inline-block`,padding:`2px 8px`,borderRadius:`12px`,fontSize:`11px`,fontWeight:700,background:i?`#e2e8f0`:`#fee2e2`,color:i?`#334155`:`#991b1b`,border:`1px solid ${i?`#cbd5e1`:`#fecaca`}`},children:i?`সকল অনুপস্থিত`:`${t(o)}টি বিষয়`})}),(0,d.jsx)(`td`,{children:i?(0,d.jsx)(`span`,{style:{fontSize:`11.5px`,background:`#f1f5f9`,border:`1px solid #cbd5e1`,borderRadius:`4px`,padding:`3px 8px`,color:`#334155`,fontWeight:700},children:`🚫 সকল বিষয়ে অনুপস্থিত`}):a.length>0?(0,d.jsx)(`div`,{style:{display:`flex`,flexDirection:`column`,gap:`4px`},children:a.map((e,t)=>(0,d.jsxs)(`div`,{style:{fontSize:`11px`,background:`#fef2f2`,border:`1px solid #fecaca`,borderRadius:`4px`,padding:`3px 6px`,color:`#991b1b`,textAlign:`left`},children:[(0,d.jsx)(`b`,{children:e.name}),` `,e.total!==``&&(0,d.jsxs)(`span`,{style:{color:`#b91c1c`,fontWeight:600},children:[`(`,e.total,` নম্বর, `,e.grade,`)`]}),e.reason&&(0,d.jsx)(`small`,{style:{display:`block`,color:`#7f1d1d`},children:e.reason})]},t))}):(0,d.jsx)(`span`,{className:`tab-fail-cell`,style:{padding:`2px 6px`,borderRadius:`4px`},children:n.failed_subjects&&n.failed_subjects.length?n.failed_subjects.join(`, `):`সকল বিষয়`})}),(0,d.jsxs)(`td`,{children:[(0,d.jsx)(`b`,{children:n.total_marks}),` `,(0,d.jsxs)(`small`,{className:`text-muted`,children:[`/ `,n.total_full_marks]})]}),(0,d.jsx)(`td`,{children:(0,d.jsx)(`b`,{style:{fontSize:`15px`,color:i?`#475569`:`#dc2626`},children:n.gpa})}),(0,d.jsx)(`td`,{children:(0,d.jsx)(`span`,{className:`grade-pill grade-fail`,children:n.final_grade||`F`})}),(0,d.jsx)(`td`,{children:c?(0,d.jsxs)(`a`,{href:`tel:${c}`,style:{color:`#0369a1`,textDecoration:`none`,fontWeight:600,fontSize:`12px`},children:[`📞 `,c]}):(0,d.jsx)(`span`,{className:`text-muted`,children:`—`})})]})]},n.id||n.student_id)})})(),!Ct.length&&!St.length&&(0,d.jsx)(`tr`,{children:(0,d.jsxs)(`td`,{colSpan:`11`,className:`empty-table-cell`,style:{padding:`32px 16px`,background:`#f0fdf4`,color:`#166534`},children:[(0,d.jsx)(`div`,{style:{fontSize:`24px`,marginBottom:`8px`},children:`🎉`}),(0,d.jsx)(`b`,{children:`অভিনন্দন! নির্বাচিত শ্রেণি ও বিভাগে কোনো অকৃতকার্য শিক্ষার্থী নেই।`}),(0,d.jsx)(`div`,{style:{fontSize:`12px`,color:`#15803d`,marginTop:`4px`},children:`শতভাগ (১০০%) শিক্ষার্থী সফলভাবে উত্তীর্ণ হয়েছে।`})]})}),(Ct.length>0||St.length>0)&&!Tt.length&&(0,d.jsx)(`tr`,{children:(0,d.jsx)(`td`,{colSpan:`11`,className:`empty-table-cell`,children:Se===`all_absent`?`নির্বাচিত শ্রেণি ও বিভাগে সকল বিষয়ে অনুপস্থিত কোনো শিক্ষার্থী নেই।`:`নির্বাচিত ফিল্টারে কোনো অকৃতকার্য শিক্ষার্থী পাওয়া যায়নি।`})})]})]})}),St.length>0&&Se!==`all_absent`&&(0,d.jsxs)(`div`,{style:{margin:`18px 16px 8px 16px`,border:`1px solid #cbd5e1`,borderRadius:`10px`,overflow:`hidden`,background:`#f8fafc`},children:[(0,d.jsxs)(`div`,{style:{display:`flex`,justifyContent:`space-between`,alignItems:`center`,flexWrap:`wrap`,gap:`8px`,padding:`10px 14px`,background:`#e2e8f0`,borderBottom:`1px solid #cbd5e1`},children:[(0,d.jsxs)(`div`,{children:[(0,d.jsxs)(`h4`,{style:{margin:0,fontSize:`14px`,color:`#1e293b`,fontWeight:800},children:[`🚫 সকল বিষয়ে অনুপস্থিত শিক্ষার্থী (`,t(St.length),` জন) — অকৃতকার্য তালিকা থেকে আলাদা`]}),(0,d.jsx)(`small`,{style:{color:`#475569`},children:`কোনো বিষয়ের পরীক্ষায় অংশগ্রহণ না করায় এদের মূল অকৃতকার্য তালিকা থেকে পৃথক রাখা হয়েছে।`})]}),(0,d.jsx)(`button`,{type:`button`,className:`btn-modern-secondary`,onClick:()=>lt(`all_absent`),style:{fontSize:`12px`,padding:`5px 12px`,fontWeight:700},children:`🖨️ অনুপস্থিত তালিকা PDF / প্রিন্ট`})]}),(0,d.jsx)(`div`,{className:`table-responsive-wrapper`,children:(0,d.jsxs)(`table`,{className:`modern-exam-table`,style:{marginBottom:0},children:[(0,d.jsx)(`thead`,{children:(0,d.jsxs)(`tr`,{children:[(0,d.jsx)(`th`,{style:{width:`45px`},children:`ক্র.`}),(0,d.jsx)(`th`,{style:{width:`55px`},children:`রোল`}),(0,d.jsx)(`th`,{style:{width:`95px`},children:`Student ID`}),(0,d.jsx)(`th`,{children:`শিক্ষার্থীর নাম`}),(0,d.jsx)(`th`,{children:`বিভাগ/গ্রুপ`}),(0,d.jsx)(`th`,{children:`অবস্থা`}),(0,d.jsx)(`th`,{children:`মোট নম্বর`}),(0,d.jsx)(`th`,{children:`অভিভাবকের ফোন`})]})}),(0,d.jsx)(`tbody`,{children:St.map((e,n)=>{let r=e.student?.guardian_phone||e.student?.phone||e.guardian_phone||``;return(0,d.jsxs)(`tr`,{children:[(0,d.jsx)(`td`,{children:(0,d.jsx)(`span`,{className:`text-muted`,children:t(n+1)})}),(0,d.jsx)(`td`,{children:(0,d.jsx)(`span`,{className:`roll-pill`,children:t(e.roll_no||`—`)})}),(0,d.jsx)(`td`,{children:(0,d.jsx)(`span`,{className:`code-pill`,children:e.student_id})}),(0,d.jsx)(`td`,{children:(0,d.jsx)(`b`,{children:e.name_bn})}),(0,d.jsx)(`td`,{children:(0,d.jsx)(`span`,{className:`sub-tag-compulsory`,children:e.department||`সাধারণ`})}),(0,d.jsx)(`td`,{children:(0,d.jsx)(`span`,{style:{display:`inline-block`,padding:`2px 8px`,borderRadius:`10px`,background:`#e2e8f0`,color:`#334155`,fontWeight:700,fontSize:`11px`},children:`সকল বিষয়ে অনুপস্থিত`})}),(0,d.jsx)(`td`,{children:(0,d.jsx)(`b`,{children:t(e.total_marks||0)})}),(0,d.jsx)(`td`,{children:r?(0,d.jsx)(`a`,{href:`tel:${r}`,style:{color:`#0369a1`,fontWeight:600},children:r}):(0,d.jsx)(`span`,{className:`text-muted`,children:`—`})})]},e.id||e.student_id)})})]})})]}),(0,d.jsxs)(`div`,{style:{display:`grid`,gridTemplateColumns:`repeat(4, 1fr)`,gap:`16px`,padding:`24px 20px 16px 20px`,borderTop:`1px solid #fee2e2`,marginTop:`16px`,textAlign:`center`,background:`#fef2f2`},children:[(0,d.jsxs)(`div`,{children:[(0,d.jsx)(`div`,{style:{borderTop:`1px dashed #b91c1c`,width:`80%`,margin:`0 auto 6px auto`}}),(0,d.jsx)(`div`,{style:{fontSize:`12px`,fontWeight:600,color:`#991b1b`},children:`প্রস্তুতকারীর স্বাক্ষর`})]}),(0,d.jsxs)(`div`,{children:[(0,d.jsx)(`div`,{style:{borderTop:`1px dashed #b91c1c`,width:`80%`,margin:`0 auto 6px auto`}}),(0,d.jsx)(`div`,{style:{fontSize:`12px`,fontWeight:600,color:`#991b1b`},children:`শ্রেণি শিক্ষকের স্বাক্ষর`})]}),(0,d.jsxs)(`div`,{children:[(0,d.jsx)(`div`,{style:{borderTop:`1px dashed #b91c1c`,width:`80%`,margin:`0 auto 6px auto`}}),(0,d.jsx)(`div`,{style:{fontSize:`12px`,fontWeight:600,color:`#991b1b`},children:`পরীক্ষা কমিটির আহ্বায়কের স্বাক্ষর`})]}),(0,d.jsxs)(`div`,{children:[(0,d.jsx)(`div`,{style:{borderTop:`1px dashed #b91c1c`,width:`80%`,margin:`0 auto 6px auto`}}),(0,d.jsx)(`div`,{style:{fontSize:`12px`,fontWeight:600,color:`#991b1b`},children:`প্রধান শিক্ষকের স্বাক্ষর ও সিলমোহর`})]})]})]}),b===`tabulation`&&(0,d.jsxs)(`div`,{className:`exam-card-table tabulation-legal-print-card`,children:[(0,d.jsx)(`style`,{children:`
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
          `}),(0,d.jsxs)(`div`,{className:`card-header-styled`,children:[(0,d.jsxs)(`div`,{children:[(0,d.jsx)(`span`,{className:`card-badge`,children:`মাস্টার ট্যাবুলেশন শিট`}),(0,d.jsxs)(`h3`,{children:[`📋 মাস্টার ট্যাবুলেশন শিট — শ্রেণি `,t(P),` (`,q?q.name_bn:`পরীক্ষা`,`)`]})]}),(0,d.jsxs)(`div`,{className:`table-action-group`,children:[(0,d.jsx)(`button`,{type:`button`,className:`btn-modern-action`,style:{background:`#0284c7`,color:`#fff`,borderColor:`#0284c7`,fontWeight:600},onClick:st,title:`শ্রেণির সকল বিষয়ের মাস্টার ট্যাবুলেশন শিট CSV ফাইল ডাউনলোড করুন`,children:`📥 মাস্টার শিট CSV`}),(0,d.jsxs)(`label`,{className:`btn-modern-action`,style:{background:`#059669`,color:`#fff`,borderColor:`#059669`,fontWeight:600,cursor:`pointer`,display:`inline-flex`,alignItems:`center`,gap:`5px`},title:`সকল বিষয়ের মার্কস পূরণকৃত CSV আপলোড করে মাস্টার শিট হালনাগাদ করুন`,children:[`📤 মাস্টার শিট CSV আপলোড`,(0,d.jsx)(`input`,{type:`file`,accept:`.csv,text/csv`,style:{display:`none`},onChange:pt})]}),(0,d.jsx)(`button`,{type:`button`,className:`btn-modern-action`,onClick:()=>ht(!0),title:`সর্বশেষ সংরক্ষিত নম্বর থেকে ফলাফল রিফ্রেশ করুন`,children:`🔄 রিফ্রেশ`}),(0,d.jsx)(`button`,{type:`button`,className:`btn-modern-primary`,style:{background:`#0284c7`,color:`#fff`,borderColor:`#0284c7`,fontWeight:700},onClick:ct,title:`ট্যাবুলেশন শিট সরাসরি PDF ডাউনলোড ও সংরক্ষণ করুন (Legal Landscape)`,children:`📥 ট্যাবুলেশন শিট PDF ডাউনলোড`}),(0,d.jsx)(`button`,{type:`button`,className:`btn-modern-primary`,style:{background:`#047857`,color:`#fff`,borderColor:`#047857`,fontWeight:700},onClick:ct,title:`Legal Landscape (লিগ্যাল পেজ ল্যান্ডস্কেপ) সাইজে প্রিন্ট করুন`,children:`🖨️ প্রিন্ট মাস্টার শিট (Legal Landscape)`})]})]}),(0,d.jsx)(`div`,{style:{padding:`8px 16px`,background:`#eff6ff`,border:`1px solid #bfdbfe`,borderRadius:`8px`,marginBottom:`12px`,fontSize:`13px`,color:`#1e3a8a`,display:`flex`,alignItems:`center`,gap:`8px`},children:K?(0,d.jsxs)(`span`,{children:[`📌 `,(0,d.jsx)(`b`,{children:`৯ম ও ১০ম শ্রেণি বোর্ড গ্রেডিং নিয়ম:`}),` বাংলা (১ম ও ২য় পত্র মিলিয়ে ২০০ নম্বরে CQ পাস ৪৬, MCQ পাস ২০, মোট পাস ৬৬) এবং ইংরেজি (১ম ও ২য় পত্র মিলিয়ে ২০০ নম্বরে মোট পাস ৬৬)। উভয় পত্রের সমন্বিত নম্বরের ভিত্তিতে গ্রেড ও জিপিএ নির্ধারিত।`]}):(0,d.jsxs)(`span`,{children:[`📌 `,(0,d.jsx)(`b`,{children:`৬ষ্ঠ - ৮ম শ্রেণি বোর্ড গ্রেডিং নিয়ম:`}),` ৬ষ্ঠ থেকে ৮ম শ্রেণিতে CQ ও MCQ-তে আলাদা পাস নেই — ১০০ নম্বরের বিষয়ে মোট ৩৩ এবং বাংলা (১ম ১০০ + ২য় ৫০ [সৃজনশীল ৩৫ + MCQ ১৫] = ১৫০) ও ইংরেজি (১ম ১০০ + ২য় ৫০ = ১৫০) বিষয়ে উভয় পত্র মিলিয়ে মোট ৫০ পেলেই পাস।`]})}),(0,d.jsx)(`div`,{className:`tabulation-matrix-container`,children:(0,d.jsxs)(`table`,{className:`tabulation-table`,children:[(0,d.jsxs)(`thead`,{children:[(0,d.jsxs)(`tr`,{children:[(0,d.jsx)(`th`,{rowSpan:`2`,style:{width:`50px`},children:`রোল`}),(0,d.jsx)(`th`,{rowSpan:`2`,style:{minWidth:`150px`},children:`শিক্ষার্থীর নাম`}),Xe.map(e=>(0,d.jsx)(`th`,{colSpan:`4`,className:`tab-sub-head`,children:e.headerTitle},e.code)),(0,d.jsx)(`th`,{rowSpan:`2`,children:`সর্বমোট`}),(0,d.jsx)(`th`,{rowSpan:`2`,children:`GPA`}),(0,d.jsx)(`th`,{rowSpan:`2`,children:`গ্রেড`}),(0,d.jsx)(`th`,{rowSpan:`2`,children:`ফলাফল`})]}),(0,d.jsx)(`tr`,{children:Xe.map(e=>(0,d.jsxs)(u.Fragment,{children:[(0,d.jsx)(`th`,{className:`tab-sub-col`,children:`CQ`}),(0,d.jsx)(`th`,{className:`tab-sub-col`,children:`MCQ`}),(0,d.jsx)(`th`,{className:`tab-sub-col`,children:`Prac`}),(0,d.jsx)(`th`,{className:`tab-sub-col`,children:`মোট`})]},`${e.code}-heads`))})]}),(0,d.jsxs)(`tbody`,{children:[gt.map(e=>(0,d.jsxs)(`tr`,{children:[(0,d.jsx)(`td`,{children:(0,d.jsx)(`span`,{className:`roll-pill`,children:t(e.roll_no)})}),(0,d.jsx)(`td`,{style:{textAlign:`left`},children:(0,d.jsx)(`b`,{children:e.name_bn})}),Xe.map(t=>{let n=Ze(e,t);if(!n)return(0,d.jsxs)(u.Fragment,{children:[(0,d.jsx)(`td`,{className:`text-muted tab-sub-col`,children:`—`}),(0,d.jsx)(`td`,{className:`text-muted tab-sub-col`,children:`—`}),(0,d.jsx)(`td`,{className:`text-muted tab-sub-col`,children:`—`}),(0,d.jsx)(`td`,{className:`text-muted tab-sub-col`,children:`—`})]},`${e.id}-${t.code}-na`);let r=null;return t.isMerged&&(String(n.code)===`111`?r=(0,d.jsx)(`span`,{style:{fontSize:`9px`,color:`#047857`,display:`block`,fontWeight:600},children:`ইসলাম`}):String(n.code)===`112`?r=(0,d.jsx)(`span`,{style:{fontSize:`9px`,color:`#b45309`,display:`block`,fontWeight:600},children:`হিন্দু`}):String(n.code)===`126`?r=(0,d.jsx)(`span`,{style:{fontSize:`9px`,color:`#1d4ed8`,display:`block`,fontWeight:600},children:`উ: গণিত`}):String(n.code)===`134`?r=(0,d.jsx)(`span`,{style:{fontSize:`9px`,color:`#15803d`,display:`block`,fontWeight:600},children:`কৃষি`}):String(n.code)===`151`&&(r=(0,d.jsx)(`span`,{style:{fontSize:`9px`,color:`#be185d`,display:`block`,fontWeight:600},children:`গার্হস্থ্য`}))),(0,d.jsxs)(u.Fragment,{children:[(0,d.jsx)(`td`,{className:`tab-sub-col`,children:n.written_max>0&&n.written!==null&&n.written!==void 0?n.written:`—`}),(0,d.jsx)(`td`,{className:`tab-sub-col`,children:n.mcq_max>0&&n.mcq!==null&&n.mcq!==void 0?n.mcq:`—`}),(0,d.jsx)(`td`,{className:`tab-sub-col`,children:n.practical_max>0&&n.practical!==null&&n.practical!==void 0?n.practical:`—`}),(0,d.jsxs)(`td`,{className:`tab-sub-col ${n.is_pass?`tab-pass-cell`:`tab-fail-cell`}`,title:n.is_combined?`${n.combined_title}: মোট প্রাপ্ত ${n.combined_total}, গ্রেড ${n.letter_grade}`:``,children:[(0,d.jsx)(`b`,{children:n.total}),(0,d.jsx)(`div`,{style:{fontSize:`10px`},children:n.letter_grade}),r]})]},`${e.id}-${t.code}`)}),(0,d.jsx)(`td`,{children:(0,d.jsx)(`b`,{children:e.total_marks})}),(0,d.jsx)(`td`,{children:(0,d.jsx)(`b`,{style:{color:e.is_pass?`#0b8050`:`#dc2626`},children:e.gpa})}),(0,d.jsx)(`td`,{children:(0,d.jsx)(`span`,{className:`grade-pill ${e.is_pass?`grade-pass`:`grade-fail`}`,children:e.final_grade})}),(0,d.jsx)(`td`,{children:(0,d.jsx)(`span`,{className:`status-pill ${e.is_pass?`status-active`:`status-completed`}`,children:e.result_status})})]},e.id||e.student_id)),!gt.length&&(0,d.jsx)(`tr`,{children:(0,d.jsx)(`td`,{colSpan:2+Xe.length*4+4,className:`empty-table-cell`,children:`ট্যাবুলেশন শিট দেখতে আগে ফলাফল প্রসেস সম্পন্ন করুন।`})})]})]})})]}),b===`marksheet`&&(0,d.jsxs)(`div`,{className:`marksheet-console-wrapper`,children:[(0,d.jsxs)(`div`,{className:`marksheet-nav-toolbar no-print`,style:{display:`flex`,flexWrap:`wrap`,gap:`10px`,alignItems:`center`,justifyContent:`space-between`,marginBottom:`14px`,background:`#f8fafc`,padding:`10px 14px`,borderRadius:`8px`,border:`1px solid #e2e8f0`},children:[(0,d.jsxs)(`div`,{className:`student-selector-box`,style:{display:`flex`,alignItems:`center`,gap:`8px`},children:[(0,d.jsx)(`label`,{style:{fontWeight:700,whiteSpace:`nowrap`,fontSize:`13px`},children:`শিক্ষার্থী নির্বাচন:`}),(0,d.jsx)(`select`,{value:pe,onChange:e=>V(Number(e.target.value)),style:{padding:`6px 12px`,borderRadius:`6px`,border:`1px solid #cbd5e1`,fontWeight:600,fontSize:`13px`,background:`#fff`},children:Z.map((e,n)=>(0,d.jsxs)(`option`,{value:n,children:[`রোল: `,t(e.roll_no),` — `,e.name_bn,` (`,e.student_id,`) — জিপিএ: `,t(e.gpa)]},e.id||n))})]}),(0,d.jsxs)(`div`,{className:`signature-type-selector-box`,style:{display:`inline-flex`,alignItems:`center`,gap:`5px`,background:`#fff`,padding:`4px 8px`,borderRadius:`6px`,border:`1px solid #cbd5e1`},children:[(0,d.jsx)(`span`,{style:{fontWeight:700,whiteSpace:`nowrap`,fontSize:`12px`,color:`#334155`},children:`✍️ স্বাক্ষর:`}),(0,d.jsxs)(`button`,{type:`button`,onClick:()=>we(`auto`),style:{padding:`3px 8px`,fontSize:`11px`,fontWeight:W===`auto`?700:500,background:W===`auto`?`#0284c7`:`#f1f5f9`,color:W===`auto`?`#fff`:`#475569`,border:`1px solid`,borderColor:W===`auto`?`#0284c7`:`#cbd5e1`,borderRadius:`4px`,cursor:`pointer`},title:`স্বয়ংক্রিয় প্রমিত নিয়ম: প্রোগ্রেস রিপোর্টে ৪টি স্বাক্ষর (প্রস্তুতকারী ও অভিভাবক উভয়ই), একাডেমিক ট্রান্সক্রিপ্টে ৩টি স্বাক্ষর (প্রস্তুতকারী)`,children:[`স্বয়ংক্রিয় (`,We?`৪টি`:`৩টি`,`)`]}),(0,d.jsx)(`button`,{type:`button`,onClick:()=>we(`both`),style:{padding:`3px 8px`,fontSize:`11px`,fontWeight:W===`both`?700:500,background:W===`both`?`#0284c7`:`#f1f5f9`,color:W===`both`?`#fff`:`#475569`,border:`1px solid`,borderColor:W===`both`?`#0284c7`:`#cbd5e1`,borderRadius:`4px`,cursor:`pointer`},title:`প্রস্তুতকারী | শ্রেণি শিক্ষক | অভিভাবক | প্রধান শিক্ষক (৪ কলাম)`,children:`৪টি স্বাক্ষর (উভয়ই)`}),(0,d.jsx)(`button`,{type:`button`,onClick:()=>we(`preparer`),style:{padding:`3px 8px`,fontSize:`11px`,fontWeight:W===`preparer`?700:500,background:W===`preparer`?`#0284c7`:`#f1f5f9`,color:W===`preparer`?`#fff`:`#475569`,border:`1px solid`,borderColor:W===`preparer`?`#0284c7`:`#cbd5e1`,borderRadius:`4px`,cursor:`pointer`},title:`প্রস্তুতকারী | শ্রেণি শিক্ষক | প্রধান শিক্ষক (৩ কলাম)`,children:`প্রস্তুতকারী (৩টি)`}),(0,d.jsx)(`button`,{type:`button`,onClick:()=>we(`guardian`),style:{padding:`3px 8px`,fontSize:`11px`,fontWeight:W===`guardian`?700:500,background:W===`guardian`?`#0284c7`:`#f1f5f9`,color:W===`guardian`?`#fff`:`#475569`,border:`1px solid`,borderColor:W===`guardian`?`#0284c7`:`#cbd5e1`,borderRadius:`4px`,cursor:`pointer`},title:`শ্রেণি শিক্ষক | অভিভাবক | প্রধান শিক্ষক (৩ কলাম)`,children:`অভিভাবক (৩টি)`})]}),(0,d.jsxs)(`div`,{className:`nav-buttons-group`,style:{display:`flex`,gap:`8px`,flexWrap:`wrap`,alignItems:`center`},children:[(0,d.jsx)(`button`,{type:`button`,className:`btn-modern-action`,onClick:()=>ht(!0),title:`সর্বশেষ সংরক্ষিত নম্বর থেকে ফলাফল রিফ্রেশ করুন`,style:{background:`#f0fdf4`,color:`#166534`,borderColor:`#bbf7d0`,fontWeight:600},children:`🔄 রিফ্রেশ`}),(0,d.jsx)(`button`,{type:`button`,className:`btn-modern-action`,disabled:pe<=0,onClick:()=>V(e=>Math.max(0,e-1)),children:`⬅ পূর্ববর্তী`}),(0,d.jsx)(`button`,{type:`button`,className:`btn-modern-action`,disabled:pe>=Z.length-1,onClick:()=>V(e=>Math.min(Z.length-1,e+1)),children:`পরবর্তী ➜`}),(0,d.jsxs)(`button`,{type:`button`,className:`btn-modern-primary`,onClick:Bt,title:`বর্তমানে নির্বাচিত একক শিক্ষার্থীর ${Ye} সরাসরি PDF ডাউনলোড ও সংরক্ষণ করুন`,style:{background:`#0284c7`,borderColor:`#0284c7`,color:`#fff`,padding:`6px 14px`,borderRadius:`6px`,fontWeight:700,fontSize:`13px`},children:[`📥 এই `,J?`ট্রান্সক্রিপ্ট`:`মার্কশিট`,` PDF ডাউনলোড`]}),(0,d.jsxs)(`button`,{type:`button`,className:`btn-modern-secondary`,onClick:Bt,title:`বর্তমানে নির্বাচিত একক শিক্ষার্থীর ${Ye} প্রিন্ট করুন (A4)`,style:{padding:`6px 14px`,borderRadius:`6px`,fontWeight:700,fontSize:`13px`},children:[`🖨️ এই `,J?`ট্রান্সক্রিপ্ট`:`প্রোগ্রেস রিপোর্ট`,` প্রিন্ট (A4)`]}),(0,d.jsxs)(`button`,{type:`button`,onClick:()=>zt(Z),title:`শ্রেণির সকল শিক্ষার্থীর ${Ye} একসাথে PDF ডাউনলোড ও সেভ করুন`,style:{background:`#0284c7`,color:`#fff`,border:`none`,padding:`6px 14px`,borderRadius:`6px`,fontWeight:800,cursor:`pointer`,fontSize:`13px`,display:`inline-flex`,alignItems:`center`,gap:`6px`,boxShadow:`0 2px 4px rgba(2, 132, 199, 0.25)`},children:[`📥 সকল `,J?`একাডেমিক ট্রান্সক্রিপ্ট`:`প্রোগ্রেস রিপোর্ট`,` PDF (`,t(Z.length),` জন)`]}),(0,d.jsxs)(`button`,{type:`button`,onClick:()=>zt(Z),title:`শ্রেণির সকল শিক্ষার্থীর ${Ye} একসাথে একের পর এক আলাদা পৃষ্ঠায় প্রিন্ট করুন`,style:{background:`#047857`,color:`#fff`,border:`none`,padding:`6px 14px`,borderRadius:`6px`,fontWeight:800,cursor:`pointer`,fontSize:`13px`,display:`inline-flex`,alignItems:`center`,gap:`6px`,boxShadow:`0 2px 4px rgba(4, 120, 87, 0.25)`},children:[`🖨️ সকল `,J?`একাডেমিক ট্রান্সক্রিপ্ট`:`প্রোগ্রেস রিপোর্ট`,` প্রিন্ট`]}),(0,d.jsxs)(`button`,{type:`button`,onClick:()=>ge(!he),title:`রোল নম্বর রেঞ্জ বা পাস/ফেল অনুসারে একাধিক প্রগ্রেস রিপোর্ট প্রিন্ট`,style:{background:he?`#334155`:`#fff`,color:he?`#fff`:`#334155`,border:`1px solid #cbd5e1`,padding:`6px 12px`,borderRadius:`6px`,fontWeight:600,cursor:`pointer`,fontSize:`12.5px`},children:[`⚙️ রোল রেঞ্জ / কাস্টম ব্যাচ `,he?`▲`:`▼`]})]})]}),he&&(0,d.jsxs)(`div`,{style:{background:`#f0fdf4`,border:`1.5px solid #059669`,borderRadius:`8px`,padding:`12px 18px`,marginBottom:`16px`,animation:`fadeIn 0.2s ease`},className:`no-print`,children:[(0,d.jsxs)(`div`,{style:{display:`flex`,justifyContent:`space-between`,alignItems:`center`,marginBottom:`10px`,borderBottom:`1px dashed #a7f3d0`,paddingBottom:`6px`},children:[(0,d.jsxs)(`b`,{style:{color:`#065f46`,fontSize:`13.5px`,display:`flex`,alignItems:`center`,gap:`6px`},children:[`📑 একাধিক শিক্ষার্থীর `,J?`একাডেমিক ট্রান্সক্রিপ্ট`:`প্রোগ্রেস রিপোর্ট`,` একসাথে প্রিন্ট অপশন (ব্যাচ প্রিন্ট)`]}),(0,d.jsxs)(`span`,{style:{fontSize:`12px`,color:`#047857`},children:[`* প্রতিটি শিক্ষার্থীর `,J?`ট্রান্সক্রিপ্ট`:`প্রোগ্রেস রিপোর্ট`,` স্বয়ংক্রিয়ভাবে আলাদা আলাদা A4 পেজে প্রিন্ট হবে`]})]}),(0,d.jsxs)(`div`,{style:{display:`flex`,flexWrap:`wrap`,gap:`16px`,alignItems:`center`},children:[(0,d.jsxs)(`label`,{style:{display:`inline-flex`,alignItems:`center`,gap:`6px`,cursor:`pointer`,fontSize:`13px`,fontWeight:600,color:`#1e293b`},children:[(0,d.jsx)(`input`,{type:`radio`,name:`batchMode`,value:`all`,checked:_e===`all`,onChange:()=>ve(`all`)}),`শ্রেণির সকল শিক্ষার্থী (`,t(Z.length),` জন)`]}),(0,d.jsxs)(`label`,{style:{display:`inline-flex`,alignItems:`center`,gap:`6px`,cursor:`pointer`,fontSize:`13px`,fontWeight:600,color:`#1e293b`},children:[(0,d.jsx)(`input`,{type:`radio`,name:`batchMode`,value:`range`,checked:_e===`range`,onChange:()=>ve(`range`)}),`রোল নম্বর রেঞ্জ:`]}),_e===`range`&&(0,d.jsxs)(`div`,{style:{display:`inline-flex`,alignItems:`center`,gap:`6px`,background:`#fff`,padding:`3px 8px`,borderRadius:`5px`,border:`1px solid #cbd5e1`},children:[(0,d.jsx)(`span`,{style:{fontSize:`12px`,color:`#64748b`},children:`রোল হতে:`}),(0,d.jsx)(`input`,{type:`number`,placeholder:`যেমন: ১`,value:ye,onChange:e=>be(e.target.value),style:{width:`65px`,padding:`3px 6px`,border:`1px solid #cbd5e1`,borderRadius:`4px`,fontSize:`12.5px`}}),(0,d.jsx)(`span`,{style:{fontSize:`12px`,color:`#64748b`},children:`পর্যন্ত:`}),(0,d.jsx)(`input`,{type:`number`,placeholder:`যেমন: ২৫`,value:U,onChange:e=>xe(e.target.value),style:{width:`65px`,padding:`3px 6px`,border:`1px solid #cbd5e1`,borderRadius:`4px`,fontSize:`12.5px`}})]}),(0,d.jsxs)(`label`,{style:{display:`inline-flex`,alignItems:`center`,gap:`6px`,cursor:`pointer`,fontSize:`13px`,fontWeight:600,color:`#1e293b`},children:[(0,d.jsx)(`input`,{type:`radio`,name:`batchMode`,value:`passed`,checked:_e===`passed`,onChange:()=>ve(`passed`)}),`শুধুমাত্র উত্তীর্ণ / পাস (`,t(Z.filter(e=>e.result_status===`উত্তীর্ণ`||e.final_grade!==`F`).length),` জন)`]}),(0,d.jsxs)(`label`,{style:{display:`inline-flex`,alignItems:`center`,gap:`6px`,cursor:`pointer`,fontSize:`13px`,fontWeight:600,color:`#1e293b`},children:[(0,d.jsx)(`input`,{type:`radio`,name:`batchMode`,value:`failed`,checked:_e===`failed`,onChange:()=>ve(`failed`)}),`অনুত্তীর্ণ / ফেল (`,t(Z.filter(e=>e.result_status!==`উত্তীর্ণ`&&e.final_grade===`F`).length),` জন)`]}),(0,d.jsxs)(`div`,{style:{display:`inline-flex`,gap:`8px`,marginLeft:`auto`},children:[(0,d.jsxs)(`button`,{type:`button`,onClick:Ht,style:{background:`#0284c7`,color:`#fff`,border:`none`,padding:`7px 16px`,borderRadius:`6px`,fontWeight:700,cursor:`pointer`,fontSize:`13px`,boxShadow:`0 2px 4px rgba(2, 132, 199, 0.25)`},title:`নির্বাচিত শিক্ষার্থীদের ${Ye} PDF হিসেবে সেভ করুন`,children:[`📥 নির্বাচিত `,J?`ট্রান্সক্রিপ্ট`:`প্রোগ্রেস রিপোর্ট`,` PDF (`,t(Vt().length),` জন)`]}),(0,d.jsx)(`button`,{type:`button`,onClick:Ht,style:{background:`#047857`,color:`#fff`,border:`none`,padding:`7px 16px`,borderRadius:`6px`,fontWeight:700,cursor:`pointer`,fontSize:`13px`,boxShadow:`0 2px 4px rgba(4, 120, 87, 0.25)`},title:`নির্বাচিত শিক্ষার্থীদের প্রগ্রেস রিপোর্ট সরাসরি প্রিন্ট করুন`,children:`🖨️ প্রিন্ট করুন`})]})]})]}),$?(0,d.jsxs)(`div`,{className:`official-marksheet-wrapper`,id:`official-academic-transcript`,children:[(0,d.jsxs)(`div`,{className:`transcript-top-content`,children:[(0,d.jsxs)(`div`,{className:`transcript-official-header`,children:[(0,d.jsx)(`h1`,{className:`transcript-school-name`,children:`মগড়া পালস্ ইউনিয়ন উচ্চ বিদ্যালয়`}),(0,d.jsx)(`div`,{className:`transcript-school-line`,children:`ডাকঘর: মগড়া, উপজেলা: কালিহাতী, জেলা: টাঙ্গাইল`}),(0,d.jsx)(`div`,{className:`transcript-school-line`,children:`স্থাপিত: ১৯৪৬`}),(0,d.jsx)(`div`,{className:`transcript-school-eiin`,children:`EIIN: 114290`})]}),(0,d.jsx)(`div`,{className:`marksheet-exam-title-badge`,children:(0,d.jsx)(`span`,{children:Je})}),(0,d.jsxs)(`div`,{className:`marksheet-top-info-grid`,children:[(0,d.jsxs)(`div`,{className:`marksheet-student-card`,children:[(0,d.jsxs)(`div`,{className:`info-row`,children:[(0,d.jsx)(`b`,{children:`শিক্ষার্থীর নাম:`}),` `,$.name_bn,` `,$.name_en?`(${$.name_en.toUpperCase()})`:``]}),(0,d.jsxs)(`div`,{className:`info-row`,children:[(0,d.jsx)(`b`,{children:`Student ID:`}),` `,$.student_id,` | `,(0,d.jsx)(`b`,{children:`রোল নম্বর:`}),` `,t($.roll_no)]}),(0,d.jsxs)(`div`,{className:`info-row`,children:[(0,d.jsx)(`b`,{children:`শ্রেণি:`}),` শ্রেণি `,t(P),` | `,(0,d.jsx)(`b`,{children:`শাখা:`}),` `,$.section||(K?`বিজ্ঞান বিভাগ`:`A`)]}),(0,d.jsxs)(`div`,{className:`info-row`,children:[(0,d.jsx)(`b`,{children:`বিভাগ / গ্রুপ:`}),` `,$.department||(K?`বিজ্ঞান`:`সাধারণ`)]})]}),(0,d.jsxs)(`div`,{className:`marksheet-student-card`,children:[(0,d.jsxs)(`div`,{className:`info-row`,children:[(0,d.jsx)(`b`,{children:`পিতার নাম:`}),` `,$.student?.father_name||$.father_name||`মুহাম্মদ আবুবকর সিদ্দিক`]}),(0,d.jsxs)(`div`,{className:`info-row`,children:[(0,d.jsx)(`b`,{children:`মাতার নাম:`}),` `,$.student?.mother_name||$.mother_name||`তাহমিনা`]}),(0,d.jsxs)(`div`,{className:`info-row`,children:[(0,d.jsx)(`b`,{children:`শিক্ষাবর্ষ:`}),` `,t(k),` খ্রি.`]}),(0,d.jsxs)(`div`,{className:`info-row`,children:[(0,d.jsx)(`b`,{children:`পরীক্ষার নাম:`}),` `,q?q.name_bn:J?`নির্বাচনী পরীক্ষা`:`অর্ধ-বার্ষিক পরীক্ষা`]})]})]}),(0,d.jsxs)(`table`,{className:`marksheet-subjects-table marksheet-board-table`,children:[(0,d.jsxs)(`thead`,{children:[(0,d.jsxs)(`tr`,{children:[(0,d.jsx)(`th`,{rowSpan:`2`,style:{width:`75px`},children:`Subject Code`}),(0,d.jsx)(`th`,{rowSpan:`2`,style:{textAlign:`center`},children:`Subject Name`}),(0,d.jsx)(`th`,{colSpan:`4`,children:`Marks`}),(0,d.jsx)(`th`,{rowSpan:`2`,style:{width:`80px`},children:`Grade`})]}),(0,d.jsxs)(`tr`,{children:[(0,d.jsx)(`th`,{style:{width:`75px`},children:`CQ/Theory`}),(0,d.jsx)(`th`,{style:{width:`65px`},children:`MCQ`}),(0,d.jsx)(`th`,{style:{width:`65px`},children:`Practical`}),(0,d.jsx)(`th`,{style:{width:`70px`},children:`Total`})]})]}),(0,d.jsx)(`tbody`,{children:kt.map(e=>{let t=String(e.code||``);if(t===`101`)return(0,d.jsxs)(`tr`,{children:[(0,d.jsx)(`td`,{children:(0,d.jsx)(`b`,{children:`101`})}),(0,d.jsx)(`td`,{className:`text-left`,children:(0,d.jsx)(`b`,{children:`BANGLA-I`})}),(0,d.jsx)(`td`,{children:e.absent?`অনুপস্থিত`:e.written!==``&&e.written!==null&&e.written!==void 0?e.written:0}),(0,d.jsx)(`td`,{children:e.mcq_max>0?e.absent?`অনুপস্থিত`:e.mcq!==``&&e.mcq!==null&&e.mcq!==void 0?e.mcq:0:`—`}),(0,d.jsx)(`td`,{rowSpan:At?2:1,children:`—`}),(0,d.jsx)(`td`,{rowSpan:At?2:1,children:(0,d.jsx)(`b`,{children:At?Pt:e.absent?0:e.total})}),(0,d.jsxs)(`td`,{rowSpan:At?2:1,className:`transcript-grade-cell`,children:[(0,d.jsx)(`div`,{className:`grade-letter`,children:e.letter_grade}),(0,d.jsxs)(`div`,{className:`grade-gp`,children:[`GP `,e.gp.toFixed(2)]})]})]},e.code||e.subject_id);if(t===`102`)return(0,d.jsxs)(`tr`,{children:[(0,d.jsx)(`td`,{children:(0,d.jsx)(`b`,{children:`102`})}),(0,d.jsx)(`td`,{className:`text-left`,children:(0,d.jsx)(`b`,{children:`BANGLA-II`})}),(0,d.jsx)(`td`,{children:e.absent?`অনুপস্থিত`:e.written!==``&&e.written!==null&&e.written!==void 0?e.written:0}),(0,d.jsx)(`td`,{children:e.mcq_max>0?e.absent?`অনুপস্থিত`:e.mcq!==``&&e.mcq!==null&&e.mcq!==void 0?e.mcq:0:`—`}),!At&&(0,d.jsxs)(d.Fragment,{children:[(0,d.jsx)(`td`,{children:`—`}),(0,d.jsx)(`td`,{children:(0,d.jsx)(`b`,{children:e.absent?0:e.total})}),(0,d.jsxs)(`td`,{className:`transcript-grade-cell`,children:[(0,d.jsx)(`div`,{className:`grade-letter`,children:e.letter_grade}),(0,d.jsxs)(`div`,{className:`grade-gp`,children:[`GP `,e.gp.toFixed(2)]})]})]})]},e.code||e.subject_id);if(t===`107`)return(0,d.jsxs)(`tr`,{children:[(0,d.jsx)(`td`,{children:(0,d.jsx)(`b`,{children:`107`})}),(0,d.jsx)(`td`,{className:`text-left`,children:(0,d.jsx)(`b`,{children:`ENGLISH-I`})}),(0,d.jsx)(`td`,{children:e.absent?`অনুপস্থিত`:e.written!==``&&e.written!==null&&e.written!==void 0?e.written:e.total}),(0,d.jsx)(`td`,{rowSpan:jt?2:1,children:`—`}),(0,d.jsx)(`td`,{rowSpan:jt?2:1,children:`—`}),(0,d.jsx)(`td`,{rowSpan:jt?2:1,children:(0,d.jsx)(`b`,{children:jt?Lt:e.absent?0:e.total})}),(0,d.jsxs)(`td`,{rowSpan:jt?2:1,className:`transcript-grade-cell`,children:[(0,d.jsx)(`div`,{className:`grade-letter`,children:e.letter_grade}),(0,d.jsxs)(`div`,{className:`grade-gp`,children:[`GP `,e.gp.toFixed(2)]})]})]},e.code||e.subject_id);if(t===`108`)return(0,d.jsxs)(`tr`,{children:[(0,d.jsx)(`td`,{children:(0,d.jsx)(`b`,{children:`108`})}),(0,d.jsx)(`td`,{className:`text-left`,children:(0,d.jsx)(`b`,{children:`ENGLISH-II`})}),(0,d.jsx)(`td`,{children:e.absent?`অনুপস্থিত`:e.written!==``&&e.written!==null&&e.written!==void 0?e.written:e.total}),!jt&&(0,d.jsxs)(d.Fragment,{children:[(0,d.jsx)(`td`,{children:`—`}),(0,d.jsx)(`td`,{children:`—`}),(0,d.jsx)(`td`,{children:(0,d.jsx)(`b`,{children:e.absent?0:e.total})}),(0,d.jsxs)(`td`,{className:`transcript-grade-cell`,children:[(0,d.jsx)(`div`,{className:`grade-letter`,children:e.letter_grade}),(0,d.jsxs)(`div`,{className:`grade-gp`,children:[`GP `,e.gp.toFixed(2)]})]})]})]},e.code||e.subject_id);let n=!!e.absent,r=n?`অনুপস্থিত`:e.written_max>0?e.written!==``&&e.written!==null&&e.written!==void 0?e.written:0:`—`,i=n?`অনুপস্থিত`:e.mcq_max>0?e.mcq!==``&&e.mcq!==null&&e.mcq!==void 0?e.mcq:0:`—`,a=n?`—`:e.practical_max>0?e.practical!==``&&e.practical!==null&&e.practical!==void 0?e.practical:0:`—`;return(0,d.jsxs)(`tr`,{children:[(0,d.jsx)(`td`,{children:(0,d.jsx)(`b`,{children:e.code})}),(0,d.jsx)(`td`,{className:`text-left`,children:(0,d.jsx)(`b`,{children:Dt(e)})}),(0,d.jsx)(`td`,{children:r}),(0,d.jsx)(`td`,{children:i}),(0,d.jsx)(`td`,{children:a}),(0,d.jsx)(`td`,{children:(0,d.jsx)(`b`,{children:n?0:e.total})}),(0,d.jsxs)(`td`,{className:`transcript-grade-cell`,children:[(0,d.jsx)(`div`,{className:`grade-letter`,children:e.letter_grade}),(0,d.jsxs)(`div`,{className:`grade-gp`,children:[`GP `,e.gp.toFixed(2)]})]})]},e.code||e.subject_id)})})]}),(0,d.jsxs)(`div`,{className:`transcript-summary-box`,children:[(0,d.jsxs)(`div`,{children:[(0,d.jsx)(`div`,{className:`summary-label`,children:`সর্বমোট প্রাপ্ত নম্বর`}),(0,d.jsx)(`div`,{className:`summary-val`,children:$.total_marks})]}),(0,d.jsxs)(`div`,{children:[(0,d.jsx)(`div`,{className:`summary-label`,children:`প্রাপ্ত শতকরা (%)`}),(0,d.jsxs)(`div`,{className:`summary-val`,children:[$.percentage,`%`]})]}),(0,d.jsxs)(`div`,{children:[(0,d.jsx)(`div`,{className:`summary-label`,children:`গ্রেড পয়েন্ট (GPA)`}),(0,d.jsx)(`div`,{className:`summary-val green-text`,children:$.gpa})]}),(0,d.jsxs)(`div`,{children:[(0,d.jsx)(`div`,{className:`summary-label`,children:`চূড়ান্ত লেটার গ্রেড`}),(0,d.jsx)(`div`,{className:`summary-val green-text`,children:$.final_grade})]}),(0,d.jsxs)(`div`,{children:[(0,d.jsx)(`div`,{className:`summary-label`,children:`ফলাফল স্ট্যাটাস`}),(0,d.jsx)(`div`,{className:`summary-val green-text status-text`,children:$.result_status})]}),(0,d.jsxs)(`div`,{children:[(0,d.jsx)(`div`,{className:`summary-label`,children:K&&I&&I!==`all`&&I!==`সকল বিভাগ`?`${I} মেধা স্থান`:`শ্রেণি মেধা স্থান`}),(0,d.jsx)(`div`,{className:`summary-val`,children:$.display_merit||$.dept_merit||$.merit?`${t($.display_merit||$.dept_merit||$.merit)} তম`:`—`})]})]})]}),(0,d.jsxs)(`div`,{className:`transcript-bottom-content`,children:[(0,d.jsxs)(`div`,{className:`transcript-signatures-zone ${We?`four-columns`:`three-columns`}`,children:[(0,d.jsxs)(`div`,{className:`sig-column`,children:[(0,d.jsx)(`div`,{className:`sig-dots`,children:qe}),(0,d.jsx)(`div`,{children:Ge})]}),We?(0,d.jsxs)(d.Fragment,{children:[(0,d.jsxs)(`div`,{className:`sig-column`,children:[(0,d.jsx)(`div`,{className:`sig-dots`,children:qe}),(0,d.jsx)(`div`,{children:`শ্রেণি শিক্ষকের স্বাক্ষর`})]}),(0,d.jsxs)(`div`,{className:`sig-column`,children:[(0,d.jsx)(`div`,{className:`sig-dots`,children:qe}),(0,d.jsx)(`div`,{children:`অভিভাবকের স্বাক্ষর`})]})]}):(0,d.jsxs)(`div`,{className:`sig-column`,children:[(0,d.jsx)(`div`,{className:`sig-dots`,children:qe}),(0,d.jsx)(`div`,{children:Ke})]}),(0,d.jsxs)(`div`,{className:`sig-column`,children:[(0,d.jsx)(`div`,{className:`sig-dots`,children:qe}),(0,d.jsx)(`div`,{children:`প্রধান শিক্ষকের স্বাক্ষর ও সিলমোহর`})]})]}),(0,d.jsx)(`div`,{className:`transcript-seal-space`,style:{height:`52px`,margin:`6px 0 8px 0`}}),(0,d.jsxs)(`div`,{className:`transcript-footer-line`,children:[(0,d.jsxs)(`span`,{children:[`ফলাফল প্রকাশের তারিখ: `,t(new Date().toLocaleDateString(`bn-BD`)),` খ্রি.`]}),(0,d.jsxs)(`span`,{children:[`মগড়া পালস্ ইউনিয়ন উচ্চ বিদ্যালয়, কালিহাতী, টাঙ্গাইল — কম্পিউটার প্রস্তুতকৃত `,Ye]})]})]})]}):(0,d.jsxs)(`div`,{className:`exam-card-form text-center`,children:[(0,d.jsx)(`h3`,{children:`📄 কোনো মার্কশিট তৈরি নেই`}),(0,d.jsx)(`p`,{children:`মার্কশিট দেখার জন্য আগে "ফলাফল প্রসেসিং" সম্পন্ন করুন।`}),(0,d.jsx)(`button`,{type:`button`,className:`btn-modern-primary`,onClick:mt,children:`🧮 Result Process চালান`})]})]}),b===`analysis`&&(0,d.jsx)(`div`,{className:`analysis-panel`,children:H?(0,d.jsxs)(d.Fragment,{children:[(0,d.jsxs)(`div`,{className:`report-cards`,children:[(0,d.jsxs)(`div`,{children:[(0,d.jsx)(`b`,{children:t(H.overall?.students||0)}),(0,d.jsx)(`span`,{children:`পরীক্ষার্থী`})]}),(0,d.jsxs)(`div`,{children:[(0,d.jsx)(`b`,{children:t(H.overall?.passed||0)}),(0,d.jsx)(`span`,{children:`উত্তীর্ণ`})]}),(0,d.jsxs)(`div`,{children:[(0,d.jsx)(`b`,{children:t(H.overall?.failed||0)}),(0,d.jsx)(`span`,{children:`অকৃতকার্য`})]}),(0,d.jsxs)(`div`,{children:[(0,d.jsxs)(`b`,{children:[t(H.overall?.pass_rate||0),`%`]}),(0,d.jsx)(`span`,{children:`পাসের হার`})]}),(0,d.jsxs)(`div`,{children:[(0,d.jsx)(`b`,{children:t(H.overall?.avg_gpa||0)}),(0,d.jsx)(`span`,{children:`গড় GPA`})]}),(0,d.jsxs)(`div`,{children:[(0,d.jsx)(`b`,{children:t(H.overall?.gpa5_count||0)}),(0,d.jsx)(`span`,{children:`GPA 5.0 (A+)`})]})]}),H.grade_distribution&&(0,d.jsxs)(`div`,{className:`exam-card-form`,style:{marginTop:`16px`},children:[(0,d.jsx)(`h4`,{children:`🎯 গ্রেড বণ্টন (Grade Distribution)`}),(0,d.jsx)(`div`,{style:{display:`flex`,gap:`12px`,flexWrap:`wrap`,marginTop:`10px`},children:Object.entries(H.grade_distribution).map(([e,n])=>(0,d.jsxs)(`div`,{style:{background:`#f8fafc`,border:`1px solid #cbd5e1`,borderRadius:`8px`,padding:`8px 16px`,textAlign:`center`,minWidth:`80px`},children:[(0,d.jsxs)(`span`,{style:{fontSize:`13px`,color:`#64748b`,fontWeight:600},children:[`গ্রেড `,e]}),(0,d.jsxs)(`div`,{style:{fontSize:`18px`,fontWeight:800,color:e===`A+`?`#0b8050`:e===`F`?`#dc2626`:`#1e293b`},children:[t(n),` জন`]})]},e))})]}),(0,d.jsxs)(`div`,{className:`exam-card-table`,style:{marginTop:`16px`},children:[(0,d.jsxs)(`div`,{className:`card-header-styled`,children:[(0,d.jsx)(`h3`,{children:`বিষয়ভিত্তিক ফলাফল বিশ্লেষণ`}),(0,d.jsx)(`button`,{type:`button`,className:`btn-text-action`,onClick:ht,children:`🔄 রিফ্রেশ`})]}),(0,d.jsx)(`div`,{className:`table-responsive-wrapper`,children:(0,d.jsxs)(`table`,{className:`modern-exam-table`,children:[(0,d.jsx)(`thead`,{children:(0,d.jsxs)(`tr`,{children:[(0,d.jsx)(`th`,{children:`বিষয় কোড`}),(0,d.jsx)(`th`,{children:`বিষয়ের নাম`}),(0,d.jsx)(`th`,{children:`বিভাগ`}),(0,d.jsx)(`th`,{children:`গড় নম্বর`}),(0,d.jsx)(`th`,{children:`গড় %`}),(0,d.jsx)(`th`,{children:`উত্তীর্ণ`}),(0,d.jsx)(`th`,{children:`অকৃতকার্য`}),(0,d.jsx)(`th`,{children:`পাসের হার (Pass Rate)`})]})}),(0,d.jsx)(`tbody`,{children:(H.subjects||[]).map(e=>(0,d.jsxs)(`tr`,{children:[(0,d.jsx)(`td`,{children:(0,d.jsx)(`span`,{className:`code-pill`,children:(0,d.jsx)(`b`,{children:e.code})})}),(0,d.jsx)(`td`,{children:(0,d.jsx)(`b`,{children:e.subject_name})}),(0,d.jsx)(`td`,{children:(0,d.jsx)(`span`,{className:`sub-tag-compulsory`,children:e.department||`সাধারণ`})}),(0,d.jsx)(`td`,{children:t(e.avg_marks)}),(0,d.jsxs)(`td`,{children:[t(e.avg_percentage),`%`]}),(0,d.jsx)(`td`,{children:(0,d.jsx)(`b`,{className:`tab-pass-cell`,children:t(e.passed)})}),(0,d.jsx)(`td`,{children:(0,d.jsx)(`b`,{className:e.failed>0?`tab-fail-cell`:`text-muted`,children:t(e.failed)})}),(0,d.jsx)(`td`,{children:(0,d.jsxs)(`b`,{children:[t(e.pass_rate),`%`]})})]},e.code))})]})})]})]}):(0,d.jsxs)(`div`,{className:`exam-card-form text-center`,children:[(0,d.jsx)(`h3`,{children:`📊 ফলাফল বিশ্লেষণ প্রস্তুত করুন`}),(0,d.jsx)(`p`,{children:`নির্বাচিত পরীক্ষা ও শ্রেণির সার্বিক ফলাফল এবং বিষয়ভিত্তিক পরিসংখ্যান দেখতে নিচের বাটনে ক্লিক করুন।`}),(0,d.jsx)(`button`,{type:`button`,className:`btn-modern-primary`,onClick:ht,children:`ফলাফল বিশ্লেষণ প্রস্তুত করুন`})]})}),b===`promotion`&&(0,d.jsx)(f,{selectedYear:k,academicYears:S,exams:w,selectedExam:j,className:P,showNotification:G})]})}export{y as t};