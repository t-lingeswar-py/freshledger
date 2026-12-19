import { useEffect, useRef, useState } from 'react';
import { MinusCircle, PackagePlus, Pencil, Trash2, X } from 'lucide-react';
import { CATEGORIES, UNITS } from '../lib/inventory.js';

function defaultDate(today) {
  return new Date(Date.parse(`${today}T00:00:00Z`) + 7 * 86400000).toISOString().slice(0, 10);
}

export default function StockDialog({ mode, lot, today, onClose, onSubmit }) {
  const dialogRef = useRef(null);
  const [draft, setDraft] = useState(() => lot ? {
    name: lot.name, category: lot.category, quantity: String(lot.quantity), unit: lot.unit,
    bestBefore: lot.bestBefore, location: lot.location, notes: lot.notes || ''
  } : {
    name: '', category: 'Produce', quantity: '1', unit: 'items',
    bestBefore: defaultDate(today), location: '', notes: ''
  });
  const [amount, setAmount] = useState('1');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [issues, setIssues] = useState({});

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  const details = {
    create: { title: 'Add stock lot', icon: PackagePlus, action: 'Add stock' },
    edit: { title: 'Edit stock lot', icon: Pencil, action: 'Save changes' },
    consume: { title: 'Use stock', icon: MinusCircle, action: 'Record usage' },
    delete: { title: 'Remove stock lot', icon: Trash2, action: 'Remove lot' }
  }[mode];
  const Icon = details.icon;
  const isForm = mode === 'create' || mode === 'edit';
  const change = event => {
    const { name, value } = event.target;
    setDraft(previous => ({ ...previous, [name]: value }));
    setIssues(previous => ({ ...previous, [name]: undefined }));
  };

  async function submit(event) {
    event.preventDefault();
    setError('');
    setIssues({});
    setBusy(true);
    try {
      const input = isForm ? { ...draft, quantity: Number(draft.quantity) } : mode === 'consume' ? Number(amount) : undefined;
      await onSubmit(input);
      onClose();
    } catch (failure) {
      setError(failure.message);
      setIssues(Object.fromEntries((failure.issues || []).map(issue => [issue.field, issue.message])));
    } finally {
      setBusy(false);
    }
  }

  const fieldError = name => issues[name] ? <span className="field-error">{issues[name]}</span> : null;
  return (
    <dialog ref={dialogRef} className="stock-dialog" onCancel={event => { event.preventDefault(); if (!busy) onClose(); }}
      onClick={event => { if (event.target === event.currentTarget && !busy) onClose(); }}>
      <form onSubmit={submit} className="dialog-content">
        <div className="dialog-heading">
          <span className={`dialog-icon ${mode === 'delete' ? 'danger-icon' : ''}`}><Icon size={20} /></span>
          <div>
            <p className="eyebrow">Stock management</p>
            <h2>{details.title}</h2>
          </div>
          <button type="button" className="icon-button close-button" aria-label="Close dialog" disabled={busy} onClick={onClose}><X size={19} /></button>
        </div>
        {isForm ? (
          <div className="form-grid">
            <label className="full">Item name
              <input name="name" value={draft.name} onChange={change} required maxLength={80} placeholder="e.g. Gala apples" autoFocus />
              {fieldError('name')}
            </label>
            <label>Category
              <select name="category" value={draft.category} onChange={change}>
                {CATEGORIES.map(value => <option key={value}>{value}</option>)}
              </select>
              {fieldError('category')}
            </label>
            <label>Unit
              <select name="unit" value={draft.unit} onChange={change}>
                {UNITS.map(value => <option key={value}>{value}</option>)}
              </select>
              {fieldError('unit')}
            </label>
            <label>Quantity
              <input type="number" name="quantity" value={draft.quantity} onChange={change} required min={mode === 'create' ? 1 : 0} max={100000} step={1} />
              {fieldError('quantity')}
            </label>
            <label>Best before
              <input type="date" name="bestBefore" value={draft.bestBefore} onChange={change} required />
              {fieldError('bestBefore')}
            </label>
            <label className="full">Storage location
              <input name="location" value={draft.location} onChange={change} required maxLength={60} placeholder="e.g. Cool room A" />
              {fieldError('location')}
            </label>
            <label className="full"><span>Notes <span className="optional">Optional</span></span>
              <textarea name="notes" value={draft.notes} onChange={change} maxLength={240} rows={2} placeholder="Add a note about this lot" />
              {fieldError('notes')}
            </label>
          </div>
        ) : mode === 'consume' ? (
          <div className="dialog-body">
            <p>Record how much of <strong>{lot.name}</strong> has been used.</p>
            <label>Amount used
              <input type="number" value={amount} onChange={event => setAmount(event.target.value)}
                min={1} max={lot.quantity} step={1} required autoFocus />
            </label>
            <p className="field-hint">{lot.quantity} {lot.unit} currently available.</p>
          </div>
        ) : (
          <div className="dialog-body">
            <p>Remove <strong>{lot.name}</strong> from the inventory? This permanently deletes the stock lot.</p>
          </div>
        )}
        {error && <div className="form-error" role="alert">{error}</div>}
        <div className="dialog-actions">
          <button type="button" className="button secondary" onClick={onClose} disabled={busy}>Cancel</button>
          <button type="submit" className={`button ${mode === 'delete' ? 'danger' : 'primary'}`} disabled={busy}>
            {busy ? 'Saving…' : details.action}
          </button>
        </div>
      </form>
    </dialog>
  );
}
