import { Navigate,Route,Routes } from 'react-router-dom';
import { Header } from './components/UI.jsx';
import ArchivePage from './pages/ArchivePage.jsx';
import IncidentFormPage from './pages/IncidentFormPage.jsx';
import IncidentDetailPage from './pages/IncidentDetailPage.jsx';
export default function App(){return <><Header/><Routes><Route path="/" element={<ArchivePage/>}/><Route path="/incidents/new" element={<IncidentFormPage mode="create"/>}/><Route path="/incidents/:id/edit" element={<IncidentFormPage mode="edit"/>}/><Route path="/incidents/:id" element={<IncidentDetailPage/>}/><Route path="*" element={<Navigate to="/" replace/>}/></Routes><footer className="site-footer"><span>CRISP — Capture, Resolve, Investigate, Store, Prevent</span><span>Fix it once. Know it forever.</span></footer></>}
