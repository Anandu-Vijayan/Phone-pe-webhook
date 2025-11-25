/**
 * Utility functions for amount conversion
 * PhonePe sends amounts in paise (smallest currency unit)
 * 1 Rupee = 100 Paise
 */

/**
 * Convert paise to rupees
 * @param {number} paise - Amount in paise
 * @returns {number} Amount in rupees
 */
const paiseToRupees = (paise) => {
  if (!paise || isNaN(paise)) return 0;
  return paise / 100;
};

/**
 * Convert rupees to paise
 * @param {number} rupees - Amount in rupees
 * @returns {number} Amount in paise
 */
const rupeesToPaise = (rupees) => {
  if (!rupees || isNaN(rupees)) return 0;
  return Math.round(rupees * 100);
};

/**
 * Format amount with currency symbol
 * @param {number} paise - Amount in paise
 * @returns {string} Formatted string (e.g., "₹100.00")
 */
const formatAmount = (paise) => {
  const rupees = paiseToRupees(paise);
  return `₹${rupees.toFixed(2)}`;
};

/**
 * Extract amount from PhonePe payload and convert
 * @param {object} payload - PhonePe webhook payload
 * @returns {object} Object with both paise and rupees
 */
const extractAmount = (payload) => {
  const amountInPaise = payload?.amount || 
                       payload?.payload?.amount || 
                       payload?.data?.amount || 
                       0;
  
  return {
    amountInPaise: amountInPaise,
    amountInRupees: paiseToRupees(amountInPaise),
    formattedAmount: formatAmount(amountInPaise),
  };
};

module.exports = {
  paiseToRupees,
  rupeesToPaise,
  formatAmount,
  extractAmount,
};

