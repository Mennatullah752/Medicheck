import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut as fbSignOut, 
  signInWithPopup, 
  GoogleAuthProvider, 
  onAuthStateChanged 
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { auth, db, isFirebaseConfigured } from '../firebase/config';

const AuthContext = createContext();

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isDemoMode, setIsDemoMode] = useState(!isFirebaseConfigured);

  // Helper to load mock user from local storage
  const getLocalUser = () => {
    const data = localStorage.getItem('medicheck_mock_user');
    return data ? JSON.parse(data) : null;
  };

  // Helper to save mock user
  const saveLocalUser = (user) => {
    localStorage.setItem('medicheck_mock_user', JSON.stringify(user));
    setCurrentUser(user);
  };

  useEffect(() => {
    if (isFirebaseConfigured && auth) {
      const unsubscribe = onAuthStateChanged(auth, async (user) => {
        if (user) {
          // Fetch user document from Firestore if available
          let profileData = {
            uid: user.uid,
            email: user.email,
            displayName: user.displayName || user.email.split('@')[0],
            photoURL: user.photoURL || `https://api.dicebear.com/7.x/bottts/svg?seed=${user.uid}`,
            age: '',
            gender: '',
            allergies: '',
            conditions: ''
          };

          if (db) {
            try {
              const docRef = doc(db, 'users', user.uid);
              const docSnap = await getDoc(docRef);
              if (docSnap.exists()) {
                profileData = { ...profileData, ...docSnap.data() };
              } else {
                // Save basic profile
                await setDoc(docRef, profileData);
              }
            } catch (err) {
              console.error("Firestore user profile fetch error:", err);
            }
          }
          setCurrentUser(profileData);
          setIsDemoMode(false);
        } else {
          setCurrentUser(null);
        }
        setLoading(false);
      });
      return unsubscribe;
    } else {
      // Local Auth setup
      const localUser = getLocalUser();
      setCurrentUser(localUser);
      setIsDemoMode(true);
      setLoading(false);
    }
  }, []);

  // Signup
  async function signup(email, password, displayName = '') {
    if (isFirebaseConfigured && auth) {
      const result = await createUserWithEmailAndPassword(auth, email, password);
      const user = result.user;
      const profileData = {
        uid: user.uid,
        email: user.email,
        displayName: displayName || email.split('@')[0],
        photoURL: `https://api.dicebear.com/7.x/bottts/svg?seed=${user.uid}`,
        age: '',
        gender: '',
        allergies: '',
        conditions: ''
      };
      if (db) {
        await setDoc(doc(db, 'users', user.uid), profileData);
      }
      setCurrentUser(profileData);
      return result;
    } else {
      // Mock signup
      const mockUsers = JSON.parse(localStorage.getItem('medicheck_mock_db') || '[]');
      if (mockUsers.some(u => u.email === email)) {
        throw new Error("Email already in use.");
      }
      const uid = 'mock_' + Math.random().toString(36).substr(2, 9);
      const newUser = {
        uid,
        email,
        displayName: displayName || email.split('@')[0],
        photoURL: `https://api.dicebear.com/7.x/bottts/svg?seed=${uid}`,
        age: '',
        gender: '',
        allergies: '',
        conditions: ''
      };
      mockUsers.push({ ...newUser, password });
      localStorage.setItem('medicheck_mock_db', JSON.stringify(mockUsers));
      saveLocalUser(newUser);
      setIsDemoMode(true);
      return { user: newUser };
    }
  }

  // Login
  async function login(email, password) {
    if (isFirebaseConfigured && auth) {
      return signInWithEmailAndPassword(auth, email, password);
    } else {
      // Mock login
      const mockUsers = JSON.parse(localStorage.getItem('medicheck_mock_db') || '[]');
      const user = mockUsers.find(u => u.email === email && u.password === password);
      if (!user) {
        throw new Error("Invalid email or password.");
      }
      const { password: _, ...userWithoutPassword } = user;
      saveLocalUser(userWithoutPassword);
      setIsDemoMode(true);
      return { user: userWithoutPassword };
    }
  }

  // Login with Google
  async function loginWithGoogle() {
    if (isFirebaseConfigured && auth) {
      const provider = new GoogleAuthProvider();
      return signInWithPopup(auth, provider);
    } else {
      // Mock login with Google
      const uid = 'mock_google_' + Math.random().toString(36).substr(2, 9);
      const mockGoogleUser = {
        uid,
        email: 'google.demo@medicheck.ai',
        displayName: 'Demo User',
        photoURL: `https://api.dicebear.com/7.x/bottts/svg?seed=${uid}`,
        age: '30',
        gender: 'Male',
        allergies: 'Penicillin',
        conditions: 'None'
      };
      saveLocalUser(mockGoogleUser);
      setIsDemoMode(true);
      return { user: mockGoogleUser };
    }
  }

  // Logout
  async function logout() {
    if (isFirebaseConfigured && auth) {
      await fbSignOut(auth);
    } else {
      localStorage.removeItem('medicheck_mock_user');
      setCurrentUser(null);
    }
  }

  // Update profile attributes (age, sex, allergies, conditions, etc.)
  async function updateProfile(fields) {
    if (!currentUser) return;
    const updated = { ...currentUser, ...fields };
    
    if (isFirebaseConfigured && auth && db) {
      await setDoc(doc(db, 'users', currentUser.uid), updated, { merge: true });
    } else {
      // Mock update
      saveLocalUser(updated);
      const mockUsers = JSON.parse(localStorage.getItem('medicheck_mock_db') || '[]');
      const index = mockUsers.findIndex(u => u.uid === currentUser.uid);
      if (index !== -1) {
        mockUsers[index] = { ...mockUsers[index], ...fields };
        localStorage.setItem('medicheck_mock_db', JSON.stringify(mockUsers));
      }
    }
    setCurrentUser(updated);
  }

  const value = {
    currentUser,
    isDemoMode,
    login,
    signup,
    loginWithGoogle,
    logout,
    updateProfile,
    loading
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}
