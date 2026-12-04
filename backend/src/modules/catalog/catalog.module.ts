import { Module } from '@nestjs/common';
import { CatalogService } from './application/services/catalog.service';
import { CatalogCacheProxy } from './infrastructure/catalog-cache.proxy';
import { ProductsController } from './presentation/controllers/products.controller';
import { AdminProductsController } from './presentation/controllers/admin-products.controller';

@Module({
  controllers: [ProductsController, AdminProductsController],
  providers: [CatalogService, CatalogCacheProxy],
  exports: [CatalogService, CatalogCacheProxy],
})
export class CatalogModule {}
