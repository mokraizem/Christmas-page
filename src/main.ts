import './styles/base.css';

const app = document.querySelector<HTMLElement>('#app');
if (!app) throw new Error('#app is missing from index.html');

app.textContent = 'The setup works. The first section goes here.';
