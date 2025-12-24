import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

class PaymentService {
  // Get barber's bank information
  async getBarberBankInfo(barberId) {
    try {
      const response = await axios.get(`${API_BASE_URL}/payment/bank-info/${barberId}`);
      return response.data;
    } catch (error) {
      throw new Error('Failed to fetch bank information');
    }
  }

  // Save barber's bank information
  async saveBarberBankInfo(barberId, bankInfo) {
    try {
      const response = await axios.post(`${API_BASE_URL}/payment/bank-info/${barberId}`, bankInfo);
      return response.data;
    } catch (error) {
      throw new Error('Failed to save bank information');
    }
  }

  // Disconnect barber's bank account
  async disconnectBarberBankInfo(barberId) {
    try {
      const response = await axios.delete(`${API_BASE_URL}/payment/bank-info/${barberId}`);
      return response.data;
    } catch (error) {
      throw new Error('Failed to disconnect bank account');
    }
  }

  // Process payment for a booking
  async processBookingPayment(bookingId, amount, barberId) {
    try {
      const response = await axios.post(`${API_BASE_URL}/payment/process`, {
        bookingId,
        amount,
        barberId,
      });
      return response.data;
    } catch (error) {
      throw new Error('Failed to process payment');
    }
  }

  // Get barber's earnings and transaction history
  async getBarberEarnings(barberId, filters = {}) {
    try {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value) params.append(key, value);
      });
      
      const response = await axios.get(`${API_BASE_URL}/payment/earnings/${barberId}?${params.toString()}`);
      return response.data;
    } catch (error) {
      throw new Error('Failed to fetch earnings');
    }
  }

  // Get commission breakdown for a specific booking
  async getBookingCommissionBreakdown(bookingId) {
    try {
      const response = await axios.get(`${API_BASE_URL}/payment/commission/${bookingId}`);
      return response.data;
    } catch (error) {
      throw new Error('Failed to fetch commission breakdown');
    }
  }

  // Request payout for barber
  async requestPayout(barberId, amount) {
    try {
      const response = await axios.post(`${API_BASE_URL}/payment/payout/${barberId}`, { amount });
      return response.data;
    } catch (error) {
      throw new Error('Failed to request payout');
    }
  }

  // Get payout history
  async getPayoutHistory(barberId, filters = {}) {
    try {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value) params.append(key, value);
      });
      
      const response = await axios.get(`${API_BASE_URL}/payment/payouts/${barberId}?${params.toString()}`);
      return response.data;
    } catch (error) {
      throw new Error('Failed to fetch payout history');
    }
  }
}

export default new PaymentService();
