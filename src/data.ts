export type Variant = { id: string; sizes: string[]; stock: number; price: number };
export type Product = {
  id: string; brand: string; name: string; category: string; group: string;
  price: number; image: string; sizes: string[]; variants: Variant[]; stock: number;
  color: string; description: string; article?: string; ground?: string; club?: string; badge?: string;
};
export const asset = (path: string) => import.meta.env.BASE_URL + path.replace(/^\//, "");
export const apiBase = asset("api/store/");
export let products: Product[] = [];
export const categories = ["Все", "Бутсы", "Форма", "Мячи", "Аксессуары"];
export let groups: string[] = [];
export let catalogInfo = { updated: 0, offline: false, phone: "79280618185", address: "Махачкала, проспект Имама Шамиля, 45", clubUrl: "/club-preview/client/app/" };
export async function loadCatalog() {
  const response = await fetch(apiBase + "catalog", { headers: { Accept: "application/json" }, cache: "no-cache" });
  if (!response.ok) throw new Error("Каталог временно недоступен");
  const data = await response.json();
  if (!Array.isArray(data.products)) throw new Error("Каталог обновляется");
  products = data.products.filter((p: Product) => p.stock > 0 && typeof p.id === "string" && Array.isArray(p.sizes)).map((p: Product) => ({ ...p, image: apiBase + p.image, club: clubName(p.name) }));
  groups = [...new Set(products.map(p => p.group))].sort((a,b) => a.localeCompare(b,"ru"));
  catalogInfo = { updated: data.updated, offline: response.headers.get("X-4PLAY-Offline") === "1", phone: data.store.phone, address: data.store.address, clubUrl: data.store.club_url };
}
function clubName(name: string) {
  const text = name.toLowerCase();
  if (/real madrid|реал мадрид/.test(text)) return "Real Madrid";
  if (/barcelona|барселон/.test(text)) return "FC Barcelona";
  if (/manchester united|манчестер юнайтед/.test(text)) return "Manchester United";
  if (/manchester city|манчестер сити/.test(text)) return "Manchester City";
  return undefined;
}
export const money = (n: number) => n > 0 ? new Intl.NumberFormat("ru-RU").format(n) + " ₽" : "Цена по запросу";
export const productById = (id: string) => products.find(p => p.id === id);
export function optionFor(p: Product, size: string) { return p.variants.filter(v => v.stock > 0 && v.sizes.includes(size)).sort((a,b) => (a.price || Infinity) - (b.price || Infinity))[0]; }
export const priceFor = (p: Product, size: string) => optionFor(p,size)?.price || p.price;
export const stockFor = (p: Product, size: string) => Math.floor(optionFor(p,size)?.stock || 0);
const normalize = (text: string) => text.toLowerCase().replace(/ё/g,"е").replace(/найк/g,"nike").replace(/адидас/g,"adidas").replace(/пума/g,"puma");
export function matchesProduct(p: Product, query: string) {
  const text = normalize(`${p.name} ${p.brand} ${p.category} ${p.group} ${p.club || ""} ${p.article || ""}`);
  return normalize(query).trim().split(/\s+/).every(token => !token || (/^\d+(?:[.,]\d+)?$/.test(token) ? p.sizes.some(size => size.replace(",",".") === token.replace(",",".")) : text.includes(token)));
}
export const whatsapp = (text = "Здравствуйте! Помогите подобрать экипировку 4PLAY.") => `https://wa.me/${catalogInfo.phone}?text=${encodeURIComponent(text)}`;

export function compareSizes(a:string,b:string){
  const an=Number(a.replace(",",".")),bn=Number(b.replace(",","."));
  if(Number.isFinite(an)&&Number.isFinite(bn))return an-bn;
  if(Number.isFinite(an))return -1;if(Number.isFinite(bn))return 1;
  const letters=["XXS","XS","S","M","L","XL","XXL","XXXL","XXXXL"];
  const ar=letters.indexOf(a),br=letters.indexOf(b);
  return (ar<0?99:ar)-(br<0?99:br)||a.localeCompare(b,"ru");
}
