const state = {
  members: [
    { id: 'SP-001', rfidUhf: '6102A4F7', rfidTag: 'TAG-1024', plate: 'B 1234 ABC', name: 'Ayu Putri', nim: '202310101', status: 'Aktif' },
    { id: 'SP-002', rfidUhf: '7C0A8891', rfidTag: 'TAG-2048', plate: 'D 5567 KLM', name: 'Rizki Arga', nim: '202310202', status: 'Aktif' },
    { id: 'SP-003', rfidUhf: 'A1C3D2E4', rfidTag: 'TAG-3056', plate: 'AB 9876 XYZ', name: 'Nadia Sari', nim: '202310303', status: 'Aktif' }
  ],
  logs: [
    { time: '08:22', type: 'Masuk', plate: 'B 1234 ABC', name: 'Ayu Putri', status: 'Berhasil' },
    { time: '09:10', type: 'Keluar', plate: 'D 5567 KLM', name: 'Rizki Arga', status: 'Berhasil' }
  ],
  parked: [
    { plate: 'AB 9876 XYZ', name: 'Nadia Sari', time: '09:40' }
  ],
  totalSlots: 20,
  telegramMessages: []
};

const availableSlots = () => state.totalSlots - state.parked.length;

function renderAdmin() {
  document.getElementById('memberCount').textContent = state.members.length;
  document.getElementById('activeCount').textContent = state.parked.length;
  document.getElementById('availableCount').textContent = availableSlots();
  document.getElementById('userAvailableSlots').textContent = availableSlots();

  const memberBody = document.getElementById('memberTableBody');
  memberBody.innerHTML = state.members
    .map((member) => `
      <tr>
        <td>${member.rfidUhf}</td>
        <td>${member.rfidTag}</td>
        <td>${member.plate}</td>
        <td>${member.name}</td>
        <td>${member.nim}</td>
        <td>${member.status}</td>
      </tr>
    `)
    .join('');

  const logBody = document.getElementById('logTableBody');
  logBody.innerHTML = state.logs
    .slice(0, 8)
    .map((log) => `
      <tr>
        <td>${log.time}</td>
        <td>${log.type}</td>
        <td>${log.plate}</td>
        <td>${log.name}</td>
        <td>${log.status}</td>
      </tr>
    `)
    .join('');

  const parkedBody = document.getElementById('parkedTableBody');
  parkedBody.innerHTML = state.parked
    .map((vehicle) => `
      <tr>
        <td>${vehicle.plate}</td>
        <td>${vehicle.name}</td>
        <td>${vehicle.time}</td>
        <td>Parkir</td>
      </tr>
    `)
    .join('');

  const telegramList = document.getElementById('telegramLog');
  telegramList.innerHTML = state.telegramMessages
    .slice(0, 6)
    .map((msg) => `<li>${msg}</li>`)
    .join('');
}

function showToast(message) {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.classList.add('show');
  window.clearTimeout(showToast.timeout);
  showToast.timeout = window.setTimeout(() => toast.classList.remove('show'), 2200);
}

function notifyTelegram(message) {
  const time = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
  state.telegramMessages.unshift(`${time} • ${message}`);
  state.telegramMessages = state.telegramMessages.slice(0, 6);
  renderAdmin();
}

function addLog(type, plate, name) {
  state.logs.unshift({
    time: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
    type,
    plate,
    name,
    status: 'Berhasil'
  });
  state.logs = state.logs.slice(0, 10);
}

function handleEntry() {
  const plate = document.getElementById('entryPlate').value.trim() || 'B 9999 XYZ';
  const name = document.getElementById('entryName').value.trim() || 'Pengguna Baru';
  const existing = state.parked.find((vehicle) => vehicle.plate.toLowerCase() === plate.toLowerCase());
  if (existing) {
    showToast('Kendaraan sudah tercatat di area parkir.');
    return;
  }
  if (availableSlots() <= 0) {
    showToast('Maaf, slot parkir penuh.');
    return;
  }

  state.parked.unshift({ plate, name, time: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) });
  addLog('Masuk', plate, name);
  notifyTelegram(`Kendaraan ${plate} telah masuk ke area parkir.`);
  showToast(`Selamat datang, ${name}!`);
  renderAdmin();
}

function handleExit() {
  const plate = document.getElementById('entryPlate').value.trim() || 'B 9999 XYZ';
  const name = document.getElementById('entryName').value.trim() || 'Pengguna Baru';
  const index = state.parked.findIndex((vehicle) => vehicle.plate.toLowerCase() === plate.toLowerCase());
  if (index === -1) {
    showToast('Kendaraan tidak ditemukan di area parkir.');
    return;
  }

  state.parked.splice(index, 1);
  addLog('Keluar', plate, name);
  notifyTelegram(`Kendaraan ${plate} telah keluar dari area parkir.`);
  showToast(`Selamat jalan, ${name}!`);
  renderAdmin();
}

function handleRegister(event) {
  event.preventDefault();
  const form = event.target;
  const data = new FormData(form);
  const member = {
    id: `SP-${String(state.members.length + 1).padStart(3, '0')}`,
    rfidUhf: data.get('rfidUhf').toString().trim(),
    rfidTag: data.get('rfidTag').toString().trim(),
    plate: data.get('plate').toString().trim(),
    name: data.get('name').toString().trim(),
    nim: data.get('nim').toString().trim(),
    status: 'Aktif'
  };

  state.members.unshift(member);
  form.reset();
  document.getElementById('formMessage').textContent = `Member ${member.name} berhasil didaftarkan.`;
  notifyTelegram(`Member baru ${member.name} telah terdaftar dengan plat ${member.plate}.`);
  renderAdmin();
}

function switchView(view) {
  document.querySelectorAll('.pill').forEach((btn) => btn.classList.toggle('active', btn.dataset.view === view));
  document.getElementById('adminView').classList.toggle('active', view === 'admin');
  document.getElementById('userView').classList.toggle('active', view === 'user');
}

function switchTab(tab) {
  document.querySelectorAll('.tab-btn').forEach((btn) => btn.classList.toggle('active', btn.dataset.tab === tab));
  document.querySelectorAll('.tab-content').forEach((content) => content.classList.toggle('active', content.id === `${tab}Tab`));
}

document.querySelectorAll('.pill').forEach((button) => {
  button.addEventListener('click', () => switchView(button.dataset.view));
});

document.querySelectorAll('.tab-btn').forEach((button) => {
  button.addEventListener('click', () => switchTab(button.dataset.tab));
});

document.getElementById('registerForm').addEventListener('submit', handleRegister);
document.getElementById('entryBtn').addEventListener('click', handleEntry);
document.getElementById('exitBtn').addEventListener('click', handleExit);

renderAdmin();
switchView('admin');
switchTab('member');
