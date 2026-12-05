"""Собирает готовые HTML-страницы товаров и карту сайта из каталога."""
import html
import json
import re
from pathlib import Path

root = Path(__file__).resolve().parent.parent
base_url = "https://ofsyy.github.io/kr4-js-shop/"
products = json.loads((root / "data/products.json").read_text())
template = (root / "product.html").read_text()
template = re.sub(r'<section class="box h-auto mb-5" id="product-missing" hidden>.*?</section>\s*', '', template, flags=re.S)
template = template.replace('id="product-detail" hidden', 'id="product-detail"')
template = re.sub(r'  <script defer src="js/product.js(?:\?v=[^"]+)?"></script>\n', '', template)
urls = [base_url + page for page in ("", "catalog.html", "about.html", "contacts.html")]

for product in products:
    ident = product["id"]
    filename = f"product-{ident}.html"
    url = base_url + filename
    title = html.escape(product["title"])
    description = html.escape(product["description"])
    image = html.escape(product["image"])
    image_alt = html.escape(product["imageAlt"])
    price = f'{product["price"]:,}'.replace(",", " ") + " ₽"
    stock = "В наличии" if product["isAvailable"] else "Под заказ"
    badge = html.escape(product["badge"])
    old_price = product["oldPrice"]
    old = (f'{old_price:,}'.replace(",", " ") + " ₽") if old_price > product["price"] else ""
    metadata = json.dumps({
        "@context": "https://schema.org",
        "@type": "Product",
        "name": product["title"],
        "description": product["description"],
        "image": base_url + product["image"],
        "sku": ident,
        "category": product["group"],
        "url": url,
    }, ensure_ascii=False, indent=2).replace("<", "\\u003c")
    head = f'''  <title>{title} — GamingShop</title>
  <meta name="description" content="{description} Цена в учебном каталоге — {price}.">
  <link rel="canonical" href="{url}">
  <meta property="og:type" content="website">
  <meta property="og:title" content="{title} — GamingShop">
  <meta property="og:description" content="{description}">
  <meta property="og:url" content="{url}">
  <meta property="og:image" content="{base_url}{image}">
  <meta property="og:image:alt" content="{image_alt}">
  <script type="application/ld+json">
{metadata}
  </script>'''
    page = re.sub(r'  <title>.*?\n  <meta name="description"[^>]+>(?:\n  <meta name="robots"[^>]+>)?', lambda _: head, template, count=1, flags=re.S)
    page = page.replace('data-product-name>Товар', f'data-product-name>{title}', 1)
    page = re.sub(r'(<h1 class="section__title mb-3">).*?(</h1>)', lambda m: m[1]+title+m[2], page, count=1)
    page = re.sub(r'src="images/headphones.jpg" alt="[^"]*"', lambda _: f'src="{image}" alt="{image_alt}"', page, count=1)
    page = page.replace('data-product-badge>Хит', f'data-product-badge{"" if badge else " hidden"}>{badge}', 1)
    page = page.replace('data-product-stock>В наличии', f'data-product-stock>{stock}', 1)
    page = page.replace('data-product-price>54 990 ₽', f'data-product-price>{price}', 1)
    if old:
        page = page.replace('data-product-old-price hidden></del>', f'data-product-old-price>{old}</del>')
    page = page.replace('data-add-to-cart="headphones" data-qty-input="qty"', f'data-add-to-cart="{ident}" data-qty-input="qty"' + ('' if product["isAvailable"] else ' disabled'), 1)
    if ident != "headphones":
        for name in ("description", "about"):
            page = re.sub(r'(<p [^>]*data-product-'+name+r'>).*?(</p>)', lambda m: m[1]+description+m[2], page, count=1, flags=re.S)
        specs = "".join(f'<tr><th scope="row">{label}</th><td>{html.escape(value)}</td></tr>' for label, value in [
            ('Категория', product["group"]), ('Наличие', stock), ('Цена', price)])
        page = re.sub(r'(<tbody data-product-specs>).*?(</tbody>)', lambda m: m[1]+specs+m[2], page, count=1, flags=re.S)
    page = re.sub(r'          <div class="col-12 col-md-6 col-lg-4">\s*<div class="card product-card h-100">.*?</button>\s*</div>\s*</div>\s*</div>\s*</div>', lambda m: "" if f'data-add-to-cart="{ident}"' in m[0] else m[0], page, flags=re.S)
    (root / filename).write_text(page)
    urls.append(url)

sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
sitemap += "".join(f"  <url><loc>{url}</loc></url>\n" for url in urls)
(root / "sitemap.xml").write_text(sitemap + "</urlset>\n")
