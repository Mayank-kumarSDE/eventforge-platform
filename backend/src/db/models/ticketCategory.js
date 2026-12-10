import { Model } from 'sequelize';

export default (sequelize, DataTypes) => {
  class TicketCategory extends Model {
    static associate(models) {
      TicketCategory.belongsTo(models.Event, {
        foreignKey: 'event_id',
        as: 'event',
      });
      TicketCategory.hasMany(models.Registration, {
        foreignKey: 'ticket_category_id',
        as: 'registrations',
      });
    }
  }

  TicketCategory.init(
    {
      id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        primaryKey: true,
        autoIncrement: true,
      },
      event_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      name: {
        type: DataTypes.STRING(100),
        allowNull: false,
      },
      description: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      quantity: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      registered_count: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      reg_start: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      reg_end: {
        type: DataTypes.DATE,
        allowNull: true,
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
      modelName: 'TicketCategory',
      tableName: 'ticket_categories',
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
      underscored: true,
    }
  );

  return TicketCategory;
};
