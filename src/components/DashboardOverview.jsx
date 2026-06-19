import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  AlertTriangle, 
  Clock, 
  CheckCircle, 
  TrendingUp, 
  ArrowUpRight,
  PackageCheck,
  AlertCircle
} from 'lucide-react';

export default function DashboardOverview({ setActiveView, onViewRequestDetails, onViewMaterialDetails }) {
  const { materials, requests, supplierOrders, currentRole } = useApp();

  // Compute metrics
  const criticalStockCount = materials.filter(m => m.currentStock <= m.minimumStock).length;
  const lowStockCount = materials.filter(m => m.currentStock <= m.reorderPoint && m.currentStock > m.minimumStock).length;
  
  const pendingRequestsCount = requests.filter(r => r.status === 'pending').length;
  const activeSupplierOrdersCount = supplierOrders.filter(o => ['pending', 'confirmed', 'shipped'].includes(o.status)).length;
  
  // Find low stock items
  const lowStockMaterials = materials.filter(m => m.currentStock <= m.reorderPoint);

  // Recent requests limit to 4
  const recentRequests = requests.slice(0, 4);

  // Status helpers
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
    <div>
      {/* Welcome Hero Banner */}
      <div className="welcome-hero">
        <h2 className="welcome-title">Bienvenue sur MEGASTOCK</h2>
        <p className="welcome-desc">
          Votre outil de gestion de stock simplifié et performant pour le CIAT. Suivez vos niveaux de stock, effectuez des demandes et gérez vos approvisionnements en temps réel.
        </p>
      </div>

      {/* Metrics Row */}
      <div className="metrics-grid">
        <div className="metric-card">
          <div className="metric-icon-wrapper danger">
            <AlertCircle size={24} />
          </div>
          <div className="metric-details">
            <span className="metric-label">Stock Critique</span>
            <span className="metric-value">{criticalStockCount}</span>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-icon-wrapper warning">
            <AlertTriangle size={24} />
          </div>
          <div className="metric-details">
            <span className="metric-label">Stock Faible</span>
            <span className="metric-value">{lowStockCount}</span>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-icon-wrapper primary">
            <Clock size={24} />
          </div>
          <div className="metric-details">
            <span className="metric-label">Demandes en Attente</span>
            <span className="metric-value">{pendingRequestsCount}</span>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-icon-wrapper success">
            <PackageCheck size={24} />
          </div>
          <div className="metric-details">
            <span className="metric-label">Commandes Fournisseur</span>
            <span className="metric-value">{activeSupplierOrdersCount}</span>
          </div>
        </div>
      </div>

      {/* Dashboard Split Sections */}
      <div className="dashboard-grid">
        {/* Recent stock requests */}
        <div className="panel-card">
          <div className="panel-header">
            <h3 className="panel-title">
              <Clock size={18} className="text-secondary" />
              Demandes de Stock Récentes
            </h3>
            {currentRole === 'atelier' && (
              <button onClick={() => setActiveView('atelier')} className="btn btn-primary btn-sm">
                Nouvelle Demande
                <ArrowUpRight size={14} />
              </button>
            )}
            {currentRole === 'magasinier' && (
              <button onClick={() => setActiveView('magasinier-requests')} className="btn btn-secondary btn-sm">
                Voir toutes
              </button>
            )}
          </div>

          <div className="table-responsive">
            {recentRequests.length === 0 ? (
              <div className="empty-state">
                <span>Aucune demande récente.</span>
              </div>
            ) : (
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>N° Demande</th>
                    <th>Atelier</th>
                    <th>Date</th>
                    <th>Priorité</th>
                    <th>Statut</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {recentRequests.map(req => (
                    <tr key={req.id}>
                      <td style={{ fontWeight: 600 }}>{req.requestNumber}</td>
                      <td>{req.atelierName}</td>
                      <td>{new Date(req.requestDate).toLocaleDateString('fr-FR')}</td>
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
                        <button 
                          onClick={() => onViewRequestDetails(req)} 
                          className="btn btn-secondary btn-sm"
                        >
                          Détails
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Stock alerts panel */}
        <div className="panel-card">
          <div className="panel-header">
            <h3 className="panel-title">
              <AlertTriangle size={18} className="text-danger" />
              Alertes d'Inventaire
            </h3>
            {(currentRole === 'magasinier' || currentRole === 'admin') && (
              <button onClick={() => setActiveView('magasinier-inventory')} className="btn btn-secondary btn-sm">
                Gérer
              </button>
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {lowStockMaterials.length === 0 ? (
              <div className="empty-state" style={{ padding: '20px' }}>
                <CheckCircle size={28} style={{ color: 'var(--success)' }} />
                <span style={{ fontSize: '0.9rem', marginTop: '6px' }}>Niveaux de stock nominaux.</span>
              </div>
            ) : (
              lowStockMaterials.slice(0, 5).map(mat => {
                const isCritical = mat.currentStock <= mat.minimumStock;
                const percent = Math.min(100, Math.round((mat.currentStock / mat.maximumStock) * 100));
                
                return (
                  <div 
                    key={mat.id} 
                    style={{ 
                      padding: '12px 14px', 
                      borderRadius: 'var(--radius-sm)', 
                      border: `1px solid ${isCritical ? 'var(--danger-border)' : 'var(--warning-border)'}`,
                      backgroundColor: isCritical ? 'var(--danger-bg)' : 'var(--warning-bg)'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '4px' }}>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '0.9rem', cursor: 'pointer' }} onClick={() => onViewMaterialDetails(mat)}>
                          {mat.name}
                        </div>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                          Code: {mat.code}
                        </span>
                      </div>
                      <span 
                        className={`badge ${isCritical ? 'badge-rejected' : 'badge-pending'}`} 
                        style={{ fontSize: '0.7rem', padding: '2px 8px' }}
                      >
                        {isCritical ? 'Critique' : 'Faible'}
                      </span>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '8px', fontSize: '0.8rem' }}>
                      <span>Stock: <strong>{mat.currentStock} {mat.unit}</strong></span>
                      <span style={{ color: 'var(--text-secondary)' }}>Seuil: {mat.reorderPoint} {mat.unit}</span>
                    </div>

                    <div className="stock-bar-container">
                      <div 
                        className={`stock-bar-fill ${isCritical ? 'stock-fill-critical' : 'stock-fill-warning'}`}
                        style={{ width: `${percent}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
