import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  FileText, 
  Package, 
  Truck, 
  Check, 
  X, 
  AlertTriangle, 
  ShoppingBag, 
  Plus, 
  Eye,
  MapPin
} from 'lucide-react';

export default function MagasinierPanel({ 
  initialTab = 'requests', 
  onViewRequestDetails, 
  onViewMaterialDetails 
}) {
  const { 
    requests, 
    materials, 
    suppliers, 
    supplierOrders, 
    processStockRequest, 
    createSupplierOrder 
  } = useApp();

  const [activeTab, setActiveTab] = useState(initialTab);
  
  // States for processing request comments
  const [commentInput, setCommentInput] = useState({});
  
  // States for Supplier Order Form
  const [selectedMaterialId, setSelectedMaterialId] = useState('');
  const [selectedSupplierId, setSelectedSupplierId] = useState('');
  const [orderQuantity, setOrderQuantity] = useState(10);
  const [expectedDelivery, setExpectedDelivery] = useState('');
  const [showOrderForm, setShowOrderForm] = useState(false);
  const [poSuccess, setPoSuccess] = useState('');

  // Handle Order Submit
  const handleOrderSubmit = (e) => {
    e.preventDefault();
    if (!selectedMaterialId || !selectedSupplierId || !orderQuantity || !expectedDelivery) {
      alert('Veuillez remplir tous les champs du bon de commande.');
      return;
    }

    createSupplierOrder({
      materialId: selectedMaterialId,
      supplierId: selectedSupplierId,
      quantity: Number(orderQuantity),
      expectedDelivery
    });

    setSelectedMaterialId('');
    setSelectedSupplierId('');
    setOrderQuantity(10);
    setExpectedDelivery('');
    setShowOrderForm(false);
    
    setPoSuccess('Bon de commande généré et envoyé au fournisseur !');
    setTimeout(() => setPoSuccess(''), 4000);
  };

  // Quick Action to open Order Form from a material
  const openOrderFormForMaterial = (mat) => {
    setSelectedMaterialId(mat.id);
    setSelectedSupplierId(mat.supplierId || (suppliers[0] ? suppliers[0].id : ''));
    setOrderQuantity(mat.reorderPoint > 0 ? (mat.maximumStock - mat.currentStock) : 50);
    setActiveTab('orders');
    setShowOrderForm(true);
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
      case 'shipped': return 'badge-shipped';
      case 'delivered': return 'badge-delivered';
      default: return 'badge-priority-low';
    }
  };

  const translateStatus = (status) => {
    switch (status) {
      case 'pending': return 'En attente';
      case 'approved': return 'Approuvé';
      case 'rejected': return 'Rejeté';
      case 'completed': return 'Livré / Clôturé';
      case 'shipped': return 'En transit / Expédié';
      case 'delivered': return 'Livré au dépôt';
      default: return status;
    }
  };

  const getCategoryLabel = (cat) => {
    switch (cat) {
      case 'raw_material': return 'Matière Première';
      case 'consumable': return 'Consommable';
      case 'tool': return 'Outil / Équipement';
      default: return cat;
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Tabs */}
      <div className="tabs-container">
        <button 
          className={`tab-btn ${activeTab === 'requests' ? 'active' : ''}`}
          onClick={() => setActiveTab('requests')}
        >
          <FileText size={16} style={{ marginRight: 6, verticalAlign: 'middle' }} />
          Demandes Ateliers ({requests.filter(r => ['pending', 'approved'].includes(r.status)).length})
        </button>
        <button 
          className={`tab-btn ${activeTab === 'inventory' ? 'active' : ''}`}
          onClick={() => setActiveTab('inventory')}
        >
          <Package size={16} style={{ marginRight: 6, verticalAlign: 'middle' }} />
          Inventaire & Seuil ({materials.filter(m => m.currentStock <= m.reorderPoint).length} Alertes)
        </button>
        <button 
          className={`tab-btn ${activeTab === 'orders' ? 'active' : ''}`}
          onClick={() => setActiveTab('orders')}
        >
          <Truck size={16} style={{ marginRight: 6, verticalAlign: 'middle' }} />
          Commandes Fournisseurs
        </button>
      </div>

      {poSuccess && (
        <div style={{ 
          backgroundColor: 'var(--success-bg)', 
          color: 'var(--success)', 
          border: '1px solid var(--success-border)',
          padding: '12px 16px',
          borderRadius: 'var(--radius-sm)',
          fontSize: '0.9rem',
          fontWeight: 500
        }}>
          {poSuccess}
        </div>
      )}

      {/* TABS CONTENT */}
      {activeTab === 'requests' && (
        <div className="panel-card">
          <div className="panel-header">
            <h3 className="panel-title">Workflow d'Approbation des Demandes Ateliers</h3>
          </div>

          <div className="table-responsive">
            {requests.length === 0 ? (
              <div className="empty-state">
                <span>Aucune demande soumise.</span>
              </div>
            ) : (
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>Code</th>
                    <th>Atelier</th>
                    <th>Matériel Requis</th>
                    <th>Quantité</th>
                    <th>Priorité</th>
                    <th>Statut Actuel</th>
                    <th>Validation / Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {requests.map(req => {
                    const item = req.items[0];
                    const isPending = req.status === 'pending';
                    const isApproved = req.status === 'approved';
                    
                    return (
                      <tr key={req.id}>
                        <td style={{ fontWeight: 600 }}>{req.requestNumber}</td>
                        <td>
                          <div>{req.atelierName}</div>
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                            Date: {new Date(req.requestDate).toLocaleDateString('fr-FR')}
                          </span>
                        </td>
                        <td>
                          <div style={{ fontWeight: 500 }}>{item ? item.materialName : 'Inconnu'}</div>
                          {item && (
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                              Stock disponible: {materials.find(m => m.id === item.materialId)?.currentStock} {item.unit}
                            </span>
                          )}
                        </td>
                        <td style={{ fontWeight: 600 }}>
                          {item ? `${item.quantity} ${item.unit}` : '-'}
                        </td>
                        <td>
                          <span className={`badge ${getPriorityBadgeClass(req.priority)}`}>
                            {req.priority}
                          </span>
                        </td>
                        <td>
                          <span className={`badge ${getStatusBadgeClass(req.status)}`}>
                            {translateStatus(req.status)}
                          </span>
                        </td>
                        <td>
                          {isPending && (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, minWidth: '220px' }}>
                              <input 
                                type="text" 
                                placeholder="Commentaire d'approbation..." 
                                value={commentInput[req.id] || ''}
                                onChange={e => setCommentInput({...commentInput, [req.id]: e.target.value})}
                                style={{ padding: '4px 8px', fontSize: '0.8rem' }}
                              />
                              <div style={{ display: 'flex', gap: 6 }}>
                                <button 
                                  onClick={() => processStockRequest(req.id, 'approve', commentInput[req.id])}
                                  className="btn btn-success btn-sm btn-primary"
                                  style={{ flex: 1 }}
                                >
                                  <Check size={14} /> Approuver
                                </button>
                                <button 
                                  onClick={() => processStockRequest(req.id, 'reject', commentInput[req.id])}
                                  className="btn btn-danger btn-sm"
                                  style={{ flex: 1 }}
                                >
                                  <X size={14} /> Rejeter
                                </button>
                              </div>
                            </div>
                          )}

                          {isApproved && (
                            <button 
                              onClick={() => processStockRequest(req.id, 'complete', 'Matériel remis en main propre.')}
                              className="btn btn-primary btn-sm"
                            >
                              Confirmer la Livraison à l'Atelier
                            </button>
                          )}

                          {!isPending && !isApproved && (
                            <button 
                              onClick={() => onViewRequestDetails(req)} 
                              className="btn btn-secondary btn-sm"
                            >
                              <Eye size={14} style={{ marginRight: 4 }} />
                              Consulter Historique
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {activeTab === 'inventory' && (
        <div className="panel-card">
          <div className="panel-header">
            <h3 className="panel-title">Suivi des Niveaux de Stock</h3>
          </div>

          <div className="table-responsive">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Désignation</th>
                  <th>Catégorie</th>
                  <th>Stock Actuel</th>
                  <th>Stock Min. / Alerte</th>
                  <th>Localisation</th>
                  <th>Statut</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {materials.map(mat => {
                  const isLow = mat.currentStock <= mat.reorderPoint;
                  const isCritical = mat.currentStock <= mat.minimumStock;
                  
                  return (
                    <tr key={mat.id} style={{ 
                      backgroundColor: isCritical ? 'rgba(244, 63, 94, 0.02)' : isLow ? 'rgba(245, 158, 11, 0.02)' : '' 
                    }}>
                      <td style={{ fontWeight: 600, fontFamily: 'monospace' }}>{mat.code}</td>
                      <td>
                        <div style={{ fontWeight: 500, cursor: 'pointer' }} onClick={() => onViewMaterialDetails(mat)}>
                          {mat.name}
                        </div>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                          {mat.description.substring(0, 50)}...
                        </span>
                      </td>
                      <td>{getCategoryLabel(mat.category)}</td>
                      <td style={{ fontWeight: 700 }}>
                        <span style={{ color: isCritical ? 'var(--danger)' : isLow ? 'var(--warning)' : 'inherit' }}>
                          {mat.currentStock} {mat.unit}
                        </span>
                      </td>
                      <td>
                        {mat.minimumStock} {mat.unit} / {mat.reorderPoint} {mat.unit}
                      </td>
                      <td>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                          <MapPin size={12} />
                          {mat.location.warehouse} (Allée {mat.location.aisle})
                        </span>
                      </td>
                      <td>
                        {isCritical ? (
                          <span className="badge badge-rejected">Critique</span>
                        ) : isLow ? (
                          <span className="badge badge-pending">Bas</span>
                        ) : (
                          <span className="badge badge-completed">Correct</span>
                        )}
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button 
                            onClick={() => openOrderFormForMaterial(mat)}
                            className={`btn btn-sm ${isLow ? 'btn-primary' : 'btn-secondary'}`}
                          >
                            <ShoppingBag size={14} style={{ marginRight: 4 }} />
                            Commander
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'orders' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          
          {/* Collapse Form Button */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 600 }}>Bons de Commandes Fournisseurs</h3>
            <button 
              onClick={() => setShowOrderForm(!showOrderForm)} 
              className="btn btn-primary"
            >
              <Plus size={16} />
              {showOrderForm ? 'Masquer le Formulaire' : 'Créer un Bon de Commande'}
            </button>
          </div>

          {/* Supplier Order Form */}
          {showOrderForm && (
            <div className="panel-card" style={{ maxWidth: '700px', alignSelf: 'flex-start', width: '100%' }}>
              <div className="panel-header">
                <h4 style={{ fontWeight: 600 }}>Nouveau Bon de Commande (Purchase Order)</h4>
              </div>

              <form onSubmit={handleOrderSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div className="form-group">
                  <label>Matériel à Approvisionner *</label>
                  <select 
                    value={selectedMaterialId} 
                    onChange={e => {
                      setSelectedMaterialId(e.target.value);
                      const mat = materials.find(m => m.id === e.target.value);
                      if (mat && mat.supplierId) {
                        setSelectedSupplierId(mat.supplierId);
                        setOrderQuantity(mat.reorderPoint > 0 ? (mat.maximumStock - mat.currentStock) : 50);
                      }
                    }}
                    required
                  >
                    <option value="">-- Sélectionner l'article --</option>
                    {materials.map(mat => (
                      <option key={mat.id} value={mat.id}>
                        {mat.name} ({mat.code}) - En stock: {mat.currentStock} {mat.unit}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Fournisseur *</label>
                  <select 
                    value={selectedSupplierId} 
                    onChange={e => setSelectedSupplierId(e.target.value)}
                    required
                  >
                    <option value="">-- Sélectionner le fournisseur --</option>
                    {suppliers.map(sup => (
                      <option key={sup.id} value={sup.id}>
                        {sup.name} ({sup.category})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Quantité de réapprovisionnement *</label>
                    <input 
                      type="number" 
                      min="1" 
                      value={orderQuantity} 
                      onChange={e => setOrderQuantity(e.target.value)}
                      required 
                    />
                  </div>

                  <div className="form-group">
                    <label>Date de livraison estimée *</label>
                    <input 
                      type="date" 
                      value={expectedDelivery} 
                      onChange={e => setExpectedDelivery(e.target.value)}
                      required 
                    />
                  </div>
                </div>

                <button type="submit" className="btn btn-primary" style={{ alignSelf: 'flex-start' }}>
                  Émettre la Commande
                </button>
              </form>
            </div>
          )}

          {/* Supplier Orders List */}
          <div className="panel-card">
            <div className="table-responsive">
              {supplierOrders.length === 0 ? (
                <div className="empty-state">
                  <span>Aucun bon de commande fournisseur enregistré.</span>
                </div>
              ) : (
                <table className="custom-table">
                  <thead>
                    <tr>
                      <th>N° Commande</th>
                      <th>Fournisseur</th>
                      <th>Matériel</th>
                      <th>Quantité</th>
                      <th>Date d'Émission</th>
                      <th>Échéance de Livraison</th>
                      <th>Statut</th>
                    </tr>
                  </thead>
                  <tbody>
                    {supplierOrders.map(order => (
                      <tr key={order.id}>
                        <td style={{ fontWeight: 600 }}>{order.orderNumber}</td>
                        <td>{order.supplierName}</td>
                        <td>{order.materialName}</td>
                        <td style={{ fontWeight: 600 }}>{order.quantity} {order.unit}</td>
                        <td>{new Date(order.orderDate).toLocaleDateString('fr-FR')}</td>
                        <td>{new Date(order.expectedDelivery).toLocaleDateString('fr-FR')}</td>
                        <td>
                          <span className={`badge ${getStatusBadgeClass(order.status)}`}>
                            {translateStatus(order.status)}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>

        </div>
      )}
    </div>
  );
}
