'use client'

import Link from 'next/link'
import { useEffect, useState, useCallback } from 'react'

/* =======================================================
   PriceCraft - Landing Page (Public)
   ======================================================= */

export default function LandingPage() {
  useEffect(() => {
    // Ensure dark theme on landing page
    document.body.setAttribute('data-theme', 'dark')
  }, [])

  // ============ DEMO STATE ============
  const [demoUsed, setDemoUsed] = useState(0)
  const [demoResult, setDemoResult] = useState<Record<string, number> | null>(null)
  const [demoHpp, setDemoHpp] = useState(0)
  const [demoMargin, setDemoMargin] = useState(20)
  const [demoFees, setDemoFees] = useState<Record<string, number>>({
    shopee: 6, tokopedia: 5, lazada: 8, tiktok: 5,
  })

  const demoMarketplaces = [
    { key: 'shopee', name: 'Shopee', icon: 'fa-bag-shopping', color: '#EE4D2D' },
    { key: 'tokopedia', name: 'Tokopedia', icon: 'fa-store', color: '#42B549' },
    { key: 'lazada', name: 'Lazada', icon: 'fa-box', color: '#0F146D' },
    { key: 'tiktok', name: 'TikTok Shop', icon: 'fa-music', color: '#ff0050' },
  ]

  useEffect(() => {
    try {
      const saved = localStorage.getItem('pricecraft_demo_used')
      if (saved) setDemoUsed(parseInt(saved, 10))
    } catch {}
  }, [])

  const handleDemoCalc = useCallback(() => {
    if (demoUsed >= 2) return
    const results: Record<string, number> = {}
    for (const mp of demoMarketplaces) {
      const feeRate = demoFees[mp.key] / 100
      const totalDeduction = feeRate + demoMargin / 100
      results[mp.key] = totalDeduction < 1 ? Math.ceil(demoHpp / (1 - totalDeduction)) : demoHpp * 3
    }
    setDemoResult(results)
    const newCount = demoUsed + 1
    setDemoUsed(newCount)
    try { localStorage.setItem('pricecraft_demo_used', String(newCount)) } catch {}
  }, [demoUsed, demoHpp, demoMargin, demoFees])

  const formatRp = (n: number) => 'Rp' + Math.round(n).toLocaleString('id-ID')

  const features = [
    {
      icon: 'fa-calculator',
      title: 'Kalkulator HPP',
      desc: 'Hitung HPP akurat dengan breakdown biaya lengkap. Material, tenaga kerja, overhead, packaging — semua tercatat.',
    },
    {
      icon: 'fa-tags',
      title: 'Harga Jual Otomatis',
      desc: 'Rekomendasi harga per marketplace — Shopee, Tokopedia, Lazada, TikTok Shop, Blibli. Sesuai margin target Anda.',
    },
    {
      icon: 'fa-crosshairs',
      title: 'Analisis BEP',
      desc: 'Break Even Point analysis dengan visualisasi grafik interaktif. Tahu kapan investasi Anda balik modal.',
    },
    {
      icon: 'fa-bullseye',
      title: 'ROAS Tracker',
      desc: 'Pantau efektivitas iklan per marketplace. Hitung BEP ROAS, target ROAS, dan ROI campaign Anda.',
    },
    {
      icon: 'fa-scale-balanced',
      title: 'Laba Rugi',
      desc: 'Laporan keuangan lengkap dengan tren bulanan. Revenue, HPP, biaya marketplace, biaya iklan — semua ter breakdown.',
    },
    {
      icon: 'fa-store',
      title: 'Multi-Marketplace',
      desc: 'Support 5 marketplace Indonesia terpopuler. Fee calculator otomatis untuk setiap platform.',
    },
  ]

  const testimonials = [
    {
      name: 'Rina Sulistyowati',
      role: 'Owner, Batik Nusantara Shop',
      text: 'Sejak pakai PriceCraft, saya bisa hitung HPP dan harga jual dengan cepat. Margin untung naik 35% dalam 2 bulan!',
      avatar: 'R',
    },
    {
      name: 'Ahmad Fauzi',
      role: 'Seller Shopee & Tokopedia',
      text: 'Fitur ROAS tracker benar-benar membantu. Sekarang saya tahu iklan mana yang effective dan mana yang buang-buang budget.',
      avatar: 'A',
    },
    {
      name: 'Dewi Kusuma',
      role: 'UMKM Skincare Lokal',
      text: 'Dashboard yang super lengkap! Dari HPP sampai laba rugi, semua dalam satu tempat. Harga lifetime juga sangat terjangkau.',
      avatar: 'D',
    },
  ]

  return (
    <div style={{ position: 'relative', minHeight: '100vh' }}>
      {/* Background Glows */}
      <div className="bg-glow bg-glow-1" />
      <div className="bg-glow bg-glow-2" />

      {/* Toast Container */}
      <div id="toastContainer" className="toast-container" />

      {/* Navbar */}
      <nav style={{
        position: 'sticky',
        top: 0,
        zIndex: 100,
        background: 'rgba(6, 13, 6, 0.85)',
        backdropFilter: 'blur(16px)',
        borderBottom: '1px solid var(--border)',
        padding: '14px 32px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <img src="/logo.png" alt="PriceCraft" style={{ width: 38, height: 38, borderRadius: 10, objectFit: 'cover' }} />
          <div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 700, color: 'var(--text)' }}>PriceCraft</div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Smart Pricing Tools</div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Link href="/login">
            <button className="btn btn-outline">
              <i className="fas fa-sign-in-alt" /> Login
            </button>
          </Link>
          <Link href="/register">
            <button className="btn btn-primary">
              <i className="fas fa-bolt" /> Beli Sekarang
            </button>
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section style={{
        padding: '80px 32px 60px',
        maxWidth: 1200,
        margin: '0 auto',
        position: 'relative',
        zIndex: 1,
      }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 60,
          alignItems: 'center',
        }}>
          {/* Hero Text */}
          <div>
            <div className="badge badge-green" style={{ marginBottom: 16, fontSize: 12, padding: '5px 14px' }}>
              <i className="fas fa-rocket" style={{ marginRight: 6 }} /> Tools #1 untuk Seller Indonesia
            </div>
            <h1 style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(32px, 4vw, 48px)',
              fontWeight: 700,
              lineHeight: 1.15,
              color: 'var(--text)',
              marginBottom: 20,
            }}>
              Kelola Harga Jual &{' '}
              <span style={{ color: 'var(--accent)' }}>Profit</span>{' '}
              dengan Cerdas
            </h1>
            <p style={{
              fontSize: 16,
              lineHeight: 1.7,
              color: 'var(--text-secondary)',
              marginBottom: 32,
              maxWidth: 520,
            }}>
              Dashboard all-in-one untuk seller Indonesia. Kalkulator HPP, analisis BEP, tracking ROAS, laba rugi — semua dalam satu tempat.
            </p>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 24 }}>
              <Link href="/register">
                <button className="btn btn-primary" style={{ padding: '14px 28px', fontSize: 15 }}>
                  <i className="fas fa-bolt" /> Beli Sekarang — Rp149.000 (Lifetime)
                </button>
              </Link>
              <a href="#features">
                <button className="btn btn-outline" style={{ padding: '14px 24px', fontSize: 15 }}>
                  <i className="fas fa-arrow-down" /> Pelajari Lebih
                </button>
              </a>
            </div>
            <div style={{ display: 'flex', gap: 24, fontSize: 13, color: 'var(--text-muted)' }}>
              <span><i className="fas fa-check" style={{ color: 'var(--accent)', marginRight: 6 }} />5 Marketplace</span>
              <span><i className="fas fa-check" style={{ color: 'var(--accent)', marginRight: 6 }} />Lifetime Access</span>
              <span><i className="fas fa-check" style={{ color: 'var(--accent)', marginRight: 6 }} />Gratis Update</span>
            </div>
          </div>

          {/* Hero Dashboard Mockup */}
          <div style={{
            perspective: 1000,
          }}>
            <div className="card" style={{
              padding: 0,
              overflow: 'hidden',
              transform: 'rotateY(-4deg) rotateX(2deg)',
              transition: 'transform 0.5s ease',
              boxShadow: '0 20px 60px rgba(0, 230, 118, 0.12), var(--shadow)',
            }}>
              {/* Mock Topbar */}
              <div style={{
                background: 'var(--bg-alt)',
                borderBottom: '1px solid var(--border)',
                padding: '10px 16px',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
              }}>
                <div style={{ display: 'flex', gap: 6 }}>
                  <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#ff5252' }} />
                  <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#ffd740' }} />
                  <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#00e676' }} />
                </div>
                <div style={{
                  flex: 1,
                  background: 'var(--bg-input)',
                  borderRadius: 6,
                  padding: '4px 12px',
                  fontSize: 11,
                  color: 'var(--text-muted)',
                  textAlign: 'center',
                }}>app.pricecraft.id/dashboard</div>
              </div>

              {/* Mock Stats Row */}
              <div style={{ padding: 16, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div style={{
                  background: 'var(--accent-dim)',
                  border: '1px solid var(--accent)',
                  borderLeft: '3px solid var(--accent)',
                  borderRadius: 8,
                  padding: 12,
                }}>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 0.8 }}>Revenue</div>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 700, color: 'var(--accent)' }}>Rp12.5jt</div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>Bulan ini</div>
                </div>
                <div style={{
                  background: 'var(--info-dim)',
                  border: '1px solid var(--info)',
                  borderLeft: '3px solid var(--info)',
                  borderRadius: 8,
                  padding: 12,
                }}>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 0.8 }}>ROAS</div>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 700, color: 'var(--info)' }}>4.2x</div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>Avg. Campaign</div>
                </div>
              </div>

              {/* Mock Chart Area */}
              <div style={{ padding: '0 16px 16px' }}>
                <div style={{
                  background: 'var(--bg-input)',
                  borderRadius: 8,
                  padding: 16,
                  height: 120,
                  display: 'flex',
                  alignItems: 'flex-end',
                  gap: 6,
                }}>
                  {[40, 65, 45, 80, 55, 90, 70, 85, 60, 95, 75, 88].map((h, i) => (
                    <div key={i} style={{
                      flex: 1,
                      height: `${h}%`,
                      background: i >= 9 ? 'var(--accent)' : 'var(--border)',
                      borderRadius: '4px 4px 0 0',
                      opacity: i >= 9 ? 1 : 0.6,
                      transition: 'all 0.3s ease',
                    }} />
                  ))}
                </div>
              </div>

              {/* Mock Marketplace Row */}
              <div style={{
                borderTop: '1px solid var(--border)',
                padding: '12px 16px',
                display: 'flex',
                gap: 8,
                justifyContent: 'center',
              }}>
                {['Shopee', 'Tokopedia', 'Lazada', 'TikTok', 'Blibli'].map(mp => (
                  <span key={mp} style={{
                    padding: '4px 10px',
                    borderRadius: 6,
                    fontSize: 10,
                    fontWeight: 600,
                    background: 'var(--accent-dim)',
                    color: 'var(--text-secondary)',
                    border: '1px solid var(--border)',
                  }}>{mp}</span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" style={{
        padding: '60px 32px',
        maxWidth: 1200,
        margin: '0 auto',
        position: 'relative',
        zIndex: 1,
      }}>
        <div style={{ textAlign: 'center', marginBottom: 48 }}>
          <div className="badge badge-green" style={{ marginBottom: 12 }}>Fitur Lengkap</div>
          <h2 style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'clamp(24px, 3vw, 36px)',
            fontWeight: 700,
            color: 'var(--text)',
            marginBottom: 12,
          }}>
            Semua yang Anda Butuhkan
          </h2>
          <p style={{ color: 'var(--text-muted)', maxWidth: 560, margin: '0 auto', fontSize: 15 }}>
            Tools profesional untuk mengelola pricing, profit, dan performa toko online Anda di berbagai marketplace.
          </p>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: 16,
        }}>
          {features.map((f, i) => (
            <div key={i} className="card" style={{
              padding: 28,
              cursor: 'default',
              position: 'relative',
              overflow: 'hidden',
            }}>
              <div style={{
                position: 'absolute',
                top: 0, left: 0,
                width: '100%', height: '2px',
                background: 'linear-gradient(90deg, var(--accent), transparent)',
                opacity: 0.5,
              }} />
              <div style={{
                width: 44, height: 44,
                borderRadius: 10,
                background: 'var(--accent-dim)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                marginBottom: 16,
                fontSize: 18,
                color: 'var(--accent)',
              }}>
                <i className={`fas ${f.icon}`} />
              </div>
              <h3 style={{
                fontFamily: 'var(--font-display)',
                fontSize: 17,
                fontWeight: 700,
                color: 'var(--text)',
                marginBottom: 8,
              }}>{f.title}</h3>
              <p style={{ fontSize: 14, color: 'var(--text-muted)', lineHeight: 1.6 }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Demo Gratis Section */}
      <section id="demo" style={{
        padding: '60px 32px',
        maxWidth: 1000,
        margin: '0 auto',
        position: 'relative',
        zIndex: 1,
      }}>
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <div className="badge badge-green" style={{ marginBottom: 12 }}>
            <i className="fas fa-play-circle" style={{ marginRight: 6 }} /> Coba Gratis
          </div>
          <h2 style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'clamp(24px, 3vw, 36px)',
            fontWeight: 700,
            color: 'var(--text)',
            marginBottom: 12,
          }}>
            Demo Kalkulator Harga Jual
          </h2>
          <p style={{ color: 'var(--text-muted)', maxWidth: 520, margin: '0 auto', fontSize: 15 }}>
            Masukkan HPP produk dan lihat rekomendasi harga jual di 4 marketplace sekaligus. Coba gratis sebanyak 2 kali!
          </p>
        </div>

        {demoUsed >= 2 ? (
          /* ===== EXCEEDED LIMIT ===== */
          <div className="card" style={{ maxWidth: 480, margin: '0 auto', textAlign: 'center', padding: '48px 32px' }}>
            <div style={{
              width: 72, height: 72, borderRadius: '50%',
              background: 'var(--accent-dim)', border: '2px solid var(--accent)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              margin: '0 auto 20px', fontSize: 28, color: 'var(--accent)',
            }}>
              <i className="fas fa-lock" />
            </div>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 700, color: 'var(--text)', marginBottom: 8 }}>
              Percobaan Demo Habis
            </h3>
            <p style={{ color: 'var(--text-muted)', fontSize: 14, marginBottom: 24, lineHeight: 1.6 }}>
              Kamu sudah menggunakan 2 dari 2 percobaan gratis. <br />
              Daftar sekarang untuk akses <b>SELENGKAPNYA</b> — termasuk kalkulator HPP, BEP, ROAS, Laba Rugi, dan masih banyak lagi!
            </p>
            <Link href="/register">
              <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '14px 24px', fontSize: 15, fontWeight: 700 }}>
                <i className="fas fa-rocket" style={{ marginRight: 8 }} /> Daftar Sekarang — Rp149.000
              </button>
            </Link>
            <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 12 }}>
              Lifetime access — bayar sekali, pakai selamanya
            </p>
          </div>
        ) : (
          /* ===== DEMO CALCULATOR ===== */
          <div className="card" style={{ maxWidth: 680, margin: '0 auto', padding: '32px 28px' }}>
            {/* Sisa percobaan */}
            <div style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              marginBottom: 24, padding: '10px 14px',
              background: 'var(--accent-dim)', borderRadius: 10,
              border: '1px solid var(--accent)',
            }}>
              <span style={{ fontSize: 13, color: 'var(--accent)', fontWeight: 600 }}>
                <i className="fas fa-gift" style={{ marginRight: 6 }} /> Sisa percobaan gratis
              </span>
              <div style={{ display: 'flex', gap: 6 }}>
                {[0, 1].map(i => (
                  <div key={i} style={{
                    width: 10, height: 10, borderRadius: '50%',
                    background: i < (2 - demoUsed) ? 'var(--accent)' : 'var(--border)',
                  }} />
                ))}
              </div>
            </div>

            {/* Input HPP */}
            <div style={{ marginBottom: 24 }}>
              <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)', marginBottom: 8, display: 'block' }}>
                <i className="fas fa-box-open" style={{ marginRight: 6, color: 'var(--accent)' }} /> Harga Pokok Produk (HPP)
              </label>
              <div style={{ position: 'relative' }}>
                <span style={{
                  position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)',
                  fontSize: 14, fontWeight: 700, color: 'var(--text-muted)',
                }}>Rp</span>
                <input
                  type="number"
                  value={demoHpp || ''}
                  onChange={e => setDemoHpp(Math.max(0, +e.target.value))}
                  placeholder="contoh: 25000"
                  style={{
                    width: '100%', padding: '12px 14px 12px 36px',
                    background: 'var(--bg-input)', border: '1px solid var(--border)',
                    borderRadius: 10, color: 'var(--text)', fontSize: 15,
                    outline: 'none',
                  }}
                />
              </div>
            </div>

            {/* Slider Target Margin */}
            <div style={{ marginBottom: 28 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)' }}>
                  <i className="fas fa-percent" style={{ marginRight: 6, color: 'var(--info)' }} /> Target Margin
                </label>
                <span style={{
                  fontSize: 14, fontWeight: 700, color: 'var(--accent)',
                  background: 'var(--accent-dim)', padding: '2px 10px', borderRadius: 20,
                }}>{demoMargin}%</span>
              </div>
              <input
                type="range" min="5" max="60" step="1"
                value={demoMargin}
                onChange={e => setDemoMargin(+e.target.value)}
                style={{ width: '100%', accentColor: '#00e676', cursor: 'pointer' }}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
                <span>5%</span><span>30%</span><span>60%</span>
              </div>
            </div>

            {/* Marketplace Fee Sliders */}
            <div style={{ marginBottom: 28 }}>
              <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)', marginBottom: 12, display: 'block' }}>
                <i className="fas fa-store" style={{ marginRight: 6, color: 'var(--warning)' }} /> Fee Marketplace (%)
              </label>
              {demoMarketplaces.map(mp => (
                <div key={mp.key} style={{ marginBottom: 14 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                    <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                      <i className={`fas ${mp.icon}`} style={{ color: mp.color, marginRight: 6, width: 16 }} />
                      {mp.name}
                    </span>
                    <span style={{ fontSize: 13, fontWeight: 700, color: mp.color }}>{demoFees[mp.key]}%</span>
                  </div>
                  <input
                    type="range" min="1" max="15" step="0.5"
                    value={demoFees[mp.key]}
                    onChange={e => setDemoFees({ ...demoFees, [mp.key]: +e.target.value })}
                    style={{ width: '100%', accentColor: mp.color, cursor: 'pointer' }}
                  />
                </div>
              ))}
            </div>

            {/* Hitung Button */}
            <button
              onClick={handleDemoCalc}
              disabled={demoHpp <= 0 || demoUsed >= 2}
              className="btn btn-primary"
              style={{
                width: '100%', justifyContent: 'center',
                padding: '14px 24px', fontSize: 15, fontWeight: 700,
                opacity: demoHpp <= 0 ? 0.5 : 1,
                cursor: demoHpp <= 0 ? 'not-allowed' : 'pointer',
              }}
            >
              <i className="fas fa-calculator" style={{ marginRight: 8 }} />
              {demoUsed >= 1
                ? `Hitung Sekali Lagi (Percobaan ${demoUsed + 1}/2)`
                : 'Coba Gratis Sekarang'}
            </button>
            {demoHpp <= 0 && (
              <p style={{ fontSize: 12, color: 'var(--text-muted)', textAlign: 'center', marginTop: 8 }}>
                Masukkan HPP terlebih dahulu untuk melihat hasil perhitungan
              </p>
            )}

            {/* Results */}
            {demoResult && (
              <div style={{
                marginTop: 24, padding: 20,
                background: 'var(--bg-input)', borderRadius: 12,
                border: '1px solid var(--border)',
              }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)', marginBottom: 16, textAlign: 'center' }}>
                  <i className="fas fa-tags" style={{ marginRight: 6, color: 'var(--accent)' }} />
                  Rekomendasi Harga Jual
                  {demoHpp > 0 && (
                    <span style={{ fontWeight: 400, color: 'var(--text-muted)' }}>
                      {' '}(HPP: {formatRp(demoHpp)} · Margin: {demoMargin}%)
                    </span>
                  )}
                </div>
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
                  gap: 12,
                }}>
                  {demoMarketplaces.map(mp => (
                    <div key={mp.key} style={{
                      textAlign: 'center', padding: '16px 12px',
                      background: 'var(--bg)', borderRadius: 10,
                      border: '1px solid var(--border)',
                    }}>
                      <i className={`fas ${mp.icon}`} style={{ fontSize: 20, color: mp.color, marginBottom: 8, display: 'block' }} />
                      <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>{mp.name}</div>
                      <div style={{
                        fontSize: 18, fontWeight: 700,
                        fontFamily: 'var(--font-display)',
                        color: 'var(--accent)',
                      }}>
                        {formatRp(demoResult[mp.key])}
                      </div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
                        Fee: {demoFees[mp.key]}%
                      </div>
                    </div>
                  ))}
                </div>
                {demoUsed >= 2 && (
                  <div style={{
                    textAlign: 'center', marginTop: 16,
                    padding: '12px', background: 'var(--accent-dim)',
                    borderRadius: 8,
                  }}>
                    <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 10 }}>
                      Percobaan gratis habis! Daftar untuk akses semua fitur lengkap.
                    </p>
                    <Link href="/register">
                      <button className="btn btn-primary" style={{ padding: '10px 20px', fontSize: 13, fontWeight: 700 }}>
                        <i className="fas fa-rocket" style={{ marginRight: 6 }} /> Daftar Sekarang
                      </button>
                    </Link>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </section>

      {/* Pricing Section */}
      <section style={{
        padding: '60px 32px',
        maxWidth: 1200,
        margin: '0 auto',
        position: 'relative',
        zIndex: 1,
      }}>
        <div style={{ textAlign: 'center', marginBottom: 48 }}>
          <div className="badge badge-green" style={{ marginBottom: 12 }}>Harga Spesial</div>
          <h2 style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'clamp(24px, 3vw, 36px)',
            fontWeight: 700,
            color: 'var(--text)',
            marginBottom: 12,
          }}>
            Satu Kali Bayar, Akses Selamanya
          </h2>
          <p style={{ color: 'var(--text-muted)', maxWidth: 480, margin: '0 auto', fontSize: 15 }}>
            Tanpa biaya bulanan. Bayar sekali, gunakan selamanya.
          </p>
        </div>

        <div style={{
          maxWidth: 440,
          margin: '0 auto',
        }}>
          <div className="card" style={{
            padding: 0,
            overflow: 'hidden',
            position: 'relative',
          }}>
            {/* Pricing Header */}
            <div style={{
              background: 'linear-gradient(135deg, var(--accent), #00c853)',
              padding: '28px 24px',
              textAlign: 'center',
            }}>
              <div style={{
                fontSize: 11, fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: 1.5,
                color: 'rgba(0,0,0,0.5)',
                marginBottom: 8,
              }}>Lifetime Access</div>
              <div style={{
                fontFamily: 'var(--font-display)',
                fontSize: 42,
                fontWeight: 700,
                color: '#000',
                lineHeight: 1.1,
              }}>
                Rp149.000
              </div>
              <div style={{
                fontSize: 13,
                color: 'rgba(0,0,0,0.6)',
                marginTop: 4,
              }}>Satu kali bayar — akses selamanya</div>
            </div>

            {/* Pricing Features */}
            <div style={{ padding: 24 }}>
              <ul style={{ listStyle: 'none', marginBottom: 24 }}>
                {[
                  'Semua fitur dashboard',
                  'Update gratis selamanya',
                  'Support via WhatsApp',
                  'Data tersimpan aman',
                  '5 marketplace support',
                  'Kalkulator HPP & Harga Jual',
                  'Analisis BEP & ROAS',
                  'Laporan Laba Rugi',
                ].map((item, i) => (
                  <li key={i} style={{
                    padding: '8px 0',
                    borderBottom: '1px solid var(--border)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    fontSize: 14,
                    color: 'var(--text-secondary)',
                  }}>
                    <i className="fas fa-check-circle" style={{ color: 'var(--accent)', fontSize: 14 }} />
                    {item}
                  </li>
                ))}
              </ul>
              <Link href="/register" style={{ display: 'block' }}>
                <button className="btn btn-primary" style={{
                  width: '100%',
                  justifyContent: 'center',
                  padding: '14px 28px',
                  fontSize: 16,
                  fontWeight: 700,
                }}>
                  <i className="fas fa-bolt" /> Beli Sekarang
                </button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section style={{
        padding: '60px 32px',
        maxWidth: 1200,
        margin: '0 auto',
        position: 'relative',
        zIndex: 1,
      }}>
        <div style={{ textAlign: 'center', marginBottom: 48 }}>
          <div className="badge badge-green" style={{ marginBottom: 12 }}>Testimoni</div>
          <h2 style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'clamp(24px, 3vw, 36px)',
            fontWeight: 700,
            color: 'var(--text)',
            marginBottom: 12,
          }}>
            Dipercaya oleh Seller Indonesia
          </h2>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: 16,
        }}>
          {testimonials.map((t, i) => (
            <div key={i} className="card" style={{ padding: 28 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
                <div style={{
                  width: 44, height: 44,
                  borderRadius: '50%',
                  background: 'var(--accent-dim)',
                  border: '2px solid var(--accent)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: 'var(--accent)',
                  fontWeight: 700,
                  fontSize: 16,
                  fontFamily: 'var(--font-display)',
                }}>{t.avatar}</div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--text)' }}>{t.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{t.role}</div>
                </div>
              </div>
              <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.7, fontStyle: 'italic' }}>
                &ldquo;{t.text}&rdquo;
              </p>
              <div style={{ marginTop: 12, display: 'flex', gap: 3 }}>
                {[...Array(5)].map((_, j) => (
                  <i key={j} className="fas fa-star" style={{ color: '#ffd740', fontSize: 12 }} />
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer style={{
        borderTop: '1px solid var(--border)',
        padding: '32px',
        textAlign: 'center',
        position: 'relative',
        zIndex: 1,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, marginBottom: 12 }}>
          <img src="/logo.png" alt="PriceCraft" style={{ width: 28, height: 28, borderRadius: 7, objectFit: 'cover' }} />
          <span style={{
            fontFamily: 'var(--font-display)',
            fontSize: 16,
            fontWeight: 700,
            color: 'var(--text)',
          }}>PriceCraft</span>
        </div>
        <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 4 }}>
          &copy; {new Date().getFullYear()} PriceCraft. All rights reserved.
        </p>
        <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>
          PriceCraft v1.0 — Smart Pricing Tools untuk Seller Indonesia
        </p>
      </footer>

      {/* Responsive overrides */}
      <style jsx>{`
        @media (max-width: 768px) {
          section {
            padding-left: 16px !important;
            padding-right: 16px !important;
          }
          nav {
            padding: 12px 16px !important;
          }
          div[style*="grid-template-columns: 1fr 1fr"] {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  )
}
