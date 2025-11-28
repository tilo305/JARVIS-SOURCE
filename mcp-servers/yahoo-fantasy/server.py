"""
Yahoo Fantasy Football MCP Server
Exposes Yahoo Fantasy Sports API functionality as MCP tools for AI integration

This server provides tools for:
- Getting games, leagues, teams, and players
- Viewing standings and scoreboards
- Managing rosters
- Transaction management (add/drop players)
"""

from mcp.server.fastmcp import FastMCP, Context
from contextlib import asynccontextmanager
from collections.abc import AsyncIterator
from dataclasses import dataclass
import asyncio
import json
import os
import logging
from typing import Optional, Dict, Any, List
from yahoo_oauth import OAuth2
import yahoo_fantasy_api as yfa

# Setup logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# ============================================
# STEP 1: Define Context (Application State)
# ============================================
@dataclass
class AppContext:
    """Holds persistent resources for the Yahoo Fantasy MCP server."""
    oauth: Optional[OAuth2]
    game: Optional[Any]  # yfa.Game instance
    initialized: bool = False

# ============================================
# STEP 2: Helper Functions
# ============================================

def get_oauth() -> Optional[OAuth2]:
    """
    Get or initialize Yahoo OAuth credentials.
    Uses OAuth 1.0a with consumer key and secret from environment variables.
    """
    consumer_key = os.getenv("YAHOO_CONSUMER_KEY")
    consumer_secret = os.getenv("YAHOO_CONSUMER_SECRET")
    token_file = os.getenv("YAHOO_TOKEN_FILE", "/app/token.json")
    
    if not consumer_key or not consumer_secret:
        logger.warning("⚠️ Yahoo OAuth credentials not found. Please set YAHOO_CONSUMER_KEY and YAHOO_CONSUMER_SECRET")
        return None
    
    try:
        # Create oauth2.json file for yahoo_oauth library
        # The library expects this format
        oauth_data = {
            "consumer_key": consumer_key,
            "consumer_secret": consumer_secret
        }
        
        oauth_file = "/app/oauth2.json"
        os.makedirs(os.path.dirname(oauth_file), exist_ok=True)
        
        # Only create file if it doesn't exist (to preserve existing tokens)
        if not os.path.exists(oauth_file):
            with open(oauth_file, 'w') as f:
                json.dump(oauth_data, f)
            logger.info("✅ Created oauth2.json file")
        
        # Initialize OAuth (yahoo_oauth handles token storage automatically)
        # It will prompt for authorization on first run if tokens don't exist
        oauth = OAuth2(None, None, from_file=oauth_file)
        
        logger.info("✅ Yahoo OAuth initialized successfully")
        return oauth
        
    except Exception as e:
        logger.error(f"Failed to initialize Yahoo OAuth: {e}")
        logger.error(f"Error details: {type(e).__name__}: {str(e)}")
        return None

def get_game(oauth: OAuth2, game_key: str = 'nfl') -> Optional[Any]:
    """Get Yahoo Fantasy Game instance."""
    try:
        game = yfa.Game(oauth, game_key)
        logger.info(f"✅ Yahoo Fantasy Game initialized: {game_key}")
        return game
    except Exception as e:
        logger.error(f"Failed to initialize game: {e}")
        return None

# ============================================
# STEP 3: Implement Lifespan Management
# ============================================
@asynccontextmanager
async def app_lifespan(server: FastMCP) -> AsyncIterator[AppContext]:
    """
    CRITICAL: Manages resource lifecycle.
    - Initializes Yahoo OAuth ONCE when server starts
    - Cleans up resources when server stops
    """
    logger.info("🏈 Initializing Yahoo Fantasy Football MCP Server...")
    
    # Get OAuth
    oauth = get_oauth()
    
    if not oauth:
        logger.error("❌ Failed to obtain valid Yahoo OAuth credentials")
        logger.error("Please ensure YAHOO_CONSUMER_KEY and YAHOO_CONSUMER_SECRET are set")
        game = None
    else:
        # Get game instance (default to NFL)
        game_key = os.getenv("YAHOO_GAME_KEY", "nfl")
        game = get_game(oauth, game_key)
        if game:
            logger.info(f"✅ Yahoo Fantasy Football MCP Server initialized for {game_key}")
        else:
            logger.error("❌ Failed to initialize game")
    
    try:
        # Yield context available to all tools
        yield AppContext(
            oauth=oauth,
            game=game,
            initialized=oauth is not None and game is not None
        )
    finally:
        # CRITICAL: Clean up resources
        logger.info("🛑 Shutting down Yahoo Fantasy Football MCP Server...")

# ============================================
# STEP 4: Initialize MCP Server
# ============================================
mcp = FastMCP(
    "yahoo-fantasy",
    instructions="Yahoo Fantasy Football MCP server exposing Yahoo Fantasy Sports API functionality (games, leagues, teams, players, standings, transactions) as tools for AI integration",
    lifespan=app_lifespan
)

# ============================================
# STEP 5: Define MCP Tools
# ============================================

@mcp.tool()
async def get_games(ctx: Context, game_key: str = "nfl") -> str:
    """Get available Yahoo Fantasy games.
    
    Retrieves list of fantasy games available for the authenticated user.
    
    Args:
        ctx: Server context (automatically provided)
        game_key: Game key (e.g., 'nfl', 'nba', 'nhl', 'mlb') - default: 'nfl'
        
    Returns:
        JSON list of games with IDs and metadata
    """
    try:
        if not ctx.request_context.lifespan_context.initialized:
            return json.dumps({
                "success": False,
                "error": "Yahoo Fantasy service not initialized. Check credentials."
            }, indent=2)
        
        oauth = ctx.request_context.lifespan_context.oauth
        game = get_game(oauth, game_key)
        
        if not game:
            return json.dumps({
                "success": False,
                "error": f"Failed to initialize game: {game_key}"
            }, indent=2)
        
        # Get league IDs for current year
        current_year = 2025  # Update as needed
        league_ids = game.league_ids(year=current_year)
        
        return json.dumps({
            "success": True,
            "game_key": game_key,
            "year": current_year,
            "league_count": len(league_ids),
            "league_ids": league_ids
        }, indent=2)
        
    except Exception as e:
        logger.error(f"Error getting games: {e}")
        return json.dumps({
            "success": False,
            "error": str(e)
        }, indent=2)

@mcp.tool()
async def get_leagues(ctx: Context, game_key: str = "nfl") -> str:
    """Get leagues for the authenticated user.
    
    Retrieves all fantasy leagues the user belongs to for a specific game.
    
    Args:
        ctx: Server context (automatically provided)
        game_key: Game key (e.g., 'nfl', 'nba', 'nhl', 'mlb') - default: 'nfl'
        
    Returns:
        JSON list of leagues with keys, names, and metadata
    """
    try:
        if not ctx.request_context.lifespan_context.initialized:
            return json.dumps({
                "success": False,
                "error": "Yahoo Fantasy service not initialized. Check credentials."
            }, indent=2)
        
        oauth = ctx.request_context.lifespan_context.oauth
        game = get_game(oauth, game_key)
        
        if not game:
            return json.dumps({
                "success": False,
                "error": f"Failed to initialize game: {game_key}"
            }, indent=2)
        
        # Get league IDs
        current_year = 2025
        league_ids = game.league_ids(year=current_year)
        
        # Get league details
        leagues = []
        for league_id in league_ids:
            try:
                league = yfa.League(oauth, league_id)
                league_info = league.settings()
                leagues.append({
                    "league_key": league_id,
                    "name": league_info.get("name", "Unknown"),
                    "season": league_info.get("season", current_year),
                    "num_teams": league_info.get("num_teams", 0)
                })
            except Exception as e:
                logger.warning(f"Could not get league {league_id}: {e}")
                continue
        
        return json.dumps({
            "success": True,
            "game_key": game_key,
            "count": len(leagues),
            "leagues": leagues
        }, indent=2)
        
    except Exception as e:
        logger.error(f"Error getting leagues: {e}")
        return json.dumps({
            "success": False,
            "error": str(e)
        }, indent=2)

@mcp.tool()
async def get_league_standings(ctx: Context, league_key: str) -> str:
    """Get league standings.
    
    Retrieves current standings for a fantasy league.
    
    Args:
        ctx: Server context (automatically provided)
        league_key: League key (e.g., '414.l.123456')
        
    Returns:
        JSON object with league standings
    """
    try:
        if not ctx.request_context.lifespan_context.initialized:
            return json.dumps({
                "success": False,
                "error": "Yahoo Fantasy service not initialized. Check credentials."
            }, indent=2)
        
        oauth = ctx.request_context.lifespan_context.oauth
        league = yfa.League(oauth, league_key)
        
        standings = league.standings()
        
        return json.dumps({
            "success": True,
            "league_key": league_key,
            "standings": standings
        }, indent=2)
        
    except Exception as e:
        logger.error(f"Error getting standings: {e}")
        return json.dumps({
            "success": False,
            "error": str(e)
        }, indent=2)

@mcp.tool()
async def get_league_scoreboard(ctx: Context, league_key: str, week: Optional[int] = None) -> str:
    """Get league scoreboard.
    
    Retrieves matchups and scores for a specific week (or current week if not specified).
    
    Args:
        ctx: Server context (automatically provided)
        league_key: League key (e.g., '414.l.123456')
        week: Week number (optional, defaults to current week)
        
    Returns:
        JSON object with scoreboard data
    """
    try:
        if not ctx.request_context.lifespan_context.initialized:
            return json.dumps({
                "success": False,
                "error": "Yahoo Fantasy service not initialized. Check credentials."
            }, indent=2)
        
        oauth = ctx.request_context.lifespan_context.oauth
        league = yfa.League(oauth, league_key)
        
        if week:
            scoreboard = league.scoreboard(week=week)
        else:
            scoreboard = league.scoreboard()
        
        return json.dumps({
            "success": True,
            "league_key": league_key,
            "week": week or "current",
            "scoreboard": scoreboard
        }, indent=2)
        
    except Exception as e:
        logger.error(f"Error getting scoreboard: {e}")
        return json.dumps({
            "success": False,
            "error": str(e)
        }, indent=2)

@mcp.tool()
async def get_teams(ctx: Context, league_key: str) -> str:
    """Get teams in a league.
    
    Retrieves all teams in a fantasy league.
    
    Args:
        ctx: Server context (automatically provided)
        league_key: League key (e.g., '414.l.123456')
        
    Returns:
        JSON list of teams with names, keys, and metadata
    """
    try:
        if not ctx.request_context.lifespan_context.initialized:
            return json.dumps({
                "success": False,
                "error": "Yahoo Fantasy service not initialized. Check credentials."
            }, indent=2)
        
        oauth = ctx.request_context.lifespan_context.oauth
        league = yfa.League(oauth, league_key)
        
        teams = league.teams()
        
        return json.dumps({
            "success": True,
            "league_key": league_key,
            "count": len(teams),
            "teams": teams
        }, indent=2)
        
    except Exception as e:
        logger.error(f"Error getting teams: {e}")
        return json.dumps({
            "success": False,
            "error": str(e)
        }, indent=2)

@mcp.tool()
async def get_roster(ctx: Context, league_key: str, team_key: str, week: Optional[int] = None) -> str:
    """Get team roster.
    
    Retrieves the roster for a specific team in a league.
    
    Args:
        ctx: Server context (automatically provided)
        league_key: League key (e.g., '414.l.123456')
        team_key: Team key (e.g., '414.l.123456.t.1')
        week: Week number (optional, defaults to current week)
        
    Returns:
        JSON object with roster data
    """
    try:
        if not ctx.request_context.lifespan_context.initialized:
            return json.dumps({
                "success": False,
                "error": "Yahoo Fantasy service not initialized. Check credentials."
            }, indent=2)
        
        oauth = ctx.request_context.lifespan_context.oauth
        league = yfa.League(oauth, league_key)
        
        if week:
            roster = league.roster(team_key, week=week)
        else:
            roster = league.roster(team_key)
        
        return json.dumps({
            "success": True,
            "league_key": league_key,
            "team_key": team_key,
            "week": week or "current",
            "roster": roster
        }, indent=2)
        
    except Exception as e:
        logger.error(f"Error getting roster: {e}")
        return json.dumps({
            "success": False,
            "error": str(e)
        }, indent=2)

@mcp.tool()
async def get_transactions(ctx: Context, league_key: str, transaction_type: Optional[str] = None) -> str:
    """Get league transactions.
    
    Retrieves transactions (adds, drops, trades) for a league.
    
    Args:
        ctx: Server context (automatically provided)
        league_key: League key (e.g., '414.l.123456')
        transaction_type: Filter by type ('add', 'drop', 'trade', 'commish') - optional
        
    Returns:
        JSON list of transactions
    """
    try:
        if not ctx.request_context.lifespan_context.initialized:
            return json.dumps({
                "success": False,
                "error": "Yahoo Fantasy service not initialized. Check credentials."
            }, indent=2)
        
        oauth = ctx.request_context.lifespan_context.oauth
        league = yfa.League(oauth, league_key)
        
        transactions = league.transactions(transaction_type=transaction_type) if transaction_type else league.transactions()
        
        return json.dumps({
            "success": True,
            "league_key": league_key,
            "transaction_type": transaction_type or "all",
            "count": len(transactions),
            "transactions": transactions
        }, indent=2)
        
    except Exception as e:
        logger.error(f"Error getting transactions: {e}")
        return json.dumps({
            "success": False,
            "error": str(e)
        }, indent=2)

# ============================================
# STEP 6: Main Entry Point
# ============================================
async def main():
    """Run the MCP server using stdio transport (for AI integration)."""
    logger.info("🚀 Starting Yahoo Fantasy Football MCP Server...")
    await mcp.run_stdio_async()

if __name__ == "__main__":
    asyncio.run(main())

