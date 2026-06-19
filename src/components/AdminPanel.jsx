import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Settings, 
  Plus, 
  RefreshCw, 
  FolderPlus, 
  Eye, 
  Users, 
  UserCheck, 
  Mail,
  Shield,
  UserPlus
} from 'lucide-react';

export default function AdminPanel({ onViewMaterialDetails }) {
  const { 
    materials, 
    suppliers, 
    addMaterial, 
    resetDatabase, 
    users, 
    updateUserRole 
  } = useApp();

  const [activeTab, setActiveTab] = useState('catalog');

  // New material states
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('raw_material');
  const [unit, setUnit] = useState('PC');
  const [currentStock, setCurrentStock] = useState(0);
  const [minimumStock, setMinimumStock] = useState(10);
  const [reorderPoint, setReorderPoint] = useState(20);
  const [maximumStock, setMaximumStock] = useState(100);
  const [unitCostAmount, setUnitCostAmount] = useState(5.00);
  const [warehouse, setWarehouse] = useState('Hangar A');
  const [aisle, setAisle] = useState('01');
  const [shelf, setShelf] = useState('A');
  const [bin, setBin] = useState('01');
  const [supplierId, setSupplierId] = useState('');

  const [showAddForm, setShowAddForm] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  // Handle material registration submit
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!code || !name || !supplierId) {
      alert('Veuillez remplir les champs obligatoires (Code, Nom, Fournisseur).');
      return;
    }

    addMaterial({
      code,
      name,
      description,
      category,
      unit,
      currentStock,
      minimumStock,
      reorderPoint,
      maximumStock,
      unitCostAmount,
      warehouse,
      aisle,
      shelf,
      bin,
      supplierId
    });

    // Reset Form
    setCode('');
    setName('');
    setDescription('');
    setCategory('raw_material');
    setUnit('PC');
    setCurrentStock(0);
    setMinimumStock(10);
    setReorderPoint(20);
    setMaximumStock(100);
    setUnitCostAmount(5.00);
    setWarehouse('Hangar A');
    setAisle('01');
    setShelf('A');
    setBin('01');
    setSupplierId('');
    setShowAddForm(false);

    setSuccessMsg('Nouveau matériel enregistré avec succès !');
    setTimeout(() => setSuccessMsg(''), 4000);
  };

  const handleReset = () => {
    if (window.confirm('Voulez-vous vraiment réinitialiser la base de données locale (localStorage) ? Toutes vos modifications seront effacées.')) {
      resetDatabase();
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

  const getRoleBadgeClass = (role) => {
    switch (role) {
      case 'admin': return 'badge-rejected'; // red
      case 'magasinier': return 'badge-approved'; // blue
      case 'fournisseur': return 'badge-shipped'; // violet/indigo
      case 'atelier': return 'badge-pending'; // amber
      default: return 'badge-priority-low';
    }
  };

  const translateRole = (role) => {
    switch (role) {
      case 'admin': return 'Administrateur';
      case 'magasinier': return 'Magasinier';
      case 'fournisseur': return 'Fournisseur';
      case 'atelier': return 'Chef d\'Atelier';
      default: return role;
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
      
      {/* Top action row */}
      <div style={{ display: 'flex', justifySelf: 'stretch', justifyContent: 'space-between', alignItems: 'center' }}>
        <h3 style={{ fontSize: '1.25rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8 }}>
          <Settings size={18} />
          Panneau de Configuration CIAT - MEGASTOCK
        </h3>
        <div style={{ display: 'flex', gap: 10 }}>
          {activeTab === 'catalog' && (
            <button 
              onClick={() => setShowAddForm(!showAddForm)} 
              className="btn btn-primary"
            >
              <Plus size={16} />
              {showAddForm ? 'Masquer Formulaire' : 'Enregistrer Matériel'}
            </button>
          )}
          <button 
            onClick={handleReset} 
            className="btn btn-danger"
          >
            <RefreshCw size={16} />
            Réinitialiser Base
          </button>
        </div>
      </div>

      {/* Admin Tabs */}
      <div className="tabs-container">
        <button 
          className={`tab-btn ${activeTab === 'catalog' ? 'active' : ''}`}
          onClick={() => setActiveTab('catalog')}
        >
          <Settings size={16} style={{ marginRight: 6, verticalAlign: 'middle' }} />
          Catalogue Matériaux
        </button>
        <button 
          className={`tab-btn ${activeTab === 'users' ? 'active' : ''}`}
          onClick={() => setActiveTab('users')}
        >
          <Users size={16} style={{ marginRight: 6, verticalAlign: 'middle' }} />
          Gestion des Rôles ({users?.length || 0})
        </button>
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

      {/* CATALOG TAB */}
      {activeTab === 'catalog' && (
        <>
          {/* Add form */}
          {showAddForm && (
            <div className="panel-card" style={{ maxWidth: '800px', width: '100%' }}>
              <div className="panel-header">
                <h4 style={{ fontWeight: 600 }}>Enregistrer un nouveau matériel dans le catalogue</h4>
              </div>

              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div className="form-row">
                  <div className="form-group">
                    <label>Code Matériel *</label>
                    <input 
                      type="text" 
                      placeholder="ex: MAT-COT-99" 
                      value={code} 
                      onChange={e => setCode(e.target.value)}
                      required 
                    />
                  </div>
                  <div className="form-group">
                    <label>Désignation / Nom *</label>
                    <input 
                      type="text" 
                      placeholder="ex: Fil nylon renforcé bleu" 
                      value={name} 
                      onChange={e => setName(e.target.value)}
                      required 
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Description</label>
                  <textarea 
                    rows="2" 
                    placeholder="Description détaillée du matériel..." 
                    value={description}
                    onChange={e => setDescription(e.target.value)}
                  ></textarea>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Catégorie *</label>
                    <select value={category} onChange={e => setCategory(e.target.value)}>
                      <option value="raw_material">Matière Première</option>
                      <option value="consumable">Consommable</option>
                      <option value="tool">Outil / Équipement</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Unité de mesure *</label>
                    <select value={unit} onChange={e => setUnit(e.target.value)}>
                      <option value="PC">Pièce (PC)</option>
                      <option value="KG">Kilogramme (KG)</option>
                      <option value="L">Litre (L)</option>
                      <option value="M">Mètre (M)</option>
                      <option value="PQ">Paquet / Bobine (PQ)</option>
                    </select>
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Stock Initial</label>
                    <input 
                      type="number" 
                      min="0"
                      value={currentStock} 
                      onChange={e => setCurrentStock(e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label>Prix Unitaire Moyen (EUR)</label>
                    <input 
                      type="number" 
                      step="0.01" 
                      min="0"
                      value={unitCostAmount} 
                      onChange={e => setUnitCostAmount(e.target.value)}
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Seuil Critique (Min) *</label>
                    <input 
                      type="number" 
                      min="0"
                      value={minimumStock} 
                      onChange={e => setMinimumStock(e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Point de Réapprovisionnement *</label>
                    <input 
                      type="number" 
                      min="0"
                      value={reorderPoint} 
                      onChange={e => setReorderPoint(e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Stock Maximum *</label>
                    <input 
                      type="number" 
                      min="0"
                      value={maximumStock} 
                      onChange={e => setMaximumStock(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Entrepôt de Stockage</label>
                    <input type="text" value={warehouse} onChange={e => setWarehouse(e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label>Allée</label>
                    <input type="text" value={aisle} onChange={e => setAisle(e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label>Étagère</label>
                    <input type="text" value={shelf} onChange={e => setShelf(e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label>Bac</label>
                    <input type="text" value={bin} onChange={e => setBin(e.target.value)} />
                  </div>
                </div>

                <div className="form-group">
                  <label>Fournisseur Attribué d'Origine *</label>
                  <select 
                    value={supplierId} 
                    onChange={e => setSupplierId(e.target.value)}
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

                <button type="submit" className="btn btn-primary" style={{ alignSelf: 'flex-start' }}>
                  Valider et Créer l'Article
                </button>
              </form>
            </div>
          )}

          {/* Catalog view list */}
          <div className="panel-card">
            <div className="panel-header">
              <h4 style={{ fontWeight: 600 }}>Catalogue Général des Matériaux</h4>
            </div>

            <div className="table-responsive">
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>Code</th>
                    <th>Désignation</th>
                    <th>Catégorie</th>
                    <th>Unités</th>
                    <th>Prix Unitaire</th>
                    <th>Fournisseur Référencé</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {materials.map(mat => {
                    const sup = suppliers.find(s => s.id === mat.supplierId);
                    return (
                      <tr key={mat.id}>
                        <td style={{ fontWeight: 600, fontFamily: 'monospace' }}>{mat.code}</td>
                        <td>
                          <strong>{mat.name}</strong>
                        </td>
                        <td>{getCategoryLabel(mat.category)}</td>
                        <td>{mat.unit}</td>
                        <td>{mat.unitCost.amount.toFixed(2)} {mat.unitCost.currency}</td>
                        <td>{sup ? sup.name : 'Non attribué'}</td>
                        <td>
                          <button 
                            onClick={() => onViewMaterialDetails(mat)} 
                            className="btn btn-secondary btn-sm"
                          >
                            <Eye size={12} style={{ marginRight: 4 }} />
                            Consulter Fiche
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* USER ROLES TAB */}
      {activeTab === 'users' && (
        <div className="panel-card">
          <div className="panel-header">
            <h4 style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}>
              <UserCheck size={18} className="text-secondary" />
              Droits d'Accès & Attribution des Rôles
            </h4>
          </div>

          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Configurez les rôles d'accès des collaborateurs. Les modifications prennent effet immédiatement. Un administrateur peut promouvoir ou rétrograder n'importe quel compte, ou assigner des profils au poste de <strong>Magasinier</strong> pour valider les flux d'entrées/sorties de stock.
          </p>

          <div className="table-responsive" style={{ marginTop: 12 }}>
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Collaborateur</th>
                  <th>Contact Email</th>
                  <th>Rôle Actuel</th>
                  <th>Affectation / Détails</th>
                  <th>Modifier le Rôle</th>
                </tr>
              </thead>
              <tbody>
                {users?.map(user => (
                  <tr key={user.id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{user.name}</div>
                    </td>
                    <td>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                        <Mail size={12} />
                        {user.email}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${getRoleBadgeClass(user.role)}`}>
                        {translateRole(user.role)}
                      </span>
                    </td>
                    <td>
                      <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                        {user.details}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <select 
                          value={user.role} 
                          onChange={(e) => updateUserRole(user.id, e.target.value)}
                          style={{ padding: '6px 12px', fontSize: '0.85rem', minWidth: '150px' }}
                        >
                          <option value="atelier">Chef d'Atelier (Atelier)</option>
                          <option value="magasinier">Magasinier (Gestion Stock)</option>
                          <option value="fournisseur">Fournisseur Partner</option>
                          <option value="admin">Administrateur Système</option>
                        </select>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
}
