const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[0-9+\-\s]{7,15}$/;

const isValidEmail = (email) => typeof email === 'string' && EMAIL_REGEX.test(email.trim());

const isValidPhone = (phone) => typeof phone === 'string' && PHONE_REGEX.test(phone.trim());

const isPositiveNumber = (value) => {
  const num = Number(value);
  return Number.isFinite(num) && num > 0;
};

const validateProductPayload = (body) => {
  const errors = [];
  if (!body.name || typeof body.name !== 'string' || body.name.trim().length < 2) {
    errors.push('Product name must be at least 2 characters.');
  }
  if (!isPositiveNumber(body.price)) {
    errors.push('Product price must be a positive number.');
  }
  if (body.mrp !== undefined && body.mrp !== '' && !isPositiveNumber(body.mrp)) {
    errors.push('MRP must be a positive number.');
  }
  if (!body.size || typeof body.size !== 'string' || !body.size.trim()) {
    errors.push('Product size is required.');
  }
  if (Array.isArray(body.thicknessOptions)) {
    for (const opt of body.thicknessOptions) {
      if (!opt.name || !isPositiveNumber(opt.price) || !isPositiveNumber(opt.mrp)) {
        errors.push('Each thickness option must have a name, positive MRP, and positive price.');
        break;
      }
    }
  }
  return errors;
};

const validateOrderPayload = (body) => {
  const errors = [];
  if (!body.name || typeof body.name !== 'string' || body.name.trim().length < 2) {
    errors.push('Customer name is required.');
  }
  if (!body.phone || !isValidPhone(body.phone)) {
    errors.push('Please enter a valid phone number.');
  }
  if (!body.address || typeof body.address !== 'string' || body.address.trim().length < 5) {
    errors.push('Please enter a complete delivery address.');
  }
  if (!Array.isArray(body.cartItems) || body.cartItems.length === 0) {
    errors.push('Cart must contain at least one item.');
  }
  if (!['COD', 'UPI'].includes(body.paymentMethod)) {
    errors.push('Payment method must be COD or UPI.');
  }
  if (body.paymentMethod === 'UPI' && (!body.transactionId || !String(body.transactionId).trim())) {
    errors.push('Transaction ID is required for UPI payments.');
  }
  return errors;
};

module.exports = {
  isValidEmail,
  isValidPhone,
  isPositiveNumber,
  validateProductPayload,
  validateOrderPayload,
};
