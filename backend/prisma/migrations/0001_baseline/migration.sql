-- DATACOMP ECOMMERCE | V8.3 | PostgreSQL 15+
-- Instalacion DESDE CERO. No ejecutar sobre una base con datos; requiere migracion.
-- Moneda PEN. Una tienda. Productos sin variantes. Pagos exclusivamente Stripe con tarjeta.
-- Comprobantes internos: no sustituyen la emision tributaria electronica exigible.
BEGIN;
CREATE EXTENSION IF NOT EXISTS btree_gist;

-- 01. CONFIGURACION, SEGURIDAD Y PERSONAL
CREATE TABLE configuracion_tienda (
 id SMALLINT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
 nombre VARCHAR(160) NOT NULL,
 slug VARCHAR(100) NOT NULL UNIQUE,
 razon_social VARCHAR(200) NULL,
 ruc VARCHAR(11) NULL CHECK (ruc IS NULL OR ruc ~ '^[0-9]{11}$'),
 email_contacto VARCHAR(254) NULL,
 telefono VARCHAR(30) NULL,
 direccion TEXT NULL,
 moneda CHAR(3) NOT NULL DEFAULT 'PEN' CHECK(moneda='PEN'),
 zona_horaria VARCHAR(60) NOT NULL DEFAULT 'America/Lima',
 porcentaje_impuesto NUMERIC(5,2) NOT NULL DEFAULT 18 CHECK (porcentaje_impuesto BETWEEN 0 AND 100),
 logo_url TEXT NULL,
 estado VARCHAR(20) NOT NULL DEFAULT 'ACTIVA' CHECK (estado IN ('ACTIVA','MANTENIMIENTO')),
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE usuarios (
 id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 nombre VARCHAR(160) NOT NULL,
 email VARCHAR(254) NOT NULL CHECK(length(btrim(email))>0),
 password_hash VARCHAR(255) NOT NULL,
 email_verificado_en TIMESTAMPTZ NULL,
 telefono VARCHAR(30) NULL,
 activo BOOLEAN NOT NULL DEFAULT TRUE,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX uq_usuarios_email_ci ON usuarios(lower(btrim(email)));
CREATE TABLE roles (
   id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, 
   codigo VARCHAR(40) NOT NULL UNIQUE, 
   nombre VARCHAR(80) NOT NULL, 
   created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE usuario_roles (
   usuario_id BIGINT NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE, 
   rol_id BIGINT NOT NULL REFERENCES roles(id) ON DELETE RESTRICT, 
   PRIMARY KEY(usuario_id,rol_id)
);
-- Roles son ADMINISTRATIVOS. Clientes se autorizan por identidad y propiedad del recurso.
-- Autorizacion por roles en backend; proteger la ultima cuenta privilegiada.

-- 02. CATALOGO, PROMOCIONES, COMPRAS E INVENTARIO
CREATE TABLE categorias (
 id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 nombre VARCHAR(120) NOT NULL UNIQUE CHECK(length(btrim(nombre))>0),
 descripcion TEXT,
 imagen_url TEXT,
 activo BOOLEAN NOT NULL DEFAULT TRUE,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE subcategorias (
 id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 categoria_id BIGINT NOT NULL REFERENCES categorias(id) ON DELETE RESTRICT,
 nombre VARCHAR(120) NOT NULL,
 descripcion TEXT,
 activo BOOLEAN NOT NULL DEFAULT TRUE,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 UNIQUE(categoria_id,nombre)
);

CREATE TABLE marcas (
   id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, 
   nombre VARCHAR(120) NOT NULL UNIQUE, 
   activo BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE productos (
 id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 subcategoria_id BIGINT NOT NULL REFERENCES subcategorias(id) ON DELETE RESTRICT,
 marca_id BIGINT REFERENCES marcas(id) ON DELETE RESTRICT,
 sku VARCHAR(80) NOT NULL UNIQUE,
 nombre VARCHAR(200) NOT NULL CHECK(length(btrim(nombre))>0),
 imagen_url TEXT,
 descripcion TEXT,
 precio_compra NUMERIC(14,2) NOT NULL DEFAULT 0 CHECK(precio_compra>=0),
 precio_venta NUMERIC(14,2) NOT NULL CHECK(precio_venta>=0),
 descuento NUMERIC(5,2) NOT NULL DEFAULT 0 CHECK(descuento BETWEEN 0 AND 100),
 peso_kg NUMERIC(12,3) CHECK(peso_kg IS NULL OR peso_kg>=0),
 garantia_meses SMALLINT CHECK(garantia_meses IS NULL OR garantia_meses>=0),
 estado VARCHAR(15) NOT NULL DEFAULT 'ACTIVO' CHECK(estado IN ('ACTIVO','INACTIVO')),
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_productos_subcategoria_estado ON productos(subcategoria_id,estado);
CREATE TABLE producto_promociones (
 id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, producto_id BIGINT NOT NULL REFERENCES productos(id) ON DELETE RESTRICT,
 nombre VARCHAR(160) NOT NULL, descripcion TEXT,
 descuento_porcentaje NUMERIC(5,2) NOT NULL CHECK(descuento_porcentaje>0 AND descuento_porcentaje<=100),
 inicia_en TIMESTAMPTZ NOT NULL, 
 termina_en TIMESTAMPTZ NOT NULL,
 activo BOOLEAN NOT NULL DEFAULT TRUE,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(), 
 updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 CHECK(termina_en>inicia_en),
 UNIQUE(id,producto_id),
 CONSTRAINT excl_promociones_solapadas EXCLUDE USING gist (producto_id WITH =, tstzrange(inicia_en,termina_en,'[)') WITH &&) WHERE (activo)
);
-- Evita intervalos promocionales ACTIVOS superpuestos para un mismo producto.

CREATE TABLE producto_imagenes (
 id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, producto_id BIGINT NOT NULL REFERENCES productos(id) ON DELETE CASCADE,
 url TEXT NOT NULL, texto_alt VARCHAR(255), posicion INTEGER NOT NULL DEFAULT 0 CHECK(posicion>=0),
 UNIQUE(producto_id,posicion)
);
CREATE TABLE especificaciones (
 id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, 
 nombre VARCHAR(120) NOT NULL UNIQUE, 
 grupo VARCHAR(100),
 unidad VARCHAR(30), 
 descripcion TEXT, 
 activo BOOLEAN NOT NULL DEFAULT TRUE,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(), 
 updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE producto_especificaciones (
 producto_id BIGINT NOT NULL REFERENCES productos(id) ON DELETE CASCADE,
 especificacion_id BIGINT NOT NULL REFERENCES especificaciones(id) ON DELETE RESTRICT,
 valor TEXT NOT NULL CHECK(length(btrim(valor))>0), 
 posicion INTEGER NOT NULL DEFAULT 0 CHECK(posicion>=0),
 PRIMARY KEY(producto_id,especificacion_id)
);
CREATE TABLE proveedores (
 id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 nombre VARCHAR(200) NOT NULL,
 ruc VARCHAR(11) NULL UNIQUE CHECK (ruc IS NULL OR ruc ~ '^[0-9]{11}$'),
 telefono VARCHAR(30) NULL,
 email VARCHAR(254) NULL,
 direccion TEXT NULL,
 contacto VARCHAR(160) NULL,
 activo BOOLEAN NOT NULL DEFAULT TRUE,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 CHECK (length(trim(nombre)) > 0)
);

CREATE TABLE compras (
 id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, 
 numero VARCHAR(50) NOT NULL UNIQUE,
 proveedor_id BIGINT NOT NULL REFERENCES proveedores(id) ON DELETE RESTRICT,
 usuario_id BIGINT NOT NULL REFERENCES usuarios(id) ON DELETE RESTRICT,
 fecha DATE NOT NULL DEFAULT CURRENT_DATE, 
 moneda CHAR(3) NOT NULL DEFAULT 'PEN' CHECK(moneda='PEN'),
 subtotal NUMERIC(14,2) NOT NULL DEFAULT 0 CHECK(subtotal>=0),
 impuesto NUMERIC(14,2) NOT NULL DEFAULT 0 CHECK(impuesto>=0),
 total NUMERIC(14,2) NOT NULL DEFAULT 0 CHECK(total>=0),
 estado VARCHAR(20) NOT NULL DEFAULT 'PENDIENTE' CHECK(estado IN ('PENDIENTE','RECIBIDA','ANULADA')),
 observacion TEXT, 
 documento_url TEXT, 
 recibida_en TIMESTAMPTZ,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(), 
 updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 CHECK((estado='RECIBIDA')=(recibida_en IS NOT NULL)), CHECK(total=subtotal+impuesto)
);
CREATE TABLE compra_detalles (
 id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, compra_id BIGINT NOT NULL REFERENCES compras(id) ON DELETE RESTRICT,
 producto_id BIGINT NOT NULL REFERENCES productos(id) ON DELETE RESTRICT,
 cantidad INTEGER NOT NULL CHECK(cantidad>0), 
 costo_unitario NUMERIC(14,2) NOT NULL CHECK(costo_unitario>=0),
 subtotal NUMERIC(14,2) GENERATED ALWAYS AS (cantidad*costo_unitario) STORED,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(), UNIQUE(compra_id,producto_id)
);
CREATE TABLE inventarios (
 producto_id BIGINT PRIMARY KEY REFERENCES productos(id) ON DELETE RESTRICT,
 stock_actual INTEGER NOT NULL DEFAULT 0 CHECK(stock_actual>=0),
 stock_reservado INTEGER NOT NULL DEFAULT 0 CHECK(stock_reservado>=0 AND stock_reservado<=stock_actual),
 stock_minimo INTEGER NOT NULL DEFAULT 0 CHECK(stock_minimo>=0), 
 updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 03. CLIENTES, FIDELIZACION Y CARRITO
CREATE TABLE clientes (
 id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, 
 nombre VARCHAR(200) NOT NULL, 
 email VARCHAR(254), 
 telefono VARCHAR(30),
 tipo_documento VARCHAR(20) CHECK(tipo_documento IS NULL OR tipo_documento IN ('DNI','RUC')),
 numero_documento VARCHAR(30), 
 password_hash VARCHAR(255),
 registrado BOOLEAN NOT NULL DEFAULT FALSE, 
 email_verificado_en TIMESTAMPTZ,
 activo BOOLEAN NOT NULL DEFAULT TRUE, 
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(), 
 updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 CHECK(NOT registrado OR (email IS NOT NULL AND length(btrim(email))>0)),
 CHECK(password_hash IS NULL OR registrado),
 CHECK(email_verificado_en IS NULL OR registrado),
 CHECK((tipo_documento IS NULL AND numero_documento IS NULL) OR (tipo_documento IS NOT NULL AND numero_documento IS NOT NULL AND ((tipo_documento='DNI' AND numero_documento ~ '^[0-9]{8}$') OR (tipo_documento='RUC' AND numero_documento ~ '^[0-9]{11}$'))))
);
-- Solo cuentas registradas necesitan correo único; los invitados no están obligados a registrarse.
CREATE UNIQUE INDEX uq_clientes_email_registrados ON clientes(lower(btrim(email))) WHERE registrado;
CREATE TABLE cliente_identidades (
 id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, 
 cliente_id BIGINT NOT NULL REFERENCES clientes(id) ON DELETE CASCADE,
 proveedor VARCHAR(30) NOT NULL CHECK(proveedor='GOOGLE'), 
 proveedor_usuario_id VARCHAR(255) NOT NULL,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(), 
 UNIQUE(proveedor,proveedor_usuario_id), 
 UNIQUE(cliente_id,proveedor)
);
CREATE TABLE favoritos (
 cliente_id BIGINT NOT NULL REFERENCES clientes(id) ON DELETE CASCADE,
 producto_id BIGINT NOT NULL REFERENCES productos(id) ON DELETE CASCADE,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(), PRIMARY KEY(cliente_id,producto_id)
);
CREATE TABLE cupones (
 id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, codigo VARCHAR(60) NOT NULL UNIQUE,
 descuento_porcentaje NUMERIC(5,2) NOT NULL CHECK(descuento_porcentaje>0 AND descuento_porcentaje<=100),
 minimo_compra NUMERIC(14,2) NOT NULL DEFAULT 0 CHECK(minimo_compra>=0),
 uso_maximo INTEGER CHECK(uso_maximo IS NULL OR uso_maximo>0),
 fecha_inicio TIMESTAMPTZ, fecha_fin TIMESTAMPTZ,
 activo BOOLEAN NOT NULL DEFAULT TRUE,
 CHECK(fecha_fin IS NULL OR fecha_inicio IS NULL OR fecha_fin>fecha_inicio)
);
CREATE TABLE carritos (
 id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, cliente_id BIGINT REFERENCES clientes(id) ON DELETE RESTRICT,
 token_invitado VARCHAR(100) UNIQUE,
 estado VARCHAR(15) NOT NULL DEFAULT 'ACTIVO' CHECK(estado IN ('ACTIVO','CONVERTIDO','ABANDONADO')),
 expires_at TIMESTAMPTZ,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 CHECK(cliente_id IS NOT NULL OR token_invitado IS NOT NULL)
);
CREATE UNIQUE INDEX uq_carrito_activo_cliente ON carritos(cliente_id) WHERE cliente_id IS NOT NULL AND estado='ACTIVO';
CREATE TABLE carrito_detalles (
 id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, carrito_id BIGINT NOT NULL REFERENCES carritos(id) ON DELETE CASCADE,
 producto_id BIGINT NOT NULL REFERENCES productos(id) ON DELETE RESTRICT,
 cantidad INTEGER NOT NULL CHECK(cantidad>0), created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 UNIQUE(carrito_id,producto_id)
);

-- 04. ENTREGA, PEDIDO Y RESEÑAS
CREATE TABLE sedes_retiro (
 id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, 
 nombre VARCHAR(160) NOT NULL, 
 departamento VARCHAR(100) NOT NULL DEFAULT 'Lima',
 provincia VARCHAR(100) NOT NULL DEFAULT 'Lima', 
 distrito VARCHAR(100) NOT NULL,
 direccion TEXT NOT NULL, 
 referencia TEXT, 
 telefono VARCHAR(30), 
 horario TEXT,
 activo BOOLEAN NOT NULL DEFAULT TRUE, 
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(), 
 updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE shalom_agencias (
 id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 codigo_externo VARCHAR(80) UNIQUE,
 nombre VARCHAR(200) NOT NULL,
 departamento VARCHAR(100) NOT NULL,
 provincia VARCHAR(100),
 distrito VARCHAR(100),
 direccion TEXT NOT NULL,
 telefono VARCHAR(30),
 horario TEXT,
 activo BOOLEAN NOT NULL DEFAULT TRUE,
 actualizado_en TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE pedidos (
 id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, numero VARCHAR(40) NOT NULL UNIQUE,
 cliente_id BIGINT REFERENCES clientes(id) ON DELETE RESTRICT,
 cupon_id BIGINT REFERENCES cupones(id) ON DELETE RESTRICT,
 carrito_origen_id BIGINT UNIQUE REFERENCES carritos(id) ON DELETE SET NULL,
 moneda CHAR(3) NOT NULL DEFAULT 'PEN' CHECK(moneda='PEN'),
 subtotal NUMERIC(14,2) NOT NULL CHECK(subtotal>=0),
 descuento NUMERIC(14,2) NOT NULL DEFAULT 0 CHECK(descuento>=0),
 costo_envio NUMERIC(14,2) NOT NULL DEFAULT 0 CHECK(costo_envio>=0),
 impuesto NUMERIC(14,2) NOT NULL DEFAULT 0 CHECK(impuesto>=0),
 total NUMERIC(14,2) NOT NULL CHECK(total>=0),
 estado VARCHAR(20) NOT NULL DEFAULT 'PENDIENTE' CHECK(estado IN ('PENDIENTE','CONFIRMADO','COMPLETADO','CANCELADO')),
 reserva_vence_en TIMESTAMPTZ, 
 notas_cliente TEXT, 
 notas_internas TEXT,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(), 
 updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 CHECK(descuento<=subtotal), CHECK(total=subtotal-descuento+costo_envio), CHECK(impuesto<=total)
);
CREATE INDEX idx_pedidos_cliente_fecha ON pedidos(cliente_id,created_at DESC);
CREATE INDEX idx_pedidos_estado_fecha ON pedidos(estado,created_at DESC);
CREATE TABLE pedido_detalles (
 id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, pedido_id BIGINT NOT NULL REFERENCES pedidos(id) ON DELETE RESTRICT,
 producto_id BIGINT NOT NULL REFERENCES productos(id) ON DELETE RESTRICT,
 promocion_id BIGINT REFERENCES producto_promociones(id) ON DELETE RESTRICT,
 producto_sku VARCHAR(80) NOT NULL, producto_nombre VARCHAR(200) NOT NULL,
 cantidad INTEGER NOT NULL CHECK(cantidad>0),
 precio_unitario NUMERIC(14,2) NOT NULL CHECK(precio_unitario>=0),
 descuento_porcentaje NUMERIC(5,2) NOT NULL DEFAULT 0 CHECK(descuento_porcentaje BETWEEN 0 AND 100),
 descuento NUMERIC(14,2) NOT NULL DEFAULT 0 CHECK(descuento>=0),
 impuesto NUMERIC(14,2) NOT NULL DEFAULT 0 CHECK(impuesto>=0),
 total NUMERIC(14,2) NOT NULL CHECK(total>=0),
 CHECK(descuento<=round(precio_unitario*cantidad,2)),
 CHECK(total=round(precio_unitario*cantidad,2)-descuento), CHECK(impuesto<=total),
 FOREIGN KEY(promocion_id,producto_id) REFERENCES producto_promociones(id,producto_id),
 UNIQUE(pedido_id,producto_id)
);
CREATE INDEX idx_pedido_detalles_pedido ON pedido_detalles(pedido_id);
CREATE TABLE producto_resenas (
 id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, producto_id BIGINT NOT NULL REFERENCES productos(id) ON DELETE RESTRICT,
 cliente_id BIGINT NOT NULL REFERENCES clientes(id) ON DELETE RESTRICT,
 pedido_detalle_id BIGINT UNIQUE REFERENCES pedido_detalles(id) ON DELETE SET NULL,
 calificacion SMALLINT NOT NULL CHECK(calificacion BETWEEN 1 AND 5),
 titulo VARCHAR(150), comentario TEXT NOT NULL CHECK(length(btrim(comentario))>0),
 estado VARCHAR(20) NOT NULL DEFAULT 'PENDIENTE' CHECK(estado IN ('PENDIENTE','PUBLICADA','RECHAZADA')),
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_resenas_publicadas ON producto_resenas(producto_id,created_at DESC) WHERE estado='PUBLICADA';
CREATE TABLE pedido_facturacion (
 pedido_id BIGINT PRIMARY KEY REFERENCES pedidos(id) ON DELETE RESTRICT,
 tipo_comprobante VARCHAR(15) NOT NULL CHECK(tipo_comprobante IN ('BOLETA','FACTURA')),
 tipo_documento VARCHAR(15) NOT NULL CHECK(tipo_documento IN ('DNI','CE','RUC')),
 numero_documento VARCHAR(20) NOT NULL, nombre_razon_social VARCHAR(200) NOT NULL,
 telefono VARCHAR(30) NOT NULL, correo VARCHAR(254) NOT NULL, direccion_fiscal TEXT,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 CHECK((tipo_comprobante='FACTURA' AND tipo_documento='RUC') OR
       (tipo_comprobante='BOLETA' AND tipo_documento IN ('DNI','CE')))
);
CREATE TABLE pedido_consignatarios (
 pedido_id BIGINT PRIMARY KEY REFERENCES pedidos(id) ON DELETE RESTRICT,
 nombre_completo VARCHAR(200) NOT NULL,
 tipo_documento VARCHAR(15) NOT NULL CHECK(tipo_documento IN ('DNI','CE','PASAPORTE')),
 numero_documento VARCHAR(30) NOT NULL, telefono VARCHAR(30) NOT NULL,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 05. PAGOS: Stripe PaymentIntent, exclusivamente tarjeta.
CREATE TABLE pagos (
 id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 pedido_id BIGINT NOT NULL REFERENCES pedidos(id) ON DELETE RESTRICT,
 monto NUMERIC(14,2) NOT NULL CHECK(monto>0),
 moneda CHAR(3) NOT NULL DEFAULT 'PEN' CHECK(moneda='PEN'),
 estado VARCHAR(20) NOT NULL DEFAULT 'PENDIENTE' CHECK(estado IN ('PENDIENTE','PROCESANDO','PAGADO','FALLIDO','CANCELADO','REEMBOLSADO')),
 idempotency_key VARCHAR(255) NOT NULL UNIQUE,
 stripe_payment_intent_id VARCHAR(255) UNIQUE,
 stripe_estado VARCHAR(60), stripe_charge_id VARCHAR(255) UNIQUE,
 stripe_customer_id VARCHAR(255), stripe_livemode BOOLEAN NOT NULL,
 tarjeta_marca VARCHAR(40), tarjeta_ultimos4 VARCHAR(4) CHECK(tarjeta_ultimos4 ~ '^[0-9]{4}$'),
 codigo_error VARCHAR(100), mensaje_error TEXT, pagado_en TIMESTAMPTZ, reembolsado_en TIMESTAMPTZ,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 CHECK(estado NOT IN ('PAGADO','REEMBOLSADO') OR (pagado_en IS NOT NULL AND stripe_payment_intent_id IS NOT NULL)),
 CHECK((estado='REEMBOLSADO')=(reembolsado_en IS NOT NULL))
);
CREATE INDEX idx_pagos_pedido ON pagos(pedido_id);
-- Un intento abierto por pedido. Los cobros externos inesperados se conservan para conciliacion.
CREATE UNIQUE INDEX uq_pago_abierto ON pagos(pedido_id) WHERE estado IN ('PENDIENTE','PROCESANDO');
CREATE TABLE pago_eventos (
 id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 pago_id BIGINT REFERENCES pagos(id) ON DELETE RESTRICT,
 proveedor_evento_id VARCHAR(255) NOT NULL UNIQUE,
 tipo_evento VARCHAR(100) NOT NULL, contenido JSONB NOT NULL,
 procesado BOOLEAN NOT NULL DEFAULT FALSE, recibido_en TIMESTAMPTZ NOT NULL DEFAULT now(),
 procesado_en TIMESTAMPTZ, mensaje_error TEXT,
 CHECK(procesado=(procesado_en IS NOT NULL)), CHECK(procesado_en>=recibido_en)
);
CREATE INDEX idx_pago_eventos_pendientes ON pago_eventos(recibido_en) WHERE NOT procesado;
CREATE TABLE reembolsos (
 id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 pago_id BIGINT NOT NULL REFERENCES pagos(id) ON DELETE RESTRICT,
 monto NUMERIC(14,2) NOT NULL CHECK(monto>0),
 estado VARCHAR(20) NOT NULL DEFAULT 'PENDIENTE' CHECK(estado IN ('PENDIENTE','PROCESANDO','EXITOSO','FALLIDO','CANCELADO')),
 stripe_refund_id VARCHAR(255) UNIQUE, idempotency_key VARCHAR(255) NOT NULL UNIQUE,
 motivo TEXT, created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 CHECK(estado<>'EXITOSO' OR stripe_refund_id IS NOT NULL)
);
CREATE INDEX idx_reembolsos_pago ON reembolsos(pago_id);

-- 06. LOGISTICA Y TRAZABILIDAD
-- ENVIO: PENDIENTE -> PREPARANDO -> LISTO_DESPACHO -> ENTREGADO_A_SHALOM -> ENTREGADO_CLIENTE.
-- RETIRO: PENDIENTE -> PREPARANDO -> LISTO_DESPACHO -> ENTREGADO_CLIENTE.
-- Las transiciones y cancelaciones se controlan en el backend.
CREATE TABLE envios (
 pedido_id BIGINT PRIMARY KEY REFERENCES pedidos(id) ON DELETE RESTRICT,
 modalidad VARCHAR(10) NOT NULL CHECK(modalidad IN ('RETIRO','ENVIO')),
 sede_retiro_id BIGINT REFERENCES sedes_retiro(id) ON DELETE RESTRICT,
 shalom_agencia_id BIGINT REFERENCES shalom_agencias(id) ON DELETE RESTRICT,
 -- Snapshot en momento de checkout.
 destino_nombre VARCHAR(200) NOT NULL, destino_departamento VARCHAR(100) NOT NULL,
 destino_provincia VARCHAR(100), destino_distrito VARCHAR(100), destino_direccion TEXT NOT NULL,
 destino_telefono VARCHAR(30), destino_horario TEXT,
 costo_pagadero_destino NUMERIC(14,2) CHECK(costo_pagadero_destino IS NULL OR costo_pagadero_destino>=0),
 estado VARCHAR(24) NOT NULL DEFAULT 'PENDIENTE' CHECK(estado IN (
  'PENDIENTE','PREPARANDO','LISTO_DESPACHO','ENTREGADO_A_SHALOM',
  'ENTREGADO_CLIENTE','CANCELADO')),
 shalom_numero_orden VARCHAR(80), shalom_codigo VARCHAR(40), shalom_clave_cifrada TEXT,
 agencia_origen_nombre VARCHAR(200), fecha_entrega_agencia TIMESTAMPTZ,
 entregado_agencia_por BIGINT REFERENCES usuarios(id) ON DELETE SET NULL,
 fecha_entrega_cliente TIMESTAMPTZ,
 confirmado_entrega_por BIGINT REFERENCES usuarios(id) ON DELETE SET NULL,
 observacion_entrega TEXT, evidencia_entrega_url TEXT,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 CHECK((modalidad='RETIRO' AND sede_retiro_id IS NOT NULL AND shalom_agencia_id IS NULL)
    OR (modalidad='ENVIO' AND shalom_agencia_id IS NOT NULL AND sede_retiro_id IS NULL)),
 CHECK(modalidad='ENVIO' OR (shalom_numero_orden IS NULL AND shalom_codigo IS NULL AND shalom_clave_cifrada IS NULL
      AND fecha_entrega_agencia IS NULL)),
 CHECK(modalidad='ENVIO' OR estado<>'ENTREGADO_A_SHALOM'),
 CHECK(estado NOT IN ('ENTREGADO_A_SHALOM','ENTREGADO_CLIENTE') OR modalidad='RETIRO' OR
  (shalom_numero_orden IS NOT NULL AND shalom_codigo IS NOT NULL AND shalom_clave_cifrada IS NOT NULL
   AND fecha_entrega_agencia IS NOT NULL)),
 CHECK(estado<>'ENTREGADO_CLIENTE' OR fecha_entrega_cliente IS NOT NULL),
 CHECK(fecha_entrega_agencia IS NULL OR fecha_entrega_cliente IS NULL OR fecha_entrega_cliente>=fecha_entrega_agencia)
);
CREATE TABLE pedido_eventos (
 id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, pedido_id BIGINT NOT NULL REFERENCES pedidos(id) ON DELETE RESTRICT,
 usuario_id BIGINT REFERENCES usuarios(id) ON DELETE RESTRICT,
 origen VARCHAR(20) NOT NULL CHECK(origen IN ('SISTEMA','ADMIN','CLIENTE')),
 tipo_evento VARCHAR(20) NOT NULL CHECK(tipo_evento IN ('PEDIDO','PAGO','ENVIO')),
 estado_anterior VARCHAR(30), estado_nuevo VARCHAR(30) NOT NULL,
 descripcion TEXT, ocurrido_en TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_pedido_eventos_fecha ON pedido_eventos(pedido_id,ocurrido_en,id);
CREATE TABLE movimientos_inventario (
 id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, producto_id BIGINT NOT NULL REFERENCES productos(id) ON DELETE RESTRICT,
 compra_id BIGINT REFERENCES compras(id) ON DELETE RESTRICT,
 pedido_id BIGINT REFERENCES pedidos(id) ON DELETE RESTRICT,
 tipo VARCHAR(20) NOT NULL CHECK(tipo IN ('ENTRADA','SALIDA','AJUSTE','RESERVA','LIBERACION')),
 -- AJUSTE: positivo aumenta, negativo disminuye; los otros usan cantidad positiva.
 cantidad INTEGER NOT NULL CHECK(cantidad<>0),
 stock_anterior INTEGER NOT NULL CHECK(stock_anterior>=0), stock_nuevo INTEGER NOT NULL CHECK(stock_nuevo>=0),
 reservado_anterior INTEGER NOT NULL CHECK(reservado_anterior>=0), reservado_nuevo INTEGER NOT NULL CHECK(reservado_nuevo>=0),
 motivo VARCHAR(255), usuario_id BIGINT REFERENCES usuarios(id) ON DELETE RESTRICT,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 CHECK(reservado_anterior<=stock_anterior AND reservado_nuevo<=stock_nuevo),
 CHECK((tipo='AJUSTE') OR cantidad>0),
 CHECK((tipo='ENTRADA' AND stock_nuevo=stock_anterior+cantidad AND reservado_nuevo=reservado_anterior)
    OR (tipo='SALIDA' AND stock_nuevo=stock_anterior-cantidad AND reservado_nuevo=reservado_anterior-cantidad)
    OR (tipo='AJUSTE' AND stock_nuevo=stock_anterior+cantidad AND reservado_nuevo=reservado_anterior)
    OR (tipo='RESERVA' AND stock_nuevo=stock_anterior AND reservado_nuevo=reservado_anterior+cantidad)
    OR (tipo='LIBERACION' AND stock_nuevo=stock_anterior AND reservado_nuevo=reservado_anterior-cantidad))
);
CREATE INDEX idx_movimientos_producto_fecha ON movimientos_inventario(producto_id,created_at DESC);
CREATE INDEX idx_movimientos_pedido ON movimientos_inventario(pedido_id) WHERE pedido_id IS NOT NULL;

-- 07. COMPROBANTES INTERNOS, NOTIFICACIONES, AUDITORIA
CREATE TABLE comprobante_series (
 id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 tipo VARCHAR(20) NOT NULL CHECK(tipo IN ('FACTURA','BOLETA','NOTA_VENTA')),
 serie VARCHAR(12) NOT NULL, 
 siguiente_numero BIGINT NOT NULL DEFAULT 1 CHECK(siguiente_numero>0),
 activo BOOLEAN NOT NULL DEFAULT TRUE, 
 UNIQUE(tipo,serie)
);
CREATE TABLE comprobantes (
 id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, pedido_id BIGINT NOT NULL REFERENCES pedidos(id) ON DELETE RESTRICT,
 serie_id BIGINT NOT NULL REFERENCES comprobante_series(id) ON DELETE RESTRICT,
 numero BIGINT NOT NULL CHECK(numero>0),
 emisor_nombre VARCHAR(200) NOT NULL, 
 emisor_ruc VARCHAR(11),
 cliente_nombre VARCHAR(200) NOT NULL, 
 cliente_tipo_documento VARCHAR(20) NOT NULL,
 cliente_documento VARCHAR(30) NOT NULL, 
 cliente_direccion TEXT,
 moneda CHAR(3) NOT NULL DEFAULT 'PEN' CHECK(moneda='PEN'),
 subtotal NUMERIC(14,2) NOT NULL CHECK(subtotal>=0), 
 descuento NUMERIC(14,2) NOT NULL DEFAULT 0 CHECK(descuento>=0),
 impuesto NUMERIC(14,2) NOT NULL DEFAULT 0 CHECK(impuesto>=0), total NUMERIC(14,2) NOT NULL CHECK(total>=0),
 estado VARCHAR(15) NOT NULL DEFAULT 'EMITIDO' CHECK(estado IN ('EMITIDO','ANULADO')),
 fecha_emision TIMESTAMPTZ NOT NULL DEFAULT now(), motivo_anulacion TEXT, anulado_en TIMESTAMPTZ,
 UNIQUE(serie_id,numero), CHECK((estado='ANULADO')=(anulado_en IS NOT NULL)),
 CHECK(descuento<=subtotal AND impuesto<=total),
 CHECK(estado<>'ANULADO' OR length(btrim(coalesce(motivo_anulacion,'')))>0)
);
CREATE TABLE notificaciones (
 id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, usuario_id BIGINT REFERENCES usuarios(id) ON DELETE RESTRICT,
 cliente_id BIGINT REFERENCES clientes(id) ON DELETE RESTRICT,
 canal VARCHAR(15) NOT NULL CHECK(canal IN ('INTERNA','EMAIL')),
 titulo VARCHAR(160) NOT NULL, mensaje TEXT NOT NULL,
 leida_en TIMESTAMPTZ, created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 CHECK((usuario_id IS NOT NULL)::int+(cliente_id IS NOT NULL)::int=1)
);
CREATE TABLE auditorias (
 id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, 
 usuario_id BIGINT REFERENCES usuarios(id) ON DELETE RESTRICT,
 entidad VARCHAR(100) NOT NULL, 
 entidad_id BIGINT NOT NULL, 
 accion VARCHAR(20) NOT NULL,
 anterior JSONB, 
 nuevo JSONB, 
 created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 08. RESERVAS Y GARANTIAS OPERACIONALES
CREATE UNIQUE INDEX uq_comprobante_vigente ON comprobantes(pedido_id) WHERE estado='EMITIDO';
CREATE TABLE reservas_inventario (
 pedido_id BIGINT NOT NULL, producto_id BIGINT NOT NULL,
 cantidad INTEGER NOT NULL CHECK(cantidad>0),
 estado VARCHAR(15) NOT NULL DEFAULT 'ACTIVA' CHECK(estado IN ('ACTIVA','CONSUMIDA','LIBERADA','EXPIRADA')),
 vence_en TIMESTAMPTZ NOT NULL,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 PRIMARY KEY(pedido_id,producto_id),
 FOREIGN KEY(pedido_id,producto_id) REFERENCES pedido_detalles(pedido_id,producto_id)
);
CREATE INDEX idx_reservas_vencimiento ON reservas_inventario(vence_en) WHERE estado='ACTIVA';
CREATE FUNCTION inicializar_inventario() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN INSERT INTO inventarios(producto_id) VALUES(NEW.id); RETURN NEW; END; $$;
CREATE TRIGGER trg_inicializar_inventario AFTER INSERT ON productos FOR EACH ROW EXECUTE FUNCTION inicializar_inventario();
-- Las reservas se crean y cierran exclusivamente mediante estas operaciones transaccionales.
CREATE FUNCTION reservar_stock(p_pedido bigint,p_producto bigint,p_cantidad integer,p_vence timestamptz) RETURNS void LANGUAGE plpgsql AS $$
DECLARE i inventarios%ROWTYPE; d integer;
BEGIN
 PERFORM 1 FROM pedidos WHERE id=p_pedido AND estado='PENDIENTE' FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Pedido no pendiente'; END IF;
 SELECT cantidad INTO d FROM pedido_detalles WHERE pedido_id=p_pedido AND producto_id=p_producto;
 IF p_cantidad IS NULL OR d IS DISTINCT FROM p_cantidad OR p_vence IS NULL OR p_vence<=now() THEN RAISE EXCEPTION 'Reserva invalida'; END IF;
 SELECT * INTO i FROM inventarios WHERE producto_id=p_producto FOR UPDATE;
 IF NOT FOUND OR i.stock_actual-i.stock_reservado<p_cantidad THEN RAISE EXCEPTION 'Stock insuficiente'; END IF;
 INSERT INTO reservas_inventario(pedido_id,producto_id,cantidad,vence_en) VALUES(p_pedido,p_producto,p_cantidad,p_vence);
 UPDATE inventarios SET stock_reservado=stock_reservado+p_cantidad WHERE producto_id=p_producto;
 INSERT INTO movimientos_inventario(producto_id,pedido_id,tipo,cantidad,stock_anterior,stock_nuevo,reservado_anterior,reservado_nuevo)
 VALUES(p_producto,p_pedido,'RESERVA',p_cantidad,i.stock_actual,i.stock_actual,i.stock_reservado,i.stock_reservado+p_cantidad);
END; $$;
CREATE FUNCTION cerrar_reserva(p_pedido bigint,p_producto bigint,p_estado text) RETURNS void LANGUAGE plpgsql AS $$
DECLARE r reservas_inventario%ROWTYPE; i inventarios%ROWTYPE; salida integer;
BEGIN
 IF p_estado IS NULL OR p_estado NOT IN ('CONSUMIDA','LIBERADA','EXPIRADA') THEN RAISE EXCEPTION 'Estado invalido'; END IF;
 PERFORM 1 FROM pedidos WHERE id=p_pedido FOR UPDATE;
 SELECT * INTO r FROM reservas_inventario WHERE pedido_id=p_pedido AND producto_id=p_producto FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Reserva inexistente'; END IF;
 IF r.estado=p_estado THEN RETURN; END IF;
 IF r.estado<>'ACTIVA' THEN RAISE EXCEPTION 'Reserva cerrada'; END IF;
 IF p_estado='EXPIRADA' AND r.vence_en>now() THEN RAISE EXCEPTION 'Reserva vigente'; END IF;
 IF p_estado='CONSUMIDA' AND NOT EXISTS(SELECT 1 FROM pedidos WHERE id=p_pedido AND estado='CONFIRMADO') THEN RAISE EXCEPTION 'Pedido no confirmado'; END IF;
 SELECT * INTO STRICT i FROM inventarios WHERE producto_id=p_producto FOR UPDATE;
 salida:=CASE WHEN p_estado='CONSUMIDA' THEN r.cantidad ELSE 0 END;
 UPDATE inventarios SET stock_actual=stock_actual-salida,stock_reservado=stock_reservado-r.cantidad WHERE producto_id=p_producto;
 UPDATE reservas_inventario SET estado=p_estado WHERE pedido_id=p_pedido AND producto_id=p_producto;
 INSERT INTO movimientos_inventario(producto_id,pedido_id,tipo,cantidad,stock_anterior,stock_nuevo,reservado_anterior,reservado_nuevo)
 VALUES(p_producto,p_pedido,CASE WHEN salida>0 THEN 'SALIDA' ELSE 'LIBERACION' END,r.cantidad,i.stock_actual,i.stock_actual-salida,i.stock_reservado,i.stock_reservado-r.cantidad);
END; $$;
CREATE FUNCTION validar_resena() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF NEW.pedido_detalle_id IS NOT NULL AND NOT EXISTS(SELECT 1 FROM pedido_detalles d JOIN pedidos p ON p.id=d.pedido_id WHERE d.id=NEW.pedido_detalle_id AND d.producto_id=NEW.producto_id AND p.cliente_id=NEW.cliente_id AND p.estado='COMPLETADO') THEN RAISE EXCEPTION 'Compra no verificable'; END IF;
 RETURN NEW;
END; $$;
CREATE TRIGGER trg_validar_resena BEFORE INSERT OR UPDATE ON producto_resenas FOR EACH ROW EXECUTE FUNCTION validar_resena();
CREATE FUNCTION validar_identidad() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF NOT EXISTS(SELECT 1 FROM clientes WHERE id=NEW.cliente_id AND registrado) THEN RAISE EXCEPTION 'Identidad requiere cuenta registrada'; END IF; RETURN NEW;
END; $$;
CREATE TRIGGER trg_identidad BEFORE INSERT OR UPDATE ON cliente_identidades FOR EACH ROW EXECUTE FUNCTION validar_identidad();
CREATE FUNCTION asignar_numero_comprobante(p_serie bigint) RETURNS bigint LANGUAGE plpgsql AS $$
DECLARE n bigint;
BEGIN UPDATE comprobante_series SET siguiente_numero=siguiente_numero+1 WHERE id=p_serie AND activo RETURNING siguiente_numero-1 INTO n;
 IF NOT FOUND THEN RAISE EXCEPTION 'Serie no disponible'; END IF; RETURN n; END; $$;
CREATE FUNCTION actualizar_fecha() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN NEW.updated_at=now(); RETURN NEW; END; $$;
CREATE TRIGGER trg_configuracion_tienda_updated BEFORE UPDATE ON configuracion_tienda FOR EACH ROW EXECUTE FUNCTION actualizar_fecha();
CREATE TRIGGER trg_usuarios_updated BEFORE UPDATE ON usuarios FOR EACH ROW EXECUTE FUNCTION actualizar_fecha();
CREATE TRIGGER trg_categorias_updated BEFORE UPDATE ON categorias FOR EACH ROW EXECUTE FUNCTION actualizar_fecha();
CREATE TRIGGER trg_subcategorias_updated BEFORE UPDATE ON subcategorias FOR EACH ROW EXECUTE FUNCTION actualizar_fecha();
CREATE TRIGGER trg_productos_updated BEFORE UPDATE ON productos FOR EACH ROW EXECUTE FUNCTION actualizar_fecha();
CREATE TRIGGER trg_producto_promociones_updated BEFORE UPDATE ON producto_promociones FOR EACH ROW EXECUTE FUNCTION actualizar_fecha();
CREATE TRIGGER trg_especificaciones_updated BEFORE UPDATE ON especificaciones FOR EACH ROW EXECUTE FUNCTION actualizar_fecha();
CREATE TRIGGER trg_proveedores_updated BEFORE UPDATE ON proveedores FOR EACH ROW EXECUTE FUNCTION actualizar_fecha();
CREATE TRIGGER trg_compras_updated BEFORE UPDATE ON compras FOR EACH ROW EXECUTE FUNCTION actualizar_fecha();
CREATE TRIGGER trg_inventarios_updated BEFORE UPDATE ON inventarios FOR EACH ROW EXECUTE FUNCTION actualizar_fecha();
CREATE TRIGGER trg_clientes_updated BEFORE UPDATE ON clientes FOR EACH ROW EXECUTE FUNCTION actualizar_fecha();
CREATE TRIGGER trg_carritos_updated BEFORE UPDATE ON carritos FOR EACH ROW EXECUTE FUNCTION actualizar_fecha();
CREATE TRIGGER trg_sedes_retiro_updated BEFORE UPDATE ON sedes_retiro FOR EACH ROW EXECUTE FUNCTION actualizar_fecha();
CREATE TRIGGER trg_pedidos_updated BEFORE UPDATE ON pedidos FOR EACH ROW EXECUTE FUNCTION actualizar_fecha();
CREATE TRIGGER trg_producto_resenas_updated BEFORE UPDATE ON producto_resenas FOR EACH ROW EXECUTE FUNCTION actualizar_fecha();
CREATE TRIGGER trg_pagos_updated BEFORE UPDATE ON pagos FOR EACH ROW EXECUTE FUNCTION actualizar_fecha();
CREATE TRIGGER trg_reembolsos_updated BEFORE UPDATE ON reembolsos FOR EACH ROW EXECUTE FUNCTION actualizar_fecha();
CREATE TRIGGER trg_envios_updated BEFORE UPDATE ON envios FOR EACH ROW EXECUTE FUNCTION actualizar_fecha();
CREATE TRIGGER trg_reservas_inventario_updated BEFORE UPDATE ON reservas_inventario FOR EACH ROW EXECUTE FUNCTION actualizar_fecha();

CREATE INDEX idx_productos_marca ON productos(marca_id);
CREATE INDEX idx_compras_proveedor_fecha ON compras(proveedor_id,fecha DESC);
CREATE INDEX idx_compra_detalles_producto ON compra_detalles(producto_id);
CREATE INDEX idx_pedido_detalles_producto ON pedido_detalles(producto_id);
CREATE INDEX idx_pedidos_cupon ON pedidos(cupon_id);
CREATE INDEX idx_movimientos_compra ON movimientos_inventario(compra_id);
CREATE INDEX idx_auditorias_entidad ON auditorias(entidad,entidad_id,created_at DESC);
CREATE INDEX idx_notificaciones_usuario ON notificaciones(usuario_id,created_at DESC);
CREATE INDEX idx_notificaciones_cliente ON notificaciones(cliente_id,created_at DESC);
CREATE INDEX idx_usuario_roles_rol ON usuario_roles(rol_id);
-- Contrato backend: precios de venta incluyen IGV; compras usan costo neto.
-- Descuento directo y promocion: aplicar el mayor; cupon posterior si procede.
-- Bloquear pedido y cupon antes de confirmar; validar totales contra detalles y limite de usos.
-- Stripe: crear PaymentIntent con payment_method_types=['card']; monto en centimos PEN.
-- Verificar firma del webhook, cuenta, livemode, moneda y amount_received; consultar estado real.
-- Confirmar pedido solo con pago completo y reservas activas; procesar evento y cambios en una transaccion.
-- Cobros duplicados o tardios: conservar evidencia y conciliar/reembolsar, nunca confirmar dos veces.
-- Worker de expiracion: bloquear pedido, comprobar pago y cerrar reservas en orden de producto_id.
-- Recepcion de compras: bloquear compra, actualizar stock y movimientos en una transaccion.
-- Restringir DML directo de inventarios, reservas, pagos y auditorias mediante roles de despliegue.
-- Inicializar configuracion, roles y series con datos reales mediante seeding seguro.
-- Validacion de importes al confirmar pedidos; los cobros externos se registran aun si son anómalos.
CREATE FUNCTION validar_confirmacion_pedido() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE bruto numeric; rebaja numeric; cobrado numeric;
BEGIN
 IF NEW.estado='CONFIRMADO' AND (TG_OP='INSERT' OR OLD.estado IS DISTINCT FROM NEW.estado) THEN
 SELECT coalesce(sum(precio_unitario*cantidad),0),coalesce(sum(descuento),0) INTO bruto,rebaja FROM pedido_detalles WHERE pedido_id=NEW.id;
 IF bruto<>NEW.subtotal OR rebaja>NEW.descuento OR NOT EXISTS(SELECT 1 FROM pedido_detalles WHERE pedido_id=NEW.id) THEN RAISE EXCEPTION 'Totales de pedido inconsistentes'; END IF;
 SELECT coalesce(sum(monto),0) INTO cobrado FROM pagos WHERE pedido_id=NEW.id AND estado='PAGADO';
 IF cobrado<>NEW.total THEN RAISE EXCEPTION 'Pago no conciliado'; END IF;
 IF EXISTS(SELECT 1 FROM pedido_detalles d LEFT JOIN reservas_inventario r ON r.pedido_id=d.pedido_id AND r.producto_id=d.producto_id WHERE d.pedido_id=NEW.id AND (r.estado IS DISTINCT FROM 'ACTIVA' OR r.cantidad IS DISTINCT FROM d.cantidad OR r.vence_en<=now())) THEN RAISE EXCEPTION 'Reservas no vigentes'; END IF;
 END IF;
 RETURN NEW;
END; $$;
CREATE TRIGGER trg_confirmar_pedido BEFORE INSERT OR UPDATE OF estado ON pedidos FOR EACH ROW EXECUTE FUNCTION validar_confirmacion_pedido();
CREATE SEQUENCE IF NOT EXISTS pedido_numero_seq START WITH 1001;

CREATE TABLE IF NOT EXISTS reclamos (
  id BIGSERIAL PRIMARY KEY,
  codigo VARCHAR(30) NOT NULL UNIQUE,
  tipo VARCHAR(20) NOT NULL DEFAULT 'RECLAMO',
  nombre_cliente VARCHAR(200) NOT NULL,
  tipo_documento VARCHAR(20) NOT NULL,
  numero_documento VARCHAR(30) NOT NULL,
  email VARCHAR(254) NOT NULL,
  telefono VARCHAR(30) NOT NULL,
  pedido_numero VARCHAR(40),
  detalle TEXT NOT NULL,
  pedido_consumidor TEXT NOT NULL,
  estado VARCHAR(30) NOT NULL DEFAULT 'PENDIENTE',
  respuesta_proveedor TEXT,
  respondido_en TIMESTAMPTZ(6),
  created_at TIMESTAMPTZ(6) NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ(6) NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS garantias_rma (
  id BIGSERIAL PRIMARY KEY,
  codigo VARCHAR(30) NOT NULL UNIQUE,
  pedido_numero VARCHAR(40) NOT NULL,
  cliente_id BIGINT REFERENCES clientes(id) ON DELETE SET NULL,
  cliente_email VARCHAR(254) NOT NULL,
  producto_sku VARCHAR(80) NOT NULL,
  producto_nombre VARCHAR(255) NOT NULL,
  numero_serie VARCHAR(120) NOT NULL,
  motivo TEXT NOT NULL,
  estado VARCHAR(30) NOT NULL DEFAULT 'SOLICITADO',
  diagnostico TEXT,
  resolucion TEXT,
  created_at TIMESTAMPTZ(6) NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ(6) NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS alertas_stock (
  id BIGSERIAL PRIMARY KEY,
  producto_id BIGINT NOT NULL REFERENCES productos(id) ON DELETE CASCADE,
  email VARCHAR(254) NOT NULL,
  notificado BOOLEAN NOT NULL DEFAULT FALSE,
  notificado_en TIMESTAMPTZ(6),
  created_at TIMESTAMPTZ(6) NOT NULL DEFAULT NOW(),
  UNIQUE (producto_id, email)
);

CREATE INDEX IF NOT EXISTS idx_productos_estado_created ON public.productos (estado, created_at DESC, id DESC);
CREATE INDEX IF NOT EXISTS idx_pedidos_created ON public.pedidos (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_auditorias_created ON public.auditorias (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_movimientos_created ON public.movimientos_inventario (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_resenas_prod_estado ON public.producto_resenas (producto_id, estado);
CREATE INDEX IF NOT EXISTS idx_reclamos_created ON public.reclamos (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_garantias_created ON public.garantias_rma (created_at DESC);

COMMIT;
