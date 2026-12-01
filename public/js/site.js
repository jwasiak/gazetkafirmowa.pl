import './components/site-nav.js';
import './components/image-preview.js';
import './components/status-message.js';
import './components/contact-form.js';
import './components/location-map.js';
import { installNavigation } from './router.js';

const nav = document.querySelector('site-nav');
installNavigation(nav, 'page-content');

document.addEventListener('contact-result', (event) => {
  event.target.closest('main')?.querySelector('status-message')?.show(event.detail);
});
