# Jamia Sher-e-Rabbani — Official Website

Official website and management system of **Jamia Sher-e-Rabbani, Mananwala, District Sheikhupura, Pakistan**, a religious and contemporary education centre affiliated with **Wafaq ul Madaris Al Islamiya Al Rizviya**.

**Live:** https://jamiashererabbani.com

## Overview

This is a production system built and maintained by Abu Bakar Siddique in his role as IT & System Administrator at the Jamia. It serves students, parents and staff with public information, online admissions, announcements and student services.

## Features

- Public website in Urdu with courses, departments, news and announcements
- Announcement popup for important student notices
- Online admission form
- Roll Number Slips page with search by student name (Urdu) and roll number for the Wafaq ul Madaris Al Islamiya Al Rizviya annual examination 2027
- AI chatbot answering questions about admissions, fees, location and roll number slips in Urdu, Roman Urdu and English
- Admin dashboard for managing content, admissions and fee structures
- Fee information served from the admin dashboard

## Tech Stack

- **Frontend:** Next.js, React, TypeScript, Tailwind CSS
- **Backend:** Node.js, Express.js
- **Database:** MongoDB
- **Deployment:** Vercel

## Project Structure

```text
frontend/   Next.js public website and admin interface
backend/    Express.js API server
```

## Getting Started

Install dependencies in each part and run them separately:

```bash
cd frontend && npm install && npm run dev
cd backend && npm install && npm run dev
```

Environment variables for the database and AI services are required and are not included in this repository. See `DEPLOYMENT_GUIDE.md` for deployment notes.


## Author

**Abu Bakar Siddique** — Full Stack Developer (Freelance) and IT & System Administrator at Jamia Sher-e-Rabbani, Mananwala, Pakistan.

- GitHub: [@abubakar0320](https://github.com/abubakar0320)
- LinkedIn: [linkedin.com/in/abubakar0320](https://www.linkedin.com/in/abubakar0320)
- Portfolio: [iamabubakar.site](https://iamabubakar.site/)
