const fs = require('fs');

const path = 'C:\\Users\\sunny\\.gemini\\antigravity\\brain\\7de3f69c-6c94-4a1f-b0c4-a88efa6f2c6a\\scratch\\extracted_schema.sql';
if (!fs.existsSync(path)) {
  console.log('File does not exist:', path);
  process.exit(1);
}

const content = fs.readFileSync(path, 'utf8');
const lines = content.split('\n');
lines.forEach((line, idx) => {
  if (line.toLowerCase().includes('transfer_student_room') || line.toLowerCase().includes('student_room_history')) {
    console.log(`${idx + 1}: ${line}`);
  }
});
process.exit(0);
