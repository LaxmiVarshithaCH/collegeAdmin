const express = require('express');
const { createCrudController } = require('../controllers/crudController');

function createStudentRoutes(Model, requireAuth) {
  const router = express.Router();
  const controller = createCrudController(Model, 'Student');

  router.use(requireAuth);
  router.post('/', controller.create);
  router.get('/', controller.getAll);
  router.get('/:id', controller.getById);
  router.put('/:id', controller.update);
  router.delete('/:id', controller.remove);

  return router;
}

module.exports = { createStudentRoutes };
