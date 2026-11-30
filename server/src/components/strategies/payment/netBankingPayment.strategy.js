
import PaymentStrategy from './paymentStrategy.js';

class NetBankingPayment extends PaymentStrategy {
  async pay(amount) {
    console.log(`Processing Net Banking payment of ₹${amount}`);

    return {
      success: true,
      method: 'net_banking',
      amount
    };
  }
}

export default NetBankingPayment;
