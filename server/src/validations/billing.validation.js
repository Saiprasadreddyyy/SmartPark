
import { z } from 'zod';
import { PaymentMethod } from '../components/constants/enums.js';

export const generateBillSchema = z.object({
    ticketId: z.string().trim().min(1, 'Ticket ID is required')
});

export const processPaymentSchema = z.object({
    billId: z.string().trim().min(1, 'Bill ID is required'),
    paymentMethod: z.enum(Object.values(PaymentMethod))
});
