
import { v4 as uuidv4 } from 'uuid';
import SlotModel from '../models/slot.model.js';
import TicketModel from '../models/ticket.model.js';
import {
  getNearestSlot,
  removeSlotFromAvailability,
  addSlotToAvailability
} from './redisAvailability.service.js';
import { emitSlotAllocated } from '../sockets/parking.socket.js';
import {
  Gate,
  VehicleType,
  TicketStatus
} from '../constants/enums.js';

async function allocateSlot({
  gateId,
  vehicleType,
  vehicleNumber,
  owner,
  userId
}) {

  if (!gateId || !vehicleType || !vehicleNumber || !owner) {
    throw new Error('Missing required fields');
  }

  if (!Object.values(Gate).includes(gateId)) {
    throw new Error(`Invalid gate: ${gateId}`);
  }

  if (!Object.values(VehicleType).includes(vehicleType)) {
    throw new Error(`Invalid vehicle type: ${vehicleType}`);
  }


  const result = await getNearestSlot(gateId, vehicleType);

  if (!result) {
    throw new Error(`No available ${vehicleType} slots`);
  }

  const { slotId, distance } = result;


  const ticketId = uuidv4();


  const slot = await SlotModel.findOneAndUpdate(
    {
      id: slotId,
      occupied: false
    },
    {
      $set: {
        occupied: true,
        currentTicket: ticketId
      }
    },
    {
      new: true
    }
  );


  if (!slot) {
    await removeSlotFromAvailability(slotId);
    throw new Error(`Slot ${slotId} is already occupied`);
  }

  const ticket = new TicketModel({
    id: ticketId,
    userId,
    slotId,
    vehicleNumber: vehicleNumber.toUpperCase(),
    owner,
    gateId,
    vehicleType,
    timestamp: new Date(),
    status: TicketStatus.ACTIVE
  });

  try {
    await ticket.save();
  } catch (error) {
    await SlotModel.updateOne(
      {
        id: slotId,
        currentTicket: ticketId
      },
      {
        $set: {
          occupied: false,
          currentTicket: null
        }
      }
    );
     await addSlotToAvailability(slotId);

    throw error;
  }


  await removeSlotFromAvailability(slotId);


  emitSlotAllocated({
    slotId: slot.id,
    vehicleType: slot.type,
    gateId
  });


  return {
    slot: {
      id: slot.id,
      floor: slot.floor,
      type: slot.type,
      coords: slot.coords,
      occupied: slot.occupied,
      currentTicket: slot.currentTicket
    },
    ticket: {
      id: ticket.id,
      slotId: ticket.slotId,
      vehicleNumber: ticket.vehicleNumber,
      owner: ticket.owner,
      gateId: ticket.gateId,
      vehicleType: ticket.vehicleType,
      timestamp: ticket.timestamp
    },
    distance: distance.toFixed(2)
  };
}

export { allocateSlot };
