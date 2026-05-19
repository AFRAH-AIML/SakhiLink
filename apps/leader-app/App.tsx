import React, { useState, useCallback, useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView, RefreshControl,
  Platform, StatusBar, Alert, TextInput, ActivityIndicator, Modal, FlatList,
} from 'react-native';
import {
  ClipboardList, Users, Package, CheckCircle, Camera, Bell,
  Wifi, WifiOff, Globe, ChevronRight, Clock, AlertCircle,
  LogIn, X, RefreshCw, CheckSquare, MapPin,
} from 'lucide-react-native';
import axios, { AxiosInstance } from 'axios';

// ── API base URL ───────────────────────────────────────────────────────────
// Physical device: use your computer's Wi-Fi IP (shown in Metro QR code URL)
// Emulator: use 10.0.2.2 (Android) or localhost (iOS sim)
const HOST_IP = '192.168.88.3'; // ← your machine's Wi-Fi IP
const API_BASE = `http://${HOST_IP}:4000/api`;

// ── Types ──────────────────────────────────────────────────────────────────
interface Artisan {
  id: string; name: string; craft: string;
  available: boolean; tasks: number; quality: number; phone?: string;
}
interface OrderItem { product: { name: string; craftType: string } }
interface Order {
  id: string; orderNumber: string; status: string;
  shippingCity?: string; items: OrderItem[]; daysLeft?: number;
}
interface Notification {
  id: string; title: string; body: string;
  type: string; readAt: string | null; createdAt: string;
}
interface InventoryItem {
  id: string; quantity: number; unit: string; lowStockThreshold: number;
  product: { name: string };
}
interface LeaderData {
  name: string; cluster: string; district: string;
  orders: Order[]; artisans: Artisan[];
  inventory: InventoryItem[]; notifications: Notification[];
}

const STATUS_COLORS: Record<string, { bg: string; text: string }> = {
  IN_PRODUCTION: { bg: '#FDECE8', text: '#C17A5B' },
  ALLOCATED:     { bg: '#FFF3CD', text: '#B48A00' },
  ASSIGNED:      { bg: '#FFF8E6', text: '#D4A853' },
  QUALITY_CHECK: { bg: '#E8F5E9', text: '#4A6741' },
  PACKED:        { bg: '#E3F2FD', text: '#1976D2' },
  PENDING:       { bg: '#F3F4F6', text: '#888'    },
  CONFIRMED:     { bg: '#F3E8FF', text: '#7E3AF2' },
};

const statusProgress: Record<string, number> = {
  PENDING: 5, CONFIRMED: 15, ALLOCATED: 30, ASSIGNED: 40,
  IN_PRODUCTION: 65, QUALITY_CHECK: 85, PACKED: 95,
};

// ── App ────────────────────────────────────────────────────────────────────
export default function App() {
  const [token, setToken] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'orders' | 'artisans' | 'inventory'>('orders');
  const [data, setData] = useState<LeaderData>({
    name: '', cluster: '', district: '', orders: [], artisans: [], inventory: [], notifications: [],
  });
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [loginPhone, setLoginPhone] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const [isOnline, setIsOnline] = useState(true);
  const [showNotif, setShowNotif] = useState(false);
  const [actionLoading, setActionLoading] = useState<Record<string, boolean>>({});
  const unreadCount = data.notifications.filter((n) => !n.readAt).length;

  // axios instance with auth header
  const api = useCallback((): AxiosInstance => {
    return axios.create({
      baseURL: API_BASE,
      timeout: 10000,
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
  }, [token]);

  // ── Login ──
  const handleLogin = async (phone?: string) => {
    const ph = phone || loginPhone || '+919876543201';
    setLoginLoading(true);
    try {
      const res = await axios.post(`${API_BASE}/leader/dev-login`, { phone: ph });
      if (res.data.success) {
        setToken(res.data.data.tokens.accessToken);
        await fetchOverview(res.data.data.tokens.accessToken);
      }
    } catch (e: any) {
      Alert.alert('Login Failed', e.response?.data?.error || 'Could not connect to server. Make sure API is running.');
      setIsOnline(false);
    } finally {
      setLoginLoading(false);
    }
  };

  // ── Fetch overview ──
  const fetchOverview = async (tok?: string) => {
    const authToken = tok || token;
    if (!authToken) return;
    setLoading(true);
    try {
      const [overviewRes, notifRes] = await Promise.all([
        axios.get(`${API_BASE}/leader/overview`, { headers: { Authorization: `Bearer ${authToken}` }, timeout: 10000 }),
        axios.get(`${API_BASE}/leader/notifications`, { headers: { Authorization: `Bearer ${authToken}` }, timeout: 10000 }),
      ]);
      const d = overviewRes.data.data;
      const notifData = notifRes.data.data;
      setData({
        name: d.leader?.user?.name || 'Leader',
        cluster: d.cluster?.name || 'My Cluster',
        district: `${d.cluster?.district || ''}, ${d.cluster?.state || ''}`.trim().replace(/^,\s*/, ''),
        orders: (d.orders || []).map((o: any) => ({
          id: o.id,
          orderNumber: o.orderNumber,
          status: o.status,
          shippingCity: o.shippingCity,
          items: o.items || [],
          daysLeft: Math.ceil((new Date(o.createdAt).getTime() + 7 * 86400000 - Date.now()) / 86400000),
        })),
        artisans: (d.cluster?.artisans || []).map((a: any) => ({
          id: a.id,
          name: a.user?.name || 'Artisan',
          craft: a.primaryCraft || 'Craft',
          available: a.isAvailable,
          tasks: a.currentWorkload || 0,
          quality: a.qualityRating || 4.5,
          phone: a.user?.phone,
        })),
        inventory: d.inventory || [],
        notifications: notifData?.notifications || [],
      });
      setIsOnline(true);
    } catch (e) {
      setIsOnline(false);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchOverview();
  }, [token]);

  // ── Mark Complete ──
  const handleMarkComplete = async (orderId: string, orderNumber: string) => {
    Alert.alert(
      'Mark Complete',
      `Move order ${orderNumber} to the next stage?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm', style: 'default',
          onPress: async () => {
            setActionLoading((prev) => ({ ...prev, [`complete_${orderId}`]: true }));
            try {
              const res = await api().patch(`/leader/orders/${orderId}/mark-complete`);
              if (res.data.success) {
                Alert.alert('✓ Done', `Order ${orderNumber} status updated to ${res.data.data.status.replace('_', ' ')}`);
                fetchOverview();
              }
            } catch (e: any) {
              Alert.alert('Error', e.response?.data?.error || 'Could not update order.');
            } finally {
              setActionLoading((prev) => ({ ...prev, [`complete_${orderId}`]: false }));
            }
          },
        },
      ]
    );
  };

  // ── Upload Photo (simulated — logs update with notes) ──
  const handleUploadPhoto = async (orderId: string, orderNumber: string) => {
    Alert.alert(
      'Upload Photo',
      'Add production notes / photo description:',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Upload',
          onPress: async () => {
            setActionLoading((prev) => ({ ...prev, [`photo_${orderId}`]: true }));
            try {
              await api().post(`/leader/orders/${orderId}/upload-photo`, {
                notes: `Production update for order ${orderNumber} — ${new Date().toLocaleString()}`,
              });
              Alert.alert('✓ Uploaded', 'Production update recorded successfully.');
              fetchOverview();
            } catch (e: any) {
              Alert.alert('Error', e.response?.data?.error || 'Upload failed.');
            } finally {
              setActionLoading((prev) => ({ ...prev, [`photo_${orderId}`]: false }));
            }
          },
        },
      ]
    );
  };

  // ── Mark notification read ──
  const markNotifRead = async (id: string) => {
    try {
      await api().patch(`/leader/notifications/${id}/read`);
      setData((prev) => ({
        ...prev,
        notifications: prev.notifications.map((n) =>
          n.id === id ? { ...n, readAt: new Date().toISOString() } : n
        ),
      }));
    } catch {}
  };

  const markAllRead = async () => {
    try {
      await api().patch('/leader/notifications/read-all');
      setData((prev) => ({
        ...prev,
        notifications: prev.notifications.map((n) => ({ ...n, readAt: new Date().toISOString() })),
      }));
    } catch {}
  };

  // ────────────────── LOGIN SCREEN ─────────────────────────────────────────
  if (!token) {
    return (
      <View style={styles.loginContainer}>
        <StatusBar barStyle="light-content" backgroundColor="#6B2D2D" />
        <View style={styles.loginHeader}>
          <Text style={styles.loginLogo}>SakhiLink</Text>
          <Text style={styles.loginSubtitle}>Village Leader App</Text>
        </View>
        <View style={styles.loginCard}>
          <Text style={styles.loginTitle}>Welcome, Leader</Text>
          <Text style={styles.loginDesc}>Enter your registered phone number to sign in</Text>
          <TextInput
            style={styles.loginInput}
            placeholder="+919876543201"
            placeholderTextColor="#aaa"
            value={loginPhone}
            onChangeText={setLoginPhone}
            keyboardType="phone-pad"
          />
          <TouchableOpacity
            style={[styles.loginBtn, loginLoading && { opacity: 0.7 }]}
            onPress={() => handleLogin()}
            disabled={loginLoading}
          >
            {loginLoading ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <>
                <LogIn size={18} color="#fff" />
                <Text style={styles.loginBtnText}>Sign In</Text>
              </>
            )}
          </TouchableOpacity>
          <Text style={styles.loginHint}>
            Test accounts: +919876543201 · +919876543202 · +919876543203
          </Text>
        </View>
      </View>
    );
  }

  // ────────────────── LOADING ───────────────────────────────────────────────
  if (loading && data.orders.length === 0) {
    return (
      <View style={styles.loadingCenter}>
        <ActivityIndicator size="large" color="#6B2D2D" />
        <Text style={styles.loadingText}>Loading dashboard…</Text>
      </View>
    );
  }

  const TABS = [
    { id: 'orders',   icon: ClipboardList, label: 'Orders'    },
    { id: 'artisans', icon: Users,          label: 'Artisans'  },
    { id: 'inventory',icon: Package,        label: 'Inventory' },
  ] as const;

  // ────────────────── MAIN DASHBOARD ──────────────────────────────────────
  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#6B2D2D" />

      {/* Online / Offline bar */}
      <View style={[styles.statusBar, { backgroundColor: isOnline ? '#E8F5E9' : '#FDECE8' }]}>
        <View style={styles.statusLeft}>
          {isOnline ? <Wifi size={14} color="#4A6741" /> : <WifiOff size={14} color="#C17A5B" />}
          <Text style={[styles.statusText, { color: isOnline ? '#4A6741' : '#C17A5B' }]}>
            {isOnline ? 'Live' : 'Offline — Showing cached data'}
          </Text>
        </View>
        <TouchableOpacity style={styles.langBtn} onPress={() => { setToken(null); setData((p) => ({ ...p, orders: [], artisans: [] })); }}>
          <Text style={styles.langText}>Sign Out</Text>
        </TouchableOpacity>
      </View>

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View style={{ flex: 1 }}>
            <Text style={styles.greeting}>Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'},</Text>
            <Text style={styles.leaderName}>{data.name}</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4 }}>
              <MapPin size={12} color="rgba(255,255,255,0.6)" />
              <Text style={styles.clusterName}> {data.cluster}</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.bellBtn} onPress={() => setShowNotif(true)}>
            <Bell size={20} color="#F5F0E8" />
            {unreadCount > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{unreadCount > 9 ? '9+' : unreadCount}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        <View style={styles.statsGrid}>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>{data.orders.length}</Text>
            <Text style={styles.statLabel}>Active Orders</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>{data.artisans.length}</Text>
            <Text style={styles.statLabel}>Artisans</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>{data.artisans.filter((a) => a.available).length}</Text>
            <Text style={styles.statLabel}>Available</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>{unreadCount}</Text>
            <Text style={styles.statLabel}>Alerts</Text>
          </View>
        </View>
      </View>

      {/* Tabs */}
      <View style={styles.tabBar}>
        {TABS.map((tab) => (
          <TouchableOpacity
            key={tab.id}
            onPress={() => setActiveTab(tab.id)}
            style={[styles.tabBtn, activeTab === tab.id && styles.activeTabBtn]}
          >
            <tab.icon size={20} color={activeTab === tab.id ? '#6B2D2D' : '#888'} />
            <Text style={[styles.tabLabel, activeTab === tab.id && styles.activeTabLabel]}>{tab.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Content */}
      <ScrollView
        style={styles.content}
        contentContainerStyle={{ paddingBottom: 40 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#6B2D2D']} tintColor="#6B2D2D" />}
      >
        {/* ── ORDERS TAB ── */}
        {activeTab === 'orders' && (
          <View>
            <Text style={styles.sectionTitle}>Active Orders ({data.orders.length})</Text>
            {data.orders.length === 0 ? (
              <View style={styles.emptyCard}>
                <ClipboardList size={32} color="#ccc" />
                <Text style={styles.emptyText}>No active orders right now</Text>
                <Text style={styles.emptySubText}>Pull down to refresh</Text>
              </View>
            ) : (
              data.orders.map((order) => {
                const colors = STATUS_COLORS[order.status] || { bg: '#EFEFEF', text: '#666' };
                const progress = statusProgress[order.status] || 10;
                const productName = order.items?.[0]?.product?.name || 'Multiple Items';
                const isCompleting = actionLoading[`complete_${order.id}`];
                const isUploading = actionLoading[`photo_${order.id}`];
                return (
                  <View key={order.id} style={styles.card}>
                    <View style={styles.cardHeader}>
                      <View style={{ flex: 1, marginRight: 8 }}>
                        <Text style={styles.cardTitle} numberOfLines={1}>{productName}</Text>
                        <Text style={styles.cardSub}>#{order.orderNumber}{order.shippingCity ? ` · ${order.shippingCity}` : ''}</Text>
                      </View>
                      <View style={[styles.statusBadge, { backgroundColor: colors.bg }]}>
                        <Text style={[styles.statusBadgeText, { color: colors.text }]}>
                          {order.status.replace(/_/g, ' ')}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.progressContainer}>
                      <View style={styles.progressTextRow}>
                        <Text style={styles.progressLabel}>Progress</Text>
                        <Text style={styles.progressLabel}>{progress}%</Text>
                      </View>
                      <View style={styles.progressBarBg}>
                        <View style={[styles.progressBarFill, { width: `${progress}%` as any }]} />
                      </View>
                    </View>

                    {(order.daysLeft !== undefined) && (
                      <View style={styles.metaRow}>
                        <View style={styles.metaItem}>
                          <Clock size={14} color={order.daysLeft <= 2 ? '#E53E3E' : '#888'} />
                          <Text style={[styles.metaText, { color: order.daysLeft <= 2 ? '#E53E3E' : '#888' }]}>
                            {order.daysLeft > 0 ? `${order.daysLeft}d remaining` : 'Due today'}
                          </Text>
                        </View>
                      </View>
                    )}

                    <View style={styles.actionsRow}>
                      <TouchableOpacity
                        style={[styles.actionBtnSuccess, (isCompleting) && { opacity: 0.7 }]}
                        onPress={() => handleMarkComplete(order.id, order.orderNumber)}
                        disabled={isCompleting}
                      >
                        {isCompleting
                          ? <ActivityIndicator size="small" color="#4A6741" />
                          : <CheckCircle size={16} color="#4A6741" />
                        }
                        <Text style={styles.actionBtnSuccessText}>Mark Complete</Text>
                      </TouchableOpacity>
                      <View style={{ width: 10 }} />
                      <TouchableOpacity
                        style={[styles.actionBtnPrimary, isUploading && { opacity: 0.7 }]}
                        onPress={() => handleUploadPhoto(order.id, order.orderNumber)}
                        disabled={isUploading}
                      >
                        {isUploading
                          ? <ActivityIndicator size="small" color="#C17A5B" />
                          : <Camera size={16} color="#C17A5B" />
                        }
                        <Text style={styles.actionBtnPrimaryText}>Upload Photo</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                );
              })
            )}
          </View>
        )}

        {/* ── ARTISANS TAB ── */}
        {activeTab === 'artisans' && (
          <View>
            <View style={styles.sectionHeaderRow}>
              <Text style={styles.sectionTitle}>Artisans ({data.artisans.length})</Text>
              <View style={styles.chipsRow}>
                <View style={styles.chipSuccess}>
                  <Text style={styles.chipSuccessText}>{data.artisans.filter((a) => a.available).length} Free</Text>
                </View>
                <View style={styles.chipDanger}>
                  <Text style={styles.chipDangerText}>{data.artisans.filter((a) => !a.available).length} Busy</Text>
                </View>
              </View>
            </View>

            {data.artisans.length === 0 ? (
              <View style={styles.emptyCard}>
                <Users size={32} color="#ccc" />
                <Text style={styles.emptyText}>No artisans in cluster</Text>
              </View>
            ) : (
              data.artisans.map((artisan) => (
                <View key={artisan.id} style={styles.artisanCard}>
                  <View style={styles.artisanLeft}>
                    <View style={[styles.avatar, artisan.available ? styles.avatarSuccess : styles.avatarDanger]}>
                      <Text style={[styles.avatarText, artisan.available ? styles.avatarTextSuccess : styles.avatarTextDanger]}>
                        {artisan.name.charAt(0)}
                      </Text>
                    </View>
                    <View style={{ marginLeft: 12 }}>
                      <Text style={styles.artisanName}>{artisan.name}</Text>
                      <Text style={styles.artisanCraft}>{artisan.craft.replace(/_/g, ' ')}</Text>
                      <Text style={styles.artisanRating}>★ {artisan.quality.toFixed(1)}</Text>
                    </View>
                  </View>
                  <View style={styles.artisanRight}>
                    <View style={[styles.statusPill, artisan.available ? styles.statusPillSuccess : styles.statusPillDanger]}>
                      <Text style={[styles.statusPillText, artisan.available ? styles.statusPillTextSuccess : styles.statusPillTextDanger]}>
                        {artisan.available ? 'Available' : `${artisan.tasks} task${artisan.tasks !== 1 ? 's' : ''}`}
                      </Text>
                    </View>
                    <ChevronRight size={16} color="#C17A5B" style={{ marginTop: 8 }} />
                  </View>
                </View>
              ))
            )}
          </View>
        )}

        {/* ── INVENTORY TAB ── */}
        {activeTab === 'inventory' && (
          <View>
            <Text style={styles.sectionTitle}>Cluster Inventory</Text>

            {data.inventory.length === 0 ? (
              <View style={styles.card}>
                <Text style={styles.syncText}>No inventory items on record.</Text>
                <Text style={styles.syncTime}>Pull down to refresh</Text>
              </View>
            ) : (
              <View style={styles.card}>
                {data.inventory
                  .sort((a, b) => (a.quantity <= a.lowStockThreshold ? -1 : 1))
                  .map((inv) => {
                    const isLow = inv.quantity <= inv.lowStockThreshold;
                    return (
                      <View key={inv.id} style={styles.invRow}>
                        <View style={styles.invLeft}>
                          {isLow && <AlertCircle size={14} color="#E53E3E" style={{ marginRight: 6 }} />}
                          <Text style={styles.invItem}>{inv.product?.name || 'Item'}</Text>
                        </View>
                        <View style={[styles.invQty, isLow ? styles.invQtyLow : styles.invQtyOk]}>
                          <Text style={[styles.invQtyText, isLow ? styles.invQtyTextLow : styles.invQtyTextOk]}>
                            {inv.quantity} {inv.unit}
                          </Text>
                        </View>
                      </View>
                    );
                  })}
              </View>
            )}

            <View style={styles.printCard}>
              <Text style={styles.printTitle}>📄 Printable Payout Summary</Text>
              <Text style={styles.printDesc}>Generate a paper record of all artisan payments for offline verification.</Text>
              <TouchableOpacity
                style={styles.printBtn}
                onPress={() => Alert.alert('Payout Summary', 'Feature coming soon. This will generate a printable wage record for offline use.')}
              >
                <Text style={styles.printBtnText}>Generate & Print</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </ScrollView>

      {/* ── NOTIFICATIONS MODAL ── */}
      <Modal visible={showNotif} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setShowNotif(false)}>
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Notifications</Text>
            <View style={{ flexDirection: 'row', gap: 12 }}>
              {unreadCount > 0 && (
                <TouchableOpacity onPress={markAllRead}>
                  <Text style={styles.markAllText}>Mark all read</Text>
                </TouchableOpacity>
              )}
              <TouchableOpacity onPress={() => setShowNotif(false)}>
                <X size={22} color="#333" />
              </TouchableOpacity>
            </View>
          </View>

          {data.notifications.length === 0 ? (
            <View style={styles.loadingCenter}>
              <Bell size={32} color="#ccc" />
              <Text style={styles.emptyText}>No notifications yet</Text>
            </View>
          ) : (
            <FlatList
              data={data.notifications}
              keyExtractor={(item) => item.id}
              renderItem={({ item: notif }) => (
                <TouchableOpacity
                  style={[styles.notifRow, !notif.readAt && styles.notifUnread]}
                  onPress={() => markNotifRead(notif.id)}
                >
                  <View style={styles.notifDot}>
                    {!notif.readAt && <View style={styles.unreadDot} />}
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.notifTitle}>{notif.title}</Text>
                    <Text style={styles.notifBody}>{notif.body}</Text>
                    <Text style={styles.notifTime}>{new Date(notif.createdAt).toLocaleString()}</Text>
                  </View>
                </TouchableOpacity>
              )}
            />
          )}
        </View>
      </Modal>
    </View>
  );
}

// ── Styles ─────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9F7F1', paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0 },
  loadingCenter: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F9F7F1' },
  loadingText: { marginTop: 12, color: '#888', fontSize: 14 },

  // Login
  loginContainer: { flex: 1, backgroundColor: '#6B2D2D' },
  loginHeader: { alignItems: 'center', paddingTop: 80, paddingBottom: 40 },
  loginLogo: { fontSize: 34, fontWeight: 'bold', color: '#fff', letterSpacing: 2 },
  loginSubtitle: { color: 'rgba(255,255,255,0.7)', marginTop: 6, fontSize: 14 },
  loginCard: { flex: 1, backgroundColor: '#F9F7F1', borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 28 },
  loginTitle: { fontSize: 22, fontWeight: 'bold', color: '#333', marginBottom: 6 },
  loginDesc: { color: '#888', fontSize: 13, marginBottom: 20 },
  loginInput: { backgroundColor: '#fff', borderRadius: 14, padding: 14, fontSize: 15, color: '#333', borderWidth: 1, borderColor: '#E8E3D9', marginBottom: 16 },
  loginBtn: { backgroundColor: '#6B2D2D', borderRadius: 14, paddingVertical: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: 20 },
  loginBtnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  loginHint: { color: '#aaa', fontSize: 11, textAlign: 'center', lineHeight: 18 },

  // Header
  statusBar: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 8 },
  statusLeft: { flexDirection: 'row', alignItems: 'center' },
  statusText: { fontSize: 12, marginLeft: 6, fontWeight: '500' },
  langBtn: { paddingHorizontal: 8, paddingVertical: 3 },
  langText: { fontSize: 12, color: '#666' },
  header: { backgroundColor: '#6B2D2D', padding: 20, borderBottomLeftRadius: 20, borderBottomRightRadius: 20 },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  greeting: { color: 'rgba(255,255,255,0.7)', fontSize: 14 },
  leaderName: { color: '#FFF', fontSize: 22, fontWeight: 'bold', marginTop: 2 },
  clusterName: { color: 'rgba(255,255,255,0.6)', fontSize: 12 },
  bellBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.15)', justifyContent: 'center', alignItems: 'center' },
  badge: { position: 'absolute', top: -2, right: -2, backgroundColor: '#D4A853', minWidth: 16, height: 16, borderRadius: 8, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 2 },
  badgeText: { color: '#333', fontSize: 9, fontWeight: 'bold' },
  statsGrid: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 20 },
  statBox: { flex: 1, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 12, padding: 8, alignItems: 'center', marginHorizontal: 3 },
  statValue: { color: '#FFF', fontSize: 20, fontWeight: 'bold' },
  statLabel: { color: 'rgba(255,255,255,0.6)', fontSize: 10, marginTop: 2, textAlign: 'center' },

  // Tabs
  tabBar: { flexDirection: 'row', backgroundColor: '#FFF', paddingHorizontal: 10, paddingTop: 10, borderBottomWidth: 1, borderBottomColor: '#EFEFEF' },
  tabBtn: { flex: 1, alignItems: 'center', paddingBottom: 12, borderBottomWidth: 2, borderBottomColor: 'transparent' },
  activeTabBtn: { borderBottomColor: '#6B2D2D' },
  tabLabel: { fontSize: 12, marginTop: 4, color: '#888', fontWeight: '500' },
  activeTabLabel: { color: '#6B2D2D', fontWeight: 'bold' },

  // Content
  content: { padding: 16 },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', color: '#333', marginBottom: 12 },
  emptyCard: { backgroundColor: '#fff', borderRadius: 16, padding: 32, alignItems: 'center', marginBottom: 16 },
  emptyText: { color: '#888', fontSize: 14, marginTop: 10, fontWeight: '500' },
  emptySubText: { color: '#aaa', fontSize: 12, marginTop: 4 },

  // Order card
  card: { backgroundColor: '#FFF', borderRadius: 16, padding: 16, marginBottom: 16, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 },
  cardTitle: { fontSize: 15, fontWeight: 'bold', color: '#333' },
  cardSub: { fontSize: 12, color: '#888', marginTop: 2 },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12, flexShrink: 0 },
  statusBadgeText: { fontSize: 10, fontWeight: 'bold' },
  progressContainer: { marginBottom: 12 },
  progressTextRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  progressLabel: { fontSize: 12, color: '#666' },
  progressBarBg: { height: 6, backgroundColor: '#EFEFEF', borderRadius: 3 },
  progressBarFill: { height: 6, backgroundColor: '#C17A5B', borderRadius: 3 },
  metaRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 },
  metaItem: { flexDirection: 'row', alignItems: 'center' },
  metaText: { fontSize: 12, color: '#888', marginLeft: 6 },
  actionsRow: { flexDirection: 'row' },
  actionBtnSuccess: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#E8F5E9', paddingVertical: 10, borderRadius: 12, gap: 6 },
  actionBtnSuccessText: { color: '#4A6741', fontSize: 13, fontWeight: 'bold' },
  actionBtnPrimary: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#FDECE8', paddingVertical: 10, borderRadius: 12, gap: 6 },
  actionBtnPrimaryText: { color: '#C17A5B', fontSize: 13, fontWeight: 'bold' },

  // Artisans
  sectionHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  chipsRow: { flexDirection: 'row', gap: 8 },
  chipSuccess: { backgroundColor: '#E8F5E9', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 },
  chipSuccessText: { color: '#4A6741', fontSize: 10, fontWeight: 'bold' },
  chipDanger: { backgroundColor: '#FDECE8', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 },
  chipDangerText: { color: '#C17A5B', fontSize: 10, fontWeight: 'bold' },
  artisanCard: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#FFF', borderRadius: 16, padding: 16, marginBottom: 12, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8 },
  artisanLeft: { flexDirection: 'row', alignItems: 'center' },
  avatar: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
  avatarSuccess: { backgroundColor: '#E8F5E9' },
  avatarDanger: { backgroundColor: '#FDECE8' },
  avatarText: { fontSize: 16, fontWeight: 'bold' },
  avatarTextSuccess: { color: '#4A6741' },
  avatarTextDanger: { color: '#C17A5B' },
  artisanName: { fontSize: 14, fontWeight: 'bold', color: '#333' },
  artisanCraft: { fontSize: 12, color: '#888', marginTop: 2 },
  artisanRating: { fontSize: 10, color: '#D4A853', marginTop: 4, fontWeight: 'bold' },
  artisanRight: { alignItems: 'flex-end' },
  statusPill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  statusPillSuccess: { backgroundColor: '#E8F5E9' },
  statusPillDanger: { backgroundColor: '#FDECE8' },
  statusPillText: { fontSize: 10, fontWeight: 'bold' },
  statusPillTextSuccess: { color: '#4A6741' },
  statusPillTextDanger: { color: '#C17A5B' },

  // Inventory
  syncText: { textAlign: 'center', fontSize: 14, color: '#666', marginTop: 10 },
  syncTime: { textAlign: 'center', fontSize: 12, color: '#aaa', marginBottom: 20 },
  invList: { borderTopWidth: 1, borderTopColor: '#EFEFEF', paddingTop: 10 },
  invRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#F5F5F5' },
  invLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  invItem: { fontSize: 14, color: '#333' },
  invQty: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 },
  invQtyOk: { backgroundColor: '#E8F5E9' },
  invQtyLow: { backgroundColor: '#FEE2E2' },
  invQtyText: { fontSize: 12, fontWeight: 'bold' },
  invQtyTextOk: { color: '#4A6741' },
  invQtyTextLow: { color: '#E53E3E' },
  printCard: { backgroundColor: '#FFF8E6', borderRadius: 16, padding: 16, marginTop: 10, borderWidth: 1, borderColor: 'rgba(212,168,83,0.3)' },
  printTitle: { fontSize: 14, fontWeight: 'bold', color: '#8B7355', marginBottom: 6 },
  printDesc: { fontSize: 12, color: '#666', marginBottom: 12, lineHeight: 18 },
  printBtn: { backgroundColor: '#6B2D2D', paddingVertical: 12, borderRadius: 12, alignItems: 'center' },
  printBtnText: { color: '#FFF', fontSize: 14, fontWeight: 'bold' },

  // Notifications modal
  modalContainer: { flex: 1, backgroundColor: '#F9F7F1' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, borderBottomWidth: 1, borderBottomColor: '#EFEFEF', backgroundColor: '#fff' },
  modalTitle: { fontSize: 18, fontWeight: 'bold', color: '#333' },
  markAllText: { color: '#6B2D2D', fontSize: 13, fontWeight: '600' },
  notifRow: { padding: 16, borderBottomWidth: 1, borderBottomColor: '#F0EFEB', flexDirection: 'row', alignItems: 'flex-start' },
  notifUnread: { backgroundColor: '#FFFAF5' },
  notifDot: { width: 20, paddingTop: 4 },
  unreadDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#C17A5B' },
  notifTitle: { fontSize: 14, fontWeight: 'bold', color: '#333', marginBottom: 3 },
  notifBody: { fontSize: 13, color: '#666', marginBottom: 4, lineHeight: 18 },
  notifTime: { fontSize: 11, color: '#aaa' },
});
