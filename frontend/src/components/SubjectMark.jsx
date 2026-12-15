export default function SubjectMark({ subject }) {
  const shapes = {
    Programming: <path d="M2 24 11 8h7L9 24zm12 0 9-16h7l-9 16z"/>,
    'Data Science': <path d="M3 16h6v11H3zm10-6h6v17h-6zm10-6h6v23h-6z"/>,
    'Web Development': <g fill="none" stroke="currentColor" strokeWidth="3">
      <circle cx="12" cy="16" r="9"/><circle cx="20" cy="16" r="9"/></g>,
    'Computer Systems': <path d="M4 4h10v10H4zm14 0h10v10H18zM4 18h10v10H4zm14 5 5-5 5 5-5 5z"/>,
    'AI & ML': <g>{[0,60,120].map(angle=><ellipse key={angle} cx="16" cy="16" rx="4" ry="14" transform={'rotate('+angle+' 16 16)'}/>)}</g>,
    'Cloud & DevOps': <path d="M3 13 16 4l13 9v6l-13-9-13 9zm0 10 13-9 13 9v6l-13-9-13 9z"/>
  };
  return <svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true">
    {shapes[subject] || <path d="M4 6h11v21L4 24zm13 0h11v18l-11 3z"/>}
  </svg>;
}
