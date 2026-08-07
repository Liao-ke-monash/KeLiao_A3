import { ref } from 'vue'
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth'
import { firebaseAuth } from './firebase'

// The administrator account is kept separate from normal users.
// 管理员账号与普通用户分开保存。
const adminAccount = {
  id: 1,
  fullName: 'Site Administrator',
  email: 'admin@healthyageing.org',
  password: 'Admin123',
  role: 'admin',
}

const savedUser = JSON.parse(localStorage.getItem('currentUser'))

export const currentUser = ref(savedUser)
export const isAuthenticated = ref(savedUser !== null)

// Remove HTML tags before saving user-entered text.
// 保存用户输入前移除 HTML 标签。
export const cleanText = (text) => {
  return text.replace(/<[^>]*>/g, '').trim()
}

const saveLogin = (user) => {
  const loggedInUser = {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    role: user.role,
  }

  currentUser.value = loggedInUser
  isAuthenticated.value = true
  localStorage.setItem('currentUser', JSON.stringify(loggedInUser))
}

export const register = async (fullName, email, password) => {
  const users = JSON.parse(localStorage.getItem('users')) || []
  const cleanEmail = email.trim().toLowerCase()
  const accountExists =
    cleanEmail === adminAccount.email || users.some((user) => user.email === cleanEmail)

  if (accountExists) {
    return {
      success: false,
      message: 'An account with this email already exists.',
    }
  }

  try {
    const result = await createUserWithEmailAndPassword(firebaseAuth, cleanEmail, password)
    await updateProfile(result.user, { displayName: fullName.trim() })

    users.push({
      id: result.user.uid,
      fullName: fullName.trim(),
      email: cleanEmail,
      password,
      role: 'user',
    })

    localStorage.setItem('users', JSON.stringify(users))

    return {
      success: true,
      message: 'Registration was successful.',
    }
  } catch {
    return {
      success: false,
      message: 'Firebase registration failed. Please check the email and password.',
    }
  }
}

export const login = async (email, password) => {
  const cleanEmail = email.trim().toLowerCase()
  let user

  if (cleanEmail === adminAccount.email && password === adminAccount.password) {
    user = adminAccount
  } else {
    try {
      const result = await signInWithEmailAndPassword(firebaseAuth, cleanEmail, password)
      const users = JSON.parse(localStorage.getItem('users')) || []
      user = users.find((savedAccount) => savedAccount.email === cleanEmail)

      if (!user) {
        user = {
          id: result.user.uid,
          fullName: result.user.displayName || cleanEmail,
          email: cleanEmail,
          role: 'user',
        }
        users.push(user)
        localStorage.setItem('users', JSON.stringify(users))
      }
    } catch {
      // Keep old A2 local accounts working during the migration.
      // 迁移期间让旧的 A2 本地账号继续使用。
      const users = JSON.parse(localStorage.getItem('users')) || []
      user = users.find(
        (savedAccount) => savedAccount.email === cleanEmail && savedAccount.password === password,
      )
    }
  }

  if (!user) {
    return false
  }

  saveLogin(user)
  return true
}

export const logout = async () => {
  await signOut(firebaseAuth).catch(() => {})
  currentUser.value = null
  isAuthenticated.value = false
  localStorage.removeItem('currentUser')
}
