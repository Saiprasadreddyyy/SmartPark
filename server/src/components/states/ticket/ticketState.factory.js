import { TicketStatus } from '../../constants/enums.js';

import ActiveTicketState from './activeTicketState.js';
import CompletedTicketState from './completedTicketState.js';

class TicketStateFactory {
    static createState(ticket) {
        switch (ticket.status) {
            case TicketStatus.ACTIVE:
                return new ActiveTicketState(ticket);

            case TicketStatus.COMPLETED:
                return new CompletedTicketState(ticket);

            default:
                throw new Error(`Invalid ticket state: ${ticket.status}`);
        }
    }
}

export default TicketStateFactory;