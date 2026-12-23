"use client";

import { useState } from "react";
import { saveTransaction } from "@/lib/store";
import {
  BarChart3,
  Bell,
  Boxes,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  LayoutDashboard,
  Menu,
  PackagePlus,
  Search,
  Settings,
  ShoppingCart,
  TrendingUp,
  Users,
  WalletCards,
  X,
} from "lucide-react";

const navItems = [
  { label: "Ringkasan", icon: LayoutDashboard },
  { label: "Penjualan", icon: ShoppingCart },
  { label: "Produk", icon: Boxes },
  { label: "Pelanggan", icon: Users },
  { label: "Keuangan", icon: WalletCards },
  { label: "Laporan", icon: BarChart3 },
];

const sales = [
  { id: "TRX-00128", customer: "Aulia Rahma", initials: "AR", time: "10:42", total: "Rp 425.000", status: "Selesai", color: "violet" },
  { id: "TRX-00127", customer: "Budi Santoso", initials: "BS", time: "10:18", total: "Rp 178.000", status: "Selesai", color: "blue" },
  { id: "TRX-00126", customer: "Nadia Putri", initials: "NP", time: "09:56", total: "Rp 295.500", status: "Diproses", color: "orange" },
  { id: "TRX-00125", customer: "Reza Maulana", initials: "RM", time: "09:31", total: "Rp 864.000", status: "Selesai", color: "green" },
];

const chart = [38, 47, 34, 58, 51, 68, 61, 74, 66, 84, 76, 92];

export default function Home() {
  const [activeNav, setActiveNav] = useState("Ringkasan");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [customer, setCustomer] = useState("");
  const [product, setProduct] = useState("");
  const [total, setTotal] = useState("");

  const submitTransaction = () => {
    if (!customer.trim()) return;
    saveTransaction({
      customer: customer.trim(),
      product: product.trim() || "Produk umum",
      total: Number(total) || 0,
      status: "Selesai",
    });
    setCustomer("");
    setProduct("");
    setTotal("");
    setModalOpen(false);
  };

  return (
    <div className="app-shell">
      {mobileOpen && <button className="sidebar-overlay" aria-label="Tutup menu" onClick={() => setMobileOpen(false)} />}

      <aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-mark"><ShoppingCart size={19} strokeWidth={2.5} /></div>
          <span>Toko<span>Pro</span></span>
          <button className="mobile-close" aria-label="Tutup" onClick={() => setMobileOpen(false)}><X size={20} /></button>
        </div>

        <nav className="nav-list" aria-label="Navigasi utama">
          <p className="nav-caption">MENU UTAMA</p>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.label}
                className={`nav-item ${activeNav === item.label ? "active" : ""}`}
                onClick={() => { setActiveNav(item.label); setMobileOpen(false); }}
              >
                <Icon size={18} strokeWidth={1.8} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <button className="nav-item"><CircleHelp size={18} /><span>Bantuan</span></button>
          <button className="nav-item"><Settings size={18} /><span>Pengaturan</span></button>
          <div className="profile-card">
            <div className="profile-avatar">DS</div>
            <div className="profile-info">
              <strong>Dimas Saputra</strong>
              <span>Admin Toko</span>
            </div>
            <ChevronRight size={17} />
          </div>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <button className="menu-button" aria-label="Buka menu" onClick={() => setMobileOpen(true)}><Menu size={22} /></button>
          <div className="search-box">
            <Search size={17} />
            <input aria-label="Cari" placeholder="Cari produk, transaksi..." />
            <kbd>⌘ K</kbd>
          </div>
          <div className="topbar-actions">
            <button className="icon-button" aria-label="Notifikasi"><Bell size={19} /><span className="notification-dot" /></button>
            <div className="topbar-divider" />
            <button className="store-switcher">
              <span className="store-logo">TS</span>
              <span className="store-name"><strong>Toko Sejahtera</strong><small>Cabang Utama</small></span>
              <ChevronDown size={15} />
            </button>
          </div>
        </header>

        <div className="content">
          <div className="page-heading">
            <div>
              <p className="eyebrow">RINGKASAN TOKO</p>
              <h1>Selamat pagi, Dimas</h1>
              <p className="heading-copy">Berikut perkembangan tokomu hari ini.</p>
            </div>
            <button className="primary-button" onClick={() => setModalOpen(true)}>
              <PackagePlus size={18} />
              <span>Transaksi Baru</span>
            </button>
          </div>

          <section className="stats-grid" aria-label="Ringkasan statistik">
            <article className="stat-card">
              <div className="stat-top"><span className="stat-icon green"><TrendingUp size={18} /></span><span className="stat-change">+12,5%</span></div>
              <p>Total Pendapatan</p>
              <h2>Rp 12.842.000</h2>
              <small>dibanding kemarin</small>
            </article>
            <article className="stat-card">
              <div className="stat-top"><span className="stat-icon blue"><ShoppingCart size={18} /></span><span className="stat-change">+8,2%</span></div>
              <p>Jumlah Transaksi</p>
              <h2>248</h2>
              <small>32 transaksi hari ini</small>
            </article>
            <article className="stat-card">
              <div className="stat-top"><span className="stat-icon orange"><Boxes size={18} /></span><span className="stat-alert">Perlu perhatian</span></div>
              <p>Stok Menipis</p>
              <h2>14 <em>produk</em></h2>
              <small>3 produk hampir habis</small>
            </article>
          </section>

          <section className="dashboard-grid">
            <article className="panel sales-panel">
              <div className="panel-header">
                <div><h3>Pendapatan</h3><p>Kinerja penjualan 7 hari terakhir</p></div>
                <button className="select-button">7 hari <ChevronDown size={14} /></button>
              </div>
              <div className="chart-summary">
                <strong>Rp 7.842.500</strong>
                <span>+18,4% <small>dari minggu lalu</small></span>
              </div>
              <div className="chart">
                <div className="chart-lines"><i /><i /><i /><i /></div>
                <div className="bar-wrap">
                  {chart.map((value, index) => (
                    <div className="bar-column" key={index}>
                      <div className={`bar ${index === chart.length - 1 ? "highlight" : ""}`} style={{ height: `${value}%` }} />
                      <span>{["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"][index % 7]}</span>
                    </div>
                  ))}
                </div>
              </div>
            </article>

            <article className="panel stock-panel">
              <div className="panel-header">
                <div><h3>Stok Menipis</h3><p>Produk perlu segera diisi ulang</p></div>
                <button className="text-button">Lihat semua</button>
              </div>
              <div className="stock-list">
                {[
                  ["KA", "Kopi Arabica 250g", "12", "bg1"],
                  ["SM", "Susu Oat 1L", "8", "bg2"],
                  ["CG", "Cemilan Gandum", "5", "bg3"],
                ].map(([initials, name, stock, bg]) => (
                  <div className="stock-row" key={name}>
                    <div className={`product-icon ${bg}`}>{initials}</div>
                    <div className="stock-name"><strong>{name}</strong><span>Sisa stok {stock}</span></div>
                    <button aria-label={`Atur stok ${name}`}><ChevronRight size={17} /></button>
                  </div>
                ))}
              </div>
            </article>
          </section>

          <section className="panel transactions-panel">
            <div className="panel-header">
              <div><h3>Transaksi Terbaru</h3><p>Daftar transaksi yang baru dilakukan</p></div>
              <button className="text-button">Lihat semua <ChevronRight size={15} /></button>
            </div>
            <div className="table-wrap">
              <table>
                <thead><tr><th>ID Transaksi</th><th>Pelanggan</th><th>Waktu</th><th>Total</th><th>Status</th></tr></thead>
                <tbody>
                  {sales.map((row) => (
                    <tr key={row.id}>
                      <td><strong>{row.id}</strong></td>
                      <td><span className={`customer-avatar ${row.color}`}>{row.initials}</span><strong>{row.customer}</strong></td>
                      <td>{row.time} WIB</td>
                      <td><strong>{row.total}</strong></td>
                      <td><span className={`status ${row.status === "Selesai" ? "success" : "process"}`}>{row.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </main>

      {modalOpen && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="modal-title">
          <div className="modal">
            <div className="modal-header"><div><p>Penjualan baru</p><h2 id="modal-title">Buat transaksi</h2></div><button onClick={() => setModalOpen(false)} aria-label="Tutup"><X size={20} /></button></div>
            <label>Nama pelanggan<input value={customer} onChange={(event) => setCustomer(event.target.value)} placeholder="Contoh: Ahmad Hidayat" /></label>
            <label>Produk<input value={product} onChange={(event) => setProduct(event.target.value)} placeholder="Cari atau pilih produk" /></label>
            <label>Total<input type="number" value={total} onChange={(event) => setTotal(event.target.value)} placeholder="0" /></label>
            <div className="modal-actions"><button className="secondary-button" onClick={() => setModalOpen(false)}>Batal</button><button className="primary-button" onClick={submitTransaction}>Simpan transaksi</button></div>
          </div>
        </div>
      )}
    </div>
  );
}
