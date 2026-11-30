import PaymentStrategy from './paymentStrategy.js';

class CashPayment extends PaymentStrategy {
  async pay(amount) {
    console.log(`Processing Cash payment of ₹${amount}`);

    return {
      success: true,
      method: 'cash',
      amount
    };
  }
}

export default CashPayment;
