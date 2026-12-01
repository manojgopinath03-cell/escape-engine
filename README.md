
# 🌍 Escape Engine

### Your budget. Your mood. Your next escape.

Escape Engine is a full-stack travel planning application designed to help users discover affordable, personalized getaways around Chennai based on their budget, mood, available time, and preferred transportation.

## 🚀 Live Demo

**Website:** https://escape-engine.vercel.app

**Backend API:** https://escape-engine.onrender.com

## ✨ Key Features

- Personalized destination recommendation engine
- 25 curated destinations around Chennai
- Budget-based travel planning
- 12 different travel moods
- Multiple transportation options
- Estimated travel expenses and itinerary generation
- User registration and login
- JWT-based authentication
- Save and manage personalized escapes
- Favourite destinations and trip status tracking
- Snap and Memories for capturing travel experiences
- Responsive, modern user interface

## 🛠️ Tech Stack

### Frontend
- React.js
- Vite
- JavaScript
- CSS
- Framer Motion
- Lucide React

### Backend
- Node.js
- Express.js
- REST API
- JSON Web Token (JWT)
- bcrypt.js

### Database
- MongoDB Atlas
- Mongoose
- IndexedDB for local photo memories

### Deployment
- Vercel — Frontend
- Render — Backend
- MongoDB Atlas — Cloud Database
- GitHub — Version Control

## 🏗️ System Architecture

```text
User
  |
  v
React Frontend (Vercel)
  |
  v
Express REST API (Render)
  |
  v
MongoDB Atlas
```

Photo memories are stored locally using IndexedDB.

## 🧠 Recommendation Engine

Escape Engine uses a rule-based scoring algorithm to recommend destinations based on:

| Parameter | Weight |
|-----------|--------|
| Mood compatibility | 40% |
| Budget compatibility | 30% |
| Time availability | 20% |
| Transport compatibility | 10% |

The engine evaluates destinations and ranks suitable travel options according to user preferences.

## 🔐 Security

- Password hashing using bcrypt
- JWT-based authentication
- Protected API endpoints
- User-specific trip management
- Environment variable management
- Restricted database permissions
- Configured CORS policies

## 📂 Project Structure

```text
escape-engine/
├── backend/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── server.js
│   └── package.json
├── src/
│   ├── components/
│   ├── data/
│   ├── lib/
│   ├── pages/
│   ├── styles/
│   └── App.jsx
├── index.html
├── package.json
├── vite.config.js
└── README.md
```

## ⚙️ Local Installation

Clone the repository:

```bash
git clone https://github.com/manojgopinath03-cell/escape-engine.git
cd escape-engine
```

Install frontend dependencies:

```bash
npm install
npm run dev
```

Start the backend in a separate terminal:

```bash
cd backend
npm install
node server.js
```

Configure the required backend environment variables before starting the server:

```env
PORT=5000
DB_USERNAME=your_database_username
DB_PASSWORD=your_database_password
JWT_SECRET=your_secure_secret
```

Never commit actual credentials to GitHub.

## 📌 Current Limitations

- Travel costs and durations are estimates.
- Recommendations use rule-based scoring rather than machine learning.
- Photo memories are stored locally on the user's browser.
- The free backend hosting instance may experience cold-start delays.

## 🔮 Future Enhancements

- AI-powered travel recommendations
- Real-time weather integration
- Live traffic and route optimization
- Cloud-based photo storage
- Collaborative group trip planning
- Expansion to additional cities
- Mobile application

## 👨‍💻 Developer

**Manoj G R**

Computer Science and Engineering Student

Passionate about artificial intelligence, full-stack development, and building practical technology solutions.

**GitHub:** https://github.com/manojgopinath03-cell

---

Built with passion. Made in Chennai. ❤️
