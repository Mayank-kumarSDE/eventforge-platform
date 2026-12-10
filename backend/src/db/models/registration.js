import { Model } from 'sequelize';

export default (sequelize, DataTypes) => {
  class Registration extends Model {
    static associate(models) {
      Registration.belongsTo(models.Event, {
        foreignKey: 'event_id',
        as: 'event',
      });
      Registration.belongsTo(models.TicketCategory, {
        foreignKey: 'ticket_category_id',
        as: 'ticketCategory',
      });
    }
  }

  Registration.init(
    {
      id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        primaryKey: true,
        autoIncrement: true,
      },
      registration_code: {
        type: DataTypes.STRING(30),
        allowNull: false,
        unique: true,
      },
      event_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      ticket_category_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      participant_name: {
        type: DataTypes.STRING(150),
        allowNull: false,
      },
      participant_email: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },
      participant_phone: {
        type: DataTypes.STRING(30),
        allowNull: true,
      },
      form_responses: {
        type: DataTypes.JSON,
        allowNull: false,
      },
      created_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      updated_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },
    },
    {
      sequelize,
      modelName: 'Registration',
      tableName: 'registrations',
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
      underscored: true,
    }
  );

  return Registration;
};
