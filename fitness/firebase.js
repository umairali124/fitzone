/* ==========================================================================
   FIREBASE.JS
   This file connects our website to Firebase.
   We use Firebase for:
     1. Authentication  -> Login / Register / Logout
     2. Firestore       -> Database (users, messages, bmi history, workouts)
     3. Storage         -> Profile picture uploads

   NOTE FOR BEGINNERS:
   - We are using the "compat" version of the Firebase SDK (loaded via
     <script> tags in the HTML files). This lets us use the simple,
     old-style firebase.auth(), firebase.firestore() syntax instead of
     the newer "import" syntax, which is easier to read for beginners.
   - You MUST replace the values inside firebaseConfig below with your
     own Firebase project's config. You can find this in:
     Firebase Console -> Project Settings -> General -> Your apps -> SDK setup
   ========================================================================== */

// 1. Your web app's Firebase configuration
// Replace every value below with the config from YOUR Firebase project.
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};

// 2. Initialize Firebase (this must run before anything else uses Firebase)
firebase.initializeApp(firebaseConfig);

// 3. Create shortcuts to the Firebase services we will use everywhere else.
// Other JS files (script.js, dashboard scripts, etc.) will use these
// global variables directly: auth, db, storage
const auth = firebase.auth();
const db = firebase.firestore();
const storage = firebase.storage();

/* ==========================================================================
   FIRESTORE DATA STRUCTURE (for reference - this is how our data is organized)

   /users/{uid}
       - name: string
       - email: string
       - photoURL: string
       - createdAt: timestamp

   /users/{uid}/bmiHistory/{entryId}
       - bmi: number
       - category: string
       - weight: number
       - height: number
       - date: timestamp

   /users/{uid}/workoutPlans/{planId}
       - title: string
       - description: string
       - savedAt: timestamp

   /contactMessages/{messageId}
       - name: string
       - email: string
       - message: string
       - sentAt: timestamp
   ========================================================================== */