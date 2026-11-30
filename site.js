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

// Tracking: IDs eintragen, sobald die Konten eingerichtet sind, danach `node build.mjs`.
// Ohne ID gibt es für den Dienst keinen Cookie-Hinweis und keinen Abschnitt in der
// Datenschutzerklärung. Geladen wird nur nach Einwilligung (Statistik → GA, Marketing → Meta Pixel).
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
// Brevo erwartet das Feld EMAIL. Gesendet wird per Skript an die Formular-Adresse mit
// ?isAjax=1: Brevo antwortet dann mit JSON ({success:true} oder {success:false, errors}).
// Erst eine bestätigte Antwort zeigt die Erfolgsmeldung; bei Fehlern bleiben die Eingaben stehen.
function brevoFields(email,extra){
  const f={EMAIL:email||'',email_address_check:'',locale:'de'};
  for(const [key,attr] of Object.entries(BREVO_ATTRIBUTES)){const v=String(extra[key]||'').trim();if(attr&&v)f[attr]=v;}
  return f;
}
class BrevoError extends Error{constructor(errors){super('Brevo hat die Eingaben abgelehnt');this.errors=errors||{};}}
// Welche Formularfelder an Brevo gehen, je Formular
function brevoExtra(type,data){
  const g=k=>data.get(k)||'';
  if(type==='newsletter')return {zielgruppe:g('zielgruppe')};
  if(type==='kontakt')return {zielgruppe:KONTAKT_ZIELGRUPPE[g('rolle')]||'',name:g('name'),rolle:g('rolle'),betreff:g('betreff'),nachricht:g('nachricht')};
  if(type==='test')return {zielgruppe:'Recruiter',name:g('name'),rolle:g('rolle'),unternehmen:g('unternehmen'),berufsgruppen:g('berufsgruppen'),nachricht:g('nachricht')};
  return {};
}
async function postBrevo(endpoint,email,extra={}){
  const body=new FormData();
  for(const [k,v] of Object.entries(brevoFields(email,extra)))body.append(k,v);
  const url=endpoint+(endpoint.includes('?')?'&':'?')+'isAjax=1';
  const res=await fetch(url,{method:'POST',body});   // wirft bei Netzwerkfehler
  let json=null;try{json=await res.json();}catch(e){}
  if(json&&json.success===false)throw new BrevoError(json.errors);
  if(!res.ok)throw new Error('Brevo antwortet mit Status '+res.status);
  return json;
}
function errorText(err){
  if(err instanceof BrevoError&&err.errors.EMAIL)return 'Bitte prüfe Deine E-Mail-Adresse und versuch es noch einmal.';
  if(err instanceof BrevoError)return `Bitte prüfe Deine Angaben und versuch es noch einmal. Oder schreib uns direkt an ${CONTACT_MAIL}.`;
  return `Wir konnten nicht bestätigen, dass Deine Angaben angekommen sind. Bitte versuch es noch einmal oder schreib uns direkt an ${CONTACT_MAIL}.`;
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
        let extraNote='';
        if(type==='test'&&data.get('newsletter')==='ja'&&FORM_ENDPOINTS.newsletter){
          try{await postBrevo(FORM_ENDPOINTS.newsletter,data.get('email'),{zielgruppe:'Recruiter'});extraNote=' Für den Newsletter schicken wir Dir außerdem eine E-Mail zur Bestätigung.';}
          catch(e){console.error('Newsletter-Anmeldung fehlgeschlagen:',e);extraNote=' Die Newsletter-Anmeldung hat leider nicht geklappt – Du kannst sie unten auf der Seite wiederholen.';}
        }
        form.reset();
        status.classList.add('ok');
        status.textContent=(done[type]||done.test)+extraNote;
        window.atTrack?.(type);
      }catch(err){
        console.error('Formular konnte nicht gesendet werden:',err);
        status.classList.add('err');
        status.textContent=errorText(err);
      }
      release();
      return;
    }
    // Testzugang per E-Mail-Entwurf: Newsletter-Häkchen trotzdem direkt an Brevo
    if(type==='test'&&data.get('newsletter')==='ja'&&FORM_ENDPOINTS.newsletter)postBrevo(FORM_ENDPOINTS.newsletter,data.get('email'),{zielgruppe:'Recruiter'}).catch(e=>console.error(e));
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
  // Nur Dienste mit eingetragener ID gelten als aktiv. Ohne aktiven Dienst gibt es keinen Hinweis.
  const ACTIVE={statistik:!!TRACKING.ga4, marketing:!!TRACKING.metaPixel};
  const ANY=ACTIVE.statistik||ACTIVE.marketing;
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
    const uses=[ACTIVE.statistik&&'Google Analytics, um zu verstehen, wie die Website genutzt wird',ACTIVE.marketing&&'das Meta Pixel, um unsere Anzeigen auf Facebook und Instagram zu messen'].filter(Boolean).join(', und ');
    box.innerHTML=`<div class="consent-inner"><h2 id="consent-title">Deine Privatsphäre</h2><p>Wir speichern nur, was für die Website nötig ist. Mit Deiner Einwilligung nutzen wir außerdem ${uses}. Dabei können Daten in die USA übermittelt werden. Du kannst Deine Auswahl jederzeit unter „Cookie-Einstellungen“ im Seitenfuß ändern. Mehr in der <a href="datenschutz.html">Datenschutzerklärung</a> · <a href="impressum.html">Impressum</a></p>
<div class="consent-prefs" hidden><label class="consent-opt"><input type="checkbox" checked disabled><span><b>Notwendig</b><small>Speichert Deine Auswahl in diesem Hinweis. Immer aktiv.</small></span></label>${ACTIVE.statistik?`<label class="consent-opt"><input type="checkbox" data-c="statistik"><span><b>Statistik · Google Analytics</b><small>Google Ireland Ltd. Zählt Seitenaufrufe und Klicks pseudonym. Cookies _ga, _ga_* bis 13 Monate.</small></span></label>`:''}${ACTIVE.marketing?`<label class="consent-opt"><input type="checkbox" data-c="marketing"><span><b>Marketing · Meta Pixel</b><small>Meta Platforms Ireland Ltd. Misst, ob Anzeigen auf Facebook und Instagram zu Besuchen und Anmeldungen führen. Cookie _fbp bis 90 Tage.</small></span></label>`:''}</div>
<div class="consent-actions"><button type="button" class="c-btn" data-a="reject">Nur notwendige</button><button type="button" class="c-btn" data-a="accept">Alle akzeptieren</button><button type="button" class="c-link" data-a="prefs">Einstellungen</button><button type="button" class="c-btn" data-a="save" hidden>Auswahl speichern</button></div></div>`;
    document.body.appendChild(box);
    const prefs=box.querySelector('.consent-prefs');
    const set=c=>{const before=read();apply(write(c),before);hide();};
    box.addEventListener('click',e=>{
      const a=e.target.closest('[data-a]')?.dataset.a; if(!a)return;
      if(a==='reject')set({});
      if(a==='accept')set({statistik:ACTIVE.statistik,marketing:ACTIVE.marketing});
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
  if(!ANY){document.querySelectorAll('[data-consent-open]').forEach(b=>b.hidden=true);return;}
  document.querySelectorAll('[data-consent-open]').forEach(b=>b.addEventListener('click',()=>show(true)));
  const saved=read();
  if(saved)apply(saved,null); else show(false);
})();
