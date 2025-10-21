const Joi = require('joi');

const createValidation = (req, res, next) => {
  const schema = Joi.object({
    value: Joi.string().required()
  });

  const { error } = schema.validate(req.body);

  if (error) {
    return res.status(400).json({
      message: 'Invalid request body or missing "value" field',
      details: error.details[0].message
    });
  }

  next();
};

module.exports = { createValidation };
