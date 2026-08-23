<div align="center">

# 🔗 LINK ROSTER

**A Visual Link-in-Bio & Dynamic Banner Hub for Creators, Developers, and Designers**

![Next.js](https://img.shields.io/badge/Next.js_16-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React_19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase_Firestore-FFCA28?style=for-the-badge&logo=firebase&logoColor=black)
![Cloudinary](https://img.shields.io/badge/Cloudinary-3448C5?style=for-the-badge&logo=cloudinary&logoColor=white)
![Status](https://img.shields.io/badge/Status-Live_Production-00C853?style=for-the-badge)

[<img src="https://img.shields.io/badge/🌐_VISIT_LIVE_APP-link--roster.vercel.app-6366F1?style=for-the-badge&logo=vercel&logoColor=white">](https://link-roster.vercel.app)

</div>

---

## 📖 What is Link Roster?

**Link Roster** is a visual-first link-in-bio platform built to replace standard, text-heavy bio links with clean, high-impact banner ribbons. 

Designed specifically for developers, designers, and modern professionals, Link Roster converts your portfolio and social presence into customizable, widescreen visual links. Upload custom imagery, crop headers to a precise Linktree-style aspect ratio, claim your own custom handle, and generate print-ready QR codes for your resume and business cards.

---

## ✨ Main Features

### 🎨 Visual Banner Studio
* **Clickable Banner Ribbons:** Entire cards act as rich, responsive clickable banners without distracting external redirect buttons.
* **Integrated Image Cropper:** Upload custom backgrounds with an interactive crop and zoom modal tailored for wide banner dimensions.
* **Automated Domain Badging:** Automatically parses and extracts destination domains (e.g., `github.com`, `linkedin.com`) for clean metadata display.

### 👤 Custom Handle Architecture
* **Claim Your URL:** Claim custom unique handles (e.g., `link-roster.vercel.app/username`) with live format validation.
* **Instant Profile Resolution:** Direct public routing dynamically loads user rosters without requiring visitors to log in.

### 🖨️ Resume-Ready QR Studio
* **High-Res Export:** Generate 1200×1200px print-optimized QR codes with quiet-zone padding to ensure scanner readability on paper and digital displays.
* **Lossless JPG Downloads:** Native HTML5 canvas rendering exports clean `.jpg` assets with a solid white background contrast.
* **One-Click Share:** Copy direct roster URLs to clipboard with instant toast confirmations.

### ⚡ Dashboard & Real-Time Sync
* **Live Link Management:** Add, edit banner backgrounds, reorder, or delete links with instant UI updates.
* **Google Authentication:** Fast sign-in powered by Firebase Auth.
* **Optimized Media CDN:** Direct client-to-Cloudinary upload pipeline keeps your database lightweight and assets globally cached.

---

## 🎨 Interface & Aesthetic
Built with an **OLED Dark-Mode & Glassmorphism** design system:
* **Deep Base Palette:** Sleek `#090A0F` background paired with translucent white borders and ambient indigo glows.
* **High-Contrast Typography:** Gradient headers and crisp text hierarchy designed for high readability across desktop ultra-wides and mobile screens.
* **Spring Animations:** Framer Motion micro-interactions on hover, click, and modal transitions.

---

## 🛠️ For Developers: Tech Stack & Architecture

* **Framework:** Next.js App Router (Turbopack) & React
* **Language:** TypeScript
* **Styling:** Tailwind CSS & Lucide Icons
* **Animations:** Framer Motion
* **Database & Auth:** Google Firebase (Cloud Firestore & Firebase Auth)
* **Media Storage:** Cloudinary REST API
* **QR Generation:** `qrcode.react` (HTML5 Canvas Engine)
* **Image Cropping:** `react-easy-crop`
* **Deployment:** Vercel Edge Network

---

## 🚀 Installation & Local Development

Follow these steps to run Link Roster locally:

1. **Clone the repository:**
```bash
git clone [https://github.com/sayakbhattasali/link-roster.git](https://github.com/sayakbhattasali/link-roster.git)
cd link-roster

```

2. **Install dependencies:**

```bash
npm install

```

3. **Configure Environment Variables:**
Create a `.env.local` file in the root directory and provide your Firebase and Cloudinary credentials:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id

NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your_cloud_name
NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET=your_upload_preset

```

4. **Start the development server:**

```bash
npm run dev

```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 👨‍💻 Author

**Sayak Bhattasali**

*Web & Software Developer*

---

```

```
