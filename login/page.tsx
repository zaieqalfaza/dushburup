'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { signIn } from 'next-auth/react'

/* =======================================================
   PriceCraft - Login Page
   ======================================================= */

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const result = await signIn('credentials', {
        email,
        password,
        redirect: false,
      })

      if (result?.error) {
        setError('Email atau password salah. Silakan coba lagi.')
      } else {
        // Check if user is active (has paid)
        const sessionRes = await fetch('/api/auth/session')
        const session = await sessionRes.json()
        const isActive = session?.user?.isActive

        if (isActive) {
          router.push('/dashboard')
        } else {
          router.push('/payment')
        }
      }
    } catch {
      setError('Terjadi kesalahan. Silakan coba lagi.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 24,
      position: 'relative',
      background: 'var(--bg)',
    }}>
      {/* Background Glows */}
      <div className="bg-glow bg-glow-1" />
      <div className="bg-glow bg-glow-2" />

      {/* Toast Container */}
      <div id="toastContainer" className="toast-container" />

      <div className="card" style={{
        width: '100%',
        maxWidth: 420,
        position: 'relative',
        zIndex: 1,
      }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 44, height: 44,
              background: 'var(--accent)',
              borderRadius: 11,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: '#000', fontSize: 20, fontWeight: 700,
              fontFamily: 'var(--font-display)',
            }}>P</div>
            <span style={{
              fontFamily: 'var(--font-display)',
              fontSize: 22, fontWeight: 700,
              color: 'var(--text)',
            }}>PriceCraft</span>
          </Link>
          <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 8 }}>
            Masuk ke dashboard Anda
          </p>
        </div>

        {/* Error Message */}
        {error && (
          <div style={{
            background: 'var(--danger-dim)',
            border: '1px solid var(--danger)',
            borderRadius: 'var(--radius-sm)',
            padding: '10px 14px',
            marginBottom: 16,
            fontSize: 13,
            color: 'var(--danger)',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}>
            <i className="fas fa-exclamation-circle" />
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">
              <i className="fas fa-envelope" style={{ marginRight: 6 }} />
              Email
            </label>
            <input
              type="email"
              className="form-input"
              placeholder="nama@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
          </div>

          <div className="form-group">
            <label className="form-label">
              <i className="fas fa-lock" style={{ marginRight: 6 }} />
              Password
            </label>
            <input
              type="password"
              className="form-input"
              placeholder="Masukkan password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
            style={{
              width: '100%',
              justifyContent: 'center',
              padding: '12px 24px',
              fontSize: 15,
              marginTop: 8,
              opacity: loading ? 0.7 : 1,
              cursor: loading ? 'not-allowed' : 'pointer',
            }}
          >
            {loading ? (
              <>
                <i className="fas fa-spinner fa-spin" /> Memproses...
              </>
            ) : (
              <>
                <i className="fas fa-sign-in-alt" /> Login
              </>
            )}
          </button>
        </form>

        {/* Register Link */}
        <div style={{
          textAlign: 'center',
          marginTop: 20,
          fontSize: 14,
          color: 'var(--text-muted)',
        }}>
          Belum punya akun?{' '}
          <Link href="/register" style={{ color: 'var(--accent)', fontWeight: 600 }}>
            Daftar di sini
          </Link>
        </div>
      </div>
    </div>
  )
}
