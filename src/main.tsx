import { createRoot } from 'react-dom/client';
import App from './App';
import { defineRoot } from './root';

defineRoot(createRoot, App);
