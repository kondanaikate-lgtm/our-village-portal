import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Phone, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { ScrollReveal } from "@/components/shared/ScrollReveal";
import { supabase } from "@/integrations/supabase/client";

interface Product {
  id: string;
  name: string;
  description: string | null;
  price: number | null;
  unit: string | null;
  image_url: string | null;
  contact_name: string | null;
  contact_phone: string | null;
}

export const OtopSection = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      const { data } = await supabase
        .from("otop_products")
        .select("id, name, description, price, unit, image_url, contact_name, contact_phone")
        .eq("is_active", true)
        .order("order_index", { ascending: true })
        .limit(3);

      if (data) setProducts(data);
      setLoading(false);
    };
    fetchProducts();
  }, []);

  return (
    <section className="py-14 md:py-20 bg-secondary/55">
      <div className="container">
        <ScrollReveal>
          <SectionHeader
            title="สินค้า OTOP & ของดีชุมชนบ้านแซร์ออ"
            description="สนับสนุนผลผลิตและภูมิปัญญาท้องถิ่นจากฝีมือพี่น้องในหมู่บ้าน"
            action={
              <Button asChild variant="outline" className="rounded-xl bg-card">
                <Link to="/services/otop">
                  ดูสินค้าทั้งหมด
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            }
          />
        </ScrollReveal>

        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-80 rounded-2xl" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <Card className="p-12 text-center border-dashed rounded-2xl bg-card">
            <ShoppingBag className="h-10 w-10 mx-auto text-muted-foreground mb-3" />
            <p className="text-base font-medium text-foreground">
              ยังไม่มีสินค้า OTOP ที่ลงทะเบียน
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              พี่น้องที่สนใจนำสินค้าชุมชนมาลงประชาสัมพันธ์ สามารถติดต่อผู้ใหญ่บ้านได้ฟรี
            </p>
          </Card>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((p, idx) => (
              <ScrollReveal key={p.id} delayMs={idx * 75}>
                <Card className="overflow-hidden h-full flex flex-col rounded-2xl hover:shadow-elegant hover:-translate-y-1 transition-smooth border-border/80 group bg-card">
                  <div className="aspect-[4/3] bg-secondary overflow-hidden relative">
                    {p.image_url ? (
                      <img
                        src={p.image_url}
                        alt={p.name}
                        loading="lazy"
                        className="h-full w-full object-cover group-hover:scale-105 transition-smooth"
                      />
                    ) : (
                      <div className="h-full w-full flex items-center justify-center bg-gradient-section">
                        <ShoppingBag className="h-14 w-14 text-primary/35" />
                      </div>
                    )}
                    {p.price && (
                      <div className="absolute bottom-3 right-3 rounded-xl bg-primary-deep/90 text-accent font-display font-bold text-sm px-3 py-1.5 shadow-md backdrop-blur-sm tabular-nums">
                        ฿{Number(p.price).toLocaleString("th-TH")}
                        {p.unit && (
                          <span className="text-xs font-normal text-primary-foreground/80 ml-1">
                            / {p.unit}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                  <div className="p-5 flex-1 flex flex-col">
                    <h3 className="font-display font-bold text-lg text-foreground mb-2 line-clamp-1 group-hover:text-primary transition-base">
                      {p.name}
                    </h3>
                    {p.description && (
                      <p className="text-sm text-muted-foreground line-clamp-2 mb-4 flex-1 leading-relaxed">
                        {p.description}
                      </p>
                    )}
                    <div className="flex items-center justify-between pt-3 mt-auto border-t border-border gap-2">
                      <span className="text-xs text-muted-foreground truncate">
                        {p.contact_name ? `โดย ${p.contact_name}` : "สินค้าชุมชนบ้านแซร์ออ"}
                      </span>
                      {p.contact_phone && (
                        <Button asChild size="sm" variant="secondary" className="rounded-xl shrink-0">
                          <a href={`tel:${p.contact_phone.replace(/[^0-9+]/g, "")}`}>
                            <Phone className="h-3.5 w-3.5 text-primary" />
                            โทรสอบถาม
                          </a>
                        </Button>
                      )}
                    </div>
                  </div>
                </Card>
              </ScrollReveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
