const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

async function migrate() {
  try {
    const connection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '',
      database: 'neon_money',
      multipleStatements: true
    });

    const sql = fs.readFileSync(path.join(__dirname, 'scripts', 'update-schema-v2.sql'), 'utf8');
    await connection.query(sql);
    
    console.log('Migration successful');
    process.exit(0);
  } catch (error) {
    console.error('Migration failed:', error.message);
    process.exit(1);
  }
}

migrate();
