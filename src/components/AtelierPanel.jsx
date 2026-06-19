import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Plus, 
  Send, 
  Trash2, 
  FileText, 
  Calendar, 
  Clock, 
  User, 
  TrendingUp, 
  CheckCircle, 
  XCircle 
} from 'lucide-react';

export default function AtelierPanel({ onViewRequestDetails }) {
  const { materials, requests, createStockRequest } = useApp();

  const [selectedMaterialId, setSelectedMaterialId] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [priority, setPriority] = useState('medium');
  const [requiredDate, setRequiredDate] = useState('');
  const [notes, setNotes] = useState('');
  const [atelierName, setAtelierName] = useState('Atelier Couture Modélisme');

  const [successMsg, setSuccessMsg] = useState('');

  // Filter requests submitted by this atelier
  const atelierRequests = requests.filter(r => r.atelierId === 'user-atelier-1');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!selectedMaterialId || !quantity || !requiredDate) {
      alert('Veuillez remplir tous les champs obligatoires.');
      return;
    }

    createStockRequest({
      atelierName,
      priority,
      requiredDate,
      notes,
      items: [
        {
          materialId: selectedMaterialId,
          quantity: Number(quantity)
        }
      ]
    });

    // Reset Form
    setSelectedMaterialId('');
    setQuantity(1);
    setPriority('medium');
    setRequiredDate('');
    setNotes('');
    
    setSuccessMsg('Demande créée et transmise avec succès !');
    setTimeout(() => setSuccessMsg(''), 4000);
  };

  const getPriorityBadgeClass = (prio) => {
    switch (prio) {
      case 'low': return 'badge-priority-low';
      case 'medium': return 'badge-priority-medium';
      case 'high': return 'badge-priority-high';
      case 'urgent': return 'badge-priority-urgent';
      default: return '';
    }
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'pending': return 'badge-pending';
      case 'approved': return 'badge-approved';
      case 'rejected': return 'badge-rejected';
      case 'completed': return 'badge-completed';
      default: return '';
    }
  };

  const translateStatus = (status) => {
    switch (status) {
      case 'pending': return 'En attente';
      case 'approved': return 'Approuvé';
      case 'rejected': return 'Rejeté';
      case 'completed': return 'Livré';
      default: return status;
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 2fr', gap: 28 }}>
        
        {/* Create stock request form */}
        <div className="panel-card">
          <div className="panel-header">
            <h3 className="panel-title">
              <Plus size={18} className="text-secondary" />
              Créer une Demande de Stock
            </h3>
          </div>

          {successMsg && (
            <div style={{ 
              backgroundColor: 'var(--success-bg)', 
              color: 'var(--success)', 
              border: '1px solid var(--success-border)',
              padding: '12px 16px',
              borderRadius: 'var(--radius-sm)',
              fontSize: '0.9rem',
              fontWeight: 500
            }}>
              {successMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="form-group">
              <label>Nom de l'Atelier / Ligne *</label>
              <select value={atelierName} onChange={e => setAtelierName(e.target.value)}>
                <option value="Atelier Couture Modélisme">Atelier Couture Modélisme</option>
                <option value="Atelier Broderie & Retouche">Atelier Broderie & Retouche</option>
                <option value="Atelier Cuir & Maroquinerie">Atelier Cuir & Maroquinerie</option>
              </select>
            </div>

            <div className="form-group">
              <label>Matériel requis *</label>
              <select 
                value={selectedMaterialId} 
                onChange={e => setSelectedMaterialId(e.target.value)}
                required
              >
                <option value="">-- Sélectionner un article --</option>
                {materials.map(mat => (
                  <option key={mat.id} value={mat.id}>
                    {mat.name} ({mat.code}) - Stock dispo: {mat.currentStock} {mat.unit}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Quantité demandée *</label>
                <input 
                  type="number" 
                  min="1" 
                  value={quantity} 
                  onChange={e => setQuantity(e.target.value)}
                  required 
                />
              </div>

              <div className="form-group">
                <label>Priorité *</label>
                <select value={priority} onChange={e => setPriority(e.target.value)}>
                  <option value="low">Faible (Stock tampon)</option>
                  <option value="medium">Moyenne (Besoin hebdomadaire)</option>
                  <option value="high">Haute (Ligne ralentie)</option>
                  <option value="urgent">Urgente (Rupture / Ligne arrêtée)</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label>Date limite de livraison *</label>
              <input 
                type="date" 
                value={requiredDate} 
                onChange={e => setRequiredDate(e.target.value)}
                required 
              />
            </div>

            <div className="form-group">
              <label>Remarques / Commentaire</label>
              <textarea 
                rows="3" 
                placeholder="Spécifiez la couleur, l'usage, ou toute autre consigne utile..." 
                value={notes}
                onChange={e => setNotes(e.target.value)}
              ></textarea>
            </div>

            <button type="submit" className="btn btn-primary" style={{ alignSelf: 'flex-start' }}>
              <Send size={16} />
              Soumettre la Demande
            </button>
          </form>
        </div>

        {/* List of active/past requests */}
        <div className="panel-card">
          <div className="panel-header">
            <h3 className="panel-title">
              <FileText size={18} className="text-secondary" />
              Suivi en Temps Réel de vos Demandes
            </h3>
          </div>

          <div className="table-responsive">
            {atelierRequests.length === 0 ? (
              <div className="empty-state">
                <span>Aucune demande créée pour le moment.</span>
              </div>
            ) : (
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>Code</th>
                    <th>Matériel</th>
                    <th>Quantité</th>
                    <th>Échéance</th>
                    <th>Statut</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {atelierRequests.map(req => {
                    const item = req.items[0];
                    return (
                      <tr key={req.id}>
                        <td style={{ fontWeight: 600 }}>{req.requestNumber}</td>
                        <td>
                          <div style={{ fontWeight: 500 }}>{item ? item.materialName : 'Inconnu'}</div>
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'capitalize' }}>
                            Prio: <span style={{ fontWeight: 600 }}>{req.priority}</span>
                          </span>
                        </td>
                        <td>
                          {item ? `${item.quantity} ${item.unit}` : '-'}
                        </td>
                        <td>
                          {new Date(req.requiredDate).toLocaleDateString('fr-FR')}
                        </td>
                        <td>
                          <span className={`badge ${getStatusBadgeClass(req.status)}`}>
                            {translateStatus(req.status)}
                          </span>
                        </td>
                        <td>
                          <button 
                            onClick={() => onViewRequestDetails(req)} 
                            className="btn btn-secondary btn-sm"
                          >
                            Consulter
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
