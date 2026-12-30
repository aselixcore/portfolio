const $ = (id) => document.getElementById(id);
const desktop = $('desktop'),
  app = $('app'),
  pop = $('pop'),
  box = $('contents');
const jdks = [
  ['21.0.6', 'Eclipse Temurin', 'Eclipse Adoptium\\jdk-21.0.6+7'],
  ['17.0.14', 'Amazon Corretto', 'Amazon Corretto\\jdk17.0.14_7'],
  ['1.8.0_442', 'Zulu 8', 'Zulu\\zulu-8'],
  ['21.0.5', 'Microsoft OpenJDK', 'Microsoft\\jdk-21.0.5'],
  ['17.0.12', 'GraalVM', 'Java\\graalvm-jdk-17'],
].map(([version, name, path]) => ({ version, name, path: 'C:\\Program Files\\' + path, vars: '' }));
let chosen = [jdks[0]],
  z = 2,
  count = 0;
function el(tag, text, fn) {
  const node = document.createElement(tag);
  if (text != null) node.textContent = text;
  if (fn) {
    node.type = 'button';
    node.onclick = fn;
  }
  return node;
}
const statusText = (s) => ($('status').textContent = s);
function activate(win) {
  const restore = win.hidden;
  win.hidden = false;
  win.style.zIndex = ++z;
  if (restore && win.style.transform === 'none') place(win, win.offsetLeft, win.offsetTop);
  for (const w of desktop.querySelectorAll('.win')) w.task?.classList.toggle('active', w === win);
  win.querySelector('.screen input')?.focus();
}
function hide(win) {
  win.hidden = true;
  win.task.classList.remove('active');
  win.task.focus();
}
function setup(win, label) {
  const head = win.querySelector('header');
  const icon = head.querySelector('img');
  head.replaceChildren(...(icon ? [icon] : []), el('span', label));
  const task = (win.task = el('button', label, () =>
    win.hidden || !task.classList.contains('active') ? activate(win) : hide(win),
  ));
  if (icon) task.prepend(icon.cloneNode());
  $('tasks').append(task);
  function close() {
    if (win === app) return hide(win);
    task.remove();
    win.remove();
    activate(app);
  }
  win.dismiss = close;
  const min = el('button', '−', () => hide(win)),
    quit = el('button', '×', close);
  min.setAttribute('aria-label', 'Minimize ' + label);
  quit.setAttribute('aria-label', 'Close ' + label);
  head.append(min, quit);
  win.onpointerdown = () => activate(win);
  win.onfocusin = () => {
    if (!task.classList.contains('active')) activate(win);
  };
  let drag;
  head.onpointerdown = (e) => {
    if (e.target.closest('button')) return;
    drag = [e.clientX - win.offsetLeft, e.clientY - win.offsetTop];
    head.setPointerCapture(e.pointerId);
  };
  head.onpointermove = (e) => {
    if (drag) place(win, e.clientX - drag[0], e.clientY - drag[1]);
  };
  head.onlostpointercapture = () => (drag = null);
  activate(win);
}
function place(w, x, y) {
  w.style.transform = 'none';
  w.style.left = Math.max(0, Math.min(desktop.clientWidth - w.offsetWidth, x)) + 'px';
  w.style.top = Math.max(0, Math.min(desktop.clientHeight - w.offsetHeight, y)) + 'px';
}
setup(app, 'Java JDK Launcher');
$('home').onclick = () => {
  const wins = [...desktop.querySelectorAll('.win')];
  if (wins.every((w) => w.hidden)) activate(app);
  else wins.forEach(hide);
};
$('open').onclick = () => activate(app);
window.onresize = () =>
  desktop
    .querySelectorAll('.win:not([hidden])')
    .forEach((w) =>
      place(w, (desktop.clientWidth - w.offsetWidth) / 2, (desktop.clientHeight - w.offsetHeight) / 2),
    );
function clock() {
  document.querySelector('time').textContent = new Date().toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
}
clock();
setInterval(clock, 15000);

function modal(title, items, submit, action = 'Save') {
  pop.querySelector('h2').textContent = title;
  box.replaceChildren(...items);
  $('save').hidden = !submit;
  $('save').textContent = action;
  pop.querySelector('form').onsubmit = (e) => {
    e.preventDefault();
    if (!submit || submit() !== false) pop.close();
  };
  if (!pop.open) pop.showModal();
  (box.querySelector('input,textarea,button') || $('cancel')).focus();
}
$('cancel').onclick = () => pop.close();
function input(title, val = '', multi = false) {
  const i = el(multi ? 'textarea' : 'input');
  i.value = val;
  i.placeholder = title;
  i.setAttribute('aria-label', title);
  i.autocomplete = 'off';
  i.maxLength = multi ? 2048 : 180;
  return i;
}
function copyText(title, text) {
  const area = input(title, text, true);
  area.readOnly = true;
  modal(
    title,
    [area],
    () => {
      area.select();
      navigator.clipboard?.writeText(text).then(
        () => statusText('Copied.'),
        () => statusText('Select text and press Ctrl+C.'),
      );
      return false;
    },
    'Copy',
  );
}
function options(j) {
  const item = (s, f) => el('button', s, f);
  modal(j.nick || j.name, [
    item('Copy JAVA_HOME to clipboard', () => copyText('JAVA_HOME', j.path)),
    item('Set Nickname...', () => {
      const n = input('Nickname', j.nick);
      modal('Set Nickname', [n], () => {
        j.nick = n.value.trim();
        render();
      });
    }),
    item('Custom Env Vars...', () => {
      const v = input('NAME=value', j.vars, true);
      modal('Custom Env Vars', ['One NAME=value per line. Demo values only.', v], () => {
        if (
          v.value.trim() &&
          !v.value
            .trim()
            .split('\n')
            .every((x) => /^[a-z_]\w*=.*/i.test(x))
        ) {
          v.setCustomValidity('Use NAME=value');
          v.oninput = () => v.setCustomValidity('');
          v.reportValidity();
          return false;
        }
        j.vars = v.value.trim();
        render();
      });
    }),
    item(j.pin ? 'Unpin' : 'Toggle Pin / Star', () => {
      j.pin = !j.pin;
      render();
      pop.close();
    }),
    item('Open in Explorer', () =>
      modal('Explorer · Demo', [j.path, el('pre', 'bin/    conf/    lib/    legal/\nrelease    README.txt')]),
    ),
  ]);
}
function render() {
  const list = $('list');
  list.replaceChildren();
  const found = jdks
    .filter((j) =>
      [j.nick, j.name, j.path, j.version, j.source || 'Auto']
        .join(' ')
        .toLowerCase()
        .includes($('find').value.toLowerCase()),
    )
    .sort((a, b) => !!b.pin - !!a.pin);
  chosen = chosen.filter((j) => found.includes(j));
  if (!chosen.length && found.length) chosen = [found[0]];
  for (const j of found) {
    const row = el('div'),
      b = el(
        'button',
        (j.pin ? '★  ' : '') +
          '[' +
          j.version +
          ']  ' +
          (j.nick || j.name) +
          '  -  ' +
          j.path +
          '  [' +
          (j.source || 'Auto') +
          ']',
        (e) => {
          if (e.ctrlKey || e.metaKey) chosen = chosen.includes(j) ? chosen.filter((k) => k !== j) : [...chosen, j];
          else chosen = [j];
          selectRows();
          if (e.detail === 2) launch();
        },
      );
    row.entry = j;
    row.oncontextmenu = (e) => {
      e.preventDefault();
      options(j);
    };
    const menu = el('button', '···', () => options(j));
    menu.setAttribute('aria-label', 'Options ' + j.name);
    row.append(b, menu);
    list.append(row);
  }
  function selectRows() {
    for (const r of list.children) {
      const on = chosen.includes(r.entry);
      r.classList.toggle('selected', on);
      r.firstChild.setAttribute('aria-pressed', on);
    }
    statusText(
      found.length + ' JDKs found.  ' + chosen.length + ' selected.  Use ··· to pin, rename or set variables.',
    );
    $('launch').disabled = $('run').disabled = !chosen.length;
  }
  selectRows();
}
render();
$('find').oninput = render;
$('refresh').onclick = () => {
  $('find').value = '';
  render();
  statusText('Scan complete. ' + jdks.length + ' demo JDKs available.');
};
$('mode').onclick = () => document.body.classList.toggle('dark');
$('about').onclick = () =>
  modal('Java JDK Launcher', [
    'Version 2.0.0 · JavaFX 21 · Java 21 · Maven 3.9',
    el(
      'p',
      'Interactive web simulation by Alexis Zapia. Paths, files and commands are virtual. Type help inside a terminal.',
    ),
  ]);
$('add').onclick = () => {
  const path = input('Virtual JDK folder', 'C:\\Tools\\jdk-11.0.24');
  modal('Add Path', ['Use a demo folder containing a JDK version.', path], () => {
    const val = path.value.trim(),
      match = val.match(/\d+([._]\d+)*/);
    if (!match || jdks.some((j) => j.path === val)) {
      path.setCustomValidity('Choose a new path containing a version.');
      path.oninput = () => path.setCustomValidity('');
      path.reportValidity();
      return false;
    }
    const j = { path: val, name: 'OpenJDK', version: match[0], source: 'Manual' };
    jdks.push(j);
    chosen = [j];
    $('find').value = '';
    render();
    $('list').scrollTop = 99999;
  });
};
$('wt').onclick = () =>
  copyText(
    'Windows Terminal profiles · Demo',
    JSON.stringify(
      jdks.map((j) => ({
        name: j.nick || j.name,
        commandline:
          'powershell.exe -NoExit -Command "$env:JAVA_HOME=\'' +
          j.path.replaceAll("'", "''") +
          "'; $env:Path=$env:JAVA_HOME+'\\bin;'+$env:Path\"",
      })),
      null,
      2,
    ),
  );
$('download').onclick = () =>
  modal(
    'Download JDK',
    [
      ['Eclipse Temurin', 'https://adoptium.net/temurin/releases/'],
      ['Amazon Corretto', 'https://aws.amazon.com/corretto/'],
      ['Azul Zulu', 'https://www.azul.com/downloads/'],
    ].map(([n, url]) => {
      const a = el('a', n + ' ↗');
      a.href = url;
      a.target = '_blank';
      a.rel = 'noopener';
      return a;
    }),
  );
$('run').onclick = async () => {
  const j = chosen[0],
    cmd = input('Command', 'java -version'),
    out = el('pre'),
    api = await parent.engine;
  modal(
    'Run Command · ' + j.name,
    [cmd, out],
    () => {
      out.textContent = api.run(cmd.value, j, $('tools').value);
      return false;
    },
    'Run',
  );
};
async function launch() {
  const tool = $('tools').value,
    shell = $('shell').value;
  const sessions = chosen.map((j) => ({ ...j }));
  const api = await parent.engine;
  for (const j of sessions) {
    const w = el('section'),
      screen = el('div'),
      form = el('form'),
      log = el('div'),
      prompt = input('Terminal command');
    w.className = 'win terminal';
    screen.className = 'screen';
    prompt.spellcheck = false;
    const prefix = /CMD/.test(shell) ? 'C:\\Demo> ' : /Bash|WSL/.test(shell) ? '~/Demo $ ' : 'PS C:\\Demo> ';
    form.append(prefix, prompt);
    screen.append(log, form);
    w.append(el('header'), screen);
    desktop.append(w);
    setup(w, shell + ' · ' + j.version);
    const n = count++ % 5;
    place(w, desktop.clientWidth * 0.32 + n * 32 - 64, desktop.clientHeight * 0.22 + n * 42);
    log.textContent =
      '[JDK Launcher] ' +
      (j.nick || j.name) +
      '  ' +
      tool +
      '\n' +
      api.run('java -version', j, tool) +
      '\n\nSimulation · type help for commands.\n';
    const history = [];
    let idx = 0;
    form.onsubmit = (e) => {
      e.preventDefault();
      const cmd = prompt.value.trim();
      prompt.value = '';
      if (!cmd) return;
      history.push(cmd);
      idx = history.length;
      if (/^exit$/i.test(cmd)) return w.dismiss();
      if (/^(clear|cls)$/i.test(cmd)) log.textContent = '';
      else log.append(prefix + cmd + '\n' + api.run(cmd, j, tool) + '\n');
      screen.scrollTop = screen.scrollHeight;
    };
    prompt.onkeydown = (e) => {
      if (['ArrowUp', 'ArrowDown'].includes(e.key)) {
        e.preventDefault();
        idx = Math.min(history.length, Math.max(0, idx + (e.key === 'ArrowUp' ? -1 : 1)));
        prompt.value = history[idx] || '';
      }
    };
    screen.onclick = () => {
      if (!getSelection().toString()) prompt.focus();
    };
    prompt.focus();
  }
}
$('launch').onclick = launch;
document.addEventListener('keydown', (e) => {
  if (pop.open || e.target.closest('.terminal')) return;
  if (e.ctrlKey && e.key.toLowerCase() === 'f') {
    e.preventDefault();
    activate(app);
    $('find').select();
  }
  if (e.key === 'F5') {
    e.preventDefault();
    $('refresh').click();
  }
  if (
    e.key === 'Enter' &&
    (e.target === $('find') || e.target === document.body || e.target.closest('#list button:first-child'))
  ) {
    e.preventDefault();
    launch();
  }
});
