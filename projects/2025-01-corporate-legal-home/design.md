# Legal Operations Workspace - Technical Design

**Document Version:** 1.1
**Last Updated:** January 27, 2026
**Status:** Draft

---

## Important Notice: Code Examples

**⚠️ All code examples in this document are ARCHITECTURAL PATTERNS, not final implementation code.**

- Code blocks illustrate recommended approaches and patterns
- Actual implementation will use existing infrastructure where available
- Do not copy/paste code directly - use as reference for design decisions
- Refer to "Existing Infrastructure" section for components already built

---

## Executive Summary

This document outlines the technical architecture for the Legal Operations Intelligence Workspace, a multi-platform application serving corporate legal departments and law firms. The workspace provides a unified interface for matter management, action tracking, calendar coordination, and analytics across Power Apps Model-Driven Apps, Microsoft Teams, and standalone web applications.

### Key Design Decisions

1. **Direct React implementation** (not PCF wrapper) for maximum flexibility
2. **Shared component library** architecture for code reuse across platforms
3. **BFF-only data access** - All data operations through existing srk-spe-bff-api (no direct Dataverse Web API from SPA)
4. **Azure Static Web Apps hosting** (required, not blob storage) for deployment consistency
5. **httpOnly cookie authentication** via BFF for seamless SSO across platforms
6. **Leverage existing BFF API** for SharePoint Embedded and Azure AI services
7. **React 16.14.0/17.0.2 compatibility** for component sharing with existing PCF controls (ADR-022)

**Note on Power Apps Code Apps:** Power Apps Code Apps (preview, Jan 2026) were evaluated but not selected because they cannot be deployed to Teams (explicit limitation) and remain in preview status. Our multi-platform requirement (Power Apps + Teams + Web) necessitates the externally hosted React approach.

### Technology Stack

| Layer | Technology | Version | ADR Reference |
|-------|-----------|---------|--------------|
| **UI Framework** | React | 17.0.2 (runtime), 16.14.0 API compatibility | ADR-022 |
| **Component Library** | Fluent UI v9 | Latest 9.x | ADR-021 |
| **Language** | TypeScript | 5.x | ADR-012 |
| **Build Tool** | Vite | Latest | - |
| **Hosting** | Azure Static Web Apps | - | ADR-020 |
| **BFF API** | ASP.NET Core | .NET 8 | ADR-001 |
| **Authentication** | Azure AD + MSAL (BFF) | - | - |

**React Version Rationale (ADR-022):**
- **16.14.0 manifest compatibility** for PCF platform libraries
- **17.0.2 actual runtime** in Model-Driven Apps
- **Component sharing** with existing PCF controls requires React 16/17 compatibility
- **Cannot use React 18 features** (concurrent rendering, automatic batching) but Fluent UI v9 works fine
- **Proven stable** in Power Apps Custom Page iframe environment

---

## Existing Infrastructure (DO NOT DUPLICATE)

Before building new components, note these existing resources:

### Azure App Registrations

| App Registration | Purpose | App ID | Notes |
|-----------------|---------|--------|-------|
| **srk-spe-bff-api** | BFF API for SharePoint Embedded & SDAP | (existing) | **REUSE THIS** - Do not create new BFF registration |
| **Office Add-in** | Office integration | (existing) | Separate from workspace app |

### Existing Services

- **SharePoint Embedded BFF API** - Already implemented for SDAP document management
  - Uses OBO flow for SharePoint Embedded access
  - Has token acquisition configured
  - **Action Required:** Extend this API for workspace features, don't rebuild

- **Azure AI Services Integration** - May already exist in BFF
  - Check existing BFF implementation for AI summarization
  - Reuse existing patterns

### Action Items Before Implementation

1. ✅ Audit existing BFF API endpoints
2. ✅ Identify which workspace features can use existing BFF
3. ✅ Determine if new BFF endpoints needed or just extend existing
4. ✅ Verify existing app registration scopes include all needed resources

---

## Teams Authentication & Cross-Domain Conflicts

### ⚠️ Critical Issue: "White Screen of Death" in Teams

When deploying Power Apps Custom Pages or React apps to Microsoft Teams, teams can experience a **"white screen of death"** where the app fails to load and shows only a blank screen. This is one of the most common and frustrating deployment issues.

### Root Causes

1. **Content Security Policy (CSP) Violations**
   - Teams enforces strict CSP on all embedded content
   - `frame-ancestors` directive must include `teams.microsoft.com`
   - Missing or incorrect CSP headers cause silent load failures

2. **MSAL Redirect Loops in iFrames**
   - Traditional MSAL flows use redirects for authentication
   - Teams embeds apps in iframes, which break redirect flows
   - MSAL tries to redirect the iframe, causing cross-origin errors
   - User sees white screen as authentication fails silently

3. **Cross-Domain Cookie Issues**
   - Third-party cookies blocked by default in many browsers
   - Auth tokens stored in cookies may not be accessible in iframe context
   - Session state lost across domain boundaries

4. **Multiple Origin Domains**
   - Power Apps: `*.crm.dynamics.com`
   - External hosting: `app.spaarke.com`
   - SharePoint: `*.sharepoint.com`
   - Each additional domain increases cross-origin complexity

### How Our Architecture Solves This

#### 1. Teams SSO (Silent Token Acquisition)

**Pattern - NOT final code:**
```typescript
// src/auth/TeamsAuth.ts
import { app, authentication } from '@microsoft/teams-js';

export const useTeamsAuth = () => {
  useEffect(() => {
    const initAuth = async () => {
      await app.initialize();

      // Get SSO token silently - NO REDIRECTS, NO POPUPS
      const authToken = await authentication.getAuthToken({
        resources: ['https://yourorg.crm.dynamics.com'],
        silent: true,  // CRITICAL: Prevents redirect loop
        failIfConsentRequired: false
      });

      setToken(authToken);
      app.notifySuccess(); // Tell Teams app loaded successfully
    };
    initAuth();
  }, []);
};
```

**Why this works:**
- No redirects - token acquired in-place using Teams SSO
- Teams handles authentication, passes token to app
- No iframe navigation issues
- No cross-domain cookie problems

#### 2. Single-Origin Deployment

Deploy React bundle to Azure Static Web Apps with custom domain:
- All workspace resources served from `app.spaarke.com`
- Reduces cross-origin complexity
- Simplifies CSP configuration
- Enables shared authentication context

#### 3. Proper CSP Headers

Configure Azure Static Web Apps with correct CSP:

```json
// staticwebapp.config.json
{
  "globalHeaders": {
    "Content-Security-Policy": "frame-ancestors teams.microsoft.com *.teams.microsoft.com yourorg.crm.dynamics.com",
    "X-Frame-Options": "ALLOW-FROM https://teams.microsoft.com"
  }
}
```

#### 4. Teams Manifest Configuration

Declare all domains in manifest to prevent blocking:

```json
// teams-manifest.json (PATTERN)
{
  "staticTabs": [
    {
      "entityId": "workspace",
      "name": "Workspace",
      "contentUrl": "https://app.spaarke.com/workspace?inTeams=true",
      "websiteUrl": "https://app.spaarke.com",
      "scopes": ["personal"]
    }
  ],
  "validDomains": [
    "app.spaarke.com",
    "yourorg.crm.dynamics.com",
    "login.microsoftonline.com",
    "yourorg.sharepoint.com"
  ],
  "webApplicationInfo": {
    "id": "{{AAD_APP_CLIENT_ID}}",
    "resource": "api://app.spaarke.com/{{AAD_APP_CLIENT_ID}}"
  }
}
```

### Implementation Checklist

Before deploying to Teams, verify:

- [ ] Teams SSO implemented (no MSAL redirects in iframe)
- [ ] All authentication uses `silent: true` mode
- [ ] CSP headers include `frame-ancestors teams.microsoft.com`
- [ ] All resource domains in Teams manifest `validDomains`
- [ ] Custom domain configured (not default `*.azurestaticapps.net`)
- [ ] `app.notifySuccess()` called after successful load
- [ ] Error handler calls `app.notifyFailure()` with details
- [ ] Tested in Teams web, desktop, and mobile clients
- [ ] No console errors related to CSP or CORS
- [ ] Token refresh works without redirects

### Troubleshooting White Screen

If white screen occurs:

1. **Check Browser Console (Teams Web Client)**
   - Look for CSP violations: `Refused to frame 'https://...' because it violates CSP`
   - Look for auth errors: `AADSTS...` error codes
   - Look for CORS errors: `blocked by CORS policy`

2. **Verify Teams SDK Initialization**
   ```typescript
   // Add verbose logging
   app.initialize().then(() => {
     console.log('Teams SDK initialized');
   }).catch(err => {
     console.error('Teams SDK failed:', err);
     app.notifyFailure({ message: err.message });
   });
   ```

3. **Test Authentication Flow**
   - Does SSO token acquisition succeed?
   - Is token valid for target resource?
   - Check token claims: `jwt.io` decoder

4. **Verify Manifest**
   - Is contentUrl accessible outside Teams?
   - Are all domains in validDomains?
   - Is webApplicationInfo correctly configured?

5. **Check Azure Static Web Apps Configuration**
   - CSP headers present in response?
   - HTTPS enforced?
   - Custom domain DNS correct?

### Key Differences: Power Apps vs Teams Authentication

| Aspect | Power Apps Custom Page | Teams Personal Tab |
|--------|----------------------|-------------------|
| **Auth Method** | Dataverse implicit auth | Teams SSO explicit token |
| **Token Acquisition** | Automatic via Web API | Must call `authentication.getAuthToken()` |
| **Redirects** | Supported | **NOT SUPPORTED** (breaks iframe) |
| **MSAL Config** | Standard MSAL browser | Must use silent mode only |
| **CSP** | Controlled by Power Apps | Must configure explicitly |
| **Cross-Domain** | Same origin as Dataverse | Multiple origins possible |

### Why Existing BFF API Helps

The existing `srk-spe-bff-api` already solves many of these issues:

- **OBO Flow**: Backend exchanges Teams SSO token for downstream tokens
- **No Frontend Redirects**: All token acquisition happens server-side
- **Simplified Frontend**: Frontend only needs initial Teams SSO token
- **Centralized Token Management**: Backend handles refresh, caching, scopes

**Pattern for extending existing BFF:**
```typescript
// Frontend (Teams) - Only acquire Teams SSO token
const token = await authentication.getAuthToken({ silent: true });

// Call existing BFF API
const response = await fetch('https://bff.spaarke.com/api/workspace/matters', {
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  }
});

// BFF handles OBO to Dataverse, SharePoint, Azure AI
```

**Backend extends existing srk-spe-bff-api:**
```csharp
// Pattern for extending existing BFF (DO NOT DUPLICATE)
[ApiController]
[Route("api/workspace")]
[Authorize]
public class WorkspaceController : ControllerBase
{
    private readonly ITokenAcquisition _tokenAcquisition; // ALREADY EXISTS

    [HttpGet("matters")]
    public async Task<ActionResult> GetMatters()
    {
        // Reuse existing OBO flow from srk-spe-bff-api
        var dataverseToken = await _tokenAcquisition.GetAccessTokenForUserAsync(
            scopes: new[] { "https://yourorg.crm.dynamics.com/.default" },
            user: User // User from Teams SSO token
        );

        // Call Dataverse with acquired token
        var matters = await _dataverseClient.GetMatters(dataverseToken);
        return Ok(matters);
    }
}
```

### Summary

The "white screen of death" is **preventable** with:
1. Teams SSO (no redirects)
2. Proper CSP headers
3. Correct Teams manifest
4. Existing BFF API for token exchange (OBO flow)
5. Single-origin deployment where possible

**Do NOT:**
- Use MSAL redirect flows in Teams iframes
- Forget to call `app.notifySuccess()`
- Mix multiple authentication methods
- Skip CSP configuration
- Duplicate existing BFF infrastructure

---

## Architecture Overview

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                     Presentation Layer                          │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐         │
│  │ Power Apps   │  │ Teams App    │  │ Web App      │         │
│  │ Custom Page  │  │ Personal Tab │  │ (Standalone) │         │
│  └──────────────┘  └──────────────┘  └──────────────┘         │
└─────────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────────┐
│              Shared Component Library                           │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  workspace-components (Business Components)              │  │
│  │  - TabNavigationVariant                                  │  │
│  │  - ActionableMetrics, MyMattersDataGrid                  │  │
│  │  - CalendarView, QuickActionsSection                     │  │
│  └──────────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  ui-primitives (Pure UI Components)                      │  │
│  │  - Calendar, DataGrid, MetricCard                        │  │
│  │  - AgendaView, SearchDialog, FileUploadPane              │  │
│  └──────────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  workspace-core (Services & Hooks)                       │  │
│  │  - DataProvider abstraction                              │  │
│  │  - useMatters, useActionItems, useAnalytics              │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────────┐
│                    Data Access Layer                            │
│  ┌────────────────────┐        ┌─────────────────────┐         │
│  │ Dataverse Web API  │        │ Custom API          │         │
│  │ - CRUD operations  │        │ - Complex queries   │         │
│  │ - Lookups          │        │ - Aggregations      │         │
│  │ - Relationships    │        │ - Workflows         │         │
│  └────────────────────┘        └─────────────────────┘         │
└─────────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────────┐
│                       Data Layer                                │
│                    Microsoft Dataverse                          │
│  Entities: Matter, Project, Action, Document, Contact, etc.    │
└─────────────────────────────────────────────────────────────────┘
```

---

## Component Architecture

### Three-Tier Component Model

#### Tier 1: Pure UI Primitives (No Business Logic)

**Purpose:** Reusable across any application, not Spaarke-specific

**Location:** `packages/ui-primitives/`

**Examples:**
- `Calendar` - Generic calendar component with event display
- `DataGrid` - Sortable, filterable data grid
- `MetricCard` - KPI display card with trend indicators
- `AgendaView` - Outlook-style agenda layout

**Characteristics:**
- No data fetching
- Generic prop interfaces
- No Dataverse dependencies
- Platform-agnostic
- Fully tested in isolation

**Example:**
```typescript
// packages/ui-primitives/Calendar/Calendar.tsx
export interface CalendarEvent {
  id: string;
  date: Date;
  title: string;
  type?: string;
  metadata?: Record<string, any>;
}

export interface CalendarProps {
  events: CalendarEvent[];
  selectedDates: Date[];
  onDateClick: (date: Date) => void;
  onEventClick?: (event: CalendarEvent) => void;
  view?: 'month' | 'week' | 'day';
}

export const Calendar: React.FC<CalendarProps> = (props) => {
  // Pure rendering logic only
};
```

#### Tier 2: Business Components (Domain-Specific)

**Purpose:** Connect UI primitives to business data

**Location:** `packages/workspace-components/`

**Examples:**
- `CriticalDatesCalendar` - Calendar connected to matter deadlines
- `MyMattersDataGrid` - Data grid connected to Matter entities
- `ActionableMetrics` - Metrics connected to analytics API

**Characteristics:**
- Uses UI primitives
- Handles data fetching
- Implements business logic
- Dataverse-aware

**Example:**
```typescript
// packages/workspace-components/CriticalDatesCalendar/CriticalDatesCalendar.tsx
import { Calendar, CalendarEvent } from '@spaarke/ui-primitives';
import { useCriticalDates } from '@spaarke/workspace-core';

export const CriticalDatesCalendar: React.FC = () => {
  const { dates, isLoading } = useCriticalDates();
  const [selectedDates, setSelectedDates] = useState<Date[]>([]);
  const navigate = useNavigate();

  const events: CalendarEvent[] = dates.map(date => ({
    id: date.id,
    date: date.dueDate,
    title: date.title,
    type: date.type,
    metadata: { matterId: date.matterId }
  }));

  const handleEventClick = (event: CalendarEvent) => {
    navigate(`/matters/${event.metadata.matterId}`);
  };

  if (isLoading) return <Spinner />;

  return (
    <Calendar
      events={events}
      selectedDates={selectedDates}
      onDateClick={setSelectedDates}
      onEventClick={handleEventClick}
    />
  );
};
```

#### Tier 3: Workspace Applications (Platform-Specific)

**Purpose:** Platform-specific wrappers and configuration

**Location:** `packages/workspace-apps/`

**Examples:**
- `powerapp/` - Power Apps Custom Page implementation
- `teams/` - Teams Personal App implementation
- `web/` - Standalone web application

**Characteristics:**
- Platform authentication
- Platform-specific routing
- Environment configuration
- Deployment artifacts

---

## Platform Implementation Strategy

### Power Apps Model-Driven App

**Deployment Method:** Custom Page with External Hosted React Bundle

#### Why NOT PCF (PowerApps Component Framework)?

**Decision:** Use Custom Page with externally hosted React bundle instead of PCF

**Rationale:**
| Factor | PCF Approach | Direct React Approach | Winner |
|--------|--------------|----------------------|---------|
| Bundle Size | 5MB limit | Unlimited | ✅ Direct React |
| Build Complexity | PCF + React | React only | ✅ Direct React |
| Code Sharing | Power Apps only | All platforms | ✅ Direct React |
| Updates | Solution redeploy | File update | ✅ Direct React |
| Debugging | Complex | Standard React | ✅ Direct React |
| ADR Compliance | Web resource limits | No limits | ✅ Direct React |

#### Implementation Approach

**1. Build React Application**
```bash
# Build optimized production bundle
npm run build

# Output:
# dist/
#   ├── assets/
#   │   ├── index-[hash].js    # Main bundle
#   │   ├── vendor-[hash].js   # React + Fluent UI
#   │   └── index-[hash].css
```

**2. Host on Azure Static Web Apps (Required)**

**IMPORTANT:** Use Azure Static Web Apps, NOT blob storage.

**Rationale:**
- Consistent with existing Office Add-in deployment (ADR-020)
- Built-in CI/CD from GitHub
- Custom domains with automatic SSL
- Better CSP header control for Teams deployment
- Staging environments per branch

```bash
# Deploy via Azure Static Web Apps CLI
npm install -g @azure/static-web-apps-cli

# Deploy to production
swa deploy \
  --app-location ./dist \
  --output-location ./dist \
  --app-name spaarke-workspace

# Result: https://app.spaarke.com/workspace
```

**Static Web App Configuration** (`staticwebapp.config.json`):
```json
{
  "routes": [
    {
      "route": "/workspace/*",
      "rewrite": "/workspace/index.html"
    }
  ],
  "navigationFallback": {
    "rewrite": "/workspace/index.html"
  },
  "globalHeaders": {
    "Content-Security-Policy": "frame-ancestors teams.microsoft.com *.teams.microsoft.com *.crm.dynamics.com",
    "X-Frame-Options": "ALLOW-FROM https://teams.microsoft.com"
  }
}
```

**3. Create Custom Page**

In Power Apps Studio:
1. Create new Custom Page
2. Add HTML component or iframe
3. Load external bundle:

```html
<!-- Option A: Direct script injection -->
<div id="spaarke-workspace-root"></div>
<script src="https://spaarkecdn.blob.core.windows.net/workspace/assets/index.js"></script>

<!-- Option B: Iframe (simpler, better isolation) -->
<iframe
  src="https://app.spaarke.com/workspace?platform=powerapp"
  style="width: 100%; height: 100vh; border: none;"
  allow="clipboard-write"
  sandbox="allow-scripts allow-same-origin allow-forms"
></iframe>
```

**4. Set as Home Page**

In Model-Driven App Designer:
- Set Custom Page as default page
- Configure app navigation (show/hide nav rail)
- Set page parameters

#### Authentication & Data Access

**Challenge:** Workspace needs authenticated access to Dataverse without requiring separate user login

**Solution:** BFF (Backend-for-Frontend) with httpOnly Cookie Authentication

**Why BFF approach?**
- ✅ Seamless SSO (no separate login for workspace)
- ✅ User already authenticated to Model-Driven App (Azure AD session exists)
- ✅ BFF redirects to Azure AD, which recognizes session and returns immediately
- ✅ httpOnly cookies (secure, not accessible to JavaScript)
- ✅ Single authentication pattern for all platforms
- ✅ All tokens managed server-side (OBO flow for Dataverse, SharePoint, Azure AI)
- ✅ Consistent with existing srk-spe-bff-api architecture

**⚠️ CRITICAL: No Direct Dataverse Web API Access**

**All data operations MUST go through the BFF API.** The workspace SPA must NOT call Dataverse Web API directly.

**Prohibited pattern:**
```typescript
// ❌ NEVER DO THIS - Direct Dataverse Web API call
const response = await fetch(`https://yourorg.crm.dynamics.com/api/data/v9.2/matters`, {
  headers: { 'Authorization': `Bearer ${token}` }
});
```

**Required pattern:**
```typescript
// ✅ ALWAYS DO THIS - Call BFF, which handles Dataverse access
const response = await fetch('/api/workspace/matters', {
  credentials: 'include' // Include httpOnly cookie
});
// BFF handles token acquisition via OBO flow
```

**Authentication Flow (Seamless SSO):**

```
User → Already logged into Model-Driven App (Azure AD session exists)
    ↓
Custom Page iframe loads: https://app.spaarke.com/workspace?platform=powerapp
    ↓
Workspace SPA makes first API call to BFF: GET /api/workspace/auth/status
    ↓
BFF: "No auth cookie found, redirect to Azure AD with OIDC"
    ↓
Azure AD: "I see active session for this user" → Returns auth code (NO LOGIN PROMPT)
    ↓
BFF: Exchange code for token → Set httpOnly cookie → Redirect back to SPA
    ↓
Workspace SPA: "Authenticated via cookie" → Load workspace data
    ↓
All subsequent BFF API calls include cookie automatically (credentials: 'include')
```

**Pattern - NOT final code:**

**Workspace SPA Authentication Check:**
```typescript
// src/auth/useBFFAuth.ts
import { useEffect, useState } from 'react';

export const useBFFAuth = () => {
  const [authenticated, setAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check authentication status with BFF
    fetch('/api/workspace/auth/status', {
      credentials: 'include' // Include httpOnly cookie
    })
    .then(res => {
      if (res.status === 401) {
        // Not authenticated, redirect to BFF login endpoint
        // BFF will redirect to Azure AD, then back to workspace
        // User won't see login prompt (Azure AD session exists)
        window.location.href = '/api/workspace/auth/login?returnUrl=' +
          encodeURIComponent(window.location.href);
      } else {
        // Already authenticated via cookie
        setAuthenticated(true);
        setLoading(false);
      }
    });
  }, []);

  return { authenticated, loading };
};
```

**BFF API Endpoints (Extend existing srk-spe-bff-api):**

```csharp
// Pattern for extending existing BFF (DO NOT DUPLICATE)

[ApiController]
[Route("api/workspace/auth")]
public class WorkspaceAuthController : ControllerBase
{
    [HttpGet("status")]
    public ActionResult GetAuthStatus()
    {
        if (User.Identity?.IsAuthenticated == true)
            return Ok(new {
                authenticated = true,
                user = User.Identity.Name
            });

        return Unauthorized();
    }

    [HttpGet("login")]
    public ActionResult Login(string returnUrl)
    {
        // Trigger OIDC authentication flow
        // Will redirect to Azure AD
        // Azure AD sees existing MDA session, immediately returns (no prompt)
        // After auth, Azure AD redirects back with code
        // OIDC middleware exchanges code for token, sets httpOnly cookie
        return Challenge(new AuthenticationProperties
        {
            RedirectUri = returnUrl
        });
    }

    [HttpGet("logout")]
    [Authorize]
    public ActionResult Logout()
    {
        return SignOut("Cookies", "OpenIdConnect");
    }
}

[ApiController]
[Route("api/workspace")]
[Authorize] // All workspace endpoints require authentication
public class WorkspaceDataController : ControllerBase
{
    private readonly ITokenAcquisition _tokenAcquisition; // Already exists in BFF

    [HttpGet("matters")]
    public async Task<ActionResult> GetMatters()
    {
        // Use existing OBO flow from srk-spe-bff-api
        var dataverseToken = await _tokenAcquisition.GetAccessTokenForUserAsync(
            scopes: new[] { "https://yourorg.crm.dynamics.com/.default" },
            user: User // User from httpOnly cookie
        );

        // Call Dataverse Web API with acquired token
        var client = new HttpClient();
        client.DefaultRequestHeaders.Authorization =
            new AuthenticationHeaderValue("Bearer", dataverseToken);

        var response = await client.GetAsync(
            "https://yourorg.crm.dynamics.com/api/data/v9.2/matters?$select=name,status"
        );

        return Ok(await response.Content.ReadAsAsync<DataverseResponse>());
    }
}
```

**Token Management:**

- **SPA:** Never sees or manages tokens (httpOnly cookies only)
- **BFF:** Manages all tokens via OBO flow:
  - User auth cookie → Dataverse token
  - User auth cookie → SharePoint Embedded token
  - User auth cookie → Azure AI services token
- **Refresh:** BFF handles token refresh automatically
- **Security:** Tokens never exposed to browser JavaScript

#### Navigation Contract

**Challenge:** Workspace needs to navigate to other parts of the system (entity records, views, etc.) but each platform has different navigation APIs.

**Solution:** Platform-specific navigation abstraction via NavigationContract interface.

**Navigation Requirements:**
- Open entity record in main form (e.g., Matter record)
- Open entity list view (e.g., Matters view)
- Open entity in side pane (Power Apps only)
- Navigate back to workspace
- Deep linking with context
- *(Specific scenarios will be documented in spec.md)*

**Pattern - NOT final code:**

```typescript
// src/platform/NavigationContract.ts

export interface NavigationContract {
  /**
   * Navigate to an entity record in the main form
   */
  openRecord(entityName: string, recordId: string, options?: OpenRecordOptions): void;

  /**
   * Navigate to an entity list view
   */
  openView(entityName: string, viewId?: string): void;

  /**
   * Open entity record in side pane (if platform supports it)
   */
  openInPane?(entityName: string, recordId: string): void;

  /**
   * Navigate back to workspace home
   */
  returnToWorkspace(): void;

  /**
   * Check if platform supports specific navigation feature
   */
  supportsFeature(feature: NavigationFeature): boolean;
}

export type NavigationFeature = 'sidepane' | 'deeplink' | 'breadcrumb';

export interface OpenRecordOptions {
  openInNewWindow?: boolean;
  windowPosition?: 'center' | 'side';
}
```

**Power Apps Implementation:**

```typescript
// src/platform/PowerAppsNavigation.ts

export class PowerAppsNavigation implements NavigationContract {
  openRecord(entityName: string, recordId: string, options?: OpenRecordOptions) {
    // Access Xrm.Navigation API via postMessage to parent Custom Page
    // Custom Page iframe does NOT have direct access to Xrm object
    // Must communicate with parent Power Apps context

    window.parent.postMessage({
      type: 'NAVIGATE_TO_RECORD',
      payload: {
        entityName,
        recordId,
        openInNewWindow: options?.openInNewWindow
      }
    }, '*');
  }

  openView(entityName: string, viewId?: string) {
    window.parent.postMessage({
      type: 'NAVIGATE_TO_VIEW',
      payload: { entityName, viewId }
    }, '*');
  }

  openInPane(entityName: string, recordId: string) {
    window.parent.postMessage({
      type: 'OPEN_IN_PANE',
      payload: { entityName, recordId }
    }, '*');
  }

  returnToWorkspace() {
    // Already in workspace, no-op
  }

  supportsFeature(feature: NavigationFeature): boolean {
    return {
      'sidepane': true,
      'deeplink': true,
      'breadcrumb': true
    }[feature] ?? false;
  }
}
```

**Custom Page Parent Handler (Power Apps):**

```javascript
// Power Apps Custom Page - Navigation message handler
window.addEventListener('message', (event) => {
  if (event.data.type === 'NAVIGATE_TO_RECORD') {
    const { entityName, recordId, openInNewWindow } = event.data.payload;

    Xrm.Navigation.navigateTo(
      {
        pageType: "entityrecord",
        entityName: entityName,
        entityId: recordId
      },
      {
        target: openInNewWindow ? 2 : 1, // 1=inline, 2=dialog
        position: 1 // center
      }
    );
  }

  if (event.data.type === 'NAVIGATE_TO_VIEW') {
    const { entityName, viewId } = event.data.payload;

    Xrm.Navigation.navigateTo({
      pageType: "entitylist",
      entityName: entityName,
      viewId: viewId
    });
  }

  if (event.data.type === 'OPEN_IN_PANE') {
    const { entityName, recordId } = event.data.payload;

    Xrm.App.sidePanes.createPane({
      title: entityName,
      paneId: `pane-${recordId}`,
      canClose: true,
      width: 400,
      imageSrc: null,
      hideHeader: false,
      navigateUrl: Xrm.Utility.getGlobalContext().getClientUrl() +
        `?pagetype=entityrecord&etn=${entityName}&id=${recordId}`
    });
  }
});
```

**Teams Implementation:**

```typescript
// src/platform/TeamsNavigation.ts

export class TeamsNavigation implements NavigationContract {
  openRecord(entityName: string, recordId: string) {
    // Deep link to Power Apps (opens in browser)
    const deepLink = `https://yourorg.crm.dynamics.com/main.aspx?` +
      `pagetype=entityrecord&etn=${entityName}&id=${recordId}`;

    window.open(deepLink, '_blank');
  }

  openView(entityName: string, viewId?: string) {
    const deepLink = `https://yourorg.crm.dynamics.com/main.aspx?` +
      `pagetype=entitylist&etn=${entityName}${viewId ? `&viewid=${viewId}` : ''}`;

    window.open(deepLink, '_blank');
  }

  openInPane() {
    // Teams doesn't support side panes
    throw new Error('Side panes not supported in Teams');
  }

  returnToWorkspace() {
    // Already in workspace, no-op
  }

  supportsFeature(feature: NavigationFeature): boolean {
    return {
      'sidepane': false, // Teams doesn't support side panes
      'deeplink': true,
      'breadcrumb': false
    }[feature] ?? false;
  }
}
```

**Injecting NavigationContract:**

```typescript
// PowerAppsWorkspace.tsx
const navigation = new PowerAppsNavigation();

<WorkspaceProvider navigation={navigation}>
  <TabNavigationVariant />
</WorkspaceProvider>

// TeamsWorkspace.tsx
const navigation = new TeamsNavigation();

<WorkspaceProvider navigation={navigation}>
  <TabNavigationVariant />
</WorkspaceProvider>
```

**Using NavigationContract in Components:**

```typescript
// src/components/MatterCard.tsx
import { useNavigation } from '@/app/WorkspaceContext';

export const MatterCard = ({ matter }) => {
  const navigation = useNavigation();

  const handleClick = () => {
    navigation.openRecord('matter', matter.id);
  };

  return (
    <Card onClick={handleClick}>
      <CardHeader title={matter.name} />
    </Card>
  );
};
```

**Key Points:**
- ⚠️ Custom Page iframe does NOT have direct access to `Xrm` APIs
- Must use postMessage to communicate with parent Power Apps context
- Parent Custom Page handler has access to `Xrm.Navigation`, `Xrm.App.sidePanes`, etc.
- Teams implementation uses deep links (no `Xrm` available)
- NavigationContract abstracts platform differences
- Specific navigation scenarios will be documented in spec.md

### Microsoft Teams App

**Deployment Method:** Teams Personal App with Static Tab

#### Implementation

**1. Teams App Manifest**
```json
// manifest.json
{
  "manifestVersion": "1.16",
  "version": "1.0.0",
  "id": "spaarke-workspace",
  "packageName": "com.spaarke.workspace",
  "name": {
    "short": "Legal Workspace",
    "full": "Spaarke Legal Operations Workspace"
  },
  "description": {
    "short": "Unified workspace for legal operations",
    "full": "Comprehensive workspace for matter management, action tracking, and analytics"
  },
  "staticTabs": [
    {
      "entityId": "workspace",
      "name": "Workspace",
      "contentUrl": "https://app.spaarke.com/workspace?platform=teams",
      "websiteUrl": "https://app.spaarke.com",
      "scopes": ["personal"]
    }
  ],
  "validDomains": [
    "app.spaarke.com",
    "*.crm.dynamics.com"
  ],
  "webApplicationInfo": {
    "id": "{{AZURE_APP_ID}}",
    "resource": "api://app.spaarke.com/{{AZURE_APP_ID}}"
  }
}
```

**2. Teams Context & Authentication**
```typescript
// src/auth/TeamsAuth.ts
import { app } from '@microsoft/teams-js';

export const useTeamsAuth = () => {
  const [context, setContext] = useState<app.Context | null>(null);
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    app.initialize().then(async () => {
      // Get Teams context
      const ctx = await app.getContext();
      setContext(ctx);

      // Get SSO token
      try {
        const authToken = await app.authentication.getAuthToken({
          resources: ['https://yourorg.crm.dynamics.com'],
          silent: false
        });
        setToken(authToken);
      } catch (error) {
        // Fall back to interactive login
        await app.authentication.authenticate({
          url: '/auth/start',
          width: 600,
          height: 535
        });
      }
    });
  }, []);

  return { context, token, isAuthenticated: !!token };
};
```

**3. Teams-Specific Features**
```typescript
// src/TeamsWorkspace.tsx
import { app } from '@microsoft/teams-js';
import { TabNavigationVariant } from '@spaarke/workspace-components';

export const TeamsWorkspace = () => {
  const { context, token } = useTeamsAuth();

  // Teams-specific: Share to chat
  const handleShareToChat = async (matter: Matter) => {
    await app.openLink({
      url: `https://teams.microsoft.com/l/chat/0/0?message=${encodeURIComponent(
        `Check out this matter: ${matter.name}`
      )}`
    });
  };

  // Teams-specific: Create Teams meeting
  const handleScheduleMeeting = async (matter: Matter) => {
    await app.calendar.openCalendarItem({
      subject: `Matter Review: ${matter.name}`,
      attendees: matter.stakeholders.map(s => s.email)
    });
  };

  if (!context || !token) {
    return <Spinner label="Loading Teams context..." />;
  }

  return (
    <TeamsPlatformProvider>
      <TabNavigationVariant
        platformActions={{
          shareToChat: handleShareToChat,
          scheduleMeeting: handleScheduleMeeting
        }}
      />
    </TeamsPlatformProvider>
  );
};
```

### Standalone Web Application

**Deployment Method:** Azure Static Web Apps

#### Implementation

**1. Authentication with MSAL**
```typescript
// src/auth/WebAuth.ts
import { PublicClientApplication } from '@azure/msal-browser';

const msalConfig = {
  auth: {
    clientId: process.env.VITE_AZURE_CLIENT_ID!,
    authority: `https://login.microsoftonline.com/${process.env.VITE_TENANT_ID}`,
    redirectUri: window.location.origin
  },
  cache: {
    cacheLocation: 'localStorage',
    storeAuthStateInCookie: true
  }
};

export const msalInstance = new PublicClientApplication(msalConfig);

export const useWebAuth = () => {
  const { instance, accounts } = useMsal();
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    if (accounts.length > 0) {
      instance.acquireTokenSilent({
        scopes: ['api://spaarke/.default'],
        account: accounts[0]
      }).then(response => {
        setToken(response.accessToken);
      });
    }
  }, [accounts, instance]);

  return { token, isAuthenticated: !!token };
};
```

**2. Web-Specific Features**
```typescript
// src/WebWorkspace.tsx
export const WebWorkspace = () => {
  const { token } = useWebAuth();
  const navigate = useNavigate();

  // Web-specific: Full routing control
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const matterId = params.get('matterId');
    if (matterId) {
      navigate(`/matters/${matterId}`);
    }
  }, []);

  // Web-specific: Browser notifications
  const requestNotificationPermission = async () => {
    if ('Notification' in window) {
      await Notification.requestPermission();
    }
  };

  if (!token) {
    return <SignInPage />;
  }

  return (
    <BrowserRouter>
      <TabNavigationVariant />
    </BrowserRouter>
  );
};
```

---

## Data Access Architecture

### Hybrid Approach: Dataverse Web API + Custom API

**Decision:** Use both Dataverse Web API and Custom API based on use case

#### When to Use Dataverse Web API

**Use For:**
- Simple CRUD operations on standard entities
- Lookups and relationship queries
- Single-entity retrievals
- Standard OData queries

**Example:**
```typescript
// Get a single matter with related data
const matter = await dataverseClient.retrieve('matters', matterId, {
  select: ['name', 'status', 'budgetused', 'budgetamount'],
  expand: ['primaryattorney', 'lawfirm', 'practicearea']
});

// Get list of matters with filter
const matters = await dataverseClient.retrieveMultiple('matters', {
  filter: 'statecode eq 0 and budgetused gt 0.8',
  orderby: 'budgetused desc',
  top: 10
});
```

#### When to Use Custom API

**Use For:**
- Complex multi-table aggregations
- Performance-critical queries
- Business logic workflows
- Analytics and reporting
- External system integrations

**Example:**
```typescript
// Complex dashboard metrics (Custom API)
const metrics = await customApi.callFunction('GetDashboardMetrics');
// Returns:
// {
//   atRiskCount: 2,
//   criticalActionsCount: 4,
//   avgResponseTime: '2d',
//   budgetUtilization: 0.73
// }

// Multi-step workflow (Custom API)
await customApi.callAction('AssignCounsel', {
  matterId: '123',
  counselId: '456',
  budgetRequest: 500000,
  timeline: '6 months'
});
// Server handles: validation, budget check, assignment creation,
// notification sending, status updates
```

### Data Provider Abstraction

**Purpose:** Abstract data access to support multiple platforms

```typescript
// packages/workspace-core/services/DataProvider.ts
export interface IDataProvider {
  matters: IMatterRepository;
  actions: IActionRepository;
  projects: IProjectRepository;
  analytics: IAnalyticsRepository;
}

export interface IMatterRepository {
  get(id: string): Promise<Matter>;
  list(options?: QueryOptions): Promise<Matter[]>;
  create(matter: CreateMatterRequest): Promise<Matter>;
  update(id: string, matter: Partial<Matter>): Promise<Matter>;
  getAtRisk(threshold?: number): Promise<Matter[]>;
}

// Dataverse implementation
export class DataverseDataProvider implements IDataProvider {
  constructor(
    private webApi: DataverseWebApiClient,
    private customApi: CustomApiClient
  ) {}

  matters = {
    async get(id: string): Promise<Matter> {
      return this.webApi.retrieve('matters', id, {
        select: ['name', 'status', 'budgetused'],
        expand: ['primaryattorney']
      });
    },

    async list(options?: QueryOptions): Promise<Matter[]> {
      return this.webApi.retrieveMultiple('matters', options);
    },

    async getAtRisk(threshold = 0.8): Promise<Matter[]> {
      // Use Custom API for complex query
      return this.customApi.callFunction('GetAtRiskMatters', { threshold });
    }
  };
}
```

---

## Multi-Tab Navigation Design

### Tab Architecture

**Current Implementation:** Tabs managed within React application (not separate Custom Pages)

**Structure:**
```
TabNavigationVariant (Container)
├── TabList (Navigation)
│   ├── Overview Tab
│   ├── Matters Tab
│   ├── Projects Tab
│   ├── Actions Tab
│   ├── Calendar Tab
│   ├── Dashboards Tab
│   └── AI Tools Tab
└── Tab Content (Conditional Rendering)
    ├── <OverviewTab /> (when selectedTab === 'overview')
    ├── <MattersTab /> (when selectedTab === 'matters')
    └── ...
```

### State Management Across Tabs

**Challenge:** Preserve data and state when switching tabs

**Solution:** Component caching and context providers

```typescript
// src/layouts/TabNavigationVariant.tsx
export const TabNavigationVariant = () => {
  const [selectedTab, setSelectedTab] = useState<TabValue>('overview');
  const dataCache = useMemo(() => new DataCache(), []); // Persists across tabs

  return (
    <DataCacheContext.Provider value={dataCache}>
      <div className={styles.container}>
        <TabList selectedValue={selectedTab} onTabSelect={setSelectedTab}>
          {/* Tab buttons */}
        </TabList>

        {/* Render all tabs but hide inactive ones */}
        <div className={styles.tabContent}>
          <OverviewTab hidden={selectedTab !== 'overview'} />
          <MattersTab hidden={selectedTab !== 'matters'} />
          <ProjectsTab hidden={selectedTab !== 'projects'} />
          {/* Other tabs */}
        </div>
      </div>
    </DataCacheContext.Provider>
  );
};
```

### Performance Optimization

**Strategy:** Lazy load tab components and data

```typescript
// Lazy load heavy components
const DashboardsTab = lazy(() => import('./components/DashboardsTab'));
const AIToolsTab = lazy(() => import('./components/AIToolsTab'));

// Only load data when tab becomes active
const useTabData = <T,>(
  tabName: string,
  isActive: boolean,
  loader: () => Promise<T>
): T | null => {
  const [data, setData] = useState<T | null>(null);
  const [hasLoaded, setHasLoaded] = useState(false);

  useEffect(() => {
    if (isActive && !hasLoaded) {
      loader().then(result => {
        setData(result);
        setHasLoaded(true);
      });
    }
  }, [isActive, hasLoaded, loader]);

  return data;
};
```

### Deep Linking Support

**Requirement:** Support direct navigation to specific tabs and records

```typescript
// URL format: /workspace?tab=matters&matterId=123
const useWorkspaceNavigation = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const currentTab = searchParams.get('tab') || 'overview';
  const contextId = searchParams.get('matterId') || searchParams.get('projectId');

  const navigateToTab = (tab: string, params?: Record<string, string>) => {
    const newParams = new URLSearchParams({ tab, ...params });
    setSearchParams(newParams);
  };

  return { currentTab, contextId, navigateToTab };
};
```

---

## Deployment & Build Strategy

### Build Configuration

**Vite Configuration for Multiple Platforms**

```javascript
// vite.config.ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => ({
  plugins: [react()],

  build: {
    outDir: 'dist',
    sourcemap: mode === 'development',

    rollupOptions: {
      output: {
        manualChunks: {
          // Vendor splitting for caching
          vendor: ['react', 'react-dom', 'react-router-dom'],
          fluent: ['@fluentui/react-components', '@fluentui/react-icons'],
        },
      },
    },

    // Target modern browsers
    target: 'es2020',

    // Asset size warnings
    chunkSizeWarningLimit: 1000,
  },

  define: {
    // Platform detection at build time
    'process.env.PLATFORM': JSON.stringify(mode),
  },
}));
```

### Deployment Pipelines

**Azure DevOps Pipeline Example**

```yaml
# azure-pipelines.yml
trigger:
  branches:
    include:
      - main
      - develop

stages:
  - stage: Build
    jobs:
      - job: BuildWorkspace
        steps:
          - task: NodeTool@0
            inputs:
              versionSpec: '18.x'

          - script: npm ci
            displayName: 'Install dependencies'

          - script: npm run build
            displayName: 'Build React app'
            env:
              VITE_API_BASE_URL: $(API_BASE_URL)
              VITE_AZURE_CLIENT_ID: $(AZURE_CLIENT_ID)

          - task: PublishBuildArtifacts@1
            inputs:
              pathToPublish: 'dist'
              artifactName: 'workspace-bundle'

  - stage: DeployToAzure
    dependsOn: Build
    jobs:
      - job: DeployToStorage
        steps:
          - task: AzureFileCopy@4
            inputs:
              sourcePath: '$(Pipeline.Workspace)/workspace-bundle/*'
              azureSubscription: 'Spaarke-Production'
              destination: 'AzureBlob'
              storage: 'spaarkecdn'
              containerName: 'workspace'
```

### Environment Configuration

**Platform-Specific Configuration**

```typescript
// src/config/environment.ts
interface EnvironmentConfig {
  platform: 'powerapp' | 'teams' | 'web';
  apiBaseUrl: string;
  dataverseUrl: string;
  azureClientId: string;
  features: {
    enableNotifications: boolean;
    enableAI: boolean;
    enableFileUpload: boolean;
  };
}

const getConfig = (): EnvironmentConfig => {
  const platform = new URLSearchParams(window.location.search).get('platform') || 'web';

  return {
    platform: platform as any,
    apiBaseUrl: import.meta.env.VITE_API_BASE_URL,
    dataverseUrl: import.meta.env.VITE_DATAVERSE_URL,
    azureClientId: import.meta.env.VITE_AZURE_CLIENT_ID,
    features: {
      enableNotifications: platform !== 'powerapp', // Limited in Power Apps
      enableAI: true,
      enableFileUpload: true,
    },
  };
};

export const config = getConfig();
```

---

## ADR Compliance

### How This Design Aligns with Existing ADRs

**[ADR-001: Minimal API and Workers](../../docs/adr/ADR-001-minimal-api-and-workers.md)**
- ✅ BFF API uses minimal endpoints pattern
- ✅ C# code limited to data access and OBO token exchange
- ✅ No heavy business logic in C# plugins

**[ADR-002: No Heavy Plugins](../../docs/adr/ADR-002-no-heavy-plugins.md)**
- ✅ All business logic in TypeScript/React
- ✅ No C# plugins for validation or workflows
- ✅ Custom API endpoints are thin data access layers only

**[ADR-006: Prefer PCF Over Web Resources](../../docs/adr/ADR-006-prefer-pcf-over-webresources.md)**
- ✅ External hosting eliminates web resource limits
- ✅ Single bundled application (not multiple .js files)
- ✅ No inline scripts in forms
- ⚠️ Note: This workspace uses Custom Page + external React (not PCF) due to multi-platform requirement

**[ADR-011: Dataset PCF Over Subgrids](../../docs/adr/ADR-011-dataset-pcf-over-subgrids.md)**
- ✅ Reusability principles applied to workspace components
- ✅ Data grids built with shared component library

**[ADR-012: Shared Component Library](../../docs/adr/ADR-012-shared-component-library.md)**
- ✅ Workspace components built in shared library at `@spaarke/workspace-components`
- ✅ Reused across Power Apps, Teams, and Web
- ✅ Fluent UI v9 components exclusively
- ✅ Dark mode compatible with semantic tokens

**[ADR-021: Fluent UI v9 Design System](../../docs/adr/ADR-021-fluent-ui-design-system.md)**
- ✅ All UI uses `@fluentui/react-components` (v9.x)
- ✅ Semantic tokens for all styling (no hardcoded colors)
- ✅ Dark mode, high-contrast mode compatible
- ✅ WCAG 2.1 AA accessibility compliance

**[ADR-022: PCF Platform Libraries](../../docs/adr/ADR-022-pcf-platform-libraries.md)**
- ✅ React 16.14.0 API compatibility (manifest)
- ✅ React 17.0.2 runtime compatibility (actual MDA runtime)
- ✅ Enables component sharing with existing PCF controls
- ✅ No React 18 features used

**[ADR-020: Versioning Strategy](../../docs/adr/ADR-020-versioning-strategy-apis-jobs-client-packages.md)**
- ✅ Azure Static Web Apps deployment (consistent with Office Add-in)
- ✅ Semantic versioning for workspace components
- ✅ CI/CD integration via GitHub Actions

---

## Security Considerations

### Authentication Flow (All Platforms use BFF)

**Power Apps (Model-Driven App):**
```
User → Already authenticated to MDA (Azure AD session exists)
     ↓
Custom Page iframe loads: https://app.spaarke.com/workspace
     ↓
SPA → BFF: GET /api/workspace/auth/status
     ↓
BFF → Azure AD: OIDC redirect (user sees NO prompt, session exists)
     ↓
Azure AD → BFF: Auth code
     ↓
BFF → Azure AD: Exchange code for token → Set httpOnly cookie
     ↓
SPA ← BFF: Authenticated (cookie set)
     ↓
SPA → BFF: GET /api/workspace/matters (credentials: 'include')
     ↓
BFF → Dataverse: OBO token exchange → Call Dataverse Web API
     ↓
SPA ← BFF: Return data
```

**Teams:**
```
User → Teams → SSO token acquired silently
     ↓
SPA → BFF: GET /api/workspace/auth/status (Teams SSO token in header)
     ↓
BFF → Validate Teams token → Set httpOnly cookie
     ↓
SPA ← BFF: Authenticated (cookie set)
     ↓
SPA → BFF: GET /api/workspace/matters (credentials: 'include')
     ↓
BFF → Dataverse: OBO token exchange (Teams token → Dataverse token)
     ↓
SPA ← BFF: Return data
```

**Standalone Web:**
```
User → https://app.spaarke.com/workspace
     ↓
SPA → BFF: GET /api/workspace/auth/status
     ↓
BFF → Azure AD: OIDC redirect (user may see login prompt if no session)
     ↓
Azure AD → BFF: Auth code
     ↓
BFF → Azure AD: Exchange code for token → Set httpOnly cookie
     ↓
SPA ← BFF: Authenticated (cookie set)
     ↓
[Same as Power Apps from here]
```

### Authorization

**Data Access Control:**
- Dataverse security roles enforced server-side
- Client-side role checks for UI elements only
- Never trust client-side authorization decisions

```typescript
// Client-side role check (UI only)
const { userRoles } = useAuth();
const canAssignCounsel = userRoles.includes('Legal Manager');

// Server-side enforcement (Custom API)
[Authorize(Roles = "Legal Manager")]
public async Task<ActionResult> AssignCounsel(...)
{
  // Actual authorization happens here
}
```

### Cross-Origin Communication

**Power Apps postMessage Security:**
```typescript
window.addEventListener('message', (event) => {
  // Verify origin
  const allowedOrigins = [
    'https://yourorg.crm.dynamics.com',
    'https://make.powerapps.com'
  ];

  if (!allowedOrigins.includes(event.origin)) {
    console.warn('Rejected message from unknown origin:', event.origin);
    return;
  }

  // Process message
  handleMessage(event.data);
});
```

---

## Performance Targets

### Load Time Goals

| Metric | Target | Platform |
|--------|--------|----------|
| First Contentful Paint | < 1.5s | All |
| Time to Interactive | < 3s | All |
| Initial Bundle Size | < 500KB (gzipped) | All |
| Vendor Bundle | < 800KB (gzipped) | All |
| API Response Time | < 200ms | Dataverse Web API |
| API Response Time | < 500ms | Custom API |

### Optimization Strategies

**Code Splitting:**
```typescript
// Lazy load non-critical tabs
const DashboardsTab = lazy(() => import('./DashboardsTab'));
const AIToolsTab = lazy(() => import('./AIToolsTab'));
```

**Data Caching:**
```typescript
// Cache API responses
const dataCache = new Map<string, { data: any; timestamp: number }>();

const getCachedData = async <T>(key: string, fetcher: () => Promise<T>, ttl = 60000): Promise<T> => {
  const cached = dataCache.get(key);
  if (cached && Date.now() - cached.timestamp < ttl) {
    return cached.data;
  }

  const data = await fetcher();
  dataCache.set(key, { data, timestamp: Date.now() });
  return data;
};
```

**Asset Optimization:**
```javascript
// vite.config.ts
export default {
  build: {
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true, // Remove console.log in production
      },
    },
  },
};
```

---

## Testing Strategy

### Component Testing

**UI Primitives:** 100% test coverage (unit tests)
```typescript
// packages/ui-primitives/Calendar/Calendar.test.tsx
describe('Calendar', () => {
  it('renders events correctly', () => {
    const events = [{ id: '1', date: new Date(), title: 'Test Event' }];
    render(<Calendar events={events} selectedDates={[]} onDateClick={jest.fn()} />);
    expect(screen.getByText('Test Event')).toBeInTheDocument();
  });
});
```

**Business Components:** Integration tests with mocked data
```typescript
// packages/workspace-components/MyMattersDataGrid/MyMattersDataGrid.test.tsx
describe('MyMattersDataGrid', () => {
  it('loads and displays matters', async () => {
    const mockMatters = [{ id: '1', name: 'Test Matter', status: 'active' }];
    jest.spyOn(api, 'getMatters').mockResolvedValue(mockMatters);

    render(<MyMattersDataGrid />);

    await waitFor(() => {
      expect(screen.getByText('Test Matter')).toBeInTheDocument();
    });
  });
});
```

### End-to-End Testing

**Playwright Tests for Critical Flows:**
```typescript
// e2e/workspace.spec.ts
test('user can navigate tabs and view matter details', async ({ page }) => {
  await page.goto('http://localhost:5173');

  // Click Matters tab
  await page.click('[data-testid="tab-matters"]');

  // Click first matter
  await page.click('[data-testid="matter-row-0"]');

  // Verify matter details displayed
  await expect(page.locator('[data-testid="matter-name"]')).toBeVisible();
});
```

---

## Future Enhancements

### Phase 2 Considerations

1. **Offline Support**
   - Service Worker for offline data access
   - IndexedDB for local caching
   - Sync queue for offline actions

2. **Real-Time Collaboration**
   - SignalR integration for live updates
   - Presence indicators for active users
   - Real-time notification delivery

3. **Advanced Analytics**
   - Power BI embedded visualizations
   - Custom chart components
   - Predictive analytics with AI

4. **Mobile Optimization**
   - Responsive breakpoints
   - Touch-optimized interactions
   - Progressive Web App (PWA) capabilities

5. **Accessibility Enhancements**
   - WCAG 2.1 AA compliance
   - Screen reader optimizations
   - Keyboard navigation improvements

---

## Open Questions & Decisions Needed

1. **Custom API Hosting:**
   - Azure App Service vs Azure Functions?
   - Recommended: App Service for consistency with existing infrastructure

2. **State Management:**
   - React Context vs Redux vs Zustand?
   - Recommended: React Context for now (simple state), Zustand if complexity grows

3. **Error Handling:**
   - Centralized error boundary vs component-level?
   - Recommended: Both (boundary for crashes, component for API errors)

4. **Analytics & Telemetry:**
   - Application Insights integration?
   - Recommended: Yes, for performance monitoring and error tracking

5. **Versioning Strategy:**
   - How to handle breaking changes in deployed Custom Page?
   - Recommended: Version parameter in URL (`?v=2.0.0`)

---

## References

- [Power Apps Custom Pages Documentation](https://learn.microsoft.com/en-us/power-apps/maker/model-driven-apps/model-app-page-overview)
- [Dataverse Web API Reference](https://learn.microsoft.com/en-us/power-apps/developer/data-platform/webapi/overview)
- [Teams App Development Guide](https://learn.microsoft.com/en-us/microsoftteams/platform/overview)
- [Fluent UI v9 Documentation](https://react.fluentui.dev/)
- [MSAL.js Documentation](https://github.com/AzureAD/microsoft-authentication-library-for-js)

---

## Appendix: File Structure

```
spaarke-workspace/
├── packages/
│   ├── ui-primitives/
│   │   ├── src/
│   │   │   ├── Calendar/
│   │   │   ├── DataGrid/
│   │   │   ├── MetricCard/
│   │   │   └── index.ts
│   │   ├── package.json
│   │   └── tsconfig.json
│   │
│   ├── workspace-core/
│   │   ├── src/
│   │   │   ├── services/
│   │   │   │   ├── DataProvider.ts
│   │   │   │   ├── DataverseWebApiClient.ts
│   │   │   │   └── CustomApiClient.ts
│   │   │   ├── hooks/
│   │   │   │   ├── useMatters.ts
│   │   │   │   ├── useActionItems.ts
│   │   │   │   └── useAnalytics.ts
│   │   │   ├── types/
│   │   │   └── index.ts
│   │   ├── package.json
│   │   └── tsconfig.json
│   │
│   ├── workspace-components/
│   │   ├── src/
│   │   │   ├── TabNavigationVariant/
│   │   │   ├── ActionableMetrics/
│   │   │   ├── MyMattersDataGrid/
│   │   │   ├── CalendarView/
│   │   │   └── index.ts
│   │   ├── package.json
│   │   └── tsconfig.json
│   │
│   ├── powerapp/
│   │   ├── src/
│   │   │   ├── auth/
│   │   │   │   └── PowerAppsAuth.ts
│   │   │   ├── index.tsx
│   │   │   └── PowerAppWorkspace.tsx
│   │   ├── vite.config.ts
│   │   └── package.json
│   │
│   ├── teams/
│   │   ├── src/
│   │   │   ├── auth/
│   │   │   │   └── TeamsAuth.ts
│   │   │   ├── index.tsx
│   │   │   └── TeamsWorkspace.tsx
│   │   ├── manifest.json
│   │   └── package.json
│   │
│   └── web/
│       ├── src/
│       │   ├── auth/
│       │   │   └── WebAuth.ts
│       │   ├── index.tsx
│       │   └── WebWorkspace.tsx
│       └── package.json
│
├── package.json (root - manages monorepo)
├── turbo.json (if using Turborepo)
└── README.md
```
