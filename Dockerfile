# ============================================================
# Dockerfile cho Render / Cloud Deployment
# Base image: Python 3.11 Slim
# ============================================================
FROM python:3.11-slim

WORKDIR /app

# Cai dat ODBC Driver 18 for SQL Server tren nen Debian Bookworm
RUN apt-get update \
    && apt-get install -y --no-install-recommends \
        curl \
        gnupg2 \
        apt-transport-https \
        unixodbc \
        unixodbc-dev \
    && curl -fsSL https://packages.microsoft.com/keys/microsoft.asc | gpg --dearmor -o /usr/share/keyrings/microsoft-prod.gpg \
    && curl -fsSL https://packages.microsoft.com/config/debian/12/prod.list > /etc/apt/sources.list.d/mssql-release.list \
    && sed -i 's|deb \[|deb [signed-by=/usr/share/keyrings/microsoft-prod.gpg |' /etc/apt/sources.list.d/mssql-release.list \
    && apt-get update \
    && ACCEPT_EULA=Y apt-get install -y --no-install-recommends msodbcsql18 \
    && apt-get clean \
    && rm -rf /var/lib/apt/lists/*

# Cai dat thu vien Python
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy toan bo ma nguon vao container
COPY . .

# Port mac dinh (Render se ghi de bang bien PORT)
ENV PORT=5000
EXPOSE 5000

# Chay ung dung bang Gunicorn ho tro bien moi truong $PORT
CMD exec gunicorn --bind "0.0.0.0:${PORT}" --workers 2 --timeout 120 app:app
