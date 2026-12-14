import { useCallback,useEffect,useState } from 'react';
import { incidentsApi } from '../services/api.js';
import { PageIntro } from '../components/UI.jsx';

function elapsedLabel(milliseconds){
  if(milliseconds==null)return 'No timed resolutions yet';
  const minutes=milliseconds/60000;
  if(minutes<60)return `${Math.max(1,Math.round(minutes))} min`;
  const hours=minutes/60;
  if(hours<24)return `${Math.round(hours*10)/10} hr`;
  return `${Math.round(hours/24*10)/10} days`;
}

export default function InsightsPage(){
  const[data,setData]=useState(null),[error,setError]=useState(''),[loading,setLoading]=useState(true);
  const load=useCallback(async signal=>{setError('');try{setData(await incidentsApi.insights(signal))}catch(e){if(e.name!=='AbortError')setError(e.message)}finally{if(!signal?.aborted)setLoading(false)}},[]);
  useEffect(()=>{const controller=new AbortController();load(controller.signal);return()=>controller.abort()},[load]);

  return <main className="container insights-page">
    <PageIntro number="02" eyebrow="ENGINEERING INSIGHTS" title="Patterns in the archive." description="A measured view of the incidents recorded here."/>
    {loading?<p className="state-message">Reading the incident archive…</p>:error?<div className="error-state" role="alert"><strong>Insights are unavailable.</strong><p>{error}</p><button className="text-button" onClick={()=>{setLoading(true);load()}}>Try again</button></div>:data.total===0?<section className="insights-empty"><span className="eyebrow">NO RECORDS YET</span><h2>Insights follow the incidents.</h2><p>Once incidents are recorded, this page will summarize their actual severity, tags, and elapsed resolution time.</p></section>:<>
      <section className="insights-stats" aria-label="Incident summary"><div><span className="insight-value">{data.total}</span><span className="stat-label">Total incidents</span></div><div><span className="insight-value">{data.active}</span><span className="stat-label">Active incidents</span></div><div><span className="insight-value">{data.resolved}</span><span className="stat-label">Resolved incidents</span></div><div><span className="insight-value">{data.resolutionRate.toFixed(1)}%</span><span className="stat-label">Resolution rate</span></div></section>
      <section className="insight-block"><div className="insight-heading"><span className="eyebrow">01 — TIME TO RESOLUTION</span><span className="mono">ELAPSED TIME</span></div><p className="average-time">{elapsedLabel(data.averageElapsedResolutionMs)}</p><p className="muted-copy">Average elapsed time from incident creation to resolution, across {data.resolvedWithTimestamps} resolved {data.resolvedWithTimestamps===1?'incident':'incidents'} with valid timestamps. This is not active debugging time.</p></section>
      <div className="insight-columns"><section className="insight-block"><div className="insight-heading"><span className="eyebrow">02 — SEVERITY</span><span className="mono">DISTRIBUTION</span></div><div className="bar-list">{data.severityDistribution.map(item=>{const width=data.total?item.count/data.total*100:0;return <div className="bar-row" key={item.severity}><span>{item.severity}</span><div className="bar-track"><div className={`bar-fill severity-bar-${item.severity}`} style={{width:`${width}%`}}/></div><span className="bar-count mono">{item.count}</span></div>})}</div></section>
      <section className="insight-block"><div className="insight-heading"><span className="eyebrow">03 — TECHNOLOGY TAGS</span><span className="mono">MOST FREQUENT</span></div>{data.topTags.length?<div className="bar-list">{data.topTags.map(item=>{const maximum=data.topTags[0].count||1;return <div className="bar-row" key={item.tag}><span>{item.tag}</span><div className="bar-track"><div className="bar-fill tag-bar" style={{width:`${item.count/maximum*100}%`}}/></div><span className="bar-count mono">{item.count}</span></div>})}</div>:<p className="muted-copy">No technology tags have been recorded.</p>}</section></div>
    </>}
  </main>
}
