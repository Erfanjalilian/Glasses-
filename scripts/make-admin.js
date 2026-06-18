const fs = require('fs');
const path = require('path');

// Path to users.json
const usersFilePath = path.join(__dirname, '../data/users.json');

// Read users
const users = JSON.parse(fs.readFileSync(usersFilePath, 'utf-8'));

// Make a user admin by phone number
const phoneToMakeAdmin = '09123456789'; // Change this to your phone number

const updatedUsers = users.map(user => {
  if (user.phone === phoneToMakeAdmin) {
    return { ...user, role: 'admin' };
  }
  return user;
});

// Write back to file
fs.writeFileSync(usersFilePath, JSON.stringify(updatedUsers, null, 2));

console.log(`✅ User ${phoneToMakeAdmin} is now an admin!`);