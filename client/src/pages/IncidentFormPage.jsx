import { useEffect,useState } from 'react';
import { Link,useNavigate,useParams } from 'react-router-dom';
import { incidentsApi } from '../services/api.js';
import { ErrorState,PageIntro,Status } from '../components/UI.jsx';

const blank={title:'',description:'',errorMessage:'',severity:'medium',status:'open',tags:'',rootCause:'',resolution:'',preventionNotes:''};
function convert(item){return {title:item.title||'',description:item.description||'',errorMessage:item.errorMessage||'',severity:item.severity||'medium',status:item.status||'open',tags:(item.tags||[]).join(', '),rootCause:item.rootCause||'',resolution:item.resolution||'',preventionNotes:item.preventionNotes||''}}
function parseTags(value){return value.split(',').map(tag=>tag.trim()).filter(Boolean)}

export default function IncidentFormPage({mode}){
  const{id}=useParams(),navigate=useNavigate();
  const[form,setForm]=useState(blank),[loading,setLoading]=useState(mode==='edit'),[saving,setSaving]=useState(false),[error,setError]=useState(''),[fieldErrors,setFieldErrors]=useState({});
  const[similar,setSimilar]=useState([]),[similarLoading,setSimilarLoading]=useState(false),[similarError,setSimilarError]=useState('');

  useEffect(()=>{
    if(mode!=='edit')return;
    const controller=new AbortController();
    incidentsApi.get(id,controller.signal).then(item=>setForm(convert(item))).catch(e=>{if(e.name!=='AbortError')setError(e.message)}).finally(()=>{if(!controller.signal.aborted)setLoading(false)});
    return()=>controller.abort();
  },[id,mode]);

  useEffect(()=>{
    if(mode!=='create')return;
    const input={title:form.title,errorMessage:form.errorMessage,description:form.description,tags:parseTags(form.tags)};
    const hasContent=[input.title,input.errorMessage,input.description].some(value=>value.trim())||input.tags.length>0;
    setSimilar([]);setSimilarError('');
    if(!hasContent){setSimilarLoading(false);return}
    const controller=new AbortController();
    const timer=setTimeout(()=>{
      setSimilarLoading(true);
      incidentsApi.similar(input,controller.signal).then(setSimilar).catch(e=>{if(e.name!=='AbortError')setSimilarError(e.message)}).finally(()=>{if(!controller.signal.aborted)setSimilarLoading(false)});
    },350);
    return()=>{clearTimeout(timer);controller.abort()};
  },[form.title,form.errorMessage,form.description,form.tags,mode]);

  const change=e=>{const{name,value}=e.target;setForm(prev=>({...prev,[name]:value}));setFieldErrors(prev=>({...prev,[name]:''}))};
  async function submit(e){
    e.preventDefault();setError('');setFieldErrors({});
    const data={...form,tags:parseTags(form.tags)};setSaving(true);
    try{const item=mode==='edit'?await incidentsApi.update(id,data):await incidentsApi.create(data);navigate(`/incidents/${item._id}`)}
    catch(e){setError(e.message);const next={};e.errors?.forEach(item=>{const field=item.path||item.field;if(field)next[field]=item.msg||item.message});setFieldErrors(next)}
    finally{setSaving(false)}
  }

  if(loading)return <main className="container"><p className="state-message">Loading incident…</p></main>;
  if(error&&mode==='edit'&&!form.title)return <main className="container"><ErrorState message={error}/><Link to="/" className="text-button">← Back to archive</Link></main>;
  return <main className="container form-container">
    <Link className="back-link" to={mode==='edit'?`/incidents/${id}`:'/'}>← {mode==='edit'?'Cancel editing':'Back to archive'}</Link>
    <PageIntro number={mode==='edit'?'03':'02'} eyebrow={mode==='edit'?'REVISE THE RECORD':'CAPTURE AN INCIDENT'} title={mode==='edit'?'Edit incident.':'New incident.'} description="Keep the details clear enough for your future self."/>
    {error&&<div className="form-alert" role="alert">{error}</div>}
    <form className="incident-form" onSubmit={submit}>
      <fieldset className="form-section"><legend><span>01</span> — THE PROBLEM</legend>
        <label className="form-field"><span>Title <b>*</b></span><input name="title" value={form.title} onChange={change} maxLength="120" required aria-invalid={!!fieldErrors.title}/>{fieldErrors.title&&<small className="field-error">{fieldErrors.title}</small>}</label>
        <label className="form-field"><span>Description <b>*</b></span><textarea name="description" value={form.description} onChange={change} rows="4" maxLength="5000" required placeholder="What happened, and what was the impact?"/>{fieldErrors.description&&<small className="field-error">{fieldErrors.description}</small>}</label>
        <label className="form-field"><span>Error message</span><textarea className="mono-input" name="errorMessage" value={form.errorMessage} onChange={change} rows="4" maxLength="10000" placeholder="Paste the relevant error or stack trace"/></label>
        {mode==='create'&&(similarLoading||similar.length>0||similarError)&&<section className="similar-panel" aria-live="polite"><h2>Previously investigated</h2>{similarLoading&&<p className="muted-copy">Checking the archive…</p>}{similarError&&<p className="field-error">{similarError}</p>}{similar.map(item=><article className="similar-match" key={item._id}><div><Link to={`/incidents/${item._id}`}>{item.title} ↗</Link><Status value={item.status}/></div><p>Matching terms: {item.matchingKeywords.join(', ')}</p></article>)}</section>}
      </fieldset>
      <fieldset className="form-section"><legend><span>02</span> — CLASSIFICATION</legend><div className="form-grid"><label className="form-field"><span>Severity</span><select name="severity" value={form.severity} onChange={change}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option><option value="critical">Critical</option></select></label><label className="form-field"><span>Status</span><select name="status" value={form.status} onChange={change}><option value="open">Open</option><option value="investigating">Investigating</option><option value="resolved">Resolved</option></select></label></div><label className="form-field"><span>Tags <small>Comma separated, up to 10</small></span><input name="tags" value={form.tags} onChange={change} placeholder="mongodb, api, deployment"/>{fieldErrors.tags&&<small className="field-error">{fieldErrors.tags}</small>}</label></fieldset>
      <fieldset className="form-section"><legend><span>03</span> — RESOLUTION</legend>{form.status==='resolved'&&<p className="form-hint">Resolved incidents need both a root cause and a resolution.</p>}<label className="form-field"><span>Root cause {form.status==='resolved'&&<b>*</b>}</span><textarea name="rootCause" value={form.rootCause} onChange={change} rows="3" maxLength="5000" required={form.status==='resolved'} placeholder="What was the underlying cause?"/>{fieldErrors.rootCause&&<small className="field-error">{fieldErrors.rootCause}</small>}</label><label className="form-field"><span>Resolution {form.status==='resolved'&&<b>*</b>}</span><textarea name="resolution" value={form.resolution} onChange={change} rows="3" maxLength="5000" required={form.status==='resolved'} placeholder="What fixed the issue?"/>{fieldErrors.resolution&&<small className="field-error">{fieldErrors.resolution}</small>}</label></fieldset>
      <fieldset className="form-section"><legend><span>04</span> — Lessons for next time.</legend><p className="form-hint">How can this problem be prevented in the future?</p><label className="form-field"><span>Prevention notes</span><textarea name="preventionNotes" value={form.preventionNotes} onChange={change} rows="3" maxLength="5000" placeholder="Record a safeguard, check, or practice that could prevent recurrence."/>{fieldErrors.preventionNotes&&<small className="field-error">{fieldErrors.preventionNotes}</small>}</label></fieldset>
      <div className="form-actions"><Link className="button button-secondary" to={mode==='edit'?`/incidents/${id}`:'/'}>Cancel</Link><button className="button button-primary" type="submit" disabled={saving}>{saving?'Saving…':'Save incident'}</button></div>
    </form>
  </main>
}
