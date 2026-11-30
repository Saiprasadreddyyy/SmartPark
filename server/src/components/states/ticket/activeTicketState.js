import TicketState from './ticketState.js';
import { TicketStatus } from '../../constants/enums.js';

class ActiveTicketState extends TicketState {
    async complete() {
        this.ticket.status = TicketStatus.COMPLETED;
        this.ticket.exitTime = new Date();

        await this.ticket.save();

        return this.ticket;
    }
}

export default ActiveTicketState;