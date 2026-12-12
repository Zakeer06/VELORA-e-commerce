import os
import sys
from pathlib import Path
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

BACKEND_DIR = Path(__file__).resolve().parents[1]
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

TEST_DB_PATH = BACKEND_DIR / "test_velora.db"
os.environ["DATABASE_URL_OVERRIDE"] = f"sqlite:///{TEST_DB_PATH.as_posix()}"

from app.database.session import Base, engine as app_engine, get_db  # noqa: E402
from app.main import app  # noqa: E402
from seed import seed_database  # noqa: E402

engine = create_engine(os.environ["DATABASE_URL_OVERRIDE"], connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def override_get_db():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()


app.dependency_overrides[get_db] = override_get_db


@pytest.fixture(scope="module", autouse=True)
def setup_database():
    if TEST_DB_PATH.exists():
        TEST_DB_PATH.unlink()
    Base.metadata.create_all(bind=engine)
    db = TestingSessionLocal()
    seed_database(db)
    db.close()
    yield
    engine.dispose()
    app_engine.dispose()
    if TEST_DB_PATH.exists():
        try:
            TEST_DB_PATH.unlink()
        except PermissionError:
            pass


client = TestClient(app)


def test_health_and_catalog():
    res = client.get("/api/health")
    assert res.status_code == 200
    assert res.json()["service"] == "velora-api"

    cats = client.get("/api/categories")
    assert cats.status_code == 200
    assert len(cats.json()) == 6

    prods = client.get("/api/products?sort_by=popular&page=1&limit=48")
    assert prods.status_code == 200
    data = prods.json()
    assert data["total"] == 38
    assert data["page"] == 1
    assert data["limit"] == 48
    assert len(data["items"]) == 38
    first = data["items"][0]
    assert first["image_url"]
    assert isinstance(first["gallery_images"], list)
    assert first["category_name"]


def test_product_search_filter_sort_and_detail():
    res = client.get("/api/products?search=Cashmere&category=womens-fashion&sort_by=price_asc")
    assert res.status_code == 200
    items = res.json()["items"]
    assert len(items) >= 1
    assert float(items[0]["effective_price"]) <= float(items[-1]["effective_price"])

    # Verify new_arrival and category filters
    new_res = client.get("/api/products?new_arrival=true")
    assert new_res.status_code == 200
    assert new_res.json()["total"] >= 15

    mens_res = client.get("/api/products?category=mens-fashion")
    assert mens_res.status_code == 200
    assert mens_res.json()["total"] == 12

    leather_res = client.get("/api/products?category=leather-goods")
    assert leather_res.status_code == 200
    assert leather_res.json()["total"] == 7

    detail = client.get(f"/api/products/{items[0]['slug']}")
    assert detail.status_code == 200
    assert detail.json()["product"]["slug"] == items[0]["slug"]
    assert len(detail.json()["related_products"]) == 4


def test_user_auth_cart_checkout_and_orders():
    # Register new customer
    reg = client.post(
        "/api/auth/register",
        json={
            "full_name": "Julian Mercer",
            "email": "julian@example.com",
            "password": "Password123!",
            "phone": "+1 212 555 0100",
        },
    )
    assert reg.status_code == 201
    token = reg.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # Profile fetch & update
    me = client.get("/api/auth/me", headers=headers)
    assert me.status_code == 200
    assert me.json()["email"] == "julian@example.com"

    # Add product to cart
    products = client.get("/api/products").json()["items"]
    p1 = products[0]
    add_res = client.post(
        "/api/cart/items",
        headers=headers,
        json={"product_id": p1["id"], "quantity": 2, "selected_size": "M", "selected_color": "Ivory"},
    )
    assert add_res.status_code == 201
    cart = add_res.json()
    assert cart["item_count"] == 2
    item_id = cart["items"][0]["id"]

    # Update quantity
    upd_res = client.put(f"/api/cart/items/{item_id}", headers=headers, json={"quantity": 1})
    assert upd_res.status_code == 200
    assert upd_res.json()["item_count"] == 1

    # Checkout
    checkout_res = client.post(
        "/api/orders/checkout",
        headers=headers,
        json={
            "shipping_details": {
                "recipient_name": "Julian Mercer",
                "phone": "+1 212 555 0100",
                "address_line1": "88 Crosby Street",
                "city": "New York",
                "state": "NY",
                "postal_code": "10012",
                "country": "United States",
            },
            "save_address": True,
            "payment_method": "card",
        },
    )
    assert checkout_res.status_code == 201
    order = checkout_res.json()
    assert order["status"] == "confirmed"
    assert order["payment"]["payment_status"] == "paid"

    # Cart should now be empty
    empty_cart = client.get("/api/cart", headers=headers).json()
    assert empty_cart["item_count"] == 0

    # My Orders should list the order
    my_orders = client.get("/api/orders", headers=headers).json()
    assert len(my_orders) == 1
    assert my_orders[0]["order_number"] == order["order_number"]


def test_admin_operations():
    # Admin login
    login = client.post(
        "/api/auth/admin/login",
        json={"email": "admin@velora.com", "password": "Admin@123"},
    )
    assert login.status_code == 200
    admin_token = login.json()["access_token"]
    headers = {"Authorization": f"Bearer {admin_token}"}

    # Overview
    overview = client.get("/api/admin/overview", headers=headers)
    assert overview.status_code == 200
    assert overview.json()["total_orders"] >= 2

    # Create category & product
    cat_res = client.post(
        "/api/admin/categories",
        headers=headers,
        json={"name": "Denim Atelier", "description": "Selvedge Japanese denim"},
    )
    assert cat_res.status_code == 201
    cat_id = cat_res.json()["id"]

    prod_res = client.post(
        "/api/admin/products",
        headers=headers,
        json={
            "category_id": cat_id,
            "name": "Kyoto Raw Selvedge Trousers",
            "sku": "VLR-DNM-001",
            "description": "Tailored Japanese selvedge denim with clean architectural cut.",
            "price": "260.00",
            "stock_quantity": 10,
            "image_url": "/images/prod-charcoal-trousers.jpg",
        },
    )
    assert prod_res.status_code == 201
    prod_id = prod_res.json()["id"]

    # Update & delete product
    upd = client.put(f"/api/admin/products/{prod_id}", headers=headers, json={"stock_quantity": 25})
    assert upd.status_code == 200
    assert upd.json()["stock_quantity"] == 25

    del_p = client.delete(f"/api/admin/products/{prod_id}", headers=headers)
    assert del_p.status_code == 204

    del_c = client.delete(f"/api/admin/categories/{cat_id}", headers=headers)
    assert del_c.status_code == 204


def test_newsletter():
    res = client.post("/api/newsletter/subscribe", json={"email": "editorial@velora.com"})
    assert res.status_code == 201
    assert "VELORA" in res.json()["message"]
