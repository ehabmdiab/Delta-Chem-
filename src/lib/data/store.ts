import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import {
  Category,
  Product,
  Supplier,
  Article,
  SiteSettings,
  RFQ,
  RFQStatus,
} from '@/types';
import {
  INITIAL_CATEGORIES,
  INITIAL_PRODUCTS,
  INITIAL_SUPPLIERS,
  INITIAL_ARTICLES,
  INITIAL_SITE_SETTINGS,
  INITIAL_RFQS,
} from './initial-data';

// The static export uses bundled starter content. A server deployment requires Supabase.
const staticExport = process.env.GITHUB_PAGES === 'true';
function database(): SupabaseClient | null {
  if (staticExport || process.env.VITEST === 'true') return null;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key || url.includes('placeholder') || key.includes('placeholder')) {
    throw new Error('Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.');
  }
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}
function unwrap<T>(result: { data: T | null; error: { message: string } | null }): T {
  if (result.error) throw new Error(result.error.message);
  return result.data as T;
}

class DataStore {
  private categories: Category[] = [...INITIAL_CATEGORIES];
  private products: Product[] = [...INITIAL_PRODUCTS];
  private suppliers: Supplier[] = [...INITIAL_SUPPLIERS];
  private articles: Article[] = [...INITIAL_ARTICLES];
  private rfqs: RFQ[] = [...INITIAL_RFQS];
  private siteSettings: SiteSettings = { ...INITIAL_SITE_SETTINGS };

  private async refresh() {
    const db = database();
    if (!db) return;
    const [categories, suppliers, products, articles, rfqs, settings] = await Promise.all([
      db.from('categories').select('*'), db.from('suppliers').select('*'),
      db.from('products').select('*'), db.from('articles').select('*'),
      db.from('rfqs').select('*'), db.from('site_settings').select('value').eq('key', 'main').maybeSingle(),
    ]);
    this.categories = unwrap<Category[]>(categories);
    this.suppliers = unwrap<Supplier[]>(suppliers);
    this.products = unwrap<Product[]>(products);
    this.articles = unwrap<Article[]>(articles);
    this.rfqs = unwrap<RFQ[]>(rfqs);
    if (settings.error) throw new Error(settings.error.message);
    this.siteSettings = (settings.data?.value as SiteSettings | undefined) ?? INITIAL_SITE_SETTINGS;
  }

  // CATEGORIES
  async getCategories(): Promise<Category[]> {
    await this.refresh();
    return this.categories
      .filter((c) => c.is_published)
      .sort((a, b) => a.sort_order - b.sort_order);
  }

  async getAllCategoriesAdmin(): Promise<Category[]> {
    await this.refresh();
    return [...this.categories].sort((a, b) => a.sort_order - b.sort_order);
  }

  async getCategoryBySlug(slug: string): Promise<Category | null> {
    await this.refresh();
    return this.categories.find((c) => c.slug === slug && c.is_published) || null;
  }

  async createCategory(category: Omit<Category, 'id' | 'created_at' | 'updated_at'>): Promise<Category> {
    const db = database(); if (db) return unwrap<Category>(await db.from('categories').insert(category).select().single());
    const newCat: Category = {
      ...category,
      id: `cat-${Date.now()}`,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    this.categories.push(newCat);
    return newCat;
  }

  async updateCategory(id: string, updates: Partial<Category>): Promise<Category | null> {
    const db = database(); if (db) return unwrap<Category | null>(await db.from('categories').update({ ...updates, updated_at: new Date().toISOString() }).eq('id', id).select().maybeSingle());
    const index = this.categories.findIndex((c) => c.id === id);
    if (index === -1) return null;
    this.categories[index] = {
      ...this.categories[index],
      ...updates,
      updated_at: new Date().toISOString(),
    };
    return this.categories[index];
  }

  async deleteCategory(id: string): Promise<boolean> {
    const db = database(); if (db) return !!unwrap<{ id: string } | null>(await db.from('categories').delete().eq('id', id).select('id').maybeSingle());
    const index = this.categories.findIndex((c) => c.id === id);
    if (index === -1) return false;
    this.categories.splice(index, 1);
    return true;
  }

  // PRODUCTS
  async getProducts(params?: {
    categorySlug?: string;
    industry?: string;
    search?: string;
    isFeatured?: boolean;
    limit?: number;
    page?: number;
  }): Promise<{ products: Product[]; total: number }> {
    await this.refresh();
    let list = this.products.filter((p) => p.is_published);

    if (params?.categorySlug) {
      const category = this.categories.find((c) => c.slug === params.categorySlug);
      if (category) {
        list = list.filter((p) => p.category_id === category.id);
      }
    }

    if (params?.industry && params.industry !== 'all') {
      const indLower = params.industry.toLowerCase();
      list = list.filter((p) => p.industry?.toLowerCase().includes(indLower));
    }

    if (params?.isFeatured !== undefined) {
      list = list.filter((p) => p.is_featured === params.isFeatured);
    }

    if (params?.search && params.search.trim().length > 0) {
      const q = params.search.toLowerCase().trim();
      const normalizedCas = q.replace(/^cas\s*[:#-]?\s*/i, '').replace(/-/g, '');
      list = list.filter((p) => {
        const matchesCas = p.cas_number
          ? p.cas_number.toLowerCase().includes(q) ||
            (normalizedCas.length >= 3 &&
              p.cas_number.replace(/-/g, '').toLowerCase().includes(normalizedCas))
          : false;
        return (
          p.name.toLowerCase().includes(q) ||
          p.description?.toLowerCase().includes(q) ||
          matchesCas ||
          p.application?.toLowerCase().includes(q) ||
          p.grade_spec?.toLowerCase().includes(q) ||
          p.pharmacopoeia_standards?.toLowerCase().includes(q) ||
          (p.name_ar && p.name_ar.includes(q))
        );
      });
    }

    const total = list.length;

    // Attach relational category and supplier
    const enriched = list.map((prod) => ({
      ...prod,
      category: this.categories.find((c) => c.id === prod.category_id) || null,
      supplier: this.suppliers.find((s) => s.id === prod.supplier_id) || null,
    }));

    if (params?.limit) {
      const page = params.page || 1;
      const start = (page - 1) * params.limit;
      return {
        products: enriched.slice(start, start + params.limit),
        total,
      };
    }

    return { products: enriched, total };
  }

  async getAllProductsAdmin(): Promise<Product[]> {
    await this.refresh();
    return this.products.map((prod) => ({
      ...prod,
      category: this.categories.find((c) => c.id === prod.category_id) || null,
      supplier: this.suppliers.find((s) => s.id === prod.supplier_id) || null,
    }));
  }

  async getProductBySlug(slug: string): Promise<Product | null> {
    await this.refresh();
    const prod = this.products.find((p) => p.slug === slug && p.is_published);
    if (!prod) return null;
    return {
      ...prod,
      category: this.categories.find((c) => c.id === prod.category_id) || null,
      supplier: this.suppliers.find((s) => s.id === prod.supplier_id) || null,
    };
  }

  async getProductById(id: string): Promise<Product | null> {
    await this.refresh();
    const prod = this.products.find((p) => p.id === id);
    if (!prod) return null;
    return {
      ...prod,
      category: this.categories.find((c) => c.id === prod.category_id) || null,
      supplier: this.suppliers.find((s) => s.id === prod.supplier_id) || null,
    };
  }

  async createProduct(
    product: Omit<Product, 'id' | 'created_at' | 'updated_at'>
  ): Promise<Product> {
    const db = database(); if (db) return unwrap<Product>(await db.from('products').insert(product).select().single());
    const newProd: Product = {
      ...product,
      id: `prod-${Date.now()}`,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    this.products.unshift(newProd);
    return newProd;
  }

  async updateProduct(id: string, updates: Partial<Product>): Promise<Product | null> {
    const db = database(); if (db) return unwrap<Product | null>(await db.from('products').update({ ...updates, updated_at: new Date().toISOString() }).eq('id', id).select().maybeSingle());
    const index = this.products.findIndex((p) => p.id === id);
    if (index === -1) return null;
    this.products[index] = {
      ...this.products[index],
      ...updates,
      updated_at: new Date().toISOString(),
    };
    return this.products[index];
  }

  async deleteProduct(id: string): Promise<boolean> {
    const db = database(); if (db) return !!unwrap<{ id: string } | null>(await db.from('products').delete().eq('id', id).select('id').maybeSingle());
    const index = this.products.findIndex((p) => p.id === id);
    if (index === -1) return false;
    this.products.splice(index, 1);
    return true;
  }

  // ARTICLES (News & Insights)
  async getArticles(params?: { limit?: number; category?: string }): Promise<Article[]> {
    await this.refresh();
    let list = this.articles.filter((a) => a.is_published);
    if (params?.category) {
      list = list.filter((a) => a.category === params.category);
    }
    list.sort((a, b) => new Date(b.published_at).getTime() - new Date(a.published_at).getTime());
    if (params?.limit) {
      return list.slice(0, params.limit);
    }
    return list;
  }

  async getAllArticlesAdmin(): Promise<Article[]> {
    await this.refresh();
    return [...this.articles].sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
  }

  async getArticleBySlug(slug: string): Promise<Article | null> {
    await this.refresh();
    return this.articles.find((a) => a.slug === slug && a.is_published) || null;
  }

  async createArticle(article: Omit<Article, 'id' | 'created_at' | 'updated_at'>): Promise<Article> {
    const db = database(); if (db) return unwrap<Article>(await db.from('articles').insert(article).select().single());
    const newArt: Article = {
      ...article,
      id: `art-${Date.now()}`,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    this.articles.unshift(newArt);
    return newArt;
  }

  async updateArticle(id: string, updates: Partial<Article>): Promise<Article | null> {
    const db = database(); if (db) return unwrap<Article | null>(await db.from('articles').update({ ...updates, updated_at: new Date().toISOString() }).eq('id', id).select().maybeSingle());
    const index = this.articles.findIndex((a) => a.id === id);
    if (index === -1) return null;
    this.articles[index] = {
      ...this.articles[index],
      ...updates,
      updated_at: new Date().toISOString(),
    };
    return this.articles[index];
  }

  async deleteArticle(id: string): Promise<boolean> {
    const db = database(); if (db) return !!unwrap<{ id: string } | null>(await db.from('articles').delete().eq('id', id).select('id').maybeSingle());
    const index = this.articles.findIndex((a) => a.id === id);
    if (index === -1) return false;
    this.articles.splice(index, 1);
    return true;
  }

  // SUPPLIERS
  async getSuppliers(): Promise<Supplier[]> {
    await this.refresh();
    return this.suppliers.filter((s) => s.is_published);
  }

  async getAllSuppliersAdmin(): Promise<Supplier[]> {
    await this.refresh();
    return [...this.suppliers];
  }

  async createSupplier(supplier: Omit<Supplier, 'id' | 'created_at'>): Promise<Supplier> {
    const db = database(); if (db) return unwrap<Supplier>(await db.from('suppliers').insert(supplier).select().single());
    const newSup: Supplier = {
      ...supplier,
      id: `sup-${Date.now()}`,
      created_at: new Date().toISOString(),
    };
    this.suppliers.push(newSup);
    return newSup;
  }

  async updateSupplier(id: string, updates: Partial<Supplier>): Promise<Supplier | null> {
    const db = database(); if (db) return unwrap<Supplier | null>(await db.from('suppliers').update(updates).eq('id', id).select().maybeSingle());
    const index = this.suppliers.findIndex((s) => s.id === id);
    if (index === -1) return null;
    this.suppliers[index] = {
      ...this.suppliers[index],
      ...updates,
    };
    return this.suppliers[index];
  }

  async deleteSupplier(id: string): Promise<boolean> {
    const db = database(); if (db) return !!unwrap<{ id: string } | null>(await db.from('suppliers').delete().eq('id', id).select('id').maybeSingle());
    const index = this.suppliers.findIndex((s) => s.id === id);
    if (index === -1) return false;
    this.suppliers.splice(index, 1);
    return true;
  }

  // RFQ SYSTEM
  async getRFQs(): Promise<RFQ[]> {
    await this.refresh();
    return [...this.rfqs].sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
  }

  async getRFQById(id: string): Promise<RFQ | null> {
    await this.refresh();
    return this.rfqs.find((r) => r.id === id) || null;
  }

  async createRFQ(
    data: Omit<RFQ, 'id' | 'reference_number' | 'created_at' | 'status' | 'notification_status'>
  ): Promise<RFQ> {
    const timestamp = Date.now().toString().slice(-5);
    const randomSuffix = Math.floor(100 + Math.random() * 900);
    const referenceNumber = `RFQ-${new Date().getFullYear()}-${timestamp}${randomSuffix}`;

    const newRfq: RFQ = {
      ...data,
      id: `rfq-${Date.now()}`,
      reference_number: referenceNumber,
      status: 'new',
      notification_status: 'sent',
      created_at: new Date().toISOString(),
    };

    const db = database(); if (db) return unwrap<RFQ>(await db.from('rfqs').insert(newRfq).select().single());
    this.rfqs.unshift(newRfq);
    return newRfq;
  }

  async updateRFQStatus(id: string, status: RFQStatus): Promise<RFQ | null> {
    const db = database(); if (db) return unwrap<RFQ | null>(await db.from('rfqs').update({ status }).eq('id', id).select().maybeSingle());
    const index = this.rfqs.findIndex((r) => r.id === id);
    if (index === -1) return null;
    this.rfqs[index] = {
      ...this.rfqs[index],
      status,
    };
    return this.rfqs[index];
  }

  // SITE SETTINGS
  async getSiteSettings(): Promise<SiteSettings> {
    await this.refresh();
    return { ...this.siteSettings };
  }

  async updateSiteSettings(updates: Partial<SiteSettings>): Promise<SiteSettings> {
    const db = database(); if (db) { const current = await this.getSiteSettings(); return unwrap<{ value: SiteSettings }>(await db.from('site_settings').upsert({ id: 'main', key: 'main', value: { ...current, ...updates }, updated_at: new Date().toISOString() }, { onConflict: 'key' }).select('value').single()).value; }
    this.siteSettings = {
      ...this.siteSettings,
      ...updates,
    };
    return { ...this.siteSettings };
  }
}

// Global singleton for server runtimes
export const dataStore = new DataStore();
