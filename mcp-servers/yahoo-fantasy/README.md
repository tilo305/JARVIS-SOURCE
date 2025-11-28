# Yahoo Fantasy Football MCP Server

MCP server that exposes Yahoo Fantasy Sports API functionality as tools for AI integration.

## Features

- Get games and leagues
- View standings and scoreboards
- Get team rosters
- View transactions (adds, drops, trades)
- Support for NFL, NBA, NHL, MLB

## Requirements

- Python 3.12+
- Yahoo Developer Account
- OAuth 1.0a credentials

## Setup

### 1. Yahoo Developer Account

1. Go to [Yahoo Developer Network](https://developer.yahoo.com/)
2. Create an application
3. Get Consumer Key and Consumer Secret
4. Note the callback URL requirements

### 2. Environment Variables

Create a `.env` file or set environment variables:

```bash
YAHOO_CONSUMER_KEY=your-consumer-key
YAHOO_CONSUMER_SECRET=your-consumer-secret
YAHOO_GAME_KEY=nfl  # Options: nfl, nba, nhl, mlb
YAHOO_TOKEN_FILE=/app/token.json
```

### 3. First-Time Authorization

On first run, the server will:
1. Open browser for OAuth authorization
2. Request permission to access Yahoo Fantasy data
3. Store tokens for future use

**Note**: The first authorization must be done interactively. Tokens will be saved for future use.

## Installation

```bash
pip install -r requirements.txt
```

## Usage

### Docker

```bash
docker-compose up
```

### Standalone

```bash
python server.py
```

## MCP Tools

- `get_games` - Get available fantasy games
- `get_leagues` - Get leagues for authenticated user
- `get_league_standings` - Get current league standings
- `get_league_scoreboard` - Get matchups and scores for a week
- `get_teams` - Get teams in a league
- `get_roster` - Get team roster for a specific week
- `get_transactions` - Get league transactions (adds, drops, trades)

## Game Keys

- `nfl` - National Football League
- `nba` - National Basketball Association
- `nhl` - National Hockey League
- `mlb` - Major League Baseball

## League Key Format

Yahoo league keys follow the format: `{game_id}.l.{league_id}`

Example: `414.l.123456` (NFL league)

## Team Key Format

Team keys follow the format: `{league_key}.t.{team_number}`

Example: `414.l.123456.t.1` (First team in league)

## Notes

- Tokens are stored locally and reused across sessions
- If tokens expire, re-authorization will be required
- The server uses stdio transport by default
- Transaction types: `add`, `drop`, `trade`, `commish`

## Troubleshooting

### OAuth Issues

1. Verify Consumer Key and Secret are correct
2. Check callback URL matches Yahoo app settings
3. Clear token files and re-authorize
4. Ensure you're logged into the correct Yahoo account

### API Errors

- Verify you have access to the requested league
- Check league key format is correct
- Ensure game key matches the league sport
- Check if league is currently active

### Token Storage

- Tokens stored in `/app/token.json` and `/app/oauth2.json`
- Delete these files to force re-authorization
- Make sure token directory has write permissions

