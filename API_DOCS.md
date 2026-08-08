# API Documentation

**FundsRoom Mini ERP + CRM — REST API Reference**

---

## Base URLs

| Environment | Base URL |
|-------------|----------|
| Local Development | `http://localhost:5000/api` |
| Production (Render) | `https://<your-service>.onrender.com/api` |

---

## Response Envelope

Every API response follows a consistent JSON envelope:

```json
{
  "status": "SUCCESS" | "ERROR",
  "message": "Human-readable message",
  "data": { ... }
}
```

Error responses omit `data` and include only `status` + `message`.

---

## Authentication

All protected routes require a `Bearer` token in the `Authorization` header:

```
Authorization: Bearer <jwt_token>
```

Obtain a token via `POST /api/auth/login`.

---

## Roles & Permissions Matrix

| Resource | Action | ADMIN | SALES | WAREHOUSE | ACCOUNTS |
|----------|--------|:-----:|:-----:|:---------:|:--------:|
| Auth | Register / Login / Me | ✅ | ✅ | ✅ | ✅ |
| Customers | Read (list / by ID) | ✅ | ✅ | ✅ | ✅ |
| Customers | Create / Update | ✅ | ✅ | ❌ | ❌ |
| Customers | Delete | ✅ | ❌ | ❌ | ❌ |
| Products | Read (list / by ID) | ✅ | ✅ | ✅ | ✅ |
| Products | Create / Update / Stock Adjust | ✅ | ❌ | ✅ | ❌ |
| Products | Delete | ✅ | ❌ | ❌ | ❌ |
| Stock Movements | Read | ✅ | ✅ | ✅ | ✅ |
| Stock Movements | Record | ✅ | ❌ | ✅ | ❌ |
| Challans | Read (list / by ID) | ✅ | ✅ | ✅ | ✅ |
| Challans | Create / Update | ✅ | ✅ | ❌ | ❌ |
| Challans | Confirm | ✅ | ✅ | ✅ | ❌ |
| Challans | Delete | ✅ | ❌ | ❌ | ❌ |

---

## Endpoints

---

### 🔐 Authentication

#### `POST /api/auth/register`

Register a new user account.

**Auth required:** No

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "ADMIN"
}
```

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| `name` | string | ✅ | Min 2 characters |
| `email` | string | ✅ | Valid email format |
| `password` | string | ✅ | Min 6 characters |
| `role` | string | ❌ | `ADMIN` \| `SALES` \| `WAREHOUSE` \| `ACCOUNTS`. Defaults to `SALES` |

**Success Response `201`:**
```json
{
  "status": "SUCCESS",
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": "uuid",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "ADMIN",
      "createdAt": "2026-08-08T00:00:00.000Z"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR..."
  }
}
```

**Error Responses:** `400` (validation), `409` (email already exists)

---

#### `POST /api/auth/login`

Authenticate and receive a JWT token.

**Auth required:** No

**Request Body:**
```json
{
  "email": "admin@fundsroom.com",
  "password": "admin123"
}
```

**Success Response `200`:**
```json
{
  "status": "SUCCESS",
  "message": "Logged in successfully",
  "data": {
    "user": {
      "id": "uuid",
      "name": "Admin User",
      "email": "admin@fundsroom.com",
      "role": "ADMIN",
      "createdAt": "2026-08-08T00:00:00.000Z"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR..."
  }
}
```

**Error Responses:** `400` (validation), `401` (invalid credentials)

---

#### `GET /api/auth/me`

Get the currently authenticated user's profile.

**Auth required:** Yes (any role)

**Success Response `200`:**
```json
{
  "status": "SUCCESS",
  "message": "User profile fetched successfully",
  "data": {
    "user": {
      "id": "uuid",
      "name": "Admin User",
      "email": "admin@fundsroom.com",
      "role": "ADMIN",
      "createdAt": "2026-08-08T00:00:00.000Z"
    }
  }
}
```

---

### 👥 Customers

#### `GET /api/customers`

List all customers with search, filter, and pagination.

**Auth required:** Yes (any role)

**Query Parameters:**

| Param | Type | Description |
|-------|------|-------------|
| `search` | string | Filter by name, phone, or email (partial match) |
| `status` | string | `ACTIVE` \| `INACTIVE` \| `LEAD` |
| `page` | number | Page number (default: `1`) |
| `limit` | number | Items per page (default: `10`) |

**Success Response `200`:**
```json
{
  "status": "SUCCESS",
  "message": "Customers fetched successfully",
  "data": {
    "customers": [
      {
        "id": "uuid",
        "name": "Global Tech Enterprises",
        "email": "contact@globaltech.com",
        "phone": "9876543210",
        "company": "Global Tech",
        "address": "123 Business Park",
        "city": "Mumbai",
        "state": "Maharashtra",
        "pincode": "400001",
        "gstin": "27AABCG1234F1Z5",
        "status": "ACTIVE",
        "createdAt": "2026-08-08T00:00:00.000Z",
        "updatedAt": "2026-08-08T00:00:00.000Z"
      }
    ],
    "pagination": {
      "total": 25,
      "page": 1,
      "limit": 10,
      "totalPages": 3
    }
  }
}
```

---

#### `GET /api/customers/:id`

Get a single customer by UUID.

**Auth required:** Yes (any role)

**Success Response `200`:** Returns `{ data: { customer: { ... } } }`

**Error Responses:** `400` (invalid UUID), `404` (not found)

---

#### `POST /api/customers`

Create a new customer.

**Auth required:** Yes (ADMIN, SALES)

**Request Body:**
```json
{
  "name": "Acme Corporation",
  "phone": "9876543210",
  "email": "billing@acme.com",
  "company": "Acme Corp",
  "address": "45 Industrial Area",
  "city": "Pune",
  "state": "Maharashtra",
  "pincode": "411001",
  "gstin": "27AAACA1234B1Z2",
  "status": "ACTIVE"
}
```

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| `name` | string | ✅ | Min 2 characters |
| `phone` | string | ✅ | |
| `email` | string | ❌ | Valid email; unique |
| `company` | string | ❌ | |
| `address` | string | ❌ | |
| `city` | string | ❌ | |
| `state` | string | ❌ | |
| `pincode` | string | ❌ | |
| `gstin` | string | ❌ | |
| `status` | string | ❌ | `ACTIVE` \| `INACTIVE` \| `LEAD` (default: `ACTIVE`) |

**Success Response `201`:** Returns `{ data: { customer: { ... } } }`

---

#### `PUT /api/customers/:id`

Update an existing customer (all fields optional).

**Auth required:** Yes (ADMIN, SALES)

**Request Body:** Any subset of the create fields.

**Success Response `200`:** Returns updated customer.

---

#### `DELETE /api/customers/:id`

Delete a customer.

**Auth required:** Yes (ADMIN only)

**Success Response `200`:**
```json
{ "status": "SUCCESS", "message": "Customer deleted successfully" }
```

**Error Responses:** `400` (invalid UUID), `403` (forbidden), `404` (not found)

---

### 📦 Products

#### `GET /api/products`

List all products with search, filter, and pagination.

**Auth required:** Yes (any role)

**Query Parameters:**

| Param | Type | Description |
|-------|------|-------------|
| `search` | string | Filter by name or SKU (partial match) |
| `category` | string | Filter by category |
| `status` | string | `ACTIVE` \| `INACTIVE` \| `OUT_OF_STOCK` |
| `lowStock` | boolean | `true` to return only low-stock products |
| `page` | number | Page number (default: `1`) |
| `limit` | number | Items per page (default: `10`) |

**Success Response `200`:**
```json
{
  "status": "SUCCESS",
  "data": {
    "products": [
      {
        "id": "uuid",
        "name": "Industrial Pump A3",
        "sku": "PUMP-A3-001",
        "description": "High pressure industrial pump",
        "category": "Pumps",
        "unit": "pcs",
        "price": 49999.00,
        "costPrice": 35000.00,
        "stock": 12,
        "minStockThreshold": 5,
        "status": "ACTIVE",
        "createdAt": "2026-08-08T00:00:00.000Z",
        "updatedAt": "2026-08-08T00:00:00.000Z"
      }
    ],
    "pagination": { "total": 40, "page": 1, "limit": 10, "totalPages": 4 }
  }
}
```

---

#### `GET /api/products/:id`

Get a single product by UUID.

**Auth required:** Yes (any role)

---

#### `POST /api/products`

Create a new product.

**Auth required:** Yes (ADMIN, WAREHOUSE)

**Request Body:**
```json
{
  "name": "Industrial Pump A3",
  "sku": "PUMP-A3-001",
  "description": "High pressure industrial pump",
  "category": "Pumps",
  "unit": "pcs",
  "price": 49999.00,
  "costPrice": 35000.00,
  "stock": 20,
  "minStockThreshold": 5,
  "status": "ACTIVE"
}
```

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| `name` | string | ✅ | Min 2 characters |
| `sku` | string | ✅ | Unique; min 2 characters |
| `price` | number | ✅ | Non-negative float |
| `costPrice` | number | ❌ | Non-negative float |
| `description` | string | ❌ | |
| `category` | string | ❌ | |
| `unit` | string | ❌ | Default: `"pcs"` |
| `stock` | integer | ❌ | Default: `0` |
| `minStockThreshold` | integer | ❌ | Default: `5` |
| `status` | string | ❌ | `ACTIVE` \| `INACTIVE` \| `OUT_OF_STOCK` |

---

#### `PUT /api/products/:id`

Update a product.

**Auth required:** Yes (ADMIN, WAREHOUSE)

---

#### `PATCH /api/products/:id/stock`

Directly adjust a product's stock quantity.

**Auth required:** Yes (ADMIN, WAREHOUSE)

**Request Body:**
```json
{ "quantityChange": -5 }
```

Positive value adds stock; negative value subtracts stock.

---

#### `DELETE /api/products/:id`

Delete a product.

**Auth required:** Yes (ADMIN only)

---

### 📊 Stock Movements

#### `GET /api/stock-movements`

List all stock movements with filters and pagination.

**Auth required:** Yes (any role)

**Query Parameters:**

| Param | Type | Description |
|-------|------|-------------|
| `productId` | UUID | Filter by product |
| `type` | string | `IN` \| `OUT` \| `ADJUSTMENT` |
| `startDate` | ISO date | Filter from this date |
| `endDate` | ISO date | Filter to this date |
| `page` | number | Default: `1` |
| `limit` | number | Default: `10` |

**Success Response `200`:**
```json
{
  "status": "SUCCESS",
  "data": {
    "movements": [
      {
        "id": "uuid",
        "productId": "uuid",
        "product": { "id": "uuid", "name": "Industrial Pump A3", "sku": "PUMP-A3-001" },
        "type": "IN",
        "quantity": 50,
        "previousStock": 12,
        "newStock": 62,
        "reason": "Purchase Order PO-2026-001",
        "reference": "PO-2026-001",
        "createdById": "uuid",
        "createdAt": "2026-08-08T00:00:00.000Z"
      }
    ],
    "pagination": { "total": 120, "page": 1, "limit": 10, "totalPages": 12 }
  }
}
```

---

#### `GET /api/stock-movements/product/:productId`

Get full stock movement history for a specific product (timeline).

**Auth required:** Yes (any role)

---

#### `GET /api/stock-movements/:id`

Get a single stock movement by UUID.

**Auth required:** Yes (any role)

---

#### `POST /api/stock-movements`

Record a new stock movement.

**Auth required:** Yes (ADMIN, WAREHOUSE)

**Request Body:**
```json
{
  "productId": "uuid",
  "type": "IN",
  "quantity": 100,
  "reason": "Restocking from supplier",
  "reference": "INV-2026-0045"
}
```

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| `productId` | UUID | ✅ | Must exist |
| `type` | string | ✅ | `IN` \| `OUT` \| `ADJUSTMENT` |
| `quantity` | integer | ✅ | Must be integer |
| `reason` | string | ❌ | Max 255 characters |
| `reference` | string | ❌ | Max 100 characters |

**Note:** Recording an `OUT` movement will reduce product stock. The service validates sufficient stock before allowing the movement.

**Success Response `201`:**
```json
{
  "status": "SUCCESS",
  "message": "Stock movement recorded successfully",
  "data": {
    "movement": {
      "id": "uuid",
      "type": "IN",
      "quantity": 100,
      "previousStock": 12,
      "newStock": 112,
      ...
    }
  }
}
```

---

### 🧾 Sales Challans

#### `GET /api/challans`

List all challans with filters and pagination.

**Auth required:** Yes (any role)

**Query Parameters:**

| Param | Type | Description |
|-------|------|-------------|
| `search` | string | Search by challan number or customer name |
| `customerId` | UUID | Filter by customer |
| `status` | string | `DRAFT` \| `CONFIRMED` |
| `startDate` | ISO date | Filter from this date |
| `endDate` | ISO date | Filter to this date |
| `page` | number | Default: `1` |
| `limit` | number | Default: `10` |

**Success Response `200`:**
```json
{
  "status": "SUCCESS",
  "data": {
    "challans": [
      {
        "id": "uuid",
        "challanNumber": "CH-202608-0001",
        "customerId": "uuid",
        "customer": { "id": "uuid", "name": "Global Tech Enterprises" },
        "status": "DRAFT",
        "totalAmount": 249990.00,
        "notes": "Urgent delivery requested",
        "items": [
          {
            "id": "uuid",
            "productId": "uuid",
            "productName": "Industrial Pump A3",
            "productSku": "PUMP-A3-001",
            "quantity": 5,
            "unitPrice": 49999.00,
            "total": 249995.00
          }
        ],
        "createdAt": "2026-08-08T00:00:00.000Z",
        "updatedAt": "2026-08-08T00:00:00.000Z"
      }
    ],
    "pagination": { "total": 8, "page": 1, "limit": 10, "totalPages": 1 }
  }
}
```

---

#### `GET /api/challans/:id`

Get a single challan with all line items.

**Auth required:** Yes (any role)

---

#### `POST /api/challans`

Create a new challan.

**Auth required:** Yes (ADMIN, SALES)

**Request Body:**
```json
{
  "customerId": "uuid",
  "items": [
    {
      "productId": "uuid",
      "quantity": 5,
      "unitPrice": 49999.00
    },
    {
      "productId": "uuid",
      "quantity": 2,
      "unitPrice": 12500.00
    }
  ],
  "notes": "Urgent delivery",
  "status": "DRAFT"
}
```

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| `customerId` | UUID | ✅ | Must exist |
| `items` | array | ✅ | Min 1 item |
| `items[].productId` | UUID | ✅ | Must exist |
| `items[].quantity` | integer | ✅ | Min 1 |
| `items[].unitPrice` | number | ❌ | Non-negative float. Uses product price if omitted |
| `notes` | string | ❌ | Max 500 characters |
| `status` | string | ❌ | `DRAFT` (default) \| `CONFIRMED` |

**Success Response `201`:** Returns created challan with auto-generated `challanNumber`.

---

#### `PUT /api/challans/:id`

Update a DRAFT challan.

**Auth required:** Yes (ADMIN, SALES)

**Note:** Only `DRAFT` challans can be updated. Attempting to update a `CONFIRMED` challan returns `400`.

**Request Body:** Any subset of create fields.

---

#### `POST /api/challans/:id/confirm`

Confirm a DRAFT challan, transitioning it to `CONFIRMED` and deducting stock for all line items.

**Auth required:** Yes (ADMIN, SALES, WAREHOUSE)

**Request Body:** None required.

**Success Response `200`:**
```json
{
  "status": "SUCCESS",
  "message": "Sales Challan (CH-202608-0001) successfully confirmed and stock reduced",
  "data": { "challan": { "status": "CONFIRMED", ... } }
}
```

**Error Responses:**
- `400` — Challan is not in `DRAFT` status
- `400` — Insufficient stock for one or more line items
- `404` — Challan not found

---

#### `DELETE /api/challans/:id`

Delete a DRAFT challan.

**Auth required:** Yes (ADMIN only)

**Note:** Only `DRAFT` challans can be deleted.

---

### 🏥 Health Check

#### `GET /api/health`

Check if the API server is running.

**Auth required:** No

**Success Response `200`:**
```json
{
  "status": "OK",
  "message": "Server is running smoothly"
}
```

---

## Common HTTP Status Codes

| Code | Meaning |
|------|---------|
| `200` | Success |
| `201` | Resource created |
| `400` | Bad request / validation error |
| `401` | Unauthenticated (missing or invalid token) |
| `403` | Forbidden (insufficient role) |
| `404` | Resource not found |
| `409` | Conflict (e.g. duplicate email/SKU) |
| `500` | Internal server error |

---

## Postman Collection

Import the provided `POSTMAN_COLLECTION.json` from the repo root.

### Setup Instructions
1. Import `POSTMAN_COLLECTION.json` into Postman.
2. Create an **Environment** with variable:
   - `base_url` = `http://localhost:5000/api` (local) or your Render URL
3. Run `POST {{base_url}}/auth/login` — the collection auto-saves the token to `{{token}}` via a test script.
4. All subsequent requests use `Authorization: Bearer {{token}}` automatically.

### Collection Structure
```
FundsRoom ERP API/
├── Auth/
│   ├── Register
│   ├── Login            ← sets {{token}} automatically
│   └── Get Me
├── Customers/
│   ├── List Customers
│   ├── Get Customer
│   ├── Create Customer
│   ├── Update Customer
│   └── Delete Customer
├── Products/
│   ├── List Products
│   ├── Get Product
│   ├── Create Product
│   ├── Update Product
│   ├── Adjust Stock
│   └── Delete Product
├── Stock Movements/
│   ├── List Movements
│   ├── Get Movement
│   ├── Product History
│   └── Record Movement
└── Sales Challans/
    ├── List Challans
    ├── Get Challan
    ├── Create Challan
    ├── Update Challan
    ├── Confirm Challan
    └── Delete Challan
```
