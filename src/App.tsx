import { useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from './supabase';
import Stories from './Stories';

export default function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isNew, setIsNew] = useState(false); // false = log in, true = sign up

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  async function submit() {
    const details = { email: email.trim(), password };
    const { data, error } = isNew
      ? await supabase.auth.signUp({ ...details, options: { data: { role: 'host' } } })
      : await supabase.auth.signInWithPassword(details);
    if (error) alert(error.message);
    else if (!data.session) alert('Check your email to confirm your account.');
  }

  if (session) return (
    <main>
      <p>Logged in as {session.user.email}</p>
      <button onClick={() => supabase.auth.signOut()}>Log out</button>
      <Stories userId={session.user.id} />
    </main>
  );

  return (
    <main>
      <h1>{isNew ? 'Host Sign Up' : 'Host Login'}</h1>
      <input type="email" placeholder="Email" value={email}
        onChange={e => setEmail(e.target.value)} />
      <input type="password" placeholder="Password" value={password}
        onChange={e => setPassword(e.target.value)} />
      <button onClick={submit}>{isNew ? 'Create account' : 'Log in'}</button>
      <p>
        <button onClick={() => setIsNew(!isNew)}>
          {isNew ? 'I already have an account' : 'Create a new account'}
        </button>
      </p>
    </main>
  );
}
