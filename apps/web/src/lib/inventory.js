export const CATEGORIES = ['Produce', 'Dairy', 'Bakery', 'Pantry', 'Other'];
export const UNITS = ['items', 'packs', 'boxes', 'kg', 'litres'];
export const STATUS_LABELS = {
  fresh: 'Fresh',
  soon: 'Use soon',
  expired: 'Past date',
  depleted: 'Depleted'
};

export function formatDate(value) {
  if (!value) return '—';
  const date = new Date(`${value}T12:00:00Z`);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(date);
}

export function daysBetween(value, today) {
  return Math.round((Date.parse(`${value}T00:00:00Z`) - Date.parse(`${today}T00:00:00Z`)) / 86400000);
}

export function dateCaption(value, today) {
  const days = daysBetween(value, today);
  if (!Number.isFinite(days)) return '';
  if (days === 0) return 'Today';
  if (days === 1) return 'Tomorrow';
  if (days === -1) return '1 day ago';
  return days < 0 ? `${-days} days ago` : `In ${days} days`;
}

export function filterLots(lots, { search = '', category = 'all', status = 'all' } = {}) {
  const term = search.trim().toLocaleLowerCase();
  return lots.filter(lot =>
    (category === 'all' || lot.category === category) &&
    (status === 'all' || (status === 'inStock' ? lot.quantity > 0 : lot.status === status)) &&
    (!term || [lot.name, lot.location, lot.category].some(value => value.toLocaleLowerCase().includes(term)))
  );
}

export function summarizeLots(lots) {
  return {
    inStock: lots.filter(lot => lot.quantity > 0).length,
    soon: lots.filter(lot => lot.status === 'soon').length,
    expired: lots.filter(lot => lot.status === 'expired').length,
    depleted: lots.filter(lot => lot.status === 'depleted').length
  };
}
