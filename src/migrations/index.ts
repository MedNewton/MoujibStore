import * as migration_20261219_023603_initial from './20261219_023603_initial';
import * as migration_20261219_042130_blob_storage_fields from './20261219_042130_blob_storage_fields';

export const migrations = [
  {
    up: migration_20261219_023603_initial.up,
    down: migration_20261219_023603_initial.down,
    name: '20261219_023603_initial',
  },
  {
    up: migration_20261219_042130_blob_storage_fields.up,
    down: migration_20261219_042130_blob_storage_fields.down,
    name: '20261219_042130_blob_storage_fields'
  },
];
