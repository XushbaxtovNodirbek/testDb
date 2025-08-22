import {appSchema, tableSchema} from '@nozbe/watermelondb';

export default appSchema({
  version: 2,
  tables: [
    tableSchema({
      name: 'tasks',
      columns: [
        {name: 'task_id', type: 'number'},
        {name: 'title', type: 'string'},
        {name: 'completed', type: 'boolean'},
      ],
    }),
  ],
});
