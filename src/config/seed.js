require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const User = require('../models/User');
const Student = require('../models/Student');
const Teacher = require('../models/Teacher');
const Department = require('../models/Department');

mongoose.connect(process.env.MONGODB_URI);

async function seed() {
  try {
    console.log('Cleaning old data...');

    await User.deleteMany({});
    await Student.deleteMany({});
    await Teacher.deleteMany({});

    await Department.deleteMany({});

const cse = await Department.create({
  name: 'Computer Science',
  code: 'CSE',
});

const ece = await Department.create({
  name: 'Electronics',
  code: 'ECE',
});

const mech = await Department.create({
  name: 'Mechanical',
  code: 'MECH',
});

const departments = [cse, ece, mech];

    // =========================
    // SUPER ADMIN
    // =========================

    await User.create({
      name: 'Super Admin',
      email: 'admin@erp.com',
      password: 'Admin@123',
      role: 'super_admin',
      isActive: true,
    });

    // =========================
    // COLLEGE ADMIN
    // =========================

    await User.create({
      name: 'College Admin',
      email: 'college@erp.com',
      password: 'Admin@123',
      role: 'college_admin',
      isActive: true,
    });

    // =========================
    // HOD
    // =========================

    for (let i = 1; i <= 3; i++) {
      await User.create({
        name: `HOD ${i}`,
        email: `hod${i}@erp.com`,
        password: 'Admin@123',
        role: 'hod',
        isActive: true,
      });
    }

    // =========================
    // TEACHERS
    // =========================

    for (let i = 1; i <= 10; i++) {
  const department =
    departments[Math.floor(Math.random() * departments.length)];

  const teacher = await Teacher.create({
    name: `Teacher ${i}`,
    employeeId: `EMP${1000 + i}`,
    email: `teacher${i}@erp.com`,
    phone: `98765432${String(i).padStart(2, '0')}`,
    department: department._id,
    designation: 'assistant_professor',
    qualification: 'M.Tech',
    experience: Math.floor(Math.random() * 10) + 1,
  });

  const user = await User.create({
    name: teacher.name,
    email: teacher.email,
    password: 'Teacher@123',
    role: 'teacher',
    teacherRef: teacher._id,
    isActive: true,
  });

  teacher.userId = user._id;
  await teacher.save();
}

    // =========================
    // STUDENTS + PARENTS
    // =========================

    for (let i = 1; i <= 100; i++) {
  const department =
    departments[Math.floor(Math.random() * departments.length)];

  const student = await Student.create({
    name: `Student ${i}`,
    rollNo: `ROLL${1000 + i}`,
    enrollmentNo: `ENR${1000 + i}`,
    email: `student${i}@erp.com`,
    phone: `999999${String(i).padStart(4, '0')}`,
    department: department._id,
    semester: ((i - 1) % 8) + 1,
    section: 'A',
    academicYear: '2025-26',
    course: 'B.Tech',
    batch: '2025-2029',
    parentName: `Parent ${i}`,
    parentPhone: `888888${String(i).padStart(4, '0')}`,
  });

  const studentUser = await User.create({
    name: student.name,
    email: student.email,
    password: 'Student@123',
    role: 'student',
    isActive: true,
  });

  student.userId = studentUser._id;
  await student.save();

  await User.create({
    name: `Parent ${i}`,
    email: `parent${i}@erp.com`,
    password: 'Parent@123',
    role: 'parent',
    studentRef: student._id,
    isActive: true,
  });
}

    // =========================
    // OTHER STAFF
    // =========================

    await User.create({
      name: 'Accounts Admin',
      email: 'accounts@erp.com',
      password: 'Accounts@123',
      role: 'accounts_admin',
      isActive: true,
    });

    await User.create({
      name: 'Exam Controller',
      email: 'exam@erp.com',
      password: 'Exam@123',
      role: 'exam_controller',
      isActive: true,
    });

    await User.create({
      name: 'Placement Officer',
      email: 'placement@erp.com',
      password: 'Placement@123',
      role: 'placement_officer',
      isActive: true,
    });

    console.log('=========================');
    console.log('ERP DATA SEEDED');
    console.log('=========================');

    console.log('Super Admin');
    console.log('admin@erp.com');
    console.log('Admin@123');

    process.exit(0);
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
}

seed();