import {initializeApp} from 'https://www.gstatic.com/firebasejs/12.4.0/firebase-app.js';
import {getAuth,onAuthStateChanged,signInWithEmailAndPassword,createUserWithEmailAndPassword,sendPasswordResetEmail,GoogleAuthProvider,signInWithPopup,signOut} from 'https://www.gstatic.com/firebasejs/12.4.0/firebase-auth.js';
import {initializeFirestore,persistentLocalCache,doc,onSnapshot,setDoc,runTransaction,waitForPendingWrites} from 'https://www.gstatic.com/firebasejs/12.4.0/firebase-firestore.js';

const app=initializeApp({apiKey:"AIzaSyAKG4G1XPMKuXjdkTzyVNdaMWos4iC_SBU",authDomain:"ambutime-f5858.firebaseapp.com",projectId:"ambutime-f5858",appId:"1:939165380677:web:a7a6eadfb74253e8e2332c"});
const auth=getAuth(app),db=initializeFirestore(app,{localCache:persistentLocalCache()});
auth.languageCode='fr';
const q=s=>document.querySelector(s),gate=q('#gate');
const show=id=>{gate.hidden=!id;for(const p of gate.querySelectorAll('[data-p]'))p.hidden=p.dataset.p!=id;q('#msg').textContent=''};
const fail=e=>q('#msg').textContent=({'auth/invalid-credential':'E-mail ou mot de passe incorrect.','auth/email-already-in-use':'Un compte existe déjà avec cet e-mail.','auth/weak-password':'Mot de passe trop court (6 caractères minimum).','auth/invalid-email':'Adresse e-mail invalide.','auth/missing-password':'Saisis ton mot de passe.','auth/network-request-failed':'Pas de connexion internet.','auth/popup-closed-by-user':'Connexion annulée.'})[e.code]||e.message;
let uid,stop,last=null;
let replace=false,isNew=false;
const isGuest=()=>!!localStorage.getItem('ambuInvite');

// N'envoie que les champs modifiés, pour ne pas écraser ce qui vient d'un autre appareil
window.cloudSave=()=>{
 if(!last)return;const patch={};
 for(const[k,e]of Object.entries(data.days))for(const[f,v]of Object.entries(e))if(last.days[k]?.[f]!==v)((patch.days??={})[k]??={})[f]=v;
 for(const[f,v]of Object.entries(data.s))if(last.s[f]!==v)(patch.s??={})[f]=v;
 if(!patch.days&&!patch.s)return;
 last=structuredClone(data);
 setDoc(doc(db,'users',uid),patch,{merge:true}).catch(()=>alert('La synchronisation a échoué.'));
};
function render(){
 week();month();
 document.querySelectorAll('[data-s]').forEach(i=>i.value=data.s[i.dataset.s]||'');
}
let waiting=false;
q('#days').addEventListener('focusout',()=>setTimeout(()=>{if(waiting&&!q('#days').contains(document.activeElement)){waiting=false;render()}},100));

function open(snap){
 const c=snap.data();
 if(!c?.username){if(!snap.metadata.fromCache){isNew=true;show('name')}return}
 q('#hello').textContent='Bonjour '+c.username;
 const first=!last,cloud={days:c.days||{},s:c.s||{}};
 if(!first&&snap.metadata.hasPendingWrites)return;
 let local=null;
 // Première connexion sur cet appareil : on envoie les jours absents du compte
 if(first&&(isGuest()||!localStorage.getItem('ambuMigre'))){
  localStorage.setItem('heuresAmbu_avant_compte',JSON.stringify(data));
  // Compte déjà existant rejoint depuis le mode invité : ses données remplacent celles de l'appareil
  if(!replace||isNew)local=structuredClone(data);
  else localStorage.setItem('ambuMigre','1');
 }
 last=structuredClone(cloud);
 data={days:structuredClone(cloud.days),s:{...DEF,...cloud.s}};
 if(local){
  for(const[k,e]of Object.entries(local.days))data.days[k]??=e;
  if(!c.s)data.s={...data.s,...local.s};
  localStorage.setItem('ambuMigre','1');
 }
 save();show(null);
 localStorage.removeItem('ambuInvite');q('#guestbox').hidden=true;q('#out').hidden=false;
 if(q('#days').contains(document.activeElement))waiting=true;else render();
}
onAuthStateChanged(auth,u=>{
 stop?.();last=null;uid=u?.uid;isNew=false;
 if(!u){if(isGuest()){show(null);guestUI()}else show('login');return}
 show('wait');
 stop=onSnapshot(doc(db,'users',uid),{includeMetadataChanges:true},open,fail);
});

q('#in').onclick=()=>signInWithEmailAndPassword(auth,q('#mail').value.trim(),q('#pw').value).catch(fail);
q('#up').onclick=()=>createUserWithEmailAndPassword(auth,q('#mail').value.trim(),q('#pw').value).catch(fail);
q('#google').onclick=()=>signInWithPopup(auth,new GoogleAuthProvider()).catch(fail);
q('#forgot').onclick=()=>{const m=q('#mail').value.trim();if(!m)return q('#msg').textContent='Saisis d’abord ton e-mail.';
 sendPasswordResetEmail(auth,m).then(()=>q('#msg').textContent='Si un compte existe, un e-mail vient d’être envoyé (vérifie les spams).').catch(fail)};
q('#ok').onclick=async()=>{
 const name=q('#user').value.trim();
 if(!/^[\p{L}\d_-]{3,20}$/u.test(name))return q('#msg').textContent='3 à 20 caractères : lettres, chiffres, - ou _.';
 const ref=doc(db,'usernames',name.toLowerCase());
 try{await runTransaction(db,async t=>{
  if((await t.get(ref)).exists())throw new Error('Ce nom d’utilisateur est déjà pris.');
  t.set(ref,{uid});t.set(doc(db,'users',uid),{username:name},{merge:true});
 })}catch(e){fail(e)}
};
async function logout(){
 if(!navigator.onLine)return alert('Connecte-toi à internet avant de te déconnecter.');
 await waitForPendingWrites(db);await signOut(auth);
 localStorage.removeItem('heuresAmbu');location.reload();
}
q('#out').onclick=logout;
// Annuler ne doit jamais effacer les heures de l'appareil
q('#out2').onclick=()=>signOut(auth);
q('#guest').onclick=()=>{localStorage.setItem('ambuInvite','1');show(null);guestUI()};
// Depuis le mode invité : on n'affiche que les boutons utiles
const fromGuest=login=>{replace=login;show('login');q('#guest').hidden=true;q('#back').hidden=false;q('#up').hidden=login;q('#in').hidden=q('#forgot').hidden=!login};
q('#signup').onclick=()=>fromGuest(false);
q('#signin').onclick=()=>{if(confirm('Les données actuelles de cet appareil seront écrasées par celles du compte. Continuer ?'))fromGuest(true)};
q('#back').onclick=()=>show(null);
