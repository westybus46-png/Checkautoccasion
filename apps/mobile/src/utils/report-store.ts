export type ReportState = any;
let latestReport: ReportState | null = null;
export function setLatestReport(report: ReportState) { latestReport = report; }
export function getLatestReport() { return latestReport; }
