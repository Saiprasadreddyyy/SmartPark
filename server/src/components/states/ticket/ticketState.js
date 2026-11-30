class TicketState {
    constructor(ticket) {
        this.ticket = ticket;
    }

    async complete() {
        throw new Error('complete() must be implemented by subclasses');
    }
}

export default TicketState;