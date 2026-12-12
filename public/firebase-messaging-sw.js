/* Margshri: shows ride notifications when the app is closed or in the background. */
importScripts("https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging-compat.js");

firebase.initializeApp({
  apiKey: "AIzaSyCIhHdQLY4187bNJyP6tPYFZoG9eOwaMmc",
  authDomain: "margshri.in",
  projectId: "margshri-ef82b",
  storageBucket: "margshri-ef82b.firebasestorage.app",
  messagingSenderId: "832248851426",
  appId: "1:832248851426:web:79df750c71956b1cb4e7bb",
});

// Messages carry a "notification" part, which Firebase shows on its own.
firebase.messaging();

// Tapping a notification opens (or focuses) Margshri on the right screen.
self.addEventListener("notificationclick", (event) => {
  const link = (event.notification && event.notification.data && event.notification.data.link) || "/";
  event.notification.close();
  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
      for (const c of list) {
        if (c.url.startsWith(self.location.origin) && "focus" in c) {
          c.navigate(link).catch(() => {});
          return c.focus();
        }
      }
      return clients.openWindow(link);
    })
  );
});
