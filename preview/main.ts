import './storage';
import './shims';
import '../server/index.js';
if (!localStorage.getItem('dueto_active_player')) localStorage.setItem('dueto_active_player', 'p1');
import('../src/main');
