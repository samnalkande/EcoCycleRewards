# E-Waste Collection Platform - Comprehensive Design Guidelines

## Design Approach
**Reference-Based Approach**: Drawing inspiration from TerraCycle's environmental platform aesthetic and Swiggy's real-time tracking interface, creating a hybrid experience that balances education, gamification, and logistics tracking.

## Core Design Principles
- **Environmental Trust**: Clean, eco-conscious design that communicates sustainability
- **Gamified Engagement**: Reward system feels exciting and motivating, not transactional
- **Clarity in Tracking**: Real-time updates are transparent and easy to understand
- **Progressive Disclosure**: Complex features revealed as users need them

## Color System

### Primary Palette (User-Specified)
- **Primary Green**: 145 47% 57% (eco green #2ECC71) - CTAs, primary buttons, success states
- **Forest Green**: 145 39% 48% (secondary #27AE60) - navigation, headers, secondary actions
- **Reward Gold**: 38 82% 52% (accent #F39C12) - token displays, gamification elements, achievements
- **Clean White**: 0 0% 100% (background #FFFFFF) - main backgrounds, cards
- **Dark Slate**: 210 29% 24% (text #2C3E50) - primary text, headings
- **Mint Success**: 168 76% 42% (#1ABC9C) - confirmation states, completed pickups
- **Alert Orange**: 27 79% 52% (#E67E22) - warnings, pending actions

### Dark Mode Adaptation
- Background: 210 29% 12% (dark slate variation)
- Card surfaces: 210 20% 18%
- Text: 0 0% 95%
- Maintain green/gold accent colors with slightly reduced saturation (40-45%)

## Typography

### Font Families
- **Primary**: Inter (via Google Fonts) - UI elements, body text, forms
- **Display**: Poppins (via Google Fonts) - headings, hero text, feature titles

### Type Scale
- Hero/H1: text-5xl md:text-6xl font-bold (Poppins)
- H2/Section: text-4xl font-bold (Poppins)
- H3/Cards: text-2xl font-semibold (Poppins)
- Body: text-base leading-relaxed (Inter)
- Small/Meta: text-sm (Inter)
- Token Display: text-3xl font-bold (Poppins) with gold color

## Layout System

### Spacing Primitives
Primary spacing units: **4, 6, 8, 12, 16, 20** (tailwind units)
- Component padding: p-6 or p-8
- Section spacing: py-16 md:py-20
- Card gaps: gap-6 or gap-8
- Form fields: space-y-4 or space-y-6

### Grid System
- Container: max-w-7xl mx-auto px-6
- Two-column splits: grid-cols-1 lg:grid-cols-2 gap-12
- Feature grids: grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8
- Dashboard: grid-cols-1 lg:grid-cols-3 gap-6 (2:1 ratio for main/sidebar)

## Component Library

### Landing Page Components

**Hero Section**
- Full-width impactful section with environmental imagery backdrop
- Large hero image showing e-waste collection in action or environmental impact
- Overlay with semi-transparent dark gradient for text readability
- Centered headline (text-5xl) + subheadline (text-xl) + dual CTAs
- Primary CTA: solid green button, Secondary: outline white button with blur background
- Height: min-h-screen with content vertically centered

**Impact Statistics Bar**
- Full-width strip below hero with 3-4 key metrics
- Grid layout with large numbers (text-4xl gold) + descriptive labels
- Background: subtle green tint (145 47% 95%)
- Icons from Heroicons accompanying each stat

**How It Works Section**
- 3-column grid showing process steps (Upload → Pickup → Earn)
- Large circular step numbers with green background
- Icon + title + description for each step
- Connecting lines/arrows between steps on desktop

**Tokenized Rewards Explanation**
- Two-column layout: left text, right visual (coin/token animation or graphic)
- Weight-to-token conversion chart/table
- Gamified progress visualization showing reward tiers

**Environmental Education Cards**
- 2-column grid of impact cards with images
- Each card: image top, content below with green accent border-top
- Statistics, facts, and visual comparisons about e-waste impact

**CTA Footer Section**
- Centered bold headline + description
- Large prominent "Start Recycling" button
- Background: gradient from forest green to primary green

### User Dashboard Components

**Dashboard Header**
- Welcome message with user name
- Token balance display: large gold numbers with coin icon
- Quick stats: items submitted, pending pickups, total impact
- Sticky top navigation with logout option

**Upload E-Waste Card**
- Prominent card with photo upload dropzone
- Drag-and-drop area with dashed border (green when active)
- Multiple file preview thumbnails (grid layout)
- Form fields: item type dropdown, description textarea, estimated weight input
- Token estimate calculator showing potential earnings in real-time
- Submit button: full-width green with loading state

**My Submissions Grid**
- Card-based grid (2-3 columns) of submitted items
- Each card: thumbnail image, item name, weight, token value
- Status badge: color-coded (orange=pending, blue=scheduled, green=completed)
- Expandable details on click

**Pickup Tracker Widget**
- Sidebar widget with current pickup status
- Progress stepper: Submitted → Scheduled → In Transit → Completed
- Estimated arrival countdown timer when in transit
- Map preview thumbnail (clickable to full simulation)

**Collection History Table**
- Sortable table: Date, Item, Weight, Tokens, Status
- Pagination for long lists
- Monthly grouping with totals

### Pickup Simulation Interface

**Interactive Map Display**
- Full-width map container (using Leaflet or Mapbox)
- Animated collection van icon moving along route
- User location marker (green pin)
- Route polyline with gradient showing progress
- ETA bubble floating above van icon

**Status Panel (Overlay)**
- Semi-transparent card overlay on map (bottom-left)
- Large status heading (e.g., "Van is 5 minutes away")
- Driver details: name, photo, rating
- Contact button (call/message)
- Real-time updates feed

### Admin Panel Components

**Admin Dashboard Grid**
- 4-column stat cards: Total Users, Pending Pickups, Tokens Distributed, Monthly Weight
- Each card: large number, trend indicator (↑/↓), mini chart
- Color-coded based on metric type

**User Management Table**
- Sortable/filterable table with avatar, name, email, tokens, join date
- Action buttons: view details, edit, suspend
- Inline token adjustment controls
- Export to CSV option

**E-Waste Records View**
- Filterable card grid or table view toggle
- Filters: status, date range, item type, user
- Bulk actions: approve, schedule pickup, assign tokens
- Photo gallery modal for item verification

**Pickup Scheduler**
- Calendar view (week/month) with pickup markers
- Drag-and-drop scheduling
- Route optimization suggestions
- Driver assignment dropdown

**Token Distribution Panel**
- Weight-to-token conversion rules table (editable)
- Bulk token adjustment tools
- Token history log with audit trail

## Interactive Elements

**Buttons**
- Primary: bg-[145_47%_57%] text-white rounded-lg px-6 py-3 font-semibold hover:bg-[145_47%_50%]
- Secondary: border-2 border-[145_47%_57%] text-[145_47%_57%] rounded-lg px-6 py-3 font-semibold
- Outline on images: backdrop-blur-md bg-white/20 border-white/40
- Disabled: opacity-50 cursor-not-allowed

**Cards**
- White background, subtle shadow: shadow-md hover:shadow-lg transition-shadow
- Rounded corners: rounded-xl
- Border: border border-gray-200 (light mode)
- Padding: p-6 or p-8

**Form Inputs**
- Border: border-2 border-gray-300 focus:border-[145_47%_57%]
- Rounded: rounded-lg
- Padding: px-4 py-3
- Dark mode: bg-[210_20%_18%] border-gray-600

**Badges**
- Rounded-full px-3 py-1 text-sm font-medium
- Pending: bg-orange-100 text-orange-700
- Scheduled: bg-blue-100 text-blue-700
- Completed: bg-green-100 text-green-700

## Iconography
- **Library**: Heroicons (outline for navigation, solid for actions)
- **Key Icons**: Trash (e-waste), Truck (pickup), Coin (tokens), MapPin (location), CheckCircle (success)

## Images

**Hero Image**
- Large, impactful hero image showing environmental impact or e-waste collection
- Suggested: Aerial view of e-waste recycling facility, or close-up of electronics being sorted
- Overlay: dark gradient from bottom to maintain text readability
- Position: background cover, center

**Section Images**
- Impact cards: Before/after comparisons, infographics showing e-waste statistics
- How It Works: Illustrated icons or photos of each step
- Testimonials: User photos with successful recycling stories
- Environmental education: Powerful imagery of e-waste impact and solutions

**Dashboard Images**
- User uploaded e-waste photos (thumbnails in grids)
- Placeholder images for empty states (illustration style)

## Animation Guidelines
- **Minimal approach**: Use transitions sparingly for polish, not distraction
- Token counter: Animated counting effect when tokens are added
- Map van movement: Smooth transition along route path (2-3 second intervals)
- Card hover: Subtle lift (translateY -2px) with shadow increase
- Form validation: Gentle shake on error
- Loading states: Spinner or skeleton screens, never blocking overlays

## Responsive Behavior
- Mobile: Single column, collapsible navigation, bottom-fixed CTAs
- Tablet: 2-column grids, side navigation drawer
- Desktop: Full multi-column layouts, persistent sidebar navigation
- Breakpoints: sm:640px, md:768px, lg:1024px, xl:1280px