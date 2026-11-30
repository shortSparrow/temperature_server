const telemetryData = [];

async function addRecord(payload) {
  const record = {
    id: telemetryData.length + 1,
    timestamp: new Date().toISOString(),
    payload
  };
  telemetryData.unshift(record); // Нові записи зверху
  return telemetryData.length;
}

async function getAllRecords() {
  return telemetryData;
}

async function clearRecords() {
  telemetryData.length = 0;
}

module.exports = {
  addRecord,
  getAllRecords,
  clearRecords
};