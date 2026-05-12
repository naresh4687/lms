require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Course = require('../models/Course');

mongoose.connect(process.env.MONGO_URI).then(async () => {
  await User.deleteMany({});
  await Course.deleteMany({});

  const faculty = await User.create({ name:'Dr. Priya Ramesh', email:'faculty@dept.edu', password:'password123', role:'faculty', department:'Computer Science' });

  await User.insertMany([
    { name:'Aravind Kumar', email:'cs21001@dept.edu', password:'pass123', role:'student', rollNo:'CS21001', year:3, department:'Computer Science' },
    { name:'Deepika S',     email:'cs21002@dept.edu', password:'pass123', role:'student', rollNo:'CS21002', year:3, department:'Computer Science' },
    { name:'Rahul M',       email:'cs21003@dept.edu', password:'pass123', role:'student', rollNo:'CS21003', year:3, department:'Computer Science' },
    { name:'Preethi R',     email:'cs21004@dept.edu', password:'pass123', role:'student', rollNo:'CS21004', year:3, department:'Computer Science' },
    { name:'Karthik V',     email:'cs21005@dept.edu', password:'pass123', role:'student', rollNo:'CS21005', year:3, department:'Computer Science' },
  ]);

  await Course.insertMany([
    { name:'Big Data Analytics', code:'CS601', faculty:faculty._id, year:3, color:'#E0F2FE' },
    { name:'Machine Learning',   code:'CS602', faculty:faculty._id, year:3, color:'#EDE9FE' },
    { name:'Cloud Computing',    code:'CS603', faculty:faculty._id, year:3, color:'#DCFCE7' },
    { name:'Cyber Security',     code:'CS604', faculty:faculty._id, year:3, color:'#FFF7ED' },
  ]);

  console.log('Seeded! Faculty: faculty@dept.edu / password123');
  process.exit(0);
}).catch(e => { console.error(e); process.exit(1); });
