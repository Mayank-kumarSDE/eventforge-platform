import { Model } from 'sequelize';

export default (sequelize, DataTypes) => {
  class Event extends Model {
    static associate(models) {
      Event.belongsTo(models.Organization, {
        foreignKey: 'organization_id',
        as: 'organization',
      });
      Event.hasMany(models.FormField, {
        foreignKey: 'event_id',
        as: 'formFields',
      });
      Event.hasMany(models.TicketCategory, {
        foreignKey: 'event_id',
        as: 'ticketCategories',
      });
      Event.hasMany(models.Registration, {
        foreignKey: 'event_id',
        as: 'registrations',
      });
    }
  }

  Event.init(
    {
      id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        primaryKey: true,
        autoIncrement: true,
      },
      organization_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      title: {
        type: DataTypes.STRING(200),
        allowNull: false,
      },
      slug: {
        type: DataTypes.STRING(220),
        allowNull: false,
        unique: true,
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      category: {
        type: DataTypes.STRING(100),
        allowNull: false,
      },
      event_date: {
        type: DataTypes.DATEONLY,
        allowNull: false,
      },
      start_time: {
        type: DataTypes.TIME,
        allowNull: false,
      },
      end_time: {
        type: DataTypes.TIME,
        allowNull: false,
      },
      mode: {
        type: DataTypes.ENUM('online', 'offline'),
        allowNull: false,
        defaultValue: 'offline',
      },
      venue: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },
      organizer_details: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      contact_info: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },
      banner_url: {
        type: DataTypes.STRING(500),
        allowNull: true,
      },
      logo_url: {
        type: DataTypes.STRING(500),
        allowNull: true,
      },
      status: {
        type: DataTypes.ENUM('draft', 'published', 'closed', 'cancelled'),
        allowNull: false,
        defaultValue: 'draft',
      },
      landing_page_config: {
        type: DataTypes.JSON,
        allowNull: true,
      },
      max_registrations: {
        type: DataTypes.INTEGER,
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
      modelName: 'Event',
      tableName: 'events',
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
      underscored: true,
    }
  );

  return Event;
};
