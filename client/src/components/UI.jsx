import { Link,NavLink } from 'react-router-dom';
export function Header(){return <header className="site-header"><Link className="wordmark" to="/" aria-label="crisp home">crisp<span>.</span></Link><span className="header-label">Developer incident journal</span><nav className="site-nav" aria-label="Main navigation"><NavLink end to="/">Journal</NavLink><NavLink to="/insights">Insights</NavLink></nav></header>}
export function Status({value}){return <span className={`status status-${value}`}><i aria-hidden="true"/>{value}</span>}
export function Severity({value}){return <span className={`severity severity-${value}`}>{value}</span>}
export function ErrorState({message,onRetry}){return <div className="error-state" role="alert"><strong>We couldn't load this record.</strong><p>{message}</p>{onRetry&&<button className="text-button" onClick={onRetry}>Try again ↗</button>}</div>}
export function PageIntro({number,eyebrow,title,description,children}){return <section className="page-intro"><div className="eyebrow">{number} — {eyebrow}</div><div className="intro-row"><div><h1>{title}</h1><p>{description}</p></div>{children}</div></section>}
