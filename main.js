import {get, put} from './core/storage.js';
import {signUp, signIn, resetPassword, signOut, session} from './accounts/auth.js';
import {permissions} from './moderation/aether-guard.js';
import {games} from './games/catalog.js';
import {start as start2d} from './games/2d/engine.js';
import {launch} from './engines/3d/engine.js';
import {createRadio} from './engines/3d/radio.js';
import {mountTronixDev} from './creator/tronix-dev.js';

const app = document.getElementById('app');
let identity = null;
let page = 'Trogam';
let collapsed = false;
let stop = null;
let current = null;
let dev = false;
let menu = false;
let quick = false;
let stopRadio = null;
let lampOn = get('lobbyLampOn', true) !== false;
let movementPreset = get('movementPreset', 'wasd') === 'arrows' ? 'arrows' : 'wasd';
let mouseSensitivity = Math.max(1, Math.min(10, Number(get('mouseSensitivity', 5)) || 5));
const nav = ['Trogam', 'Play', 'Tronix Dev', 'Tronix Builder', 'Tronix Build Lite', 'Appearance', 'Marketplace', 'Friends', 'Lab', 'Currency', 'Aether Guard'];

function welcomePage() {
  app.classList.remove('platform-shell');
  app.innerHTML = `<div class="welcome-bg"><section class="welcome-card"><h1>✦ tronix</h1><p>Play, build, and make it yours.</p><button id="welcome-signin" class="primary">Log in</button><button id="welcome-signup">Sign up</button><button id="welcome-tronix">Tronix · Sign in required</button><button id="welcome-trogam">Trogam · Play as guest</button></section></div>`;
  document.getElementById('welcome-signin').onclick = () => authPage('signin');
  document.getElementById('welcome-signup').onclick = () => authPage('signup');
  document.getElementById('welcome-tronix').onclick = () => authPage('signin');
  document.getElementById('welcome-trogam').onclick = () => {
    identity = {kind: 'guest'};
    page = 'Trogam';
    render();
  };
}

function authPage(initialMode = 'signin') {
  app.classList.remove('platform-shell');
  app.innerHTML = `<div class="auth-bg"><section class="auth-card"><h1>✦ tronix-trogam</h1><p class="muted">Sign in or create an account to enter Tronix.</p><div style="display:flex;gap:8px"><button id="signin" class="primary">Sign In</button><button id="signup">Create Account</button></div><form id="form"><label>Email<input type="email" id="email" required autocomplete="email" placeholder="you@example.com"></label><label>Password<input type="password" id="password" required minlength="6" autocomplete="current-password" placeholder="Password"></label><button type="submit" class="primary" id="submit">Sign In</button></form><button id="forgot">Forgot Password?</button><button id="back-menu">← Main menu</button><p class="muted" id="message" role="status"></p><p class="muted">🛡 Aether Guard · Account and chat safety preview</p></section></div>`;
  let mode = initialMode;
  const message = document.getElementById('message');
  const submit = document.getElementById('submit');
  submit.textContent = mode === 'signup' ? 'Create Account' : 'Sign In';
  document.getElementById('signin').onclick = () => {
    mode = 'signin';
    submit.textContent = 'Sign In';
  };
  document.getElementById('signup').onclick = () => {
    mode = 'signup';
    submit.textContent = 'Create Account';
  };
  document.getElementById('back-menu').onclick = () => {
    identity = null;
    welcomePage();
  };
  document.getElementById('forgot').onclick = async () => {
    const email = document.getElementById('email').value.trim();
    if (!email) {
      message.textContent = 'Enter your email first.';
      return;
    }
    try {
      const {error} = await resetPassword(email);
      message.textContent = error ? error.message : 'If that email exists, a reset message will be sent.';
    } catch (error) {
      message.textContent = error.message;
    }
  };
  document.getElementById('form').onsubmit = async event => {
    event.preventDefault();
    submit.disabled = true;
    message.textContent = 'Connecting to Supabase...';
    try {
      const email = document.getElementById('email').value.trim();
      const password = document.getElementById('password').value;
      const {data, error} = mode === 'signup'
        ? await signUp(email, password)
        : await signIn(email, password);
      if (error) throw error;
      if (mode === 'signup' && !data.session) {
        message.textContent = 'Check your email to confirm your account, then sign in.';
      } else {
        identity = {kind: data.user?.email_confirmed_at ? 'verified' : 'unverified', user: data.user};
        render();
      }
    } catch (error) {
      message.textContent = error.message || 'Sign-in failed';
    } finally {
      submit.disabled = false;
    }
  };
}

function render() {
  stop?.();
  stop = null;
  stopRadio?.();
  stopRadio = null;
  if (!identity) {
    welcomePage();
    return;
  }
  app.classList.add('platform-shell');
  app.innerHTML = `<header class="top"><strong>✦ tronix-trogam</strong><div class="spacer"></div><button data-page="Currency">✧ Currency · Preview</button><span class="muted">${identity.kind === 'guest' ? 'Tronix (Guest)' : identity.user?.email || 'Tronix Account'}</span><button id="logout">${identity.kind === 'guest' ? 'Exit Guest' : 'Sign Out'}</button></header><div class="layout"><aside class="${collapsed ? 'closed' : ''}"><button id="collapse">${collapsed ? '»' : '«'}</button>${nav.map(name => `<button data-page="${name}">◈ <span class="navlabel">${name}</span></button>`).join('')}</aside><main id="content"><h1>${page}</h1></main></div>`;
  document.getElementById('collapse').onclick = () => {
    collapsed = !collapsed;
    render();
  };
  document.getElementById('logout').onclick = async () => {
    if (identity.kind !== 'guest') await signOut().catch(() => {});
    stop?.();
    stop = null;
    stopRadio?.();
    stopRadio = null;
    identity = null;
    welcomePage();
  };
  app.querySelectorAll('[data-page]').forEach(button => {
    button.onclick = () => {
      page = button.dataset.page;
      render();
    };
  });

  const content = document.getElementById('content');
  const section = (heading, body) => `<section class="card"><h2>${heading}</h2>${body}</section>`;
  if (page === 'Trogam') {
    content.innerHTML += section('Your room', `<div class="lobby-card"><div class="lobby-toolbar"><div><strong>${identity.kind === 'guest' ? 'Trogam Guest' : 'Tronix Home'}</strong><p class="muted">A cozy place to play, customize, and meet friends.</p></div><div class="lobby-actions"><button id="radio-toggle" aria-pressed="true">Radio · On</button><button id="lamp-toggle" aria-pressed="${lampOn}">Lamp · ${lampOn ? 'On' : 'Off'}</button>${identity.kind === 'guest' ? '<button id="star-unlock">✦ Sign up to unlock</button>' : '<button id="friend-list">♙ Friends</button><button id="room-computer">▣ Room computer</button>'}</div></div><div class="lobby-world"><canvas id="lobby-canvas" width="1280" height="720" aria-label="Interactive 3D room lobby"></canvas><div id="lobby-notice" class="lobby-notice" role="status"></div></div><p class="muted">Move with ${movementPreset === 'arrows' ? 'the arrow keys' : 'WASD'} · Space to jump · drag to look · Ctrl to lock the mouse.</p></div>`);
    const canvas = document.getElementById('lobby-canvas');
    const radio = createRadio();
    let radioOn = false;
    radio.start().then(started => {
      radioOn = started;
      const button = document.getElementById('radio-toggle');
      if (button) {
        button.textContent = `Radio · ${radioOn ? 'On' : 'Off'}`;
        button.setAttribute('aria-pressed', String(radioOn));
      }
    }).catch(error => console.warn('Lobby radio could not start:', error));
    stopRadio = () => radio.stop();
    launch(canvas, {
      environment: 'home',
      getMovementPreset: () => movementPreset,
      getMouseSensitivity: () => mouseSensitivity,
      getLampOn: () => lampOn
    }).then(cleanup => {
      if (canvas.isConnected) stop = cleanup;
      else cleanup();
    }).catch(error => {
      console.error(error);
      document.getElementById('lobby-notice').textContent = '3D lobby loading failed. Check WebGL and internet.';
    });
    document.getElementById('radio-toggle').onclick = async event => {
      if (radioOn) {
        await radio.stop();
        radioOn = false;
      } else {
        try {
          radioOn = await radio.start();
        } catch (error) {
          console.error(error);
        }
      }
      event.currentTarget.textContent = `Radio · ${radioOn ? 'On' : 'Off'}`;
      event.currentTarget.setAttribute('aria-pressed', String(radioOn));
    };
    document.getElementById('lamp-toggle').onclick = event => {
      lampOn = !lampOn;
      put('lobbyLampOn', lampOn);
      event.currentTarget.textContent = `Lamp · ${lampOn ? 'On' : 'Off'}`;
      event.currentTarget.setAttribute('aria-pressed', String(lampOn));
    };
    document.getElementById('star-unlock')?.addEventListener('click', () => {
      stop?.();
      stop = null;
      stopRadio?.();
      stopRadio = null;
      authPage('signup');
    });
    document.getElementById('friend-list')?.addEventListener('click', () => {
      document.getElementById('lobby-notice').textContent = 'Friends will appear here when online multiplayer is connected.';
    });
    document.getElementById('room-computer')?.addEventListener('click', () => {
      document.getElementById('lobby-notice').textContent = 'Room invites and blocking controls need the trusted multiplayer service.';
    });
  } else if (page === 'Play') {
    content.innerHTML += section('Play games', `<div class="grid">${games.map(game => `<div class="card"><h2>${game.icon} ${game.name}</h2><p class="muted">${game.mode} · By ${game.creator} · ★ 2.5 provisional</p><button data-game="${game.id}">▶ Play</button></div>`).join('')}</div>`);
    content.querySelectorAll('[data-game]').forEach(button => {
      button.onclick = () => join(games.find(game => game.id === button.dataset.game));
    });
  } else if (page === 'Tronix Dev') {
    mountTronixDev(content, identity, () => authPage('signup'));
  } else if (page === 'Tronix Builder' || page === 'Tronix Build Lite') {
    const allowed = permissions(identity.kind).create;
    content.innerHTML += section(page, allowed
      ? '<p>Creator interface preview. Project publishing and secure cloud saving are not yet implemented.</p><button id="test">▶ Playtest</button>'
      : '<p>Guest preview only. Create an account to edit games.</p>');
    if (allowed) {
      document.getElementById('test').onclick = () => join({id: 'dev', name: 'Tronix Test', creator: 'Your Draft', mode: '3D', icon: '🛠️'}, true);
    }
  } else if (page === 'Aether Guard') {
    content.innerHTML += section('🛡 Aether Guard', '<p>Chat restrictions, movement checks and moderation require a trusted game server. No automatic bans are issued by this frontend.</p>');
  } else {
    content.innerHTML += section(page, '<p>Planned feature. Server-backed inventory, wallets, chat and publishing are not active in this alpha.</p>');
  }
}

function join(game, isDev = false) {
  current = game;
  dev = isDev;
  app.innerHTML = `<div class="loading"><h1>${game.name}</h1><p>By ${game.creator}</p><div class="cover">${game.icon}</div><div class="bar"><span id="fill" style="width:0%"></span></div><p>Preparing game...</p></div>`;
  let progress = 0;
  const timer = setInterval(() => {
    progress += 25;
    document.getElementById('fill')?.style.setProperty('width', `${progress}%`);
    if (progress >= 100) {
      clearInterval(timer);
      startGame();
    }
  }, 150);
}

function startGame() {
  window.removeEventListener('keydown', hotkeys);
  menu = quick = false;
  app.innerHTML = `<div class="game"><canvas id="world" width="1280" height="720"></canvas><div class="hud"><button id="star"><span class="star">✦</span></button><button id="chat">☏</button><button id="settings">⚙</button><button id="players">♙</button></div><div id="panels"></div></div>`;
  document.getElementById('star').onclick = () => {
    menu = !menu;
    panels();
  };
  document.getElementById('settings').onclick = () => {
    menu = !menu;
    panels();
  };
  document.getElementById('players').onclick = () => {
    quick = !quick;
    panels();
  };
  document.getElementById('chat').onclick = () => alert('Text chat requires the moderated multiplayer backend. Voice is disabled for guests.');
  const canvas = document.getElementById('world');
  if (current.mode === '3D') {
    launch(canvas, {
      getMovementPreset: () => movementPreset,
      getMouseSensitivity: () => mouseSensitivity
    }).then(cleanup => {
      if (canvas.isConnected) stop = cleanup;
      else cleanup();
    }).catch(error => {
      console.error(error);
      document.getElementById('panels').textContent = '3D loading failed. Check WebGL and internet.';
    });
  } else {
    stop = start2d(canvas, current.mode);
  }
  window.addEventListener('keydown', hotkeys);
}

function hotkeys(event) {
  if (!document.querySelector('.game')) return;
  if (event.code === 'Escape') {
    menu = !menu;
    panels();
  }
  if (event.code === 'Tab') {
    event.preventDefault();
    quick = !quick;
    panels();
  }
}

function panels() {
  const container = document.getElementById('panels');
  if (!container) return;
  container.innerHTML = `${menu ? `<div class="overlay menu"><h2>✦ Game Menu</h2><p>Players: You (solo alpha)</p><button id="resume">▶ Resume</button><button id="reset">↻ Reset</button><button id="leave">↩ ${dev ? 'Stop Playtest' : 'Leave'}</button><h3>Advanced Settings</h3><label>Movement preset<select id="movement-preset"><option value="wasd" ${movementPreset === 'wasd' ? 'selected' : ''}>Main WASD</option><option value="arrows" ${movementPreset === 'arrows' ? 'selected' : ''}>Main Arrow</option></select></label><label>Mouse sensitivity<input id="mouse-sensitivity" type="range" min="1" max="10" value="${mouseSensitivity}"></label><label>FPS<select><option>30</option><option selected>60</option><option>120</option></select></label><p class="muted">Move with the selected keys, jump with Space, and hold-drag or use the wheel to control the camera. Press Ctrl to toggle mouse lock.</p></div>` : ''}${quick ? '<div class="overlay quick"><h3>Leaderboard</h3><p>You · Solo</p></div>' : ''}`;
  document.getElementById('movement-preset')?.addEventListener('change', event => {
    movementPreset = event.target.value === 'arrows' ? 'arrows' : 'wasd';
    put('movementPreset', movementPreset);
  });
  document.getElementById('mouse-sensitivity')?.addEventListener('input', event => {
    mouseSensitivity = Number(event.target.value);
    put('mouseSensitivity', mouseSensitivity);
  });
  document.getElementById('resume')?.addEventListener('click', () => {
    menu = false;
    panels();
  });
  document.getElementById('reset')?.addEventListener('click', () => {
    stop?.();
    stop = null;
    startGame();
  });
  document.getElementById('leave')?.addEventListener('click', () => {
    stop?.();
    stop = null;
    window.removeEventListener('keydown', hotkeys);
    page = dev ? 'Tronix Builder' : 'Play';
    render();
  });
}

session().then(({data}) => {
  if (data?.session?.user) {
    identity = {kind: data.session.user.email_confirmed_at ? 'verified' : 'unverified', user: data.session.user};
    render();
  } else {
    welcomePage();
  }
}).catch(() => welcomePage());
