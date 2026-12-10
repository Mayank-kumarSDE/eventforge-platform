'use strict';

module.exports = {
  async up(queryInterface) {
    await queryInterface.sequelize.query(`
      CREATE TABLE IF NOT EXISTS form_fields (
        id INT AUTO_INCREMENT PRIMARY KEY,
        event_id INT NOT NULL,
        label VARCHAR(150) NOT NULL,
        field_key VARCHAR(100) NOT NULL,
        field_type ENUM(
          'short_text',
          'long_text',
          'email',
          'phone',
          'number',
          'dropdown',
          'radio',
          'checkbox',
          'date'
        ) NOT NULL,
        is_required BOOLEAN NOT NULL DEFAULT FALSE,
        options JSON NULL,
        validation_rules JSON NULL,
        sort_order INT NOT NULL DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        CONSTRAINT fk_form_fields_event
          FOREIGN KEY (event_id) REFERENCES events(id)
          ON DELETE CASCADE,
        UNIQUE KEY uq_form_fields_event_key (event_id, field_key),
        INDEX idx_form_fields_event_order (event_id, sort_order)
      );
    `);
  },

  async down(queryInterface) {
    await queryInterface.sequelize.query(`
      DROP TABLE IF EXISTS form_fields;
    `);
  },
};
