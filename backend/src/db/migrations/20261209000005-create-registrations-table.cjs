'use strict';

module.exports = {
  async up(queryInterface) {
    await queryInterface.sequelize.query(`
      CREATE TABLE IF NOT EXISTS registrations (
        id INT AUTO_INCREMENT PRIMARY KEY,
        registration_code VARCHAR(30) NOT NULL UNIQUE,
        event_id INT NOT NULL,
        ticket_category_id INT NOT NULL,
        participant_name VARCHAR(150) NOT NULL,
        participant_email VARCHAR(255) NOT NULL,
        participant_phone VARCHAR(30) NULL,
        form_responses JSON NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        CONSTRAINT fk_registrations_event
          FOREIGN KEY (event_id) REFERENCES events(id)
          ON DELETE CASCADE,
        CONSTRAINT fk_registrations_ticket_category
          FOREIGN KEY (ticket_category_id) REFERENCES ticket_categories(id)
          ON DELETE RESTRICT,
        INDEX idx_registrations_event_created (event_id, created_at),
        INDEX idx_registrations_ticket (ticket_category_id),
        INDEX idx_registrations_email (participant_email)
      );
    `);
  },

  async down(queryInterface) {
    await queryInterface.sequelize.query(`
      DROP TABLE IF EXISTS registrations;
    `);
  },
};
