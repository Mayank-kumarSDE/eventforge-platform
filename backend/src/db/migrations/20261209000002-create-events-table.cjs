'use strict';

module.exports = {
  async up(queryInterface) {
    await queryInterface.sequelize.query(`
      CREATE TABLE IF NOT EXISTS events (
        id INT AUTO_INCREMENT PRIMARY KEY,
        organization_id INT NOT NULL,
        title VARCHAR(200) NOT NULL,
        slug VARCHAR(220) NOT NULL UNIQUE,
        description TEXT NOT NULL,
        category VARCHAR(100) NOT NULL,
        event_date DATE NOT NULL,
        start_time TIME NOT NULL,
        end_time TIME NOT NULL,
        mode ENUM('online', 'offline') NOT NULL DEFAULT 'offline',
        venue VARCHAR(255) NOT NULL,
        organizer_details TEXT NULL,
        contact_info VARCHAR(255) NOT NULL,
        banner_url VARCHAR(500) NULL,
        logo_url VARCHAR(500) NULL,
        status ENUM('draft', 'published', 'closed', 'cancelled') NOT NULL DEFAULT 'draft',
        landing_page_config JSON NULL,
        max_registrations INT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        CONSTRAINT fk_events_organization
          FOREIGN KEY (organization_id) REFERENCES organizations(id)
          ON DELETE CASCADE,
        INDEX idx_events_org_date (organization_id, event_date),
        INDEX idx_events_status (status)
      );
    `);
  },

  async down(queryInterface) {
    await queryInterface.sequelize.query(`
      DROP TABLE IF EXISTS events;
    `);
  },
};
