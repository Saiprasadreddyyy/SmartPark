
import PaymentStrategy from './paymentStrategy.js';

class CardPayment extends PaymentStrategy {
  async pay(amount) {
    console.log(`Processing Card payment of ₹${amount}`);

    return {
      success: true,
      method: 'card',
      amount
    };
  }
}

export default CardPayment;
