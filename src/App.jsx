import React, { useState, useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import Sidebar from './components/Sidebar';
import DashboardOverview from './components/DashboardOverview';
import AtelierPanel from './components/AtelierPanel';
import MagasinierPanel from './components/MagasinierPanel';
import FournisseurPanel from './components/FournisseurPanel';
import AdminPanel from './components/AdminPanel';
import Auth from './components/Auth';
import { 
  Sun, 
  Moon, 
  Bell, 
  X, 
  Menu, 
  AlertCircle, 
  Clock, 
  Check, 
  Info,
  MapPin,
  Calendar,
  DollarSign
} from 'lucide-react';

function MainLayout() {
  const { 
    currentRole, 
    isDarkMode, 
    setIsDarkMode, 
    notifications, 
    markAllNotificationsAsRead, 
    clearNotification,
    suppliers,
    session,
    profile,
    loading
  } = useApp();

  const [activeView, setActiveView] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  
  // Modal states
  const [viewingRequest, setViewingRequest] = useState(null);
  const [viewingMaterial, setViewingMaterial] = useState(null);

  // When the role changes (due to a login or role change), reset active view
  useEffect(() => {
    setActiveView('dashboard');
  }, [currentRole]);

  const getPageTitle = () => {
    switch (activeView) {
      case 'dashboard': return 'Tableau de bord';
      case 'atelier': return 'Gestion des Demandes de Stock';
      case 'magasinier-requests': return 'Workflow d\'Approbation';
      case 'magasinier-inventory': return 'Gestion de l\'Inventaire';
      case 'magasinier-suppliers': return 'Suivi Approvisionnements';
      case 'admin-panel': return 'Administration Système';
      default: return 'MEGASTOCK';
    }
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'critical': return <AlertCircle size={16} />;
      case 'warning': return <AlertCircle size={16} />;
      case 'success': return <Check size={16} />;
      default: return <Info size={16} />;
    }
  };

  const getTimelineDotColor = (action) => {
    switch (action) {
      case 'submitted': return 'warning';
      case 'approved': return 'primary';
      case 'rejected': return 'danger';
      case 'completed': return 'success';
      default: return '';
    }
  };

  const getTimelineActionLabel = (action) => {
    switch (action) {
      case 'submitted': return 'Soumise par l\'atelier';
      case 'approved': return 'Approuvée par le magasin';
      case 'rejected': return 'Rejetée par le magasin';
      case 'completed': return 'Livrée & Clôturée';
      default: return action;
    }
  };

  const translateRole = (role) => {
    switch (role) {
      case 'atelier': return 'Chef d\'Atelier';
      case 'magasinier': return 'Magasinier';
      case 'fournisseur': return 'Fournisseur';
      case 'admin': return 'Administrateur';
      default: return role;
    }
  };

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        minHeight: '100vh',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#0b0f19',
        color: '#f8fafc'
      }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
          <div style={{
            width: '40px',
            height: '40px',
            border: '3px solid var(--border-color)',
            borderTopColor: 'var(--primary)',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite'
          }}></div>
          <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Chargement de MEGASTOCK...</span>
          <style>{`
            @keyframes spin {
              to { transform: rotate(360deg); }
            }
          `}</style>
        </div>
      </div>
    );
  }

  if (!session) {
    return <Auth />;
  }

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="app-container">
      {/* Sidebar Navigation */}
      <Sidebar 
        activeView={activeView} 
        setActiveView={setActiveView} 
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
      />

      <div className="main-content">
        {/* Header Bar */}
        <header className="app-header">
          <div className="header-left">
            <button 
              className="mobile-toggle" 
              onClick={() => setSidebarOpen(!sidebarOpen)}
            >
              <Menu size={20} />
            </button>
            <h1 className="page-title">{getPageTitle()}</h1>
          </div>

          <div className="header-right">
            {/* Display logged in structure & role */}
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              backgroundColor: 'var(--bg-tertiary)', 
              border: '1px solid var(--border-color)', 
              borderRadius: '20px', 
              padding: '6px 14px', 
              fontSize: '0.85rem', 
              fontWeight: 500, 
              color: 'var(--text-secondary)',
              gap: 8
            }}>
              <span>Atelier/Poste : <strong>{profile?.details || 'Dépôt principal'}</strong></span>
              <span style={{ color: 'var(--border-color)' }}>|</span>
              <span className={`badge ${
                profile?.role === 'admin' ? 'badge-rejected' : 
                profile?.role === 'magasinier' ? 'badge-approved' : 
                profile?.role === 'fournisseur' ? 'badge-shipped' : 'badge-pending'
              }`} style={{ textTransform: 'capitalize', padding: '2px 8px', fontSize: '0.7rem' }}>
                {translateRole(profile?.role)}
              </span>
            </div>

            {/* Dark Mode Switcher */}
            <button 
              className="icon-btn" 
              onClick={() => setIsDarkMode(!isDarkMode)}
              title="Changer de thème"
            >
              {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            {/* Notifications Bell */}
            <button 
              className="icon-btn" 
              onClick={() => {
                setShowNotifications(!showNotifications);
                if (!showNotifications) {
                  markAllNotificationsAsRead();
                }
              }}
              title="Notifications"
            >
              <Bell size={18} />
              {unreadCount > 0 && <span className="notification-badge">{unreadCount}</span>}
            </button>

            {/* Notifications Panel Drawer */}
            {showNotifications && (
              <div className="notifications-panel">
                <div className="notif-header">
                  <h4>Notifications</h4>
                  <button 
                    onClick={() => setShowNotifications(false)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }}
                  >
                    <X size={16} />
                  </button>
                </div>
                <div className="notif-list">
                  {notifications.length === 0 ? (
                    <div className="empty-state" style={{ padding: '20px' }}>
                      <span style={{ fontSize: '0.85rem' }}>Aucune notification</span>
                    </div>
                  ) : (
                    notifications.map(notif => (
                      <div 
                        key={notif.id} 
                        className={`notif-item ${notif.read ? '' : 'unread'}`}
                      >
                        <div className={`notif-item-icon ${notif.type}`}>
                          {getNotificationIcon(notif.type)}
                        </div>
                        <div className="notif-details">
                          <span className="notif-title">{notif.title}</span>
                          <span className="notif-message">{notif.message}</span>
                          <span className="notif-time">
                            {new Date(notif.timestamp).toLocaleTimeString('fr-FR', {hour: '2-digit', minute:'2-digit'})}
                          </span>
                        </div>
                        <button 
                          onClick={() => clearNotification(notif.id)}
                          style={{ 
                            marginLeft: 'auto', 
                            background: 'none', 
                            border: 'none', 
                            cursor: 'pointer',
                            color: 'var(--text-muted)',
                            alignSelf: 'flex-start'
                          }}
                        >
                          <X size={12} />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </header>

        {/* Content Body */}
        <main className="content-body">
          {activeView === 'dashboard' && (
            <DashboardOverview 
              setActiveView={setActiveView}
              onViewRequestDetails={setViewingRequest}
              onViewMaterialDetails={setViewingMaterial}
            />
          )}

          {activeView === 'atelier' && (
            <AtelierPanel 
              onViewRequestDetails={setViewingRequest}
            />
          )}

          {activeView === 'magasinier-requests' && (
            <MagasinierPanel 
              initialTab="requests"
              onViewRequestDetails={setViewingRequest}
              onViewMaterialDetails={setViewingMaterial}
            />
          )}

          {activeView === 'magasinier-inventory' && (
            <MagasinierPanel 
              initialTab="inventory"
              onViewRequestDetails={setViewingRequest}
              onViewMaterialDetails={setViewingMaterial}
            />
          )}

          {activeView === 'magasinier-suppliers' && (
            <MagasinierPanel 
              initialTab="orders"
              onViewRequestDetails={setViewingRequest}
              onViewMaterialDetails={setViewingMaterial}
            />
          )}

          {activeView === 'admin-panel' && (
            <AdminPanel 
              onViewMaterialDetails={setViewingMaterial}
            />
          )}
        </main>
      </div>

      {/* --- STOCK REQUEST DETAIL MODAL --- */}
      {viewingRequest && (
        <div className="modal-overlay" onClick={() => setViewingRequest(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 style={{ fontWeight: 600 }}>Détail Demande {viewingRequest.requestNumber}</h3>
              <button 
                onClick={() => setViewingRequest(null)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }}
              >
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div className="detail-row">
                <span className="detail-label">Atelier Émetteur:</span>
                <span className="detail-value">{viewingRequest.atelierName}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Date de Création:</span>
                <span className="detail-value">{new Date(viewingRequest.requestDate).toLocaleString('fr-FR')}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Date Limite Requise:</span>
                <span className="detail-value" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <Calendar size={14} className="text-secondary" />
                  {new Date(viewingRequest.requiredDate).toLocaleDateString('fr-FR')}
                </span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Priorité de Traitement:</span>
                <span className="detail-value">
                  <span className={`badge badge-priority-${viewingRequest.priority}`}>
                    {viewingRequest.priority}
                  </span>
                </span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Statut Actuel:</span>
                <span className="detail-value">
                  <span className={`badge ${
                    viewingRequest.status === 'pending' ? 'badge-pending' : 
                    viewingRequest.status === 'approved' ? 'badge-approved' : 
                    viewingRequest.status === 'rejected' ? 'badge-rejected' : 'badge-completed'
                  }`}>
                    {viewingRequest.status}
                  </span>
                </span>
              </div>
              
              <div style={{ marginTop: 20, marginBottom: 10, fontWeight: 600 }}>Articles Demandés:</div>
              <div className="table-responsive" style={{ border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)' }}>
                <table className="custom-table" style={{ fontSize: '0.85rem' }}>
                  <thead style={{ backgroundColor: 'var(--bg-tertiary)' }}>
                    <tr>
                      <th style={{ padding: '8px 12px' }}>Désignation</th>
                      <th style={{ padding: '8px 12px' }}>Quantité Demandée</th>
                    </tr>
                  </thead>
                  <tbody>
                    {viewingRequest.items.map((item, index) => (
                      <tr key={index}>
                        <td style={{ padding: '8px 12px', fontWeight: 500 }}>{item.materialName}</td>
                        <td style={{ padding: '8px 12px', fontWeight: 600 }}>{item.quantity} {item.unit}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {viewingRequest.notes && (
                <div style={{ marginTop: 20, padding: 14, backgroundColor: 'var(--bg-tertiary)', borderRadius: 'var(--radius-sm)' }}>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 500 }}>Notes de l'Atelier:</div>
                  <div style={{ fontSize: '0.9rem', marginTop: 4, fontStyle: 'italic' }}>"{viewingRequest.notes}"</div>
                </div>
              )}

              {/* Workflow timeline history tracking */}
              <div style={{ marginTop: 24, fontWeight: 600 }}>Historique de Validation / Statut:</div>
              <div className="timeline">
                {viewingRequest.approvalHistory?.map((step, index) => (
                  <div className="timeline-item" key={index}>
                    <div className="timeline-dot-wrapper">
                      <div className={`timeline-dot ${getTimelineDotColor(step.action)}`}></div>
                      <div className="timeline-line"></div>
                    </div>
                    <div className="timeline-content">
                      <div className="timeline-header">
                        <span className="timeline-user">{step.userName}</span>
                        <span className="timeline-time">
                          {new Date(step.timestamp).toLocaleString('fr-FR')}
                        </span>
                      </div>
                      <div className="timeline-action">
                        {getTimelineActionLabel(step.action)}
                      </div>
                      {step.comments && (
                        <div className="timeline-comments">
                          "{step.comments}"
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setViewingRequest(null)}>Fermer</button>
            </div>
          </div>
        </div>
      )}

      {/* --- MATERIAL CATALOGUE DETAIL MODAL --- */}
      {viewingMaterial && (
        <div className="modal-overlay" onClick={() => setViewingMaterial(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 style={{ fontWeight: 600 }}>Fiche Matériel - {viewingMaterial.code}</h3>
              <button 
                onClick={() => setViewingMaterial(null)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }}
              >
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <h4 style={{ fontWeight: 700, fontSize: '1.2rem', marginBottom: 6 }}>{viewingMaterial.name}</h4>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: 20 }}>
                {viewingMaterial.description}
              </p>

              {/* Stock gauge indicator */}
              <div style={{ marginBottom: 24, padding: 16, border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: '0.9rem' }}>
                  <span>Niveau de Stock:</span>
                  <strong>{viewingMaterial.currentStock} / {viewingMaterial.maximumStock} {viewingMaterial.unit}</strong>
                </div>

                <div className="stock-bar-container" style={{ height: 12 }}>
                  <div 
                    className={`stock-bar-fill ${
                      viewingMaterial.currentStock <= viewingMaterial.minimumStock ? 'stock-fill-critical' :
                      viewingMaterial.currentStock <= viewingMaterial.reorderPoint ? 'stock-fill-warning' : 'stock-fill-normal'
                    }`}
                    style={{ width: `${Math.min(100, Math.round((viewingMaterial.currentStock / viewingMaterial.maximumStock) * 100))}%` }}
                  ></div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8, fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                  <span>Seuil Critique: {viewingMaterial.minimumStock} {viewingMaterial.unit}</span>
                  <span>Seuil Réapprovisionnement: {viewingMaterial.reorderPoint} {viewingMaterial.unit}</span>
                </div>
              </div>

              {/* Location details */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>
                <div style={{ padding: 12, backgroundColor: 'var(--bg-tertiary)', borderRadius: 'var(--radius-sm)' }}>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 500, display: 'flex', alignItems: 'center', gap: 4, marginBottom: 4 }}>
                    <MapPin size={12} />
                    Localisation Stock
                  </div>
                  <div style={{ fontSize: '0.9rem', fontWeight: 600 }}>
                    {viewingMaterial.location?.warehouse || 'Non définie'}
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                    Allée {viewingMaterial.location?.aisle || '-'} • Étagère {viewingMaterial.location?.shelf || '-'} • Bac {viewingMaterial.location?.bin || '-'}
                  </div>
                </div>

                <div style={{ padding: 12, backgroundColor: 'var(--bg-tertiary)', borderRadius: 'var(--radius-sm)' }}>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 500, display: 'flex', alignItems: 'center', gap: 4, marginBottom: 4 }}>
                    <DollarSign size={12} />
                    Prix & Valeur
                  </div>
                  <div style={{ fontSize: '0.9rem', fontWeight: 600 }}>
                    {viewingMaterial.unitCost?.amount?.toFixed(2) || '0.00'} {viewingMaterial.unitCost?.currency || 'EUR'} / {viewingMaterial.unit}
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                    Valeur stock: {((viewingMaterial.currentStock || 0) * (viewingMaterial.unitCost?.amount || 0)).toFixed(2)} {viewingMaterial.unitCost?.currency || 'EUR'}
                  </div>
                </div>
              </div>

              {/* Assigned Supplier details */}
              <div style={{ marginTop: 16 }}>
                <div style={{ fontWeight: 600, marginBottom: 8 }}>Fournisseur Référencé:</div>
                {(() => {
                  const sup = suppliers.find(s => s.id === viewingMaterial.supplierId);
                  if (!sup) return <span style={{ fontStyle: 'italic', fontSize: '0.9rem' }}>Aucun fournisseur associé.</span>;
                  return (
                    <div style={{ padding: 14, border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)' }}>
                      <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>{sup.name}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: 2 }}>{sup.category}</div>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 8, fontSize: '0.8rem' }}>
                        <div>Email: {sup.email}</div>
                        <div>Tél: {sup.phone}</div>
                      </div>
                    </div>
                  );
                })()}
              </div>

            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setViewingMaterial(null)}>Fermer</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <MainLayout />
    </AppProvider>
  );
}
