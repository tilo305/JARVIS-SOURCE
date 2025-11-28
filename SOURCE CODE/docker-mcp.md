# Docker MCP Server Setup Guide

## 📁 Directory Context
**Root**: `C:\Users\lazar\Downloads\Everything AI\Github\JARVIS-ETERNITY`  
**Status**: Docker-based MCP server configuration guide

---

## 🐳 Docker MCP Server Overview

Docker-based MCP servers run inside Docker containers, providing isolated, reproducible environments for MCP tools. This approach offers several advantages:

- **Isolation**: Each MCP server runs in its own container
- **Reproducibility**: Same environment across different machines
- **Easy Updates**: Pull latest image version
- **No Local Dependencies**: No need to install Python/Node.js packages locally

---

## 📋 YouTube Transcript MCP Server

### Overview

The YouTube Transcript MCP server provides tools to extract transcripts from YouTube videos. It runs as a Docker container using the `mcp/youtube-transcript` image.

### Configuration

#### Cursor MCP Configuration

Add this to your Cursor MCP settings (`.cursor/mcp.json` or via Cursor UI):

```json
{
  "mcpServers": {
    "youtube_transcript": {
      "command": "docker",
      "args": [
        "run",
        "-i",
        "--rm",
        "mcp/youtube-transcript"
      ]
    }
  }
}
```

#### Configuration Breakdown

- **`command`**: `docker` - Uses Docker CLI to run the container
- **`args`**: 
  - `run` - Docker run command
  - `-i` - Interactive mode (keeps STDIN open)
  - `--rm` - Automatically remove container when it exits
  - `mcp/youtube-transcript` - Docker image name

### Docker Image

The MCP server uses the official `mcp/youtube-transcript` Docker image from the Model Context Protocol registry.

#### Pulling the Image

Before first use, pull the Docker image:

```bash
docker pull mcp/youtube-transcript
```

#### Image Details

- **Registry**: MCP Docker Hub
- **Image**: `mcp/youtube-transcript`
- **Architecture**: Multi-platform (Linux/AMD64, Linux/ARM64)
- **Size**: ~200-500MB (depends on base image)

### Available Tools

The YouTube Transcript MCP server provides the following tools:

#### 1. Get Video Transcript
- **Tool Name**: `get_transcript`
- **Description**: Extracts transcript from a YouTube video
- **Parameters**:
  - `video_id` (string, required): YouTube video ID or URL
  - `language` (string, optional): Language code (e.g., "en", "es")
- **Returns**: Transcript text with timestamps

#### 2. List Available Languages
- **Tool Name**: `list_languages`
- **Description**: Lists available transcript languages for a video
- **Parameters**:
  - `video_id` (string, required): YouTube video ID or URL
- **Returns**: Array of available language codes

#### 3. Get Video Metadata
- **Tool Name**: `get_video_info`
- **Description**: Gets video metadata including title, description, duration
- **Parameters**:
  - `video_id` (string, required): YouTube video ID or URL
- **Returns**: Video metadata object

### Usage Examples

#### Example 1: Get Transcript from Video URL

```json
{
  "tool": "get_transcript",
  "arguments": {
    "video_id": "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    "language": "en"
  }
}
```

#### Example 2: Get Transcript from Video ID

```json
{
  "tool": "get_transcript",
  "arguments": {
    "video_id": "dQw4w9WgXcQ"
  }
}
```

#### Example 3: List Available Languages

```json
{
  "tool": "list_languages",
  "arguments": {
    "video_id": "dQw4w9WgXcQ"
  }
}
```

### Docker Requirements

#### Prerequisites

- **Docker Desktop** installed and running
- **Docker CLI** accessible in PATH
- **Network access** to pull images and access YouTube

#### Docker Desktop Status

Verify Docker is running:

```bash
# Windows PowerShell
docker ps

# Should return container list (empty is OK if no containers running)
```

#### Network Configuration

The container needs internet access to:
- Pull the image (first time only)
- Access YouTube API for transcripts

### Troubleshooting

#### Issue: Docker Image Not Found

**Error**: `Unable to find image 'mcp/youtube-transcript:latest' locally`

**Solution**:
```bash
# Pull the image manually
docker pull mcp/youtube-transcript

# Verify image exists
docker images | grep youtube-transcript
```

#### Issue: Docker Not Running

**Error**: `Cannot connect to the Docker daemon`

**Solution**:
1. Start Docker Desktop
2. Wait for Docker to fully start (whale icon in system tray)
3. Verify: `docker ps` should work without errors

#### Issue: Permission Denied

**Error**: `permission denied while trying to connect to the Docker daemon socket`

**Solution**:
- **Windows**: Ensure Docker Desktop is running with proper permissions
- **Linux**: Add user to docker group: `sudo usermod -aG docker $USER`

#### Issue: Container Exits Immediately

**Error**: Container starts and exits

**Solution**:
- Check Docker logs: `docker logs <container_id>`
- Ensure `-i` flag is in args (keeps STDIN open)
- Verify MCP protocol communication

### Advanced Configuration

#### Custom Docker Network

If you need custom networking:

```json
{
  "mcpServers": {
    "youtube_transcript": {
      "command": "docker",
      "args": [
        "run",
        "-i",
        "--rm",
        "--network",
        "host",
        "mcp/youtube-transcript"
      ]
    }
  }
}
```

#### Environment Variables

If the container needs environment variables:

```json
{
  "mcpServers": {
    "youtube_transcript": {
      "command": "docker",
      "args": [
        "run",
        "-i",
        "--rm",
        "-e",
        "API_KEY=your-key-here",
        "mcp/youtube-transcript"
      ]
    }
  }
}
```

#### Volume Mounts

For persistent data or configuration:

```json
{
  "mcpServers": {
    "youtube_transcript": {
      "command": "docker",
      "args": [
        "run",
        "-i",
        "--rm",
        "-v",
        "C:\\path\\to\\config:/config",
        "mcp/youtube-transcript"
      ]
    }
  }
}
```

### Performance Considerations

#### Container Startup Time

- First run: ~2-5 seconds (image pull + container start)
- Subsequent runs: ~1-2 seconds (container start only)

#### Resource Usage

- **Memory**: ~100-200MB per container instance
- **CPU**: Minimal (mostly I/O bound)
- **Network**: Depends on video size and transcript length

#### Optimization Tips

1. **Keep Image Cached**: Don't remove the image between uses
2. **Reuse Containers**: Use `--rm` only if you want fresh state each time
3. **Network**: Ensure stable internet connection for YouTube API access

### Security Considerations

#### Container Isolation

- Containers run in isolated environments
- No access to host filesystem by default
- Network access limited to what's explicitly configured

#### Image Trust

- Verify image source: `mcp/youtube-transcript` from official MCP registry
- Check image digest for integrity
- Review image contents if security is critical

#### Network Security

- Container only accesses YouTube API
- No outbound connections to other services
- Consider firewall rules if needed

### Integration with Other MCP Servers

The YouTube Transcript MCP server can be used alongside other MCP servers:

```json
{
  "mcpServers": {
    "youtube_transcript": {
      "command": "docker",
      "args": ["run", "-i", "--rm", "mcp/youtube-transcript"]
    },
    "docker-desktop": {
      "command": "python",
      "args": ["C:\\Users\\lazar\\Downloads\\Everything AI\\Github\\JARVIS-ETERNITY\\mcp-servers\\docker-desktop\\server.py"]
    },
    "date-time": {
      "command": "python",
      "args": ["C:\\Users\\lazar\\Downloads\\Everything AI\\Github\\JARVIS-ETERNITY\\mcp-servers\\date-time\\server.py"]
    }
  }
}
```

### Verification

#### Test Docker Access

```bash
# Test Docker is accessible
docker --version

# Test image pull
docker pull mcp/youtube-transcript

# Test container run (manual test)
docker run -i --rm mcp/youtube-transcript --help
```

#### Test MCP Connection

1. Add configuration to Cursor MCP settings
2. Restart Cursor completely
3. Check MCP server status in Cursor
4. Try using YouTube transcript tools in chat

### Next Steps

1. ✅ Pull Docker image: `docker pull mcp/youtube-transcript`
2. ✅ Add configuration to Cursor MCP settings
3. ✅ Restart Cursor
4. ✅ Test with: "Get transcript from YouTube video [URL]"
5. ✅ Verify tools are accessible in Cursor

---

**Last Updated**: November 22, 2025  
**Status**: ✅ Ready for use  
**Docker Image**: `mcp/youtube-transcript`
