(function (root) {
  'use strict';

  // TODO: Replace with your Color Lab Firebase project config from Firebase Console
  const firebaseConfig = {
    apiKey: '',
    authDomain: '',
    databaseURL: '',
    projectId: '',
    storageBucket: '',
    messagingSenderId: '',
    appId: '',
  };

  const isConfigured = Boolean(firebaseConfig.apiKey && firebaseConfig.databaseURL);

  let db = null;
  let auth = null;
  if (isConfigured && typeof firebase !== 'undefined') {
    if (!firebase.apps.length) {
      firebase.initializeApp(firebaseConfig);
    }
    if (typeof firebase.database === 'function') {
      db = firebase.database();
    }
    if (typeof firebase.auth === 'function') {
      auth = firebase.auth();
    }
  }

  let authPromise = null;
  function ensureAuth() {
    if (!auth) return Promise.resolve(null);
    if (auth.currentUser) return Promise.resolve(auth.currentUser.uid);
    if (!authPromise) {
      authPromise = auth
        .signInAnonymously()
        .then((cred) => cred.user.uid)
        .catch(() => null);
    }
    return authPromise;
  }

  function subscribeLikes(onUpdate) {
    if (!db) return () => {};
    const likesRef = db.ref('stats/likes');
    const handler = (snap) => {
      const val = snap.val();
      onUpdate(typeof val === 'number' && Number.isFinite(val) ? val : 0);
    };
    likesRef.on('value', handler);
    return () => likesRef.off('value', handler);
  }

  function incrementLikes(delta) {
    if (!db || !delta) return Promise.resolve();
    return ensureAuth()
      .then(() => db.ref('stats/likes').set(firebase.database.ServerValue.increment(delta)))
      .catch(() => {});
  }

  root.ColorLabFirebase = {
    isAvailable: () => Boolean(db),
    subscribeLikes,
    incrementLikes,
  };
})(window);
