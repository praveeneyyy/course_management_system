import { useEffect, useState } from 'react';
import { RotateCw, ChevronLeft, ChevronRight } from 'lucide-react';
import { apiRequest } from '../api/client';
import SubjectMark from './SubjectMark';

function Prompt({course}) {
  const [card,setCard]=useState(null);
  const [error,setError]=useState('');
  const [attempt,setAttempt]=useState(0);
  const [answer,setAnswer]=useState(false);
  useEffect(()=>{
    let active=true;
    setError('');
    apiRequest('/courses/'+encodeURIComponent(course.id)+'/flashcard')
      .then(data=>{if(active) setCard(data);})
      .catch(err=>{if(active) setError(err.message);});
    return ()=>{active=false;};
  },[course.id,attempt]);

  if(error) return <div role="alert" className="error">{error}
    <button onClick={()=>setAttempt(n=>n+1)}>Try again</button></div>;
  if(!card) return <p className="study-loading" role="status">Loading question…</p>;
  return <button className={'study-face'+(answer?' answer':'')} onClick={()=>setAnswer(x=>!x)}
    aria-label={answer?'Show question':'Reveal answer'} aria-describedby="study-text">
    <span className="study-label"><SubjectMark subject={course.subject}/>{answer?'Answer':'Question'}</span>
    <span key={String(answer)} className="study-text" id="study-text" aria-live="polite">
      {answer?card.answer:card.question}
    </span>
    <span className="study-turn"><RotateCw/>{answer?'Show question':'Reveal answer'}</span>
  </button>;
}

export default function StudyCard({courses,initial}) {
  const [index,setIndex]=useState(()=>courses.findIndex(c=>c.id===initial.id));
  const course=courses[index];
  return <section className="study">
    <h3 aria-live="polite">{course.title}</h3>
    <Prompt key={course.id} course={course}/>
    <div className="row study-controls">
      <button aria-label="Previous flashcard" disabled={index===0} onClick={()=>setIndex(index-1)}><ChevronLeft/></button>
      <span>{index+1} of {courses.length}</span>
      <button aria-label="Next flashcard" disabled={index===courses.length-1} onClick={()=>setIndex(index+1)}><ChevronRight/></button>
    </div>
  </section>;
}
