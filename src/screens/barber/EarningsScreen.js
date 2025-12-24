import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';
import { useToast } from '../../contexts/ToastContext';
import Button from '../common/Button';
import LoadingSkeleton from '../common/LoadingSkeleton';
import paymentService from '../../services/paymentService';

const EarningsScreen = ({ navigation }) => {
  const { colors } = useTheme();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [earnings, setEarnings] = useState({
    stats: {
      totalEarnings: 0,
      totalBookings: 0,
      averageEarning: 0,
    },
    payments: [],
    pagination: {
      page: 1,
      limit: 20,
      total: 0,
      pages: 0,
    },
  });
  const [selectedPeriod, setSelectedPeriod] = useState('all');

  useEffect(() => {
    loadEarnings();
  }, [selectedPeriod]);

  const loadEarnings = async () => {
    try {
      setLoading(true);
      const barberId = 'current_barber_id'; // Replace with actual barber ID from auth context
      
      const filters = {};
      if (selectedPeriod !== 'all') {
        const now = new Date();
        const startDate = new Date();
        
        switch (selectedPeriod) {
          case 'week':
            startDate.setDate(now.getDate() - 7);
            break;
          case 'month':
            startDate.setMonth(now.getMonth() - 1);
            break;
          case 'year':
            startDate.setFullYear(now.getFullYear() - 1);
            break;
        }
        
        filters.startDate = startDate.toISOString();
        filters.endDate = now.toISOString();
      }
      
      const response = await paymentService.getBarberEarnings(barberId, filters);
      setEarnings(response);
    } catch (error) {
      showToast({
        message: 'Failed to load earnings data',
        type: 'error',
      });
      console.error('Error loading earnings:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadEarnings();
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const renderStatsCards = () => (
    <View style={styles.statsContainer}>
      <View style={[styles.statCard, { backgroundColor: colors.card }]}>
        <Text style={[styles.statLabel, { color: colors.text + '60' }]}>
          Total Earnings
        </Text>
        <Text style={[styles.statValue, { color: colors.primary }]}>
          {formatCurrency(earnings.stats.totalEarnings)}
        </Text>
      </View>
      
      <View style={[styles.statCard, { backgroundColor: colors.card }]}>
        <Text style={[styles.statLabel, { color: colors.text + '60' }]}>
          Total Bookings
        </Text>
        <Text style={[styles.statValue, { color: colors.text }]}>
          {earnings.stats.totalBookings}
        </Text>
      </View>
      
      <View style={[styles.statCard, { backgroundColor: colors.card }]}>
        <Text style={[styles.statLabel, { color: colors.text + '60' }]}>
          Average per Booking
        </Text>
        <Text style={[styles.statValue, { color: colors.text }]}>
          {formatCurrency(earnings.stats.averageEarning)}
        </Text>
      </View>
    </View>
  );

  const renderPeriodSelector = () => (
    <View style={styles.periodSelector}>
      {['all', 'week', 'month', 'year'].map((period) => (
        <Button
          key={period}
          title={period.charAt(0).toUpperCase() + period.slice(1)}
          onPress={() => setSelectedPeriod(period)}
          type={selectedPeriod === period ? 'primary' : 'text'}
          style={styles.periodButton}
        />
      ))}
    </View>
  );

  const renderTransactionItem = (payment) => (
    <View key={payment._id} style={[styles.transactionItem, { backgroundColor: colors.card }]}>
      <View style={styles.transactionHeader}>
        <View>
          <Text style={[styles.transactionDate, { color: colors.text + '60' }]}>
            {formatDate(payment.createdAt)}
          </Text>
          <Text style={[styles.transactionClient, { color: colors.text }]}>
            {payment.client?.name || 'Client'}
          </Text>
        </View>
        <View style={styles.transactionAmount}>
          <Text style={[styles.amount, { color: colors.primary }]}>
            {formatCurrency(payment.barberAmount)}
          </Text>
          <Text style={[styles.fee, { color: colors.text + '60' }]}>
            Platform fee: {formatCurrency(payment.platformFee)}
          </Text>
        </View>
      </View>
      
      <View style={styles.transactionDetails}>
        <Text style={[styles.service, { color: colors.text + '80' }]}>
          {payment.booking?.service || 'Haircut Service'}
        </Text>
        <View style={styles.statusContainer}>
          <View style={[
            styles.statusDot,
            { backgroundColor: payment.status === 'completed' ? '#51A851' : '#FFA500' }
          ]} />
          <Text style={[styles.status, { color: colors.text + '60' }]}>
            {payment.status.charAt(0).toUpperCase() + payment.status.slice(1)}
          </Text>
        </View>
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.header}>
          <LoadingSkeleton width={150} height={24} />
          <LoadingSkeleton width={200} height={16} style={{ marginTop: 8 }} />
        </View>
        
        <View style={styles.statsContainer}>
          <LoadingSkeleton width="100%" height={80} style={{ marginBottom: 16 }} />
          <LoadingSkeleton width="100%" height={80} style={{ marginBottom: 16 }} />
          <LoadingSkeleton width="100%" height={80} />
        </View>
        
        <View style={styles.transactionsContainer}>
          <LoadingSkeleton width="100%" height={60} style={{ marginBottom: 12 }} />
          <LoadingSkeleton width="100%" height={60} style={{ marginBottom: 12 }} />
          <LoadingSkeleton width="100%" height={60} style={{ marginBottom: 12 }} />
          <LoadingSkeleton width="100%" height={60} />
        </View>
      </View>
    );
  }

  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: colors.background }]}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>
          Earnings
        </Text>
        <Text style={[styles.subtitle, { color: colors.text + '80' }]}>
          Track your earnings and transaction history
        </Text>
      </View>

      {renderStatsCards()}
      
      {renderPeriodSelector()}

      <View style={styles.transactionsContainer}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          Recent Transactions
        </Text>
        
        {earnings.payments.length > 0 ? (
          earnings.payments.map(renderTransactionItem)
        ) : (
          <View style={[styles.emptyContainer, { backgroundColor: colors.card }]}>
            <Text style={[styles.emptyText, { color: colors.text + '60' }]}>
              No transactions found for this period
            </Text>
          </View>
        )}
      </View>

      {earnings.pagination.page < earnings.pagination.pages && (
        <View style={styles.loadMoreContainer}>
          <Button
            title="Load More"
            onPress={() => {
              // Load more transactions
              const nextPage = earnings.pagination.page + 1;
              // TODO: Implement load more functionality
            }}
            type="outline"
          />
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: 20,
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 22,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    marginHorizontal: 4,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 12,
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  periodSelector: {
    flexDirection: 'row',
    justifyContent: 'center',
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  periodButton: {
    flex: 1,
    marginHorizontal: 4,
  },
  transactionsContainer: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  transactionItem: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  transactionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  transactionDate: {
    fontSize: 12,
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  transactionClient: {
    fontSize: 16,
    fontWeight: '600',
  },
  transactionAmount: {
    alignItems: 'flex-end',
  },
  amount: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  fee: {
    fontSize: 12,
  },
  transactionDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  service: {
    fontSize: 14,
    flex: 1,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  status: {
    fontSize: 12,
    fontWeight: '500',
  },
  emptyContainer: {
    borderRadius: 12,
    padding: 40,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    textAlign: 'center',
  },
  loadMoreContainer: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
});

export default EarningsScreen;
