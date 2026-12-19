import { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertCircle, CalendarDays, CheckCircle2, Clock3, Package, PackageCheck, PackageOpen, Plus, RefreshCw, Search, SlidersHorizontal, X } from 'lucide-react';
import BrandMark from './components/BrandMark.jsx';
import PantryIllustration from './components/PantryIllustration.jsx';
import InventoryTable, { EmptyState } from './components/InventoryTable.jsx';
import StockDialog from './components/StockDialog.jsx';
import { api } from './lib/api.js';
import { CATEGORIES, filterLots, formatDate, summarizeLots } from './lib/inventory.js';

const metrics = [
  { key: 'inStock', label: 'In stock', caption: 'Available lots', icon: Package, tone: 'green' },
  { key: 'soon', label: 'Use soon', caption: 'Within 7 days', icon: Clock3, tone: 'amber' },
  { key: 'expired', label: 'Past date', caption: 'Review these lots', icon: AlertCircle, tone: 'rose' },
  { key: 'depleted', label: 'Depleted', caption: 'No stock remaining', icon: PackageCheck, tone: 'slate' }
];
const emptyFilters = { search: '', category: 'all', status: 'all' };
const statusOptions = [
  ['all', 'All statuses'], ['inStock', 'In stock'], ['fresh', 'Fresh'],
  ['soon', 'Use soon'], ['expired', 'Past date'], ['depleted', 'Depleted']
];

function sortLots(lots) {
  return [...lots].sort((a, b) => a.bestBefore.localeCompare(b.bestBefore) || a.name.localeCompare(b.name) || a.id.localeCompare(b.id));
}

export default function App() {
  const [lots, setLots] = useState([]);
  const [today, setToday] = useState(() => new Date().toISOString().slice(0, 10));
  const [filters, setFilters] = useState(emptyFilters);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [dialog, setDialog] = useState(null);
  const [notice, setNotice] = useState('');

  const load = useCallback(async signal => {
    setLoading(true);
    setLoadError('');
    try {
      const data = await api.list(signal);
      setLots(data.lots);
      setToday(data.today);
    } catch (error) {
      if (error.name !== 'AbortError') setLoadError(error.message);
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal);
    return () => controller.abort();
  }, [load]);

  useEffect(() => {
    if (!notice) return undefined;
    const timeout = setTimeout(() => setNotice(''), 4000);
    return () => clearTimeout(timeout);
  }, [notice]);

  const summary = useMemo(() => summarizeLots(lots), [lots]);
  const visible = useMemo(() => filterLots(lots, filters), [lots, filters]);
  const filtered = filters.search.trim() !== '' || filters.category !== 'all' || filters.status !== 'all';
  const setFilter = (key, value) => setFilters(previous => ({ ...previous, [key]: value }));
  const resetFilters = () => setFilters(emptyFilters);
  const openDialog = (mode, lot = null) => setDialog({ mode, lot });

  async function submitDialog(input) {
    const { mode, lot } = dialog;
    if (mode === 'delete') {
      await api.remove(lot.id);
      setLots(previous => previous.filter(item => item.id !== lot.id));
      setNotice('Stock lot removed.');
      return;
    }
    const response = mode === 'create' ? await api.create(input)
      : mode === 'edit' ? await api.update(lot.id, input)
      : await api.consume(lot.id, input);
    setLots(previous => sortLots(mode === 'create' ? [...previous, response.lot] : previous.map(item => item.id === lot.id ? response.lot : item)));
    if (mode === 'create') resetFilters();
    setNotice(mode === 'create' ? 'Stock lot added.' : mode === 'edit' ? 'Changes saved.' : 'Stock usage recorded.');
  }

  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand">
            <BrandMark />
            <div><div className="brand-name">FreshLedger</div><div className="brand-subtitle">Community pantry</div></div>
          </div>
          <div className="date-pill"><CalendarDays size={16} /><span>{formatDate(today)}</span><span className="date-zone">UTC</span></div>
        </div>
      </header>
      <main className="page">
        <section className="hero" aria-labelledby="page-title">
          <div className="hero-copy">
            <div className="eyebrow hero-eyebrow"><span /> Inventory workspace</div>
            <h1 id="page-title">Pantry inventory</h1>
            <p>Track stock lots and keep the next items to use in view.</p>
            <button className="button primary hero-button" onClick={() => openDialog('create')}><Plus size={19} /> Add stock</button>
          </div>
          <PantryIllustration />
        </section>

        <section className="metrics" aria-label="Inventory summary">
          {metrics.map(({ key, label, caption, icon: Icon, tone }) => (
            <button key={key} className={`metric-card ${filters.status === key ? 'selected' : ''}`}
              aria-pressed={filters.status === key} onClick={() => setFilter('status', filters.status === key ? 'all' : key)}>
              <span className={`metric-icon metric-${tone}`}><Icon size={21} strokeWidth={1.8} /></span>
              <span className="metric-text"><span className="metric-label">{label}</span><span className="metric-caption">{caption}</span></span>
              <span className="metric-value">{loading && !lots.length ? '–' : summary[key]}</span>
            </button>
          ))}
        </section>

        <section className="inventory-panel" aria-labelledby="stock-title">
          <div className="panel-heading">
            <div>
              <div className="section-title"><h2 id="stock-title">Stock lots</h2><span className="count-badge">{lots.length}</span></div>
              <p>Manage quantities, locations and best-before dates.</p>
            </div>
            <button className="icon-button refresh-button" title="Refresh inventory" aria-label="Refresh inventory" onClick={() => load()} disabled={loading}><RefreshCw size={18} className={loading ? 'spinning' : ''} /></button>
          </div>
          <div className="filters">
            <div className="search-box"><Search size={18} /><input aria-label="Search stock lots" placeholder="Search items or locations" value={filters.search} onChange={event => setFilter('search', event.target.value)} />
              {filters.search && <button className="clear-search" aria-label="Clear search" onClick={() => setFilter('search', '')}><X size={16} /></button>}
            </div>
            <div className="filter-group">
              <SlidersHorizontal size={17} className="filter-icon" />
              <select aria-label="Filter by category" value={filters.category} onChange={event => setFilter('category', event.target.value)}>
                <option value="all">All categories</option>
                {CATEGORIES.map(category => <option key={category}>{category}</option>)}
              </select>
              <select aria-label="Filter by status" value={filters.status} onChange={event => setFilter('status', event.target.value)}>
                {statusOptions.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </div>
          </div>
          {loadError ? (
            <div className="empty-state" role="alert"><span className="empty-icon"><AlertCircle size={24} /></span><h3>Couldn’t load inventory</h3><p>{loadError}</p><button className="button secondary" onClick={() => load()}>Try again</button></div>
          ) : loading && !lots.length ? (
            <div className="empty-state" role="status"><RefreshCw size={22} className="spinning" /><p>Loading stock lots…</p></div>
          ) : visible.length ? (
            <InventoryTable lots={visible} today={today} onAction={openDialog} />
          ) : (
            <EmptyState filtered={filtered} onAdd={() => openDialog('create')} onReset={resetFilters} />
          )}
          {!loadError && !loading && visible.length > 0 && (
            <div className="table-footer"><PackageOpen size={15} /> Showing {visible.length} of {lots.length} stock lots
              {filtered && <button onClick={resetFilters}>Clear filters</button>}
            </div>
          )}
        </section>
        <footer className="page-footer"><span>FreshLedger</span><span>Community pantry inventory</span></footer>
      </main>
      {dialog && <StockDialog key={`${dialog.mode}-${dialog.lot?.id || 'new'}`} mode={dialog.mode} lot={dialog.lot} today={today}
        onClose={() => setDialog(null)} onSubmit={submitDialog} />}
      <div className={`toast ${notice ? 'visible' : ''}`} role="status">{notice && <><CheckCircle2 size={18} />{notice}</>}</div>
    </>
  );
}
