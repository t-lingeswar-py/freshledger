import { Archive, Leaf, Milk, Wheat, Package, MinusCircle, Pencil, Trash2, PackageOpen } from 'lucide-react';
import { dateCaption, formatDate, STATUS_LABELS } from '../lib/inventory.js';

const categoryIcons = { Produce: Leaf, Dairy: Milk, Bakery: Wheat, Pantry: Archive, Other: Package };

export default function InventoryTable({ lots, today, onAction }) {
  return (
    <div className="table-scroll">
      <table className="inventory-table">
        <thead><tr><th>Item</th><th>Quantity</th><th>Best before</th><th>Status</th><th><span className="sr-only">Actions</span></th></tr></thead>
        <tbody>
          {lots.map(lot => {
            const Icon = categoryIcons[lot.category] || Package;
            return (
              <tr key={lot.id}>
                <td>
                  <div className="item-cell">
                    <span className={`category-icon category-${lot.category.toLowerCase()}`}><Icon size={21} strokeWidth={1.8} /></span>
                    <div><div className="item-name">{lot.name}</div><div className="item-meta">{lot.category} <span>·</span> {lot.location}</div></div>
                  </div>
                </td>
                <td data-label="Quantity"><span className="quantity">{lot.quantity}</span> <span className="unit">{lot.unit}</span></td>
                <td data-label="Best before"><div className="date-value">{formatDate(lot.bestBefore)}</div><div className="item-meta">{dateCaption(lot.bestBefore, today)}</div></td>
                <td><span className={`status status-${lot.status}`}><i />{STATUS_LABELS[lot.status]}</span></td>
                <td>
                  <div className="row-actions">
                    <button className="icon-button" title="Record usage" aria-label={`Use ${lot.name}`} disabled={lot.quantity === 0} onClick={() => onAction('consume', lot)}><MinusCircle size={18} /></button>
                    <button className="icon-button" title="Edit lot" aria-label={`Edit ${lot.name}`} onClick={() => onAction('edit', lot)}><Pencil size={17} /></button>
                    <button className="icon-button delete-action" title="Remove lot" aria-label={`Remove ${lot.name}`} onClick={() => onAction('delete', lot)}><Trash2 size={17} /></button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export function EmptyState({ filtered, onAdd, onReset }) {
  return (
    <div className="empty-state">
      <span className="empty-icon"><PackageOpen size={25} /></span>
      <h3>{filtered ? 'No matching stock lots' : 'Your inventory is empty'}</h3>
      <p>{filtered ? 'Try another search or clear your filters.' : 'Add your first stock lot to start tracking inventory.'}</p>
      <button className="button secondary" onClick={filtered ? onReset : onAdd}>{filtered ? 'Clear filters' : 'Add stock'}</button>
    </div>
  );
}
