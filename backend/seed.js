const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB Connected'))
  .catch(err => { console.error(err); process.exit(1); });

// Define schemas inline
const userSchema = new mongoose.Schema({
  name: String, email: { type: String, unique: true },
  password: String, role: { type: String, default: 'member' },
  membershipId: String, phone: String, address: String, isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
});

const bookSchema = new mongoose.Schema({
  title: String, author: String, isbn: { type: String, unique: true },
  category: String, description: String, publisher: String,
  publishedYear: Number, totalCopies: Number, availableCopies: Number,
  createdAt: { type: Date, default: Date.now }
});

const User = mongoose.model('User', userSchema);
const Book = mongoose.model('Book', bookSchema);

// =====================
// SEED DATA
// =====================

const books = [
  {
    title: 'The Great Gatsby', author: 'F. Scott Fitzgerald',
    isbn: '978-0743273565', category: 'Fiction',
    publisher: 'Scribner', publishedYear: 1925,
    totalCopies: 3, availableCopies: 3,
    description: 'A story of the mysteriously wealthy Jay Gatsby and his love for Daisy Buchanan.'
  },
  {
    title: 'To Kill a Mockingbird', author: 'Harper Lee',
    isbn: '978-0061935466', category: 'Fiction',
    publisher: 'HarperCollins', publishedYear: 1960,
    totalCopies: 2, availableCopies: 2,
    description: 'A classic story of racial injustice and childhood innocence in the American South.'
  },
  {
    title: 'Introduction to Algorithms', author: 'Thomas H. Cormen',
    isbn: '978-0262033848', category: 'Computer Science',
    publisher: 'MIT Press', publishedYear: 2009,
    totalCopies: 4, availableCopies: 4,
    description: 'A comprehensive textbook covering algorithms and data structures.'
  },
  {
    title: 'Clean Code', author: 'Robert C. Martin',
    isbn: '978-0132350884', category: 'Computer Science',
    publisher: 'Prentice Hall', publishedYear: 2008,
    totalCopies: 3, availableCopies: 3,
    description: 'A handbook of agile software craftsmanship with best coding practices.'
  },
  {
    title: 'Atomic Habits', author: 'James Clear',
    isbn: '978-0735211292', category: 'Self Help',
    publisher: 'Avery', publishedYear: 2018,
    totalCopies: 5, availableCopies: 5,
    description: 'An easy and proven way to build good habits and break bad ones.'
  },
  {
    title: 'The Alchemist', author: 'Paulo Coelho',
    isbn: '978-0062315007', category: 'Fiction',
    publisher: 'HarperOne', publishedYear: 1988,
    totalCopies: 4, availableCopies: 4,
    description: 'A magical story about following your dreams and listening to your heart.'
  },
  {
    title: 'Sapiens', author: 'Yuval Noah Harari',
    isbn: '978-0062316097', category: 'History',
    publisher: 'Harper', publishedYear: 2011,
    totalCopies: 3, availableCopies: 3,
    description: 'A brief history of humankind from ancient times to the present.'
  },
  {
    title: 'The Psychology of Money', author: 'Morgan Housel',
    isbn: '978-0857197689', category: 'Finance',
    publisher: 'Harriman House', publishedYear: 2020,
    totalCopies: 4, availableCopies: 4,
    description: 'Timeless lessons on wealth, greed, and happiness.'
  },
  {
    title: "Harry Potter and the Sorcerer's Stone", author: 'J.K. Rowling',
    isbn: '978-0439708180', category: 'Fantasy',
    publisher: 'Scholastic', publishedYear: 1997,
    totalCopies: 5, availableCopies: 5,
    description: 'A young boy discovers he is a wizard and attends Hogwarts School of Witchcraft.'
  },
  {
    title: 'Think and Grow Rich', author: 'Napoleon Hill',
    isbn: '978-1585424337', category: 'Self Help',
    publisher: 'Tarcher', publishedYear: 1937,
    totalCopies: 3, availableCopies: 3,
    description: 'A personal development book about achieving success.'
  }
];

const members = [
  { name: 'Rahul Sharma', email: 'rahul@gmail.com', password: 'rahul1234', phone: '9876543210', address: 'Chennai, Tamil Nadu' },
  { name: 'Priya Patel', email: 'priya@gmail.com', password: 'priya1234', phone: '9876543211', address: 'Mumbai, Maharashtra' },
  { name: 'Arjun Kumar', email: 'arjun@gmail.com', password: 'arjun1234', phone: '9876543212', address: 'Bangalore, Karnataka' },
  { name: 'Sneha Reddy', email: 'sneha@gmail.com', password: 'sneha1234', phone: '9876543213', address: 'Hyderabad, Telangana' },
  { name: 'Vikram Singh', email: 'vikram@gmail.com', password: 'vikram1234', phone: '9876543214', address: 'Delhi, India' }
];

// =====================
// RUN SEED
// =====================

async function seedDatabase() {
  try {
    console.log('\n🌱 Starting database seeding...\n');

    // Clear existing data
    await User.deleteMany({ role: 'member' });
    await Book.deleteMany({});
    console.log('✅ Cleared existing books and members\n');

    // Check if librarian exists, if not create one
    const librarianExists = await User.findOne({ role: 'librarian' });
    if (!librarianExists) {
      const hashedPassword = await bcrypt.hash('librarian123', 10);
      await User.create({
        name: 'Admin Librarian',
        email: 'librarian@library.com',
        password: hashedPassword,
        role: 'librarian'
      });
      console.log('✅ Librarian account created');
      console.log('   Email: librarian@library.com');
      console.log('   Password: librarian123\n');
    } else {
      console.log('✅ Librarian already exists\n');
    }

    // Seed Books
    await Book.insertMany(books);
    console.log(`✅ Added ${books.length} books:\n`);
    books.forEach((b, i) => console.log(`   ${i + 1}. ${b.title} by ${b.author}`));

    // Seed Members with hashed passwords
    console.log(`\n✅ Adding ${members.length} members:\n`);
    for (let i = 0; i < members.length; i++) {
      const m = members[i];
      const hashedPassword = await bcrypt.hash(m.password, 10);
      const membershipId = 'MEM' + Date.now() + i;
      await User.create({
        name: m.name,
        email: m.email,
        password: hashedPassword,
        phone: m.phone,
        address: m.address,
        role: 'member',
        membershipId
      });
      console.log(`   ${i + 1}. ${m.name} (${m.email}) - ID: ${membershipId}`);
    }

    console.log('\n🎉 Database seeded successfully!\n');
    console.log('=====================================');
    console.log('LIBRARIAN LOGIN:');
    console.log('  Email:    librarian@library.com');
    console.log('  Password: librarian123');
    console.log('=====================================');
    console.log('MEMBER LOGINS:');
    members.forEach(m => {
      console.log(`  Email: ${m.email} | Password: ${m.password}`);
    });
    console.log('=====================================\n');

    process.exit(0);
  } catch (err) {
    console.error('❌ Seeding error:', err.message);
    process.exit(1);
  }
}

seedDatabase();