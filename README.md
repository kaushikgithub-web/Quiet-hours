# Quiet Hours Scheduler

A production-ready web application for scheduling focus sessions with intelligent email reminders. Built with Next.js (JavaScript), Supabase authentication, MongoDB data storage, and Agenda.js job scheduling.

## Features

- 🔐 **Secure Authentication** - Supabase email/password authentication
- 📅 **Smart Scheduling** - Create and manage study blocks with timezone support  
- 📧 **Proactive Reminders** - Email notifications 10 minutes before sessions
- ⏰ **Flexible Actions** - Snooze or cancel reminders via email links
- 📊 **Dashboard Analytics** - Track completed and upcoming sessions
- 🎨 **Modern UI** - Professional design with Tailwind CSS
- 🔄 **Real-time Updates** - Webhook-driven job scheduling
- 📱 **Responsive Design** - Works on all devices

## Tech Stack

- **Frontend**: Next.js 14 (JavaScript), Tailwind CSS, Headless UI
- **Authentication**: Supabase Auth
- **Database**: MongoDB Atlas
- **Job Scheduling**: Agenda.js
- **Email**: SendGrid
- **Deployment**: Vercel (frontend) + Render/Railway (scheduler)

## Quick Start

### 1. Environment Setup

Create a `.env.local` file with the following variables:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
SUPABASE_WEBHOOK_SECRET=your_webhook_secret_key

# MongoDB
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/quiethours

# SendGrid
SENDGRID_API_KEY=your_sendgrid_api_key
SENDGRID_FROM_EMAIL=no-reply@yourapp.com

# App
NEXTAUTH_URL=http://localhost:3000
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Scheduler
SCHEDULER_ENABLED=true
SCHEDULER_LOCK_TTL=300000
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Start Development

```bash
# Start Next.js development server
npm run dev

# Start scheduler in another terminal
npm run scheduler
```

## Detailed Setup Guide

### Supabase Configuration

1. **Create Supabase Project**
   - Go to [supabase.com](https://supabase.com) and create a new project
   - Go to Settings > API to get your URL and anon key
   - Go to Settings > API > Service Role Key for the service role key

2. **Configure Authentication**
   - Go to Authentication > Settings
   - Enable Email authentication
   - Disable email confirmation (optional for development)
   - Add your site URL to redirect URLs

3. **Set Up Webhooks** (Optional for production)
   - Go to Database > Webhooks
   - Create webhook for your blocks table
   - Point to: `https://yourapp.com/api/webhook/supabase`
   - Add webhook secret to environment variables

### MongoDB Atlas Setup

1. **Create Cluster**
   - Sign up at [mongodb.com/atlas](https://www.mongodb.com/atlas)
   - Create a free M0 cluster
   - Create a database user and get connection string
   - Whitelist your IP address

2. **Collections Created Automatically**
   - `users` - User profiles
   - `blocks` - Study session blocks  
   - `audit_logs` - Activity logs
   - `agendaJobs` - Scheduled jobs

### SendGrid Setup

1. **Create SendGrid Account**
   - Sign up at [sendgrid.com](https://sendgrid.com)
   - Verify your sender identity
   - Create API key with Mail Send permissions

2. **Alternative Email Providers**
   
   **Nodemailer with Gmail:**
   ```javascript
   // Replace in src/lib/email.js
   const nodemailer = require('nodemailer')
   
   const transporter = nodemailer.createTransporter({
     service: 'gmail',
     auth: {
       user: process.env.GMAIL_USER,
       pass: process.env.GMAIL_APP_PASSWORD
     }
   })
   ```

   **Resend.com:**
   ```javascript
   // Replace in src/lib/email.js
   const { Resend } = require('resend')
   const resend = new Resend(process.env.RESEND_API_KEY)
   
   await resend.emails.send({
     from: 'onboarding@resend.dev',
     to: user.email,
     subject: `Reminder: ${block.title}`,
     html: emailTemplate
   })
   ```

### Database Schema

**Users Collection:**
```javascript
{
  _id: ObjectId,
  supabaseId: String, // Supabase user ID
  email: String,
  name: String,
  timezone: String,
  createdAt: ISOString,
  updatedAt: ISOString
}
```

**Blocks Collection:**
```javascript
{
  _id: String, // Custom ID
  userId: String, // Supabase user ID
  title: String,
  startTime: ISOString,
  endTime: ISOString,
  timezone: String,
  notes: String,
  reminderOffsetMinutes: Number,
  status: String, // 'active' | 'deleted'
  createdAt: ISOString,
  updatedAt: ISOString
}
```

**Audit Logs Collection:**
```javascript
{
  _id: String,
  userId: String,
  action: String,
  details: Object,
  timestamp: ISOString
}
```

## API Endpoints

### Authentication Required Endpoints

**GET /api/blocks**
- Get user's blocks
- Headers: `Authorization: Bearer {supabase_jwt}`

**POST /api/blocks**
- Create new block
- Body: Block data
- Headers: `Authorization: Bearer {supabase_jwt}`

**PUT /api/blocks/[id]**
- Update block
- Body: Updated block data
- Headers: `Authorization: Bearer {supabase_jwt}`

**DELETE /api/blocks/[id]**
- Delete block (soft delete)
- Headers: `Authorization: Bearer {supabase_jwt}`

### Public Endpoints

**POST /api/webhook/supabase**
- Handle Supabase webhooks
- Headers: `x-supabase-signature`

**GET /api/snooze?blockId={id}&token={token}**
- Snooze reminder for 10 minutes

**GET /api/cancel?blockId={id}&token={token}**
- Cancel scheduled reminder

## Testing

```bash
# Run all tests
npm test

# Run tests in watch mode  
npm run test:watch

# Run specific test file
npm test __tests__/scheduler.test.js
```

### Test Categories

1. **Unit Tests** - Scheduler logic and utilities
2. **Integration Tests** - API routes and webhook handling
3. **Component Tests** - UI components (optional)

### Sample Test Data

```javascript
// Test block creation
const testBlock = {
  title: "Test Study Session",
  startTime: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
  endTime: new Date(Date.now() + 3 * 60 * 60 * 1000).toISOString(),
  timezone: "America/New_York",
  notes: "Focus on algorithms",
  reminderOffsetMinutes: 10
}
```

## Deployment

### Frontend Deployment (Vercel)

1. **Connect Repository**
   - Import project from GitHub to Vercel
   - Configure environment variables
   - Deploy automatically

2. **Environment Variables in Vercel**
   ```
   NEXT_PUBLIC_SUPABASE_URL
   NEXT_PUBLIC_SUPABASE_ANON_KEY
   SUPABASE_SERVICE_ROLE_KEY
   SUPABASE_WEBHOOK_SECRET
   MONGODB_URI
   SENDGRID_API_KEY
   SENDGRID_FROM_EMAIL
   NEXT_PUBLIC_APP_URL=https://yourapp.vercel.app
   ```

### Scheduler Deployment (Render/Railway)

1. **Render Deployment**
   ```bash
   # Create render.yaml
   services:
   - type: worker
     name: quiet-hours-scheduler
     env: node
     buildCommand: npm install
     startCommand: npm run scheduler
   ```

2. **Railway Deployment**
   ```bash
   # Install Railway CLI
   npm install -g @railway/cli
   
   # Deploy
   railway login
   railway new
   railway up
   ```

3. **Environment Variables for Scheduler**
   ```
   MONGODB_URI
   SENDGRID_API_KEY
   SENDGRID_FROM_EMAIL
   NEXT_PUBLIC_APP_URL=https://yourapp.vercel.app
   SCHEDULER_ENABLED=true
   ```

### Production Considerations

1. **MongoDB Indexes**
   ```javascript
   // Create indexes for better performance
   db.blocks.createIndex({ userId: 1, startTime: 1 })
   db.blocks.createIndex({ status: 1 })
   db.audit_logs.createIndex({ userId: 1, timestamp: -1 })
   ```

2. **Error Monitoring**
   - Add Sentry for error tracking
   - Set up log aggregation (LogDNA, Papertrail)
   - Monitor job queue health

3. **Scaling Considerations**
   - Redis for job queues (BullMQ alternative)
   - Database read replicas
   - CDN for static assets

## Troubleshooting

### Common Issues

1. **Scheduler Not Starting**
   ```bash
   # Check MongoDB connection
   node -e "require('./src/lib/mongodb').getDb().then(() => console.log('Connected'))"
   
   # Verify environment variables
   echo $MONGODB_URI
   ```

2. **Emails Not Sending**
   ```bash
   # Test SendGrid API key
   curl -X POST https://api.sendgrid.com/v3/mail/send \
     -H "Authorization: Bearer $SENDGRID_API_KEY" \
     -H "Content-Type: application/json"
   ```

3. **Webhook Signature Errors**
   - Verify `SUPABASE_WEBHOOK_SECRET` matches Supabase settings
   - Check webhook URL points to correct endpoint

### Debug Mode

```bash
# Enable debug logging
DEBUG=agenda:* npm run scheduler
```

## API Testing

### Postman Collection

Import the following collection for testing:

```json
{
  "info": {
    "name": "Quiet Hours Scheduler API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "item": [
    {
      "name": "Create Block",
      "request": {
        "method": "POST",
        "header": [
          {
            "key": "Authorization",
            "value": "Bearer {{supabase_jwt}}"
          },
          {
            "key": "Content-Type",
            "value": "application/json"
          }
        ],
        "body": {
          "mode": "raw",
          "raw": "{\n  \"title\": \"Morning Study\",\n  \"startTime\": \"2024-01-15T09:00:00Z\",\n  \"endTime\": \"2024-01-15T11:00:00Z\",\n  \"timezone\": \"America/New_York\",\n  \"notes\": \"Focus on algorithms\",\n  \"reminderOffsetMinutes\": 10\n}"
        },
        "url": {
          "raw": "{{base_url}}/api/blocks",
          "host": ["{{base_url}}"],
          "path": ["api", "blocks"]
        }
      }
    },
    {
      "name": "Webhook Test",
      "request": {
        "method": "POST",
        "header": [
          {
            "key": "x-supabase-signature",
            "value": "{{webhook_secret}}"
          },
          {
            "key": "Content-Type",
            "value": "application/json"
          }
        ],
        "body": {
          "mode": "raw",
          "raw": "{\n  \"type\": \"INSERT\",\n  \"table\": \"blocks\",\n  \"record\": {\n    \"_id\": \"test-123\",\n    \"userId\": \"user-456\",\n    \"title\": \"Test Block\",\n    \"startTime\": \"2024-01-15T14:00:00Z\",\n    \"reminderOffsetMinutes\": 10\n  }\n}"
        },
        "url": {
          "raw": "{{base_url}}/api/webhook/supabase",
          "host": ["{{base_url}}"],
          "path": ["api", "webhook", "supabase"]
        }
      }
    }
  ]
}
```

### cURL Examples

```bash
# Create a new block
curl -X POST http://localhost:3000/api/blocks \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Afternoon Study",
    "startTime": "2024-01-15T14:00:00Z",
    "endTime": "2024-01-15T16:00:00Z",
    "timezone": "America/New_York",
    "reminderOffsetMinutes": 10
  }'

# Test webhook
curl -X POST http://localhost:3000/api/webhook/supabase \
  -H "x-supabase-signature: your_webhook_secret" \
  -H "Content-Type: application/json" \
  -d '{
    "type": "INSERT",
    "table": "blocks",
    "record": {
      "_id": "test-block-1",
      "userId": "user-123",
      "title": "Test Session",
      "startTime": "2024-01-15T15:00:00Z",
      "reminderOffsetMinutes": 10
    }
  }'
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make changes with tests
4. Submit a pull request

## License

MIT License - see LICENSE file for details.