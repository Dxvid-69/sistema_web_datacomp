import { Module } from '@nestjs/common';
import { CustomersService } from './application/services/customers.service';
import { CustomersController } from './presentation/controllers/customers.controller';

@Module({
  controllers: [CustomersController],
  providers: [CustomersService],
  exports: [CustomersService],
})
export class CustomersModule {}
