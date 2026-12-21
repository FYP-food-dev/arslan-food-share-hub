## 🌐 Live Demo
- **Frontend:** https://arslan-food-share-hub-cz2a.vercel.app
- **Backend API:** https://fooddonationhub.pythonanywhere.com/api/





# 🍽️ Food Donation & Rescue Platform 

A full-stack, role-based **Surplus Food Donation & Delivery Management System** designed for Lahore. The platform connects **Food Donors**, **Receivers**, and **Admin-Verified Riders** to redistribute surplus food safely, transparently, and efficiently.

---

## 📌 Project Overview

Every day, large amounts of fresh surplus food from events, restaurants, and households go to waste while many people go hungry. This platform bridges that gap through a controlled workflow:

1. **Donors** list surplus food with quantity, pickup address, expiration time, and image.
2. **Receivers** browse available food and claim meals.
3. **Riders** apply with their vehicle details and are manually verified by an **Admin** before they can accept deliveries.
4. **Admin** monitors platform analytics, approves/rejects riders, manages users, listings, and deliveries.

---

## ✨ Key Features

### 🌐 Public Website
- **Home Page:** Hero section with background video, workflow overview, and role cards.
- **About Page:** Dedicated mission, problem/solution breakdown, and trust model.
- **Contact Page:** Categorized support form with validation (saves messages directly to backend DB).
- **Authentication:** JWT-based Login & Signup with role selection.

### 👤 Donor Dashboard
- Clean Microsoft Fluent-inspired UI.
- Real-time KPI cards: Total Listings, Available, Claimed, Completed.
- Create Food Listing with image upload, quantity/unit, pickup time, and expiration.
- Manage, edit, or delete personal listings.

### 🤝 Receiver Dashboard
- Browse live available food listings.
- One-click food claim.
- Track claimed food history (`Claimed`, `Completed`, `Cancelled`).
- Submit post-delivery ratings and feedback.

### 🏍️ Rider Dashboard (Admin Approval Workflow)
- **Onboarding Form:** Vehicle type & vehicle number submission.
- **Pending State:** Account remains in `PENDING` state until Admin verification.
- **Rejected State:** Displays rejection reason (`admin_remarks`) for resubmission.
- **Approved State:** Unlocks Available Deliveries, My Deliveries, and availability controls.

### 🛡️ Admin Control Panel
- Real-time overview stats: Users, Donors, Receivers, Active/Pending Riders, Listings, Claims, Deliveries, Feedback Rating, and Contact Queries.
- **Rider Profile Management:** Add, edit, approve/reject with remarks, toggle availability, delete.
- **Users & Roles Management:** Create users, assign roles (`Donor`, `Receiver`, `Rider`), block/unblock, staff access, delete.
- **Food Listings Management:** Full CRUD with image upload and status filtering.
- **Deliveries Management:** Assign riders, update delivery status, cancellation reasons, and food location.

---

## 🛠️ Tech Stack

### Backend
- **Framework:** Django & Django REST Framework (DRF)
- **Authentication:** JWT (`djangorestframework-simplejwt`)
- **Database:** SQLite (Development) / MySQL compatible
- **Media Handling:** Pillow (Profile pictures & Food images)

### Frontend
- **Framework:** React.js (Vite)
- **Styling:** Tailwind CSS (Clean Fluent / Microsoft 365 inspired UI)
- **Routing:** React Router DOM
- **HTTP Client:** Axios (with JWT interceptors)
- **Notifications:** React Hot Toast & Custom Notification Context

---

## 📂 Project Structure

```text
arslan-food-share-hub/
│
├── Backend/
│   ├── accounts/          # Custom User, Roles, Donor/Receiver/Rider Profiles, Admin APIs
│   ├── donations/         # FoodListing, Donation, Feedback, Notification, ContactMessage
│   ├── deliveries/        # Delivery & Handover models
│   ├── config/            # Django settings & main URLs
│   ├── media/             # Uploaded food & profile images
│   └── manage.py
│
├── Frontend/
│   ├── public/            # Logo, Hero background video
│   └── src/
│       ├── components/    # Auth, Layout (Navbar/Footer), Home, Food, Profile, Notifications
│       ├── context/       # AuthProvider & NotificationContext
│       ├── Pages/         # Home, About, Contact, Auth, Admin/Donor/Receiver/Rider Dashboards
│       └── services/      # Axios API services
│
└── README.md







---

## 🔄 System Workflow

```text
[Donor] ──► Creates Food Listing (Available)
                  │
                  ▼
[Receiver] ──► Browses & Claims Food (Claimed)
                  │
                  ▼
[Admin] ──► Approves Rider & Assigns/Monitors Delivery
                  │
                  ▼
[Verified Rider] ──► Picks Up Food ──► Delivers to Receiver (Completed)
                  │
                  ▼
[Receiver] ──► Gives Rating & Feedback




🔮 Future Enhancements
📍 Live GPS tracking for riders during active delivery

📧 Automated email/SMS notifications on claim and delivery updates

🌐 Multi-city / multi-district scaling across Pakistan

📱 Progressive Web App (PWA) / Mobile app support

📊 Analytics export (CSV/PDF reports for NGOs and admins)


👨‍💻 Author
Muhammad Arslan
Final Year Project (FYP) — Food Donation & Rescue Platform
GitHub: @FYP-food-dev







---

## 📸 Screenshots

### 🌐 Public Pages
| Home Page | About Page | Contact Page |
| :---: | :---: | :---: |
| ![Home Page](docs/screenshots/home.png) | ![About Page](docs/screenshots/about.png) | ![Contact Page](docs/screenshots/contact.png) |

### 🛡️ Admin Control Panel
![Admin Dashboard](docs/screenshots/admin.png)

### 👤 Donor Dashboard
![Donor Dashboard](docs/screenshots/donor.png)

### 🤝 Receiver Dashboard
![Receiver Dashboard](docs/screenshots/receiver.png)

### 🏍️ Rider Dashboard (Approval Workflow & Portal)
![Rider Dashboard](docs/screenshots/rider.png)











































<!-- # React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is enabled on this template. See [this documentation](https://react.dev/learn/react-compiler) for more information.

Note: This will impact Vite dev & build performances.
You can also try [the experimental native React Compiler support in plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react/README.md#rust-react-compiler) by using `compiler: true` in the plugin options instead of using the Babel plugin.

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project. -->




