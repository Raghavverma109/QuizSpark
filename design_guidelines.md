# Design Guidelines: Online Quiz Application

## Design Approach

**Hybrid Approach**: Material Design System foundation with gamification-inspired visual enhancements drawn from Kahoot, Quizlet, and Duolingo. This balances educational utility with engaging learning experiences.

**Core Principles**:
- Clarity over decoration - quiz content must be immediately scannable
- Progressive disclosure - reveal complexity as users engage deeper
- Positive reinforcement through color and micro-feedback
- Role-appropriate interfaces (Student playful, Admin professional)

## Color Palette

**Primary Colors (Brand)**:
- Primary: 245 85% 58% (Vibrant blue - trust and learning)
- Primary Dark: 245 75% 48% (Depth for dark mode)

**Semantic Colors**:
- Success: 142 76% 45% (Correct answers, achievements)
- Error: 0 84% 60% (Incorrect answers, urgent actions)
- Warning: 38 92% 50% (Time warnings, pending items)
- Info: 200 98% 48% (Neutral information, hints)

**Neutral Palette**:
- Light Mode: White backgrounds, 220 13% 18% text
- Dark Mode: 220 18% 12% backgrounds, 220 9% 96% text
- Subtle borders: 220 13% 91% (light) / 220 13% 20% (dark)

**Gamification Accents** (use sparingly):
- Gold: 45 93% 58% (Leaderboard top 3, premium badges)
- Purple: 270 75% 65% (Achievements, special events)

## Typography

**Font Families**:
- Headings: 'Inter', system-ui (weights: 600, 700, 800)
- Body: 'Inter', system-ui (weights: 400, 500, 600)
- Monospace: 'JetBrains Mono' (for code snippets in technical quizzes)

**Scale**:
- Hero headings: text-5xl/text-6xl (Quiz titles, dashboard headers)
- Section headings: text-3xl/text-4xl
- Question text: text-xl/text-2xl (priority readability)
- Body/options: text-base/text-lg
- Captions/metadata: text-sm

## Layout System

**Spacing Primitives**: Use Tailwind units 2, 4, 6, 8, 12, 16 for consistent rhythm
- Component padding: p-6 (standard), p-8 (cards), p-12 (sections)
- Stack spacing: space-y-4 (tight), space-y-6 (standard), space-y-8 (loose)
- Grid gaps: gap-4 (cards), gap-6 (dashboards)

**Container Strategy**:
- Max-width: max-w-7xl for dashboards, max-w-4xl for quiz interface
- Quiz questions: max-w-3xl centered for optimal readability
- Admin tools: Full-width with max-w-screen-2xl for data tables

## Component Library

**Quiz Interface Components**:

1. **Question Card**
   - Elevated card (shadow-lg) with rounded-2xl borders
   - Question number badge in top-left corner
   - Large, bold question text (text-2xl font-semibold)
   - Generous vertical spacing between question and options (mt-8)

2. **Answer Options**
   - Radio button styled as full-width interactive cards
   - Border-2 with hover and selected states
   - Success/error color reveals on submission
   - Checkmark/X icon animation on correct/incorrect

3. **Timer Component**
   - Circular progress indicator (top-right corner)
   - Color transitions: Blue → Warning (30s) → Error (10s)
   - Pulse animation when critical (<10s)

4. **Progress Bar**
   - Sticky top bar showing question X of Y
   - Gradient fill indicating completion
   - Segment indicators for each question

**Dashboard Components**:

1. **Stat Cards**
   - Grid layout (2-4 columns responsive)
   - Large numbers (text-4xl) with trend indicators
   - Icon + label + value format
   - Subtle gradient backgrounds for visual hierarchy

2. **Leaderboard Table**
   - Rank badges with gradient fills (1st: gold, 2nd: silver, 3rd: bronze)
   - Avatar + name + score layout
   - Highlight current user row with subtle background
   - Sticky header on scroll

3. **Analytics Charts**
   - Performance line chart (success rate over time)
   - Category breakdown donut chart
   - Difficulty distribution bar chart
   - Use primary color with opacity variations

**Admin Components**:

1. **Quiz Builder Form**
   - Multi-step wizard with progress indicator
   - Drag-and-drop question reordering
   - Rich text editor for explanations
   - AI generation toggle with animated loading state

2. **Question Bank Grid**
   - Masonry layout for varied content lengths
   - Quick-edit inline for minor changes
   - Bulk actions toolbar (delete, duplicate, publish)
   - Filter sidebar (category, difficulty, status)

**Navigation**:
- **Student**: Bottom tab bar (mobile) / sidebar (desktop) - Home, Quizzes, Leaderboard, Profile
- **Admin**: Top navbar with dropdown menus - Dashboard, Quizzes, Analytics, Settings
- Active state: Bold text + primary color + indicator bar

**Forms & Inputs**:
- Floating labels for text inputs
- Large touch targets (min-h-12) for mobile
- Input groups with icons (left: context, right: actions)
- Error states with inline messages below field

**Overlays**:
- Quiz Results Modal: Full-screen overlay with confetti animation (success) or encouraging message (improvement needed)
- Achievement Toast: Slide-in from top-right with badge icon
- Confirmation Dialogs: Centered modal with frosted glass backdrop

## Images

**Hero Section** (Landing Page):
- Large hero image showing diverse students engaged in learning with tablets/laptops
- Overlay gradient (dark to transparent) for text readability
- Image should convey: collaboration, technology, achievement

**Dashboard Illustrations**:
- Empty state illustrations (SVG): "No quizzes yet" with playful student character
- Success state: Trophy or medal illustration on quiz completion
- Analytics section: Abstract data visualization background (subtle, low opacity)

**Category Icons**:
- Math: Calculator or formula symbol
- Science: Beaker or atom
- History: Clock or scroll
- Language: Book or speech bubble
- Use icon library (Heroicons) with colored backgrounds matching category

**Profile Avatars**:
- Circular with colored border indicating user level/tier
- Default avatar: Geometric pattern generated from username

## Special Interactions

**Quiz Animations** (subtle, non-distracting):
- Answer selection: Scale up slightly (scale-105) + border pulse
- Correct answer reveal: Green checkmark fade-in + subtle bounce
- Progress bar: Smooth width transition (transition-all duration-300)
- Timer critical: Gentle shake animation (animate-pulse)

**Feedback Patterns**:
- Instant color feedback on submission (no delay)
- Sound effects toggle (optional, default off)
- Haptic feedback on mobile for answer selection
- Completion celebration: Confetti library (canvas-confetti) for high scores

**Loading States**:
- AI generation: Animated dots "Generating questions..."
- Quiz loading: Skeleton screens matching question card layout
- Leaderboard: Shimmer effect on table rows

## Responsive Behavior

**Mobile-First Considerations**:
- Single column quiz layout (full-width cards)
- Bottom navigation for primary actions
- Swipe gestures: Next question (swipe left), previous (swipe right)
- Reduced text sizes: text-xl questions, text-base options
- Larger touch targets: min-h-14 for buttons and options

**Desktop Enhancements**:
- Side-by-side layout: Question + timer/progress in sidebar
- Keyboard shortcuts: Number keys for option selection, Enter to submit
- Multi-column dashboards: 3-4 stat cards across
- Expanded analytics with larger charts

**Dark Mode Consistency**:
- Maintain all form inputs, cards, and modals in dark theme
- Reduce shadow intensity (shadow-md becomes shadow-lg with lower opacity)
- Quiz cards: Slightly elevated background (slate-800 vs slate-900)
- Ensure semantic colors remain accessible (adjust lightness for contrast)

This design creates an engaging educational experience that motivates students while providing educators with powerful, intuitive tools.