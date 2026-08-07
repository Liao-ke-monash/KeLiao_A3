// Firebase setup for external user authentication.
// Firebase 外部用户身份验证配置。
import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'

const firebaseConfig = {
  apiKey: 'AIzaSyAnVa2nYTjJceNyq-T8eWNCsZW2oz9Jcfo',
  authDomain: 'lk-lab7.firebaseapp.com',
  projectId: 'lk-lab7',
  storageBucket: 'lk-lab7.firebasestorage.app',
  messagingSenderId: '267315375894',
  appId: '1:267315375894:web:0dcc629b3409227aefea37',
}

const firebaseApp = initializeApp(firebaseConfig)
export const firebaseAuth = getAuth(firebaseApp)
