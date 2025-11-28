"""
Docker Desktop MCP Server
Exposes Docker Desktop functionality as MCP tools for AI integration

This server provides tools for:
- Listing Docker containers and images
- Managing Docker containers (start, stop, restart)
- Creating and managing Docker extensions
- Building Docker images
- Listing Docker extensions
"""

from mcp.server.fastmcp import FastMCP, Context
from contextlib import asynccontextmanager
from collections.abc import AsyncIterator
from dataclasses import dataclass
import asyncio
import json
import os
import subprocess
import platform
from typing import Optional, List, Dict, Any
import logging

# Setup logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# ============================================
# STEP 1: Define Context (Application State)
# ============================================
@dataclass
class AppContext:
    """Holds persistent resources for the MCP server."""
    docker_path: str
    platform: str
    initialized: bool = False

# ============================================
# STEP 2: Implement Lifespan Management
# ============================================
@asynccontextmanager
async def app_lifespan(server: FastMCP) -> AsyncIterator[AppContext]:
    """
    CRITICAL: Manages resource lifecycle.
    - Initializes Docker connection ONCE when server starts
    - Cleans up resources when server stops
    """
    logger.info("🐳 Initializing Docker Desktop MCP Server...")
    
    # Detect platform and Docker path
    current_platform = platform.system().lower()
    docker_path = os.getenv("DOCKER_PATH", "docker")
    
    # Verify Docker is available
    try:
        result = await asyncio.create_subprocess_exec(
            docker_path, "version",
            stdout=asyncio.subprocess.PIPE,
            stderr=asyncio.subprocess.PIPE
        )
        stdout, stderr = await result.communicate()
        
        if result.returncode != 0:
            logger.warning(f"⚠️ Docker not available: {stderr.decode()}")
        else:
            logger.info("✅ Docker Desktop is available")
    except Exception as e:
        logger.warning(f"⚠️ Could not verify Docker: {e}")
    
    config = {
        "docker_path": docker_path,
        "platform": current_platform
    }
    
    try:
        # Yield context available to all tools
        yield AppContext(
            docker_path=docker_path,
            platform=current_platform,
            initialized=True
        )
    finally:
        # CRITICAL: Clean up resources
        logger.info("🛑 Shutting down Docker Desktop MCP Server...")

# ============================================
# STEP 3: Initialize MCP Server
# ============================================
mcp = FastMCP(
    "docker-desktop",
    instructions="MCP server exposing Docker Desktop functionality (containers, images, extensions) as tools for AI integration",
    lifespan=app_lifespan
)

# ============================================
# STEP 4: Helper Functions
# ============================================
async def run_docker_command(ctx: Context, args: List[str], capture_output: bool = True) -> Dict[str, Any]:
    """Execute Docker command and return result."""
    try:
        # Get docker path from lifespan context
        if ctx and hasattr(ctx, 'request_context') and hasattr(ctx.request_context, 'lifespan_context'):
            docker_path = ctx.request_context.lifespan_context.docker_path
        else:
            docker_path = os.getenv("DOCKER_PATH", "docker")
        
        full_command = [docker_path] + args
        
        logger.info(f"Running: {' '.join(full_command)}")
        
        process = await asyncio.create_subprocess_exec(
            *full_command,
            stdout=asyncio.subprocess.PIPE,
            stderr=asyncio.subprocess.PIPE
        )
        
        stdout, stderr = await process.communicate()
        
        return {
            "success": process.returncode == 0,
            "stdout": stdout.decode('utf-8') if capture_output else "",
            "stderr": stderr.decode('utf-8'),
            "returncode": process.returncode
        }
    except Exception as e:
        logger.error(f"Error running Docker command: {e}")
        return {
            "success": False,
            "error": str(e),
            "stdout": "",
            "stderr": str(e),
            "returncode": 1
        }

# ============================================
# STEP 5: Define MCP Tools
# ============================================

@mcp.tool()
async def list_containers(ctx: Context, all_containers: bool = False) -> str:
    """List Docker containers.
    
    Retrieves all running containers (or all containers including stopped) from Docker Desktop.
    
    Args:
        ctx: Server context (automatically provided)
        all_containers: Include stopped containers (default: False)
        
    Returns:
        JSON list of containers with IDs, names, status, images, and ports
    """
    try:
        args = ["ps", "--format", "json"]
        if all_containers:
            args.append("-a")
        
        result = await run_docker_command(ctx, args)
        
        if not result["success"]:
            return json.dumps({
                "success": False,
                "error": result["stderr"],
                "containers": []
            }, indent=2)
        
        # Parse JSON lines output
        containers = []
        for line in result["stdout"].strip().split('\n'):
            if line.strip():
                try:
                    containers.append(json.loads(line))
                except json.JSONDecodeError:
                    continue
        
        return json.dumps({
            "success": True,
            "count": len(containers),
            "containers": containers
        }, indent=2)
    except Exception as e:
        return json.dumps({
            "success": False,
            "error": str(e),
            "containers": []
        }, indent=2)

@mcp.tool()
async def list_images(ctx: Context) -> str:
    """List Docker images.
    
    Retrieves all Docker images available on the system.
    
    Args:
        ctx: Server context (automatically provided)
        
    Returns:
        JSON list of images with repository, tag, image ID, created date, and size
    """
    try:
        args = ["images", "--format", "json"]
        result = await run_docker_command(ctx, args)
        
        if not result["success"]:
            return json.dumps({
                "success": False,
                "error": result["stderr"],
                "images": []
            }, indent=2)
        
        # Parse JSON lines output
        images = []
        for line in result["stdout"].strip().split('\n'):
            if line.strip():
                try:
                    images.append(json.loads(line))
                except json.JSONDecodeError:
                    continue
        
        return json.dumps({
            "success": True,
            "count": len(images),
            "images": images
        }, indent=2)
    except Exception as e:
        return json.dumps({
            "success": False,
            "error": str(e),
            "images": []
        }, indent=2)

@mcp.tool()
async def start_container(ctx: Context, container_name_or_id: str) -> str:
    """Start a Docker container.
    
    Starts a stopped Docker container by name or ID.
    
    Args:
        ctx: Server context (automatically provided)
        container_name_or_id: Container name or ID to start
        
    Returns:
        JSON result indicating success or failure
    """
    try:
        args = ["start", container_name_or_id]
        result = await run_docker_command(ctx, args)
        
        return json.dumps({
            "success": result["success"],
            "container": container_name_or_id,
            "message": f"Container '{container_name_or_id}' started successfully" if result["success"] else f"Failed to start: {result['stderr']}",
            "error": result["stderr"] if not result["success"] else None
        }, indent=2)
    except Exception as e:
        return json.dumps({
            "success": False,
            "error": str(e)
        }, indent=2)

@mcp.tool()
async def stop_container(ctx: Context, container_name_or_id: str) -> str:
    """Stop a Docker container.
    
    Stops a running Docker container by name or ID.
    
    Args:
        ctx: Server context (automatically provided)
        container_name_or_id: Container name or ID to stop
        
    Returns:
        JSON result indicating success or failure
    """
    try:
        args = ["stop", container_name_or_id]
        result = await run_docker_command(ctx, args)
        
        return json.dumps({
            "success": result["success"],
            "container": container_name_or_id,
            "message": f"Container '{container_name_or_id}' stopped successfully" if result["success"] else f"Failed to stop: {result['stderr']}",
            "error": result["stderr"] if not result["success"] else None
        }, indent=2)
    except Exception as e:
        return json.dumps({
            "success": False,
            "error": str(e)
        }, indent=2)

@mcp.tool()
async def restart_container(ctx: Context, container_name_or_id: str) -> str:
    """Restart a Docker container.
    
    Restarts a Docker container by name or ID.
    
    Args:
        ctx: Server context (automatically provided)
        container_name_or_id: Container name or ID to restart
        
    Returns:
        JSON result indicating success or failure
    """
    try:
        args = ["restart", container_name_or_id]
        result = await run_docker_command(ctx, args)
        
        return json.dumps({
            "success": result["success"],
            "container": container_name_or_id,
            "message": f"Container '{container_name_or_id}' restarted successfully" if result["success"] else f"Failed to restart: {result['stderr']}",
            "error": result["stderr"] if not result["success"] else None
        }, indent=2)
    except Exception as e:
        return json.dumps({
            "success": False,
            "error": str(e)
        }, indent=2)

@mcp.tool()
async def get_container_logs(ctx: Context, container_name_or_id: str, tail: int = 100, follow: bool = False) -> str:
    """Get Docker container logs.
    
    Retrieves logs from a Docker container. Note: follow mode returns recent logs only.
    
    Args:
        ctx: Server context (automatically provided)
        container_name_or_id: Container name or ID
        tail: Number of lines to show from the end (default: 100)
        follow: Follow log output (default: False, limited to recent logs)
        
    Returns:
        JSON result with container logs
    """
    try:
        args = ["logs", "--tail", str(tail)]
        if follow:
            args.append("--follow")
        args.append(container_name_or_id)
        
        result = await run_docker_command(ctx, args)
        
        return json.dumps({
            "success": result["success"],
            "container": container_name_or_id,
            "logs": result["stdout"] if result["success"] else "",
            "error": result["stderr"] if not result["success"] else None
        }, indent=2)
    except Exception as e:
        return json.dumps({
            "success": False,
            "error": str(e)
        }, indent=2)

@mcp.tool()
async def list_extensions(ctx: Context) -> str:
    """List Docker Desktop extensions.
    
    Retrieves all installed Docker Desktop extensions.
    
    Args:
        ctx: Server context (automatically provided)
        
    Returns:
        JSON list of Docker Desktop extensions
    """
    try:
        args = ["extension", "ls", "--format", "json"]
        result = await run_docker_command(ctx, args)
        
        if not result["success"]:
            return json.dumps({
                "success": False,
                "error": result["stderr"],
                "extensions": []
            }, indent=2)
        
        # Parse JSON lines output
        extensions = []
        for line in result["stdout"].strip().split('\n'):
            if line.strip():
                try:
                    extensions.append(json.loads(line))
                except json.JSONDecodeError:
                    continue
        
        return json.dumps({
            "success": True,
            "count": len(extensions),
            "extensions": extensions
        }, indent=2)
    except Exception as e:
        return json.dumps({
            "success": False,
            "error": str(e),
            "extensions": []
        }, indent=2)

@mcp.tool()
async def docker_info(ctx: Context) -> str:
    """Get Docker system information.
    
    Retrieves detailed information about Docker installation and system.
    
    Args:
        ctx: Server context (automatically provided)
        
    Returns:
        JSON result with Docker system information
    """
    try:
        args = ["info", "--format", "json"]
        result = await run_docker_command(ctx, args)
        
        if not result["success"]:
            return json.dumps({
                "success": False,
                "error": result["stderr"]
            }, indent=2)
        
        try:
            info = json.loads(result["stdout"])
            return json.dumps({
                "success": True,
                "info": info
            }, indent=2)
        except json.JSONDecodeError:
            return json.dumps({
                "success": True,
                "info": {"raw": result["stdout"]}
            }, indent=2)
    except Exception as e:
        return json.dumps({
            "success": False,
            "error": str(e)
        }, indent=2)

@mcp.tool()
async def build_image(ctx: Context, dockerfile_path: str, image_name: str, tag: str = "latest") -> str:
    """Build a Docker image.
    
    Builds a Docker image from a Dockerfile.
    
    Args:
        ctx: Server context (automatically provided)
        dockerfile_path: Path to directory containing Dockerfile
        image_name: Name for the Docker image
        tag: Tag for the image (default: "latest")
        
    Returns:
        JSON result indicating success or failure
    """
    try:
        full_image_name = f"{image_name}:{tag}"
        args = ["build", "-t", full_image_name, dockerfile_path]
        result = await run_docker_command(ctx, args, capture_output=False)
        
        return json.dumps({
            "success": result["success"],
            "image": full_image_name,
            "message": f"Image '{full_image_name}' built successfully" if result["success"] else f"Build failed: {result['stderr']}",
            "error": result["stderr"] if not result["success"] else None
        }, indent=2)
    except Exception as e:
        return json.dumps({
            "success": False,
            "error": str(e)
        }, indent=2)

# ============================================
# STEP 6: Main Entry Point
# ============================================
async def main():
    """Run the MCP server using stdio transport (for AI integration)."""
    logger.info("🚀 Starting Docker Desktop MCP Server...")
    await mcp.run_stdio_async()

if __name__ == "__main__":
    asyncio.run(main())

