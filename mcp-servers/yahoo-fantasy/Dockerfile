FROM python:3.12-slim

# Set working directory
WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y \
    gcc \
    && rm -rf /var/lib/apt/lists/*

# Copy requirements first for better caching
COPY requirements.txt .

# Install Python dependencies
RUN pip install --no-cache-dir -r requirements.txt

# Copy application code
COPY server.py .

# Create directory for token storage
RUN mkdir -p /app

# Set environment variables (can be overridden)
ENV YAHOO_TOKEN_FILE=/app/token.json
ENV YAHOO_GAME_KEY=nfl
ENV PYTHONUNBUFFERED=1

# Expose port (if using SSE transport)
EXPOSE 8080

# Run the MCP server
CMD ["python", "server.py"]

