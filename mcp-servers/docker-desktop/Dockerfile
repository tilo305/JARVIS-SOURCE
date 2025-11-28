FROM python:3.12-slim

# Set working directory
WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y \
    docker.io \
    && rm -rf /var/lib/apt/lists/*

# Copy requirements first for better caching
COPY requirements.txt .

# Install Python dependencies
RUN pip install --no-cache-dir -r requirements.txt

# Copy application code
COPY server.py .

# Set environment variables (can be overridden)
ENV DOCKER_PATH=docker
ENV PYTHONUNBUFFERED=1

# Expose port (if using SSE transport)
EXPOSE 8080

# Run the MCP server
CMD ["python", "server.py"]

