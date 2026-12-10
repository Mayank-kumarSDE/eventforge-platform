'use strict';

module.exports = {
  async up(queryInterface) {
    await queryInterface.sequelize.query(`
      CREATE TABLE IF NOT EXISTS ticket_categories (
        id INT AUTO_INCREMENT PRIMARY KEY,
        event_id INT NOT NULL,
        name VARCHAR(100) NOT NULL,
        description VARCHAR(255) NULL,
        quantity INT NOT NULL,
        registered_count INT NOT NULL DEFAULT 0,
        reg_start DATETIME NULL,
        reg_end DATETIME NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        CONSTRAINT fk_ticket_categories_event
          FOREIGN KEY (event_id) REFERENCES events(id)
          ON DELETE CASCADE,
        INDEX idx_ticket_categories_event (event_id)
      );
    `);
  },

  async down(queryInterface) {
    await queryInterface.sequelize.query(`
      DROP TABLE IF EXISTS ticket_categories;
    `);
  },
};
