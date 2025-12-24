class BasePresenter {
  constructor(view, controller) {
    this.view = view;
    this.controller = controller;
    this.isLoading = false;
    this.error = null;
  }

  // Lifecycle methods
  viewWillAppear() {}
  viewDidAppear() {}
  viewWillDisappear() {}
  viewDidDisappear() {}

  // State management
  setState(updates) {
    this.view.setState(updates);
  }

  // Error handling
  handleError(error) {
    console.error('Presenter Error:', error);
    this.setState({ 
      error: error.message || 'An error occurred',
      isLoading: false 
    });
  }

  // Loading state
  setLoading(isLoading) {
    this.isLoading = isLoading;
    this.setState({ isLoading });
  }

  // Format data for display
  formatData(data) {
    // To be overridden by child classes
    return data;
  }

  // Common CRUD operations
  async loadData() {
    try {
      this.setLoading(true);
      const { success, data, error } = await this.controller.findAll();
      
      if (success) {
        this.setState({ 
          data: this.formatData(data),
          error: null 
        });
      } else {
        this.handleError(new Error(error));
      }
    } catch (error) {
      this.handleError(error);
    } finally {
      this.setLoading(false);
    }
  }

  async createItem(itemData) {
    try {
      this.setLoading(true);
      const { success, data, error } = await this.controller.create(itemData);
      
      if (success) {
        await this.loadData(); // Refresh the list
        return { success: true, data };
      } else {
        this.handleError(new Error(error));
        return { success: false, error };
      }
    } catch (error) {
      this.handleError(error);
      return { success: false, error: error.message };
    } finally {
      this.setLoading(false);
    }
  }

  async updateItem(id, updates) {
    try {
      this.setLoading(true);
      const { success, data, error } = await this.controller.update(id, updates);
      
      if (success) {
        await this.loadData(); // Refresh the list
        return { success: true, data };
      } else {
        this.handleError(new Error(error));
        return { success: false, error };
      }
    } catch (error) {
      this.handleError(error);
      return { success: false, error: error.message };
    } finally {
      this.setLoading(false);
    }
  }

  async deleteItem(id) {
    try {
      this.setLoading(true);
      const { success, error } = await this.controller.delete(id);
      
      if (success) {
        await this.loadData(); // Refresh the list
        return { success: true };
      } else {
        this.handleError(new Error(error));
        return { success: false, error };
      }
    } catch (error) {
      this.handleError(error);
      return { success: false, error: error.message };
    } finally {
      this.setLoading(false);
    }
  }
}

export default BasePresenter;
