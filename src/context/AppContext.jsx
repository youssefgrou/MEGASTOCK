import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { supabase, isConfigured } from '../supabaseClient';

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [session, setSession] = useState(null);
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [currentRole, setCurrentRole] = useState('atelier');

  // Database states
  const [materials, setMaterials] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [requests, setRequests] = useState([]);
  const [supplierOrders, setSupplierOrders] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [users, setUsers] = useState([]);
  
  const [loading, setLoading] = useState(true);
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const saved = localStorage.getItem('ms_dark_mode');
    return saved ? JSON.parse(saved) : true;
  });

  // Dark mode trigger
  useEffect(() => {
    localStorage.setItem('ms_dark_mode', JSON.stringify(isDarkMode));
    if (isDarkMode) {
      document.body.classList.add('dark-theme');
    } else {
      document.body.classList.remove('dark-theme');
    }
  }, [isDarkMode]);

  // Sync auth state
  useEffect(() => {
    if (!isConfigured) {
      setLoading(false);
      return;
    }

    // Get current session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Fetch functions memoized to avoid infinite loops
  const fetchProfile = useCallback(async (userId) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error) throw error;
      setProfile(data);
      setCurrentRole(data.role);
    } catch (err) {
      console.error('Error fetching profile:', err);
    }
  }, []);

  const fetchMaterials = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('materials')
        .select('*')
        .order('code', { ascending: true });

      if (error) throw error;
      // Convert database cost columns back to UI model structure
      const formatted = data.map(item => ({
        ...item,
        unitCost: { amount: Number(item.unit_cost_amount), currency: item.unit_cost_currency },
        supplierId: item.supplier_id,
        currentStock: Number(item.current_stock),
        minimumStock: Number(item.minimum_stock),
        reorderPoint: Number(item.reorder_point),
        maximumStock: Number(item.maximum_stock),
        location: { warehouse: item.warehouse, aisle: item.aisle, shelf: item.shelf, bin: item.bin }
      }));
      setMaterials(formatted);
    } catch (err) {
      console.error('Error fetching materials:', err);
    }
  }, []);

  const fetchSuppliers = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('suppliers')
        .select('*')
        .order('name', { ascending: true });

      if (error) throw error;
      setSuppliers(data);
    } catch (err) {
      console.error('Error fetching suppliers:', err);
    }
  }, []);

  const fetchRequests = useCallback(async (userProfile = profile) => {
    if (!userProfile) return;
    try {
      let query = supabase.from('requests').select('*');

      // ACCOUNT ISOLATION FOR ATELIERS
      // If user is atelier, only load requests created by their profile id!
      if (userProfile.role === 'atelier') {
        query = query.eq('atelier_id', userProfile.id);
      }

      const { data, error } = await query.order('request_date', { ascending: false });

      if (error) throw error;
      
      const formatted = data.map(req => ({
        ...req,
        requestNumber: req.request_number,
        atelierName: req.atelier_name,
        atelierId: req.atelier_id,
        requiredDate: req.required_date,
        requestDate: req.request_date,
        approvalHistory: req.approval_history
      }));
      setRequests(formatted);
    } catch (err) {
      console.error('Error fetching requests:', err);
    }
  }, [profile]);

  const fetchSupplierOrders = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('supplier_orders')
        .select('*')
        .order('order_date', { ascending: false });

      if (error) throw error;
      
      const formatted = data.map(ord => ({
        ...ord,
        orderNumber: ord.order_number,
        supplierId: ord.supplier_id,
        supplierName: ord.supplier_name,
        materialId: ord.material_id,
        materialName: ord.material_name,
        orderDate: ord.order_date,
        expectedDelivery: ord.expected_delivery,
        actualDelivery: ord.actual_delivery
      }));
      setSupplierOrders(formatted);
    } catch (err) {
      console.error('Error fetching supplier orders:', err);
    }
  }, []);

  const fetchNotifications = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .order('timestamp', { ascending: false });

      if (error) throw error;
      setNotifications(data);
    } catch (err) {
      console.error('Error fetching notifications:', err);
    }
  }, []);

  const fetchUsers = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .order('name', { ascending: true });

      if (error) throw error;
      setUsers(data);
    } catch (err) {
      console.error('Error fetching users:', err);
    }
  }, []);

  // Primary loader triggers when user/profile changes
  useEffect(() => {
    if (!isConfigured || !user) {
      setProfile(null);
      setMaterials([]);
      setSuppliers([]);
      setRequests([]);
      setSupplierOrders([]);
      setNotifications([]);
      setUsers([]);
      setLoading(false);
      return;
    }

    const loadAllData = async () => {
      setLoading(true);
      await fetchProfile(user.id);
      await fetchMaterials();
      await fetchSuppliers();
      await fetchSupplierOrders();
      await fetchNotifications();
      setLoading(false);
    };

    loadAllData();
  }, [user, fetchProfile, fetchMaterials, fetchSuppliers, fetchSupplierOrders, fetchNotifications]);

  // Load role-specific data after profile fetches
  useEffect(() => {
    if (profile) {
      fetchRequests(profile);
      if (profile.role === 'admin') {
        fetchUsers();
      }
    }
  }, [profile, fetchRequests, fetchUsers]);

  // REALTIME SYNCHRONIZATION via Postgres Changes Channels
  useEffect(() => {
    if (!isConfigured || !user) return;

    const channel = supabase
      .channel('schema-db-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'materials' },
        () => {
          fetchMaterials();
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'requests' },
        () => {
          fetchRequests(profile);
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'supplier_orders' },
        () => {
          fetchSupplierOrders();
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'notifications' },
        () => {
          fetchNotifications();
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'profiles' },
        () => {
          fetchUsers();
          if (profile) fetchProfile(profile.id);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, profile, fetchMaterials, fetchRequests, fetchSupplierOrders, fetchNotifications, fetchUsers, fetchProfile]);

  // Operational Actions
  const addNotification = async (title, message, type = 'info') => {
    if (!isConfigured) return;
    try {
      await supabase
        .from('notifications')
        .insert([
          {
            title,
            message,
            type,
            user_id: user?.id || null
          }
        ]);
    } catch (err) {
      console.error(err);
    }
  };

  const markAllNotificationsAsRead = async () => {
    if (!isConfigured) return;
    try {
      await supabase
        .from('notifications')
        .update({ read: true })
        .eq('read', false);
    } catch (err) {
      console.error(err);
    }
  };

  const clearNotification = async (id) => {
    if (!isConfigured) return;
    try {
      await supabase
        .from('notifications')
        .delete()
        .eq('id', id);
    } catch (err) {
      console.error(err);
    }
  };

  // Atelier: Create Stock Request in Supabase
  const createStockRequest = async (requestData) => {
    if (!isConfigured || !profile) return;
    try {
      const date = new Date();
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      
      // Get today's request count to generate request number
      const { count } = await supabase
        .from('requests')
        .select('*', { count: 'exact', head: true });

      const requestNumber = `SR-${year}${month}${day}-${String((count || 0) + 1).padStart(3, '0')}`;

      const formattedItems = requestData.items.map(item => {
        const material = materials.find(m => m.id === item.materialId);
        return {
          materialId: item.materialId,
          materialName: material ? material.name : 'Matériel inconnu',
          quantity: Number(item.quantity),
          unit: material ? material.unit : 'PC'
        };
      });

      const approvalHistory = [
        { 
          action: 'submitted', 
          userName: profile.name, 
          timestamp: new Date().toISOString(), 
          comments: 'Demande créée sur l\'interface Atelier.' 
        }
      ];

      const { error } = await supabase
        .from('requests')
        .insert([
          {
            request_number: requestNumber,
            atelier_id: profile.id,
            atelier_name: profile.name,
            priority: requestData.priority,
            status: 'pending',
            notes: requestData.notes,
            items: formattedItems,
            required_date: requestData.requiredDate,
            approval_history: approvalHistory
          }
        ]);

      if (error) throw error;

      await addNotification(
        'Nouvelle demande de stock',
        `L'atelier "${profile.name}" a soumis la demande ${requestNumber} pour ${formattedItems.map(i => `${i.quantity} ${i.unit} de ${i.materialName}`).join(', ')}.`,
        'info'
      );
    } catch (err) {
      console.error('Error creating request:', err);
      alert('Erreur lors de la création de la demande: ' + err.message);
    }
  };

  // Magasinier: Approve or Reject a stock request
  const processStockRequest = async (requestId, action, comments) => {
    if (!isConfigured || !profile) return;
    try {
      // Load current request
      const reqObj = requests.find(r => r.id === requestId);
      if (!reqObj) return;

      let newStatus = reqObj.status;
      if (action === 'approve') newStatus = 'approved';
      if (action === 'reject') newStatus = 'rejected';
      if (action === 'complete') newStatus = 'completed';

      const updatedHistory = [
        ...reqObj.approvalHistory,
        {
          action: action === 'approve' ? 'approved' : action === 'reject' ? 'rejected' : 'completed',
          userName: profile.name,
          timestamp: new Date().toISOString(),
          comments: comments || ''
        }
      ];

      const { error } = await supabase
        .from('requests')
        .update({
          status: newStatus,
          approval_history: updatedHistory
        })
        .eq('id', requestId);

      if (error) throw error;

      // If completing (delivered), deduct material stock amounts
      if (action === 'complete') {
        for (const item of reqObj.items) {
          const mat = materials.find(m => m.id === item.materialId);
          if (mat) {
            const updatedStock = Math.max(0, mat.currentStock - item.quantity);
            
            await supabase
              .from('materials')
              .update({ current_stock: updatedStock })
              .eq('id', item.materialId);

            if (updatedStock <= mat.minimumStock) {
              await addNotification(
                'Stock Critique',
                `Le stock de "${mat.name}" est à un niveau critique (${updatedStock} ${mat.unit} restants).`,
                'critical'
              );
            } else if (updatedStock <= mat.reorderPoint) {
              await addNotification(
                'Stock Faible',
                `Le stock de "${mat.name}" est en dessous du point de réapprovisionnement (${updatedStock} ${mat.unit} restants).`,
                'warning'
              );
            }
          }
        }
      }

      const statusLabel = action === 'approve' ? 'approuvée' : action === 'reject' ? 'rejetée' : 'livrée';
      await addNotification(
        `Demande ${statusLabel.toUpperCase()}`,
        `La demande ${reqObj.requestNumber} a été ${statusLabel} par ${profile.name}.`,
        action === 'reject' ? 'warning' : 'success'
      );
    } catch (err) {
      console.error('Error processing request:', err);
    }
  };

  // Magasinier: Create a supplier purchase order
  const createSupplierOrder = async (orderData) => {
    if (!isConfigured || !profile) return;
    try {
      const date = new Date();
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      
      const { count } = await supabase
        .from('supplier_orders')
        .select('*', { count: 'exact', head: true });

      const orderNumber = `PO-${year}${month}${day}-${String((count || 0) + 1).padStart(3, '0')}`;

      const supplier = suppliers.find(s => s.id === orderData.supplierId);
      const material = materials.find(m => m.id === orderData.materialId);

      const { error } = await supabase
        .from('supplier_orders')
        .insert([
          {
            order_number: orderNumber,
            supplier_id: orderData.supplierId,
            supplier_name: supplier ? supplier.name : 'Fournisseur inconnu',
            material_id: orderData.materialId,
            material_name: material ? material.name : 'Matériel inconnu',
            quantity: Number(orderData.quantity),
            unit: material ? material.unit : 'PC',
            status: 'pending',
            expected_delivery: orderData.expectedDelivery
          }
        ]);

      if (error) throw error;

      await addNotification(
        'Bon de commande envoyé',
        `Commande fournisseur ${orderNumber} envoyée à ${supplier ? supplier.name : 'Fournisseur'} (${orderData.quantity} ${material ? material.unit : 'PC'} de ${material ? material.name : 'Matériel'}).`,
        'success'
      );
    } catch (err) {
      console.error('Error creating supplier order:', err);
    }
  };

  // Fournisseur: Update supplier order status
  const updateSupplierOrderStatus = async (orderId, newStatus) => {
    if (!isConfigured || !profile) return;
    try {
      const orderObj = supplierOrders.find(o => o.id === orderId);
      if (!orderObj) return;

      const isDelivered = newStatus === 'delivered';
      const actualDelivery = isDelivered ? new Date().toISOString() : null;

      const { error } = await supabase
        .from('supplier_orders')
        .update({
          status: newStatus,
          actual_delivery: actualDelivery
        })
        .eq('id', orderId);

      if (error) throw error;

      // If delivered, automatically increment stock counts on materials table
      if (isDelivered && orderObj.status !== 'delivered') {
        const mat = materials.find(m => m.id === orderObj.materialId);
        if (mat) {
          const newStock = mat.currentStock + orderObj.quantity;
          
          await supabase
            .from('materials')
            .update({ 
              current_stock: newStock,
              status: 'active'
            })
            .eq('id', orderObj.materialId);

          await addNotification(
            'Stock Approvisionné',
            `Le stock de "${mat.name}" a été augmenté de +${orderObj.quantity} (Nouveau stock: ${newStock} ${mat.unit}).`,
            'success'
          );
        }
      }

      const statusLabel = 
        newStatus === 'confirmed' ? 'confirmée' : 
        newStatus === 'shipped' ? 'expédiée' : 
        newStatus === 'delivered' ? 'livrée' : 'annulée';

      await addNotification(
        `Commande fournisseur ${statusLabel.toUpperCase()}`,
        `La commande ${orderObj.orderNumber} est désormais ${statusLabel}.`,
        newStatus === 'delivered' ? 'success' : 'info'
      );
    } catch (err) {
      console.error('Error updating order status:', err);
    }
  };

  // Admin: Add new material
  const addMaterial = async (materialData) => {
    if (!isConfigured) return;
    try {
      const { error } = await supabase
        .from('materials')
        .insert([
          {
            code: materialData.code,
            name: materialData.name,
            description: materialData.description,
            category: materialData.category,
            unit: materialData.unit,
            current_stock: Number(materialData.currentStock || 0),
            minimum_stock: Number(materialData.minimumStock || 0),
            reorder_point: Number(materialData.reorderPoint || 0),
            maximum_stock: Number(materialData.maximumStock || 100),
            unit_cost_amount: Number(materialData.unitCostAmount || 0),
            unit_cost_currency: 'EUR',
            warehouse: materialData.warehouse || 'Hangar A',
            aisle: materialData.aisle || '01',
            shelf: materialData.shelf || 'A',
            bin: materialData.bin || '01',
            supplier_id: materialData.supplierId,
            status: 'active'
          }
        ]);

      if (error) throw error;

      await addNotification(
        'Nouveau matériel enregistré',
        `Le matériel "${materialData.name}" (${materialData.code}) a été ajouté au catalogue d'inventaire.`,
        'success'
      );
    } catch (err) {
      console.error('Error adding material:', err);
      alert('Erreur lors de la création du matériel: ' + err.message);
    }
  };

  // Admin: Update material details
  const updateMaterial = async (materialId, updatedFields) => {
    if (!isConfigured) return;
    try {
      const dbPayload = {
        ...updatedFields,
        current_stock: updatedFields.currentStock !== undefined ? Number(updatedFields.currentStock) : undefined,
        minimum_stock: updatedFields.minimumStock !== undefined ? Number(updatedFields.minimumStock) : undefined,
        reorder_point: updatedFields.reorderPoint !== undefined ? Number(updatedFields.reorderPoint) : undefined,
        maximum_stock: updatedFields.maximumStock !== undefined ? Number(updatedFields.maximumStock) : undefined,
        unit_cost_amount: updatedFields.unitCostAmount !== undefined ? Number(updatedFields.unitCostAmount) : undefined
      };

      // Clean undefined keys
      Object.keys(dbPayload).forEach(key => dbPayload[key] === undefined && delete dbPayload[key]);

      const { error } = await supabase
        .from('materials')
        .update(dbPayload)
        .eq('id', materialId);

      if (error) throw error;
    } catch (err) {
      console.error('Error updating material:', err);
    }
  };

  // Admin: Update user role in Supabase profiles table
  const updateUserRole = async (userId, newRole) => {
    if (!isConfigured) return;
    try {
      const userObj = users.find(u => u.id === userId);
      if (!userObj) return;

      const { error } = await supabase
        .from('profiles')
        .update({ role: newRole })
        .eq('id', userId);

      if (error) throw error;

      await addNotification(
        'Rôle Utilisateur Modifié',
        `Le rôle de "${userObj.name}" a été changé en "${newRole}".`,
        'info'
      );
    } catch (err) {
      console.error('Error updating user role:', err);
    }
  };

  // Reset database (Deletes custom entries; triggers demo resets)
  const resetDatabase = async () => {
    if (!isConfigured) return;
    try {
      // Wipe custom dynamic tables
      await supabase.from('requests').delete().neq('id', '00000000-0000-0000-0000-000000000000');
      await supabase.from('supplier_orders').delete().neq('id', '00000000-0000-0000-0000-000000000000');
      await supabase.from('notifications').delete().neq('id', '00000000-0000-0000-0000-000000000000');
      
      // Reset default stock counts on materials catalog
      const { data } = await supabase.from('materials').select('id');
      if (data) {
        for (const item of data) {
          await supabase.from('materials').update({ current_stock: 30 }).eq('id', item.id);
        }
      }

      await addNotification('Système Réinitialisé', 'Les demandes et commandes ont été réinitialisées.', 'info');
      window.location.reload();
    } catch (err) {
      console.error('Error resetting database:', err);
    }
  };

  const logout = async () => {
    await supabase.auth.signOut();
  };

  return (
    <AppContext.Provider value={{
      session,
      user,
      profile,
      materials,
      suppliers,
      requests,
      supplierOrders,
      notifications,
      users,
      currentRole,
      isDarkMode,
      loading,
      setCurrentRole,
      setIsDarkMode,
      addNotification,
      markAllNotificationsAsRead,
      clearNotification,
      createStockRequest,
      processStockRequest,
      createSupplierOrder,
      updateSupplierOrderStatus,
      addMaterial,
      updateMaterial,
      updateUserRole,
      resetDatabase,
      logout
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
