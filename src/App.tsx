import { useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from './supabase';

export default function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  async function login() {
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error) alert(error.message);
  }

  if (session) return (
    <main>
      <p>Logged in as {session.user.email}</p>
      <button onClick={() => supabase.auth.signOut()}>Log out</button>
    </main>
  );

  return (
    <main>
      <h1>Host Login</h1>
      <input type="email" placeholder="Email" value={email}
        onChange={e => setEmail(e.target.value)} />
      <input type="password" placeholder="Password" value={password}
        onChange={e => setPassword(e.target.value)} />
      <button onClick={login}>Log in</button>
    </main>
  );
}
