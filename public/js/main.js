import { firebaseConfig, sdkVersion } from './firebase-config.js';
const $ = id => document.getElementById(id);
let auth, db, authApi, store;
$('local').onclick = () => $('localResult').textContent = 'JavaScript 動作成功: ' + new Date().toLocaleString('ja-JP');
function update(user){
  $('auth').textContent = user ? `ログイン済み: ${user.uid}` : '未ログイン';
  for(const id of ['write','read','remove','logout']) $(id).disabled = !user;
  $('login').disabled = !!user || !auth;
}
$('init').onclick = async () => {
  $('init').disabled = true;
  try {
    if(firebaseConfig.apiKey === 'YOUR_API_KEY' || firebaseConfig.projectId === 'YOUR_PROJECT_ID') throw new Error('.env に Firebase の設定値を入力して npm run config を実行してください。');
    const base = `https://www.gstatic.com/firebasejs/${sdkVersion}/`;
    const [appApi,a,s] = await Promise.all([import(base+'firebase-app.js'),import(base+'firebase-auth.js'),import(base+'firebase-firestore.js')]);
    const app = appApi.getApps().length ? appApi.getApp() : appApi.initializeApp(firebaseConfig);
    authApi=a; store=s; auth=a.getAuth(app); db=s.getFirestore(app);
    a.onAuthStateChanged(auth,update);
    $('sdk').textContent='SDK 読み込み・初期化成功: '+app.options.projectId+'（通信確認はログイン・Firestore操作で実施）';
  } catch(e){ $('sdk').textContent='エラー: '+e.message; $('init').disabled=false; }
};
function run(fn){return async()=>{try{await fn();}catch(e){$('result').textContent=`エラー: ${e.code || ''} ${e.message}`;}};}
function ref(){if(!auth?.currentUser)throw new Error('ログインしてください');return store.doc(db,'hosting_test',auth.currentUser.uid);}
$('login').onclick=run(async()=>{await authApi.signInAnonymously(auth);$('result').textContent='匿名ログイン成功';});
$('logout').onclick=run(async()=>{await authApi.signOut(auth);$('result').textContent='ログアウトしました';});
$('write').onclick=run(async()=>{await store.setDoc(ref(),{message:$('message').value,updatedAt:store.serverTimestamp()});$('result').textContent='保存成功';});
$('read').onclick=run(async()=>{const snap=await store.getDocFromServer(ref());$('result').textContent=snap.exists()?JSON.stringify(snap.data(),null,2):'データなし';});
$('remove').onclick=run(async()=>{await store.deleteDoc(ref());$('result').textContent='削除成功';});
