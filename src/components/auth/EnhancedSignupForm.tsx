import React, { useState, useRef, useEffect } from 'react'
import { supabase } from '../../lib/supabase'
import { Eye, EyeOff, Mail, Lock, User, Phone, CheckCircle, XCircle, AlertCircle } from 'lucide-react'

interface EnhancedSignupFormProps {
  onSuccess?: () => void
}

interface ValidationState {
  isValid: boolean
  message: string
  type: 'success' | 'error' | 'warning' | 'idle'
}

interface PasswordStrength {
  score: number
  label: string
  color: string
  suggestions: string[]
}

export function EnhancedSignupForm({ onSuccess }: EnhancedSignupFormProps) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [truckName, setTruckName] = useState('')
  const [phoneNumber, setPhoneNumber] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [emailValidation, setEmailValidation] = useState<ValidationState>({ isValid: false, message: '', type: 'idle' })
  const [passwordStrength, setPasswordStrength] = useState<PasswordStrength>({ score: 0, label: '', color: '', suggestions: [] })
  const [truckNameValidation, setTruckNameValidation] = useState<ValidationState>({ isValid: false, message: '', type: 'idle' })
  const [touched, setTouched] = useState({ email: false, password: false, truckName: false })

  const emailRef = useRef<HTMLInputElement>(null)
  const passwordRef = useRef<HTMLInputElement>(null)
  const truckNameRef = useRef<HTMLInputElement>(null)
  const phoneRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    emailRef.current?.focus()
  }, [])

  const validateEmail = (value: string): ValidationState => {
    if (!value) {
      return { isValid: false, message: '', type: 'idle' }
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(value)) {
      return { isValid: false, message: 'Please enter a valid email address', type: 'error' }
    }

    return { isValid: true, message: 'Email looks good!', type: 'success' }
  }

  const calculatePasswordStrength = (value: string): PasswordStrength => {
    if (!value) {
      return { score: 0, label: '', color: '', suggestions: [] }
    }

    let score = 0
    const suggestions: string[] = []

    if (value.length >= 8) score++
    else suggestions.push('Use at least 8 characters')

    if (value.length >= 12) score++

    if (/[a-z]/.test(value) && /[A-Z]/.test(value)) score++
    else suggestions.push('Mix uppercase and lowercase letters')

    if (/\d/.test(value)) score++
    else suggestions.push('Include at least one number')

    if (/[^a-zA-Z0-9]/.test(value)) score++
    else suggestions.push('Add a special character (!@#$%^&*)')

    const labels = ['Weak', 'Fair', 'Good', 'Strong', 'Excellent']
    const colors = ['#ef4444', '#f59e0b', '#eab308', '#22c55e', '#10b981']

    return {
      score,
      label: labels[score - 1] || '',
      color: colors[score - 1] || '',
      suggestions
    }
  }

  const validateTruckName = (value: string): ValidationState => {
    if (!value) {
      return { isValid: false, message: '', type: 'idle' }
    }

    if (value.length < 2) {
      return { isValid: false, message: 'Truck name should be at least 2 characters', type: 'error' }
    }

    if (value.length > 50) {
      return { isValid: false, message: 'Truck name is too long', type: 'warning' }
    }

    return { isValid: true, message: 'Perfect!', type: 'success' }
  }

  const formatPhoneNumber = (value: string): string => {
    const numbers = value.replace(/\D/g, '')
    if (numbers.length <= 3) return numbers
    if (numbers.length <= 6) return `(${numbers.slice(0, 3)}) ${numbers.slice(3)}`
    return `(${numbers.slice(0, 3)}) ${numbers.slice(3, 6)}-${numbers.slice(6, 10)}`
  }

  const handleEmailChange = (value: string) => {
    setEmail(value)
    if (touched.email) {
      setEmailValidation(validateEmail(value))
    }
  }

  const handlePasswordChange = (value: string) => {
    setPassword(value)
    setPasswordStrength(calculatePasswordStrength(value))
  }

  const handleTruckNameChange = (value: string) => {
    setTruckName(value)
    if (touched.truckName) {
      setTruckNameValidation(validateTruckName(value))
    }
  }

  const handlePhoneChange = (value: string) => {
    const formatted = formatPhoneNumber(value)
    setPhoneNumber(formatted)
  }

  const handleSocialLogin = async (provider: 'google' | 'apple') => {
    setLoading(true)
    setError(null)

    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: `${window.location.origin}/dashboard`,
          queryParams: {
            access_type: 'offline',
            prompt: 'consent',
          },
        },
      })

      if (error) throw error
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Social login failed')
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const emailCheck = validateEmail(email)
    const truckCheck = validateTruckName(truckName)

    if (!emailCheck.isValid || !truckCheck.isValid) {
      setError('Please fix the errors before continuing')
      setLoading(false)
      return
    }

    if (passwordStrength.score < 2) {
      setError('Please choose a stronger password')
      setLoading(false)
      return
    }

    try {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            truck_name: truckName,
            phone_number: phoneNumber.replace(/\D/g, ''),
          },
          emailRedirectTo: undefined,
        },
      })

      if (error) throw error

      onSuccess?.()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  const getValidationIcon = (validation: ValidationState) => {
    if (validation.type === 'success') return <CheckCircle className="w-5 h-5 text-green-500" />
    if (validation.type === 'error') return <XCircle className="w-5 h-5 text-red-500" />
    if (validation.type === 'warning') return <AlertCircle className="w-5 h-5 text-yellow-500" />
    return null
  }

  return (
    <div className="space-y-6">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md animate-shake">
          {error}
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => handleSocialLogin('google')}
          disabled={loading}
          className="flex items-center justify-center gap-2 px-4 py-3 min-h-[48px] border border-gray-300 rounded-lg hover:bg-gray-50 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors active:scale-95 font-medium"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
          </svg>
          <span className="text-sm">Google</span>
        </button>

        <button
          type="button"
          onClick={() => handleSocialLogin('apple')}
          disabled={loading}
          className="flex items-center justify-center gap-2 px-4 py-3 min-h-[48px] border border-gray-300 rounded-lg hover:bg-gray-50 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors active:scale-95 font-medium"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
            <path d="M17.05 20.28c-.98.95-2.05.88-3.08.4-1.09-.5-2.08-.48-3.24 0-1.44.62-2.2.44-3.06-.4C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/>
          </svg>
          <span className="text-sm">Apple</span>
        </button>
      </div>

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-gray-300"></div>
        </div>
        <div className="relative flex justify-center text-sm">
          <span className="px-2 bg-white text-gray-500">Or continue with email</span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">

      <div>
        <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
          Email Address
        </label>
        <div className="relative">
          <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 pointer-events-none" />
          <input
            ref={emailRef}
            id="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            value={email}
            onChange={(e) => handleEmailChange(e.target.value)}
            onBlur={() => {
              setTouched(prev => ({ ...prev, email: true }))
              setEmailValidation(validateEmail(email))
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                passwordRef.current?.focus()
              }
            }}
            required
            className={`w-full pl-10 pr-12 py-3 min-h-[48px] border rounded-lg focus:ring-2 focus:border-transparent transition-all ${
              emailValidation.type === 'success' ? 'border-green-500 focus:ring-green-500' :
              emailValidation.type === 'error' ? 'border-red-500 focus:ring-red-500' :
              'border-gray-300 focus:ring-blue-500'
            }`}
            placeholder="you@example.com"
          />
          <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
            {getValidationIcon(emailValidation)}
          </div>
        </div>
        {touched.email && emailValidation.message && (
          <p className={`text-sm mt-1 ${
            emailValidation.type === 'success' ? 'text-green-600' :
            emailValidation.type === 'error' ? 'text-red-600' :
            'text-yellow-600'
          }`}>
            {emailValidation.message}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
          Password
        </label>
        <div className="relative">
          <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 pointer-events-none" />
          <input
            ref={passwordRef}
            id="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            value={password}
            onChange={(e) => handlePasswordChange(e.target.value)}
            onBlur={() => setTouched(prev => ({ ...prev, password: true }))}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                truckNameRef.current?.focus()
              }
            }}
            required
            minLength={8}
            className="w-full pl-10 pr-14 py-3 min-h-[48px] border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            placeholder="Create a strong password"
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 p-2 min-w-[48px] min-h-[48px] flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-blue-500 rounded active:scale-95 transition-transform"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
          </button>
        </div>

        {password && (
          <div className="mt-2">
            <div className="flex items-center gap-2 mb-1">
              <div className="flex-1 bg-gray-200 rounded-full h-2 overflow-hidden">
                <div
                  className="h-full transition-all duration-300"
                  style={{
                    width: `${(passwordStrength.score / 5) * 100}%`,
                    backgroundColor: passwordStrength.color
                  }}
                />
              </div>
              <span className="text-sm font-medium" style={{ color: passwordStrength.color }}>
                {passwordStrength.label}
              </span>
            </div>
            {passwordStrength.suggestions.length > 0 && (
              <ul className="text-xs text-gray-600 space-y-1 mt-2">
                {passwordStrength.suggestions.map((suggestion, idx) => (
                  <li key={idx} className="flex items-start gap-1">
                    <span className="text-gray-400 mt-0.5">•</span>
                    <span>{suggestion}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>

      <div>
        <label htmlFor="truckName" className="block text-sm font-medium text-gray-700 mb-2">
          Food Truck Name
        </label>
        <div className="relative">
          <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 pointer-events-none" />
          <input
            ref={truckNameRef}
            id="truckName"
            type="text"
            autoComplete="organization"
            value={truckName}
            onChange={(e) => handleTruckNameChange(e.target.value)}
            onBlur={() => {
              setTouched(prev => ({ ...prev, truckName: true }))
              setTruckNameValidation(validateTruckName(truckName))
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                phoneRef.current?.focus()
              }
            }}
            required
            className={`w-full pl-10 pr-12 py-3 min-h-[48px] border rounded-lg focus:ring-2 focus:border-transparent transition-all ${
              truckNameValidation.type === 'success' ? 'border-green-500 focus:ring-green-500' :
              truckNameValidation.type === 'error' ? 'border-red-500 focus:ring-red-500' :
              'border-gray-300 focus:ring-blue-500'
            }`}
            placeholder="Your truck name"
          />
          <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
            {getValidationIcon(truckNameValidation)}
          </div>
        </div>
        {touched.truckName && truckNameValidation.message && (
          <p className={`text-sm mt-1 ${
            truckNameValidation.type === 'success' ? 'text-green-600' :
            truckNameValidation.type === 'error' ? 'text-red-600' :
            'text-yellow-600'
          }`}>
            {truckNameValidation.message}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="phoneNumber" className="block text-sm font-medium text-gray-700 mb-2">
          Phone Number <span className="text-gray-400 font-normal">(Optional)</span>
        </label>
        <div className="relative">
          <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 pointer-events-none" />
          <input
            ref={phoneRef}
            id="phoneNumber"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            value={phoneNumber}
            onChange={(e) => handlePhoneChange(e.target.value)}
            maxLength={14}
            className="w-full pl-10 pr-4 py-3 min-h-[48px] border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            placeholder="(555) 123-4567"
          />
        </div>
        <p className="text-xs text-gray-500 mt-1">
          We'll send you text alerts about revenue opportunities
        </p>
      </div>

      <button
        type="submit"
        disabled={loading || !emailValidation.isValid || !truckNameValidation.isValid || passwordStrength.score < 2}
        className="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white py-4 px-4 min-h-[48px] rounded-lg hover:from-blue-700 hover:to-blue-800 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-95 font-semibold shadow-lg hover:shadow-xl"
        aria-label="Create your account"
      >
        {loading ? (
          <span className="flex items-center justify-center gap-2">
            <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Creating Account...
          </span>
        ) : (
          'Create Account'
        )}
      </button>

      <p className="text-xs text-center text-gray-500">
        No credit card required • Start finding revenue opportunities in 60 seconds
      </p>
      </form>
    </div>
  )
}
