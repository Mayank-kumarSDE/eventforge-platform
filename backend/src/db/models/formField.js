import { Model } from 'sequelize';

export default (sequelize, DataTypes) => {
  class FormField extends Model {
    static associate(models) {
      FormField.belongsTo(models.Event, {
        foreignKey: 'event_id',
        as: 'event',
      });
    }
  }

  FormField.init(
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
      label: {
        type: DataTypes.STRING(150),
        allowNull: false,
      },
      field_key: {
        type: DataTypes.STRING(100),
        allowNull: false,
      },
      field_type: {
        type: DataTypes.ENUM(
          'short_text',
          'long_text',
          'email',
          'phone',
          'number',
          'dropdown',
          'radio',
          'checkbox',
          'date'
        ),
        allowNull: false,
      },
      is_required: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      options: {
        type: DataTypes.JSON,
        allowNull: true,
      },
      validation_rules: {
        type: DataTypes.JSON,
        allowNull: true,
      },
      sort_order: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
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
      modelName: 'FormField',
      tableName: 'form_fields',
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
      underscored: true,
    }
  );

  return FormField;
};
