import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../api/axios';

const formatDate = (value) => {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '-';
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' });
};

const getStatusChipStyle = (status) => {
  const key = String(status || '').toLowerCase();
  if (key === 'pending') return styles.statusPending;
  if (key === 'settled') return styles.statusConfirmed;
  if (key === 'cancelled') return styles.statusCancelled;
  return styles.statusDefault;
};

const MyPayouts = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [payouts, setPayouts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchPayouts = async () => {
      try {
        const res = await API.get('/payouts/mine');
        setPayouts(res.data.payouts || []);
      } catch (err) {
        setError('Failed to fetch your payouts.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchPayouts();
  }, []);

  const totalEarned = payouts
    .filter(p => p.status === 'settled')
    .reduce((sum, p) => sum + p.amount, 0);

  const pendingAmount = payouts
    .filter(p => p.status === 'pending')
    .reduce((sum, p) => sum + p.amount, 0);

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <button onClick={() => navigate(`/${user?.role || 'dashboard'}`)} style={styles.backBtn}>
          ← Back to Dashboard
        </button>

        <section style={styles.hero}>
          <h1 style={styles.heroTitle}>My Earnings & Payouts</h1>
          <p style={styles.heroSub}>Track your pending and settled payouts for completed sevas and trips.</p>
          
          <div style={styles.statsContainer}>
            <div style={styles.statBox}>
              <span style={styles.statLabel}>Pending Settlement</span>
              <span style={styles.statValue}>Rs. {pendingAmount}</span>
            </div>
            <div style={styles.statBox}>
              <span style={styles.statLabel}>Total Settled</span>
              <span style={styles.statValue}>Rs. {totalEarned}</span>
            </div>
          </div>
        </section>

        {loading ? (
          <div style={styles.infoBox}>Loading your earnings ledger...</div>
        ) : error ? (
          <div style={styles.errorBox}>{error}</div>
        ) : (
          <div style={styles.contentArea}>
            {payouts.length === 0 ? (
              <p style={styles.emptyText}>No earnings recorded yet.</p>
            ) : (
              <div style={styles.grid}>
                {payouts.map((p) => {
                  const bd = p.bookingDetails || {};
                  const devotee = bd.devotee || {};
                  const isRefundDebt = p.sourceType === 'refund_debt';

                  return (
                    <div key={p._id} style={{ ...styles.card, borderLeft: isRefundDebt ? '4px solid #ef4444' : '4px solid #E8C97A' }}>
                      <div style={styles.cardHeader}>
                        <h3 style={styles.cardTitle}>
                          {isRefundDebt ? 'Refund Deduction' : 'Service Payout'}
                        </h3>
                        <span style={{ ...styles.statusChip, ...getStatusChipStyle(p.status) }}>
                          {String(p.status).replace('_', ' ')}
                        </span>
                      </div>
                      <div style={styles.cardBody}>
                        <div style={styles.amountBox}>
                          <span style={styles.amountLabel}>Amount:</span>
                          <span style={{ ...styles.amountValue, color: isRefundDebt ? '#ef4444' : '#10B981' }}>
                            Rs. {p.amount}
                          </span>
                        </div>
                        <p><strong>Created:</strong> {formatDate(p.createdAt)}</p>
                        {p.status === 'settled' && p.settledAt && (
                          <p><strong>Settled:</strong> {formatDate(p.settledAt)}</p>
                        )}
                        <hr style={styles.divider} />
                        <h4 style={styles.subTitle}>Devotee Information</h4>
                        <p><strong>Name:</strong> {devotee.name || 'Unknown'}</p>
                        <p><strong>Mobile:</strong> {devotee.mobile || '-'}</p>
                        <p><strong>Service Date:</strong> {formatDate(bd.bookingDate)}</p>
                        <p><strong>Type:</strong> {bd.ritualType || (bd.places ? bd.places.map(pl => pl.name).join(', ') : '-')}</p>
                      </div>
                    </div>
                  );
                })}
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
    marginBottom: '30px'
  },
  heroTitle: {
    margin: '0 0 6px',
    fontSize: '32px',
    fontFamily: 'Georgia, serif'
  },
  heroSub: {
    margin: '0 0 24px 0',
    opacity: 0.92,
    fontSize: '16px',
    color: '#fcfaf7'
  },
  statsContainer: {
    display: 'flex',
    gap: '20px',
    flexWrap: 'wrap'
  },
  statBox: {
    background: 'rgba(255, 255, 255, 0.1)',
    border: '1px solid rgba(255, 255, 255, 0.2)',
    borderRadius: '10px',
    padding: '16px 20px',
    minWidth: '200px',
    display: 'flex',
    flexDirection: 'column'
  },
  statLabel: {
    fontSize: '14px',
    textTransform: 'uppercase',
    letterSpacing: '1px',
    opacity: 0.8,
    marginBottom: '8px'
  },
  statValue: {
    fontSize: '28px',
    fontWeight: '900',
    color: '#E8C97A'
  },
  contentArea: {
    minHeight: '300px'
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
    gap: '24px'
  },
  card: {
    background: '#fff',
    borderRadius: '12px',
    padding: '24px',
    boxShadow: '0 4px 12px rgba(61, 10, 10, 0.08)',
    display: 'flex',
    flexDirection: 'column'
  },
  cardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    borderBottom: '1px solid #f0e6d3',
    paddingBottom: '12px',
    marginBottom: '16px'
  },
  cardTitle: {
    margin: 0,
    color: '#3D0A0A',
    fontSize: '18px',
    fontFamily: 'Georgia, serif',
    fontWeight: 'bold'
  },
  cardBody: {
    color: '#444',
    fontSize: '14px',
    lineHeight: '1.6'
  },
  amountBox: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    background: '#f9f9f9',
    padding: '10px 14px',
    borderRadius: '8px',
    marginBottom: '16px'
  },
  amountLabel: {
    fontWeight: 'bold',
    color: '#333'
  },
  amountValue: {
    fontSize: '18px',
    fontWeight: '900'
  },
  divider: {
    border: 'none',
    borderTop: '1px dashed #dcdcdc',
    margin: '16px 0'
  },
  subTitle: {
    margin: '0 0 10px 0',
    color: '#666',
    fontSize: '13px',
    textTransform: 'uppercase',
    letterSpacing: '0.5px'
  },
  emptyText: {
    color: '#6d563f',
    fontSize: '18px',
    fontWeight: 'bold',
    textAlign: 'center',
    padding: '40px 0'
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
    padding: '4px 10px',
    borderRadius: '999px',
    fontSize: '12px',
    fontWeight: '900',
    textTransform: 'uppercase'
  },
  statusPending: { background: '#fff7e8', color: '#9a5b11' },
  statusConfirmed: { background: '#eaf8ef', color: '#166534' },
  statusCancelled: { background: '#f3f4f6', color: '#374151' },
  statusDefault: { background: '#f3f4f6', color: '#374151' }
};

export default MyPayouts;
