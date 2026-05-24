'use client'

/* =======================================================
   PriceCraft — Protected Dashboard
   All 8 sections: Dashboard, HPP, Harga Jual, BEP,
   ROAS Tracker, Laba Rugi, Penjualan, Pengaturan
   ======================================================= */

import { useState, useEffect, useRef, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import Script from 'next/script'

// ============ TYPES ============
interface Product {
  id: string; nama: string; bahan: number; tenaga: number; overhead: number;
  packaging: number; lain: number; jumlah: number; berat: number; hpp: number;
  createdAt: string
}
interface Sale {
  id: string; date: string; productName: string; marketplace: string;
  qty: number; price: number; hppPerUnit: number; adSpend: number; createdAt: string
}
interface RoasRecord {
  id: string; date: string; marketplace: string;
  revenue: number; spend: number; roas: number; createdAt: string
}
interface UserSettings {
  id: string; userId: string; marketplaces: string;
  targetMargin: number; theme: string
}
interface MpConfig {
  name: string; fee: number; payment: number; service: number;
  icon: string; color: string
}
interface ToastItem { id: string; message: string; type: 'success' | 'error' | 'info' }

// ============ CONSTANTS ============
const NAV_ITEMS = [
  { id: 'dashboard', icon: 'fa-chart-line', label: 'Dashboard' },
  { id: 'hpp', icon: 'fa-calculator', label: 'Kalkulator HPP' },
  { id: 'pricing', icon: 'fa-tags', label: 'Harga Jual' },
  { id: 'bep', icon: 'fa-crosshairs', label: 'Analisis BEP' },
  { id: 'roas', icon: 'fa-bullseye', label: 'ROAS Tracker' },
  { id: 'profit', icon: 'fa-scale-balanced', label: 'Laba Rugi' },
  { id: 'sales', icon: 'fa-shopping-cart', label: 'Penjualan' },
  { id: 'settings', icon: 'fa-cog', label: 'Pengaturan' },
]

const DEFAULT_MP: Record<string, MpConfig> = {
  shopee: { name: 'Shopee', fee: 4, payment: 2, service: 0, icon: 'fa-bag-shopping', color: '#EE4D2D' },
  tokopedia: { name: 'Tokopedia', fee: 4, payment: 1, service: 0, icon: 'fa-store', color: '#42B549' },
  lazada: { name: 'Lazada', fee: 4, payment: 2, service: 2, icon: 'fa-box', color: '#0F146D' },
  tiktok: { name: 'TikTok Shop', fee: 4, payment: 1, service: 0, icon: 'fa-music', color: '#ff0050' },
  blibli: { name: 'Blibli', fee: 5, payment: 2, service: 1, icon: 'fa-bookmark', color: '#0095DA' },
}

const MP_KEYS = ['shopee', 'tokopedia', 'lazada', 'tiktok', 'blibli']

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Ags', 'Sep', 'Okt', 'Nov', 'Des']

// ============ HELPERS ============
declare global { interface Window { Chart: any } }

function formatRupiah(n: number): string {
  if (isNaN(n) || !isFinite(n)) return 'Rp0'
  return 'Rp' + Math.round(n).toLocaleString('id-ID')
}

function cssVar(name: string): string {
  if (typeof document === 'undefined') return ''
  return getComputedStyle(document.body).getPropertyValue(name).trim()
}

function todayStr(): string {
  return new Date().toISOString().split('T')[0]
}

function parseMpConfig(raw: string): Record<string, MpConfig> {
  try {
    const parsed = JSON.parse(raw)
    const result: Record<string, MpConfig> = { ...DEFAULT_MP }
    for (const key of MP_KEYS) {
      if (parsed[key]) {
        result[key] = { ...DEFAULT_MP[key], ...parsed[key] }
      }
    }
    return result
  } catch {
    return { ...DEFAULT_MP }
  }
}

function mpFeeTotal(mp: MpConfig): number {
  return mp.fee + mp.payment + mp.service
}

// ============ MAIN COMPONENT ============
export default function DashboardPage() {
  const router = useRouter()
  const [userName, setUserName] = useState('')
  const [authChecked, setAuthChecked] = useState(false)

  // -- Navigation --
  const [activePage, setActivePage] = useState('dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(false)

  // -- Data --
  const [products, setProducts] = useState<Product[]>([])
  const [sales, setSales] = useState<Sale[]>([])
  const [roasRecords, setRoasRecords] = useState<RoasRecord[]>([])
  const [settings, setSettings] = useState<UserSettings | null>(null)
  const [mpConfig, setMpConfig] = useState<Record<string, MpConfig>>({ ...DEFAULT_MP })
  const [loading, setLoading] = useState(true)

  // -- Toast --
  const [toasts, setToasts] = useState<ToastItem[]>([])
  const showToast = useCallback((message: string, type: ToastItem['type'] = 'success') => {
    const id = Date.now().toString()
    setToasts(prev => [...prev, { id, message, type }])
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 3000)
  }, [])

  // -- Chart refs --
  const chartSalesTrend = useRef<any>(null)
  const chartMpDist = useRef<any>(null)
  const chartBep = useRef<any>(null)
  const chartLabaTrend = useRef<any>(null)
  const chartBiayaPie = useRef<any>(null)
  const canvasSalesTrend = useRef<HTMLCanvasElement>(null)
  const canvasMpDist = useRef<HTMLCanvasElement>(null)
  const canvasBep = useRef<HTMLCanvasElement>(null)
  const canvasLabaTrend = useRef<HTMLCanvasElement>(null)
  const canvasBiayaPie = useRef<HTMLCanvasElement>(null)

  // -- HPP Form --
  const [hppForm, setHppForm] = useState({ nama: '', bahan: 0, tenaga: 0, overhead: 0, packaging: 0, lain: 0, jumlah: 1, berat: 250 })
  const hppCalc = (hppForm.bahan + hppForm.tenaga + hppForm.overhead + hppForm.packaging + hppForm.lain) / (hppForm.jumlah || 1)

  // -- Pricing state --
  const [pricingProductIdx, setPricingProductIdx] = useState(-1)

  // -- BEP Form --
  const [bepForm, setBepForm] = useState({ fixedCost: 0, variableCost: 0, sellingPrice: 0 })
  const bepUnits = bepForm.sellingPrice > bepForm.variableCost ? Math.ceil(bepForm.fixedCost / (bepForm.sellingPrice - bepForm.variableCost)) : 0
  const bepRevenue = bepUnits * bepForm.sellingPrice

  // -- ROAS Form --
  const [roasForm, setRoasForm] = useState({ date: todayStr(), marketplace: 'shopee', revenue: 0, spend: 0 })

  // -- Sales Form --
  const [salesForm, setSalesForm] = useState({ date: todayStr(), productName: '', marketplace: 'shopee', qty: 1, price: 0, hppPerUnit: 0, adSpend: 0 })

  // -- Settings form --
  const [settingsForm, setSettingsForm] = useState({ targetMargin: 20 })
  const [mpSettings, setMpSettings] = useState<Record<string, { fee: number; payment: number; service: number }>>({})
  const [currentTheme, setCurrentTheme] = useState('dark')

  // -- Laba Rugi --
  const [profitMonth, setProfitMonth] = useState(new Date().toISOString().slice(0, 7))

  // -- Import ref --
  const importRef = useRef<HTMLInputElement>(null)

  // ============ DATA LOADING ============
  const fetchProducts = useCallback(async () => {
    try {
      const res = await fetch('/api/dashboard/products')
      if (res.ok) { const d = await res.json(); setProducts(d.products || []) }
    } catch { /* silent */ }
  }, [])

  const fetchSales = useCallback(async () => {
    try {
      const res = await fetch('/api/dashboard/sales')
      if (res.ok) { const d = await res.json(); setSales(d.sales || []) }
    } catch { /* silent */ }
  }, [])

  const fetchRoas = useCallback(async () => {
    try {
      const res = await fetch('/api/dashboard/roas')
      if (res.ok) { const d = await res.json(); setRoasRecords(d.records || []) }
    } catch { /* silent */ }
  }, [])

  const fetchSettings = useCallback(async () => {
    try {
      const res = await fetch('/api/dashboard/settings')
      if (res.ok) {
        const d = await res.json()
        const s = d.settings
        setSettings(s)
        setMpConfig(parseMpConfig(s.marketplaces))
        setSettingsForm({ targetMargin: s.targetMargin })
        setCurrentTheme(s.theme || 'dark')
        document.body.setAttribute('data-theme', s.theme || 'dark')
        // Build mp settings for form
        const parsed = parseMpConfig(s.marketplaces)
        const mps: Record<string, { fee: number; payment: number; service: number }> = {}
        for (const k of MP_KEYS) { mps[k] = { fee: parsed[k].fee, payment: parsed[k].payment, service: parsed[k].service } }
        setMpSettings(mps)
      }
    } catch { /* silent */ }
  }, [])

  useEffect(() => {
    // Check session via API
    fetch('/api/auth/session')
      .then(res => res.json())
      .then(data => {
        if (!data?.user) {
          router.push('/login')
          return
        }
        setUserName(data.user.name || data.user.email || 'User')
        setAuthChecked(true)
        Promise.all([fetchProducts(), fetchSales(), fetchRoas(), fetchSettings()]).finally(() => setLoading(false))
      })
      .catch(() => router.push('/login'))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // ============ CRUD: PRODUCTS ============
  const saveProduct = async () => {
    if (!hppForm.nama.trim()) { showToast('Nama produk wajib diisi', 'error'); return }
    try {
      const res = await fetch('/api/dashboard/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...hppForm, hpp: hppCalc })
      })
      if (res.ok) { showToast('Produk berhasil disimpan!'); setHppForm({ nama: '', bahan: 0, tenaga: 0, overhead: 0, packaging: 0, lain: 0, jumlah: 1, berat: 250 }); fetchProducts() }
      else { showToast('Gagal menyimpan produk', 'error') }
    } catch { showToast('Gagal menyimpan produk', 'error') }
  }

  const deleteProduct = async (id: string) => {
    try {
      const res = await fetch(`/api/dashboard/products?id=${id}`, { method: 'DELETE' })
      if (res.ok) { showToast('Produk dihapus'); fetchProducts() }
      else showToast('Gagal menghapus', 'error')
    } catch { showToast('Gagal menghapus', 'error') }
  }

  // ============ CRUD: SALES ============
  const saveSale = async () => {
    if (!salesForm.date || !salesForm.productName) { showToast('Tanggal dan produk wajib diisi', 'error'); return }
    try {
      const res = await fetch('/api/dashboard/sales', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(salesForm)
      })
      if (res.ok) { showToast('Penjualan berhasil disimpan!'); setSalesForm({ date: todayStr(), productName: '', marketplace: 'shopee', qty: 1, price: 0, hppPerUnit: 0, adSpend: 0 }); fetchSales() }
      else showToast('Gagal menyimpan penjualan', 'error')
    } catch { showToast('Gagal menyimpan penjualan', 'error') }
  }

  const deleteSale = async (id: string) => {
    try {
      const res = await fetch(`/api/dashboard/sales?id=${id}`, { method: 'DELETE' })
      if (res.ok) { showToast('Penjualan dihapus'); fetchSales() }
      else showToast('Gagal menghapus', 'error')
    } catch { showToast('Gagal menghapus', 'error') }
  }

  // ============ CRUD: ROAS ============
  const saveRoas = async () => {
    if (!roasForm.date || !roasForm.marketplace) { showToast('Tanggal dan marketplace wajib diisi', 'error'); return }
    const roasVal = roasForm.spend > 0 ? roasForm.revenue / roasForm.spend : 0
    try {
      const res = await fetch('/api/dashboard/roas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...roasForm, roas: roasVal })
      })
      if (res.ok) { showToast('ROAS record disimpan!'); setRoasForm({ date: todayStr(), marketplace: 'shopee', revenue: 0, spend: 0 }); fetchRoas() }
      else showToast('Gagal menyimpan ROAS', 'error')
    } catch { showToast('Gagal menyimpan ROAS', 'error') }
  }

  const deleteRoas = async (id: string) => {
    try {
      const res = await fetch(`/api/dashboard/roas?id=${id}`, { method: 'DELETE' })
      if (res.ok) { showToast('ROAS record dihapus'); fetchRoas() }
      else showToast('Gagal menghapus', 'error')
    } catch { showToast('Gagal menghapus', 'error') }
  }

  // ============ SETTINGS ============
  const saveSettings = async (updates: Record<string, unknown>) => {
    try {
      const newMp = { ...mpSettings, ...updates }
      const payload: Record<string, unknown> = { ...updates }
      if (updates.mpSettings) {
        const mps = updates.mpSettings as Record<string, { fee: number; payment: number; service: number }>
        payload.marketplaces = JSON.stringify(mps)
        delete payload.mpSettings
      }
      const res = await fetch('/api/dashboard/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
      if (res.ok) { fetchSettings(); showToast('Pengaturan disimpan!') }
      else showToast('Gagal menyimpan pengaturan', 'error')
    } catch { showToast('Gagal menyimpan pengaturan', 'error') }
  }

  const toggleTheme = () => {
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark'
    setCurrentTheme(newTheme)
    document.body.setAttribute('data-theme', newTheme)
    saveSettings({ theme: newTheme })
  }

  // ============ CHARTS ============
  function destroyChart(ref: React.MutableRefObject<any>) {
    if (ref.current) { ref.current.destroy(); ref.current = null }
  }

  function getChartTheme() {
    return {
      text: cssVar('--text-muted') || '#888',
      grid: cssVar('--border') || '#333',
      accent: cssVar('--accent') || '#00e676',
      info: cssVar('--info') || '#40c4ff',
      warning: cssVar('--warning') || '#ffd740',
      danger: cssVar('--danger') || '#ff5252',
    }
  }

  // Sales Trend Chart (6 months)
  const renderSalesTrendChart = useCallback(() => {
    if (!canvasSalesTrend.current || typeof window === 'undefined' || !window.Chart) return
    destroyChart(chartSalesTrend)
    const ctx = canvasSalesTrend.current.getContext('2d')
    const theme = getChartTheme()
    const now = new Date()
    const labels: string[] = []
    const data: number[] = []
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
      const key = d.toISOString().slice(0, 7)
      labels.push(MONTH_NAMES[d.getMonth()])
      const total = sales.filter(s => s.date.startsWith(key)).reduce((sum, s) => sum + s.qty * s.price, 0)
      data.push(total)
    }
    chartSalesTrend.current = new window.Chart(ctx, {
      type: 'bar',
      data: { labels, datasets: [{ label: 'Revenue', data, backgroundColor: theme.accent + '99', borderColor: theme.accent, borderWidth: 1, borderRadius: 6 }] },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { ticks: { color: theme.text, font: { size: 11 } }, grid: { display: false } },
          y: { ticks: { color: theme.text, font: { size: 11 }, callback: (v: any) => formatRupiah(v) }, grid: { color: theme.grid } }
        }
      }
    })
  }, [sales])

  // Marketplace Distribution
  const renderMpDistChart = useCallback(() => {
    if (!canvasMpDist.current || typeof window === 'undefined' || !window.Chart) return
    destroyChart(chartMpDist)
    const ctx = canvasMpDist.current.getContext('2d')
    const theme = getChartTheme()
    const dist: Record<string, number> = {}
    MP_KEYS.forEach(k => dist[k] = 0)
    sales.forEach(s => { if (dist[s.marketplace] !== undefined) dist[s.marketplace] += s.qty * s.price })
    const colors = MP_KEYS.map(k => mpConfig[k]?.color || '#888')
    chartMpDist.current = new window.Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: MP_KEYS.map(k => mpConfig[k]?.name || k),
        datasets: [{ data: MP_KEYS.map(k => dist[k]), backgroundColor: colors, borderWidth: 0 }]
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { position: 'bottom', labels: { color: theme.text, font: { size: 11 }, padding: 12 } } }
      }
    })
  }, [sales, mpConfig])

  // BEP Chart
  const renderBepChart = useCallback(() => {
    if (!canvasBep.current || typeof window === 'undefined' || !window.Chart) return
    destroyChart(chartBep)
    const ctx = canvasBep.current.getContext('2d')
    const theme = getChartTheme()
    const { fixedCost, variableCost, sellingPrice } = bepForm
    const maxQty = bepUnits > 0 ? Math.ceil(bepUnits * 1.5) : 100
    const step = Math.max(1, Math.floor(maxQty / 10))
    const labels: number[] = []
    const revData: number[] = []
    const costData: number[] = []
    for (let q = 0; q <= maxQty; q += step) {
      labels.push(q)
      revData.push(q * sellingPrice)
      costData.push(fixedCost + q * variableCost)
    }
    chartBep.current = new window.Chart(ctx, {
      type: 'line',
      data: {
        labels: labels.map(String),
        datasets: [
          { label: 'Revenue', data: revData, borderColor: theme.accent, backgroundColor: theme.accent + '22', fill: true, tension: 0.3 },
          { label: 'Total Biaya', data: costData, borderColor: theme.danger, backgroundColor: theme.danger + '22', fill: true, tension: 0.3 }
        ]
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { labels: { color: theme.text, font: { size: 11 } } } },
        scales: {
          x: { title: { display: true, text: 'Jumlah Unit', color: theme.text }, ticks: { color: theme.text, font: { size: 11 } }, grid: { color: theme.grid } },
          y: { ticks: { color: theme.text, font: { size: 11 }, callback: (v: any) => formatRupiah(v) }, grid: { color: theme.grid } }
        }
      }
    })
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bepForm, bepUnits])

  // Laba Bersih Trend
  const renderLabaTrendChart = useCallback(() => {
    if (!canvasLabaTrend.current || typeof window === 'undefined' || !window.Chart) return
    destroyChart(chartLabaTrend)
    const ctx = canvasLabaTrend.current.getContext('2d')
    const theme = getChartTheme()
    const now = new Date()
    const labels: string[] = []
    const data: number[] = []
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
      const key = d.toISOString().slice(0, 7)
      labels.push(MONTH_NAMES[d.getMonth()])
      const monthSales = sales.filter(s => s.date.startsWith(key))
      const revenue = monthSales.reduce((s, x) => s + x.qty * x.price, 0)
      const hpp = monthSales.reduce((s, x) => s + x.qty * x.hppPerUnit, 0)
      const mpFee = monthSales.reduce((s, x) => {
        const mp = mpConfig[x.marketplace]
        return s + (mp ? (x.qty * x.price * mpFeeTotal(mp) / 100) : 0)
      }, 0)
      const adSpend = monthSales.reduce((s, x) => s + x.adSpend, 0)
      data.push(revenue - hpp - mpFee - adSpend)
    }
    chartLabaTrend.current = new window.Chart(ctx, {
      type: 'bar',
      data: {
        labels,
        datasets: [{
          label: 'Laba Bersih',
          data,
          backgroundColor: data.map(v => v >= 0 ? theme.accent + '99' : theme.danger + '99'),
          borderColor: data.map(v => v >= 0 ? theme.accent : theme.danger),
          borderWidth: 1, borderRadius: 6
        }]
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { ticks: { color: theme.text, font: { size: 11 } }, grid: { display: false } },
          y: { ticks: { color: theme.text, font: { size: 11 }, callback: (v: any) => formatRupiah(v) }, grid: { color: theme.grid } }
        }
      }
    })
  }, [sales, mpConfig])

  // Komposisi Biaya Pie
  const renderBiayaPieChart = useCallback(() => {
    if (!canvasBiayaPie.current || typeof window === 'undefined' || !window.Chart) return
    destroyChart(chartBiayaPie)
    const ctx = canvasBiayaPie.current.getContext('2d')
    const theme = getChartTheme()
    const monthSales = sales.filter(s => s.date.startsWith(profitMonth))
    const hpp = monthSales.reduce((s, x) => s + x.qty * x.hppPerUnit, 0)
    const mpFee = monthSales.reduce((s, x) => {
      const mp = mpConfig[x.marketplace]
      return s + (mp ? (x.qty * x.price * mpFeeTotal(mp) / 100) : 0)
    }, 0)
    const adSpend = monthSales.reduce((s, x) => s + x.adSpend, 0)
    chartBiayaPie.current = new window.Chart(ctx, {
      type: 'pie',
      data: {
        labels: ['HPP', 'Biaya Marketplace', 'Biaya Iklan'],
        datasets: [{ data: [hpp, mpFee, adSpend], backgroundColor: [theme.accent, theme.warning, theme.danger], borderWidth: 0 }]
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { position: 'bottom', labels: { color: theme.text, font: { size: 11 }, padding: 12 } } }
      }
    })
  }, [sales, mpConfig, profitMonth])

  // Render charts when data or active page changes
  useEffect(() => { if (activePage === 'dashboard') renderSalesTrendChart() }, [activePage, renderSalesTrendChart])
  useEffect(() => { if (activePage === 'dashboard') renderMpDistChart() }, [activePage, renderMpDistChart])
  useEffect(() => { if (activePage === 'bep') renderBepChart() }, [activePage, renderBepChart])
  useEffect(() => { if (activePage === 'profit') renderLabaTrendChart() }, [activePage, renderLabaTrendChart])
  useEffect(() => { if (activePage === 'profit') renderBiayaPieChart() }, [activePage, renderBiayaPieChart])

  // ============ COMPUTED VALUES ============
  const totalRevenue = sales.reduce((s, x) => s + x.qty * x.price, 0)
  const totalSales = sales.length
  const avgRoas = roasRecords.length > 0 ? roasRecords.reduce((s, x) => s + x.roas, 0) / roasRecords.length : 0
  const totalAdSpend = roasRecords.reduce((s, x) => s + x.spend, 0)
  const totalRoasRevenue = roasRecords.reduce((s, x) => s + x.revenue, 0)

  // Profit Loss computation
  const monthSales = sales.filter(s => s.date.startsWith(profitMonth))
  const plRevenue = monthSales.reduce((s, x) => s + x.qty * x.price, 0)
  const plHPP = monthSales.reduce((s, x) => s + x.qty * x.hppPerUnit, 0)
  const plMpFee = monthSales.reduce((s, x) => {
    const mp = mpConfig[x.marketplace]
    return s + (mp ? (x.qty * x.price * mpFeeTotal(mp) / 100) : 0)
  }, 0)
  const plAdSpend = monthSales.reduce((s, x) => s + x.adSpend, 0)
  const plLabaKotor = plRevenue - plHPP
  const plLabaBersih = plLabaKotor - plMpFee - plAdSpend

  // ============ EXPORT / IMPORT ============
  const exportJSON = () => {
    const data = JSON.stringify({ products, sales, roasRecords, exportedAt: new Date().toISOString() }, null, 2)
    const blob = new Blob([data], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = `pricecraft-backup-${todayStr()}.json`; a.click()
    URL.revokeObjectURL(url)
    showToast('Data berhasil diekspor (JSON)')
  }

  const exportCSV = () => {
    if (sales.length === 0) { showToast('Tidak ada data penjualan', 'error'); return }
    const header = 'Tanggal,Produk,Marketplace,Jumlah,Harga,HPP/Unit,Ad Spend,Revenue\n'
    const rows = sales.map(s => `${s.date},${s.productName},${s.marketplace},${s.qty},${s.price},${s.hppPerUnit},${s.adSpend},${s.qty * s.price}`).join('\n')
    const blob = new Blob([header + rows], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = `pricecraft-penjualan-${todayStr()}.csv`; a.click()
    URL.revokeObjectURL(url)
    showToast('Penjualan diekspor (CSV)')
  }

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const text = await file.text()
      const data = JSON.parse(text)
      let count = 0
      if (Array.isArray(data.products)) {
        for (const p of data.products) {
          await fetch('/api/dashboard/products', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(p) })
          count++
        }
      }
      if (Array.isArray(data.sales)) {
        for (const s of data.sales) {
          await fetch('/api/dashboard/sales', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(s) })
          count++
        }
      }
      if (Array.isArray(data.roasRecords)) {
        for (const r of data.roasRecords) {
          await fetch('/api/dashboard/roas', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(r) })
          count++
        }
      }
      showToast(`${count} data berhasil diimpor!`)
      fetchProducts(); fetchSales(); fetchRoas()
    } catch { showToast('Format file tidak valid', 'error') }
    if (importRef.current) importRef.current.value = ''
  }

  // ============ NAV HELPER ============
  const navigate = (page: string) => {
    setActivePage(page)
    setSidebarOpen(false)
  }

  // ============ LOADING STATE ============
  if (!authChecked || loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)', color: 'var(--text-muted)' }}>
        <Script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js" strategy="beforeInteractive" />
        <div style={{ textAlign: 'center' }}>
          <i className="fas fa-spinner fa-spin" style={{ fontSize: 32, marginBottom: 16, display: 'block' }} />
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 18 }}>Memuat dashboard...</div>
        </div>
      </div>
    )
  }

  // ============ RENDER: SIDEBAR ============
  const renderSidebar = () => (
    <>
      <div className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-brand">
          <img src="/logo.png" alt="PriceCraft" style={{ width: 36, height: 36, borderRadius: 10, objectFit: 'cover' }} />
          <div>
            <h1>PriceCraft</h1>
            <span>Smart Pricing Tools</span>
          </div>
        </div>
        <div className="sidebar-nav">
          <div className="nav-section-title">Menu Utama</div>
          {NAV_ITEMS.map(item => (
            <div key={item.id} className={`nav-item ${activePage === item.id ? 'active' : ''}`} onClick={() => navigate(item.id)}>
              <i className={`fas ${item.icon}`} />
              <span>{item.label}</span>
            </div>
          ))}
        </div>
        <div className="sidebar-footer">
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>
            <i className="fas fa-user-circle" style={{ marginRight: 6 }} />
            {userName || 'User'}
          </div>
          <button className="btn btn-outline btn-sm" style={{ width: '100%', justifyContent: 'center' }} onClick={() => { window.location.href = '/api/auth/signout?callbackUrl=' + encodeURIComponent('/login') }}>
            <i className="fas fa-sign-out-alt" /> Logout
          </button>
        </div>
      </div>
      <div className={`sidebar-overlay ${sidebarOpen ? 'show' : ''}`} onClick={() => setSidebarOpen(false)} />
    </>
  )

  // ============ RENDER: TOPBAR ============
  const renderTopbar = () => {
    const currentNav = NAV_ITEMS.find(n => n.id === activePage)
    return (
      <div className="topbar">
        <div className="topbar-left">
          <button className="menu-toggle" onClick={() => setSidebarOpen(true)}><i className="fas fa-bars" /></button>
          <div className="topbar-title">{currentNav?.label || 'Dashboard'}</div>
        </div>
        <div className="topbar-right">
          <i className={`fas ${currentTheme === 'dark' ? 'fa-moon' : 'fa-sun'} theme-icon`} />
          <button className="theme-toggle" onClick={toggleTheme} aria-label="Toggle theme" />
        </div>
      </div>
    )
  }

  // ============ SECTION: DASHBOARD HOME ============
  const renderDashboardHome = () => (
    <div className="page-section active">
      <div className="stat-grid">
        <div className="stat-card accent">
          <div className="stat-label">Total Revenue</div>
          <div className="stat-value">{formatRupiah(totalRevenue)}</div>
          <div className="stat-sub">{totalSales} transaksi</div>
        </div>
        <div className="stat-card info">
          <div className="stat-label">Total Produk</div>
          <div className="stat-value">{products.length}</div>
          <div className="stat-sub">terdaftar</div>
        </div>
        <div className="stat-card warning">
          <div className="stat-label">ROAS Rata-rata</div>
          <div className="stat-value">{avgRoas.toFixed(1)}x</div>
          <div className="stat-sub">{roasRecords.length} campaign</div>
        </div>
        <div className="stat-card danger">
          <div className="stat-label">Total Ad Spend</div>
          <div className="stat-value">{formatRupiah(totalAdSpend)}</div>
          <div className="stat-sub">Revenue iklan: {formatRupiah(totalRoasRevenue)}</div>
        </div>
      </div>
      <div className="chart-grid">
        <div className="chart-box">
          <div className="card-header"><div className="card-title"><i className="fas fa-chart-bar" style={{ marginRight: 8, color: 'var(--accent)' }} />Tren Penjualan (6 Bulan)</div></div>
          <div style={{ height: 300 }}><canvas ref={canvasSalesTrend} /></div>
        </div>
        <div className="chart-box">
          <div className="card-header"><div className="card-title"><i className="fas fa-chart-pie" style={{ marginRight: 8, color: 'var(--info)' }} />Distribusi Marketplace</div></div>
          <div style={{ height: 300 }}><canvas ref={canvasMpDist} /></div>
        </div>
      </div>
      {/* Recent Sales */}
      <div className="card mt-20">
        <div className="card-header"><div className="card-title"><i className="fas fa-history" style={{ marginRight: 8, color: 'var(--warning)' }} />Penjualan Terakhir</div></div>
        {sales.length === 0 ? (
          <div className="empty-state"><i className="fas fa-shopping-cart" /><p>Belum ada data penjualan</p></div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Tanggal</th><th>Produk</th><th>Marketplace</th><th>Qty</th><th>Revenue</th></tr></thead>
              <tbody>
                {sales.slice(0, 5).map(s => (
                  <tr key={s.id}>
                    <td>{s.date}</td>
                    <td>{s.productName}</td>
                    <td><span className="badge badge-green">{mpConfig[s.marketplace]?.name || s.marketplace}</span></td>
                    <td>{s.qty}</td>
                    <td className="text-accent" style={{ fontWeight: 600 }}>{formatRupiah(s.qty * s.price)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )

  // ============ SECTION: KALKULATOR HPP ============
  const renderHPP = () => (
    <div className="page-section active">
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        {/* Form */}
        <div className="card">
          <div className="card-header"><div className="card-title"><i className="fas fa-calculator" style={{ marginRight: 8, color: 'var(--accent)' }} />Kalkulator HPP</div></div>
          <div className="form-group">
            <label className="form-label">Nama Produk *</label>
            <input className="form-input" value={hppForm.nama} onChange={e => setHppForm({ ...hppForm, nama: e.target.value })} placeholder="Contoh: Brownies Coklat" />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Biaya Bahan (Rp)</label>
              <input className="form-input" type="number" value={hppForm.bahan || ''} onChange={e => setHppForm({ ...hppForm, bahan: +e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Biaya Tenaga Kerja (Rp)</label>
              <input className="form-input" type="number" value={hppForm.tenaga || ''} onChange={e => setHppForm({ ...hppForm, tenaga: +e.target.value })} />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Overhead (Rp)</label>
              <input className="form-input" type="number" value={hppForm.overhead || ''} onChange={e => setHppForm({ ...hppForm, overhead: +e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Packaging (Rp)</label>
              <input className="form-input" type="number" value={hppForm.packaging || ''} onChange={e => setHppForm({ ...hppForm, packaging: +e.target.value })} />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Biaya Lainnya (Rp)</label>
              <input className="form-input" type="number" value={hppForm.lain || ''} onChange={e => setHppForm({ ...hppForm, lain: +e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Jumlah Produksi</label>
              <input className="form-input" type="number" value={hppForm.jumlah || ''} onChange={e => setHppForm({ ...hppForm, jumlah: +e.target.value })} />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Berat (gram)</label>
            <input className="form-input" type="number" value={hppForm.berat || ''} onChange={e => setHppForm({ ...hppForm, berat: +e.target.value })} />
          </div>
          {/* HPP Result */}
          <div className="bep-result-box" style={{ background: 'var(--accent-dim)' }}>
            <div className="bep-value">{formatRupiah(hppCalc)}</div>
            <div className="bep-label">HPP per Unit</div>
          </div>
          <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 8 }}>
            Total biaya: {formatRupiah(hppForm.bahan + hppForm.tenaga + hppForm.overhead + hppForm.packaging + hppForm.lain)} &divide; {hppForm.jumlah || 1} unit
          </div>
          <button className="btn btn-primary mt-20" style={{ width: '100%' }} onClick={saveProduct}>
            <i className="fas fa-save" /> Simpan Produk
          </button>
        </div>
        {/* Product List */}
        <div className="card">
          <div className="card-header"><div className="card-title"><i className="fas fa-list" style={{ marginRight: 8, color: 'var(--info)' }} />Daftar Produk ({products.length})</div></div>
          {products.length === 0 ? (
            <div className="empty-state"><i className="fas fa-box-open" /><p>Belum ada produk. Tambahkan produk pertama Anda!</p></div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead><tr><th>Produk</th><th>HPP</th><th>Berat</th><th></th></tr></thead>
                <tbody>
                  {products.map(p => (
                    <tr key={p.id}>
                      <td style={{ fontWeight: 600 }}>{p.nama}</td>
                      <td className="text-accent">{formatRupiah(p.hpp)}</td>
                      <td>{p.berat}g</td>
                      <td><button className="btn btn-danger btn-sm" onClick={() => deleteProduct(p.id)}><i className="fas fa-trash" /></button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )

  // ============ SECTION: HARGA JUAL ============
  const renderPricing = () => {
    const selectedProduct = pricingProductIdx >= 0 ? products[pricingProductIdx] : null
    const margin = settingsForm.targetMargin

    return (
      <div className="page-section active">
        <div className="card mb-20">
          <div className="form-row" style={{ alignItems: 'flex-end' }}>
            <div className="form-group" style={{ flex: 1 }}>
              <label className="form-label">Pilih Produk</label>
              <select className="form-select" value={pricingProductIdx} onChange={e => setPricingProductIdx(+e.target.value)}>
                <option value={-1}>— Pilih Produk —</option>
                {products.map((p, i) => <option key={p.id} value={i}>{p.nama} (HPP: {formatRupiah(p.hpp)})</option>)}
              </select>
            </div>
            <div className="form-group" style={{ width: 200 }}>
              <label className="form-label">Target Margin (%)</label>
              <input className="form-input" type="number" value={margin} onChange={e => setSettingsForm({ ...settingsForm, targetMargin: +e.target.value })} />
            </div>
          </div>
        </div>

        {products.length === 0 ? (
          <div className="empty-state"><i className="fas fa-box-open" /><p>Belum ada produk. Buat produk di menu Kalkulator HPP terlebih dahulu.</p></div>
        ) : !selectedProduct ? (
          <div className="empty-state"><i className="fas fa-hand-pointer" /><p>Pilih produk di atas untuk melihat rekomendasi harga jual per marketplace.</p></div>
        ) : (
          <div className="mp-grid">
            {MP_KEYS.map(key => {
              const mp = mpConfig[key]
              const totalFeeRate = mpFeeTotal(mp) / 100 + margin / 100
              const sellingPrice = totalFeeRate < 1 ? selectedProduct.hpp / (1 - totalFeeRate) : selectedProduct.hpp * 3
              const mpFee = sellingPrice * mpFeeTotal(mp) / 100
              const profit = sellingPrice - selectedProduct.hpp - mpFee
              const actualMargin = sellingPrice > 0 ? (profit / sellingPrice * 100) : 0
              return (
                <div key={key} className="mp-card">
                  <div className="mp-header">
                    <div className="mp-icon" style={{ background: mp.color }}><i className={`fas ${mp.icon}`} /></div>
                    <div className="mp-name">{mp.name}</div>
                  </div>
                  <div className="mp-price">{formatRupiah(Math.ceil(sellingPrice))}</div>
                  <div className="mp-detail">HPP: {formatRupiah(selectedProduct.hpp)}</div>
                  <div style={{ margin: '12px 0', borderTop: '1px dashed var(--border)', paddingTop: 8 }}>
                    <div className="mp-fee-row"><span className="mp-fee-label">Fee ({mp.fee}%)</span><span className="mp-fee-val">{formatRupiah(sellingPrice * mp.fee / 100)}</span></div>
                    <div className="mp-fee-row"><span className="mp-fee-label">Payment ({mp.payment}%)</span><span className="mp-fee-val">{formatRupiah(sellingPrice * mp.payment / 100)}</span></div>
                    {mp.service > 0 && (
                      <div className="mp-fee-row"><span className="mp-fee-label">Service ({mp.service}%)</span><span className="mp-fee-val">{formatRupiah(sellingPrice * mp.service / 100)}</span></div>
                    )}
                    <div className="mp-fee-row" style={{ fontWeight: 700 }}><span className="mp-fee-label">Total Fee</span><span className="mp-fee-val text-danger">{formatRupiah(mpFee)}</span></div>
                    <div className="mp-fee-row"><span className="mp-fee-label">Profit/Unit</span><span className="mp-fee-val text-accent">{formatRupiah(profit)}</span></div>
                  </div>
                  <div style={{ textAlign: 'center', padding: '8px 0', background: 'var(--accent-dim)', borderRadius: 8, marginTop: 8 }}>
                    <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Margin </span>
                    <span style={{ fontSize: 16, fontWeight: 700, color: 'var(--accent)' }}>{actualMargin.toFixed(1)}%</span>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    )
  }

  // ============ SECTION: ANALISIS BEP ============
  const renderBEP = () => (
    <div className="page-section active">
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        <div className="card">
          <div className="card-header"><div className="card-title"><i className="fas fa-crosshairs" style={{ marginRight: 8, color: 'var(--accent)' }} />Analisis Break Even Point</div></div>
          <div className="form-group">
            <label className="form-label">Biaya Tetap / Bulan (Rp)</label>
            <input className="form-input" type="number" value={bepForm.fixedCost || ''} onChange={e => setBepForm({ ...bepForm, fixedCost: +e.target.value })} placeholder="Sewa, gaji, listrik, dll." />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Biaya Variabel / Unit (HPP)</label>
              <input className="form-input" type="number" value={bepForm.variableCost || ''} onChange={e => setBepForm({ ...bepForm, variableCost: +e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Harga Jual / Unit (Rp)</label>
              <input className="form-input" type="number" value={bepForm.sellingPrice || ''} onChange={e => setBepForm({ ...bepForm, sellingPrice: +e.target.value })} />
            </div>
          </div>
          {bepUnits > 0 ? (
            <>
              <div className="bep-result-box">
                <div className="bep-value">{bepUnits.toLocaleString('id-ID')}</div>
                <div className="bep-label">Unit / Bulan</div>
                <div style={{ marginTop: 8, fontSize: 14, color: 'var(--text-secondary)' }}>Revenue BEP: {formatRupiah(bepRevenue)}</div>
              </div>
              <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 8 }}>
                Margin per unit: {formatRupiah(bepForm.sellingPrice - bepForm.variableCost)}
              </div>
            </>
          ) : bepForm.sellingPrice > 0 && bepForm.sellingPrice <= bepForm.variableCost ? (
            <div className="bep-result-box" style={{ background: 'var(--danger-dim)', borderColor: 'var(--danger)' }}>
              <div className="bep-value text-danger">Tidak Valid</div>
              <div className="bep-label">Harga jual harus lebih tinggi dari biaya variabel</div>
            </div>
          ) : null}
          {products.length > 0 && (
            <button className="btn btn-outline btn-sm mt-20" onClick={() => setBepForm(f => ({ ...f, variableCost: products[0].hpp }))}>
              <i className="fas fa-arrow-right" /> Gunakan HPP: {products[0].nama}
            </button>
          )}
        </div>
        <div className="chart-box">
          <div className="card-header"><div className="card-title"><i className="fas fa-chart-area" style={{ marginRight: 8, color: 'var(--info)' }} />Grafik BEP</div></div>
          <div style={{ height: 350 }}><canvas ref={canvasBep} /></div>
        </div>
      </div>
    </div>
  )

  // ============ SECTION: ROAS TRACKER ============
  const renderROAS = () => {
    const bepRoasVal = settingsForm.targetMargin > 0 ? (1 / (settingsForm.targetMargin / 100)) : 0
    return (
      <div className="page-section active">
        <div className="stat-grid">
          <div className="stat-card accent">
            <div className="stat-label">ROAS Rata-rata</div>
            <div className="stat-value">{avgRoas.toFixed(2)}x</div>
            <div className="stat-sub">{roasRecords.length} campaign</div>
          </div>
          <div className="stat-card info">
            <div className="stat-label">BEP ROAS</div>
            <div className="stat-value">{bepRoasVal.toFixed(2)}x</div>
            <div className="stat-sub">Target margin {settingsForm.targetMargin}%</div>
          </div>
          <div className="stat-card warning">
            <div className="stat-label">Total Ad Spend</div>
            <div className="stat-value">{formatRupiah(totalAdSpend)}</div>
            <div className="stat-sub">Total campaign</div>
          </div>
          <div className="stat-card danger">
            <div className="stat-label">Revenue Iklan</div>
            <div className="stat-value">{formatRupiah(totalRoasRevenue)}</div>
            <div className="stat-sub">dari campaign beriklan</div>
          </div>
        </div>
        <div className="card mb-20">
          <div className="card-header"><div className="card-title"><i className="fas fa-plus-circle" style={{ marginRight: 8, color: 'var(--accent)' }} />Tambah Campaign ROAS</div></div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Tanggal</label>
              <input className="form-input" type="date" value={roasForm.date} onChange={e => setRoasForm({ ...roasForm, date: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Marketplace</label>
              <select className="form-select" value={roasForm.marketplace} onChange={e => setRoasForm({ ...roasForm, marketplace: e.target.value })}>
                {MP_KEYS.map(k => <option key={k} value={k}>{mpConfig[k].name}</option>)}
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Revenue (Rp)</label>
              <input className="form-input" type="number" value={roasForm.revenue || ''} onChange={e => setRoasForm({ ...roasForm, revenue: +e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Ad Spend (Rp)</label>
              <input className="form-input" type="number" value={roasForm.spend || ''} onChange={e => setRoasForm({ ...roasForm, spend: +e.target.value })} />
            </div>
          </div>
          {roasForm.spend > 0 && (
            <div style={{ padding: '10px 14px', background: 'var(--accent-dim)', borderRadius: 8, marginBottom: 16, fontSize: 14 }}>
              <span style={{ color: 'var(--text-muted)' }}>Estimasi ROAS: </span>
              <strong className="text-accent">{(roasForm.revenue / roasForm.spend).toFixed(2)}x</strong>
              {bepRoasVal > 0 && (
                <span style={{ marginLeft: 12, color: roasForm.revenue / roasForm.spend >= bepRoasVal ? 'var(--accent)' : 'var(--danger)', fontWeight: 600 }}>
                  {roasForm.revenue / roasForm.spend >= bepRoasVal ? '✓ Di atas BEP' : '✗ Di bawah BEP'}
                </span>
              )}
            </div>
          )}
          <button className="btn btn-primary" onClick={saveRoas}><i className="fas fa-save" /> Simpan Campaign</button>
        </div>
        <div className="card">
          <div className="card-header"><div className="card-title"><i className="fas fa-list" style={{ marginRight: 8, color: 'var(--info)' }} />Riwayat Campaign</div></div>
          {roasRecords.length === 0 ? (
            <div className="empty-state"><i className="fas fa-bullseye" /><p>Belum ada data campaign ROAS</p></div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead><tr><th>Tanggal</th><th>Marketplace</th><th>Revenue</th><th>Ad Spend</th><th>ROAS</th><th>Status</th><th></th></tr></thead>
                <tbody>
                  {roasRecords.map(r => {
                    const isGood = bepRoasVal > 0 ? r.roas >= bepRoasVal : r.roas >= 1
                    return (
                      <tr key={r.id}>
                        <td>{r.date}</td>
                        <td><span className="badge badge-green">{mpConfig[r.marketplace]?.name || r.marketplace}</span></td>
                        <td>{formatRupiah(r.revenue)}</td>
                        <td>{formatRupiah(r.spend)}</td>
                        <td style={{ fontWeight: 700, color: isGood ? 'var(--accent)' : 'var(--danger)' }}>{r.roas.toFixed(2)}x</td>
                        <td><span className={`badge ${isGood ? 'badge-green' : 'badge-red'}`}>{isGood ? 'Profit' : 'Rugi'}</span></td>
                        <td><button className="btn btn-danger btn-sm" onClick={() => deleteRoas(r.id)}><i className="fas fa-trash" /></button></td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    )
  }

  // ============ SECTION: LABA RUGI ============
  const renderProfitLoss = () => (
    <div className="page-section active">
      <div className="card mb-20">
        <div className="form-group" style={{ maxWidth: 250 }}>
          <label className="form-label">Filter Bulan</label>
          <input className="form-input" type="month" value={profitMonth} onChange={e => setProfitMonth(e.target.value)} />
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        <div className="card">
          <div className="card-header"><div className="card-title"><i className="fas fa-scale-balanced" style={{ marginRight: 8, color: 'var(--accent)' }} />Laporan Laba Rugi — {MONTH_NAMES[new Date(profitMonth + '-01').getMonth()]} {new Date(profitMonth + '-01').getFullYear()}</div></div>
          <div className="pl-section">
            <div className="pl-row"><span className="pl-label">Revenue Penjualan</span><span className="pl-amount">{formatRupiah(plRevenue)}</span></div>
            <div className="pl-row"><span className="pl-label">Harga Pokok Penjualan (HPP)</span><span className="pl-amount" style={{ color: 'var(--danger)' }}>- {formatRupiah(plHPP)}</span></div>
            <div className="pl-row total"><span className="pl-label">Laba Kotor</span><span className="pl-amount">{formatRupiah(plLabaKotor)}</span></div>
          </div>
          <div className="pl-section">
            <div className="pl-row"><span className="pl-label">Biaya Marketplace</span><span className="pl-amount" style={{ color: 'var(--danger)' }}>- {formatRupiah(plMpFee)}</span></div>
            <div className="pl-row"><span className="pl-label">Biaya Iklan</span><span className="pl-amount" style={{ color: 'var(--danger)' }}>- {formatRupiah(plAdSpend)}</span></div>
            <div className="pl-row total" style={{ borderColor: plLabaBersih >= 0 ? 'var(--accent)' : 'var(--danger)' }}>
              <span className="pl-label">Laba Bersih</span>
              <span className="pl-amount" style={{ color: plLabaBersih >= 0 ? 'var(--accent)' : 'var(--danger)' }}>{formatRupiah(plLabaBersih)}</span>
            </div>
          </div>
          {plRevenue > 0 && (
            <div style={{ marginTop: 16, padding: 12, background: 'var(--accent-dim)', borderRadius: 8, textAlign: 'center' }}>
              <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Margin Bersih </span>
              <span style={{ fontSize: 20, fontWeight: 700, color: plLabaBersih >= 0 ? 'var(--accent)' : 'var(--danger)' }}>{(plLabaBersih / plRevenue * 100).toFixed(1)}%</span>
            </div>
          )}
          {monthSales.length === 0 && <div className="empty-state"><i className="fas fa-file-invoice" /><p>Tidak ada penjualan di bulan ini</p></div>}
        </div>
        <div className="chart-box">
          <div className="card-header"><div className="card-title"><i className="fas fa-chart-pie" style={{ marginRight: 8, color: 'var(--warning)' }} />Komposisi Biaya</div></div>
          <div style={{ height: 300 }}><canvas ref={canvasBiayaPie} /></div>
        </div>
      </div>
      <div className="chart-box mt-20">
        <div className="card-header"><div className="card-title"><i className="fas fa-chart-bar" style={{ marginRight: 8, color: 'var(--accent)' }} />Tren Laba Bersih (6 Bulan)</div></div>
        <div style={{ height: 300 }}><canvas ref={canvasLabaTrend} /></div>
      </div>
    </div>
  )

  // ============ SECTION: PENJUALAN ============
  const renderSales = () => (
    <div className="page-section active">
      <div className="card mb-20">
        <div className="card-header"><div className="card-title"><i className="fas fa-plus-circle" style={{ marginRight: 8, color: 'var(--accent)' }} />Tambah Penjualan</div></div>
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Tanggal *</label>
            <input className="form-input" type="date" value={salesForm.date} onChange={e => setSalesForm({ ...salesForm, date: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">Produk *</label>
            <input className="form-input" value={salesForm.productName} onChange={e => setSalesForm({ ...salesForm, productName: e.target.value })} placeholder="Nama produk" list="product-list" />
            <datalist id="product-list">
              {products.map(p => <option key={p.id} value={p.nama} />)}
            </datalist>
          </div>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Marketplace *</label>
            <select className="form-select" value={salesForm.marketplace} onChange={e => setSalesForm({ ...salesForm, marketplace: e.target.value })}>
              {MP_KEYS.map(k => <option key={k} value={k}>{mpConfig[k].name}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Jumlah *</label>
            <input className="form-input" type="number" value={salesForm.qty || ''} onChange={e => setSalesForm({ ...salesForm, qty: +e.target.value })} />
          </div>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Harga / Unit (Rp) *</label>
            <input className="form-input" type="number" value={salesForm.price || ''} onChange={e => setSalesForm({ ...salesForm, price: +e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">HPP / Unit (Rp)</label>
            <input className="form-input" type="number" value={salesForm.hppPerUnit || ''} onChange={e => setSalesForm({ ...salesForm, hppPerUnit: +e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">Biaya Iklan (Rp)</label>
            <input className="form-input" type="number" value={salesForm.adSpend || ''} onChange={e => setSalesForm({ ...salesForm, adSpend: +e.target.value })} />
          </div>
        </div>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginTop: 8 }}>
          {products.length > 0 && (
            <button className="btn btn-outline btn-sm" onClick={() => {
              const idx = products.findIndex(p => p.nama.toLowerCase() === salesForm.productName.toLowerCase())
              if (idx >= 0) setSalesForm(f => ({ ...f, hppPerUnit: products[idx].hpp }))
            }}>
              <i className="fas fa-link" /> Isi HPP dari Produk
            </button>
          )}
          <button className="btn btn-primary" onClick={saveSale}><i className="fas fa-save" /> Simpan Penjualan</button>
        </div>
      </div>
      <div className="card">
        <div className="card-header">
          <div className="card-title"><i className="fas fa-history" style={{ marginRight: 8, color: 'var(--info)' }} />Riwayat Penjualan ({sales.length})</div>
        </div>
        {sales.length === 0 ? (
          <div className="empty-state"><i className="fas fa-shopping-cart" /><p>Belum ada data penjualan</p></div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Tanggal</th><th>Produk</th><th>Marketplace</th><th>Qty</th><th>Harga</th><th>Revenue</th><th>HPP</th><th>Iklan</th><th></th></tr></thead>
              <tbody>
                {sales.map(s => (
                  <tr key={s.id}>
                    <td>{s.date}</td>
                    <td style={{ fontWeight: 600 }}>{s.productName}</td>
                    <td><span className="badge badge-green">{mpConfig[s.marketplace]?.name || s.marketplace}</span></td>
                    <td>{s.qty}</td>
                    <td>{formatRupiah(s.price)}</td>
                    <td className="text-accent" style={{ fontWeight: 600 }}>{formatRupiah(s.qty * s.price)}</td>
                    <td>{formatRupiah(s.hppPerUnit * s.qty)}</td>
                    <td>{formatRupiah(s.adSpend)}</td>
                    <td><button className="btn btn-danger btn-sm" onClick={() => deleteSale(s.id)}><i className="fas fa-trash" /></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )

  // ============ SECTION: PENGATURAN ============
  const renderSettings = () => (
    <div className="page-section active">
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        {/* Marketplace Fees */}
        <div className="card">
          <div className="card-header"><div className="card-title"><i className="fas fa-store" style={{ marginRight: 8, color: 'var(--accent)' }} />Fee Marketplace (%)</div></div>
          {MP_KEYS.map(key => (
            <div key={key} style={{ marginBottom: 16, padding: 16, background: 'var(--bg-input)', borderRadius: 8, border: '1px solid var(--border)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                <div className="mp-icon" style={{ background: mpConfig[key].color, width: 28, height: 28, fontSize: 12 }}><i className={`fas ${mpConfig[key].icon}`} /></div>
                <span style={{ fontWeight: 700 }}>{mpConfig[key].name}</span>
              </div>
              <div className="form-row">
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Fee (%)</label>
                  <input className="form-input" type="number" value={mpSettings[key]?.fee ?? 0} onChange={e => setMpSettings(p => ({ ...p, [key]: { ...p[key], fee: +e.target.value } }))} />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Payment (%)</label>
                  <input className="form-input" type="number" value={mpSettings[key]?.payment ?? 0} onChange={e => setMpSettings(p => ({ ...p, [key]: { ...p[key], payment: +e.target.value } }))} />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Service (%)</label>
                  <input className="form-input" type="number" value={mpSettings[key]?.service ?? 0} onChange={e => setMpSettings(p => ({ ...p, [key]: { ...p[key], service: +e.target.value } }))} />
                </div>
              </div>
            </div>
          ))}
          <button className="btn btn-primary mt-12" style={{ width: '100%' }} onClick={() => saveSettings({ mpSettings })}>
            <i className="fas fa-save" /> Simpan Fee Marketplace
          </button>
        </div>

        {/* General Settings */}
        <div>
          <div className="card mb-20">
            <div className="card-header"><div className="card-title"><i className="fas fa-sliders-h" style={{ marginRight: 8, color: 'var(--info)' }} />Pengaturan Umum</div></div>
            <div className="form-group">
              <label className="form-label">Target Margin (%)</label>
              <input className="form-input" type="number" value={settingsForm.targetMargin} onChange={e => setSettingsForm({ ...settingsForm, targetMargin: +e.target.value })} />
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>Digunakan untuk menghitung harga jual per marketplace</div>
            </div>
            <button className="btn btn-primary" onClick={() => saveSettings({ targetMargin: settingsForm.targetMargin })}>
              <i className="fas fa-save" /> Simpan Pengaturan
            </button>
          </div>

          <div className="card mb-20">
            <div className="card-header"><div className="card-title"><i className="fas fa-palette" style={{ marginRight: 8, color: 'var(--warning)' }} />Tema Tampilan</div></div>
            <div className="tab-bar">
              <button className={`tab-item ${currentTheme === 'dark' ? 'active' : ''}`} onClick={toggleTheme}><i className="fas fa-moon" style={{ marginRight: 6 }} />Mode Gelap</button>
              <button className={`tab-item ${currentTheme === 'light' ? 'active' : ''}`} onClick={toggleTheme}><i className="fas fa-sun" style={{ marginRight: 6 }} />Mode Terang</button>
            </div>
          </div>

          <div className="card">
            <div className="card-header"><div className="card-title"><i className="fas fa-file-export" style={{ marginRight: 8, color: 'var(--accent)' }} />Export / Import Data</div></div>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button className="btn btn-outline" onClick={exportJSON}><i className="fas fa-download" /> Export JSON</button>
              <button className="btn btn-outline" onClick={exportCSV}><i className="fas fa-file-csv" /> Export CSV (Penjualan)</button>
              <label className="btn btn-outline" style={{ cursor: 'pointer' }}>
                <i className="fas fa-upload" /> Import JSON
                <input ref={importRef} type="file" accept=".json" style={{ display: 'none' }} onChange={handleImport} />
              </label>
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 12 }}>
              Export JSON mencakup semua data (produk, penjualan, ROAS). File dapat diimport kembali.
            </div>
          </div>
        </div>
      </div>
    </div>
  )

  // ============ MAIN RENDER ============
  const renderPage = () => {
    switch (activePage) {
      case 'dashboard': return renderDashboardHome()
      case 'hpp': return renderHPP()
      case 'pricing': return renderPricing()
      case 'bep': return renderBEP()
      case 'roas': return renderROAS()
      case 'profit': return renderProfitLoss()
      case 'sales': return renderSales()
      case 'settings': return renderSettings()
      default: return renderDashboardHome()
    }
  }

  return (
    <div className="app-layout">
      {/* Load Chart.js only on dashboard page */}
      <Script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js" strategy="beforeInteractive" />
      {/* Toast Container */}
      <div className="toast-container">
        {toasts.map(t => (
          <div key={t.id} className={`toast toast-${t.type}`}>{t.message}</div>
        ))}
      </div>

      {renderSidebar()}
      <div className="main-content">
        {renderTopbar()}
        <div className="page-content">
          {renderPage()}
        </div>
      </div>
    </div>
  )
}
