import {Database} from '@nozbe/watermelondb';
import SQLiteAdapter from '@nozbe/watermelondb/adapters/sqlite';

import schema from './schema';
import migrations from './migrations';
import Task from './Task';

const adapter = new SQLiteAdapter({
  schema,
  migrations,
  // jsi: true /* Platform.OS === 'ios' */,
  onSetUpError: error => {
    console.log('Error setting up database:', error);
  },
});

export const database = new Database({
  adapter,
  modelClasses: [Task],
});
