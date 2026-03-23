Page({
  data: {
    todos: [],
    showEditPanel: false,
    isEditing: false,
    currentTodo: {
      title: '',
      desc: ''
    },
    editingIndex: -1
  },

  onLoad(options) {
    wx.setNavigationBarTitle({
      title: '待办提醒'
    });
    this.loadTodos();
  },

  loadTodos() {
    const todos = wx.getStorageSync('todos') || [];
    this.setData({
      todos
    });
  },

  addTodo() {
    this.setData({
      showEditPanel: true,
      isEditing: false,
      currentTodo: {
        title: '',
        desc: ''
      },
      editingIndex: -1
    });
  },

  editTodo(e) {
    const index = e.currentTarget.dataset.index;
    const todo = this.data.todos[index];
    this.setData({
      showEditPanel: true,
      isEditing: true,
      currentTodo: {...todo},
      editingIndex: index
    });
  },

  deleteTodo(e) {
    const index = e.currentTarget.dataset.index;
    const todos = [...this.data.todos];
    todos.splice(index, 1);
    wx.setStorageSync('todos', todos);
    this.setData({
      todos
    });
    wx.showToast({
      title: '待办已删除',
      icon: 'success'
    });
  },

  toggleTodo(e) {
    const index = e.currentTarget.dataset.index;
    const todos = [...this.data.todos];
    todos[index].completed = !todos[index].completed;
    wx.setStorageSync('todos', todos);
    this.setData({
      todos
    });
  },

  cancelEdit() {
    this.setData({
      showEditPanel: false,
      currentTodo: {
        title: '',
        desc: ''
      },
      editingIndex: -1
    });
  },

  onTitleChange(e) {
    this.setData({
      'currentTodo.title': e.detail.value
    });
  },

  onDescChange(e) {
    this.setData({
      'currentTodo.desc': e.detail.value
    });
  },

  saveTodo() {
    const { currentTodo, isEditing, editingIndex, todos } = this.data;
    if (!currentTodo.title.trim()) {
      wx.showToast({
        title: '请输入待办标题',
        icon: 'none'
      });
      return;
    }

    const newTodo = {
      ...currentTodo,
      completed: false,
      date: new Date().toLocaleString('zh-CN')
    };

    let updatedTodos;
    if (isEditing) {
      updatedTodos = [...todos];
      updatedTodos[editingIndex] = newTodo;
    } else {
      updatedTodos = [newTodo, ...todos];
    }

    wx.setStorageSync('todos', updatedTodos);
    this.setData({
      todos: updatedTodos,
      showEditPanel: false,
      currentTodo: {
        title: '',
        desc: ''
      },
      editingIndex: -1
    });

    wx.showToast({
      title: isEditing ? '待办已更新' : '待办已添加',
      icon: 'success'
    });
  }
});