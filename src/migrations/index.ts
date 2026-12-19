import * as migration_20261219_023603_initial from './20261219_023603_initial';

export const migrations = [
  {
    up: migration_20261219_023603_initial.up,
    down: migration_20261219_023603_initial.down,
    name: '20261219_023603_initial'
  },
];
