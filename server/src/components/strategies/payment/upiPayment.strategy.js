import PaymentStrategy from './paymentStrategy.js';

class UpiPayment extends PaymentStrategy {
  async pay(amount) {
    console.log(`Processing UPI payment of ₹${amount}`);

    return {
      success: true,
      method: 'upi',
      amount
    };
  }
}

export default UpiPayment;
