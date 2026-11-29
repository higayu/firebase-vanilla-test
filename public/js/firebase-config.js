import { initializeApp } from
    "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";

import { getAnalytics } from
    "https://www.gstatic.com/firebasejs/13.4.0/firebase-analytics.js";

import { getAuth } from
    "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

import { getFirestore } from
    "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";
// Firebase Console の「script タグを使用する」に表示される設定値に置き換える。
export const firebaseConfig = {
    apiKey: "AIzaSyA8vjzYKdPB0WlnJmV_p0MIfPLFsoqCYeY",
    authDomain: "test-html-33d90.firebaseapp.com",
    projectId: "test-html-33d90",
    storageBucket: "test-html-33d90.firebasestorage.app",
    messagingSenderId: "154737811459",
    appId: "1:154737811459:web:c3c4a3a5e1a4f0b4972e36",
    measurementId: "G-6SKN7R6E5S"
};


// Console の SDK バージョンに合わせて変更可能。
export const sdkVersion = "11.0.2";
