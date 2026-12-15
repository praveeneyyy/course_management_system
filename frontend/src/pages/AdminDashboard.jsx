import { useState } from 'react';
import { UserRound, Mail, LockKeyhole } from 'lucide-react';
import Navbar from '../components/Navbar';
import { apiRequest } from '../api/client';

export default function AdminDashboard() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const { name, email, password } = Object.fromEntries(new FormData(form));
    setBusy(true);
    setError('');
    setSuccess('');
    try {
      const { user } = await apiRequest('/auth/instructors', {
        method: 'POST',
        body: JSON.stringify({ name: name.trim(), email: email.trim(), password }),
      });
      form.reset();
      setSuccess('Instructor account created for ' + user.email + '.');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return <>
    <Navbar />
    <main className="entry-body">
      <form className="access" onSubmit={submit}>
        <div className="eyebrow">Administration</div>
        <h1>Add instructor</h1>
        <p>Instructors can create courses and view their class rosters. Share sign-in details privately.</p>
        <label>Full name<span className="field"><UserRound />
          <input name="name" autoComplete="off" required maxLength={100} pattern=".*\S.*" />
        </span></label>
        <label>Email address<span className="field"><Mail />
          <input name="email" type="email" autoComplete="off" required maxLength={254} />
        </span></label>
        <label>Password<span className="field"><LockKeyhole />
          <input name="password" type="password" autoComplete="new-password" required minLength={6} placeholder="At least 6 characters" />
        </span></label>
        {error && <div role="alert" className="error">{error}</div>}
        {success && <p role="status">{success}</p>}
        <button className="primary wide" disabled={busy}>{busy ? 'Creating…' : 'Add instructor'}</button>
      </form>
    </main>
  </>;
}
