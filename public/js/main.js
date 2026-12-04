import { firebaseConfig, sdkVersion } from './firebase-config.js';
const $ = id => document.getElementById(id);
let auth, db, authApi, store, approved = null, generation = 0, unsubscribe;
function hide() {
  approved = null;
  $('dataPanel').hidden = $('adminPanel').hidden = true;
  $('users').replaceChildren(); $('loginPanel').hidden = false; $('adminResult').textContent = '';
}
async function reject(message) {
  hide(); $('authResult').hidden = false; $('authResult').textContent = message;
  try { await authApi.signOut(auth); } catch(e) { $('authResult').textContent += ' / ログアウト失敗: ' + e.message; }
}
async function update(user) {
  const current = ++generation;
  unsubscribe?.(); unsubscribe = undefined; hide();
  $('login').disabled = !!user; $('logout').disabled = !user;
  $('auth').textContent = user ? '許可確認中: ' + user.email : '未ログイン';
  if (!user) return;
  try {
    const token = await user.getIdTokenResult();
    if(current !== generation) return;
    if(token.signInProvider !== 'google.com' || !user.emailVerified || !user.email) { await reject('Google認証済みアカウントが必要です。'); return; }
    const ref = store.doc(db,'allowed_users',user.email);
    const snap = await store.getDocFromServer(ref);
    if(current !== generation) return;
    if(!snap.exists() || snap.data().enabled !== true) { await reject('このアカウントは許可されていません。'); return; }
    approved = user.uid;
    $('auth').textContent = 'ログイン済み: ' + user.email;
    $('authResult').hidden = true; $('authResult').textContent = ''; $('loginPanel').hidden = true;
    $('dataPanel').hidden = false;
    $('adminPanel').hidden = snap.data().role !== 'admin';
    if(!$('adminPanel').hidden) refresh().catch(e => $('adminResult').textContent = e.message);
    unsubscribe = store.onSnapshot(ref, s => {
      if(current !== generation || s.metadata.fromCache) return;
      if(!s.exists() || s.data().enabled !== true) { reject('利用許可が取り消されました。'); return; }
      $('adminPanel').hidden = s.data().role !== 'admin';
      if($('adminPanel').hidden) $('users').replaceChildren(); else refresh().catch(e => $('adminResult').textContent=e.message);
    }, e => { if(current === generation) reject('許可確認エラー: ' + e.message); });
  } catch(e) { if(current === generation) await reject('許可確認エラー: ' + e.message); }
}
async function init() {
  try {
    const base = `https://www.gstatic.com/firebasejs/${sdkVersion}/`;
    const [appApi,a,s] = await Promise.all([import(base+'firebase-app.js'),import(base+'firebase-auth.js'),import(base+'firebase-firestore.js')]);
    const app = appApi.getApps().length ? appApi.getApp() : appApi.initializeApp(firebaseConfig);
    authApi=a; store=s; auth=a.getAuth(app); db=s.getFirestore(app);
    a.onAuthStateChanged(auth,update);

  } catch(e){ $('authResult').hidden=false; $('authResult').textContent='初期化エラー: '+e.message; }
}
function run(fn, target='result'){return async()=>{try{await fn();}catch(e){$(target).hidden=false; $(target).textContent=`エラー: ${e.code || ''} ${e.message}`;}};}
$('login').onclick=run(async()=>{ $('authResult').hidden=true; $('authResult').textContent=''; await authApi.signInWithPopup(auth,new authApi.GoogleAuthProvider()); },'authResult');
$('logout').onclick=run(async()=>{await authApi.signOut(auth);$('authResult').hidden=true; $('authResult').textContent='';},'authResult');
async function refresh(){
  const current = generation;
  const snap = await store.getDocsFromServer(store.collection(db,'allowed_users'));
  if(current !== generation || $('adminPanel').hidden) return;
  $('users').replaceChildren(...snap.docs.map(d=>{const li=document.createElement('li');li.textContent=`${d.id} / ${d.data().role} / ${d.data().enabled?'有効':'無効'}`;return li;}));
}
$('refresh').onclick=run(refresh,'adminResult');
$('addForm').onsubmit=async e=>{
  e.preventDefault(); $('add').disabled=true;
  try {
    const email=$('email').value.trim();
    if(!email || email.includes('/')) throw new Error('メールアドレスが不正です');
    await store.setDoc(store.doc(db,'allowed_users',email),{enabled:true,role:'user'});
    $('email').value=''; $('adminResult').textContent='追加成功'; await refresh();
  } catch(e){$('adminResult').textContent='追加失敗（登録済みの場合も拒否されます）: '+e.message;}
  finally{$('add').disabled=false;}
};
init();
