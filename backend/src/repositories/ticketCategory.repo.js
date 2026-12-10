import { Op, literal } from 'sequelize';
import { TicketCategory } from '../db/models/index.js';
import logger from '../config/logger.config.js';

export async function findTicketCategoriesByEventId(eventId) {
  return TicketCategory.findAll({
    where: { event_id: eventId },
    order: [['id', 'ASC']],
  });
}

export async function findTicketCategoryByIdAndEvent(ticketId, eventId) {
  return TicketCategory.findOne({
    where: {
      id: ticketId,
      event_id: eventId,
    },
  });
}

export async function createTicketCategory(data) {
  const ticket = await TicketCategory.create(data);
  logger.info(`TicketCategory ${ticket.id} created for event ${ticket.event_id}`);
  return ticket;
}

export async function updateTicketCategoryInstance(ticket, data) {
  await ticket.update(data);
  logger.info(`TicketCategory ${ticket.id} updated`);
  return ticket;
}

export async function deleteTicketCategoryInstance(ticket) {
  const id = ticket.id;
  await ticket.destroy();
  logger.info(`TicketCategory ${id} deleted`);
}

export async function incrementTicketRegisteredCountAtomically(ticketId, transaction) {
  const [affectedRows] = await TicketCategory.update(
    { registered_count: literal('registered_count + 1') },
    {
      where: {
        id: ticketId,
        registered_count: { [Op.lt]: literal('quantity') },
      },
      transaction,
    }
  );

  return affectedRows > 0;
}
