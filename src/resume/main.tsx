import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/bricolage-grotesque';
import '@fontsource-variable/libre-franklin';
import './resume.css';
import Resume from './Resume';

const root = document.getElementById('root');
if (!root) throw new Error('Missing #root element in resume/index.html');

createRoot(root).render(
  <StrictMode>
    <Resume />
  </StrictMode>,
);
