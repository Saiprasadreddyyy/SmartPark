
class PaymentStrategy {
  async pay(amount) {
    throw new Error('pay() method must be implemented');
  }
}

export default PaymentStrategy;
