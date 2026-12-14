import { useCallback,useEffect,useState } from 'react';
import { Link,useNavigate,useParams } from 'react-router-dom';
import { incidentsApi } from '../services/api.js';
import { downloadIncidentMarkdown } from '../services/incidentExport.js';
import { ErrorState,Severity,Status } from '../components/UI.jsx';

const dateTime=value=>new Date(value).toLocaleString(undefined,{dateStyle:'medium',timeStyle:'short'});

export default function IncidentDetailPage(){
  const{id}=useParams(),navigate=useNavigate();
  const[incident,setIncident]=useState(null),[loading,setLoading]=useState(true),[error,setError]=useState(''),[note,setNote]=useState(''),[saving,setSaving]=useState(false),[noteError,setNoteError]=useState(''),[notice,setNotice]=useState(''),[deleting,setDeleting]=useState(false);
  const load=useCallback(async signal=>{setError('');try{setIncident(await incidentsApi.get(id,signal))}catch(e){if(e.name!=='AbortError')setError(e.message)}finally{if(!signal?.aborted)setLoading(false)}},[id]);
  useEffect(()=>{const controller=new AbortController();load(controller.signal);return()=>controller.abort()},[load]);
  async function addNote(event){event.preventDefault();if(!note.trim()){setNoteError('Write an investigation note before adding it.');return}setSaving(true);setNoteError('');try{setIncident(await incidentsApi.addNote(id,note.trim()));setNote('');setNotice('Investigation note added.')}catch(e){setNoteError(e.message)}finally{setSaving(false)}}
  async function remove(){if(!window.confirm('Delete this incident permanently? This action cannot be undone.'))return;setDeleting(true);setError('');try{await incidentsApi.remove(id);navigate('/')}catch(e){setError(e.message);setDeleting(false)}}
  if(loading)return <main className="container"><p className="state-message">Opening case file…</p></main>;
  if(error&&!incident)return <main className="container"><ErrorState message={error} onRetry={()=>{setLoading(true);load()}}/><Link className="back-link" to="/">← Back to archive</Link></main>;
  if(!incident)return null;
  const timeline=[...(incident.timeline||[])].sort((a,b)=>new Date(a.createdAt)-new Date(b.createdAt));

  return <main className="container detail-container">
    <Link className="back-link" to="/">← Back to archive</Link>
    {error&&<div className="form-alert" role="alert">{error}</div>}
    <div className="detail-top"><div><span className="eyebrow mono">CR-{incident._id.slice(-6).toUpperCase()} / CASE FILE</span><h1>{incident.title}</h1><div className="detail-badges"><Status value={incident.status}/><Severity value={incident.severity}/>{incident.tags?.map(tag=><span className="tag" key={tag}>{tag}</span>)}</div></div><div className="detail-actions"><button className="button button-secondary" onClick={()=>downloadIncidentMarkdown(incident)}>Export Markdown</button><Link className="button button-secondary" to={`/incidents/${id}/edit`}>Edit record</Link><button className="button button-danger" onClick={remove} disabled={deleting}>{deleting?'Deleting…':'Delete'}</button></div></div>
    <div className="timestamps mono"><span>Created {dateTime(incident.createdAt)}</span><span>Updated {dateTime(incident.updatedAt)}</span></div>
    <div className="case-grid"><div className="case-main">
      <section className="content-section"><h2>01 — Description</h2><p className="preserve-lines">{incident.description}</p></section>
      {incident.errorMessage&&<section className="content-section"><h2>02 — Error message</h2><pre className="error-block"><code>{incident.errorMessage}</code></pre></section>}
      <section className="content-section timeline-section"><div className="timeline-heading"><h2>03 — Investigation</h2><span className="mono">{timeline.length.toString().padStart(2,'0')} ENTRIES</span></div>{timeline.length?<ol className="timeline">{timeline.map(entry=><li key={entry._id}><time className="mono" dateTime={entry.createdAt}>{dateTime(entry.createdAt)}</time><p className="preserve-lines">{entry.note}</p></li>)}</ol>:<p className="muted-copy">No investigation notes yet. Record what you try as you go.</p>}<form className="note-form" onSubmit={addNote}><label className="form-field"><span>Add an investigation note</span><textarea value={note} onChange={event=>{setNote(event.target.value);setNoteError('')}} maxLength="3000" rows="3" placeholder="What did you inspect, change or learn?"/></label>{noteError&&<small className="field-error" role="alert">{noteError}</small>}{notice&&<small className="success-message" role="status">{notice}</small>}<button className="button button-primary" disabled={saving}>{saving?'Adding…':'Add note'}</button></form></section>
    </div><aside className="case-side">
      <section className="content-section"><h2>04 — Root cause</h2>{incident.rootCause?<p className="preserve-lines">{incident.rootCause}</p>:<p className="muted-copy">Not documented yet.</p>}</section>
      <section className="content-section resolution-section"><h2>05 — Resolution</h2>{incident.status==='resolved'?<><span className="resolution-stamp">RESOLVED{incident.resolvedAt?` · ${new Date(incident.resolvedAt).toLocaleDateString()}`:''}</span><p className="preserve-lines">{incident.resolution}</p></>:<p className="muted-copy">Close the loop by recording the root cause and resolution when this incident is resolved.</p>}</section>
      <section className="content-section prevention-section"><h2>Lessons for next time.</h2><p className="muted-copy">How can this problem be prevented in the future?</p><p className="preserve-lines prevention-copy">{incident.preventionNotes||'No prevention notes recorded.'}</p></section>
    </aside></div>
  </main>
}
