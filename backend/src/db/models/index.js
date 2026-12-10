import Sequelize from 'sequelize';
import Event from './event.js';
import FormField from './formField.js';
import Organization from './organization.js';
import Registration from './registration.js';
import TicketCategory from './ticketCategory.js';
import { sequelize } from './sequelize.js';

const OrganizationModel = Organization(sequelize, Sequelize.DataTypes);
const EventModel = Event(sequelize, Sequelize.DataTypes);
const FormFieldModel = FormField(sequelize, Sequelize.DataTypes);
const TicketCategoryModel = TicketCategory(sequelize, Sequelize.DataTypes);
const RegistrationModel = Registration(sequelize, Sequelize.DataTypes);

const models = {
  Organization: OrganizationModel,
  Event: EventModel,
  FormField: FormFieldModel,
  TicketCategory: TicketCategoryModel,
  Registration: RegistrationModel,
};

Object.values(models).forEach((model) => {
  if (typeof model.associate === 'function') {
    model.associate(models);
  }
});

export {
  sequelize,
  OrganizationModel as Organization,
  EventModel as Event,
  FormFieldModel as FormField,
  TicketCategoryModel as TicketCategory,
  RegistrationModel as Registration,
};
export default sequelize;
