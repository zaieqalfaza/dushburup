'use client'

import { useState, useEffect, useRef, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'

/* =======================================================
   PriceCraft - Payment Callback Page
   ======================================================= */

interface SessionUser {
  id?: string
  name?: string
  email?: string
  userId?: string
  isActive?: boolean
}

function PaymentCallbackContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [session, setSession] = useState<SessionUser | null>(null)
  const [authChecked, setAuthChecked] = useState(false)
  const [paymentStatus, setPaymentStatus] = useState<string | null>(null)
  const [message, setMessage] = useState('Memproses pembayaran...')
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
  useEffect(() => {
    if (!authChecked || !session?.userId) return

    const userId = session.userId

    async function checkStatus() {
      try {
        const res = await fetch(`/api/payment/status?userId=${userId}`)
        if (res.ok) {
          const data = await res.json()
          const status = data.status as string

          if (status === 'success') {
            setPaymentStatus('success')
            setMessage('Pembayaran berhasil! Mengalihkan ke dashboard...')
            if (pollRef.current) clearInterval(pollRef.current)
            setTimeout(() => {
              router.push('/dashboard')
            }, 1500)
          } else if (status === 'failed') {
            setPaymentStatus('failed')
            setMessage('Pembayaran gagal. Silakan coba lagi.')
            if (pollRef.current) clearInterval(pollRef.current)
          } else if (status === 'expire') {
            setPaymentStatus('failed')
            setMessage('Pembayaran expired. Silakan coba lagi.')
            if (pollRef.current) clearInterval(pollRef.current)
          } else {
            setPaymentStatus('pending')
            setMessage('Menunggu pembayaran...')
          }
        }
      } catch {
        // Continue polling on error
      }
    }

    // Initial check
    checkStatus()

    // Poll every 2 seconds
    pollRef.current = setInterval(checkStatus, 2000)

    return () => {
      if (pollRef.current) clearInterval(pollRef.current)
    }
  }, [authChecked, session, router])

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

        {/* Status Icon */}
        <div style={{
          width: 80, height: 80,
          borderRadius: '50%',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          margin: '0 auto 20px',
          fontSize: 32,
          ...(paymentStatus === 'success'
            ? { background: 'var(--accent-dim)', color: 'var(--accent)' }
            : paymentStatus === 'failed'
              ? { background: 'var(--danger-dim)', color: 'var(--danger)' }
              : { background: 'var(--accent-dim)', color: 'var(--accent)' }
          ),
        }}>
          {paymentStatus === 'success' ? (
            <i className="fas fa-check-circle" />
          ) : paymentStatus === 'failed' ? (
            <i className="fas fa-times-circle" />
          ) : (
            <i className="fas fa-spinner fa-spin" />
          )}
        </div>

        <h2 style={{
          fontFamily: 'var(--font-display)',
          fontSize: 22,
          fontWeight: 700,
          color: 'var(--text)',
          marginBottom: 8,
        }}>
          {paymentStatus === 'success'
            ? 'Pembayaran Berhasil!'
            : paymentStatus === 'failed'
              ? 'Pembayaran Gagal'
              : 'Menunggu Pembayaran...'}
        </h2>

        <p style={{
          fontSize: 14,
          color: 'var(--text-muted)',
          marginBottom: 24,
          lineHeight: 1.6,
        }}>
          {message}
        </p>

        {/* Actions */}
        {paymentStatus === 'failed' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <Link href="/payment" style={{ display: 'block' }}>
              <button className="btn btn-primary" style={{
                width: '100%',
                justifyContent: 'center',
                padding: '12px 24px',
              }}>
                <i className="fas fa-redo" /> Coba Lagi
              </button>
            </Link>
            <Link href="/" style={{ display: 'block' }}>
              <button className="btn btn-outline" style={{
                width: '100%',
                justifyContent: 'center',
                padding: '12px 24px',
              }}>
                <i className="fas fa-home" /> Kembali ke Beranda
              </button>
            </Link>
          </div>
        )}

        {paymentStatus === 'pending' && (
          <div style={{
            background: 'var(--warning-dim)',
            border: '1px solid var(--warning)',
            borderRadius: 'var(--radius-sm)',
            padding: '12px 16px',
            fontSize: 13,
            color: 'var(--warning)',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            textAlign: 'left',
          }}>
            <i className="fas fa-clock" />
            Halaman ini akan otomatis diperbarui. Jangan tutup halaman ini.
          </div>
        )}

        {paymentStatus === 'success' && (
          <div>
            <div style={{
              background: 'var(--accent-dim)',
              border: '1px solid var(--accent)',
              borderRadius: 'var(--radius-sm)',
              padding: '12px 16px',
              fontSize: 13,
              color: 'var(--accent)',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              marginBottom: 16,
              justifyContent: 'center',
            }}>
              <i className="fas fa-spinner fa-spin" />
              Mengalihkan ke dashboard...
            </div>
            <Link href="/dashboard" style={{ display: 'block' }}>
              <button className="btn btn-primary" style={{
                width: '100%',
                justifyContent: 'center',
                padding: '12px 24px',
              }}>
                <i className="fas fa-tachometer-alt" /> Ke Dashboard
              </button>
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}

export default function PaymentCallbackPage() {
  return (
    <Suspense
      fallback={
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
      }
    >
      <PaymentCallbackContent />
    </Suspense>
  )
}
