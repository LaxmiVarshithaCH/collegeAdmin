require('dotenv').config();

const { connectDatabases } = require('./config/db');
const createStudentModel = require('./models/student');
const createFacultyModel = require('./models/faculty');

const studentNames = [
  'Sravani Reddy',
  'Venkata Ramana',
  'Lakshmi Prasanna',
  'Sai Kiran',
  'Bhavani Devi',
  'Nagarjuna Rao',
  'Harika Chowdary',
  'Ramesh Babu',
  'Anusha Kumari',
  'Srinivas Reddy',
  'Pavan Kumar',
  'Divya Sree',
];

const facultyNames = [
  'Venkateswara Rao',
  'Lakshmi Narayana',
  'Padmaja Reddy',
  'Suryanarayana',
  'Jayalakshmi',
  'Ramachandra Rao',
  'Bhagyalakshmi',
  'Krishna Murthy',
];

const courses = ['B.Tech', 'BCA', 'B.Sc', 'B.Com', 'M.Tech', 'MCA', 'M.Sc', 'MBA'];
const departments = ['CSE', 'ECE', 'EEE', 'Mechanical', 'Civil', 'MBA', 'Science', 'Humanities'];
const designations = ['Professor', 'Associate Professor', 'Assistant Professor', 'Lecturer'];
const statuses = ['Active', 'Active', 'Active', 'Inactive'];
const cities = ['Hyderabad', 'Vijayawada', 'Visakhapatnam', 'Warangal', 'Tirupati', 'Guntur'];

function createStudents() {
  return studentNames.map((name, index) => {
    const slug = name.toLowerCase().replaceAll(' ', '.');
    return {
      studentId: `STU-${String(index + 1).padStart(3, '0')}`,
      name,
      email: `${slug}@college.edu`,
      phone: `9${String(700000000 + index).padStart(9, '0')}`,
      course: courses[index % courses.length],
      year: (index % 4) + 1,
      semester: (index % 8) + 1,
      gender: ['Female', 'Male', 'Other'][index % 3],
      status: statuses[index % statuses.length],
      address: `${index + 12} College Road, ${cities[index % cities.length]}, Andhra Pradesh`,
    };
  });
}

function createFaculty() {
  return facultyNames.map((name, index) => {
    const slug = name.toLowerCase().replaceAll(' ', '.');
    return {
      facultyId: `FAC-${String(index + 1).padStart(3, '0')}`,
      name,
      email: `${slug}@college.edu`,
      phone: `8${String(600000000 + index).padStart(9, '0')}`,
      department: departments[index % departments.length],
      designation: designations[index % designations.length],
      qualification: index % 2 === 0 ? 'M.Tech' : 'Ph.D.',
      experienceYears: 4 + index * 2,
      joiningDate: new Date(2010 + index, index % 12, 10),
      status: index === 4 ? 'On Leave' : 'Active',
    };
  });
}

async function seed() {
  const { studentConnection, facultyConnection } = await connectDatabases();
  const Student = createStudentModel(studentConnection);
  const Faculty = createFacultyModel(facultyConnection);

  try {
    await Promise.all([Student.deleteMany({}), Faculty.deleteMany({})]);
    const [students, faculty] = await Promise.all([
      Student.insertMany(createStudents()),
      Faculty.insertMany(createFaculty()),
    ]);

    console.log(`Inserted ${students.length} Telugu-named students.`);
    console.log(`Inserted ${faculty.length} Telugu-named faculty members.`);
  } finally {
    await Promise.all([studentConnection.close(), facultyConnection.close()]);
  }
}

seed().catch((error) => {
  console.error(`Seeding failed: ${error.message}`);
  process.exit(1);
});
