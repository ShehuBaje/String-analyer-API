const express = require('express');
const router = express.Router();
const StringsController = require('../controllers/stringsController');
const { createValidation } = require('../middlewares/validations');

router.post('/', createValidation, StringsController.create);

router.get('/', StringsController.getAll);

router.get('/filter-by-natural-language', StringsController.filterByNaturalLanguage);

router.get('/:value', StringsController.getByValue);

router.delete('/:value', StringsController.deleteByValue);

module.exports = router;