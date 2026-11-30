
import { PaymentMethod } from '../../constants/enums.js';

import UpiPayment from './upiPayment.strategy.js';
import CardPayment from './cardPayment.strategy.js';
import CashPayment from './cashPayment.strategy.js';
import WalletPayment from './walletPayment.strategy.js';
import NetBankingPayment from './netBankingPayment.strategy.js';

class PaymentFactory {
  static strategies = new Map([
    [PaymentMethod.UPI, UpiPayment],
    [PaymentMethod.CARD, CardPayment],
    [PaymentMethod.CASH, CashPayment],
    [PaymentMethod.WALLET, WalletPayment],
    [PaymentMethod.NET_BANKING, NetBankingPayment]
  ]);

  static createPayment(method) {
    const Strategy = this.strategies.get(method);

    if (!Strategy) {
      throw new Error('Invalid payment method');
    }

    return new Strategy();
  }
}

export default PaymentFactory;
