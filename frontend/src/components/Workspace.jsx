import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, BookOpen, CalendarDays, Users, Search, RefreshCw, Plus, Pencil, Trash2, X, Download } from 'lucide-react';
import { apiRequest } from '../api/client';
import Navbar from './Navbar';

import SubjectMark from './SubjectMark';
import StudyCard from './StudyCard';
const pageSize = 9;
const date = value => new Date(value).toLocaleString(undefined, {dateStyle:'medium', timeStyle:'short'});
const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
const write = (path, method, body) => apiRequest(path,{method, body: JSON.stringify(body)});

function Modal({ close, children, title, busy }) {
  const ref = useRef(null);
  useEffect(() => {
    const node = ref.current;
    node.showModal();
    return () => node.close();
  }, []);
  return <dialog ref={ref} aria-labelledby="modal-title" onCancel={e=>{e.preventDefault(); if(!busy) close();}}>
    <div className="row"><h2 id="modal-title">{title}</h2>
      <button className="icon" aria-label="Close" disabled={busy} onClick={close}><X/></button>
    </div>{children}
  </dialog>;
}

function calendar(course) {
  const stamp = value => new Date(value).toISOString().replace(/[-:]/g,'').split('.')[0]+'Z';
  const summary = course.title.replace(/[\\,;]/g, x=>'\\'+x).replace(/[\r\n]+/g,' ');
  const event = ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Coursework//Enrollment//EN','BEGIN:VEVENT',
    'UID:'+course.id+'@coursework','DTSTAMP:'+stamp(Date.now()),'DTSTART:'+stamp(course.startDate),
    'SUMMARY:'+summary,'END:VEVENT','END:VCALENDAR',''].join('\r\n');
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([event],{type:'text/calendar'}));
  link.download='course-start.ics'; link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),1000);
}

function exportRoster(people) {
  function quote(value) {
    const safe = /^[\s]*[=+@-]/.test(value) ? "'" + value : value;
    return '"' + safe.replaceAll('"','""') + '"';
  }
  const rows = people.map(x=>[x.name,x.email,x.enrolledAt].map(quote).join(','));
  const csv = ['Name,Email,Enrolled (UTC)', ...rows].join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['\uFEFF',csv],{type:'text/csv;charset=utf-8'}));
  a.download='course-roster.csv';
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}

export default function Workspace({ instructor=false }) {
  const [courses,setCourses]=useState([]);
  const [mine,setMine]=useState(new Set());
  const [loading,setLoading]=useState(true);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  const [notice,setNotice]=useState('');
  const [action,setAction]=useState(null);
  const [problem,setProblem]=useState('');
  const [view,setView]=useState('All courses');
  const [subject,setSubject]=useState('');
  const [page,setPage]=useState(1);
  const catalogTop=useRef(null);
  const [query,setQuery]=useState('');
  const [filter,setFilter]=useState('All dates');
  const [sort,setSort]=useState('Start date');
  const [now,setNow]=useState(Date.now);
  const [students,setStudents]=useState([]);
  const [rosterQuery,setRosterQuery]=useState('');
  const generation=useRef(0);

  async function load(){
    const version=++generation.current;
    setLoading(true); setError('');
    try {
      const [catalog,history]=await Promise.all([
        apiRequest(instructor?'/courses/instructor':'/courses'),
        instructor ? null : apiRequest('/enrollments/my')
      ]);
      if(version!==generation.current) return;
      setCourses(catalog.courses);
      setMine(new Set(history?.enrollments.map(e=>e.courseId)));
      setNow(Date.now());
    } catch(err){ if(version===generation.current) setError(err.message); }
    finally { if(version===generation.current) setLoading(false); }
  }
  useEffect(()=>{
    load();
    const timer=setInterval(()=>setNow(Date.now()),1000);
    return ()=>{ clearInterval(timer); ++generation.current; };
  },[instructor]);

  const active=c=>Date.parse(c.startDate)>now;
  const roster=action?.kind==='Roster';
  const selected=action?.course;
  const tabs=instructor?['All courses','Upcoming','Started']:['All courses','My enrollments'];
  const inTab=(c,t)=>t==='All courses'||(t==='Upcoming'?active(c):t==='Started'?!active(c):mine.has(c.id));
  const matches=(a,q)=>a.toLowerCase().includes(q.trim().toLowerCase());
  const subjects = [...new Set(courses.map(c=>c.subject || 'General'))].sort();
  const filtered = Boolean(query || subject || filter!=='All dates');
  const shown=courses.filter(c=>inTab(c,view)
    && (filter==='All dates'||active(c)===(filter==='Upcoming'))
    && (!subject || (c.subject || 'General')===subject)
    && matches([c.title,c.description,c.instructorName,c.subject,c.id].join(' '),query))
    .sort((a,b)=>sort==='Title'?a.title.localeCompare(b.title):sort==='Most enrolled'?b.enrolledCount-a.enrolledCount:Date.parse(a.startDate)-Date.parse(b.startDate));
  const pages=Math.ceil(shown.length/pageSize);
  const current=Math.min(page,pages || 1);
  const start=(current-1)*pageSize;
  function changePage(next) {
    setPage(next);
    catalogTop.current?.focus({preventScroll:true});
    catalogTop.current?.scrollIntoView({block:'start'});
  }
  function reset(){ setPage(1); setSubject(''); setQuery(''); setFilter('All dates'); setSort('Start date'); }
  async function open(kind,course){
    setNotice(''); setProblem(''); setAction({kind,course});
    if(kind==='Roster'){
      setBusy(true); setStudents([]); setRosterQuery('');
      try {setStudents((await apiRequest('/courses/'+course.id+'/enrollments')).students);}
      catch(err){setProblem(err.message);}
      finally {setBusy(false);}
    }
  }
  async function submit(e){
    e.preventDefault();
    const fields=Object.fromEntries(new FormData(e.currentTarget));
    setBusy(true); setProblem('');
    try {
      switch(action.kind){
        case 'Create course':
          if(!fields.title.trim()||!fields.description.trim()) throw new Error('Enter a title and description.');
          await write('/courses','POST',{...fields,startDate:new Date(fields.startDate).toISOString()});
          reset(); setView('All courses'); setNotice('Course created.'); break;
        case 'Edit description':
          await write('/courses/'+selected.id,'PATCH',fields); setNotice('Description updated.'); break;
        case 'Delete course':
          await write('/courses/'+selected.id,'DELETE'); setNotice('Course deleted.'); break;
        case 'Enroll':
          await write('/enrollments','POST',{courseId:selected.id}); setNotice('You enrolled in '+selected.title+'.'); break;
        case 'Withdraw':
          await write('/enrollments/'+selected.id,'DELETE'); setNotice('You withdrew from '+selected.title+'.'); break;
      }
      setAction(null); await load();
    } catch(err){setProblem(err.message);}
    finally {setBusy(false);}
  }
  const create=action?.kind==='Create course';
  const edit=action?.kind==='Edit description';
  const people=students.filter(x=>matches(x.name+' '+x.email,rosterQuery));
  return <><Navbar/><main className="workspace">
    <div className="row">
      <div><h1>{instructor?'Course management':'Course catalog'}</h1>
      <p>{instructor?'Manage offerings and view student rosters.':'Enrollment closes when each course starts.'} Times in {zone}.</p></div>
      <div className="actions"><button onClick={load} disabled={loading||busy}><RefreshCw/>Refresh</button>
      {instructor&&<button className="primary" onClick={()=>open('Create course')}><Plus/>Create course</button>}</div>
    </div>
    <nav ref={catalogTop} tabIndex={-1} aria-label="Course views">{tabs.map(t=><button key={t} aria-pressed={view===t} onClick={()=>{setView(t);reset();}}>
      {t} <span>{courses.filter(c=>inTab(c,t)).length}</span></button>)}</nav>
    <div className="row toolbar">
      <div className="field"><Search/><input type="search" aria-label="Search courses" placeholder="Search by course, subject or instructor" value={query} onChange={e=>{setPage(1);setQuery(e.target.value)}}/></div>
      <div className="actions">
        {!instructor&&<select aria-label="Subject" value={subject} onChange={e=>{setPage(1);setSubject(e.target.value)}}>
          <option value="">All subjects</option>{subjects.map(x=><option key={x}>{x}</option>)}
        </select>}
        {!instructor&&<select aria-label="Course dates" value={filter} onChange={e=>{setPage(1);setFilter(e.target.value)}}>{['All dates','Upcoming','Started'].map(x=><option key={x}>{x}</option>)}</select>}
        <select aria-label="Sort courses" value={sort} onChange={e=>{setPage(1);setSort(e.target.value)}}>{['Start date','Title','Most enrolled'].map(x=><option key={x} value={x}>Sort by {x.toLowerCase()}</option>)}</select>
      </div>
    </div>
    {!error&&!loading&&shown.length>0&&<div className="results">
      <span aria-live="polite">{start+1}–{Math.min(start+pageSize,shown.length)} of {shown.length} {shown.length===1?'course':'courses'}</span>
      {filtered&&<button className="reset" onClick={reset}>Clear filters <X/></button>}
    </div>}
    {notice&&<div className="success" role="status">{notice}</div>}
    {error?<div className="error" role="alert">{error}</div>:loading?<div className="empty" role="status">Loading courses…</div>:
      !shown.length?<div className="empty"><BookOpen/><h2>{filtered?'No matching courses':view==='My enrollments'?'You haven’t enrolled yet':instructor&&view==='All courses'?'Create your first course':'No courses here yet'}</h2>
        {filtered?<button onClick={reset}>Clear filters</button>:view!=='All courses'?<button onClick={()=>setView('All courses')}>Browse all courses</button>:<p>{instructor?'Add a title, description and start date to publish.':'New courses will appear here when instructors publish them.'}</p>}</div>:
      <section className="grid" aria-label="Courses">{shown.slice(start,start+pageSize).map(c=>{
        const joined=mine.has(c.id);
        return <article className="card" key={c.id}>
          <div className="row"><span className="discipline" data-name={c.subject}><SubjectMark subject={c.subject}/>{c.subject || 'Course'}</span><span className={'tag '+(joined?'enrolled':active(c)?'':'closed')}>{joined?'Enrolled':active(c)?'Open':'Started'}</span></div>
          <div className="summary"><h2><button className="title-link" onClick={()=>open('Course details',c)}>{c.title}</button></h2><p>{c.description}</p></div>
          <div className="details">
            {c.instructorName&&c.subject!==c.instructorName&&<strong>{c.instructorName}</strong>}
            <div className="actions"><CalendarDays/>{date(c.startDate)}</div>
            <div className="row study-row">
              <div className="actions"><Users/>{c.enrolledCount} enrolled</div>
              <button className="flash-link" onClick={()=>{setProblem('');setAction({kind:'Flashcard',initial:c,deck:shown});}}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <rect x="3" y="8" width="18" height="13" rx="2"/><path d="M5 5h14M8 2h8M15 8v7l2-1.5 2 1.5V8"/>
                </svg>Flashcard
              </button>
            </div>
          </div>
          <footer>{instructor?<>
            <button onClick={()=>open('Roster',c)}>View roster</button>
            <button aria-label={'Edit '+c.title} title="Edit description" onClick={()=>open('Edit description',c)}><Pencil/></button>
            <button className="danger" aria-label={'Delete '+c.title} title={c.enrolledCount?'Students are enrolled':'Delete course'} disabled={c.enrolledCount>0} onClick={()=>open('Delete course',c)}><Trash2/></button>
          </>:<>
            <button disabled={!active(c)} className={joined?'':'primary'} onClick={()=>open(joined?'Withdraw':'Enroll',c)}>{!active(c)?'Enrollment closed':joined?'Withdraw':'Enroll'}</button>
            {joined&&<button title="Download calendar event" aria-label="Download calendar event" onClick={()=>calendar(c)}><Download/></button>}
          </>}</footer>
        </article>;
      })}</section>}
    {!loading&&!error&&pages>1&&<nav className="pager" aria-label="Catalog pages">
      <button aria-label="Previous page" disabled={current===1} onClick={()=>changePage(current-1)}><ChevronLeft/></button>
      {Array.from({length:pages},(_,i)=>i+1).filter(n=>pages<=5 || Math.abs(n-current)<3).map(n=>
        <button key={n} aria-label={'Page '+n} aria-current={n===current?'page':undefined} onClick={()=>changePage(n)}>{n}</button>)}
      <button aria-label="Next page" disabled={current===pages} onClick={()=>changePage(current+1)}><ChevronRight/></button>
    </nav>}
    {action&&<Modal title={action.kind} busy={busy} close={()=>setAction(null)}>
      {selected&&<p>{selected.title} · {date(selected.startDate)}</p>}
      {problem&&<div className="error" role="alert">{problem}</div>}
      {action.kind==='Flashcard'?<StudyCard courses={action.deck} initial={action.initial}/>:action.kind==='Course details'?<>
        <p className="full-description">{selected.description}</p>
        <div className="details"><strong>{selected.instructorName || 'Your course'}</strong>
        <span>{selected.enrolledCount} enrolled · {active(selected)?'Open for enrollment':'Enrollment closed'}</span></div>
        {!instructor&&active(selected)&&!mine.has(selected.id)&&<button className="primary wide" onClick={()=>open('Enroll',selected)}>Enroll</button>}
      </>:roster?<div className="roster">
        <input aria-label="Search roster" type="search" value={rosterQuery} placeholder="Search name or email" onChange={e=>setRosterQuery(e.target.value)}/>
        {people.length>0&&<button type="button" onClick={()=>exportRoster(people)}><Download/>Export CSV ({people.length})</button>}
        {busy?<p>Loading roster…</p>:!people.length&&!problem?<p>{rosterQuery?'No matching students.':'No students enrolled yet.'}</p>:people.map(x=><div className="row" key={x.enrollmentId}><div><strong>{x.name}</strong><p>{x.email}</p></div><small>{date(x.enrolledAt)}</small></div>)}
      </div>:<form onSubmit={submit}>
        {create&&<label>Title<input name="title" required maxLength={120}/></label>}
        {(edit||create)&&<label>Description<textarea name="description" required defaultValue={selected?.description} maxLength={2000}/></label>}
        {create&&<label>Start date and time ({zone})<input type="datetime-local" required name="startDate"/></label>}
        {action.kind==='Delete course'&&<p>This permanently removes the course.</p>}
        <button disabled={busy} className="primary wide">{busy?'Saving…':edit?'Save changes':action.kind}</button>
      </form>}
    </Modal>}
  </main></>;
}
