Page({
  data: {
    notes: [],
    showEditPanel: false,
    isEditing: false,
    currentNote: {
      title: '',
      content: ''
    },
    editingIndex: -1
  },

  onLoad(options) {
    wx.setNavigationBarTitle({
      title: '记事本'
    });
    this.loadNotes();
  },

  loadNotes() {
    const notes = wx.getStorageSync('notes') || [];
    this.setData({
      notes
    });
  },

  addNote() {
    this.setData({
      showEditPanel: true,
      isEditing: false,
      currentNote: {
        title: '',
        content: ''
      },
      editingIndex: -1
    });
  },

  editNote(e) {
    const index = e.currentTarget.dataset.index;
    const note = this.data.notes[index];
    this.setData({
      showEditPanel: true,
      isEditing: true,
      currentNote: {...note},
      editingIndex: index
    });
  },

  cancelEdit() {
    this.setData({
      showEditPanel: false,
      currentNote: {
        title: '',
        content: ''
      },
      editingIndex: -1
    });
  },

  onTitleChange(e) {
    this.setData({
      'currentNote.title': e.detail.value
    });
  },

  onContentChange(e) {
    this.setData({
      'currentNote.content': e.detail.value
    });
  },

  saveNote() {
    const { currentNote, isEditing, editingIndex, notes } = this.data;
    const newNote = {
      ...currentNote,
      date: new Date().toLocaleString('zh-CN')
    };

    let updatedNotes;
    if (isEditing) {
      updatedNotes = [...notes];
      updatedNotes[editingIndex] = newNote;
    } else {
      updatedNotes = [newNote, ...notes];
    }

    wx.setStorageSync('notes', updatedNotes);
    this.setData({
      notes: updatedNotes,
      showEditPanel: false,
      currentNote: {
        title: '',
        content: ''
      },
      editingIndex: -1
    });

    wx.showToast({
      title: isEditing ? '笔记已更新' : '笔记已添加',
      icon: 'success'
    });
  }
});