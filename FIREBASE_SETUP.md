# Firebase Setup — Step by Step

This project uses **Firebase** for authentication, database (Firestore), and file storage. Supabase has been removed.

You'll do the setup once in the Firebase Console (web UI), copy six config values into your `.env` file, then paste one set of security rules into Firestore. That's it.

---

## 1. Create a Firebase project (2 minutes)

1. Go to **https://console.firebase.google.com**
2. Click **Add project**
3. Name it something like `vit-alumni` → click **Continue**
4. Google Analytics: either **Enable** or **Disable** — both fine for now → **Create project**
5. Wait ~30 seconds, click **Continue** when ready

---

## 2. Register your web app

1. On the project overview page, click the **</> (web)** icon
2. App nickname: `VIT Alumni Web` → click **Register app**
3. You'll see a `firebaseConfig` object. **Copy the six values** (you'll paste them below):

   ```js
   const firebaseConfig = {
     apiKey: "AIzaSy…",
     authDomain: "vit-alumni.firebaseapp.com",
     projectId: "vit-alumni",
     storageBucket: "vit-alumni.appspot.com",
     messagingSenderId: "123456789",
     appId: "1:123456789:web:abcdef…",
   };
   ```
4. Click **Continue to console**

---

## 3. Add the config to `.env`

Open the `.env` file in the project root and paste the six values:

```
VITE_FIREBASE_API_KEY=AIzaSy…
VITE_FIREBASE_AUTH_DOMAIN=vit-alumni.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=vit-alumni
VITE_FIREBASE_STORAGE_BUCKET=vit-alumni.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abcdef…
```

**Important**: these are safe to put in the frontend — they're public identifiers, not secrets. Actual security comes from Firestore rules (step 6).

Restart the dev server after editing `.env`:
```
npm run dev
```

---

## 4. Enable Email/Password + Google sign-in

In the Firebase console:

1. Left sidebar → **Authentication** → click **Get started**
2. Click the **Sign-in method** tab
3. Click **Email/Password** → toggle **Enable** → click **Save**
4. Click **Google** → toggle **Enable**
   - Project support email: pick your email from the dropdown
   - → click **Save**

### 4a. (Optional) Add authorized domains for production later
Still under Sign-in method → scroll to **Authorized domains** → add your production domain when you deploy (e.g. `vitalumni.org`). `localhost` is already allowed.

---

## 5. Create the Firestore database

1. Left sidebar → **Firestore Database** → click **Create database**
2. Pick **Start in production mode** → **Next**
3. Pick a location close to your users. For India, use `asia-south1 (Mumbai)` → **Enable**
4. Wait ~30 seconds for the database to be ready

---

## 6. Add Firestore security rules

1. Still in **Firestore Database**, click the **Rules** tab
2. **Delete** everything in the editor
3. **Paste this** exactly:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    // Alumni profiles
    match /alumni_profiles/{uid} {
      // Anyone signed in can read alumni profiles (the directory is gated by sign-in)
      allow read: if request.auth != null;

      // Only the owner can create/update their own profile
      allow create: if request.auth != null && request.auth.uid == uid;
      allow update: if request.auth != null && request.auth.uid == uid;

      // No deletes from the client
      allow delete: if false;
    }

    // Conversations between alumni
    match /conversations/{conversationId} {
      allow read: if request.auth != null
        && request.auth.uid in resource.data.participants;

      allow create: if request.auth != null
        && request.auth.uid in request.resource.data.participants
        && request.resource.data.participants.size() == 2;

      allow update: if request.auth != null
        && request.auth.uid in resource.data.participants;

      allow delete: if false;
    }

    // Messages within a conversation
    match /messages/{messageId} {
      allow read: if request.auth != null
        && exists(/databases/$(database)/documents/conversations/$(resource.data.conversationId))
        && request.auth.uid in
          get(/databases/$(database)/documents/conversations/$(resource.data.conversationId)).data.participants;

      allow create: if request.auth != null
        && request.auth.uid == request.resource.data.senderId
        && exists(/databases/$(database)/documents/conversations/$(request.resource.data.conversationId))
        && request.auth.uid in
          get(/databases/$(database)/documents/conversations/$(request.resource.data.conversationId)).data.participants;

      // Allow marking as read: only flip isRead=true on messages you didn't send
      allow update: if request.auth != null
        && resource.data.senderId != request.auth.uid
        && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['isRead']);

      allow delete: if false;
    }

    // Newsletter / email subscriptions (open writes, closed reads)
    match /email_subscriptions/{docId} {
      allow create: if true;
      allow read, update, delete: if false;
    }

    // Mentorship interest signups
    match /mentorship_subscriptions/{docId} {
      allow create: if true;
      allow read, update, delete: if false;
    }
  }
}
```

4. Click **Publish**

---

## 7. (Optional) Enable Firebase Storage — for uploading profile photos

Not required for today's MVP (profiles accept URLs via the edit form), but if you want real uploads later:

1. Left sidebar → **Storage** → **Get started**
2. Start in **Production mode** → **Next** → pick the same region as Firestore → **Done**
3. Click the **Rules** tab and paste:

```
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /profile_photos/{userId}/{filename} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && request.auth.uid == userId;
    }
    match /resumes/{userId}/{filename} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

Click **Publish**.

---

## 8. Verify it works

1. Make sure the dev server is restarted: `npm run dev`
2. Open http://localhost:5173/
3. Click **Join the Network**
4. Try **Continue with Google** — you should see the Google popup
5. After sign-in you should land on `/onboarding`
6. Fill the 2-step form → land on `/profile` with a welcome banner
7. Click **Explore the Network** → see yourself in the directory

### Troubleshooting
- **"Missing VITE_FIREBASE_* env vars" in console** → `.env` values not set or server not restarted
- **Google popup blocked** → allow popups for localhost in your browser
- **"Missing or insufficient permissions"** → security rules not published yet (step 6)
- **Network directory shows no alumni** → you must finish onboarding first (the directory filters on `onboardingCompleted == true`)
- **Firestore index error in console** → click the link Firebase prints; it creates the composite index for you (usually `conversations` → `participants` + `updatedAt`)

---

## Required Firestore composite indexes

Firebase usually creates these on demand when you first hit the query. If not, create them manually in **Firestore → Indexes → Composite**:

1. `conversations`: `participants` (Array contains) + `updatedAt` (Descending)
2. `messages`: `conversationId` (Ascending) + `createdAt` (Ascending)
3. `messages`: `conversationId` (Ascending) + `createdAt` (Descending) + `__name__` (Descending)
4. `alumni_profiles`: `onboardingCompleted` (Ascending) + `fullName` (Ascending)

When you run the app, if Firebase errors out with "The query requires an index", just click the URL in the error — it opens the Firebase console pre-filled with the right index. One click to create.
