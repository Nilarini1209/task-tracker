const { Schema, model } = require('mongoose');

const taskSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true, trim: true, maxlength: 100 },
  description: { type: String, trim: true, maxlength: 1000, default: '' },
  status: { type: String, enum: ['todo', 'in-progress', 'done'], default: 'todo' },
  priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
  dueDate: { type: Date },
}, { timestamps: true });

// Every query is scoped to one user and usually sorted by due date
taskSchema.index({ user: 1, dueDate: 1 });

module.exports = model('Task', taskSchema);
