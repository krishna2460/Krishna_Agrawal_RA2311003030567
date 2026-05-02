// Formatter for vehicle maintenance output
function formatVehicles(taskIds) {
  return {
    vehicles: taskIds.map(id => ({ TaskID: id }))
  };
}

module.exports = { formatVehicles };