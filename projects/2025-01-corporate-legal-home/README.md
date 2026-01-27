# Corporate Legal Home Page - Prototype

## Overview
Process-centric operational workspace for corporate legal departments, designed for both **Model-Driven App** and **Microsoft Teams** integration.

## Variants

### 1. Default - 4 Section Layout
**Current Design** - Comprehensive vertical layout with all information visible.

**Layout:**
- Key Metrics (4 cards)
- Action Required (grid with filters)
- Two-column: My Matters | Critical Dates + Recent Activity

**Best For:**
- Initial prototyping and feedback
- Users with large monitors (24"+)
- Scenarios where all information must be visible

**Limitations:**
- Requires scrolling
- Information density can overwhelm
- No clear focal point

---

### 2. Tab Navigation (Clean Overview) ⭐ **Recommended**
**New Design** - Tab-based navigation with focused Overview tab.

**Key Features:**
- ✅ **Clean Overview Tab**: 5-second scan of critical items
- ✅ **Prominent Counsel Assignment**: Top-level button for assigning matters/projects
- ✅ **Integrated AI Tools**: Dedicated tab for AI analysis features
- ✅ **No Scrolling** on Overview tab
- ✅ **Clear Navigation**: Tab structure familiar to Teams/MDA users
- ✅ **Consistent Experience**: Works in both contexts

**Tab Structure:**

#### **Overview Tab** (Landing)
```
Header: [Title] [Assign to Counsel] [AI Tools] [Notifications] [Quick Actions]

Content:
├─ Key Metrics (4 cards) - ALWAYS VISIBLE
├─ Two-Column:
│  ├─ Critical Actions (Top 3) → "View All Actions"
│  └─ Upcoming Deadlines (Next 3) → "View Calendar"
└─ Matters Requiring Attention (3) → "View All Matters"
```

#### **Actions Tab**
Full Action Required grid with all filters (current design)

#### **Matters Tab**
Complete matter list with practice area filters

#### **Calendar Tab**
All critical dates in timeline view

#### **Activity Tab**
Full activity feed with type filters

#### **AI Tools Tab** (New)
- Contract Review
- Document Classification
- Risk Assessment
- Legal Research
- Matter Prediction
- Invoice Analysis

---

## Model-Driven App Integration

### Navigation Considerations
- **Tab URLs**: Each tab can be deep-linked via URL parameter
- **Context Preservation**: Selected tab persists across sessions
- **Entity Context**: Can pass matter ID to pre-filter views
- **Command Bar Integration**: Quick actions mapped to MDA command bar

### Example URL Structure
```
/main.aspx?appid={app-id}&pagetype=custom&name=corporatelegalhome&tab=actions
/main.aspx?appid={app-id}&pagetype=custom&name=corporatelegalhome&tab=matters&filter=IP
```

### Implementation Notes
- Use PCF Dataset control for data binding
- Leverage Dataverse views for filtering
- Navigate to entity forms on item click
- Use Xrm.Navigation.openAlertDialog for quick actions

---

## Microsoft Teams Integration

### Teams App Manifest
```json
{
  "staticTabs": [
    {
      "entityId": "legal-home-overview",
      "name": "Overview",
      "contentUrl": "{baseUrl}/#/overview",
      "scopes": ["personal", "team"]
    },
    {
      "entityId": "legal-home-actions",
      "name": "Actions",
      "contentUrl": "{baseUrl}/#/actions",
      "scopes": ["personal", "team"]
    }
  ]
}
```

### Teams-Specific Features
- **Adaptive Cards**: Action items rendered as adaptive cards
- **Bot Integration**: Notifications sent via Teams bot
- **@Mentions**: Tag colleagues in matter discussions
- **File Integration**: Upload documents to SharePoint from Teams
- **Calendar Sync**: Critical dates sync with Outlook calendar

### Teams Navigation
- Tabs map directly to app tabs (Overview, Actions, Matters, etc.)
- Deep linking from Teams notifications to specific items
- Context preserved when switching between Teams channels

---

## Key Features

### 1. Assign to Counsel (Prominent)
**Primary Workflow** - Assigning matters/projects to outside counsel

**Button Location**: Header (always visible, next to AI Tools)

**Workflow**:
1. Click "Assign to Counsel" button
2. Dialog opens with:
   - Matter/Project selection
   - Law firm selection (from approved vendor list)
   - Budget allocation
   - Key dates and deliverables
   - Practice area tagging
3. Creates matter record + Teams channel + SharePoint site
4. Sends invitation email to outside counsel contact

**MDA Implementation**:
- Opens Dataverse form for Matter Assignment entity
- Triggers Power Automate flow for provisioning
- Updates matter status to "Assigned"

**Teams Implementation**:
- Opens adaptive card dialog
- Creates Teams channel with external guest access
- Posts welcome message with matter details

---

### 2. AI Analysis Tools (Prominent)
**Secondary Workflow** - Leveraging AI for legal work

**Button Location**: Header (always visible, next to Assign to Counsel)

**Available Tools**:

#### Contract Review
- Upload contract PDF
- AI extracts key terms (parties, dates, obligations)
- Flags non-standard clauses
- Generates summary report

#### Document Classification
- Bulk upload documents
- AI categorizes by type (contracts, pleadings, correspondence)
- Suggests tags and metadata
- Routes to appropriate matter folders

#### Risk Assessment
- Analyzes matter or contract for risks
- Scores on risk matrix (likelihood × impact)
- Recommends mitigation strategies
- Compares to similar historical matters

#### Legal Research
- Natural language queries ("patent cases involving AI in 9th circuit")
- AI searches case law, statutes, regulations
- Summarizes relevant precedents
- Provides citations and links

#### Matter Prediction
- Predicts matter outcome (win/loss/settlement)
- Estimates final cost based on historical data
- Suggests optimal strategy
- Identifies similar past matters

#### Invoice Analysis
- Scans outside counsel invoices
- Detects billing guideline violations
- Flags rate deviations
- Suggests adjustments/write-downs

**Implementation**:
- Azure OpenAI GPT-4 for analysis
- Power Automate flows for orchestration
- SharePoint for document storage
- Dataverse for results tracking

---

## Design Decisions

### Why Tab Navigation?

1. **Cognitive Load**: Reduces information overwhelm by showing only relevant content
2. **Familiar Pattern**: Users know tabs from Outlook, Teams, browsers
3. **Scalability**: Can add new tabs without cluttering interface
4. **Mobile-Friendly**: Tabs work well on tablets/phones
5. **Deep Linking**: Each tab is a distinct URL for sharing
6. **Analytics**: Can track which tabs are most used

### Why "Assign to Counsel" is Prominent?

This is a **core process** that happens frequently:
- New matters from business units
- RFP responses requiring outside help
- Specialized expertise needs
- Litigation requiring local counsel

Making it a top-level button:
- Signals importance to users
- Reduces clicks (no hunting in menus)
- Tracks usage metrics
- Can trigger guided workflows

### Why Dedicated AI Tools Tab?

AI tools are **transformative but optional**:
- Not every user needs them every day
- Deserve their own space to explore
- Education/onboarding opportunity
- Can expand with new tools over time

Separate tab allows:
- Detailed tool descriptions
- Usage statistics per tool
- Tool-specific settings
- Featured tool spotlights

---

## Responsive Design

### Desktop (1920x1080)
- Full tab navigation
- Two-column layouts on Overview
- All buttons visible in header

### Tablet (1024x768)
- Tab navigation preserved
- Columns stack vertically
- Quick actions moved to overflow menu

### Mobile (375x667)
- Tabs become dropdown selector
- Single column layout
- Notification badge on menu icon
- Quick actions in bottom sheet

---

## Accessibility

### Keyboard Navigation
- **Tab**: Navigate between tabs, buttons, items
- **Enter/Space**: Activate buttons and links
- **Arrow Keys**: Navigate within tab list
- **Esc**: Close dialogs and menus

### Screen Reader Support
- Tab labels announced with counts ("Actions, 6 items")
- Metric cards announce value and trend
- Action items include priority and age
- All buttons have aria-labels

### Color Contrast
- All text meets WCAG 2.1 AA (4.5:1)
- Badge colors tested in dark mode
- Focus indicators clearly visible
- Status indicators use icons + color

---

## Performance Considerations

### Initial Load
- Fetch only Overview tab data on first load
- Lazy load other tabs on navigation
- Cache tab content for instant switching

### Data Refresh
- Overview metrics refresh every 60 seconds
- Action items refresh when tab is active
- Polling disabled when tab is inactive
- Manual refresh button available

### Virtual Scrolling
- Activity feed uses virtual scrolling (1000+ items)
- Matter list uses pagination (50 per page)
- Infinite scroll for calendar timeline

---

## Future Enhancements

### Phase 2 (Next Quarter)
- [ ] Customizable dashboard (drag-drop widgets)
- [ ] Saved filters and views
- [ ] Role-based tab visibility
- [ ] Matter collaboration workspace (embedded Teams)
- [ ] Advanced reporting and analytics

### Phase 3 (6 Months)
- [ ] Mobile native app (iOS/Android)
- [ ] Offline mode support
- [ ] Voice commands ("Show me critical actions")
- [ ] Natural language queries
- [ ] Predictive notifications

---

## Testing Checklist

### Functional Testing
- [ ] All tabs navigate correctly
- [ ] Filters persist within tabs
- [ ] Deep links work from external sources
- [ ] Notifications open correct context
- [ ] Quick actions trigger proper workflows

### Integration Testing
- [ ] MDA command bar integration
- [ ] Teams tab rendering
- [ ] SharePoint document library
- [ ] Power Automate flows
- [ ] Dataverse entity updates

### Accessibility Testing
- [ ] Keyboard-only navigation
- [ ] NVDA/JAWS screen reader
- [ ] Color contrast validation
- [ ] Focus trap in dialogs
- [ ] ARIA labels correct

### Performance Testing
- [ ] Initial load < 2 seconds
- [ ] Tab switching < 500ms
- [ ] Virtual scrolling smooth at 60fps
- [ ] Memory usage stable (no leaks)
- [ ] Works offline (cached data)

---

## Related Documentation

- [Legal Operations Best Practices](./LEGAL_OPERATIONS_BEST_PRACTICES.md) - Strategic guidance
- [ADR-021: Fluent UI v9](../../docs/adr/ADR-021-fluentui-v9.md) - Design system compliance
- [ADR-011: Dataset PCF Patterns](../../docs/adr/ADR-011-dataset-pcf-patterns.md) - MDA integration
- [ADR-022: Platform Libraries](../../docs/adr/ADR-022-platform-libraries.md) - React 16 compatibility

---

## Screenshots

### Tab Navigation Variant - Overview Tab
[TODO: Add screenshot after implementation]

### Tab Navigation Variant - AI Tools Tab
[TODO: Add screenshot after implementation]

### Default Variant - Full Layout
[See current screenshot in conversation]

---

## Feedback

Please test both variants and provide feedback on:
1. Which layout feels more intuitive?
2. Is the counsel assignment workflow clear?
3. Are AI tools discoverable?
4. Does navigation make sense for your role?
5. Any features missing from Overview tab?

**Submit feedback**: [Link to feedback form or Teams channel]
