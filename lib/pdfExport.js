import { jsPDF } from "jspdf";

export function exportScenarioPdf({ workload, recommendation, costBreakdown, elasticity, breakEven }) {
  const doc = new jsPDF();
  let y = 18;
  const addLine = (text, size = 11, bold = false) => {
    if (y > 275) { doc.addPage(); y = 18; }
    doc.setFont("helvetica", bold ? "bold" : "normal");
    doc.setFontSize(size);
    doc.text(text, 14, y);
    y += size * 0.55 + 2;
  };
  addLine("CLOUDWISE - Cloud Service Model & Cost Report", 16, true);
  addLine(`Generated: ${new Date().toLocaleString()}`, 9);
  y += 4;
  addLine(`Workload: ${workload.name} (${workload.workloadType}) | Users: ${workload.users}`, 11, true);
  addLine(`Service Model: ${recommendation.serviceModel} | Deployment: ${recommendation.deploymentModel}`);
  addLine(`Cheapest Option: ${costBreakdown.cheapest.name} (Rs.${costBreakdown.cheapest.total.toLocaleString()}/mo)`);
  addLine(`SLA Breach Hours: ${elasticity.slaBreachHours} | Monthly Elasticity Savings: Rs.${elasticity.monthlySavings.toLocaleString()}`);
  if (breakEven) addLine(`Break-Even Month: ${breakEven.breakEvenMonth !== null ? `Month ${breakEven.breakEvenMonth}` : "Never (>36 months)"}`);
  doc.save(`${workload.name.replace(/\s+/g, "_")}_CloudWise_Report.pdf`);
}
