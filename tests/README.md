# ShelfSignal tests

From the project root, install the Python dependencies and run `python -m pytest tests/test_backend.py -v`. Build the React app first to exercise the frontend-serving integration check. The tests cover data validation, forecasts, inventory, catalog entries, API responses, and exports.

The catalog price test writes to the configured price file. Use a disposable checkout when testing with data or price edits you want to keep.
