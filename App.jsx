import { useState, useEffect, useContext, createContext, useCallback, useRef } from "react";

/* ═══════════════════════════════════════════════════════
   MOCK DATABASE  (replace with real API calls in prod)
═══════════════════════════════════════════════════════ */
let DB = {
  users: [
    { id:1, email:"admin@bookahome.lb",    password:"admin123",  fullName:"Rami Khalil",    role:"admin", verified:true,  active:true,  avatar:"RK", joined:"2024-01-01", phone:"+961 3 000 001" },
    { id:2, email:"demo@bookahome.lb",     password:"demo123",   fullName:"Lara Mansour",   role:"user",  verified:true,  active:true,  avatar:"LM", joined:"2024-02-10", phone:"+961 3 000 002" },
    { id:3, email:"sarah@example.com",     password:"pass123",   fullName:"Sarah Haddad",   role:"user",  verified:true,  active:true,  avatar:"SH", joined:"2024-03-05", phone:"+961 3 000 003" },
  ],
  pendingVerifications: {}, // email -> { code, fullName, password }
  nextUserId: 4,
  listings: [
    { id:1,  title:"Broummana Mountain Villa",         desc:"Panoramic mountain villa with cedar views, infinity pool, and 4 ensuite bedrooms. Wake up above the clouds.",          location:"Broummana, Mount Lebanon",  region:"Mount Lebanon", price:350, type:"villa",     beds:4, baths:3, guests:8,  rating:4.97, reviews:142, images:["https://images.unsplash.com/photo-1613977257363-707ba9348227?w=1200&q=80","https://images.unsplash.com/photo-1416331108676-a22ccb276e35?w=1200&q=80"], amenities:["Private Pool","WiFi 1Gbps","AC","Full Kitchen","Mountain View","BBQ Terrace","Parking","Smart TV"], available:true },
    { id:2,  title:"Ancient Port Apartment — Byblos",  desc:"Steps from the 7,000-year-old Phoenician port. Watch fishing boats from your private terrace at sunset.",              location:"Byblos (Jbeil), North",     region:"North Lebanon", price:185, type:"apartment", beds:2, baths:1, guests:4,  rating:4.89, reviews:98,  images:["https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=1200&q=80","https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?w=1200&q=80"], amenities:["Terrace","WiFi","AC","Sea View","Beach Access","Kitchen"], available:true },
    { id:3,  title:"Qadisha Valley Cedar Bungalow",    desc:"Tucked into Lebanon's UNESCO cedar forest. Pure silence, starlit skies, and ancient trees outside your window.",         location:"Bcharre, North Lebanon",    region:"North Lebanon", price:220, type:"bungalow", beds:3, baths:2, guests:6,  rating:4.94, reviews:67,  images:["https://images.unsplash.com/photo-1449158743715-0a90ebb6d2d8?w=1200&q=80","https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1200&q=80"], amenities:["Fireplace","WiFi","Cedar Forest","Hiking Trails","Mountain View","Full Kitchen"], available:true },
    { id:4,  title:"Boutique Suite — Achrafieh",       desc:"Silk-and-stone luxury in Beirut's most coveted neighborhood. Gallery walls, espresso bar, rooftop access.",             location:"Achrafieh, Beirut",         region:"Beirut",        price:295, type:"hotel",     beds:1, baths:1, guests:2,  rating:4.92, reviews:211, images:["https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=1200&q=80","https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=1200&q=80"], amenities:["Room Service","Spa","Gym","Rooftop","Concierge","Breakfast","WiFi"], available:true },
    { id:5,  title:"Tyre Seafront Loft",               desc:"Sleep beside the Roman ruins, wake to the Mediterranean. Sun-bleached wood floors and salt air.",                        location:"Tyre (Sour), South Lebanon", region:"South Lebanon", price:155, type:"apartment", beds:2, baths:1, guests:4,  rating:4.85, reviews:55,  images:["https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200&q=80","https://images.unsplash.com/photo-1467226632440-65f0b4957563?w=1200&q=80"], amenities:["Sea View","WiFi","AC","Kitchen","Historic Site Access","Parking"], available:true },
    { id:6,  title:"Faraya Ski Chalet — Slopes Edge",  desc:"Ski-in/ski-out premium chalet. Hot tub under the stars, fireplace crackling, fresh powder at dawn.",                   location:"Faraya, Mount Lebanon",     region:"Mount Lebanon", price:420, type:"villa",     beds:5, baths:3, guests:10, rating:4.98, reviews:88,  images:["https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=1200&q=80","https://images.unsplash.com/photo-1548199569-3e1c6aa8f469?w=1200&q=80"], amenities:["Ski-in/Ski-out","Hot Tub","Fireplace","Kitchen","Parking","WiFi","Game Room"], available:true },
    { id:7,  title:"Batroun Phoenician Harbor House",  desc:"Ancient stone walls, craft brewery two doors down, crystalline white beach at the end of the street.",                  location:"Batroun, North Lebanon",    region:"North Lebanon", price:205, type:"house",     beds:3, baths:2, guests:6,  rating:4.91, reviews:74,  images:["https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=1200&q=80","https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=1200&q=80"], amenities:["Garden","Beach Access","WiFi","AC","Kitchen","Stone Terrace"], available:true },
    { id:8,  title:"Sidon Old City Riad",              desc:"A 19th-century Lebanese riad restored with obsessive care. Hand-painted tiles, courtyard fountain, rooftop views.",    location:"Sidon (Saida), South",      region:"South Lebanon", price:178, type:"apartment", beds:2, baths:1, guests:4,  rating:4.88, reviews:43,  images:["https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=1200&q=80","https://images.unsplash.com/photo-1584132967334-10e028bd69f7?w=1200&q=80"], amenities:["Rooftop Terrace","WiFi","AC","Historic Views","Courtyard","Kitchen"], available:true },
    { id:9,  title:"Zahle Vineyard Retreat",           desc:"Surrounded by the Bekaa Valley's finest vineyards. Private wine cellar, dawn vineyard walks, farm-to-table kitchen.",  location:"Zahle, Bekaa Valley",       region:"Bekaa",         price:265, type:"villa",     beds:3, baths:2, guests:6,  rating:4.96, reviews:31,  images:["https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=1200&q=80","https://images.unsplash.com/photo-1510798831971-661eb04b3739?w=1200&q=80"], amenities:["Wine Cellar","Vineyard View","Pool","WiFi","Full Kitchen","Garden"], available:true },
    { id:10, title:"Jounieh Bay Penthouse",            desc:"Glass-walled penthouse above Jounieh Bay. The cable car, the casino, the sea — all visible from your living room.",    location:"Jounieh, Mount Lebanon",    region:"Mount Lebanon", price:380, type:"hotel",     beds:2, baths:2, guests:4,  rating:4.93, reviews:119, images:["https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=1200&q=80","https://images.unsplash.com/photo-1590490360182-c33d57733427?w=1200&q=80"], amenities:["Bay View","Pool","WiFi","AC","Gym","Concierge","Helipad Access"], available:true },
  ],
  bookings: [
    { id:1, userId:2, listingId:1, checkIn:"2025-05-10", checkOut:"2025-05-15", guests:4, total:1750, status:"confirmed", created:"2025-03-01", special:"Early check-in please" },
    { id:2, userId:2, listingId:3, checkIn:"2025-06-01", checkOut:"2025-06-04", guests:2, total:660,  status:"confirmed", created:"2025-03-10", special:"" },
    { id:3, userId:3, listingId:2, checkIn:"2025-05-20", checkOut:"2025-05-23", guests:2, total:555,  status:"confirmed", created:"2025-03-05", special:"" },
    { id:4, userId:2, listingId:4, checkIn:"2025-04-01", checkOut:"2025-04-03", guests:1, total:590,  status:"cancelled", created:"2025-02-15", special:"" },
  ],
  nextBookingId: 5,
};

// Simulated email/OTP log (in real app, this goes to SendGrid/Mailgun)
const emailLog = [];

const API = {
  /* ── AUTH ── */
  sendOTP(email, fullName, password) {
    if (DB.users.find(u => u.email.toLowerCase() === email.toLowerCase()))
      return { error: "This email is already registered. Please sign in." };
    const code = String(Math.floor(100000 + Math.random() * 900000));
    DB.pendingVerifications[email] = { code, fullName, password, createdAt: Date.now() };
    emailLog.push({ to: email, subject: "Your BookAHome verification code", body: `Your code: ${code}` });
    console.log(`📧 OTP to ${email}: ${code}`); // visible in browser console for demo
    return { success: true, preview: code }; // preview only for demo
  },
  verifyOTP(email, code) {
    const pv = DB.pendingVerifications[email];
    if (!pv) return { error: "No pending verification for this email." };
    if (Date.now() - pv.createdAt > 10 * 60 * 1000) return { error: "Code expired. Please request a new one." };
    if (pv.code !== code.trim()) return { error: "Incorrect verification code. Please try again." };
    const initials = pv.fullName.split(" ").map(w => w[0]).join("").slice(0,2).toUpperCase();
    const user = { id: DB.nextUserId++, email, password: pv.password, fullName: pv.fullName, role:"user", verified:true, active:true, avatar:initials, joined: new Date().toISOString().split("T")[0], phone:"" };
    DB.users.push(user);
    delete DB.pendingVerifications[email];
    return { user };
  },
  login(email, password) {
    const user = DB.users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (!user) return { error: "No account found with that email address." };
    if (user.password !== password) return { error: "Incorrect password. Please try again." };
    if (!user.active) return { error: "Your account has been deactivated. Contact support." };
    return { user };
  },
  /* ── LISTINGS ── */
  getListings(f = {}) {
    let list = DB.listings.filter(l => l.available);
    if (f.q) { const q = f.q.toLowerCase(); list = list.filter(l => l.title.toLowerCase().includes(q) || l.location.toLowerCase().includes(q) || l.desc.toLowerCase().includes(q)); }
    if (f.type && f.type !== "all") list = list.filter(l => l.type === f.type);
    if (f.region && f.region !== "all") list = list.filter(l => l.region === f.region);
    if (f.guests) list = list.filter(l => l.guests >= Number(f.guests));
    if (f.maxPrice) list = list.filter(l => l.price <= Number(f.maxPrice));
    if (f.sort === "price_asc") list.sort((a,b) => a.price - b.price);
    else if (f.sort === "price_desc") list.sort((a,b) => b.price - a.price);
    else if (f.sort === "rating") list.sort((a,b) => b.rating - a.rating);
    return list;
  },
  getListing(id) { return DB.listings.find(l => l.id === Number(id)); },
  getBookedRanges(listingId) {
    return DB.bookings.filter(b => b.listingId === Number(listingId) && b.status !== "cancelled")
      .map(b => ({ checkIn: b.checkIn, checkOut: b.checkOut }));
  },
  /* ── BOOKINGS ── */
  createBooking(data, userId) {
    const listing = DB.listings.find(l => l.id === data.listingId);
    if (!listing) return { error: "Listing not found." };
    const ci = new Date(data.checkIn), co = new Date(data.checkOut);
    if (ci >= co) return { error: "Check-out must be after check-in." };
    if (ci < new Date(new Date().toDateString())) return { error: "Check-in cannot be in the past." };
    if (data.guests > listing.guests) return { error: `Max ${listing.guests} guests for this property.` };
    // Overlap check
    const conflict = DB.bookings.find(b =>
      b.listingId === data.listingId && b.status !== "cancelled" &&
      new Date(b.checkIn) < co && new Date(b.checkOut) > ci
    );
    if (conflict) return { error: "These dates are already booked. Please choose different dates." };
    // Duplicate check
    const dup = DB.bookings.find(b =>
      b.userId === userId && b.listingId === data.listingId &&
      b.checkIn === data.checkIn && b.checkOut === data.checkOut && b.status !== "cancelled"
    );
    if (dup) return { error: "You already have a booking for these exact dates!" };
    const nights = Math.round((co - ci) / 86400000);
    const booking = { id: DB.nextBookingId++, userId, listingId: data.listingId, checkIn: data.checkIn, checkOut: data.checkOut, guests: data.guests, total: nights * listing.price, status:"confirmed", created: new Date().toISOString().split("T")[0], special: data.special || "" };
    DB.bookings.push(booking);
    return { booking };
  },
  getMyBookings(userId) {
    return DB.bookings.filter(b => b.userId === userId)
      .map(b => ({ ...b, listing: DB.listings.find(l => l.id === b.listingId) }))
      .sort((a,b) => new Date(b.created) - new Date(a.created));
  },
  cancelBooking(id, userId) {
    const b = DB.bookings.find(b => b.id === Number(id) && b.userId === userId);
    if (!b) return { error: "Booking not found." };
    if (b.status === "cancelled") return { error: "Already cancelled." };
    b.status = "cancelled";
    return { booking: b };
  },
  /* ── ADMIN ── */
  getStats() {
    const confirmed = DB.bookings.filter(b => b.status === "confirmed");
    const now = new Date().toISOString().split("T")[0];
    return {
      users: DB.users.filter(u => u.role === "user").length,
      listings: DB.listings.length,
      bookings: DB.bookings.length,
      active: confirmed.length,
      revenue: confirmed.reduce((s,b) => s + b.total, 0),
      checkedInToday: confirmed.filter(b => b.checkIn === now).length,
    };
  },
  getAllBookings() {
    return DB.bookings.map(b => ({
      ...b,
      listing: DB.listings.find(l => l.id === b.listingId),
      user: DB.users.find(u => u.id === b.userId),
    })).sort((a,b) => new Date(b.created) - new Date(a.created));
  },
  getAllUsers() { return [...DB.users]; },
  setBookingStatus(id, status) {
    const b = DB.bookings.find(b => b.id === Number(id));
    if (b) b.status = status;
    return b;
  },
  toggleUser(id) {
    const u = DB.users.find(u => u.id === Number(id));
    if (u && u.role !== "admin") u.active = !u.active;
    return u;
  },
  addListing(data) {
    const l = { id: DB.listings.length + 200, ...data, rating:4.8, reviews:0, available:true };
    DB.listings.push(l);
    return l;
  },
  deleteListing(id) {
    DB.listings = DB.listings.filter(l => l.id !== Number(id));
  },
};

/* ═══════════════════════════════════════════════════════
   AUTH CONTEXT
═══════════════════════════════════════════════════════ */
const Ctx = createContext(null);
const useCtx = () => useContext(Ctx);

function Provider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem("bah_u")); } catch { return null; }
  });
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);

  const login = (u) => { setUser(u); localStorage.setItem("bah_u", JSON.stringify(u)); };
  const logout = () => { setUser(null); localStorage.removeItem("bah_u"); };
  const showToast = useCallback((msg, type = "success") => {
    clearTimeout(toastTimer.current);
    setToast({ msg, type, id: Date.now() });
    toastTimer.current = setTimeout(() => setToast(null), 3800);
  }, []);

  return <Ctx.Provider value={{ user, login, logout, showToast, toast }}>{children}</Ctx.Provider>;
}

/* ═══════════════════════════════════════════════════════
   GLOBAL STYLES
═══════════════════════════════════════════════════════ */
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=DM+Sans:wght@300;400;500;600&display=swap');

*, *::before, *::after { box-sizing: border-box; margin:0; padding:0; }

:root {
  --ink:      #0A0E17;
  --ink2:     #1C2333;
  --slate:    #4B5675;
  --mist:     #8B96B0;
  --rule:     #E8ECF4;
  --bg:       #F7F8FC;
  --white:    #FFFFFF;
  --cedar:    #1B5E20;
  --cedar2:   #2E7D32;
  --cedar3:   #43A047;
  --cedarPale:#E8F5E9;
  --gold:     #B8860B;
  --goldL:    #F9D44A;
  --goldPale: #FFF8DC;
  --rose:     #B71C1C;
  --rosePale: #FFEBEE;
  --sky:      #0D47A1;
  --skyPale:  #E3F2FD;
  --amber:    #E65100;
  --amberPale:#FFF3E0;
  --shadow1:  0 1px 4px rgba(10,14,23,.06);
  --shadow2:  0 4px 20px rgba(10,14,23,.10);
  --shadow3:  0 16px 48px rgba(10,14,23,.14);
  --r:        10px;
  --rL:       18px;
  --rXL:      28px;
  --t:        all .22s cubic-bezier(.4,0,.2,1);
}

html { scroll-behavior: smooth; }
body { font-family:'DM Sans',sans-serif; background:var(--bg); color:var(--ink); line-height:1.6; -webkit-font-smoothing:antialiased; }

/* scrollbar */
::-webkit-scrollbar { width:6px; height:6px; }
::-webkit-scrollbar-track { background:transparent; }
::-webkit-scrollbar-thumb { background:var(--rule); border-radius:99px; }

/* ── Navbar ── */
.nav {
  position:sticky; top:0; z-index:90;
  height:66px; display:flex; align-items:center; justify-content:space-between;
  padding:0 max(2rem, calc((100vw - 1440px)/2 + 2rem));
  background:rgba(247,248,252,.92); backdrop-filter:blur(20px) saturate(180%);
  border-bottom:1px solid var(--rule);
  box-shadow:var(--shadow1);
}
.nav-brand {
  display:flex; align-items:center; gap:10px; cursor:pointer; text-decoration:none;
  font-family:'DM Serif Display',serif; font-size:1.45rem; color:var(--ink);
}
.nav-brand .logo-box {
  width:38px; height:38px; border-radius:10px;
  background:linear-gradient(135deg, var(--cedar), var(--cedar3));
  display:flex; align-items:center; justify-content:center; font-size:1.1rem;
}
.nav-brand span { color:var(--cedar2); }
.nav-r { display:flex; align-items:center; gap:.5rem; }
.nbtn {
  padding:.48rem 1.1rem; border-radius:8px; font-family:'DM Sans',sans-serif;
  font-size:.85rem; font-weight:500; cursor:pointer; border:none;
  transition:var(--t); display:inline-flex; align-items:center; gap:6px;
}
.nbtn-ghost { background:transparent; color:var(--slate); }
.nbtn-ghost:hover { background:var(--rule); color:var(--ink); }
.nbtn-primary { background:var(--cedar); color:#fff; }
.nbtn-primary:hover { background:var(--cedar2); box-shadow:0 2px 12px rgba(27,94,32,.3); }
.nbtn-outline { background:transparent; color:var(--cedar); border:1.5px solid var(--cedar); }
.nbtn-outline:hover { background:var(--cedar); color:#fff; }
.nbtn-dark { background:var(--ink2); color:var(--goldL); font-size:.78rem; letter-spacing:.02em; }
.nbtn-dark:hover { background:var(--ink); }
.nav-avatar {
  width:36px; height:36px; border-radius:50%;
  background:linear-gradient(135deg,var(--cedar2),var(--goldL));
  display:flex; align-items:center; justify-content:center;
  color:#fff; font-weight:600; font-size:.85rem; cursor:pointer;
  border:2px solid transparent; transition:var(--t);
}
.nav-avatar:hover { border-color:var(--cedar2); }

/* ── Hero ── */
.hero {
  min-height:620px; position:relative; overflow:hidden;
  display:flex; align-items:center; justify-content:center;
  background:linear-gradient(160deg,#081018 0%,#0D2137 45%,#1B3A1E 100%);
}
.hero-bg {
  position:absolute; inset:0; object-fit:cover; width:100%; height:100%;
  opacity:.28; filter:saturate(1.3);
}
.hero-overlay { position:absolute; inset:0; background:linear-gradient(to bottom, rgba(8,16,24,.1) 0%, rgba(8,16,24,.7) 100%); }
.hero-c { position:relative; z-index:2; text-align:center; padding:4rem 2rem; max-width:780px; }
.hero-eyebrow {
  display:inline-flex; align-items:center; gap:7px; margin-bottom:1.5rem;
  background:rgba(249,212,74,.12); border:1px solid rgba(249,212,74,.3);
  color:var(--goldL); padding:.38rem 1.1rem; border-radius:50px;
  font-size:.78rem; font-weight:500; letter-spacing:.06em; text-transform:uppercase;
}
.hero h1 {
  font-family:'DM Serif Display',serif;
  font-size:clamp(2.6rem,5.5vw,4.2rem); color:#fff; line-height:1.1;
  margin-bottom:1rem; letter-spacing:-.02em;
}
.hero h1 em { color:var(--goldL); font-style:italic; }
.hero p { color:rgba(255,255,255,.68); font-size:1.05rem; max-width:500px; margin:0 auto 2.5rem; font-weight:300; }

/* ── Search ── */
.search-box {
  display:flex; align-items:stretch; gap:0; max-width:720px; width:100%;
  background:#fff; border-radius:var(--rXL); box-shadow:var(--shadow3);
  overflow:hidden; border:1.5px solid var(--rule);
}
.sb-field {
  flex:1; display:flex; flex-direction:column; padding:.9rem 1.3rem;
  border-right:1px solid var(--rule); min-width:0;
}
.sb-field:last-of-type { border-right:none; }
.sb-label { font-size:.7rem; font-weight:600; color:var(--mist); letter-spacing:.07em; text-transform:uppercase; margin-bottom:.18rem; }
.sb-input {
  border:none; outline:none; font-family:'DM Sans',sans-serif; font-size:.9rem;
  color:var(--ink); background:transparent; width:100%;
}
.sb-input::placeholder { color:var(--mist); }
.sb-btn {
  padding:0 2rem; background:var(--cedar); border:none; cursor:pointer;
  font-family:'DM Sans',sans-serif; font-size:.9rem; font-weight:600; color:#fff;
  transition:var(--t); white-space:nowrap; display:flex; align-items:center; gap:8px;
  border-radius:0 calc(var(--rXL) - 1px) calc(var(--rXL) - 1px) 0;
}
.sb-btn:hover { background:var(--cedar2); }

/* ── Filter bar ── */
.filter-bar {
  background:#fff; border-bottom:1px solid var(--rule);
  display:flex; align-items:center; gap:.5rem;
  padding:.9rem max(2rem, calc((100vw-1440px)/2 + 2rem));
  overflow-x:auto; scrollbar-width:none;
}
.filter-bar::-webkit-scrollbar { display:none; }
.chip {
  padding:.42rem 1.1rem; border-radius:50px; white-space:nowrap;
  border:1.5px solid var(--rule); background:#fff; color:var(--slate);
  font-family:'DM Sans',sans-serif; font-size:.8rem; font-weight:500;
  cursor:pointer; transition:var(--t); flex-shrink:0;
}
.chip:hover { border-color:var(--cedar); color:var(--cedar); }
.chip.on { background:var(--cedar); border-color:var(--cedar); color:#fff; box-shadow:0 2px 10px rgba(27,94,32,.25); }
.chip-sep { width:1px; height:22px; background:var(--rule); flex-shrink:0; }

/* ── Page wrapper ── */
.wrap { max-width:1440px; margin:0 auto; padding:2.5rem max(2rem, calc((100vw - 1440px)/2 + 2rem)); }
.wrap-sm { max-width:1140px; margin:0 auto; padding:2.5rem 2rem; }

/* ── Section header ── */
.sh { margin-bottom:2rem; }
.sh h2 { font-family:'DM Serif Display',serif; font-size:1.8rem; color:var(--ink); }
.sh p { color:var(--mist); font-size:.875rem; margin-top:.25rem; }

/* ── Grid ── */
.grid-4 { display:grid; grid-template-columns:repeat(auto-fill,minmax(310px,1fr)); gap:1.75rem; }

/* ── Card ── */
.card {
  background:#fff; border-radius:var(--rL); overflow:hidden;
  box-shadow:var(--shadow1); border:1px solid var(--rule);
  cursor:pointer; transition:var(--t);
  animation: fadeUp .4s ease both;
}
.card:hover { transform:translateY(-5px); box-shadow:var(--shadow3); }
.card-img-wrap { position:relative; overflow:hidden; }
.card-img { width:100%; height:218px; object-fit:cover; display:block; transition:transform .4s ease; }
.card:hover .card-img { transform:scale(1.04); }
.card-badge {
  position:absolute; top:12px; left:12px;
  background:rgba(10,14,23,.65); backdrop-filter:blur(8px);
  color:#fff; padding:.28rem .75rem; border-radius:50px;
  font-size:.72rem; font-weight:500; letter-spacing:.04em;
}
.card-fav {
  position:absolute; top:12px; right:12px;
  background:rgba(255,255,255,.9); backdrop-filter:blur(8px);
  border:none; cursor:pointer; width:34px; height:34px; border-radius:50%;
  display:flex; align-items:center; justify-content:center; font-size:.95rem;
  transition:var(--t); box-shadow:var(--shadow1);
}
.card-fav:hover { background:#fff; transform:scale(1.1); }
.card-body { padding:1.25rem; }
.card-row { display:flex; align-items:center; justify-content:space-between; margin-bottom:.4rem; }
.card-title { font-family:'DM Serif Display',serif; font-size:1.05rem; color:var(--ink); line-height:1.3; }
.card-rating { display:flex; align-items:center; gap:4px; font-size:.82rem; font-weight:600; color:var(--ink); }
.card-rating svg { color:#F59E0B; }
.card-loc { color:var(--mist); font-size:.8rem; display:flex; align-items:center; gap:4px; margin-bottom:.85rem; }
.card-meta { display:flex; gap:.9rem; color:var(--slate); font-size:.78rem; margin-bottom:1rem; }
.card-meta span { display:flex; align-items:center; gap:3px; }
.card-foot { display:flex; align-items:center; justify-content:space-between; border-top:1px solid var(--rule); padding-top:.9rem; }
.card-price { font-family:'DM Serif Display',serif; font-size:1.18rem; color:var(--ink); }
.card-price sub { font-family:'DM Sans',sans-serif; font-size:.72rem; font-weight:400; color:var(--mist); vertical-align:baseline; margin-left:1px; }
.card-cta { padding:.42rem 1rem; background:var(--cedar); color:#fff; border:none; border-radius:8px; font-size:.8rem; font-weight:600; cursor:pointer; font-family:'DM Sans',sans-serif; transition:var(--t); }
.card-cta:hover { background:var(--cedar2); }

/* ── Detail ── */
.detail-gallery { display:grid; grid-template-columns:1fr 1fr; grid-template-rows:300px 200px; gap:8px; border-radius:var(--rL); overflow:hidden; margin-bottom:2.5rem; }
.detail-gallery img { width:100%; height:100%; object-fit:cover; display:block; }
.detail-gallery img:first-child { grid-row:1/3; }
.detail-layout { display:grid; grid-template-columns:1fr 380px; gap:3rem; }
.dl-title { font-family:'DM Serif Display',serif; font-size:2rem; color:var(--ink); margin-bottom:.5rem; }
.dl-meta { display:flex; gap:1.5rem; color:var(--slate); font-size:.875rem; margin-bottom:1.5rem; flex-wrap:wrap; }
.dl-meta span { display:flex; align-items:center; gap:5px; }
.dl-section { margin-bottom:2rem; }
.dl-section h3 { font-family:'DM Serif Display',serif; font-size:1.2rem; margin-bottom:.9rem; color:var(--ink); border-bottom:1px solid var(--rule); padding-bottom:.6rem; }
.dl-desc { color:var(--slate); line-height:1.8; font-weight:300; }
.amenity-wrap { display:flex; flex-wrap:wrap; gap:.5rem; }
.amenity { display:inline-flex; align-items:center; gap:5px; background:var(--cedarPale); color:var(--cedar2); padding:.32rem .85rem; border-radius:8px; font-size:.8rem; }
.book-card {
  background:#fff; border:1.5px solid var(--rule); border-radius:var(--rL);
  padding:2rem; position:sticky; top:82px; box-shadow:var(--shadow2);
}
.bc-price { font-family:'DM Serif Display',serif; font-size:1.8rem; color:var(--ink); margin-bottom:1.5rem; }
.bc-price sub { font-family:'DM Sans',sans-serif; font-size:.85rem; font-weight:400; color:var(--mist); }
.bc-dates { display:grid; grid-template-columns:1fr 1fr; border:1.5px solid var(--rule); border-radius:var(--r); overflow:hidden; margin-bottom:1rem; }
.bc-date-field { padding:.75rem 1rem; border-right:1px solid var(--rule); }
.bc-date-field:last-child { border-right:none; }
.bc-date-label { font-size:.7rem; font-weight:600; letter-spacing:.07em; text-transform:uppercase; color:var(--mist); margin-bottom:.2rem; }
.bc-date-input { width:100%; border:none; outline:none; font-family:'DM Sans',sans-serif; font-size:.88rem; color:var(--ink); background:transparent; }
.price-line { display:flex; justify-content:space-between; font-size:.875rem; color:var(--slate); margin-bottom:.5rem; }
.price-line.total { font-weight:700; color:var(--ink); font-size:1rem; border-top:1px solid var(--rule); padding-top:.75rem; margin-top:.5rem; }
.unavail-banner { background:var(--rosePale); border:1px solid rgba(183,28,28,.2); border-radius:8px; padding:.65rem 1rem; font-size:.82rem; color:var(--rose); margin-bottom:1rem; display:flex; align-items:center; gap:7px; }

/* ── Forms ── */
.fg { margin-bottom:1.2rem; }
.fg label { display:block; font-size:.75rem; font-weight:600; color:var(--slate); letter-spacing:.05em; text-transform:uppercase; margin-bottom:.4rem; }
.fc {
  width:100%; padding:.72rem 1rem; border:1.5px solid var(--rule);
  border-radius:var(--r); font-family:'DM Sans',sans-serif; font-size:.9rem;
  color:var(--ink); background:#fff; outline:none; transition:var(--t);
}
.fc:focus { border-color:var(--cedar); box-shadow:0 0 0 3px rgba(27,94,32,.09); }
.fc.err { border-color:var(--rose); }
.fc-icon-wrap { position:relative; }
.fc-icon-wrap .fc { padding-left:2.6rem; }
.fc-icon { position:absolute; left:.9rem; top:50%; transform:translateY(-50%); color:var(--mist); pointer-events:none; }
.frow { display:grid; grid-template-columns:1fr 1fr; gap:1rem; }
select.fc { appearance:none; background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8'%3E%3Cpath d='M1 1l5 5 5-5' stroke='%238B96B0' stroke-width='1.5' stroke-linecap='round' fill='none'/%3E%3C/svg%3E"); background-repeat:no-repeat; background-position:right 1rem center; padding-right:2.5rem; }
textarea.fc { resize:vertical; min-height:90px; }

/* ── Buttons ── */
.btn {
  display:inline-flex; align-items:center; justify-content:center; gap:8px;
  padding:.78rem 1.8rem; border-radius:var(--r); border:none;
  font-family:'DM Sans',sans-serif; font-size:.9rem; font-weight:600;
  cursor:pointer; transition:var(--t); text-decoration:none; line-height:1;
}
.btn:disabled { opacity:.5; cursor:not-allowed; transform:none !important; }
.btn-primary { background:var(--cedar); color:#fff; }
.btn-primary:hover:not(:disabled) { background:var(--cedar2); transform:translateY(-1px); box-shadow:0 4px 16px rgba(27,94,32,.3); }
.btn-outline { background:transparent; color:var(--cedar); border:1.5px solid var(--cedar); }
.btn-outline:hover { background:var(--cedar); color:#fff; }
.btn-ghost { background:transparent; color:var(--slate); }
.btn-ghost:hover { background:var(--rule); color:var(--ink); }
.btn-danger { background:var(--rose); color:#fff; }
.btn-danger:hover { background:#c62828; }
.btn-gold { background:var(--gold); color:#fff; }
.btn-gold:hover { background:#a0760a; }
.btn-dark { background:var(--ink2); color:#fff; }
.btn-dark:hover { background:var(--ink); }
.btn-sm { padding:.42rem .95rem; font-size:.78rem; }
.btn-lg { padding:1rem 2.5rem; font-size:1rem; }
.btn-full { width:100%; }

/* ── Auth ── */
.auth-shell {
  min-height:100vh; display:flex;
  background:linear-gradient(160deg,#081018 0%,#0D2137 50%,#1B3A1E 100%);
  position:relative; overflow:hidden;
}
.auth-shell::before {
  content:''; position:absolute; inset:0;
  background:url('https://images.unsplash.com/photo-1490750967868-88df5691cc41?w=1600&q=40') center/cover;
  opacity:.12;
}
.auth-left {
  flex:1; display:flex; align-items:center; justify-content:center;
  padding:3rem; position:relative; z-index:1;
}
.auth-left-inner { max-width:460px; text-align:center; }
.auth-left h2 { font-family:'DM Serif Display',serif; font-size:2.8rem; color:#fff; line-height:1.15; margin-bottom:1rem; }
.auth-left p { color:rgba(255,255,255,.6); font-size:.95rem; line-height:1.7; }
.auth-feature { display:flex; align-items:center; gap:10px; margin-top:1.2rem; text-align:left; }
.auth-feature-dot { width:8px; height:8px; border-radius:50%; background:var(--goldL); flex-shrink:0; }
.auth-feature span { color:rgba(255,255,255,.75); font-size:.875rem; }
.auth-right {
  width:460px; flex-shrink:0; background:#fff; display:flex; flex-direction:column;
  justify-content:center; padding:3rem; position:relative; z-index:1;
  overflow-y:auto;
}
.auth-right-brand { display:flex; align-items:center; gap:9px; margin-bottom:2.5rem; font-family:'DM Serif Display',serif; font-size:1.35rem; color:var(--ink); }
.auth-title { font-family:'DM Serif Display',serif; font-size:1.7rem; margin-bottom:.2rem; }
.auth-sub { color:var(--mist); font-size:.875rem; margin-bottom:1.75rem; }
.auth-toggle { text-align:center; margin-top:1.25rem; font-size:.85rem; color:var(--mist); }
.auth-toggle button { background:none; border:none; color:var(--cedar2); font-weight:600; cursor:pointer; font-family:'DM Sans',sans-serif; }

/* OTP dots */
.otp-wrap { display:flex; gap:.75rem; justify-content:center; margin-bottom:1.5rem; }
.otp-input {
  width:52px; height:60px; border:1.5px solid var(--rule); border-radius:var(--r);
  font-size:1.5rem; font-weight:700; text-align:center;
  font-family:'DM Serif Display',serif; color:var(--ink);
  outline:none; transition:var(--t);
}
.otp-input:focus { border-color:var(--cedar); box-shadow:0 0 0 3px rgba(27,94,32,.09); }
.otp-preview { background:var(--cedarPale); border:1px solid rgba(27,94,32,.2); border-radius:8px; padding:.65rem 1rem; font-size:.82rem; color:var(--cedar2); margin-bottom:1.25rem; display:flex; align-items:center; gap:7px; }

/* ── Alert ── */
.alert { padding:.72rem 1rem; border-radius:8px; font-size:.85rem; margin-bottom:1rem; display:flex; align-items:flex-start; gap:8px; }
.alert-err { background:var(--rosePale); color:var(--rose); border:1px solid rgba(183,28,28,.2); }
.alert-ok { background:var(--cedarPale); color:var(--cedar2); border:1px solid rgba(46,125,50,.2); }
.alert-info { background:var(--skyPale); color:var(--sky); border:1px solid rgba(13,71,161,.15); }

/* ── Dashboard ── */
.dash-head { display:flex; align-items:center; justify-content:space-between; margin-bottom:2rem; flex-wrap:wrap; gap:1rem; }
.dash-welcome { font-family:'DM Serif Display',serif; font-size:1.8rem; }
.dash-sub { color:var(--mist); font-size:.875rem; margin-top:.2rem; }
.kpi-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(190px,1fr)); gap:1.25rem; margin-bottom:2.5rem; }
.kpi {
  background:#fff; border-radius:var(--rL); padding:1.5rem;
  border:1px solid var(--rule); box-shadow:var(--shadow1);
  position:relative; overflow:hidden;
}
.kpi::after {
  content:''; position:absolute; bottom:-16px; right:-16px;
  width:80px; height:80px; border-radius:50%;
  background:var(--cedarPale); opacity:.6;
}
.kpi-icon { font-size:1.4rem; margin-bottom:.7rem; }
.kpi-val { font-family:'DM Serif Display',serif; font-size:2rem; color:var(--ink); line-height:1; }
.kpi-label { color:var(--mist); font-size:.78rem; font-weight:500; margin-top:.3rem; }
.booking-card-row {
  background:#fff; border-radius:var(--rL); padding:1.25rem;
  display:flex; gap:1.25rem; align-items:center;
  border:1px solid var(--rule); box-shadow:var(--shadow1);
  margin-bottom:1rem; transition:var(--t);
}
.booking-card-row:hover { box-shadow:var(--shadow2); }
.bcr-img { width:100px; height:76px; border-radius:10px; object-fit:cover; flex-shrink:0; }
.bcr-info { flex:1; min-width:0; }
.bcr-title { font-weight:600; font-size:.9rem; color:var(--ink); margin-bottom:.2rem; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.bcr-dates { font-size:.78rem; color:var(--mist); display:flex; align-items:center; gap:5px; }
.bcr-price { font-family:'DM Serif Display',serif; font-size:1.1rem; color:var(--ink); text-align:right; flex-shrink:0; }
.live-dot { width:8px; height:8px; border-radius:50%; background:#22C55E; display:inline-block; animation:pulse 1.4s ease-in-out infinite; }
@keyframes pulse { 0%,100%{transform:scale(1);opacity:1} 50%{transform:scale(1.3);opacity:.7} }

/* ── Admin ── */
.admin-shell { display:flex; min-height:calc(100vh - 66px); }
.admin-nav {
  width:232px; flex-shrink:0; background:var(--ink2);
  position:sticky; top:66px; height:calc(100vh - 66px);
  overflow-y:auto; padding:1.5rem 0;
  display:flex; flex-direction:column;
}
.an-brand { padding:0 1.5rem 1.5rem; border-bottom:1px solid rgba(255,255,255,.08); margin-bottom:1.25rem; }
.an-brand div { font-family:'DM Serif Display',serif; color:#fff; font-size:1.05rem; }
.an-brand small { color:rgba(255,255,255,.35); font-size:.72rem; }
.an-section { padding:0 1rem .5rem; font-size:.68rem; font-weight:600; letter-spacing:.1em; text-transform:uppercase; color:rgba(255,255,255,.3); }
.an-item {
  display:flex; align-items:center; gap:10px;
  padding:.65rem 1.5rem; color:rgba(255,255,255,.55);
  font-size:.85rem; cursor:pointer; transition:var(--t);
  border-left:3px solid transparent; margin-bottom:1px;
}
.an-item:hover { color:#fff; background:rgba(255,255,255,.05); }
.an-item.on { color:var(--goldL); border-left-color:var(--goldL); background:rgba(249,212,74,.07); }
.admin-body { flex:1; padding:2.5rem; background:var(--bg); overflow-y:auto; }
.admin-h { font-family:'DM Serif Display',serif; font-size:1.75rem; color:var(--ink); }
.admin-sub { color:var(--mist); font-size:.875rem; margin-top:.2rem; margin-bottom:2rem; }
.table-wrap { background:#fff; border-radius:var(--rL); border:1px solid var(--rule); overflow:hidden; box-shadow:var(--shadow1); }
.dt { width:100%; border-collapse:collapse; }
.dt th { background:var(--bg); padding:.85rem 1.25rem; text-align:left; font-size:.72rem; font-weight:600; letter-spacing:.06em; text-transform:uppercase; color:var(--mist); border-bottom:1px solid var(--rule); }
.dt td { padding:1rem 1.25rem; border-bottom:1px solid var(--rule); font-size:.875rem; vertical-align:middle; }
.dt tr:last-child td { border-bottom:none; }
.dt tr:hover td { background:var(--bg); }
.dt-title { font-weight:600; color:var(--ink); font-size:.875rem; }
.dt-sub { font-size:.75rem; color:var(--mist); margin-top:1px; }

/* ── Badges ── */
.badge { display:inline-flex; align-items:center; padding:.2rem .7rem; border-radius:50px; font-size:.72rem; font-weight:600; }
.b-green { background:var(--cedarPale); color:var(--cedar2); }
.b-red { background:var(--rosePale); color:var(--rose); }
.b-yellow { background:var(--goldPale); color:var(--gold); }
.b-blue { background:var(--skyPale); color:var(--sky); }
.b-gray { background:var(--rule); color:var(--mist); }
.b-amber { background:var(--amberPale); color:var(--amber); }

/* ── Modal ── */
.modal-overlay { position:fixed; inset:0; background:rgba(10,14,23,.55); display:flex; align-items:center; justify-content:center; z-index:200; padding:2rem; backdrop-filter:blur(6px); }
.modal { background:#fff; border-radius:var(--rL); padding:2rem; width:100%; max-width:540px; max-height:88vh; overflow-y:auto; box-shadow:var(--shadow3); animation:fadeUp .3s ease; }
.modal-head { display:flex; align-items:center; justify-content:space-between; margin-bottom:1.5rem; }
.modal-title { font-family:'DM Serif Display',serif; font-size:1.3rem; }
.modal-x { background:none; border:none; cursor:pointer; color:var(--mist); width:32px; height:32px; border-radius:8px; display:flex; align-items:center; justify-content:center; transition:var(--t); }
.modal-x:hover { background:var(--rule); color:var(--ink); }

/* ── Toast ── */
.toast {
  position:fixed; bottom:2rem; right:2rem; z-index:400;
  background:var(--ink); color:#fff; padding:1rem 1.5rem;
  border-radius:var(--r); box-shadow:var(--shadow3);
  font-size:.875rem; display:flex; align-items:center; gap:10px;
  animation:slideUp .3s cubic-bezier(.34,1.56,.64,1);
  max-width:380px;
}
.toast.ok  { border-left:4px solid #22C55E; }
.toast.err { border-left:4px solid var(--rose); }
.toast.info{ border-left:4px solid var(--sky); }
@keyframes slideUp { from{transform:translateY(24px);opacity:0} to{transform:translateY(0);opacity:1} }

/* ── Misc ── */
.spinner { width:40px; height:40px; border:3px solid var(--rule); border-top-color:var(--cedar); border-radius:50%; animation:spin .7s linear infinite; margin:4rem auto; display:block; }
@keyframes spin { to{transform:rotate(360deg)} }
.divider { height:1px; background:var(--rule); margin:1.25rem 0; }
.empty { text-align:center; padding:5rem 2rem; }
.empty-ico { font-size:3rem; margin-bottom:1rem; opacity:.4; }
.empty h3 { font-family:'DM Serif Display',serif; font-size:1.4rem; margin-bottom:.5rem; }
.empty p { color:var(--mist); margin-bottom:1.5rem; }
.back-btn { display:inline-flex; align-items:center; gap:7px; background:none; border:none; cursor:pointer; color:var(--mist); font-family:'DM Sans',sans-serif; font-size:.875rem; margin-bottom:2rem; transition:var(--t); padding:0; }
.back-btn:hover { color:var(--cedar); }
.action-bar { display:flex; align-items:center; justify-content:space-between; margin-bottom:1.25rem; flex-wrap:wrap; gap:.75rem; }
.tag { font-family:'DM Serif Display',serif; font-style:italic; color:var(--cedar2); font-size:.85rem; }
.relative { position:relative; }

@keyframes fadeUp { from{opacity:0;transform:translateY(14px)} to{opacity:1;transform:translateY(0)} }
.fade { animation:fadeUp .38s ease both; }

/* ── Responsive ── */
@media(max-width:960px) {
  .detail-layout { grid-template-columns:1fr; }
  .detail-gallery { grid-template-columns:1fr 1fr; grid-template-rows:200px 160px; }
  .frow { grid-template-columns:1fr; }
  .auth-left { display:none; }
  .auth-right { width:100%; }
  .admin-nav { width:200px; }
}
@media(max-width:680px) {
  .search-box { flex-direction:column; border-radius:var(--rL); }
  .sb-field { border-right:none; border-bottom:1px solid var(--rule); }
  .sb-btn { border-radius:0 0 calc(var(--rL)-1px) calc(var(--rL)-1px); padding:1rem; }
  .detail-gallery { grid-template-columns:1fr; grid-template-rows:260px; }
  .detail-gallery img:not(:first-child) { display:none; }
  .admin-nav { display:none; }
  .kpi-grid { grid-template-columns:1fr 1fr; }
  .booking-card-row { flex-direction:column; align-items:flex-start; }
  .bcr-img { width:100%; height:160px; }
  .wrap { padding:1.5rem 1rem; }
}
`;

/* ═══════════════════════════════════════════════════════
   TINY ICONS
═══════════════════════════════════════════════════════ */
const I = {
  search: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>,
  pin: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>,
  bed: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M2 4v16M2 8h20v12H2M2 12h20"/></svg>,
  bath: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M9 6V2a1 1 0 012 0v4m4-4v4M4 10h16v5a7 7 0 01-14 0v-5z"/></svg>,
  users: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/></svg>,
  star: <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>,
  cal: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>,
  check: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><polyline points="20 6 9 17 4 12"/></svg>,
  x: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
  back: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>,
  mail: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><rect x="2" y="4" width="20" height="16" rx="2"/><polyline points="2 7 12 13 22 7"/></svg>,
  lock: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg>,
  user: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>,
  bar: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>,
  home: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>,
  book: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M2 3h6a4 4 0 014 4v14a3 3 0 00-3-3H2z"/><path d="M22 3h-6a4 4 0 00-4 4v14a3 3 0 013-3h7z"/></svg>,
  plus: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
  trash: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a1 1 0 011-1h4a1 1 0 011 1v2"/></svg>,
  logout: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9"/></svg>,
  phone: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.81a19.79 19.79 0 01-3.07-8.67A2 2 0 012 1h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.91 8.73a16 16 0 006.36 6.36l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z"/></svg>,
  eye: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>,
  eyeoff: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>,
  lb: "🇱🇧",
};

/* ═══════════════════════════════════════════════════════
   TOAST COMPONENT
═══════════════════════════════════════════════════════ */
function Toast({ toast }) {
  if (!toast) return null;
  const icons = { success:"✓", error:"✕", info:"ℹ" };
  const cls = { success:"ok", error:"err", info:"info" };
  return <div className={`toast ${cls[toast.type]||"ok"}`}>{icons[toast.type]||"✓"} {toast.msg}</div>;
}

/* ═══════════════════════════════════════════════════════
   NAVBAR
═══════════════════════════════════════════════════════ */
function Navbar({ page, go }) {
  const { user, logout } = useCtx();
  return (
    <nav className="nav">
      <div className="nav-brand" onClick={() => go("home")}>
        <div className="logo-box">🏠</div>
        Book<span>AHome</span>
      </div>
      <div className="nav-r">
        {user ? (
          <>
            {user.role !== "admin" && <button className="nbtn nbtn-ghost" onClick={() => go("dashboard")}>My Trips</button>}
            {user.role === "admin" && <button className="nbtn nbtn-dark" onClick={() => go("admin")}>⚙ Admin</button>}
            <div className="nav-avatar" title={user.fullName} onClick={() => go(user.role === "admin" ? "admin" : "dashboard")}>{user.avatar}</div>
            <button className="nbtn nbtn-ghost" onClick={() => { logout(); go("home"); }}>{I.logout} Sign Out</button>
          </>
        ) : (
          <>
            <button className="nbtn nbtn-dark" onClick={() => go("admin-login")}>⚙ Admin</button>
            <button className="nbtn nbtn-ghost" onClick={() => go("login")}>Sign In</button>
            <button className="nbtn nbtn-primary" onClick={() => go("register")}>Join Free</button>
          </>
        )}
      </div>
    </nav>
  );
}

/* ═══════════════════════════════════════════════════════
   HERO
═══════════════════════════════════════════════════════ */
function HeroSection({ onSearch }) {
  const [q, setQ] = useState("");
  const [guests, setGuests] = useState("");
  return (
    <section className="hero">
      <img className="hero-bg" src="https://images.unsplash.com/photo-1578894381163-e72c17f2d45f?w=1800&q=60" alt="" />
      <div className="hero-overlay" />
      <div className="hero-c fade">
        <div className="hero-eyebrow">{I.lb} &nbsp;Lebanon's Premier Stays</div>
        <h1>Find Your Perfect<br/><em>Lebanese Retreat</em></h1>
        <p>Mountain chalets, coastal lofts, Phoenician riads — handpicked properties across Lebanon's most breathtaking destinations.</p>
        <div className="search-box">
          <div className="sb-field">
            <div className="sb-label">Where</div>
            <input className="sb-input" placeholder="City, region…" value={q} onChange={e => setQ(e.target.value)} onKeyDown={e => e.key === "Enter" && onSearch({ q, guests })} />
          </div>
          <div className="sb-field">
            <div className="sb-label">Guests</div>
            <input className="sb-input" type="number" min="1" max="20" placeholder="2 guests" value={guests} onChange={e => setGuests(e.target.value)} />
          </div>
          <button className="sb-btn" onClick={() => onSearch({ q, guests })}>{I.search} Search</button>
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════
   PROPERTY CARD
═══════════════════════════════════════════════════════ */
function PropCard({ l, onClick }) {
  const types = { villa:"🏡 Villa", apartment:"🏢 Apartment", bungalow:"🏕 Bungalow", hotel:"🏨 Hotel", house:"🏠 House" };
  return (
    <div className="card" onClick={() => onClick(l)}>
      <div className="card-img-wrap">
        <img className="card-img" src={l.images[0]} alt={l.title} loading="lazy"
          onError={e => { e.target.src = "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800&q=60"; }} />
        <div className="card-badge">{types[l.type] || l.type}</div>
        <button className="card-fav" onClick={e => e.stopPropagation()}>♡</button>
      </div>
      <div className="card-body">
        <div className="card-row">
          <div className="card-title">{l.title}</div>
          <div className="card-rating"><svg width="13" height="13" viewBox="0 0 24 24" fill="#F59E0B"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>{l.rating}</div>
        </div>
        <div className="card-loc">{I.pin} {l.location}</div>
        <div className="card-meta">
          <span>{I.bed} {l.beds} bed{l.beds!==1?"s":""}</span>
          <span>{I.bath} {l.baths} bath{l.baths!==1?"s":""}</span>
          <span>{I.users} {l.guests} max</span>
        </div>
        <div className="card-foot">
          <div className="card-price">${l.price}<sub>/night</sub></div>
          <button className="card-cta">View →</button>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════
   HOME
═══════════════════════════════════════════════════════ */
function HomePage({ go, setListing }) {
  const [filters, setFilters] = useState({ q:"", type:"all", region:"all", guests:"", maxPrice:"", sort:"rating" });
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback((f) => {
    setLoading(true);
    setTimeout(() => { setListings(API.getListings(f)); setLoading(false); }, 250);
  }, []);

  useEffect(() => { load(filters); }, []);

  const patch = (k, v) => {
    const nf = { ...filters, [k]: v };
    setFilters(nf); load(nf);
  };

  const onSearch = ({ q, guests }) => {
    const nf = { ...filters, q: q || "", guests: guests || "" };
    setFilters(nf); load(nf);
  };

  const types = ["all","villa","apartment","bungalow","hotel","house"];
  const regions = ["all","Beirut","Mount Lebanon","North Lebanon","South Lebanon","Bekaa"];

  return (
    <div>
      <HeroSection onSearch={onSearch} />
      <div className="filter-bar">
        {types.map(t => <button key={t} className={`chip ${filters.type===t?"on":""}`} onClick={() => patch("type", t)}>{t==="all"?"All Types":t.charAt(0).toUpperCase()+t.slice(1)}</button>)}
        <div className="chip-sep" />
        {regions.map(r => <button key={r} className={`chip ${filters.region===r?"on":""}`} onClick={() => patch("region", r)}>{r==="all"?"All Regions":r}</button>)}
        <div className="chip-sep" />
        <button className={`chip ${filters.sort==="rating"?"on":""}`} onClick={() => patch("sort","rating")}>⭐ Top Rated</button>
        <button className={`chip ${filters.sort==="price_asc"?"on":""}`} onClick={() => patch("sort","price_asc")}>$ Low→High</button>
        <button className={`chip ${filters.sort==="price_desc"?"on":""}`} onClick={() => patch("sort","price_desc")}>$ High→Low</button>
      </div>
      <div className="wrap">
        <div className="sh">
          <h2>Available Properties</h2>
          <p>{listings.length} propert{listings.length===1?"y":"ies"} across Lebanon</p>
        </div>
        {loading ? <div className="spinner" /> : listings.length === 0 ? (
          <div className="empty">
            <div className="empty-ico">🏠</div>
            <h3>No properties found</h3>
            <p>Try adjusting your filters</p>
            <button className="btn btn-outline" onClick={() => { const nf={q:"",type:"all",region:"all",guests:"",maxPrice:"",sort:"rating"}; setFilters(nf); load(nf); }}>Clear Filters</button>
          </div>
        ) : (
          <div className="grid-4">
            {listings.map(l => <PropCard key={l.id} l={l} onClick={l => { setListing(l); go("listing"); }} />)}
          </div>
        )}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════
   LISTING DETAIL
═══════════════════════════════════════════════════════ */
function ListingPage({ listing, go, setBookTarget }) {
  const { user, showToast } = useCtx();
  const [ci, setCi] = useState("");
  const [co, setCo] = useState("");
  const [guests, setGuests] = useState(1);
  const [bookedRanges, setBookedRanges] = useState([]);
  const [imgIdx, setImgIdx] = useState(0);

  useEffect(() => { setBookedRanges(API.getBookedRanges(listing.id)); }, [listing.id]);

  const nights = ci && co ? Math.max(0, Math.round((new Date(co) - new Date(ci)) / 86400000)) : 0;

  const isConflict = ci && co && bookedRanges.some(r => new Date(r.checkIn) < new Date(co) && new Date(r.checkOut) > new Date(ci));

  const types = { villa:"🏡 Villa", apartment:"🏢 Apartment", bungalow:"🏕 Bungalow", hotel:"🏨 Hotel", house:"🏠 House" };

  const handleBook = () => {
    if (!user) { showToast("Please sign in to make a booking", "info"); go("login"); return; }
    if (!ci || !co || nights <= 0) { showToast("Select valid dates first", "error"); return; }
    if (isConflict) { showToast("These dates are already taken!", "error"); return; }
    setBookTarget({ listing, ci, co, guests, nights, total: nights * listing.price });
    go("booking");
  };

  return (
    <div className="wrap-sm fade">
      <button className="back-btn" onClick={() => go("home")}>{I.back} All properties</button>

      {/* Gallery */}
      <div className="detail-gallery">
        {listing.images.slice(0, 3).map((img, idx) => (
          <img key={idx} src={img} alt={`${listing.title} ${idx+1}`}
            style={idx===0?{cursor:"pointer"}:{cursor:"pointer"}}
            onClick={() => setImgIdx(idx)}
            onError={e => { e.target.src = "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=1200&q=60"; }} />
        ))}
      </div>

      <div className="detail-layout">
        <div>
          <div style={{display:"flex",alignItems:"center",gap:"10px",marginBottom:".6rem"}}>
            <span className="badge b-green">{types[listing.type]||listing.type}</span>
            <span style={{color:"var(--mist)",fontSize:".8rem"}}>{listing.reviews} reviews</span>
          </div>
          <h1 className="dl-title">{listing.title}</h1>
          <div className="dl-meta">
            <span>{I.pin} {listing.location}</span>
            <span>{I.bed} {listing.beds} bedroom{listing.beds!==1?"s":""}</span>
            <span>{I.bath} {listing.baths} bathroom{listing.baths!==1?"s":""}</span>
            <span>{I.users} Up to {listing.guests} guests</span>
            <span><svg width="13" height="13" viewBox="0 0 24 24" fill="#F59E0B"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg> {listing.rating} · Superhost</span>
          </div>

          <div className="dl-section">
            <h3>About this stay</h3>
            <p className="dl-desc">{listing.desc}</p>
          </div>

          <div className="dl-section">
            <h3>What's included</h3>
            <div className="amenity-wrap">
              {listing.amenities.map(a => <span key={a} className="amenity">{I.check} {a}</span>)}
            </div>
          </div>

          {bookedRanges.length > 0 && (
            <div className="dl-section">
              <h3>Already booked</h3>
              <div style={{display:"flex",flexWrap:"wrap",gap:".5rem"}}>
                {bookedRanges.map((r,i) => (
                  <span key={i} className="badge b-amber">{I.cal} {r.checkIn} → {r.checkOut}</span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Booking card */}
        <div>
          <div className="book-card">
            <div className="bc-price">${listing.price}<sub>/night</sub></div>
            <div style={{display:"flex",alignItems:"center",gap:"6px",marginBottom:"1rem",fontSize:".82rem"}}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="#F59E0B"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
              <strong>{listing.rating}</strong> <span style={{color:"var(--mist)"}}>({listing.reviews} reviews)</span>
            </div>

            <div className="bc-dates">
              <div className="bc-date-field">
                <div className="bc-date-label">Check-in</div>
                <input className="bc-date-input" type="date" value={ci} min={new Date().toISOString().split("T")[0]} onChange={e => setCi(e.target.value)} />
              </div>
              <div className="bc-date-field">
                <div className="bc-date-label">Check-out</div>
                <input className="bc-date-input" type="date" value={co} min={ci||new Date().toISOString().split("T")[0]} onChange={e => setCo(e.target.value)} />
              </div>
            </div>

            <div className="fg" style={{marginTop:".75rem"}}>
              <label className="bc-date-label" style={{display:"block",marginBottom:".4rem",fontSize:".7rem",fontWeight:600,letterSpacing:".07em",textTransform:"uppercase",color:"var(--mist)"}}>Guests</label>
              <select className="fc" value={guests} onChange={e => setGuests(Number(e.target.value))}>
                {Array.from({length:listing.guests},(_,i) => <option key={i+1} value={i+1}>{i+1} Guest{i>0?"s":""}</option>)}
              </select>
            </div>

            {isConflict && <div className="unavail-banner">⚠ These dates are already booked. Please choose different dates.</div>}

            {nights > 0 && !isConflict && (
              <div style={{marginBottom:"1rem"}}>
                <div className="price-line"><span>${listing.price} × {nights} night{nights!==1?"s":""}</span><span>${listing.price*nights}</span></div>
                <div className="price-line"><span>Service fee</span><span>Included</span></div>
                <div className="price-line total"><span>Total</span><span>${nights*listing.price}</span></div>
              </div>
            )}

            <button className="btn btn-primary btn-full btn-lg" onClick={handleBook} disabled={isConflict||(!ci||!co||nights<=0)&&!(!ci||!co)}>
              {!user ? "Sign in to Reserve" : nights > 0 && !isConflict ? `Reserve — $${nights*listing.price}` : "Check Availability"}
            </button>
            <p style={{textAlign:"center",fontSize:".75rem",color:"var(--mist)",marginTop:".6rem"}}>Free cancellation · No charge now</p>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════
   BOOKING CONFIRM
═══════════════════════════════════════════════════════ */
function BookingPage({ target, go, showToast }) {
  const { user } = useCtx();
  const [special, setSpecial] = useState("");
  const [loading, setLoading] = useState(false);
  const { listing, ci, co, guests, nights, total } = target;

  const confirm = () => {
    setLoading(true);
    setTimeout(() => {
      const res = API.createBooking({ listingId:listing.id, checkIn:ci, checkOut:co, guests, special }, user.id);
      setLoading(false);
      if (res.error) { showToast(res.error, "error"); return; }
      showToast("🎉 Booking confirmed! Check your email.", "success");
      go("dashboard");
    }, 900);
  };

  return (
    <div className="wrap-sm fade" style={{maxWidth:700}}>
      <button className="back-btn" onClick={() => go("listing")}>{I.back} Back to property</button>
      <h1 style={{fontFamily:"DM Serif Display,serif",fontSize:"1.8rem",marginBottom:".25rem"}}>Confirm your reservation</h1>
      <p style={{color:"var(--mist)",marginBottom:"2rem"}}>Review details before confirming</p>

      <div style={{background:"#fff",border:"1px solid var(--rule)",borderRadius:"var(--rL)",padding:"1.5rem",marginBottom:"1.5rem",display:"flex",gap:"1.25rem",alignItems:"center",boxShadow:"var(--shadow1)"}}>
        <img src={listing.images[0]} alt={listing.title} style={{width:120,height:88,borderRadius:10,objectFit:"cover",flexShrink:0}} onError={e=>{e.target.src="https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=400&q=60";}} />
        <div>
          <div style={{fontFamily:"DM Serif Display,serif",fontWeight:600,fontSize:"1.1rem",marginBottom:".3rem"}}>{listing.title}</div>
          <div style={{color:"var(--mist)",fontSize:".82rem",display:"flex",alignItems:"center",gap:4}}>{I.pin} {listing.location}</div>
          <div style={{display:"flex",alignItems:"center",gap:5,marginTop:".4rem",fontSize:".82rem"}}><svg width="12" height="12" viewBox="0 0 24 24" fill="#F59E0B"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg><strong>{listing.rating}</strong><span style={{color:"var(--mist)"}}>({listing.reviews} reviews)</span></div>
        </div>
      </div>

      <div style={{background:"#fff",border:"1px solid var(--rule)",borderRadius:"var(--rL)",padding:"1.5rem",marginBottom:"1.5rem",boxShadow:"var(--shadow1)"}}>
        <h3 style={{fontFamily:"DM Serif Display,serif",marginBottom:"1rem"}}>Trip details</h3>
        <div className="frow" style={{marginBottom:"1rem"}}>
          <div><div style={{fontSize:".72rem",fontWeight:600,letterSpacing:".07em",textTransform:"uppercase",color:"var(--mist)",marginBottom:".3rem"}}>Check-in</div><div style={{fontWeight:600}}>{new Date(ci+"T12:00:00").toLocaleDateString("en-LB",{weekday:"long",month:"long",day:"numeric",year:"numeric"})}</div></div>
          <div><div style={{fontSize:".72rem",fontWeight:600,letterSpacing:".07em",textTransform:"uppercase",color:"var(--mist)",marginBottom:".3rem"}}>Check-out</div><div style={{fontWeight:600}}>{new Date(co+"T12:00:00").toLocaleDateString("en-LB",{weekday:"long",month:"long",day:"numeric",year:"numeric"})}</div></div>
        </div>
        <div style={{display:"flex",gap:"1.5rem",fontSize:".875rem"}}>
          <span><span style={{color:"var(--mist)"}}>Duration:</span> <strong>{nights} night{nights!==1?"s":""}</strong></span>
          <span><span style={{color:"var(--mist)"}}>Guests:</span> <strong>{guests}</strong></span>
        </div>
        <div className="divider" />
        <div className="fg" style={{marginBottom:0}}>
          <label>Special requests (optional)</label>
          <textarea className="fc" rows={3} placeholder="Early check-in, allergies, special occasions…" value={special} onChange={e=>setSpecial(e.target.value)} />
        </div>
      </div>

      <div style={{background:"#fff",border:"1px solid var(--rule)",borderRadius:"var(--rL)",padding:"1.5rem",marginBottom:"1.5rem",boxShadow:"var(--shadow1)"}}>
        <h3 style={{fontFamily:"DM Serif Display,serif",marginBottom:"1rem"}}>Price details</h3>
        <div className="price-line"><span>${listing.price} × {nights} night{nights!==1?"s":""}</span><span>${listing.price*nights}</span></div>
        <div className="price-line"><span>Cleaning fee</span><span>$0</span></div>
        <div className="price-line"><span>Service fee</span><span>Included</span></div>
        <div className="price-line total"><span>Total (USD)</span><span style={{fontSize:"1.1rem"}}>${total}</span></div>
      </div>

      <button className="btn btn-primary btn-full btn-lg" onClick={confirm} disabled={loading}>
        {loading ? "Confirming…" : `Confirm & Book — $${total}`}
      </button>
      <p style={{textAlign:"center",fontSize:".75rem",color:"var(--mist)",marginTop:".75rem"}}>A confirmation email will be sent to {user?.email}</p>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════
   DASHBOARD
═══════════════════════════════════════════════════════ */
function DashboardPage({ go, showToast }) {
  const { user } = useCtx();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tick, setTick] = useState(0);

  // Real-time simulation: refresh every 30s
  useEffect(() => {
    const load = () => { setBookings(API.getMyBookings(user.id)); setLoading(false); };
    load();
    const iv = setInterval(() => { load(); setTick(t => t+1); }, 30000);
    return () => clearInterval(iv);
  }, [user.id]);

  const cancel = (id) => {
    if (!window.confirm("Cancel this booking?")) return;
    const r = API.cancelBooking(id, user.id);
    if (r.error) { showToast(r.error, "error"); return; }
    setBookings(prev => prev.map(b => b.id===id ? {...b, status:"cancelled"} : b));
    showToast("Booking cancelled successfully", "success");
  };

  const confirmed = bookings.filter(b => b.status==="confirmed");
  const statusBadge = s => {
    const m = {confirmed:<span className="badge b-green">✓ Confirmed</span>, cancelled:<span className="badge b-red">✕ Cancelled</span>, pending:<span className="badge b-yellow">⋯ Pending</span>};
    return m[s] || <span className="badge b-gray">{s}</span>;
  };

  const now = new Date().toISOString().split("T")[0];
  const upcoming = confirmed.filter(b => b.checkIn >= now);
  const past = confirmed.filter(b => b.checkOut < now);

  return (
    <div className="wrap fade">
      <div className="dash-head">
        <div>
          <div className="dash-welcome">Welcome back, {user.fullName.split(" ")[0]} 👋</div>
          <div className="dash-sub">
            <span className="live-dot" /> Live — synced {new Date().toLocaleTimeString("en-LB", {hour:"2-digit",minute:"2-digit"})}
          </div>
        </div>
        <button className="btn btn-primary" onClick={() => go("home")}>{I.plus} New Booking</button>
      </div>

      <div className="kpi-grid">
        {[
          { label:"Total Bookings", val:bookings.length, ico:"🗓️" },
          { label:"Upcoming Stays", val:upcoming.length, ico:"✈️" },
          { label:"Nights Booked", val:confirmed.reduce((s,b)=>s+Math.round((new Date(b.checkOut)-new Date(b.checkIn))/86400000),0), ico:"🌙" },
          { label:"Total Spent", val:`$${confirmed.reduce((s,b)=>s+b.total,0).toLocaleString()}`, ico:"💳" },
          { label:"Past Stays", val:past.length, ico:"🏠" },
        ].map(k => (
          <div key={k.label} className="kpi">
            <div className="kpi-icon">{k.ico}</div>
            <div className="kpi-val">{k.val}</div>
            <div className="kpi-label">{k.label}</div>
          </div>
        ))}
      </div>

      {loading ? <div className="spinner" /> : bookings.length === 0 ? (
        <div className="empty">
          <div className="empty-ico">✈️</div>
          <h3>No trips yet</h3>
          <p>Start exploring Lebanon's finest properties</p>
          <button className="btn btn-primary" onClick={() => go("home")}>Browse Properties</button>
        </div>
      ) : (
        <>
          {upcoming.length > 0 && (
            <>
              <h3 style={{fontFamily:"DM Serif Display,serif",fontSize:"1.2rem",marginBottom:"1rem",color:"var(--ink)"}}>Upcoming Stays</h3>
              {upcoming.map(b => (
                <div key={b.id} className="booking-card-row">
                  <img className="bcr-img" src={b.listing?.images?.[0]} alt={b.listing?.title} onError={e=>{e.target.src="https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=300&q=60";}} />
                  <div className="bcr-info">
                    <div className="bcr-title">{b.listing?.title}</div>
                    <div className="bcr-dates">{I.cal} {b.checkIn} → {b.checkOut} · {b.guests} guest{b.guests!==1?"s":""}</div>
                    <div style={{marginTop:".4rem",display:"flex",gap:".5rem",alignItems:"center"}}>
                      {statusBadge(b.status)}
                      {b.special && <span style={{fontSize:".75rem",color:"var(--mist)"}}>"{b.special}"</span>}
                    </div>
                  </div>
                  <div style={{textAlign:"right",flexShrink:0}}>
                    <div className="bcr-price">${b.total}</div>
                    <button className="btn btn-sm btn-danger" style={{marginTop:".4rem"}} onClick={() => cancel(b.id)}>Cancel</button>
                  </div>
                </div>
              ))}
              <div className="divider" />
            </>
          )}
          <h3 style={{fontFamily:"DM Serif Display,serif",fontSize:"1.2rem",marginBottom:"1rem",color:"var(--ink)"}}>All Bookings</h3>
          {bookings.map(b => (
            <div key={b.id} className="booking-card-row">
              <img className="bcr-img" src={b.listing?.images?.[0]} alt={b.listing?.title} onError={e=>{e.target.src="https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=300&q=60";}} />
              <div className="bcr-info">
                <div className="bcr-title">{b.listing?.title}</div>
                <div className="bcr-dates">{I.cal} {b.checkIn} → {b.checkOut} · {b.guests} guest{b.guests!==1?"s":""}</div>
                <div style={{marginTop:".4rem"}}>{statusBadge(b.status)}</div>
              </div>
              <div style={{textAlign:"right",flexShrink:0}}>
                <div className="bcr-price">${b.total}</div>
                {b.status==="confirmed" && <button className="btn btn-sm btn-danger" style={{marginTop:".4rem"}} onClick={() => cancel(b.id)}>Cancel</button>}
              </div>
            </div>
          ))}
        </>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════
   AUTH PAGES
═══════════════════════════════════════════════════════ */
function AuthLayout({ children }) {
  return (
    <div className="auth-shell">
      <div className="auth-left">
        <div className="auth-left-inner fade">
          <div style={{fontSize:"2.5rem",marginBottom:"1rem"}}>🇱🇧</div>
          <h2>Discover the Beauty of Lebanon</h2>
          <p>From the cedar-scented mountains of Bcharre to the ancient shores of Tyre — find stays that feel like home.</p>
          {["Verified properties across Lebanon","Secure & instant booking","Free cancellation on most stays","24/7 guest support"].map(f => (
            <div key={f} className="auth-feature"><div className="auth-feature-dot" /><span>{f}</span></div>
          ))}
        </div>
      </div>
      <div className="auth-right">
        <div className="auth-right-brand">
          <div style={{width:34,height:34,borderRadius:8,background:"linear-gradient(135deg,#1B5E20,#43A047)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:"1rem",color:"#fff"}}>🏠</div>
          BookAHome
        </div>
        {children}
      </div>
    </div>
  );
}

/* Step 1: Email + Full Name + Password */
function RegisterStep1({ go, onNext }) {
  const [form, setForm] = useState({ fullName:"", email:"", password:"", confirm:"" });
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const [otpPreview, setOtpPreview] = useState("");
  const h = k => e => setForm({...form,[k]:e.target.value});

  const submit = () => {
    setErr("");
    if (!form.fullName.trim()) return setErr("Please enter your full name.");
    if (!form.email.includes("@")) return setErr("Enter a valid email address.");
    if (form.password.length < 8) return setErr("Password must be at least 8 characters.");
    if (form.password !== form.confirm) return setErr("Passwords don't match.");
    setLoading(true);
    setTimeout(() => {
      const r = API.sendOTP(form.email, form.fullName, form.password);
      setLoading(false);
      if (r.error) return setErr(r.error);
      setOtpPreview(r.preview);
      onNext({ email: form.email, preview: r.preview });
    }, 700);
  };

  return (
    <>
      <h2 className="auth-title">Create your account</h2>
      <p className="auth-sub">Join thousands discovering Lebanon's finest stays</p>
      {err && <div className="alert alert-err">{I.x} {err}</div>}
      <div className="fg">
        <label>Full Name</label>
        <div className="fc-icon-wrap">{I.user}<span className="fc-icon">{I.user}</span><input className="fc" placeholder="Rami Khalil" value={form.fullName} onChange={h("fullName")} /></div>
      </div>
      <div className="fg">
        <label>Email address</label>
        <div className="fc-icon-wrap"><span className="fc-icon">{I.mail}</span><input className="fc" type="email" placeholder="rami@example.com" value={form.email} onChange={h("email")} /></div>
      </div>
      <div className="fg">
        <label>Password</label>
        <div style={{position:"relative"}}>
          <span className="fc-icon" style={{position:"absolute",left:".9rem",top:"50%",transform:"translateY(-50%)",pointerEvents:"none",color:"var(--mist)"}}>{I.lock}</span>
          <input className="fc" style={{paddingLeft:"2.6rem",paddingRight:"2.8rem"}} type={showPw?"text":"password"} placeholder="Min. 8 characters" value={form.password} onChange={h("password")} />
          <button type="button" onClick={()=>setShowPw(!showPw)} style={{position:"absolute",right:".9rem",top:"50%",transform:"translateY(-50%)",background:"none",border:"none",cursor:"pointer",color:"var(--mist)"}}>{showPw?I.eyeoff:I.eye}</button>
        </div>
      </div>
      <div className="fg">
        <label>Confirm Password</label>
        <div className="fc-icon-wrap"><span className="fc-icon">{I.lock}</span><input className="fc" type="password" placeholder="Repeat password" value={form.confirm} onChange={h("confirm")} onKeyDown={e=>e.key==="Enter"&&submit()} /></div>
      </div>
      <button className="btn btn-primary btn-full" onClick={submit} disabled={loading}>{loading?"Sending verification code…":"Continue →"}</button>
      <div className="auth-toggle">Already have an account? <button onClick={()=>go("login")}>Sign in</button></div>
    </>
  );
}

/* Step 2: OTP Verification */
function RegisterStep2({ email, preview, go, onDone }) {
  const [code, setCode] = useState(["","","","","",""]);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  const [resent, setResent] = useState(false);
  const refs = useRef([]);

  const handleKey = (i, e) => {
    const val = e.target.value.replace(/\D/,"");
    const ncode = [...code];
    ncode[i] = val;
    setCode(ncode);
    if (val && i < 5) refs.current[i+1]?.focus();
    if (e.key === "Backspace" && !code[i] && i > 0) refs.current[i-1]?.focus();
  };

  const submit = () => {
    const c = code.join("");
    if (c.length < 6) return setErr("Enter the 6-digit code.");
    setLoading(true);
    setTimeout(() => {
      const r = API.verifyOTP(email, c);
      setLoading(false);
      if (r.error) { setErr(r.error); return; }
      onDone(r.user);
    }, 600);
  };

  return (
    <>
      <h2 className="auth-title">Verify your email</h2>
      <p className="auth-sub">We sent a 6-digit code to <strong>{email}</strong></p>
      {preview && <div className="otp-preview">📧 Demo code: <strong style={{letterSpacing:"0.15em"}}>{preview}</strong></div>}
      {err && <div className="alert alert-err">{I.x} {err}</div>}
      <div className="otp-wrap">
        {code.map((v,i) => (
          <input key={i} className="otp-input" maxLength={1} value={v}
            ref={el=>refs.current[i]=el}
            onChange={e=>handleKey(i,e)}
            onKeyDown={e=>e.key==="Backspace"&&handleKey(i,e)} />
        ))}
      </div>
      <button className="btn btn-primary btn-full" onClick={submit} disabled={loading||code.join("").length<6}>{loading?"Verifying…":"Verify & Create Account"}</button>
      <div className="auth-toggle">
        Didn't receive the code?{" "}
        <button onClick={() => { const pv = DB.pendingVerifications[email]; if(pv) { setResent(true); setTimeout(()=>setResent(false),3000); } }}>Resend</button>
        {resent && <span style={{color:"var(--cedar2)",marginLeft:"6px",fontSize:".8rem"}}>Resent!</span>}
      </div>
      <div style={{textAlign:"center",marginTop:".75rem"}}><button className="btn btn-ghost btn-sm" onClick={()=>go("register")}>← Change email</button></div>
    </>
  );
}

function RegisterPage({ go }) {
  const { login, showToast } = useCtx();
  const [step, setStep] = useState(1);
  const [otpData, setOtpData] = useState(null);

  const onNext = (data) => { setOtpData(data); setStep(2); };
  const onDone = (user) => { login(user); showToast(`Welcome to BookAHome, ${user.fullName.split(" ")[0]}! 🎉`, "success"); go("home"); };

  return (
    <AuthLayout>
      {step === 1 ? <RegisterStep1 go={go} onNext={onNext} /> : <RegisterStep2 email={otpData.email} preview={otpData.preview} go={go} onDone={onDone} />}
    </AuthLayout>
  );
}

function LoginPage({ go, isAdmin = false }) {
  const { login, showToast } = useCtx();
  const [form, setForm] = useState({ email:"", password:"" });
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const h = k => e => setForm({...form,[k]:e.target.value});

  const submit = () => {
    setErr("");
    if (!form.email) return setErr("Email is required.");
    if (!form.password) return setErr("Password is required.");
    setLoading(true);
    setTimeout(() => {
      const r = API.login(form.email, form.password);
      setLoading(false);
      if (r.error) return setErr(r.error);
      if (isAdmin && r.user.role !== "admin") return setErr("This account does not have admin privileges.");
      login(r.user);
      showToast(`Welcome back, ${r.user.fullName.split(" ")[0]}!`, "success");
      go(r.user.role === "admin" ? "admin" : "home");
    }, 550);
  };

  return (
    <AuthLayout>
      <h2 className="auth-title">{isAdmin ? "Admin Sign In" : "Welcome back"}</h2>
      <p className="auth-sub">{isAdmin ? "Access the admin control panel" : "Sign in to your BookAHome account"}</p>
      <div className="alert alert-info" style={{fontSize:".78rem"}}>
        {isAdmin ? <><strong>Admin:</strong> admin@bookahome.lb · admin123</> : <><strong>Demo:</strong> demo@bookahome.lb · demo123</>}
      </div>
      {err && <div className="alert alert-err">{I.x} {err}</div>}
      <div className="fg">
        <label>Email address</label>
        <div className="fc-icon-wrap"><span className="fc-icon">{I.mail}</span><input className="fc" type="email" placeholder="you@example.com" value={form.email} onChange={h("email")} /></div>
      </div>
      <div className="fg">
        <label>Password</label>
        <div style={{position:"relative"}}>
          <span style={{position:"absolute",left:".9rem",top:"50%",transform:"translateY(-50%)",pointerEvents:"none",color:"var(--mist)"}}>{I.lock}</span>
          <input className="fc" style={{paddingLeft:"2.6rem",paddingRight:"2.8rem"}} type={showPw?"text":"password"} placeholder="Your password" value={form.password} onChange={h("password")} onKeyDown={e=>e.key==="Enter"&&submit()} />
          <button type="button" onClick={()=>setShowPw(!showPw)} style={{position:"absolute",right:".9rem",top:"50%",transform:"translateY(-50%)",background:"none",border:"none",cursor:"pointer",color:"var(--mist)"}}>{showPw?I.eyeoff:I.eye}</button>
        </div>
      </div>
      <button className="btn btn-primary btn-full" onClick={submit} disabled={loading}>{loading?"Signing in…":"Sign In"}</button>
      {!isAdmin && <div className="auth-toggle">New to BookAHome? <button onClick={()=>go("register")}>Create account</button></div>}
      <div style={{textAlign:"center",marginTop:".75rem"}}><button className="btn btn-ghost btn-sm" onClick={()=>go("home")}>← Back to home</button></div>
    </AuthLayout>
  );
}

/* ═══════════════════════════════════════════════════════
   ADMIN PANEL
═══════════════════════════════════════════════════════ */
function AdminPanel({ go, showToast }) {
  const [tab, setTab] = useState("dash");
  const [data, setData] = useState({ stats:null, bookings:[], users:[], listings:[] });
  const [addOpen, setAddOpen] = useState(false);

  const refresh = () => setData({ stats:API.getStats(), bookings:API.getAllBookings(), users:API.getAllUsers(), listings:API.getListings() });
  useEffect(() => { refresh(); const iv = setInterval(refresh, 15000); return ()=>clearInterval(iv); }, []);

  const sb = s => ({ confirmed:<span className="badge b-green">Confirmed</span>, cancelled:<span className="badge b-red">Cancelled</span>, pending:<span className="badge b-yellow">Pending</span> }[s]||<span className="badge b-gray">{s}</span>);

  const nav = [
    { id:"dash", label:"Dashboard", icon:I.bar },
    { id:"listings", label:"Listings", icon:I.home },
    { id:"bookings", label:"Bookings", icon:I.book },
    { id:"users", label:"Users", icon:I.user },
  ];

  return (
    <div className="admin-shell">
      <aside className="admin-nav">
        <div className="an-brand">
          <div>BookAHome</div>
          <small>Admin Panel</small>
        </div>
        <div className="an-section">Main</div>
        {nav.map(n => <div key={n.id} className={`an-item ${tab===n.id?"on":""}`} onClick={()=>setTab(n.id)}>{n.icon} {n.label}</div>)}
        <div style={{marginTop:"auto",padding:"1.5rem"}}>
          <div style={{display:"flex",alignItems:"center",gap:".5rem",fontSize:".78rem"}}>
            <span className="live-dot" /><span style={{color:"rgba(255,255,255,.4)"}}>Live sync 15s</span>
          </div>
        </div>
      </aside>

      <div className="admin-body">
        {/* DASHBOARD */}
        {tab === "dash" && data.stats && (
          <div className="fade">
            <div className="admin-h">Dashboard</div>
            <div className="admin-sub">Real-time platform overview</div>
            <div className="kpi-grid">
              {[
                {l:"Registered Users",v:data.stats.users,i:"👥"},
                {l:"Active Listings",v:data.stats.listings,i:"🏠"},
                {l:"Total Bookings",v:data.stats.bookings,i:"🗓️"},
                {l:"Active Bookings",v:data.stats.active,i:"✅"},
                {l:"Checked in Today",v:data.stats.checkedInToday,i:"🔑"},
                {l:"Total Revenue",v:`$${data.stats.revenue.toLocaleString()}`,i:"💰"},
              ].map(k=><div key={k.l} className="kpi"><div className="kpi-icon">{k.i}</div><div className="kpi-val">{k.v}</div><div className="kpi-label">{k.l}</div></div>)}
            </div>
            <h3 style={{fontFamily:"DM Serif Display,serif",marginBottom:"1rem"}}>Recent Bookings</h3>
            <div className="table-wrap">
              <table className="dt">
                <thead><tr><th>Guest</th><th>Property</th><th>Dates</th><th>Total</th><th>Status</th><th>Actions</th></tr></thead>
                <tbody>
                  {data.bookings.slice(0,6).map(b=>(
                    <tr key={b.id}>
                      <td><div className="dt-title">{b.user?.fullName}</div><div className="dt-sub">{b.user?.email}</div></td>
                      <td style={{maxWidth:160,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",fontSize:".85rem"}}>{b.listing?.title}</td>
                      <td style={{fontSize:".82rem",color:"var(--mist)"}}>{b.checkIn} → {b.checkOut}</td>
                      <td><strong>${b.total}</strong></td>
                      <td>{sb(b.status)}</td>
                      <td>
                        <select className="fc" style={{padding:".3rem .5rem",fontSize:".78rem",minWidth:120}} value={b.status} onChange={e=>{API.setBookingStatus(b.id,e.target.value);refresh();showToast("Status updated","success");}}>
                          <option value="confirmed">Confirmed</option>
                          <option value="pending">Pending</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* LISTINGS */}
        {tab === "listings" && (
          <div className="fade">
            <div className="admin-h">Listings</div>
            <div className="admin-sub">Manage all properties</div>
            <div className="action-bar">
              <span style={{color:"var(--mist)",fontSize:".875rem"}}>{data.listings.length} properties</span>
              <button className="btn btn-primary btn-sm" onClick={()=>setAddOpen(true)}>{I.plus} Add Listing</button>
            </div>
            <div className="table-wrap">
              <table className="dt">
                <thead><tr><th>Property</th><th>Type</th><th>Location</th><th>Price/Night</th><th>Rating</th><th>Status</th><th></th></tr></thead>
                <tbody>
                  {data.listings.map(l=>(
                    <tr key={l.id}>
                      <td><div className="dt-title">{l.title}</div><div className="dt-sub">{l.beds} bed · {l.baths} bath · {l.guests} guests max</div></td>
                      <td><span className="badge b-blue" style={{textTransform:"capitalize"}}>{l.type}</span></td>
                      <td style={{fontSize:".82rem",color:"var(--mist)",maxWidth:150,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{l.location}</td>
                      <td><strong>${l.price}</strong></td>
                      <td><div style={{display:"flex",alignItems:"center",gap:4,fontSize:".82rem"}}><svg width="12" height="12" viewBox="0 0 24 24" fill="#F59E0B"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>{l.rating} <span style={{color:"var(--mist)"}}>({l.reviews})</span></div></td>
                      <td>{l.available?<span className="badge b-green">Active</span>:<span className="badge b-red">Hidden</span>}</td>
                      <td><button className="btn btn-sm btn-danger" onClick={()=>{ if(window.confirm("Delete this listing?")){API.deleteListing(l.id);refresh();showToast("Listing deleted","success");} }}>{I.trash}</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* BOOKINGS */}
        {tab === "bookings" && (
          <div className="fade">
            <div className="admin-h">All Bookings</div>
            <div className="admin-sub">{data.bookings.length} total reservations</div>
            <div className="table-wrap">
              <table className="dt">
                <thead><tr><th>#</th><th>Guest</th><th>Property</th><th>Check-in</th><th>Check-out</th><th>Guests</th><th>Total</th><th>Status</th><th>Actions</th></tr></thead>
                <tbody>
                  {data.bookings.map(b=>(
                    <tr key={b.id}>
                      <td style={{color:"var(--mist)",fontSize:".8rem"}}>#{b.id}</td>
                      <td><div className="dt-title">{b.user?.fullName}</div><div className="dt-sub">{b.user?.email}</div></td>
                      <td style={{maxWidth:140,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",fontSize:".85rem"}}>{b.listing?.title}</td>
                      <td style={{fontSize:".82rem"}}>{b.checkIn}</td>
                      <td style={{fontSize:".82rem"}}>{b.checkOut}</td>
                      <td style={{fontSize:".82rem"}}>{b.guests}</td>
                      <td><strong>${b.total}</strong></td>
                      <td>{sb(b.status)}</td>
                      <td>
                        <select className="fc" style={{padding:".3rem .5rem",fontSize:".78rem",minWidth:110}} value={b.status} onChange={e=>{API.setBookingStatus(b.id,e.target.value);refresh();showToast("Updated","success");}}>
                          <option value="confirmed">Confirmed</option>
                          <option value="pending">Pending</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* USERS */}
        {tab === "users" && (
          <div className="fade">
            <div className="admin-h">Users</div>
            <div className="admin-sub">{data.users.length} registered accounts</div>
            <div className="table-wrap">
              <table className="dt">
                <thead><tr><th>User</th><th>Email</th><th>Role</th><th>Joined</th><th>Bookings</th><th>Status</th><th>Actions</th></tr></thead>
                <tbody>
                  {data.users.map(u=>{
                    const uBookings = DB.bookings.filter(b=>b.userId===u.id&&b.status==="confirmed").length;
                    return (
                      <tr key={u.id}>
                        <td><div style={{display:"flex",alignItems:"center",gap:9}}><div style={{width:34,height:34,borderRadius:"50%",background:"linear-gradient(135deg,var(--cedar2),var(--goldL))",display:"flex",alignItems:"center",justifyContent:"center",color:"#fff",fontWeight:600,fontSize:".82rem",flexShrink:0}}>{u.avatar}</div><div><div className="dt-title">{u.fullName}</div><div className="dt-sub">@{u.email.split("@")[0]}</div></div></div></td>
                        <td style={{fontSize:".82rem",color:"var(--mist)"}}>{u.email}</td>
                        <td><span className={`badge ${u.role==="admin"?"b-yellow":"b-blue"}`}>{u.role}</span></td>
                        <td style={{fontSize:".82rem",color:"var(--mist)"}}>{u.joined}</td>
                        <td><span className="badge b-gray">{uBookings} stays</span></td>
                        <td>{u.active?<span className="badge b-green">Active</span>:<span className="badge b-red">Inactive</span>}</td>
                        <td>{u.role!=="admin"&&<button className={`btn btn-sm ${u.active?"btn-danger":"btn-outline"}`} onClick={()=>{API.toggleUser(u.id);refresh();showToast(`User ${u.active?"deactivated":"activated"}`,"success");}}>{u.active?"Deactivate":"Activate"}</button>}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {addOpen && <AddListingModal onClose={()=>setAddOpen(false)} onAdd={l=>{refresh();showToast("Listing added!","success");setAddOpen(false);}} />}
    </div>
  );
}

function AddListingModal({ onClose, onAdd }) {
  const [f, setF] = useState({ title:"", location:"", price:"", type:"apartment", beds:1, baths:1, guests:2, desc:"", images:"", amenities:"" });
  const h = k => e => setF({...f,[k]:e.target.value});
  const submit = () => {
    if (!f.title||!f.location||!f.price) return alert("Fill required fields");
    const l = API.addListing({ title:f.title, location:f.location, region:f.location.split(",").pop()?.trim()||"Lebanon", price:parseFloat(f.price), type:f.type, beds:Number(f.beds), baths:Number(f.baths), guests:Number(f.guests), desc:f.desc, images:[f.images||"https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=1200&q=80"], amenities:f.amenities?f.amenities.split(",").map(a=>a.trim()):[] });
    onAdd(l);
  };
  return (
    <div className="modal-overlay" onClick={e=>e.target===e.currentTarget&&onClose()}>
      <div className="modal fade">
        <div className="modal-head"><div className="modal-title">Add New Listing</div><button className="modal-x" onClick={onClose}>{I.x}</button></div>
        <div className="fg"><label>Title *</label><input className="fc" placeholder="Property name" value={f.title} onChange={h("title")} /></div>
        <div className="frow">
          <div className="fg"><label>Location *</label><input className="fc" placeholder="City, Lebanon" value={f.location} onChange={h("location")} /></div>
          <div className="fg"><label>Price/Night (USD) *</label><input className="fc" type="number" placeholder="200" value={f.price} onChange={h("price")} /></div>
        </div>
        <div className="frow">
          <div className="fg"><label>Type</label><select className="fc" value={f.type} onChange={h("type")}><option value="apartment">Apartment</option><option value="villa">Villa</option><option value="bungalow">Bungalow</option><option value="hotel">Hotel</option><option value="house">House</option></select></div>
          <div className="fg"><label>Max Guests</label><input className="fc" type="number" min={1} value={f.guests} onChange={h("guests")} /></div>
        </div>
        <div className="frow">
          <div className="fg"><label>Bedrooms</label><input className="fc" type="number" min={1} value={f.beds} onChange={h("beds")} /></div>
          <div className="fg"><label>Bathrooms</label><input className="fc" type="number" min={1} value={f.baths} onChange={h("baths")} /></div>
        </div>
        <div className="fg"><label>Description</label><textarea className="fc" rows={3} value={f.desc} onChange={h("desc")} /></div>
        <div className="fg"><label>Image URL</label><input className="fc" placeholder="https://…" value={f.images} onChange={h("images")} /></div>
        <div className="fg"><label>Amenities (comma-separated)</label><input className="fc" placeholder="WiFi, Pool, Kitchen" value={f.amenities} onChange={h("amenities")} /></div>
        <div style={{display:"flex",gap:".75rem",justifyContent:"flex-end"}}>
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={submit}>Add Listing</button>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════
   ROOT
═══════════════════════════════════════════════════════ */
export default function App() {
  const [page, setPage] = useState("home");
  const [listing, setListing] = useState(null);
  const [bookTarget, setBookTarget] = useState(null);

  return (
    <Provider>
      <style>{CSS}</style>
      <AppInner page={page} go={setPage} listing={listing} setListing={setListing} bookTarget={bookTarget} setBookTarget={setBookTarget} />
    </Provider>
  );
}

function AppInner({ page, go, listing, setListing, bookTarget, setBookTarget }) {
  const { toast, showToast } = useCtx();
  const noNav = ["login","register","admin-login"];

  return (
    <>
      {!noNav.includes(page) && <Navbar page={page} go={go} />}
      {page==="home"        && <HomePage go={go} setListing={setListing} />}
      {page==="listing"     && listing && <ListingPage listing={listing} go={go} setBookTarget={setBookTarget} />}
      {page==="booking"     && bookTarget && <BookingPage target={bookTarget} go={go} showToast={showToast} />}
      {page==="dashboard"   && <DashboardPage go={go} showToast={showToast} />}
      {page==="login"       && <LoginPage go={go} />}
      {page==="register"    && <RegisterPage go={go} />}
      {page==="admin-login" && <LoginPage go={go} isAdmin />}
      {page==="admin"       && <AdminPanel go={go} showToast={showToast} />}
      <Toast toast={toast} />
    </>
  );
}
