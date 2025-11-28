# Docker Desktop MCP Server

MCP server that exposes Docker Desktop functionality as tools for AI integration.

## Features

- List Docker containers (running and stopped)
- List Docker images
- Start, stop, and restart containers
- Get container logs
- Build Docker images
- List Docker Desktop extensions
- Get Docker system information

## Requirements

- Python 3.12+
- Docker Desktop installed and running
- Access to Docker socket (usually `/var/run/docker.sock`)

## Installation

```bash
pip install -r requirements.txt
```

## Usage

### Standalone

```bash
python server.py
```

### Docker

```bash
docker-compose up
```

Make sure Docker socket is accessible:
```bash
# Linux/Mac
-v /var/run/docker.sock:/var/run/docker.sock

# Windows
# Docker Desktop handles socket sharing automatically
```

## Environment Variables

- `DOCKER_PATH`: Path to docker command (default: `docker`)
- `TRANSPORT`: Transport type - `stdio` (default) or `sse`
- `PORT`: Port for SSE transport (default: `8080`)

## Testing

```bash
python test-server.py
```

This will verify that the server initializes correctly.

## MCP Tools

All tools return JSON responses. Available tools:

- `list_containers` - List containers with metadata
- `list_images` - List Docker images
- `start_container` - Start a stopped container
- `stop_container` - Stop a running container
- `restart_container` - Restart a container
- `get_container_logs` - Get container logs
- `list_extensions` - List Docker Desktop extensions
- `docker_info` - Get Docker system information
- `build_image` - Build a Docker image from Dockerfile

## Notes

- This server requires Docker Desktop to be installed and running
- On Linux/Mac, Docker socket must be accessible
- The server uses stdio transport by default for AI integration
- All Docker commands are executed asynchronously

