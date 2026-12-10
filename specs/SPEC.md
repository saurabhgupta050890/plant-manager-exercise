## Application

A plant management application to view and manage inventory, machine status and parts of a manufacturing plant.

## Goal

Create a react application (frontend only) that can be used to manage the inventory of a manufacturing plant. The application should have the following pages:

- **Dashboard**: A overview of the plants inventory, machines and critical parts. Should show charts for inventory distribution and machine status by category.
- **Inventory Management**: The inventory management section should allow users to view, add, edit, and delete inventory items. Use table to list items and dialog to show item details.
- **Machine Status**: The machine status section should display the current status of all machines in the plant. Use cards to display machine status and dialog to edit machine status.
- **Parts Management**: The parts management section should allow users to view, add, edit, and delete parts for each machine. Use table to list parts and dialog to show part details.

## Mock Api

Create mock APIs for each of the features that can be used to populate data in the UI.

## Data Model

- A plant can have multiple machines.
- A machine can have multiple parts.
- A machine can have multiple inventory items.
- An inventory item can have multiple parts.

## Tech Stack

- React
- Tailwind
- Shadcn UI
- Tanstack Query
- Tanstack Router

## Pages

### Dashboard

- Should show total inventory items, total machines and total parts.
- Should show inventory distribution by category as a pie chart.
- Should show machine status by category as a bar chart.
- Should show safety incidents in the last 24 hours as a chart.
- Should show maintainence cost bar chart for calendar year.
- Should show top 10 critical parts
- Should show recent activity table (10 records)
- Should be responsive

### Inventory Management

- Should show inventory items in a table
- Should show item details in a dialog
- Should be responsive
- Use a table with pagination (limit 20 records per page)

### Machine Status

- Should show machine status in cards
- Should show machine details in a dialog
- Should be responsive
- Sort machines by status (critical > warning > normal)

### Parts Management

- Should show parts in a table
- Should show part details in a dialog
- Should be responsive
- Use a table with pagination (limit 20 records per page)

### Components

- Use shadcn charts for all charts
- Use shadcn table for all tables
- Use shadcn dialog for all dialogs
- Use shadcn card for all cards

#### Table component

- A core table component that can be used across the application.
- It should support search, pagination, sorting and filtering.
- It should be responsive.
- It should support row selection.
- Should support, loading, error, empty and data states
- It will take colunms and data as props
- All table should use this component.

```ts
type TableProps<T extends { id: string }> = {
  columns: ColumnDef<T>[];
  data: T[];
  onPageChange?: (page: number) => void; // Show pagination only when this prop is provided and items count is greater than page size
  messages?: {
    loading?: string;
    error?: string;
    empty?: string;
  };
};

type ColumnDef<T extends { key: string }> = {
  header: string;
  accessor?: keyof T; // `key` will be used as default accessor
  rendor?: (row: T) => React.ReactNode;
  sortable?: boolean;
  sorter?: (a: T, b: T) => number;
};
```

## Data Access

The frontend uses a layered, read-only data architecture designed so the mock backend can be swapped for a real HTTP backend without changing pages or TanStack Query hooks:

```text
Pages / Components
    -> TanStack Query Layer (src/queries/)
        -> Resource API Functions (src/api/{dashboard,inventory,machines,parts}.ts)
          - mockAPI (src/api/mock) -> mockDb (src/api/mock/data/)
          - realBackend (src/api/httpClient)
```

### Data Decisions

- Use single plant with plantId in all other data objects.
- All API responses should be paginated and include total count.
- Sorting, pagination, filtering and search parameters will be part of query params and server driven.
- Centralized wrapper function to make api calls with runtime abstraction to use mockAPI
- Read only operations are allowed for now.
- Tanstack query layer with keys for each resource type.
- Caching is enabled at tanstack query layer.
