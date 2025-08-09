import os

API_HOST = os.getenv('API_HOST', '192.168.31.192')
API_PORT = int(os.getenv('API_PORT', 8000))
SECRET_KEY = os.getenv('SECRET_KEY', 'test')
DB_URL = os.getenv('DB_URL','sqlite:///./avito.db')