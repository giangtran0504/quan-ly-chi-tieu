# Quản Lý Chi Tiêu (Personal Finance Manager)

A full-stack personal finance tracking application designed for managing multiple wallets, tracking transactions, and generating financial reports. Built with a focus on real-time updates, security, and data portability.

## 🚀 Key Features

*   **Multi-Wallet Management**: Create and track balances across different bank accounts or cash wallets.
*   **Transaction Tracking**: Detailed logging of income and expenses with categories, notes, and dates.
*   **Real-time Sao Kê (Statements)**: View filtered transaction history for specific wallets.
*   **Data Portability (Bonus Features)**:
    *   **Export to PDF**: Generate professional-styled PDF reports using `jspdf`.
    *   **Export to Excel**: Download transaction data as `.xlsx` files for manual accounting.
*   **Responsive Dashboard**: Built with Ant Design for a clean, modern user experience.

## 🛠️ Tech Stack

*   **Frontend**: React, TypeScript, Ant Design (v5), Day.js.
*   **Backend**: Node.js, Express, MongoDB/Mongoose.
*   **State Management**: Zustand (for Authentication).
*   **DevOps**: Docker & Docker Compose for easy deployment.

## 🏃 Getting Started

### Prerequisites
*   Docker and Docker Desktop
*   Node.js (for local development)

### Installation & Running
1.  **Clone the repository**:
    ```bash
    git clone [https://github.com/your-username/quan-ly-chi-tieu.git](https://github.com/your-username/quan-ly-chi-tieu.git)
    cd quan-ly-chi-tieu

2. Set up environment variables:
    Create a .env file in the server folder with:

    # Server Config
    PORT=5000
    MONGO_URI=mongodb://mongodb:27017/expense_manager
    JWT_SECRET=replace_this_with_a_random_string

    # Auth Config
    GOOGLE_CLIENT_ID=your_id_here
    GOOGLE_CLIENT_SECRET=your_secret_here

    # URLs
    CLIENT_URL=http://localhost:5173
    VITE_API_URL=http://localhost:5000/api

3. Launch with Docker:

    ```bash
    docker compose up --build
    The app will be available at CLIENT_URL.
