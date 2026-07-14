const { nanoid } = require("nanoid");

// Generates a readable admin key like "ADM-7F3KQ9XZP2"
const generateAdminKey = () => {
  const random = nanoid(10).toUpperCase();
  return `ADM-${random}`;
};

module.exports = generateAdminKey;
