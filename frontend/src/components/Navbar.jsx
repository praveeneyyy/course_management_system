import { LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Brand from './Brand';

export default function Navbar() {
  const { user, logout } = useAuth();
  return <header><div className="top"><Brand/>
    <div className="actions">
      <span className="avatar">{user.name.trim().slice(0,1).toUpperCase()}</span>
      <div className="account">{user.name}<small>{user.role==='ADMIN'?'Admin':user.role==='STUDENT'?'Student':'Instructor'}</small></div>
      <button className="icon" onClick={logout} title="Sign out" aria-label="Sign out"><LogOut/></button>
    </div>
  </div></header>;
}
