"use client";

import { ChangeEvent, CSSProperties, ReactNode, useEffect, useMemo, useState } from "react";
import {
  BarChart3, Bell, Boxes, ChevronDown, ChevronRight, CircleHelp, LayoutDashboard,
  Menu, PackagePlus, Search, Settings, ShoppingBag, ShoppingCart, TrendingUp,
  Upload, Users, WalletCards, X,
} from "lucide-react";
import {
  getLocalTransactions, getProducts, getStoreProfile, saveProducts,
  saveStoreProfile, saveTransaction, type Product, type StoreProfile,
} from "@/lib/store";

const navItems = [
  { label: "Ringkasan", icon: LayoutDashboard },
  { label: "Penjualan", icon: ShoppingCart },
  { label: "Produk", icon: Boxes },
  { label: "Pelanggan", icon: Users },
  { label: "Keuangan", icon: WalletCards },
  { label: "Laporan", icon: BarChart3 },
];

const fallbackProducts: Product[] = [
  { id: "PRD-001", name: "Kopi Arabica 250g", category: "Minuman", price: 85000, stock: 12 },
  { id: "PRD-002", name: "Susu Oat 1L", category: "Minuman", price: 42000, stock: 8 },
  { id: "PRD-003", name: "Cemilan Gandum", category: "Makanan", price: 28000, stock: 5 },
  { id: "PRD-004", name: "Teh Hijau 250g", category: "Minuman", price: 64000, stock: 31 },
];

const rupiah = (value: number) => new Intl.NumberFormat("id-ID", {
  style: "currency", currency: "IDR", maximumFractionDigits: 0,
}).format(value);

export default function Home() {
  const [activeNav, setActiveNav] = useState("Ringkasan");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [transactionModal, setTransactionModal] = useState(false);
  const [settingsModal, setSettingsModal] = useState(false);
  const [productModal, setProductModal] = useState(false);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [profile, setProfile] = useState<StoreProfile>(() => getStoreProfile());
  const [transactions, setTransactions] = useState(getLocalTransactions);
  const [products, setProducts] = useState<Product[]>(() => {
    const saved = getProducts();
    return saved.length ? saved : fallbackProducts;
  });
  const [query, setQuery] = useState("");
  const [customer, setCustomer] = useState("");
  const [productName, setProductName] = useState("");
  const [total, setTotal] = useState("");
  const [newProduct, setNewProduct] = useState({ name: "", category: "Umum", price: "", stock: "" });

  useEffect(() => {
    const refresh = () => setTransactions(getLocalTransactions());
    window.addEventListener("tokopro:transactions", refresh);
    return () => window.removeEventListener("tokopro:transactions", refresh);
  }, []);

  const salesRows = useMemo(() => {
    const local = transactions.map((item) => ({
      id: item.id,
      customer: item.customer,
      initials: item.customer.split(" ").map((word) => word[0]).join("").slice(0, 2).toUpperCase(),
      time: new Date(item.created_at).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }),
      total: rupiah(item.total),
      status: item.status,
      color: "violet",
    }));
    return local.length ? local : [
      { id: "TRX-00128", customer: "Aulia Rahma", initials: "AR", time: "10:42", total: "Rp 425.000", status: "Selesai", color: "violet" },
      { id: "TRX-00127", customer: "Budi Santoso", initials: "BS", time: "10:18", total: "Rp 178.000", status: "Selesai", color: "blue" },
      { id: "TRX-00126", customer: "Nadia Putri", initials: "NP", time: "09:56", total: "Rp 295.500", status: "Diproses", color: "orange" },
    ];
  }, [transactions]);

  const filteredProducts = products.filter((item) =>
    `${item.name} ${item.category}`.toLowerCase().includes(query.toLowerCase())
  );

  const submitTransaction = () => {
    if (!customer.trim()) return;
    saveTransaction({
      customer: customer.trim(),
      product: productName.trim() || "Produk umum",
      total: Number(total) || 0,
      status: "Selesai",
    });
    setCustomer(""); setProductName(""); setTotal(""); setTransactionModal(false);
  };

  const submitProduct = () => {
    if (!newProduct.name.trim()) return;
    const product: Product = {
      id: `PRD-${Date.now().toString().slice(-6)}`,
      name: newProduct.name.trim(),
      category: newProduct.category,
      price: Number(newProduct.price) || 0,
      stock: Number(newProduct.stock) || 0,
    };
    const next = [product, ...products];
    setProducts(next);
    saveProducts(next);
    setNewProduct({ name: "", category: "Umum", price: "", stock: "" });
    setProductModal(false);
  };

  const handleLogo = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setProfile((current) => ({ ...current, logo: String(reader.result) }));
    reader.readAsDataURL(file);
  };

  const saveSettings = () => {
    saveStoreProfile(profile);
    setSettingsModal(false);
  };

  const heading = activeNav === "Ringkasan" ? "Ringkasan Toko" : activeNav;

  return (
    <div className="app-shell" style={{ "--brand": profile.accent } as CSSProperties}>
      {mobileOpen && <button className="sidebar-overlay" aria-label="Tutup menu" onClick={() => setMobileOpen(false)} />}
      <aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-mark">
            {profile.logo ? <img src={profile.logo} alt="" /> : <ShoppingCart size={19} strokeWidth={2.5} />}
          </div>
          <span>{profile.name.split(" ")[0]}<span>{profile.name.split(" ").slice(1).join(" ")}</span></span>
          <button className="mobile-close" aria-label="Tutup" onClick={() => setMobileOpen(false)}><X size={20} /></button>
        </div>
        <nav className="nav-list" aria-label="Navigasi utama">
          <p className="nav-caption">MENU UTAMA</p>
          {navItems.map((item) => {
            const Icon = item.icon;
            return <button key={item.label} className={`nav-item ${activeNav === item.label ? "active" : ""}`}
              onClick={() => { setActiveNav(item.label); setMobileOpen(false); }}>
              <Icon size={18} /><span>{item.label}</span>
            </button>;
          })}
        </nav>
        <div className="sidebar-bottom">
          <button className="nav-item" onClick={() => setActiveNav("Bantuan")}><CircleHelp size={18} /><span>Bantuan</span></button>
          <button className="nav-item" onClick={() => setSettingsModal(true)}><Settings size={18} /><span>Pengaturan</span></button>
          <button className="profile-card" onClick={() => setSettingsModal(true)}>
            <div className="profile-avatar">{profile.owner.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase()}</div>
            <div className="profile-info"><strong>{profile.owner}</strong><span>Admin Toko</span></div>
            <ChevronRight size={17} />
          </button>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <button className="menu-button" aria-label="Buka menu" onClick={() => setMobileOpen(true)}><Menu size={22} /></button>
          <div className="search-box"><Search size={17} /><input value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Cari" placeholder="Cari produk, transaksi..." /><kbd>⌘ K</kbd></div>
          <div className="topbar-actions">
            <button className="icon-button" aria-label="Notifikasi" onClick={() => setNotificationOpen(!notificationOpen)}><Bell size={19} /><span className="notification-dot" /></button>
            {notificationOpen && <div className="notification-popover"><strong>Notifikasi</strong><p>3 produk hampir habis stoknya.</p><p>Sinkron data siap otomatis.</p></div>}
            <div className="topbar-divider" />
            <button className="store-switcher" onClick={() => setSettingsModal(true)}>
              {profile.logo ? <img className="store-logo" src={profile.logo} alt="" /> : <span className="store-logo">{profile.name.split(" ").map((word) => word[0]).join("").slice(0, 2).toUpperCase()}</span>}
              <span className="store-name"><strong>{profile.name}</strong><small>{profile.branch}</small></span><ChevronDown size={15} />
            </button>
          </div>
        </header>

        <div className="content">
          <div className="page-heading">
            <div><p className="eyebrow">{heading.toUpperCase()}</p><h1>{activeNav === "Ringkasan" ? `Selamat pagi, ${profile.owner.split(" ")[0]}` : activeNav}</h1><p className="heading-copy">{activeNav === "Ringkasan" ? "Berikut perkembangan tokomu hari ini." : `Kelola ${activeNav.toLowerCase()} toko dengan lebih mudah.`}</p></div>
            <button className="primary-button" onClick={() => activeNav === "Produk" ? setProductModal(true) : setTransactionModal(true)}>
              {activeNav === "Produk" ? <PackagePlus size={18} /> : <ShoppingBag size={18} />}<span>{activeNav === "Produk" ? "Tambah Produk" : "Transaksi Baru"}</span>
            </button>
          </div>

          {activeNav === "Ringkasan" && <Ringkasan products={products} salesRows={salesRows} setActiveNav={setActiveNav} />}
          {activeNav === "Penjualan" && <DataTable title="Semua Penjualan" rows={salesRows} onAdd={() => setTransactionModal(true)} />}
          {activeNav === "Produk" && <ProductView products={filteredProducts} onAdd={() => setProductModal(true)} />}
          {activeNav === "Pelanggan" && <SimpleGrid title="Pelanggan" items={[...new Set(salesRows.map((row) => row.customer))].map((name) => ({ title: name, detail: "Pelanggan aktif", initials: name.split(" ").map((w) => w[0]).join("").slice(0, 2) }))} />}
          {activeNav === "Keuangan" && <Ringkasan products={products} salesRows={salesRows} setActiveNav={setActiveNav} />}
          {activeNav === "Laporan" && <Ringkasan products={products} salesRows={salesRows} setActiveNav={setActiveNav} />}
          {activeNav === "Bantuan" && <SimpleGrid title="Pusat Bantuan" items={[{ title: "Cara membuat transaksi", detail: "Gunakan tombol Transaksi Baru" }, { title: "Mengelola produk", detail: "Buka menu Produk untuk menambah atau melihat stok" }, { title: "Sinkron data", detail: "Data tersimpan otomatis saat online" }]} />}
        </div>
      </main>

      {transactionModal && <Modal title="Buat transaksi" subtitle="Penjualan baru" onClose={() => setTransactionModal(false)}>
        <label>Nama pelanggan<input value={customer} onChange={(e) => setCustomer(e.target.value)} placeholder="Contoh: Ahmad Hidayat" /></label>
        <label>Produk<input value={productName} onChange={(e) => setProductName(e.target.value)} placeholder="Cari atau pilih produk" /></label>
        <label>Total penjualan<input type="number" value={total} onChange={(e) => setTotal(e.target.value)} placeholder="0" /></label>
        <div className="modal-actions"><button className="secondary-button" onClick={() => setTransactionModal(false)}>Batal</button><button className="primary-button" onClick={submitTransaction}>Simpan transaksi</button></div>
      </Modal>}

      {productModal && <Modal title="Tambah produk" subtitle="Katalog produk" onClose={() => setProductModal(false)}>
        <label>Nama produk<input value={newProduct.name} onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })} placeholder="Contoh: Kopi Susu" /></label>
        <label>Kategori<select value={newProduct.category} onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}><option>Umum</option><option>Minuman</option><option>Makanan</option><option>Kebutuhan</option></select></label>
        <div className="field-grid"><label>Harga<input type="number" value={newProduct.price} onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })} placeholder="0" /></label><label>Stok<input type="number" value={newProduct.stock} onChange={(e) => setNewProduct({ ...newProduct, stock: e.target.value })} placeholder="0" /></label></div>
        <div className="modal-actions"><button className="secondary-button" onClick={() => setProductModal(false)}>Batal</button><button className="primary-button" onClick={submitProduct}>Simpan produk</button></div>
      </Modal>}

      {settingsModal && <Modal title="Pengaturan Toko" subtitle="Identitas bisnis" onClose={() => setSettingsModal(false)}>
        <div className="logo-editor">
          {profile.logo ? <img src={profile.logo} alt="Logo toko" /> : <div className="logo-placeholder"><ShoppingCart size={26} /></div>}
          <label className="upload-button"><Upload size={16} />Ubah logo<input type="file" accept="image/*" onChange={handleLogo} /></label>
        </div>
        <label>Nama toko<input value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} /></label>
        <label>Cabang<input value={profile.branch} onChange={(e) => setProfile({ ...profile, branch: e.target.value })} /></label>
        <label>Nama pemilik<input value={profile.owner} onChange={(e) => setProfile({ ...profile, owner: e.target.value })} /></label>
        <div className="modal-actions"><button className="secondary-button" onClick={() => setSettingsModal(false)}>Batal</button><button className="primary-button" onClick={saveSettings}>Simpan perubahan</button></div>
      </Modal>}
    </div>
  );
}

function Modal({ title, subtitle, onClose, children }: { title: string; subtitle: string; onClose: () => void; children: ReactNode }) {
  return <div className="modal-backdrop" role="dialog" aria-modal="true"><div className="modal"><div className="modal-header"><div><p>{subtitle}</p><h2>{title}</h2></div><button onClick={onClose} aria-label="Tutup"><X size={20} /></button></div>{children}</div></div>;
}

function Ringkasan({ products, salesRows, setActiveNav }: { products: Product[]; salesRows: Array<{ id: string; customer: string; initials: string; time: string; total: string; status: string; color: string }>; setActiveNav: (value: string) => void }) {
  const chart = [38, 47, 34, 58, 51, 68, 61, 74, 66, 84, 76, 92];
  const lowStock = products.filter((product) => product.stock < 15);
  return <>
    <section className="stats-grid">
      <article className="stat-card"><div className="stat-top"><span className="stat-icon green"><TrendingUp size={18} /></span><span className="stat-change">+12,5%</span></div><p>Total Pendapatan</p><h2>Rp 12.842.000</h2><small>dibanding kemarin</small></article>
      <article className="stat-card"><div className="stat-top"><span className="stat-icon blue"><ShoppingCart size={18} /></span><span className="stat-change">+8,2%</span></div><p>Jumlah Transaksi</p><h2>{248 + salesRows.filter((row) => row.id.startsWith("TRX-")).length}</h2><small>32 transaksi hari ini</small></article>
      <article className="stat-card"><div className="stat-top"><span className="stat-icon orange"><Boxes size={18} /></span><span className="stat-alert">Perlu perhatian</span></div><p>Stok Menipis</p><h2>{lowStock.length} <em>produk</em></h2><small>{lowStock.length ? `${lowStock.length} produk perlu diisi ulang` : "Semua stok aman"}</small></article>
    </section>
    <section className="dashboard-grid">
      <article className="panel sales-panel"><div className="panel-header"><div><h3>Pendapatan</h3><p>Kinerja penjualan 7 hari terakhir</p></div><button className="select-button">7 hari <ChevronDown size={14} /></button></div><div className="chart-summary"><strong>Rp 7.842.500</strong><span>+18,4% <small>dari minggu lalu</small></span></div><div className="chart"><div className="chart-lines"><i/><i/><i/><i/></div><div className="bar-wrap">{chart.map((value, index) => <div className="bar-column" key={index}><div className={`bar ${index === chart.length - 1 ? "highlight" : ""}`} style={{ height: `${value}%` }}/><span>{["Sen","Sel","Rab","Kam","Jum","Sab","Min"][index % 7]}</span></div>)}</div></div></article>
      <article className="panel stock-panel"><div className="panel-header"><div><h3>Stok Menipis</h3><p>Produk perlu segera diisi ulang</p></div><button className="text-button" onClick={() => setActiveNav("Produk")}>Lihat semua</button></div><div className="stock-list">{lowStock.slice(0, 3).map((product) => <div className="stock-row" key={product.id}><div className="product-icon bg1">{product.name.split(" ").map((word) => word[0]).join("").slice(0, 2)}</div><div className="stock-name"><strong>{product.name}</strong><span>Sisa stok {product.stock}</span></div><button onClick={() => setActiveNav("Produk")} aria-label={`Atur ${product.name}`}><ChevronRight size={17}/></button></div>)}</div></article>
    </section>
    <DataTable title="Transaksi Terbaru" rows={salesRows.slice(0, 5)} onView={() => setActiveNav("Penjualan")} />
  </>;
}

function DataTable({ title, rows, onAdd, onView }: { title: string; rows: Array<{ id: string; customer: string; initials: string; time: string; total: string; status: string; color: string }>; onAdd?: () => void; onView?: () => void }) {
  return <section className="panel transactions-panel"><div className="panel-header"><div><h3>{title}</h3><p>Daftar transaksi yang baru dilakukan</p></div>{onAdd ? <button className="text-button" onClick={onAdd}>Tambah transaksi</button> : onView ? <button className="text-button" onClick={onView}>Lihat semua <ChevronRight size={15}/></button> : null}</div><div className="table-wrap"><table><thead><tr><th>ID Transaksi</th><th>Pelanggan</th><th>Waktu</th><th>Total</th><th>Status</th></tr></thead><tbody>{rows.map((row) => <tr key={row.id}><td><strong>{row.id}</strong></td><td><span className={`customer-avatar ${row.color}`}>{row.initials}</span><strong>{row.customer}</strong></td><td>{row.time} WIB</td><td><strong>{row.total}</strong></td><td><span className={`status ${row.status === "Selesai" ? "success" : "process"}`}>{row.status}</span></td></tr>)}</tbody></table></div></section>;
}

function ProductView({ products, onAdd }: { products: Product[]; onAdd: () => void }) {
  return <section className="panel product-panel"><div className="panel-header"><div><h3>Katalog Produk</h3><p>{products.length} produk terdaftar</p></div><button className="text-button" onClick={onAdd}>Tambah produk</button></div><div className="product-grid">{products.map((product) => <article className="product-card" key={product.id}><div className="product-cover"><Boxes size={26}/></div><div className="product-card-body"><span className="category">{product.category}</span><h3>{product.name}</h3><strong>{rupiah(product.price)}</strong><div className="stock-meter"><span>Stok: {product.stock}</span><span className={product.stock < 15 ? "low" : ""}>{product.stock < 15 ? "Menipis" : "Tersedia"}</span></div></div></article>)}</div></section>;
}

function SimpleGrid({ title, items }: { title: string; items: Array<{ title: string; detail: string; initials?: string }> }) {
  return <section className="panel help-panel"><div className="panel-header"><div><h3>{title}</h3><p>{items.length} data tersedia</p></div></div><div className="simple-grid">{items.map((item) => <article className="simple-card" key={item.title}><div className="simple-avatar">{item.initials || "?"}</div><div><h3>{item.title}</h3><p>{item.detail}</p></div></article>)}</div></section>;
}
