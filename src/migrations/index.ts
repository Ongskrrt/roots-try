import * as migration_20261203_134901_initial from './20261203_134901_initial';

export const migrations = [
  {
    up: migration_20261203_134901_initial.up,
    down: migration_20261203_134901_initial.down,
    name: '20261203_134901_initial'
  },
];
