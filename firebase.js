(function () {
  'use strict';

  const firebaseConfig = {
    apiKey: 'AIzaSyBfHSWQo2aef82iq2esOpaPOHj-bpTr4Xo',
    authDomain: 'colorlab-bbea6.firebaseapp.com',
    projectId: 'colorlab-bbea6',
    storageBucket: 'colorlab-bbea6.firebasestorage.app',
    messagingSenderId: '788906400356',
    appId: '1:788906400356:web:3fa21cf4911273dda81d71',
    measurementId: 'G-ZTNBMF4NG9',
  };

  if (typeof firebase !== 'undefined') {
    if (!firebase.apps.length) {
      firebase.initializeApp(firebaseConfig);
    }
    if (typeof firebase.analytics === 'function') {
      try {
        firebase.analytics();
      } catch {}
    }
  }
})();
