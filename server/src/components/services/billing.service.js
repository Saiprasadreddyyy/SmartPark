import { v4 as uuidv4 } from 'uuid';
import BillingModel from '../models/billing.schema.js';
import TicketModel from '../models/ticket.model.js';
import { releaseSlot } from './releaseSlot.service.js';
import PaymentFactory from '../strategies/payment/payment.factory.js';
import {
  VehicleType,
  TicketStatus,
  PaymentStatus,
  PaymentMethod
} from '../constants/enums.js';


const PARKING_RATES = {
  [VehicleType.CAR]: 40,
  [VehicleType.MOTORBIKE]: 30,
  [VehicleType.LARGE]: 60
};


const TAX_RATE = 0.18; 


function calculateDuration(entryTime, exitTime) {
  const entry = new Date(entryTime);
  const exit = new Date(exitTime);
  
  const totalMinutes = Math.ceil((exit - entry) / (1000 * 60)); // Round up to nearest minute
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  
  return {
    hours,
    minutes,
    totalMinutes
  };
}


function calculateCharges(vehicleType, duration) {
  const ratePerHour = PARKING_RATES[vehicleType];
  
  
  const chargeableHours = Math.max(1, Math.ceil(duration.totalMinutes / 60));
  const amount = ratePerHour * chargeableHours;
  
  const tax = amount * TAX_RATE;
  
  const totalAmount = amount + tax;
  
  return {
    ratePerHour,
    amount: parseFloat(amount.toFixed(2)),
    tax: parseFloat(tax.toFixed(2)),
    totalAmount: parseFloat(totalAmount.toFixed(2))
  };
}


async function generateBill(ticketId) {
  try {
    const ticket = await TicketModel.findOne({ id: ticketId });
    
    if (!ticket) {
      throw new Error(`Ticket ${ticketId} not found`);
    }
    
    if (ticket.status !== TicketStatus.ACTIVE){
      throw new Error('Ticket is not active');
    }
    
    const exitTime = new Date();
    const duration = calculateDuration(ticket.timestamp, exitTime);
    const charges = calculateCharges(ticket.vehicleType, duration);
    
    const bill = new BillingModel({
      billId: `BILL-${uuidv4().substring(0, 8).toUpperCase()}`,
      ticketId: ticket.id,
      vehicleNumber: ticket.vehicleNumber,
      vehicleType: ticket.vehicleType,
      owner: ticket.owner,
      slotId: ticket.slotId,
      entryTime: ticket.timestamp,
      exitTime: exitTime,
      duration: duration,
      ratePerHour: charges.ratePerHour,
      amount: charges.amount,
      tax: charges.tax,
      totalAmount: charges.totalAmount,
      paymentStatus: PaymentStatus.PENDING
    });
    
    await bill.save();
    
    return {
      bill: bill.toObject(),
      message: `Bill generated successfully. Total: ₹${charges.totalAmount}`
    };
  } catch (error) {
    console.error('Error generating bill:', error);
    throw error;
  }
}


async function processPayment(billId, paymentMethod) {
  try {
    const bill = await BillingModel.findOne({ billId });

    if (!bill) {
      throw new Error(`Bill ${billId} not found`);
    }

    if (bill.paymentStatus === PaymentStatus.PAID) {
      throw new Error('Bill already paid');
    }

    // Factory selects the appropriate payment strategy
    const paymentStrategy = PaymentFactory.createPayment(paymentMethod);

    // Strategy processes the payment
    const paymentResult = await paymentStrategy.pay(bill.totalAmount);

    if (!paymentResult.success) {
      throw new Error('Payment failed');
    }

    // Update billing record
    bill.paymentStatus = PaymentStatus.PAID;
    bill.paymentMethod = paymentMethod;
    bill.paidAt = new Date();

    await bill.save();

    // Release parking slot after successful payment
    const releaseResult = await releaseSlot(bill.ticketId);

    return {
      bill: bill.toObject(),
      release: releaseResult,
      message: 'Payment successful and vehicle exited'
    };

  } catch (error) {
    console.error('Error processing payment:', error);
    throw error;
  }
}


async function getBillByTicket(ticketId) {
  try {
    const bill = await BillingModel.findOne({ ticketId }).sort({ createdAt: -1 });
    return bill;
  } catch (error) {
    console.error('Error getting bill:', error);
    throw error;
  }
}

async function getAllBills(filters = {}) {
  try {
    const {
      paymentStatus,
      vehicleType,
      startDate,
      endDate,
      limit = 50,
      skip = 0
    } = filters;
    
    const query = {};
    
    if (paymentStatus) {
      query.paymentStatus = paymentStatus;
    }
    
    if (vehicleType) {
      query.vehicleType = vehicleType;
    }
    
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }
    
    const bills = await BillingModel
      .find(query)
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(skip);
    
    const total = await BillingModel.countDocuments(query);
    
    return {
      bills,
      total,
      limit,
      skip
    };
  } catch (error) {
    console.error('Error getting bills:', error);
    throw error;
  }
}

async function getRevenueStats(startDate, endDate) {
  try {
    const matchStage = {
      paymentStatus: PaymentStatus.PAID
    };
    
    if (startDate || endDate) {
      matchStage.paidAt = {};
      if (startDate) matchStage.paidAt.$gte = new Date(startDate);
      if (endDate) matchStage.paidAt.$lte = new Date(endDate);
    }
    
    const stats = await BillingModel.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$totalAmount' },
          totalAmount: { $sum: '$amount' },
          totalTax: { $sum: '$tax' },
          totalBills: { $sum: 1 },
          byVehicleType: {
            $push: {
              vehicleType: '$vehicleType',
              amount: '$totalAmount'
            }
          }
        }
      }
    ]);
    

    const vehicleTypeStats = await BillingModel.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: '$vehicleType',
          count: { $sum: 1 },
          revenue: { $sum: '$totalAmount' }
        }
      }
    ]);
    
    return {
      totalRevenue: stats[0]?.totalRevenue || 0,
      totalAmount: stats[0]?.totalAmount || 0,
      totalTax: stats[0]?.totalTax || 0,
      totalBills: stats[0]?.totalBills || 0,
      byVehicleType: vehicleTypeStats
    };
  } catch (error) {
    console.error('Error getting revenue stats:', error);
    throw error;
  }
}

export {
  generateBill,
  processPayment,
  getBillByTicket,
  getAllBills,
  getRevenueStats,
  PARKING_RATES
};