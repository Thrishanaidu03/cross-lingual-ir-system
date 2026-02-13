// src/simple-db.js - Fixed for real-time registration
const fs = require('fs');
const path = require('path');

const DB_FILE = path.join(__dirname, 'users.json');

class SimpleDB {
  constructor() {
    this.ensureDBFile();
    this.users = this.loadUsers();
  }

  ensureDBFile() {
    try {
      if (!fs.existsSync(DB_FILE)) {
        fs.writeFileSync(DB_FILE, JSON.stringify([], null, 2));
        console.log('?? Created new users database');
      }
    } catch (error) {
      console.error('Error creating DB file:', error);
    }
  }

  loadUsers() {
    try {
      const data = fs.readFileSync(DB_FILE, 'utf8');
      const users = JSON.parse(data);
      console.log(`?? Loaded ${users.length} users from database`);
      return users;
    } catch (error) {
      console.log('Creating fresh database...');
      return [];
    }
  }

  saveUsers() {
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(this.users, null, 2));
      console.log(`?? Saved ${this.users.length} users to database`);
    } catch (error) {
      console.error('Error saving users:', error);
    }
  }

  findUserByEmail(email) {
    return this.users.find(user => user.email.toLowerCase() === email.toLowerCase());
  }

  createUser(userData) {
    const user = {
      id: Date.now().toString(),
      ...userData,
      email: userData.email.toLowerCase(), // Store email in lowercase
      createdAt: new Date().toISOString(),
      lastLogin: null
    };
    
    this.users.push(user);
    this.saveUsers();
    
    console.log(`?? New user registered: ${user.email}`);
    return user;
  }

  updateUserLogin(email) {
    const user = this.findUserByEmail(email);
    if (user) {
      user.lastLogin = new Date().toISOString();
      this.saveUsers();
    }
  }

  getAllUsers() {
    return this.users;
  }

  // Clear all users (for testing)
  clearAllUsers() {
    this.users = [];
    this.saveUsers();
    console.log('???  Cleared all users from database');
  }
}

module.exports = new SimpleDB();
