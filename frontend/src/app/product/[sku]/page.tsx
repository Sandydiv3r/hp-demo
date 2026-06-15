import ProductDetail from '@/components/ProductDetail';

export default function ProductPage({ params }: { params: { sku: string } }) {
  return <ProductDetail sku={params.sku} />;
}
