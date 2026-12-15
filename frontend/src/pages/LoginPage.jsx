import { useState, useEffect } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, Mail, LockKeyhole, UserRound } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Brand from '../components/Brand';

export default function LoginPage({ signup = false }) {
  const { user, login, register } = useAuth();
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [slow, setSlow] = useState(false);
  const [error, setError] = useState(location.search.includes('expired=1') ? 'Your session ended. Sign in again.' : '');
  useEffect(() => {
    if (!busy) return;
    const timer = setTimeout(() => setSlow(true), 4500);
    return () => clearTimeout(timer);
  }, [busy]);
  if (user) return <Navigate to="/" replace />;
  async function submit(event) {
    event.preventDefault();
    const { name, email, password, role } = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true); setError(''); setSlow(false);
    try {
      if (signup) await register(name.trim(), email.trim(), password, role);
      else await login(email.trim(), password);
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }
  return <main className="entry">
    <aside className="poster">
      <Brand/>
      <div><div className="eyebrow">Academic portal</div>
      <h1>Course enrollment,<br/><em>in one place.</em></h1></div>
      <img src="/campus.svg" alt=""/>
    </aside>
    <section className="entry-body">
      <form className="access" onSubmit={submit}>
        <Brand/>
        <h2>{signup ? 'Create account' : 'Welcome back'}</h2>
        <p>{signup ? 'Choose how you’ll use Coursework.' : 'Sign in to your academic workspace.'}</p>
        {signup && <><fieldset><legend>Account type</legend>
          {['Student','Instructor'].map((role,i)=><label key={role}><input type="radio" name="role" value={role.toUpperCase()} defaultChecked={!i}/>{role}</label>)}
        </fieldset>
        <label>Full name<span className="field"><UserRound/><input name="name" autoComplete="name" required maxLength={100} pattern=".*\S.*" placeholder="Your full name"/></span></label></>}
        <label>Email address<span className="field"><Mail/><input name="email" type="email" autoComplete="email" placeholder="you@university.edu" required maxLength={254}/></span></label>
        <div><label htmlFor="pass">Password</label><div className="field"><LockKeyhole/>
          <input id="pass" type={show?'text':'password'} name="password" autoComplete={signup?'new-password':'current-password'} minLength={signup?6:1} placeholder={signup?'At least 6 characters':'Enter your password'} required/>
          <button type="button" className="icon" aria-label={show?'Hide password':'Show password'} onClick={()=>setShow(!show)}>{show?<EyeOff/>:<Eye/>}</button>
        </div></div>
        {error && <div className="error" role="alert">{error}</div>}
        <button className="primary wide" disabled={busy}>{busy ? 'Connecting…' : signup ? 'Create account' : 'Sign in'}<ArrowRight/></button>
        {busy && slow && <small role="status">The server is waking up. This can take up to two minutes.</small>}
        <div className="alternate">{signup?'Already registered?':'New to Coursework?'} <Link to={signup?'/login':'/register'}>{signup?'Sign in':'Create account'}</Link></div>
      </form>
    </section>
  </main>;
}
