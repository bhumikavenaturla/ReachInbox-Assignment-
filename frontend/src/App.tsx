import React, { useEffect, useState } from 'react';

type Email = {
  id: string;
  subject?: string;
  from?: string;
  text?: string;
  date?: string;
  ai_label?: string;
};

export default function App() {
  const [emails, setEmails] = useState<Email[]>([]);
  const [q, setQ] = useState('');
  useEffect(() => {
    fetch('http://localhost:4000/emails')
      .then(r=>r.json())
      .then(setEmails);
  }, []);

  async function search() {
    const res = await fetch(`http://localhost:4000/search?q=${encodeURIComponent(q)}`);
    const data = await res.json();
    setEmails(data);
  }

  async function markInterested(id:string) {
    await fetch('http://localhost:4000/mark-interested', {
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({id})
    });
    alert('Marked Interested (Slack/webhook triggered)');
  }

  return (
    <div style={{padding:20}}>
      <h1>ReachInbox - Emails</h1>
      <div>
        <input value={q} onChange={e=>setQ(e.target.value)} placeholder="search..." />
        <button onClick={search}>Search</button>
      </div>
      <ul>
        {emails.map(e=>(
          <li key={e.id} style={{border:'1px solid #ddd', margin:8, padding:8}}>
            <div><strong>{e.subject}</strong> — {e.from} — {e.date}</div>
            <div>{e.text?.slice(0,300)}</div>
            <div>AI Label: {e.ai_label || '—'}</div>
            <button onClick={()=>markInterested(e.id)}>Mark Interested</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
