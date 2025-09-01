# Help Content Structure

This directory contains the modular help content for SKDL.io, organized by feature/route for better maintainability.

## 📁 File Structure

```
help/
├── types.ts              # TypeScript interfaces and types
├── index.ts              # Main export file that combines all content
├── README.md             # This documentation file
├── general.ts            # General help content (fallback)
├── dashboard.ts          # Dashboard help content
├── calendar.ts           # Calendar/scheduling help content
├── staff.ts              # Staff management overview help
├── employees.ts          # Employee management help
├── leave.ts              # Leave management help
├── cost-centres.ts       # Cost centre management help
├── settings.ts           # Settings help content
└── home.ts               # Home page help content
```

## 🏗️ Architecture

### **Modular Design**
Each help topic is stored in its own file for:
- **Easier maintenance**: Find and edit specific help content quickly
- **Better organization**: Clear separation of concerns
- **Reduced merge conflicts**: Multiple developers can work on different help topics
- **Type safety**: Each file imports the `HelpContent` type

### **Type Safety**
```typescript
// types.ts
export interface HelpContent {
  title: string;
  content: string;
  links?: Array<{
    text: string;
    url: string;
  }>;
}
```

### **Centralized Export**
```typescript
// index.ts
export const helpContent: HelpContentMap = {
  general,
  dashboard,
  calendar,
  // ... all help topics
};
```

## 📝 Adding New Help Content

### **1. Create a new help file**
```typescript
// help/new-feature.ts
import type { HelpContent } from './types';

export const newFeature: HelpContent = {
  title: 'New Feature Help',
  content: `
# New Feature

Your markdown content here with **bold** and *italic* text.

- List items
- More items

1. Numbered lists
2. Work too
  `,
  links: [
    { text: 'Learn more', url: '/docs/new-feature' }
  ]
};
```

### **2. Add to the index file**
```typescript
// index.ts
import { newFeature } from './new-feature';

export const helpContent: HelpContentMap = {
  // ... existing content
  'new-feature': newFeature, // Use the key that matches your route
};
```

### **3. Update route mapping (if needed)**
```typescript
// $lib/stores/help.ts
function pathToHelpTopic(path: string): string {
  // ... existing mappings
  if (path.startsWith('/new-feature')) return 'new-feature';
  // ...
}
```

## 🎨 Markdown Formatting

The help content supports enhanced markdown with Tailwind CSS classes:

### **Headers**
- `# Header` → `<h1 class="text-2xl font-bold text-gray-900 mb-4">`
- `## Header` → `<h2 class="text-xl font-semibold text-gray-800 mb-3 mt-6">`
- `### Header` → `<h3 class="text-lg font-medium text-gray-700 mb-2 mt-4">`

### **Text Formatting**
- `**bold**` → `<strong class="font-semibold">`
- `*italic*` → `<em class="italic">`

### **Lists**
- `- item` → Unordered list with `list-disc list-inside`
- `1. item` → Ordered list with `list-decimal list-inside`

### **Paragraphs**
- Regular text → `<p class="mb-3 text-gray-700 leading-relaxed">`

## 🔗 Links

Each help topic can include related links:
```typescript
links: [
  { text: 'Documentation', url: '/docs/feature' },
  { text: 'Video tutorial', url: '/tutorials/feature' }
]
```

## 🚀 Benefits of This Structure

1. **Scalability**: Easy to add new help topics as features grow
2. **Maintainability**: Each topic is isolated and easy to find
3. **Collaboration**: Multiple developers can work on different help topics
4. **Type Safety**: TypeScript ensures consistent structure
5. **Performance**: Only loads the help content that's needed
6. **Testing**: Each help topic can be tested independently

## 📋 Migration from Single File

This structure replaces the previous `helpContent.ts` file that contained all help content in one massive object. The new structure provides the same functionality but with better organization and maintainability. 