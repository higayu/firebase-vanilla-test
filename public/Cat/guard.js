import { firebaseConfig, sdkVersion } from '../js/firebase-config.js';
const base = `https://www.gstatic.com/firebasejs/${sdkVersion}/`;
const status = document.getElementById('gateStatus');
const content = document.getElementById('gameContent');
let stop, generation = 0, started = false;
function deny() { content.hidden = true; location.replace('../'); }
try {
  const [appApi, a, s] = await Promise.all([import(base+'firebase-app.js'), import(base+'firebase-auth.js'), import(base+'firebase-firestore.js')]);
  const app = appApi.initializeApp(firebaseConfig);
  const auth = a.getAuth(app), db = s.getFirestore(app);
  a.onAuthStateChanged(auth, async user => {
    const current = ++generation;
    stop?.(); content.hidden = true;
    if (!user) return deny();
    try {
      const token = await user.getIdTokenResult();
      if (current !== generation) return;
      if (token.signInProvider !== 'google.com' || !user.emailVerified || !user.email) return deny();
      const ref = s.doc(db,'allowed_users',user.email);
      const snap = await s.getDocFromServer(ref);
      if (current !== generation) return;
      if (!snap.exists() || snap.data().enabled !== true) return deny();
      content.hidden = false; status.hidden = true;
      if (!started) { started = true; const script = document.createElement('script'); script.src = 'main.js?v=20261204-2'; document.body.append(script); }
      stop = s.onSnapshot(ref, doc => { if (current === generation && !doc.metadata.fromCache && (!doc.exists() || doc.data().enabled !== true)) deny(); }, () => { if(current === generation) deny(); });
    } catch(e) { if(current === generation) deny(); }
  });
} catch(e) { status.textContent = '初期化エラー: ' + e.message; }
