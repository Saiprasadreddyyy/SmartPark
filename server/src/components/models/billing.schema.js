import mongoose from 'mongoose';
import {
  VehicleType,
  PaymentStatus,
  PaymentMethod
} from '../constants/enums.js';

const billingSchema = new mongoose.Schema({
  billId: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  ticketId: {
    type: String,
    required: true,
    ref: 'Ticket'
  },
  vehicleNumber: {
    type: String,
    required: true,
    uppercase: true
  },
  vehicleType: {
    type: String,
    required: true,
    enum: Object.values(VehicleType)
  },
  owner: {
    type: String,
    required: true
  },
  slotId: {
    type: String,
    required: true
  },
  entryTime: {
    type: Date,
    required: true
  },
  exitTime: {
    type: Date,
    required: true
  },
  duration: {
    hours: { type: Number, required: true },
    minutes: { type: Number, required: true },
    totalMinutes: { type: Number, required: true }
  },
  ratePerHour: {
    type: Number,
    required: true
  },
  amount: {
    type: Number,
    required: true
  },
  tax: {
    type: Number,
    default: 0
  },
  totalAmount: {
    type: Number,
    required: true
  },
  paymentStatus: {
    type: String,
    enum: Object.values(PaymentStatus),
    default: PaymentStatus.PENDING
  },
  paymentMethod: {
    type: String,
    enum: [...Object.values(PaymentMethod), null],
    default: null
  },
  paidAt: {
    type: Date,
    default: null
  }
}, {
  timestamps: true
});


billingSchema.index({ paymentStatus: 1 });
billingSchema.index({ vehicleNumber: 1 });
billingSchema.index({ createdAt: -1 });

const BillingModel = mongoose.model('Billing', billingSchema);

export default BillingModel;