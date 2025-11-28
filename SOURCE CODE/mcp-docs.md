# MCP (Model Context Protocol) Documentation

## 📁 Directory Context
**Root**: `C:\Users\lazar\Downloads\Everything AI\Github\JARVIS-ETERNITY`  
**Status**: Complete MCP configuration and integration guide

---

## 🔌 MCP Overview

The **Model Context Protocol (MCP)** is a standardized protocol that enables AI assistants to securely access external tools, data sources, and services. MCP servers expose capabilities through a unified interface.

### Key Concepts

- **MCP Client**: The application (Cursor, Claude Desktop, etc.) that uses MCP servers
- **MCP Server**: A service that exposes tools, resources, and prompts
- **Tools**: Functions that can be called by the AI assistant
- **Resources**: Data sources that can be accessed
- **Prompts**: Pre-defined prompt templates

---

## 🏗️ MCP Server Types

### 1. Python-based MCP Servers

Python MCP servers run directly on the host system using Python and FastMCP.

#### Configuration Format

```json
{
  "mcpServers": {
    "server-name": {
      "command": "python",
      "args": [
        "C:\\full\\path\\to\\server.py"
      ],
      "env": {
        "ENV_VAR": "value"
      }
    }
  }
}
```

#### Examples

- **Docker Desktop MCP**: `mcp-servers/docker-desktop/server.py`
- **Date-Time MCP**: `mcp-servers/date-time/server.py`
- **Gmail MCP**: `mcp-servers/hempstar-gmail/server.py`

### 2. Docker-based MCP Servers

Docker MCP servers run inside Docker containers, providing isolation and reproducibility.

#### Configuration Format

```json
{
  "mcpServers": {
    "server-name": {
      "command": "docker",
      "args": [
        "run",
        "-i",
        "--rm",
        "docker-image-name"
      ]
    }
  }
}
```

#### Examples

- **YouTube Transcript MCP**: `mcp/youtube-transcript`
- **Other Docker MCP servers** from MCP registry

### 3. Node.js-based MCP Servers

Node.js MCP servers use npm/npx to run.

#### Configuration Format

```json
{
  "mcpServers": {
    "server-name": {
      "command": "npx",
      "args": [
        "@package/mcp-server"
      ],
      "env": {
        "API_KEY": "value"
      }
    }
  }
}
```

#### Examples

- **Cartesia MCP**: `@cartesia/mcp-server`
- **Filesystem MCP**: `@modelcontextprotocol/server-filesystem`

---

## 📍 Cursor MCP Configuration Location

### Windows Configuration Path

```
%APPDATA%\Cursor\User\globalStorage\mcp.json
```

Full path example:
```
C:\Users\lazar\AppData\Roaming\Cursor\User\globalStorage\mcp.json
```

### Configuration File Format

```json
{
  "mcpServers": {
    "server-1": {
      "command": "...",
      "args": [...],
      "env": {...}
    },
    "server-2": {
      "command": "...",
      "args": [...]
    }
  }
}
```

---

## 🔧 Complete MCP Server Configuration

### All Available MCP Servers

Here's the complete configuration for all MCP servers in this project:

```json
{
  "mcpServers": {
    "docker-desktop": {
      "command": "python",
      "args": [
        "C:\\Users\\lazar\\Downloads\\Everything AI\\Github\\JARVIS-ETERNITY\\mcp-servers\\docker-desktop\\server.py"
      ],
      "env": {
        "DOCKER_PATH": "docker"
      }
    },
    "date-time": {
      "command": "python",
      "args": [
        "C:\\Users\\lazar\\Downloads\\Everything AI\\Github\\JARVIS-ETERNITY\\mcp-servers\\date-time\\server.py"
      ]
    },
    "gmail": {
      "command": "python",
      "args": [
        "C:\\Users\\lazar\\Downloads\\Everything AI\\Github\\JARVIS-ETERNITY\\mcp-servers\\hempstar-gmail\\server.py"
      ]
    },
    "google-home": {
      "command": "python",
      "args": [
        "C:\\Users\\lazar\\Downloads\\Everything AI\\Github\\JARVIS-ETERNITY\\mcp-servers\\google-home\\server.py"
      ],
      "env": {
        "GOOGLE_CLIENT_ID": "${GOOGLE_CLIENT_ID}",
        "GOOGLE_CLIENT_SECRET": "${GOOGLE_CLIENT_SECRET}"
      }
    },
    "yahoo-fantasy": {
      "command": "python",
      "args": [
        "C:\\Users\\lazar\\Downloads\\Everything AI\\Github\\JARVIS-ETERNITY\\mcp-servers\\yahoo-fantasy\\server.py"
      ]
    },
    "weather": {
      "command": "python",
      "args": [
        "C:\\Users\\lazar\\Downloads\\Everything AI\\Github\\JARVIS-ETERNITY\\mcp-servers\\weather\\server.py"
      ]
    },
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

---

## 🐳 Docker MCP Server Setup

### YouTube Transcript MCP (Docker)

#### Configuration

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

#### Setup Steps

1. **Pull Docker Image**:
   ```bash
   docker pull mcp/youtube-transcript
   ```

2. **Verify Docker**:
   ```bash
   docker ps
   ```

3. **Add to Cursor Config**: Copy configuration above to Cursor MCP settings

4. **Restart Cursor**: Completely restart Cursor IDE

5. **Test**: Try "Get transcript from YouTube video [URL]"

#### Docker Arguments Explained

- **`run`**: Docker command to run a container
- **`-i`**: Interactive mode (keeps STDIN open for MCP communication)
- **`--rm`**: Automatically remove container when it exits
- **`mcp/youtube-transcript`**: Docker image name

---

## 🔍 MCP Server Discovery

### List Available MCP Servers

Use the Docker Desktop MCP tool to discover remote MCP servers:

```json
{
  "tool": "mcp_MCP_DOCKER_ListRemoteMCPServers",
  "arguments": {
    "query": ""
  }
}
```

### Available Remote MCP Servers

The Docker Desktop MCP server provides access to many remote MCP servers including:

- Browser automation tools
- Python analysis tools
- GitHub integration
- Security scanning
- Test coverage analysis
- And many more...

---

## ✅ Verification Checklist

### Before Using MCP Servers

- [ ] Docker Desktop installed and running (for Docker MCP servers)
- [ ] Python 3.x installed (for Python MCP servers)
- [ ] Node.js installed (for Node.js MCP servers)
- [ ] Required dependencies installed
- [ ] Configuration added to Cursor MCP settings
- [ ] Cursor restarted after configuration changes
- [ ] MCP servers accessible in Cursor

### Testing MCP Servers

1. **Check Server Status**: Look for MCP server indicators in Cursor
2. **List Available Tools**: Tools should appear in function list
3. **Test Tool Call**: Try using a tool through natural language
4. **Verify Results**: Confirm tool returns expected results

---

## 🛠️ Troubleshooting

### Common Issues

#### MCP Server Not Appearing

**Symptoms**: Server not listed in Cursor MCP settings

**Solutions**:
1. Check configuration file syntax (valid JSON)
2. Verify file paths are correct (absolute paths on Windows)
3. Restart Cursor completely
4. Check Cursor logs for errors

#### Docker MCP Server Not Working

**Symptoms**: Docker-based MCP server fails to start

**Solutions**:
1. Verify Docker Desktop is running: `docker ps`
2. Pull image manually: `docker pull mcp/youtube-transcript`
3. Test container manually: `docker run -i --rm mcp/youtube-transcript`
4. Check Docker logs for errors

#### Python MCP Server Not Working

**Symptoms**: Python-based MCP server fails to start

**Solutions**:
1. Verify Python is installed: `python --version`
2. Install dependencies: `pip install -r requirements.txt`
3. Test server manually: `python server.py`
4. Check Python path in configuration

#### Tools Not Available

**Symptoms**: MCP tools don't appear in Cursor

**Solutions**:
1. Verify server is running (check Cursor MCP status)
2. Restart Cursor after configuration changes
3. Check server logs for errors
4. Verify tool registration in server code

---

## 📚 Additional Resources

### MCP Documentation

- **Official MCP Docs**: https://modelcontextprotocol.io
- **MCP Specification**: https://spec.modelcontextprotocol.io
- **MCP Servers Registry**: https://github.com/modelcontextprotocol/servers

### Project-Specific Documentation

- **MCP Integration Verification**: `MCP-INTEGRATION-VERIFICATION.md`
- **Docker Desktop MCP**: `mcp-servers/docker-desktop/README.md`
- **Docker MCP Setup**: `dOcKeR mCp.md`

### Server-Specific Guides

- **Docker Desktop MCP**: `mcp-servers/docker-desktop/CURSOR-AI-SETUP.md`
- **Date-Time MCP**: `mcp-servers/date-time/README.md`
- **Gmail MCP**: `mcp-servers/hempstar-gmail/SETUP.md`
- **Yahoo Fantasy MCP**: `mcp-servers/yahoo-fantasy/SETUP.md`

---

## 🎯 Best Practices

### Configuration Management

1. **Use Absolute Paths**: Always use full paths on Windows
2. **Environment Variables**: Use `.env` files for sensitive data
3. **Version Control**: Don't commit API keys or secrets
4. **Documentation**: Keep configuration documented

### Server Development

1. **Error Handling**: Implement comprehensive error handling
2. **Logging**: Add logging for debugging
3. **Testing**: Test servers before adding to configuration
4. **Documentation**: Document all tools and resources

### Performance

1. **Resource Usage**: Monitor memory and CPU usage
2. **Caching**: Implement caching where appropriate
3. **Connection Pooling**: Reuse connections when possible
4. **Timeout Handling**: Set appropriate timeouts

---

**Last Updated**: November 22, 2025  
**Status**: ✅ Complete  
**MCP Servers Configured**: 7+ servers
