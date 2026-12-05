import { PrismaClient } from '@prisma/client';
import * as argon2 from 'argon2';
import * as fs from 'fs';
import * as path from 'path';

const prisma = new PrismaClient();
const seedDir = path.resolve(process.cwd(), 'seed-data');

function readSeed<T = any>(filename: string): T {
  const raw = fs.readFileSync(path.join(seedDir, filename), 'utf8');
  return JSON.parse(raw).data as T;
}

async function main() {
  console.log('🌱 Seeding database from backend/seed-data/*.json...');

  // 0. Roles & Admin principal
  const adminRole = await prisma.role.upsert({
    where: { code: 'ADMIN' },
    update: { name: 'Administrador' },
    create: { code: 'ADMIN', name: 'Administrador' },
  });

  const adminEmail = (process.env.INITIAL_ADMIN_EMAIL || 'admin@datacomp.pe').toLowerCase().trim();
  const adminPass = process.env.INITIAL_ADMIN_PASSWORD || 'AdminSecure2026!';
  let adminUser = await prisma.user.findFirst({
    where: { email: { equals: adminEmail, mode: 'insensitive' } },
  });
  if (!adminUser) {
    adminUser = await prisma.user.create({
      data: {
        name: 'Administrador Datacomp',
        email: adminEmail,
        passwordHash: await argon2.hash(adminPass, { type: argon2.argon2id }),
        active: true,
        phone: '+51 999888777',
        emailVerifiedAt: new Date(),
      },
    });
  }
  await prisma.userRole.upsert({
    where: { userId_roleId: { userId: adminUser.id, roleId: adminRole.id } },
    update: {},
    create: { userId: adminUser.id, roleId: adminRole.id },
  });

  // Series de comprobantes base
  for (const s of [
    { type: 'BOLETA', series: 'B001', nextNumber: 1 },
    { type: 'FACTURA', series: 'F001', nextNumber: 1 },
  ]) {
    const exists = await prisma.receiptSeries.findFirst({
      where: { type: s.type, series: s.series },
    });
    if (!exists) {
      await prisma.receiptSeries.create({ data: { ...s, active: true } });
    }
  }

  // 01-settings.json
  const settings = readSeed<any>('01-settings.json');
  if (settings) {
    await prisma.storeSetting.upsert({
      where: { id: 1 },
      update: {
        name: settings.name,
        businessName: settings.businessName,
        ruc: settings.ruc,
        contactEmail: settings.contactEmail,
        phone: settings.phone,
        address: settings.address,
        taxPercentage: settings.taxPercentage ?? 18,
        logoUrl: settings.logoUrl,
        status: settings.status ?? 'ACTIVA',
      },
      create: {
        id: 1,
        name: settings.name,
        slug: 'datacomp-pe',
        businessName: settings.businessName,
        ruc: settings.ruc,
        contactEmail: settings.contactEmail,
        phone: settings.phone,
        address: settings.address,
        currency: 'PEN',
        timezone: 'America/Lima',
        taxPercentage: settings.taxPercentage ?? 18,
        logoUrl: settings.logoUrl,
        status: settings.status ?? 'ACTIVA',
      },
    });
  }
  console.log('✔ 01-settings.json');

  // 02-staff-users.json
  const staffList = readSeed<any[]>('02-staff-users.json');
  for (const u of staffList) {
    const email = String(u.email).toLowerCase().trim();
    let user = await prisma.user.findFirst({
      where: { email: { equals: email, mode: 'insensitive' } },
    });
    if (!user) {
      user = await prisma.user.create({
        data: {
          name: u.name,
          email,
          passwordHash: await argon2.hash(u.password || 'StaffSecure2026!', { type: argon2.argon2id }),
          phone: u.phone ?? null,
          active: true,
          emailVerifiedAt: new Date(),
        },
      });
    }
    for (const code of u.roleCodes || []) {
      const role = await prisma.role.upsert({
        where: { code },
        update: {},
        create: { code, name: code },
      });
      await prisma.userRole.upsert({
        where: { userId_roleId: { userId: user.id, roleId: role.id } },
        update: {},
        create: { userId: user.id, roleId: role.id },
      });
    }
  }
  console.log(`✔ 02-staff-users.json (${staffList.length})`);

  // 03-customers.json
  const customers = readSeed<any[]>('03-customers.json');
  const customerByEmail = new Map<string, bigint>();
  for (const c of customers) {
    const email = String(c.email).toLowerCase().trim();
    let cust = await prisma.customer.findFirst({
      where: { email: { equals: email, mode: 'insensitive' } },
    });
    if (!cust) {
      cust = await prisma.customer.create({
        data: {
          name: c.name,
          email,
          passwordHash: await argon2.hash(c.password || 'CustomerSecure2026!', { type: argon2.argon2id }),
          phone: c.phone ?? null,
          documentType: c.documentType ?? null,
          documentNumber: c.documentNumber ?? null,
          registered: c.registered ?? true,
          active: c.active ?? true,
          emailVerifiedAt: new Date(),
        },
      });
    }
    customerByEmail.set(email, cust.id);
  }
  console.log(`✔ 03-customers.json (${customers.length})`);

  // 04-brands.json
  const brands = readSeed<any[]>('04-brands.json');
  const brandByName = new Map<string, bigint>();
  for (const b of brands) {
    const row = await prisma.brand.upsert({
      where: { name: b.name },
      update: { active: b.active ?? true },
      create: { name: b.name, active: b.active ?? true },
    });
    brandByName.set(row.name, row.id);
  }
  console.log(`✔ 04-brands.json (${brands.length})`);

  // 05-categories.json
  const categories = readSeed<any[]>('05-categories.json');
  const catByName = new Map<string, bigint>();
  for (const c of categories) {
    const row = await prisma.category.upsert({
      where: { name: c.name },
      update: {
        description: c.description ?? null,
        imageUrl: c.imagen_url ?? null,
        active: c.active ?? true,
      },
      create: {
        name: c.name,
        description: c.description ?? null,
        imageUrl: c.imagen_url ?? null,
        active: c.active ?? true,
      },
    });
    catByName.set(row.name, row.id);
  }
  console.log(`✔ 05-categories.json (${categories.length})`);

  // 06-subcategories.json
  const subcategories = readSeed<any[]>('06-subcategories.json');
  const subcatByName = new Map<string, bigint>();
  for (const sc of subcategories) {
    const categoryId = catByName.get(sc.categoryName);
    if (!categoryId) continue;
    const row = await prisma.subcategory.upsert({
      where: { categoryId_name: { categoryId, name: sc.name } },
      update: { description: sc.description ?? null, active: sc.active ?? true },
      create: {
        categoryId,
        name: sc.name,
        description: sc.description ?? null,
        active: sc.active ?? true,
      },
    });
    subcatByName.set(row.name, row.id);
  }
  console.log(`✔ 06-subcategories.json (${subcategories.length})`);

  // 07b-specifications.json
  const specs = readSeed<any[]>('07b-specifications.json');
  const specByName = new Map<string, bigint>();
  for (const s of specs) {
    const row = await prisma.specification.upsert({
      where: { name: s.name },
      update: { group: s.group ?? null, unit: s.unit ?? null, description: s.description ?? null },
      create: {
        name: s.name,
        group: s.group ?? null,
        unit: s.unit ?? null,
        description: s.description ?? null,
      },
    });
    specByName.set(row.name, row.id);
  }
  console.log(`✔ 07b-specifications.json (${specs.length})`);

  // 07-products.json
  const products = readSeed<any[]>('07-products.json');
  const productBySku = new Map<string, bigint>();
  for (const p of products) {
    const subcategoryId = subcatByName.get(p.subcategoryName);
    if (!subcategoryId) continue;
    const brandId = p.brandName ? (brandByName.get(p.brandName) ?? null) : null;
    const prod = await prisma.product.upsert({
      where: { sku: p.sku },
      update: {
        subcategoryId,
        brandId,
        name: p.name,
        imageUrl: p.imagen_url || null,
        description: p.description || null,
        purchasePrice: p.purchasePrice ?? 0,
        salePrice: p.salePrice,
        discount: p.discount ?? 0,
        weightKg: p.weightKg ?? null,
        warrantyMonths: p.warrantyMonths ?? 12,
        status: p.status ?? 'ACTIVO',
      },
      create: {
        subcategoryId,
        brandId,
        sku: p.sku,
        name: p.name,
        imageUrl: p.imagen_url || null,
        description: p.description || null,
        purchasePrice: p.purchasePrice ?? 0,
        salePrice: p.salePrice,
        discount: p.discount ?? 0,
        weightKg: p.weightKg ?? null,
        warrantyMonths: p.warrantyMonths ?? 12,
        status: p.status ?? 'ACTIVO',
      },
    });
    productBySku.set(prod.sku, prod.id);

    if (typeof p.initialStock === 'number') {
      await prisma.inventory.upsert({
        where: { productId: prod.id },
        update: { stock: p.initialStock },
        create: { productId: prod.id, stock: p.initialStock, reservedStock: 0, minimumStock: 2 },
      });
    }

    for (const sp of p.specifications || []) {
      const specId = sp.specificationName ? specByName.get(sp.specificationName) : BigInt(sp.specificationId);
      if (!specId) continue;
      await prisma.productSpecification.upsert({
        where: { productId_specificationId: { productId: prod.id, specificationId: specId } },
        update: { value: sp.value, position: sp.position ?? 0 },
        create: {
          productId: prod.id,
          specificationId: specId,
          value: sp.value,
          position: sp.position ?? 0,
        },
      });
    }
  }
  console.log(`✔ 07-products.json (${products.length})`);

  // 08-suppliers.json
  const suppliers = readSeed<any[]>('08-suppliers.json');
  const supplierByRuc = new Map<string, bigint>();
  for (const s of suppliers) {
    let row = await prisma.supplier.findFirst({ where: { ruc: s.ruc } });
    if (!row) {
      row = await prisma.supplier.create({
        data: {
          name: s.name,
          ruc: s.ruc,
          phone: s.phone ?? null,
          email: s.email ?? null,
          address: s.address ?? null,
          contact: s.contact ?? null,
          active: s.active ?? true,
        },
      });
    }
    supplierByRuc.set(s.ruc, row.id);
  }
  console.log(`✔ 08-suppliers.json (${suppliers.length})`);

  // 09-purchases.json
  const purchases = readSeed<any[]>('09-purchases.json');
  for (const p of purchases) {
    const existing = await prisma.purchase.findUnique({ where: { number: p.number } });
    if (existing) continue;
    const supplierId = supplierByRuc.get(p.supplierRuc);
    if (!supplierId) continue;
    const details = (p.items || [])
      .map((it: any) => {
        const productId = productBySku.get(it.sku);
        if (!productId) return null;
        const subtotal = Number(it.quantity) * Number(it.unitCost);
        return { productId, quantity: it.quantity, unitCost: it.unitCost, subtotal };
      })
      .filter(Boolean) as any[];
    if (details.length === 0) continue;
    const total = details.reduce((acc, d) => acc + d.subtotal, 0);
    await prisma.purchase.create({
      data: {
        number: p.number,
        supplierId,
        userId: adminUser.id,
        currency: p.currency ?? 'PEN',
        subtotal: total,
        total,
        status: p.action === 'RECEIVE' ? 'RECIBIDA' : 'BORRADOR',
        note: p.note ?? null,
        receivedAt: p.action === 'RECEIVE' ? new Date() : null,
        details: { create: details },
      },
    });
  }
  console.log(`✔ 09-purchases.json (${purchases.length})`);

  // 11-promotions.json
  const promotions = readSeed<any[]>('11-promotions.json');
  for (const pr of promotions) {
    const productId = productBySku.get(pr.sku);
    if (!productId) continue;
    const exists = await prisma.productPromotion.findFirst({
      where: { productId, name: pr.name },
    });
    if (!exists) {
      await prisma.productPromotion.create({
        data: {
          productId,
          name: pr.name,
          description: pr.description ?? null,
          discountPercentage: pr.discountPercentage,
          startsAt: new Date(pr.startsAt),
          endsAt: new Date(pr.endsAt),
          active: pr.active ?? true,
        },
      });
    }
  }
  console.log(`✔ 11-promotions.json (${promotions.length})`);

  // 12-coupons.json
  const coupons = readSeed<any[]>('12-coupons.json');
  for (const c of coupons) {
    await prisma.coupon.upsert({
      where: { code: c.code },
      update: {
        discountPercentage: c.discountPercentage,
        minimumPurchase: c.minimumPurchase ?? 0,
        maxUses: c.maxUses ?? null,
        startDate: c.startDate ? new Date(c.startDate) : null,
        endDate: c.endDate ? new Date(c.endDate) : null,
        active: c.active ?? true,
      },
      create: {
        code: c.code,
        discountPercentage: c.discountPercentage,
        minimumPurchase: c.minimumPurchase ?? 0,
        maxUses: c.maxUses ?? null,
        startDate: c.startDate ? new Date(c.startDate) : null,
        endDate: c.endDate ? new Date(c.endDate) : null,
        active: c.active ?? true,
      },
    });
  }
  console.log(`✔ 12-coupons.json (${coupons.length})`);

  // 13-pickup-locations.json
  const pickups = readSeed<any[]>('13-pickup-locations.json');
  for (const loc of pickups) {
    const exists = await prisma.pickupLocation.findFirst({ where: { name: loc.name } });
    if (!exists) {
      await prisma.pickupLocation.create({
        data: {
          name: loc.name,
          department: loc.department,
          province: loc.province,
          district: loc.district,
          address: loc.address,
          reference: loc.reference ?? null,
          phone: loc.phone ?? null,
          schedule: loc.schedule ?? null,
          active: loc.active ?? true,
        },
      });
    }
  }
  console.log(`✔ 13-pickup-locations.json (${pickups.length})`);

  // 14-shalom-agencies.json
  const agencies = readSeed<any[]>('14-shalom-agencies.json');
  for (const a of agencies) {
    await prisma.shalomAgency.upsert({
      where: { externalCode: a.externalCode },
      update: {
        name: a.name,
        department: a.department,
        province: a.province ?? null,
        district: a.district ?? null,
        address: a.address,
        phone: a.phone ?? null,
        schedule: a.schedule ?? null,
        active: a.active ?? true,
      },
      create: {
        externalCode: a.externalCode,
        name: a.name,
        department: a.department,
        province: a.province ?? null,
        district: a.district ?? null,
        address: a.address,
        phone: a.phone ?? null,
        schedule: a.schedule ?? null,
        active: a.active ?? true,
      },
    });
  }
  console.log(`✔ 14-shalom-agencies.json (${agencies.length})`);

  // 17-reviews.json
  const reviews = readSeed<any[]>('17-reviews.json');
  for (const r of reviews) {
    const customerId = customerByEmail.get(String(r.customerEmail).toLowerCase().trim());
    const productId = productBySku.get(r.productSku);
    if (!customerId || !productId) continue;
    const exists = await prisma.productReview.findFirst({
      where: { customerId, productId },
    });
    if (!exists) {
      await prisma.productReview.create({
        data: {
          customerId,
          productId,
          rating: r.rating,
          title: r.title ?? null,
          comment: r.comment,
          status: r.moderationStatus ?? 'PENDIENTE',
        },
      });
    }
  }
  console.log(`✔ 17-reviews.json (${reviews.length})`);

  // 18-claims.json
  const claims = readSeed<any[]>('18-claims.json');
  for (const cl of claims) {
    await prisma.claim.upsert({
      where: { code: cl.code },
      update: {
        status: cl.status,
        providerResponse: cl.providerResponse ?? null,
        respondedAt: cl.respondedAt ? new Date(cl.respondedAt) : null,
      },
      create: {
        code: cl.code,
        type: cl.type,
        customerName: cl.customerName,
        documentType: cl.documentType,
        documentNumber: cl.documentNumber,
        email: cl.email,
        phone: cl.phone,
        orderNumber: cl.orderNumber ?? null,
        detail: cl.detail,
        consumerRequest: cl.consumerRequest,
        status: cl.status ?? 'PENDIENTE',
        providerResponse: cl.providerResponse ?? null,
        respondedAt: cl.respondedAt ? new Date(cl.respondedAt) : null,
      },
    });
  }
  console.log(`✔ 18-claims.json (${claims.length})`);

  // 19-rma-requests.json
  const rmas = readSeed<any[]>('19-rma-requests.json');
  for (const rm of rmas) {
    const customerId = customerByEmail.get(String(rm.customerEmail).toLowerCase().trim()) ?? null;
    await prisma.rmaRequest.upsert({
      where: { code: rm.code },
      update: {
        status: rm.status,
        diagnosis: rm.diagnosis ?? null,
        resolution: rm.resolution ?? null,
      },
      create: {
        code: rm.code,
        orderNumber: rm.orderNumber,
        customerId,
        customerEmail: rm.customerEmail,
        productSku: rm.productSku,
        productName: rm.productName,
        serialNumber: rm.serialNumber,
        reason: rm.reason,
        status: rm.status ?? 'SOLICITADO',
        diagnosis: rm.diagnosis ?? null,
        resolution: rm.resolution ?? null,
      },
    });
  }
  console.log(`✔ 19-rma-requests.json (${rmas.length})`);

  console.log('🚀 seed-data.ts completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ seed-data failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
