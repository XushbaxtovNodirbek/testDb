import {
  schemaMigrations,
  createTable,
} from '@nozbe/watermelondb/Schema/migrations';

export default schemaMigrations({
  migrations: [
    {
      toVersion: 2,
      steps: [
        createTable({
          name: 'tasks',
          columns: [
            {name: 'task_id', type: 'number'},
            {name: 'title', type: 'string'},
            {name: 'completed', type: 'boolean'},
          ],
        }),
      ],
    },
  ],
});
