import { Module } from '@nestjs/common';
import { CartsService } from './application/services/carts.service';
import { CartsController } from './presentation/controllers/carts.controller';

@Module({
  controllers: [CartsController],
  providers: [CartsService],
  exports: [CartsService],
})
export class CartsModule {}
