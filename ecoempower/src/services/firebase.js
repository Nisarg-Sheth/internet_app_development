import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

const firebaseConfig = {
  apiKey: 'AIzaSyDYvrmLD7GE37rDMPFtfvAxLyxxyWyImrQ',
  authDomain: 'fit5032-93859.firebaseapp.com',
  projectId: 'fit5032-93859',
  storageBucket: 'fit5032-93859.firebasestorage.app',
  messagingSenderId: '1047959165061',
  appId: '1:1047959165061:web:8a208856cf45339afdf1ec',
}

const app = initializeApp(firebaseConfig)
const auth = getAuth(app)
const db = getFirestore(app)

export { app, auth, db }
