// Einstiegspunkt: Hier startet das Spiel im Browser.
// Er lädt das Aussehen und hängt die Oberfläche (App.svelte) in die Seite ein.
import { mount } from 'svelte';
import '@fontsource/pixelify-sans/400.css';
import '@fontsource/pixelify-sans/700.css';
import './ui/app.css';
import App from './ui/App.svelte';

const target = document.getElementById('app');
if (!target) {
  throw new Error('Element #app fehlt in index.html.');
}

mount(App, { target });
