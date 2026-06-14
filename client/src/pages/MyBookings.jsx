import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axios';

const formatDate = (value) => {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '-';
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' });
};

const getStatusChipStyle = (status) => {
  const key = String(status || '').toLowerCase();
  if (key === 'pending') return styles.statusPending;
  if (key === 'confirmed' || key === 'paid') return styles.statusConfirmed;
  if (key === 'cancelled') return styles.statusCancelled;
  if (key === 'completed' || key === 'visited') return styles.statusCompleted;
  if (key === 'payment_submitted') return styles.statusInfo;
  return styles.statusDefault;
};

const MyBookings = () => {
  const navigate = useNavigate();
  const [data, setData] = useState({ bookings: [], priestBookings: [], guideBookings: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('vip');

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const res = await API.get('/booking/mine');
        setData(res.data);
      } catch (err) {
        setError('Failed to fetch your bookings.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchBookings();
  }, []);

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <button onClick={() => navigate('/dashboard')} style={styles.backBtn}>
          ← Back to Dashboard
        </button>
        <section style={styles.hero}>
          <h1 style={styles.heroTitle}>My Bookings & Sevas</h1>
          <p style={styles.heroSub}>Manage all your VIP passes, Priest Sevas, and Guide trips in one place.</p>
        </section>

        <div style={styles.tabContainer}>
          <button
            style={activeTab === 'vip' ? styles.activeTab : styles.tab}
            onClick={() => setActiveTab('vip')}
          >
            VIP Darshan Passes ({data.bookings?.length || 0})
          </button>
          <button
            style={activeTab === 'priest' ? styles.activeTab : styles.tab}
            onClick={() => setActiveTab('priest')}
          >
            Priest Sevas ({data.priestBookings?.length || 0})
          </button>
          <button
            style={activeTab === 'guide' ? styles.activeTab : styles.tab}
            onClick={() => setActiveTab('guide')}
          >
            Guide Trips ({data.guideBookings?.length || 0})
          </button>
        </div>

        {loading ? (
          <div style={styles.infoBox}>Loading your bookings...</div>
        ) : error ? (
          <div style={styles.errorBox}>{error}</div>
        ) : (
          <div style={styles.contentArea}>
            {activeTab === 'vip' && (
              <div style={styles.grid}>
                {data.bookings.length === 0 ? (
                  <p style={styles.emptyText}>No VIP passes booked yet.</p>
                ) : (
                  data.bookings.map((b) => (
                    <div key={b._id} style={styles.card}>
                      <div style={styles.cardHeader}>
                        <h3 style={styles.cardTitle}>VIP Darshan Pass</h3>
                        <span style={{ ...styles.statusChip, ...getStatusChipStyle(b.status) }}>
                          {String(b.status).replace('_', ' ')}
                        </span>
                      </div>
                      <div style={styles.cardBody}>
                        <p><strong>Date:</strong> {formatDate(b.bookingDate)}</p>
                        <p><strong>Time Slot:</strong> {b.timeSlot || 'Any Time'}</p>
                        <p><strong>Members:</strong> {b.memberCount}</p>
                        <p><strong>Pass Code:</strong> {b.bookingCode || '-'}</p>
                      </div>
                      <div style={styles.cardFooter}>
                        {['confirmed', 'visited'].includes(String(b.status).toLowerCase()) && (
                          <button
                            style={styles.actionBtn}
                            onClick={() => navigate(`/booking/${b._id}/qr`)}
                          >
                            View QR Pass
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {activeTab === 'priest' && (
              <div style={styles.grid}>
                {data.priestBookings.length === 0 ? (
                  <p style={styles.emptyText}>No Priest sevas booked yet.</p>
                ) : (
                  data.priestBookings.map((b) => (
                    <div key={b._id} style={styles.card}>
                      <div style={styles.cardHeader}>
                        <h3 style={styles.cardTitle}>{b.ritualType}</h3>
                        <span style={{ ...styles.statusChip, ...getStatusChipStyle(b.status) }}>
                          {String(b.status).replace('_', ' ')}
                        </span>
                      </div>
                      <div style={styles.cardBody}>
                        <p><strong>Date:</strong> {formatDate(b.bookingDate)}</p>
                        <p><strong>Time Slot:</strong> {b.timeSlot}</p>
                        <p><strong>Priest:</strong> {b.priest?.name || 'Pending Assignment'}</p>
                        <p><strong>Total:</strong> Rs. {b.totalAmount}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {activeTab === 'guide' && (
              <div style={styles.grid}>
                {data.guideBookings.length === 0 ? (
                  <p style={styles.emptyText}>No Guide trips booked yet.</p>
                ) : (
                  data.guideBookings.map((b) => (
                    <div key={b._id} style={styles.card}>
                      <div style={styles.cardHeader}>
                        <h3 style={styles.cardTitle}>Guide Trip</h3>
                        <span style={{ ...styles.statusChip, ...getStatusChipStyle(b.status) }}>
                          {String(b.status).replace('_', ' ')}
                        </span>
                      </div>
                      <div style={styles.cardBody}>
                        <p><strong>Date:</strong> {formatDate(b.bookingDate)}</p>
                        <p><strong>Guide:</strong> {b.guide?.name || 'Pending Assignment'}</p>
                        <p><strong>Destinations:</strong> {b.places?.map(p => p.name).join(', ') || '-'}</p>
                        <p><strong>Total:</strong> Rs. {b.totalAmount}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

const styles = {
  page: {
    minHeight: '100vh',
    background: '#f2ebdf',
    padding: '24px',
    fontFamily: 'Calibri, sans-serif'
  },
  container: {
    maxWidth: '1000px',
    margin: '0 auto'
  },
  backBtn: {
    border: '1px solid #d9c4a3',
    background: '#fff8ed',
    color: '#5e3f20',
    borderRadius: '8px',
    padding: '8px 12px',
    cursor: 'pointer',
    marginBottom: '16px',
    fontWeight: 'bold'
  },
  hero: {
    background: 'linear-gradient(120deg, #4b130f, #7a2d17)',
    color: '#fff',
    borderRadius: '14px',
    padding: '30px 24px',
    boxShadow: '0 4px 15px rgba(0,0,0,0.1)',
    marginBottom: '20px'
  },
  heroTitle: {
    margin: '0 0 6px',
    fontSize: '32px',
    fontFamily: 'Georgia, serif'
  },
  heroSub: {
    margin: 0,
    opacity: 0.92,
    fontSize: '16px',
    color: '#fcfaf7'
  },
  tabContainer: {
    display: 'flex',
    gap: '10px',
    marginBottom: '20px',
    overflowX: 'auto',
    paddingBottom: '4px'
  },
  tab: {
    border: '1px solid #dec89f',
    background: '#fffaf0',
    borderRadius: '999px',
    padding: '10px 20px',
    cursor: 'pointer',
    fontWeight: '900',
    color: '#5d4122',
    whiteSpace: 'nowrap'
  },
  activeTab: {
    border: '1px solid #3D0A0A',
    background: '#3D0A0A',
    color: '#fff',
    borderRadius: '999px',
    padding: '10px 20px',
    cursor: 'pointer',
    fontWeight: '900',
    whiteSpace: 'nowrap'
  },
  contentArea: {
    minHeight: '300px'
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
    gap: '20px'
  },
  card: {
    background: '#fff',
    border: '1px solid #e2d5c3',
    borderRadius: '12px',
    padding: '20px',
    boxShadow: '0 4px 12px rgba(61, 10, 10, 0.08)',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between'
  },
  cardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    borderBottom: '1px solid #f0e6d3',
    paddingBottom: '12px',
    marginBottom: '12px'
  },
  cardTitle: {
    margin: 0,
    color: '#3D0A0A',
    fontSize: '18px',
    fontFamily: 'Georgia, serif'
  },
  cardBody: {
    color: '#444',
    fontSize: '14px',
    lineHeight: '1.6'
  },
  cardFooter: {
    marginTop: '16px',
    paddingTop: '16px',
    borderTop: '1px solid #f0e6d3',
    display: 'flex',
    justifyContent: 'flex-end'
  },
  actionBtn: {
    border: 'none',
    background: '#E8C97A',
    color: '#3D0A0A',
    borderRadius: '8px',
    padding: '8px 16px',
    cursor: 'pointer',
    fontWeight: 'bold',
    transition: 'transform 0.2s'
  },
  emptyText: {
    color: '#6d563f',
    fontSize: '16px',
    fontWeight: 'bold'
  },
  infoBox: {
    background: '#fffaf0',
    border: '1px solid #dec89f',
    padding: '16px',
    borderRadius: '8px',
    color: '#5d4122',
    textAlign: 'center',
    fontWeight: 'bold'
  },
  errorBox: {
    background: '#fff1f1',
    border: '1px solid #efb7b7',
    padding: '16px',
    borderRadius: '8px',
    color: '#a11f1f',
    textAlign: 'center',
    fontWeight: 'bold'
  },
  statusChip: {
    padding: '4px 8px',
    borderRadius: '999px',
    fontSize: '11px',
    fontWeight: '900',
    textTransform: 'uppercase'
  },
  statusPending: { background: '#fff7e8', color: '#9a5b11' },
  statusConfirmed: { background: '#eaf8ef', color: '#166534' },
  statusCancelled: { background: '#f3f4f6', color: '#374151' },
  statusCompleted: { background: '#ecfeff', color: '#0e7490' },
  statusInfo: { background: '#eff6ff', color: '#1e40af' },
  statusDefault: { background: '#f3f4f6', color: '#374151' }
};

export default MyBookings;
