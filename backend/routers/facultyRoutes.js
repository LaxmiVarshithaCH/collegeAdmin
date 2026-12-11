const express = require('express');
const { createCrudController } = require('../controllers/crudController');

function createFacultyRoutes(Model, requireAuth) {
  const router = express.Router();
  const controller = createCrudController(Model, 'Faculty');

  router.use(requireAuth);
  router.post('/', controller.create);
  router.get('/', controller.getAll);
  router.get('/:id', controller.getById);
  router.put('/:id', controller.update);
  router.delete('/:id', controller.remove);

  return router;
}

module.exports = { createFacultyRoutes };
