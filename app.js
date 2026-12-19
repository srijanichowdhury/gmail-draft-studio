'use strict';
const defaultClientId = '890235572727-7d2mn23mr4rn5m5hrfo2vho3pg94kab2.apps.googleusercontent.com';
const el = id => document.getElementById(id);
const key = 'postroom.templates.v1';
const templates = JSON.parse(localStorage.getItem(key) || 'null') || [
  {name:'Project update', subject:'Project update', body:'Hi team,\n\nHere’s the latest on our project.\n\nProgress\n\nNext steps\n\nBest,'},
  {name:'Follow-up', subject:'Following up', body:'Hi,\n\nI wanted to follow up on our conversation.\n\nBest,'},
  {name:'Introduction', subject:'A quick introduction', body:'Hi,\n\nI’d like to introduce myself.\n\nBest,'}
];
let selected = 0, token = '', sender = '', expires = 0, busy = false;
const fields = ['name','subject','body'];
function library() {
  el('library').replaceChildren(...templates.map((item,i) => {
    const button = document.createElement('button');
    button.textContent = item.name || 'Untitled template';
    button.setAttribute('aria-pressed', i === selected);
    button.onclick = () => load(i);
    return button;
  }));
}
function load(i) {
  selected = i;
  for (const field of fields) el(field).value = templates[i][field];
  library();
}
function save() {
  try { localStorage.setItem(key, JSON.stringify(templates)); el('saved').textContent='Saved locally'; }
  catch { el('saved').textContent='Browser storage unavailable'; }
}
for (const field of fields) el(field).oninput = () => {
  templates[selected][field] = el(field).value;
  save();
  if (field === 'name') library();
};
el('add').onclick = () => {
  templates.push({name:'Untitled template',subject:'',body:''});
  load(templates.length-1); save(); el('name').select();
};
const notify = message => { el('status').textContent = message; };
const composeScope = 'https://www.googleapis.com/auth/gmail.compose';
const permissionHelp = 'Click Reconnect Gmail and select “Manage drafts and send emails” on Google’s permission screen.';
function disconnect() {
  token = '';
  sender = '';
  expires = 0;
  el('sender').textContent = 'Gmail disconnected';
  el('connect').textContent = 'Reconnect Gmail';
}
el('connect').onclick = () => {
  if (busy) return;
  disconnect();
  const clientId = localStorage.getItem('postroom.client') || defaultClientId;
  if (!window.google?.accounts?.oauth2) { notify('Google sign-in is unavailable. Reload and try again.'); return; }
  el('connect').disabled = true;
  const client = google.accounts.oauth2.initTokenClient({
    client_id:clientId, scope:'email ' + composeScope,
    error_callback: () => { el('connect').disabled=false; notify('Account selection closed.'); },
    callback: async result => {
      try {
        if (result.error || !result.access_token) throw Error('Gmail connection declined.');
        if (!google.accounts.oauth2.hasGrantedAllScopes(result, composeScope)) {
          throw Error(permissionHelp);
        }
        const response = await fetch('https://www.googleapis.com/oauth2/v2/userinfo',{headers:{Authorization:'Bearer '+result.access_token}});
        if (!response.ok) throw Error('Could not identify the Gmail sender.');
        const profile = await response.json();
        if (!profile.email) throw Error('Reconnect Gmail and allow access to your email address.');
        token=result.access_token; expires=Date.now()+Number(result.expires_in)*1000; sender=profile.email;
        el('sender').textContent=sender; el('connect').textContent='Switch sender'; notify('Gmail connected.');
      } catch (error) { notify(error.message); }
      finally { el('connect').disabled=false; }
    }
  });
  client.requestAccessToken({prompt:'consent select_account'});
};
el('settings').onclose = () => {
  if (el('settings').returnValue !== 'save') return;
  const id = el('client').value.trim();
  if (!/^[\w-]+\.apps\.googleusercontent\.com$/.test(id)) { notify('Enter a valid Google web client ID.'); return; }
  localStorage.setItem('postroom.client',id); notify('Settings saved. Choose sender to connect.');
};
const encode = value => Array.from(new TextEncoder().encode(value), byte=>String.fromCharCode(byte)).join('');
function rawDraft() {
  const headers = ['From: '+sender];
  for (const field of ['to','cc','bcc']) {
    const list=el(field).value.split(',').map(address=>address.trim()).filter(Boolean);
    if (list.length) headers.push(field+': '+list.join(',\r\n '));
  }
  const words = el('subject').value.match(/.{1,10}/gu) || [];
  headers.push('Subject: '+words.map(word=>'=?UTF-8?B?'+btoa(encode(word))+'?=').join('\r\n '),
    'MIME-Version: 1.0','Content-Type: text/plain; charset=UTF-8','Content-Transfer-Encoding: base64','',
    btoa(encode(el('body').value.replace(/\r?\n/g,'\r\n'))).match(/.{1,76}/g)?.join('\r\n') || '');
  return btoa(headers.join('\r\n')).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
}
el('editor').onsubmit = async event => {
  event.preventDefault();
  if (busy) return;
  if (!token || Date.now() >= expires) { notify('Choose your Gmail sender before creating a draft.'); el('connect').focus(); return; }
  busy = true;
  el('connect').disabled = true;
  event.submitter.disabled = true;
  notify('Saving draft…');
  try {
    const response=await fetch('https://gmail.googleapis.com/gmail/v1/users/me/drafts',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({message:{raw:rawDraft()}})});
    if (!response.ok) {
      const payload = await response.json().catch(() => null);
      const error = payload?.error;
      if (response.status === 401) {
        disconnect();
        throw Error('Session expired. Click Reconnect Gmail and try again.');
      }
      if (error?.details?.some(item => item.reason === 'ACCESS_TOKEN_SCOPE_INSUFFICIENT') ||
          error?.errors?.some(item => item.reason === 'insufficientPermissions')) {
        disconnect();
        throw Error(permissionHelp);
      }
      throw Error(`Gmail error ${response.status} · ${error?.message || response.statusText}`);
    }
    notify('Draft saved in Gmail for '+sender+'.');
  } catch(error) { notify(error instanceof TypeError?'Connection interrupted. Check Gmail Drafts before retrying.':error.message); }
  finally { el('connect').disabled=false; busy=false; event.submitter.disabled=false; }
};
load(0);
el('configure').onclick = () => {
  el('client').value=localStorage.getItem('postroom.client') || defaultClientId;
  el('settings').showModal();
};
