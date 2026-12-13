import { Controller, Get } from '@nestjs/common';

@Controller()
export class AppController {
  @Get()
  health() {
    return {
      status: 'ok',
      message: 'AgriTrack API is running',
      endpoints: {
        auth: ['POST /api/auth/register', 'POST /api/auth/login', 'GET /api/auth/me'],
        users: '/api/users',
        farms: '/api/farms',
        farm_members: '/api/farm-members',
        crop_types: '/api/crop-types',
        crops: '/api/crops',
        plantings: '/api/plantings',
        activities: '/api/activities',
        harvests: '/api/harvests',
        inventory: '/api/inventory',
        analytics: 'GET /api/analytics/dashboard',
      },
    };
  }
}
