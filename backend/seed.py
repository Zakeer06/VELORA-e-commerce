"""Idempotent database seed script for VELORA E-Commerce Platform (38 products across 6 categories)."""
from datetime import datetime, timezone
from decimal import Decimal
import uuid
from sqlalchemy.orm import Session
from app.database.session import Base, SessionLocal, engine
from app.models.models import (
    Address,
    Admin,
    Cart,
    Category,
    Order,
    OrderItem,
    Payment,
    Product,
    User,
)
from app.services.security import hash_password


CATEGORIES_DATA = [
    {
        "name": "Men's Fashion",
        "slug": "mens-fashion",
        "description": "Tailored shirts, heavyweight tees, structured jackets, selvedge denim, leather outerwear, shoes, and watches.",
        "image_url": "https://cdn.stocksnap.io/img-thumbs/960w/J18ZCO3IPA.jpg",
    },
    {
        "name": "Women's Fashion",
        "slug": "womens-fashion",
        "description": "Refined dresses, fine-gauge tops, sculpted handbags, wool coats, heels, and modern accessories.",
        "image_url": "https://cdn.stocksnap.io/img-thumbs/960w/KDQ60E3BPD.jpg",
    },
    {
        "name": "Leather Goods",
        "slug": "leather-goods",
        "description": "Full-grain calfskin wallets, structured totes, brass-buckle belts, and artisanal travel accessories.",
        "image_url": "/images/prod-structured-tote.jpg",
    },
    {
        "name": "Outerwear",
        "slug": "outerwear",
        "description": "Architectural wool coats, double-faced cashmere trenches, and tailored cold-weather layers.",
        "image_url": "/images/prod-camel-overcoat.jpg",
    },
    {
        "name": "Knitwear",
        "slug": "knitwear",
        "description": "Grade-A Mongolian cashmere crewnecks, merino pullovers, and ribbed essentials.",
        "image_url": "/images/prod-cashmere-sweater.jpg",
    },
    {
        "name": "Footwear",
        "slug": "footwear",
        "description": "Hand-lasted Italian calfskin loafers, suede Chelsea boots, and artisanal leather footwear.",
        "image_url": "/images/prod-leather-loafers.jpg",
    },
]


PRODUCTS_DATA = [
    # ========================================================================
    # MEN'S FASHION (12 Products)
    # ========================================================================
    {
        "category_slug": "mens-fashion",
        "name": "Mercer Crisp Poplin Dress Shirt",
        "slug": "mercer-crisp-poplin-dress-shirt",
        "sku": "VLR-MEN-001",
        "short_description": "Long-staple Egyptian cotton poplin shirt with mother-of-pearl buttons.",
        "description": (
            "Tailored in Milan from 120/2 two-ply Egyptian cotton poplin with a clean spread collar, "
            "single-needle French seams, and genuine mother-of-pearl buttons for sharp everyday suiting."
        ),
        "price": Decimal("145.00"),
        "discount_price": Decimal("118.00"),
        "stock_quantity": 34,
        "sizes": ["S", "M", "L", "XL"],
        "colors": [{"name": "Crisp White", "hex": "#F8F8F6"}, {"name": "Sky Blue", "hex": "#B7CBE0"}],
        "image_url": "https://cdn.stocksnap.io/img-thumbs/960w/DDAA823B04.jpg",
        "gallery_images": ["https://cdn.stocksnap.io/img-thumbs/960w/DDAA823B04.jpg"],
        "rating": Decimal("4.85"),
        "review_count": 58,
        "popularity_score": 92,
        "is_featured": True,
        "is_new_arrival": True,
        "is_best_seller": True,
    },
    {
        "category_slug": "mens-fashion",
        "name": "Oxford Tailored Collared Shirt",
        "slug": "oxford-tailored-collared-shirt",
        "sku": "VLR-MEN-002",
        "short_description": "Brushed organic cotton Oxford weave button-down for smart casual wear.",
        "description": (
            "Woven from breathable organic cotton Oxford cloth and garment-washed for immediate softness. "
            "Cut in a clean modern fit with a structured button-down collar and curved hem."
        ),
        "price": Decimal("125.00"),
        "discount_price": None,
        "stock_quantity": 29,
        "sizes": ["S", "M", "L", "XL"],
        "colors": [{"name": "Chalk", "hex": "#EFECE6"}, {"name": "Slate Blue", "hex": "#5E748B"}],
        "image_url": "https://cdn.stocksnap.io/img-thumbs/960w/07XWATYFD1.jpg",
        "gallery_images": ["https://cdn.stocksnap.io/img-thumbs/960w/07XWATYFD1.jpg"],
        "rating": Decimal("4.76"),
        "review_count": 41,
        "popularity_score": 84,
        "is_featured": False,
        "is_new_arrival": True,
        "is_best_seller": False,
    },
    {
        "category_slug": "mens-fashion",
        "name": "Studio Heavyweight Supima T-Shirt",
        "slug": "studio-heavyweight-supima-tshirt",
        "sku": "VLR-MEN-003",
        "short_description": "260gsm combed Supima cotton jersey crewneck tee with architectural drape.",
        "description": (
            "Knitted from heavyweight 260gsm American Supima cotton jersey for an opaque, structured drape "
            "that holds its shape wash after wash. Finished with a clean ribbed collar."
        ),
        "price": Decimal("75.00"),
        "discount_price": Decimal("62.00"),
        "stock_quantity": 55,
        "sizes": ["XS", "S", "M", "L", "XL"],
        "colors": [{"name": "Obsidian", "hex": "#18181B"}, {"name": "Optic White", "hex": "#F4F4F0"}],
        "image_url": "https://cdn.stocksnap.io/img-thumbs/960w/PLFB4I53U4.jpg",
        "gallery_images": ["https://cdn.stocksnap.io/img-thumbs/960w/PLFB4I53U4.jpg"],
        "rating": Decimal("4.90"),
        "review_count": 134,
        "popularity_score": 97,
        "is_featured": False,
        "is_new_arrival": True,
        "is_best_seller": True,
    },
    {
        "category_slug": "mens-fashion",
        "name": "Atelier Everyday Crewneck Tee",
        "slug": "atelier-everyday-crewneck-tee",
        "sku": "VLR-MEN-004",
        "short_description": "Ultra-soft Peruvian Pima cotton jersey tee tailored for layering.",
        "description": (
            "Crafted from long-staple Peruvian Pima cotton for cool breathability and silky surface sheen. "
            "Designed as the foundational layer beneath blazers and overshirts."
        ),
        "price": Decimal("65.00"),
        "discount_price": None,
        "stock_quantity": 48,
        "sizes": ["S", "M", "L", "XL"],
        "colors": [{"name": "Heather Grey", "hex": "#8B8D91"}, {"name": "Navy", "hex": "#1E293B"}],
        "image_url": "https://cdn.stocksnap.io/img-thumbs/960w/EPRUD1TPG0.jpg",
        "gallery_images": ["https://cdn.stocksnap.io/img-thumbs/960w/EPRUD1TPG0.jpg"],
        "rating": Decimal("4.72"),
        "review_count": 44,
        "popularity_score": 79,
        "is_featured": False,
        "is_new_arrival": False,
        "is_best_seller": False,
    },
    {
        "category_slug": "mens-fashion",
        "name": "Milanese Structured Suit Jacket",
        "slug": "milanese-structured-suit-jacket",
        "sku": "VLR-MEN-005",
        "short_description": "Half-canvas Italian virgin wool blazer with natural shoulder line.",
        "description": (
            "Tailored in Super 120s Italian worsted wool with natural horsehair chest canvassing, "
            "horn buttons, and breathable Bemberg cupro lining for year-round versatility."
        ),
        "price": Decimal("420.00"),
        "discount_price": Decimal("365.00"),
        "stock_quantity": 16,
        "sizes": ["S", "M", "L", "XL"],
        "colors": [{"name": "Midnight Navy", "hex": "#1D2433"}, {"name": "Charcoal", "hex": "#3B3D42"}],
        "image_url": "https://cdn.stocksnap.io/img-thumbs/960w/J18ZCO3IPA.jpg",
        "gallery_images": ["https://cdn.stocksnap.io/img-thumbs/960w/J18ZCO3IPA.jpg"],
        "rating": Decimal("4.91"),
        "review_count": 37,
        "popularity_score": 91,
        "is_featured": True,
        "is_new_arrival": True,
        "is_best_seller": False,
    },
    {
        "category_slug": "mens-fashion",
        "name": "Nordic Field Utility Jacket",
        "slug": "nordic-field-utility-jacket",
        "sku": "VLR-MEN-006",
        "short_description": "Water-repellent Japanese cotton-nylon blouson with concealed zip.",
        "description": (
            "Cut from weather-resistant Japanese gabardine with clean storm flap, brushed metal snaps, "
            "and interior welt pockets for streamlined urban commuting."
        ),
        "price": Decimal("295.00"),
        "discount_price": None,
        "stock_quantity": 22,
        "sizes": ["S", "M", "L", "XL"],
        "colors": [{"name": "Olive Stone", "hex": "#5C614F"}, {"name": "Black", "hex": "#18181B"}],
        "image_url": "https://cdn.stocksnap.io/img-thumbs/960w/72V88M4FAC.jpg",
        "gallery_images": ["https://cdn.stocksnap.io/img-thumbs/960w/72V88M4FAC.jpg"],
        "rating": Decimal("4.80"),
        "review_count": 29,
        "popularity_score": 83,
        "is_featured": False,
        "is_new_arrival": True,
        "is_best_seller": False,
    },
    {
        "category_slug": "mens-fashion",
        "name": "Selvedge Straight Indigo Jeans",
        "slug": "selvedge-straight-indigo-jeans",
        "sku": "VLR-MEN-007",
        "short_description": "14oz Japanese Kurabo shuttle-loom selvedge denim in deep indigo.",
        "description": (
            "Woven on vintage shuttle looms in Okayama from 14oz organic cotton selvedge denim. "
            "Features solid copper rivets, chain-stitched hems, and a clean straight leg."
        ),
        "price": Decimal("195.00"),
        "discount_price": Decimal("165.00"),
        "stock_quantity": 27,
        "sizes": ["30", "32", "34", "36"],
        "colors": [{"name": "Deep Indigo", "hex": "#212D40"}],
        "image_url": "https://cdn.stocksnap.io/img-thumbs/960w/BCRQWOTPWM.jpg",
        "gallery_images": ["https://cdn.stocksnap.io/img-thumbs/960w/BCRQWOTPWM.jpg"],
        "rating": Decimal("4.84"),
        "review_count": 62,
        "popularity_score": 88,
        "is_featured": False,
        "is_new_arrival": False,
        "is_best_seller": True,
    },
    {
        "category_slug": "mens-fashion",
        "name": "Washed Indigo Tapered Jeans",
        "slug": "washed-indigo-tapered-jeans",
        "sku": "VLR-MEN-008",
        "short_description": "Stone-washed 12.5oz comfort stretch denim in tailored slim-taper.",
        "description": (
            "Eco-washed for an effortless lived-in fade using low-water ozone finishing. "
            "Balanced mid-rise fit with clean tonal stitching and full-grain leather back patch."
        ),
        "price": Decimal("175.00"),
        "discount_price": None,
        "stock_quantity": 31,
        "sizes": ["30", "32", "34", "36"],
        "colors": [{"name": "Mid Wash", "hex": "#4B6484"}],
        "image_url": "https://cdn.stocksnap.io/img-thumbs/960w/VM5QPG2JT1.jpg",
        "gallery_images": ["https://cdn.stocksnap.io/img-thumbs/960w/VM5QPG2JT1.jpg"],
        "rating": Decimal("4.74"),
        "review_count": 33,
        "popularity_score": 76,
        "is_featured": False,
        "is_new_arrival": True,
        "is_best_seller": False,
    },
    {
        "category_slug": "mens-fashion",
        "name": "Savile Double-Pleat Charcoal Trousers",
        "slug": "savile-double-pleat-charcoal-trousers",
        "sku": "VLR-MEN-009",
        "short_description": "Relaxed tapered pleated trousers in superfine worsted charcoal wool.",
        "description": (
            "Double-pleated at the waist for ease through the hip and tailored to a refined tapered hem. "
            "Lined to the knee in smooth cupro with horn button back pockets."
        ),
        "price": Decimal("215.00"),
        "discount_price": None,
        "stock_quantity": 24,
        "sizes": ["S", "M", "L", "XL"],
        "colors": [{"name": "Anthracite", "hex": "#2F3136"}, {"name": "Ivory", "hex": "#ECE8DF"}],
        "image_url": "/images/prod-charcoal-trousers.jpg",
        "gallery_images": ["/images/prod-charcoal-trousers.jpg", "/images/hero-editorial.jpg"],
        "rating": Decimal("4.79"),
        "review_count": 41,
        "popularity_score": 84,
        "is_featured": False,
        "is_new_arrival": False,
        "is_best_seller": True,
    },
    {
        "category_slug": "mens-fashion",
        "name": "Moto Full-Grain Leather Jacket",
        "slug": "moto-full-grain-leather-jacket",
        "sku": "VLR-MEN-010",
        "short_description": "Supple vegetable-tanned lambskin biker jacket with brushed gunmetal zips.",
        "description": (
            "Crafted from aniline-dyed full-grain lambskin leather that molds naturally to your frame. "
            "Finished with quilted satin lining, two-way Excella zipper, and minimalist band collar."
        ),
        "price": Decimal("680.00"),
        "discount_price": Decimal("595.00"),
        "stock_quantity": 11,
        "sizes": ["S", "M", "L", "XL"],
        "colors": [{"name": "Jet Black", "hex": "#141416"}],
        "image_url": "https://cdn.stocksnap.io/img-thumbs/960w/DK118BUX57.jpg",
        "gallery_images": ["https://cdn.stocksnap.io/img-thumbs/960w/DK118BUX57.jpg"],
        "rating": Decimal("4.94"),
        "review_count": 49,
        "popularity_score": 95,
        "is_featured": True,
        "is_new_arrival": True,
        "is_best_seller": True,
    },
    {
        "category_slug": "mens-fashion",
        "name": "Brogue Burnished Calfskin Oxfords",
        "slug": "brogue-burnished-calfskin-oxfords",
        "sku": "VLR-MEN-011",
        "short_description": "Goodyear-welted Italian calfskin dress shoes with stacked leather heel.",
        "description": (
            "Benchmade in Florence from hand-burnished box calfskin featuring subtle quarter-brogue "
            "perforations, cork-filled midsole cushioning, and resoleable leather outsoles."
        ),
        "price": Decimal("335.00"),
        "discount_price": Decimal("289.00"),
        "stock_quantity": 18,
        "sizes": ["40", "41", "42", "43", "44"],
        "colors": [{"name": "Cognac Espresso", "hex": "#5C3624"}],
        "image_url": "https://cdn.stocksnap.io/img-thumbs/960w/DC246EC89C.jpg",
        "gallery_images": ["https://cdn.stocksnap.io/img-thumbs/960w/DC246EC89C.jpg"],
        "rating": Decimal("4.88"),
        "review_count": 53,
        "popularity_score": 89,
        "is_featured": False,
        "is_new_arrival": False,
        "is_best_seller": True,
    },
    {
        "category_slug": "mens-fashion",
        "name": "Chronos Minimalist Automatic Watch",
        "slug": "chronos-minimalist-automatic-watch",
        "sku": "VLR-MEN-012",
        "short_description": "40mm brushed 316L steel timepiece with sapphire crystal and leather strap.",
        "description": (
            "Powered by a 24-jewel Japanese automatic movement visible through an exhibition caseback. "
            "Features anti-reflective domed sapphire glass and an Italian calfskin quick-release strap."
        ),
        "price": Decimal("490.00"),
        "discount_price": None,
        "stock_quantity": 14,
        "sizes": ["40mm"],
        "colors": [{"name": "Silver / Espresso", "hex": "#C8C9CC"}],
        "image_url": "https://cdn.stocksnap.io/img-thumbs/960w/TM8ZAYA2ZI.jpg",
        "gallery_images": ["https://cdn.stocksnap.io/img-thumbs/960w/TM8ZAYA2ZI.jpg"],
        "rating": Decimal("4.93"),
        "review_count": 67,
        "popularity_score": 94,
        "is_featured": True,
        "is_new_arrival": True,
        "is_best_seller": True,
    },

    # ========================================================================
    # WOMEN'S FASHION (10 Products)
    # ========================================================================
    {
        "category_slug": "womens-fashion",
        "name": "Lumière Silk Midi Dress",
        "slug": "lumiere-silk-midi-dress",
        "sku": "VLR-WMN-001",
        "short_description": "Bias-cut 22-momme mulberry silk dress with fluid architectural drape.",
        "description": (
            "Cut on the bias from luminous 22-momme mulberry silk charmeuse so the silhouette skims "
            "effortlessly. Detailed with delicate French seams and an adjustable back tie."
        ),
        "price": Decimal("320.00"),
        "discount_price": Decimal("275.00"),
        "stock_quantity": 20,
        "sizes": ["XS", "S", "M", "L"],
        "colors": [{"name": "Champagne", "hex": "#E6D7C3"}, {"name": "Obsidian", "hex": "#18181B"}],
        "image_url": "https://cdn.stocksnap.io/img-thumbs/960w/KDQ60E3BPD.jpg",
        "gallery_images": ["https://cdn.stocksnap.io/img-thumbs/960w/KDQ60E3BPD.jpg"],
        "rating": Decimal("4.90"),
        "review_count": 72,
        "popularity_score": 94,
        "is_featured": True,
        "is_new_arrival": True,
        "is_best_seller": True,
    },
    {
        "category_slug": "womens-fashion",
        "name": "Aurelia Pleated Evening Dress",
        "slug": "aurelia-pleated-evening-dress",
        "sku": "VLR-WMN-002",
        "short_description": "Sculpted sunray-pleated georgette midi dress for modern occasions.",
        "description": (
            "Airy crepe georgette intricately micro-pleated for dynamic movement, balanced by a clean "
            "tailored bodice and removable tonal waist sash."
        ),
        "price": Decimal("345.00"),
        "discount_price": None,
        "stock_quantity": 15,
        "sizes": ["XS", "S", "M", "L"],
        "colors": [{"name": "Warm Ivory", "hex": "#EFECE6"}],
        "image_url": "https://cdn.stocksnap.io/img-thumbs/960w/Y7ZLC3TCNL.jpg",
        "gallery_images": ["https://cdn.stocksnap.io/img-thumbs/960w/Y7ZLC3TCNL.jpg"],
        "rating": Decimal("4.83"),
        "review_count": 36,
        "popularity_score": 86,
        "is_featured": False,
        "is_new_arrival": True,
        "is_best_seller": False,
    },
    {
        "category_slug": "womens-fashion",
        "name": "Solstice Fine-Gauge Ivory Knit Top",
        "slug": "solstice-fine-gauge-ivory-knit",
        "sku": "VLR-WMN-003",
        "short_description": "Featherweight merino-cashmere layer designed for tonal dressing.",
        "description": (
            "Spun from extra-fine Australian merino blended with 30% pure cashmere, the Solstice Knit "
            "offers breathable softness and a clean jewel neckline tailored for effortless layering."
        ),
        "price": Decimal("185.00"),
        "discount_price": None,
        "stock_quantity": 26,
        "sizes": ["XS", "S", "M", "L"],
        "colors": [{"name": "Chalk Ivory", "hex": "#F1EEE8"}, {"name": "Charcoal", "hex": "#43464B"}],
        "image_url": "/images/prod-ivory-knit.jpg",
        "gallery_images": ["/images/prod-ivory-knit.jpg", "/images/prod-ivory-coat.jpg"],
        "rating": Decimal("4.81"),
        "review_count": 38,
        "popularity_score": 82,
        "is_featured": False,
        "is_new_arrival": True,
        "is_best_seller": False,
    },
    {
        "category_slug": "womens-fashion",
        "name": "Cashmere Relaxed Ribbed Sweater",
        "slug": "cashmere-relaxed-ribbed-sweater",
        "sku": "VLR-WMN-004",
        "short_description": "Plush ribbed Mongolian cashmere knit top with dropped shoulders.",
        "description": (
            "Knitted in a tactile 5-gauge fisherman rib from pure Grade-A cashmere, offering relaxed "
            "volume and cozy sophistication from studio to weekend."
        ),
        "price": Decimal("235.00"),
        "discount_price": Decimal("198.00"),
        "stock_quantity": 23,
        "sizes": ["XS", "S", "M", "L"],
        "colors": [{"name": "Oatmeal", "hex": "#D8D0C5"}],
        "image_url": "https://cdn.stocksnap.io/img-thumbs/960w/40LEBVKEJ5.jpg",
        "gallery_images": ["https://cdn.stocksnap.io/img-thumbs/960w/40LEBVKEJ5.jpg"],
        "rating": Decimal("4.88"),
        "review_count": 51,
        "popularity_score": 87,
        "is_featured": False,
        "is_new_arrival": True,
        "is_best_seller": True,
    },
    {
        "category_slug": "womens-fashion",
        "name": "Vespera Pebbled Top-Handle Handbag",
        "slug": "vespera-pebbled-top-handle-satchel",
        "sku": "VLR-WMN-005",
        "short_description": "Trapezoid pebbled-grain leather handbag with brushed brass hardware.",
        "description": (
            "An icon of quiet geometry. Hand-stitched in supple full-grain pebbled leather with a sculpted "
            "rolled top handle, external slip pocket, and detachable crossbody strap."
        ),
        "price": Decimal("390.00"),
        "discount_price": None,
        "stock_quantity": 12,
        "sizes": ["One Size"],
        "colors": [{"name": "Saddle Cognac", "hex": "#8F542E"}],
        "image_url": "/images/prod-top-handle-bag.jpg",
        "gallery_images": ["/images/prod-top-handle-bag.jpg", "/images/promo-accessories.jpg"],
        "rating": Decimal("4.89"),
        "review_count": 44,
        "popularity_score": 90,
        "is_featured": True,
        "is_new_arrival": True,
        "is_best_seller": True,
    },
    {
        "category_slug": "womens-fashion",
        "name": "Soho Sculpted Leather Handbag",
        "slug": "soho-sculpted-leather-handbag",
        "sku": "VLR-WMN-006",
        "short_description": "Structured everyday shoulder handbag in Italian calfskin leather.",
        "description": (
            "Clean magnetic flap closure, suede-lined compartments, and adjustable shoulder strap "
            "designed for effortless day-to-evening transitions."
        ),
        "price": Decimal("360.00"),
        "discount_price": Decimal("310.00"),
        "stock_quantity": 17,
        "sizes": ["One Size"],
        "colors": [{"name": "Chestnut", "hex": "#7D482B"}, {"name": "Black", "hex": "#18181B"}],
        "image_url": "https://cdn.stocksnap.io/img-thumbs/960w/Z9ESJO45V5.jpg",
        "gallery_images": ["https://cdn.stocksnap.io/img-thumbs/960w/Z9ESJO45V5.jpg"],
        "rating": Decimal("4.86"),
        "review_count": 39,
        "popularity_score": 85,
        "is_featured": False,
        "is_new_arrival": True,
        "is_best_seller": False,
    },
    {
        "category_slug": "womens-fashion",
        "name": "Sienna Double-Faced Wool Coat",
        "slug": "sienna-double-faced-wool-coat",
        "sku": "VLR-WMN-007",
        "short_description": "Hand-finished double-faced virgin wool overcoat in warm alabaster ivory.",
        "description": (
            "Cut for a sweeping, architectural drape, the Sienna Coat is tailored from 100% double-faced "
            "virgin wool with clean hand-blind-stitched seams and wide notched lapels."
        ),
        "price": Decimal("495.00"),
        "discount_price": Decimal("420.00"),
        "stock_quantity": 18,
        "sizes": ["XS", "S", "M", "L", "XL"],
        "colors": [{"name": "Alabaster Ivory", "hex": "#EFECE6"}, {"name": "Warm Camel", "hex": "#B68E65"}],
        "image_url": "/images/prod-ivory-coat.jpg",
        "gallery_images": ["/images/prod-ivory-coat.jpg", "/images/hero-editorial.jpg"],
        "rating": Decimal("4.92"),
        "review_count": 64,
        "popularity_score": 98,
        "is_featured": True,
        "is_new_arrival": True,
        "is_best_seller": True,
    },
    {
        "category_slug": "womens-fashion",
        "name": "Palazzo Wide-Leg Wool Trousers",
        "slug": "palazzo-wide-leg-wool-trousers",
        "sku": "VLR-WMN-008",
        "short_description": "High-waisted fluid wool-crepe trousers in luminous cream ivory.",
        "description": (
            "Tailored with crisp front creases, an elongated wide leg, and concealed hook-and-bar waist "
            "closure. Crafted from breathable Italian tropical wool."
        ),
        "price": Decimal("230.00"),
        "discount_price": Decimal("195.00"),
        "stock_quantity": 21,
        "sizes": ["XS", "S", "M", "L", "XL"],
        "colors": [{"name": "Ivory", "hex": "#ECE8DF"}, {"name": "Anthracite", "hex": "#2F3136"}],
        "image_url": "/images/prod-ivory-trousers.jpg",
        "gallery_images": ["/images/prod-ivory-trousers.jpg", "/images/prod-charcoal-trousers.jpg"],
        "rating": Decimal("4.86"),
        "review_count": 53,
        "popularity_score": 89,
        "is_featured": False,
        "is_new_arrival": True,
        "is_best_seller": False,
    },
    {
        "category_slug": "womens-fashion",
        "name": "Verona Leather Pointed Pumps",
        "slug": "verona-leather-pointed-pumps",
        "sku": "VLR-WMN-009",
        "short_description": "Hand-lasted Italian nappa leather heels with cushioned memory footbed.",
        "description": (
            "Designed on an ergonomic 75mm architectural heel with soft nappa leather lining and "
            "sleek pointed toe for all-day poise."
        ),
        "price": Decimal("280.00"),
        "discount_price": None,
        "stock_quantity": 19,
        "sizes": ["36", "37", "38", "39", "40"],
        "colors": [{"name": "Ivory Pearl", "hex": "#F4F1EA"}],
        "image_url": "https://cdn.stocksnap.io/img-thumbs/960w/HYIGPGAO26.jpg",
        "gallery_images": ["https://cdn.stocksnap.io/img-thumbs/960w/HYIGPGAO26.jpg"],
        "rating": Decimal("4.82"),
        "review_count": 31,
        "popularity_score": 81,
        "is_featured": False,
        "is_new_arrival": True,
        "is_best_seller": False,
    },
    {
        "category_slug": "womens-fashion",
        "name": "Lumina Tortoiseshell Acetate Sunglasses",
        "slug": "lumina-tortoiseshell-acetate-sunglasses",
        "sku": "VLR-WMN-010",
        "short_description": "Hand-beveled Japanese Mazzucchelli acetate frames with UV400 lenses.",
        "description": (
            "Sculpted from cured cellulose acetate in rich amber tortoiseshell, fitted with five-barrel "
            "rivets and anti-reflective tinted lenses offering 100% UVA/UVB protection."
        ),
        "price": Decimal("195.00"),
        "discount_price": Decimal("165.00"),
        "stock_quantity": 28,
        "sizes": ["One Size"],
        "colors": [{"name": "Amber Tortoise", "hex": "#5C3820"}],
        "image_url": "/images/prod-sunglasses.jpg",
        "gallery_images": ["/images/prod-sunglasses.jpg", "/images/promo-accessories.jpg"],
        "rating": Decimal("4.84"),
        "review_count": 51,
        "popularity_score": 87,
        "is_featured": False,
        "is_new_arrival": True,
        "is_best_seller": False,
    },

    # ========================================================================
    # LEATHER GOODS (7 Products)
    # ========================================================================
    {
        "category_slug": "leather-goods",
        "name": "Architectural Calfskin Atelier Tote",
        "slug": "architectural-calfskin-atelier-tote",
        "sku": "VLR-LTH-001",
        "short_description": "Structured smooth cognac calfskin day tote sized for a 15-inch laptop.",
        "description": (
            "Constructed from vegetable-tanned smooth Italian saddle leather with hand-painted edge piping, "
            "reinforced shoulder straps, and a suede-lined interior featuring a zippered tech sleeve."
        ),
        "price": Decimal("425.00"),
        "discount_price": Decimal("365.00"),
        "stock_quantity": 19,
        "sizes": ["One Size"],
        "colors": [{"name": "Cognac Tan", "hex": "#995C36"}, {"name": "Onyx Black", "hex": "#1E1E20"}],
        "image_url": "/images/prod-structured-tote.jpg",
        "gallery_images": ["/images/prod-structured-tote.jpg", "/images/prod-onyx-tote.jpg"],
        "rating": Decimal("4.91"),
        "review_count": 76,
        "popularity_score": 95,
        "is_featured": True,
        "is_new_arrival": False,
        "is_best_seller": True,
    },
    {
        "category_slug": "leather-goods",
        "name": "Tuscan Saddle Messenger Satchel",
        "slug": "tuscan-saddle-messenger-satchel",
        "sku": "VLR-LTH-002",
        "short_description": "Full-grain vegetable-tanned leather work satchel with padded sleeve.",
        "description": (
            "Handcrafted in Tuscany from rich saddle-grade cowhide with solid brass buckles, detachable "
            "ergonomic shoulder strap, and organized interior slip pockets."
        ),
        "price": Decimal("410.00"),
        "discount_price": None,
        "stock_quantity": 13,
        "sizes": ["One Size"],
        "colors": [{"name": "Chestnut Saddle", "hex": "#7E4B2A"}],
        "image_url": "https://cdn.stocksnap.io/img-thumbs/960w/KITMBH2GHP.jpg",
        "gallery_images": ["https://cdn.stocksnap.io/img-thumbs/960w/KITMBH2GHP.jpg"],
        "rating": Decimal("4.87"),
        "review_count": 34,
        "popularity_score": 86,
        "is_featured": False,
        "is_new_arrival": True,
        "is_best_seller": False,
    },
    {
        "category_slug": "leather-goods",
        "name": "Heritage Bifold Calfskin Wallet",
        "slug": "heritage-bifold-calfskin-wallet",
        "sku": "VLR-LTH-003",
        "short_description": "Slim 8-slot RFID-lined Italian leather bifold wallet with folded edges.",
        "description": (
            "Precision-skived from full-grain Tuscan calfskin so it sits flat in tailored pockets. "
            "Features eight card slots, full-length bill compartment, and blind-debossed VELORA crest."
        ),
        "price": Decimal("135.00"),
        "discount_price": Decimal("115.00"),
        "stock_quantity": 40,
        "sizes": ["One Size"],
        "colors": [{"name": "Espresso", "hex": "#3B281E"}, {"name": "Black", "hex": "#18181B"}],
        "image_url": "https://cdn.stocksnap.io/img-thumbs/960w/109C4CC715.jpg",
        "gallery_images": ["https://cdn.stocksnap.io/img-thumbs/960w/109C4CC715.jpg"],
        "rating": Decimal("4.89"),
        "review_count": 94,
        "popularity_score": 93,
        "is_featured": False,
        "is_new_arrival": True,
        "is_best_seller": True,
    },
    {
        "category_slug": "leather-goods",
        "name": "Minimalist Cardholder & Wallet Set",
        "slug": "minimalist-cardholder-wallet-set",
        "sku": "VLR-LTH-004",
        "short_description": "Compact everyday leather wallet and matching slim card sleeve.",
        "description": (
            "Designed for streamlined daily carry in pebble-grained calfskin leather with hand-burnished "
            "waxed edges and reinforced tonal saddle stitching."
        ),
        "price": Decimal("110.00"),
        "discount_price": None,
        "stock_quantity": 36,
        "sizes": ["One Size"],
        "colors": [{"name": "Cognac", "hex": "#8F542E"}],
        "image_url": "https://cdn.stocksnap.io/img-thumbs/960w/OJL1PMLOMT.jpg",
        "gallery_images": ["https://cdn.stocksnap.io/img-thumbs/960w/OJL1PMLOMT.jpg"],
        "rating": Decimal("4.78"),
        "review_count": 42,
        "popularity_score": 80,
        "is_featured": False,
        "is_new_arrival": False,
        "is_best_seller": False,
    },
    {
        "category_slug": "leather-goods",
        "name": "Florentine Brass-Buckle Leather Belt",
        "slug": "florentine-brass-buckle-leather-belt",
        "sku": "VLR-LTH-005",
        "short_description": "32mm single-piece bridle leather belt with brushed solid brass hardware.",
        "description": (
            "Cut from a single strip of 4mm vegetable-tanned bridle hide that ages gracefully over decades. "
            "Paired with a sand-cast brushed brass roller buckle."
        ),
        "price": Decimal("120.00"),
        "discount_price": Decimal("98.00"),
        "stock_quantity": 45,
        "sizes": ["85cm", "90cm", "95cm", "100cm", "105cm"],
        "colors": [{"name": "Warm Havana", "hex": "#6E3F24"}, {"name": "Black", "hex": "#18181B"}],
        "image_url": "https://cdn.stocksnap.io/img-thumbs/960w/DFDGN6Q757.jpg",
        "gallery_images": ["https://cdn.stocksnap.io/img-thumbs/960w/DFDGN6Q757.jpg"],
        "rating": Decimal("4.85"),
        "review_count": 61,
        "popularity_score": 88,
        "is_featured": False,
        "is_new_arrival": True,
        "is_best_seller": True,
    },
    {
        "category_slug": "leather-goods",
        "name": "Artisan Burnished Dress Belt",
        "slug": "artisan-burnished-dress-belt",
        "sku": "VLR-LTH-006",
        "short_description": "Reversible smooth calfskin dress belt with palladium-plated buckle.",
        "description": (
            "Crafted in Italy with black calfskin on one side and espresso brown on the reverse, "
            "finished with a twist-lock palladium rectangular buckle."
        ),
        "price": Decimal("130.00"),
        "discount_price": None,
        "stock_quantity": 30,
        "sizes": ["85cm", "90cm", "95cm", "100cm"],
        "colors": [{"name": "Black / Espresso", "hex": "#2B221E"}],
        "image_url": "https://cdn.stocksnap.io/img-thumbs/960w/FY7Z5H7IRT.jpg",
        "gallery_images": ["https://cdn.stocksnap.io/img-thumbs/960w/FY7Z5H7IRT.jpg"],
        "rating": Decimal("4.77"),
        "review_count": 27,
        "popularity_score": 77,
        "is_featured": False,
        "is_new_arrival": False,
        "is_best_seller": False,
    },
    {
        "category_slug": "leather-goods",
        "name": "Onyx Full-Grain Weekender Tote",
        "slug": "onyx-full-grain-weekender-tote",
        "sku": "VLR-LTH-007",
        "short_description": "Architectural black calfskin carryall built for short-haul travel.",
        "description": (
            "Generously proportioned cabin tote crafted from matte-finished onyx calfskin with "
            "reinforced base studs, top zip closure, and interior passport organizer."
        ),
        "price": Decimal("465.00"),
        "discount_price": Decimal("395.00"),
        "stock_quantity": 12,
        "sizes": ["One Size"],
        "colors": [{"name": "Onyx Black", "hex": "#1B1B1D"}],
        "image_url": "/images/prod-onyx-tote.jpg",
        "gallery_images": ["/images/prod-onyx-tote.jpg", "/images/prod-structured-tote.jpg"],
        "rating": Decimal("4.92"),
        "review_count": 33,
        "popularity_score": 90,
        "is_featured": True,
        "is_new_arrival": True,
        "is_best_seller": False,
    },

    # ========================================================================
    # OUTERWEAR (3 Products)
    # ========================================================================
    {
        "category_slug": "outerwear",
        "name": "Atelier Camel Cashmere Overcoat",
        "slug": "atelier-camel-cashmere-overcoat",
        "sku": "VLR-OUT-002",
        "short_description": "Single-breasted camel hair and cashmere overcoat with horn buttons.",
        "description": (
            "Woven in Biella from a sumptuous blend of brushed camel hair and Mongolian cashmere, "
            "this relaxed single-breasted silhouette features structured shoulders and pick-stitched lapels."
        ),
        "price": Decimal("560.00"),
        "discount_price": None,
        "stock_quantity": 14,
        "sizes": ["XS", "S", "M", "L", "XL"],
        "colors": [{"name": "Camel", "hex": "#B88A5E"}, {"name": "Slate Charcoal", "hex": "#4B4E53"}],
        "image_url": "/images/prod-camel-overcoat.jpg",
        "gallery_images": ["/images/prod-camel-overcoat.jpg", "/images/prod-slate-overcoat.jpg"],
        "rating": Decimal("4.88"),
        "review_count": 47,
        "popularity_score": 93,
        "is_featured": True,
        "is_new_arrival": False,
        "is_best_seller": True,
    },
    {
        "category_slug": "outerwear",
        "name": "Monolith Slate Tailored Coat",
        "slug": "monolith-slate-tailored-coat",
        "sku": "VLR-OUT-003",
        "short_description": "Structured charcoal wool-blend coat with clean minimalist lines.",
        "description": (
            "Engineered for crisp city tailoring, the Monolith Coat pairs dense brushed merino wool "
            "with subtle tonal horn buttons and flap pockets."
        ),
        "price": Decimal("440.00"),
        "discount_price": Decimal("375.00"),
        "stock_quantity": 11,
        "sizes": ["S", "M", "L", "XL"],
        "colors": [{"name": "Slate", "hex": "#4B4E53"}, {"name": "Espresso", "hex": "#3B2F2F"}],
        "image_url": "/images/prod-slate-overcoat.jpg",
        "gallery_images": ["/images/prod-slate-overcoat.jpg", "/images/promo-outerwear.jpg"],
        "rating": Decimal("4.75"),
        "review_count": 29,
        "popularity_score": 78,
        "is_featured": False,
        "is_new_arrival": True,
        "is_best_seller": False,
    },
    {
        "category_slug": "outerwear",
        "name": "Geneva Double-Breasted Trench Coat",
        "slug": "geneva-double-breasted-trench-coat",
        "sku": "VLR-OUT-004",
        "short_description": "Water-resistant cotton gabardine trench with belted waist and storm yoke.",
        "description": (
            "Tailored from tightly woven bonded organic cotton gabardine with horn buttons, D-ring waist "
            "belt, and classic storm flaps designed for transitional weather."
        ),
        "price": Decimal("450.00"),
        "discount_price": None,
        "stock_quantity": 16,
        "sizes": ["XS", "S", "M", "L", "XL"],
        "colors": [{"name": "Warm Sand", "hex": "#C7B299"}],
        "image_url": "https://cdn.stocksnap.io/img-thumbs/960w/G53WADMPZJ.jpg",
        "gallery_images": ["https://cdn.stocksnap.io/img-thumbs/960w/G53WADMPZJ.jpg"],
        "rating": Decimal("4.83"),
        "review_count": 35,
        "popularity_score": 84,
        "is_featured": False,
        "is_new_arrival": True,
        "is_best_seller": False,
    },

    # ========================================================================
    # KNITWEAR (2 Products)
    # ========================================================================
    {
        "category_slug": "knitwear",
        "name": "Heritage Charcoal Cashmere Crewneck",
        "slug": "heritage-charcoal-cashmere-crewneck",
        "sku": "VLR-KNT-001",
        "short_description": "Two-ply 100% Grade-A cashmere crewneck with ribbed cuffs and hem.",
        "description": (
            "Knitted from long-staple 15.5-micron Inner Mongolian cashmere for lofty warmth without bulk. "
            "Finished with reinforced tubular collar ribbing and subtle saddle-shoulder shaping."
        ),
        "price": Decimal("245.00"),
        "discount_price": Decimal("210.00"),
        "stock_quantity": 32,
        "sizes": ["XS", "S", "M", "L", "XL"],
        "colors": [{"name": "Charcoal Heather", "hex": "#43464B"}, {"name": "Ivory Cream", "hex": "#EAE6DD"}],
        "image_url": "/images/prod-cashmere-sweater.jpg",
        "gallery_images": ["/images/prod-cashmere-sweater.jpg", "/images/prod-ivory-knit.jpg"],
        "rating": Decimal("4.95"),
        "review_count": 112,
        "popularity_score": 99,
        "is_featured": True,
        "is_new_arrival": False,
        "is_best_seller": True,
    },
    {
        "category_slug": "knitwear",
        "name": "Nordic Merino Cable Knit Pullover",
        "slug": "nordic-merino-cable-knit-pullover",
        "sku": "VLR-KNT-002",
        "short_description": "Substantial 7-gauge extra-fine Australian merino wool sweater.",
        "description": (
            "Woven for cold-weather comfort in breathable, thermoregulating extra-fine merino wool "
            "with timeless ribbed trims and a structured crewneck."
        ),
        "price": Decimal("195.00"),
        "discount_price": Decimal("165.00"),
        "stock_quantity": 25,
        "sizes": ["S", "M", "L", "XL"],
        "colors": [{"name": "Warm Heather", "hex": "#9B968F"}],
        "image_url": "https://cdn.stocksnap.io/img-thumbs/960w/OA0AFM3HYZ.jpg",
        "gallery_images": ["https://cdn.stocksnap.io/img-thumbs/960w/OA0AFM3HYZ.jpg"],
        "rating": Decimal("4.80"),
        "review_count": 46,
        "popularity_score": 82,
        "is_featured": False,
        "is_new_arrival": True,
        "is_best_seller": False,
    },

    # ========================================================================
    # FOOTWEAR & FINISHING (4 Products)
    # ========================================================================
    {
        "category_slug": "footwear",
        "name": "Milano Hand-Burnished Penny Loafers",
        "slug": "milano-hand-burnished-penny-loafers",
        "sku": "VLR-FTW-001",
        "short_description": "Blake-stitched espresso Italian calfskin loafers with stacked leather sole.",
        "description": (
            "Handcrafted in Tuscany from full-grain box calfskin that develops a rich patina with wear. "
            "Features a hand-sewn apron, cushioned vegetable-tanned footbed, and resoleable leather outsole."
        ),
        "price": Decimal("340.00"),
        "discount_price": Decimal("295.00"),
        "stock_quantity": 16,
        "sizes": ["39", "40", "41", "42", "43", "44"],
        "colors": [{"name": "Espresso Burnished", "hex": "#4E2E22"}, {"name": "Obsidian", "hex": "#1B1B1D"}],
        "image_url": "/images/prod-leather-loafers.jpg",
        "gallery_images": ["/images/prod-leather-loafers.jpg"],
        "rating": Decimal("4.94"),
        "review_count": 88,
        "popularity_score": 96,
        "is_featured": True,
        "is_new_arrival": False,
        "is_best_seller": True,
    },
    {
        "category_slug": "footwear",
        "name": "Nordic Taupe Suede Chelsea Boots",
        "slug": "nordic-taupe-suede-chelsea-boots",
        "sku": "VLR-FTW-002",
        "short_description": "Water-repellent Italian split-suede ankle boots on a slim welt.",
        "description": (
            "Sculpted on an almond-toe last from weather-treated Tuscan suede with tonal elastic gussets "
            "and woven pull tabs, balanced on a stacked leather heel."
        ),
        "price": Decimal("360.00"),
        "discount_price": None,
        "stock_quantity": 15,
        "sizes": ["38", "39", "40", "41", "42", "43"],
        "colors": [{"name": "Warm Taupe", "hex": "#9F9281"}],
        "image_url": "/images/prod-suede-boots.jpg",
        "gallery_images": ["/images/prod-suede-boots.jpg"],
        "rating": Decimal("4.87"),
        "review_count": 59,
        "popularity_score": 91,
        "is_featured": False,
        "is_new_arrival": True,
        "is_best_seller": False,
    },
    {
        "category_slug": "footwear",
        "name": "Como Hand-Rolled Mulberry Silk Scarf",
        "slug": "como-hand-rolled-mulberry-silk-scarf",
        "sku": "VLR-ACC-002",
        "short_description": "16-momme Como silk twill square scarf with minimalist tonal border.",
        "description": (
            "Woven and printed in Lake Como from luminous 100% mulberry silk twill, finished with "
            "traditional hand-rolled edges."
        ),
        "price": Decimal("145.00"),
        "discount_price": None,
        "stock_quantity": 35,
        "sizes": ["90 x 90 cm"],
        "colors": [{"name": "Ivory & Warm Taupe", "hex": "#D8CBB8"}],
        "image_url": "/images/prod-silk-scarf.jpg",
        "gallery_images": ["/images/prod-silk-scarf.jpg", "/images/promo-accessories.jpg"],
        "rating": Decimal("4.90"),
        "review_count": 33,
        "popularity_score": 85,
        "is_featured": False,
        "is_new_arrival": True,
        "is_best_seller": False,
    },
    {
        "category_slug": "footwear",
        "name": "Atelier 18k Gold-Plated Signet Set",
        "slug": "atelier-18k-gold-plated-signet-set",
        "sku": "VLR-ACC-003",
        "short_description": "Recycled sterling silver jewelry set finished in 18k brushed gold vermeil.",
        "description": (
            "Crafted from solid 925 sterling silver plated in thick 2.5-micron 18k brushed gold vermeil "
            "for hypoallergenic everyday brilliance."
        ),
        "price": Decimal("160.00"),
        "discount_price": Decimal("135.00"),
        "stock_quantity": 24,
        "sizes": ["52", "54", "56", "58"],
        "colors": [{"name": "Brushed Gold", "hex": "#D4AF37"}],
        "image_url": "https://cdn.stocksnap.io/img-thumbs/960w/VHIX76K7EH.jpg",
        "gallery_images": ["https://cdn.stocksnap.io/img-thumbs/960w/VHIX76K7EH.jpg"],
        "rating": Decimal("4.86"),
        "review_count": 40,
        "popularity_score": 83,
        "is_featured": False,
        "is_new_arrival": True,
        "is_best_seller": False,
    },
]


def seed_database(db: Session) -> dict:
    """Populate initial demo data idempotently without creating duplicates."""
    # 1. Admin account
    admin = db.query(Admin).filter(Admin.email == "admin@velora.com").first()
    if not admin:
        admin = Admin(
            full_name="Elena Vance (Director)",
            email="admin@velora.com",
            password_hash=hash_password("Admin@123"),
            role="super_admin",
            is_active=True,
        )
        db.add(admin)

    # 2. Sample Customer account
    customer = db.query(User).filter(User.email == "claire@velora.com").first()
    if not customer:
        customer = User(
            full_name="Claire Laurent",
            email="claire@velora.com",
            password_hash=hash_password("Velora@123"),
            phone="+1 (212) 555-0194",
            is_active=True,
        )
        db.add(customer)
        db.flush()
        db.add(Cart(user_id=customer.id))
        db.add(
            Address(
                user_id=customer.id,
                recipient_name="Claire Laurent",
                phone="+1 (212) 555-0194",
                address_line1="412 Mercer Street, Apt 4B",
                address_line2="SoHo",
                city="New York",
                state="NY",
                postal_code="10013",
                country="United States",
                is_default=True,
            )
        )

    db.flush()

    # 3. Categories (upsert by slug)
    category_map: dict[str, Category] = {}
    for cat_data in CATEGORIES_DATA:
        cat = db.query(Category).filter(Category.slug == cat_data["slug"]).first()
        if not cat:
            cat = Category(**cat_data)
            db.add(cat)
            db.flush()
        else:
            cat.name = cat_data["name"]
            cat.description = cat_data["description"]
            cat.image_url = cat_data["image_url"]
        category_map[cat.slug] = cat

    # 4. Products (skip duplicates by slug or sku; keep synced cleanly)
    created_products: list[Product] = []
    inserted_count = 0
    for prod_data in PRODUCTS_DATA:
        data = dict(prod_data)
        cat_slug = data.pop("category_slug")
        data["category_id"] = category_map[cat_slug].id

        existing = (
            db.query(Product)
            .filter((Product.slug == data["slug"]) | (Product.sku == data["sku"]))
            .first()
        )
        if existing:
            created_products.append(existing)
            continue

        prod = Product(**data)
        db.add(prod)
        db.flush()
        created_products.append(prod)
        inserted_count += 1

    # 5. Sample historical order
    if db.query(Order).count() == 0 and created_products:
        sample_p1 = created_products[0]
        sample_p2 = created_products[1] if len(created_products) > 1 else created_products[0]
        unit1 = Decimal(sample_p1.effective_price)
        unit2 = Decimal(sample_p2.effective_price)
        subtotal = unit1 + unit2
        shipping = Decimal("0.00")
        tax = (subtotal * Decimal("0.08")).quantize(Decimal("0.01"))
        total = subtotal + shipping + tax

        order = Order(
            order_number="VLR-20261210-DEMO01",
            user_id=customer.id,
            shipping_snapshot={
                "recipient_name": "Claire Laurent",
                "phone": "+1 (212) 555-0194",
                "address_line1": "412 Mercer Street, Apt 4B",
                "address_line2": "SoHo",
                "city": "New York",
                "state": "NY",
                "postal_code": "10013",
                "country": "United States",
            },
            subtotal=subtotal,
            shipping_fee=shipping,
            tax_amount=tax,
            total_amount=total,
            status="delivered",
            notes="Leave with building concierge.",
        )
        db.add(order)
        db.flush()

        db.add(
            OrderItem(
                order_id=order.id,
                product_id=sample_p1.id,
                product_name=sample_p1.name,
                product_image=sample_p1.image_url,
                unit_price=unit1,
                quantity=1,
                selected_size="M",
                selected_color="Default",
                line_total=unit1,
            )
        )
        db.add(
            OrderItem(
                order_id=order.id,
                product_id=sample_p2.id,
                product_name=sample_p2.name,
                product_image=sample_p2.image_url,
                unit_price=unit2,
                quantity=1,
                selected_size="M",
                selected_color="Default",
                line_total=unit2,
            )
        )
        db.add(
            Payment(
                order_id=order.id,
                user_id=customer.id,
                payment_method="card",
                payment_status="paid",
                amount=total,
                transaction_reference=f"TXN-{uuid.uuid4().hex[:12].upper()}",
                paid_at=datetime.now(timezone.utc),
            )
        )

    db.commit()
    return {
        "categories": db.query(Category).count(),
        "products": db.query(Product).count(),
        "newly_inserted_products": inserted_count,
        "users": db.query(User).count(),
        "admins": db.query(Admin).count(),
        "orders": db.query(Order).count(),
    }


if __name__ == "__main__":
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        summary = seed_database(db)
        print("VELORA database seeded successfully:", summary)
    finally:
        db.close()
