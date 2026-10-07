# NovaTrend SQLite database

The application creates `data/storefront.sqlite` on the first storefront request. The schema and initial seed data are defined in `lib/catalog.ts`. SQLite foreign key enforcement is enabled when the application opens the database.

## Entity relationship diagram

```mermaid
erDiagram
    categories ||..o{ products : groups
    products ||--o{ collections : appears_in

    categories {
        TEXT slug PK
        TEXT name
        TEXT image_url
        TEXT image_alt
        INTEGER display_order
    }

    products {
        TEXT id PK
        TEXT name
        TEXT category_slug FK
        INTEGER price_cents
        INTEGER compare_at_cents "nullable"
        TEXT image_url
        TEXT image_alt
        TEXT detail_image_url "nullable"
        TEXT detail_image_alt "nullable"
        REAL rating
        INTEGER review_count
        TEXT badge
        INTEGER stock
        INTEGER max_per_order
        TEXT short_description
        TEXT description
        TEXT finish
        TEXT highlights_json
        INTEGER display_order
    }

    collections {
        TEXT product_id PK, FK
        TEXT collection PK
        INTEGER display_order
    }

    storefront_content {
        TEXT key PK
        TEXT value_json
    }
```

## Tables and keys

| Table | Primary key | Foreign key | Purpose |
| --- | --- | --- | --- |
| `categories` | `slug` | — | Category names, images, and display order. |
| `products` | `id` | `category_slug → categories.slug` | Product catalog, price in US cents, stock, ratings, images, and detail copy. |
| `collections` | (`product_id`, `collection`) | `product_id → products.id` | Membership and order of `new-arrivals`, `best-sellers`, and `sale` collections. |
| `storefront_content` | `key` | — | JSON content for `announcements`, `hero`, `promotions`, and `services`. |

Each product belongs to exactly one category. A category may contain zero or more products. A product may appear in zero or more collections; each collection row belongs to exactly one product. The dashed category relationship is non-identifying because `category_slug` is not part of the product primary key. The solid collection relationship is identifying because `product_id` is part of its composite primary key.

`compare_at_cents`, `detail_image_url`, and `detail_image_alt` can be `NULL`. `highlights_json` and `value_json` are stored as JSON text. Product IDs and category slugs are used by the catalog API. Cart and favorites are still proposed in the OpenAPI contract and have no SQLite tables yet.
