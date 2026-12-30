import { Link } from "wouter";
import { Package } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export const formatGs = (value: number) => `₲ ${value.toLocaleString("es-PY")}`;

export function OldPrice({ value }: { value?: number }) {
  return value ? <s className="text-sm font-normal text-slate-500">{formatGs(value)}</s> : null;
}

export function ProductImage({ url, name, className }: { url?: string | null; name: string; className: string }) {
  return (
    <div className={`bg-slate-100 flex items-center justify-center overflow-hidden ${className}`}>
      {url ? <img src={url} alt={name} loading="lazy" className="h-full w-full object-cover" /> : <Package className="h-1/3 w-1/3 text-blue-200" />}
    </div>
  );
}

export default function ProductCard({ product }: { product: { id: number; name: string; price: number; originalPrice?: number; imageUrl: string | null; sellerName: string } }) {
  return (
    <Link href={`/product/${product.id}`}>
      <a className="block h-full">
        <Card className="h-full overflow-hidden hover:shadow-lg transition-shadow">
          <ProductImage url={product.imageUrl} name={product.name} className="h-44" />
          <CardContent className="p-4">
            <h3 className="font-semibold line-clamp-2">{product.name}</h3>
            <p className="text-sm text-slate-600">{product.sellerName}</p>
            <p className="text-xl font-bold text-blue-600 mt-2">{formatGs(product.price)} <OldPrice value={product.originalPrice} /></p>
          </CardContent>
        </Card>
      </a>
    </Link>
  );
}
