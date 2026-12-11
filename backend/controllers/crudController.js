const mongoose = require('mongoose');

function isInvalidId(id) {
  return !mongoose.isValidObjectId(id);
}

function sendError(res, error) {
  if (error.name === 'ValidationError') {
    return res.status(400).json({ message: error.message });
  }

  if (error.name === 'CastError') {
    return res.status(400).json({ message: 'Invalid record ID' });
  }

  if (error.code === 11000) {
    const field = Object.keys(error.keyPattern || {})[0] || 'value';
    return res.status(409).json({ message: `${field} already exists` });
  }

  console.error(error);
  return res.status(500).json({ message: 'Unable to process the request' });
}

function createCrudController(Model, label) {
  return {
    async create(req, res) {
      try {
        const record = await Model.create(req.body);
        res.status(201).json(record);
      } catch (error) {
        sendError(res, error);
      }
    },

    async getAll(req, res) {
      try {
        const records = await Model.find().sort({ createdAt: -1 });
        res.json(records);
      } catch (error) {
        sendError(res, error);
      }
    },

    async getById(req, res) {
      if (isInvalidId(req.params.id)) {
        return res.status(400).json({ message: 'Invalid record ID' });
      }

      try {
        const record = await Model.findById(req.params.id);
        if (!record) {
          return res.status(404).json({ message: `${label} not found` });
        }
        res.json(record);
      } catch (error) {
        sendError(res, error);
      }
    },

    async update(req, res) {
      if (isInvalidId(req.params.id)) {
        return res.status(400).json({ message: 'Invalid record ID' });
      }

      try {
        const record = await Model.findByIdAndUpdate(req.params.id, req.body, {
          new: true,
          runValidators: true,
        });
        if (!record) {
          return res.status(404).json({ message: `${label} not found` });
        }
        res.json(record);
      } catch (error) {
        sendError(res, error);
      }
    },

    async remove(req, res) {
      if (isInvalidId(req.params.id)) {
        return res.status(400).json({ message: 'Invalid record ID' });
      }

      try {
        const record = await Model.findByIdAndDelete(req.params.id);
        if (!record) {
          return res.status(404).json({ message: `${label} not found` });
        }
        res.json({ message: `${label} deleted successfully` });
      } catch (error) {
        sendError(res, error);
      }
    },
  };
}

module.exports = { createCrudController };
