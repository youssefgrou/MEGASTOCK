import React, { useState } from 'react';
import { supabase, isConfigured, saveTemporaryKeys } from '../supabaseClient';
import { ShieldCheck, Mail, Lock, User, PlusCircle, Database, AlertCircle } from 'lucide-react';

export default function Auth() {
  const [isSignUp, setIsSignUp] = useState(false);
  
  // Auth states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState('atelier');
  const [details, setDetails] = useState('');
  
  // Loading & error
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Credentials config inputs (for fallback)
  const [dbUrl, setDbUrl] = useState('');
  const [dbKey, setDbKey] = useState('');

  const handleConfigSubmit = (e) => {
    e.preventDefault();
    if (!dbUrl || !dbKey) {
      alert('Veuillez remplir les deux champs.');
      return;
    }
    saveTemporaryKeys(dbUrl, dbKey);
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      if (isSignUp) {
        // Sign Up Flow
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
        });

        if (error) throw error;

        if (data?.user) {
          // Create the user profile in our public.profiles table
          const { error: profileError } = await supabase
            .from('profiles')
            .insert([
              {
                id: data.user.id,
                name,
                role,
                details: details || (role === 'atelier' ? 'Atelier Couture Modélisme' : role === 'magasinier' ? 'Dépôt CIAT' : '')
              }
            ]);

          if (profileError) throw profileError;

          setSuccessMsg('Compte créé avec succès ! Veuillez vous connecter.');
          setIsSignUp(false);
          setPassword('');
        }
      } else {
        // Sign In Flow
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) throw error;
      }
    } catch (err) {
      console.error(err);
      setErrorMsg(err.message || 'Une erreur est survenue lors de l\'authentification.');
    } finally {
      setLoading(false);
    }
  };

  // 1. If Supabase is not configured, show instructions and setup inputs
  if (!isConfigured) {
    return (
      <div style={{
        display: 'flex',
        minHeight: '100vh',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#0b0f19',
        padding: '20px',
        color: '#f8fafc'
      }}>
        <div className="panel-card" style={{ maxWidth: '500px', width: '100%', border: '1px solid var(--border-color)' }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, textAlign: 'center' }}>
            <div className="logo-icon" style={{ width: '48px', height: '48px', borderRadius: '12px' }}>
              <Database size={24} />
            </div>
            <h2 style={{ fontSize: '1.4rem', fontWeight: 700 }}>Configuration Supabase Requise</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: '1.5' }}>
              MEGASTOCK utilise Supabase pour la base de données multi-comptes et la synchronisation en temps réel. Veuillez copier vos clés d'accès depuis le tableau de bord de votre projet Supabase.
            </p>
          </div>

          <div style={{ 
            backgroundColor: 'var(--warning-bg)', 
            color: 'var(--warning)', 
            border: '1px solid var(--warning-border)',
            padding: '12px 14px',
            borderRadius: 'var(--radius-sm)',
            fontSize: '0.85rem',
            marginTop: '8px'
          }}>
            <div style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}>
              <AlertCircle size={14} />
              Conseil :
            </div>
            Vous pouvez également définir ces valeurs de manière permanente en créant un fichier <code>.env</code> contenant <code>VITE_SUPABASE_URL</code> et <code>VITE_SUPABASE_ANON_KEY</code>.
          </div>

          <form onSubmit={handleConfigSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 10 }}>
            <div className="form-group">
              <label>URL du Projet Supabase *</label>
              <input 
                type="url" 
                placeholder="https://xxxx.supabase.co" 
                value={dbUrl} 
                onChange={e => setDbUrl(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label>Clé Publique Anon Key *</label>
              <input 
                type="password" 
                placeholder="eyJhbGciOiJIUzI1NiIs..." 
                value={dbKey} 
                onChange={e => setDbKey(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ marginTop: '6px' }}>
              Se Connecter à Supabase
            </button>
          </form>
        </div>
      </div>
    );
  }

  // 2. Standard Auth Sign In / Sign Up Forms
  return (
    <div style={{
      display: 'flex',
      minHeight: '100vh',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: '#0b0f19',
      padding: '20px',
      color: '#f8fafc',
      backgroundImage: 'radial-gradient(circle at 10% 20%, rgba(6, 182, 212, 0.05) 0%, transparent 40%), radial-gradient(circle at 90% 80%, rgba(99, 102, 241, 0.05) 0%, transparent 40%)'
    }}>
      <div className="panel-card" style={{ maxWidth: '440px', width: '100%', padding: '32px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, textAlign: 'center', marginBottom: '12px' }}>
          <div className="logo-icon" style={{ width: '44px', height: '44px', borderRadius: '10px' }}>
            <ShieldCheck size={22} />
          </div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 700 }}>MEGASTOCK</h2>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            CIAT - Portail d'accès sécurisé
          </span>
        </div>

        {errorMsg && (
          <div style={{ 
            backgroundColor: 'var(--danger-bg)', 
            color: 'var(--danger)', 
            border: '1px solid var(--danger-border)',
            padding: '10px 14px', 
            borderRadius: 'var(--radius-sm)', 
            fontSize: '0.85rem', 
            marginBottom: '16px' 
          }}>
            {errorMsg}
          </div>
        )}

        {successMsg && (
          <div style={{ 
            backgroundColor: 'var(--success-bg)', 
            color: 'var(--success)', 
            border: '1px solid var(--success-border)',
            padding: '10px 14px', 
            borderRadius: 'var(--radius-sm)', 
            fontSize: '0.85rem', 
            marginBottom: '16px' 
          }}>
            {successMsg}
          </div>
        )}

        <form onSubmit={handleAuthSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {isSignUp && (
            <>
              <div className="form-group">
                <label>Nom complet *</label>
                <div style={{ position: 'relative' }}>
                  <User size={16} style={{ position: 'absolute', left: '12px', top: '13px', color: 'var(--text-muted)' }} />
                  <input 
                    type="text" 
                    placeholder="Ahmed El Mansouri" 
                    value={name} 
                    onChange={e => setName(e.target.value)}
                    style={{ paddingLeft: '38px', width: '100%' }}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Rôle principal requis *</label>
                <select value={role} onChange={e => setRole(e.target.value)} style={{ width: '100%' }}>
                  <option value="atelier">Chef d'Atelier (Atelier)</option>
                  <option value="magasinier">Magasinier (Gestion de stock)</option>
                  <option value="fournisseur">Fournisseur Partenaire</option>
                  <option value="admin">Administrateur</option>
                </select>
              </div>

              <div className="form-group">
                <label>Désignation Atelier / Structure *</label>
                <input 
                  type="text" 
                  placeholder={role === 'atelier' ? 'ex: Atelier Couture Modélisme' : role === 'fournisseur' ? 'ex: Tissus & Co.' : 'ex: Dépôt Principal'}
                  value={details} 
                  onChange={e => setDetails(e.target.value)}
                  style={{ width: '100%' }}
                  required
                />
              </div>
            </>
          )}

          <div className="form-group">
            <label>Adresse Email *</label>
            <div style={{ position: 'relative' }}>
              <Mail size={16} style={{ position: 'absolute', left: '12px', top: '13px', color: 'var(--text-muted)' }} />
              <input 
                type="email" 
                placeholder="nom@ciat.ma" 
                value={email} 
                onChange={e => setEmail(e.target.value)}
                style={{ paddingLeft: '38px', width: '100%' }}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label>Mot de passe *</label>
            <div style={{ position: 'relative' }}>
              <Lock size={16} style={{ position: 'absolute', left: '12px', top: '13px', color: 'var(--text-muted)' }} />
              <input 
                type="password" 
                placeholder="••••••••" 
                value={password} 
                onChange={e => setPassword(e.target.value)}
                style={{ paddingLeft: '38px', width: '100%' }}
                required
              />
            </div>
          </div>

          <button 
            type="submit" 
            className="btn btn-primary" 
            style={{ width: '100%', marginTop: '6px' }}
            disabled={loading}
          >
            {loading ? 'Traitement en cours...' : isSignUp ? 'S\'enregistrer' : 'Se connecter'}
          </button>
        </form>

        <div style={{ marginTop: '24px', textAlign: 'center', fontSize: '0.85rem' }}>
          <span style={{ color: 'var(--text-secondary)' }}>
            {isSignUp ? 'Vous possédez déjà un compte ? ' : 'Nouveau collaborateur ? '}
          </span>
          <button 
            onClick={() => {
              setIsSignUp(!isSignUp);
              setErrorMsg('');
              setSuccessMsg('');
            }}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--primary)',
              fontWeight: 600,
              cursor: 'pointer',
              textDecoration: 'underline'
            }}
          >
            {isSignUp ? 'Se connecter' : 'Créer un compte'}
          </button>
        </div>
      </div>
    </div>
  );
}
