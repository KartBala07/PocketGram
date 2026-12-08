'use strict';

const DEFAULTS = {
  enabled: true,
  frame: true,
  appbar: true,
  chatThemes: true,
  likes: true,
  reelsFriends: true
};

const IDS = ['enabled', 'frame', 'appbar', 'chatThemes', 'likes', 'reelsFriends'];
const stateEl = document.getElementById('state');

function renderState() {
  const enabled = document.getElementById('enabled').checked;
  document.body.classList.toggle('off', !enabled);
  if (stateEl) {
    stateEl.querySelector('span').textContent = enabled ? 'Active' : 'Paused';
  }
}

function read() {
  const out = {};
  IDS.forEach(id => { out[id] = document.getElementById(id).checked; });
  return out;
}

function save() {
  chrome.storage.sync.set(read());
  renderState();
}

chrome.storage.sync.get(DEFAULTS, stored => {
  IDS.forEach(id => {
    document.getElementById(id).checked = stored[id] !== false;
  });
  renderState();
});

IDS.forEach(id => {
  document.getElementById(id).addEventListener('change', save);
});

document.getElementById('open').addEventListener('click', () => {
  chrome.tabs.create({ url: 'https://www.instagram.com/' });
  window.close();
});
