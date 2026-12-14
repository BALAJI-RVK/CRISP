import mongoose from 'mongoose';
const timelineEntrySchema = new mongoose.Schema({ note: { type: String, required: true, trim: true, maxlength: 3000 } }, { timestamps: { createdAt: true, updatedAt: false } });
const incidentSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 120 },
  description: { type: String, required: true, trim: true, maxlength: 5000 },
  errorMessage: { type: String, trim: true, maxlength: 10000, default: '' },
  severity: { type: String, enum: ['low','medium','high','critical'], default: 'medium' },
  status: { type: String, enum: ['open','investigating','resolved'], default: 'open' },
  tags: { type: [{ type: String, trim: true, maxlength: 30 }], default: [], validate: [v => v.length <= 10, 'A maximum of 10 tags is allowed.'] },
  timeline: { type: [timelineEntrySchema], default: [] },
  rootCause: { type: String, trim: true, maxlength: 5000, default: '' },
  resolution: { type: String, trim: true, maxlength: 5000, default: '' },
  preventionNotes: { type: String, trim: true, maxlength: 5000, default: '' },
  resolvedAt: { type: Date, default: null }
}, { timestamps: true, collection: 'incidents', strict: 'throw' });
incidentSchema.pre('validate', function() {
  if (this.status === 'resolved' && (!this.rootCause?.trim() || !this.resolution?.trim())) {
    this.invalidate('rootCause', 'Resolved incidents require a root cause and resolution.');
    this.invalidate('resolution', 'Resolved incidents require a root cause and resolution.');
  }
});
export default mongoose.models.Incident || mongoose.model('Incident', incidentSchema);
