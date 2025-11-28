# Gmail MCP Server

MCP server that exposes Gmail API functionality as tools for AI integration.

## Features

- Read and search emails
- Send emails
- Create drafts
- Manage labels
- Mark messages as read
- Full Gmail search syntax support

## Requirements

- Python 3.12+
- Google Cloud Project with Gmail API enabled
- OAuth 2.0 credentials

## Setup

### 1. Google Cloud Console Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing
3. Enable Gmail API
4. Create OAuth 2.0 credentials (Desktop app)
5. Download credentials JSON file

### 2. Get Refresh Token

1. Use [OAuth 2.0 Playground](https://developers.google.com/oauthplayground/)
2. Select Gmail API v1 scopes:
   - `https://www.googleapis.com/auth/gmail.readonly`
   - `https://www.googleapis.com/auth/gmail.send`
   - `https://www.googleapis.com/auth/gmail.modify`
   - `https://www.googleapis.com/auth/gmail.compose`
3. Authorize and exchange for refresh token

### 3. Environment Variables

Create a `.env` file or set environment variables:

```bash
GMAIL_USER_EMAIL=your-email@gmail.com
GMAIL_CLIENT_ID=your-client-id
GMAIL_CLIENT_SECRET=your-client-secret
GMAIL_REFRESH_TOKEN=your-refresh-token
GMAIL_TOKEN_FILE=/app/token.json
```

## Installation

```bash
pip install -r requirements.txt
```

## Usage

### Docker (Recommended)

```bash
docker-compose up
```

### Standalone

```bash
python server.py
```

## MCP Tools

- `list_messages` - List emails with optional search query
- `get_message` - Get full email content by ID
- `send_email` - Send an email
- `search_messages` - Search emails using Gmail syntax
- `get_labels` - Get all Gmail labels
- `create_draft` - Create an email draft
- `mark_as_read` - Mark message as read

## Gmail Search Examples

- `from:example@gmail.com` - Messages from sender
- `subject:meeting` - Messages with subject
- `is:unread` - Unread messages
- `has:attachment` - Messages with attachments
- `after:2024/1/1` - Messages after date

## Security Notes

- Never commit credentials or token files
- Use environment variables for sensitive data
- Token files are automatically generated and should be in `.gitignore`
- Refresh tokens expire if not used for 6 months

## Troubleshooting

### Authentication Errors

1. Verify credentials are correct
2. Check refresh token is valid
3. Ensure Gmail API is enabled in Google Cloud Console
4. Check OAuth consent screen is configured

### Token Issues

- Delete `token.json` and re-authenticate
- Verify refresh token hasn't expired
- Check file permissions on token directory

