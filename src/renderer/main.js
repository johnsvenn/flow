/**
 * Main entry point for the renderer process.
 * Initialises the Vue application and mounts it to the DOM.
 */
import '@fontsource/roboto/400.css';
import '@fontsource/roboto/500.css';
import '@fontsource/roboto/700.css';
import './assets/styles.css';
import App from './App.vue';
import { createApp } from 'vue';

createApp(App).mount('#app');
