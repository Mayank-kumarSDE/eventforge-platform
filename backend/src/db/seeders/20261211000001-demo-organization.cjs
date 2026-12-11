'use strict';

const bcrypt = require('bcryptjs');

module.exports = {
  async up(queryInterface) {
    const existing = await queryInterface.sequelize.query(
      `SELECT id FROM organizations WHERE email = 'demo@addonevents.local' LIMIT 1;`
    );

    if (existing[0].length === 0) {
      const passwordHash = await bcrypt.hash('Demo@12345', 10);
      await queryInterface.sequelize.query(
        `INSERT INTO organizations (name, email, phone, password_hash, description, is_active)
         VALUES ('Demo Tech Club', 'demo@addonevents.local', '+91 9876543210', :passwordHash, 'Sample organization account for testing and review.', TRUE);`,
        { replacements: { passwordHash } }
      );
    }
  },

  async down(queryInterface) {
    await queryInterface.sequelize.query(
      `DELETE FROM organizations WHERE email = 'demo@addonevents.local';`
    );
  },
};
