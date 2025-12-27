# Adding a Module

This guide explains how to add a new module to the Spaarke UX Prototype.

## Overview

Modules are feature areas like Matters, Projects, Documents, etc. Each module typically has:
- A list page
- A detail page
- Module-specific components

## Step-by-Step

### 1. Create Module Directory

```bash
mkdir -p src/modules/{module-name}
```

### 2. Create List Page

Create `{ModuleName}List.tsx`:

```tsx
import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  makeStyles,
  tokens,
  Text,
  Card,
  Button,
} from '@fluentui/react-components';
import { Add24Regular } from '@fluentui/react-icons';

const useStyles = makeStyles({
  container: {
    padding: tokens.spacingHorizontalL,
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: tokens.spacingVerticalL,
  },
  title: {
    fontWeight: tokens.fontWeightSemibold,
  },
});

export function {ModuleName}List() {
  const styles = useStyles();
  const navigate = useNavigate();

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <Text size={600} className={styles.title}>
          {Module Name}
        </Text>
        <Button appearance="primary" icon={<Add24Regular />}>
          New {Item}
        </Button>
      </div>
      <Card>
        {/* DataGrid or list content */}
      </Card>
    </div>
  );
}
```

### 3. Create Detail Page

Create `{ModuleName}Detail.tsx`:

```tsx
import React from 'react';
import { useParams } from 'react-router-dom';
import { TabList, Tab } from '@fluentui/react-components';
import { RecordHeader } from '@/layouts/RecordHeader';
import { TwoColumnLayout } from '@/layouts/TwoColumnLayout';

export function {ModuleName}Detail() {
  const { id } = useParams<{ id: string }>();
  const [selectedTab, setSelectedTab] = React.useState('overview');

  // Fetch item by id from mock data

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <RecordHeader
        title="{Item Name}"
        subtitle="{Subtitle}"
        status="active"
        backPath="/{module-path}"
      />
      <TabList
        selectedValue={selectedTab}
        onTabSelect={(_, data) => setSelectedTab(data.value as string)}
      >
        <Tab value="overview">Overview</Tab>
        {/* Add more tabs */}
      </TabList>
      <TwoColumnLayout
        primary={/* Primary content */}
        secondary={/* Secondary content */}
      />
    </div>
  );
}
```

### 4. Create Module Index

Create `index.tsx`:

```tsx
import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { {ModuleName}List } from './{ModuleName}List';
import { {ModuleName}Detail } from './{ModuleName}Detail';

export function {ModuleName}Module() {
  return (
    <Routes>
      <Route index element={<{ModuleName}List />} />
      <Route path=":id" element={<{ModuleName}Detail />} />
    </Routes>
  );
}
```

### 5. Add Route to App

In `/src/app/App.tsx`, add the route:

```tsx
import { {ModuleName}Module } from '@/modules/{module-name}';

// In Routes:
<Route path="/{module-path}/*" element={<{ModuleName}Module />} />
```

### 6. Add Navigation Item

In `/src/components/NavRail.tsx`, add to `navItems`:

```tsx
{
  id: '{module-id}',
  label: '{Module Name}',
  icon: <{Icon}24Regular />,
  path: '/{module-path}',
}
```

And add to `activeIcons`:

```tsx
'{module-id}': <{Icon}24Filled />,
```

### 7. Create Mock Data (if needed)

Add mock data file in `/src/data/mock/{module-name}.ts` and export from index.

### 8. Add Types (if needed)

Add TypeScript interfaces to `/src/types/index.ts`.

## Checklist

- [ ] Module directory created
- [ ] List page implemented
- [ ] Detail page implemented
- [ ] Module index with routing
- [ ] Route added to App
- [ ] Navigation item added
- [ ] Mock data created
- [ ] Types defined
- [ ] Pattern checklist completed
