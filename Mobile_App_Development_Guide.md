# CelebStyle Mobile App Development Guide

## 📱 Files Required for Mobile App Conversion

Since your CelebStyle project is built with **Next.js (React)** and **Express.js**, you don't need HTML files. Instead, you need to provide **React component files** and **API documentation**.

---

## 🎯 Essential Files to Provide

### **1. Core Page Components** (Most Important)

These are the main screens that will become mobile app screens:

#### **Home Page**
- **File:** `apps/frontend/app/page.tsx`
- **Purpose:** Main landing screen with featured celebrities and outfits
- **Why:** This is your app's entry point

#### **Layout & Navigation**
- **File:** `apps/frontend/app/layout.tsx`
- **Purpose:** App-wide layout, fonts, and metadata
- **Why:** Defines overall app structure

#### **Global Styles**
- **File:** `apps/frontend/app/globals.css`
- **Purpose:** Tailwind CSS configuration and custom styles
- **Why:** Maintains consistent design language

---

### **2. Key Feature Pages**

#### **Celebrity Pages**
- `apps/frontend/app/celebrities/page.tsx` - Celebrity listing
- `apps/frontend/app/celebrities/[id]/page.tsx` - Celebrity detail view
- `apps/frontend/app/celebrities/[id]/timeline.tsx` - Celebrity timeline
- `apps/frontend/app/celebrities/regional-celebrities.tsx` - Regional filters

#### **Outfit Pages**
- `apps/frontend/app/outfits/page.tsx` - Outfit catalog
- `apps/frontend/app/outfits/[id]/page.tsx` - Outfit detail view

#### **Shopping Pages**
- `apps/frontend/app/cart/page.tsx` - Shopping cart
- `apps/frontend/app/checkout/page.tsx` - Checkout flow
- `apps/frontend/app/wishlist/page.tsx` - Saved items

#### **User Pages**
- `apps/frontend/app/auth/page.tsx` - Login/Register
- `apps/frontend/app/profile/page.tsx` - User profile
- `apps/frontend/app/orders/page.tsx` - Order history

#### **Special Features**
- `apps/frontend/app/try-on/page.tsx` - Virtual try-on
- `apps/frontend/app/size-estimator/page.tsx` - Size recommendations
- `apps/frontend/app/community/page.tsx` - Community board
- `apps/frontend/app/search/page.tsx` - Search functionality

---

### **3. Reusable Components** (Critical for Mobile UI)

These components will be reused across multiple screens:

```
apps/frontend/components/
├── navbar.tsx                    # Navigation bar (convert to mobile nav)
├── hero.tsx                      # Hero section
├── celebrity-card.tsx            # Celebrity card component
├── outfit-card.tsx               # Outfit card component
├── add-to-cart-button.tsx        # Add to cart functionality
├── wishlist-button.tsx           # Wishlist toggle
├── cart-badge.tsx                # Cart item counter
└── similar-outfits.tsx           # Recommendations
```

**Why These Matter:**
- Mobile apps use component-based architecture (React Native)
- These components translate directly to mobile UI elements
- Reusable components ensure consistency

---

### **4. Business Logic & API Integration**

```
apps/frontend/lib/
├── api.ts          # API calls to backend
├── auth.ts         # Authentication logic
├── data.ts         # Data fetching utilities
└── wishlist.ts     # Wishlist management
```

**Why Important:**
- Contains all API endpoint calls
- Authentication logic
- Data management functions
- Will be reused in mobile app

---

### **5. Backend API Documentation**

You don't need to provide all backend code, but you need:

#### **API Endpoints List:**
```
apps/backend/src/routes/
├── auth.ts           # Authentication endpoints
├── celebrities.ts    # Celebrity CRUD operations
├── outfits.ts        # Outfit management
├── orders.ts         # Order processing
├── manufacturers.ts  # Manufacturer data
├── community.ts      # Community posts
├── returns.ts        # Return requests
└── storefronts.ts    # Storefront data
```

#### **Database Schema:**
- **File:** `apps/backend/prisma/schema.prisma`
- **Why:** Mobile app needs to understand data structure

---

## 📋 What to Upload to Emergent Platform

### **Option 1: Upload Key Files Individually**

Upload these files in this order:

1. **Start with Core Structure:**
   ```
   - apps/frontend/app/layout.tsx
   - apps/frontend/app/page.tsx
   - apps/frontend/app/globals.css
   ```

2. **Add Main Components:**
   ```
   - apps/frontend/components/navbar.tsx
   - apps/frontend/components/celebrity-card.tsx
   - apps/frontend/components/outfit-card.tsx
   ```

3. **Add Key Pages:**
   ```
   - apps/frontend/app/celebrities/page.tsx
   - apps/frontend/app/outfits/page.tsx
   - apps/frontend/app/cart/page.tsx
   - apps/frontend/app/auth/page.tsx
   ```

4. **Add Business Logic:**
   ```
   - apps/frontend/lib/api.ts
   - apps/frontend/lib/auth.ts
   ```

5. **Add Backend Schema:**
   ```
   - apps/backend/prisma/schema.prisma
   ```

---

### **Option 2: Create a Summary Document**

Instead of uploading all files, create a comprehensive prompt document:

```markdown
# CelebStyle Mobile App Conversion Request

## App Overview
CelebStyle is a celebrity fashion marketplace where users can:
- Browse celebrity profiles and their iconic outfits
- Purchase verified replicas from manufacturers
- Use AI-powered virtual try-on and size estimation
- Engage with fashion community

## Tech Stack (Current Web App)
- Frontend: Next.js 15 + React 19 + TypeScript + Tailwind CSS
- Backend: Express.js + Prisma ORM + SQLite
- Authentication: JWT tokens

## Key Features to Convert

### 1. Home Screen
- Hero section with featured content
- Trending celebrities grid (6 items)
- Upcoming festivals/occasions
- Featured outfits carousel
- Quick access to features (Try-On, Size Estimator, Community, Movies)

### 2. Celebrity Browsing
- Grid view of celebrities with profile images
- Filter by industry (Bollywood, Hollywood, Regional)
- Celebrity detail page with bio and style tags
- Timeline of celebrity fashion evolution
- Associated outfits collection

### 3. Outfit Catalog
- Grid view of outfits with images
- Filter by: celebrity, occasion, price, color, category
- Outfit detail page with:
  - High-res images
  - Description and pricing
  - Available manufacturers
  - Add to cart/wishlist buttons
  - Size selection

### 4. Shopping Features
- Shopping cart with quantity adjustment
- Checkout flow with shipping info
- Order history and tracking
- Wishlist management

### 5. User Features
- Login/Register with JWT
- User profile management
- Order history
- Saved preferences

### 6. Special Features
- Virtual Try-On (AI-powered)
- Size Estimator (AI recommendations)
- Community Board (user posts)
- Search with filters

## API Endpoints (Backend)
Base URL: http://localhost:4000

### Authentication
- POST /api/auth/register
- POST /api/auth/login
- GET /api/auth/profile

### Celebrities
- GET /api/celebrities (list all)
- GET /api/celebrities/:id (details)

### Outfits
- GET /api/outfits (list all)
- GET /api/outfits/:id (details)
- GET /api/outfits?celebrityId=:id (filter)

### Orders
- GET /api/orders (user orders)
- POST /api/orders (create order)
- GET /api/orders/:id (order details)

### Community
- GET /api/community (posts)
- POST /api/community (create post)

## Design System
- Primary Font: Manrope (Sans-serif)
- Heading Font: Cormorant Garamond (Serif)
- Color Scheme: Dark elegant tones with accent highlights
- UI Style: Minimalist, luxury fashion aesthetic
- Card Style: Rounded corners (24px), subtle shadows

## Mobile App Requirements
- Platform: iOS and Android (React Native)
- Navigation: Bottom tab navigation
- Gestures: Swipe for image galleries, pull-to-refresh
- Offline: Cache celebrity and outfit data
- Push Notifications: Order updates, new arrivals
- Camera: For virtual try-on feature
- Responsive: Adapt to various screen sizes

## Priority Screens (MVP)
1. Home Screen
2. Celebrity List & Detail
3. Outfit List & Detail
4. Cart & Checkout
5. User Profile & Auth

[Attach key component files here]
```

---

## 🎨 Design Assets to Include

### **1. Style Configuration**
- **File:** `apps/frontend/tailwind.config.ts`
- **Contains:** Colors, fonts, spacing, breakpoints

### **2. Typography**
From `layout.tsx`:
- **Sans-serif:** Manrope
- **Serif:** Cormorant Garamond

### **3. Color Palette**
Extract from `globals.css`:
- Primary colors
- Accent colors
- Background colors
- Text colors

---

## 💡 Sample Prompt for Emergent Platform

Here's exactly what you should type in the chat:

```
I have built a celebrity fashion marketplace web application called CelebStyle 
using Next.js and Express.js. I want to convert it into a fully functional 
mobile app for iOS and Android.

**App Purpose:**
A marketplace where users browse celebrity-inspired fashion, purchase verified 
replicas, and use AI-powered features like virtual try-on and size estimation.

**Key Features:**
1. Celebrity browsing with profile pages
2. Outfit catalog with filtering (occasion, price, celebrity)
3. Shopping cart and checkout
4. User authentication (JWT)
5. Virtual try-on (AI feature)
6. Size estimator (AI feature)
7. Community board for user posts
8. Order tracking and history

**Design Style:**
- Luxury fashion aesthetic
- Minimalist, elegant interface
- Dark tones with accent highlights
- Serif fonts for headings (Cormorant Garamond)
- Sans-serif for body text (Manrope)
- Rounded cards with subtle shadows

**Technical Requirements:**
- React Native for cross-platform
- Bottom tab navigation
- API integration with Express.js backend (http://localhost:4000)
- JWT authentication
- Image caching for performance
- Pull-to-refresh functionality
- Camera access for try-on feature

**Priority Screens (MVP):**
1. Home screen with featured celebrities and outfits
2. Celebrity list and detail pages
3. Outfit catalog and detail pages
4. Shopping cart
5. Checkout flow
6. User authentication (login/register)
7. User profile and order history

I'm attaching the key React components and page files from my Next.js app. 
Please convert these into a mobile app structure while maintaining the same 
functionality and design language.

[Attach files here]
```

---

## 📦 Files to Attach (In Order)

### **Batch 1: Core Structure**
1. `apps/frontend/app/layout.tsx`
2. `apps/frontend/app/page.tsx`
3. `apps/frontend/app/globals.css`
4. `apps/frontend/tailwind.config.ts`

### **Batch 2: Main Components**
5. `apps/frontend/components/navbar.tsx`
6. `apps/frontend/components/hero.tsx`
7. `apps/frontend/components/celebrity-card.tsx`
8. `apps/frontend/components/outfit-card.tsx`

### **Batch 3: Key Pages**
9. `apps/frontend/app/celebrities/page.tsx`
10. `apps/frontend/app/celebrities/[id]/page.tsx`
11. `apps/frontend/app/outfits/page.tsx`
12. `apps/frontend/app/cart/page.tsx`
13. `apps/frontend/app/auth/page.tsx`

### **Batch 4: Business Logic**
14. `apps/frontend/lib/api.ts`
15. `apps/frontend/lib/auth.ts`

### **Batch 5: Backend Reference**
16. `apps/backend/prisma/schema.prisma`
17. `apps/backend/src/app.ts` (for API structure)

---

## 🚀 Step-by-Step Process

### **Step 1: Prepare Files**
1. Navigate to your project folder
2. Copy the files listed above to a separate folder
3. Create a README with the sample prompt

### **Step 2: Open Emergent Platform**
1. Go to the Emergent platform
2. Click on **"Mobile App"** tab
3. Select your preferred AI model (Claude 4.5 Sonnet recommended)

### **Step 3: Upload and Prompt**
1. Click the **📎 Attach** icon
2. Upload files in batches (don't overwhelm the AI)
3. Paste the sample prompt
4. Click **↑ Send**

### **Step 4: Iterate**
Once the initial build is done:
- Review the generated code
- Test on mobile simulator
- Request adjustments: "Make the celebrity cards larger for mobile"
- Add features: "Add swipe gestures for outfit images"
- Fix issues: "The navigation bar is overlapping content"

---

## 🎯 What the AI Will Generate

The platform will create:

1. **React Native Project Structure**
   ```
   /src
   ├── screens/          # Converted from your pages
   ├── components/       # Reusable UI components
   ├── navigation/       # Tab and stack navigation
   ├── services/         # API calls
   ├── utils/            # Helper functions
   ├── styles/           # Theme and styling
   └── App.tsx           # Entry point
   ```

2. **Navigation Setup**
   - Bottom tab navigation (Home, Browse, Cart, Profile)
   - Stack navigation for detail pages
   - Modal screens for checkout

3. **API Integration**
   - Axios or Fetch for API calls
   - Authentication token management
   - Error handling

4. **Mobile-Specific Features**
   - Touch gestures
   - Pull-to-refresh
   - Image caching
   - Camera integration (for try-on)
   - Push notifications setup

---

## 📱 Expected Mobile App Structure

```
CelebStyle Mobile App
├── Home Tab
│   ├── Hero Section
│   ├── Featured Celebrities
│   ├── Trending Outfits
│   └── Quick Features
│
├── Browse Tab
│   ├── Celebrities Screen
│   │   └── Celebrity Detail Screen
│   │       └── Outfit List
│   └── Outfits Screen
│       └── Outfit Detail Screen
│
├── Cart Tab
│   ├── Cart Items
│   └── Checkout Screen
│       └── Order Confirmation
│
└── Profile Tab
    ├── Login/Register
    ├── User Profile
    ├── Order History
    └── Settings
```

---

## ⚠️ Important Notes

### **What NOT to Upload:**
- ❌ `node_modules/` folder
- ❌ `.next/` build folder
- ❌ `.env` files (contains secrets)
- ❌ Database files (`dev.db`)
- ❌ Git history (`.git/`)

### **What to Mention in Prompt:**
- ✅ Your backend is running on `http://localhost:4000`
- ✅ Authentication uses JWT tokens
- ✅ Database schema (from Prisma)
- ✅ Key user flows (browse → select → cart → checkout)
- ✅ Special features (AI try-on, size estimator)

### **Mobile-Specific Considerations:**
- 📱 Touch targets should be at least 44x44 pixels
- 📱 Use native navigation patterns (tabs, stacks)
- 📱 Optimize images for mobile bandwidth
- 📱 Handle offline scenarios gracefully
- 📱 Use platform-specific UI elements (iOS vs Android)

---

## 🔄 Conversion Mapping

| Web Component | Mobile Equivalent |
|---------------|-------------------|
| Next.js Pages | React Native Screens |
| Tailwind CSS | StyleSheet / Styled Components |
| `<Link>` | Navigation.navigate() |
| `<img>` | `<Image>` (React Native) |
| CSS Grid | Flexbox (default in RN) |
| onClick | onPress |
| Hover effects | Active/Pressed states |
| Browser routing | Stack/Tab navigation |

---

## 📞 Support & Iteration

After initial generation, you can ask:

1. **"Make the celebrity cards bigger for mobile screens"**
2. **"Add swipe gestures to browse outfit images"**
3. **"Implement pull-to-refresh on the home screen"**
4. **"Add a loading skeleton for better UX"**
5. **"Make the checkout flow a modal instead of a new screen"**
6. **"Add haptic feedback when adding items to cart"**
7. **"Implement image caching for offline viewing"**

---

## ✅ Checklist Before Starting

- [ ] Identify your 5-10 most important screens
- [ ] Extract key React components
- [ ] Document your API endpoints
- [ ] Prepare your database schema
- [ ] Write a clear, detailed prompt
- [ ] Have your design system documented (colors, fonts, spacing)
- [ ] Know your priority features for MVP
- [ ] Understand your user flows

---

## 🎓 Pro Tips

1. **Start Small:** Begin with 3-5 core screens, then expand
2. **Be Specific:** Describe exact behaviors ("swipe left to delete")
3. **Reference Design:** Mention apps with similar UX ("like Instagram's feed")
4. **Iterate Often:** Make small requests, test, then continue
5. **Test Early:** Ask for a runnable prototype ASAP
6. **Document APIs:** Clear API documentation speeds up development
7. **Think Mobile-First:** Consider touch, gestures, and screen size

---

## 📚 Additional Resources

- **React Native Docs:** https://reactnative.dev/
- **Expo (easier setup):** https://expo.dev/
- **Navigation Library:** React Navigation
- **UI Components:** React Native Paper, NativeBase

---

**Good luck with your mobile app development! 🚀**

If you need help with specific files or have questions, feel free to ask!
