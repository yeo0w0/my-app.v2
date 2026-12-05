import { Schema, Document, models, model } from 'mongoose';

export interface INotice extends Document {
  title: string;
  content: string;
  category: '업데이트' | '프로젝트' | '강의실습';
  createdAt: Date;
}

const NoticeSchema = new Schema<INotice>({
  title: { type: String, required: true },
  content: { type: String, required: true },
  category: {
    type: String,
    enum: ['업데이트', '프로젝트', '강의실습'],
    default: '업데이트',
  },
  createdAt: { type: Date, default: Date.now },
});

export default models.Notice || model<INotice>('Notice', NoticeSchema);
