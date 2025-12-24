import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert } from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';
import { useToast } from '../../contexts/ToastContext';
import Button from '../common/Button';
import TextInput from '../common/TextInput';
import LoadingSkeleton from '../common/LoadingSkeleton';

const PaymentPortalScreen = ({ navigation }) => {
  const { colors } = useTheme();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [bankInfo, setBankInfo] = useState({
    accountHolderName: '',
    routingNumber: '',
    accountNumber: '',
    confirmAccountNumber: '',
    bankName: '',
    accountType: 'checking',
  });
  const [isConnected, setIsConnected] = useState(false);
  const [existingAccount, setExistingAccount] = useState(null);

  useEffect(() => {
    loadExistingBankInfo();
  }, []);

  const loadExistingBankInfo = async () => {
    try {
      setLoading(true);
      // TODO: Replace with actual API call
      // const response = await paymentService.getBarberBankInfo();
      // setExistingAccount(response.data);
      // setIsConnected(response.data.isConnected);
    } catch (error) {
      console.error('Error loading bank info:', error);
    } finally {
      setLoading(false);
    }
  };

  const validateBankInfo = () => {
    const errors = {};
    
    if (!bankInfo.accountHolderName.trim()) {
      errors.accountHolderName = 'Account holder name is required';
    }
    
    if (!bankInfo.routingNumber.trim()) {
      errors.routingNumber = 'Routing number is required';
    } else if (bankInfo.routingNumber.length !== 9 || !/^\d+$/.test(bankInfo.routingNumber)) {
      errors.routingNumber = 'Routing number must be 9 digits';
    }
    
    if (!bankInfo.accountNumber.trim()) {
      errors.accountNumber = 'Account number is required';
    } else if (bankInfo.accountNumber.length < 4) {
      errors.accountNumber = 'Account number is too short';
    }
    
    if (bankInfo.accountNumber !== bankInfo.confirmAccountNumber) {
      errors.confirmAccountNumber = 'Account numbers do not match';
    }
    
    if (!bankInfo.bankName.trim()) {
      errors.bankName = 'Bank name is required';
    }
    
    return Object.keys(errors).length === 0 ? null : errors;
  };

  const handleSaveBankInfo = async () => {
    const errors = validateBankInfo();
    if (errors) {
      // Show errors in form
      return;
    }

    try {
      setSaving(true);
      // TODO: Replace with actual API call
      // await paymentService.saveBarberBankInfo(bankInfo);
      
      showToast({
        message: 'Bank account information saved successfully!',
        type: 'success',
      });
      
      setIsConnected(true);
      setExistingAccount({
        ...bankInfo,
        accountNumber: `****${bankInfo.accountNumber.slice(-4)}`,
        routingNumber: `****${bankInfo.routingNumber.slice(-4)}`,
      });
    } catch (error) {
      showToast({
        message: 'Failed to save bank information. Please try again.',
        type: 'error',
      });
      console.error('Error saving bank info:', error);
    } finally {
      setSaving(false);
    }
  };

  const handleDisconnect = () => {
    Alert.alert(
      'Disconnect Bank Account',
      'Are you sure you want to disconnect your bank account? You will need to set up payments again to receive payouts.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Disconnect',
          style: 'destructive',
          onPress: async () => {
            try {
              setSaving(true);
              // TODO: Replace with actual API call
              // await paymentService.disconnectBarberBankInfo();
              
              setIsConnected(false);
              setExistingAccount(null);
              setBankInfo({
                accountHolderName: '',
                routingNumber: '',
                accountNumber: '',
                confirmAccountNumber: '',
                bankName: '',
                accountType: 'checking',
              });
              
              showToast({
                message: 'Bank account disconnected successfully',
                type: 'success',
              });
            } catch (error) {
              showToast({
                message: 'Failed to disconnect bank account',
                type: 'error',
              });
            } finally {
              setSaving(false);
            }
          },
        },
      ]
    );
  };

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.header}>
          <LoadingSkeleton width={200} height={24} />
          <LoadingSkeleton width={300} height={16} style={{ marginTop: 8 }} />
        </View>
        <View style={styles.content}>
          <LoadingSkeleton width="100%" height={60} style={{ marginBottom: 16 }} />
          <LoadingSkeleton width="100%" height={60} style={{ marginBottom: 16 }} />
          <LoadingSkeleton width="100%" height={60} style={{ marginBottom: 16 }} />
          <LoadingSkeleton width="100%" height={60} style={{ marginBottom: 16 }} />
          <LoadingSkeleton width="100%" height={60} style={{ marginBottom: 16 }} />
        </View>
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
          Payment Portal
        </Text>
        <Text style={[styles.subtitle, { color: colors.text + '80' }]}>
          Connect your bank account to receive payments from bookings
        </Text>
      </View>

      <View style={styles.content}>
        {isConnected && existingAccount ? (
          <View style={styles.connectedContainer}>
            <View style={[styles.statusCard, { backgroundColor: colors.card }]}>
              <View style={styles.statusHeader}>
                <Text style={[styles.statusTitle, { color: colors.text }]}>
                  Bank Account Connected
                </Text>
                <View style={[styles.statusIndicator, { backgroundColor: '#51A851' }]} />
              </View>
              
              <View style={styles.accountInfo}>
                <Text style={[styles.infoLabel, { color: colors.text + '60' }]}>
                  Account Holder
                </Text>
                <Text style={[styles.infoValue, { color: colors.text }]}>
                  {existingAccount.accountHolderName}
                </Text>
                
                <Text style={[styles.infoLabel, { color: colors.text + '60' }]}>
                  Bank Name
                </Text>
                <Text style={[styles.infoValue, { color: colors.text }]}>
                  {existingAccount.bankName}
                </Text>
                
                <Text style={[styles.infoLabel, { color: colors.text + '60' }]}>
                  Account Number
                </Text>
                <Text style={[styles.infoValue, { color: colors.text }]}>
                  {existingAccount.accountNumber}
                </Text>
                
                <Text style={[styles.infoLabel, { color: colors.text + '60' }]}>
                  Routing Number
                </Text>
                <Text style={[styles.infoValue, { color: colors.text }]}>
                  {existingAccount.routingNumber}
                </Text>
              </View>
            </View>

            <View style={[styles.commissionInfo, { backgroundColor: colors.card }]}>
              <Text style={[styles.commissionTitle, { color: colors.text }]}>
                Commission Structure
              </Text>
              <Text style={[styles.commissionText, { color: colors.text + '80' }]}>
                • You receive 97% of each booking payment
              </Text>
              <Text style={[styles.commissionText, { color: colors.text + '80' }]}>
                • FETA platform takes 3% commission
              </Text>
              <Text style={[styles.commissionText, { color: colors.text + '80' }]}>
                • Payouts are processed within 2-3 business days
              </Text>
            </View>

            <Button
              title="Disconnect Bank Account"
              onPress={handleDisconnect}
              type="danger"
              loading={saving}
            />
          </View>
        ) : (
          <View style={styles.formContainer}>
            <View style={[styles.infoCard, { backgroundColor: colors.card }]}>
              <Text style={[styles.infoTitle, { color: colors.text }]}>
                Secure Payment Processing
              </Text>
              <Text style={[styles.infoText, { color: colors.text + '80' }]}>
                Your bank information is encrypted and securely stored. We use industry-standard security to protect your data.
              </Text>
            </View>

            <TextInput
              label="Account Holder Name"
              name="accountHolderName"
              value={bankInfo.accountHolderName}
              onChangeText={(text) => setBankInfo({ ...bankInfo, accountHolderName: text })}
              placeholder="Enter your full name"
              validations={[
                { required: true, message: 'Account holder name is required' }
              ]}
            />

            <TextInput
              label="Bank Name"
              name="bankName"
              value={bankInfo.bankName}
              onChangeText={(text) => setBankInfo({ ...bankInfo, bankName: text })}
              placeholder="e.g., Chase, Bank of America"
              validations={[
                { required: true, message: 'Bank name is required' }
              ]}
            />

            <TextInput
              label="Routing Number"
              name="routingNumber"
              value={bankInfo.routingNumber}
              onChangeText={(text) => setBankInfo({ ...bankInfo, routingNumber: text.replace(/[^0-9]/g, '') })}
              placeholder="9-digit routing number"
              keyboardType="numeric"
              maxLength={9}
              validations={[
                { required: true, message: 'Routing number is required' },
                { pattern: /^\d{9}$/, message: 'Routing number must be 9 digits' }
              ]}
            />

            <TextInput
              label="Account Number"
              name="accountNumber"
              value={bankInfo.accountNumber}
              onChangeText={(text) => setBankInfo({ ...bankInfo, accountNumber: text.replace(/[^0-9]/g, '') })}
              placeholder="Your bank account number"
              keyboardType="numeric"
              validations={[
                { required: true, message: 'Account number is required' },
                { minLength: 4, message: 'Account number is too short' }
              ]}
            />

            <TextInput
              label="Confirm Account Number"
              name="confirmAccountNumber"
              value={bankInfo.confirmAccountNumber}
              onChangeText={(text) => setBankInfo({ ...bankInfo, confirmAccountNumber: text.replace(/[^0-9]/g, '') })}
              placeholder="Re-enter your account number"
              keyboardType="numeric"
              validations={[
                { required: true, message: 'Please confirm your account number' },
                {
                  validate: (value) => value === bankInfo.accountNumber,
                  message: 'Account numbers do not match'
                }
              ]}
            />

            <Button
              title="Connect Bank Account"
              onPress={handleSaveBankInfo}
              loading={saving}
              style={styles.connectButton}
            />
          </View>
        )}
      </View>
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
  content: {
    padding: 20,
  },
  connectedContainer: {
    gap: 20,
  },
  statusCard: {
    borderRadius: 12,
    padding: 20,
  },
  statusHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  statusTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  statusIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  accountInfo: {
    gap: 12,
  },
  infoLabel: {
    fontSize: 12,
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  infoValue: {
    fontSize: 16,
    fontWeight: '500',
  },
  commissionInfo: {
    borderRadius: 12,
    padding: 20,
  },
  commissionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  commissionText: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 4,
  },
  formContainer: {
    gap: 16,
  },
  infoCard: {
    borderRadius: 12,
    padding: 16,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  infoText: {
    fontSize: 14,
    lineHeight: 20,
  },
  connectButton: {
    marginTop: 8,
  },
});

export default PaymentPortalScreen;
