import {init,google,watchAdmin,registerUser} from './auth.js?v=4';
const $=id=>document.getElementById(id);
let generation=0,stop;
function error(e){$('authResult').hidden=false;$('authResult').textContent=e.message;}
try {
 const {a,s,auth,db}=await init();
 $('login').onclick=async()=>{try{await a.signInWithPopup(auth,new a.GoogleAuthProvider());}catch(e){error(e);}};
 $('logout').onclick=async()=>{try{await a.signOut(auth);}catch(e){error(e);}};
 a.onAuthStateChanged(auth,async user=>{
  const current=++generation;stop?.();$('adminLink').hidden=true;$('dataPanel').hidden=true;$('loginPanel').hidden=!!user;$('login').disabled=!!user;
  try {
   if(!user)return;
   const ok=await google(user);if(current!==generation)return;
   if(!ok){await a.signOut(auth);return;}
   await registerUser(s,db,user);if(current!==generation)return;
   $('authResult').hidden=true;$('auth').textContent=user.email;$('dataPanel').hidden=false;
   stop=watchAdmin(s,db,user,ok=>{if(current===generation)$('adminLink').hidden=!ok;},e=>{if(current===generation){$('adminLink').hidden=true;error(e);}});
  }catch(e){if(current===generation){error(e);$('loginPanel').hidden=false;$('login').disabled=false;}}
 });
}catch(e){error(e);}
