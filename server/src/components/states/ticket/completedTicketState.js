import TicketState from  './ticketState.js';

class CompletedTicketState extends TicketState {
    async complete() {
        throw new Error('Ticket is already completed');
    }
}

export default CompletedTicketState;