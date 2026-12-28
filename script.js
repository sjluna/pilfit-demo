const $ = (s, root=document) => root.querySelector(s);
const app = $('#app');
const KEY = 'pilfit_demo_v1';
const seed = {
  jobs: [
    {id:'J101',studio:'온리필라테스 강남점',address:'서울 강남구 역삼동',region:'서울',date:'2027-01-05',start:'10:00',end:'13:00',type:'기구 그룹',pay:90000,detail:'리포머 그룹 수업 3타임 대강입니다. 회원 특성은 초중급 혼합입니다.',contactName:'김원장',contactPhone:'010-0000-0000',status:'모집 중'},
    {id:'J102',studio:'밸런스룸 성수',address:'서울 성동구 성수동',region:'서울',date:'2027-01-07',start:'18:00',end:'20:00',type:'기구 개인',pay:70000,detail:'기구 개인레슨 2타임. 체형교정 경험자를 선호합니다.',contactName:'박실장',contactPhone:'010-0000-0001',status:'모집 중'},
    {id:'J103',studio:'무브필라테스 분당',address:'경기 성남시 분당구',region:'경기',date:'2027-01-09',start:'09:00',end:'12:00',type:'기구 그룹',pay:85000,detail:'리포머 및 체어 그룹 수업입니다.',contactName:'이원장',contactPhone:'010-0000-0002',status:'모집 중'},
    {id:'J104',studio:'라이트필라테스 송도',address:'인천 연수구 송도동',region:'인천',date:'2027-01-12',start:'14:00',end:'16:00',type:'매트 그룹',pay:60000,detail:'매트 그룹 수업 2타임. 초급 회원 위주입니다.',contactName:'최원장',contactPhone:'010-0000-0003',status:'모집 중'},
    {id:'J105',studio:'어반코어 잠실',address:'서울 송파구 잠실동',region:'서울',date:'2027-01-15',start:'11:00',end:'14:00',type:'기구 그룹',pay:95000,detail:'리포머 그룹 수업. 다양한 연령대 회원을 지도합니다.',contactName:'정실장',contactPhone:'010-0000-0004',status:'모집 중'}
  ],
  preferences: [
    {instructorId:'I01',regions:['서울'],lessonTypes:['기구','그룹'],minPay:50000,enabled:true},
    {instructorId:'I02',regions:['서울','경기'],lessonTypes:['기구','개인'],minPay:60000,enabled:true},
    {instructorId:'I03',regions:['경기'],lessonTypes:['매트','그룹'],minPay:null,enabled:true},
    {instructorId:'I04',regions:['인천'],lessonTypes:['기구','개인'],minPay:50000,enabled:false},
    {instructorId:'I05',regions:['서울','인천'],lessonTypes:['매트','개인'],minPay:70000,enabled:true}
  ],
  notifications: [],
  applications: [
    {id:'A201',jobId:'J101',instructorId:'I01',name:'김하늘',phone:'010-1111-1111',career:'4년',cert:'국제 필라테스 지도자 과정',intro:'회원의 움직임을 세심하게 관찰하고 안전한 수업을 지향합니다.',status:'검토 중',evidence:'증빙 제출'},
    {id:'A202',jobId:'J101',instructorId:'I02',name:'박서연',phone:'010-2222-2222',career:'2년',cert:'기구 필라테스 전문 과정',intro:'초중급 그룹 및 개인 수업 경험이 있습니다.',status:'검토 중',evidence:'본인 입력'}
  ]
};
let data = load();
let role = 'instructor';
let page = 'home';
let selectedJob = null;
let selectedApplication = null;
let compareIds = [];
let activeInstructorId = 'I01';

function load(){try{return JSON.parse(localStorage.getItem(KEY)) || structuredClone(seed)}catch(e){return structuredClone(seed)}}
function save(){localStorage.setItem(KEY,JSON.stringify(data))}
function ensureData(){
  data.preferences ||= structuredClone(seed.preferences);
  data.notifications ||= [];
  data.applications ||= [];
  data.jobs ||= [];
}
ensureData();
function notifyMatchingInstructors(job){
  const lessonTokens = job.type.toLowerCase().split(/\\s+/);
  data.preferences.forEach(pref=>{
    const alreadyApplied=data.applications.some(a=>a.jobId===job.id && a.instructorId===pref.instructorId);
    const alreadyNotified=data.notifications.some(n=>n.jobId===job.id && n.instructorId===pref.instructorId);
    const regionMatch=pref.regions.includes(job.region);
    const typeMatch=pref.lessonTypes.some(t=>lessonTokens.some(token=>token.includes(t.toLowerCase())) || job.type.includes(t));
    const payMatch=pref.minPay==null || pref.minPay==='' || Number(job.pay)>=Number(pref.minPay);
    if(pref.enabled && regionMatch && typeMatch && payMatch && !alreadyApplied && !alreadyNotified){
      data.notifications.unshift({id:'N'+Date.now()+Math.random().toString(16).slice(2,6),instructorId:pref.instructorId,jobId:job.id,title:'새로운 대강 공고',createdAt:new Date().toISOString(),isRead:false});
    }
  });
  save();
}
function currentPreference(){
  return data.preferences.find(p=>p.instructorId===activeInstructorId) || {instructorId:activeInstructorId,regions:[],lessonTypes:[],minPay:null,enabled:false};
}
function notificationCount(){
  return data.notifications.filter(n=>n.instructorId===activeInstructorId&&!n.isRead).length;
}
function money(n){return Number(n).toLocaleString('ko-KR')+'원'}
function dateText(d){if(!d)return '';const [y,m,day]=d.split('-');return `${y}.${m}.${day}`}
function toast(msg){const t=$('#toast');t.textContent=msg;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2200)}
function setPage(p){page=p;render();window.scrollTo({top:0,behavior:'smooth'})}
function navActive(){document.querySelectorAll('.nav-btn').forEach(b=>b.classList.toggle('active',b.dataset.nav===page))}
function jobById(id){return data.jobs.find(j=>j.id===id)}
function appsFor(id){return data.applications.filter(a=>a.jobId===id)}
function profileFor(a){return {name:a.name,career:a.career,cert:a.cert,intro:a.intro,evidence:a.evidence||'본인 입력',history:a.history||'A 스튜디오 2년 · B 스튜디오 2년',types:a.types||'리포머 · 캐딜락 · 체어 · 바렐',specialty:a.specialty||'체형교정 · 자세 개선'}}
function render(){
  document.querySelectorAll('.owner-only').forEach(el=>el.style.display=role==='owner'?'flex':'none');
  navActive();
  const countEl=$('#notificationCount'); if(countEl) countEl.textContent=notificationCount();
  if(page==='home') home();
  else if(page==='jobs') jobs();
  else if(page==='detail') detail();
  else if(page==='apply') apply();
  else if(page==='create') create();
  else if(page==='manage') manage();
  else if(page==='profile') profile();
  else if(page==='mypage') mypage();
  else if(page==='notifications') notificationsPage();
}
function home(){
 app.innerHTML=`<section class="hero"><div><div class="eyebrow">PILATES SUBSTITUTE MATCHING</div><h1>대강은 빠르게,<br>강사 선택은 확실하게.</h1><p>필요한 순간, 나에게 맞는 대강 기회를<br>더 쉽고 명확하게 연결합니다.</p><div class="actions"><button class="btn mint" data-go="jobs">대강 공고 둘러보기</button>${role==='owner'?'<button class="btn ghost" data-go="create">대강 요청 등록</button>':''}</div></div><div class="hero-mark">P.</div></section>
 <div class="section-head"><div><h2>${role==='owner'?'등록된 대강 공고':'지금 모집 중인 대강'}</h2><p>수도권에서 진행되는 대강 공고를 확인하세요.</p></div><button class="btn ghost small" data-go="jobs">전체 보기 →</button></div>
 <div class="cards">${data.jobs.filter(j=>j.status==='모집 중').slice(0,4).map(jobCard).join('')}</div>
 <div class="notice">※ 시연용 프로토타입입니다. 표시된 스튜디오·강사·연락처·경력은 모두 가상 샘플이며 실제 정보가 아닙니다.</div>`;
}
function jobCard(j){return `<article class="job-card"><div class="card-top"><div><div class="studio">${j.studio}</div><div class="muted" style="font-size:11px;margin-top:4px">${j.address}</div></div><span class="tag">${j.status}</span></div><div class="job-meta"><span>▣ ${dateText(j.date)}</span><span>◷ ${j.start}–${j.end}</span><span>⌖ ${j.region}</span><span>▤ ${j.type}</span></div><div class="card-top"><div class="pay">${money(j.pay)}</div><button class="btn small" data-detail="${j.id}">상세 보기</button></div></article>`}
function jobs(){
 app.innerHTML=`<div class="eyebrow">FIND YOUR NEXT CLASS</div><h1 class="page-title">대강 공고 찾기</h1><p class="page-sub">지역과 수업 조건에 맞는 대강 기회를 확인하세요.</p>
 <div class="filters"><select id="regionFilter"><option value="">전체 지역</option><option>서울</option><option>경기</option><option>인천</option></select><input id="dateFilter" type="date" aria-label="날짜 필터"><select id="typeFilter"><option value="">전체 수업 유형</option><option>기구</option><option>매트</option><option>개인</option><option>그룹</option></select></div><div id="jobResults" class="cards"></div>`;
 const update=()=>{let list=data.jobs.filter(j=>j.status==='모집 중');const r=$('#regionFilter').value,d=$('#dateFilter').value,t=$('#typeFilter').value;list=list.filter(j=>(!r||j.region===r)&&(!d||j.date===d)&&(!t||j.type.includes(t))).sort((a,b)=>a.date.localeCompare(b.date));$('#jobResults').innerHTML=list.length?list.map(jobCard).join(''):'<div class="empty" style="grid-column:1/-1">조건에 맞는 공고가 없습니다.</div>'};
 ['regionFilter','dateFilter','typeFilter'].forEach(id=>$('#'+id).addEventListener('change',update));update();
}
function detail(){
 const j=jobById(selectedJob);if(!j){setPage('jobs');return}
 app.innerHTML=`<button class="btn ghost small" data-go="jobs">← 공고 목록</button><div class="section-head"><div><div class="eyebrow">JOB DETAIL</div><h1 class="page-title">${j.studio}</h1><p class="page-sub">${j.address}</p></div><span class="tag">${j.status}</span></div><div class="detail-grid"><section class="panel"><h3>대강 조건</h3><div class="big-pay">${money(j.pay)}</div><ul class="list"><li><span class="muted">날짜</span><strong>${dateText(j.date)}</strong></li><li><span class="muted">시간</span><strong>${j.start}–${j.end}</strong></li><li><span class="muted">수업 유형</span><strong>${j.type}</strong></li><li><span class="muted">지역</span><strong>${j.region}</strong></li></ul><div class="divider"></div><h3>상세 내용</h3><p class="muted">${j.detail||'상세 내용이 없습니다.'}</p></section><section class="panel"><h3>지원 안내</h3><p class="muted">지원 시 강사 프로필 정보가 원장에게 전달됩니다. 담당자 연락처는 강사 선택 후 공개됩니다.</p>${role==='instructor'?'<button class="btn mint" style="width:100%;margin-top:16px" data-apply="'+j.id+'">이 공고에 지원하기</button>':'<button class="btn" style="width:100%;margin-top:16px" data-manage="'+j.id+'">지원자 확인하기</button>'}</section></div>`;
}
function apply(){
 const j=jobById(selectedJob);if(!j){setPage('jobs');return}
 app.innerHTML=`<button class="btn ghost small" data-detail="${j.id}">← 공고 상세</button><div class="eyebrow" style="margin-top:24px">APPLICATION</div><h1 class="page-title">대강 지원하기</h1><p class="page-sub">${j.studio} · ${dateText(j.date)} ${j.start}–${j.end}</p><form id="applyForm" class="panel"><div class="form-grid"><div class="field"><label>이름 <span class="required">*</span></label><input name="name" required placeholder="이름 입력"></div><div class="field"><label>연락처 <span class="required">*</span></label><input name="phone" required placeholder="010-0000-0000"></div><div class="field"><label>총 강사 경력 <span class="required">*</span></label><input name="career" required placeholder="예: 3년"></div><div class="field"><label>주요 자격증 <span class="required">*</span></label><input name="cert" required placeholder="자격증 및 교육 과정"></div><div class="field full"><label>자기소개</label><textarea name="intro" placeholder="수업 경험과 강점 등을 소개해 주세요."></textarea></div></div><div class="notice">입력한 정보는 시연용 브라우저에 저장됩니다. 실제 개인정보는 입력하지 마세요.</div><button class="btn mint" type="submit">지원서 제출</button></form>`;
 $('#applyForm').addEventListener('submit',e=>{e.preventDefault();const f=new FormData(e.target);const name=f.get('name').trim();if(data.applications.some(a=>a.jobId===j.id&&a.name===name)){toast('동일 공고에 중복 지원할 수 없습니다.');return}data.applications.push({id:'A'+Date.now(),jobId:j.id,instructorId:'I'+Date.now(),name,phone:f.get('phone'),career:f.get('career'),cert:f.get('cert'),intro:f.get('intro'),status:'검토 중',evidence:'본인 입력'});save();toast('지원이 완료되었습니다.');setPage('mypage')});
}
function create(){
 if(role!=='owner'){setPage('jobs');return}
 app.innerHTML=`<div class="eyebrow">POST A SUBSTITUTE JOB</div><h1 class="page-title">대강 요청 등록</h1><p class="page-sub">필요한 수업 조건을 입력하면 강사들이 확인하고 지원할 수 있습니다.</p><form id="createForm" class="panel"><div class="form-grid"><div class="field"><label>스튜디오명 *</label><input name="studio" required placeholder="스튜디오명"></div><div class="field"><label>지역 *</label><select name="region" required><option value="">선택</option><option>서울</option><option>경기</option><option>인천</option></select></div><div class="field full"><label>스튜디오 주소 *</label><input name="address" required placeholder="시·구·동까지 입력"></div><div class="field"><label>대강 날짜 *</label><input name="date" type="date" required></div><div class="field"><label>수업 유형 *</label><select name="type" required><option value="">선택</option><option>기구 그룹</option><option>기구 개인</option><option>매트 그룹</option><option>매트 개인</option></select></div><div class="field"><label>시작 시간 *</label><input name="start" type="time" required></div><div class="field"><label>종료 시간 *</label><input name="end" type="time" required></div><div class="field"><label>페이(원) *</label><input name="pay" type="number" min="1" required placeholder="예: 90000"></div><div class="field"><label>담당자 이름 *</label><input name="contactName" required placeholder="담당자 이름"></div><div class="field"><label>담당자 연락처 *</label><input name="contactPhone" required placeholder="010-0000-0000"></div><div class="field full"><label>수업 상세 내용</label><textarea name="detail" placeholder="수업 횟수, 회원 수준, 요청사항 등"></textarea></div></div><div class="notice">시연용입니다. 실제 연락처나 개인정보 대신 가상 정보를 입력하세요.</div><button class="btn mint" type="submit">공고 등록하기</button></form>`;
 $('#createForm').addEventListener('submit',e=>{e.preventDefault();const f=Object.fromEntries(new FormData(e.target));if(f.end<=f.start){toast('종료 시간은 시작 시간보다 늦어야 합니다.');return}const newJob={...f,id:'J'+Date.now(),pay:Number(f.pay),status:'모집 중'};data.jobs.unshift(newJob);save();notifyMatchingInstructors(newJob);toast('공고 등록 및 조건 일치 알림 생성이 완료되었습니다.');selectedJob=data.jobs[0].id;setPage('manage')});
}
function manage(){
 if(role!=='owner'){setPage('home');return}
 const j=jobById(selectedJob)||data.jobs[0];if(!j){app.innerHTML='<div class="empty">등록된 공고가 없습니다.</div>';return}
 const list=appsFor(j.id);
 app.innerHTML=`<button class="btn ghost small" data-go="jobs">← 공고 목록</button><div class="eyebrow" style="margin-top:24px">APPLICANT MANAGEMENT</div><h1 class="page-title">지원자 관리</h1><p class="page-sub">${j.studio} · ${dateText(j.date)} · 지원자 ${list.length}명</p><div class="filters"><select id="manageJob">${data.jobs.map(x=>`<option value="${x.id}" ${x.id===j.id?'selected':''}>${x.studio} · ${dateText(x.date)}</option>`).join('')}</select></div><div class="panel"><div class="card-top"><h3 style="margin:0">지원자 목록</h3><button class="btn ghost small" data-compare>선택 비교</button></div>${list.length?list.map(a=>`<div class="list"><li><label><input type="checkbox" class="compare-check" value="${a.id}" ${compareIds.includes(a.id)?'checked':''}> <strong>${a.name}</strong> <span class="muted">${a.career} · ${a.cert}</span></label><span class="status ${a.status==='선택 완료'?'selected':'pending'}">${a.status}</span><button class="btn small" data-profile="${a.id}">프로필</button></li></div>`).join(''):'<div class="empty">아직 지원자가 없습니다. 강사 역할로 전환해 공고에 지원해 보세요.</div>'}</div>`;
 $('#manageJob').addEventListener('change',e=>{selectedJob=e.target.value;setPage('manage')});
}
function profile(){
 const a=data.applications.find(x=>x.id===selectedApplication);if(!a){setPage('manage');return}const p=profileFor(a),j=jobById(a.jobId);
 app.innerHTML=`<button class="btn ghost small" data-manage="${a.jobId}">← 지원자 목록</button><div class="eyebrow" style="margin-top:24px">INSTRUCTOR PROFILE</div><div class="panel"><div class="profile-head"><div class="avatar">${a.name.slice(0,1)}</div><div><h3>${a.name} 강사</h3><div class="muted">${a.career} 경력 · 수도권 활동</div><span class="tag">${p.evidence}</span></div></div><div class="profile-sections"><div class="profile-section"><h4>경력 정보</h4><p>${p.history}<br>총 경력 ${a.career}</p></div><div class="profile-section"><h4>자격 및 교육</h4><p>${a.cert}<br>※ 강사 본인 입력 정보</p></div><div class="profile-section"><h4>수업 역량</h4><p>${p.types}</p></div><div class="profile-section"><h4>전문 분야</h4><p>${p.specialty}</p></div><div class="profile-section"><h4>자기소개</h4><p>${a.intro||'자기소개가 입력되지 않았습니다.'}</p></div><div class="profile-section"><h4>정보 상태</h4><p>${p.evidence}<br>실제 진위 확인 전</p></div></div><div class="actions"><button class="btn mint" data-select="${a.id}">이 강사 선택</button><button class="btn ghost" data-compare-one="${a.id}">비교 목록에 추가</button></div></div>`;
}
function mypage(){
 const mine=role==='owner'?data.jobs:data.applications;
 app.innerHTML=`<div class="eyebrow">MY PAGE</div><h1 class="page-title">${role==='owner'?'내가 등록한 공고':'내 지원 현황'}</h1><p class="page-sub">시연 역할을 전환해 원장과 강사의 화면을 확인할 수 있습니다.</p>${role==='owner'?`<div class="cards">${mine.map(j=>`<article class="job-card"><div class="studio">${j.studio}</div><div class="job-meta">${dateText(j.date)} · ${j.region} · ${j.type}</div><div class="card-top"><span class="status">${j.status}</span><button class="btn small" data-manage="${j.id}">지원자 관리 (${appsFor(j.id).length})</button></div></article>`).join('')}</div>`:`<section class="panel"><div class="card-top"><h3 style="margin:0">신규 공고 알림 설정</h3><span class="status ${currentPreference().enabled?'selected':''}">${currentPreference().enabled?'ON':'OFF'}</span></div><form id="prefForm"><div class="form-grid" style="margin-top:16px"><div class="field"><label>활동 지역</label><div class="check-row">${['서울','경기','인천'].map(v=>`<label><input type="checkbox" name="regions" value="${v}" ${currentPreference().regions.includes(v)?'checked':''}> ${v}</label>`).join('')}</div></div><div class="field"><label>희망 수업 유형</label><div class="check-row">${['기구','매트','개인','그룹'].map(v=>`<label><input type="checkbox" name="lessonTypes" value="${v}" ${currentPreference().lessonTypes.includes(v)?'checked':''}> ${v}</label>`).join('')}</div></div><div class="field"><label>최소 희망 페이 (원)</label><input name="minPay" type="number" min="0" value="${currentPreference().minPay??''}" placeholder="미설정 시 제한 없음"></div><div class="field"><label>알림 수신</label><select name="enabled"><option value="true" ${currentPreference().enabled?'selected':''}>ON</option><option value="false" ${!currentPreference().enabled?'selected':''}>OFF</option></select></div></div><button class="btn mint" style="margin-top:15px" type="submit">알림 조건 저장</button></form></section><div class="section-head"><div><h2>내 지원 현황</h2><p>지원 결과와 선택 여부를 확인하세요.</p></div><button class="btn ghost small" data-go="notifications">알림 내역</button></div><div class="cards">${mine.length?mine.map(a=>{const j=jobById(a.jobId);return `<article class="job-card"><div class="studio">${j?.studio||'공고'}</div><div class="job-meta">${j?dateText(j.date):''} · ${j?.type||''}</div><span class="status ${a.status==='선택 완료'?'selected':'pending'}">${a.status}</span>${a.status==='선택 완료'?`<div class="notice">담당자 연락처: ${j.contactName} · ${j.contactPhone}</div>`:''}</article>`}).join(''):'<div class="empty">아직 지원한 공고가 없습니다.</div>'}</div>`}`;
 if(role==='instructor'){
  $('#prefForm').addEventListener('submit',e=>{
   e.preventDefault();
   const f=new FormData(e.target);
   const pref={instructorId:activeInstructorId,regions:f.getAll('regions'),lessonTypes:f.getAll('lessonTypes'),minPay:f.get('minPay')?Number(f.get('minPay')):null,enabled:f.get('enabled')==='true'};
   const idx=data.preferences.findIndex(p=>p.instructorId===activeInstructorId);
   if(idx>=0)data.preferences[idx]=pref;else data.preferences.push(pref);
   save();toast('알림 조건을 저장했습니다.');setPage('mypage');
  });
 }
}
function notificationsPage(){
 const list=data.notifications.filter(n=>n.instructorId===activeInstructorId);
 app.innerHTML=`<div class="eyebrow">PILFIT NOTIFICATIONS</div><h1 class="page-title">알림 내역</h1><p class="page-sub">내 희망 조건과 일치하는 신규 대강 공고입니다.</p>${list.length?list.map(n=>{const j=jobById(n.jobId);return j?`<article class="job-card notification-card"><div class="card-top"><div class="studio">${n.title}</div><span class="status ${n.isRead?'':'selected'}">${n.isRead?'읽음':'신규'}</span></div><h3 style="margin:12px 0 6px">${j.region} ${j.address} · ${j.type} 대강</h3><div class="job-meta">${dateText(j.date)} · ${j.start}–${j.end}</div><div class="pay">${money(j.pay)}</div><div class="notice">희망 조건 일치</div><button class="btn mint small" data-notice-job="${j.id}" data-notice-id="${n.id}">공고 상세 보기</button></article>`:''}).join(''):'<div class="empty">아직 도착한 알림이 없습니다. 마이페이지에서 알림 조건을 설정해 주세요.</div>'}`;
}
function compare(){
 const ids=[...document.querySelectorAll('.compare-check:checked')].map(x=>x.value);
 if(ids.length<2){toast('비교할 강사를 2명 이상 선택하세요.');return}
 compareIds=ids;
 const rows=[['총 경력',a=>a.career],['자격 및 교육',a=>a.cert],['전문 분야',a=>profileFor(a).specialty],['수업 가능 기구',a=>profileFor(a).types],['정보 상태',a=>a.evidence||'본인 입력']];
 app.innerHTML=`<button class="btn ghost small" data-manage="${selectedJob}">← 지원자 목록</button><div class="eyebrow" style="margin-top:24px">COMPARE INSTRUCTORS</div><h1 class="page-title">지원자 비교</h1><p class="page-sub">정보를 나란히 확인하고 적합성을 판단하세요. 자동 순위는 제공하지 않습니다.</p><div class="panel compare-wrap"><table class="compare-table"><thead><tr><th>비교 항목</th>${ids.map(id=>`<th>${data.applications.find(a=>a.id===id).name} 강사</th>`).join('')}</tr></thead><tbody>${rows.map(([label,get])=>`<tr><th>${label}</th>${ids.map(id=>`<td>${get(data.applications.find(a=>a.id===id))}</td>`).join('')}</tr>`).join('')}</tbody></table><div class="actions">${ids.map(id=>`<button class="btn mint small" data-select="${id}">${data.applications.find(a=>a.id===id).name} 강사 선택</button>`).join('')}</div></div>`;
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.nav)setPage(b.dataset.nav);
 if(b.dataset.go)setPage(b.dataset.go);
 if(b.dataset.detail){selectedJob=b.dataset.detail;setPage('detail')}
 if(b.dataset.apply){selectedJob=b.dataset.apply;setPage('apply')}
 if(b.dataset.manage){selectedJob=b.dataset.manage;setPage('manage')}
 if(b.dataset.profile){selectedApplication=b.dataset.profile;setPage('profile')}
 if(b.hasAttribute('data-compare'))compare();
 if(b.dataset.compareOne){if(!compareIds.includes(b.dataset.compareOne))compareIds.push(b.dataset.compareOne);toast('비교 목록에 추가했습니다.')}
 if(b.dataset.noticeJob){const n=data.notifications.find(x=>x.id===b.dataset.noticeId);if(n){n.isRead=true;save()}selectedJob=b.dataset.noticeJob;setPage('detail')}
 if(b.dataset.select){const a=data.applications.find(x=>x.id===b.dataset.select);if(!a)return;data.applications.filter(x=>x.jobId===a.jobId).forEach(x=>x.status=x.id===a.id?'선택 완료':'미선택');save();toast(`${a.name} 강사를 선택했습니다.`);selectedJob=a.jobId;setPage('manage')}
});
$('#roleSelect').addEventListener('change',e=>{const v=e.target.value;role=v==='owner'?'owner':'instructor';activeInstructorId=v==='instructor2'?'I02':v==='instructor3'?'I03':v==='instructor4'?'I04':v==='instructor5'?'I05':'I01';setPage('home');toast(role==='owner'?'원장 시연 모드입니다.':`강사 ${activeInstructorId.slice(1)} 시연 모드입니다.`)});
render();
