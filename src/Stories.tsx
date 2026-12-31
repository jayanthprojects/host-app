import { useEffect, useState } from 'react';
import { supabase } from './supabase';
import Episodes from './Episodes';

type Story = { id: string; title: string; published: boolean };

export default function Stories({ userId }: { userId: string }) {
  const [stories, setStories] = useState<Story[]>([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [cover, setCover] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);

  async function load() {
    const { data, error } = await supabase.from('stories')
      .select('id, title, published').eq('host_id', userId);
    if (error) alert(error.message);
    else setStories(data);
  }

  useEffect(() => { load(); }, [userId]);

  async function create() {
    if (!title.trim()) return alert('Enter a title');
    setBusy(true);
    let cover_path = null;

    if (cover) {
      cover_path = `${crypto.randomUUID()}.${cover.name.split('.').pop()}`;
      const { error } = await supabase.storage.from('covers').upload(cover_path, cover);
      if (error) { setBusy(false); return alert(error.message); }
    }

    const { error } = await supabase.from('stories')
      .insert({ title: title.trim(), description, cover_path });
    setBusy(false);
    if (error) return alert(error.message);
    setTitle('');
    setDescription('');
    load();
  }

  async function togglePublish(story: Story) {
    const { error } = await supabase.from('stories')
      .update({ published: !story.published }).eq('id', story.id);
    if (error) alert(error.message);
    else load();
  }

  return (
    <section>
      <h2>New story</h2>
      <p><input placeholder="Title" value={title}
        onChange={e => setTitle(e.target.value)} /></p>
      <p><textarea placeholder="Description" value={description}
        onChange={e => setDescription(e.target.value)} /></p>
      <p>Cover: <input type="file" accept="image/*"
        onChange={e => setCover(e.target.files?.[0] ?? null)} /></p>
      <button onClick={create} disabled={busy}>
        {busy ? 'Saving...' : 'Create story'}
      </button>

      <h2>My stories</h2>
            {stories.map(s => (
        <div key={s.id}>
          <h3>
            {s.title}{' '}
            <button onClick={() => togglePublish(s)}>
              {s.published ? 'Unpublish' : 'Publish'}
            </button>
          </h3>
          <Episodes storyId={s.id} />
        </div>
      ))}
        <p key={s.id}>
          {s.title}{' '}
          <button onClick={() => togglePublish(s)}>
            {s.published ? 'Unpublish' : 'Publish'}
          </button>
        </p>
      ))}
    </section>
  );
}
