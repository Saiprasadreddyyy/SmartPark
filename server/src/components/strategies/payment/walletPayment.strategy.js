import PaymentStrategy from './paymentStrategy.js';

class WalletPayment extends PaymentStrategy {
  async pay(amount) {
    console.log(`Processing Wallet payment of ₹${amount}`);

    return {
      success: true,
      method: 'wallet',
      amount
    };
  }
}

export default WalletPayment;
