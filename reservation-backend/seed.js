require('dotenv').config();
const bcrypt   = require('bcryptjs');
const mongoose = require('mongoose');
const Admin    = require('./models/Admin');
const User     = require('./models/User');
const Bus      = require('./models/Bus');
const Ticket   = require('./models/Ticket');

async function seed() {
  try {
    await mongoose.connect(process.env.DB_URI);
    console.log('✅ MongoDB connected\n');

    // ── ADMIN ──────────────────────────────────────────────────────────────
    const adminPass = await bcrypt.hash('123456', 10);
    let admin = await Admin.findOne({ email: 'rahul25@gmail.com' });
    if (!admin) {
      admin = await Admin.create({
        name: 'Rahul', username: 'rahul25', email: 'rahul25@gmail.com', password: adminPass,
        phone: '9900000001', gst_number: 'GST25RAHUL001',
        travels_name: 'Rahul Travels', status: 'active', role: 'admin', token: null
      });
      console.log('✅ Admin created  → rahul25@gmail.com / 123456 (username: rahul25)');
    } else {
      await Admin.findByIdAndUpdate(admin._id, { username: 'rahul25', password: adminPass, status: 'active', role: 'admin', token: null });
      console.log('♻️  Admin updated  → rahul25@gmail.com / 123456 (username: rahul25)');
    }

    // ── USER ───────────────────────────────────────────────────────────────
    const userPass = await bcrypt.hash('123456', 10);
    let user = await User.findOne({ email: 'anand25@gmail.com' });
    if (!user) {
      user = await User.create({
        name: 'Anand', username: 'anand25', email: 'anand25@gmail.com', password: userPass,
        phone: '9900000002', gender: 'Male', age: 25,
        status: 'active', token: null
      });
      console.log('✅ User created   → anand25@gmail.com / 123456 (username: anand25)');
    } else {
      await User.findByIdAndUpdate(user._id, { username: 'anand25', password: userPass, status: 'active', token: null });
      console.log('♻️  User updated   → anand25@gmail.com / 123456 (username: anand25)');
    }


    // ── BUSES ──────────────────────────────────────────────────────────────
    const busData = [
      { name: 'Rajdhani Express',  busNumber: 'KA01AB1234', from: 'Bangalore',  to: 'Mumbai',      dateOfDeparture: '2026-07-10', numberOfSeats: 40, availableSeats: 38, costPerSeat: 850  },
      { name: 'Golden Chariot',    busNumber: 'MH12CD5678', from: 'Mumbai',      to: 'Pune',        dateOfDeparture: '2026-07-11', numberOfSeats: 36, availableSeats: 30, costPerSeat: 350  },
      { name: 'Shatabdi Deluxe',   busNumber: 'DL09EF9999', from: 'Delhi',       to: 'Jaipur',      dateOfDeparture: '2026-07-12', numberOfSeats: 45, availableSeats: 45, costPerSeat: 600  },
      { name: 'Coastal Queen',     busNumber: 'TN05GH2222', from: 'Chennai',     to: 'Coimbatore',  dateOfDeparture: '2026-07-13', numberOfSeats: 50, availableSeats: 42, costPerSeat: 500  },
      { name: 'Night Rider',       busNumber: 'GJ03IJ3333', from: 'Ahmedabad',   to: 'Surat',       dateOfDeparture: '2026-07-14', numberOfSeats: 32, availableSeats: 20, costPerSeat: 280  },
      { name: 'Deccan Cruiser',    busNumber: 'AP07KL4444', from: 'Hyderabad',   to: 'Bangalore',   dateOfDeparture: '2026-07-15', numberOfSeats: 44, availableSeats: 44, costPerSeat: 720  },
      { name: 'Express Velocity',  busNumber: 'RJ11MN5555', from: 'Jaipur',      to: 'Delhi',       dateOfDeparture: '2026-07-16', numberOfSeats: 48, availableSeats: 48, costPerSeat: 550  },
      { name: 'Kerala Express',    busNumber: 'KL08OP6666', from: 'Kochi',       to: 'Trivandrum',  dateOfDeparture: '2026-07-17', numberOfSeats: 36, availableSeats: 30, costPerSeat: 320  },
    ];

    console.log('\n🚌 Adding buses...');
    let busCount = 0;
    const createdBuses = [];
    for (const b of busData) {
      let bus = await Bus.findOne({ busNumber: b.busNumber });
      if (!bus) {
        const base = b.costPerSeat;
        bus = await Bus.create({
          ...b,
          acSleeperPrice: Math.round(base * 1.3),
          nonAcSleeperPrice: Math.round(base * 1.0),
          acSeaterPrice: Math.round(base * 1.1),
          nonAcSeaterPrice: Math.round(base * 0.8),
          gstPercentage: 5,
          admin_id: admin._id
        });
        busCount++;
        console.log(`   ✅ ${bus.name.padEnd(20)} ${bus.from} → ${bus.to} (Base: ₹${bus.costPerSeat})`);
      } else {
        console.log(`   ♻️  ${bus.name} already exists`);
      }
      createdBuses.push(bus);
    }

    // ── SAMPLE TICKET ──────────────────────────────────────────────────────
    console.log('\n🎟️  Adding sample ticket...');
    const sampleBus = createdBuses[0];
    let ticket = await Ticket.findOne({ user_id: user._id, bus_id: sampleBus._id });
    if (!ticket) {
      ticket = await Ticket.create({
        dateOfBooking: '2026-07-06', cost: sampleBus.costPerSeat * 2,
        status: 'BOOKED', numberOfSeatsBooked: 2,
        bus_id: sampleBus._id, user_id: user._id
      });
      console.log(`   ✅ ${user.name} → ${sampleBus.name} (2 seats, ₹${ticket.cost})`);
    } else {
      console.log('   ♻️  Sample ticket already exists');
    }

    // ── SUMMARY ────────────────────────────────────────────────────────────
    console.log('\n══════════════════════════════════════════════════════');
    console.log('🎉  SEED COMPLETE');
    console.log('══════════════════════════════════════════════════════');
    console.log('👔  ADMIN      │ rahul25@gmail.com    │ 123456');
    console.log('🧑  USER       │ anand25@gmail.com    │ 123456');
    console.log(`🚌  Buses      │ ${busCount} new added`);
    console.log('🌐  MongoDB Compass URL:');
    console.log(`    mongodb://localhost:27017/reservation_app`);
    console.log('══════════════════════════════════════════════════════\n');

    process.exit(0);
  } catch (err) {
    console.error('❌ Seed failed:', err.message);
    process.exit(1);
  }
}


seed();
