'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { X, User, Lock, Mail, Phone, Briefcase, Building2, AlertCircle } from 'lucide-react'
import toast from 'react-hot-toast'
import { useUser } from './UserContext'

interface StudentLoginModalProps {
  isOpen: boolean
  onClose: () => void
}

interface SignupFormState {
  fullName: string
  email: string
  password: string
  confirmPassword: string
  phone: string
  profession: string
  organization: string
}

const StudentLoginModal = ({ isOpen, onClose }: StudentLoginModalProps) => {
  const [isSignup, setIsSignup] = useState(false)
  const [loginEmail, setLoginEmail] = useState('')
  const [loginPassword, setLoginPassword] = useState('')
  const [signupData, setSignupData] = useState<SignupFormState>({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    profession: '',
    organization: ''
  })
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()
  const { login } = useUser()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setIsLoading(true)

    if (isSignup) {
      const isValid =
        signupData.password.trim().length >= 8 &&
        signupData.password === signupData.confirmPassword

      if (!isValid) {
        setError('Registration failed. Please try again.')
        setIsLoading(false)
        return
      }

      setTimeout(() => {
        toast.success('Registration successful! Please login.')
        setIsLoading(false)
        setIsSignup(false)
        setLoginEmail(signupData.email)
        setSignupData({
          fullName: '',
          email: '',
          password: '',
          confirmPassword: '',
          phone: '',
          profession: '',
          organization: ''
        })
      }, 900)
      return
    }

    const trimmedEmail = loginEmail.trim()
    let storedUser: any | null = null

    if (trimmedEmail) {
      try {
        const existingUsers = JSON.parse(localStorage.getItem('vves-users') || '[]')
        storedUser = existingUsers.find((user: any) => user.email === trimmedEmail) || null
      } catch {
        storedUser = null
      }
    }

    const rawName = trimmedEmail ? trimmedEmail.split('@')[0].replace(/[._-]/g, ' ') : 'Student'
    const displayName = rawName
      ? rawName
          .split(' ')
          .filter(Boolean)
          .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
          .join(' ')
      : 'Student'

    const fallbackUser = {
      id: `STU${Date.now().toString().slice(-6)}`,
      name: displayName || 'Student',
      email: trimmedEmail,
      enrollmentDate: new Date().toISOString().split('T')[0],
      status: 'active',
      courses: ['Vedic Science Fundamentals', 'Sanskrit Basics']
    }

    login(storedUser || fallbackUser)

    setTimeout(() => {
      toast.success('Login successful! Redirecting to dashboard...')
      setIsLoading(false)
      router.push('/dashboard')
    }, 600)
  }

  const handleSignupChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setSignupData((prev) => ({ ...prev, [name]: value }))
  }

  const handleToggleMode = () => {
    setIsSignup((prev) => !prev)
    setError('')
    setIsLoading(false)
  }

  const handleClose = () => {
    setLoginEmail('')
    setLoginPassword('')
    setSignupData({
      fullName: '',
      email: '',
      password: '',
      confirmPassword: '',
      phone: '',
      profession: '',
      organization: ''
    })
    setIsSignup(false)
    setError('')
    setIsLoading(false)
    onClose()
  }

  const modalWidth = isSignup ? 'max-w-2xl' : 'max-w-md'
  const headerTitle = isSignup ? 'Student Signup' : 'Student Login'
  const submitLabel = isSignup ? 'Create Account' : 'Sign In'
  const loadingLabel = isSignup ? 'Creating Account...' : 'Signing in...'

  const inputClasses =
    'block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FF722B] focus:border-[#FF722B] transition-colors'

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm"
            onClick={handleClose}
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className={`relative bg-white rounded-2xl shadow-2xl w-full ${modalWidth} overflow-hidden`}
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-[#FF722B] to-[#8f3513] p-6 text-white">
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="text-2xl font-bold">{headerTitle}</h2>
                  <p className="text-[#f59e0b] mt-1">Vedic Vigyanam Explorer Society</p>
                </div>
                <button
                  onClick={handleClose}
                  className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center space-x-2 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700"
                >
                  <AlertCircle size={16} />
                  <span className="text-sm">{error}</span>
                </motion.div>
              )}

              {isSignup ? (
                <div className="max-h-[50vh] overflow-y-auto pr-2">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label htmlFor="signup-full-name" className="block text-sm font-medium text-gray-700">
                        Full Name
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <User size={18} className="text-gray-400" />
                        </div>
                        <input
                          id="signup-full-name"
                          name="fullName"
                          type="text"
                          value={signupData.fullName}
                          onChange={handleSignupChange}
                          className={inputClasses}
                          placeholder="Amit Patel"
                          required
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label htmlFor="signup-email" className="block text-sm font-medium text-gray-700">
                        Email Address
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <Mail size={18} className="text-gray-400" />
                        </div>
                        <input
                          id="signup-email"
                          name="email"
                          type="email"
                          value={signupData.email}
                          onChange={handleSignupChange}
                          className={inputClasses}
                          placeholder="sonalirainy810@gmail.com"
                          required
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label htmlFor="signup-password" className="block text-sm font-medium text-gray-700">
                        Password
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <Lock size={18} className="text-gray-400" />
                        </div>
                        <input
                          id="signup-password"
                          name="password"
                          type="password"
                          value={signupData.password}
                          onChange={handleSignupChange}
                          className={inputClasses}
                          placeholder="Create a strong password"
                          required
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label htmlFor="signup-confirm-password" className="block text-sm font-medium text-gray-700">
                        Confirm Password
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <Lock size={18} className="text-gray-400" />
                        </div>
                        <input
                          id="signup-confirm-password"
                          name="confirmPassword"
                          type="password"
                          value={signupData.confirmPassword}
                          onChange={handleSignupChange}
                          className={inputClasses}
                          placeholder="Re-enter your password"
                          required
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label htmlFor="signup-phone" className="block text-sm font-medium text-gray-700">
                        Phone (Optional)
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <Phone size={18} className="text-gray-400" />
                        </div>
                        <input
                          id="signup-phone"
                          name="phone"
                          type="tel"
                          value={signupData.phone}
                          onChange={handleSignupChange}
                          className={inputClasses}
                          placeholder="+91-9876543210"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label htmlFor="signup-profession" className="block text-sm font-medium text-gray-700">
                        Profession (Optional)
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <Briefcase size={18} className="text-gray-400" />
                        </div>
                        <input
                          id="signup-profession"
                          name="profession"
                          type="text"
                          value={signupData.profession}
                          onChange={handleSignupChange}
                          className={inputClasses}
                          placeholder="Student / Researcher"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label htmlFor="signup-organization" className="block text-sm font-medium text-gray-700">
                        Organization (Optional)
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <Building2 size={18} className="text-gray-400" />
                        </div>
                        <input
                          id="signup-organization"
                          name="organization"
                          type="text"
                          value={signupData.organization}
                          onChange={handleSignupChange}
                          className={inputClasses}
                          placeholder="College or Institution"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label htmlFor="student-email" className="block text-sm font-medium text-gray-700">
                      Email Address
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Mail size={18} className="text-gray-400" />
                      </div>
                      <input
                        id="student-email"
                        type="email"
                        value={loginEmail}
                        onChange={(e) => setLoginEmail(e.target.value)}
                        className={inputClasses}
                        placeholder="Enter your email"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="student-password" className="block text-sm font-medium text-gray-700">
                      Password
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Lock size={18} className="text-gray-400" />
                      </div>
                      <input
                        id="student-password"
                        type="password"
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        className={inputClasses}
                        placeholder="Enter your password"
                        required
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-[#FF722B] text-white py-3 px-4 rounded-lg font-semibold hover:bg-[#8f3513] transition-colors duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
              >
                {isLoading ? (
                  <>
                    <div className="w-5 h-5 rounded-full border-2 border-white/40 border-t-[#FF722B] animate-spin"></div>
                    <span>{loadingLabel}</span>
                  </>
                ) : (
                  <span>{submitLabel}</span>
                )}
              </button>

              {/* Help Text */}
              <div className="text-center">
                <p className="text-xs text-gray-500">
                  {isSignup
                    ? 'Join Vedic Vigyanam Explorer Society to access premium courses, track your progress, and connect with our learning community.'
                    : 'Use the email and password you registered with.'}
                </p>
              </div>

              <div className="text-center text-sm text-gray-600">
                {isSignup ? 'Already have an account?' : "Don't have an account?"}{' '}
                <button
                  type="button"
                  onClick={handleToggleMode}
                  className="text-[#FF722B] font-semibold hover:text-[#8f3513] transition-colors"
                >
                  {isSignup ? 'Sign In' : 'Sign Up'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}

export default StudentLoginModal
