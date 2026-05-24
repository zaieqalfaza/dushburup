'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import Script from 'next/script'

/* =======================================================
   PriceCraft - Payment Page
   ======================================================= */

interface SessionUser {
  id?: string
  name?: string
  email?: string
  userId?: string
  isActive?: boolean
}

declare global {
  interface Window {
    snap: {
      pay: (token: string, callbacks: {
        onSuccess?: (result: unknown) => void
        onPending?: (result: unknown) => void
        onError?: (result: unknown) => void
        onClose?: () => void
      }) => void
    }
  }
}

export default function PaymentPage() {
  const router = useRouter()
  const [session, setSession] = useState<SessionUser | null>(null)
  const [loading, setLoading] = useState(false)
  const [authChecked, setAuthChecked] = useState(false)
  const [error, setError] = useState('')
  const pollRef = useRef<NodeJS.Timeout | null>(null)

  // Fetch session on mount
  useEffect(() => {
    async function fetchSession() {
      try {
        const res = await fetch('/api/auth/session')
        if (res.ok) {
          const data = await res.json()
          if (data?.user) {
            setSession(data.user)
          } else {
            router.push('/login')
            return
          }
        } else {
          router.push('/login')
          return
        }
      } catch {
        router.push('/login')
        return
      }
      setAuthChecked(true)
    }
    fetchSession()
  }, [router])

  // Auto-check payment status
  const checkPaymentStatus = useCallback(async () => {
    if (!session?.userId) return

    try {
      const res = await fetch(`/api/payment/status?userId=${session.userId}`)
      if (res.ok) {
        const data = await res.json()
        if (data.status === 'success') {
          if (pollRef.current) clearInterval(pollRef.current)
          router.push('/dashboard')
        }
      }
    } catch {
      // Silently continue polling
    }
  }, [session, router])

  useEffect(() => {
    if (!authChecked || !session?.userId) return

    // Initial check
    checkPaymentStatus()

    // Start polling every 3 seconds
    pollRef.current = setInterval(checkPaymentStatus, 3000)

    return () => {
      if (pollRef.current) clearInterval(pollRef.current)
    }
  }, [authChecked, session, checkPaymentStatus])

  async function handlePay() {
    if (!session?.userId) {
      router.push('/login')
      return
    }

    setLoading(true)
    setError('')

    try {
      const res = await fetch('/api/payment/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: session.userId,
          email: session.email,
          name: session.name,
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.error || 'Gagal membuat transaksi. Silakan coba lagi.')
        setLoading(false)
        return
      }

      if (data.snapToken && window.snap) {
        window.snap.pay(data.snapToken, {
          onSuccess: () => {
            router.push('/payment/callback?status=finish')
          },
          onPending: () => {
            router.push('/payment/callback?status=pending')
          },
          onError: () => {
            setError('Pembayaran gagal. Silakan coba lagi.')
            setLoading(false)
          },
          onClose: () => {
            // User closed popup without payment
            setLoading(false)
          },
        })
      } else {
        setError('Snap payment tidak tersedia. Pastikan koneksi internet stabil.')
        setLoading(false)
      }
    } catch {
      setError('Terjadi kesalahan. Silakan coba lagi.')
      setLoading(false)
    }
  }

  if (!authChecked) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'var(--bg)',
      }}>
        <div className="bg-glow bg-glow-1" />
        <div className="bg-glow bg-glow-2" />
        <div style={{ textAlign: 'center', position: 'relative', zIndex: 1 }}>
          <i className="fas fa-spinner fa-spin" style={{ fontSize: 32, color: 'var(--accent)' }} />
          <p style={{ marginTop: 12, color: 'var(--text-muted)', fontSize: 14 }}>Memuat...</p>
        </div>
      </div>
    )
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

      {/* Load Midtrans Snap */}
      <Script
        src="https://app.midtrans.com/snap/snap.js"
        data-client-key={process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY || ''}
        strategy="afterInteractive"
      />

      <div className="card" style={{
        width: '100%',
        maxWidth: 440,
        position: 'relative',
        zIndex: 1,
        textAlign: 'center',
      }}>
        {/* Logo */}
        <div style={{ marginBottom: 24 }}>
          <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 40, height: 40,
              background: 'var(--accent)',
              borderRadius: 10,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: '#000', fontSize: 18, fontWeight: 700,
              fontFamily: 'var(--font-display)',
            }}>P</div>
            <span style={{
              fontFamily: 'var(--font-display)',
              fontSize: 20, fontWeight: 700,
              color: 'var(--text)',
            }}>PriceCraft</span>
          </Link>
        </div>

        {/* Icon */}
        <div style={{
          width: 64, height: 64,
          borderRadius: '50%',
          background: 'var(--accent-dim)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          margin: '0 auto 20px',
          fontSize: 28,
          color: 'var(--accent)',
        }}>
          <i className="fas fa-credit-card" />
        </div>

        <h2 style={{
          fontFamily: 'var(--font-display)',
          fontSize: 22,
          fontWeight: 700,
          color: 'var(--text)',
          marginBottom: 8,
        }}>
          Selesaikan Pembayaran
        </h2>

        {/* User Info */}
        <p style={{ fontSize: 14, color: 'var(--text-muted)', marginBottom: 24 }}>
          {session?.name} &bull; {session?.email}
        </p>

        {/* Price Card */}
        <div style={{
          background: 'var(--accent-dim)',
          border: '1px solid var(--accent)',
          borderRadius: 'var(--radius)',
          padding: '24px 20px',
          marginBottom: 24,
        }}>
          <div style={{
            fontFamily: 'var(--font-display)',
            fontSize: 36,
            fontWeight: 700,
            color: 'var(--accent)',
            lineHeight: 1.1,
          }}>
            Rp149.000
          </div>
          <div style={{
            fontSize: 13,
            color: 'var(--text-muted)',
            marginTop: 6,
          }}>
            Lifetime Access — Satu kali bayar
          </div>
        </div>

        {/* Features list */}
        <div style={{
          textAlign: 'left',
          marginBottom: 24,
        }}>
          {[
            'Semua fitur dashboard',
            'Update gratis selamanya',
            'Support via WhatsApp',
            '5 marketplace support',
          ].map((item, i) => (
            <div key={i} style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '6px 0',
              fontSize: 13,
              color: 'var(--text-secondary)',
            }}>
              <i className="fas fa-check-circle" style={{ color: 'var(--accent)', fontSize: 13 }} />
              {item}
            </div>
          ))}
        </div>

        {/* Error */}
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
            textAlign: 'left',
          }}>
            <i className="fas fa-exclamation-circle" />
            {error}
          </div>
        )}

        {/* Pay Button */}
        <button
          onClick={handlePay}
          className="btn btn-primary"
          disabled={loading}
          style={{
            width: '100%',
            justifyContent: 'center',
            padding: '14px 24px',
            fontSize: 16,
            fontWeight: 700,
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
              <i className="fas fa-wallet" /> Bayar Sekarang
            </>
          )}
        </button>

        {/* Back Link */}
        <div style={{ marginTop: 16, fontSize: 13, color: 'var(--text-muted)' }}>
          <Link href="/" style={{ color: 'var(--text-muted)' }}>
            <i className="fas fa-arrow-left" style={{ marginRight: 6 }} /> Kembali ke Beranda
          </Link>
        </div>
      </div>
    </div>
  )
}
