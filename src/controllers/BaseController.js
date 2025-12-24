class BaseController {
  constructor(service) {
    this.service = service;
  }

  // CRUD Operations
  async create(data) {
    try {
      const result = await this.service.create(data);
      return { success: true, data: result };
    } catch (error) {
      console.error(`Error in ${this.constructor.name}.create:`, error);
      return { success: false, error: error.message };
    }
  }

  async findById(id) {
    try {
      const result = await this.service.findById(id);
      if (!result) {
        return { success: false, error: 'Not found', status: 404 };
      }
      return { success: true, data: result };
    } catch (error) {
      console.error(`Error in ${this.constructor.name}.findById:`, error);
      return { success: false, error: error.message };
    }
  }

  async findAll(filters = {}) {
    try {
      const results = await this.service.findAll(filters);
      return { success: true, data: results };
    } catch (error) {
      console.error(`Error in ${this.constructor.name}.findAll:`, error);
      return { success: false, error: error.message };
    }
  }

  async update(id, data) {
    try {
      const result = await this.service.update(id, data);
      if (!result) {
        return { success: false, error: 'Not found', status: 404 };
      }
      return { success: true, data: result };
    } catch (error) {
      console.error(`Error in ${this.constructor.name}.update:`, error);
      return { success: false, error: error.message };
    }
  }

  async delete(id) {
    try {
      const result = await this.service.delete(id);
      if (!result) {
        return { success: false, error: 'Not found', status: 404 };
      }
      return { success: true, data: { id } };
    } catch (error) {
      console.error(`Error in ${this.constructor.name}.delete:`, error);
      return { success: false, error: error.message };
    }
  }
}

export default BaseController;
