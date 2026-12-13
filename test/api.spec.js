const test = require('node:test');
const assert = require('node:assert/strict');
const { ValidationPipe, BadRequestException, ForbiddenException } = require('@nestjs/common');

const { RegisterDto } = require('../dist/auth/dto/auth.dto');
const { CreateFarmDto } = require('../dist/farms/dto/farm.dto');
const { CreatePlantingDto } = require('../dist/plantings/dto/planting.dto');
const { CreateHarvestDto } = require('../dist/harvests/dto/harvest.dto');
const { CreateInventoryDto } = require('../dist/inventory/dto/inventory.dto');
const { FarmAccessService } = require('../dist/common/farm-access.service');
const { HarvestService } = require('../dist/harvests/harvests.service');
const { ActivityService } = require('../dist/activities/activities.service');
const { AnalyticsService } = require('../dist/analytics/analytics.service');

const pipe = new ValidationPipe({
  whitelist: true,
  transform: true,
  forbidNonWhitelisted: true,
});

test('DTO ValidationPipe accepts valid payloads and transforms numbers', async () => {
  const farm = await pipe.transform(
    { name: 'Demo Farm', area_hectares: '2.5', owner_user_id: '1' },
    { type: 'body', metatype: CreateFarmDto },
  );
  assert.equal(farm.area_hectares, 2.5);
  assert.equal(farm.owner_user_id, 1);

  const planting = await pipe.transform(
    {
      farm_id: 1,
      crop_id: 1,
      planted_area_hectares: 0.5,
      planting_date: '2026-11-28',
      status: 'growing',
    },
    { type: 'body', metatype: CreatePlantingDto },
  );
  assert.equal(planting.status, 'growing');
});

test('DTO ValidationPipe rejects invalid fields, negative values, and unknown keys', async () => {
  await assert.rejects(
    pipe.transform(
      { full_name: 'Test', email: 'bad-email', password: '123' },
      { type: 'body', metatype: RegisterDto },
    ),
    BadRequestException,
  );

  await assert.rejects(
    pipe.transform(
      { planting_id: 1, harvest_date: '2027-02-28', quantity: -5, unit: 'kg' },
      { type: 'body', metatype: CreateHarvestDto },
    ),
    BadRequestException,
  );

  await assert.rejects(
    pipe.transform(
      { farm_id: 1, item_name: 'Compost', unit: 'kg', extra_field: 'hack' },
      { type: 'body', metatype: CreateInventoryDto },
    ),
    BadRequestException,
  );
});

test('FarmAccessService enforces ownership, membership, and harvest permission', async () => {
  const farmsRepo = {
    find: async ({ where }) => (where.owner_user_id === 2 ? [{ id: 10 }] : []),
    findOne: async ({ where }) => (where.id === 10 ? { id: 10, owner_user_id: 2 } : where.id === 20 ? { id: 20, owner_user_id: 99 } : null),
  };
  const membersRepo = {
    find: async ({ where }) => (where.user_id === 3 ? [{ farm_id: 10 }] : []),
    findOne: async ({ where }) => {
      if (where.farm_id === 10 && where.user_id === 3) {
        return { farm_id: 10, user_id: 3, can_record_harvest: false };
      }
      if (where.farm_id === 20 && where.user_id === 4) {
        return { farm_id: 20, user_id: 4, can_record_harvest: true };
      }
      return null;
    },
  };

  const svc = new FarmAccessService(farmsRepo, membersRepo);

  assert.equal(await svc.getAccessibleFarmIds({ id: 1, email: 'a@b.c', role: 'admin' }), null);
  assert.deepEqual(await svc.getAccessibleFarmIds({ id: 2, email: 'm@b.c', role: 'manager' }), [10]);
  assert.deepEqual(await svc.getAccessibleFarmIds({ id: 3, email: 'w@b.c', role: 'worker' }), [10]);

  await assert.rejects(
    svc.requireFarmAccess({ id: 2, email: 'm@b.c', role: 'manager' }, 20),
    ForbiddenException,
  );
  await assert.rejects(
    svc.requireFarmManagement({ id: 3, email: 'w@b.c', role: 'worker' }, 10),
    ForbiddenException,
  );
  await assert.rejects(
    svc.requireHarvestPermission({ id: 3, email: 'w@b.c', role: 'worker' }, 10),
    ForbiddenException,
  );
  const farm20 = await svc.requireHarvestPermission({ id: 4, email: 'w2@b.c', role: 'worker' }, 20);
  assert.equal(farm20.id, 20);
});

test('HarvestService defaults recorded_by and checks farm harvest permission', async () => {
  let savedPayload = null;
  const harvestRepo = {
    create: (d) => d,
    save: async (d) => {
      savedPayload = d;
      return { id: 1, ...d };
    },
  };
  const plantingsRepo = {
    findOne: async ({ where }) => (where.id === 5 ? { id: 5, farm_id: 10 } : null),
  };
  const farmAccess = {
    requireHarvestPermission: async () => ({ id: 10 }),
  };

  const svc = new HarvestService(harvestRepo, plantingsRepo, farmAccess);
  const res = await svc.create(
    { planting_id: 5, harvest_date: '2027-02-28', quantity: 50, unit: 'kg' },
    { id: 7, email: 'm@b.c', role: 'manager' },
  );
  assert.equal(res.id, 1);
  assert.equal(savedPayload.recorded_by, 7);
});

test('ActivityService rejects planting_id belonging to another farm', async () => {
  const activityRepo = { create: (d) => d, save: async (d) => d };
  const plantingsRepo = { findOne: async () => ({ id: 9, farm_id: 99 }) };
  const farmAccess = { requireFarmAccess: async () => ({ id: 10 }) };

  const svc = new ActivityService(activityRepo, plantingsRepo, farmAccess);
  await assert.rejects(
    svc.create(
      { farm_id: 10, planting_id: 9, activity_type: 'watering', activity_date: '2026-11-28' },
      { id: 2, email: 'm@b.c', role: 'manager' },
    ),
    BadRequestException,
  );
});

test('AnalyticsService returns zeroed dashboard when non-admin has no farms', async () => {
  const emptyRepo = { count: async () => 0 };
  const cropsRepo = { count: async () => 3 };
  const farmAccess = { getAccessibleFarmIds: async () => [] };

  const svc = new AnalyticsService(
    emptyRepo,
    cropsRepo,
    emptyRepo,
    emptyRepo,
    emptyRepo,
    emptyRepo,
    farmAccess,
  );
  const res = await svc.dashboard({ id: 2, email: 'm@b.c', role: 'manager' });
  assert.deepEqual(res, {
    farms: 0,
    crops: 3,
    plantings: 0,
    active_plantings: 0,
    harvest_records: 0,
    total_harvest_quantity: 0,
    inventory_items: 0,
    activities: 0,
    low_stock_items: 0,
    plantings_by_status: [],
  });
});
