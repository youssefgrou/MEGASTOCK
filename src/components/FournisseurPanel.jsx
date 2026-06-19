import React from 'react';
import { useApp } from '../context/AppContext';
import { Truck, CheckCircle, Package, AlertCircle } from 'lucide-react';

export default function FournisseurPanel() {
  const { supplierOrders, updateSupplierOrderStatus } = useApp();

  // Sort orders, showing pending/shipped ones first
  const activeOrders = supplierOrders;

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'pending': return 'badge-pending';
      case 'confirmed': return 'badge-approved';
      case 'shipped': return 'badge-shipped';
      case 'delivered': return 'badge-completed';
      default: return 'badge-priority-low';
    }
  };

  const translateStatus = (status) => {
    switch (status) {
      case 'pending': return 'En attente de confirmation';
      case 'confirmed': return 'Confirmé / En préparation';
      case 'shipped': return 'Expédié / En transit';
      case 'delivered': return 'Livré';
      default: return status;
    }
  };

  return (
    <div className="panel-card">
      <div className="panel-header">
        <h3 className="panel-title">
          <Truck size={18} className="text-secondary" />
          Portail Partenaire Fournisseur - Bons de Commandes Reçus
        </h3>
      </div>

      <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
        En tant que fournisseur, vous recevez les bons de commandes directement dans cet espace. Vous pouvez confirmer la réception, signaler l'expédition en transit, et enregistrer la livraison finale au dépôt MEGASTOCK.
      </p>

      <div className="table-responsive">
        {activeOrders.length === 0 ? (
          <div className="empty-state">
            <Package size={36} />
            <span>Aucune commande en cours pour vos établissements.</span>
          </div>
        ) : (
          <table className="custom-table">
            <thead>
              <tr>
                <th>N° Commande</th>
                <th>Client (Dépôt)</th>
                <th>Matériel commandé</th>
                <th>Quantité</th>
                <th>Échéance demandée</th>
                <th>Statut actuel</th>
                <th>Mettre à jour le statut</th>
              </tr>
            </thead>
            <tbody>
              {activeOrders.map(order => (
                <tr key={order.id}>
                  <td style={{ fontWeight: 600 }}>{order.orderNumber}</td>
                  <td>
                    <strong>MEGASTOCK Dépôt CIAT</strong>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                      Émis le: {new Date(order.orderDate).toLocaleDateString('fr-FR')}
                    </div>
                  </td>
                  <td>
                    <strong>{order.materialName}</strong>
                  </td>
                  <td style={{ fontWeight: 600 }}>{order.quantity} {order.unit}</td>
                  <td>{new Date(order.expectedDelivery).toLocaleDateString('fr-FR')}</td>
                  <td>
                    <span className={`badge ${getStatusBadgeClass(order.status)}`}>
                      {translateStatus(order.status)}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      {order.status === 'pending' && (
                        <button 
                          onClick={() => updateSupplierOrderStatus(order.id, 'confirmed')}
                          className="btn btn-secondary btn-sm"
                        >
                          Confirmer
                        </button>
                      )}

                      {(order.status === 'pending' || order.status === 'confirmed') && (
                        <button 
                          onClick={() => updateSupplierOrderStatus(order.id, 'shipped')}
                          className="btn btn-primary btn-sm"
                        >
                          <Truck size={12} style={{ marginRight: 4 }} />
                          Marquer Expédié
                        </button>
                      )}

                      {order.status === 'shipped' && (
                        <button 
                          onClick={() => updateSupplierOrderStatus(order.id, 'delivered')}
                          className="btn btn-success btn-sm btn-primary"
                        >
                          <CheckCircle size={12} style={{ marginRight: 4 }} />
                          Confirmer Livraison
                        </button>
                      )}

                      {order.status === 'delivered' && (
                        <span style={{ fontSize: '0.8rem', color: 'var(--success)', fontWeight: 500, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                          <CheckCircle size={14} />
                          Livré le {new Date(order.actualDelivery).toLocaleDateString('fr-FR')}
                        </span>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
