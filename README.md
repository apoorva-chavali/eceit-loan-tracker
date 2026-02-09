# ECE-IT Loan Tracker

A full-stack loan tracking system for managing equipment checkouts and returns. Built with FastAPI (Python) backend and React (Vite) frontend.

## Features

- **Item Management**: Add, search, and track inventory items with asset tags
- **Loan Checkout**: Create loans with multiple items, due dates, and borrower information
- **Active Loans Dashboard**: View all active loans with sorting and filtering options
- **Return Processing**: Process returns with condition tracking and damage notes
- **Email Notifications**: Automatic email notifications to ecehelp@vt.edu on checkout
- **User Auto-creation**: Borrowers are automatically created when checking out items

## Tech Stack

**Backend:**
- FastAPI (Python)
- SQLAlchemy ORM
- SQLite database
- SMTP email integration

**Frontend:**
- React 18
- Vite
- Native fetch API

## Project Structure

```
.
├── app.py                 # FastAPI backend
├── frontend/
│   ├── src/
│   │   ├── App.jsx       # Main React application
│   │   ├── api.js        # API client
│   │   └── index.css     # Styles
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
└── eceit_loans.db        # SQLite database (created on first run)
```

## Installation

### Prerequisites

- Python 3.8+
- Node.js 16+
- npm or yarn

### Backend Setup

1. **Clone the repository** (or navigate to project directory)

2. **Create a virtual environment:**
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. **Install Python dependencies:**
   ```bash
   pip install fastapi uvicorn sqlalchemy pydantic
   ```

4. **Configure email (optional but recommended):**
   
   Set environment variables for SMTP:
   ```bash
   export SMTP_HOST="smtp.gmail.com"
   export SMTP_PORT="587"
   export SMTP_USER="your-email@example.com"
   export SMTP_PASS="your-app-password"
   export SMTP_FROM="your-email@example.com"
   ```

   **Note**: If email is not configured, checkout will fail. For development without email, you can comment out the email sending line in `app.py`.

5. **Run the backend:**
   ```bash
   uvicorn app:app --reload
   ```

   The API will be available at `http://127.0.0.1:8000`
   
   Access the interactive API docs at `http://127.0.0.1:8000/docs`

### Frontend Setup

1. **Navigate to frontend directory:**
   ```bash
   cd frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```

   The frontend will be available at `http://localhost:5173`

## Usage

### First Time Setup

1. Start both backend and frontend servers
2. Open the application at `http://localhost:5173`
3. Navigate to the **Items** tab and add your first inventory item
4. Start checking out items!

### Adding Items

1. Go to the **Items** tab
2. Fill in the "Add new item" form:
   - **Asset Tag**: Unique identifier (auto-generated if left blank)
   - **Name**: Item name (required)
   - **Category**: Item category (e.g., cables, laptops)
   - **Condition**: new/good/worn/bad
   - **Quantities**: Total and available quantities
   - **Consumable**: Check if item is consumable
3. Click "Add Item"

### Checking Out Items

1. Go to the **Checkout** tab
2. Enter borrower email (auto-creates user if doesn't exist)
3. Enter issuer name (the person processing the checkout)
4. Set due date/time
5. Add items with asset tags and quantities
6. Add optional notes
7. Click "Create Loan"

### Viewing Active Loans

1. Go to the **Active Loans** tab
2. View all currently checked-out items
3. Use the sort dropdown to organize by:
   - Overdue first → Due soon
   - Due soon → Due later
   - Due later → Due soon
   - Newest checkout first

### Returning Items

1. Go to the **Return** tab
2. Enter the loan ID (found in Active Loans)
3. Enter receiver email
4. Select return status (returned/damaged/lost)
5. For each item, specify:
   - Return condition
   - Damage notes (if applicable)
6. Click "Return Loan"

## API Endpoints

### Users
- `POST /users` - Create a new user

### Items
- `POST /items` - Create a new item
- `GET /items` - List all active items
- `DELETE /items/{asset_tag}` - Soft-delete an item

### Loans
- `POST /loans` - Create a checkout loan
- `GET /loans/active` - Get all active loans
- `POST /loans/{loan_id}/return` - Process a return

## Database Schema

**Users**
- id, name, email, role (borrower/staff/admin)

**Items**
- id, asset_tag, name, category, description
- is_consumable, quantity_total, quantity_available
- condition, is_active (soft delete)

**Loans**
- id, borrower_id, issued_by_id, issued_by_name
- checkout_time, due_time, return_time
- received_by_id, status, notes

**LoanItems**
- id, loan_id, item_id, qty
- checkout_condition, return_condition, damage_notes

## Email Notifications

When a loan is created, an email is automatically sent to `ecehelp@vt.edu` with:
- Loan ID and borrower information
- Items checked out with quantities and conditions
- Due date and any notes

## Development

### Backend Development

The backend uses FastAPI with auto-reload enabled:
```bash
uvicorn app:app --reload
```

Visit `http://127.0.0.1:8000/docs` for interactive API documentation.

### Frontend Development

The frontend uses Vite with hot module replacement:
```bash
cd frontend
npm run dev
```

### Building for Production

**Frontend:**
```bash
cd frontend
npm run build
```

The built files will be in `frontend/dist/`

## Configuration

### Environment Variables

- `SMTP_HOST` - SMTP server hostname (required for email)
- `SMTP_PORT` - SMTP port (default: 587)
- `SMTP_USER` - SMTP username (optional)
- `SMTP_PASS` - SMTP password (optional)
- `SMTP_FROM` - From email address (defaults to SMTP_USER)
- `VITE_API_BASE` - API base URL (frontend, default: http://127.0.0.1:8000)

### CORS Configuration

The backend is configured to accept requests from:
- `http://localhost:5173`
- `http://127.0.0.1:5173`

To add additional origins, modify the `allow_origins` list in `app.py`.

## Troubleshooting

**Backend won't start:**
- Ensure all dependencies are installed: `pip install fastapi uvicorn sqlalchemy pydantic`
- Check if port 8000 is available

**Frontend won't start:**
- Ensure dependencies are installed: `npm install`
- Check if port 5173 is available

**Items not appearing:**
- Check browser console for errors
- Verify backend is running at `http://127.0.0.1:8000`
- Check CORS settings

**Email not sending:**
- Verify SMTP environment variables are set correctly
- Check SMTP credentials and server settings
- For Gmail, use an App Password instead of your regular password

**Can't delete item:**
- Items currently on active loans cannot be deleted
- Return the loan first, then delete the item

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

This project is open source and available under the MIT License.

## Support

For issues or questions, contact the ECE-IT Help Desk at ecehelp@vt.edu
