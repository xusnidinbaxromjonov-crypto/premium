import { useState } from 'react'
import { supabase } from '../supabaseClient'
import { motion, AnimatePresence } from 'framer-motion'
import { Mail, Lock, ArrowRight, LogIn, UserPlus, Loader2 } from 'lucide-react'
import './Auth.css'

const Auth = () => {
  const [loading, setLoading] = useState(false)
  const [isLogin, setIsLogin] = useState(true)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)

  const handleAuth = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        })
        if (error) throw error
      } else {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: window.location.origin,
          },
        })
        if (error) throw error
        alert('Muvaffaqiyatli ro\'yxatdan o\'tdingiz!')
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-container">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="auth-card"
      >
        <div className="auth-header">
          <div className="logo-container">
            <motion.div 
              animate={{ rotate: 360 }}
              transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
              className="logo-glow"
            />
            <div className="logo-icon">
              {isLogin ? <LogIn size={32} /> : <UserPlus size={32} />}
            </div>
          </div>
          <h2>{isLogin ? 'Xush kelibsiz' : 'Hisob yaratish'}</h2>
          <p>{isLogin ? 'Tizimga kirish uchun ma\'lumotlarni kiriting' : 'Ro\'yxatdan o\'tish uchun ma\'lumotlarni kiriting'}</p>
        </div>

        <form onSubmit={handleAuth} className="auth-form">
          <div className="input-group">
            <label>Email</label>
            <div className="input-wrapper">
              <Mail className="input-icon" size={18} />
              <input 
                type="email" 
                placeholder="misol@pochta.uz" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="input-group">
            <label>Parol</label>
            <div className="input-wrapper">
              <Lock className="input-icon" size={18} />
              <input 
                type="password" 
                placeholder="••••••••" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>

          <AnimatePresence>
            {error && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="error-message"
              >
                {error}
              </motion.div>
            )}
          </AnimatePresence>

          <button type="submit" disabled={loading} className="submit-btn">
            {loading ? (
              <Loader2 className="spinner" size={20} />
            ) : (
              <>
                <span>{isLogin ? 'Kirish' : 'Ro\'yxatdan o\'tish'}</span>
                <ArrowRight size={18} />
              </>
            )}
          </button>
        </form>

        <div className="auth-footer">
          <p>
            {isLogin ? "Hisobingiz yo'qmi?" : "Hisobingiz bormi?"}
            <button onClick={() => setIsLogin(!isLogin)} className="toggle-btn">
              {isLogin ? "Ro'yxatdan o'ting" : "Kirish"}
            </button>
          </p>
        </div>
      </motion.div>
    </div>
  )
}

export default Auth

