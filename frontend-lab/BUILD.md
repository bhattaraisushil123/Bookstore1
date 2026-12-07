
# Vite Build Optimization Report

## 1. Before Optimization

| Metric | Result |
|---|---|
| JavaScript file count | Fill after baseline build |
| Total JavaScript size | Fill after baseline build |
| Total gzip size | Fill after baseline build |
| Largest chunk | Fill after baseline build |

### Build command

```bash
npm run build
```

## 2. After Optimization

| Metric | Result |
|---|---|
| JavaScript file count | Fill after optimized build |
| Total JavaScript size | Fill after optimized build |
| Total gzip size | Fill after optimized build |
| Largest chunk | Fill after optimized build |

## 3. Lazy Loading

Implemented React.lazy() and Suspense for:

- Home
- Users
- UserDetail
- Login
- Dashboard
- NotFound
- ChartDemo

Users page is prefetched when hovering over its navigation link.

HeavyChart is loaded dynamically when the user clicks the Load Chart button.

## 4. Chunk Map

| Chunk | Responsibility |
|---|---|
| index-*.js | Main application |
| react-vendor-*.js | React and React Router |
| query-*.js | TanStack Query |
| Users-*.js | Users page |
| UserDetail-*.js | User details page |
| ChartDemo-*.js | Chart demo page |
| HeavyChart-*.js | Heavy chart component |

Actual chunk names may differ depending on the build.

## 5. Treemap Screenshot

Insert screenshot from dist/stats.html here.

## 6. Top 3 Largest Modules

| Module | Size | Action |
|---|---|---|
| Module 1 | Actual size | Accept/Replace/Lazy-load/Drop |
| Module 2 | Actual size | Accept/Replace/Lazy-load/Drop |
| Module 3 | Actual size | Accept/Replace/Lazy-load/Drop |

## 7. Webpack Mapping

```javascript
module.exports = {
  entry: './src/main.jsx',

  output: {
    filename: '[name].[contenthash].js',
    clean: true,
  },

  optimization: {
    splitChunks: {
      chunks: 'all',
    },
  },
};
```

## 8. Cache Note

Hashed filenames change when file content changes.

This allows browsers to cache unchanged assets using:

Cache-Control: public, max-age=31536000, immutable

## 9. Short Answers

### Why does Vite development start faster than Webpack?

Vite uses native ES modules during development and avoids bundling the entire application before starting the development server.

### What does tree-shaking need?

Tree-shaking works best with ES modules (import/export) because their dependencies can be analyzed statically.

### Why do vendor chunks help caching?

Vendor chunks separate third-party libraries from application code. If application code changes but dependencies remain unchanged, browsers can reuse cached vendor files.

