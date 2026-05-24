'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { signIn } from 'next-auth/react'

/* =======================================================
   PriceCraft - Register Page
   ======================================================= */

export default function RegisterPage() {
  const router = useRouter()
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  function updateField(field: string, value: string) {
    setForm(prev => ({ ...prev, [field]: value }))
    if (error) setError('')
  }

  function validateForm(): boolean {
    if (!form.name.trim()) {
      setError('Nama lengkap wajib diisi.')
      return false
    }
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setError('Format email tidak valid.')
      return false
    }
    if (!form.phone.trim() || !/^(\+62|62|0)8[1-9][0-9]{6,10}$/.test(form.phone.replace(/[\s\-()]/g, ''))) {
      setError('Nomor WhatsApp tidak valid. Gunakan format 08xx atau +628xx.')
      return false
    }
    if (form.password.length < 8) {
      setError('Password minimal 8 karakter.')
      return false
    }
    if (form.password !== form.confirmPassword) {
      setError('Password dan konfirmasi password tidak cocok.')
      return false
    }
    return true
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')

    if (!validateForm()) return

    setLoading(true)

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim().toLowerCase(),
          phone: form.phone.trim(),
          password: form.password,
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.error || 'Registrasi gagal. Silakan coba lagi.')
        return
      }

      // Auto-login after registration
      const loginResult = await signIn('credentials', {
        email: form.email.trim().toLowerCase(),
        password: form.password,
        redirect: false,
      })

      if (loginResult?.error) {
        // Registration succeeded but auto-login failed — redirect to login
        router.push('/login')
        return
      }

      // Redirect to payment
      router.push('/payment')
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
        maxWidth: 440,
        position: 'relative',
        zIndex: 1,
      }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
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
            Daftar akun baru — Rp149.000 (Lifetime)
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
              <i className="fas fa-user" style={{ marginRight: 6 }} />
              Nama Lengkap
            </label>
            <input
              type="text"
              className="form-input"
              placeholder="Masukkan nama lengkap"
              value={form.name}
              onChange={(e) => updateField('name', e.target.value)}
              required
              autoComplete="name"
            />
          </div>

          <div className="form-group">
            <label className="form-label">
              <i className="fas fa-envelope" style={{ marginRight: 6 }} />
              Email
            </label>
            <input
              type="email"
              className="form-input"
              placeholder="nama@email.com"
              value={form.email}
              onChange={(e) => updateField('email', e.target.value)}
              required
              autoComplete="email"
            />
          </div>

          <div className="form-group">
            <label className="form-label">
              <i className="fab fa-whatsapp" style={{ marginRight: 6 }} />
              No. WhatsApp
            </label>
            <input
              type="tel"
              className="form-input"
              placeholder="08xxxxxxxxxx"
              value={form.phone}
              onChange={(e) => updateField('phone', e.target.value)}
              required
              autoComplete="tel"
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
              placeholder="Minimal 8 karakter"
              value={form.password}
              onChange={(e) => updateField('password', e.target.value)}
              required
              autoComplete="new-password"
            />
          </div>

          <div className="form-group">
            <label className="form-label">
              <i className="fas fa-lock" style={{ marginRight: 6 }} />
              Konfirmasi Password
            </label>
            <input
              type="password"
              className="form-input"
              placeholder="Ulangi password"
              value={form.confirmPassword}
              onChange={(e) => updateField('confirmPassword', e.target.value)}
              required
              autoComplete="new-password"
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
              marginTop: 4,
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
                <i className="fas fa-bolt" /> Daftar & Bayar
              </>
            )}
          </button>
        </form>

        {/* Login Link */}
        <div style={{
          textAlign: 'center',
          marginTop: 20,
          fontSize: 14,
          color: 'var(--text-muted)',
        }}>
          Sudah punya akun?{' '}
          <Link href="/login" style={{ color: 'var(--accent)', fontWeight: 600 }}>
            Login di sini
          </Link>
        </div>
      </div>
    </div>
  )
}
