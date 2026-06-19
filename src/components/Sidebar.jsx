import React from 'react';
import { useApp } from '../context/AppContext';
import { 
  LayoutDashboard, 
  FileText, 
  Package, 
  Truck, 
  Settings, 
  FolderTree,
  LogOut
} from 'lucide-react';

export default function Sidebar({ activeView, setActiveView, sidebarOpen, setSidebarOpen }) {
  const { currentRole, profile, logout } = useApp();

  const getRoleName = () => {
    if (profile) {
      switch (profile.role) {
        case 'atelier': return 'Chef d\'Atelier';
        case 'magasinier': return 'Magasinier';
        case 'fournisseur': return 'Fournisseur';
        case 'admin': return 'Administrateur';
        default: return 'Utilisateur';
      }
    }
    return 'Utilisateur';
  };

  const getAvatarInitials = () => {
    if (profile && profile.name) {
      const parts = profile.name.split(' ');
      if (parts.length >= 2) {
        return (parts[0][0] + parts[1][0]).toUpperCase();
      }
      return profile.name.substring(0, 2).toUpperCase();
    }
    return 'US';
  };

  const navItems = [
    { id: 'dashboard', label: 'Tableau de bord', icon: LayoutDashboard, roles: ['atelier', 'magasinier', 'fournisseur', 'admin'] },
    { id: 'atelier', label: 'Espace Atelier', icon: FolderTree, roles: ['atelier'] },
    { id: 'magasinier-requests', label: 'Demandes Reçues', icon: FileText, roles: ['magasinier'] },
    { id: 'magasinier-inventory', label: 'Inventaire', icon: Package, roles: ['magasinier', 'admin'] },
    { id: 'magasinier-suppliers', label: 'Commandes Fournisseurs', icon: Truck, roles: ['magasinier', 'fournisseur'] },
    { id: 'admin-panel', label: 'Administration', icon: Settings, roles: ['admin'] },
  ];

  const filteredNavItems = navItems.filter(item => item.roles.includes(currentRole));

  return (
    <aside className={`app-sidebar ${sidebarOpen ? 'open' : ''}`}>
      <div className="sidebar-logo">
        <div className="logo-icon">
          <Package size={20} />
        </div>
        <span className="logo-text">MEGASTOCK</span>
      </div>

      <nav className="sidebar-nav">
        {filteredNavItems.map(item => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => {
                setActiveView(item.id);
                setSidebarOpen(false); // Close sidebar on mobile
              }}
              className={`nav-link ${activeView === item.id ? 'active' : ''}`}
            >
              <Icon size={18} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="sidebar-footer" style={{ display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'stretch' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div className="user-avatar">
            {getAvatarInitials()}
          </div>
          <div className="user-info" style={{ flex: 1, minWidth: 0 }}>
            <span className="user-name" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', display: 'block' }}>
              {profile ? profile.name : 'Chargement...'}
            </span>
            <span className="user-role" style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
              {getRoleName()}
            </span>
          </div>
        </div>
        
        <button 
          onClick={logout}
          className="btn btn-secondary btn-sm"
          style={{ width: '100%', justifyContent: 'center', gap: 6, fontSize: '0.8rem' }}
        >
          <LogOut size={12} />
          Se Déconnecter
        </button>
      </div>
    </aside>
  );
}
