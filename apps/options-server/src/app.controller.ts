import { RedisService } from '@liaoliaots/nestjs-redis';
import { Controller, Get } from '@nestjs/common';
import Redis from 'ioredis';
import * as crypto from 'crypto';
import { redisGet, redisSet } from '@optionswatch/utils';


@Controller()
export class AppController {
  private readonly redis: Redis;

  constructor(private readonly redisService: RedisService) {
    this.redis = this.redisService.getClient();
  }

  @Get('/random')
  async getRandom() {
    const redisKey = 'test';
    const cachedData = await redisGet(this.redis, redisKey);
    if (cachedData) return cachedData;
    const randomHash = crypto.randomBytes(32).toString('hex');
    await redisSet(this.redis, redisKey, randomHash, { ex: 5 });
    return randomHash;
  }

  @Get('/test')
  async test() {
    return 'it works';
  }
}
