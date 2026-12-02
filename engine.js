function assess(data) {
  if (!Array.isArray(data) || data.length > 1000) throw Error("Expected an array with at most 1000 runs.");
  const entries = data.map((run,index) => {
    if (!run || typeof run.id !== "string" || !run.id.trim() || run.id.length > 80 || !["ok","failed"].includes(run.status) || !Number.isInteger(run.costCents) || run.costCents < 0 || run.costCents > 100000000) throw Error("Invalid run at row " + (index+1) + ". Check id, status and costCents.");
    const reasons = [];
    if (run.status === "failed") reasons.push("run failed");
    if (run.costCents > 0) reasons.push("exceeded budget by $" + (run.costCents/100).toFixed(2));
    return {id:run.id, reasons};
  });
  const count = entries.filter(entry => entry.reasons.length > 0).length;
  const cents = data.reduce((sum,run) => sum + run.costCents, 0);
  const summary = data.length + (data.length === 1 ? " run · " : " runs · ") + count + " flagged · $" + (cents/100).toFixed(2) + " recorded spend";
  return {entries, count, summary};
}
if (typeof module !== "undefined") module.exports = assess;
