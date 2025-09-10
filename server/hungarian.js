// server/hungarian.js

function haversineDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth's radius in km
  const toRad = (x) => (x * Math.PI) / 180;

  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
}

function createCostMatrix(drivers, passengers) {
  const matrix = [];
  for (let i = 0; i < drivers.length; i++) {
    const row = [];
    for (let j = 0; j < passengers.length; j++) {
      const dist = haversineDistance(
        drivers[i].latitude,
        drivers[i].longitude,
        passengers[j].latitude,
        passengers[j].longitude
      );
      row.push(dist);
    }
    matrix.push(row);
  }
  return matrix;
}

// Hungarian Algorithm Implementation
function hungarianAlgorithm(matrix) {
  const n = matrix.length;
  const m = matrix[0].length;
  const size = Math.max(n, m);
  
  // Step 0 – Pad the matrix if it's not square
  let cost = Array.from({ length: size }, (_, i) =>
    Array.from({ length: size }, (_, j) => {
      if (i < n && j < m) return matrix[i][j];
      else return 0;
    })
  );

  const labelByWorker = Array(size).fill(0);
  const labelByJob = Array(size).fill(0);
  const minSlackWorkerByJob = Array(size).fill(0);
  const minSlackValueByJob = Array(size).fill(0);
  const matchJobByWorker = Array(size).fill(-1);
  const matchWorkerByJob = Array(size).fill(-1);
  const parentWorkerByCommittedJob = Array(size).fill(-1);
  const committedWorkers = Array(size).fill(false);

  // Initialize labels
  for (let w = 0; w < size; w++) {
    labelByWorker[w] = Math.min(...cost[w]);
  }
  for (let j = 0; j < size; j++) {
    labelByJob[j] = Infinity;
    for (let w = 0; w < size; w++) {
      labelByJob[j] = Math.min(labelByJob[j], cost[w][j] - labelByWorker[w]);
    }
  }

  // Greedy match
  for (let w = 0; w < size; w++) {
    for (let j = 0; j < size; j++) {
      if (
        matchJobByWorker[w] === -1 &&
        matchWorkerByJob[j] === -1 &&
        cost[w][j] - labelByWorker[w] - labelByJob[j] === 0
      ) {
        match(w, j);
      }
    }
  }

  function match(w, j) {
    matchJobByWorker[w] = j;
    matchWorkerByJob[j] = w;
  }

  // Main loop
  for (let w = 0; w < size; w++) {
    if (matchJobByWorker[w] === -1) {
      augment(w);
    }
  }

  function augment(root) {
    const parent = Array(size).fill(-1);
    const committed = Array(size).fill(false);
    const slack = Array(size).fill(Infinity);
    const slackWorker = Array(size).fill(-1);

    committed[root] = true;
    for (let j = 0; j < size; j++) {
      slack[j] = cost[root][j] - labelByWorker[root] - labelByJob[j];
      slackWorker[j] = root;
    }

    while (true) {
      let minSlack = Infinity;
      let minSlackJob = -1;
      for (let j = 0; j < size; j++) {
        if (!committedWorkers[j] && slack[j] < minSlack) {
          minSlack = slack[j];
          minSlackJob = j;
        }
      }

      // Update labels
      for (let w = 0; w < size; w++) {
        if (committed[w]) labelByWorker[w] += minSlack;
      }
      for (let j = 0; j < size; j++) {
        if (committedWorkers[j]) labelByJob[j] -= minSlack;
        else slack[j] -= minSlack;
      }

      committedWorkers[minSlackJob] = true;
      const worker = matchWorkerByJob[minSlackJob];
      if (worker === -1) {
        // Augmenting path found
        let committedJob = minSlackJob;
        let parentWorker = slackWorker[committedJob];
        while (true) {
          const temp = matchJobByWorker[parentWorker];
          match(parentWorker, committedJob);
          committedJob = temp;
          if (committedJob === -1) break;
          parentWorker = slackWorker[committedJob];
        }
        return;
      } else {
        committed[worker] = true;
        for (let j = 0; j < size; j++) {
          if (!committedWorkers[j]) {
            const newSlack =
              cost[worker][j] - labelByWorker[worker] - labelByJob[j];
            if (newSlack < slack[j]) {
              slack[j] = newSlack;
              slackWorker[j] = worker;
            }
          }
        }
      }
    }
  }

  // Extract the results for original matrix size
  const results = [];
  for (let w = 0; w < n; w++) {
    if (matchJobByWorker[w] < m) {
      results.push({ driverIndex: w, passengerIndex: matchJobByWorker[w] });
    }
  }
  return results;
}

module.exports = {
  haversineDistance,
  createCostMatrix,
  hungarianAlgorithm,
};
