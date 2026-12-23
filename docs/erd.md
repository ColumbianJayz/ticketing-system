# Entity Relationship Diagram

```mermaid
erDiagram
    ARTISTS ||--o{ TOURS : "artist has tours"
    TOURS ||--o{ SHOWS : "tour includes shows"
    VENUES ||--o{ SHOWS : "show held at venue"
    CITIES ||--o{ VENUES : "city has venues"
    VENUES ||--o{ SEATS : "venue has seats"
    SEATS ||--o{ SHOW_SEATS : "seat per show"
    SHOWS ||--o{ SHOW_SEATS : "show has seat inventory"
    USERS ||--o{ ORDERS : "user places orders"
    ORDERS ||--|{ ORDER_ITEMS : "order contains items"
    SHOW_SEATS ||--o{ ORDER_ITEMS : "seat appears in items over time"

    USERS {
        int id PK
        string name
        string email
    }
    ARTISTS {
        int id PK
        string name
    }
    TOURS {
        int id PK
        int artist_id FK
        string name
        string genre
    }
    CITIES {
        int id PK
        string name
        string state
        string country
    }
    VENUES {
        int id PK
        int city_id FK
        string name
        string street
        string zip
    }
    SHOWS {
        int id PK
        int tour_id FK
        int venue_id FK
        timestamptz starts_at
    }
    SEATS {
        int id PK
        int venue_id FK
        string section
        string row_label
        string seat_number
        string view
    }
    SHOW_SEATS {
        int id PK
        int show_id FK
        int seat_id FK
        int price_cents
        string status "available | sold"
    }
    ORDERS {
        int id PK
        int user_id FK
        string confirmation_number
        string transaction_number
        string idempotency_key
        string status "payment_in_flight | success | failed | refund_required"
        int total_cents
        timestamptz created_at
        timestamptz updated_at
    }
    ORDER_ITEMS {
        int id PK
        int order_id FK
        int show_seat_id FK
        int price_cents
        string status "copy of order status, for the partial index"
    }
```