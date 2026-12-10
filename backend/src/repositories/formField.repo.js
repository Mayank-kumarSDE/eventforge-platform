import { FormField, sequelize } from '../db/models/index.js';
import logger from '../config/logger.config.js';

export async function findFormFieldsByEventId(eventId) {
  return FormField.findAll({
    where: { event_id: eventId },
    order: [
      ['sort_order', 'ASC'],
      ['id', 'ASC'],
    ],
  });
}

export async function replaceFormFieldsForEvent(eventId, fields) {
  return sequelize.transaction(async (transaction) => {
    await FormField.destroy({
      where: { event_id: eventId },
      transaction,
    });

    if (fields.length === 0) {
      return [];
    }

    const created = await FormField.bulkCreate(
      fields.map((field) => ({
        ...field,
        event_id: eventId,
      })),
      { transaction }
    );

    logger.info(`Saved ${created.length} form fields for event ${eventId}`);
    return created;
  });
}
