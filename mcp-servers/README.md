# MCP Servers

This directory contains Model Context Protocol (MCP) servers for Docker integration with AI assistants.

## Available Servers

### 1. Docker Desktop MCP Server
Exposes Docker Desktop functionality as MCP tools:
- List containers and images
- Manage containers (start, stop, restart)
- Build Docker images
- List Docker extensions
- Get container logs
- Docker system information

### 2. Gmail MCP Server
Provides Gmail API functionality:
- Read and search emails
- Send emails
- Create drafts
- Manage labels
- Mark messages as read

### 3. Yahoo Fantasy Football MCP Server
Exposes Yahoo Fantasy Sports API:
- Get games and leagues
- View standings and scoreboards
- Manage rosters
- View transactions

## Quick Start

Each server can be run independently. Navigate to the server directory and follow the instructions in its README.

### Docker Desktop Server
```bash
cd docker-desktop
python server.py
```

### Gmail Server
```bash
cd gmail
# Set up environment variables first
docker-compose up
```

### Yahoo Fantasy Server
```bash
cd yahoo-fantasy
# Set up environment variables first
docker-compose up
```

## Requirements

All servers require:
- Python 3.12+
- FastMCP library
- Appropriate API credentials (for Gmail and Yahoo Fantasy)

See individual server directories for specific requirements.

## Integration

These servers are designed to work with AI assistants via the Model Context Protocol (MCP). They use stdio transport by default for local integration, but can be configured for SSE transport for remote access.

## License

These servers are standalone implementations and can be used independently.

