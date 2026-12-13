import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Composer } from './Composer';
import { CardPage } from './CardPage';
import './styles.css';

const cardToken = window.location.pathname.match(/^\/k\/([^/]+)\/?$/)?.[1];

createRoot(document.getElementById('root')!).render(
  <StrictMode>{cardToken ? <CardPage token={decodeURIComponent(cardToken)} /> : <Composer />}</StrictMode>,
);
