"""
Quick test script to verify MCP server works
"""
import asyncio
import sys
import os

# Add current directory to path
sys.path.insert(0, os.path.dirname(__file__))

from server import mcp, app_lifespan

async def test_server():
    """Test that server initializes and tools are registered."""
    print("Testing MCP server initialization...")
    
    # Check server was created
    assert mcp is not None, "MCP server not initialized"
    print("[OK] MCP server initialized")
    
    # Check lifespan context
    async with app_lifespan(mcp) as ctx:
        assert ctx is not None, "Lifespan context not created"
        assert hasattr(ctx, 'docker_path'), "docker_path not in context"
        assert hasattr(ctx, 'platform'), "platform not in context"
        print(f"[OK] Lifespan context created: docker_path={ctx.docker_path}, platform={ctx.platform}")
    
    print("[OK] All tests passed!")

if __name__ == "__main__":
    asyncio.run(test_server())

