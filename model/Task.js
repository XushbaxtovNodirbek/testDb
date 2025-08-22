// model/Post.js
import {Model} from '@nozbe/watermelondb';
import {text, field} from '@nozbe/watermelondb/decorators';

export default class Task extends Model {
  static table = 'tasks';

  @text('title') title;
  @field('completed') completed;
  @field('task_id') taskId;
}
