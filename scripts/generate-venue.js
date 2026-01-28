import fs from "fs";

const generateVenue = (
  sectionsCount = 30,
  rowsPerSection = 25,
  seatsPerRow = 20,
) => {
  const sections = [];
  const map = { width: 4000, height: 4000 };
  let seatIdCount = 0;

  for (let s = 0; s < sectionsCount; s++) {
    const rows = [];
    for (let r = 0; r < rowsPerSection; r++) {
      const seats = [];
      for (let c = 0; c < seatsPerRow; c++) {
        const id = `S${s}-R${r}-C${c}`;
        seats.push({
          id,
          col: c + 1,
          x: s * 150 + c * 30 + 50,
          y: r * 40 + 50,
          priceTier: (s % 3) + 1,
          status: Math.random() > 0.1 ? "available" : "sold",
        });
        seatIdCount++;
      }
      rows.push({ index: r + 1, seats });
    }
    sections.push({
      id: `S${s}`,
      label: `Section ${String.fromCharCode(65 + s)}`,
      transform: { x: 0, y: 0, scale: 1 },
      rows,
    });
  }

  const venue = {
    venueId: "arena-large",
    name: "Mega Metropolis Arena",
    map,
    sections,
  };

  const outputPath = "./public/venue.json";
  if (fs.existsSync(outputPath)) {
    console.log(`${outputPath} already exists. Skipping generation.`);
    return;
  }

  fs.writeFileSync(outputPath, JSON.stringify(venue, null, 2));
  console.log(`Generated venue with ${seatIdCount} seats at ${outputPath}.`);
};

generateVenue();
