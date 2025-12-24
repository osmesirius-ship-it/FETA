class BaseModel {
  constructor(attributes = {}) {
    this.attributes = { ...attributes };
  }

  get(attribute) {
    return this.attributes[attribute];
  }

  set(attribute, value) {
    this.attributes[attribute] = value;
    return this;
  }

  toJSON() {
    return { ...this.attributes };
  }

  // Abstract methods to be implemented by child classes
  static async find(id) {}
  static async findAll() {}
  async save() {}
  async delete() {}
}

export default BaseModel;
