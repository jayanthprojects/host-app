import { useEffect, useState } from 'react';
import { supabase } from './supabase';

type Episode = { id: string; number: number; title: string };

export default function Episodes({ storyId }: { storyId: string }) {
  const [episodes, setEpisodes] = useState<Episode[]>([]);
  const [title, setTitle] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);

  async function load() {
    const { data, error } = await supabase.from('episodes')
      .select('id, number, title').eq('story_id', storyId).order('number');
    if (error) alert(error.message);
    else setEpisodes(data);
  }

  useEffect(() => { load(); }, [storyId]);

  async function upload() {
    if (!title.trim() || !file) return alert('Enter a title and choose an audio file');
    setBusy(true);
    const audio_path = `${storyId}/${crypto.randomUUID()}.${file.name.split('.').pop()}`;

    let { error } = await supabase.storage.from('audio').upload(audio_path, file);
    if (!error) {
      const number = (episodes.at(-1)?.number ?? 0) + 1;
      ({ error } = await supabase.from('episodes')
        .insert({ story_id: storyId, number, title: title.trim(), audio_path }));
    }

    setBusy(false);
    if (error) return alert(error.message);
    setTitle('');
    setFile(null);
    load();
  }

  return (
    <div style={{ marginLeft: 20 }}>
      {episodes.map(ep => <p key={ep.id}>{ep.number}. {ep.title}</p>)}
      <input placeholder="Episode title" value={title}
        onChange={e => setTitle(e.target.value)} />
      <input key={episodes.length} type="file" accept="audio/*"
        onChange={e => setFile(e.target.files?.[0] ?? null)} />
      <button onClick={upload} disabled={busy}>
        {busy ? 'Uploading...' : 'Upload episode'}
      </button>
    </div>
  );
}
