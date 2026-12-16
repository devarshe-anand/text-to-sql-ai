# Database design

Five tables for the online shop. Foreign keys always sit on the "many" side.

```mermaid
erDiagram
  users ||--o{ orders : places
  categories ||--o{ products : groups
  orders ||--|{ order_items : contains
  products ||--o{ order_items : "appears in"
  users {
    int id PK
    string name
    string email UK
    string phone
    string password_hash
    timestamptz created_at
  }
  categories {
    int id PK
    string name UK
    string description
  }
  products {
    int id PK
    string name
    string description
    decimal price
    int stock
    int category_id FK
    timestamptz created_at
  }
  orders {
    int id PK
    int user_id FK
    enum status
    timestamptz created_at
  }
  order_items {
    int id PK
    int order_id FK
    int product_id FK
    int quantity
    decimal unit_price
  }
```

## Delete rules

| Foreign key | Rule |
|---|---|
| products.category_id to categories | RESTRICT |
| orders.user_id to users | RESTRICT |
| order_items.order_id to orders | CASCADE |
| order_items.product_id to products | RESTRICT |

## Design notes

- `order_items.unit_price` stores the price paid at purchase time.
- No `total_amount` in `orders`: it is calculated with `SUM(quantity * unit_price)`.
- `users.password_hash` is a sensitive column and will be hidden from AI queries in Phase 5.