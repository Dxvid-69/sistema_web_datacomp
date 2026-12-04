import { Module } from '@nestjs/common';
import { CatalogService } from './application/services/catalog.service';
import { ProductsController } from './presentation/controllers/products.controller';
import { AdminProductsController } from './presentation/controllers/admin-products.controller';

@Module({
  controllers: [ProductsController, AdminProductsController],
  providers: [CatalogService],
  exports: [CatalogService],
})
export class CatalogModule {}
