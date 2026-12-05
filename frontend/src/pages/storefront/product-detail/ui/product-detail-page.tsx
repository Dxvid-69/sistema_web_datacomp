import React, { useState, useMemo, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useShop } from '@/context/ShopContext';
import { useAuth } from '@/context/AuthContext';
import { ProductVisual } from '@/entities/product';
import { ProductCard } from '@/entities/product';
import { productPublicQueries } from '@/entities/product/api/public/product-public.queries';
import { productPublicApi } from '@/entities/product/api/public/product-public.api';
import { productPublicKeys } from '@/entities/product/api/public/product-public.keys';
import { operationsApi } from '@/entities/operations/api/operations.api';
import { mapBackendProductToUiProduct } from '@/entities/product/lib/product.mapper';
import {
  Star,
  Heart,
  ShoppingCart,
  Truck,
  ShieldCheck,
  Check,
  ChevronRight,
  Plus,
  Minus,
  MessageSquare,
  BadgeCheck,
  Send,
  LogIn
} from 'lucide-react';

export const ProductDetailView: React.FC = () => {
  const {
    selectedProductId,
    addToCart,
    addToCartAsync,
    toggleWishlist,
    isInWishlist,
    navigateTo,
    setFilterState,
    addToast
  } = useShop();
  const { isAuthenticated, user } = useAuth();
  const queryClient = useQueryClient();

  const { data: detailData, isLoading: isDetailLoading } = useQuery({
    ...productPublicQueries.detail(selectedProductId || ''),
    enabled: Boolean(selectedProductId),
  });

  const { data: fallbackListData } = useQuery({
    ...productPublicQueries.list({ limit: 4 }),
    enabled: !selectedProductId || !detailData,
  });

  const product = useMemo(() => {
    if (detailData) {
      return mapBackendProductToUiProduct(detailData);
    }
    const list = (fallbackListData?.data || []).map(mapBackendProductToUiProduct);
    return list[0];
  }, [detailData, fallbackListData]);

  const { data: relatedData } = useQuery({
    ...productPublicQueries.list({ category: product?.category, limit: 4 }),
    enabled: Boolean(product?.category),
  });

  // Opiniones y reseñas reales del producto desde PostgreSQL
  const { data: reviewsResponse, isLoading: isLoadingReviews } = useQuery({
    ...productPublicQueries.reviews(product?.id || ''),
    enabled: Boolean(product?.id),
  });

  const reviewsList = useMemo(() => {
    return Array.isArray(reviewsResponse?.data) ? reviewsResponse.data : [];
  }, [reviewsResponse]);

  const totalReviewsCount =
    typeof reviewsResponse?.totalReviews === 'number'
      ? reviewsResponse.totalReviews
      : reviewsList.length > 0
      ? reviewsList.length
      : product?.reviewCount ?? 0;

  const averageRating = useMemo(() => {
    if (typeof reviewsResponse?.averageRating === 'number' && totalReviewsCount > 0) {
      return reviewsResponse.averageRating;
    }
    if (reviewsList.length > 0) {
      const sum = reviewsList.reduce((acc, r) => acc + Number(r.rating || 0), 0);
      return Number((sum / reviewsList.length).toFixed(1));
    }
    return product?.rating ?? 0;
  }, [reviewsResponse, reviewsList, totalReviewsCount, product?.rating]);

  const ratingBreakdown = useMemo(() => {
    const counts: Record<number, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    if (reviewsResponse?.ratingBreakdown) {
      for (const star of [5, 4, 3, 2, 1]) {
        counts[star] = Number(reviewsResponse.ratingBreakdown[star] || 0);
      }
      return counts;
    }
    for (const r of reviewsList) {
      const s = Math.round(Number(r.rating || 0));
      if (s >= 1 && s <= 5) counts[s] += 1;
    }
    return counts;
  }, [reviewsResponse, reviewsList]);

  const [reviewRating, setReviewRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [reviewTitle, setReviewTitle] = useState<string>('');
  const [reviewComment, setReviewComment] = useState<string>('');
  const [stockAlertEmail, setStockAlertEmail] = useState<string>(user?.email || '');
  const [isSubscribingAlert, setIsSubscribingAlert] = useState(false);

  // SEO dinámico: Meta tags + JSON-LD Schema.org Product
  React.useEffect(() => {
    if (!product) return;
    const prevTitle = document.title;
    document.title = `${product.name} | DataComp Perú`;
    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.setAttribute('name', 'description');
      document.head.appendChild(metaDesc);
    }
    metaDesc.setAttribute('content', `${product.name} (${product.brand}) a S/ ${product.price.toFixed(2)} con garantía oficial en DataComp Perú.`);

    let ldScript = document.getElementById('product-jsonld') as HTMLScriptElement | null;
    if (!ldScript) {
      ldScript = document.createElement('script');
      ldScript.id = 'product-jsonld';
      ldScript.type = 'application/ld+json';
      document.head.appendChild(ldScript);
    }
    ldScript.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: product.name,
      sku: product.sku,
      brand: { '@type': 'Brand', name: product.brand },
      offers: {
        '@type': 'Offer',
        priceCurrency: 'PEN',
        price: product.price,
        availability: product.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      },
    });

    return () => {
      document.title = prevTitle;
    };
  }, [product?.id, product?.name, product?.price, product?.stock]);

  const handleSubscribeStockAlert = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product?.id || !stockAlertEmail.trim()) return;
    setIsSubscribingAlert(true);
    try {
      const res = await operationsApi.subscribeStockAlert(product.id, stockAlertEmail.trim());
      addToast('Alerta registrada', res.message, 'success');
    } catch (err: any) {
      addToast('Error', err?.response?.data?.message || 'No se pudo registrar tu alerta.', 'error');
    } finally {
      setIsSubscribingAlert(false);
    }
  };

  const createReviewMutation = useMutation({
    mutationFn: (payload: { productId: string; rating: number; title?: string; comment: string }) =>
      productPublicApi.createReview(payload),
    onSuccess: () => {
      if (product?.id) {
        queryClient.invalidateQueries({ queryKey: productPublicKeys.reviews(product.id) });
        queryClient.invalidateQueries({ queryKey: productPublicKeys.details() });
        queryClient.invalidateQueries({ queryKey: productPublicKeys.lists() });
      }
      setReviewRating(5);
      setHoverRating(0);
      setReviewTitle('');
      setReviewComment('');
      addToast(
        'Opinión publicada',
        'Gracias por compartir tu calificación y comentario sobre este producto.',
        'success'
      );
    },
    onError: (err: any) => {
      const msg =
        err?.detail ||
        err?.response?.data?.detail ||
        err?.response?.data?.message ||
        err?.message ||
        'No se pudo publicar tu opinión. Intenta nuevamente.';
      addToast('Error al publicar opinión', Array.isArray(msg) ? msg.join('. ') : String(msg), 'error');
    },
  });

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!product?.id) return;
    if (!isAuthenticated) {
      addToast(
        'Inicia sesión',
        'Debes iniciar sesión con tu cuenta de cliente para calificar y opinar.',
        'warning'
      );
      navigateTo('login');
      return;
    }
    if (reviewRating < 1 || reviewRating > 5) {
      addToast('Calificación requerida', 'Selecciona entre 1 y 5 estrellas.', 'warning');
      return;
    }
    if (!reviewComment.trim() || reviewComment.trim().length < 5) {
      addToast('Comentario requerido', 'Escribe un comentario de al menos 5 caracteres.', 'warning');
      return;
    }
    createReviewMutation.mutate({
      productId: String(product.id),
      rating: reviewRating,
      title: reviewTitle.trim() || undefined,
      comment: reviewComment.trim(),
    });
  };

  const RATING_LABELS: Record<number, string> = {
    1: 'Muy malo',
    2: 'Malo',
    3: 'Regular',
    4: 'Bueno',
    5: 'Excelente',
  };

  const complementaryProducts = useMemo(() => {
    const list = (relatedData?.data || []).map(mapBackendProductToUiProduct);
    return list.filter((p) => p.id !== product?.id).slice(0, 3);
  }, [relatedData, product]);

  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<'especificaciones' | 'descripcion' | 'opiniones'>('especificaciones');
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [isAdding, setIsAdding] = useState(false);

  // Reiniciar galería y cantidad al cambiar de producto
  useEffect(() => {
    setSelectedImageIndex(0);
    setQuantity(1);
  }, [selectedProductId]);

  if (isDetailLoading || !product) {
    return (
      <div className="py-20 flex items-center justify-center">
        <div className="w-8 h-8 border-3 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const isOutOfStock = product.stock <= 0;
  const isFavorite = isInWishlist(product.id);
  const savings = product.originalPrice ? product.originalPrice - product.price : 0;
  const productGallery = product.images && product.images.length > 0
    ? product.images
    : product.imagen_url
    ? [product.imagen_url]
    : [];
  const activeImageUrl = productGallery[selectedImageIndex] || product.imagen_url || productGallery[0];

  const handleIncrease = () => {
    if (quantity < product.stock) {
      setQuantity((prev) => prev + 1);
    }
  };

  const handleDecrease = () => {
    if (quantity > 1) {
      setQuantity((prev) => prev - 1);
    }
  };

  const handleAddToCart = () => {
    if (isAdding || isOutOfStock) return;
    const added = addToCart(product, quantity);
    if (!added) return;
    setIsAdding(true);
    setTimeout(() => setIsAdding(false), 500);
  };

  const handleBuyNow = async () => {
    if (isOutOfStock || isAdding) return;
    setIsAdding(true);
    try {
      const added = await addToCartAsync(product, quantity);
      if (added) {
        navigateTo('cart');
      }
    } finally {
      setIsAdding(false);
    }
  };


  return (
    <div className="py-6 max-w-7xl mx-auto px-4 sm:px-6 space-y-12">
      {/* Breadcrumb Navigation (Matches Image 4) */}
      <nav className="flex items-center gap-1.5 text-xs text-slate-500">
        <button onClick={() => navigateTo('home')} className="hover:text-[#FF3B1E] cursor-pointer">
          Inicio
        </button>
        <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
        <button
          onClick={() => navigateTo('catalog', { category: product.category })}
          className="hover:text-[#FF3B1E] capitalize cursor-pointer"
        >
          {product.category}
        </button>
        <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
        <span className="text-slate-800 font-medium truncate max-w-md">
          {product.name}
        </span>
      </nav>

      {/* Main PDP Grid (2 Columns: Left Gallery, Right Purchase Module) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left Column: Big Lavender Container + Thumbnails (Image 4) */}
        <div className="lg:col-span-6 space-y-4">
          <div className="bg-zinc-100/90 rounded-3xl p-4 sm:p-12 flex items-center justify-center relative min-h-[260px] sm:min-h-[440px] shadow-2xs">
            {product.discountPercent && (
              <span className="absolute top-4 left-4 sm:top-5 sm:left-5 bg-[#FF3B1E] text-white font-extrabold text-[11px] sm:text-xs px-2.5 py-1 rounded-md shadow-2xs">
                -{product.discountPercent}%
              </span>
            )}

            <div className="w-full max-w-md">
              <ProductVisual
                type={product.visualType}
                productId={product.id}
                imageUrl={activeImageUrl}
                alt={product.name}
                size="xl"
                className="!w-full !h-56 sm:!h-80 !border-0 drop-shadow-xl"
              />
            </div>
          </div>

          {/* Thumbnails */}
          {productGallery.length > 1 && (
            <div className="grid grid-cols-4 gap-3">
              {productGallery.slice(0, 4).map((imgUrl, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImageIndex(idx)}
                  className={`bg-zinc-100/90 rounded-2xl p-1.5 h-20 flex items-center justify-center transition-all cursor-pointer overflow-hidden ${
                    selectedImageIndex === idx
                      ? 'border-2 border-[#FF3B1E] shadow-xs'
                      : 'border border-transparent hover:border-red-200'
                  }`}
                >
                  <ProductVisual
                    type={product.visualType}
                    productId={product.id}
                    imageUrl={imgUrl}
                    alt={`${product.name} ${idx + 1}`}
                    size="sm"
                    className="!w-full !h-full !border-0"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Title, Ratings, Price, Bullets, Buy Buttons & Trust (Image 4) */}
        <div className="lg:col-span-6 space-y-5">
          <div>
            <button
              onClick={() => {
                setFilterState({ brand: [product.brand] });
                navigateTo('catalog');
              }}
              className="text-xs font-bold text-[#FF3B1E] hover:underline cursor-pointer"
            >
              {product.brand}
            </button>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 leading-snug mt-1">
              {product.name}
            </h1>

            {/* Rating Stars & Count (Real DB Average) */}
            <button
              type="button"
              onClick={() => setActiveTab('opiniones')}
              className="flex items-center gap-2 mt-2 text-xs hover:opacity-80 transition-opacity cursor-pointer"
            >
              <div className="flex items-center gap-0.5 text-amber-400">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={`w-4 h-4 ${
                      totalReviewsCount > 0 && star <= Math.round(averageRating)
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-slate-300'
                    }`}
                  />
                ))}
              </div>
              {totalReviewsCount > 0 ? (
                <>
                  <span className="font-bold text-slate-800 tabular-nums">{averageRating.toFixed(1)}</span>
                  <span className="text-slate-500">
                    ({totalReviewsCount} {totalReviewsCount === 1 ? 'opinión' : 'opiniones'})
                  </span>
                </>
              ) : (
                <span className="text-slate-400">Sin calificaciones aún · Sé el primero en opinar</span>
              )}
            </button>
          </div>

          {/* Price Block */}
          <div>
            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-black text-slate-900 tabular-nums">
                S/ {product.price.toLocaleString()}
              </span>
              {product.originalPrice && (
                <span className="text-sm text-slate-400 line-through tabular-nums">
                  S/ {product.originalPrice.toLocaleString()}
                </span>
              )}
              {product.discountPercent && (
                <span className="bg-[#FF3B1E] text-white text-[11px] font-extrabold px-2 py-0.5 rounded">
                  -{product.discountPercent}%
                </span>
              )}
            </div>

            {savings > 0 && (
              <p className="text-xs text-emerald-700 font-bold mt-1">
                Ahorras S/ {savings.toLocaleString()}
              </p>
            )}
          </div>

          {/* Bullet Specifications with Green Checkmarks (Matches Image 4) */}
          <div className="space-y-2 py-1">
            {product.highlights.map((bullet, idx) => (
              <div key={idx} className="flex items-start gap-2.5 text-xs text-slate-700 font-medium">
                <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>{bullet}</span>
              </div>
            ))}
          </div>

          {/* Stock Indicator */}
          <div className="flex items-center gap-2 text-xs font-bold">
            {isOutOfStock ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200">
                <span className="w-2 h-2 rounded-full bg-rose-600" />
                Producto sin stock actualmente
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                Stock disponible: {product.stock} unidades
              </span>
            )}
          </div>

          {/* Quantity Selector + Add to Cart + Heart (Row) */}
          <div className="flex items-center gap-3 pt-1">
            {/* Quantity Stepper */}
            <div className="flex items-center border border-slate-200 rounded-xl bg-slate-50 overflow-hidden">
              <button
                onClick={handleDecrease}
                disabled={isOutOfStock || quantity <= 1}
                className="px-3 py-2.5 text-slate-600 hover:text-slate-900 disabled:opacity-40 cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="px-3 text-xs font-bold text-slate-900 tabular-nums">
                {isOutOfStock ? 0 : quantity}
              </span>
              <button
                onClick={handleIncrease}
                disabled={isOutOfStock || quantity >= product.stock}
                className="px-3 py-2.5 text-slate-600 hover:text-slate-900 disabled:opacity-40 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Add to Cart Button */}
            <button
              onClick={handleAddToCart}
              disabled={isAdding || isOutOfStock}
              className={`flex-1 py-3 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-xs ${
                isOutOfStock
                  ? 'bg-slate-300 text-slate-500 cursor-not-allowed'
                  : 'bg-[#09090B] hover:bg-[#18181B] text-white cursor-pointer'
              }`}
            >
              <ShoppingCart className="w-4 h-4" />
              <span>{isOutOfStock ? 'Sin stock' : isAdding ? 'Agregado...' : 'Agregar al carrito'}</span>
            </button>

            {/* Wishlist Button */}
            <button
              onClick={() => toggleWishlist(product.id)}
              className="p-3 border border-slate-200 rounded-xl text-slate-400 hover:text-[#FF3B1E] hover:border-red-200 transition-colors cursor-pointer"
              aria-label="Guardar en favoritos"
            >
              <Heart className={`w-4 h-4 ${isFavorite ? 'fill-[#FF3B1E] text-[#FF3B1E]' : ''}`} />
            </button>
          </div>

          {/* Full-width Comprar Ahora Button (Red/Orange #FF3B1E) */}
          <div>
            <button
              onClick={handleBuyNow}
              disabled={isOutOfStock}
              className={`w-full py-3.5 px-6 rounded-full font-bold text-xs sm:text-sm transition-all shadow-md text-center ${
                isOutOfStock
                  ? 'bg-slate-300 text-slate-500 cursor-not-allowed shadow-none'
                  : 'bg-[#FF3B1E] hover:bg-[#E03016] text-white active:scale-[0.99] cursor-pointer'
              }`}
            >
              {isOutOfStock ? 'Producto agotado' : 'Comprar ahora'}
            </button>

            {isOutOfStock && (
              <form
                onSubmit={handleSubscribeStockAlert}
                className="mt-3 p-3.5 bg-amber-50 border border-amber-200 rounded-2xl space-y-2 text-xs"
              >
                <p className="font-bold text-amber-950">Avísame cuando vuelva el stock</p>
                <div className="flex gap-2">
                  <input
                    type="email"
                    required
                    value={stockAlertEmail}
                    onChange={(e) => setStockAlertEmail(e.target.value)}
                    placeholder="tu@correo.com"
                    className="flex-1 px-3 py-2 bg-white border border-amber-200 rounded-xl outline-none text-slate-900"
                  />
                  <button
                    type="submit"
                    disabled={isSubscribingAlert}
                    className="px-4 py-2 rounded-xl bg-[#09090B] text-white font-bold cursor-pointer shrink-0 disabled:opacity-50"
                  >
                    {isSubscribingAlert ? '...' : 'Avisarme'}
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Trust Guarantees Block (Matches Image 4) */}
          <div className="border border-slate-200/90 rounded-2xl p-4 space-y-3.5 text-xs">
            {/* Delivery */}
            <div className="flex items-start gap-3">
              <Truck className="w-4 h-4 text-[#FF3B1E] shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-slate-900">Envío a todo el Perú</p>
                <p className="text-[11px] text-slate-500">Despacho expresso y seguro</p>
              </div>
            </div>

            {/* Official Warranty */}
            <div className="flex items-start gap-3 pt-3 border-t border-slate-100">
              <ShieldCheck className="w-4 h-4 text-[#FF3B1E] shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-slate-900">Garantía oficial</p>
                <p className="text-[11px] text-slate-500">Directa con el fabricante</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs Section: Especificaciones / Descripción / Opiniones (Image 4) */}
      <div className="pt-6 border-t border-slate-200">
        <div className="flex items-center gap-8 border-b border-slate-200 pb-3 text-sm font-bold">
          <button
            onClick={() => setActiveTab('especificaciones')}
            className={`pb-3 -mb-3 transition-colors cursor-pointer ${
              activeTab === 'especificaciones'
                ? 'text-[#FF3B1E] border-b-2 border-[#FF3B1E]'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            Especificaciones
          </button>
          <button
            onClick={() => setActiveTab('descripcion')}
            className={`pb-3 -mb-3 transition-colors cursor-pointer ${
              activeTab === 'descripcion'
                ? 'text-[#FF3B1E] border-b-2 border-[#FF3B1E]'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            Descripción
          </button>
          <button
            onClick={() => setActiveTab('opiniones')}
            className={`pb-3 -mb-3 transition-colors cursor-pointer ${
              activeTab === 'opiniones'
                ? 'text-[#FF3B1E] border-b-2 border-[#FF3B1E]'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            Opiniones ({totalReviewsCount})
          </button>
        </div>

        {/* Tab Content */}
        <div className="pt-6">
          {activeTab === 'especificaciones' && (
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden max-w-4xl">
              <div className="divide-y divide-slate-100">
                <div className="grid grid-cols-3 p-3.5 text-xs">
                  <span className="font-bold text-slate-500">Marca</span>
                  <span className="col-span-2 text-slate-900 font-medium">{product.brand}</span>
                </div>
                {product.specs.map((s, idx) => (
                  <div key={idx} className="grid grid-cols-3 p-3.5 text-xs">
                    <span className="font-bold text-slate-500">{s.name}</span>
                    <span className="col-span-2 text-slate-900 font-medium">{s.value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'descripcion' && (
            <div className="max-w-3xl text-xs sm:text-sm text-slate-600 leading-relaxed space-y-3">
              <p>{product.description}</p>
              <p className="text-slate-500">
                Garantía oficial directa de {product.warrantyMonths} meses en centros de servicio técnico autorizados DataComp.
              </p>
            </div>
          )}

          {activeTab === 'opiniones' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left: Overall Rating Summary + Add Review Form */}
              <div className="lg:col-span-5 space-y-5">
                {/* Summary Card */}
                <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-2xs space-y-4">
                  <div className="flex items-center gap-4">
                    <div className="text-center pr-4 border-r border-slate-100">
                      <p className="text-4xl font-black text-slate-900 tabular-nums leading-none">
                        {totalReviewsCount > 0 ? averageRating.toFixed(1) : '0.0'}
                      </p>
                      <div className="flex items-center justify-center gap-0.5 mt-2">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={`w-3.5 h-3.5 ${
                              totalReviewsCount > 0 && star <= Math.round(averageRating)
                                ? 'fill-amber-400 text-amber-400'
                                : 'text-slate-300'
                            }`}
                          />
                        ))}
                      </div>
                      <p className="text-[11px] text-slate-500 font-medium mt-1">
                        {totalReviewsCount} {totalReviewsCount === 1 ? 'opinión' : 'opiniones'}
                      </p>
                    </div>

                    {/* Star distribution bars */}
                    <div className="flex-1 space-y-1.5">
                      {[5, 4, 3, 2, 1].map((star) => {
                        const count = ratingBreakdown[star] || 0;
                        const pct = totalReviewsCount > 0 ? Math.round((count / totalReviewsCount) * 100) : 0;
                        return (
                          <div key={star} className="flex items-center gap-2 text-[11px]">
                            <span className="w-7 font-bold text-slate-600 flex items-center gap-0.5 shrink-0">
                              {star}
                              <Star className="w-2.5 h-2.5 fill-amber-400 text-amber-400" />
                            </span>
                            <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-amber-400 rounded-full transition-all duration-300"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                            <span className="w-6 text-right text-slate-400 tabular-nums">{count}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Write a Review Card */}
                <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-2xs space-y-4">
                  <div className="flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-[#FF3B1E]" />
                    <h3 className="text-sm font-black text-slate-900">Escribir una opinión</h3>
                  </div>

                  {isAuthenticated ? (
                    <form onSubmit={handleSubmitReview} className="space-y-3.5">
                      {/* Interactive Star Selector */}
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                          Tu calificación <span className="text-red-500">*</span>
                        </label>
                        <div className="flex items-center gap-2">
                          <div className="flex items-center gap-1">
                            {[1, 2, 3, 4, 5].map((star) => {
                              const active = star <= (hoverRating || reviewRating);
                              return (
                                <button
                                  key={star}
                                  type="button"
                                  onClick={() => setReviewRating(star)}
                                  onMouseEnter={() => setHoverRating(star)}
                                  onMouseLeave={() => setHoverRating(0)}
                                  className="p-0.5 transition-transform hover:scale-110 cursor-pointer"
                                  aria-label={`Calificar con ${star} ${star === 1 ? 'estrella' : 'estrellas'}`}
                                >
                                  <Star
                                    className={`w-6 h-6 ${
                                      active
                                        ? 'fill-amber-400 text-amber-400'
                                        : 'text-slate-300 hover:text-amber-300'
                                    }`}
                                  />
                                </button>
                              );
                            })}
                          </div>
                          <span className="text-xs font-bold text-slate-600">
                            {RATING_LABELS[hoverRating || reviewRating]} ({hoverRating || reviewRating}/5)
                          </span>
                        </div>
                      </div>

                      {/* Optional Title */}
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Título <span className="text-slate-400 font-normal">(opcional)</span>
                        </label>
                        <input
                          type="text"
                          value={reviewTitle}
                          onChange={(e) => setReviewTitle(e.target.value)}
                          maxLength={120}
                          placeholder="Resume tu experiencia en una frase..."
                          className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-[#09090B] outline-none"
                        />
                      </div>

                      {/* Comment */}
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Tu comentario <span className="text-red-500">*</span>
                        </label>
                        <textarea
                          rows={3}
                          required
                          minLength={5}
                          value={reviewComment}
                          onChange={(e) => setReviewComment(e.target.value)}
                          placeholder="Cuéntanos qué te pareció el rendimiento, calidad o acabado..."
                          className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-[#09090B] outline-none resize-none"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={createReviewMutation.isPending}
                        className="w-full bg-[#09090B] hover:bg-[#FF3B1E] disabled:opacity-60 text-white font-bold text-xs py-2.5 px-4 rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-xs"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>{createReviewMutation.isPending ? 'Publicando...' : 'Publicar opinión'}</span>
                      </button>
                    </form>
                  ) : (
                    <div className="bg-slate-50 rounded-xl border border-slate-200/80 p-4 text-center space-y-2.5">
                      <p className="text-xs text-slate-600">
                        Inicia sesión con tu cuenta de cliente para calificar y dejar tu comentario sobre este producto.
                      </p>
                      <button
                        type="button"
                        onClick={() => navigateTo('login')}
                        className="inline-flex items-center gap-1.5 bg-[#09090B] hover:bg-[#FF3B1E] text-white font-bold text-xs px-4 py-2 rounded-xl transition-colors cursor-pointer"
                      >
                        <LogIn className="w-3.5 h-3.5" />
                        <span>Iniciar sesión para opinar</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Right: Customer Reviews List (User + Stars + Date + Comment, no product name) */}
              <div className="lg:col-span-7 space-y-3.5">
                {isLoadingReviews ? (
                  <div className="bg-white rounded-2xl border border-slate-200/90 p-10 text-center">
                    <div className="w-6 h-6 border-2 border-[#09090B] border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                    <p className="text-xs text-slate-500">Cargando opiniones...</p>
                  </div>
                ) : reviewsList.length > 0 ? (
                  reviewsList.map((r) => {
                    const userInitials = (r.customerName || 'C')
                      .split(/\s+/)
                      .slice(0, 2)
                      .map((w) => w.charAt(0).toUpperCase())
                      .join('');
                    const formattedDate = r.createdAt
                      ? new Date(r.createdAt).toLocaleDateString('es-PE', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        })
                      : '';
                    return (
                      <div
                        key={r.id}
                        className="p-4 sm:p-5 bg-white rounded-2xl border border-slate-200/90 shadow-2xs space-y-2.5"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-9 h-9 rounded-full bg-zinc-900 text-white text-xs font-black flex items-center justify-center shrink-0">
                              {userInitials || 'C'}
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                                  {r.customerName || 'Cliente'}
                                </span>
                                {r.isVerifiedPurchase && (
                                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                                    <BadgeCheck className="w-3 h-3" />
                                    Compra verificada
                                  </span>
                                )}
                              </div>
                              <div className="flex items-center gap-1.5 mt-0.5">
                                <div className="flex items-center gap-0.5">
                                  {[1, 2, 3, 4, 5].map((star) => (
                                    <Star
                                      key={star}
                                      className={`w-3.5 h-3.5 ${
                                        star <= r.rating
                                          ? 'fill-amber-400 text-amber-400'
                                          : 'text-slate-300'
                                      }`}
                                    />
                                  ))}
                                </div>
                                <span className="text-[11px] font-bold text-slate-700 tabular-nums">
                                  {r.rating}.0
                                </span>
                              </div>
                            </div>
                          </div>

                          {formattedDate && (
                            <span className="text-[11px] text-slate-400 shrink-0">{formattedDate}</span>
                          )}
                        </div>

                        {r.title && (
                          <p className="text-xs sm:text-sm font-bold text-slate-900">{r.title}</p>
                        )}
                        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                          {r.comment}
                        </p>
                      </div>
                    );
                  })
                ) : (
                  <div className="bg-white rounded-2xl border border-slate-200/90 p-10 text-center space-y-2">
                    <MessageSquare className="w-10 h-10 text-slate-300 mx-auto" />
                    <p className="text-sm font-bold text-slate-800">Aún no hay opiniones para este producto</p>
                    <p className="text-xs text-slate-500">
                      Sé el primero en compartir tu calificación y experiencia usando el formulario.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Complementa tu compra with Marcas autorizadas style */}
      <div className="pt-8 border-t border-slate-200">
        <div className="mb-6">
          <div className="w-7 h-1 bg-[#FF3B1E] rounded-full mb-2.5" />
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Complementa tu <span className="text-[#FF3B1E]">compra</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Periféricos y componentes homologados ideales para potenciar tu configuración.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5">
          {complementaryProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </div>
    </div>
  );
};
