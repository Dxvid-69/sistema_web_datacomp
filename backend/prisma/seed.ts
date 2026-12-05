import { PrismaClient } from '@prisma/client';
import * as argon2 from 'argon2';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting idempotent database seeding...');

  // 1. Configuracion de la tienda (Singleton ID = 1)
  await prisma.storeSetting.upsert({
    where: { id: 1 },
    update: {
      name: 'Datacomp Technologies',
      slug: 'datacomp-pe',
      businessName: 'DATACOMP S.A.C.',
      ruc: '20601234567',
      contactEmail: 'contacto@datacomp.pe',
      phone: '+51 987654321',
      address: 'Av. Garcilaso de la Vega 1348, Int. 201, Cercado de Lima',
      currency: 'PEN',
      timezone: 'America/Lima',
      taxPercentage: 18.0,
      status: 'ACTIVA',
    },
    create: {
      id: 1,
      name: 'Datacomp Technologies',
      slug: 'datacomp-pe',
      businessName: 'DATACOMP S.A.C.',
      ruc: '20601234567',
      contactEmail: 'contacto@datacomp.pe',
      phone: '+51 987654321',
      address: 'Av. Garcilaso de la Vega 1348, Int. 201, Cercado de Lima',
      currency: 'PEN',
      timezone: 'America/Lima',
      taxPercentage: 18.0,
      status: 'ACTIVA',
    },
  });
  console.log('✔ Store configuration seeded.');

  // 2. Roles administrativos (solo Administrador por ahora)
  const roles = [
    { code: 'ADMIN', name: 'Administrador' },
  ];

  for (const r of roles) {
    await prisma.role.upsert({
      where: { code: r.code },
      update: { name: r.name },
      create: { code: r.code, name: r.name },
    });
  }
  console.log('✔ Administrative roles seeded.');

  // 3. Usuario Administrador Inicial
  const adminEmail = (process.env.INITIAL_ADMIN_EMAIL || 'admin@datacomp.pe').toLowerCase().trim();
  const rawAdminPass = process.env.INITIAL_ADMIN_PASSWORD || 'AdminSecure2026!';
  const adminPasswordHash = await argon2.hash(rawAdminPass, { type: argon2.argon2id });

  let adminUser = await prisma.user.findFirst({
    where: { email: { equals: adminEmail, mode: 'insensitive' } },
  });

  if (!adminUser) {
    adminUser = await prisma.user.create({
      data: {
        name: 'Administrador Datacomp',
        email: adminEmail,
        passwordHash: adminPasswordHash,
        active: true,
        phone: '+51 999888777',
        emailVerifiedAt: new Date(),
      },
    });
  }

  const adminRole = await prisma.role.findUniqueOrThrow({ where: { code: 'ADMIN' } });
  await prisma.userRole.upsert({
    where: {
      userId_roleId: {
        userId: adminUser.id,
        roleId: adminRole.id,
      },
    },
    update: {},
    create: {
      userId: adminUser.id,
      roleId: adminRole.id,
    },
  });
  console.log(`✔ Admin user (${adminEmail}) seeded and assigned ADMIN role.`);

  // 4. Series de Comprobantes
  const series = [
    { type: 'BOLETA', series: 'B001', nextNumber: 1n },
    { type: 'FACTURA', series: 'F001', nextNumber: 1n },
    { type: 'NOTA_VENTA', series: 'NV01', nextNumber: 1n },
  ];

  for (const s of series) {
    await prisma.receiptSeries.upsert({
      where: {
        type_series: {
          type: s.type,
          series: s.series,
        },
      },
      update: {},
      create: {
        type: s.type,
        series: s.series,
        nextNumber: s.nextNumber,
        active: true,
      },
    });
  }
  console.log('✔ Receipt series seeded.');

  // 5. Sedes de Retiro
  const pickupLocations = [
    {
      name: 'Sede Principal - CyberPlaza Lima',
      department: 'Lima',
      province: 'Lima',
      district: 'Cercado de Lima',
      address: 'Av. Garcilaso de la Vega 1348, Tienda 201',
      reference: 'Frente al Real Plaza Centro Cívico',
      phone: '(01) 425-6789',
      schedule: 'Lunes a Sábado de 10:00 AM a 8:00 PM',
      active: true,
    },
    {
      name: 'Sede Miraflores - Compupalace',
      department: 'Lima',
      province: 'Lima',
      district: 'Miraflores',
      address: 'Av. Petit Thouars 5356, Tienda 115',
      reference: 'A 2 cuadras del Parque Kennedy',
      phone: '(01) 241-9876',
      schedule: 'Lunes a Sábado de 10:00 AM a 8:00 PM',
      active: true,
    },
  ];

  for (const loc of pickupLocations) {
    const existing = await prisma.pickupLocation.findFirst({ where: { name: loc.name } });
    if (!existing) {
      await prisma.pickupLocation.create({ data: loc });
    }
  }
  console.log('✔ Pickup locations seeded.');

  // 6. Agencias Shalom
  const shalomAgencies = [
    {
      externalCode: 'SHALOM-LIM-001',
      name: 'Shalom La Victoria - Central',
      department: 'Lima',
      province: 'Lima',
      district: 'La Victoria',
      address: 'Av. México 1245',
      reference: 'Cruce con Jr. Huánuco',
      phone: '01 500-7878',
      schedule: 'L-S 08:00 - 19:00',
      active: true,
    },
    {
      externalCode: 'SHALOM-AQP-001',
      name: 'Shalom Arequipa - Terminal',
      department: 'Arequipa',
      province: 'Arequipa',
      district: 'José Luis Bustamante y Rivero',
      address: 'Av. Andrés Avelino Cáceres 405',
      reference: 'Frente al Terminal Terrestre',
      phone: '054 234567',
      schedule: 'L-S 08:00 - 18:00',
      active: true,
    },
    {
      externalCode: 'SHALOM-TRU-001',
      name: 'Shalom Trujillo - Mansiche',
      department: 'La Libertad',
      province: 'Trujillo',
      district: 'Trujillo',
      address: 'Av. Mansiche 1020',
      reference: 'Cerca al Mall Aventura',
      phone: '044 298765',
      schedule: 'L-S 08:00 - 18:00',
      active: true,
    },
  ];

  for (const agency of shalomAgencies) {
    await prisma.shalomAgency.upsert({
      where: { externalCode: agency.externalCode },
      update: {},
      create: agency,
    });
  }
  console.log('✔ Shalom agencies seeded.');

  // 7. Marcas iniciales
  const brands = [
    { name: 'ASUS' },
    { name: 'Lenovo' },
    { name: 'MSI' },
    { name: 'Corsair' },
    { name: 'Kingston' },
    { name: 'Logitech' },
  ];

  for (const b of brands) {
    await prisma.brand.upsert({
      where: { name: b.name },
      update: {},
      create: { name: b.name, active: true },
    });
  }
  console.log('✔ Brands seeded.');

  // 8. Categorias y Subcategorias
  const categoriesData = [
    {
      name: 'Laptops y Portátiles',
      slug: 'laptops-y-portatiles',
      description: 'Laptops gamers, ejecutivas y ultraportátiles de alta gama.',
      featured: true,
      subcategories: [
        { name: 'Laptops Gamer', slug: 'laptops-gamer', description: 'Portátiles con GPU dedicada' },
        { name: 'Laptops Ultrabook', slug: 'laptops-ultrabook', description: 'Portátiles delgadas y ligeras' },
      ],
    },
    {
      name: 'Componentes de PC',
      slug: 'componentes-pc',
      description: 'Procesadores, tarjetas de video, memorias RAM y discos SSD.',
      featured: true,
      subcategories: [
        { name: 'Memorias RAM', slug: 'memorias-ram', description: 'DDR4 y DDR5 para gaming y workstation' },
        { name: 'Almacenamiento SSD', slug: 'almacenamiento-ssd', description: 'NVMe M.2 y SATA III de alta velocidad' },
      ],
    },
    {
      name: 'Periféricos y Accesorios',
      slug: 'perifericos-accesorios',
      description: 'Teclados mecánicos, ratones gamer y auriculares.',
      featured: false,
      subcategories: [
        { name: 'Teclados Mecánicos', slug: 'teclados-mecanicos', description: 'Teclados con switches mecánicos' },
        { name: 'Mouse Gamer', slug: 'mouse-gamer', description: 'Sensores ópticos de alta precisión' },
      ],
    },
  ];

  for (const c of categoriesData) {
    const cat = await prisma.category.upsert({
      where: { slug: c.slug },
      update: { name: c.name, description: c.description, featured: c.featured },
      create: { name: c.name, slug: c.slug, description: c.description, featured: c.featured, active: true },
    });

    for (const sc of c.subcategories) {
      await prisma.subcategory.upsert({
        where: { slug: sc.slug },
        update: { name: sc.name, description: sc.description, categoryId: cat.id },
        create: { name: sc.name, slug: sc.slug, description: sc.description, categoryId: cat.id, active: true },
      });
    }
  }
  console.log('✔ Categories and Subcategories seeded.');

  // 9. Productos de catálogo de ejemplo
  const subcatLaptops = await prisma.subcategory.findUniqueOrThrow({ where: { slug: 'laptops-gamer' } });
  const brandAsus = await prisma.brand.findUniqueOrThrow({ where: { name: 'ASUS' } });
  const brandLenovo = await prisma.brand.findUniqueOrThrow({ where: { name: 'Lenovo' } });
  const brandLogitech = await prisma.brand.findUniqueOrThrow({ where: { name: 'Logitech' } });
  const subcatMouse = await prisma.subcategory.findUniqueOrThrow({ where: { slug: 'mouse-gamer' } });

  const productsData = [
    {
      subcategoryId: subcatLaptops.id,
      brandId: brandAsus.id,
      sku: 'LAP-ASUS-ROG-001',
      name: 'Laptop ASUS ROG Strix G16 16" FHD 165Hz Intel Core i7-13650HX 16GB 512GB SSD RTX 4060',
      slug: 'laptop-asus-rog-strix-g16-rtx4060',
      description: 'Potente laptop para gaming competitivo y creación de contenido.',
      purchasePrice: 4200.0,
      salePrice: 5299.0,
      discount: 0,
      weightKg: 2.5,
      warrantyMonths: 12,
      status: 'ACTIVO',
      stock: 15,
      minStock: 2,
    },
    {
      subcategoryId: subcatLaptops.id,
      brandId: brandLenovo.id,
      sku: 'LAP-LEN-LEG-002',
      name: 'Laptop Lenovo Legion Pro 5 16" WQXGA 240Hz AMD Ryzen 7 7745HX 32GB 1TB SSD RTX 4070',
      slug: 'laptop-lenovo-legion-pro-5-rtx4070',
      description: 'Chasis de aluminio, pantalla IPS de nivel profesional y enfriamiento Legion Coldfront 5.0.',
      purchasePrice: 5800.0,
      salePrice: 6999.0,
      discount: 5.0,
      weightKg: 2.55,
      warrantyMonths: 24,
      status: 'ACTIVO',
      stock: 10,
      minStock: 2,
    },
    {
      subcategoryId: subcatMouse.id,
      brandId: brandLogitech.id,
      sku: 'PER-LOG-GPRO-003',
      name: 'Mouse Inalámbrico Logitech G Pro X Superlight 2 Lightspeed Negro',
      slug: 'mouse-logitech-g-pro-x-superlight-2',
      description: 'Sensor HERO 2 con 32.000 DPI, menos de 60 gramos de peso y switches óptico-mecánicos Lightforce.',
      purchasePrice: 380.0,
      salePrice: 549.9,
      discount: 0,
      weightKg: 0.06,
      warrantyMonths: 24,
      status: 'ACTIVO',
      stock: 35,
      minStock: 5,
    },
  ];

  for (const p of productsData) {
    const { stock, minStock, ...pData } = p;
    const prod = await prisma.product.upsert({
      where: { sku: p.sku },
      update: {
        name: p.name,
        slug: p.slug,
        salePrice: p.salePrice,
        purchasePrice: p.purchasePrice,
        discount: p.discount,
      },
      create: pData,
    });

    // The database trigger 'trg_inicializar_inventario' auto-creates the row in 'inventarios'.
    // Let's update stock and minimum stock to the desired baseline values.
    await prisma.inventory.update({
      where: { productId: prod.id },
      data: {
        stock: stock,
        minimumStock: minStock,
      },
    });
  }
  console.log('✔ Initial products & inventory stocks seeded.');

  // 10. Cupones de descuento
  const coupons = [
    {
      code: 'DATACOMP10',
      discountPercentage: 10.0,
      minimumPurchase: 100.0,
      maxUses: 1000,
      active: true,
    },
    {
      code: 'BIENVENIDA2026',
      discountPercentage: 5.0,
      minimumPurchase: 50.0,
      maxUses: 500,
      active: true,
    },
  ];

  for (const c of coupons) {
    await prisma.coupon.upsert({
      where: { code: c.code },
      update: { discountPercentage: c.discountPercentage, minimumPurchase: c.minimumPurchase },
      create: c,
    });
  }
  console.log('✔ Initial discount coupons seeded.');

  // 11. Reseñas de ejemplo
  const sampleCustomer = await prisma.customer.upsert({
    where: { email: 'cliente.demo@datacomp.pe' },
    update: {},
    create: {
      name: 'Cliente Demo Datacomp',
      email: 'cliente.demo@datacomp.pe',
      phone: '987654321',
      documentType: 'DNI',
      documentNumber: '72345678',
      active: true,
    },
  });

  const firstProduct = await prisma.product.findFirst({ orderBy: { id: 'asc' } });
  if (firstProduct) {
    const existingReviews = await prisma.productReview.count();
    if (existingReviews === 0) {
      await prisma.productReview.create({
        data: {
          productId: firstProduct.id,
          customerId: sampleCustomer.id,
          rating: 5,
          title: 'Excelente equipo y entrega puntual',
          comment: 'Rendimiento sobresaliente desde el primer día y embalaje seguro.',
          status: 'PUBLICADA',
        },
      });
    }
  }

  // 12. Reclamaciones y Garantías RMA de ejemplo
  await prisma.claim.upsert({
    where: { code: 'REC-2026-0001' },
    update: {},
    create: {
      code: 'REC-2026-0001',
      type: 'RECLAMO',
      customerName: 'Mario Almeida',
      documentType: 'DNI',
      documentNumber: '72458912',
      email: 'marioalmeida1467@gmail.com',
      phone: '987654321',
      orderNumber: 'PED-001056',
      detail: 'El paquete llegó con la caja exterior ligeramente golpeada en una esquina, aunque el equipo interior funciona.',
      consumerRequest: 'Solicito verificación de registro de embalaje y constancia de garantía vigente.',
      status: 'ATENDIDO',
      providerResponse: 'Se verificó que el equipo cuenta con garantía integral de 12 meses.',
      respondedAt: new Date(),
    },
  });

  await prisma.rmaRequest.upsert({
    where: { code: 'RMA-2026-0001' },
    update: {},
    create: {
      code: 'RMA-2026-0001',
      orderNumber: 'PED-001056',
      customerId: sampleCustomer.id,
      customerEmail: 'marioalmeida1467@gmail.com',
      productSku: firstProduct?.sku || 'LAP-ASUS-ROG-001',
      productName: firstProduct?.name || 'Laptop ASUS ROG Strix G16',
      serialNumber: 'SN-ASUS-G16-994821A',
      reason: 'Zumbido leve en el ventilador derecho al superar el 80% de carga gráfica.',
      status: 'EN_REVISION',
      diagnosis: 'Ingreso a laboratorio técnico para prueba de estrés térmico.',
    },
  });
  console.log('✔ Sample reviews, claims, and RMA requests seeded.');

  console.log('🚀 Seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
