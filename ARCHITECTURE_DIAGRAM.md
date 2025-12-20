# AI Instructions Generation - System Architecture

## Component Flow Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                        USER INTERFACE                        │
│                   (agent-form.tsx - Client)                  │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  1. User enters agent name: "Interview Coach"        │  │
│  │  2. User clicks "AI Generate" button                 │  │
│  │  3. Validation: Check if agent name exists           │  │
│  │  4. Show loading toast: "Generating..."              │  │
│  └──────────────────────────────────────────────────────┘  │
│                             │                                │
│                             ▼                                │
│  ┌──────────────────────────────────────────────────────┐  │
│  │         trpc.agents.generateInstructions.mutate       │  │
│  │           Input: { agentName: "Interview Coach" }     │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                     tRPC BACKEND LAYER                       │
│              (procedures.ts - Server Side)                   │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  generateInstructions: protectedProcedure            │  │
│  │  - Validates user authentication                     │  │
│  │  - Validates input (agentName required)              │  │
│  │  - Calls Gemini utility function                     │  │
│  │  - Handles errors and returns response               │  │
│  └──────────────────────────────────────────────────────┘  │
│                             │                                │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                    GEMINI API UTILITY                        │
│                    (lib/gemini.ts)                           │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  generateAgentInstructions(agentName)                │  │
│  │                                                       │  │
│  │  1. Check if GEMINI_API_KEY is configured           │  │
│  │  2. Initialize Google Generative AI client          │  │
│  │  3. Select model: gemini-1.5-flash                  │  │
│  │  4. Create detailed prompt with agent name          │  │
│  │  5. Call Gemini API                                 │  │
│  │  6. Clean and format response                       │  │
│  │  7. Return generated instructions                   │  │
│  └──────────────────────────────────────────────────────┘  │
│                             │                                │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                   GOOGLE GEMINI API                          │
│              (External Service - Google AI)                  │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  Model: gemini-1.5-flash                             │  │
│  │  Input: Detailed prompt with agent name             │  │
│  │  Processing: AI generates contextual instructions    │  │
│  │  Output: Professional agent instructions (50-150w)   │  │
│  └──────────────────────────────────────────────────────┘  │
│                             │                                │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                     RESPONSE FLOW BACK                       │
│                                                              │
│  Generated Instructions:                                     │
│  ┌──────────────────────────────────────────────────────┐  │
│  │ "You are an expert interview coach with extensive   │  │
│  │  experience in career development..."                │  │
│  └──────────────────────────────────────────────────────┘  │
│                             │                                │
│                             ▼                                │
│                     Backend Processing                       │
│                    (Clean, validate)                         │
│                             │                                │
│                             ▼                                │
│                      tRPC Response                           │
│              { success: true, instructions }                 │
│                             │                                │
│                             ▼                                │
│                    Client Receives Data                      │
│  - Dismiss loading toast                                     │
│  - Set form field value                                      │
│  - Show success toast                                        │
│  - Instructions appear in textarea                           │
└─────────────────────────────────────────────────────────────┘
```

## Error Handling Flow

```
                    ┌─────────────────────────┐
                    │   Something Goes Wrong   │
                    └───────────┬─────────────┘
                                │
                ┌───────────────┼───────────────┐
                │               │               │
                ▼               ▼               ▼
        ┌──────────┐    ┌──────────┐    ┌──────────┐
        │ API Key  │    │  Quota   │    │ Network  │
        │  Error   │    │ Exceeded │    │  Error   │
        └────┬─────┘    └────┬─────┘    └────┬─────┘
             │               │               │
             └───────────────┼───────────────┘
                             │
                             ▼
                    ┌─────────────────┐
                    │  Error Caught   │
                    │  in try/catch   │
                    └────────┬────────┘
                             │
                             ▼
                ┌─────────────────────────┐
                │  User-Friendly Message  │
                │  Shown as Toast Error   │
                └─────────────────────────┘
```

## Data Flow Diagram

```
┌──────────┐     ┌──────────┐     ┌──────────┐     ┌──────────┐
│   User   │────▶│  React   │────▶│  tRPC    │────▶│  Gemini  │
│  Action  │     │   Form   │     │ Backend  │     │   API    │
└──────────┘     └──────────┘     └──────────┘     └──────────┘
                                                           │
┌──────────┐     ┌──────────┐     ┌──────────┐            │
│  Toast   │◀────│  Update  │◀────│ Response │◀───────────┘
│ Success  │     │   Form   │     │  Clean   │
└──────────┘     └──────────┘     └──────────┘
```

## Security Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        SECURITY LAYERS                       │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  Layer 1: Environment Variables                              │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  GEMINI_API_KEY stored in .env.local (git-ignored)   │  │
│  │  Never exposed to client-side code                   │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                              │
│  Layer 2: Authentication                                     │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  protectedProcedure - User must be authenticated     │  │
│  │  ctx.auth.user.id validated before API call         │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                              │
│  Layer 3: Input Validation                                   │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  Zod schema validates agentName                      │  │
│  │  Minimum length requirements enforced                │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                              │
│  Layer 4: Error Handling                                     │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  Try/catch blocks prevent crashes                    │  │
│  │  User-friendly error messages (no sensitive data)    │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

## API Request Example

### Request to Gemini:
```javascript
{
  model: "gemini-1.5-flash",
  prompt: `
    You are an AI assistant that helps create detailed instructions...
    
    Given an agent name: "Interview Coach"
    
    Generate clear, professional, and comprehensive instructions...
    1. Define the agent's primary role and expertise
    2. Describe how the agent should interact with users
    3. Specify the type of assistance it provides
    ...
  `
}
```

### Response from Gemini:
```javascript
{
  success: true,
  instructions: "You are an expert interview coach with extensive 
  experience in career development and talent acquisition. Your role 
  is to help users prepare for job interviews by providing tailored 
  practice questions, constructive feedback on their responses..."
}
```

## Performance Metrics

```
┌─────────────────────────────────────────────────────────────┐
│                     TYPICAL RESPONSE TIMES                   │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  User clicks "AI Generate"                    0ms           │
│          │                                                   │
│          ▼                                                   │
│  Validation & tRPC call                      50ms           │
│          │                                                   │
│          ▼                                                   │
│  Gemini API processing                    1500-3000ms       │
│          │                                                   │
│          ▼                                                   │
│  Response cleaning & formatting              20ms           │
│          │                                                   │
│          ▼                                                   │
│  UI update (form field)                      10ms           │
│          │                                                   │
│          ▼                                                   │
│  TOTAL TIME: ~2-3 seconds                                    │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

## Environment Configuration

```
┌─────────────────────────────────────────────────────────────┐
│                    .env.local Structure                      │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  # Database                                                  │
│  DATABASE_URL="postgresql://..."                             │
│                                                              │
│  # Authentication                                            │
│  BETTER_AUTH_SECRET="..."                                    │
│  BETTER_AUTH_URL="http://localhost:3000"                     │
│                                                              │
│  # OAuth Providers                                           │
│  GITHUB_CLIENT_ID="..."                                      │
│  GITHUB_CLIENT_SECRET="..."                                  │
│  GOOGLE_CLIENT_ID="..."                                      │
│  GOOGLE_CLIENT_SECRET="..."                                  │
│                                                              │
│  # AI Services                                               │
│  OPENAI_API_KEY="sk-proj-..."                                │
│  GEMINI_API_KEY="AIzaSy..."  ← NEW!                          │
│                                                              │
│  # Other Services...                                         │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

---

This architecture ensures secure, efficient, and user-friendly AI-powered instruction generation!
