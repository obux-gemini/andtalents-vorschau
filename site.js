// ===== Einstellungen =====
// Formular-Dienste: Solange ein Wert leer ist, bereitet das Formular einen
// E-Mail-Entwurf an CONTACT_MAIL vor. Einrichtung von Brevo: siehe Brevo-Anleitung.md.
// newsletter / abmelden: Wert von action="https://….sibforms.com/serve/…" aus dem
//   HTML-Code des jeweiligen Brevo-Formulars.
const FORM_ENDPOINTS = {
  // Brevo-Formular „Testzugang“ (Benachrichtigung per Automation)
  test: 'https://ce3252d7.sibforms.com/serve/MUIFALfHTRoACApS_684aYdo3tS-rGJxNZHBUnrQpw2sDczHZn1I_uhJnSEMSENxsGjbSqfQ5DBWEBg-CaaSJEtSKLJgNLKRt3X1ynkx5aKNODfmpZbgCdIcKEEEJebHw9oddGjLOlnloLNN0OdjrLu6K_6m4MV5VhO0lF6WlP4F_Dwa673_f8zRz5LjQITaRTNpkrSm8WeFKepVQA==',
  // Brevo-Anmeldeformular „Newsletter &TALENTS“ (Double-Opt-in)
  newsletter: 'https://ce3252d7.sibforms.com/serve/MUIFAHXjBZr3sbG2xHQXke0cX_CU7Dhfd8RJ4gOpQFv_Kg8jlSWelOdH3rP9IRlRCgtrJiCdDXR4BE6DgcvbWWI2hX_v8oSbyuI5Uek6AfdSSJH9yyy-l_xXmeBpYMEP-d7YykabHr1xeTPvPghvTrVBNHGS_S8FN5Ws36lqharXcEsQqaqjX6ONuhBk7Gf-pH85_YHAZLJLKBfKow==',
  // Brevo-Abmeldeformular
  abmelden: 'https://ce3252d7.sibforms.com/serve/MUIFADLz3etXpeM-lJTAp6alYKUb5JU2GydAGDJjOUQEwABOmzaMH2TvPvVXVKSPbemQwMJXrb5OG2PM9hLe9M_jSWa4u2bWW6VlUPLJQwvGRQuR_l2bfXZhZTPpLYCFUOgEuAe3TDtXGYSoEsQIq1so-yL-JCGFha_-mGMsZTlpnn-emUx6f24ynN9He01hHPoHhT0wRlzn4QhkZw==',
  // Brevo-Formular „Kontakt“ (Benachrichtigung per Automation)
  kontakt: 'https://ce3252d7.sibforms.com/serve/MUIFAKoj7TTlsiwN5nBOHs5L55iaLQyKci7OPhVzoEscYlcDhDE0ZvEQxuLj9cpFcLQM0Gxrb3uIf7gMRxhN_f57oogYUu_35OxZXH0D5fNLX6ChN9yS-Qe7Mlsd7JS16v_SX7BzeNklXfgMimTWpMXE_kE7MaLuvW4otGOTuSN1WYq0iY-FcYjjrbgjlSxiGKVrSgxwlCyeiMyh_g=='
};
const CONTACT_MAIL = 'hallo@andtalents.com';

// Merkmale, die zusätzlich an Brevo gehen. Sie müssen in Brevo unter Kontakte →
// Einstellungen → Kontaktattribute als Typ „Text“ angelegt und ins Anmeldeformular
// aufgenommen sein. Leerer Name = wird nicht gesendet.
const BREVO_ATTRIBUTES = {
  zielgruppe: 'ZIELGRUPPE',     // Kandidat, Recruiter oder Allgemein
  name: 'NAME',                 // Kontakt, Testzugang
  rolle: 'ROLLE',               // Kontakt („Ich schreibe als“), Testzugang
  betreff: 'BETREFF',           // Kontakt
  nachricht: 'NACHRICHT',       // Kontakt, Testzugang
  unternehmen: 'UNTERNEHMEN',   // Testzugang
  berufsgruppen: 'BERUFSGRUPPEN' // Testzugang
};
// Kontaktformular: „Ich schreibe als“ → ZIELGRUPPE mit denselben Werten wie beim
// Newsletter. Andere Angaben (Presse, Partner, Sonstiges) setzen keine Zielgruppe,
// damit ein vorhandener Wert eines Newsletter-Kontakts erhalten bleibt.
const KONTAKT_ZIELGRUPPE = {'Recruiter / Unternehmen':'Recruiter', 'Kandidat/in':'Kandidat'};

// Tracking: IDs eintragen, sobald die Konten eingerichtet sind. Geladen wird nur
// nach Einwilligung im Cookie-Hinweis (Statistik → Google Analytics, Marketing → Meta Pixel).
const TRACKING = {
  ga4: '',        // Google Analytics 4 Mess-ID, z. B. 'G-ABC123XYZ'
  metaPixel: ''   // Meta Pixel ID, z. B. '123456789012345'
};

// ===== Navigation =====
const toggle = document.querySelector('.nav-toggle');
const nav = document.querySelector('.nav-links');
function closeMenu(){nav?.classList.remove('open');toggle?.setAttribute('aria-expanded','false');toggle?.setAttribute('aria-label','Menü öffnen');}
toggle?.addEventListener('click',()=>{const open=nav.classList.toggle('open');toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'Menü schließen':'Menü öffnen');});
nav?.querySelectorAll('a').forEach(link=>link.addEventListener('click',closeMenu));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav?.classList.contains('open')){closeMenu();toggle.focus();}});
document.addEventListener('click',e=>{if(!e.target.closest('.nav'))closeMenu();});

// ===== Umschalter Recruiter-/Kandidatensicht =====
document.querySelectorAll('[data-match-example]').forEach(example=>{
  example.querySelectorAll('[data-perspective]').forEach(button=>button.addEventListener('click',()=>{
    example.querySelectorAll('[data-perspective]').forEach(tab=>tab.setAttribute('aria-pressed',String(tab===button)));
    example.querySelectorAll('[data-app-view]').forEach(view=>{view.hidden=view.dataset.appView!==button.dataset.perspective;});
  }));
});

// ===== Formulare =====
// Brevo erwartet das Feld EMAIL. Gesendet wird als normales Formular in einen
// unsichtbaren Rahmen: Das funktioniert auch dort, wo der Browser Skript-Anfragen an
// fremde Seiten blockiert, und schickt jede Anmeldung genau einmal.
function brevoFields(email,extra){
  const f={EMAIL:email||'',email_address_check:'',locale:'de'};
  for(const [key,attr] of Object.entries(BREVO_ATTRIBUTES)){const v=String(extra[key]||'').trim();if(attr&&v)f[attr]=v;}
  return f;
}
function postBrevoFrame(endpoint,fields){
  // Je Sendung ein eigener Rahmen, damit sich zwei Sendungen nicht gegenseitig abbrechen
  const name='at-brevo-'+Date.now()+'-'+Math.random().toString(36).slice(2,7);
  const sink=document.createElement('iframe');sink.name=name;sink.hidden=true;sink.title='Formularversand';document.body.appendChild(sink);
  const f=document.createElement('form');f.method='POST';f.action=endpoint;f.target=name;f.hidden=true;
  for(const [k,v] of Object.entries(fields)){const i=document.createElement('input');i.type='hidden';i.name=k;i.value=v;f.appendChild(i);}
  document.body.appendChild(f);f.submit();setTimeout(()=>f.remove(),1000);setTimeout(()=>sink.remove(),30000);
}
// Welche Formularfelder an Brevo gehen, je Formular
function brevoExtra(type,data){
  const g=k=>data.get(k)||'';
  if(type==='newsletter')return {zielgruppe:g('zielgruppe')};
  if(type==='kontakt')return {zielgruppe:KONTAKT_ZIELGRUPPE[g('rolle')]||'',name:g('name'),rolle:g('rolle'),betreff:g('betreff'),nachricht:g('nachricht')};
  if(type==='test')return {zielgruppe:'Recruiter',name:g('name'),rolle:g('rolle'),unternehmen:g('unternehmen'),berufsgruppen:g('berufsgruppen'),nachricht:g('nachricht')};
  return {};
}
function postBrevo(endpoint,email,extra={}){
  postBrevoFrame(endpoint,brevoFields(email,extra));
  return new Promise(r=>setTimeout(r,600));
}
const labels = {test:'Anfrage Testzugang Recruiter', newsletter:'Newsletter-Anmeldung', abmelden:'Newsletter abbestellen', kontakt:'Kontaktanfrage'};
const done = {
  newsletter:'Fast geschafft: Bitte bestätige Deine Anmeldung über den Link in der E-Mail, die wir Dir gerade geschickt haben.',
  abmelden:'Erledigt: Du erhältst keinen Newsletter mehr.',
  kontakt:'Danke für Deine Nachricht! Wir melden uns so schnell wie möglich.',
  test:'Danke! Wir melden uns mit Deinem Testzugang per E-Mail.'
};
document.querySelectorAll('form[data-signup]').forEach(form=>{
  form.addEventListener('submit',async event=>{
    event.preventDefault();
    if(!form.reportValidity())return;
    if(form.dataset.busy)return;
    form.dataset.busy='1';
    const btn=form.querySelector('[type=submit]');if(btn)btn.disabled=true;
    const release=()=>{delete form.dataset.busy;if(btn)btn.disabled=false;};
    const type=form.dataset.signup;
    const status=form.querySelector('[role=status]');
    const data=new FormData(form);
    const endpoint=FORM_ENDPOINTS[type];
    status.classList.remove('ok','err');
    if(endpoint){
      status.textContent='Wird gesendet …';
      try{
        if(/sibforms\.com/.test(endpoint))await postBrevo(endpoint,data.get('email'),brevoExtra(type,data));
        else{
          const res=await fetch(endpoint,{method:'POST',body:data,headers:{Accept:'application/json'}});
          if(!res.ok)throw new Error(res.status);
        }
        // Newsletter-Häkchen im Testzugang-Formular: Anmeldung bei Brevo, Bestätigung per Double-Opt-in
        if(type==='test'&&data.get('newsletter')==='ja'&&FORM_ENDPOINTS.newsletter)await postBrevo(FORM_ENDPOINTS.newsletter,data.get('email'),{zielgruppe:'Recruiter'});
        form.reset();
        status.classList.add('ok');
        status.textContent=done[type]||done.test;
        window.atTrack?.(type);
      }catch(err){
        console.error('Formular konnte nicht gesendet werden:',err);
        status.classList.add('err');
        status.textContent=`Das hat leider nicht geklappt. Schreib uns gern direkt an ${CONTACT_MAIL}.`;
      }
      release();
      return;
    }
    // Testzugang per E-Mail-Entwurf: Newsletter-Häkchen trotzdem direkt an Brevo
    if(type==='test'&&data.get('newsletter')==='ja'&&FORM_ENDPOINTS.newsletter)postBrevo(FORM_ENDPOINTS.newsletter,data.get('email'),{zielgruppe:'Recruiter'});
    const lines=[];
    for(const [key,value] of data.entries()){if(String(value).trim())lines.push(`${form.querySelector(`[name="${key}"]`)?.dataset.label||key}: ${value}`);}
    const subject=`&TALENTS: ${labels[type]||'Anfrage'}${data.get('beruf')?' – '+data.get('beruf'):''}`;
    const mailto=`mailto:${CONTACT_MAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join('\n'))}`;
    status.classList.add('ok');
    window.atTrack?.(type);
    status.innerHTML=`Dein E-Mail-Entwurf ist vorbereitet. Sende ihn in Deinem E-Mail-Programm ab. Falls sich nichts öffnet: <a href="${mailto}">Entwurf öffnen</a> oder schreib an ${CONTACT_MAIL}.`;
    window.location.href=mailto;
    setTimeout(release,1500);
  });
});


// ===== Cookie-Einwilligung (DSGVO, TDDDG) und Tracking =====
// Google Analytics und Meta Pixel werden erst geladen, wenn die jeweilige Kategorie
// erlaubt ist. Beim Widerruf werden ihre Cookies auf dieser Domain gelöscht und die
// Seite neu geladen, damit nichts weiterläuft.
(function(){
  const KEY='at-consent', VERSION=2;
  const read=()=>{try{const v=JSON.parse(localStorage.getItem(KEY)||'null');return v&&v.v===VERSION?v:null;}catch(e){return null;}};
  const write=c=>{const v={v:VERSION,notwendig:true,statistik:!!c.statistik,marketing:!!c.marketing,zeit:new Date().toISOString()};try{localStorage.setItem(KEY,JSON.stringify(v));}catch(e){}document.dispatchEvent(new CustomEvent('atconsentchange',{detail:v}));return v;};
  const get=()=>read()||{notwendig:true,statistik:false,marketing:false};
  window.atConsent={get,open:()=>show(true)};

  // --- Dienste ---
  let gaOn=false, metaOn=false;
  function loadScript(src){const t=document.createElement('script');t.async=true;t.src=src;document.head.appendChild(t);}
  function startGA(){
    if(gaOn||!TRACKING.ga4)return; gaOn=true;
    window.dataLayer=window.dataLayer||[];
    window.gtag=function(){dataLayer.push(arguments);};
    // Consent Mode v2: Werbesignale bleiben aus, nur die Statistik ist erlaubt.
    gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied'});
    gtag('consent','update',{analytics_storage:'granted'});
    gtag('js',new Date());
    gtag('config',TRACKING.ga4,{allow_google_signals:false,allow_ad_personalization_signals:false,cookie_expires:60*60*24*395});
    loadScript('https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(TRACKING.ga4));
  }
  function startMeta(){
    if(metaOn||!TRACKING.metaPixel)return; metaOn=true;
    const f=window.fbq=function(){f.callMethod?f.callMethod.apply(f,arguments):f.queue.push(arguments);};
    if(!window._fbq)window._fbq=f; f.push=f; f.loaded=true; f.version='2.0'; f.queue=[];
    loadScript('https://connect.facebook.net/en_US/fbevents.js');
    fbq('consent','grant'); fbq('init',TRACKING.metaPixel); fbq('track','PageView');
  }
  function clearCookies(prefixes){
    const host=location.hostname.split('.');
    document.cookie.split(';').map(c=>c.split('=')[0].trim()).filter(n=>prefixes.some(p=>n.startsWith(p))).forEach(n=>{
      for(let i=0;i<host.length;i++){const d=host.slice(i).join('.');document.cookie=`${n}=; Max-Age=0; path=/; domain=${d}`;}
      document.cookie=`${n}=; Max-Age=0; path=/`;
    });
  }
  function apply(c, before){
    if(c.statistik)startGA();
    if(c.marketing)startMeta();
    const revoked=before&&((before.statistik&&!c.statistik)||(before.marketing&&!c.marketing));
    if(before&&before.statistik&&!c.statistik){if(TRACKING.ga4)window['ga-disable-'+TRACKING.ga4]=true;clearCookies(['_ga','_gid']);}
    if(before&&before.marketing&&!c.marketing){window.fbq?.('consent','revoke');clearCookies(['_fbp','_fbc']);}
    if(revoked&&(gaOn||metaOn))location.reload();
  }
  // Ereignisse nach erfolgreichem Formular (nur mit Einwilligung, ohne Formularinhalte)
  window.atTrack=type=>{
    const c=get();
    if(c.statistik&&gaOn)gtag('event',type==='newsletter'?'sign_up':'generate_lead',{form:type});
    if(c.marketing&&metaOn&&type!=='abmelden')fbq('track','Lead',{content_name:type});
  };

  // --- Hinweis ---
  let box;
  function build(){
    box=document.createElement('div');
    box.className='consent';box.setAttribute('role','dialog');box.setAttribute('aria-modal','false');box.setAttribute('aria-labelledby','consent-title');
    box.innerHTML=`<div class="consent-inner"><h2 id="consent-title">Deine Privatsphäre</h2><p>Wir speichern nur, was für die Website nötig ist. Mit Deiner Einwilligung nutzen wir außerdem Google Analytics, um zu verstehen, wie die Website genutzt wird, und das Meta Pixel, um unsere Anzeigen auf Facebook und Instagram zu messen. Dabei können Daten in die USA übermittelt werden. Du kannst Deine Auswahl jederzeit unter „Cookie-Einstellungen“ im Seitenfuß ändern. Mehr in der <a href="datenschutz.html">Datenschutzerklärung</a> · <a href="impressum.html">Impressum</a></p>
<div class="consent-prefs" hidden><label class="consent-opt"><input type="checkbox" checked disabled><span><b>Notwendig</b><small>Speichert Deine Auswahl in diesem Hinweis. Immer aktiv.</small></span></label><label class="consent-opt"><input type="checkbox" data-c="statistik"><span><b>Statistik · Google Analytics</b><small>Google Ireland Ltd. Zählt Seitenaufrufe und Klicks pseudonym. Cookies _ga, _ga_* bis 13 Monate.</small></span></label><label class="consent-opt"><input type="checkbox" data-c="marketing"><span><b>Marketing · Meta Pixel</b><small>Meta Platforms Ireland Ltd. Misst, ob Anzeigen auf Facebook und Instagram zu Besuchen und Anmeldungen führen. Cookie _fbp bis 90 Tage.</small></span></label></div>
<div class="consent-actions"><button type="button" class="c-btn" data-a="reject">Nur notwendige</button><button type="button" class="c-btn" data-a="accept">Alle akzeptieren</button><button type="button" class="c-link" data-a="prefs">Einstellungen</button><button type="button" class="c-btn" data-a="save" hidden>Auswahl speichern</button></div></div>`;
    document.body.appendChild(box);
    const prefs=box.querySelector('.consent-prefs');
    const set=c=>{const before=read();apply(write(c),before);hide();};
    box.addEventListener('click',e=>{
      const a=e.target.closest('[data-a]')?.dataset.a; if(!a)return;
      if(a==='reject')set({});
      if(a==='accept')set({statistik:true,marketing:true});
      if(a==='prefs'){prefs.hidden=false;box.querySelector('[data-a=prefs]').hidden=true;box.querySelector('[data-a=save]').hidden=false;}
      if(a==='save'){const c={};prefs.querySelectorAll('[data-c]').forEach(i=>c[i.dataset.c]=i.checked);set(c);}
    });
  }
  function show(withPrefs){
    if(!box)build();
    const cur=read();
    box.querySelectorAll('[data-c]').forEach(i=>i.checked=!!(cur&&cur[i.dataset.c]));
    if(withPrefs){box.querySelector('.consent-prefs').hidden=false;box.querySelector('[data-a=prefs]').hidden=true;box.querySelector('[data-a=save]').hidden=false;}
    box.hidden=false;box.querySelector('button').focus({preventScroll:true});
  }
  function hide(){box.hidden=true;}
  document.querySelectorAll('[data-consent-open]').forEach(b=>b.addEventListener('click',()=>show(true)));
  const saved=read();
  if(saved)apply(saved,null); else show(false);
})();
