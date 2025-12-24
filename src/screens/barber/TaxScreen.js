import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, Share } from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';
import { useToast } from '../../contexts/ToastContext';
import Button from '../common/Button';
import Card from '../common/Card';
import LoadingSkeleton from '../common/LoadingSkeleton';
import paymentService from '../../services/paymentService';

const TaxScreen = ({ navigation }) => {
  const { colors } = useTheme();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [taxInfo, setTaxInfo] = useState(null);

  useEffect(() => {
    loadTaxInfo();
  }, [selectedYear]);

  const loadTaxInfo = async () => {
    try {
      setLoading(true);
      const barberId = 'current_barber_id'; // Replace with actual barber ID from auth context
      
      const response = await fetch(`/api/tax/barber/${barberId}?year=${selectedYear}`);
      const data = await response.json();
      
      setTaxInfo(data);
    } catch (error) {
      showToast({
        message: 'Failed to load tax information',
        type: 'error',
      });
      console.error('Error loading tax info:', error);
    } finally {
      setLoading(false);
    }
  };

  const downloadTaxDocument = async (format = 'csv') => {
    try {
      const barberId = 'current_barber_id'; // Replace with actual barber ID from auth context
      
      const response = await fetch(
        `/api/tax/download/${barberId}?year=${selectedYear}&format=${format}`
      );
      
      if (format === 'csv') {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `tax-report-${selectedYear}.csv`;
        a.click();
        window.URL.revokeObjectURL(url);
      } else {
        const data = await response.json();
        const jsonData = JSON.stringify(data, null, 2);
        const blob = new Blob([jsonData], { type: 'application/json' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `tax-report-${selectedYear}.json`;
        a.click();
        window.URL.revokeObjectURL(url);
      }
      
      showToast({
        message: `Tax document downloaded successfully`,
        type: 'success',
      });
    } catch (error) {
      showToast({
        message: 'Failed to download tax document',
        type: 'error',
      });
      console.error('Error downloading document:', error);
    }
  };

  const shareTaxSummary = async () => {
    try {
      const summary = `
Tax Summary for ${selectedYear}
Total Earnings: $${taxInfo.earnings.total.toFixed(2)}
Platform Fees: $${taxInfo.earnings.platformFees.toFixed(2)}
Net Earnings: $${taxInfo.earnings.total.toFixed(2)}
Total Transactions: ${taxInfo.earnings.transactionCount}
1099 Required: ${taxInfo.tax1099.required ? 'Yes' : 'No'}
      `.trim();

      await Share.share({
        message: summary,
        title: `Tax Summary ${selectedYear}`,
      });
    } catch (error) {
      console.error('Error sharing tax summary:', error);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const renderTaxInfoCard = () => (
    <Card style={styles.card}>
      <Text style={[styles.cardTitle, { color: colors.text }]}>
        Tax Information for {selectedYear}
      </Text>
      
      <View style={styles.earningsRow}>
        <Text style={[styles.earningsLabel, { color: colors.text + '60' }]}>
          Total Earnings
        </Text>
        <Text style={[styles.earningsValue, { color: colors.primary }]}>
          {formatCurrency(taxInfo.earnings.total)}
        </Text>
      </View>
      
      <View style={styles.earningsRow}>
        <Text style={[styles.earningsLabel, { color: colors.text + '60' }]}>
          Platform Fees
        </Text>
        <Text style={[styles.earningsValue, { color: colors.text }]}>
          {formatCurrency(taxInfo.earnings.platformFees)}
        </Text>
      </View>
      
      <View style={styles.earningsRow}>
        <Text style={[styles.earningsLabel, { color: colors.text + '60' }]}>
          Total Transactions
        </Text>
        <Text style={[styles.earningsValue, { color: colors.text }]}>
          {taxInfo.earnings.transactionCount}
        </Text>
      </View>
      
      <View style={[styles.divider, { backgroundColor: colors.border }]} />
      
      <View style={styles.earningsRow}>
        <Text style={[styles.earningsLabel, { color: colors.text + '60' }]}>
          Average per Transaction
        </Text>
        <Text style={[styles.earningsValue, { color: colors.text }]}>
          {formatCurrency(taxInfo.earnings.averageEarning)}
        </Text>
      </View>
    </Card>
  );

  const render1099Info = () => (
    <Card style={styles.card}>
      <View style={styles.sectionHeader}>
        <Text style={[styles.cardTitle, { color: colors.text }]}>
          1099 Tax Form Information
        </Text>
        <View style={[
          styles.statusBadge,
          { backgroundColor: taxInfo.tax1099.required ? '#FFA500' : '#51A851' }
        ]}>
          <Text style={styles.statusText}>
            {taxInfo.tax1099.required ? 'Required' : 'Not Required'}
          </Text>
        </View>
      </View>
      
      <Text style={[styles.description, { color: colors.text + '80' }]}>
        {taxInfo.tax1099.required 
          ? `You've earned over $${taxInfo.tax1099.threshold} this year, so you'll receive a 1099-NEC form for tax reporting purposes.`
          : `You haven't reached the $${taxInfo.tax1099.threshold} threshold for 1099 reporting this year.`
        }
      </Text>
      
      <View style={styles.infoRow}>
        <Text style={[styles.infoLabel, { color: colors.text + '60' }]}>
          Form Type
        </Text>
        <Text style={[styles.infoValue, { color: colors.text }]}>
          {taxInfo.tax1099.formType}
        </Text>
      </View>
      
      <View style={styles.infoRow}>
        <Text style={[styles.infoLabel, { color: colors.text + '60' }]}>
          Threshold
        </Text>
        <Text style={[styles.infoValue, { color: colors.text }]}>
          {formatCurrency(taxInfo.tax1099.threshold)}
        </Text>
      </View>
      
      <View style={styles.infoRow}>
        <Text style={[styles.infoLabel, { color: colors.text + '60' }]}>
          Status
        </Text>
        <Text style={[styles.infoValue, { color: colors.text }]}>
          {taxInfo.tax1099.status.replace('_', ' ').toUpperCase()}
        </Text>
      </View>
    </Card>
  );

  const renderActions = () => (
    <Card style={styles.card}>
      <Text style={[styles.cardTitle, { color: colors.text }]}>
        Tax Documents
      </Text>
      
      <View style={styles.buttonGroup}>
        <Button
          title="Download CSV Report"
          onPress={() => downloadTaxDocument('csv')}
          type="outline"
          style={styles.actionButton}
        />
        
        <Button
          title="Download JSON Report"
          onPress={() => downloadTaxDocument('json')}
          type="outline"
          style={styles.actionButton}
        />
        
        <Button
          title="Share Summary"
          onPress={shareTaxSummary}
          type="outline"
          style={styles.actionButton}
        />
      </View>
    </Card>
  );

  const renderYearSelector = () => (
    <View style={styles.yearSelector}>
      <Text style={[styles.yearLabel, { color: colors.text }]}>
        Tax Year:
      </Text>
      <View style={styles.yearButtons}>
        {[2024, 2023, 2022].map((year) => (
          <Button
            key={year}
            title={year.toString()}
            onPress={() => setSelectedYear(year)}
            type={selectedYear === year ? 'primary' : 'outline'}
            style={styles.yearButton}
          />
        ))}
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
        
        <LoadingSkeleton width="100%" height={120} style={{ marginHorizontal: 20, marginBottom: 16 }} />
        <LoadingSkeleton width="100%" height={120} style={{ marginHorizontal: 20, marginBottom: 16 }} />
        <LoadingSkeleton width="100%" height={120} style={{ marginHorizontal: 20 }} />
      </View>
    );
  }

  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: colors.background }]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>
          Tax Information
        </Text>
        <Text style={[styles.subtitle, { color: colors.text + '80' }]}>
          View your earnings and tax documents
        </Text>
      </View>

      {renderYearSelector()}
      
      {taxInfo && (
        <>
          {renderTaxInfoCard()}
          {render1099Info()}
          {renderActions()}
        </>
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
  yearSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  yearLabel: {
    fontSize: 16,
    fontWeight: '600',
    marginRight: 12,
  },
  yearButtons: {
    flexDirection: 'row',
  },
  yearButton: {
    marginHorizontal: 4,
  },
  card: {
    marginHorizontal: 20,
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  earningsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  earningsLabel: {
    fontSize: 14,
    fontWeight: '500',
  },
  earningsValue: {
    fontSize: 16,
    fontWeight: '600',
  },
  divider: {
    height: 1,
    marginVertical: 12,
  },
  description: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  infoLabel: {
    fontSize: 14,
    fontWeight: '500',
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '600',
  },
  buttonGroup: {
    gap: 12,
  },
  actionButton: {
    marginBottom: 8,
  },
});

export default TaxScreen;
