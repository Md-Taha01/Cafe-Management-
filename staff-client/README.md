# Owls Cafe — Staff Management Portal

A dedicated staff application for managing **Chef and Admin operations** at Owls Cafe.

## Features

### Chef Portal

* View and manage customer orders
* Order workflow: **Pending → Cooking → Completed → Successful**
* Accept and complete orders
* Record payments
* Track payment mode and receiver
* View recent successful orders
* Send notifications to customers

### Admin Portal

* Monitor all orders
* Accept and manage orders
* Order workflow: **Pending → Cooking → Completed → Paid**
* View detailed order information
* Manage payments
* Sales and average-sale analytics
* Sales reports for 3 days, 1 week, 1 month, and 1 year
* View previous-month sales
* Search complete order history by date

## Technology

* React
* Vite
* JavaScript
* React Router
* CSS
* Node.js / Express.js Backend
* MongoDB

## Project Structure

```text
Staff Management Portal
├── Chef Portal
├── Admin Portal
└── Backend API
```

The Chef and Admin portals will share the same backend and database, ensuring synchronized order, payment, and sales information.
