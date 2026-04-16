# NewsFeedApp

A React Native news feed app built for the AutomatedPros technical assessment. Pulls stories from the Hacker News Firebase API.

---

## Setup

### Prerequisites

- Node 18+
- Ruby (for Bundler / CocoaPods)
- Xcode 15+ (iOS)
- Android Studio with API 30+ emulator

### Install

```bash
npm install
```

### iOS

```bash
cd ios && bundle install && bundle exec pod install && cd ..
npx react-native run-ios
```

### Android

```bash
npx react-native run-android
```

### Tests

```bash
npm test
```

---

## Architecture

### Folder structure (feature-based)

```
src/
  features/
    articles/
      api/          hackernews.ts (fetch layer, plain fetch, no axios)
      assets/       placeholder.png (favicon fallback image)
      components/   ArticleCard, SortToggle, SearchBar
      screens/      ArticleListScreen, ArticleDetailScreen
      store/        articlesSlice (RTK slice + thunk + selector)
      types/        Story, SortMode
      utils/        parseDomain, relativeTime, faviconUrl
    bookmarks/
      screens/      BookmarksScreen
      store/        bookmarksSlice (RTK slice + AsyncStorage hydration thunk)
  navigation/       RootNavigator, navigation types
  shared/
    components/     SkeletonLoader, EmptyState, ErrorState, OfflineBanner
  store/            configureStore, RootState, AppDispatch, typed hooks
```

Each feature owns its API, state, and UI. Shared components in `shared/` only take primitive props. They know nothing about any specific feature.

### State management: Redux Toolkit

I went with Redux Toolkit over Zustand. Zustand is great for smaller apps, but here I wanted DevTools support out of the box. Being able to time-travel through dispatched actions is genuinely useful when debugging things like bookmark persistence across tab switches.

The slice structure also gives you a clear home for everything. Async fetch logic lives in the thunk, shape in the reducer, derived data in a selector. With Zustand you can put logic anywhere, which is fine when it's just you, but gets hard to navigate on a team.

`createAsyncThunk` wires up `pending`/`fulfilled`/`rejected` automatically, so I didn't have to manage loading and error state by hand. And `selectSortedFilteredStories` with `createSelector` means the sort+filter only reruns when the actual data or query changes, not on every keystroke.

The typed `useAppDispatch` and `useAppSelector` hooks in `src/store/index.ts` also save per-file type annotations on every dispatch call, which adds up across a full app.

### Persistence: AsyncStorage

Bookmarks are saved with `@react-native-async-storage/async-storage`. MMKV would be faster (synchronous, JSI-based) but needs native linking and there's no real benefit at this data scale. The catch with AsyncStorage is that hydration is async, so on a cold start there's a brief moment where bookmarks aren't loaded yet. I handle that by hydrating in `AppBootstrap` before the navigation tree mounts.

### Navigation

React Navigation v6:
- `createNativeStackNavigator` for ArticleList to ArticleDetail (native transitions are worth it over the JS stack)
- `createBottomTabNavigator` for the News and Bookmarks tabs

Scroll position is saved in Redux (`scrollOffset`) and restored on the `focus` event via `flatListRef.scrollToOffset`. Simpler than the React Navigation scroll restore API and it survives tab switches.

### Performance decisions

| Technique | Where | Why |
|---|---|---|
| `React.memo` | ArticleCard, SortToggle, SearchBar | Stops re-renders when the parent updates for unrelated reasons |
| `useCallback` on handlers | ArticleListScreen | Stable references so memoised children don't re-render unnecessarily |
| `keyExtractor` | FlatList | Stable keys prevent full list reconciliation |
| `getItemLayout` | FlatList | No height measurement pass; O(1) scroll-to-index |
| `useMemo` on ListHeaderComponent | ArticleListScreen | Header only recreates when sortMode or search handler changes |
| `removeClippedSubviews` + `windowSize` | FlatList | Less memory pressure; off-screen native views get unmounted |
| 300 ms debounce | SearchBar | Filtering is client-side, but no reason to run it on every keypress |

---

## Known trade-offs

| Area | Decision | Trade-off |
|---|---|---|
| `getItemLayout` fixed height | Simple, fast | Long titles get clipped; FlashList handles variable heights better |
| No pagination | Fetch first 20 only | Production needs cursor-based pagination or infinite queries |
| Offline cache | In-memory only | Cold-restart offline needs `persistQueryClient` or SQLite |
| Favicon default source | `defaultSource` prop | Ignored on Android (RN limitation); a shimmer would be better |
| Bookmarks to ArticleDetail navigation | `CompositeNavigationProp` | A shared root-level `ArticleDetail` screen would be cleaner |

If I had more time: FlashList instead of FlatList, react-query for server-state caching with offline persistence, Detox E2E tests, and moving `ArticleDetail` to the root navigator so both tabs share it without any navigation type gymnastics.

---

## Section 02: Technical Questions

### Q1: Bridge vs JSI and the New Architecture

The old Bridge works by serialising everything to JSON, passing it through an async queue, and deserialising it on the native side. Most of the time this is fine. But under high-frequency scenarios like fast FlatList scrolling or animated gestures, you start dropping frames because the JS thread, shadow thread, and main thread can only talk through that queue, and they never share memory directly.

JSI removes the serialisation entirely. It exposes C++ host objects directly to the JS runtime, so JS can call native code synchronously like a normal function call. Both sides share the same heap. That's what actually fixes the fast-scroll jank. The layout engine and JS aren't bottlenecked by an async queue anymore.

The New Architecture builds on top of this. **Fabric** makes the layout tree synchronous and C++-based, which unlocks concurrent React features like Suspense and transitions. **TurboModules** lazy-loads native modules instead of registering everything at startup. The old way could add hundreds of milliseconds to cold start on a large app. Together they make the JS/native boundary much less of a concern from a performance standpoint.

### Q2: Diagnosing a Janky FlatList

First thing is to actually measure it rather than guess. Open the Flipper Performance plugin, record a scroll session, and check whether frames are dropping on the JS thread or the UI thread. The fix is different for each. Don't profile in debug mode; the bundle is unoptimised and the numbers won't reflect production.

If it's JS-thread drops, the usual suspect is unnecessary re-renders. Wrap list items in `React.memo` and add a quick `console.log` inside the render. If unchanged items are re-rendering, the parent is almost certainly passing an unstable prop. The most common case is an inline `renderItem` arrow function defined in JSX. Move it outside the component and wrap `onPress` handlers with `useCallback`.

After that, add `getItemLayout` if it's not there. Without it, RN does a native height measurement pass for every rendered item. Providing a fixed height turns that into a constant-time lookup, which matters on a long list.

Then tune the FlatList parameters: `removeClippedSubviews={true}`, drop `windowSize` to around 7-10, and lower `maxToRenderPerBatch` and `updateCellsBatchingPeriod` to stop RN from aggressively rendering everything at once during a fast scroll.

If none of that gets you to 60 fps, switch to FlashList. It recycles cell instances instead of unmounting and remounting them, so allocations during scroll are essentially constant regardless of list length.

### Q3: useCallback and useMemo

`useCallback` pays off when you're passing a function as a prop to a `React.memo`-wrapped component. A FlatList with 500 memoised cells gets `renderItem` inline and every parent re-render (sort toggle, search input) creates a new function reference. `memo` uses `Object.is` for prop comparison, sees a new reference, and re-renders all 500 cells even though none of their data changed. `useCallback` with stable dependencies keeps the reference stable and lets `memo` do its job. On a 500-item list that's not a trivial win.

`useMemo` gets abused. People reach for it as a default "performance thing" but it isn't free. It stores the previous value and deps array, runs `Object.is` on every dep every render, and only skips the work if nothing changed. For something like `items.filter(i => i.pinned)` on a 4-item list that rarely re-renders, the bookkeeping costs more than just running the filter. The React docs are pretty direct on this: only memoize when you've measured a real bottleneck, not as a precaution.

### Q4: State Management Decision

For a 12-screen app with auth, theme, and a cart, I'd go with **Redux Toolkit** and layer in RTK Query as the API surface grows.

Context works fine for things that change rarely (theme, locale) but it doesn't scale to frequent updates. Every consumer re-renders on every value change, and the only workaround is splitting contexts, which just trades one problem for another. There's no selector pattern, no middleware, no devtools. It's really dependency injection rather than state management.

RTK gives you a predictable structure across the whole app. Async logic lives in the thunk, shape in the reducer, derived data in the selector. You always know where to look. Redux DevTools with time-travel debugging is genuinely useful when you're tracing an auth flow or a cart mutation that happened several actions ago. At 12 screens with a team, having consistent conventions pays for itself.

Zustand is a solid pick for a prototype or a smaller solo project where you want less ceremony and no provider setup. I'd probably use it for a side project. But at this scale I'd rather have the structure that RTK enforces.

### Q5: Offline-First UX Strategy

For detecting connectivity I'd subscribe to `@react-native-community/netinfo` in a root-level effect and store the status in Redux. When offline, show a non-blocking banner that slides in from the top, not a modal. A modal stops the user from reading what's already cached, which defeats the purpose.

For caching, after a successful fetch I'd save the response to AsyncStorage with a timestamp and immediately serve it on the next launch while a background fetch runs in parallel. This way the UI is never blank on a slow connection. If the data needs to be searchable offline, SQLite via `op-sqlite` is a better fit than AsyncStorage for that.

Cache invalidation for a news feed is pretty simple. A 5-10 minute TTL works fine since HN stories don't really change after they're posted. Store `fetchedAt` with the payload, check it on hydration, and if it's expired serve the cache and kick off a background refresh. For mutable data you'd want to lean on ETag or `Last-Modified` headers from the server.

For a production app I'd pull in TanStack Query with `persistQueryClient`. It handles all the stale/loading/error states, background refetch, TTL, and retry logic out of the box, and offline persistence is just a plugin. For full relational offline storage (like saving article bodies), WatermelonDB is built for exactly that.

One thing worth calling out: `netinfo` tells you the device thinks it's connected, not that your specific API is reachable. A VPN or DNS failure returns `isConnected: true` while every fetch fails silently. Keep fetch errors separate from the offline banner. They're different problems and need different handling.
