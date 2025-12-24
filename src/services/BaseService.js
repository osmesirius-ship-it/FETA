import BaseModel from '../models/BaseModel';

class BaseService {
  constructor(model) {
    if (!(model.prototype instanceof BaseModel)) {
      throw new Error('Model must be an instance of BaseModel');
    }
    this.Model = model;
  }

  // Create a new record
  async create(data) {
    try {
      const instance = new this.Model(data);
      return await instance.save();
    } catch (error) {
      console.error('Error in BaseService.create:', error);
      throw error;
    }
  }

  // Find a record by ID
  async findById(id) {
    try {
      return await this.Model.find(id);
    } catch (error) {
      console.error('Error in BaseService.findById:', error);
      throw error;
    }
  }

  // Find all records with optional filters
  async findAll(filters = {}) {
    try {
      return await this.Model.findAll(filters);
    } catch (error) {
      console.error('Error in BaseService.findAll:', error);
      throw error;
    }
  }

  // Update a record
  async update(id, updates) {
    try {
      const instance = await this.Model.find(id);
      if (!instance) return null;
      
      // Apply updates
      Object.entries(updates).forEach(([key, value]) => {
        instance.set(key, value);
      });
      
      return await instance.save();
    } catch (error) {
      console.error('Error in BaseService.update:', error);
      throw error;
    }
  }

  // Delete a record
  async delete(id) {
    try {
      const instance = await this.Model.find(id);
      if (!instance) return false;
      
      await instance.delete();
      return true;
    } catch (error) {
      console.error('Error in BaseService.delete:', error);
      throw error;
    }
  }

  // Count records with optional filters
  async count(filters = {}) {
    try {
      const results = await this.findAll(filters);
      return results.length;
    } catch (error) {
      console.error('Error in BaseService.count:', error);
      throw error;
    }
  }

  // Find one record that matches the filters
  async findOne(filters = {}) {
    try {
      const results = await this.findAll(filters);
      return results.length > 0 ? results[0] : null;
    } catch (error) {
      console.error('Error in BaseService.findOne:', error);
      throw error;
    }
  }

  // Check if a record exists with the given filters
  async exists(filters = {}) {
    try {
      const count = await this.count(filters);
      return count > 0;
    } catch (error) {
      console.error('Error in BaseService.exists:', error);
      throw error;
    }
  }
}

export default BaseService;
