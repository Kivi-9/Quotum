# conftest.py — pytest configuration for Quotum E2E tests

def pytest_collection_modifyitems(items):
    """Ensure tests run in definition order (TC-01 → TC-13)."""
    items.sort(key=lambda x: x.name)
