import { Link } from 'react-router-dom';
import { PageIntro } from '../components/UI.jsx';

const principles=[
  {letter:'C',word:'Capture',description:'Document the problem before the details are lost.'},
  {letter:'R',word:'Resolve',description:'Find and record an effective solution.'},
  {letter:'I',word:'Investigate',description:'Understand the underlying cause, not just the symptoms.'},
  {letter:'S',word:'Store',description:'Preserve debugging knowledge for future reference.'},
  {letter:'P',word:'Prevent',description:'Learn from past incidents to reduce recurrence.'}
];

export default function AboutPage(){
  return <main className="container about-page">
    <PageIntro number="03" eyebrow="ABOUT CRISP" title="Fix it once. Know it forever." description="Every problem leaves behind knowledge worth preserving."/>
    <section className="about-lead"><p>CRISP is a personal developer incident journal for the moments when software does not behave as expected. It keeps the problem, investigation, root cause, and resolution together so the next investigation can start with what you already learned.</p><p className="muted-copy">Capture, Resolve, Investigate, Store, Prevent describes the product’s philosophy. These ideas inform the journal; they are not a required sequence.</p></section>
    <section className="principles" aria-label="The CRISP philosophy">{principles.map(item=><article className="principle-row" key={item.letter}><span className="principle-letter">{item.letter}</span><h2>{item.word}</h2><p>{item.description}</p></article>)}</section>
    <section className="about-close"><p>CRISP helps developers turn recurring errors into a searchable record of useful technical knowledge.</p><Link className="text-button" to="/">Return to the journal ↗</Link><p className="author-credit">Created by Ryali Vithala Kameswara Balaji</p></section>
  </main>
}
